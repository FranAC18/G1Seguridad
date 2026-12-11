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

// CTL-T1-C05: un valor ausente usa el default; uno invalido o bajo se acota
// al minimo. Una variable no puede desactivar el bloqueo.
function enteroConMinimo(valor, defecto, minimo) {
  if (valor === undefined || valor === null || valor === '') return defecto;
  const numero = Number(valor);
  return Number.isFinite(numero) ? Math.max(minimo, numero) : minimo;
}

// CTL-T1-C03: el access no puede superar 15 minutos. Un valor mayor o
// invalido vuelve al default seguro.
function normalizarAccessTokenTtl(valor) {
  const texto = String(valor ?? '').trim().toLowerCase();
  if (!texto) return '15m';

  const coincidencia = /^(\d+)\s*(s|m|h)?$/.exec(texto);
  if (!coincidencia) return '15m';

  const unidad = coincidencia[2] || 's';
  const factor = unidad === 'h' ? 3600 : unidad === 'm' ? 60 : 1;
  const segundos = Number(coincidencia[1]) * factor;

  if (!Number.isFinite(segundos) || segundos <= 0 || segundos > 900) {
    return '15m';
  }

  return `${coincidencia[1]}${unidad}`;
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
  // CTL-T1-C03: access corto y refresh opaco con TTL en dias.
  accessTokenTtl: normalizarAccessTokenTtl(process.env.ACCESS_TOKEN_TTL),
  refreshTokenTtlDias: Number(process.env.REFRESH_TOKEN_TTL_DIAS || 7),
  bcryptCost: Math.max(12, Number(process.env.BCRYPT_COST || 12) || 12),
  // CTL-T1-C05: minimos forzados; una variable no puede desactivar el bloqueo.
  bloqueo: {
    umbral: enteroConMinimo(process.env.BLOQUEO_UMBRAL, 5, 5),
    ventanaMin: enteroConMinimo(process.env.BLOQUEO_VENTANA_MIN, 15, 1),
    duracionMin: enteroConMinimo(process.env.BLOQUEO_DURACION_MIN, 15, 1),
  },
  totp: {
    issuer: process.env.TOTP_ISSUER || 'SGA-IAM-Lab',
    ventana: Number(process.env.TOTP_VENTANA || 1),
    period: Number(process.env.TOTP_PERIOD || 30),
    encKey: process.env.TOTP_ENC_KEY || '',
  },
};

module.exports = config;
