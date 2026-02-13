#!/bin/bash
set -e

DB_URL="${DATABASE_URL:-postgres://flowdesk:flowdesk_dev_password@localhost:5432/flowdesk}"

echo "Running migrations against: $DB_URL"

for migration in migrations/*.sql; do
  echo "  Applying: $migration"
  psql "$DB_URL" -f "$migration"
done

echo "All migrations applied successfully."
