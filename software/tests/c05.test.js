'use strict';

process.env.NODE_ENV = 'test';

const { describe, it, before, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');

const app = require('../src/app');
const { query, closePool } = require('../src/config/db');
const { verificarBloqueo, registrarIntentoLogin } = require('../src/auth/bloqueo');

const RAIZ = path.resolve(__dirname, '..');
const CLAVES_BLOQUEO = [
  'BLOQUEO_UMBRAL',
  'BLOQUEO_VENTANA_MIN',
  'BLOQUEO_DURACION_MIN',
];

function leerBloqueo(extra = {}) {
  const env = { ...process.env };
  for (const clave of CLAVES_BLOQUEO) delete env[clave];
  Object.assign(env, extra);

  const res = spawnSync(
    process.execPath,
    ['-e', "process.stdout.write(JSON.stringify(require('./src/config/env').bloqueo))"],
    { cwd: RAIZ, env, encoding: 'utf8' }
  );

  assert.equal(res.status, 0, res.stderr);
  return JSON.parse(res.stdout);
}

describe('CTL-T1-C05 — configuracion del bloqueo', () => {
  it('sin variables usa 5 fallos, 15 minutos de ventana y 15 de duracion', () => {
    assert.deepEqual(leerBloqueo(), { umbral: 5, ventanaMin: 15, duracionMin: 15 });
  });

  it('respeta valores validos por encima del minimo', () => {
    assert.deepEqual(
      leerBloqueo({
        BLOQUEO_UMBRAL: '8',
        BLOQUEO_VENTANA_MIN: '10',
        BLOQUEO_DURACION_MIN: '20',
      }),
      { umbral: 8, ventanaMin: 10, duracionMin: 20 }
    );
  });

  it('no baja de 5/1/1 con cero, negativos o texto', () => {
    assert.equal(leerBloqueo({ BLOQUEO_UMBRAL: '0' }).umbral, 5);
    assert.equal(leerBloqueo({ BLOQUEO_UMBRAL: '-4' }).umbral, 5);
    assert.equal(leerBloqueo({ BLOQUEO_UMBRAL: 'abc' }).umbral, 5);
    assert.equal(leerBloqueo({ BLOQUEO_VENTANA_MIN: '0' }).ventanaMin, 1);
    assert.equal(leerBloqueo({ BLOQUEO_VENTANA_MIN: '-9' }).ventanaMin, 1);
    assert.equal(leerBloqueo({ BLOQUEO_DURACION_MIN: '0' }).duracionMin, 1);
    assert.equal(leerBloqueo({ BLOQUEO_DURACION_MIN: 'texto' }).duracionMin, 1);
  });
});

const IP_A = '127.0.0.1';
const IP_B = '127.0.0.2';
const IP_C = '127.0.0.3';

async function limpiarIntentos() {
  await query('TRUNCATE intentos_login RESTART IDENTITY');
}

async function insertarFallos(correo, ip, cantidad, motivo, minutosAtras = 0) {
  for (let i = 0; i < cantidad; i += 1) {
    await query(
      `INSERT INTO intentos_login (correo, ip_origen, exitoso, motivo, creado_en)
       VALUES ($1, $2, FALSE, $3, NOW() - ($4::int * INTERVAL '1 minute'))`,
      [correo, ip, motivo || 'contrasena_invalida', minutosAtras]
    );
  }
}

describe('CTL-T1-C05 — bloqueo por correo e IP', () => {
  beforeEach(limpiarIntentos);

  it('4 fallos no bloquean; el quinto bloquea por correo', async () => {
    await insertarFallos('cuenta1@example.test', IP_A, 4);

    let estado = await verificarBloqueo('cuenta1@example.test', IP_A);
    assert.equal(estado.bloqueado, false);
    assert.equal(estado.reintentarEnSegundos, 0);

    await insertarFallos('cuenta1@example.test', IP_A, 1);
    estado = await verificarBloqueo('cuenta1@example.test', IP_A);
    assert.equal(estado.bloqueado, true);
    assert.ok(estado.reintentarEnSegundos > 0);
    assert.ok(estado.reintentarEnSegundos <= 15 * 60);
  });

  it('5 fallos de otra cuenta desde la misma IP bloquean por IP', async () => {
    await insertarFallos('atacante@example.test', IP_A, 5);

    const estado = await verificarBloqueo('otra-cuenta@example.test', IP_A);
    assert.equal(estado.bloqueado, true);
    assert.ok(estado.reintentarEnSegundos > 0);
  });

  it('5 fallos de la misma cuenta desde otra IP bloquean por correo', async () => {
    await insertarFallos('cuenta2@example.test', IP_B, 5);

    const estado = await verificarBloqueo('cuenta2@example.test', IP_C);
    assert.equal(estado.bloqueado, true);
  });

  it('totp_invalido no cuenta para el bloqueo de contrasena', async () => {
    await insertarFallos('cuenta3@example.test', IP_A, 5, 'totp_invalido');

    const estado = await verificarBloqueo('cuenta3@example.test', IP_A);
    assert.equal(estado.bloqueado, false);
  });

  it('un motivo fuera de la lista blanca no cuenta', async () => {
    await insertarFallos('cuenta4@example.test', IP_A, 5, 'motivo_desconocido');

    const estado = await verificarBloqueo('cuenta4@example.test', IP_A);
    assert.equal(estado.bloqueado, false);
  });

  it('la ventana vencida desbloquea automaticamente', async () => {
    await insertarFallos('cuenta5@example.test', IP_A, 5, 'contrasena_invalida', 16);

    const estado = await verificarBloqueo('cuenta5@example.test', IP_A);
    assert.equal(estado.bloqueado, false);
  });

  it('un login exitoso no borra los fallos de la ventana', async () => {
    await insertarFallos('cuenta6@example.test', IP_A, 4);
    await registrarIntentoLogin({
      correo: 'cuenta6@example.test',
      ipOrigen: IP_A,
      exitoso: true,
      motivo: 'login_ok',
    });

    let estado = await verificarBloqueo('cuenta6@example.test', IP_A);
    assert.equal(estado.bloqueado, false);

    await insertarFallos('cuenta6@example.test', IP_A, 1);
    estado = await verificarBloqueo('cuenta6@example.test', IP_A);
    assert.equal(estado.bloqueado, true);
  });

  it('normaliza correo e IPv4 mapeada al registrar y al verificar', async () => {
    for (let i = 0; i < 5; i += 1) {
      await registrarIntentoLogin({
        correo: '  Cuenta7@Example.Test ',
        ipOrigen: '::ffff:127.0.0.7',
        exitoso: false,
        motivo: 'contrasena_invalida',
      });
    }

    const estado = await verificarBloqueo('cuenta7@example.test', '127.0.0.7');
    assert.equal(estado.bloqueado, true);
  });
});

const CORREO_OK = 'estudiante1@example.test';
const CLAVE_OK = 'Estudiante123';
const CORREO_INACTIVO = 'estudiante4@example.test';
const CLAVE_INCORRECTA = 'ClaveIncorrecta2026!';

describe('CTL-T1-C05 — login HTTP 423/401 y auditoria', () => {
  let server;
  let baseUrl;

  before(async () => {
    await query('UPDATE usuarios SET activo = FALSE WHERE correo = $1', [CORREO_INACTIVO]);
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    });
  });

  beforeEach(async () => {
    await limpiarIntentos();
    await query("DELETE FROM auditoria_iam WHERE evento = 'BLOQUEO_LOGIN'");
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await query('UPDATE usuarios SET activo = TRUE WHERE correo = $1', [CORREO_INACTIVO]);
    await query('DELETE FROM sesiones WHERE usuario_id = (SELECT id FROM usuarios WHERE correo = $1)', [CORREO_OK]);
    await query('DELETE FROM auditoria_iam WHERE evento = $1', ['BLOQUEO_LOGIN']);
    await limpiarIntentos();
  });

  async function login(correo, contrasena) {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ correo, contrasena }),
    });
    return {
      status: res.status,
      retryAfter: res.headers.get('retry-after'),
      body: await res.json().catch(() => ({})),
    };
  }

  it('401 identico para inexistente, inactiva y contrasena incorrecta', async () => {
    const inexistente = await login('no-existe-c05@example.test', CLAVE_INCORRECTA);
    const inactiva = await login(CORREO_INACTIVO, CLAVE_INCORRECTA);
    const incorrecta = await login(CORREO_OK, CLAVE_INCORRECTA);

    for (const respuesta of [inexistente, inactiva, incorrecta]) {
      assert.equal(respuesta.status, 401);
      assert.deepEqual(respuesta.body, { error: 'Credenciales invalidas' });
      assert.equal(respuesta.retryAfter, null);
    }
  });

  it('5 fallos + 6.o intento devuelven 423 con Retry-After y sin tokens', async () => {
    for (let i = 0; i < 5; i += 1) {
      const fallo = await login(CORREO_OK, CLAVE_INCORRECTA);
      assert.equal(fallo.status, 401);
    }

    const bloqueado = await login(CORREO_OK, CLAVE_OK);
    assert.equal(bloqueado.status, 423);
    assert.equal(bloqueado.body.error, 'Cuenta temporalmente bloqueada');
    assert.ok(Number.isInteger(bloqueado.body.reintentarEnSegundos));
    assert.ok(bloqueado.body.reintentarEnSegundos > 0);
    assert.equal(bloqueado.retryAfter, String(bloqueado.body.reintentarEnSegundos));
    assert.equal(bloqueado.body.accessToken, undefined);

    const filas = await query('SELECT COUNT(*)::int AS total FROM intentos_login');
    assert.equal(filas.rows[0].total, 5);

    const auditados = await query(
      "SELECT COUNT(*)::int AS total FROM auditoria_iam WHERE evento = 'BLOQUEO_LOGIN'"
    );
    assert.equal(auditados.rows[0].total, 1);

    const detalle = await query(
      "SELECT detalle FROM auditoria_iam WHERE evento = 'BLOQUEO_LOGIN' ORDER BY id DESC LIMIT 1"
    );
    assert.doesNotMatch(detalle.rows[0].detalle, /estudiante1|Estudiante123/);
  });

  it('un intento bloqueado no se registra ni extiende la ventana', async () => {
    for (let i = 0; i < 5; i += 1) {
      await login(CORREO_OK, CLAVE_INCORRECTA);
    }

    const primero = await login(CORREO_OK, CLAVE_INCORRECTA);
    assert.equal(primero.status, 423);

    await new Promise((resolve) => setTimeout(resolve, 1100));
    const segundo = await login(CORREO_OK, CLAVE_INCORRECTA);
    assert.equal(segundo.status, 423);
    assert.ok(Number(segundo.retryAfter) <= Number(primero.retryAfter));

    const filas = await query('SELECT COUNT(*)::int AS total FROM intentos_login');
    assert.equal(filas.rows[0].total, 5);
  });

  it('al vencer la ventana el login vuelve a evaluarse', async () => {
    for (let i = 0; i < 5; i += 1) {
      await login(CORREO_OK, CLAVE_INCORRECTA);
    }

    await query("UPDATE intentos_login SET creado_en = NOW() - INTERVAL '16 minutes'");

    const respuesta = await login(CORREO_OK, CLAVE_OK);
    assert.equal(respuesta.status, 200);
    assert.ok(respuesta.body.mfa_required || respuesta.body.mfa_enrolamiento_requerido);
    assert.equal(respuesta.body.accessToken, undefined);
  });

  it('50 intentos: los 5 primeros 401 y los 45 siguientes 423', async () => {
    for (let i = 1; i <= 50; i += 1) {
      const respuesta = await login(CORREO_OK, CLAVE_INCORRECTA);
      if (i <= 5) {
        assert.equal(respuesta.status, 401);
      } else {
        assert.equal(respuesta.status, 423);
        assert.ok(Number(respuesta.retryAfter) > 0);
      }
    }
  });
});

after(async () => {
  await closePool();
});

