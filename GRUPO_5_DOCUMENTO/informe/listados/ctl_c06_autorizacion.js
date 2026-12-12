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
