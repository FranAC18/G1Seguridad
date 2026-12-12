'use strict';

process.env.NODE_ENV = 'test';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/app');
const { query, closePool } = require('../src/config/db');
const { generate } = require('otplib');
const { obtenerSecreto } = require('../db/totp_lab');

let server;
let baseUrl;
let tokenAdmin;
let tokenEstudiante1;

async function loginConTotp(correo, contrasena) {
  const inicio = await reqJson('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ correo, contrasena }),
  });

  if (inicio.status !== 200 || inicio.body.accessToken) {
    return inicio;
  }

  if (!inicio.body.mfa_required) {
    throw new Error(`Login sin desafio TOTP para ${correo}`);
  }

  const codigo = await generate({
    secret: obtenerSecreto(correo),
    period: Number(process.env.TOTP_PERIOD || 30),
  });

  return reqJson('/api/auth/totp/verificar', {
    method: 'POST',
    body: JSON.stringify({
      desafioToken: inicio.body.desafioToken,
      codigo,
    }),
  });
}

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

describe('Smoke test SGA v0.1 — Gate 1', () => {
  before(async () => {
    // Aislamiento del test funcional: C02 cubre el anti-replay en iam.test.js.
    // Smoke debe poder repetirse dentro de la misma ventana TOTP de 30 s.
    await query(
      `UPDATE usuarios
       SET totp_ultimo_paso = NULL
       WHERE correo = ANY($1::text[])`,
      [['admin1@example.test', 'estudiante1@example.test']]
    );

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
    await closePool();
  });

  it('GET /api/health responde 200 y confirma conexion a PostgreSQL', async () => {
    const { status, body } = await reqJson('/api/health');
    assert.equal(status, 200);
    assert.equal(body.estado, 'ok');
    assert.equal(body.bd, 'conectada');
  });

  it('POST /api/auth/login autentica cuentas ficticias y devuelve token', async () => {
    const adminLogin = await loginConTotp('admin1@example.test', 'AdminLab2026!');
    assert.equal(adminLogin.status, 200);
    assert.ok(adminLogin.body.accessToken);
    assert.equal(adminLogin.body.usuario.rol, 'administrador');
    tokenAdmin = adminLogin.body.accessToken;

    const estLogin = await loginConTotp('estudiante1@example.test', 'Estudiante123');
    assert.equal(estLogin.status, 200);
    assert.equal(estLogin.body.usuario.rol, 'estudiante');
    tokenEstudiante1 = estLogin.body.accessToken;
  });

  it('GET /api/auth/perfil rechaza sin token y responde 200 con Bearer valido', async () => {
    const sinToken = await reqJson('/api/auth/perfil');
    assert.equal(sinToken.status, 401);

    const conToken = await reqJson('/api/auth/perfil', {
      headers: { Authorization: `Bearer ${tokenEstudiante1}` },
    });
    assert.equal(conToken.status, 200);
    assert.equal(conToken.body.usuario.correo, 'estudiante1@example.test');
  });

  it('CRUD completo de matriculas y notas funciona y limpia sus datos de prueba', async () => {
    const auth = { Authorization: `Bearer ${tokenAdmin}` };

    // Crear matricula temporal (estudiante 7 en materia 10, no existe en seed)
    const matCrear = await reqJson('/api/matriculas', {
      method: 'POST',
      headers: auth,
      body: JSON.stringify({ estudiante_id: 7, materia_id: 10, periodo: '2026-2S' }),
    });
    assert.equal(matCrear.status, 201);
    const matId = matCrear.body.matricula.id;

    // Crear nota asociada
    const notaCrear = await reqJson('/api/notas', {
      method: 'POST',
      headers: auth,
      body: JSON.stringify({
        matricula_id: matId,
        parcial_1: 8.0,
        parcial_2: 9.0,
        observacion: 'Registro smoke test',
      }),
    });
    assert.equal(notaCrear.status, 201);
    const notaId = notaCrear.body.nota.id;

    // Leer nota
    const notaLeer = await reqJson(`/api/notas/${notaId}`, { headers: auth });
    assert.equal(notaLeer.status, 200);
    assert.equal(Number(notaLeer.body.nota.nota_final), 8.5);

    // Actualizar nota
    const notaEditar = await reqJson(`/api/notas/${notaId}`, {
      method: 'PUT',
      headers: auth,
      body: JSON.stringify({
        parcial_1: 9.0,
        parcial_2: 9.5,
        observacion: 'Actualizada por smoke test',
      }),
    });
    assert.equal(notaEditar.status, 200);
    assert.equal(Number(notaEditar.body.nota.nota_final), 9.25);

    // Eliminar nota y matricula temporal
    const notaBorrar = await reqJson(`/api/notas/${notaId}`, {
      method: 'DELETE',
      headers: auth,
    });
    assert.equal(notaBorrar.status, 200);

    const matBorrar = await reqJson(`/api/matriculas/${matId}`, {
      method: 'DELETE',
      headers: auth,
    });
    assert.equal(matBorrar.status, 200);
  });

  it('GET /api/notas lista al menos 12 registros sembrados', async () => {
    const res = await reqJson('/api/notas', {
      headers: { Authorization: `Bearer ${tokenAdmin}` },
    });
    assert.equal(res.status, 200);
    assert.ok(res.body.total >= 12);
  });

  it('GET /api/materias y PATCH /api/usuarios/:id/estado funcionan y restauran estado', async () => {
    const auth = { Authorization: `Bearer ${tokenAdmin}` };

    const matList = await reqJson('/api/materias', { headers: auth });
    assert.equal(matList.status, 200);
    assert.ok(matList.body.total >= 10);

    const matDet = await reqJson('/api/materias/1', { headers: auth });
    assert.equal(matDet.status, 200);
    assert.equal(matDet.body.materia.codigo, 'SEG-801');

    // Desactivar estudiante6 (#12) y comprobar bloqueo en login
    const off = await reqJson('/api/usuarios/12/estado', {
      method: 'PATCH',
      headers: auth,
      body: JSON.stringify({ activo: false }),
    });
    assert.equal(off.status, 200);
    assert.equal(off.body.usuario.activo, false);

    const loginInactivo = await reqJson('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ correo: 'estudiante6@example.test', contrasena: 'EstudioLab6!' }),
    });
    assert.equal(loginInactivo.status, 401);
    assert.deepEqual(loginInactivo.body, { error: 'Credenciales invalidas' });

    // Reactivar estudiante6 (#12)
    const on = await reqJson('/api/usuarios/12/estado', {
      method: 'PATCH',
      headers: auth,
      body: JSON.stringify({ activo: true }),
    });
    assert.equal(on.status, 200);
    assert.equal(on.body.usuario.activo, true);
  });

  it('POST /api/auth/logout responde 200', async () => {
    const res = await reqJson('/api/auth/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenAdmin}` },
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.ok, true);
  });
});
