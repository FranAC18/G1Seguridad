'use strict';

const fs = require('fs');
const path = require('path');
const { query, closePool } = require('../src/config/db');
const { rehashSemilla } = require('./seguridad_semilla');
const { provisionarTotpSemilla } = require('./provisionar_totp');

async function seed() {
  const seedPath = path.resolve(
    __dirname,
    '../../GRUPO_1_DEFINICION_SOFTWARE/datos_ficticios/seed.sql'
  );
  const sql = fs.readFileSync(seedPath, 'utf8');
  await query(sql);
  console.log('[DB] Datos ficticios cargados desde GRUPO_1_DEFINICION_SOFTWARE/datos_ficticios/seed.sql');
  await rehashSemilla();
  await provisionarTotpSemilla();
}

if (require.main === module) {
  seed()
    .catch((err) => {
      console.error('[DB] Error al cargar datos ficticios:', err.message);
      process.exitCode = 1;
    })
    .finally(() => closePool());
}

module.exports = { seed };
