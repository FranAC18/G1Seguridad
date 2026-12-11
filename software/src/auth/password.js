'use strict';

const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const config = require('../config/env');

/**
 * Modulo de almacenamiento y verificacion de contrasenas.
 *
 * Control: CTL-T1-C01 (INS-01 / ATA-06).
 * - bcrypt con coste >= 12 para hashes nuevos.
 * - Compatibilidad de lectura con SHA-1 legado (40 hex) y rehash al login.
 * - Politica de longitud 12..72 bytes, sin reglas de composicion.
 * - HASH_SENUELO para igualar el coste cuando el usuario no existe.
 */

const LONGITUD_MINIMA = 12;
const LONGITUD_MAXIMA = 72;
const COSTO_OBJETIVO = Math.max(12, Number(config.bcryptCost) || 12);

// Hash bcrypt de una cadena aleatoria de 32 bytes. No se usa ninguna
// contrasena conocida: solo sirve para consumir tiempo cuando el correo no
// existe y reducir la enumeracion por temporizacion.
const HASH_SENUELO = '$2b$12$De32pNv2I5.GPwvzvNofXeK7s85OPqKtfm1cCFaMlCSA06x0bzYgK';

const CONTRASENAS_COMUNES = new Set([
  '123456789012',
  'password1234',
  'qwerty123456',
  'admin123456',
  'contrasena123',
  'verano2026!',
  'campus2026!',
]);

function bytesDe(contrasenaPlana) {
  return Buffer.byteLength(String(contrasenaPlana ?? ''), 'utf8');
}

function generarHashContrasena(contrasenaPlana) {
  const valor = String(contrasenaPlana ?? '');
  const bytes = bytesDe(valor);

  if (bytes === 0) {
    return Promise.reject(new Error('La contrasena no puede estar vacia'));
  }
  if (bytes > LONGITUD_MAXIMA) {
    return Promise.reject(
      new Error(`La contrasena no puede superar ${LONGITUD_MAXIMA} bytes`)
    );
  }

  return bcrypt.hash(valor, COSTO_OBJETIVO);
}

async function verificarContrasena(contrasenaPlana, hashAlmacenado) {
  const valor = String(contrasenaPlana ?? '');
  const hash = String(hashAlmacenado ?? '');

  if (/^\$2[aby]\$/.test(hash)) {
    try {
      return await bcrypt.compare(valor, hash);
    } catch (_err) {
      return false;
    }
  }

  // Compatibilidad con la linea base v0.1 (SHA-1 sin sal, 40 hex).
  if (/^[0-9a-f]{40}$/i.test(hash)) {
    const calculado = crypto.createHash('sha1').update(valor, 'utf8').digest();
    const almacenado = Buffer.from(hash, 'hex');
    if (almacenado.length !== calculado.length) return false;
    return crypto.timingSafeEqual(calculado, almacenado);
  }

  return false;
}

function necesitaRehash(hashAlmacenado) {
  const coincidencia = /^\$2[aby]\$(\d{2})\$/.exec(String(hashAlmacenado ?? ''));
  if (!coincidencia) return true;
  return Number(coincidencia[1]) < COSTO_OBJETIVO;
}

function validarPoliticaContrasena(contrasenaPlana) {
  if (typeof contrasenaPlana !== 'string') {
    return { ok: false, motivo: 'La contrasena debe ser texto' };
  }

  const bytes = bytesDe(contrasenaPlana);
  if (bytes < LONGITUD_MINIMA) {
    return {
      ok: false,
      motivo: `La contrasena debe tener al menos ${LONGITUD_MINIMA} bytes`,
    };
  }
  if (bytes > LONGITUD_MAXIMA) {
    return {
      ok: false,
      motivo: `La contrasena no puede superar ${LONGITUD_MAXIMA} bytes`,
    };
  }
  if (!contrasenaPlana.trim()) {
    return { ok: false, motivo: 'La contrasena no puede ser solo espacios' };
  }
  if (CONTRASENAS_COMUNES.has(contrasenaPlana.toLowerCase())) {
    return { ok: false, motivo: 'La contrasena es demasiado comun' };
  }

  return { ok: true, motivo: '' };
}

module.exports = {
  generarHashContrasena,
  verificarContrasena,
  necesitaRehash,
  validarPoliticaContrasena,
  HASH_SENUELO,
};
