# System Architecture — RankHub

> **Status:** Draft v1.0 (Phase 0 — Pending Review)  
> **Architecture Pattern:** Unified Next.js Web Application + Stateless NestJS Modular Monolith API + Async BullMQ Workers  
> **Capacity Planning Target:** 50,000+ concurrent students *(subject to infrastructure provisioning and verified k6 load testing)*

---

## 1. High-Level Topology

```mermaid
flowchart TB
    U["Students & Visitors (Desktop / Tablet / Mobile Web)"]
    CF["Cloudflare (DNS, CDN, WAF, DDoS Protection)"]
    ALB["AWS Application Load Balancer (TLS Termination + Health Checks)"]

    subgraph WebTier["User-Facing Product (SINGLE Unified App)"]
        WEB["apps/web — Next.js App Router (Public Website + Student Web App)"]
    end

    subgraph ApiTier["Shared Backend Service (Technical Dependency)"]
        API["apps/api — NestJS Modular Monolith (REST /api/v1 + Optional WS)"]
        WRK["BullMQ Background Workers (Evaluation Overflow, Analytics, Leaderboard, AIR, Email, Expiry)"]
    end

    subgraph DataTier["Persistence & Messaging"]
        PGPOOL["PgBouncer / RDS Proxy"]
        PG[("PostgreSQL 16 (Primary + Read Replica Ready)")]
        REDIS[("Redis 7 (Cache, Rate Limits, Revocation, ZSET Leaderboards, BullMQ)")]
        S3[("AWS S3 (PDFs, Question Images, Avatars)")]
    end

    subgraph Obs["Observability & External"]
        SENTRY["Sentry (Errors & Perf Traces)"]
        PROM["Prometheus / Grafana (Metrics & Alerts)"]
        MAIL["Email Provider (AWS SES / SMTP)"]
    end

    U --> CF
    CF -->|"Public HTML / ISR / Static Assets"| WEB
    CF -->|"API Calls (No Public Cache on Auth)"| ALB
    CF -->|"Images / Public Media"| S3
    ALB --> API
    WEB -->|"SSR Internal Fetch / BFF Proxy"| ALB
    API --> PGPOOL --> PG
    API --> REDIS
    API --> S3
    API -->|"Enqueue Jobs"| REDIS
    WRK -->|"Consume Jobs"| REDIS
    WRK --> PGPOOL
    WRK --> MAIL
    WEB -.-> SENTRY
    API -.-> SENTRY
    API -.-> PROM
    WRK -.-> PROM
```

---

## 2. Repository Structure (pnpm Monorepo)

```text
rank-hub/
├── AGENTS.md                        # Permanent agent rules & source of truth
├── package.json                     # Monorepo scripts (dev, build, test, lint, typecheck)
├── pnpm-workspace.yaml              # Workspaces: apps/*, packages/*
├── .github/
│   └── workflows/                   # CI/CD pipelines (Phase 1 / Phase 6)
│       ├── ci.yml                   # Lint, typecheck, unit/integration tests, build
│       └── deploy.yml               # Build Docker images, migrate, deploy, rollback hooks
├── docs/
│   ├── PRD.md
│   ├── ARCHITECTURE.md
│   ├── DATABASE_SCHEMA.md
│   ├── ROUTES_AND_PAGES.md
│   ├── DESIGN_SYSTEM.md
│   ├── API_DOCUMENTATION.md
│   ├── DEVELOPMENT_ROADMAP.md
│   ├── DECISION_LOG.md
│   ├── CHANGELOG.md
│   ├── KNOWN_ISSUES.md
│   └── OWNERSHIP_AND_GOVERNANCE.md  # Ramlal ownership & Rohit frontend PR policy
├── apps/
│   ├── web/                         # ONE unified Next.js App (Public + Student)
│   │   ├── next.config.ts
│   │   ├── public/                  # Static brand assets, icons, manifest
│   │   └── src/
│   │       ├── app/
│   │       │   ├── (public)/        # SEO public website (SSR/ISR)
│   │       │   ├── (auth)/          # Login, Register, Reset, Verify
│   │       │   ├── (student)/       # Authenticated student workspace
│   │       │   ├── (exam)/          # Distraction-free CBT engine
│   │       │   ├── sitemap.ts       # Dynamic XML sitemap
│   │       │   ├── robots.ts        # Crawler directives
│   │       │   ├── global-error.tsx
│   │       │   └── layout.tsx
│   │       ├── components/
│   │       │   ├── ui/              # shadcn/ui primitives
│   │       │   ├── layout/          # Header, Footer, StudentSidebar, MobileNav
│   │       │   ├── shared/          # MathRenderer (KaTeX), LanguageToggle, EmptyState, ErrorState
│   │       │   ├── exam/            # CbtTimer, QuestionPalette, OptionList, PassagePane
│   │       │   └── charts/          # Recharts wrappers (lazy-loaded)
│   │       ├── features/            # Domain UI hooks, schemas & API queries
│   │       │   ├── auth/
│   │       │   ├── exams/
│   │       │   ├── practice/
│   │       │   ├── tests/
│   │       │   ├── analytics/
│   │       │   ├── leaderboard/
│   │       │   ├── targets/
│   │       │   └── content/
│   │       ├── lib/                 # api-client, auth utils, i18n loader, safe-redirect, sanitize
│   │       ├── messages/            # en.json, hi.json (type-safe dictionaries)
│   │       ├── stores/              # Zustand stores (exam-session.store.ts, ui.store.ts)
│   │       ├── styles/              # globals.css, tailwind tokens, katex overrides
│   │       └── middleware.ts        # Lightweight route protection & locale cookie detection
│   └── api/                         # Shared NestJS Modular Monolith API + Workers
│       ├── prisma/
│       │   ├── schema.prisma
│       │   ├── migrations/
│       │   └── seed.ts              # Idempotent dev/reference exam taxonomy seed
│       └── src/
│           ├── main.ts
│           ├── worker.ts            # Dedicated BullMQ worker entrypoint (scalable separately)
│           ├── app.module.ts
│           ├── common/              # Guards, filters, interceptors, decorators, pipes, logger
│           ├── config/              # Env validation (Zod), app/db/redis/s3 config
│           ├── infrastructure/
│           │   ├── database/        # PrismaService, transaction helpers
│           │   ├── redis/           # RedisService, rate limiter, ZSET leaderboard helper
│           │   ├── queue/           # BullMQ queue registration & job contracts
│           │   ├── storage/         # S3Service (presigned upload/download URLs)
│           │   └── mail/            # MailService (SES / SMTP / dev log adapter)
│           └── modules/
│               ├── health/
│               ├── auth/
│               ├── users/
│               ├── exams/
│               ├── questions/
│               ├── practice/
│               ├── tests/
│               ├── attempts/        # CBT engine, answer save, integrity events, submit
│               ├── evaluation/      # Pure deterministic scoring engine + result writer
│               ├── analytics/
│               ├── leaderboard/
│               ├── predicted-rank/
│               ├── targets/
│               ├── bookmarks/
│               ├── content/         # StudyMaterial, Article, CurrentAffair
│               ├── search/
│               ├── notifications/
│               └── feature-flags/
├── packages/
│   └── contracts/                   # Shared TS enums, constants & API DTO interfaces
└── infra/
    ├── docker/
    │   ├── web.Dockerfile
    │   ├── api.Dockerfile
    │   └── docker-compose.yml       # Local Postgres, Redis, MinIO (S3)
    └── monitoring/                  # Prometheus scrape & Grafana dashboard JSON (Phase 6)
```

> **Note:** `apps/api` is a single modular monolith codebase deployed with **two runnable processes** from the same Docker image:
> 1. **API Server** (`node dist/main.js`) — stateless HTTP + optional WebSocket.
> 2. **Worker Process** (`node dist/worker.js`) — BullMQ background consumers.  
> Separating runtime processes lets workers absorb burst evaluation/analytics/email jobs without starving live CBT answer-save HTTP requests.

---

## 3. Core Architectural Flows

### 3.1 Authentication & Token Rotation Flow
1. User logs in via `POST /api/v1/auth/login`.
2. API verifies password with **Argon2id**, creates a DB `AuthSession` storing `refreshTokenHash` (`SHA-256`) and `tokenFamilyId`.
3. API sets two cookies:
   - `rh_access` (JWT, `15m`, `HttpOnly`, `Secure` in prod, `SameSite=Lax`, path `/`)
   - `rh_refresh` (Opaque random 256-bit token, `14d`, `HttpOnly`, `Secure` in prod, `SameSite=Lax`, path `/api/v1/auth`)
4. On `401 TOKEN_EXPIRED`, `apps/web` API client executes a **single-flight refresh mutex** calling `POST /api/v1/auth/refresh`.
5. API verifies hash, rotates `refreshTokenHash`, issues new cookie pair. If a previously rotated token is replayed, **the entire `tokenFamilyId` is revoked** immediately and security event is logged.
6. `apps/web/src/middleware.ts` checks lightweight cookie presence/expiry redirect for UX; **authoritative JWT verification always happens in NestJS guards**.

### 3.2 Server-Authoritative CBT Exam Lifecycle

```mermaid
sequenceDiagram
    participant S as Student Browser (apps/web)
    participant A as API Server (apps/api)
    participant DB as PostgreSQL
    participant Q as Redis / BullMQ
    participant W as Worker Process

    S->>A: POST /api/v1/tests/:testId/attempts (Start / Resume)
    A->>DB: Check active attempt OR create TestAttempt (startedAt, expiresAt)
    A->>DB: Load TestQuestion + Question + Options (NO answer keys!)
    A-->>S: Attempt session + sanitized questions + serverNow + expiresAt

    loop During Active Test
        S->>A: PUT /api/v1/attempts/:id/answers (batch / single, clientSeq)
        A->>DB: Verify IN_PROGRESS & now <= expiresAt + grace -> Upsert AttemptAnswer
        A-->>S: 200 OK (savedSeq, serverNow)
    end

    Note over S,A: Optional offline queue in localStorage retried on reconnect

    S->>A: POST /api/v1/attempts/:id/submit (finalAnswers, idempotencyKey)
    A->>DB: TX: Lock attempt -> check idempotency -> upsert finalAnswers -> mark SUBMITTED
    alt Normal Load (Fast Path)
        A->>DB: Run deterministic EvaluationEngine -> write TestResult & TestSectionResult -> EVALUATED
        A->>Q: Enqueue analytics, leaderboard, predicted-air, notification jobs
        A-->>S: 200 OK { status: EVALUATED, result }
    else High Burst Load (Queue Mode Flag)
        A->>Q: Enqueue high-priority evaluation job
        A-->>S: 202 Accepted { status: SUBMITTED, pollAfterMs: 1000 }
        W->>DB: Run EvaluationEngine -> write TestResult -> EVALUATED
        W->>Q: Enqueue downstream jobs
    end

    W->>DB: Update StudentAnalytics, TopicPerformance, PredictedRankSnapshot, Notification
    W->>Q: Update Redis ZSET Leaderboard
```

### 3.3 Caching Strategy (Strict Private Data Isolation)

| Layer | What IS Cached | TTL / Strategy | What is NEVER Cached |
|---|---|---|---|
| **Cloudflare CDN** | Static assets (`/_next/static/*`), public question images, public exam/syllabus/article ISR HTML | Immutable for hashed assets; `s-maxage=300, stale-while-revalidate=3600` for public ISR | Any `(student)`, `(exam)`, `(auth)` HTML; any `/api/v1/*` authenticated response |
| **Next.js ISR / Data Cache** | Exam directory, syllabus, pattern, articles, current affairs | `revalidate: 300` (5m) + optional tag revalidation | Personal dashboards, attempts, answers, results, bookmarks, notifications |
| **Redis** | Hot exam/test metadata, sanitized test question payloads (shared immutable snapshots by `testId+version` — **no answer keys**), leaderboard `ZSET`s, public rankings top-N, rate limits | Metadata `5–15m`; test question snapshot `1h` (invalidated on publish version bump) | Raw user passwords, unhashed tokens |
| **HTTP Headers** | Authenticated API & `(student)`/`(exam)` routes | `Cache-Control: private, no-store, max-age=0`, `Vary: Cookie` | N/A |

### 3.4 Real-Time / WebSocket Policy
Rest-first architecture. WebSocket (Socket.IO or NestJS WS Gateway with Redis adapter) is **optional and strictly limited** to:
- Live scheduled test lobby countdown / server clock sync broadcasts.
- Instant push of `TEST_RESULT_READY` when queued submission completes (graceful fallback to short HTTP polling if WS is unavailable).
Active exam answer saving stays on **reliable, retryable HTTP `PUT`** requests.

---

## 4. Security Architecture (Defense in Depth)

1. **Edge (Cloudflare):** WAF managed rules, TLS 1.2+, DDoS mitigation, rate limiting on `/api/v1/auth/*` and scraping hotspots.
2. **Transport & Browser Headers:** HSTS, strict Content-Security-Policy (allowing only self, KaTeX font/style needs, S3/CDN media), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`.
3. **Application:**
   - Global ValidationPipe (whitelist + forbidNonWhitelisted).
   - DTO serializers explicitly allowlisting output fields (prevents accidental leak of `passwordHash`, `isCorrect`, `explanation`).
   - Helmet middleware + strict CORS allowlist.
   - Origin/CSRF validation for cookie-authenticated mutations.
   - HTML/Markdown sanitization (`sanitize-html` / `DOMPurify`) before rendering user/content HTML.
4. **Database:** Least-privilege DB app user (separate from migration runner user), parameterized Prisma queries, SSL/TLS in transit, encryption at rest (RDS AES-256).
5. **Storage:** S3 Block Public Access enabled for private folders; controlled avatar/PDF downloads via time-limited presigned URLs; randomized object keys; strict MIME & size enforcement.

---

## 5. Scalability & High-Traffic Exam Architecture (50K+ Target)

Targeting **50,000+ concurrent students** (e.g., during a major Sunday SSC CGL Live Mock Test) creates two predictable traffic spikes:
1. **Start Spike (T=00:00):** Thousands requesting test payload simultaneously.
   - *Mitigation:* Immutable **sanitized test-question JSON snapshot** cached in Redis (and gzipped/brotli compressed) so DB only writes the lightweight `TestAttempt` row per student — zero heavy multi-join question reads per student!
2. **Submit Spike (T=60:00):** Thousands submitting simultaneously as timer expires.
   - *Mitigation:* Jittered client auto-submit window (0–5s random offset for auto-expiry calls while enforcing strict answer cutoff server-side), idempotent `POST /submit`, queue-mode fallback flag (`EVALUATION_ASYNC_MODE`) routing bursts to BullMQ workers, PgBouncer transaction pooling, and zero synchronous analytics/leaderboard aggregation inside the submit request.

Additional resilience pillars:
- **Health Checks:** `/api/v1/health/live` (process alive) and `/api/v1/health/ready` (DB + Redis reachable).
- **Graceful Shutdown:** Drain in-flight HTTP requests and BullMQ jobs cleanly on `SIGTERM`.
- **Backups & Recovery:** Automated daily RDS snapshots + point-in-time recovery (PITR); scheduled restore verification drill in Phase 6.
- **Deployment & Rollback:** Containerized immutable image tags, blue/green or rolling ECS/container deployment with automated health gate and rollback procedure. Backward-compatible expand-and-contract DB migrations.
- **Honest Caveat:** Achieving 50,000+ concurrency requires properly provisioned compute, RDS/PgBouncer, Redis cluster/replication, and **verified k6 load tests** in Phase 6. We never claim zero downtime or unverified capacity.

---

## 6. Observability & Incident Readiness

- **Structured Logging:** JSON logs (`pino`) with `requestId` correlation header propagated across web → API → worker logs; PII/secrets redacted.
- **Error Tracking:** Sentry for `apps/web`, `apps/api`, and `worker` with source maps and release tagging.
- **Metrics:** Prometheus metrics (HTTP latency histograms, error rates, active DB pool connections, Redis hit ratio, BullMQ queue depth & job age, CBT answer-save failures, submit-to-evaluated latency) visualized in Grafana.
- **Alerting:** Pager/Slack alerts on elevated 5xx ratio, BullMQ backlog > threshold, DB CPU/connection saturation, Redis memory > 80%, failed backup jobs.
