'use strict';

const express = require('express');
const { query } = require('../config/db');
const { requerirAutenticacion } = require('../middleware/autenticacion');
const { requerirRoles } = require('../middleware/autorizacion');

const router = express.Router();
router.use(requerirAutenticacion);

// GET /api/auditoria — Debe restringirse solo a administrador en v0.3 (T1-C06)
router.get('/', requerirRoles(['administrador']), async (_req, res, next) => {
  try {
    const resDb = await query(
      `SELECT id, usuario_id, evento, recurso, resultado, ip_origen, detalle, creado_en
       FROM auditoria_iam
       ORDER BY id DESC
       LIMIT 50`
    );
    return res.status(200).json({ total: resDb.rowCount, eventos: resDb.rows });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
