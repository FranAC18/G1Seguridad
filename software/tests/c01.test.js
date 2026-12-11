'use strict';

process.env.NODE_ENV = 'test';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const app = require('../src/app');
const { query, closePool } = require('../src/config/db');
const { rehashSemilla } = require('../db/seguridad_semilla');
const {
  generarHashContrasena,
  verificarContrasena,
  necesitaRehash,
  validarPoliticaContrasena,
  HASH_SENUELO,
} = require('../src/auth/password');

const CORREO_TEMP = 'c01-legado@example.test';
const CLAVE_TEMP = 'LegadoSeguro2026!';

let server;
let baseUrl;

function sha1(texto) {
  return crypto.createHash('sha1').update(texto, 'utf8').digest('hex');
}

async function login(correo, contrasena) {
  const res = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ correo, contrasena }),
  });
  return { status: res.status, body: await res.json().catch(() => ({})) };
}

describe('CTL-T1-C01 — bcrypt, rehash y politica de contrasenas', () => {
  before(async () => {
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await query('DELETE FROM sesiones WHERE usuario_id = 999');
    await query('DELETE FROM intentos_login WHERE correo = $1', [CORREO_TEMP]);
    await query('DELETE FROM usuarios WHERE id = 999');
    await new Promise((resolve) => server.close(resolve));
    await closePool();
  });

  it('genera y verifica bcrypt con coste 12 y 60 caracteres', async () => {
    const hash = await generarHashContrasena('ClaveSegura2026!');
    assert.match(hash, /^\$2b\$12\$/);
    assert.equal(hash.length, 60);
    assert.equal(await verificarContrasena('ClaveSegura2026!', hash), true);
    assert.equal(await verificarContrasena('ClaveSegura2026?', hash), false);
  });

  it('acepta un SHA-1 legado con comparacion de tiempo constante', async () => {
    const legado = sha1(CLAVE_TEMP);
    assert.equal(await verificarContrasena(CLAVE_TEMP, legado), true);
    assert.equal(await verificarContrasena('otra-clave', legado), false);
    assert.equal(necesitaRehash(legado), true);
  });

  it('necesitaRehash distingue bcrypt 12 de costes menores e invalidos', async () => {
    const hash12 = await generarHashContrasena('ClaveSegura2026!');
    const hash11 = hash12.replace(/^\$2b\$12\$/, '$2b$11$');
    assert.equal(necesitaRehash(hash12), false);
    assert.equal(necesitaRehash(hash11), true);
    assert.equal(necesitaRehash('no-es-un-hash'), true);
    assert.equal(necesitaRehash(sha1(CLAVE_TEMP)), true);
  });

  it('aplica la politica de 12..72 bytes y rechaza claves comunes', () => {
    assert.equal(validarPoliticaContrasena('Corta1234').ok, false);
    assert.equal(validarPoliticaContrasena('ClaveSegura1').ok, true);
    assert.equal(validarPoliticaContrasena('a'.repeat(73)).ok, false);
    assert.equal(validarPoliticaContrasena('password1234').ok, false);
    assert.equal(validarPoliticaContrasena('            ').ok, false);
  });

  it('el hash senuelo tiene coste 12 y no valida una clave arbitraria', async () => {
    assert.match(HASH_SENUELO, /^\$2b\$12\$/);
    assert.equal(HASH_SENUELO.length, 60);
    assert.equal(await verificarContrasena('intento', HASH_SENUELO), false);
  });

  it('la semilla deja 12 hashes bcrypt y el rehash es idempotente', async () => {
    const res = await query(
      'SELECT id, password_hash FROM usuarios WHERE id BETWEEN 1 AND 12 ORDER BY id'
    );
    assert.equal(res.rowCount, 12);
    for (const usuario of res.rows) {
      assert.match(usuario.password_hash, /^\$2b\$12\$/);
      assert.equal(usuario.password_hash.length, 60);
    }
    assert.equal(await rehashSemilla(), 0);
  });

  it('rehashea un SHA-1 legado en el primer login valido', async () => {
    await query(
      `INSERT INTO usuarios (id, nombre_completo, correo, rol, password_hash)
       VALUES (999, 'Usuario Temporal C01', $1, 'estudiante', $2)`,
      [CORREO_TEMP, sha1(CLAVE_TEMP)]
    );

    const res = await login(CORREO_TEMP, CLAVE_TEMP);
    assert.equal(res.status, 200);
    // CTL-T1-C02: la contrasena valida no emite sesion; exige segundo factor.
    assert.equal(res.body.accessToken, undefined);
    assert.equal(res.body.mfa_enrolamiento_requerido, true);

    const despues = await query(
      'SELECT password_hash FROM usuarios WHERE id = 999'
    );
    assert.match(despues.rows[0].password_hash, /^\$2b\$12\$/);
    assert.equal(despues.rows[0].password_hash.length, 60);
    assert.equal(await verificarContrasena(CLAVE_TEMP, despues.rows[0].password_hash), true);
  });

  it('no rehashea cuando la contrasena es incorrecta', async () => {
    const antes = await query(
      'SELECT password_hash FROM usuarios WHERE id = 999'
    );
    const res = await login(CORREO_TEMP, 'ClaveIncorrecta2026!');
    assert.equal(res.status, 401);
    const despues = await query(
      'SELECT password_hash FROM usuarios WHERE id = 999'
    );
    assert.equal(despues.rows[0].password_hash, antes.rows[0].password_hash);
  });
});
