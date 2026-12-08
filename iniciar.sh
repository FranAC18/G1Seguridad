#!/usr/bin/env bash
set -euo pipefail

# Lanzador de un solo comando para Linux / Kali / macOS
# Uso:
#   bash iniciar.sh            -> Docker todo-en-uno (PostgreSQL + SGA)
#   bash iniciar.sh --dev      -> PostgreSQL en Docker (5433) + Node local con hot-reload (C3)
#   bash iniciar.sh --local-db -> PostgreSQL local + Node local (sin Docker)
#   bash iniciar.sh --reset    -> Restaura la BD exacta del seed ficticio entre ataques (C2/C4)
#   bash iniciar.sh --detener  -> Detiene los contenedores Docker

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SOFTWARE_DIR="$REPO_ROOT/software"
ENV_FILE="$REPO_ROOT/.env"
ENV_EXAMPLE="$REPO_ROOT/.env.example"
MODO="${1:-docker}"

if [ ! -f "$ENV_FILE" ]; then
  cp "$ENV_EXAMPLE" "$ENV_FILE"
  echo "[SGA] Archivo .env creado automaticamente desde .env.example"
fi

mostrar_banner() {
  cat <<'EOF'

============================================================
 SGA v0.1 listo en: http://127.0.0.1:3000
 Healthcheck:       http://127.0.0.1:3000/api/health
 PostgreSQL host:   127.0.0.1:5433 (bd: sga_iam_lab)
------------------------------------------------------------
 Cuentas ficticias de prueba (@example.test):
   Admin:      admin1@example.test      / AdminLab2026!
   Docente:    docente1@example.test    / DocenteLab1!
   Estudiante: estudiante1@example.test / Estudiante123
------------------------------------------------------------
 Restaurar BD entre ataques: bash iniciar.sh --reset
 Detener entorno Docker:     bash iniciar.sh --detener
============================================================
EOF
}

case "$MODO" in
  --detener)
    (cd "$SOFTWARE_DIR" && docker compose --env-file "$ENV_FILE" down)
    exit 0
    ;;
  --reset)
    if docker ps --filter "name=sga_iam_app" --format "{{.Names}}" 2>/dev/null | grep -q "^sga_iam_app$"; then
      docker exec sga_iam_app node db/reset.js
    else
      (cd "$SOFTWARE_DIR" && npm run reset)
    fi
    exit 0
    ;;
  --local-db)
    cd "$SOFTWARE_DIR"
    [ -d node_modules ] || npm ci
    npm run reset
    npm run dev
    exit 0
    ;;
  --dev)
    cd "$SOFTWARE_DIR"
    docker compose --env-file "$ENV_FILE" up -d postgres
    [ -d node_modules ] || npm ci
    sleep 3
    npm run reset
    npm run dev
    exit 0
    ;;
  docker|--docker)
    (cd "$SOFTWARE_DIR" && docker compose --env-file "$ENV_FILE" up -d --build)
    echo "[SGA] Esperando respuesta de http://127.0.0.1:3000/api/health ..."
    for _ in $(seq 1 30); do
      if curl -fsS http://127.0.0.1:3000/api/health >/dev/null 2>&1; then
        mostrar_banner
        exit 0
      fi
      sleep 1
    done
    echo "[SGA] Aviso: el servidor tardo mas de lo esperado. Revisa: docker logs sga_iam_app" >&2
    exit 1
    ;;
  *)
    echo "Uso: bash iniciar.sh [--docker | --dev | --local-db | --reset | --detener]" >&2
    exit 1
    ;;
esac
