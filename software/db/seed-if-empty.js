'use strict';

const { query, closePool } = require('../src/config/db');
const { seed } = require('./seed');

async function seedIfEmpty() {
  const res = await query('SELECT COUNT(*)::int AS total FROM usuarios');
  if (res.rows[0].total === 0) {
    await seed();
  } else {
    console.log(`[DB] Base ya inicializada (${res.rows[0].total} usuarios). Usa "npm run reset" para restaurar.`);
  }
}

if (require.main === module) {
  seedIfEmpty()
    .catch((err) => {
      console.error('[DB] Error al verificar/sembrar base:', err.message);
      process.exitCode = 1;
    })
    .finally(() => closePool());
}

module.exports = { seedIfEmpty };
