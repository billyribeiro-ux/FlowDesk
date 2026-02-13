.PHONY: dev build migrate seed lint test clean

dev:
	bash scripts/dev.sh

build:
	pnpm build

migrate:
	bash scripts/migrate.sh

seed:
	bash scripts/seed.sh

lint:
	pnpm lint

test:
	pnpm test

clean:
	rm -rf node_modules apps/web/node_modules apps/web/.svelte-kit packages/*/node_modules
	docker compose down -v

db-up:
	docker compose up -d

db-down:
	docker compose down

db-reset:
	docker compose down -v
	docker compose up -d
	sleep 3
	bash scripts/migrate.sh
