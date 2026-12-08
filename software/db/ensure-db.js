'use strict';

const { Client } = require('pg');
const config = require('../src/config/env');

/**
 * Crea la base de datos de laboratorio si aun no existe (util en PostgreSQL local).
 * Si se usa DATABASE_URL administrado externamente, se omite la creacion.
 */
async function ensureDatabase() {
  if (config.databaseUrl) {
    return;
  }

  const dbName = config.db.database;
  if (!/^[a-zA-Z0-9_]+$/.test(dbName)) {
    throw new Error(`Nombre de base de datos invalido: ${dbName}`);
  }

  const adminClient = new Client({
    host: config.db.host,
    port: config.db.port,
    database: 'postgres',
    user: config.db.user,
    password: config.db.password,
  });

  try {
    await adminClient.connect();
    const res = await adminClient.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [dbName]
    );
    if (res.rowCount === 0) {
      await adminClient.query(`CREATE DATABASE "${dbName}"`);
      console.log(`[DB] Base de datos "${dbName}" creada automaticamente.`);
    }
  } finally {
    await adminClient.end().catch(() => {});
  }
}

if (require.main === module) {
  ensureDatabase().catch((err) => {
    console.error('[DB] No se pudo verificar/crear la base de datos:', err.message);
    process.exitCode = 1;
  });
}

module.exports = { ensureDatabase };
