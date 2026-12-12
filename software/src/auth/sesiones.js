'use strict';

const crypto = require('crypto');
const { pool, query } = require('../config/db');
const config = require('../config/env');
const {
  emitirAccessToken,
  generarRefreshToken,
  hashRefreshToken,
} = require('./tokens');

/**
 * Modulo de gestion de sesiones y refresh tokens.
 *
 * CTL-T1-C03: un refresh opaco de un solo uso por rotacion; el hash SHA-256
 * vive en refresh_tokens. La reutilizacion de un refresh revoca toda la
 * familia. El jti de la sesion se reemplaza en cada rotacion para invalidar
 * el access anterior.
 */

function expiracionRefresh() {
  return new Date(Date.now() + config.refreshTokenTtlDias * 24 * 60 * 60 * 1000);
}

async function revocarSesionesPrevias(usuarioId) {
  await query(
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
}

async function crearSesion({ usuarioId, jti, familiaId, ip, ua, expiraEn }) {
  const familia = familiaId || crypto.randomUUID();
  const expira = expiraEn || expiracionRefresh();
  const res = await query(
    `INSERT INTO sesiones (usuario_id, jti, familia_id, activa, ip_origen, user_agent, expira_en)
     VALUES ($1, $2, $3, TRUE, $4, $5, $6)
     RETURNING id`,
    [usuarioId, jti, familia, ip || '127.0.0.1', ua || 'desconocido', expira]
  );
  return res.rows[0].id;
}

async function guardarRefreshToken({ sesionId, familiaId, token, expiraEn }) {
  if (!token) {
    throw new Error('El refresh token es obligatorio');
  }
  const expira = expiraEn || expiracionRefresh();
  const res = await query(
    `INSERT INTO refresh_tokens (sesion_id, token_hash, familia_id, usado, expira_en)
     VALUES ($1, $2, $3, FALSE, $4)
     RETURNING id`,
    [sesionId, hashRefreshToken(token), familiaId, expira]
  );
  return res.rows[0].id;
}

/**
 * CTL-T1-C04: revoca las sesiones previas y crea la nueva sesion + refresh en
 * una sola transaccion. Si falla cualquier insercion, el rollback conserva
 * las sesiones anteriores activas y sus refresh tokens sin usar.
 *
 * El FOR UPDATE sobre la fila del usuario serializa los logins concurrentes:
 * el segundo login espera al COMMIT del primero y revoca la sesion que este
 * acaba de crear. Sin ese bloqueo, dos transacciones simultaneas no ven la
 * sesion no confirmada de la otra y ambas terminan activas.
 */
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

async function verificarSesionActiva(jti, usuarioId) {
  const res = await query(
    `SELECT s.id AS sesion_id, s.activa, s.expira_en,
            u.id, u.correo, u.nombre_completo, u.rol, u.activo
     FROM sesiones s
     JOIN usuarios u ON u.id = s.usuario_id
     WHERE s.jti = $1
       AND s.usuario_id = $2
       AND s.activa = TRUE
       AND s.expira_en > NOW()
       AND u.activo = TRUE`,
    [jti, usuarioId]
  );
  return res.rowCount === 0 ? null : res.rows[0];
}

async function revocarFamiliaTx(client, familiaId) {
  if (!familiaId) return;
  await client.query(
    `UPDATE sesiones
     SET activa = FALSE, revocada_en = NOW()
     WHERE familia_id = $1 AND activa = TRUE`,
    [familiaId]
  );
  await client.query(
    `UPDATE refresh_tokens
     SET usado = TRUE
     WHERE familia_id = $1 AND usado = FALSE`,
    [familiaId]
  );
}

async function rotarRefresh({ tokenHash, ip, ua }) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const encontrado = await client.query(
      `SELECT rt.id, rt.sesion_id, rt.familia_id, rt.usado,
              s.activa, s.expira_en,
              u.id AS usuario_id, u.correo, u.nombre_completo, u.rol, u.activo
       FROM refresh_tokens rt
       JOIN sesiones s ON s.id = rt.sesion_id
       JOIN usuarios u ON u.id = s.usuario_id
       WHERE rt.token_hash = $1
       FOR UPDATE OF rt, s`,
      [tokenHash]
    );

    if (encontrado.rowCount === 0) {
      await client.query('ROLLBACK');
      return { error: 'invalido' };
    }

    const fila = encontrado.rows[0];

    if (!fila.activa || !fila.activo || new Date(fila.expira_en).getTime() <= Date.now()) {
      await client.query('ROLLBACK');
      return { error: 'invalido' };
    }

    if (fila.usado) {
      await revocarFamiliaTx(client, fila.familia_id);
      await client.query('COMMIT');
      return { error: 'reutilizado' };
    }

    const marcado = await client.query(
      `UPDATE refresh_tokens
       SET usado = TRUE
       WHERE id = $1 AND usado = FALSE
       RETURNING id`,
      [fila.id]
    );

    if (marcado.rowCount === 0) {
      await revocarFamiliaTx(client, fila.familia_id);
      await client.query('COMMIT');
      return { error: 'reutilizado' };
    }

    const jti = crypto.randomUUID();
    const refreshToken = generarRefreshToken();
    const expira = expiracionRefresh();

    const nuevo = await client.query(
      `INSERT INTO refresh_tokens (sesion_id, token_hash, familia_id, usado, expira_en)
       VALUES ($1, $2, $3, FALSE, $4)
       RETURNING id`,
      [fila.sesion_id, hashRefreshToken(refreshToken), fila.familia_id, expira]
    );

    await client.query(
      `UPDATE refresh_tokens SET reemplazado_por = $1 WHERE id = $2`,
      [nuevo.rows[0].id, fila.id]
    );

    await client.query(
      `UPDATE sesiones
       SET jti = $1, expira_en = $2, ip_origen = $3, user_agent = $4
       WHERE id = $5`,
      [jti, expira, ip || '127.0.0.1', ua || 'desconocido', fila.sesion_id]
    );

    const accessToken = emitirAccessToken(
      {
        id: fila.usuario_id,
        correo: fila.correo,
        nombre_completo: fila.nombre_completo,
        rol: fila.rol,
      },
      jti
    );

    await client.query('COMMIT');

    return {
      accessToken,
      refreshToken,
      expiraEn: config.accessTokenTtl,
    };
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

async function revocarPorLogout(jti) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const sesion = await client.query(
      `SELECT id, familia_id FROM sesiones
       WHERE jti = $1 AND activa = TRUE
       FOR UPDATE`,
      [jti]
    );

    if (sesion.rowCount === 0) {
      await client.query('COMMIT');
      return false;
    }

    const { id, familia_id: familiaId } = sesion.rows[0];
    await client.query(
      `UPDATE sesiones SET activa = FALSE, revocada_en = NOW() WHERE id = $1`,
      [id]
    );
    if (familiaId) {
      await client.query(
        `UPDATE refresh_tokens SET usado = TRUE
         WHERE familia_id = $1 AND usado = FALSE`,
        [familiaId]
      );
    }

    await client.query('COMMIT');
    return true;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

async function revocarFamilia(familiaId) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await revocarFamiliaTx(client, familiaId);
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

async function contarSesionesActivas(usuarioId) {
  const res = await query(
    `SELECT COUNT(*)::int AS total
     FROM sesiones
     WHERE usuario_id = $1 AND activa = TRUE AND expira_en > NOW()`,
    [usuarioId]
  );
  return res.rows[0].total;
}

module.exports = {
  revocarSesionesPrevias,
  crearSesion,
  crearSesionUnica,
  guardarRefreshToken,
  verificarSesionActiva,
  rotarRefresh,
  revocarPorLogout,
  revocarFamilia,
  contarSesionesActivas,
};
