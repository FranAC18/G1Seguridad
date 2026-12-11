'use strict';

process.env.NODE_ENV = 'test';
process.env.TOTP_PERIOD = process.env.TOTP_PERIOD || '1';
process.env.TOTP_VENTANA = process.env.TOTP_VENTANA || '1';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const { generate } = require('otplib');
const app = require('../src/app');
const config = require('../src/config/env');
const { query, closePool } = require('../src/config/db');
const { provisionarTotpSemilla } = require('../db/provisionar_totp');
const { obtenerSecreto, CORREO_SIN_TOTP } = require('../db/totp_lab');

const PERIOD = Number(process.env.TOTP_PERIOD);

let server;
let baseUrl;
let desafioAdmin;
let codigoAdmin;

async function reqJson(ruta, opciones = {}) {
  const res = await fetch(`${baseUrl}${ruta}`, {
    ...opciones,
    headers: {
      'Content-Type': 'application/json',
      ...(opciones.headers || {}),
    },
  });
  const body = await res.json().catch(() => ({}));
  return { status: res.status, body };
}

function login(correo, contrasena) {
  return reqJson('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ correo, contrasena }),
  });
}

function verificar(desafioToken, codigo) {
  return reqJson('/api/auth/totp/verificar', {
    method: 'POST',
    body: JSON.stringify({ desafioToken, codigo }),
  });
}

describe('CTL-T1-C02 — TOTP obligatorio, enrolamiento y anti-replay', () => {
  before(async () => {
    await provisionarTotpSemilla();
    await query('DELETE FROM sesiones');
    await query('UPDATE usuarios SET totp_ultimo_paso = NULL');

    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await query(
      `UPDATE usuarios
       SET totp_habilitado = FALSE, totp_secreto_cifrado = NULL, totp_ultimo_paso = NULL
       WHERE correo = $1`,
      [CORREO_SIN_TOTP]
    );
    await query('UPDATE usuarios SET totp_ultimo_paso = NULL');
    await query('DELETE FROM sesiones');
    await closePool();
  });

  it('admin1 con contrasena valida recibe mfa_required y no una sesion', async () => {
    const res = await login('admin1@example.test', 'AdminLab2026!');
    assert.equal(res.status, 200);
    assert.equal(res.body.mfa_required, true);
    assert.ok(res.body.desafioToken);
    assert.equal(res.body.accessToken, undefined);
    desafioAdmin = res.body.desafioToken;

    const sesiones = await query(
      'SELECT COUNT(*)::int AS total FROM sesiones WHERE usuario_id = 1 AND activa = TRUE'
    );
    assert.equal(sesiones.rows[0].total, 0);
  });

  it('el desafioToken MFA no autentica como Bearer en rutas protegidas', async () => {
    const inicio = await login('admin1@example.test', 'AdminLab2026!');
    assert.equal(inicio.status, 200);
    assert.ok(inicio.body.desafioToken);

    const rutas = ['/api/auth/perfil', '/api/notas', '/api/usuarios'];
    for (const ruta of rutas) {
      const res = await reqJson(ruta, {
        headers: { Authorization: `Bearer ${inicio.body.desafioToken}` },
      });
      assert.equal(
        res.status,
        401,
        `${ruta} acepto un desafioToken MFA como credencial de sesion`
      );
    }
  });

  it('rechaza un JWT con proposito mfa firmado con el secreto de sesion', async () => {
    const forjado = jwt.sign(
      { sub: 1, proposito: 'mfa', nonce: 'regresion-pr30' },
      config.jwtSecret,
      { algorithm: 'HS256', expiresIn: '5m' }
    );

    const res = await reqJson('/api/auth/perfil', {
      headers: { Authorization: `Bearer ${forjado}` },
    });
    assert.equal(res.status, 401);
  });

  it('admin1 con codigo invalido recibe 401 sin crear sesion', async () => {
    const valido = await generate({
      secret: obtenerSecreto('admin1@example.test'),
      period: PERIOD,
    });
    const invalido = `${valido[0] === '0' ? '1' : '0'}${valido.slice(1)}`;

    const res = await verificar(desafioAdmin, invalido);
    assert.equal(res.status, 401);
    assert.equal(res.body.accessToken, undefined);
  });

  it('admin1 con codigo valido recibe tokens y usuario', async () => {
    codigoAdmin = await generate({
      secret: obtenerSecreto('admin1@example.test'),
      period: PERIOD,
    });

    const res = await verificar(desafioAdmin, codigoAdmin);
    assert.equal(res.status, 200);
    assert.ok(res.body.accessToken);
    assert.ok(res.body.refreshToken);
    assert.equal(res.body.usuario.correo, 'admin1@example.test');
    assert.equal(res.body.usuario.rol, 'administrador');
    assert.equal(res.body.totp_secreto_cifrado, undefined);
  });

  it('reutilizar el mismo codigo TOTP responde 401 (anti-replay)', async () => {
    const res = await verificar(desafioAdmin, codigoAdmin);
    assert.equal(res.status, 401);
    assert.equal(res.body.accessToken, undefined);
  });

  it('estudiante6 sin TOTP recibe enrolamiento con QR y puede habilitarlo', async () => {
    const inicio = await login('estudiante6@example.test', 'EstudioLab6!');
    assert.equal(inicio.status, 200);
    assert.equal(inicio.body.mfa_enrolamiento_requerido, true);
    assert.ok(inicio.body.desafioToken);
    assert.match(inicio.body.qrDataUrl, /^data:image\/png;base64,/);
    assert.match(inicio.body.otpauthUri, /^otpauth:\/\/totp\//);

    const uri = new URL(inicio.body.otpauthUri);
    const secreto = uri.searchParams.get('secret');
    assert.equal(secreto.length, 32);

    const codigo = await generate({ secret: secreto, period: PERIOD });
    const res = await verificar(inicio.body.desafioToken, codigo);
    assert.equal(res.status, 200);
    assert.ok(res.body.accessToken);

    const estado = await query(
      `SELECT totp_habilitado, totp_secreto_cifrado
       FROM usuarios WHERE correo = 'estudiante6@example.test'`
    );
    assert.equal(estado.rows[0].totp_habilitado, true);
    assert.match(estado.rows[0].totp_secreto_cifrado, /^v1:/);
    assert.equal(estado.rows[0].totp_secreto_cifrado.includes(secreto), false);
  });

  it('el secreto en BD esta cifrado con prefijo v1 y sin base32 legible', async () => {
    const res = await query(
      `SELECT totp_secreto_cifrado FROM usuarios WHERE correo = 'admin1@example.test'`
    );
    const cifrado = res.rows[0].totp_secreto_cifrado;
    assert.match(cifrado, /^v1:/);
    assert.equal(cifrado.includes(obtenerSecreto('admin1@example.test')), false);
  });

  it('los secretos TOTP de laboratorio no cargan con NODE_ENV=production', () => {
    const { spawnSync } = require('node:child_process');
    const path = require('node:path');
    const res = spawnSync(process.execPath, ['-e', "require('./db/totp_lab')"], {
      cwd: path.resolve(__dirname, '..'),
      env: { ...process.env, NODE_ENV: 'production' },
      encoding: 'utf8',
    });

    assert.notEqual(res.status, 0);
    assert.match(res.stderr, /no debe cargarse en produccion/);
  });
});
