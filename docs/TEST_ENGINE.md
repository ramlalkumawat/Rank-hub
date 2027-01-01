# Online Examination (CBT) Engine Specification — RankHub

> Covers `apps/api/src/modules/test-attempts/`, `apps/api/src/modules/evaluation/`, and `apps/web/src/components/exam/`.

## 1. Non-Negotiable Invariants
1. **Server-Authoritative Timing:** `startedAt`, `expiresAt`, and `serverNow` are generated strictly by the API clock. Client countdown timers are display-only with periodic server drift correction.
2. **Zero Answer-Key Leakage:** Active attempt endpoints (`/tests/:id/attempts`, `/attempts/:id`) **never** return `isCorrect`, `correctOptionIds`, `numericalAnswer`, or `explanation`.
3. **Atomic Idempotent Submission:** `POST /attempts/:id/submit` requires an `idempotencyKey` and executes inside a PostgreSQL transaction using conditional transition (`WHERE status = 'IN_PROGRESS'`). Concurrent double-clicks produce **exactly one** `test_results` row.
4. **Exact Decimal Arithmetic:** All scores and negative marks use `DECIMAL(8,2)` / integer scaling (no IEEE-754 float drift).
5. **Graceful Disconnect Recovery:** Answers save via idempotent upserts keyed by `(attemptId, questionId)` with monotonically increasing `clientSeq` so stale retried requests never overwrite newer answers.

## 2. State Machine

```mermaid
stateDiagram-v2
    [*] --> IN_PROGRESS: POST /tests/:testId/attempts
    IN_PROGRESS --> IN_PROGRESS: PUT /answers (before expiresAt + grace)
    IN_PROGRESS --> SUBMITTED: POST /submit OR Expiry Sweep Worker
    SUBMITTED --> EVALUATED: Deterministic EvaluationEngine
    EVALUATED --> [*]
```

## 3. Scoring Rules
- **Single-Choice MCQ:** Exact match = `+marksPositive`, wrong = `-marksNegative`, unattempted = `0`.
- **Multiple-Choice MCQ:** Exact set match = `+marksPositive` (partial marking optional per test flag); wrong = `-marksNegative`.
- **Numerical Answer:** `|response - expected| <= tolerance` = `+marksPositive`; wrong = `-marksNegative` (usually `0`).
- **True/False:** Same as single-choice.
- **Marked for Review + Answered:** Controlled per test via `evaluateMarkedAnswered` (default `true`, matching SSC/IBPS standards).
- **Network Grace Window:** `15 seconds` after `expiresAt` to accommodate in-flight auto-saves on slow mobile networks.

## 4. Integrity Telemetry (Neutral Policy)
Recorded objectively in `test_attempt_events`: `TAB_HIDDEN`, `WINDOW_BLUR`, `FULLSCREEN_EXIT`, `MULTI_TAB_DETECTED`, `NETWORK_OFFLINE`, `RECONNECTED`, `AUTO_SUBMITTED`. Events are logged for transparency — tab switching alone **never** automatically flags or invalidates a student's attempt.
