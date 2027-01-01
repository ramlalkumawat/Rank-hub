# Testing Strategy — RankHub

## 1. Testing Pyramid
1. **Unit Tests (Jest / Vitest):** Pure domain logic — `EvaluationEngine` (single/multi/numerical/negative marking/tolerance/decimal precision), timer expiry checks, tie-breaking rules, Predicted AIR threshold guards, Zod validators, safe-redirect helper.
2. **Integration Tests:** NestJS + Prisma test suite verifying auth registration/login/rotation/reuse detection, ownership isolation (IDOR prevention), answer-key exclusion during active attempts, idempotent test submission under duplicate/concurrent requests, and Redis rate limiting.
3. **Frontend Component Tests:** Forms, validation messages, CBT question palette states, timer display, empty/error states, responsive layout sanity.
4. **End-to-End Tests (Playwright — Phase 5/7):** Full student lifecycle (Register → Select Exam → Practice → Start Mock → Save Answers → Refresh/Resume → Offline/Reconnect → Submit → Result → Solutions → Leaderboard).
5. **Load Testing (k6 — Phase 7):** Simultaneous login, exam discovery, test-start spike, sustained answer autosave, and simultaneous submit burst measuring RPS, p50/p95/p99 latency, and error rate.

## 2. Critical Exam Engine Verification Checklist
- [ ] Starting a test creates server-authoritative `startedAt` and `expiresAt`.
- [ ] Active attempt payload omits answer keys and explanations.
- [ ] Answer saves are idempotent and guarded by `clientSeq`.
- [ ] Browser refresh resumes exact saved answers, palette state, and remaining server time.
- [ ] Reconnecting after network drop flushes queued answers.
- [ ] Double submission / concurrent requests produce **exactly one** `test_results` record.
- [ ] Expired attempts reject late answer saves beyond grace window.
- [ ] Negative marking and exact decimal scoring match expected fixtures.
- [ ] Unranked re-attempts do not pollute official test leaderboards.
