'use strict';

/**
 * CTL-T1-C03 — verificacion reproducible de tokens.
 *
 * Mide TTL del access, rotacion del refresh, reutilizacion con revocacion de
 * familia y logout. No se expone por HTTP ni imprime tokens en claro.
 *
 * Uso: npm run verificar-tokens
 * Requiere PostgreSQL con el seed aplicado y el usuario 7 disponible.
 */

const crypto = require('crypto');
const { query, closePool } = require('../src/config/db');
const config = require('../src/config/env');
const {
  emitirAccessToken,
  generarRefreshToken,
  hashRefreshToken,
  verificarAccessToken,
} = require('../src/auth/tokens');
const {
  crearSesion,
  guardarRefreshToken,
  verificarSesionActiva,
  rotarRefresh,
  revocarPorLogout,
} = require('../src/auth/sesiones');

const USUARIO_ID = 7;
const familias = [];

function expiracion() {
  return new Date(Date.now() + config.refreshTokenTtlDias * 24 * 60 * 60 * 1000);
}

async function nuevaSesion(usuario) {
  const familiaId = crypto.randomUUID();
  const jti = crypto.randomUUID();
  const refreshToken = generarRefreshToken();
  const sesionId = await crearSesion({
    usuarioId: usuario.id,
    jti,
    familiaId,
    ip: '127.0.0.1',
    ua: 'verificar-tokens',
    expiraEn: expiracion(),
  });
  await guardarRefreshToken({
    sesionId,
    familiaId,
    token: refreshToken,
    expiraEn: expiracion(),
  });
  familias.push(familiaId);
  return { familiaId, jti, refreshToken };
}

async function limpiar() {
  if (familias.length === 0) return;
  await query('DELETE FROM refresh_tokens WHERE familia_id = ANY($1)', [familias]);
  await query('DELETE FROM sesiones WHERE familia_id = ANY($1)', [familias]);
}

async function main() {
  const usuarioRes = await query(
    'SELECT id, correo, nombre_completo, rol FROM usuarios WHERE id = $1',
    [USUARIO_ID]
  );
  if (usuarioRes.rowCount === 0) {
    throw new Error(`No existe el usuario de prueba id=${USUARIO_ID}; ejecute npm run reset`);
  }
  const usuario = usuarioRes.rows[0];

  const sesion1 = await nuevaSesion(usuario);
  const access1 = emitirAccessToken(usuario, sesion1.jti);
  const payload1 = verificarAccessToken(access1);
  const ttl = payload1.exp - payload1.iat;

  const rotado = await rotarRefresh({
    tokenHash: hashRefreshToken(sesion1.refreshToken),
    ip: '127.0.0.1',
    ua: 'verificar-tokens',
  });
  const jtiNuevo = rotado.accessToken
    ? verificarAccessToken(rotado.accessToken).jti
    : null;
  const accessViejo = await verificarSesionActiva(sesion1.jti, usuario.id);
  const accessNuevo = jtiNuevo
    ? await verificarSesionActiva(jtiNuevo, usuario.id)
    : null;

  const reuso = await rotarRefresh({
    tokenHash: hashRefreshToken(sesion1.refreshToken),
    ip: '127.0.0.1',
    ua: 'verificar-tokens',
  });
  const familia = jtiNuevo
    ? await verificarSesionActiva(jtiNuevo, usuario.id)
    : null;
  const refreshNuevo = rotado.refreshToken
    ? await rotarRefresh({
        tokenHash: hashRefreshToken(rotado.refreshToken),
        ip: '127.0.0.1',
        ua: 'verificar-tokens',
      })
    : { error: 'sin_refresh' };

  const sesion2 = await nuevaSesion(usuario);
  const logout = await revocarPorLogout(sesion2.jti);
  const accessLogout = await verificarSesionActiva(sesion2.jti, usuario.id);
  const refreshLogout = await rotarRefresh({
    tokenHash: hashRefreshToken(sesion2.refreshToken),
    ip: '127.0.0.1',
    ua: 'verificar-tokens',
  });

  console.log('[CTL-T1-C03] Verificacion de tokens');
  console.log(`usuario=${usuario.correo} config_access=${config.accessTokenTtl} config_refresh_dias=${config.refreshTokenTtlDias}`);
  console.log(`access_ttl_segundos=${ttl} access_tipo=${payload1.tipo}`);
  console.log(`refresh_largo=${sesion1.refreshToken.length} refresh_es_jwt=${sesion1.refreshToken.includes('.')} hash_largo=${hashRefreshToken(sesion1.refreshToken).length}`);
  console.log(`rotacion=${rotado.error ? rotado.error : 'ok'} jti_rotado=${jtiNuevo !== null && jtiNuevo !== sesion1.jti} access_viejo=${accessViejo ? 'activo' : 'invalido'} access_nuevo=${accessNuevo ? 'activo' : 'invalido'}`);
  console.log(`reutilizacion=${reuso.error || 'inesperado'} familia_revocada=${familia ? 'NO' : 'si'} refresh_nuevo=${refreshNuevo.error || 'inesperado'}`);
  console.log(`logout=${logout ? 'ok' : 'noop'} access_tras_logout=${accessLogout ? 'activo' : 'invalido'} refresh_tras_logout=${refreshLogout.error || 'inesperado'}`);

  const ok =
    ttl <= 15 * 60 &&
    payload1.tipo === 'access' &&
    sesion1.refreshToken.length >= 64 &&
    !sesion1.refreshToken.includes('.') &&
    !rotado.error &&
    jtiNuevo !== sesion1.jti &&
    accessViejo === null &&
    accessNuevo !== null &&
    reuso.error === 'reutilizado' &&
    familia === null &&
    refreshNuevo.error === 'invalido' &&
    logout === true &&
    accessLogout === null &&
    refreshLogout.error === 'invalido';

  console.log(`resultado=${ok ? 'OK' : 'FAIL'}`);
  if (!ok) {
    process.exitCode = 1;
  }
}

main()
  .catch((err) => {
    console.error(`[CTL-T1-C03] ERROR: ${err.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await limpiar().catch(() => {});
    await closePool();
  });
