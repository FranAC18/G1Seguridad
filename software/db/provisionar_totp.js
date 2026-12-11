'use strict';

const { query, closePool } = require('../src/config/db');
const { cifrarSecreto } = require('../src/auth/totp');
const config = require('../src/config/env');
const {
  CORREO_SIN_TOTP,
  SECRETOS_POR_CORREO,
} = require('./totp_lab');

/**
 * Provision idempotente de secretos TOTP de laboratorio.
 * 11 usuarios quedan con TOTP habilitado; estudiante6 queda sin secreto
 * para demostrar el enrolamiento en el primer login.
 */
async function provisionarTotpSemilla() {
  if (config.nodeEnv === 'production') {
    throw new Error('La provision TOTP de laboratorio esta deshabilitada en produccion');
  }

  const resultado = await query(
    'SELECT id, correo FROM usuarios ORDER BY id'
  );

  let habilitados = 0;

  for (const usuario of resultado.rows) {
    if (usuario.correo === CORREO_SIN_TOTP) {
      await query(
        `UPDATE usuarios
         SET totp_habilitado = FALSE, totp_secreto_cifrado = NULL, totp_ultimo_paso = NULL
         WHERE id = $1`,
        [usuario.id]
      );
      continue;
    }

    const secreto = SECRETOS_POR_CORREO[usuario.correo];
    if (!secreto) {
      throw new Error(`Sin secreto TOTP de laboratorio para ${usuario.correo}`);
    }

    await query(
      `UPDATE usuarios
       SET totp_habilitado = TRUE,
           totp_secreto_cifrado = $1,
           totp_ultimo_paso = NULL
       WHERE id = $2`,
      [cifrarSecreto(secreto), usuario.id]
    );
    habilitados += 1;
  }

  console.log(
    `[TOTP] Provisionados ${habilitados} usuarios con TOTP; ${CORREO_SIN_TOTP} queda para enrolamiento`
  );
  return habilitados;
}

if (require.main === module) {
  provisionarTotpSemilla()
    .catch((err) => {
      console.error('[TOTP] Error al provisionar secretos:', err.message);
      process.exitCode = 1;
    })
    .finally(() => closePool());
}

module.exports = { provisionarTotpSemilla };
