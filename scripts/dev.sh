#!/bin/bash
set -e

echo "🚀 Starting FlowDesk development environment..."

# Start Docker services
echo "Starting Postgres and Redis..."
docker compose up -d

# Wait for services to be healthy
echo "Waiting for services..."
sleep 3

# Run migrations
echo "Running database migrations..."
bash scripts/migrate.sh

# Start all dev servers via turbo
echo "Starting dev servers..."
pnpm dev
