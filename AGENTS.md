# AGENTS.md — Permanent Project Instructions

> **Source of Truth:** This document governs every engineering, design, architecture, security, and documentation decision for **RankHub** (working brand name). Read this file **before starting any major task** and consult the relevant section of [`docs/PRD.md`](docs/PRD.md) before implementing or modifying any feature.

---

## 1. Product Vision

RankHub is a trustworthy, reliable, fast, bilingual (**English & Hindi**) Indian competitive examination preparation platform. It enables aspirants preparing for SSC, Banking, Railway, UPSC, State PSC, Teaching, Defence, Engineering Recruitment, and State Government Recruitment exams to discover exams, understand patterns and syllabi, practice questions, attempt realistic Computer-Based Test (CBT) mock exams and previous-year papers, review detailed solutions, analyze performance, compare rankings, follow daily targets, read current affairs, and access study materials — **all within one unified web application**.

RankHub launches **100% free for students** with no paywalls, subscriptions, or paid-only mock tests. Future monetization remains strictly behind modular architecture and database-backed `FeatureFlag` controls.

---

## 2. Approved Application Scope

### In Scope (Strict)
1. **One Unified Next.js Web Application (`apps/web`)** combining:
   - **Public Website** — SEO-optimized, accessible without login (exam discovery, syllabus, pattern, mock test directory, PYQs, public practice previews, current affairs, study materials, articles, public rankings, auth pages, legal/info pages).
   - **Student Web Application** — authenticated workspace (dashboard, my exams, preparation, my tests, CBT exam engine, results, solutions, test history, analytics, leaderboard, predicted AIR, daily targets, bookmarks, saved questions, my study material, notifications, profile, settings).
   - Both experiences share the **same Next.js App Router project, design system, component library, localization system, auth state, and API client**.
2. **Shared Backend API Service (`apps/api`)** — NestJS modular monolith REST API (plus WebSocket only where genuinely required, e.g., live scheduled exam countdown/announcements or optional real-time heartbeat sync). This is a **technical dependency** supporting the web app, not an additional user-facing product.

### Explicitly Out of Scope (Do NOT Build)
- Separate public website and student web app repositories/deployments.
- Admin Panel frontend.
- Educator / Content Creator Portal frontend.
- Native Android application.
- Native iOS application.
- Payment gateways, checkout pages, subscriptions, paid-only test tiers, or premium restrictions.
- Unrequested microservices, Kubernetes manifests, or speculative infrastructure before Phase 6.

---

## 3. Approved Technology Stack

### Frontend (`apps/web`)
- **Framework:** Next.js (App Router, TypeScript strict mode)
- **UI Library:** React 19+ / Tailwind CSS / `shadcn/ui` (Radix primitives)
- **Client State:** Zustand (strictly for ephemeral UI/CBT exam state — never duplicate server cache)
- **Server State:** TanStack Query (caching, retries, optimistic updates where safe)
- **Forms & Validation:** React Hook Form + Zod
- **Data Visualization:** Recharts
- **Mathematical Rendering:** KaTeX (with `remark-math` / `rehype-katex` or safe sanitized HTML rendering)
- **Localization:** Structured JSON dictionary-based i18n (`en` / `hi`) — zero hardcoded user-facing prose in components

### Backend (`apps/api`)
- **Runtime & Framework:** Node.js (22 LTS) + NestJS + TypeScript (strict mode)
- **Architecture:** Modular Monolith (domain modules under `src/modules/`)
- **API Style:** REST (versioned `/api/v1/...`), WebSocket gateway only where justified
- **ORM:** Prisma ORM
- **Validation:** Zod or `class-validator` / `class-transformer` (standardized in `DECISION_LOG.md`)
- **Authentication:** JWT access tokens (short-lived) + rotating refresh tokens stored in `HttpOnly`, `Secure`, `SameSite=Lax` cookies; bcrypt/argon2id password hashing; RBAC (`STUDENT` active; `ADMIN`/`CONTENT_EDITOR` reserved enum roles only for DB/seed scripts, no frontend built)

### Data & Async Layer
- **Primary Database:** PostgreSQL 16+ (normalized, indexed, transactional)
- **Cache, Rate Limiting & Leaderboards:** Redis 7+ (sorted sets for leaderboards, sliding-window rate limits, session/token revocation, hot public content cache)
- **Background Jobs:** BullMQ (Redis-backed queues for async result evaluation overflow, analytics rollup, leaderboard rebuilds, email dispatch, predicted AIR recalculation, scheduled test status transitions)
- **Object Storage:** AWS S3 (or S3-compatible local MinIO during development) for PDFs, question images, diagrams, and user avatars via presigned URLs

### Infrastructure & Observability
- **Containerization:** Docker + Docker Compose (local dev)
- **Cloud & Edge:** AWS + Cloudflare (CDN, DNS, WAF, DDoS protection)
- **Source Control & CI/CD:** GitHub + GitHub Actions
- **Monitoring & Errors:** Sentry + Prometheus/Grafana (or equivalent OpenTelemetry-compatible stack)

> Do **not** introduce competing libraries (e.g., Redux alongside Zustand, MUI alongside shadcn/ui, TypeORM alongside Prisma, Moment.js) without explicit approval recorded in `docs/DECISION_LOG.md`.

---

## 4. Application Architecture Rules

1. **Route-Group Separation:** Within `apps/web/src/app/`, separate layouts via Next.js route groups:
   - `(public)/` — SSR/ISR, public CDN-cacheable, full SEO metadata, zero private data leakage.
   - `(auth)/` — Login, register, forgot/reset password, email verification; redirect authenticated students to `/dashboard`.
   - `(student)/` — Authenticated app shell (sidebar + top bar), `Cache-Control: private, no-store`, `robots: noindex, nofollow`.
   - `(exam)/` — Distraction-free full-viewport CBT engine (`/test/[testId]`, `/test/[testId]/instructions`), isolated from navigation clutter, strict timer & persistence lifecycle.
2. **Stateless API Instances:** Never store user session state, exam timers, or leaderboard state in Node.js process memory. Use PostgreSQL + Redis so `apps/api` scales horizontally behind a load balancer.
3. **Server-Authoritative Exam Engine:**
   - The server owns `startedAt`, `expiresAt`, remaining duration, question order, answer keys, negative marking rules, scoring, and submission finality.
   - Never send `isCorrect`, `correctOptionIds`, `numericalAnswer`, or `explanation` in any active exam payload (`/attempts/:id/questions`).
   - All answer saves are upserts keyed by `(attemptId, questionId)` with monotonically checked `clientSeq` or `updatedAt` handling.
   - Submission endpoints MUST be **idempotent** using `idempotencyKey` and atomic database transactions (`SELECT ... FOR UPDATE` / conditional `UPDATE ... WHERE status = 'IN_PROGRESS'`).
4. **Async Non-Blocking Submission:** Final submission validates status, marks attempt `SUBMITTED`, computes core authoritative score synchronously **or** dispatches immediate evaluation job (see ADR-006 in `DECISION_LOG.md`), and **always** offloads heavy analytics rollups, leaderboard fan-out, Predicted AIR recalculation, and email notifications to BullMQ workers.

---

## 5. Coding Conventions

- **Language:** TypeScript `strict: true`, `noUncheckedIndexedAccess: true`, no implicit `any`.
- **Naming:**
  - Files/folders: `kebab-case` (e.g., `question-palette.tsx`, `test-attempt.service.ts`).
  - React components & types/interfaces: `PascalCase`.
  - Functions, variables, hooks: `camelCase` (`useExamTimer`).
  - Constants & DB enum values: `SCREAMING_SNAKE_CASE`.
  - API JSON fields: `camelCase`; PostgreSQL tables/columns: `snake_case` via Prisma `@map` / `@@map`.
- **Exports:** Prefer named exports for components, hooks, and utilities. Use default exports only where Next.js requires them (`page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx`).
- **Component Hygiene:** Keep Server Components by default in Next.js App Router; add `"use client"` strictly at interactive leaf boundaries.
- **No Duplication:** Check `apps/web/src/components/` and `apps/api/src/modules/` before creating any new component, utility, or service.
- **No Fake Data Masked as Real:** Never silently hardcode fake statistics, rankings, or exam results as live data. If seed/fixture data is used in development, mark it explicitly as seeded data.

---

## 6. UI/UX Guidelines

- Follow [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) tokens strictly.
- Primary brand color: **Deep Royal Blue** (`#1E3A8A` / `#1D4ED8`). Accent: **Amber** (`#D97706` / `#F59E0B`). Positive: **Emerald** (`#059669`). Clean white/off-white surfaces and neutral slate typography.
- Avoid generic SaaS templates, neon gradients, excessive glassmorphism, or decorative vanity cards. Every dashboard widget must help an aspirant decide what to study or practice next.
- Typography must load both **Inter** (Latin) and **Noto Sans Devanagari** (Hindi) with tabular numerals (`tabular-nums`) for timers, marks, ranks, and percentiles.
- **Responsive Design:** Support desktop (`1440px+`), laptop (`1280px`), tablet (`768px–1024px`), and mobile web (`360px–640px`). The CBT exam interface must remain usable on mobile browsers via a collapsible question palette drawer.
- **Accessibility:** WCAG 2.1 AA contrast, visible focus rings, keyboard shortcuts inside the CBT engine (without breaking screen readers or native inputs), semantic HTML, and aria-labels for icon-only controls.
- **States:** Every data-driven screen must explicitly implement **loading (skeleton)**, **empty**, **error (with retry)**, and **success** states.

---

## 7. Security Rules

1. **Authentication & Sessions:** Argon2id password hashing (cost tuned per OWASP). Short-lived JWT access token (`15m`) + rotating opaque/hashed refresh token (`7d–30d`) in `HttpOnly`, `Secure`, `SameSite=Lax` cookies. Revoke refresh token family on reuse detection.
2. **Authorization & Isolation:** Every student endpoint derives `userId` from the verified auth context — **never** trust a `userId` query/body parameter. Verify ownership on every `TestAttempt`, `TestResult`, `Bookmark`, `DailyTarget`, and `Notification` lookup.
3. **Input Validation & Injection Prevention:** Validate all API payloads, query params, and path params with strict schemas (reject unknown fields). Use Prisma parameterized queries exclusively; avoid `$queryRawUnsafe`.
4. **XSS & Content Safety:** Sanitize rich-text/HTML explanations, articles, and KaTeX inputs server-side and/or with strict allowlists (DOMPurify). Never blindly use `dangerouslySetInnerHTML` on unsanitized strings.
5. **CSRF & CORS:** Strict CORS allowlist per environment; `SameSite=Lax` cookies + double-submit/origin checks for cookie-authenticated state-changing requests.
6. **Rate Limiting & Abuse Protection:** Even though RankHub is free, enforce Redis-backed rate limits on auth, registration, password reset, search, question practice, answer saves, and PDF download URL generation.
7. **Secrets & Files:** Never commit `.env`, API keys, JWT secrets, or S3 credentials. Validate MIME type, extension, and size for avatar/file uploads; serve private/controlled assets via short-lived signed S3 URLs.
8. **Integrity Signals:** Log permitted CBT events (`TAB_HIDDEN`, `WINDOW_BLUR`, `FULLSCREEN_EXIT`, `MULTI_TAB_DETECTED`, `NETWORK_OFFLINE`) objectively as neutral audit telemetry. **Never** automatically accuse a student of cheating or invalidate a test solely on a browser blur event.
9. **Private Data Caching:** Never cache authenticated student responses on Cloudflare/CDN or shared proxies. Always emit `Cache-Control: private, no-store` for student routes and API endpoints.

---

## 8. Database Rules

- All schema changes require versioned Prisma migrations committed to Git. Never run destructive migrations against production without a tested backup and rollback plan.
- Use UUIDs (v7 or v4) or `cuid()` consistently (project standard: **UUID** via PostgreSQL `gen_random_uuid()` / Prisma `@default(uuid())`) for external-facing IDs to prevent sequential enumeration.
- Never store derived values as the sole source of truth without a rebuild mechanism (e.g., `TestResult`, `StudentAnalytics`, `Leaderboard`, `PredictedRankSnapshot` are reproducible from `TestAttempt` + `AttemptAnswer` + `TestQuestion`).
- Enforce foreign keys, unique constraints, and composite indexes matching actual query patterns (documented in [`docs/DATABASE_SCHEMA.md`](docs/DATABASE_SCHEMA.md)).
- Soft-delete (`deletedAt`) or archive exams/questions/tests that are already referenced by historical `TestAttempt` records so past results and solutions stay intact.
- Configure connection pooling (PgBouncer / RDS Proxy) for production horizontal scaling.

---

## 9. Performance & Scalability Requirements

- **Capacity Planning Target:** Architect for **50,000+ concurrent students** (subject to actual AWS/Redis/PostgreSQL provisioning and verified k6 load testing — never claim unverified capacity or "guaranteed zero downtime").
- **Public Web Vitals Targets:** LCP < 2.5s, INP < 200ms, CLS < 0.1 on 4G mobile profiles.
- **API Latency Targets (p95, under normal load):**
  - Cached public read endpoints: < 100ms
  - Standard authenticated reads: < 250ms
  - Exam answer save (`PUT /attempts/:id/answers`): < 150ms
  - Test submission acknowledgement (`POST /attempts/:id/submit`): < 500ms
- **Pagination:** Enforce cursor or bounded offset pagination (`max limit = 50` or `100`) on all list endpoints.
- **Heavy Workloads:** Never compute platform-wide percentiles, multi-test analytics trends, or full leaderboard rebuilds synchronously inside HTTP request handlers.

---

## 10. Development Workflow

1. **Before Coding:** Read `AGENTS.md`, relevant sections of `docs/PRD.md`, `docs/DATABASE_SCHEMA.md`, `docs/API_DOCUMENTATION.md`, and inspect existing code.
2. **Phased Execution:** Follow [`docs/DEVELOPMENT_ROADMAP.md`](docs/DEVELOPMENT_ROADMAP.md) strictly one phase at a time. Do not jump ahead or build speculative features.
3. **Quality Gates per Feature:**
   - Typecheck (`tsc --noEmit`)
   - Lint & format check
   - Unit tests for domain logic (scoring, negative marking, timer expiry, tie-breaking, predicted AIR guards)
   - Integration tests for API authorization, idempotency, and data isolation
   - E2E tests for critical user journeys (auth, exam attempt lifecycle, submit -> result -> solutions)
4. **Definition of Done:**
   - Works end-to-end with real backend/DB integration (no visual-only stubs).
   - Both English & Hindi strings added to localization files.
   - Loading, empty, error, and responsive states verified.
   - Relevant docs updated (`CHANGELOG.md`, `KNOWN_ISSUES.md`, etc.).

---

## 11. Documentation Maintenance Rules

Treat `AGENTS.md` and `docs/*.md` as the **permanent source of truth**:

- Update **`docs/PRD.md`** and **`docs/DEVELOPMENT_ROADMAP.md`** when requirements or scope evolve (Ramlal's approval required).
- Update **`docs/OWNERSHIP_AND_GOVERNANCE.md`** only on Ramlal's explicit instruction.
- Update **`docs/DATABASE_SCHEMA.md`** whenever Prisma schema/migrations change (Ramlal's approval required).
- Update **`docs/API_DOCUMENTATION.md`** whenever endpoints, DTOs, or error codes change (Ramlal's approval required).
- Update **`docs/ROUTES_AND_PAGES.md`** whenever routes or rendering strategies change.
- Append to **`docs/DECISION_LOG.md`** for any significant technical, architectural, or product decision (never erase old ADRs — mark superseded ADRs explicitly).
- Append to **`docs/CHANGELOG.md`** after every meaningful implementation milestone (including all frontend changes by Rohit).
- Log unresolved bugs, tech debt, or deferred gaps in **`docs/KNOWN_ISSUES.md`**.
- **Never mark an incomplete feature as complete.**

---

## 12. Ownership, Authority & Governance

See [`docs/OWNERSHIP_AND_GOVERNANCE.md`](docs/OWNERSHIP_AND_GOVERNANCE.md) for the complete policy.

- **Sole Project Owner & Final Decision-Maker:** **Ramlal** (GitHub org/repos, domains/DNS, cloud/billing, DB/prod infra, secrets/credentials, PRD, architecture, stack, schema, API contracts, security, code acceptance, and production releases).
- **Frontend Developer:** **Rohit** — scoped strictly to `apps/web` (public & student frontend, responsive UI, reusable components, frontend state, API integration, frontend testing/bug fixes). Works via feature branches + PRs only; cannot merge directly to `main`, modify production infra/credentials, or change schema/shared contracts without Ramlal's approval; must document all frontend changes.
- **Zero Secrets Rule:** Neither developer nor any agent may commit secrets or personal credentials.
- **Permanent Continuity Rule:** All code and assets must stay exclusively inside repositories and accounts controlled by Ramlal.

---

## 13. Decisions That Must Never Be Changed Silently

The following require explicit user (**Ramlal**) approval before changing:

1. **Ramlal's Sole Project Ownership & Authority** (repo, domain, infra, secrets, final approvals, and developer role boundaries).
2. **Single Unified Next.js App** combining Public Website + Student Web App.
3. **No Admin Panel, No Educator Portal, No Native Mobile Apps** in this project.
4. **100% Free Launch Policy** (no paywalls, checkout, or paid-only mock tests).
5. **Approved Core Stack** (Next.js + Tailwind + shadcn/ui + Zustand + TanStack Query + RHF + Zod + Recharts + KaTeX; NestJS modular monolith + Prisma + PostgreSQL + Redis + BullMQ + AWS S3).
6. **Server-Authoritative Exam Engine** (answer keys never exposed before submission; frontend scores never trusted; idempotent submissions).
7. **Honest Ranking & Predicted AIR Standards** (real data only, explicit sample size, freshness timestamp, "Estimated" label, never claiming official exam rank).
8. **Bilingual Support (English & Hindi)** built in from Phase 1 via structured i18n dictionaries.
9. **Neutral Integrity Logging** (no automated cheating accusations).
