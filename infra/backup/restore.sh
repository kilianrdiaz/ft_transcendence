#!/usr/bin/env bash
# Restore a backup (by default, the most recent one): database and uploaded files.
# Usage: bash infra/backup/restore.sh [backups/<file>.tar.gz]
set -euo pipefail

FILE="${1:-$(ls -1t backups/planly-*.tar.gz backups/planly-*.sql.gz 2>/dev/null | head -1 || true)}"
if [ -z "$FILE" ] || [ ! -f "$FILE" ]; then
  echo "No backup found in backups/" >&2
  exit 1
fi

read -r -p "Restore $FILE? All current data will be replaced [y/N] " answer
if [ "$answer" != "y" ]; then
  echo "Cancelled"
  exit 1
fi

TMP=$(mktemp -d "$PWD/backups/.restore.XXXXXX")
# On exit (success or failure): remove the temporary files and restart the backend
trap 'rm -rf "$TMP"; docker compose start backend > /dev/null' EXIT
docker compose stop backend

restore_db() {
  docker compose exec -T postgres \
    sh -c 'psql -q -o /dev/null -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
}

case "$FILE" in
  *.tar.gz)
    tar -xzf "$FILE" -C "$TMP"
    restore_db < "$TMP/db.sql"
    docker compose run --rm --no-deps -v "$TMP/uploads:/restore:ro" --entrypoint sh backend \
      -c 'find /app/uploads -mindepth 1 -delete && cp -a /restore/. /app/uploads/'
    ;;
  *.sql.gz)
    gunzip -c "$FILE" | restore_db
    echo "Old format: only the database was restored (no uploaded files in this backup)"
    ;;
esac

echo "Restored $FILE"