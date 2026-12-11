'use strict';

const { query } = require('../config/db');

/**
 * Middleware de control de acceso basado en roles (RBAC) y propiedad de objeto.
 *
 * CTL-T1-C06:
 * - El rol y el id salen de req.usuario, cargado desde la BD por
 *   requerirAutenticacion; nunca del body ni de la query.
 * - Denegar por defecto: un rol no listado recibe 403 sin datos.
 * - El recurso se carga una sola vez y se adjunta a req.recurso.
 * - Si el recurso no existe -> 404; si existe pero no es del usuario -> 403.
 * - Todo acceso denegado se registra en auditoria_iam (ACCESO_DENEGADO).
 */

function idPositivo(valor) {
  const numero = Number(valor);
  return Number.isInteger(numero) && numero > 0 ? numero : null;
}

async function denegar(req, res, accion) {
  try {
    await query(
      `INSERT INTO auditoria_iam (usuario_id, evento, recurso, resultado, ip_origen, detalle)
       VALUES ($1, 'ACCESO_DENEGADO', $2, 'denegado', $3, $4)`,
      [
        req.usuario?.id || null,
        String(req.originalUrl || req.path || '').slice(0, 120),
        req.ip || '127.0.0.1',
        `rol=${req.usuario?.rol || 'anonimo'}; accion=${accion}`,
      ]
    );
  } catch (_err) {
    // La auditoria no debe convertir un 403 en un 500.
  }
  return res.status(403).json({ error: 'Acceso denegado' });
}

function requerirRoles(rolesPermitidos) {
  const permitidos = Array.isArray(rolesPermitidos)
    ? rolesPermitidos
    : Array.from(arguments);

  return async function middlewareRoles(req, res, next) {
    try {
      if (!req.usuario || !permitidos.includes(req.usuario.rol)) {
        return await denegar(req, res, `rol:${permitidos.join('|')}`);
      }
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

function autorizarUsuario(accion) {
  return async function middlewareUsuario(req, res, next) {
    try {
      const id = idPositivo(req.params.id);
      if (!id) {
        return res.status(400).json({ error: 'Identificador de usuario invalido' });
      }

      const resultado = await query(
        'SELECT id, nombre_completo, rol FROM usuarios WHERE id = $1',
        [id]
      );
      if (resultado.rowCount === 0) {
        return res.status(404).json({ error: 'Usuario no encontrado' });
      }

      const esAdmin = req.usuario.rol === 'administrador';
      const esPropio = req.usuario.id === id;
      const permitido = accion === 'editar' || accion === 'leer'
        ? esAdmin || esPropio
        : esAdmin;

      if (!permitido) {
        return await denegar(req, res, `usuario:${accion}`);
      }

      req.recurso = resultado.rows[0];
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

function autorizarNota(accion) {
  return async function middlewareNota(req, res, next) {
    try {
      if (accion === 'crear') {
        const matriculaId = idPositivo(req.body?.matricula_id);
        if (!matriculaId) {
          return res.status(400).json({ error: 'Datos de calificacion invalidos' });
        }

        const resultado = await query(
          `SELECT mat.id AS matricula_id, mat.estudiante_id,
                  m.id AS materia_id, m.docente_id
           FROM matriculas mat
           JOIN materias m ON m.id = mat.materia_id
           WHERE mat.id = $1`,
          [matriculaId]
        );
        if (resultado.rowCount === 0) {
          return res.status(404).json({ error: 'Matricula no encontrada' });
        }

        const fila = resultado.rows[0];
        const permitido = req.usuario.rol === 'administrador'
          || (req.usuario.rol === 'docente' && fila.docente_id === req.usuario.id);
        if (!permitido) {
          return await denegar(req, res, 'nota:crear');
        }

        req.recurso = fila;
        return next();
      }

      const id = idPositivo(req.params.id);
      if (!id) {
        return res.status(400).json({ error: 'Identificador de nota invalido' });
      }

      const resultado = await query(
        `SELECT id, matricula_id, estudiante_id, docente_id
         FROM notas
         WHERE id = $1`,
        [id]
      );
      if (resultado.rowCount === 0) {
        return res.status(404).json({ error: 'Nota no encontrada' });
      }

      const fila = resultado.rows[0];
      const esAdmin = req.usuario.rol === 'administrador';
      const esDocenteDueno = req.usuario.rol === 'docente'
        && fila.docente_id === req.usuario.id;
      const esEstudianteDueno = req.usuario.rol === 'estudiante'
        && fila.estudiante_id === req.usuario.id;

      const permitido = accion === 'editar'
        ? esAdmin || esDocenteDueno
        : esAdmin || esDocenteDueno || esEstudianteDueno;

      if (!permitido) {
        return await denegar(req, res, `nota:${accion}`);
      }

      req.recurso = fila;
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

function autorizarMatricula(accion) {
  return async function middlewareMatricula(req, res, next) {
    try {
      const id = idPositivo(req.params.id);
      if (!id) {
        return res.status(400).json({ error: 'Identificador de matricula invalido' });
      }

      const resultado = await query(
        'SELECT id, estudiante_id, materia_id FROM matriculas WHERE id = $1',
        [id]
      );
      if (resultado.rowCount === 0) {
        return res.status(404).json({ error: 'Matricula no encontrada' });
      }

      const fila = resultado.rows[0];
      const rol = req.usuario.rol;
      let permitido = false;

      if (accion === 'leer') {
        permitido = rol === 'administrador'
          || rol === 'docente'
          || (rol === 'estudiante' && fila.estudiante_id === req.usuario.id);
      } else {
        permitido = rol === 'administrador';
      }

      if (!permitido) {
        return await denegar(req, res, `matricula:${accion}`);
      }

      req.recurso = fila;
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

function autorizarMateria(accion) {
  return async function middlewareMateria(req, res, next) {
    try {
      const id = idPositivo(req.params.id);
      if (!id) {
        return res.status(400).json({ error: 'Identificador de materia invalido' });
      }

      const resultado = await query(
        'SELECT id, codigo, nombre, docente_id FROM materias WHERE id = $1',
        [id]
      );
      if (resultado.rowCount === 0) {
        return res.status(404).json({ error: 'Materia no encontrada' });
      }

      const fila = resultado.rows[0];
      const rol = req.usuario.rol;
      let permitido = rol === 'administrador'
        || (rol === 'docente' && fila.docente_id === req.usuario.id);

      if (!permitido && rol === 'estudiante') {
        const matricula = await query(
          `SELECT 1
           FROM matriculas
           WHERE materia_id = $1 AND estudiante_id = $2
           LIMIT 1`,
          [id, req.usuario.id]
        );
        permitido = matricula.rowCount > 0;
      }

      if (!permitido) {
        return await denegar(req, res, `materia:${accion}`);
      }

      req.recurso = fila;
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

module.exports = {
  requerirRoles,
  autorizarUsuario,
  autorizarNota,
  autorizarMatricula,
  autorizarMateria,
};
