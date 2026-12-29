# Architecture Decision Log (ADR) — RankHub

> Record every significant product, architectural, security, or tooling decision here. **Never silently erase or rewrite past ADRs** — mark obsolete entries as `SUPERSEDED BY ADR-XXX`.

---

## ADR-001: Working Brand Name — "RankHub"
- **Date:** 2026-12-30
- **Status:** Proposed (Pending User Confirmation)
- **Context:** Workspace directory is named `rank-hub`. No separate trademark/brand brief was supplied.
- **Decision:** Use **RankHub** as the working original brand identity across Phase 0 documentation. Keep brand name/copy centralized in config & i18n dictionaries so renaming takes minutes if desired.
- **Consequences:** Easy to customize before public launch; zero copyrighted competitor assets used.

## ADR-002: Single Unified Next.js App + Monorepo with Separate NestJS API
- **Date:** 2026-12-30
- **Status:** Accepted
- **Context:** Master prompt requires one unified Next.js app (Public Website + Student Web App) and a separate NestJS modular monolith backend API.
- **Decision:** Organize as a **pnpm monorepo** with `apps/web` (ONE Next.js App Router project serving `(public)`, `(auth)`, `(student)`, `(exam)` route groups), `apps/api` (NestJS modular monolith + BullMQ worker entrypoint), and `packages/contracts` (shared TS types/enums).
- **Consequences:** Atomic PRs across frontend/backend contracts, strict separation of user-facing product vs. API service, zero duplicate public/student web apps.

## ADR-003: No Admin Panel, Educator Portal, or Native Mobile Apps
- **Date:** 2026-12-30
- **Status:** Accepted (Non-Negotiable Scope Rule)
- **Context:** Explicit product constraint.
- **Decision:** Reserve `ADMIN` and `CONTENT_EDITOR` enum roles in PostgreSQL strictly for future CLI/seed/API compatibility. Do **not** build any Admin frontend, Educator frontend, Android app, or iOS app. Initial exam catalogs and test papers are populated via versioned, idempotent seed/import CLI scripts in `apps/api`.
- **Consequences:** Maximizes focus and quality on student experience while keeping future extensibility clean.

## ADR-004: Free-Launch Policy via Feature Flags
- **Date:** 2026-12-30
- **Status:** Accepted
- **Context:** Platform launches 100% free with no paywalls, checkout, or subscriptions, while preserving modular future extensibility.
- **Decision:** Store monetization flags (`PAYMENTS_ENABLED`, `SUBSCRIPTIONS_ENABLED`, `PREMIUM_CONTENT_GATES_ENABLED`) defaulting to `false` in `feature_flags`. Build zero checkout/payment UI. Protect infrastructure costs with Redis rate limiting and Cloudflare WAF.
- **Consequences:** Clean launch UX and zero dead payment code.

## ADR-005: Authentication — Argon2id + Short JWT + Rotating HttpOnly Refresh Cookies
- **Date:** 2026-12-30
- **Status:** Accepted
- **Context:** LocalStorage JWTs expose accounts to XSS exfiltration; long-lived JWTs hinder revocation.
- **Decision:** Use **Argon2id** password hashing, `15m` JWT access token + `14d` rotating opaque refresh token stored SHA-256 hashed in `auth_sessions` inside `HttpOnly`, `Secure`, `SameSite=Lax` cookies, with token-family reuse detection and Origin/CSRF validation.
- **Consequences:** Strong XSS & replay protection, instant device/session revocation, clean SSR compatibility.

## ADR-006: Server-Authoritative CBT Engine & Dual-Path Evaluation
- **Date:** 2026-12-30
- **Status:** Accepted
- **Context:** Simultaneous submission bursts during live mocks risk timeouts or DB lock contention; client-side scoring compromises integrity.
- **Decision:**
  - Server owns all timers (`expiresAt`), answer keys, and `DECIMAL(8,2)` scoring.
  - Submissions require `idempotencyKey` and atomic conditional status transition (`IN_PROGRESS → SUBMITTED`).
  - Under normal load, run deterministic `EvaluationEngine` synchronously within the submit flow (`200 OK`, instant result). Under heavy burst load, toggle `EVALUATION_ASYNC_MODE` flag to return `202 Accepted` and evaluate in BullMQ workers immediately.
  - **Always** offload analytics rollups, leaderboard updates, Predicted AIR recalculation, and notifications to BullMQ workers.
- **Consequences:** Instant UX normally + graceful surge resilience during 50K-student live exams.

## ADR-007: Redis-Cached Sanitized Question Snapshots for Live Mock Starts
- **Date:** 2026-12-30
- **Status:** Accepted
- **Context:** 50,000 students starting the same test at `T=0` would hammer PostgreSQL with repeated multi-table joins.
- **Decision:** Cache immutable, sanitized (`NO answer keys, NO explanations`) test-question payloads in Redis keyed by `test:{testId}:v{contentVersion}`. Bust automatically whenever `content_version` increments.
- **Consequences:** Massive DB read reduction on exam start spikes with zero risk of leaking answer keys.

## ADR-008: PostgreSQL FTS + `pg_trgm` Instead of Elasticsearch at Launch
- **Date:** 2026-12-30
- **Status:** Accepted
- **Context:** Master prompt warns against introducing unnecessary infrastructure.
- **Decision:** Use PostgreSQL native full-text search + `pg_trgm` GIN indexes for catalog/content search. Revisit dedicated search (OpenSearch/Meilisearch) only if measured p95 search latency exceeds targets at scale.
- **Consequences:** Lower operational cost and fewer moving parts in Phases 1–5.

## ADR-009: Honest Predicted AIR Guardrails
- **Date:** 2026-12-30
- **Status:** Accepted
- **Context:** Fabricated or single-digit "All India Ranks" from tiny sample sizes mislead aspirants and damage platform trust.
- **Decision:** Enforce strict data minimums (`≥ 50` unique ranked participants in exam pool AND `≥ 2` completed full-length mocks for the user) before showing an estimate. Present a **range** + confidence tier + sample size + methodology + freshness timestamp + explicit `"ESTIMATE — NOT AN OFFICIAL RANK"` label.
- **Consequences:** High student trust and defensible statistical honesty.

## ADR-010: Bilingual Localization from Day One (EN + HI)
- **Date:** 2026-12-30
- **Status:** Accepted
- **Context:** Indian competitive exam aspirants rely heavily on both English and Hindi. Retrofitting i18n late is error-prone.
- **Decision:** Use structured JSON dictionaries (`en.json`, `hi.json`) with CI key-parity validation + `Inter` & `Noto Sans Devanagari` fonts + dual-language DB columns (`_en` / `_hi`) with graceful fallback badges.
- **Consequences:** Crisp Hindi rendering and consistent bilingual experience across all phases.

## ADR-011: Validation Library Standardization *(Open for Confirmation in Phase 1)*
- **Date:** 2026-12-30
- **Status:** Proposed
- **Context:** NestJS traditionally pairs with `class-validator`, whereas Next.js/React Hook Form uses `Zod`.
- **Decision:** Standardize on **Zod** in `apps/web` and `packages/contracts` (single source of truth schemas); evaluate `nestjs-zod` in `apps/api` vs. standard `class-validator` + shared TS interfaces when bootstrapping Phase 1.
- **Consequences:** Avoids schema drift between frontend forms and backend DTOs.

## ADR-012: Project Ownership, Role Boundaries & Release Governance
- **Date:** 2026-12-30
- **Status:** Accepted (Permanent Policy)
- **Context:** Explicit ownership and team-role boundaries established for project continuity and security.
- **Decision:** **Ramlal** is the sole project owner and final authority over repositories, domains/DNS, cloud/billing, databases, secrets, PRD, architecture, stack, schema, API contracts, security, code acceptance, and production releases. **Rohit** is assigned strictly as Frontend Developer (`apps/web`), working via feature branches and PRs only, with zero direct pushes to `main` and no independent changes to production infrastructure, credentials, schema, or shared contracts. Full policy recorded in [`docs/OWNERSHIP_AND_GOVERNANCE.md`](OWNERSHIP_AND_GOVERNANCE.md).
- **Consequences:** Protects long-term ownership, enforces least-privilege access, and clarifies PR review/documentation duties before repository onboarding in Phase 1.
