'use strict';

const { query } = require('../config/db');

/**
 * Modulo de proteccion contra intentos fallidos de inicio de sesion.
 *
 * LINEA BASE v0.1 (Hallazgos ATA-01 y ATA-06 / Control futuro CTL-T1-C05):
 * No bloquea la cuenta ni la IP tras intentos fallidos consecutivos.
 * Solo registra el evento en intentos_login para evidencia de laboratorio.
 * En v0.3 (C3): 5 fallos en 15 min -> bloqueo de 15 min (HTTP 423/429),
 * contador por cuenta + IP y mensaje generico sin enumeracion de usuarios.
 */

async function verificarBloqueo(_correo, _ipOrigen) {
  return { bloqueado: false, reintentarEnSegundos: 0 };
}

async function registrarIntentoLogin({ correo, ipOrigen, exitoso, motivo }) {
  await query(
    `INSERT INTO intentos_login (correo, ip_origen, exitoso, motivo)
     VALUES ($1, $2, $3, $4)`,
    [correo, ipOrigen || '127.0.0.1', Boolean(exitoso), motivo]
  );
}

module.exports = {
  verificarBloqueo,
  registrarIntentoLogin,
};
