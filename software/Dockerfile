FROM node:22-alpine

WORKDIR /app/software

# Copiar manifiestos primero para aprovechar cache de capas
COPY software/package.json software/package-lock.json ./
RUN npm ci --omit=dev

# Copiar codigo fuente del SGA y la unica fuente de verdad del seed ficticio
COPY software/src ./src
COPY software/db ./db
COPY software/public ./public
COPY software/docker-entrypoint.sh ./docker-entrypoint.sh
COPY GRUPO_1_DEFINICION_SOFTWARE/datos_ficticios/seed.sql /app/GRUPO_1_DEFINICION_SOFTWARE/datos_ficticios/seed.sql

RUN chmod +x ./docker-entrypoint.sh && chown -R node:node /app

USER node

EXPOSE 3000

HEALTHCHECK --interval=10s --timeout=3s --start-period=15s --retries=5 \
  CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1

ENTRYPOINT ["./docker-entrypoint.sh"]
