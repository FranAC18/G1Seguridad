'use strict';

const { verificarToken } = require('../auth/tokens');

/**
 * Middleware de autenticacion por Bearer token.
 *
 * LINEA BASE v0.1 (Hallazgos ATA-03 y ATA-05 / Controles T1-C03 y T1-C04):
 * Valida unicamente la firma criptografica y expiracion del JWT sin consultar
 * si la sesion fue revocada por logout o desplazada por otro inicio de sesion.
 */
function requerirAutenticacion(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token de autenticacion requerido' });
  }

  const token = authHeader.slice(7).trim();
  try {
    const payload = verificarToken(token);

    // Defensa en profundidad (hallazgo PR #30): un desafio MFA nunca es una
    // credencial de sesion. Aunque su firma fuese valida, se rechaza aqui.
    if (payload.proposito || payload.tipo === 'mfa') {
      return res.status(401).json({ error: 'Token invalido o expirado' });
    }

    req.usuario = {
      id: payload.sub,
      correo: payload.correo,
      rol: payload.rol,
      nombre: payload.nombre,
      jti: payload.jti,
    };
    return next();
  } catch (_err) {
    return res.status(401).json({ error: 'Token invalido o expirado' });
  }
}

module.exports = { requerirAutenticacion };
