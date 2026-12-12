async function crearSesionUnica({
  usuarioId,
  jti,
  familiaId,
  ip,
  ua,
  expiraEn,
  refreshToken,
}) {
  if (!refreshToken) {
    throw new Error('El refresh token es obligatorio');
  }

  const familia = familiaId || crypto.randomUUID();
  const expira = expiraEn || expiracionRefresh();
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const usuario = await client.query(
      'SELECT id FROM usuarios WHERE id = $1 FOR UPDATE',
      [usuarioId]
    );
    if (usuario.rowCount === 0) {
      throw new Error('Usuario no encontrado');
    }

    await client.query(
      `WITH revocadas AS (
         UPDATE sesiones
         SET activa = FALSE, revocada_en = NOW()
         WHERE usuario_id = $1 AND activa = TRUE
         RETURNING id, familia_id
       )
       UPDATE refresh_tokens
       SET usado = TRUE
       WHERE usado = FALSE
         AND (
           sesion_id IN (SELECT id FROM revocadas)
           OR familia_id IN (SELECT familia_id FROM revocadas WHERE familia_id IS NOT NULL)
         )`,
      [usuarioId]
    );

    const sesion = await client.query(
      `INSERT INTO sesiones (usuario_id, jti, familia_id, activa, ip_origen, user_agent, expira_en)
       VALUES ($1, $2, $3, TRUE, $4, $5, $6)
       RETURNING id`,
      [usuarioId, jti, familia, ip || '127.0.0.1', ua || 'desconocido', expira]
    );

    const sesionId = sesion.rows[0].id;
    await client.query(
      `INSERT INTO refresh_tokens (sesion_id, token_hash, familia_id, usado, expira_en)
       VALUES ($1, $2, $3, FALSE, $4)`,
      [sesionId, hashRefreshToken(refreshToken), familia, expira]
    );

    await client.query('COMMIT');
    return { sesionId, familiaId: familia };
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}
