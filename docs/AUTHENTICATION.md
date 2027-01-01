# Authentication & Session Architecture — RankHub

> Implementation specification matching `apps/api/src/modules/auth/` and `apps/web/src/features/auth/`.

## 1. Token & Cookie Strategy
- **Password Hashing:** `argon2` (`argon2id`) with OWASP-aligned memory/time cost.
- **Access Token (`rh_access`):** Signed HS256/RS256 JWT, TTL `15m`, `HttpOnly`, `SameSite=Lax`, `Secure` in production, `Path=/`.
- **Refresh Token (`rh_refresh`):** Cryptographically random 32-byte opaque string, stored **SHA-256 hashed** in `refresh_tokens`, linked to a `user_sessions` row and `tokenFamilyId`. TTL `14d`, `HttpOnly`, `SameSite=Lax`, `Secure` in production, `Path=/api/v1/auth`.
- **Never store tokens in `localStorage` or `sessionStorage`.**

## 2. Refresh Token Rotation & Reuse Detection
1. Client sends `POST /api/v1/auth/refresh` with `rh_refresh` cookie.
2. API computes `SHA-256(token)` and looks up `refresh_tokens`.
3. **Valid & unused:** Marks old token `rotatedAt = now()`, creates new token in same `tokenFamilyId`, updates `user_sessions.lastActiveAt`, issues new cookie pair.
4. **Already rotated / revoked:** Replay attack detected! Revokes **entire `tokenFamilyId`**, invalidates session, logs `SECURITY_REFRESH_REUSE` in `audit_logs`, clears cookies, returns `401`.

## 3. Password Reset & Email Verification
- Tokens generated via `crypto.randomBytes(32).toString('hex')`, stored as SHA-256 hashes in `verification_tokens`.
- `PASSWORD_RESET` TTL: `1 hour`, single-use; resets password **and revokes all active sessions**.
- `EMAIL_VERIFY` TTL: `24 hours`, single-use.
- Anti-enumeration: `/auth/forgot-password` returns identical `200 OK` message whether the email exists or not.
- Email adapter logs delivery safely when SMTP/SES credentials are unconfigured (`EMAIL_DELIVERY_ENABLED=false`).

## 4. Authorization & RBAC
- Roles: `STUDENT` (default), `CONTENT_EDITOR` (reserved), `ADMIN` (reserved — no UI built).
- Every student route derives `userId` exclusively from the verified JWT payload attached by `JwtAuthGuard`.
- Resource-level ownership checks verify `record.userId === req.user.id` on every attempt, result, bookmark, study plan, and notification query.

## 5. Rate Limiting & Brute-Force Protection
- Login: `10 / 15 min` per IP + normalized email.
- Register: `5 / hour` per IP.
- Forgot password: `5 / hour` per IP + normalized email.
- Sensitive auth events (`REGISTER`, `LOGIN_FAILED`, `LOGOUT`, `PASSWORD_RESET`, `REFRESH_REUSE`) recorded in `audit_logs`.
