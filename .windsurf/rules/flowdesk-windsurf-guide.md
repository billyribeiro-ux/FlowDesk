# FlowDesk — Windsurf Implementation Guide (Zero-Assumption Blueprint)

> **Purpose:** Drop this file into Windsurf alongside `flowdesk-complete-spec.md`. Every decision is pre-made. Every type is defined. Every contract is explicit. The AI executes — it does not design.

---

## Table of Contents

1. [Monorepo Structure](#1-monorepo-structure)
2. [Package Manifests (Pinned Versions)](#2-package-manifests)
3. [Environment Variables](#3-environment-variables)
4. [Design System Tokens](#4-design-system-tokens)
5. [Component API Contracts](#5-component-api-contracts)
6. [Zod Validation Schemas](#6-zod-validation-schemas)
7. [API Endpoint Specifications](#7-api-endpoint-specifications)
8. [Unified Error Response Format](#8-unified-error-response-format)
9. [Authentication Flow Sequences](#9-authentication-flow-sequences)
10. [WebSocket Event Catalog](#10-websocket-event-catalog)
11. [Stripe Integration Sequences](#11-stripe-integration-sequences)
12. [Database Migrations (SQL)](#12-database-migrations)
13. [Phase-by-Phase Windsurf Prompts](#13-windsurf-prompts)

---

## 1. Monorepo Structure

```
flowdesk/
├── package.json                    # Root workspace config
├── pnpm-workspace.yaml
├── pnpm-lock.yaml
├── turbo.json                      # Turborepo pipeline
├── .env.example                    # Complete env template
├── .env.local                      # Local overrides (gitignored)
├── .gitignore
├── .prettierrc
├── .eslintrc.cjs
├── docker-compose.yml              # Local dev (Postgres + Redis)
├── Makefile                        # Common commands
│
├── apps/
│   ├── web/                        # SvelteKit 5 frontend
│   │   ├── package.json
│   │   ├── svelte.config.js
│   │   ├── vite.config.ts
│   │   ├── tsconfig.json
│   │   ├── tailwind.config.ts
│   │   ├── postcss.config.js
│   │   ├── static/
│   │   │   ├── favicon.svg
│   │   │   └── manifest.json
│   │   └── src/
│   │       ├── app.html
│   │       ├── app.css
│   │       ├── app.d.ts
│   │       ├── hooks.server.ts
│   │       ├── hooks.client.ts
│   │       ├── lib/
│   │       │   ├── api/
│   │       │   ├── components/
│   │       │   ├── stores/
│   │       │   ├── animations/
│   │       │   └── utils/
│   │       └── routes/
│   │
│   └── api/                        # Rust/Axum backend
│       ├── Cargo.toml
│       ├── Cargo.lock
│       ├── rust-toolchain.toml
│       ├── .sqlx/                   # Offline query data
│       └── src/
│           ├── main.rs
│           ├── config.rs
│           ├── error.rs
│           ├── lib.rs
│           ├── middleware/
│           ├── routes/
│           ├── models/
│           ├── services/
│           ├── websocket/
│           └── utils/
│
├── packages/
│   ├── shared/                     # Shared types + Zod schemas
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── index.ts
│   │       ├── schemas/            # All Zod schemas
│   │       ├── types/              # Generated TypeScript types
│   │       └── constants/          # Shared constants + enums
│   │
│   └── ui/                         # Design system components
│       ├── package.json
│       ├── tsconfig.json
│       └── src/
│           ├── index.ts
│           ├── tokens.css           # Design tokens
│           └── components/
│
├── migrations/                     # SQL migrations (numbered)
│   ├── 0001_create_extensions.sql
│   ├── 0002_create_organizations.sql
│   ├── 0003_create_users.sql
│   ├── 0004_create_clients.sql
│   └── ...
│
├── scripts/
│   ├── dev.sh                      # Start all services
│   ├── migrate.sh                  # Run migrations
│   ├── seed.sh                     # Seed dev data
│   └── deploy.sh                   # Production deploy
│
└── docs/
    ├── flowdesk-complete-spec.md   # Product spec
    └── flowdesk-windsurf-guide.md  # This file
```

---

## 2. Package Manifests

### Root `package.json`

```json
{
  "name": "flowdesk",
  "private": true,
  "packageManager": "pnpm@9.15.4",
  "engines": {
    "node": ">=22.0.0",
    "pnpm": ">=9.15.0"
  },
  "scripts": {
    "dev": "turbo dev",
    "build": "turbo build",
    "lint": "turbo lint",
    "check": "turbo check",
    "format": "prettier --write .",
    "migrate": "bash scripts/migrate.sh",
    "seed": "bash scripts/seed.sh",
    "test": "turbo test",
    "test:e2e": "turbo test:e2e"
  },
  "devDependencies": {
    "prettier": "3.4.2",
    "prettier-plugin-svelte": "3.3.3",
    "prettier-plugin-tailwindcss": "0.6.11",
    "turbo": "2.3.3",
    "typescript": "5.7.3"
  }
}
```

### `pnpm-workspace.yaml`

```yaml
packages:
  - "apps/*"
  - "packages/*"
```

### `turbo.json`

```json
{
  "$schema": "https://turbo.build/schema.json",
  "globalDependencies": [".env.local"],
  "tasks": {
    "dev": { "cache": false, "persistent": true, "dependsOn": ["^build"] },
    "build": { "dependsOn": ["^build"], "outputs": [".svelte-kit/**", "build/**", "dist/**"] },
    "lint": { "dependsOn": ["^build"] },
    "check": { "dependsOn": ["^build"] },
    "test": { "dependsOn": ["^build"] },
    "test:e2e": { "dependsOn": ["build"] }
  }
}
```

### `apps/web/package.json`

```json
{
  "name": "@flowdesk/web",
  "version": "0.0.1",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite dev --port 5173",
    "build": "vite build",
    "preview": "vite preview",
    "check": "svelte-kit sync && svelte-check --tsconfig ./tsconfig.json",
    "lint": "eslint . --ext .ts,.svelte",
    "test": "vitest run",
    "test:e2e": "playwright test"
  },
  "dependencies": {
    "@flowdesk/shared": "workspace:*",
    "@iconify/svelte": "4.2.0",
    "@sveltejs/kit": "2.15.2",
    "@sveltejs/adapter-vercel": "5.5.2",
    "clsx": "2.1.1",
    "d3": "7.9.0",
    "date-fns": "4.1.0",
    "date-fns-tz": "3.2.0",
    "devalue": "5.1.1",
    "gsap": "3.12.7",
    "lenis": "1.1.18",
    "nanoid": "5.0.9",
    "stripe": "17.5.0",
    "svelte": "5.16.2",
    "tailwind-merge": "2.6.0",
    "zod": "3.24.1"
  },
  "devDependencies": {
    "@playwright/test": "1.49.1",
    "@sveltejs/vite-plugin-svelte": "4.0.4",
    "@tailwindcss/typography": "0.5.15",
    "@tailwindcss/container-queries": "0.1.1",
    "@types/d3": "7.4.3",
    "autoprefixer": "10.4.20",
    "eslint": "9.17.0",
    "eslint-plugin-svelte": "2.46.1",
    "postcss": "8.4.49",
    "svelte-check": "4.1.4",
    "tailwindcss": "3.4.17",
    "typescript": "5.7.3",
    "vite": "6.0.7",
    "vitest": "2.1.8"
  }
}
```

### `packages/shared/package.json`

```json
{
  "name": "@flowdesk/shared",
  "version": "0.0.1",
  "private": true,
  "type": "module",
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "exports": {
    ".": "./src/index.ts",
    "./schemas": "./src/schemas/index.ts",
    "./types": "./src/types/index.ts",
    "./constants": "./src/constants/index.ts"
  },
  "dependencies": {
    "zod": "3.24.1"
  },
  "devDependencies": {
    "typescript": "5.7.3"
  }
}
```

### `apps/api/Cargo.toml`

```toml
[package]
name = "flowdesk-api"
version = "0.1.0"
edition = "2021"
rust-version = "1.83.0"

[dependencies]
# Web framework
axum = { version = "0.8.1", features = ["ws", "multipart", "macros"] }
axum-extra = { version = "0.10.0", features = ["typed-header", "cookie"] }
tower = { version = "0.5.2", features = ["full"] }
tower-http = { version = "0.6.2", features = ["cors", "trace", "limit", "compression-gzip"] }
hyper = { version = "1.5.2", features = ["full"] }
tokio = { version = "1.42.0", features = ["full"] }

# Database
sqlx = { version = "0.8.3", features = ["runtime-tokio", "tls-rustls", "postgres", "uuid", "time", "json", "decimal", "migrate"] }

# Redis
redis = { version = "0.27.6", features = ["tokio-comp", "connection-manager"] }

# Serialization
serde = { version = "1.0.217", features = ["derive"] }
serde_json = "1.0.134"

# Auth
jsonwebtoken = "9.3.0"
argon2 = "0.5.3"
rand = "0.8.5"

# HTTP client
reqwest = { version = "0.12.12", features = ["json", "multipart"] }

# Date/time
time = { version = "0.3.37", features = ["serde", "formatting", "parsing"] }
chrono = { version = "0.4.39", features = ["serde"] }

# UUID
uuid = { version = "1.11.0", features = ["v4", "v7", "serde"] }

# Error handling
thiserror = "2.0.9"
anyhow = "1.0.95"

# Logging
tracing = "0.1.41"
tracing-subscriber = { version = "0.3.19", features = ["env-filter", "json"] }

# Config
dotenvy = "0.15.7"

# Decimal (financial)
rust_decimal = { version = "1.36.0", features = ["serde-with-str"] }

# S3/R2
aws-sdk-s3 = "1.68.0"
aws-config = { version = "1.5.14", features = ["behavior-version-latest"] }

# ULID for sortable IDs
ulid = { version = "1.1.4", features = ["serde"] }

# Cron jobs
tokio-cron-scheduler = "0.13.0"

[dev-dependencies]
tower = { version = "0.5.2", features = ["util"] }
http-body-util = "0.1.2"

[profile.release]
opt-level = 3
lto = "thin"
strip = true
```

### `apps/api/rust-toolchain.toml`

```toml
[toolchain]
channel = "1.83.0"
components = ["rustfmt", "clippy"]
```

### `docker-compose.yml`

```yaml
services:
  postgres:
    image: postgres:17.2-alpine
    container_name: flowdesk-db
    ports:
      - "5432:5432"
    environment:
      POSTGRES_USER: flowdesk
      POSTGRES_PASSWORD: flowdesk_dev_password
      POSTGRES_DB: flowdesk
    volumes:
      - flowdesk_pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U flowdesk"]
      interval: 5s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7.4-alpine
    container_name: flowdesk-redis
    ports:
      - "6379:6379"
    volumes:
      - flowdesk_redis:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 5s
      retries: 5

volumes:
  flowdesk_pgdata:
  flowdesk_redis:
```

---

## 3. Environment Variables

### `.env.example`

```bash
# ============================================================
# FlowDesk Environment Variables
# Copy to .env.local and fill in values
# ============================================================

# ── App ──────────────────────────────────────────────────────
NODE_ENV=development
APP_NAME=FlowDesk
APP_URL=http://localhost:5173
API_URL=http://localhost:8080
API_VERSION=v1
LOG_LEVEL=debug

# ── Database (PostgreSQL) ───────────────────────────────────
DATABASE_URL=postgres://flowdesk:flowdesk_dev_password@localhost:5432/flowdesk
DATABASE_MAX_CONNECTIONS=20
DATABASE_MIN_CONNECTIONS=5
DATABASE_CONNECT_TIMEOUT_SECONDS=10

# ── Redis ───────────────────────────────────────────────────
REDIS_URL=redis://localhost:6379
REDIS_SESSION_DB=0
REDIS_CACHE_DB=1
REDIS_QUEUE_DB=2
REDIS_RATE_LIMIT_DB=3

# ── Auth ────────────────────────────────────────────────────
JWT_SECRET=your-256-bit-secret-min-32-chars-long
JWT_ACCESS_TOKEN_EXPIRES_SECONDS=900
JWT_REFRESH_TOKEN_EXPIRES_SECONDS=604800
MAGIC_LINK_TOKEN_EXPIRES_SECONDS=900
MAGIC_LINK_SECRET=your-magic-link-secret-min-32-chars
SESSION_COOKIE_NAME=flowdesk_session
SESSION_COOKIE_DOMAIN=localhost

# ── OAuth ───────────────────────────────────────────────────
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=http://localhost:8080/api/v1/auth/callback/google
APPLE_CLIENT_ID=
APPLE_CLIENT_SECRET=
APPLE_REDIRECT_URI=http://localhost:8080/api/v1/auth/callback/apple

# ── Stripe ──────────────────────────────────────────────────
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_CONNECT_CLIENT_ID=ca_...
STRIPE_PLATFORM_FEE_PERCENT=3

# ── Storage (Cloudflare R2) ─────────────────────────────────
S3_ENDPOINT=https://your-account-id.r2.cloudflarestorage.com
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=
S3_BUCKET_NAME=flowdesk-files
S3_REGION=auto
S3_PUBLIC_URL=https://files.flowdesk.io

# ── Email (Resend) ─────────────────────────────────────────
RESEND_API_KEY=re_...
EMAIL_FROM_ADDRESS=FlowDesk <hello@flowdesk.io>
EMAIL_REPLY_TO=support@flowdesk.io

# ── AI ──────────────────────────────────────────────────────
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o
ANTHROPIC_API_KEY=sk-ant-...
ANTHROPIC_MODEL=claude-sonnet-4-20250514
AI_DEFAULT_PROVIDER=anthropic
AI_MAX_TOKENS_PER_REQUEST=4096
AI_RATE_LIMIT_PER_ORG_PER_HOUR=100

# ── Calendar (Google) ───────────────────────────────────────
GOOGLE_CALENDAR_CLIENT_ID=
GOOGLE_CALENDAR_CLIENT_SECRET=
GOOGLE_CALENDAR_REDIRECT_URI=http://localhost:8080/api/v1/integrations/google-calendar/callback

# ── SMS (Twilio) ────────────────────────────────────────────
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_NUMBER=

# ── Video (Zoom) ────────────────────────────────────────────
ZOOM_CLIENT_ID=
ZOOM_CLIENT_SECRET=
ZOOM_REDIRECT_URI=http://localhost:8080/api/v1/integrations/zoom/callback

# ── Monitoring ──────────────────────────────────────────────
SENTRY_DSN=
SENTRY_ENVIRONMENT=development

# ── Rate Limiting ───────────────────────────────────────────
RATE_LIMIT_GLOBAL_RPM=1000
RATE_LIMIT_AUTH_RPM=20
RATE_LIMIT_AI_RPM=30
RATE_LIMIT_UPLOAD_RPM=60
RATE_LIMIT_WEBHOOK_RPM=200

# ── File Upload Limits ──────────────────────────────────────
UPLOAD_MAX_FILE_SIZE_BYTES=104857600
UPLOAD_ALLOWED_MIME_TYPES=image/png,image/jpeg,image/gif,image/webp,image/svg+xml,application/pdf,video/mp4,video/quicktime,audio/mpeg,audio/wav,application/zip,text/plain,text/csv,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet

# ── Encryption ──────────────────────────────────────────────
ENCRYPTION_KEY=your-32-byte-hex-key-for-aes-256
```

---

## 4. Design System Tokens

### `packages/ui/src/tokens.css`

```css
:root {
  /* ── Brand — Deep indigo. Professional, trustworthy, premium. ── */
  --color-brand-50: #eef2ff;
  --color-brand-100: #e0e7ff;
  --color-brand-200: #c7d2fe;
  --color-brand-300: #a5b4fc;
  --color-brand-400: #818cf8;
  --color-brand-500: #6366f1;   /* PRIMARY */
  --color-brand-600: #4f46e5;   /* PRIMARY HOVER */
  --color-brand-700: #4338ca;   /* PRIMARY ACTIVE */
  --color-brand-800: #3730a3;
  --color-brand-900: #312e81;
  --color-brand-950: #1e1b4b;

  /* ── Neutral — Slate ── */
  --color-neutral-0: #ffffff;
  --color-neutral-25: #fcfcfd;
  --color-neutral-50: #f8fafc;
  --color-neutral-100: #f1f5f9;
  --color-neutral-200: #e2e8f0;
  --color-neutral-300: #cbd5e1;
  --color-neutral-400: #94a3b8;
  --color-neutral-500: #64748b;
  --color-neutral-600: #475569;
  --color-neutral-700: #334155;
  --color-neutral-800: #1e293b;
  --color-neutral-900: #0f172a;
  --color-neutral-950: #020617;

  /* ── Semantic ── */
  --color-success-50: #f0fdf4;  --color-success-100: #dcfce7;
  --color-success-500: #22c55e; --color-success-600: #16a34a; --color-success-700: #15803d;
  --color-warning-50: #fffbeb;  --color-warning-100: #fef3c7;
  --color-warning-500: #f59e0b; --color-warning-600: #d97706; --color-warning-700: #b45309;
  --color-error-50: #fef2f2;    --color-error-100: #fee2e2;
  --color-error-500: #ef4444;   --color-error-600: #dc2626;   --color-error-700: #b91c1c;
  --color-info-50: #eff6ff;     --color-info-100: #dbeafe;
  --color-info-500: #3b82f6;    --color-info-600: #2563eb;

  /* ── Typography ── */
  --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  --font-mono: 'JetBrains Mono', 'Fira Code', 'SF Mono', Consolas, monospace;
  --font-display: 'Plus Jakarta Sans', var(--font-sans);

  --text-xs: 0.75rem;    --text-sm: 0.875rem;   --text-base: 1rem;
  --text-lg: 1.125rem;   --text-xl: 1.25rem;    --text-2xl: 1.5rem;
  --text-3xl: 1.875rem;  --text-4xl: 2.25rem;   --text-5xl: 3rem;

  --leading-none: 1;      --leading-tight: 1.25;  --leading-snug: 1.375;
  --leading-normal: 1.5;  --leading-relaxed: 1.625;

  --font-regular: 400;  --font-medium: 500;
  --font-semibold: 600;  --font-bold: 700;

  /* ── Spacing (4px base) ── */
  --space-0: 0;        --space-0-5: 0.125rem;  --space-1: 0.25rem;
  --space-1-5: 0.375rem; --space-2: 0.5rem;    --space-3: 0.75rem;
  --space-4: 1rem;     --space-5: 1.25rem;     --space-6: 1.5rem;
  --space-8: 2rem;     --space-10: 2.5rem;     --space-12: 3rem;
  --space-16: 4rem;    --space-20: 5rem;       --space-24: 6rem;

  /* ── Border Radius ── */
  --radius-sm: 0.25rem;  --radius-md: 0.5rem;   --radius-lg: 0.75rem;
  --radius-xl: 1rem;     --radius-2xl: 1.5rem;  --radius-full: 9999px;

  /* ── Shadows ── */
  --shadow-xs: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  --shadow-sm: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1);
  --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
  --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
  --shadow-xl: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);

  /* ── Focus Ring ── */
  --ring-width: 2px;  --ring-offset: 2px;  --ring-color: var(--color-brand-500);

  /* ── Transitions ── */
  --duration-fast: 100ms;   --duration-base: 200ms;
  --duration-slow: 300ms;   --duration-slower: 500ms;
  --ease-default: cubic-bezier(0.4, 0, 0.2, 1);
  --ease-bounce: cubic-bezier(0.34, 1.56, 0.64, 1);

  /* ── Z-Index ── */
  --z-dropdown: 10;  --z-sticky: 20;    --z-overlay: 30;
  --z-modal: 40;     --z-toast: 50;     --z-command-palette: 60;  --z-tooltip: 70;

  /* ── Layout ── */
  --sidebar-width: 260px;
  --sidebar-collapsed-width: 64px;
  --topbar-height: 56px;
  --content-max-width: 1280px;
  --modal-sm: 400px;   --modal-md: 560px;
  --modal-lg: 720px;   --modal-xl: 960px;
}

[data-theme="dark"] {
  --color-neutral-0: #0f172a;   --color-neutral-25: #131c30;
  --color-neutral-50: #1e293b;  --color-neutral-100: #283548;
  --color-neutral-200: #334155; --color-neutral-300: #475569;
  --color-neutral-400: #64748b; --color-neutral-500: #94a3b8;
  --color-neutral-600: #cbd5e1; --color-neutral-700: #e2e8f0;
  --color-neutral-800: #f1f5f9; --color-neutral-900: #f8fafc;
  --color-neutral-950: #ffffff;
}
```

### Tailwind Config — `apps/web/tailwind.config.ts`

Map every token to Tailwind utilities. Defined once. Referenced everywhere.

```typescript
import type { Config } from 'tailwindcss';
import typography from '@tailwindcss/typography';
import containerQueries from '@tailwindcss/container-queries';

export default {
  content: ['./src/**/*.{html,js,svelte,ts}', '../../packages/ui/src/**/*.{html,js,svelte,ts}'],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        brand: { 50: 'var(--color-brand-50)', 100: 'var(--color-brand-100)', 200: 'var(--color-brand-200)', 300: 'var(--color-brand-300)', 400: 'var(--color-brand-400)', 500: 'var(--color-brand-500)', 600: 'var(--color-brand-600)', 700: 'var(--color-brand-700)', 800: 'var(--color-brand-800)', 900: 'var(--color-brand-900)', 950: 'var(--color-brand-950)' },
        neutral: { 0: 'var(--color-neutral-0)', 25: 'var(--color-neutral-25)', 50: 'var(--color-neutral-50)', 100: 'var(--color-neutral-100)', 200: 'var(--color-neutral-200)', 300: 'var(--color-neutral-300)', 400: 'var(--color-neutral-400)', 500: 'var(--color-neutral-500)', 600: 'var(--color-neutral-600)', 700: 'var(--color-neutral-700)', 800: 'var(--color-neutral-800)', 900: 'var(--color-neutral-900)', 950: 'var(--color-neutral-950)' },
        success: { 50: 'var(--color-success-50)', 500: 'var(--color-success-500)', 600: 'var(--color-success-600)', 700: 'var(--color-success-700)' },
        warning: { 50: 'var(--color-warning-50)', 500: 'var(--color-warning-500)', 600: 'var(--color-warning-600)' },
        error: { 50: 'var(--color-error-50)', 500: 'var(--color-error-500)', 600: 'var(--color-error-600)', 700: 'var(--color-error-700)' },
        info: { 50: 'var(--color-info-50)', 500: 'var(--color-info-500)', 600: 'var(--color-info-600)' },
      },
      fontFamily: { sans: ['var(--font-sans)'], mono: ['var(--font-mono)'], display: ['var(--font-display)'] },
      borderRadius: { sm: 'var(--radius-sm)', md: 'var(--radius-md)', lg: 'var(--radius-lg)', xl: 'var(--radius-xl)', '2xl': 'var(--radius-2xl)' },
      boxShadow: { xs: 'var(--shadow-xs)', sm: 'var(--shadow-sm)', md: 'var(--shadow-md)', lg: 'var(--shadow-lg)', xl: 'var(--shadow-xl)' },
      spacing: { sidebar: 'var(--sidebar-width)', 'sidebar-collapsed': 'var(--sidebar-collapsed-width)', topbar: 'var(--topbar-height)' },
      zIndex: { dropdown: '10', sticky: '20', overlay: '30', modal: '40', toast: '50', 'command-palette': '60', tooltip: '70' },
      maxWidth: { content: 'var(--content-max-width)' },
      width: { 'modal-sm': 'var(--modal-sm)', 'modal-md': 'var(--modal-md)', 'modal-lg': 'var(--modal-lg)', 'modal-xl': 'var(--modal-xl)' },
    },
  },
  plugins: [typography, containerQueries],
} satisfies Config;
```

---

## 5. Component API Contracts

Every UI component's props interface. Svelte 5 `$props()` pattern. No guessing.

### Iconography Standard

```
ICON SYSTEM: Iconify with Phosphor icon set (primary), Carbon (secondary).
Import: import Icon from '@iconify/svelte';
Usage: <Icon icon="ph:plus-bold" width="20" />
NEVER USE: Lucide, Heroicons, or any other icon set.

Common icons (prefix 'ph:' for Phosphor):
Navigation: ph:house-bold, ph:users-bold, ph:folder-bold, ph:currency-dollar-bold
Actions: ph:plus-bold, ph:pencil-bold, ph:trash-bold, ph:download-bold
Status: ph:check-circle-fill, ph:warning-fill, ph:x-circle-fill, ph:info-fill
UI: ph:caret-down-bold, ph:magnifying-glass-bold, ph:x-bold, ph:dots-three-bold
Files: ph:file-pdf-bold, ph:file-image-bold, ph:paperclip-bold, ph:upload-bold
Communication: ph:chat-circle-bold, ph:envelope-bold, ph:bell-bold
Finance: ph:invoice-bold, ph:credit-card-bold, ph:chart-line-up-bold, ph:receipt-bold
Project: ph:kanban-bold, ph:calendar-bold, ph:clock-bold, ph:flag-bold
```

### Component Contracts

```typescript
// ─── Button ─────────────────────────────────────────────────
interface ButtonProps {
  variant: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' | 'link';
  size: 'xs' | 'sm' | 'md' | 'lg';
  disabled?: boolean;           // Default: false
  loading?: boolean;            // Default: false. Shows spinner, disables click, preserves width.
  fullWidth?: boolean;          // Default: false
  icon?: string;                // Iconify name e.g. 'ph:plus-bold'
  iconPosition?: 'left' | 'right';  // Default: 'left'
  type?: 'button' | 'submit' | 'reset';  // Default: 'button'
  onclick?: (e: MouseEvent) => void;
  children: Snippet;
}
// Default: variant='primary', size='md'

// ─── Input ──────────────────────────────────────────────────
interface InputProps {
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search' | 'date' | 'datetime-local';
  name: string;
  label?: string;
  placeholder?: string;
  value?: string | number;
  error?: string;               // Red border + error message below
  hint?: string;                // Help text below input (gray)
  disabled?: boolean;
  readonly?: boolean;
  required?: boolean;
  icon?: string;                // Leading icon (Iconify)
  maxlength?: number;
  autocomplete?: string;
  oninput?: (e: Event) => void;
  onblur?: (e: FocusEvent) => void;
}

// ─── Textarea ───────────────────────────────────────────────
interface TextareaProps {
  name: string;
  label?: string;
  placeholder?: string;
  value?: string;
  error?: string;
  hint?: string;
  disabled?: boolean;
  required?: boolean;
  rows?: number;                // Default: 4
  maxlength?: number;
  resize?: 'none' | 'vertical' | 'both';  // Default: 'vertical'
  oninput?: (e: Event) => void;
}

// ─── Select ─────────────────────────────────────────────────
interface SelectProps {
  name: string;
  label?: string;
  options: Array<{ value: string; label: string; disabled?: boolean }>;
  value?: string;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  searchable?: boolean;        // Default: false
  onchange?: (value: string) => void;
}

// ─── Checkbox / Toggle ──────────────────────────────────────
interface CheckboxProps {
  name: string; label: string; checked?: boolean; disabled?: boolean;
  indeterminate?: boolean; description?: string;
  onchange?: (checked: boolean) => void;
}
interface ToggleProps {
  name: string; label: string; checked?: boolean; disabled?: boolean;
  size?: 'sm' | 'md'; description?: string;
  onchange?: (checked: boolean) => void;
}

// ─── Modal ──────────────────────────────────────────────────
interface ModalProps {
  open: boolean;
  onclose: () => void;
  title?: string;
  description?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';  // Default: 'md'
  closeOnOverlayClick?: boolean;    // Default: true
  closeOnEscape?: boolean;          // Default: true
  showCloseButton?: boolean;        // Default: true
  children: Snippet;
  footer?: Snippet;
}
// Animation: GSAP — overlay fade 0.2s, modal scale 0.95→1 + opacity in 0.25s ease-out
// Body scroll lock when open

// ─── Dropdown ───────────────────────────────────────────────
interface DropdownProps {
  trigger: Snippet;
  items: Array<{
    label: string; icon?: string; shortcut?: string;
    danger?: boolean; disabled?: boolean;
    separator?: boolean;  // Renders divider, ignores other props
    onclick?: () => void;
  }>;
  align?: 'start' | 'end';   // Default: 'start'
  side?: 'bottom' | 'top';   // Default: 'bottom'
}
// Animation: GSAP — opacity 0→1 + translateY(-4→0) in 0.15s

// ─── Toast ──────────────────────────────────────────────────
interface ToastProps {
  variant: 'success' | 'error' | 'warning' | 'info';
  title: string;
  description?: string;
  duration?: number;       // ms. Default: 5000. 0 = persistent.
  action?: { label: string; onclick: () => void };
}
// Position: bottom-right, stacked. Max 5 visible.
// Animation: GSAP — slide in from right 0.3s, slide out 0.2s

// ─── Avatar ─────────────────────────────────────────────────
interface AvatarProps {
  src?: string | null;
  alt: string;
  name: string;    // For initials fallback (2 letters)
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';  // 24/32/40/48/64px
  status?: 'online' | 'offline' | 'away' | 'busy' | null;
}

// ─── Badge ──────────────────────────────────────────────────
interface BadgeProps {
  variant: 'default' | 'success' | 'warning' | 'error' | 'info' | 'brand';
  size?: 'sm' | 'md';
  dot?: boolean;
  removable?: boolean;
  onremove?: () => void;
  children: Snippet;
}

// ─── DataTable ──────────────────────────────────────────────
interface DataTableProps<T> {
  data: T[];
  columns: Array<{
    key: keyof T; label: string; sortable?: boolean;
    width?: string; align?: 'left' | 'center' | 'right';
    render?: Snippet<[T]>;
  }>;
  loading?: boolean;
  emptyMessage?: string;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
  selectable?: boolean;
  selectedIds?: Set<string>;
  onselect?: (ids: Set<string>) => void;
  onsort?: (key: string, dir: 'asc' | 'desc') => void;
  onrowclick?: (row: T) => void;
  stickyHeader?: boolean;   // Default: true
  pagination?: {
    page: number; pageSize: number; total: number;
    onpagechange: (page: number) => void;
  };
}

// ─── EmptyState ─────────────────────────────────────────────
interface EmptyStateProps {
  icon?: string;
  title: string;
  description: string;
  action?: { label: string; onclick: () => void };
}

// ─── Tabs ───────────────────────────────────────────────────
interface TabsProps {
  tabs: Array<{ id: string; label: string; icon?: string; badge?: string | number; disabled?: boolean }>;
  activeTab: string;
  onchange: (tabId: string) => void;
  variant?: 'underline' | 'pills';  // Default: 'underline'
}

// ─── Breadcrumbs ────────────────────────────────────────────
interface BreadcrumbsProps {
  items: Array<{ label: string; href?: string }>;
}

// ─── Tooltip ────────────────────────────────────────────────
interface TooltipProps {
  content: string; side?: 'top' | 'bottom' | 'left' | 'right';
  delay?: number; children: Snippet;
}

// ─── Skeleton ───────────────────────────────────────────────
interface SkeletonProps {
  variant?: 'text' | 'circular' | 'rectangular';
  width?: string; height?: string; lines?: number;
}

// ─── ConfirmDialog ──────────────────────────────────────────
interface ConfirmDialogProps {
  open: boolean; title: string; description: string;
  confirmLabel?: string; cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'default';
  loading?: boolean;
  onconfirm: () => void; oncancel: () => void;
}

// ─── CommandPalette (Cmd+K) ─────────────────────────────────
interface CommandPaletteProps {
  open: boolean;
  onclose: () => void;
  groups: Array<{
    label: string;
    items: Array<{
      id: string; label: string; icon?: string;
      shortcut?: string; description?: string;
      onselect: () => void;
    }>;
  }>;
}
// Trigger: Cmd+K / Ctrl+K. Fuzzy search, debounced 150ms.
```

---

## 6. Zod Validation Schemas

### `packages/shared/src/schemas/index.ts`

Source of truth for validation. Used on both frontend (SvelteKit form actions) and mirrored in Rust backend.

```typescript
import { z } from 'zod';

// ─── Primitives ─────────────────────────────────────────────
export const uuid = z.string().uuid();
export const email = z.string().email().max(255).toLowerCase().trim();
export const slug = z.string().min(3).max(63).regex(/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/);
export const url = z.string().url().max(2048);
export const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);
export const phoneNumber = z.string().regex(/^\+[1-9]\d{1,14}$/);
export const currency = z.string().length(3).toUpperCase();
export const timezone = z.string().min(1).max(64);
export const isoDate = z.string().date();
export const isoDatetime = z.string().datetime({ offset: true });
export const positiveDecimal = z.string().regex(/^\d+(\.\d{1,2})?$/).transform(Number);
export const nonNegativeInt = z.number().int().nonnegative();

// ─── Enums ──────────────────────────────────────────────────
export const PlanTier = z.enum(['free', 'solo', 'team', 'agency']);
export const UserRole = z.enum(['owner', 'admin', 'member', 'contractor']);
export const AuthProvider = z.enum(['email', 'google', 'apple']);
export const ProjectStatus = z.enum(['draft', 'active', 'review', 'complete', 'archived', 'paused']);
export const ProjectType = z.enum(['fixed', 'hourly', 'retainer']);
export const TaskStatus = z.enum(['todo', 'in_progress', 'review', 'done']);
export const TaskPriority = z.enum(['none', 'low', 'medium', 'high', 'urgent']);
export const ProposalStatus = z.enum(['draft', 'sent', 'viewed', 'accepted', 'declined', 'expired']);
export const ContractStatus = z.enum(['draft', 'sent', 'signed', 'expired', 'cancelled']);
export const InvoiceStatus = z.enum(['draft', 'sent', 'viewed', 'partial', 'paid', 'overdue', 'cancelled', 'refunded']);
export const PaymentMethod = z.enum(['card', 'ach', 'paypal', 'manual']);
export const PaymentStatus = z.enum(['pending', 'succeeded', 'failed', 'refunded']);
export const MessageContentType = z.enum(['text', 'voice', 'system']);
export const SignatureType = z.enum(['drawn', 'typed', 'uploaded']);
export const BookingStatus = z.enum(['confirmed', 'cancelled', 'completed', 'no_show']);
export const NotificationChannel = z.enum(['in_app', 'email', 'push', 'sms']);

export type PlanTier = z.infer<typeof PlanTier>;
export type UserRole = z.infer<typeof UserRole>;
export type ProjectStatus = z.infer<typeof ProjectStatus>;
export type TaskStatus = z.infer<typeof TaskStatus>;
export type TaskPriority = z.infer<typeof TaskPriority>;
export type InvoiceStatus = z.infer<typeof InvoiceStatus>;
export type PaymentStatus = z.infer<typeof PaymentStatus>;

// ─── Auth Schemas ───────────────────────────────────────────
export const LoginWithEmail = z.object({
  email,
  password: z.string().min(1).max(128),
});
export const RegisterWithEmail = z.object({
  email,
  name: z.string().min(1).max(100).trim(),
  password: z.string().min(8).max(128),
  organization_name: z.string().min(2).max(100).trim(),
});
export const RequestMagicLink = z.object({ email });
export const VerifyMagicLink = z.object({ token: z.string().min(1).max(512) });
export const RefreshToken = z.object({ refresh_token: z.string().min(1) });
export const EnableTOTP = z.object({ totp_code: z.string().length(6).regex(/^\d{6}$/) });

// ─── Organization ───────────────────────────────────────────
export const BrandSettings = z.object({
  primary_color: hexColor.default('#6366f1'),
  secondary_color: hexColor.default('#818cf8'),
  accent_color: hexColor.default('#4f46e5'),
  font_heading: z.string().max(64).default('Plus Jakarta Sans'),
  font_body: z.string().max(64).default('Inter'),
  logo_url: url.nullable().default(null),
  logo_dark_url: url.nullable().default(null),
  favicon_url: url.nullable().default(null),
  og_image_url: url.nullable().default(null),
  welcome_message: z.string().max(500).nullable().default(null),
});
export const CreateOrganization = z.object({
  name: z.string().min(2).max(100).trim(),
  slug,
});
export const UpdateOrganization = z.object({
  name: z.string().min(2).max(100).trim().optional(),
  custom_domain: z.string().max(255).nullable().optional(),
  brand_settings: BrandSettings.partial().optional(),
});

// ─── Client ─────────────────────────────────────────────────
export const CreateClient = z.object({
  name: z.string().min(1).max(100).trim(),
  email,
  company_name: z.string().max(100).trim().nullable().default(null),
  phone: phoneNumber.nullable().default(null),
  tags: z.array(z.string().max(50)).max(20).default([]),
  custom_fields: z.record(z.string().max(500)).default({}),
  portal_access: z.boolean().default(true),
});
export const UpdateClient = CreateClient.partial().omit({});

// ─── Project ────────────────────────────────────────────────
export const CreateProject = z.object({
  name: z.string().min(1).max(200).trim(),
  client_id: uuid,
  description: z.string().max(10000).default(''),
  project_type: ProjectType.default('fixed'),
  budget_amount: z.number().nonnegative().nullable().default(null),
  budget_hours: z.number().nonnegative().nullable().default(null),
  start_date: isoDate.nullable().default(null),
  due_date: isoDate.nullable().default(null),
  template_id: uuid.nullable().default(null),
});
export const UpdateProject = z.object({
  name: z.string().min(1).max(200).trim().optional(),
  description: z.string().max(10000).optional(),
  status: ProjectStatus.optional(),
  project_type: ProjectType.optional(),
  budget_amount: z.number().nonnegative().nullable().optional(),
  budget_hours: z.number().nonnegative().nullable().optional(),
  start_date: isoDate.nullable().optional(),
  due_date: isoDate.nullable().optional(),
});

// ─── Task ───────────────────────────────────────────────────
export const CreateTask = z.object({
  project_id: uuid,
  title: z.string().min(1).max(300).trim(),
  description: z.string().max(10000).nullable().default(null),
  assigned_to: uuid.nullable().default(null),
  status: TaskStatus.default('todo'),
  priority: TaskPriority.default('none'),
  due_date: isoDate.nullable().default(null),
  estimated_hours: z.number().nonnegative().nullable().default(null),
  parent_task_id: uuid.nullable().default(null),
  is_milestone: z.boolean().default(false),
  milestone_invoice_trigger: z.boolean().default(false),
  depends_on: z.array(uuid).default([]),
  tags: z.array(z.string().max(50)).max(10).default([]),
  position: nonNegativeInt.default(0),
});
export const UpdateTask = CreateTask.partial().omit({ project_id: true });
export const ReorderTasks = z.object({
  tasks: z.array(z.object({ id: uuid, position: nonNegativeInt, status: TaskStatus.optional() })).min(1),
});

// ─── Time Entry ─────────────────────────────────────────────
export const CreateTimeEntry = z.object({
  project_id: uuid,
  task_id: uuid.nullable().default(null),
  description: z.string().max(500).nullable().default(null),
  started_at: isoDatetime,
  ended_at: isoDatetime.nullable().default(null),
  is_billable: z.boolean().default(true),
  hourly_rate: z.number().nonnegative(),
});
export const StartTimer = z.object({
  project_id: uuid,
  task_id: uuid.nullable().default(null),
  description: z.string().max(500).nullable().default(null),
});
export const StopTimer = z.object({ id: uuid });

// ─── Invoice ────────────────────────────────────────────────
export const InvoiceLineItem = z.object({
  description: z.string().min(1).max(500).trim(),
  quantity: z.number().positive(),
  unit_price: z.number().nonnegative(),
  tax_rate: z.number().min(0).max(100).default(0),
  discount_percent: z.number().min(0).max(100).default(0),
  time_entry_ids: z.array(uuid).default([]),
});
export const CreateInvoice = z.object({
  client_id: uuid,
  project_id: uuid.nullable().default(null),
  issue_date: isoDate,
  due_date: isoDate,
  currency: currency.default('USD'),
  notes: z.string().max(2000).nullable().default(null),
  terms: z.string().max(2000).nullable().default(null),
  line_items: z.array(InvoiceLineItem).min(1).max(100),
  is_recurring: z.boolean().default(false),
  recurring_schedule: z.object({
    interval: z.enum(['weekly', 'biweekly', 'monthly', 'quarterly', 'yearly']),
    end_date: isoDate.nullable().default(null),
  }).nullable().default(null),
});

// ─── Proposal ───────────────────────────────────────────────
export const ProposalSection = z.object({
  id: z.string(), type: z.enum(['cover', 'about', 'scope', 'timeline', 'pricing', 'terms', 'custom']),
  title: z.string().max(200), content: z.string().max(50000), position: nonNegativeInt,
});
export const PricingOption = z.object({
  id: z.string(), name: z.string().max(100), description: z.string().max(500),
  price: z.number().nonnegative(), features: z.array(z.string().max(200)).max(20),
  is_recommended: z.boolean().default(false),
});
export const CreateProposal = z.object({
  client_id: uuid, title: z.string().min(1).max(200).trim(),
  content: z.array(ProposalSection).min(1),
  pricing_options: z.array(PricingOption).min(1).max(5),
  expires_at: isoDatetime.nullable().default(null),
});

// ─── Contract ───────────────────────────────────────────────
export const CreateContract = z.object({
  client_id: uuid, project_id: uuid.nullable().default(null),
  proposal_id: uuid.nullable().default(null),
  title: z.string().min(1).max(200).trim(),
  content: z.string().min(1).max(200000),
  variables: z.record(z.string().max(1000)).default({}),
  expires_at: isoDatetime.nullable().default(null),
});
export const SignContract = z.object({
  signer_name: z.string().min(1).max(100).trim(), signer_email: email,
  signature_data: z.string().min(1), signature_type: SignatureType,
});

// ─── Message ────────────────────────────────────────────────
export const SendMessage = z.object({
  project_id: uuid, content: z.string().min(1).max(10000).trim(),
  content_type: MessageContentType.default('text'),
  parent_id: uuid.nullable().default(null), is_internal: z.boolean().default(false),
  attachments: z.array(z.object({ file_id: uuid, name: z.string(), type: z.string(), size: z.number() })).max(10).default([]),
});

// ─── File Upload ────────────────────────────────────────────
export const InitiateUpload = z.object({
  project_id: uuid, filename: z.string().min(1).max(255),
  mime_type: z.string().min(1).max(127),
  size_bytes: z.number().int().positive().max(104857600),
  is_deliverable: z.boolean().default(false),
});

// ─── Booking ────────────────────────────────────────────────
export const CreateMeetingType = z.object({
  name: z.string().min(1).max(100).trim(), description: z.string().max(1000).default(''),
  duration_minutes: z.number().int().min(5).max(480),
  buffer_minutes: z.number().int().min(0).max(60).default(0),
  price: z.number().nonnegative().default(0), color: hexColor.default('#6366f1'),
  availability_rules: z.array(z.object({
    day: z.number().int().min(0).max(6), start_time: z.string().regex(/^\d{2}:\d{2}$/),
    end_time: z.string().regex(/^\d{2}:\d{2}$/),
  })).min(1),
  intake_questions: z.array(z.object({
    id: z.string(), question: z.string().max(200),
    type: z.enum(['text', 'textarea', 'select', 'checkbox']),
    required: z.boolean().default(false), options: z.array(z.string()).optional(),
  })).max(10).default([]),
});
export const CreateBooking = z.object({
  meeting_type_id: uuid, guest_name: z.string().min(1).max(100).trim(),
  guest_email: email, starts_at: isoDatetime, timezone,
  intake_responses: z.record(z.string().max(1000)).default({}),
});

// ─── Automation ─────────────────────────────────────────────
export const AutomationTrigger = z.enum([
  'contract.signed', 'invoice.sent', 'invoice.viewed', 'invoice.paid', 'invoice.overdue',
  'payment.received', 'payment.failed', 'project.created', 'project.completed',
  'task.completed', 'milestone.reached', 'message.received', 'client.created',
  'client.inactive', 'booking.confirmed', 'booking.cancelled', 'proposal.accepted',
  'proposal.declined', 'file.uploaded',
]);
export const AutomationAction = z.object({
  type: z.enum(['send_email', 'send_sms', 'create_project', 'create_task', 'create_invoice',
    'update_project_status', 'update_task_status', 'send_message', 'unlock_files', 'add_delay', 'webhook']),
  config: z.record(z.unknown()), position: nonNegativeInt,
});
export const CreateAutomation = z.object({
  name: z.string().min(1).max(100).trim(), trigger_event: AutomationTrigger,
  conditions: z.record(z.unknown()).default({}),
  actions: z.array(AutomationAction).min(1).max(20), is_active: z.boolean().default(true),
});

// ─── Pagination ─────────────────────────────────────────────
export const PaginationParams = z.object({
  cursor: z.string().optional(), limit: z.number().int().min(1).max(100).default(25),
  sort_by: z.string().optional(), sort_direction: z.enum(['asc', 'desc']).default('desc'),
});
```

---

## 7. API Endpoint Specifications

Base URL: `{API_URL}/api/v1`

Every endpoint defined: method, path, request body, response shape, status codes.

### Auth

```
POST   /auth/register
  Body: RegisterWithEmail
  201: { user: User, organization: Organization, access_token: string, refresh_token: string }
  409: { error: "EMAIL_EXISTS" }

POST   /auth/login
  Body: LoginWithEmail
  200: { user: User, access_token: string, refresh_token: string }
  401: { error: "INVALID_CREDENTIALS" }

POST   /auth/magic-link/request
  Body: RequestMagicLink
  200: { message: "Magic link sent" }
  429: { error: "RATE_LIMITED" }

POST   /auth/magic-link/verify
  Body: VerifyMagicLink
  200: { user: User, access_token: string, refresh_token: string }
  401: { error: "INVALID_OR_EXPIRED_TOKEN" }

POST   /auth/refresh
  Body: RefreshToken
  200: { access_token: string, refresh_token: string }
  401: { error: "INVALID_REFRESH_TOKEN" }

POST   /auth/logout
  Auth: Bearer token
  200: { message: "Logged out" }

GET    /auth/callback/google?code={code}&state={state}
  302: Redirects to APP_URL with session

GET    /auth/callback/apple?code={code}&state={state}
  302: Redirects to APP_URL with session

POST   /auth/totp/setup
  Auth: Bearer token
  200: { secret: string, qr_code_url: string }

POST   /auth/totp/enable
  Auth: Bearer token
  Body: EnableTOTP
  200: { message: "2FA enabled", backup_codes: string[] }

POST   /auth/totp/verify
  Auth: Bearer token
  Body: { totp_code: string }
  200: { verified: true }
  401: { error: "INVALID_TOTP_CODE" }
```

### Organizations

```
GET    /organizations/current
  Auth: Bearer token
  200: Organization

PATCH  /organizations/current
  Auth: Bearer token (owner/admin)
  Body: UpdateOrganization
  200: Organization

GET    /organizations/current/members
  Auth: Bearer token
  200: { data: User[], pagination }

POST   /organizations/current/invite
  Auth: Bearer token (owner/admin)
  Body: { email: string, role: UserRole }
  201: { invitation_id: string }
  409: { error: "ALREADY_MEMBER" }
```

### Clients

```
GET    /clients
  Auth: Bearer token
  Query: PaginationParams & { search?: string, tags?: string }
  200: { data: Client[], pagination }

POST   /clients
  Auth: Bearer token
  Body: CreateClient
  201: Client
  409: { error: "CLIENT_EMAIL_EXISTS" }

GET    /clients/:id
  Auth: Bearer token
  200: Client (with health_score, total_revenue)

PATCH  /clients/:id
  Auth: Bearer token
  Body: UpdateClient
  200: Client

DELETE /clients/:id
  Auth: Bearer token (owner/admin)
  204: (no body)

POST   /clients/:id/portal-invite
  Auth: Bearer token
  200: { portal_url: string, magic_link_sent: true }
```

### Projects

```
GET    /projects
  Auth: Bearer token
  Query: PaginationParams & { status?: ProjectStatus, client_id?: string, search?: string }
  200: { data: Project[], pagination }

POST   /projects
  Auth: Bearer token
  Body: CreateProject
  201: Project

GET    /projects/:id
  Auth: Bearer token
  200: Project (with client, task_counts, time_totals)

PATCH  /projects/:id
  Auth: Bearer token
  Body: UpdateProject
  200: Project

DELETE /projects/:id
  Auth: Bearer token (owner/admin)
  204: (no body)

GET    /projects/:id/activity
  Auth: Bearer token
  Query: PaginationParams
  200: { data: AuditLogEntry[], pagination }
```

### Tasks

```
GET    /projects/:project_id/tasks
  Auth: Bearer token
  Query: { status?: TaskStatus, assigned_to?: string }
  200: Task[] (flat list, client builds tree from parent_task_id)

POST   /projects/:project_id/tasks
  Auth: Bearer token
  Body: CreateTask (project_id from URL)
  201: Task

PATCH  /tasks/:id
  Auth: Bearer token
  Body: UpdateTask
  200: Task

DELETE /tasks/:id
  Auth: Bearer token
  204: (no body)

POST   /projects/:project_id/tasks/reorder
  Auth: Bearer token
  Body: ReorderTasks
  200: { updated: number }
```

### Time Entries

```
GET    /time-entries
  Auth: Bearer token
  Query: PaginationParams & { project_id?: string, start_date?: string, end_date?: string }
  200: { data: TimeEntry[], pagination }

POST   /time-entries
  Auth: Bearer token
  Body: CreateTimeEntry
  201: TimeEntry

POST   /time-entries/start
  Auth: Bearer token
  Body: StartTimer
  201: TimeEntry (ended_at = null)

POST   /time-entries/:id/stop
  Auth: Bearer token
  200: TimeEntry (ended_at filled, duration_seconds computed)

PATCH  /time-entries/:id
  Auth: Bearer token
  Body: Partial<CreateTimeEntry>
  200: TimeEntry

DELETE /time-entries/:id
  Auth: Bearer token
  204: (no body)

GET    /time-entries/running
  Auth: Bearer token
  200: TimeEntry | null
```

### Invoices

```
GET    /invoices
  Auth: Bearer token
  Query: PaginationParams & { status?: InvoiceStatus, client_id?: string }
  200: { data: Invoice[], pagination }

POST   /invoices
  Auth: Bearer token
  Body: CreateInvoice
  201: Invoice (with line_items, computed totals)

GET    /invoices/:id
  Auth: Bearer token
  200: Invoice (with line_items, payments, client)

PATCH  /invoices/:id
  Auth: Bearer token (status != paid)
  Body: UpdateInvoice
  200: Invoice

DELETE /invoices/:id
  Auth: Bearer token (status = draft only)
  204: (no body)

POST   /invoices/:id/send
  Auth: Bearer token
  200: { sent_at: string, payment_url: string }

POST   /invoices/:id/remind
  Auth: Bearer token
  200: { reminder_sent: true }

GET    /invoices/:id/payment-link
  200: { url: string, expires_at: string }
```

### Payments (Stripe)

```
POST   /payments/create-intent
  Body: { invoice_id: string }
  200: { client_secret: string, payment_intent_id: string }

POST   /payments/webhook
  Headers: stripe-signature
  Body: Stripe event (raw)
  200: { received: true }

GET    /payments
  Auth: Bearer token
  Query: PaginationParams & { invoice_id?: string }
  200: { data: Payment[], pagination }
```

### Proposals

```
GET    /proposals
  Auth: Bearer token
  Query: PaginationParams & { status?: ProposalStatus, client_id?: string }
  200: { data: Proposal[], pagination }

POST   /proposals
  Auth: Bearer token
  Body: CreateProposal
  201: Proposal

GET    /proposals/:id
  Auth: Bearer token
  200: Proposal (with analytics)

PATCH  /proposals/:id
  Auth: Bearer token (status = draft)
  Body: Partial<CreateProposal>
  200: Proposal

POST   /proposals/:id/send
  Auth: Bearer token
  200: { sent_at: string, proposal_url: string }

POST   /proposals/:id/accept
  Body: { selected_option_id: string }
  200: Proposal (status = accepted)

POST   /proposals/:id/decline
  Body: { reason?: string }
  200: Proposal (status = declined)
```

### Contracts

```
POST   /contracts
  Auth: Bearer token
  Body: CreateContract
  201: Contract

GET    /contracts/:id
  Auth: Bearer token
  200: Contract (with signatures)

POST   /contracts/:id/send
  Auth: Bearer token
  200: { sent_at: string, signing_url: string }

POST   /contracts/:id/sign
  Body: SignContract
  200: { signature: Signature, certificate_url: string }

GET    /contracts/:id/certificate
  200: PDF binary (certificate of completion)
```

### Messages

```
GET    /projects/:project_id/messages
  Auth: Bearer token
  Query: PaginationParams & { is_internal?: boolean }
  200: { data: Message[], pagination }

POST   /projects/:project_id/messages
  Auth: Bearer token
  Body: SendMessage (project_id from URL)
  201: Message

POST   /messages/:id/read
  Auth: Bearer token
  200: { read: true }

WebSocket: /ws
  See Section 10 for event catalog
```

### Files

```
POST   /files/initiate-upload
  Auth: Bearer token
  Body: InitiateUpload
  200: { file_id: string, upload_url: string, upload_fields: Record<string, string> }
  (Returns presigned S3/R2 URL for direct upload from browser)

POST   /files/:id/confirm-upload
  Auth: Bearer token
  200: File

GET    /files/:id
  Auth: Bearer token
  200: File (metadata)

GET    /files/:id/download
  Auth: Bearer token
  302: Redirect to presigned download URL

GET    /files/:id/preview
  Auth: Bearer token
  200: { preview_url: string } (watermarked if applicable)

DELETE /files/:id
  Auth: Bearer token
  204: (no body)

GET    /projects/:project_id/files
  Auth: Bearer token
  200: { data: File[], pagination }
```

### Bookings

```
GET    /meeting-types
  Auth: Bearer token
  200: MeetingType[]

POST   /meeting-types
  Auth: Bearer token
  Body: CreateMeetingType
  201: MeetingType

GET    /booking/:org_slug/:meeting_type_id/available-slots
  Query: { date: string, timezone: string }
  200: { slots: Array<{ start: string, end: string }> }

POST   /bookings
  Body: CreateBooking
  201: Booking

GET    /bookings
  Auth: Bearer token
  Query: PaginationParams & { status?: BookingStatus, start_date?: string, end_date?: string }
  200: { data: Booking[], pagination }

PATCH  /bookings/:id
  Auth: Bearer token
  Body: { status: BookingStatus }
  200: Booking
```

### AI

```
POST   /ai/generate
  Auth: Bearer token
  Body: {
    type: 'sow' | 'proposal' | 'contract' | 'invoice_description' | 'reply' | 'follow_up';
    context: Record<string, unknown>;
    tone?: 'professional' | 'friendly' | 'firm';
  }
  200: { content: string, tokens_used: number }
  429: { error: "AI_CREDITS_EXHAUSTED" }

POST   /ai/summarize
  Auth: Bearer token
  Body: { content: string, max_length?: number }
  200: { summary: string, tokens_used: number }

GET    /ai/client-health/:client_id
  Auth: Bearer token
  200: { score: number, factors: Array<{ name: string, impact: number, detail: string }> }
```

### Analytics

```
GET    /analytics/revenue
  Auth: Bearer token
  Query: { period: 'week' | 'month' | 'quarter' | 'year', start_date?: string }
  200: { total: number, by_period: Array<{ date: string, amount: number }>, by_client: Array<{ client_id: string, name: string, amount: number }> }

GET    /analytics/outstanding
  Auth: Bearer token
  200: { total: number, aging: { current: number, '1_30': number, '31_60': number, '61_90': number, '90_plus': number } }

GET    /analytics/utilization
  Auth: Bearer token
  Query: { period: 'week' | 'month' }
  200: { billable_hours: number, total_hours: number, rate: number, effective_hourly_rate: number }

GET    /analytics/forecast
  Auth: Bearer token
  200: { next_30_days: number, next_60_days: number, next_90_days: number, recurring_monthly: number }
```

### Automations

```
GET    /automations
  Auth: Bearer token
  200: Automation[]

POST   /automations
  Auth: Bearer token
  Body: CreateAutomation
  201: Automation

PATCH  /automations/:id
  Auth: Bearer token
  Body: Partial<CreateAutomation>
  200: Automation

DELETE /automations/:id
  Auth: Bearer token
  204: (no body)

POST   /automations/:id/test
  Auth: Bearer token
  200: { result: 'success' | 'error', details: string }
```

---

## 8. Unified Error Response Format

Every error from the API follows this exact shape. No exceptions.

```typescript
// Every error response:
interface ApiError {
  error: {
    code: string;             // Machine-readable: "VALIDATION_ERROR", "NOT_FOUND", etc.
    message: string;          // Human-readable: "Client with this email already exists"
    details?: Record<string, string[]>;  // Field-level errors for validation
    request_id: string;       // Trace ID for debugging
  };
}

// HTTP status → error code mapping:
// 400 → VALIDATION_ERROR (with details per field)
// 401 → UNAUTHORIZED, INVALID_CREDENTIALS, INVALID_TOKEN, INVALID_TOTP_CODE
// 403 → FORBIDDEN, INSUFFICIENT_PERMISSIONS, PLAN_LIMIT_REACHED
// 404 → NOT_FOUND
// 409 → CONFLICT, EMAIL_EXISTS, CLIENT_EMAIL_EXISTS, SLUG_TAKEN
// 422 → UNPROCESSABLE_ENTITY
// 429 → RATE_LIMITED, AI_CREDITS_EXHAUSTED
// 500 → INTERNAL_ERROR (never expose internals)
// 503 → SERVICE_UNAVAILABLE

// Validation error example:
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": {
      "email": ["Invalid email format"],
      "name": ["Name must be at least 1 character"]
    },
    "request_id": "req_01HQXYZ123456"
  }
}

// Auth error example:
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Access token expired",
    "request_id": "req_01HQXYZ123457"
  }
}
```

### Frontend Error Handling

```typescript
// apps/web/src/lib/api/client.ts

interface ApiClientConfig {
  baseUrl: string;
  getAccessToken: () => string | null;
  onUnauthorized: () => void;  // Redirect to login
}

class ApiClient {
  // All methods return Result<T, ApiError>
  // Never throw — always return typed errors
  // Auto-refresh on 401 (one retry with new token, then onUnauthorized)
  // Attach request_id header for tracing
  // Parse response: 2xx → success, else → ApiError
}
```

---

## 9. Authentication Flow Sequences

### Email + Password Registration

```
1. User fills registration form (name, email, password, org name)
2. Frontend validates with RegisterWithEmail schema
3. POST /api/v1/auth/register
4. Backend:
   a. Check email uniqueness → 409 if exists
   b. Hash password with Argon2id (memory=19456, iterations=2, parallelism=1)
   c. Generate org slug from org name (slugify + append random 4 chars if taken)
   d. INSERT organization → INSERT user (role=owner)
   e. Generate JWT access token (15min, contains: user_id, org_id, role)
   f. Generate refresh token (7 days, stored in Redis: key=refresh:{token_hash}, value=user_id)
   g. Send welcome email via Resend
5. Return { user, organization, access_token, refresh_token }
6. Frontend: store access_token in memory (NOT localStorage), refresh_token in httpOnly cookie
7. Redirect to /dashboard (onboarding wizard)
```

### Magic Link Login

```
1. User enters email
2. Frontend validates with RequestMagicLink schema
3. POST /api/v1/auth/magic-link/request
4. Backend:
   a. Generate 64-byte random token
   b. Hash with SHA-256 → store in Redis: key=magic:{hash}, value={email}, TTL=15min
   c. Build magic link URL: {APP_URL}/magic-link?token={raw_token}
   d. Send email via Resend with magic link
5. Return 200 (always, even if email doesn't exist — prevents enumeration)
6. User clicks link in email
7. GET /magic-link?token={token} → SvelteKit page
8. Frontend: POST /api/v1/auth/magic-link/verify with { token }
9. Backend:
   a. Hash provided token with SHA-256
   b. Look up in Redis: magic:{hash}
   c. Not found → 401 INVALID_OR_EXPIRED_TOKEN
   d. Found → get email, delete Redis key (one-time use)
   e. Find or create user by email
   f. Generate access + refresh tokens (same as registration)
10. Return { user, access_token, refresh_token }
11. Frontend: store tokens, redirect to /dashboard
```

### Token Refresh

```
1. Frontend detects 401 response (access token expired)
2. POST /api/v1/auth/refresh with { refresh_token } from httpOnly cookie
3. Backend:
   a. Hash refresh token → look up in Redis
   b. Not found → 401 (force re-login)
   c. Found → delete old refresh token from Redis
   d. Generate new access token + new refresh token
   e. Store new refresh token in Redis
4. Return { access_token, refresh_token }
5. Frontend: retry original request with new access token
6. If refresh also fails → redirect to login
```

### Session Management

```
JWT Access Token payload:
{
  sub: user_id (uuid),
  org: organization_id (uuid),
  role: "owner" | "admin" | "member" | "contractor",
  iat: issued_at (unix timestamp),
  exp: expires_at (iat + 900 seconds)
}

Redis session keys:
  refresh:{sha256(token)} → { user_id, org_id, created_at, user_agent, ip }
  session:active:{user_id} → Set of refresh token hashes (for "view active sessions")

Cookie settings:
  Name: flowdesk_refresh_token
  HttpOnly: true
  Secure: true (production)
  SameSite: Lax
  Path: /api/v1/auth/refresh
  Max-Age: 604800 (7 days)
```

---

## 10. WebSocket Event Catalog

Connection: `wss://{API_URL}/ws?token={access_token}`

### Client → Server Events

```json
// Join a project room (subscribe to project messages)
{ "type": "room.join", "payload": { "project_id": "uuid" } }

// Leave a project room
{ "type": "room.leave", "payload": { "project_id": "uuid" } }

// Send message (alternative to REST POST)
{ "type": "message.send", "payload": { "project_id": "uuid", "content": "Hello", "content_type": "text", "parent_id": null, "is_internal": false } }

// Typing indicator
{ "type": "typing.start", "payload": { "project_id": "uuid" } }
{ "type": "typing.stop", "payload": { "project_id": "uuid" } }

// Mark messages as read
{ "type": "message.read", "payload": { "project_id": "uuid", "message_id": "uuid" } }

// Ping (keep-alive)
{ "type": "ping" }
```

### Server → Client Events

```json
// Connection established
{ "type": "connected", "payload": { "connection_id": "string", "server_time": "iso8601" } }

// Pong (keep-alive response)
{ "type": "pong" }

// Room joined confirmation
{ "type": "room.joined", "payload": { "project_id": "uuid", "online_users": ["user_id1", "user_id2"] } }

// New message
{ "type": "message.new", "payload": { "id": "uuid", "project_id": "uuid", "sender_id": "uuid", "sender_type": "user", "sender_name": "string", "sender_avatar": "string|null", "content": "string", "content_type": "text", "parent_id": "uuid|null", "is_internal": false, "attachments": [], "created_at": "iso8601" } }

// Message read receipt
{ "type": "message.read_receipt", "payload": { "message_id": "uuid", "user_id": "uuid", "read_at": "iso8601" } }

// Typing indicator
{ "type": "typing.update", "payload": { "project_id": "uuid", "user_id": "uuid", "user_name": "string", "is_typing": true } }

// User online status
{ "type": "presence.update", "payload": { "user_id": "uuid", "status": "online|offline" } }

// Invoice status change (real-time dashboard update)
{ "type": "invoice.status_changed", "payload": { "invoice_id": "uuid", "old_status": "sent", "new_status": "paid", "amount": 1500.00 } }

// Payment received
{ "type": "payment.received", "payload": { "payment_id": "uuid", "invoice_id": "uuid", "amount": 1500.00, "client_name": "string" } }

// Task status change (Kanban real-time sync)
{ "type": "task.updated", "payload": { "task_id": "uuid", "project_id": "uuid", "changes": { "status": "done" }, "updated_by": "uuid" } }

// Notification
{ "type": "notification.new", "payload": { "id": "uuid", "type": "string", "title": "string", "body": "string", "data": {} } }

// Error
{ "type": "error", "payload": { "code": "string", "message": "string" } }
```

### Connection Management

```
Heartbeat: Client sends "ping" every 30s. Server responds "pong".
Timeout: If no ping in 60s, server closes connection.
Reconnection: Client uses exponential backoff: 1s, 2s, 4s, 8s, max 30s.
Auth: Token validated on connect. If expired during connection, server sends
  { "type": "error", "payload": { "code": "TOKEN_EXPIRED", "message": "Reconnect with new token" } }
  then closes connection. Client refreshes token and reconnects.
```

---

## 11. Stripe Integration Sequences

### Stripe Connect Onboarding (Freelancer Connects Their Stripe Account)

```
1. User clicks "Connect Stripe" in Settings
2. Frontend: GET /api/v1/stripe/connect/onboarding-link
3. Backend:
   a. Create Stripe Connect account (type: express)
      stripe.accounts.create({ type: 'express', email: user.email, metadata: { org_id } })
   b. Store stripe_connect_account_id on organization
   c. Generate onboarding link:
      stripe.accountLinks.create({
        account: stripe_connect_account_id,
        refresh_url: '{APP_URL}/settings/payments?stripe=refresh',
        return_url: '{APP_URL}/settings/payments?stripe=complete',
        type: 'account_onboarding'
      })
4. Return { onboarding_url }
5. Frontend: redirect to Stripe onboarding
6. User completes Stripe onboarding, redirected back
7. Backend listens for webhook: account.updated → check charges_enabled
8. Once charges_enabled = true → mark org payment_setup_complete = true
```

### Payment Flow (Client Pays Invoice)

```
1. Client clicks "Pay Invoice" in portal (or payment link URL)
2. Frontend loads Stripe.js with STRIPE_PUBLISHABLE_KEY
3. POST /api/v1/payments/create-intent
   Body: { invoice_id }
4. Backend:
   a. Load invoice + line items
   b. Calculate platform fee: total * STRIPE_PLATFORM_FEE_PERCENT / 100
   c. Create PaymentIntent:
      stripe.paymentIntents.create({
        amount: invoice.total * 100,  // cents
        currency: invoice.currency.toLowerCase(),
        payment_method_types: ['card', 'us_bank_account'],
        application_fee_amount: platform_fee * 100,
        transfer_data: { destination: org.stripe_connect_account_id },
        metadata: { invoice_id, org_id, client_id },
      })
   d. INSERT payment record (status: pending, stripe_payment_intent_id)
5. Return { client_secret, payment_intent_id }
6. Frontend: Use stripe.confirmPayment() with Elements
7. Stripe processes payment, sends webhook

Webhook: payment_intent.succeeded
  a. Verify webhook signature with STRIPE_WEBHOOK_SECRET
  b. Find payment by stripe_payment_intent_id
  c. Update payment: status = succeeded, paid_at = now
  d. Update invoice: amount_paid += payment.amount
  e. If amount_paid >= total → invoice.status = paid, paid_at = now
  f. Else → invoice.status = partial
  g. Fire automation trigger: 'payment.received'
  h. Send receipt email to client
  i. Send notification to freelancer (WebSocket + email)

Webhook: payment_intent.payment_failed
  a. Update payment: status = failed
  b. Fire automation trigger: 'payment.failed'
  c. Send failure notification to client
```

### Recurring Invoice Processing

```
Cron job: runs daily at 2:00 AM UTC

1. Query invoices WHERE is_recurring = true AND next_recurring_date <= today
2. For each:
   a. Clone invoice with new issue_date and due_date
   b. Generate new invoice_number
   c. If client has saved payment method → auto-charge
   d. Else → send invoice email with payment link
   e. Update recurring_schedule.next_date based on interval
3. Log all actions to audit_log
```

### Webhook Event Handlers

```
Events to register with Stripe:
  payment_intent.succeeded
  payment_intent.payment_failed
  customer.subscription.created
  customer.subscription.updated
  customer.subscription.deleted
  invoice.payment_succeeded (for FlowDesk's own subscription)
  invoice.payment_failed
  account.updated (Connect)
  charge.refunded
  charge.dispute.created

Webhook endpoint: POST /api/v1/payments/webhook
Signature verification: stripe.webhooks.constructEvent(body, sig, STRIPE_WEBHOOK_SECRET)
Idempotency: Store event.id in Redis with 24h TTL. Skip if already processed.
```

---

## 12. Database Migrations

### `migrations/0001_create_extensions.sql`

```sql
-- Enable required PostgreSQL extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";  -- Fuzzy text search

-- Create custom types
CREATE TYPE plan_tier AS ENUM ('free', 'solo', 'team', 'agency');
CREATE TYPE user_role AS ENUM ('owner', 'admin', 'member', 'contractor');
CREATE TYPE auth_provider AS ENUM ('email', 'google', 'apple');
CREATE TYPE project_status AS ENUM ('draft', 'active', 'review', 'complete', 'archived', 'paused');
CREATE TYPE project_type AS ENUM ('fixed', 'hourly', 'retainer');
CREATE TYPE task_status AS ENUM ('todo', 'in_progress', 'review', 'done');
CREATE TYPE task_priority AS ENUM ('none', 'low', 'medium', 'high', 'urgent');
CREATE TYPE proposal_status AS ENUM ('draft', 'sent', 'viewed', 'accepted', 'declined', 'expired');
CREATE TYPE contract_status AS ENUM ('draft', 'sent', 'signed', 'expired', 'cancelled');
CREATE TYPE invoice_status AS ENUM ('draft', 'sent', 'viewed', 'partial', 'paid', 'overdue', 'cancelled', 'refunded');
CREATE TYPE payment_method AS ENUM ('card', 'ach', 'paypal', 'manual');
CREATE TYPE payment_status AS ENUM ('pending', 'succeeded', 'failed', 'refunded');
CREATE TYPE message_content_type AS ENUM ('text', 'voice', 'system');
CREATE TYPE signature_type AS ENUM ('drawn', 'typed', 'uploaded');
CREATE TYPE signer_role AS ENUM ('freelancer', 'client', 'witness');
CREATE TYPE booking_status AS ENUM ('confirmed', 'cancelled', 'completed', 'no_show');
CREATE TYPE booking_payment_status AS ENUM ('free', 'paid', 'pending');
```

### `migrations/0002_create_organizations.sql`

```sql
CREATE TABLE organizations (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          VARCHAR(100) NOT NULL,
  slug          VARCHAR(63) NOT NULL UNIQUE,
  custom_domain VARCHAR(255),
  brand_settings JSONB NOT NULL DEFAULT '{
    "primary_color": "#6366f1",
    "secondary_color": "#818cf8",
    "accent_color": "#4f46e5",
    "font_heading": "Plus Jakarta Sans",
    "font_body": "Inter",
    "logo_url": null,
    "logo_dark_url": null,
    "favicon_url": null,
    "og_image_url": null,
    "welcome_message": null
  }'::jsonb,
  plan_tier              plan_tier NOT NULL DEFAULT 'free',
  stripe_customer_id     VARCHAR(255),
  stripe_subscription_id VARCHAR(255),
  stripe_connect_account_id VARCHAR(255),
  payment_setup_complete BOOLEAN NOT NULL DEFAULT false,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_organizations_slug ON organizations(slug);
CREATE INDEX idx_organizations_custom_domain ON organizations(custom_domain) WHERE custom_domain IS NOT NULL;

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_organizations_updated_at
  BEFORE UPDATE ON organizations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

### `migrations/0003_create_users.sql`

```sql
CREATE TABLE users (
  id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id          UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  email                    VARCHAR(255) NOT NULL,
  name                     VARCHAR(100) NOT NULL,
  avatar_url               VARCHAR(2048),
  role                     user_role NOT NULL DEFAULT 'member',
  auth_provider            auth_provider NOT NULL DEFAULT 'email',
  password_hash            VARCHAR(255),
  totp_secret              VARCHAR(255),
  totp_enabled             BOOLEAN NOT NULL DEFAULT false,
  timezone                 VARCHAR(64) NOT NULL DEFAULT 'America/New_York',
  notification_preferences JSONB NOT NULL DEFAULT '{}'::jsonb,
  last_seen_at             TIMESTAMPTZ,
  created_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(email, organization_id)
);

CREATE INDEX idx_users_org ON users(organization_id);
CREATE INDEX idx_users_email ON users(email);

CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

### `migrations/0004_create_clients.sql`

```sql
CREATE TABLE clients (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name            VARCHAR(100) NOT NULL,
  email           VARCHAR(255) NOT NULL,
  company_name    VARCHAR(100),
  phone           VARCHAR(20),
  avatar_url      VARCHAR(2048),
  portal_access   BOOLEAN NOT NULL DEFAULT true,
  portal_password_hash VARCHAR(255),
  tags            TEXT[] NOT NULL DEFAULT '{}',
  custom_fields   JSONB NOT NULL DEFAULT '{}'::jsonb,
  health_score    INTEGER,
  total_revenue   NUMERIC(12,2) NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(email, organization_id)
);

CREATE INDEX idx_clients_org ON clients(organization_id);
CREATE INDEX idx_clients_email ON clients(email);
CREATE INDEX idx_clients_tags ON clients USING gin(tags);
CREATE INDEX idx_clients_name_trgm ON clients USING gin(name gin_trgm_ops);

CREATE TRIGGER trg_clients_updated_at
  BEFORE UPDATE ON clients
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

### `migrations/0005_create_projects.sql`

```sql
CREATE TABLE projects (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  client_id       UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  name            VARCHAR(200) NOT NULL,
  description     TEXT NOT NULL DEFAULT '',
  status          project_status NOT NULL DEFAULT 'draft',
  project_type    project_type NOT NULL DEFAULT 'fixed',
  budget_amount   NUMERIC(12,2),
  budget_hours    NUMERIC(8,2),
  start_date      DATE,
  due_date        DATE,
  completed_at    TIMESTAMPTZ,
  template_id     UUID REFERENCES projects(id),
  settings        JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_projects_org ON projects(organization_id);
CREATE INDEX idx_projects_client ON projects(client_id);
CREATE INDEX idx_projects_status ON projects(organization_id, status);

CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

### `migrations/0006_create_tasks.sql`

```sql
CREATE TABLE tasks (
  id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id               UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  parent_task_id           UUID REFERENCES tasks(id) ON DELETE CASCADE,
  assigned_to              UUID REFERENCES users(id) ON DELETE SET NULL,
  title                    VARCHAR(300) NOT NULL,
  description              TEXT,
  status                   task_status NOT NULL DEFAULT 'todo',
  priority                 task_priority NOT NULL DEFAULT 'none',
  position                 INTEGER NOT NULL DEFAULT 0,
  due_date                 DATE,
  estimated_hours          NUMERIC(8,2),
  is_milestone             BOOLEAN NOT NULL DEFAULT false,
  milestone_invoice_trigger BOOLEAN NOT NULL DEFAULT false,
  depends_on               UUID[] NOT NULL DEFAULT '{}',
  tags                     TEXT[] NOT NULL DEFAULT '{}',
  created_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at             TIMESTAMPTZ
);

CREATE INDEX idx_tasks_project ON tasks(project_id);
CREATE INDEX idx_tasks_assigned ON tasks(assigned_to);
CREATE INDEX idx_tasks_status ON tasks(project_id, status);
CREATE INDEX idx_tasks_position ON tasks(project_id, status, position);

CREATE TRIGGER trg_tasks_updated_at
  BEFORE UPDATE ON tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

### `migrations/0007_create_time_entries.sql`

```sql
CREATE TABLE time_entries (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  project_id      UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  task_id         UUID REFERENCES tasks(id) ON DELETE SET NULL,
  description     TEXT,
  started_at      TIMESTAMPTZ NOT NULL,
  ended_at        TIMESTAMPTZ,
  duration_seconds INTEGER,
  is_billable     BOOLEAN NOT NULL DEFAULT true,
  hourly_rate     NUMERIC(10,2) NOT NULL,
  invoiced        BOOLEAN NOT NULL DEFAULT false,
  invoice_id      UUID,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_time_entries_org ON time_entries(organization_id);
CREATE INDEX idx_time_entries_user ON time_entries(user_id);
CREATE INDEX idx_time_entries_project ON time_entries(project_id);
CREATE INDEX idx_time_entries_running ON time_entries(user_id) WHERE ended_at IS NULL;
```

### `migrations/0008_create_proposals.sql`

```sql
CREATE TABLE proposals (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  client_id       UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  title           VARCHAR(200) NOT NULL,
  content         JSONB NOT NULL DEFAULT '[]'::jsonb,
  pricing_options JSONB NOT NULL DEFAULT '[]'::jsonb,
  status          proposal_status NOT NULL DEFAULT 'draft',
  sent_at         TIMESTAMPTZ,
  viewed_at       TIMESTAMPTZ,
  responded_at    TIMESTAMPTZ,
  expires_at      TIMESTAMPTZ,
  accepted_option JSONB,
  analytics       JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_proposals_org ON proposals(organization_id);
CREATE INDEX idx_proposals_client ON proposals(client_id);
CREATE INDEX idx_proposals_status ON proposals(organization_id, status);

CREATE TRIGGER trg_proposals_updated_at
  BEFORE UPDATE ON proposals
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

### `migrations/0009_create_contracts_signatures.sql`

```sql
CREATE TABLE contracts (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  client_id       UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  project_id      UUID REFERENCES projects(id) ON DELETE SET NULL,
  proposal_id     UUID REFERENCES proposals(id) ON DELETE SET NULL,
  title           VARCHAR(200) NOT NULL,
  content         TEXT NOT NULL,
  variables       JSONB NOT NULL DEFAULT '{}'::jsonb,
  status          contract_status NOT NULL DEFAULT 'draft',
  sent_at         TIMESTAMPTZ,
  signed_at       TIMESTAMPTZ,
  expires_at      TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE signatures (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id     UUID NOT NULL REFERENCES contracts(id) ON DELETE CASCADE,
  signer_email    VARCHAR(255) NOT NULL,
  signer_name     VARCHAR(100) NOT NULL,
  signer_role     signer_role NOT NULL DEFAULT 'client',
  signature_data  TEXT NOT NULL,
  signature_type  signature_type NOT NULL,
  ip_address      INET NOT NULL,
  user_agent      TEXT NOT NULL,
  signed_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  certificate_hash VARCHAR(64) NOT NULL
);

CREATE INDEX idx_contracts_org ON contracts(organization_id);
CREATE INDEX idx_contracts_client ON contracts(client_id);
CREATE INDEX idx_signatures_contract ON signatures(contract_id);

CREATE TRIGGER trg_contracts_updated_at
  BEFORE UPDATE ON contracts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

### `migrations/0010_create_invoices_payments.sql`

```sql
CREATE TABLE invoices (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id     UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  client_id           UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  project_id          UUID REFERENCES projects(id) ON DELETE SET NULL,
  invoice_number      VARCHAR(50) NOT NULL,
  status              invoice_status NOT NULL DEFAULT 'draft',
  issue_date          DATE NOT NULL,
  due_date            DATE NOT NULL,
  currency            VARCHAR(3) NOT NULL DEFAULT 'USD',
  subtotal            NUMERIC(12,2) NOT NULL DEFAULT 0,
  tax_amount          NUMERIC(12,2) NOT NULL DEFAULT 0,
  discount_amount     NUMERIC(12,2) NOT NULL DEFAULT 0,
  total               NUMERIC(12,2) NOT NULL DEFAULT 0,
  amount_paid         NUMERIC(12,2) NOT NULL DEFAULT 0,
  notes               TEXT,
  terms               TEXT,
  is_recurring        BOOLEAN NOT NULL DEFAULT false,
  recurring_schedule  JSONB,
  stripe_invoice_id   VARCHAR(255),
  sent_at             TIMESTAMPTZ,
  viewed_at           TIMESTAMPTZ,
  paid_at             TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(organization_id, invoice_number)
);

CREATE TABLE invoice_line_items (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id       UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  description      TEXT NOT NULL,
  quantity         NUMERIC(10,4) NOT NULL,
  unit_price       NUMERIC(12,2) NOT NULL,
  tax_rate         NUMERIC(5,2) NOT NULL DEFAULT 0,
  discount_percent NUMERIC(5,2) NOT NULL DEFAULT 0,
  amount           NUMERIC(12,2) NOT NULL,
  position         INTEGER NOT NULL DEFAULT 0,
  time_entry_ids   UUID[] NOT NULL DEFAULT '{}'
);

CREATE TABLE payments (
  id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id               UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  amount                   NUMERIC(12,2) NOT NULL,
  currency                 VARCHAR(3) NOT NULL DEFAULT 'USD',
  method                   payment_method NOT NULL DEFAULT 'card',
  stripe_payment_intent_id VARCHAR(255),
  status                   payment_status NOT NULL DEFAULT 'pending',
  paid_at                  TIMESTAMPTZ,
  metadata                 JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX idx_invoices_org ON invoices(organization_id);
CREATE INDEX idx_invoices_client ON invoices(client_id);
CREATE INDEX idx_invoices_status ON invoices(organization_id, status);
CREATE INDEX idx_invoices_recurring ON invoices(is_recurring) WHERE is_recurring = true;
CREATE INDEX idx_line_items_invoice ON invoice_line_items(invoice_id);
CREATE INDEX idx_payments_invoice ON payments(invoice_id);
CREATE INDEX idx_payments_stripe ON payments(stripe_payment_intent_id) WHERE stripe_payment_intent_id IS NOT NULL;

CREATE TRIGGER trg_invoices_updated_at
  BEFORE UPDATE ON invoices
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

### `migrations/0011_create_messages.sql`

```sql
CREATE TABLE messages (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  project_id      UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  sender_id       UUID NOT NULL,
  sender_type     VARCHAR(10) NOT NULL CHECK (sender_type IN ('user', 'client')),
  parent_id       UUID REFERENCES messages(id) ON DELETE SET NULL,
  content         TEXT NOT NULL,
  content_type    message_content_type NOT NULL DEFAULT 'text',
  attachments     JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_internal     BOOLEAN NOT NULL DEFAULT false,
  read_by         JSONB NOT NULL DEFAULT '{}'::jsonb,
  edited_at       TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_messages_project ON messages(project_id, created_at DESC);
CREATE INDEX idx_messages_thread ON messages(parent_id) WHERE parent_id IS NOT NULL;
CREATE INDEX idx_messages_internal ON messages(project_id, is_internal);
```

### `migrations/0012_create_files.sql`

```sql
CREATE TABLE files (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  project_id      UUID REFERENCES projects(id) ON DELETE SET NULL,
  uploaded_by     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name            VARCHAR(255) NOT NULL,
  original_name   VARCHAR(255) NOT NULL,
  mime_type       VARCHAR(127) NOT NULL,
  size_bytes      BIGINT NOT NULL,
  storage_key     VARCHAR(500) NOT NULL,
  version         INTEGER NOT NULL DEFAULT 1,
  parent_file_id  UUID REFERENCES files(id) ON DELETE SET NULL,
  is_deliverable  BOOLEAN NOT NULL DEFAULT false,
  is_watermarked  BOOLEAN NOT NULL DEFAULT false,
  download_count  INTEGER NOT NULL DEFAULT 0,
  metadata        JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_files_org ON files(organization_id);
CREATE INDEX idx_files_project ON files(project_id);
CREATE INDEX idx_files_storage ON files(storage_key);
```

### `migrations/0013_create_bookings.sql`

```sql
CREATE TABLE meeting_types (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id   UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name              VARCHAR(100) NOT NULL,
  description       TEXT NOT NULL DEFAULT '',
  duration_minutes  INTEGER NOT NULL,
  buffer_minutes    INTEGER NOT NULL DEFAULT 0,
  price             NUMERIC(10,2) NOT NULL DEFAULT 0,
  color             VARCHAR(7) NOT NULL DEFAULT '#6366f1',
  is_active         BOOLEAN NOT NULL DEFAULT true,
  availability_rules JSONB NOT NULL DEFAULT '[]'::jsonb,
  intake_questions  JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE bookings (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  meeting_type_id UUID NOT NULL REFERENCES meeting_types(id) ON DELETE CASCADE,
  client_id       UUID REFERENCES clients(id) ON DELETE SET NULL,
  assigned_to     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  guest_name      VARCHAR(100) NOT NULL,
  guest_email     VARCHAR(255) NOT NULL,
  starts_at       TIMESTAMPTZ NOT NULL,
  ends_at         TIMESTAMPTZ NOT NULL,
  timezone        VARCHAR(64) NOT NULL,
  status          booking_status NOT NULL DEFAULT 'confirmed',
  meeting_url     VARCHAR(2048),
  notes           TEXT,
  payment_amount  NUMERIC(10,2),
  payment_status  booking_payment_status NOT NULL DEFAULT 'free',
  intake_responses JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_meeting_types_org ON meeting_types(organization_id);
CREATE INDEX idx_bookings_org ON bookings(organization_id);
CREATE INDEX idx_bookings_assigned ON bookings(assigned_to, starts_at);
CREATE INDEX idx_bookings_time ON bookings(starts_at, ends_at);

CREATE TRIGGER trg_meeting_types_updated_at
  BEFORE UPDATE ON meeting_types
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

### `migrations/0014_create_automations_audit_notifications.sql`

```sql
CREATE TABLE automation_rules (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name            VARCHAR(100) NOT NULL,
  is_active       BOOLEAN NOT NULL DEFAULT true,
  trigger_event   VARCHAR(50) NOT NULL,
  conditions      JSONB NOT NULL DEFAULT '{}'::jsonb,
  actions         JSONB NOT NULL DEFAULT '[]'::jsonb,
  last_triggered_at TIMESTAMPTZ,
  trigger_count   INTEGER NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE audit_log (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id         UUID,
  action          VARCHAR(100) NOT NULL,
  entity_type     VARCHAR(50) NOT NULL,
  entity_id       UUID NOT NULL,
  metadata        JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_address      INET,
  user_agent      TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE notifications (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type       VARCHAR(50) NOT NULL,
  title      VARCHAR(200) NOT NULL,
  body       TEXT NOT NULL,
  data       JSONB NOT NULL DEFAULT '{}'::jsonb,
  read_at    TIMESTAMPTZ,
  channels   TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_automation_rules_org ON automation_rules(organization_id);
CREATE INDEX idx_automation_rules_trigger ON automation_rules(trigger_event) WHERE is_active = true;
CREATE INDEX idx_audit_log_org ON audit_log(organization_id, created_at DESC);
CREATE INDEX idx_audit_log_entity ON audit_log(entity_type, entity_id);
CREATE INDEX idx_notifications_user ON notifications(user_id, created_at DESC);
CREATE INDEX idx_notifications_unread ON notifications(user_id) WHERE read_at IS NULL;

CREATE TRIGGER trg_automation_rules_updated_at
  BEFORE UPDATE ON automation_rules
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

### `migrations/0015_create_rls_policies.sql`

```sql
-- Enable RLS on all tables
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE time_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE signatures ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_line_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE files ENABLE ROW LEVEL SECURITY;
ALTER TABLE meeting_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE automation_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Organization isolation policy (applied via SET LOCAL in each request)
-- Backend sets: SET LOCAL app.current_org_id = '{org_id}';
-- Backend sets: SET LOCAL app.current_user_id = '{user_id}';

CREATE POLICY org_isolation_organizations ON organizations
  USING (id = current_setting('app.current_org_id', true)::uuid);

CREATE POLICY org_isolation_users ON users
  USING (organization_id = current_setting('app.current_org_id', true)::uuid);

CREATE POLICY org_isolation_clients ON clients
  USING (organization_id = current_setting('app.current_org_id', true)::uuid);

CREATE POLICY org_isolation_projects ON projects
  USING (organization_id = current_setting('app.current_org_id', true)::uuid);

CREATE POLICY org_isolation_tasks ON tasks
  USING (project_id IN (
    SELECT id FROM projects WHERE organization_id = current_setting('app.current_org_id', true)::uuid
  ));

CREATE POLICY org_isolation_time_entries ON time_entries
  USING (organization_id = current_setting('app.current_org_id', true)::uuid);

CREATE POLICY org_isolation_proposals ON proposals
  USING (organization_id = current_setting('app.current_org_id', true)::uuid);

CREATE POLICY org_isolation_contracts ON contracts
  USING (organization_id = current_setting('app.current_org_id', true)::uuid);

CREATE POLICY org_isolation_invoices ON invoices
  USING (organization_id = current_setting('app.current_org_id', true)::uuid);

CREATE POLICY org_isolation_messages ON messages
  USING (organization_id = current_setting('app.current_org_id', true)::uuid);

CREATE POLICY org_isolation_files ON files
  USING (organization_id = current_setting('app.current_org_id', true)::uuid);

CREATE POLICY org_isolation_meeting_types ON meeting_types
  USING (organization_id = current_setting('app.current_org_id', true)::uuid);

CREATE POLICY org_isolation_bookings ON bookings
  USING (organization_id = current_setting('app.current_org_id', true)::uuid);

CREATE POLICY org_isolation_automation_rules ON automation_rules
  USING (organization_id = current_setting('app.current_org_id', true)::uuid);

CREATE POLICY org_isolation_audit_log ON audit_log
  USING (organization_id = current_setting('app.current_org_id', true)::uuid);

CREATE POLICY user_isolation_notifications ON notifications
  USING (user_id = current_setting('app.current_user_id', true)::uuid);
```

---

## 13. Phase-by-Phase Windsurf Prompts

Copy each prompt into Windsurf when you're ready to start that phase. Each prompt references this guide and the spec.

### Phase 0: Foundation (Week 1-2)

```
CONTEXT: I'm building FlowDesk, a freelancer client portal SaaS. Read these two files completely before writing any code:
1. flowdesk-complete-spec.md (product spec)
2. flowdesk-windsurf-guide.md (this implementation guide)

TASK: Set up the Phase 0 foundation.

STEP 1 — Monorepo scaffold:
- Create the exact folder structure from Section 1 of the implementation guide
- Create root package.json, pnpm-workspace.yaml, turbo.json exactly as specified
- Create apps/web/package.json with exact pinned versions from Section 2
- Create packages/shared/package.json with exact versions
- Run `pnpm install`
- Create .prettierrc: { "semi": true, "singleQuote": true, "trailingComma": "all", "printWidth": 100, "plugins": ["prettier-plugin-svelte", "prettier-plugin-tailwindcss"] }

STEP 2 — SvelteKit 5 project:
- Initialize SvelteKit 5 in apps/web with adapter-vercel
- TypeScript strict mode in tsconfig.json (strict: true, all strict flags enabled)
- Create svelte.config.js with adapter-vercel and alias: { $lib: 'src/lib' }
- Create vite.config.ts
- Create tailwind.config.ts exactly as specified in Section 4 of the guide
- Create postcss.config.js
- Create app.css importing tokens.css and Tailwind directives
- Create app.html shell

STEP 3 — Design system tokens:
- Create packages/ui/src/tokens.css with exact values from Section 4

STEP 4 — Shared package:
- Create ALL Zod schemas from Section 6 in packages/shared/src/schemas/index.ts
- Create types/index.ts that exports inferred types from every schema
- Create constants/index.ts with plan limits:
  FREE: { clients: 2, projects: 3, storage_mb: 500, invoices_per_month: 5, ai_credits: 10 }
  SOLO: { clients: 20, projects: -1, storage_mb: 10240, invoices_per_month: -1, ai_credits: 100 }
  TEAM: { clients: 100, projects: -1, storage_mb: 51200, invoices_per_month: -1, ai_credits: 500, team_members: 5 }
  AGENCY: { clients: -1, projects: -1, storage_mb: 204800, invoices_per_month: -1, ai_credits: -1, team_members: 20 }

STEP 5 — Docker Compose:
- Create docker-compose.yml exactly as specified
- Create .env.example with ALL variables from Section 3

STEP 6 — Rust/Axum project:
- Create apps/api/ with Cargo.toml exactly as specified (pinned versions)
- Create rust-toolchain.toml
- Create src/main.rs: Axum server on port 8080, CORS, tracing, health check at GET /health
- Create src/config.rs: Load all env vars with dotenvy, typed Config struct
- Create src/error.rs: Implement unified error format from Section 8. Every error returns { error: { code, message, details?, request_id } }
- Create src/middleware/auth.rs: JWT validation middleware, extracts user_id + org_id from token
- Create src/middleware/org_context.rs: Sets PostgreSQL session variables (app.current_org_id, app.current_user_id) for RLS

STEP 7 — Database migrations:
- Create ALL migration files from Section 12 (0001 through 0015)
- Create scripts/migrate.sh that runs them in order via psql

STEP 8 — Scripts:
- Create scripts/dev.sh: starts docker-compose, runs migrations, starts Rust API (cargo watch), starts SvelteKit dev
- Create Makefile with targets: dev, build, migrate, seed, lint, test

REQUIREMENTS:
- Zero TypeScript warnings or errors
- Zero Rust compiler warnings
- Every type exported, every schema validated
- pnpm only (never npm or yarn)
- Svelte 5 patterns only ($state, $derived, $effect, $props)
- Test that `pnpm dev` starts everything and /health returns 200
```

### Phase 1: Auth + Clients + Projects (Week 3-5)

```
CONTEXT: FlowDesk Phase 1. The foundation from Phase 0 is complete. Reference both spec files.

TASK: Implement authentication, client management, and project management.

AUTH SYSTEM (follow Section 9 exactly):
1. Email + password registration (POST /api/v1/auth/register)
   - Argon2id hashing (memory=19456, iterations=2, parallelism=1)
   - Creates org + user in transaction
   - Returns JWT access token (15min) + refresh token (7 days in Redis)
2. Email + password login (POST /api/v1/auth/login)
3. Magic link flow (request + verify — follow exact sequence from Section 9)
4. Token refresh (POST /api/v1/auth/refresh)
5. Logout (POST /api/v1/auth/logout — delete refresh token from Redis)

SvelteKit Auth:
- hooks.server.ts: validate session cookie on every request, set locals.user
- Create (auth) route group: /login, /register, /magic-link pages
- Login page: email + password form, "Send magic link" option, Google OAuth button
- Register page: name, email, password, org name
- After auth: redirect to /dashboard

CLIENTS (follow Section 7 endpoints exactly):
- Full CRUD: list (paginated, searchable), create, read, update, delete
- Validation with CreateClient / UpdateClient Zod schemas
- Client list page: DataTable component with search, sort, pagination
- Client detail page: overview, projects, invoices tabs
- Create client modal with form validation and error display

PROJECTS (follow Section 7 endpoints exactly):
- Full CRUD with status transitions
- Validation with CreateProject / UpdateProject schemas
- Project list page: filter by status, client. Card grid + list view toggle.
- Project detail page: overview tab with client info, budget, timeline

UI COMPONENTS (build from Section 5 contracts):
- Button, Input, Textarea, Select, Checkbox, Toggle
- Modal, Dropdown, Toast, Avatar, Badge
- DataTable with sorting, selection, pagination
- EmptyState, Skeleton, Breadcrumbs, Tabs
- Sidebar navigation layout with collapsible rail
- Topbar with search, notifications bell, user menu
- CommandPalette (Cmd+K) — wire up after navigation is built

GSAP ANIMATIONS:
- Page transitions: fade + slight translateY on route change
- Modal: overlay fade + scale from 0.95
- Dropdown: opacity + translateY(-4px)
- Toast: slide in from right
- Sidebar: smooth width transition on collapse

ALL components use Svelte 5 $props() destructuring pattern.
ALL state uses $state and $derived runes.
ALL icons use @iconify/svelte with Phosphor set (ph:*). NEVER Lucide.
```

### Phase 2: Invoicing & Payments (Week 6-8)

```
CONTEXT: FlowDesk Phase 2. Auth, clients, and projects are working.

TASK: Implement invoicing, payments, and time tracking.

INVOICES:
- Invoice builder page: add line items, auto-calculate subtotal/tax/discount/total
- Invoice preview with print-friendly layout
- Invoice list with status badges and filters
- Send invoice: generates payment link, sends email via Resend
- Invoice number auto-generation: {prefix}-{year}-{sequence} e.g. INV-2026-001
- Follow all endpoints from Section 7

STRIPE INTEGRATION (follow Section 11 exactly):
- Stripe Connect onboarding flow for freelancer accounts
- Payment intent creation for client payments
- Webhook handler at POST /api/v1/payments/webhook
  - payment_intent.succeeded → update payment + invoice status
  - payment_intent.payment_failed → notify
  - charge.refunded → update payment status
- Idempotent webhook processing (Redis event ID dedup)
- Client payment page: Stripe Elements (card, ACH)

TIME TRACKING:
- Start/stop timer with live counter
- Manual time entry
- Running timer indicator in topbar
- Time entries list per project
- Convert time entries to invoice line items
- Follow all time entry endpoints from Section 7

FINANCIAL DASHBOARD:
- Revenue by period (D3.js line chart)
- Revenue by client (D3.js bar chart)
- Outstanding receivables aging
- Cash flow forecast
- Effective hourly rate

All calculations use NUMERIC/Decimal types. Never floating point for money.
Currency formatting: Intl.NumberFormat with proper locale.
```

### Phase 3-8: Prompts Available on Request

```
Phases 3-8 follow the same pattern. Each prompt will reference:
- The exact endpoints from Section 7
- The exact Zod schemas from Section 6
- The exact component contracts from Section 5
- The WebSocket events from Section 10 (Phase 3+ for real-time)
- The Stripe sequences from Section 11 (Phase 2+)
- The automation trigger catalog from the Zod schemas

Ask for the next phase prompt when you're ready.
```

---

## Appendix A: API Client Implementation

### `apps/web/src/lib/api/client.ts`

```typescript
import type { z } from 'zod';

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';
const API_VERSION = 'v1';

type ApiResult<T> = { ok: true; data: T } | { ok: false; error: ApiError };

interface ApiError {
  code: string;
  message: string;
  details?: Record<string, string[]>;
  request_id: string;
}

let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  options?: { headers?: Record<string, string> }
): Promise<ApiResult<T>> {
  const url = `${API_BASE}/api/${API_VERSION}${path}`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...options?.headers,
  };

  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  try {
    const res = await fetch(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      credentials: 'include', // For refresh token cookie
    });

    if (res.status === 204) {
      return { ok: true, data: undefined as T };
    }

    const json = await res.json();

    if (!res.ok) {
      // Auto-refresh on 401
      if (res.status === 401 && accessToken) {
        const refreshResult = await refreshAccessToken();
        if (refreshResult) {
          // Retry original request
          headers['Authorization'] = `Bearer ${accessToken}`;
          const retry = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined, credentials: 'include' });
          if (retry.ok) {
            return { ok: true, data: await retry.json() };
          }
        }
        // Refresh failed — force login
        window.location.href = '/login';
      }

      return { ok: false, error: json.error };
    }

    return { ok: true, data: json as T };
  } catch (e) {
    return {
      ok: false,
      error: {
        code: 'NETWORK_ERROR',
        message: 'Unable to reach the server',
        request_id: 'local',
      },
    };
  }
}

async function refreshAccessToken(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/${API_VERSION}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    });
    if (res.ok) {
      const data = await res.json();
      accessToken = data.access_token;
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

// Typed API methods
export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  patch: <T>(path: string, body?: unknown) => request<T>('PATCH', path, body),
  delete: <T>(path: string) => request<T>('DELETE', path),
};
```

---

## Appendix B: GSAP Configuration

### `apps/web/src/lib/animations/gsap-config.ts`

```typescript
import { gsap } from 'gsap';

// Register plugins as needed per route (code-split)
// import { Flip } from 'gsap/Flip';
// import { Draggable } from 'gsap/Draggable';
// gsap.registerPlugin(Flip, Draggable);

// Global defaults
gsap.defaults({
  ease: 'power2.out',
  duration: 0.3,
});

// Reusable animation presets
export const animations = {
  fadeIn: { opacity: 0, y: 8, duration: 0.3 },
  fadeOut: { opacity: 0, y: -4, duration: 0.2 },
  scaleIn: { scale: 0.95, opacity: 0, duration: 0.25 },
  slideInRight: { x: 40, opacity: 0, duration: 0.3 },
  slideOutRight: { x: 40, opacity: 0, duration: 0.2 },
  overlayIn: { opacity: 0, duration: 0.2 },
} as const;

// Page transition
export function pageTransition(node: HTMLElement) {
  gsap.fromTo(node, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' });
}

// Modal animations
export function modalIn(overlay: HTMLElement, content: HTMLElement) {
  const tl = gsap.timeline();
  tl.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.2 });
  tl.fromTo(content, { scale: 0.95, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.25, ease: 'power2.out' }, '-=0.1');
  return tl;
}

export function modalOut(overlay: HTMLElement, content: HTMLElement) {
  const tl = gsap.timeline();
  tl.to(content, { scale: 0.95, opacity: 0, duration: 0.15 });
  tl.to(overlay, { opacity: 0, duration: 0.15 }, '-=0.05');
  return tl;
}

// Toast animations
export function toastIn(node: HTMLElement) {
  return gsap.fromTo(node, { x: 80, opacity: 0 }, { x: 0, opacity: 1, duration: 0.3, ease: 'power2.out' });
}

export function toastOut(node: HTMLElement) {
  return gsap.to(node, { x: 80, opacity: 0, duration: 0.2, ease: 'power2.in' });
}

// Dropdown animations
export function dropdownIn(node: HTMLElement) {
  return gsap.fromTo(node, { y: -4, opacity: 0 }, { y: 0, opacity: 1, duration: 0.15, ease: 'power2.out' });
}

// Stagger list items
export function staggerIn(nodes: HTMLElement[], stagger = 0.05) {
  return gsap.fromTo(nodes, { opacity: 0, y: 12 }, { opacity: 1, y: 0, stagger, duration: 0.3, ease: 'power2.out' });
}
```

---

*End of FlowDesk Windsurf Implementation Guide. This document + the product spec = zero-assumption AI execution.*
