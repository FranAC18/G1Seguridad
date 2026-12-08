'use strict';

const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const config = require('../config/env');

/**
 * Modulo de emision y validacion de tokens de sesion.
 *
 * LINEA BASE v0.1 (Hallazgo ATA-03 / Control futuro CTL-T1-C03):
 * - Access token JWT con vida larga (24h por defecto) y validacion sin estado.
 * - Refresh token reutilizable sin hash en BD ni rotacion de familia.
 * - El cierre de sesion (logout) no revoca el token en servidor.
 * En v0.3 (C3): access <= 15 min, refresh opaco >= 256 bits hasheado en BD,
 * rotacion de un solo uso y revocacion de toda la familia ante reutilizacion.
 */

function emitirParTokens(usuario) {
  const jti = crypto.randomUUID();
  const payload = {
    sub: usuario.id,
    correo: usuario.correo,
    rol: usuario.rol,
    nombre: usuario.nombre_completo,
    jti,
  };

  const accessToken = jwt.sign(payload, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });

  // Refresh token debil/estatico en v0.1 sin rotacion ni revocacion en servidor
  const refreshToken = jwt.sign(
    { sub: usuario.id, jti, tipo: 'refresh' },
    config.jwtSecret,
    { expiresIn: '7d' }
  );

  return {
    jti,
    accessToken,
    refreshToken,
    expiraEn: config.jwtExpiresIn,
  };
}

function verificarToken(token) {
  return jwt.verify(token, config.jwtSecret);
}

module.exports = {
  emitirParTokens,
  verificarToken,
};
