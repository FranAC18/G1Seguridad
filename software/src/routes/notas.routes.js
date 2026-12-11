'use strict';

const express = require('express');
const { query } = require('../config/db');
const { requerirAutenticacion } = require('../middleware/autenticacion');
const { requerirRoles, autorizarNota } = require('../middleware/autorizacion');

const router = express.Router();
router.use(requerirAutenticacion);

// GET /api/notas — Lista calificaciones filtradas por rol y propiedad (CTL-T1-C06)
router.get('/', async (req, res, next) => {
  try {
    const rol = req.usuario.rol;
    const usuarioId = req.usuario.id;
    let filtro;
    let parametros;

    if (rol === 'administrador') {
      filtro = 'TRUE';
      parametros = [];
    } else if (rol === 'docente') {
      filtro = 'n.docente_id = $1';
      parametros = [usuarioId];
    } else if (rol === 'estudiante') {
      filtro = 'n.estudiante_id = $1';
      parametros = [usuarioId];
    } else {
      return res.status(403).json({ error: 'Acceso denegado' });
    }

    const resDb = await query(
      `SELECT n.id, n.matricula_id, n.estudiante_id, u_est.nombre_completo AS estudiante,
              n.docente_id, u_doc.nombre_completo AS docente,
              m.id AS materia_id, m.codigo AS materia_codigo, m.nombre AS materia_nombre,
              n.parcial_1, n.parcial_2, n.nota_final, n.observacion, n.actualizado_en
       FROM notas n
       JOIN matriculas mat ON mat.id = n.matricula_id
       JOIN materias m ON m.id = mat.materia_id
       JOIN usuarios u_est ON u_est.id = n.estudiante_id
       JOIN usuarios u_doc ON u_doc.id = n.docente_id
       WHERE ${filtro}
       ORDER BY n.id ASC`,
      parametros
    );
    return res.status(200).json({ total: resDb.rowCount, notas: resDb.rows });
  } catch (err) {
    return next(err);
  }
});

// GET /api/notas/:id — Objetivo principal de ATA-02 (IDOR/BOLA lectura)
router.get('/:id', autorizarNota('leer'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Identificador de nota invalido' });
    }

    const resDb = await query(
      `SELECT n.id, n.matricula_id, n.estudiante_id, u_est.nombre_completo AS estudiante,
              n.docente_id, u_doc.nombre_completo AS docente,
              m.id AS materia_id, m.codigo AS materia_codigo, m.nombre AS materia_nombre,
              n.parcial_1, n.parcial_2, n.nota_final, n.observacion, n.actualizado_en
       FROM notas n
       JOIN matriculas mat ON mat.id = n.matricula_id
       JOIN materias m ON m.id = mat.materia_id
       JOIN usuarios u_est ON u_est.id = n.estudiante_id
       JOIN usuarios u_doc ON u_doc.id = n.docente_id
       WHERE n.id = $1`,
      [id]
    );
    if (resDb.rowCount === 0) {
      return res.status(404).json({ error: 'Nota no encontrada' });
    }
    return res.status(200).json({ nota: resDb.rows[0] });
  } catch (err) {
    return next(err);
  }
});

// POST /api/notas — Crea una calificacion asociada a una matricula sin nota
router.post(
  '/',
  requerirRoles(['administrador', 'docente']),
  autorizarNota('crear'),
  async (req, res, next) => {
    try {
      const { matricula_id, parcial_1, parcial_2, observacion = '' } = req.body || {};
      const matId = Number(matricula_id);
      const p1 = Number(parcial_1);
      const p2 = Number(parcial_2);

      if (!Number.isInteger(matId) || matId <= 0 || Number.isNaN(p1) || Number.isNaN(p2)) {
        return res.status(400).json({ error: 'Datos de calificacion invalidos' });
      }
      if (p1 < 0 || p1 > 10 || p2 < 0 || p2 > 10) {
        return res.status(400).json({ error: 'Las notas deben estar entre 0 y 10' });
      }

      const { estudiante_id, docente_id } = req.recurso;
      const notaFinal = Number(((p1 + p2) / 2).toFixed(2));

      const insertRes = await query(
        `INSERT INTO notas (matricula_id, estudiante_id, docente_id, parcial_1, parcial_2, nota_final, observacion)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING *`,
        [matId, estudiante_id, docente_id, p1, p2, notaFinal, String(observacion).slice(0, 255)]
      );

      return res.status(201).json({ nota: insertRes.rows[0] });
    } catch (err) {
      if (err.code === '23505') {
        return res.status(409).json({ error: 'La matricula ya tiene una nota registrada' });
      }
      return next(err);
    }
  }
);

// PUT /api/notas/:id — Objetivo principal de ATA-02 (IDOR/BOLA escritura)
router.put(
  '/:id',
  requerirRoles(['administrador', 'docente']),
  autorizarNota('editar'),
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Identificador de nota invalido' });
      }

      const p1 = Number(req.body?.parcial_1);
      const p2 = Number(req.body?.parcial_2);
      const observacion = String(req.body?.observacion ?? '').slice(0, 255);

      if (Number.isNaN(p1) || Number.isNaN(p2) || p1 < 0 || p1 > 10 || p2 < 0 || p2 > 10) {
        return res.status(400).json({ error: 'parcial_1 y parcial_2 deben estar entre 0 y 10' });
      }

      const notaFinal = Number(((p1 + p2) / 2).toFixed(2));
      const updateRes = await query(
        `UPDATE notas
         SET parcial_1 = $1, parcial_2 = $2, nota_final = $3, observacion = $4, actualizado_en = NOW()
         WHERE id = $5
         RETURNING *`,
        [p1, p2, notaFinal, observacion, id]
      );

      if (updateRes.rowCount === 0) {
        return res.status(404).json({ error: 'Nota no encontrada' });
      }
      return res.status(200).json({ nota: updateRes.rows[0] });
    } catch (err) {
      return next(err);
    }
  }
);

// DELETE /api/notas/:id
router.delete('/:id', requerirRoles(['administrador']), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Identificador de nota invalido' });
    }
    const delRes = await query('DELETE FROM notas WHERE id = $1 RETURNING id', [id]);
    if (delRes.rowCount === 0) {
      return res.status(404).json({ error: 'Nota no encontrada' });
    }
    return res.status(200).json({ ok: true, idEliminado: delRes.rows[0].id });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
