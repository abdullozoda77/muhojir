#!/usr/bin/env bash
set -euo pipefail
alembic upgrade head
python -m app.cli restore-private vapid.pem || true
python -m app.cli createsuperuser --from-env || true
python -m app.cli telegram-webhook || true
python -m app.cli update-rates || true
if ! python -m app.cli has-jobs; then
  python -m app.cli import-jobs &
fi
if ! python -m app.cli has-places; then
  python -m app.cli import-places &
fi
exec uvicorn app.main:app --host 0.0.0.0 --port "${PORT:-10000}" --proxy-headers --forwarded-allow-ips "*"
