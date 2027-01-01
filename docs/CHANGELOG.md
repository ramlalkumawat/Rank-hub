# Changelog — RankHub

All notable changes to this project are documented here. Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

---

## [Unreleased]

### Phase 2 Foundation + Initial Backend/Frontend Slice (2026-12-30)
#### Added
- Documentation suite completed: `README.md`, `ER_DIAGRAM.md`, `AUTHENTICATION.md`, `TEST_ENGINE.md`, `SECURITY.md`, `DEPLOYMENT.md`, `TESTING_STRATEGY.md`, `TEAM_OWNERSHIP.md`, `PROGRESS_LOG.md`.
- PNPM monorepo root (`package.json`, `pnpm-workspace.yaml`, `docker-compose.yml`), `.github/CODEOWNERS` (`@ramlalkumawat`), `.github/workflows/ci.yml`.
- Shared packages: `packages/config`, `packages/types`, `packages/validation` (Zod).
- Backend API (`apps/api`): NestJS 10 modular monolith, Zod env validator, global response/error envelopes, Swagger OpenAPI (`/api/docs`), Helmet, CORS, cookie-parser, normalized Prisma 6 schema (PostgreSQL 16), idempotent DEMO seed script (`12` categories, `15` exams, `4` subjects, demo SSC CGL pattern, bilingual demo questions & starter mini-mock).
- Backend modules implemented: `HealthModule` (`/health/live`, `/health/ready`), `AuthModule` (Argon2id register/login/logout, rotating `HttpOnly` refresh cookies with family reuse detection, `/auth/me`), `ExamsModule` (`/exam-categories`, `/exams`, `/exams/:slug`), and deterministic `evaluateTestAttempt` engine (`DECIMAL`/cent precision) with 5 passing Jest unit tests.
- Unified Frontend (`apps/web`): Next.js 15 App Router + React 19 + Tailwind CSS + Design Tokens + `Inter`/`Noto Sans Devanagari`/`JetBrains Mono` + EN/HI dictionaries + `LanguageToggle` + TanStack Query + single-flight cookie refresh API client + route-protection middleware + `sitemap.xml` / `robots.txt` + Homepage (`/`), `/exams`, `/exams/[slug]`, `/login`, `/register`, and protected `/dashboard` shell.

### Phase 0 — Documentation & Foundation (2026-12-30)
#### Added
- Inspected workspace (`c:\Users\ramla\OneDrive\Desktop\rank-hub`) and confirmed empty repository starting state (Node `v22.24.0`, npm `10.9.9`, pnpm `10.15.1`, Git `2.49.0`).
- Created `AGENTS.md` with permanent project rules, scope locks, stack, coding/security/DB/performance standards, and documentation maintenance instructions.
- Created complete 35-section `docs/PRD.md` covering Public Website, Student Web App, Auth, CBT Exam Engine, Evaluation, Results, Analytics, Leaderboard, Predicted AIR, Daily Targets, PYQs, Study Materials, Current Affairs, Search, Bookmarks, Notifications, Settings, Bilingual EN/HI, SEO, Security, Scalability, Performance, Error States, and Acceptance Criteria.
- Created `docs/ARCHITECTURE.md` (system topology, pnpm monorepo layout, auth rotation, CBT lifecycle, caching isolation, high-traffic 50K+ spike strategy, observability).
- Created `docs/DATABASE_SCHEMA.md` (complete Prisma-ready PostgreSQL schema with enums, ERD, 25+ core + supporting entities, indexes, constraints, soft-delete, retention).
- Created `docs/ROUTES_AND_PAGES.md` (unified Next.js route-group map, rendering/caching modes, SEO directives, middleware protection).
- Created `docs/DESIGN_SYSTEM.md` (Royal Blue/Amber/Emerald palette tokens, Inter + Noto Sans Devanagari + JetBrains Mono typography, CBT palette semantics, spacing, charts, responsive/accessibility rules).
- Created `docs/API_DOCUMENTATION.md` (versioned `/api/v1` REST endpoint catalog, envelopes, error codes, security invariants, rate limits).
- Created `docs/DEVELOPMENT_ROADMAP.md` (Phases 0–6 milestones and exit gates).
- Created `docs/DECISION_LOG.md` (ADR-001 through ADR-011).
- Created `docs/KNOWN_ISSUES.md` (initial risks, open decisions, external dependencies).
- Created `docs/OWNERSHIP_AND_GOVERNANCE.md` establishing Ramlal as sole project owner / final decision-maker, Rohit's frontend developer scope (`apps/web`), PR/branch-protection workflow, and permanent continuity rules.
- Updated `AGENTS.md` (new Section 12: Ownership, Authority & Governance; protected policy item in Section 13) and `docs/DECISION_LOG.md` (`ADR-012`).

#### Notes
- No application source code written yet — intentionally paused at Phase 0 gate awaiting user review.
