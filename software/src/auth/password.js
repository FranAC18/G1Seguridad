'use strict';

const crypto = require('crypto');

/**
 * Modulo de almacenamiento y verificacion de contrasenas.
 *
 * LINEA BASE v0.1 (Hallazgo INS-01 / Control futuro CTL-T1-C01):
 * Utiliza SHA-1 sin sal, algoritmo rapido y vulnerable a fuerza bruta y
 * tablas arcoiris. En v0.3 (C3) debe reemplazarse por Argon2id (m=64MB, t=3, p=1)
 * o bcrypt (coste >= 12) con rehash automatico y politica de longitud >= 12.
 */

function generarHashContrasena(contrasenaPlana) {
  return crypto.createHash('sha1').update(String(contrasenaPlana)).digest('hex');
}

async function verificarContrasena(contrasenaPlana, hashAlmacenado) {
  const hashCalculado = generarHashContrasena(contrasenaPlana);
  return hashCalculado === hashAlmacenado;
}

module.exports = {
  generarHashContrasena,
  verificarContrasena,
};
