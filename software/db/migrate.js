'use strict';

const fs = require('fs');
const path = require('path');
const { query, closePool } = require('../src/config/db');

async function migrate() {
  const schemaPath = path.resolve(__dirname, 'schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');
  await query(sql);
  console.log('[DB] Esquema aplicado correctamente desde db/schema.sql');
}

if (require.main === module) {
  migrate()
    .catch((err) => {
      console.error('[DB] Error al aplicar esquema:', err.message);
      process.exitCode = 1;
    })
    .finally(() => closePool());
}

module.exports = { migrate };
