'use strict';

const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const config = require('../config/env');

/**
 * Modulo de emision y validacion de tokens de sesion.
 *
 * CTL-T1-C03: access JWT corto (<= 15 min) con jti y tipo 'access'; refresh
 * opaco de 48 bytes aleatorios (>= 256 bits) del que solo se persiste su
 * SHA-256. El refresh no es JWT y no se puede verificar sin consultar la BD.
 */

function emitirAccessToken(usuario, jti) {
  if (!jti) {
    throw new Error('El jti es obligatorio para emitir el access token');
  }

  return jwt.sign(
    {
      sub: usuario.id,
      correo: usuario.correo,
      rol: usuario.rol,
      nombre: usuario.nombre_completo,
      jti,
      tipo: 'access',
    },
    config.jwtSecret,
    { expiresIn: config.accessTokenTtl, algorithm: 'HS256' }
  );
}

function generarRefreshToken() {
  return crypto.randomBytes(48).toString('base64url');
}

function hashRefreshToken(token) {
  return crypto.createHash('sha256').update(String(token ?? ''), 'utf8').digest('hex');
}

function verificarAccessToken(token) {
  const payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
  if (payload.tipo !== 'access') {
    throw new Error('Tipo de token invalido');
  }
  return payload;
}

module.exports = {
  emitirAccessToken,
  generarRefreshToken,
  hashRefreshToken,
  verificarAccessToken,
};
