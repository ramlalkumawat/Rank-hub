# Known Issues, Risks & Open Decisions — RankHub

> Track unresolved bugs, technical debt, external dependencies, and open product decisions here. Remove/resolve entries only once fixed and verified.

---

## 1. Open Product Decisions (Awaiting User Review Before Phase 1)

| ID | Topic | Default Proposed | Impact / Question |
|---|---|---|---|
| `OD-001` | Final Brand Name & Domain | **RankHub** (working name) | Confirm brand name, domain, tagline, and contact email address for legal pages & SEO metadata. |
| `OD-002` | Initial Exam Launch Set | SSC CGL, SSC CHSL, IBPS PO, SBI Clerk, RRB NTPC, UPSC Prelims | Confirm which exact 4–6 exams should be seeded first with deep syllabi, patterns, and sample mocks. |
| `OD-003` | Content Authoring / Seeding Workflow | JSON/Markdown import CLI scripts in `apps/api` | Since Admin/Educator portals are explicitly out of scope, confirm preferred format for ingesting real questions, PYQs, and PDFs (JSON, CSV, or Markdown scripts). |
| `OD-004` | Email Provider | Dev console adapter (`EMAIL_DELIVERY_ENABLED=false`) | Choose production email provider (AWS SES, Resend, or custom SMTP) when ready to enable verification/reset/reminder emails. |
| `OD-005` | Optional Google OAuth | Deferred (email/password only at launch) | Confirm if Google Sign-In should be added in Phase 1 or kept optional later. |
| `OD-006` | `nestjs-zod` vs `class-validator` | Shared Zod schemas (`packages/contracts`) | Confirm preference before bootstrapping `apps/api` in Phase 1. |
| `OD-007` | Predicted AIR Reference Applicant Pool | Optional per-exam official applicant count + source year | Confirm whether to display Estimated AIR range (citing public commission applicant stats) or Platform Percentile only until exam pool stats are verified. |
| `OD-008` | WebSocket vs Polling for Live Events | REST-first + short polling fallback | Confirm if scheduled live mock tests need a WebSocket lobby countdown in Phase 3/4 or HTTP polling suffices initially. |

---

## 2. Technical & Operational Risks

| ID | Risk | Severity | Mitigation |
|---|---|---|---|
| `RSK-001` | **Content & Copyright Liability** (PYQs, PDFs, study notes, images) | High | Only ingest original, licensed, or genuinely public-domain official examination papers/syllabi; never copy competitor copyrighted explanations or watermarked PDFs. |
| `RSK-002` | **Live-Test Start/Submit Burst Bottlenecks** (50K+ concurrent target) | High | Redis-cached sanitized question snapshots, idempotent submissions, jittered auto-submit, `EVALUATION_ASYNC_MODE` BullMQ flag, PgBouncer pooling, and mandatory Phase 6 k6 load testing before claiming capacity. |
| `RSK-003` | **Cold-Start / Small-Sample Misleading Analytics** | Medium | Hard minimum thresholds (`n ≥ 10` for test percentile/avg score, `n ≥ 50` & `mocks ≥ 2` for Predicted AIR, `n ≥ 5` Qs for weak/strong topic tags) plus explicit empty states. |
| `RSK-004` | **OneDrive Sync Path Overhead on Windows** | Medium | Workspace sits inside `OneDrive\Desktop\rank-hub`. Once `node_modules` and `.next` directories are created in Phase 1, OneDrive background syncing can cause file locks (`EPERM`) and high CPU/bandwidth usage. **Recommendation:** Move the repo outside OneDrive (e.g., `C:\dev\rank-hub`) or pause syncing / exclude build artifacts before installing dependencies. |
| `RSK-005` | **Hindi Translation Completeness** | Medium | Dual `_en` / `_hi` DB columns with automatic English fallback badge (`"Hindi coming soon"`) so missing translations never block exam access or break UI. |
| `RSK-006` | **Local pnpm `.npmrc` Warning in Sandbox** | Low | During Phase 0 inspection, `pnpm -v` emitted a harmless `EPERM` warning reading `C:\Users\ramla\.npmrc` inside the sandbox. Note for Phase 1 package installs. |
| `RSK-007` | **Answer Key Leakage / Cheating Surface** | High | Strict DTO separation, cached sanitized exam snapshots, server-owned timers, solution embargo during `IN_PROGRESS` (and optional live test window), automated security tests in Phase 3 & 6. |
| `RSK-008` | **Free-Tier Infrastructure Abuse (Scraping / S3 Egress)** | Medium | Cloudflare WAF, Redis sliding-window rate limits on guest practice, search, and presigned PDF download URLs. |

---

## 3. External Dependencies (Not Yet Provisioned)

- Git repository initialization (`git init`) & remote GitHub repository (Phase 1)
- Local Docker Desktop (PostgreSQL 16, Redis 7, MinIO) (Phase 1)
- AWS account (RDS PostgreSQL, ElastiCache Redis, S3, compute/ECS, SES) (Phase 6)
- Cloudflare DNS/CDN/WAF zone (Phase 6)
- Sentry DSN & Grafana/Prometheus stack (Phase 6)

---

## 4. Known Bugs

*None yet — application code implementation has not started (Phase 0 documentation only).*
