#!/usr/bin/env bash
# Restore the database from a backup (by default, the most recent one).
# Usage: bash infra/backup/restore.sh [backups/<file>.sql.gz]
set -euo pipefail

FILE="${1:-$(ls -1t backups/*.sql.gz 2>/dev/null | head -1 || true)}"
if [ -z "$FILE" ] || [ ! -f "$FILE" ]; then
  echo "No backup found in backups/" >&2
  exit 1
fi

read -r -p "Restore $FILE? All current data will be replaced [y/N] " answer
if [ "$answer" != "y" ]; then
  echo "Cancelled"
  exit 1
fi

# Restart the backend when the script ends, even if the restore fails
trap 'docker compose start backend > /dev/null' EXIT
docker compose stop backend

gunzip -c "$FILE" | docker compose exec -T postgres \
  sh -c 'psql -q -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"'

echo "Restored $FILE"