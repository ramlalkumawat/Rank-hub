# Development Roadmap — RankHub

> **Status:** Draft v1.0 (Phase 0 — Pending Review)  
> **Execution Rule:** Complete **one phase at a time**, passing its quality gates and updating documentation (`CHANGELOG.md`, `KNOWN_ISSUES.md`, `DATABASE_SCHEMA.md`, `API_DOCUMENTATION.md`) before advancing.

---

## Phase Overview

```mermaid
flowchart LR
    P0["Phase 0: Docs & Foundation"] --> P1["Phase 1: Web + API Foundation"]
    P1 --> P2["Phase 2: Exam Preparation"]
    P2 --> P3["Phase 3: CBT Exam Engine"]
    P3 --> P4["Phase 4: Student Intelligence"]
    P4 --> P5["Phase 5: Content Platform"]
    P5 --> P6["Phase 6: Production & Scale"]
```

---

## Phase 0 — Documentation and Foundation *(Current — Pending Review)*
**Deliverables:**
- Workspace inspection
- `AGENTS.md`
- Complete `docs/PRD.md` (35 sections)
- `ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `ROUTES_AND_PAGES.md`, `DESIGN_SYSTEM.md`, `API_DOCUMENTATION.md`, `DEVELOPMENT_ROADMAP.md`, `DECISION_LOG.md`, `CHANGELOG.md`, `KNOWN_ISSUES.md`

**Exit Gate:** User reviews and approves scope, brand name, stack choices, and open decisions before Phase 1 coding starts.

---

## Phase 1 — Monorepo, Main Web & API Foundation
**Milestones:**
1. Initialize Git repo + pnpm monorepo (`apps/web`, `apps/api`, `packages/contracts`), ESLint, Prettier, TypeScript strict configs.
2. Local Docker Compose (`postgres:16`, `redis:7`, `minio` for local S3).
3. `apps/api` NestJS bootstrap: env validation, Pino logger, Helmet, CORS, Prisma ORM setup, initial schema migration + idempotent **seed script** (realistic sample exam categories, exams, subjects, topics, clearly flagged as dev seed data).
4. `apps/web` Next.js setup: design tokens (`globals.css`), `Inter` + `Noto Sans Devanagari` + `JetBrains Mono` fonts, `shadcn/ui` core primitives, type-safe `en.json` / `hi.json` localization system, TanStack Query + shared API client.
5. Authentication end-to-end: Argon2id, JWT + rotating HttpOnly refresh cookies, session reuse detection, `/register`, `/login`, `/forgot-password`, `/reset-password`, `/verify-email`, `/onboarding`.
6. Public layout & core pages: Header, Footer, Homepage (`/`), `/exams`, `/exams/[slug]`, `/about`, `/contact`, `/privacy-policy`, `/terms`, `sitemap.xml`, `robots.txt`.
7. Route protection middleware + Student Shell layout + initial `/dashboard` shell (real user state, honest empty states for zero attempts) + `/my-exams`.

**Exit Gate:** Register/login/logout/refresh verified; `/exams` & Homepage SSR working cleanly in EN/HI; `/dashboard` protected; CI check (lint + typecheck + build + auth tests) green.

---

## Phase 2 — Examination Preparation
**Milestones:**
1. `/exams/[slug]/syllabus` & `/exams/[slug]/pattern` (bilingual, printable, deep-linked to practice).
2. `/practice` with subject/topic/difficulty/PYQ filters, KaTeX math rendering, diagram support, bilingual toggle, immediate check + explanation, guest rate-limited preview, authenticated history tracking, and question issue reporting.
3. Unified `Bookmark` API + UI (`/bookmarks` and `/saved-questions` with hide/reveal answer + revision notes).
4. `/mock-tests` & `/mock-tests/[slug]` catalog with rich URL-persisted filters.
5. `/previous-year-papers` directory (online CBT links + presigned S3 PDF download stubbed cleanly with MinIO locally).
6. `/my-preparation` syllabus/practice progress overview + `/my-tests` tabs.

**Exit Gate:** Practice, bookmarking, filtering, KaTeX, EN/HI switching, and URL-persisted search work end-to-end with tests.

---

## Phase 3 — Online Examination Engine (CBT)
**Milestones:**
1. `/test/[testId]/instructions` with rules, section table, marking scheme, palette legend, language selector, declaration gate.
2. Redis-cached sanitized test-question snapshot builder (**zero answer keys**).
3. `/test/[testId]` CBT Engine:
   - Server-synced countdown timer + periodic drift correction
   - Single-correct, multi-correct, numerical (with keypad option), passage-based split view, KaTeX, images
   - Section tabs + optional strict sectional time lock
   - Question palette with all 5 Indian CBT states + mobile drawer
   - `Save & Next`, `Mark for Review & Next`, `Clear Response`, `Prev`/`Next`
   - Auto-save + offline `localStorage` queue & reconnect retry + `clientSeq`
   - Multi-tab warning + neutral integrity telemetry logging
   - Submit confirmation modal with per-section summary
4. Atomic **idempotent submission** (`POST /attempts/:id/submit`) + pure deterministic `EvaluationEngine` (exact `DECIMAL(8,2)` arithmetic, single/multi/numerical/partial/negative marking/`evaluateMarkedAnswered`).
5. BullMQ worker for **auto-expiry attempt finalization** + queue-mode burst evaluation flag (`EVALUATION_ASYNC_MODE`).
6. `/test-result/[attemptId]` & `/test-result/[attemptId]/solutions` (ownership + embargo enforced).

**Exit Gate:** Comprehensive unit/integration/E2E suite passes covering scoring accuracy, negative marking, timer expiry, refresh recovery, offline sync, double-submit idempotency, and zero answer-key leakage.

---

## Phase 4 — Student Intelligence
**Milestones:**
1. BullMQ post-submission workers: `StudentAnalytics` & `TopicPerformance` rollups, streak calculation (`Asia/Kolkata`).
2. `/test-history` paginated ledger.
3. `/analytics`, `/analytics/subjects`, `/analytics/topics` with Recharts (lazy-loaded, responsive, accessible tooltips) + `"Practice Weak Topic"` links.
4. Redis `ZSET` + PostgreSQL materialized `Leaderboard` worker with deterministic tie-breaking + `/leaderboard` + public masked `/rankings`.
5. Honest **Predicted AIR** engine (`PredictedRankSnapshot` worker, minimum `n ≥ 50` & `mocks ≥ 2` guard, rank range band, confidence tier, methodology drawer) + `/predicted-rank`.
6. Daily Study Planner (`/daily-targets` + dashboard widget + auto-progress sync + weekly IST consistency heatmap + missed-target rollover).
7. Populate all live widgets inside `/dashboard`.

**Exit Gate:** Analytics match underlying attempts exactly; tie-break tests pass across DB & Redis; Predicted AIR never fabricates numbers under threshold; dashboard renders honest states for both new and active students.

---

## Phase 5 — Content Platform & Engagement
**Milestones:**
1. `/study-material`, `/study-material/[slug]`, `/my-study-material` (inline notes + rate-limited S3 PDF download + bookmarking).
2. `/current-affairs`, `/current-affairs/[slug]` (date archive, categories, EN/HI, optional linked daily quiz).
3. `/articles`, `/articles/[slug]` (SEO `Article` JSON-LD, sanitized content, TOC).
4. Global instant search (`Ctrl/Cmd+K`) powered by PostgreSQL `pg_trgm` / FTS + grouped results.
5. Notifications inbox (`/notifications`, topbar bell badge, BullMQ email adapter gated by `EMAIL_DELIVERY_ENABLED`).
6. Full `/profile` (avatar presigned upload) & `/settings` (language, privacy, notifications, security sessions, CSV/JSON export, account deletion flow).

**Exit Gate:** Bilingual content hub, search, notifications, avatar upload, and account settings verified end-to-end with security checks.

---

## Phase 6 — Production Readiness & Scale Validation
**Milestones:**
1. Production Dockerfiles (multi-stage, non-root user, slim images) + GitHub Actions CI/CD + rollback runbook.
2. Redis cache hardening, DB indexing review (`EXPLAIN ANALYZE` on hot queries), PgBouncer/RDS Proxy pooling configuration.
3. Cloudflare CDN/WAF rules & explicit bypass verification ensuring **zero private data caching**.
4. **k6 Load Testing** simulating concurrent exam start spike, sustained answer saves, and simultaneous submit burst (documenting exact tested capacity vs. 50K target).
5. Security review: OWASP checklist, CSP/header verification, dependency audit, rate-limit tests, answer-key isolation audit.
6. Sentry error tracking + Prometheus/Grafana dashboards + alert thresholds.
7. Automated backup & **tested restore drill** (PITR verification).
8. Lighthouse / Core Web Vitals audit (LCP < 2.5s, INP < 200ms, CLS < 0.1).

**Exit Gate:** Load test report, security checklist, DR drill report, and Core Web Vitals pass recorded before public launch.
