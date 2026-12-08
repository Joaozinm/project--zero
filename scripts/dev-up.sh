#!/usr/bin/env bash
# dev-up.sh - sobe o ambiente local do Project Zero (Linux/macOS).
# Checa Node e Docker. Sem Docker, sobe só o backend em modo degraded.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if ! command -v node >/dev/null 2>&1; then
  echo "Node não encontrado. Instale o Node 24 e tente de novo." >&2
  exit 1
fi
echo "Node $(node --version) encontrado."

if [ ! -f ".env" ]; then
  echo "Copiando .env.example para .env (valores de desenvolvimento)..."
  cp ".env.example" ".env"
fi

if command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1; then
  echo "Docker encontrado. Subindo Postgres, Valkey, NATS, S3 (Moto), Prometheus e Grafana..."
  docker compose up -d
  # Prometheus nao usa bind mount (trava neste Docker Desktop):
  # copia o config para o volume e reinicia o container.
  docker cp monitoring/prometheus.yml project-zero-prometheus-1:/etc/prometheus/prometheus.yml
  docker restart project-zero-prometheus-1 >/dev/null
  echo "Rodando migrations..."
  cd backend
  npm ci
  npm run build
  export DATABASE_URL="postgres://projectzero:dev-only-change-me@localhost:5432/projectzero"
  npm run migrate
  cd "$ROOT"
  echo "Ambiente no ar. Backend em http://localhost:8080"
  exit 0
fi

echo "Docker ausente ou sem responder. Subindo só o backend em modo degraded (sem banco)."
cd backend
[ -d node_modules ] || npm ci
npm run dev
