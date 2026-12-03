#!/usr/bin/env bash
set -euo pipefail
alembic upgrade head
python -m app.cli update-rates || true
if ! python -m app.cli has-jobs; then
  python -m app.cli import-jobs &
fi
exec uvicorn app.main:app --host 0.0.0.0 --port "${PORT:-10000}" --proxy-headers --forwarded-allow-ips "*"
