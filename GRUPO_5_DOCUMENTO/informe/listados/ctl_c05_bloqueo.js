async function verificarBloqueo(correo, ipOrigen) {
  const { rows } = await query(SQL_BLOQUEO, [
    config.bloqueo.ventanaMin,
    normalizarCorreo(correo),
    normalizarIp(ipOrigen),
    config.bloqueo.duracionMin,
    config.bloqueo.umbral,
    MOTIVOS_CONTRASENA,
  ]);

  if (rows.length === 0) {
    return { bloqueado: false, reintentarEnSegundos: 0 };
  }

  const segundos = Number(rows[0].segundos);
  if (!Number.isFinite(segundos) || segundos <= 0) {
    return { bloqueado: false, reintentarEnSegundos: 0 };
  }

  return {
    bloqueado: true,
    reintentarEnSegundos: Math.max(1, Math.ceil(segundos)),
  };
}

async function registrarIntentoLogin({ correo, ipOrigen, exitoso, motivo }) {
  await query(
    `INSERT INTO intentos_login (correo, ip_origen, exitoso, motivo)
     VALUES ($1, $2, $3, $4)`,
    [normalizarCorreo(correo), normalizarIp(ipOrigen), Boolean(exitoso), motivo]
  );
}
