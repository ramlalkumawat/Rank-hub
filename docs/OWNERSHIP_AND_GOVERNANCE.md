# Project Ownership and Authority Policy — RankHub

> **Status:** Active & Permanent (Effective 2026-12-30)  
> **Binding Scope:** Applies to all developers, contractors, contributors, and AI agents working on RankHub across all sessions.

---

## 1. Project Owner

**Ramlal** is the **sole project owner and final decision-maker**.

All project ownership, strategic decisions, infrastructure control, repository administration, and production release authority remain exclusively with Ramlal.

---

## 2. Developer Assignment

### Rohit — Frontend Developer (`apps/web`)
Scope is strictly limited to:
- Public website frontend (`apps/web/src/app/(public)/`).
- Student web application frontend (`apps/web/src/app/(student)/`, `(auth)/`, `(exam)/`).
- Responsive UI across desktop, laptop, tablet, and mobile browsers.
- Reusable frontend components (`apps/web/src/components/`).
- Frontend state management (Zustand UI/CBT state + TanStack Query server cache).
- API integration against approved backend contracts.
- Frontend testing and bug fixing.

Rohit may propose improvements and technical changes; **final approval belongs exclusively to Ramlal**.

---

## 3. Ownership & Access Control Rules

1. Ramlal retains ownership of the GitHub organization and repositories.
2. Ramlal controls domain registrations and DNS (including Cloudflare).
3. Ramlal controls cloud hosting and billing accounts (AWS, etc.).
4. Ramlal controls database and production infrastructure.
5. Ramlal controls production secrets and credentials.
6. Ramlal has final approval over architecture and technology changes.
7. Ramlal has final approval over database schema changes.
8. Ramlal must approve all production deployments.
9. Rohit must work exclusively through assigned feature branches and pull requests (PRs).
10. Rohit cannot merge directly into the protected `main` branch.
11. Rohit cannot independently modify production infrastructure or credentials.
12. Rohit must document all frontend changes (in PR descriptions and `docs/CHANGELOG.md` / relevant route & design docs).
13. Changes to shared packages (`packages/contracts`) and API contracts require prior coordination and approval from Ramlal.
14. Neither developer (nor any agent) may commit secrets or personal credentials to Git.

---

## 4. Decision Authority Matrix

| Area | Final Authority | Frontend Developer (Rohit) |
|---|---|---|
| Product requirements & PRD changes | Ramlal | Can propose |
| Architecture & technology stack | Ramlal | Can propose |
| Database design & Prisma migrations | Ramlal | No independent changes |
| API contracts & shared packages | Ramlal | Coordinate & consume approved contracts |
| Security rules, auth & RBAC | Ramlal | Follow approved frontend security rules |
| Infrastructure, domains, DNS & billing | Ramlal | No production access / changes |
| Feature prioritization | Ramlal | Execute assigned frontend tasks |
| Code acceptance & `main` branch merges | Ramlal | Open PRs from feature branches |
| Production releases & rollbacks | Ramlal | No independent deploys |
| Frontend UI/component implementation (`apps/web`) | Ramlal (final approval) | Assigned owner |

---

## 5. GitHub Repository & Branch Protection Setup *(To Apply in Phase 1)*

When initializing the GitHub repository under Ramlal's organization/account:

- **Protected `main` branch:**
  - Require pull request before merging (at least 1 approving review from **Ramlal**).
  - Dismiss stale approvals when new commits are pushed.
  - Require status checks to pass (`lint`, `typecheck`, `test`, `build`).
  - Block direct pushes and force pushes for non-owners.
  - Require conversation resolution before merging.
- **Recommended Branch Naming:** `feat/web-<short-name>`, `fix/web-<short-name>`, `chore/<short-name>`.
- **Recommended `CODEOWNERS` (Phase 1):**
  ```text
  # Sole owner approval required across the entire repository
  *                   @<ramlal-github-username>
  /apps/api/          @<ramlal-github-username>
  /packages/          @<ramlal-github-username>
  /infra/             @<ramlal-github-username>
  /.github/           @<ramlal-github-username>
  /docs/              @<ramlal-github-username>
  /AGENTS.md          @<ramlal-github-username>
  ```
- **Least-Privilege Access:** Grant collaborator write access for feature branches only — **not** GitHub Org Admin, billing, DNS, or production AWS secret access.

---

## 6. Permanent Continuity Rule

The project must remain under **Ramlal's ownership and control** regardless of developer changes, account changes, or team expansion. All source code, design files, documentation, domains, and project assets must be maintained exclusively in repositories and accounts controlled by Ramlal.
