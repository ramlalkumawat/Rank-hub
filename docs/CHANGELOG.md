# Changelog — RankHub

All notable changes to this project are documented here. Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

---

## [Unreleased]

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
