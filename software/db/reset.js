'use strict';

const { ensureDatabase } = require('./ensure-db');
const { migrate } = require('./migrate');
const { seed } = require('./seed');
const { closePool } = require('../src/config/db');

async function reset() {
  await ensureDatabase();
  await migrate();
  await seed();
  console.log('[DB] Entorno de laboratorio reiniciado en estado limpio.');
}

if (require.main === module) {
  reset()
    .catch((err) => {
      console.error('[DB] Error en reset:', err.message);
      process.exitCode = 1;
    })
    .finally(() => closePool());
}

module.exports = { reset };
