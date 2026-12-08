#!/bin/sh
set -e

echo "[SGA] Aplicando esquema SQL..."
node db/migrate.js

echo "[SGA] Verificando datos ficticios de laboratorio..."
node db/seed-if-empty.js

echo "[SGA] Iniciando servidor HTTP en ${HOST:-0.0.0.0}:${PORT:-3000}..."
exec node src/server.js
