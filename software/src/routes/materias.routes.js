'use strict';

const express = require('express');
const { query } = require('../config/db');
const { requerirAutenticacion } = require('../middleware/autenticacion');
const { autorizarMateria } = require('../middleware/autorizacion');

const router = express.Router();
router.use(requerirAutenticacion);

// GET /api/materias — admin todas; docente las suyas; estudiante las inscritas
router.get('/', async (req, res, next) => {
  try {
    const rol = req.usuario.rol;
    const usuarioId = req.usuario.id;
    let filtro = 'TRUE';
    let parametros = [];

    if (rol === 'docente') {
      filtro = 'm.docente_id = $1';
      parametros = [usuarioId];
    } else if (rol === 'estudiante') {
      filtro = `EXISTS (
        SELECT 1 FROM matriculas mat_filtro
        WHERE mat_filtro.materia_id = m.id AND mat_filtro.estudiante_id = $1
      )`;
      parametros = [usuarioId];
    } else if (rol !== 'administrador') {
      return res.status(403).json({ error: 'Acceso denegado' });
    }

    const resDb = await query(
      `SELECT m.id, m.codigo, m.nombre, m.periodo, m.docente_id,
              u.nombre_completo AS docente,
              COUNT(DISTINCT mat.id)::int AS total_matriculas,
              COUNT(DISTINCT n.id)::int AS total_notas,
              COALESCE(ROUND(AVG(n.nota_final), 2), 0)::float AS promedio
       FROM materias m
       JOIN usuarios u ON u.id = m.docente_id
       LEFT JOIN matriculas mat ON mat.materia_id = m.id
       LEFT JOIN notas n ON n.matricula_id = mat.id
       WHERE ${filtro}
       GROUP BY m.id, u.nombre_completo
       ORDER BY m.id ASC`,
      parametros
    );
    return res.status(200).json({ total: resDb.rowCount, materias: resDb.rows });
  } catch (err) {
    return next(err);
  }
});

// GET /api/materias/:id — Detalle con notas; el estudiante solo ve las propias
router.get('/:id', autorizarMateria('detalle'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Identificador de materia invalido' });
    }
    const matRes = await query(
      `SELECT m.id, m.codigo, m.nombre, m.periodo, m.docente_id, u.nombre_completo AS docente
       FROM materias m
       JOIN usuarios u ON u.id = m.docente_id
       WHERE m.id = $1`,
      [id]
    );
    if (matRes.rowCount === 0) {
      return res.status(404).json({ error: 'Materia no encontrada' });
    }

    const esEstudiante = req.usuario.rol === 'estudiante';
    const filtroNotas = esEstudiante ? ' AND n.estudiante_id = $2' : '';
    const parametrosNotas = esEstudiante ? [id, req.usuario.id] : [id];

    const notasRes = await query(
      `SELECT n.id, n.matricula_id, n.estudiante_id, u.nombre_completo AS estudiante,
              u.correo AS estudiante_correo, n.parcial_1, n.parcial_2, n.nota_final, n.observacion
       FROM notas n
       JOIN matriculas mat ON mat.id = n.matricula_id
       JOIN usuarios u ON u.id = n.estudiante_id
       WHERE mat.materia_id = $1${filtroNotas}
       ORDER BY u.nombre_completo ASC`,
      parametrosNotas
    );
    return res.status(200).json({ materia: matRes.rows[0], notas: notasRes.rows });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
