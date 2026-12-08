'use strict';

/**
 * Middleware de control de acceso basado en roles (RBAC) y propiedad de objeto.
 *
 * LINEA BASE v0.1 (Hallazgo ATA-02 IDOR/BOLA / Control futuro CTL-T1-C06):
 * - No aplica restriccion real de roles ni verifica que el usuario autenticado
 *   sea propietario del recurso solicitado por :id.
 * - En v0.3 (C3): denegar por defecto, validar rol desde la sesion del servidor
 *   y verificar propiedad (estudiante_id / docente_id) devolviendo HTTP 403.
 */

function requerirRoles(_rolesPermitidos) {
  return function middlewareRolesPermisivo(_req, _res, next) {
    // LINEA BASE v0.1: deja pasar cualquier usuario autenticado
    return next();
  };
}

function verificarPropiedadRecurso(_obtenerPropietarios) {
  return function middlewarePropiedadPermisivo(_req, _res, next) {
    // LINEA BASE v0.1 (IDOR/BOLA): no valida propiedad del recurso
    return next();
  };
}

module.exports = {
  requerirRoles,
  verificarPropiedadRecurso,
};
