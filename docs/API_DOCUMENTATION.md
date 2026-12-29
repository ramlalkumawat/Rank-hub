# REST API Documentation — RankHub

> **Status:** Draft v1.0 (Phase 0 — Pending Review)  
> **Base Path:** `/api/v1`  
> **Service:** `apps/api` (NestJS Modular Monolith)  
> **Interactive Docs:** Swagger/OpenAPI auto-generated at `/api/docs` in non-production environments only.

---

## 1. Conventions & Envelopes

### Authentication
- **Cookies:** `rh_access` (JWT, `15m`, `HttpOnly`, `Secure` prod, `SameSite=Lax`) and `rh_refresh` (opaque token, `14d`, `HttpOnly`, path `/api/v1/auth`).
- **CSRF Guard:** Mutating cookie-authenticated requests validate `Origin` / `Referer` against allowlisted web origin(s).
- **Authorization Levels:**
  - `PUBLIC` — accessible without login (rate-limited).
  - `OPT_AUTH` — public content, enriched with user state (e.g., `isBookmarked`, `myBestScore`) when logged in.
  - `STUDENT` — valid authenticated `STUDENT` session required; `userId` always taken from token context.

### Standard Success Envelope
```json
{
  "success": true,
  "data": {},
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 142,
    "totalPages": 8,
    "serverNow": "2026-12-30T00:00:00.000Z"
  },
  "requestId": "req_01J..."
}
```
*(Omit pagination fields when not paginated.)*

### Standard Error Envelope
```json
{
  "success": false,
  "error": {
    "code": "ATTEMPT_EXPIRED",
    "message": "Your examination time has expired. Saved answers are being evaluated.",
    "details": []
  },
  "requestId": "req_01J..."
}
```

### Key Error Codes
| HTTP | Code | Meaning |
|---|---|---|
| `400` | `VALIDATION_ERROR` | DTO/query validation failed |
| `401` | `UNAUTHENTICATED` / `TOKEN_EXPIRED` | Missing or expired access token |
| `403` | `FORBIDDEN` | Resource not owned or insufficient role |
| `404` | `NOT_FOUND` | Resource missing (also used to hide non-owned attempt IDs) |
| `409` | `CONFLICT` / `ATTEMPT_SUBMITTED` / `ATTEMPT_EXPIRED` / `DUPLICATE_ENTRY` | State conflict |
| `429` | `RATE_LIMITED` | Too many requests (`Retry-After` header set) |
| `500` | `INTERNAL_ERROR` | Unhandled server error (correlation ID logged) |

---

## 2. Endpoint Catalog

### 2.1 Health & Feature Flags
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/health/live` | `PUBLIC` | Process liveness probe |
| `GET` | `/health/ready` | `PUBLIC` | PostgreSQL + Redis readiness probe |
| `GET` | `/config/public` | `PUBLIC` | Safe public feature flags (e.g., `PREDICTED_AIR_ENABLED`, `PAYMENTS_ENABLED=false`) & server time |

### 2.2 Auth & Sessions (`/auth`)
| Method | Endpoint | Auth | Purpose / Notes |
|---|---|---|---|
| `POST` | `/auth/register` | `PUBLIC` | Create account (`name`, `email`, `password`, `preferredLanguage`). Rate-limited. |
| `POST` | `/auth/login` | `PUBLIC` | Authenticate; sets `rh_access` & `rh_refresh` cookies. Rate-limited. |
| `POST` | `/auth/refresh` | Cookie | Rotate refresh token & issue new access token. Detects reuse. |
| `POST` | `/auth/logout` | `STUDENT` | Revoke current refresh session & clear cookies. |
| `POST` | `/auth/forgot-password` | `PUBLIC` | Generic `200 OK`; sends reset link if account exists. |
| `POST` | `/auth/reset-password` | `PUBLIC` | Consume reset token, update password, revoke all sessions. |
| `POST` | `/auth/verify-email` | `PUBLIC` | Consume verification token. |
| `POST` | `/auth/resend-verification` | `STUDENT` | Rate-limited resend. |
| `GET` | `/auth/me` | `STUDENT` | Current user identity, profile, preferences, onboarding flag. |
| `GET` | `/auth/sessions` | `STUDENT` | List active sessions for current user. |
| `DELETE` | `/auth/sessions/:sessionId` | `STUDENT` | Revoke specific session. |
| `POST` | `/auth/sessions/revoke-others` | `STUDENT` | Sign out all other devices. |
| `POST` | `/auth/change-password` | `STUDENT` | Requires current password; revokes other sessions. |

### 2.3 User Profile, Exams & Preferences (`/me`)
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `PATCH` | `/me/profile` | `STUDENT` | Update name, bio, state, city, display name |
| `POST` | `/me/avatar/upload-url` | `STUDENT` | Generate short-lived S3 presigned PUT URL (strict MIME/size) |
| `PATCH` | `/me/preferences` | `STUDENT` | Update `preferredLanguage`, `preferredTestLanguage`, daily goals, leaderboard privacy, notification prefs |
| `GET` | `/me/exams` | `STUDENT` | List selected target exams with basic progress summary |
| `POST` | `/me/exams` | `STUDENT` | Add target exam (`examId`, optional `targetExamDate`, `isPrimary`) — max 10 |
| `PATCH` | `/me/exams/:examId` | `STUDENT` | Set primary or update target date |
| `DELETE` | `/me/exams/:examId` | `STUDENT` | Remove from selected exams (preserves historical attempts) |
| `GET` | `/me/dashboard` | `STUDENT` | Aggregated dashboard snapshot (active attempt, targets, recent/upcoming tests, KPIs, weak topics, rank, unread count) |
| `GET` | `/me/export` | `STUDENT` | Download personal test history JSON/CSV |
| `DELETE` | `/me/account` | `STUDENT` | Initiate soft-delete account flow (requires password confirmation) |

### 2.4 Public Exams, Syllabus & Pattern (`/exams`)
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/exam-categories` | `PUBLIC` | Active exam categories with exam counts |
| `GET` | `/exams` | `PUBLIC` | Filter by `category`, `q`, `popular`, paginated |
| `GET` | `/exams/:slug` | `OPT_AUTH` | Full exam detail hub + counts + `isSelected` |
| `GET` | `/exams/:slug/syllabus` | `PUBLIC` | Stage-grouped syllabus tree EN/HI |
| `GET` | `/exams/:slug/pattern` | `PUBLIC` | Structured exam pattern & marking scheme |
| `GET` | `/exams/:slug/preparation-progress` | `STUDENT` | Topic & test completion stats for student |

### 2.5 Question Bank & Practice (`/practice`)
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/practice/filters` | `PUBLIC` | Available exams, subjects, topics, PYQ years |
| `GET` | `/practice/questions` | `OPT_AUTH` | Filtered question batch. Guests receive strictly `isPublicSample = true` (rate-limited). Answer keys stripped until answered in practice mode! |
| `POST` | `/practice/questions/:id/check` | `OPT_AUTH` | Submit answer for single practice question → returns `isCorrect`, correct answer, bilingual explanation; logs `PracticeResponse` if authenticated |
| `POST` | `/questions/:id/report` | `STUDENT` | Report typo / wrong answer / translation / broken image |

### 2.6 Tests & Mock Directory (`/tests`)
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/tests` | `OPT_AUTH` | Filter by `exam`, `type`, `lang`, `difficulty`, `pyqYear`, `q`, `status`; includes `myBestScore` / `activeAttemptId` if authed |
| `GET` | `/tests/:slug` | `OPT_AUTH` | Test detail metadata, sections, marking scheme, aggregate stats (avg score if `n ≥ 10`), attempt eligibility |
| `GET` | `/tests/:testId/instructions` | `STUDENT` | Pre-test instructions payload + existing active attempt indicator |
| `GET` | `/me/tests` | `STUDENT` | Tabs: `upcoming`, `in_progress`, `recommended`, `completed` |

### 2.7 CBT Exam Engine & Attempts (`/attempts`)
> **Security Invariant:** Zero `isCorrect`, `correctOptionIds`, `numericalAnswer`, or `explanation` fields are ever returned by any active attempt endpoint.

| Method | Endpoint | Auth | Purpose / Rules |
|---|---|---|---|
| `POST` | `/tests/:testId/attempts` | `STUDENT` | Start new attempt OR resume existing `IN_PROGRESS` attempt. Returns sanitized cached question snapshot, saved answers, `serverNow`, `expiresAt`, active section lock info. |
| `GET` | `/attempts/:attemptId` | `STUDENT` | Resume/reload active attempt state (ownership checked). |
| `PUT` | `/attempts/:attemptId/answers` | `STUDENT` | Save single or batched answer(s) with `clientSeq` monotonic check. Rejects if expired (+grace) or submitted. Target p95 < 150ms. |
| `PATCH` | `/attempts/:attemptId/section` | `STUDENT` | Advance/lock section (when `hasSectionalTiming = true`) or switch active section. |
| `POST` | `/attempts/:attemptId/integrity-events` | `STUDENT` | Append neutral telemetry batch (`TAB_HIDDEN`, `WINDOW_BLUR`, `MULTI_TAB_DETECTED`, `NETWORK_OFFLINE`, etc.). |
| `POST` | `/attempts/:attemptId/submit` | `STUDENT` | **Idempotent submission** (`idempotencyKey` required). Accepts optional final answer batch. Returns `200 OK` (`EVALUATED`) or `202 Accepted` (`SUBMITTED` when async queue mode is active). |
| `GET` | `/attempts` | `STUDENT` | Paginated test history for current student (`/test-history`). |

### 2.8 Results & Solutions (`/results`)
| Method | Endpoint | Auth | Purpose / Rules |
|---|---|---|---|
| `GET` | `/results/:attemptId` | `STUDENT` | Full result summary (scores, section & topic breakdown, rank/percentile when `n ≥ 10`, comparison stats). Strictly blocks `IN_PROGRESS` attempts & non-owners. |
| `GET` | `/results/:attemptId/solutions` | `STUDENT` | Filterable question-by-question solutions (`filter=all|correct|incorrect|unattempted|marked|slowest`). Respects `solutionsReleaseAt` embargo for active scheduled live tests. |

### 2.9 Analytics (`/analytics`)
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/analytics/overview` | `STUDENT` | `?examId=&range=7d|30d|90d|all` — trends, KPIs, weekly/monthly progress |
| `GET` | `/analytics/subjects` | `STUDENT` | `?examId=&range=` — subject-wise breakdown |
| `GET` | `/analytics/topics` | `STUDENT` | `?examId=&subjectId=&status=&q=&sort=` — topic matrix with `WEAK`/`MODERATE`/`STRONG` classification |

### 2.10 Leaderboards & Predicted AIR (`/leaderboards`, `/predicted-rank`)
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/leaderboards/public` | `PUBLIC` | Masked/opted-in public rankings (`?scope=test|exam&testId=&examId=&window=all_time|last_30d`) with participant count & `refreshedAt` |
| `GET` | `/leaderboards/tests/:testId` | `STUDENT` | Top entries + pinned current user row, percentile, tie-break metadata, freshness |
| `GET` | `/leaderboards/exams/:examId` | `STUDENT` | Exam-wise ranking + pinned user row (`?window=`) |
| `GET` | `/predicted-rank` | `STUDENT` | `?examId=` — returns `INSUFFICIENT_DATA` progress OR honest estimated rank **range**, confidence tier, sample size, methodology version, `computedAt` |

### 2.11 Daily Targets, Bookmarks & Notifications
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/targets` | `STUDENT` | `?date=YYYY-MM-DD` or `?from=&to=` + streak & missed targets |
| `POST` | `/targets` | `STUDENT` | Create daily target (max 30/day) |
| `PATCH` | `/targets/:id` | `STUDENT` | Update status, progress, priority, title, or reschedule date |
| `DELETE` | `/targets/:id` | `STUDENT` | Delete target |
| `GET` | `/bookmarks` | `STUDENT` | `?type=QUESTION|STUDY_MATERIAL|CURRENT_AFFAIR|ARTICLE|TEST&subjectId=&topicId=` |
| `POST` | `/bookmarks` | `STUDENT` | Create bookmark (idempotent upsert) |
| `PATCH` | `/bookmarks/:id` | `STUDENT` | Update revision note |
| `DELETE` | `/bookmarks/:id` | `STUDENT` | Remove bookmark |
| `GET` | `/notifications` | `STUDENT` | Paginated inbox + `unreadCount` (`?filter=all|unread|tests|targets|announcements`) |
| `PATCH` | `/notifications/:id/read` | `STUDENT` | Mark single read |
| `POST` | `/notifications/read-all` | `STUDENT` | Mark all read |

### 2.12 Content Hub, Search & Support
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/study-materials` | `OPT_AUTH` | Filter by `exam`, `subject`, `topic`, `type`, `lang`, `bookmarkedOnly`, `q` |
| `GET` | `/study-materials/:slug` | `OPT_AUTH` | Detail metadata + inline notes |
| `GET` | `/study-materials/:slug/download-url` | `OPT_AUTH` | Rate-limited short-lived S3 presigned GET URL |
| `GET` | `/current-affairs` | `OPT_AUTH` | Filter by `category`, `month`, `date`, `exam`, `lang`, `q` |
| `GET` | `/current-affairs/:slug` | `OPT_AUTH` | Detail view + linked quiz preview |
| `GET` | `/articles` | `OPT_AUTH` | Filter by `exam`, `category`, `q` |
| `GET` | `/articles/:slug` | `OPT_AUTH` | Detail view |
| `GET` | `/search` | `OPT_AUTH` | Grouped instant search (`exams`, `tests`, `studyMaterials`, `currentAffairs`, `articles`, `topics`) — rate-limited |
| `POST` | `/contact` | `PUBLIC` | Validated contact submission (rate-limited, honeypot field) |

---

## 3. Rate Limit Guidelines (Redis Sliding Window)

| Endpoint Class | Limit | Key |
|---|---|---|
| `/auth/login` | 10 / 15m | IP + normalized email |
| `/auth/register` | 5 / 1h | IP |
| `/auth/forgot-password` | 5 / 1h | IP + normalized email |
| `/contact` | 3 / 1h | IP |
| `/search` | 60 / 1m | IP / userId |
| `/practice/questions` (guest) | 20 / 1h | IP |
| `/study-materials/:slug/download-url` | 15 / 10m | IP / userId |
| `/attempts/:id/answers` | 120 / 1m | userId + attemptId (generous for fast clicks/retries) |
| `/attempts/:id/submit` | 10 / 1m | userId + attemptId (idempotent) |
| Default Authenticated Reads | 180 / 1m | userId |
