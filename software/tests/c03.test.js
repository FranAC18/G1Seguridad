'use strict';

process.env.NODE_ENV = 'test';
process.env.TOTP_PERIOD = process.env.TOTP_PERIOD || '30';
process.env.TOTP_VENTANA = process.env.TOTP_VENTANA || '1';

const { describe, it, before, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const { generate } = require('otplib');
const app = require('../src/app');
const config = require('../src/config/env');
const { query, closePool } = require('../src/config/db');
const { provisionarTotpSemilla } = require('../db/provisionar_totp');
const { obtenerSecreto } = require('../db/totp_lab');
const { crearSesion } = require('../src/auth/sesiones');
const { emitirAccessToken } = require('../src/auth/tokens');

const CORREO = 'estudiante1@example.test';
const CLAVE = 'Estudiante123';
const USUARIO_ID = 7;
const RAIZ = path.resolve(__dirname, '..');

function leerAccessTtl(valor) {
  const env = { ...process.env };
  if (valor === undefined) {
    delete env.ACCESS_TOKEN_TTL;
  } else {
    env.ACCESS_TOKEN_TTL = valor;
  }

  const res = spawnSync(
    process.execPath,
    ['-e', "process.stdout.write(require('./src/config/env').accessTokenTtl)"],
    { cwd: RAIZ, env, encoding: 'utf8' }
  );

  assert.equal(res.status, 0, res.stderr);
  return res.stdout;
}

describe('CTL-T1-C03 — tope de ACCESS_TOKEN_TTL', () => {
  it('acota el access a 900 s y rechaza valores mayores o invalidos', () => {
    assert.equal(leerAccessTtl(undefined), '15m');
    assert.equal(leerAccessTtl('1s'), '1s');
    assert.equal(leerAccessTtl('900s'), '900s');
    assert.equal(leerAccessTtl('15m'), '15m');
    assert.equal(leerAccessTtl('14m'), '14m');
    assert.equal(leerAccessTtl('901s'), '15m');
    assert.equal(leerAccessTtl('30m'), '15m');
    assert.equal(leerAccessTtl('1h'), '15m');
    assert.equal(leerAccessTtl('texto'), '15m');
  });
});

let server;
let baseUrl;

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

async function loginConTotp() {
  const inicio = await req('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ correo: CORREO, contrasena: CLAVE }),
  });
  assert.equal(inicio.status, 200);
  assert.equal(inicio.body.mfa_required, true);

  const codigo = await generate({
    secret: obtenerSecreto(CORREO),
    period: config.totp.period,
  });
  const sesion = await req('/api/auth/totp/verificar', {
    method: 'POST',
    body: JSON.stringify({ desafioToken: inicio.body.desafioToken, codigo }),
  });
  assert.equal(sesion.status, 200);
  return sesion.body;
}

async function limpiarSesiones() {
  await query('DELETE FROM refresh_tokens');
  await query('DELETE FROM sesiones');
  await query('UPDATE usuarios SET totp_ultimo_paso = NULL');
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

describe('CTL-T1-C03 — tokens, refresh rotativo y logout', () => {
  before(async () => {
    await provisionarTotpSemilla();
    await limpiarSesiones();
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    });
  });

  beforeEach(limpiarSesiones);

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await limpiarSesiones();
    await closePool();
  });

  it('un access token vencido responde 401', async () => {
    const original = config.accessTokenTtl;
    config.accessTokenTtl = '1s';
    try {
      const jti = crypto.randomUUID();
      await crearSesion({
        usuarioId: USUARIO_ID,
        jti,
        familiaId: crypto.randomUUID(),
        ip: '127.0.0.1',
        ua: 'c03-ttl',
        expiraEn: new Date(Date.now() + 60 * 60 * 1000),
      });
      const token = emitirAccessToken(
        {
          id: USUARIO_ID,
          correo: CORREO,
          nombre_completo: 'Lucia Mendoza',
          rol: 'estudiante',
        },
        jti
      );

      await new Promise((resolve) => setTimeout(resolve, 1200));
      const respuesta = await perfil(token);
      assert.equal(respuesta.status, 401);
    } finally {
      config.accessTokenTtl = original;
    }
  });

  it('rota el refresh e invalida el access anterior', async () => {
    const sesion = await loginConTotp();
    assert.equal(sesion.sesionesActivas, 1);

    const rotado = await refresh(sesion.refreshToken);
    assert.equal(rotado.status, 200);
    assert.ok(rotado.body.accessToken);
    assert.ok(rotado.body.refreshToken);
    assert.notEqual(rotado.body.refreshToken, sesion.refreshToken);

    assert.equal((await perfil(sesion.accessToken)).status, 401);
    assert.equal((await perfil(rotado.body.accessToken)).status, 200);
  });

  it('reutilizar el refresh viejo revoca la familia completa', async () => {
    const sesion = await loginConTotp();
    const rotado = await refresh(sesion.refreshToken);
    assert.equal(rotado.status, 200);

    const reuso = await refresh(sesion.refreshToken);
    assert.equal(reuso.status, 401);
    assert.equal(reuso.body.codigo, 'refresh_reutilizado');

    const nuevo = await refresh(rotado.body.refreshToken);
    assert.equal(nuevo.status, 401);
    assert.equal((await perfil(rotado.body.accessToken)).status, 401);

    const activas = await query(
      'SELECT COUNT(*)::int AS total FROM sesiones WHERE usuario_id = $1 AND activa = TRUE',
      [USUARIO_ID]
    );
    assert.equal(activas.rows[0].total, 0);
  });

  it('logout revoca el access y el refresh en servidor', async () => {
    const sesion = await loginConTotp();

    const cierre = await logout(sesion.accessToken);
    assert.equal(cierre.status, 200);

    assert.equal((await perfil(sesion.accessToken)).status, 401);
    const intento = await refresh(sesion.refreshToken);
    assert.equal(intento.status, 401);
  });

  it('en BD solo queda el SHA-256 del refresh, nunca el token claro', async () => {
    const sesion = await loginConTotp();
    assert.equal(sesion.refreshToken.includes('.'), false);

    const fila = await query(
      'SELECT token_hash FROM refresh_tokens ORDER BY id DESC LIMIT 1'
    );
    assert.match(fila.rows[0].token_hash, /^[0-9a-f]{64}$/);
    assert.notEqual(fila.rows[0].token_hash, sesion.refreshToken);

    const claro = await query(
      'SELECT COUNT(*)::int AS total FROM refresh_tokens WHERE token_hash = $1',
      [sesion.refreshToken]
    );
    assert.equal(claro.rows[0].total, 0);
  });

  it('un refresh inexistente responde 401 codigo refresh_invalido', async () => {
    const respuesta = await refresh('refresh-que-no-existe');
    assert.equal(respuesta.status, 401);
    assert.equal(respuesta.body.codigo, 'refresh_invalido');
  });
});
