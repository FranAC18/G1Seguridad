'use strict';

const { query, closePool } = require('../src/config/db');
const {
  generarHashContrasena,
  necesitaRehash,
} = require('../src/auth/password');
const { CREDENCIALES_LAB } = require('./credenciales_lab');

/**
 * Migra los hashes SHA-1 del seed de C1 a bcrypt sin editar seed.sql.
 *
 * Idempotente: si el hash ya es bcrypt con el coste objetivo, no se toca.
 * No aplica la politica de longitud a las contrasenas historicas del
 * laboratorio (B-05): solo reemplaza el algoritmo de almacenamiento.
 */
async function rehashSemilla() {
  const resultado = await query(
    'SELECT id, correo, password_hash FROM usuarios ORDER BY id'
  );

  let actualizados = 0;

  for (const usuario of resultado.rows) {
    if (!necesitaRehash(usuario.password_hash)) {
      continue;
    }

    const contrasena = CREDENCIALES_LAB[usuario.id];
    if (!contrasena) {
      throw new Error(
        `Sin credencial de laboratorio para el usuario ${usuario.id} (${usuario.correo})`
      );
    }

    const hash = await generarHashContrasena(contrasena);
    await query('UPDATE usuarios SET password_hash = $1 WHERE id = $2', [
      hash,
      usuario.id,
    ]);
    actualizados += 1;
  }

  console.log(`[SEGURIDAD] Hashes migrados a bcrypt: ${actualizados}`);
  return actualizados;
}

if (require.main === module) {
  rehashSemilla()
    .catch((err) => {
      console.error('[SEGURIDAD] Error al migrar hashes:', err.message);
      process.exitCode = 1;
    })
    .finally(() => closePool());
}

module.exports = { rehashSemilla };
