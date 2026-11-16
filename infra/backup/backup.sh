#!/bin/sh
# Backups of the database and the uploaded files, one archive per backup:
#   planly-<UTC date>.tar.gz  ->  db.sql + uploads/
# Usage:
#   backup.sh               one backup at startup, then every BACKUP_INTERVAL_SECONDS
#   backup.sh once [tag]    a single backup now (used by make db-dump)
set -o pipefail

INTERVAL="${BACKUP_INTERVAL_SECONDS:-86400}"
KEEP="${BACKUP_KEEP:-7}"
DIR=/backups

backup() {
  USERS=$(psql -h postgres -U "$POSTGRES_USER" -d "$POSTGRES_DB" -tAc 'SELECT count(*) FROM "User"' 2>/dev/null || echo 0)
  if [ "${USERS:-0}" = "0" ]; then
    echo "[backup] SKIPPED: the database is empty"
    return 0
  fi

  NAME="planly-${1:+$1-}$(date -u +%Y%m%d-%H%M%S).tar.gz"
  WORK=$(mktemp -d)
  if pg_dump --clean --if-exists -h postgres -U "$POSTGRES_USER" "$POSTGRES_DB" > "$WORK/db.sql" \
    && mkdir -p "$WORK/uploads" && cp -a /uploads/. "$WORK/uploads/" \
    && tar -czf "$DIR/$NAME.tmp" -C "$WORK" db.sql uploads; then
    mv "$DIR/$NAME.tmp" "$DIR/$NAME"
    echo "[backup] OK $DIR/$NAME"
  else
    rm -f "$DIR/$NAME.tmp"
    echo "[backup] ERROR: backup failed" >&2
  fi
  rm -rf "$WORK"

  ls -1t "$DIR"/planly-*.tar.gz 2>/dev/null | tail -n +"$((KEEP + 1))" | xargs -r rm -f
}

if [ "${1:-}" = "once" ]; then
  backup "${2:-}"
  exit 0
fi

while true; do
  backup
  sleep "$INTERVAL"
done