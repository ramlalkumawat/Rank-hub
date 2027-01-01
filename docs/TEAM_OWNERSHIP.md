# Team Ownership & Role Boundaries — RankHub

> Companion summary to [`docs/OWNERSHIP_AND_GOVERNANCE.md`](OWNERSHIP_AND_GOVERNANCE.md).

## Ramlal — Sole Project Owner & Backend Developer
- Overall project ownership, GitHub org/repo ownership (`ramlalkumawat/Rank-hub`), domain/DNS, cloud/billing, and production secrets.
- Product requirements, roadmap, technical architecture, and final approval authority.
- Backend API development (`apps/api`), database architecture & Prisma migrations, auth/RBAC, CBT exam engine backend, result evaluation, security, infrastructure, deployment, code review, `main` branch merge approval, and production releases.

## Rohit — Frontend Developer
- Public website frontend (`apps/web/src/app/(public)/`).
- Student web application frontend (`apps/web/src/app/(student)/`, `(auth)/`, `(exam)/`).
- Responsive UI, reusable components, frontend state (Zustand / TanStack Query), API integration, frontend validation, frontend testing, and frontend bug fixes.
- Must work on feature branches and submit Pull Requests reviewed/approved by Ramlal. Cannot merge directly to `main`, change production infrastructure/credentials, or modify backend/shared contracts without Ramlal's approval.

## Permanent Continuity Rule
All code, docs, infrastructure, domains, and assets remain exclusively in repositories and accounts controlled by **Ramlal**.
