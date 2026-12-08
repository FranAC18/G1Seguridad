'use strict';

const { query } = require('../config/db');

/**
 * Modulo de gestion de sesiones de usuario.
 *
 * LINEA BASE v0.1 (Hallazgo ATA-05 / Control futuro CTL-T1-C04):
 * Permite multiples sesiones concurrentes activas para un mismo usuario:
 * cada login inserta un registro activo sin invalidar las sesiones previas.
 * En v0.3 (C3): al autenticar se revocan sesiones anteriores del usuario y
 * el middleware de autenticacion verifica que el jti siga activo en BD.
 */

async function registrarSesion({ usuarioId, jti, ipOrigen, userAgent }) {
  const expiraEn = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await query(
    `INSERT INTO sesiones (usuario_id, jti, activa, ip_origen, user_agent, expira_en)
     VALUES ($1, $2, TRUE, $3, $4, $5)`,
    [usuarioId, jti, ipOrigen || '127.0.0.1', userAgent || 'desconocido', expiraEn]
  );
}

async function contarSesionesActivas(usuarioId) {
  const res = await query(
    `SELECT COUNT(*)::int AS total
     FROM sesiones
     WHERE usuario_id = $1 AND activa = TRUE AND expira_en > NOW()`,
    [usuarioId]
  );
  return res.rows[0].total;
}

async function revocarSesionPorLogout(_jti) {
  // LINEA BASE v0.1 (ATA-03): no revoca la sesion en servidor
  return false;
}

module.exports = {
  registrarSesion,
  contarSesionesActivas,
  revocarSesionPorLogout,
};
