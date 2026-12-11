'use strict';

const crypto = require('crypto');
const config = require('../src/config/env');

if (config.nodeEnv === 'production') {
  throw new Error('totp_lab.js contiene secretos ficticios y no debe cargarse en produccion');
}

/**
 * Secretos TOTP ficticios y deterministas para el laboratorio.
 *
 * ADVERTENCIA: estos valores NO son secretos reales. En produccion este
 * archivo y el helper de codigos no deben existir; los secretos se generan
 * por usuario y se guardan cifrados.
 */

const ALFABETO_BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

const USUARIOS_LAB = [
  'admin1@example.test',
  'admin2@example.test',
  'docente1@example.test',
  'docente2@example.test',
  'docente3@example.test',
  'docente4@example.test',
  'estudiante1@example.test',
  'estudiante2@example.test',
  'estudiante3@example.test',
  'estudiante4@example.test',
  'estudiante5@example.test',
  'estudiante6@example.test',
];

const CORREO_SIN_TOTP = 'estudiante6@example.test';

function codificarBase32(buffer) {
  let bits = 0;
  let valor = 0;
  let salida = '';

  for (const byte of buffer) {
    valor = (valor << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      salida += ALFABETO_BASE32[(valor >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }

  if (bits > 0) {
    salida += ALFABETO_BASE32[(valor << (5 - bits)) & 31];
  }

  return salida;
}

function crearSecreto(correo) {
  // 20 bytes = 160 bits, codificados en 32 caracteres base32.
  const digest = crypto
    .createHash('sha256')
    .update(`sga-totp-lab:${correo}`)
    .digest()
    .subarray(0, 20);
  return codificarBase32(digest);
}

const SECRETOS_POR_CORREO = Object.freeze(
  Object.fromEntries(USUARIOS_LAB.map((correo) => [correo, crearSecreto(correo)]))
);

function obtenerSecreto(correo) {
  const normalizado = String(correo || '').trim().toLowerCase();
  const secreto = SECRETOS_POR_CORREO[normalizado];
  if (!secreto) {
    throw new Error(`No hay secreto TOTP de laboratorio para ${normalizado}`);
  }
  return secreto;
}

async function codigoActual(correo, period) {
  const { generate } = require('otplib');
  return generate({
    secret: obtenerSecreto(correo),
    period: Number(period || process.env.TOTP_PERIOD || 30),
  });
}

module.exports = {
  USUARIOS_LAB,
  CORREO_SIN_TOTP,
  SECRETOS_POR_CORREO,
  obtenerSecreto,
  codigoActual,
};
