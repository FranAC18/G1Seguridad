'use strict';

const express = require('express');
const { query } = require('../config/db');
const { requerirAutenticacion } = require('../middleware/autenticacion');
const { requerirRoles, autorizarMatricula } = require('../middleware/autorizacion');

const router = express.Router();
router.use(requerirAutenticacion);

// GET /api/matriculas — admin y docente leen todas; estudiante solo las propias
router.get('/', async (req, res, next) => {
  try {
    const rol = req.usuario.rol;
    const usuarioId = req.usuario.id;
    let filtro = 'TRUE';
    let parametros = [];

    if (rol === 'estudiante') {
      filtro = 'mat.estudiante_id = $1';
      parametros = [usuarioId];
    } else if (rol !== 'administrador' && rol !== 'docente') {
      return res.status(403).json({ error: 'Acceso denegado' });
    }

    const resDb = await query(
      `SELECT mat.id, mat.estudiante_id, u.nombre_completo AS estudiante,
              mat.materia_id, m.codigo AS materia_codigo, m.nombre AS materia_nombre,
              mat.periodo, mat.estado, mat.creado_en
       FROM matriculas mat
       JOIN usuarios u ON u.id = mat.estudiante_id
       JOIN materias m ON m.id = mat.materia_id
       WHERE ${filtro}
       ORDER BY mat.id ASC`,
      parametros
    );
    return res.status(200).json({ total: resDb.rowCount, matriculas: resDb.rows });
  } catch (err) {
    return next(err);
  }
});

// GET /api/matriculas/:id — Objetivo IDOR/BOLA en v0.1
router.get('/:id', autorizarMatricula('leer'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Identificador de matricula invalido' });
    }
    const resDb = await query(
      `SELECT mat.id, mat.estudiante_id, u.nombre_completo AS estudiante,
              mat.materia_id, m.codigo AS materia_codigo, m.nombre AS materia_nombre,
              mat.periodo, mat.estado, mat.creado_en
       FROM matriculas mat
       JOIN usuarios u ON u.id = mat.estudiante_id
       JOIN materias m ON m.id = mat.materia_id
       WHERE mat.id = $1`,
      [id]
    );
    if (resDb.rowCount === 0) {
      return res.status(404).json({ error: 'Matricula no encontrada' });
    }
    return res.status(200).json({ matricula: resDb.rows[0] });
  } catch (err) {
    return next(err);
  }
});

// POST /api/matriculas
router.post('/', requerirRoles(['administrador']), async (req, res, next) => {
  try {
    const estudianteId = Number(req.body?.estudiante_id);
    const materiaId = Number(req.body?.materia_id);
    const periodo = String(req.body?.periodo || '2026-2S').trim();

    if (!Number.isInteger(estudianteId) || !Number.isInteger(materiaId)) {
      return res.status(400).json({ error: 'estudiante_id y materia_id son obligatorios' });
    }

    const insertRes = await query(
      `INSERT INTO matriculas (estudiante_id, materia_id, periodo, estado)
       VALUES ($1, $2, $3, 'activa')
       RETURNING *`,
      [estudianteId, materiaId, periodo]
    );
    return res.status(201).json({ matricula: insertRes.rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'El estudiante ya esta matriculado en esa materia y periodo' });
    }
    return next(err);
  }
});

// DELETE /api/matriculas/:id
router.delete('/:id', requerirRoles(['administrador']), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Identificador de matricula invalido' });
    }
    const delRes = await query('DELETE FROM matriculas WHERE id = $1 RETURNING id', [id]);
    if (delRes.rowCount === 0) {
      return res.status(404).json({ error: 'Matricula no encontrada' });
    }
    return res.status(200).json({ ok: true, idEliminado: delRes.rows[0].id });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
