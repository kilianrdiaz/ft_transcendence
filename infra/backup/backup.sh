#!/bin/sh
# Automatic PostgreSQL backups: one at startup and then every BACKUP_INTERVAL_SECONDS.
# Keeps only the BACKUP_KEEP most recent files.
set -o pipefail

INTERVAL="${BACKUP_INTERVAL_SECONDS:-86400}"
KEEP="${BACKUP_KEEP:-7}"
DIR=/backups

while true; do
  FILE="$DIR/planly-$(date -u +%Y%m%d-%H%M%S).sql.gz"
  if pg_dump --clean --if-exists -h postgres -U "$POSTGRES_USER" "$POSTGRES_DB" | gzip > "$FILE.tmp"; then
    mv "$FILE.tmp" "$FILE"
    echo "[backup] OK $FILE"
  else
    rm -f "$FILE.tmp"
    echo "[backup] ERROR: pg_dump failed" >&2
  fi
  ls -1t "$DIR"/planly-*.sql.gz 2>/dev/null | tail -n +"$((KEEP + 1))" | xargs -r rm -f
  sleep "$INTERVAL"
done