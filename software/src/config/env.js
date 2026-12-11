'use strict';

const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

// Carga .env desde software/.env o desde la raiz del monorepo
const rutasEnv = [
  path.resolve(__dirname, '../../.env'),
  path.resolve(__dirname, '../../../.env'),
];

for (const ruta of rutasEnv) {
  if (fs.existsSync(ruta)) {
    dotenv.config({ path: ruta });
    break;
  }
}

const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  host: process.env.HOST || '127.0.0.1',
  port: Number(process.env.PORT || 3000),
  databaseUrl: process.env.DATABASE_URL || '',
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 5432),
    database: process.env.DB_NAME || 'sga_iam_lab',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
  },
  jwtSecret: process.env.JWT_SECRET || 'clave-laboratorio-sga-v01-solo-local',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',
  bcryptCost: Math.max(12, Number(process.env.BCRYPT_COST || 12) || 12),
  totp: {
    issuer: process.env.TOTP_ISSUER || 'SGA-IAM-Lab',
    ventana: Number(process.env.TOTP_VENTANA || 1),
    period: Number(process.env.TOTP_PERIOD || 30),
    encKey: process.env.TOTP_ENC_KEY || '',
  },
};

module.exports = config;
