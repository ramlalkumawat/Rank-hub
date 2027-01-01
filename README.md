# RankHub — Indian Competitive Examination Preparation Platform

RankHub is a unified, bilingual (**English & Hindi**), mobile-responsive Indian competitive examination preparation platform combining a fast, SEO-friendly **Public Website** and an authenticated **Student Web Application** in **one Next.js application**, backed by a **NestJS modular monolith REST API**, **PostgreSQL (Prisma ORM)**, **Redis**, and **BullMQ**.

> **Launch Policy:** 100% free for students (no paywalls, checkout, or subscriptions).  
> **Ownership:** Sole Project Owner & Backend Developer: **Ramlal** (`@ramlalkumawat`). Frontend Developer: **Rohit** (`apps/web`). See [`docs/OWNERSHIP_AND_GOVERNANCE.md`](docs/OWNERSHIP_AND_GOVERNANCE.md).

---

## Monorepo Layout

```text
rank-hub/
├── apps/
│   ├── web/              # Unified Next.js App (Public Website + Student Web App)
│   └── api/              # NestJS Modular Monolith API + Prisma + BullMQ Workers
├── packages/
│   ├── types/            # Shared TypeScript enums, interfaces & API envelopes
│   ├── validation/       # Shared Zod validation schemas (frontend + backend)
│   └── config/           # Shared TSConfig base presets
├── docs/                 # Permanent source-of-truth documentation & ADRs
├── infrastructure/       # Dockerfiles & monitoring configs
├── scripts/              # Dev/ops helper scripts
├── tests/                # Cross-app E2E / k6 load tests
├── docker-compose.yml    # Local PostgreSQL 16, Redis 7, MinIO (S3)
├── AGENTS.md             # Permanent AI & developer instructions
└── package.json          # PNPM workspace root
```

## Quick Start (Local Development)

### Prerequisites
- Node.js `>= 22`
- pnpm `>= 10`
- Docker Desktop (for PostgreSQL 16, Redis 7, and MinIO)

### 1. Copy Environment Files
```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

### 2. Start Local Infrastructure
```bash
docker compose up -d postgres redis minio
```

### 3. Install Dependencies
```bash
pnpm install
```

### 4. Generate Prisma Client, Run Migrations & Seed Demo Data
```bash
pnpm --filter @rankhub/api prisma:generate
pnpm --filter @rankhub/api prisma:migrate
pnpm --filter @rankhub/api prisma:seed
```
> All seeded exams/questions are clearly labelled as `DEMO CONTENT` — never represented as verified official exam syllabi or official previous-year questions.

### 5. Run Both Apps
```bash
pnpm dev
```
- **Web App (Public + Student):** `http://localhost:3000`
- **Backend API:** `http://localhost:4000/api/v1`
- **Swagger / OpenAPI Docs (non-prod):** `http://localhost:4000/api/docs`
- **Health Checks:** `http://localhost:4000/api/v1/health/live` & `/ready`
- **MinIO Console:** `http://localhost:9001`

## Quality Commands

```bash
pnpm typecheck     # Strict TypeScript check across all workspaces
pnpm lint          # ESLint check across all workspaces
pnpm test          # Unit & integration tests
pnpm build         # Production build for web, api & packages
```

## Documentation Index

- [`AGENTS.md`](AGENTS.md) — Permanent rules & scope guardrails
- [`docs/PRD.md`](docs/PRD.md) — Product Requirements Document
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — System & monorepo architecture
- [`docs/DATABASE_SCHEMA.md`](docs/DATABASE_SCHEMA.md) & [`docs/ER_DIAGRAM.md`](docs/ER_DIAGRAM.md)
- [`docs/ROUTES_AND_PAGES.md`](docs/ROUTES_AND_PAGES.md) & [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md)
- [`docs/API_DOCUMENTATION.md`](docs/API_DOCUMENTATION.md)
- [`docs/AUTHENTICATION.md`](docs/AUTHENTICATION.md) & [`docs/TEST_ENGINE.md`](docs/TEST_ENGINE.md)
- [`docs/SECURITY.md`](docs/SECURITY.md), [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md), [`docs/TESTING_STRATEGY.md`](docs/TESTING_STRATEGY.md)
- [`docs/TEAM_OWNERSHIP.md`](docs/TEAM_OWNERSHIP.md) & [`docs/OWNERSHIP_AND_GOVERNANCE.md`](docs/OWNERSHIP_AND_GOVERNANCE.md)
- [`docs/DEVELOPMENT_ROADMAP.md`](docs/DEVELOPMENT_ROADMAP.md), [`docs/PROGRESS_LOG.md`](docs/PROGRESS_LOG.md)
- [`docs/DECISION_LOG.md`](docs/DECISION_LOG.md), [`docs/CHANGELOG.md`](docs/CHANGELOG.md), [`docs/KNOWN_ISSUES.md`](docs/KNOWN_ISSUES.md)
