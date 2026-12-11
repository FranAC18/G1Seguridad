'use strict';

const { query } = require('../config/db');
const config = require('../config/env');

/**
 * Modulo de proteccion contra intentos fallidos de inicio de sesion.
 *
 * CTL-T1-C05: 5 fallos de contrasena en 15 minutos bloquean la cuenta y la
 * IP durante 15 minutos. Solo cuentan los motivos de contrasena de la lista
 * blanca; los fallos TOTP no intervienen en este contador.
 */

const MOTIVOS_CONTRASENA = [
  'usuario_no_existe',
  'cuenta_inactiva',
  'contrasena_invalida',
];

const SQL_BLOQUEO = `
  WITH fallos AS (
    SELECT correo, ip_origen, creado_en
    FROM intentos_login
    WHERE exitoso = FALSE
      AND motivo = ANY($6::text[])
      AND creado_en >= NOW() - ($1::int * INTERVAL '1 minute')
  ),
  grupos AS (
    SELECT 'correo' AS tipo, COUNT(*) AS total, MAX(creado_en) AS ultimo
    FROM fallos
    WHERE correo = $2
    UNION ALL
    SELECT 'ip' AS tipo, COUNT(*) AS total, MAX(creado_en) AS ultimo
    FROM fallos
    WHERE ip_origen = $3
  )
  SELECT tipo, total, ultimo,
         CEIL(EXTRACT(EPOCH FROM (
           ultimo + ($4::int * INTERVAL '1 minute') - NOW()
         ))) AS segundos
  FROM grupos
  WHERE total >= $5
  ORDER BY segundos DESC
  LIMIT 1
`;

function normalizarCorreo(correo) {
  return String(correo || '').trim().toLowerCase();
}

function normalizarIp(ipOrigen) {
  return String(ipOrigen || '').trim().replace(/^::ffff:/i, '') || '127.0.0.1';
}

async function verificarBloqueo(correo, ipOrigen) {
  const { rows } = await query(SQL_BLOQUEO, [
    config.bloqueo.ventanaMin,
    normalizarCorreo(correo),
    normalizarIp(ipOrigen),
    config.bloqueo.duracionMin,
    config.bloqueo.umbral,
    MOTIVOS_CONTRASENA,
  ]);

  if (rows.length === 0) {
    return { bloqueado: false, reintentarEnSegundos: 0 };
  }

  const segundos = Number(rows[0].segundos);
  if (!Number.isFinite(segundos) || segundos <= 0) {
    return { bloqueado: false, reintentarEnSegundos: 0 };
  }

  return {
    bloqueado: true,
    reintentarEnSegundos: Math.max(1, Math.ceil(segundos)),
  };
}

async function registrarIntentoLogin({ correo, ipOrigen, exitoso, motivo }) {
  await query(
    `INSERT INTO intentos_login (correo, ip_origen, exitoso, motivo)
     VALUES ($1, $2, $3, $4)`,
    [normalizarCorreo(correo), normalizarIp(ipOrigen), Boolean(exitoso), motivo]
  );
}

module.exports = {
  verificarBloqueo,
  registrarIntentoLogin,
  normalizarIp,
};
