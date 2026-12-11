'use strict';

const { verificarAccessToken } = require('../auth/tokens');
const { verificarSesionActiva } = require('../auth/sesiones');

/**
 * Middleware de autenticacion por Bearer token.
 *
 * CTL-T1-C03/C04: valida la firma y el tipo del access JWT, y ademas consulta
 * en BD que la sesion siga activa y vigente. El rol y el estado del usuario se
 * cargan desde la BD; no se confia en el rol incluido en el token.
 */
async function requerirAutenticacion(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token de autenticacion requerido' });
  }

  const token = authHeader.slice(7).trim();

  let payload;
  try {
    payload = verificarAccessToken(token);
  } catch (_err) {
    return res.status(401).json({ error: 'Token invalido o expirado' });
  }

  // Defensa en profundidad: un desafio MFA nunca es una credencial de sesion.
  if (payload.proposito || payload.tipo !== 'access' || !payload.jti || !payload.sub) {
    return res.status(401).json({ error: 'Token invalido o expirado' });
  }

  try {
    const usuario = await verificarSesionActiva(payload.jti, payload.sub);
    if (!usuario) {
      return res.status(401).json({
        error: 'Sesion invalida o expirada',
        codigo: 'sesion_invalida',
      });
    }

    req.usuario = {
      id: usuario.id,
      correo: usuario.correo,
      nombre: usuario.nombre_completo,
      rol: usuario.rol,
      jti: payload.jti,
    };

    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = { requerirAutenticacion };
