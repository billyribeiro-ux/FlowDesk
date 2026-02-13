#!/bin/bash
set -e

DB_URL="${DATABASE_URL:-postgres://flowdesk:flowdesk_dev_password@localhost:5432/flowdesk}"

echo "Seeding development data..."
# Seed scripts will be added as features are built
echo "No seed data configured yet."
