'use strict';

const fs = require('fs');
const path = require('path');
const { query, closePool } = require('../src/config/db');
const { rehashSemilla } = require('./seguridad_semilla');
const config = require('../src/config/env');

async function seed() {
  const seedPath = path.resolve(
    __dirname,
    '../../GRUPO_1_DEFINICION_SOFTWARE/datos_ficticios/seed.sql'
  );
  const sql = fs.readFileSync(seedPath, 'utf8');
  await query(sql);
  console.log('[DB] Datos ficticios cargados desde GRUPO_1_DEFINICION_SOFTWARE/datos_ficticios/seed.sql');
  await rehashSemilla();

  // Los secretos TOTP deterministas son exclusivos del laboratorio. En
  // produccion no se cargan ni se requiere el modulo que los contiene.
  if (config.nodeEnv === 'production') {
    console.log('[TOTP] Provision de laboratorio omitida (NODE_ENV=production)');
    return;
  }

  const { provisionarTotpSemilla } = require('./provisionar_totp');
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
