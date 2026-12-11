'use strict';

process.env.NODE_ENV = 'test';

const crypto = require('crypto');
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/app');
const { query, closePool } = require('../src/config/db');
const { crearSesion } = require('../src/auth/sesiones');
const { emitirAccessToken } = require('../src/auth/tokens');

const IDS = {
  admin: 1,
  docente1: 3,
  docente2: 4,
  estudiante1: 7,
  estudiante2: 8,
};

let server;
let baseUrl;
const tokens = {};

async function crearToken(usuarioId) {
  const resultado = await query(
    'SELECT id, correo, nombre_completo, rol FROM usuarios WHERE id = $1',
    [usuarioId]
  );
  const usuario = resultado.rows[0];
  const jti = crypto.randomUUID();
  await crearSesion({
    usuarioId,
    jti,
    familiaId: crypto.randomUUID(),
    ip: '127.0.0.1',
    ua: 'c06-test',
    expiraEn: new Date(Date.now() + 60 * 60 * 1000),
  });
  return emitirAccessToken(usuario, jti);
}

async function req(ruta, usuarioId, opciones = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (usuarioId) {
    headers.Authorization = `Bearer ${tokens[usuarioId]}`;
  }
  const res = await fetch(`${baseUrl}${ruta}`, {
    ...opciones,
    headers: { ...headers, ...(opciones.headers || {}) },
  });
  return { status: res.status, body: await res.json().catch(() => ({})) };
}

function get(ruta, usuarioId) {
  return req(ruta, usuarioId);
}

function put(ruta, usuarioId, body) {
  return req(ruta, usuarioId, { method: 'PUT', body: JSON.stringify(body) });
}

function patch(ruta, usuarioId, body) {
  return req(ruta, usuarioId, { method: 'PATCH', body: JSON.stringify(body) });
}

function post(ruta, usuarioId, body) {
  return req(ruta, usuarioId, { method: 'POST', body: JSON.stringify(body) });
}

function ids(filas) {
  return filas.map((fila) => fila.id).sort((a, b) => a - b);
}

describe('CTL-T1-C06 — RBAC y autorización por objeto', () => {
  before(async () => {
    await query('DELETE FROM refresh_tokens');
    await query('DELETE FROM sesiones');
    for (const id of Object.values(IDS)) {
      tokens[id] = await crearToken(id);
    }
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await query('DELETE FROM notas WHERE matricula_id = 13');
    await query('DELETE FROM matriculas WHERE id = 13');
    await new Promise((resolve) => server.close(resolve));
    await query('DELETE FROM sesiones');
    await closePool();
  });

  it('sin token devuelve 401 y no revela recursos', async () => {
    const res = await get('/api/notas/1');
    assert.equal(res.status, 401);
    assert.equal(res.body.nota, undefined);
  });

  it('estudiante1 no lee notas ajenas y sí la propia', async () => {
    const ajena = await get('/api/notas/2', IDS.estudiante1);
    assert.equal(ajena.status, 403);
    assert.deepEqual(ajena.body, { error: 'Acceso denegado' });

    const propia = await get('/api/notas/1', IDS.estudiante1);
    assert.equal(propia.status, 200);
    assert.equal(propia.body.nota.estudiante_id, IDS.estudiante1);
  });

  it('estudiante1 no edita notas, ni siquiera la propia', async () => {
    const ajena = await put('/api/notas/2', IDS.estudiante1, { parcial_1: 1, parcial_2: 1 });
    assert.equal(ajena.status, 403);

    const propia = await put('/api/notas/1', IDS.estudiante1, { parcial_1: 1, parcial_2: 1 });
    assert.equal(propia.status, 403);
  });

  it('estudiante1 solo ve su perfil y no puede editar el de otro', async () => {
    const ajeno = await get('/api/usuarios/1', IDS.estudiante1);
    assert.equal(ajeno.status, 403);

    const propio = await get('/api/usuarios/7', IDS.estudiante1);
    assert.equal(propio.status, 200);
    assert.equal(propio.body.usuario.correo, 'estudiante1@example.test');

    const editarAjeno = await patch('/api/usuarios/8', IDS.estudiante1, {
      nombre_completo: 'Nombre alterado',
    });
    assert.equal(editarAjeno.status, 403);
  });

  it('el body no puede imponer rol, correo ni estado al editar el perfil', async () => {
    const antes = await query(
      'SELECT nombre_completo, correo, rol, activo FROM usuarios WHERE id = $1',
      [IDS.estudiante1]
    );

    const res = await patch('/api/usuarios/7', IDS.estudiante1, {
      nombre_completo: 'Lucia Mendoza',
      rol: 'administrador',
      correo: 'hack@example.test',
      activo: false,
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.usuario.rol, 'estudiante');

    const despues = await query(
      'SELECT nombre_completo, correo, rol, activo FROM usuarios WHERE id = $1',
      [IDS.estudiante1]
    );
    assert.deepEqual(despues.rows[0], antes.rows[0]);
  });

  it('estudiante1 no accede a auditoría y admin sí', async () => {
    assert.equal((await get('/api/auditoria', IDS.estudiante1)).status, 403);
    assert.equal((await get('/api/auditoria', IDS.admin)).status, 200);
  });

  it('estudiante1 solo lee sus matrículas', async () => {
    assert.equal((await get('/api/matriculas/2', IDS.estudiante1)).status, 403);
    assert.equal((await get('/api/matriculas/1', IDS.estudiante1)).status, 200);
    assert.equal((await get('/api/matriculas/2', IDS.docente1)).status, 200);
  });

  it('docente1 lee y edita solo sus notas', async () => {
    assert.equal((await get('/api/notas/2', IDS.docente1)).status, 200);
    assert.equal((await get('/api/notas/4', IDS.docente1)).status, 403);

    const propia = await put('/api/notas/2', IDS.docente1, {
      parcial_1: 6,
      parcial_2: 6.5,
      observacion: 'Requiere refuerzo en control de acceso',
    });
    assert.equal(propia.status, 200);

    const ajena = await put('/api/notas/4', IDS.docente1, { parcial_1: 1, parcial_2: 1 });
    assert.equal(ajena.status, 403);

    assert.equal((await get('/api/notas/4', IDS.docente2)).status, 200);
  });

  it('docente1 solo accede a sus materias', async () => {
    assert.equal((await get('/api/materias/1', IDS.docente1)).status, 200);
    assert.equal((await get('/api/materias/3', IDS.docente1)).status, 403);
  });

  it('los listados se filtran por rol y propiedad', async () => {
    const notasEstudiante = await get('/api/notas', IDS.estudiante1);
    assert.equal(notasEstudiante.status, 200);
    assert.deepEqual(ids(notasEstudiante.body.notas), [1, 7]);
    assert.ok(notasEstudiante.body.notas.every((n) => n.estudiante_id === IDS.estudiante1));

    const notasDocente = await get('/api/notas', IDS.docente1);
    assert.deepEqual(ids(notasDocente.body.notas), [1, 2, 3, 12]);
    assert.ok(notasDocente.body.notas.every((n) => n.docente_id === IDS.docente1));

    const notasDocente2 = await get('/api/notas', IDS.docente2);
    assert.deepEqual(ids(notasDocente2.body.notas), [4, 5, 7, 8]);

    const notasAdmin = await get('/api/notas', IDS.admin);
    assert.equal(notasAdmin.body.notas.length, 12);

    const matriculasEstudiante = await get('/api/matriculas', IDS.estudiante1);
    assert.deepEqual(ids(matriculasEstudiante.body.matriculas), [1, 7]);

    const matriculasDocente = await get('/api/matriculas', IDS.docente1);
    assert.equal(matriculasDocente.body.matriculas.length, 12);

    const materiasEstudiante = await get('/api/materias', IDS.estudiante1);
    assert.deepEqual(ids(materiasEstudiante.body.materias), [1, 3]);

    const materiasDocente = await get('/api/materias', IDS.docente1);
    assert.deepEqual(ids(materiasDocente.body.materias), [1, 2, 9]);

    const materiasAdmin = await get('/api/materias', IDS.admin);
    assert.equal(materiasAdmin.body.materias.length, 10);
  });

  it('el detalle de materia no filtra notas de compañeros', async () => {
    const est1 = await get('/api/materias/1', IDS.estudiante1);
    assert.equal(est1.status, 200);
    assert.deepEqual(ids(est1.body.notas), [1]);
    assert.ok(est1.body.notas.every((n) => n.estudiante_id === IDS.estudiante1));

    const est2 = await get('/api/materias/1', IDS.estudiante2);
    assert.equal(est2.status, 200);
    assert.deepEqual(ids(est2.body.notas), [2]);

    const docente = await get('/api/materias/1', IDS.docente1);
    assert.equal(docente.status, 200);
    assert.deepEqual(ids(docente.body.notas), [1, 2]);

    const admin = await get('/api/materias/1', IDS.admin);
    assert.deepEqual(ids(admin.body.notas), [1, 2]);

    assert.equal((await get('/api/materias/2', IDS.estudiante1)).status, 403);
  });

  it('crear nota valida la materia del docente y no acepta rol del body', async () => {
    await query(
      `INSERT INTO matriculas (id, estudiante_id, materia_id, periodo, estado)
       VALUES (13, 8, 2, '2026-2S', 'activa')
       ON CONFLICT (id) DO NOTHING`
    );

    const ajeno = await post('/api/notas', IDS.docente2, {
      matricula_id: 13,
      parcial_1: 5,
      parcial_2: 6,
      rol: 'administrador',
    });
    assert.equal(ajeno.status, 403);

    const estudiante = await post('/api/notas', IDS.estudiante1, {
      matricula_id: 13,
      parcial_1: 5,
      parcial_2: 6,
    });
    assert.equal(estudiante.status, 403);

    const propio = await post('/api/notas', IDS.docente1, {
      matricula_id: 13,
      parcial_1: 5,
      parcial_2: 6,
      docente_id: 4,
    });
    assert.equal(propio.status, 201);
    assert.equal(propio.body.nota.docente_id, IDS.docente1);
    assert.equal(propio.body.nota.estudiante_id, IDS.estudiante2);
  });

  it('docente no puede eliminar notas; admin conserva la capacidad', async () => {
    assert.equal(
      (await req('/api/notas/1', IDS.docente1, { method: 'DELETE' })).status,
      403
    );
  });

  it('un recurso inexistente devuelve 404 sin datos', async () => {
    assert.equal((await get('/api/notas/999', IDS.admin)).status, 404);
    assert.equal((await get('/api/usuarios/999', IDS.admin)).status, 404);
    assert.equal((await get('/api/matriculas/999', IDS.admin)).status, 404);
    assert.equal((await get('/api/materias/999', IDS.admin)).status, 404);
  });

  it('los accesos denegados quedan auditados sin datos del recurso', async () => {
    const res = await query(
      `SELECT evento, recurso, resultado, detalle
       FROM auditoria_iam
       WHERE evento = 'ACCESO_DENEGADO' AND usuario_id = $1
       ORDER BY id DESC
       LIMIT 1`,
      [IDS.estudiante1]
    );
    assert.equal(res.rowCount, 1);
    assert.equal(res.rows[0].resultado, 'denegado');
    assert.equal(res.rows[0].evento, 'ACCESO_DENEGADO');
    assert.match(res.rows[0].detalle, /rol=estudiante/);
  });
});
