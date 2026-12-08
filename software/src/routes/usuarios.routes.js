'use strict';

const express = require('express');
const { query } = require('../config/db');
const { requerirAutenticacion } = require('../middleware/autenticacion');
const { requerirRoles, verificarPropiedadRecurso } = require('../middleware/autorizacion');

const router = express.Router();
router.use(requerirAutenticacion);

// GET /api/usuarios — En v0.1 accesible para cualquier rol autenticado (ATA-02 / T1-C06)
router.get('/', requerirRoles(['administrador']), async (_req, res, next) => {
  try {
    const resDb = await query(
      `SELECT id, nombre_completo, correo, rol, totp_habilitado, activo, creado_en
       FROM usuarios
       ORDER BY id ASC`
    );
    return res.status(200).json({ total: resDb.rowCount, usuarios: resDb.rows });
  } catch (err) {
    return next(err);
  }
});

// GET /api/usuarios/:id — Objetivo IDOR/BOLA: usuario A consulta perfil de usuario B
router.get('/:id', verificarPropiedadRecurso('usuarios'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Identificador de usuario invalido' });
    }
    const resDb = await query(
      `SELECT id, nombre_completo, correo, rol, totp_habilitado, activo, creado_en
       FROM usuarios
       WHERE id = $1`,
      [id]
    );
    if (resDb.rowCount === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    return res.status(200).json({ usuario: resDb.rows[0] });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/usuarios/:id — Actualiza datos individuales del perfil (nombre_completo)
router.patch('/:id', verificarPropiedadRecurso('usuarios'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const nombreCompleto = String(req.body?.nombre_completo || '').trim();
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Identificador de usuario invalido' });
    }
    if (nombreCompleto.length < 3 || nombreCompleto.length > 120) {
      return res.status(400).json({ error: 'El nombre debe tener entre 3 y 120 caracteres' });
    }
    const upRes = await query(
      `UPDATE usuarios
       SET nombre_completo = $1
       WHERE id = $2
       RETURNING id, nombre_completo, correo, rol, totp_habilitado, activo, creado_en`,
      [nombreCompleto, id]
    );
    if (upRes.rowCount === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    return res.status(200).json({ usuario: upRes.rows[0] });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/usuarios/:id/estado — Cambia estado activo/inactivo (solo admin en v0.3 / T1-C06)
router.patch('/:id/estado', requerirRoles(['administrador']), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Identificador de usuario invalido' });
    }
    if (typeof req.body?.activo !== 'boolean') {
      return res.status(400).json({ error: 'El campo activo debe ser booleano' });
    }
    const upRes = await query(
      `UPDATE usuarios
       SET activo = $1
       WHERE id = $2
       RETURNING id, nombre_completo, correo, rol, totp_habilitado, activo, creado_en`,
      [req.body.activo, id]
    );
    if (upRes.rowCount === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    return res.status(200).json({ usuario: upRes.rows[0] });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
