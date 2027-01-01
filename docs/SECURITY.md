# Security Policy & Threat Mitigations — RankHub

| Threat / Area | Control Implemented / Planned |
|---|---|
| Password Compromise | Argon2id hashing; password strength rules; session revocation on password reset |
| Token Theft / XSS | Short-lived `HttpOnly` JWT + rotating SHA-256-hashed refresh token with family reuse detection |
| CSRF | `SameSite=Lax` cookies + strict Origin/Referer validation on cookie-authenticated mutations |
| SQL Injection | Prisma parameterized queries exclusively; zero `$queryRawUnsafe` |
| XSS / Rich Content | React auto-escaping + strict HTML sanitization before rendering explanations/articles + CSP headers |
| IDOR / Broken Access Control | `userId` derived strictly from verified token; ownership checked on every student resource |
| Answer-Key Exposure | Explicit Prisma `select` projections and Redis sanitized snapshots omitting answer keys/explanations |
| Brute Force & Scraping | Redis sliding-window rate limits + Cloudflare WAF in production |
| HTTP Hardening | Helmet security headers, strict CORS allowlist, HSTS, `X-Content-Type-Options: nosniff` |
| Private Cache Leakage | `Cache-Control: private, no-store` on all `(student)`, `(exam)`, and authenticated API routes |
| File Uploads | Private S3 buckets, MIME/extension/size validation, short-lived presigned URLs |
| Secrets Management | `.env` gitignored; validated env schema at boot; zero secrets committed to repository |
| Auditability | `audit_logs` records auth events, role denials, password changes, and sensitive actions |
| Supply Chain / Deps | Lockfile (`pnpm-lock.yaml`), CI typecheck/test/lint gates, periodic `pnpm audit` |
