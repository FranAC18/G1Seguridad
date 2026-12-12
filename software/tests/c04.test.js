'use strict';

process.env.NODE_ENV = 'test';
process.env.TOTP_PERIOD = '1';
process.env.TOTP_VENTANA = '1';

const crypto = require('crypto');
const { describe, it, before, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const { generate } = require('otplib');
const app = require('../src/app');
const { query, closePool } = require('../src/config/db');
const { provisionarTotpSemilla } = require('../db/provisionar_totp');
const { obtenerSecreto } = require('../db/totp_lab');
const {
  crearSesion,
  guardarRefreshToken,
  crearSesionUnica,
  contarSesionesActivas,
} = require('../src/auth/sesiones');
const { generarRefreshToken, hashRefreshToken } = require('../src/auth/tokens');

const USUARIO_ID = 7;
const CORREO = 'admin1@example.test';
const CLAVE = 'AdminLab2026!';

let server;
let baseUrl;

async function limpiar() {
  await query('DELETE FROM refresh_tokens');
  await query('DELETE FROM sesiones');
  await query('UPDATE usuarios SET totp_ultimo_paso = NULL');
}

async function nuevaSesion() {
  const familiaId = crypto.randomUUID();
  const jti = crypto.randomUUID();
  const refreshToken = generarRefreshToken();
  const expiraEn = new Date(Date.now() + 60 * 60 * 1000);
  const sesionId = await crearSesion({
    usuarioId: USUARIO_ID,
    jti,
    familiaId,
    ip: '127.0.0.1',
    ua: 'c04-f1',
    expiraEn,
  });
  await guardarRefreshToken({
    sesionId,
    familiaId,
    token: refreshToken,
    expiraEn,
  });
  return { sesionId, familiaId, jti, refreshToken };
}

async function req(ruta, opciones = {}) {
  const res = await fetch(`${baseUrl}${ruta}`, {
    ...opciones,
    headers: {
      'Content-Type': 'application/json',
      ...(opciones.headers || {}),
    },
  });
  return { status: res.status, body: await res.json().catch(() => ({})) };
}

function login() {
  return req('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ correo: CORREO, contrasena: CLAVE }),
  });
}

function verificar(desafioToken, codigo) {
  return req('/api/auth/totp/verificar', {
    method: 'POST',
    body: JSON.stringify({ desafioToken, codigo }),
  });
}

function perfil(accessToken) {
  return req('/api/auth/perfil', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

function refresh(refreshToken) {
  return req('/api/auth/refresh', {
    method: 'POST',
    body: JSON.stringify({ refreshToken }),
  });
}

function logout(accessToken) {
  return req('/api/auth/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

async function sesionesActivas(correo) {
  const res = await query(
    `SELECT COUNT(*)::int AS total
     FROM sesiones s
     JOIN usuarios u ON u.id = s.usuario_id
     WHERE u.correo = $1 AND s.activa = TRUE AND s.expira_en > NOW()`,
    [correo]
  );
  return res.rows[0].total;
}

async function loginConTotp() {
  const inicio = await login();
  assert.equal(inicio.status, 200);
  assert.equal(inicio.body.mfa_required, true);

  const codigo = await generate({
    secret: obtenerSecreto(CORREO),
    period: 1,
  });
  const sesion = await verificar(inicio.body.desafioToken, codigo);
  assert.equal(sesion.status, 200);
  return { ...sesion.body, codigo };
}

function esperarSiguientePaso() {
  return new Promise((resolve) => setTimeout(resolve, 1200));
}

describe('CTL-T1-C04 — creación única atómica', () => {
  beforeEach(limpiar);

  it('revoca las sesiones previas y crea una sola sesión + refresh', async () => {
    const previa1 = await nuevaSesion();
    const previa2 = await nuevaSesion();
    assert.equal(await contarSesionesActivas(USUARIO_ID), 2);

    const familiaId = crypto.randomUUID();
    const jti = crypto.randomUUID();
    const refreshToken = generarRefreshToken();
    const nueva = await crearSesionUnica({
      usuarioId: USUARIO_ID,
      jti,
      familiaId,
      ip: '127.0.0.1',
      ua: 'c04-f1',
      expiraEn: new Date(Date.now() + 60 * 60 * 1000),
      refreshToken,
    });

    assert.ok(nueva.sesionId > 0);
    assert.equal(nueva.familiaId, familiaId);
    assert.equal(await contarSesionesActivas(USUARIO_ID), 1);

    const previas = await query(
      'SELECT id, activa FROM sesiones WHERE id = ANY($1) ORDER BY id',
      [[previa1.sesionId, previa2.sesionId]]
    );
    assert.equal(previas.rows.length, 2);
    assert.ok(previas.rows.every((fila) => fila.activa === false));

    const tokensPrevios = await query(
      'SELECT usado FROM refresh_tokens WHERE sesion_id = ANY($1)',
      [[previa1.sesionId, previa2.sesionId]]
    );
    assert.equal(tokensPrevios.rows.length, 2);
    assert.ok(tokensPrevios.rows.every((fila) => fila.usado === true));

    const nuevoHash = await query(
      'SELECT COUNT(*)::int AS total FROM refresh_tokens WHERE token_hash = $1',
      [hashRefreshToken(refreshToken)]
    );
    assert.equal(nuevoHash.rows[0].total, 1);
  });

  it('serializa logins concurrentes y deja una sola sesión activa', async () => {
    const intentos = Array.from({ length: 5 }, () =>
      crearSesionUnica({
        usuarioId: USUARIO_ID,
        jti: crypto.randomUUID(),
        familiaId: crypto.randomUUID(),
        ip: '127.0.0.1',
        ua: 'c04-concurrente',
        expiraEn: new Date(Date.now() + 60 * 60 * 1000),
        refreshToken: generarRefreshToken(),
      })
    );

    const resultados = await Promise.allSettled(intentos);
    assert.ok(resultados.every((resultado) => resultado.status === 'fulfilled'));

    assert.equal(await contarSesionesActivas(USUARIO_ID), 1);

    const sesiones = await query(
      'SELECT activa FROM sesiones WHERE usuario_id = $1 ORDER BY id',
      [USUARIO_ID]
    );
    assert.equal(sesiones.rows.length, 5);
    assert.equal(sesiones.rows.filter((fila) => fila.activa).length, 1);

    const refresh = await query(
      `SELECT usado FROM refresh_tokens rt
       JOIN sesiones s ON s.id = rt.sesion_id
       WHERE s.usuario_id = $1`,
      [USUARIO_ID]
    );
    assert.equal(refresh.rows.length, 5);
    assert.equal(refresh.rows.filter((fila) => fila.usado === false).length, 1);
  });

  it('si falla la inserción, el rollback conserva las sesiones previas', async () => {
    const previa1 = await nuevaSesion();
    const previa2 = await nuevaSesion();
    const refreshToken = generarRefreshToken();

    await assert.rejects(
      () =>
        crearSesionUnica({
          usuarioId: USUARIO_ID,
          jti: previa1.jti,
          familiaId: crypto.randomUUID(),
          ip: '127.0.0.1',
          ua: 'c04-f1',
          expiraEn: new Date(Date.now() + 60 * 60 * 1000),
          refreshToken,
        }),
      /duplicate key|unique/i
    );

    assert.equal(await contarSesionesActivas(USUARIO_ID), 2);

    const previas = await query(
      'SELECT id, activa FROM sesiones WHERE id = ANY($1) ORDER BY id',
      [[previa1.sesionId, previa2.sesionId]]
    );
    assert.equal(previas.rows.length, 2);
    assert.ok(previas.rows.every((fila) => fila.activa === true));

    const tokensPrevios = await query(
      'SELECT usado FROM refresh_tokens WHERE sesion_id = ANY($1)',
      [[previa1.sesionId, previa2.sesionId]]
    );
    assert.equal(tokensPrevios.rows.length, 2);
    assert.ok(tokensPrevios.rows.every((fila) => fila.usado === false));

    const nuevoHash = await query(
      'SELECT COUNT(*)::int AS total FROM refresh_tokens WHERE token_hash = $1',
      [hashRefreshToken(refreshToken)]
    );
    assert.equal(nuevoHash.rows[0].total, 0);
  });
});

describe('CTL-T1-C04 — segundo login TOTP y sesión desplazada', () => {
  before(async () => {
    await provisionarTotpSemilla();
    await limpiar();
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    });
  });

  beforeEach(limpiar);

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await limpiar();
  });

  it('el segundo login válido desplaza el access anterior y deja una sola sesión', async () => {
    const sesion1 = await loginConTotp();
    assert.equal(await sesionesActivas(CORREO), 1);

    await esperarSiguientePaso();
    const sesion2 = await loginConTotp();
    assert.equal(sesion2.sesionesActivas, 1);

    const viejo = await perfil(sesion1.accessToken);
    const nuevo = await perfil(sesion2.accessToken);
    assert.equal(viejo.status, 401);
    assert.equal(viejo.body.codigo, 'sesion_invalida');
    assert.equal(nuevo.status, 200);
    assert.equal(await sesionesActivas(CORREO), 1);

    const refreshViejo = await refresh(sesion1.refreshToken);
    assert.equal(refreshViejo.status, 401);
    const refreshNuevo = await refresh(sesion2.refreshToken);
    assert.equal(refreshNuevo.status, 200);
  });

  it('un TOTP inválido no revoca la sesión vigente', async () => {
    const sesion1 = await loginConTotp();
    const inicio = await login();
    assert.equal(inicio.status, 200);

    const invalido = await verificar(inicio.body.desafioToken, '000000');
    assert.equal(invalido.status, 401);

    const access = await perfil(sesion1.accessToken);
    assert.equal(access.status, 200);
    assert.equal(await sesionesActivas(CORREO), 1);
  });

  it('reutilizar el código TOTP no revoca la sesión vigente', async () => {
    const sesion1 = await loginConTotp();
    const inicio = await login();
    assert.equal(inicio.status, 200);

    const reuso = await verificar(inicio.body.desafioToken, sesion1.codigo);
    assert.equal(reuso.status, 401);

    const access = await perfil(sesion1.accessToken);
    assert.equal(access.status, 200);
    assert.equal(await sesionesActivas(CORREO), 1);
  });

  it('logout revoca la sesión y deja el contador en 0', async () => {
    const sesion = await loginConTotp();
    assert.equal(await sesionesActivas(CORREO), 1);

    const cierre = await logout(sesion.accessToken);
    assert.equal(cierre.status, 200);

    assert.equal((await perfil(sesion.accessToken)).status, 401);
    assert.equal((await refresh(sesion.refreshToken)).status, 401);
    assert.equal(await sesionesActivas(CORREO), 0);
  });
});

after(async () => {
  await closePool();
});
