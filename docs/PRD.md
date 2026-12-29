# Product Requirements Document (PRD) — RankHub

> **Document Status:** Draft v1.0 (Phase 0 — Pending Review)  
> **Working Brand Name:** RankHub *(subject to final brand confirmation — see ADR-001)*  
> **Last Updated:** 2026-12-30  
> **Scope:** Unified Public Website + Student Web Application (`apps/web`) backed by shared NestJS Modular Monolith API (`apps/api`)

---

## 1. Product Overview

RankHub is a unified, bilingual (English and Hindi), mobile-responsive Indian competitive examination preparation web platform. It combines a high-speed, SEO-optimized **Public Website** for discovery and organic learning with an authenticated **Student Web Application** featuring a realistic Computer-Based Test (CBT) engine, server-authoritative evaluation, detailed bilingual solutions, deep performance analytics, leaderboards, evidence-based Predicted All India Rank (AIR), daily study planning, and a structured content hub.

At launch, **all student features, mock tests, practice sets, previous-year papers, and study resources are completely free** with no subscriptions, checkout flows, or paywalls. Future monetization hooks exist strictly at the architecture level via database-backed `FeatureFlag` records.

---

## 2. Product Vision and Objectives

### Vision
To become a dependable, clutter-free, exam-accurate online preparation platform where every Indian competitive exam aspirant—regardless of income, device, or English/Hindi language preference—can practice, benchmark, and improve measurably.

### Core Objectives
1. **Discovery & Clarity:** Help aspirants quickly find exam details, eligibility, official-style exam patterns, and structured syllabi across major national and state competitive exams.
2. **Exam Realism & Trust:** Deliver a rock-solid CBT examination interface that matches real exam mechanics (timers, palettes, mark-for-review, negative marking, section locks, bilingual toggle, math equations) with zero data loss and server-authoritative scoring.
3. **Actionable Improvement:** Turn every test attempt and practice session into clear diagnostics—weak subjects, weak topics, accuracy vs. speed trade-offs, and concrete daily study targets.
4. **Honest Benchmarking:** Provide transparent test-wise leaderboards, percentiles, and statistically honest Predicted AIR estimates backed strictly by real platform participation data.
5. **Organic Growth & Accessibility:** Maintain fast Core Web Vitals, rich SEO landing pages, bilingual support (English & Hindi), and smooth responsiveness across desktop, tablet, and mobile browsers.
6. **Scalability & Safety:** Engineer stateless APIs, Redis caching/leaderboards, BullMQ async processing, and defense-in-depth security targeting **50,000+ concurrent students** (subject to provisioned infrastructure and verified load testing).

### Success Metrics (KPIs — Targets to Instrument & Measure)
- **Activation:** % of newly registered students who select ≥1 target exam and complete ≥1 practice session or mock test within 48 hours.
- **Test Reliability:** ≥99.95% successful idempotent test submissions with zero lost persisted answers during simulated disconnects.
- **Engagement:** Weekly active learners completing ≥3 daily targets or ≥1 mock test/week.
- **Core Web Vitals:** Public pages LCP < 2.5s, INP < 200ms, CLS < 0.1 on mobile 4G.
- **Trust Metrics:** Zero answer-key leak incidents; 100% of Predicted AIR displays showing sample size and freshness timestamp.

---

## 3. Target Audience

- **Primary Audience:** Indian students and working aspirants aged 18–32 preparing for central and state government recruitment and competitive examinations.
- **Exam Categories Covered (Initial Seed Taxonomy):**
  1. **SSC** (CGL, CHSL, MTS, GD, CPO, Stenographer)
  2. **Banking** (IBPS PO/Clerk, SBI PO/Clerk, RRB PO/Clerk, RBI Assistant)
  3. **Railway** (RRB NTPC, Group D, ALP, JE)
  4. **UPSC** (Civil Services Prelims, CDS, CAPF, EPFO)
  5. **State PSC** (UPPSC, BPSC, MPPSC, RPSC, etc.)
  6. **Teaching** (CTET, UPTET, KVS, DSSSB)
  7. **Defence** (NDA, AFCAT, Agniveer)
  8. **Engineering Recruitment** (GATE, SSC JE, State AE/JE)
  9. **State Government Recruitment** (State Police, Patwari, Lekhpal, Clerical)
- **Device & Network Reality:** Substantial traffic from budget Android smartphones over variable 4G connections alongside desktop/laptop users simulating real CBT test centers.
- **Language Reality:** Mixed English-medium, Hindi-medium, and bilingual switchers (e.g., reading quantitative aptitude in English and GK in Hindi).

---

## 4. User Personas

| Persona | Profile | Primary Goals | Key Pain Points |
|---|---|---|---|
| **Aarav — The Serious SSC/Railways Aspirant** | 22, final-year grad, Tier-2 city, laptop + Android phone, Hindi/English bilingual | Timed full-length mocks, accurate negative marking, weak-topic drills, realistic percentile & rank comparison | Cluttered ad-heavy sites, lost progress on flaky internet, slow solutions, misleading "AIR" claims |
| **Priya — The Working Banking Aspirant** | 26, IT analyst, commutes on mobile, English-first | Fast 20-minute sectional tests, daily study target streaks, sharp speed vs. accuracy analytics | Overwhelming study materials, no clear daily plan, poor mobile browser UX |
| **Vikram — The First-Time UPSC/State PSC Explorer** | 20, sophomore, browsing via Google search (unauthenticated) | Understand eligibility, syllabus, exam pattern, try PYQs before signing up | Paywalls blocking basic syllabus/PYQ PDFs, outdated exam pattern pages |
| **Neha — The Hindi-Medium Teaching Aspirant** | 24, rural/semi-urban town, smartphone browser, Hindi-first | Clean Devanagari typography, Hindi question explanations, downloadable study PDFs, bookmark revision | Poor Hindi font rendering, broken translations, heavy JS bundles on low-end phones |

---

## 5. Public Website Requirements

### Purpose
Serve as RankHub's organic acquisition engine, trustworthy exam knowledge base, and public catalog of free preparation content—accessible without login.

### User Workflow
1. Visitor lands on `/` or directly on a search-indexed page (`/exams/ssc-cgl`, `/exams/ssc-cgl/syllabus`, `/previous-year-papers`, `/current-affairs`, `/articles/[slug]`).
2. Visitor searches or filters exams, reviews syllabus/pattern, browses mock tests, tries public sample questions, or reads current affairs/articles.
3. Visitor clicks **Start Mock Test**, **Save Bookmark**, **Add to My Exams**, or **Track Preparation**, prompting a clean login/register flow that returns them to their exact destination.

### Functional Requirements
- **FR-PUB-01 Homepage (`/`):** Navigation bar (brand, Exams dropdown, Mock Tests, PYQs, Practice, Current Affairs, Study Material, Rankings, Language toggle `EN | हिं`, Login/Register or Dashboard CTA), Hero with exam search input, Popular Examinations grid, Mock Test Categories strip, Platform Features showcase, Previous-Year Papers highlights, Latest Current Affairs preview, Real-data Performance & Ranking highlights (with honest sample-size copy or launch-state messaging), Preparation Resources strip, Strong CTA, and comprehensive Footer (legal, links, contact, language).
- **FR-PUB-02 All Examinations Directory (`/exams`):** Category filter tabs, search by exam name/acronym/stage, status badge, card counts (mock tests, PYQs, subjects).
- **FR-PUB-03 Exam Detail Hub (`/exams/[slug]`):** Overview, conducting body, official-style eligibility summary, stages/tiers overview, key dates (editable via DB, displaying "Last Verified" date), quick links to Syllabus, Pattern, Mock Tests, PYQs, Practice, and "Add to My Exams" CTA.
- **FR-PUB-04 Exam Syllabus (`/exams/[slug]/syllabus`):** Stage/tier tabs, expandable Subject → Topic → Subtopic hierarchy, weightage tags (where known), printable layout, Hindi/English toggle, direct "Practice Topic" links.
- **FR-PUB-05 Exam Pattern (`/exams/[slug]/pattern`):** Structured tables detailing sections, question count, marks per question, negative marking, duration, sectional timing rules, language availability, and marking formula examples.
- **FR-PUB-06 Mock Test Directory & Details (`/mock-tests`, `/mock-tests/[slug]`):** Filter by exam, type (`FULL_LENGTH`, `SECTIONAL`, `SUBJECT`, `TOPIC`, `PYQ`, `PRACTICE`, `LIVE_SCHEDULED`), language, difficulty, and attempt status (if signed in). Detail page shows sections, total marks, duration, negative marking, instructions preview, total real attempts, average score (when `n ≥ 10`), and Start/Resume CTA.
- **FR-PUB-07 Previous-Year Papers (`/previous-year-papers`):** Filter by exam, year, shift/tier, language; option to either attempt online as timed CBT or download/view PDF when available.
- **FR-PUB-08 Public Practice Entry (`/practice`):** Browse exam/subject/topic practice sets; guests may preview a bounded set of sample questions per session (rate-limited, explanations visible) and register to track progress, streaks, and bookmarks.
- **FR-PUB-09 Current Affairs, Study Materials & Articles (`/current-affairs`, `/study-material`, `/articles`):** Paginated, filterable, searchable public hubs with detail pages (`/current-affairs/[slug]`, `/study-material/[slug]`, `/articles/[slug]`).
- **FR-PUB-10 Public Rankings (`/rankings`):** Public opt-in / anonymized test-wise and exam-wise rankings showing real platform participant count, top scores, cutoff indicators (marked unofficial), and data freshness timestamp. Never expose students' email, phone, or private profile metadata.
- **FR-PUB-11 Institutional & Legal Pages (`/about`, `/contact`, `/privacy-policy`, `/terms`):** About platform mission and free-first commitment, validated contact/support form (rate-limited, honeypot/anti-spam), Privacy Policy, Terms & Conditions.

### Validation Rules
- Public search query trimmed, length `1–100` chars; sanitized before query matching.
- Contact form: valid name (`2–80` chars), email, subject (`5–120` chars), message (`20–2000` chars); rate-limited to prevent spam.
- Guests attempting restricted actions (bookmark, live exam start, target creation) redirect to `/login?next=<encoded_path>` (open-redirect validated: relative paths starting with single `/` only).

### Relevant Data Requirements
`ExamCategory`, `Exam`, `Subject`, `Topic`, `Syllabus`, `Test`, `TestSection`, `CurrentAffair`, `StudyMaterial`, `Article`, `Leaderboard`, `Question` (public preview subset).

### Acceptance Criteria
- All public routes render meaningful server-side HTML (HTTP 200) without requiring JavaScript hydration for core text/headings.
- Language toggle switches UI copy and localized DB fields without page crash or broken layout.
- Unauthenticated users can complete discovery across exams, syllabi, patterns, PYQs, current affairs, and articles with zero paywalls.
- Open-redirect protection rejects external `next` URLs (e.g., `//evil.com`, `https://evil.com`).

---

## 6. Student Application Requirements

### Purpose
Provide a cohesive, authenticated personal workspace where students manage target exams, attempt CBT tests, track analytics, plan daily preparation, revise saved items, and receive timely notifications.

### User Workflow
Authenticated student lands on `/dashboard` (or redirected `next` route), selects target exams, runs daily practice/mock tests, reviews results & solutions, analyzes weak topics, updates daily targets, and checks rankings.

### Functional Requirements
- Route-group protected under `(student)/` and `(exam)/` requiring valid session.
- Consistent app shell: collapsible left sidebar (desktop), bottom/drawer navigation (mobile), top utility bar (global search trigger, `EN | हिं` switcher, notification bell with unread count, profile menu).
- Private caching headers (`Cache-Control: private, no-store`) and `noindex, nofollow`.
- Dedicated clean route transition when entering/exiting distraction-free CBT mode (`/test/[testId]`).

### Validation Rules
- Unauthenticated access redirects to `/login?next=<encoded_path>`.
- All API calls include credentials and handle `401` with single-flight silent refresh before logging out gracefully.

### Relevant Data Requirements
`User`, `UserProfile`, `UserExamPreference`, plus module-specific entities detailed in Sections 7–24.

### Acceptance Criteria
- Refreshing any student page preserves session securely without flashing private content to logged-out states.
- Mobile viewport (`360px`) allows navigation to every student page without horizontal overflow.

---

## 7. Authentication and Onboarding

### Purpose
Provide secure, frictionless account creation, authentication, session lifecycle management, and exam-goal onboarding.

### User Workflow
1. **Register (`/register`):** Enter full name, email, password, preferred language (`EN`/`HI`); submit → account created → verification email dispatched (when SMTP/SES configured) → lightweight onboarding step to pick 1+ target exams and daily study goal → redirect to `/dashboard`.
2. **Login (`/login`):** Enter email + password → session cookies issued (`accessToken` + rotating `refreshToken`) → redirect to validated `next` path or `/dashboard`.
3. **Password Reset (`/forgot-password`, `/reset-password`):** Request reset link (always returns generic success to prevent email enumeration) → click single-use time-limited token link → set new password → invalidate all prior sessions.
4. **Email Verification (`/verify-email`):** Consume single-use token; resend option rate-limited.
5. **Logout:** Revoke current refresh session on server, clear cookies, clear TanStack Query cache & Zustand user/exam state, redirect to `/`.

### Functional Requirements
- Argon2id password hashing.
- Short-lived JWT access token (15 min) + rotating opaque refresh token (14 days, SHA-256 hashed in DB `AuthSession`).
- Reuse detection: presenting an already-rotated refresh token revokes the entire session family.
- Post-registration onboarding wizard (skippable, resumable from `/my-exams`): target exams, preferred language, daily target minutes/questions.
- Account state checks (`ACTIVE`, `SUSPENDED`).
- Optional Google OAuth readiness via modular auth provider interface (deferred unless requested/configured).

### Validation Rules
- Name: `2–80` chars, trimmed.
- Email: valid RFC email normalized lowercase + trimmed; unique in DB.
- Password: `8–128` chars, at least one letter and one number (no absurd symbol traps); reject common breached placeholders in validation guidance.
- Reset/verify tokens: cryptographically random 32+ bytes, SHA-256 hashed in DB, TTL `1 hour` (reset) / `24 hours` (verify), single-use.
- Rate limits: login (10 attempts / 15 min per IP+email), register (5 / hour per IP), forgot-password (5 / hour per IP+email).

### Relevant Data Requirements
`User`, `UserProfile`, `AuthSession`, `VerificationToken`, `UserExamPreference`.

### Acceptance Criteria
- Wrong email and wrong password return the same generic message ("Invalid email or password").
- Forgot-password returns identical HTTP 200 response whether email exists or not.
- Accessing `/dashboard` after logout redirects to `/login` and never displays stale cached user data.
- Password reset invalidates existing refresh tokens across other tabs/devices.

---

## 8. Examination Management (Student Perspective)

### Purpose
Let students curate the exams they are actively preparing for so the dashboard, recommendations, mock test filters, analytics, and daily targets stay focused.

### User Workflow
1. Student navigates to `/my-exams` (or clicks "Add to My Exams" on `/exams/[slug]`).
2. Student adds/removes exams, marks one as **Primary Exam**, optionally sets their target exam date/attempt year.
3. `/my-preparation` aggregates syllabus completion (topics practiced / total syllabus topics), mock tests completed, PYQs attempted, and recommended next actions per selected exam.

### Functional Requirements
- Add up to 10 active target exams.
- Exactly one exam may be flagged `isPrimary` (auto-assigned to first added exam).
- Display exam-level syllabus progress derived from practiced questions, completed topic tests, and student-marked topic statuses (`NOT_STARTED`, `IN_PROGRESS`, `REVISED`).
- Link directly to exam syllabus, pattern, mock tests, PYQs, and topic practice.

### Validation Rules
- Cannot add duplicate `(userId, examId)` pairs.
- Target date (if provided) must be a valid calendar date not in the distant past (>1 year ago).
- Maximum 10 active exams per student to keep dashboard focused.

### Relevant Data Requirements
`UserExamPreference`, `Exam`, `ExamCategory`, `Syllabus`, `Subject`, `Topic`, `StudentAnalytics`.

### Acceptance Criteria
- Selecting a primary exam immediately updates dashboard KPIs, recommended mocks, and default exam filter across `/my-tests` and `/analytics`.
- Removing an exam from `/my-exams` never deletes historical `TestAttempt` or `TestResult` records.

---

## 9. Question Bank (Student Perspective)

### Purpose
Enable focused, instant, bilingual question practice across exams, subjects, topics, and difficulty levels with clear explanations and math/image support.

### User Workflow
1. Student opens `/practice` (or clicks "Practice Topic" from syllabus/weak-topics card).
2. Student filters by exam, subject, topic, difficulty (`EASY`, `MEDIUM`, `HARD`), question type, PYQ flag/year, status (`UNATTEMPTED`, `INCORRECT_BEFORE`, `BOOKMARKED`), and language.
3. Student answers questions in **Practice Mode** (immediate feedback + detailed explanation + bookmark toggle + optional timer) or **Mini-Quiz Mode** (batch submit).

### Functional Requirements
- Support question types: `SINGLE_CHOICE`, `MULTI_CHOICE`, `NUMERICAL`, `PASSAGE_BASED` (shared passage parent with linked sub-questions).
- Rich content support: KaTeX inline/block formulas, SVG/PNG/WebP diagrams served via S3/CDN, bilingual English + Hindi prompt/options/explanation (graceful fallback indicator when translation is unavailable for a specific question).
- Record practice attempt history per question so students can filter "Wrong previously" or "Unattempted".
- One-click Bookmark / Save Question with optional short personal note.
- Lightweight "Report Issue in Question" button (flag typo, wrong option, broken image, translation mismatch) stored for review without exposing admin UI.

### Validation Rules
- Guest practice capped via rate limit (e.g., 20 sample questions/hour/IP); signed-in practice uses fair-use rate limits.
- Answer submission validates option IDs belong to the requested `questionId`; numerical answer parses as finite decimal within allowed range.
- Issue report requires reason enum + optional note (`≤500` chars).

### Relevant Data Requirements
`Question`, `QuestionOption`, `QuestionTag`, `QuestionTagMapping`, `Bookmark`, `Subject`, `Topic`, `Exam` *(plus lightweight `PracticeResponse` / `QuestionReport` tables documented in `DATABASE_SCHEMA.md`)*.

### Acceptance Criteria
- Mathematical equations render cleanly in both light surface cards and mobile viewports (horizontal scroll on wide equations, no card overflow).
- Language toggle switches question stem, options, and explanation immediately while preserving selected option.
- Bookmarking updates state instantaneously and persists across refresh under `/saved-questions`.

---

## 10. Online Examination Engine (CBT)

### Purpose
Provide a dependable, realistic, server-authoritative Computer-Based Test engine capable of handling high concurrency, flaky networks, browser refreshes, and multi-section competitive exam rules.

### User Workflow
1. Student selects a test on `/mock-tests/[slug]` or `/my-tests` and opens `/test/[testId]/instructions`.
2. Instructions page displays test metadata, total questions, duration, sections, sectional timing rule, positive/negative marking scheme, language selector, color-coded palette legend, and declaration checkbox.
3. Clicking **Start Test** (or **Resume Test** if an active `IN_PROGRESS` attempt exists) calls `POST /api/v1/tests/:testId/attempts` and routes to `/test/[testId]?attempt=<attemptId>` (or canonical attempt session resolution).
4. Student navigates questions, selects answers, marks for review, clears responses, toggles language (`EN`/`HI`), uses section tabs, monitors server-synced countdown timer, and sees subtle save-status indicator (`Saved`, `Saving...`, `Offline — will retry`).
5. Student submits manually via confirmation modal (summary of answered / not answered / marked for review per section) OR server/client triggers automatic submission when countdown hits `00:00:00`.
6. Student is routed to `/test-result/[attemptId]`.

### Functional Requirements
- **Countdown Timer:** Initialized from `serverNow` and `expiresAt` (`durationSeconds` minus elapsed), drift-corrected periodically against server clock.
- **Section Navigation & Sectional Timing:** Supports both **free section switching** (e.g., SSC CGL Tier 1) and **strict sectional time locks** (e.g., IBPS/SBI PO Prelims where a section auto-advances and locks on expiry).
- **Palette States (Standard Indian CBT Semantics):**
  - Not Visited (Neutral grey)
  - Not Answered / Visited (Red/Rose)
  - Answered (Emerald)
  - Marked for Review — Unanswered (Violet/Indigo)
  - Answered & Marked for Review (Violet with Emerald dot — counted as answered for evaluation per configurable exam rule `evaluateMarkedAnswered`)
- **Action Controls:** `Previous`, `Next`, `Save & Next`, `Mark for Review & Next`, `Clear Response`, `Submit Test`.
- **Supported Question Types:** Single-correct MCQ, multiple-correct MCQ, numerical answer (with optional on-screen numeric keypad for mobile/CBT feel), passage/comprehension split view (resizable/stacked on mobile), KaTeX equations, image-based diagrams.
- **Auto-Save & Offline Resilience:** Debounced + immediate-on-navigation persistence to backend; failed requests queued in browser memory/`localStorage` (scoped to `attemptId`, non-sensitive answer choices only — **never** answer keys) and automatically retried on reconnect with sequence checks.
- **Browser Refresh & Single Active Tab Protection:** Refreshing reloads current attempt, remaining server time, visited status, and saved answers cleanly. Detecting duplicate tabs emits a neutral warning banner ("Test open in another tab") and logs a `MULTI_TAB_DETECTED` event.
- **Automatic Submission:** Background BullMQ expiry job finalizes overdue `IN_PROGRESS` attempts after a small network grace window (e.g., 15 seconds) so students who disconnect near time-out still get scored accurately on saved answers.
- **Keyboard Navigation (Optional Desktop Support):** Safe shortcuts when focus is not inside text inputs (`Alt+N` next, `Alt+P` prev, `Alt+M` mark for review).
- **Neutral Integrity Telemetry:** Record `TAB_HIDDEN`, `WINDOW_BLUR`, `FULLSCREEN_EXIT`, `NETWORK_OFFLINE`, `RECONNECTED`, `MULTI_TAB_DETECTED` with timestamps. Never show threatening accusations or auto-fail students based on focus events.

### Validation Rules
- Cannot start an unpublished, archived, or future-scheduled live test before `startsAt`.
- Cannot exceed `maxAttempts` if configured on a test (default: unlimited for standard practice/PYQ, 1 live ranked attempt for `LIVE_SCHEDULED` with unlimited re-attempts afterward tagged `isRanked = false`).
- Server rejects answer saves if `attempt.status !== 'IN_PROGRESS'` or `now > expiresAt + graceSeconds` (returning clear `409 ATTEMPT_EXPIRED` or `ATTEMPT_SUBMITTED`).
- Answer payloads validate `questionId` belongs to `attempt.testId` and (if section-locked) belongs to the currently active unlocked section.
- Option IDs must belong to `questionId`.
- Multi-choice answers deduplicated; single-choice max length 1; numerical must parse as finite numeric string (`≤20` chars).
- Answer keys (`isCorrect`, `numericalAnswer`, `explanation`) **never** transmitted in active exam payloads.

### Relevant Data Requirements
`Test`, `TestSection`, `TestQuestion`, `Question`, `QuestionOption`, `TestAttempt`, `AttemptAnswer`, `AttemptIntegrityEvent`.

### Acceptance Criteria
- Closing/refreshing the browser mid-test and reopening resumes with exact saved answers, palette statuses, and server-accurate remaining time.
- Disconnecting internet for 30 seconds, selecting answers, and reconnecting syncs all pending answers with zero loss.
- Clicking Submit twice rapidly (double-click / network retry with same `idempotencyKey`) creates **only one** `TestResult` and returns HTTP 200 consistently.
- Tampering with client clock or DevTools payload cannot extend time or alter scores.
- Inspecting network responses during an active test reveals zero answer keys or explanations.

---

## 11. Test Submission and Evaluation

### Purpose
Evaluate completed test attempts accurately, atomically, and idempotently on the server while keeping the system responsive under peak concurrent submission bursts.

### User Workflow
1. Student confirms manual submission or timer reaches zero.
2. API atomically locks and transitions `TestAttempt` from `IN_PROGRESS` → `SUBMITTED` (persisting final answer batch if sent).
3. Authoritative evaluation computes section-wise and total scores using exact database marking rules (positive marks, negative marks, partial/multi-correct rules, numerical tolerance, skipped/unattempted rules, `evaluateMarkedAnswered` flag).
4. `TestAttempt` transitions to `EVALUATED` and `TestResult` + `TestSectionResult` are stored transactionally. (Under extreme load, if queued to BullMQ, API returns `202 Accepted` with `SUBMITTED` status and result page polls/receives WebSocket completion gracefully within seconds.)
5. BullMQ workers asynchronously update `Leaderboard`, `StudentAnalytics`, `TopicPerformance`, `PredictedRankSnapshot`, and dispatch a `TEST_RESULT_READY` notification.

### Functional Requirements
- Exact decimal arithmetic (avoid IEEE-754 floating-point drift like `0.30000000000000004` — use PostgreSQL `DECIMAL(8,2)` / integer hundredths or `decimal.js`).
- Single-choice: `+marksPositive` if exact match, `-marksNegative` if wrong, `0` if unattempted.
- Multi-choice: configurable exact-match (`all correct & no wrong`) or partial marking policy per test/question; negative marking on wrong selection when configured.
- Numerical: numeric comparison within `[expected - tolerance, expected + tolerance]`; configurable negative marking (default `0`).
- Handle edge cases: `totalScore` can be negative if negative marking exceeds positive marks (display actual score honestly).
- Support `isRanked` flag: first valid attempt on a scheduled live test / first attempt on standard mocks counts toward official platform leaderboard; re-attempts evaluate fully and show "Re-attempt (unranked)" badge so leaderboard fairness is preserved.

### Validation Rules
- `idempotencyKey` (UUID/string) enforced uniquely per attempt submission.
- Evaluation reads **only** server-side `TestQuestion` + `Question` + `AttemptAnswer` records.
- Duplicate evaluation runs must overwrite/upsert idempotently without duplicating rows or double-counting analytics.

### Relevant Data Requirements
`TestAttempt`, `AttemptAnswer`, `TestQuestion`, `Question`, `QuestionOption`, `TestResult`, `TestSectionResult`, `TopicPerformance`, `Leaderboard`, `Notification`.

### Acceptance Criteria
- Mixed test with single-choice, multi-choice, numerical, unattempted, marked-for-review, and negative marking evaluates to exact decimal precision verified by unit tests.
- Submitting with the same `idempotencyKey` twice produces identical responses and exactly 1 `TestResult`.
- Heavy post-submission analytics/leaderboard computation never blocks test submission HTTP response.

---

## 12. Result and Solution Pages

### Purpose
Transform raw scores into clear diagnostic insights and step-by-step learning.

### User Workflow
1. After submission (or from `/test-history`), student opens `/test-result/[attemptId]`.
2. Student reviews score summary, accuracy, time spent, rank/percentile (with participant count & freshness), section-wise breakdown, topic-wise strengths/weaknesses, score comparison bar (Your Score vs. Average vs. Top 10%), and time-per-question distribution.
3. Student clicks **View Solutions** (`/test-result/[attemptId]/solutions`) to inspect every question with filters (`All`, `Correct`, `Incorrect`, `Unattempted`, `Marked for Review`, `Slowest`), side-by-side your answer vs. correct answer, bilingual detailed explanation, KaTeX/diagrams, time spent, bookmark toggle, and "Report Issue" button.

### Functional Requirements
- Explicit evaluation-in-progress state with polite auto-refresh if attempt is still `SUBMITTED` (queued).
- Clear badge distinguishing ranked first attempt vs. unranked re-attempt.
- If participant count is below threshold (`n < 10`), hide percentile false precision and display `"Percentile available once 10+ students complete this test"`.
- Filterable question-by-question solution explorer + jump palette + next/prev controls.
- Downloadable/printable summary view (browser print stylesheet cleanly formatted).
- Direct "Practice Weak Topics" action button linking into `/practice` with pre-applied topic filters.

### Validation Rules
- Strict ownership check: only `attempt.userId === authUser.id` can access `/test-result/[attemptId]` and `/solutions` (return `404` or `403` without leaking existence).
- Solutions remain **strictly blocked** while `attempt.status === 'IN_PROGRESS'` (or before `liveWindowClosesAt` for active scheduled live tests if configured to prevent answer-key sharing mid-window).

### Relevant Data Requirements
`TestResult`, `TestSectionResult`, `TopicPerformance`, `TestAttempt`, `AttemptAnswer`, `Question`, `QuestionOption`, `Leaderboard`, `PredictedRankSnapshot`.

### Acceptance Criteria
- Unauthenticated users or other students attempting to open someone else's `attemptId` are denied.
- Attempt still `IN_PROGRESS` cannot fetch `/solutions` even via direct API call.
- Solutions accurately highlight correct options, user-selected wrong options, time spent per question, and bilingual explanations.

---

## 13. Student Dashboard

### Purpose
Act as the student's daily command center—surfacing actionable next steps rather than decorative charts.

### User Workflow
Student signs in and sees personalized focus for their primary target exam, today's checklist, quick resume for any in-progress mock, recent performance trend, weak topics to fix, and upcoming live tests.

### Functional Requirements
1. Personalized greeting + current study streak (derived from real daily activity) + language indicator.
2. Active **In-Progress Test Resume Banner** (shown conditionally when an `IN_PROGRESS` attempt exists with live remaining time).
3. Selected Examinations quick switcher (`My Exams`).
4. Preparation Progress summary (syllabus coverage, mocks taken, questions practiced).
5. Today's Targets checklist (interactive toggle directly on dashboard, linked to `/daily-targets`).
6. Recent Tests (last 5 attempts with score, accuracy, View Result/Solutions links).
7. Upcoming Scheduled Live Tests (with start time IST + reminder toggle).
8. Performance Summary KPIs (avg score %, accuracy %, avg time/question, trend delta).
9. Subject-wise Performance compact horizontal bars.
10. Weak Topics panel (lowest accuracy topics with minimum attempted threshold, direct "Drill Now" link).
11. Recommended Practice & Next Mock Test (deterministic rules based on weak topics & unattempted primary exam mocks).
12. Leaderboard Position snapshot (primary exam rank/percentile + data freshness) & unread Notifications summary.

### Validation Rules
- Honest empty states for brand-new students (zero attempts): guide them cleanly to pick exams, take a diagnostic mock, or set today's targets instead of displaying fabricated charts.

### Relevant Data Requirements
`UserProfile`, `UserExamPreference`, `TestAttempt`, `TestResult`, `StudentAnalytics`, `TopicPerformance`, `DailyTarget`, `Test`, `Leaderboard`, `Notification`.

### Acceptance Criteria
- Dashboard loads core widgets with individual skeletons/error boundaries (one slow widget never crashes the entire page).
- Marking a daily target done updates progress immediately and persists after reload.
- New students with 0 tests see clean onboarding actions and zero fake metrics.

---

## 14. Performance Analytics

### Purpose
Provide deep, longitudinal diagnostic visibility across `/analytics`, `/analytics/subjects`, and `/analytics/topics`.

### User Workflow
Student selects time range (`7D`, `30D`, `90D`, `ALL`) and exam filter, inspects trend charts, drills into subjects (`/analytics/subjects`), and isolates high-impact weak topics (`/analytics/topics`).

### Functional Requirements
- **Overview (`/analytics`):** Tests attempted, average score %, highest score %, accuracy trend line (Recharts), speed trend (sec/question), weekly & monthly activity bars, strong vs. weak area matrix (Accuracy vs. Avg Time quadrant).
- **Subject-wise (`/analytics/subjects`):** Comparative table + bar chart (attempted, correct, wrong, accuracy %, avg time, score trend vs. prior period).
- **Topic-wise (`/analytics/topics`):** Searchable, sortable table classifying topics as `STRONG` (≥75% acc, min 10 Qs), `MODERATE` (50–74%), `WEAK` (<50%, min 5 Qs), or `INSUFFICIENT_DATA`; one-click **Practice Weak Topic**.
- **Test History (`/test-history`):** Paginated, filterable ledger of all past attempts (exam, test type, date, status, score, accuracy, percentile, resume/result/solutions actions).

### Validation Rules
- Require minimum sample size (`≥5` questions for weak/strong classification) to prevent noisy 1-question false alarms.
- All analytics scoped strictly to authenticated `userId` and timezone `Asia/Kolkata` (IST) for daily/weekly buckets.

### Relevant Data Requirements
`StudentAnalytics`, `TopicPerformance`, `TestResult`, `TestSectionResult`, `TestAttempt`.

### Acceptance Criteria
- Charts render crisply on desktop and mobile with accessible tooltips and empty-state guidance.
- Clicking a topic in `/analytics/topics` routes cleanly to `/practice` pre-filtered to that topic.

---

## 15. Leaderboard and Ranking

### Purpose
Enable fair, transparent peer benchmarking per test and per exam.

### User Workflow
Student opens `/leaderboard` (or public `/rankings` for opted-in/anonymized views), toggles between Test-wise and Exam-wise views, inspects top rankers, their own pinned rank row, percentile, participant count, and tie-breaking explanation.

### Functional Requirements
- **Test-wise Leaderboard:** Ranked solely by first eligible ranked attempt (`isRanked = true`, `status = 'EVALUATED'`).
- **Exam-wise Leaderboard:** Aggregated normalized score / weighted score across qualifying tests in the exam over a defined window (e.g., last 30 days / all-time), clearly documented in UI.
- **Deterministic Tie-Breaking Rules (Displayed Transparently):**
  1. Higher `totalScore` (descending)
  2. Higher `accuracyPercent` (descending)
  3. Fewer `incorrectCount` (ascending)
  4. Lower `timeSpentSeconds` (ascending)
  5. Earlier `submittedAt` (ascending)
- **Percentile Formula:** Standard transparent formula displayed in tooltip/methodology popover:
  `percentile = ((totalParticipants - rank) / totalParticipants) * 100` *(rounded to 2 decimals; capped safely for `n = 1` / insufficient data)*.
- Redis sorted set (`ZSET`) backing with lexicographic/composite score encoding or DB-synchronized tie-break pagination; periodic rebuild worker.
- Display **Participant Count**, **Coverage Note** (e.g., "Based on RankHub students only"), and **Last Updated Timestamp**.
- Privacy protection: display `displayName` (or masked alias if student disables public leaderboard visibility in `/settings`), avatar initial/image, optional city/state only if opted in; **never** expose email or phone.

### Validation Rules
- Do not include `IN_PROGRESS`, `ABANDONED`, or `isRanked = false` re-attempts on official test leaderboards.
- If a student enables `hideFromPublicLeaderboard`, show them as `"Aspirant #XXXX"` on public `/rankings` while still showing their own rank accurately to themselves.

### Relevant Data Requirements
`Leaderboard`, `TestResult`, `TestAttempt`, `UserProfile`, Redis `ZSET` keys.

### Acceptance Criteria
- Ties resolve identically across API, Redis cache, and PostgreSQL fallback queries.
- Re-attempting a mock test never inflates participant count or overwrites a student's first ranked score.
- Every leaderboard screen visibly states participant count, tie-break rule link, and data freshness timestamp.

---

## 16. Predicted All India Rank (AIR)

### Purpose
Provide a transparent, data-grounded **estimate** of a student's likely exam standing based purely on real platform participation data—never fabricated or misleading official claims.

### User Workflow
Student opens `/predicted-rank`, selects a target exam (with sufficient completed mock attempts), and reviews their estimated rank range, percentile band, confidence indicator, sample size, methodology breakdown, and trend over recent mocks.

### Functional Requirements
- **Minimum Data Threshold (Anti-False-Precision Guard):**
  - If completed ranked attempts for the exam/pool have `< 50` unique participants OR the student has `< 2` full-length mocks in that exam, **do not display a numeric AIR**. Instead display `"Insufficient data for reliable estimate"` with exact progress bar (e.g., "32 / 50 participants • 1 / 2 mocks completed").
- **Methodology (Documented Publicly on Page):**
  - Compute student's smoothed normalized percentile across recent full-length mocks (`weighted recency mean` of eligible tests).
  - If an exam has an admin-configured reference applicant pool (`referenceApplicantPoolSize`, sourced from publicly published official exam applicant figures, clearly cited with year/source), display an **estimated rank range** (`[lowerBound, upperBound]`) rather than a misleading single integer, widening the band when sample size is small (e.g., confidence tier `LOW` for `n = 50–299`, `MEDIUM` for `n = 300–1,499`, `HIGH` for `n ≥ 1,500`).
  - If no reference pool figure is configured, show **Platform Percentile Estimate** only.
- **Mandatory Labeling:** Always display badge `"ESTIMATE — NOT AN OFFICIAL RANK"`, sample size (`n`), mocks counted, confidence level, and `computedAt` freshness timestamp.
- Recomputed asynchronously via BullMQ when new results arrive or on scheduled interval.

### Validation Rules
- Never return negative ranks or ranks exceeding `referenceApplicantPoolSize`.
- Never claim official commission/board normalization (e.g., SSC shift normalization) unless specifically labeled as an internal proxy.

### Relevant Data Requirements
`PredictedRankSnapshot`, `TestResult`, `Leaderboard`, `Exam` (`referenceApplicantPoolSize`, `referencePoolSource`).

### Acceptance Criteria
- Insufficient data state triggers cleanly without fake numbers or NaN/Infinity values.
- Sufficient data state renders rank **range** (not false single-digit certainty), sample size, confidence badge, methodology drawer, and `"Last updated"` timestamp.

---

## 17. Daily Study Planner

### Purpose
Build consistent preparation habits through structured daily goals, streaks, and missed-target review.

### User Workflow
Student visits `/daily-targets`, creates targets for today or upcoming dates (study topic, question count goal, mock test goal, revision/reading minutes), checks off or auto-completes items as activity occurs, inspects weekly consistency calendar, and reschedules missed targets.

### Functional Requirements
- Target types: `TOPIC_STUDY`, `QUESTION_PRACTICE`, `MOCK_TEST`, `PYQ_SOLVE`, `REVISION`, `CURRENT_AFFAIRS`, `CUSTOM`.
- Fields: title, optional linked exam/subject/topic/test, numeric goal value + unit (e.g., `30 questions`, `1 mock`, `45 mins`), scheduled date (IST), priority (`LOW`, `MEDIUM`, `HIGH`), status (`PENDING`, `IN_PROGRESS`, `COMPLETED`, `MISSED`, `SKIPPED`).
- Support manual completion toggle AND automatic progress sync where linked (e.g., completing 30 practice questions in a topic updates matching `QUESTION_PRACTICE` target progress).
- Weekly consistency view (7-day / 30-day completion heatmap + streak counter calculated in IST).
- Missed target drawer allowing one-click **"Move to Today"** or **"Dismiss"**.

### Validation Rules
- Title: `2–120` chars.
- Goal value (if numeric): integer `1–500`.
- Scheduled date: valid date; max 30 targets per single day to prevent abuse.

### Relevant Data Requirements
`DailyTarget`, `Exam`, `Subject`, `Topic`, `Test`, `StudentAnalytics`.

### Acceptance Criteria
- Creating, editing, completing, deleting, and rolling over missed targets persist properly and sync with the dashboard widget.
- Streak counts accurately respect `Asia/Kolkata` midnight boundaries.

---

## 18. Previous-Year Papers (PYQs)

### Purpose
Give aspirants instant access to authentic past exam papers both as interactive CBT mock tests and downloadable/viewable PDFs (when licensed/publicly sourced).

### User Workflow
Browse `/previous-year-papers`, filter by exam, year, tier/stage, shift, and language; click **Attempt Online** (routes into `/test/[testId]/instructions`) or **Download PDF** (fetches short-lived S3 presigned URL).

### Functional Requirements
- Show year, shift, date held (if known), question count, duration, language availability, online CBT flag, PDF flag, and student's prior best score (if authenticated).
- Online PYQs reuse the exact CBT Exam Engine, Evaluation, Results, and Solutions pipelines (`testType = 'PYQ'`).
- Track view/download counts safely without blocking reads.

### Validation Rules
- Filter `year` constrained to valid integer range (`1990–current year`).
- PDF URL generation rate-limited per IP/user to curb bulk scraping and S3 egress abuse.

### Relevant Data Requirements
`Test` (`testType = 'PYQ'`), `Exam`, `StudyMaterial` (linked PDF if available), `TestAttempt`.

### Acceptance Criteria
- Online PYQs open cleanly in CBT engine with accurate historical marking rules.
- PDF downloads return valid short-lived signed URLs with proper content-disposition headers.

---

## 19. Study Materials

### Purpose
Provide organized, searchable, bilingual notes, formula sheets, syllabus PDFs, revision guides, and reference documents.

### User Workflow
Browse `/study-material` (public) or `/my-study-material` (authenticated: bookmarked, recently viewed, exam-matched materials); filter by exam, subject, topic, material type (`PDF`, `NOTES`, `FORMULA_SHEET`, `CHEAT_SHEET`, `EBOOK`), and language; view inline preview or download PDF.

### Functional Requirements
- Structured detail page `/study-material/[slug]` with metadata (page count, file size, language, last updated, exam/subject tags), inline reader for markdown/HTML notes (with KaTeX), safe PDF download/preview, and Bookmark button.
- `/my-study-material` surfaces saved materials, recently opened items, and materials mapped to the student's `My Exams`.
- Rate-limited signed URL downloads via AWS S3 + Cloudflare.

### Validation Rules
- Render sanitized HTML/Markdown only; verify file MIME type metadata on seed/storage.
- Restrict private draft materials (`isPublished = false`) from public routes.

### Relevant Data Requirements
`StudyMaterial`, `Exam`, `Subject`, `Topic`, `Bookmark`.

### Acceptance Criteria
- Students can filter by exam + language + type and bookmark/unbookmark materials seamlessly.
- `/my-study-material` reflects saved items immediately and handles empty state cleanly.

---

## 20. Current Affairs

### Purpose
Help aspirants stay updated on exam-relevant national, international, economy, science, sports, awards, appointments, and government scheme news in English and Hindi.

### User Workflow
Open `/current-affairs`, browse by date/month, category tag, exam relevance, or language; read concise exam-oriented digests; take linked mini-quiz (if attached) or bookmark important entries for revision.

### Functional Requirements
- Categories: `NATIONAL`, `INTERNATIONAL`, `ECONOMY`, `POLITY`, `SCIENCE_TECH`, `DEFENCE`, `SPORTS`, `AWARDS`, `APPOINTMENTS`, `SCHEMES`, `ENVIRONMENT`, `IMPORTANT_DAYS`.
- Date-based grouping (`Today`, `Yesterday`, monthly archive selector).
- Detail view `/current-affairs/[slug]` featuring summary bullets, key exam-relevant facts, linked source reference/date, Hindi/English toggle, bookmark toggle, and optional linked practice quiz.

### Validation Rules
- Strict date validation for archive filters; published-only visibility.

### Relevant Data Requirements
`CurrentAffair`, `Bookmark`, `Exam`, `Test` (optional linked daily quiz).

### Acceptance Criteria
- Filtering by month + category + language returns accurately ordered articles with clean SEO metadata.
- Bilingual switching updates headline, summary, and body without breaking slugs.

---

## 21. Search and Filtering

### Purpose
Enable fast discovery across exams, mock tests, PYQs, study materials, current affairs, and articles from anywhere on the site.

### User Workflow
User clicks global search input (or presses `/` or `Ctrl/Cmd+K`), types a query (e.g., `"SSC CGL Reasoning"`, `"RBI 2024"`), and views grouped instant results across entity types with keyboard navigation.

### Functional Requirements
- PostgreSQL Full-Text Search (`tsvector` + GIN indexes) and trigram similarity (`pg_trgm`) for typo tolerance and English/Hindi matching (no heavy Elasticsearch needed initially — documented in ADR-008).
- Faceted filters persisted cleanly in URL query parameters (`?exam=ssc-cgl&type=FULL_LENGTH&lang=HI`) so searches are shareable, bookmarkable, and SSR-friendly.
- Active filter chips + one-click "Reset Filters".

### Validation Rules
- Debounce live search inputs (`250–300ms`).
- Clamp query length `1–100` chars; sanitize special characters; Redis-backed rate limit.

### Relevant Data Requirements
Indexed search columns across `Exam`, `Test`, `StudyMaterial`, `CurrentAffair`, `Article`, `Topic`.

### Acceptance Criteria
- Reloading or sharing a filtered URL reproduces exact results.
- Empty search results suggest spelling adjustments or clearing active filters.

---

## 22. Bookmark and Revision Features

### Purpose
Help aspirants build a personal revision library of tricky questions, formulas, PDFs, articles, and current affairs.

### User Workflow
Student clicks the Bookmark icon on a question, study material, article, or current affair; later reviews items on `/bookmarks` (all bookmarked content grouped by type) or `/saved-questions` (dedicated question revision queue with subject/topic filter, reveal-answer toggle, and "Re-practice Saved Questions").

### Functional Requirements
- Unified `Bookmark` entity supporting `QUESTION`, `STUDY_MATERIAL`, `CURRENT_AFFAIR`, `ARTICLE`, `TEST`.
- Optional personal revision note per bookmark (`≤500` chars).
- Dedicated `/saved-questions` screen supporting subject/topic filter, hide/show answer + explanation toggle, and launch into custom practice session.
- Quick unbookmark with Undo toast.

### Validation Rules
- Unique constraint on `(userId, targetType, targetId)`.
- Soft cap (e.g., 5,000 bookmarks per student) to prevent runaway storage abuse.

### Relevant Data Requirements
`Bookmark`, `Question`, `StudyMaterial`, `CurrentAffair`, `Article`.

### Acceptance Criteria
- Bookmark state stays synchronized across practice, solutions, content pages, `/bookmarks`, and `/saved-questions`.

---

## 23. Notifications

### Purpose
Keep students informed about scheduled live tests, evaluated test results, daily target reminders, and important exam announcements.

### User Workflow
Bell icon in top bar displays unread count; clicking opens compact dropdown preview or navigates to `/notifications` for full paginated inbox, filter (`All`, `Unread`, `Tests`, `Targets`, `Announcements`), mark-read, and mark-all-read actions.

### Functional Requirements
- In-app notifications stored in PostgreSQL (`Notification`) with type, title/body (localized keys or EN/HI fields), deep-link URL, `readAt`.
- Email delivery via BullMQ worker + configured email provider (SES/Resend/SMTP) gated by user preferences and env config (gracefully skipped with structured log when SMTP isn't configured in dev).
- Trigger events: `TEST_RESULT_READY`, `LIVE_TEST_REMINDER`, `DAILY_TARGET_REMINDER`, `EXAM_UPDATE`, `SYSTEM_ANNOUNCEMENT`, `WELCOME`.
- User toggles per channel/category in `/settings`.

### Validation Rules
- Deep-link URLs validated as internal relative paths only.
- Mark-read endpoints verify ownership (`notification.userId === authUser.id`).

### Relevant Data Requirements
`Notification`, `UserProfile` (notification preferences JSON/fields).

### Acceptance Criteria
- Submitting a test creates a `TEST_RESULT_READY` notification linking directly to `/test-result/[attemptId]`.
- Marking all read resets unread badge to `0` immediately and persists on reload.

---

## 24. Profile and Account Settings

### Purpose
Let students manage personal identity, study preferences, language, privacy, security, and account lifecycle.

### User Workflow
Student visits `/profile` (display info, exam summary badges, activity overview) or `/settings` (tabs: Preferences, Notifications, Privacy, Security, Data & Account).

### Functional Requirements
- **Profile (`/profile`):** Full name, display name, avatar upload (S3 presigned upload, client preview, validated MIME/size), bio/target exam summary, state/city (optional), education background (optional).
- **Preferences (`/settings`):** Default language (`EN`/`HI`), default test language, daily study goal minutes/questions, timezone fixed/displayed as IST (`Asia/Kolkata`).
- **Privacy:** Toggle `showOnPublicLeaderboard` (masks name on public `/rankings` when off).
- **Notifications:** Opt-in/out for test reminders, result emails, daily target reminders, announcements.
- **Security:** Change password (requires current password, revokes other sessions), view active sessions list & "Sign out all other devices".
- **Account:** Export personal test history (CSV/JSON) and request account deletion (soft-delete + delayed purge grace flow with confirmation).

### Validation Rules
- Avatar image: `image/jpeg`, `image/png`, or `image/webp`; max `2 MB`; stripped/sanitized filename.
- Changing password requires current password verification and strong new password matching registration rules.

### Relevant Data Requirements
`User`, `UserProfile`, `AuthSession`.

### Acceptance Criteria
- Updating default language immediately updates UI localization across the app.
- Signing out other devices invalidates other sessions without dropping the current device session.

---

## 25. Hindi and English Language Support

### Purpose
Make RankHub genuinely native for both English-medium and Hindi-medium Indian aspirants.

### User Workflow
User clicks `EN | हिं` toggle in navbar/header (or sets preference in `/settings`); UI labels, navigation, validation messages, status badges, and localized exam/question/article content switch cleanly.

### Functional Requirements
- Structured JSON message catalogs (`apps/web/src/messages/en.json`, `hi.json`) with type-safe lookup keys — **no hardcoded user-facing prose**.
- Dual-field DB modeling (`titleEn`/`titleHi`, `stemEn`/`stemHi`, `explanationEn`/`explanationHi`, etc.) with clean fallback behavior and an unobtrusive badge (`"Showing English version — Hindi coming soon"`) when a translation is absent.
- Proper `<html lang="en|hi">` attribute and Google Font `Noto Sans Devanagari` loaded cleanly with `font-display: swap`.
- Persist guest locale in cookie/localStorage; authenticated locale synced to `UserProfile.preferredLanguage`.
- Inside the CBT Engine, allow switching question language independently per question or globally without resetting selections or timer.

### Validation Rules
- CI check or unit check ensuring key parity between `en.json` and `hi.json`.

### Relevant Data Requirements
Localized columns on `ExamCategory`, `Exam`, `Subject`, `Topic`, `Question`, `QuestionOption`, `Test`, `StudyMaterial`, `Article`, `CurrentAffair`; `preferredLanguage` on `UserProfile`.

### Acceptance Criteria
- Switching between English and Hindi across Homepage, Exam Detail, Practice, and CBT Engine renders readable Devanagari text with proper line height and zero clipped characters or broken layout.

---

## 26. SEO Requirements

- Server-rendered HTML for all `(public)` routes using Next.js Metadata API (`generateMetadata`).
- Canonical URLs, Open Graph tags, Twitter cards, localized `hreflang` alternates where localized URLs/views exist.
- Dynamic `sitemap.xml` (exams, syllabus, pattern, mock tests, PYQs, articles, current affairs, study materials) and `robots.txt` disallowing `(student)` / `(exam)` / `(auth)` / `/api/`.
- Structured Data (JSON-LD): `Organization`, `WebSite` (with `SearchAction`), `BreadcrumbList`, `FAQPage` (where exam FAQs exist), `Article` / `NewsArticle` (for articles & current affairs), `Course` / `Quiz` where accurately applicable.
- Clean kebab-case slugs with 301 redirects if a published slug ever changes.
- Prevent duplicate indexing from pagination/filter parameter storms using canonical tags and `noindex, follow` on deep filter permutations.

---

## 27. Responsive Design Requirements

- **Breakpoints:** Mobile (`360px–639px`), Small Tablet (`640px–767px`), Tablet (`768px–1023px`), Laptop (`1024px–1279px`), Desktop (`1280px–1535px`), Wide (`1536px+`).
- Minimum touch target `44×44px` on mobile controls.
- Data tables (exam patterns, topic analytics, leaderboards) use responsive horizontal scroll wrappers or stacked mobile card variants.
- CBT Exam Interface adapts gracefully on mobile: sticky compact timer/progress header, single-column readable question, bottom sticky Prev / Mark / Save & Next bar, and slide-over Question Palette sheet.
- Charts (Recharts) wrapped in responsive containers with legible ticks on narrow screens.

---

## 28. Security Requirements

- **Auth & Sessions:** Argon2id password hashing; short-lived JWT (`15m`) + rotating DB-hashed refresh token (`HttpOnly`, `Secure`, `SameSite=Lax`); reuse detection revokes family.
- **Authorization:** Server-side RBAC guard + strict resource ownership check (`userId` derived strictly from token context).
- **Data Exposure Prevention:** Never serialize `passwordHash`, refresh hashes, answer keys during active tests, or private emails/phones on public rankings.
- **Input & Output Security:** Zod/class-validator strict DTO whitelisting, Prisma parameterized queries, DOMPurify HTML sanitization, strict CSP headers, X-Content-Type-Options, Referrer-Policy, Permissions-Policy.
- **CSRF & CORS:** Strict origin allowlist + Origin/Referer verification for cookie-mutating requests.
- **Abuse Controls (Free Platform Guardrails):** Redis sliding-window rate limiting on auth, contact, search, practice, answer save, submission, and S3 download endpoints; Cloudflare WAF/bot protection in production.
- **File Security:** Presigned S3 URLs with MIME/size validation and randomized keys; never accept SVG uploads for user avatars.
- **Secrets & Auditing:** Environment-based secrets only; structured security audit logs for login failures, password resets, suspicious multi-tab/expired-submit events, and rate-limit trips.

---

## 29. Scalability Requirements

- **Capacity Planning Target:** Design for **50,000+ concurrent students** (subject to real AWS compute/RDS/Redis sizing and verified k6 load testing — no unverified guarantees).
- **Edge & CDN:** Cloudflare caching public HTML/ISR pages, static JS/CSS assets, question images, and PDF metadata with safe bypass rules for authenticated sessions.
- **Stateless API Tier:** Horizontal autoscaling behind Application Load Balancer with `/health/live` and `/health/ready` checks.
- **Database Tier:** PostgreSQL with PgBouncer/RDS Proxy connection pooling, strategic composite indexes, read-replica readiness for public/analytics read workloads, and partitioned/archivable high-volume tables (`attempt_answers`, `attempt_integrity_events`) as growth requires.
- **Redis Tier:** Caching hot exam catalogs, sliding-window rate limits, revocation lists, and sorted-set leaderboards.
- **Async Tier:** BullMQ workers decoupling heavy post-submission analytics, leaderboard fan-out, Predicted AIR recalculations, expiry sweeps, and email sending.
- **Graceful Degradation:** If Redis cache fails momentarily, public reads fall back to DB gracefully; if email provider is down, BullMQ retries with exponential backoff; if Predicted AIR worker lags, UI displays last valid snapshot with its timestamp.

---

## 30. Database Requirements

Normalized PostgreSQL 16+ schema managed exclusively via Prisma migrations. Core entities include: `User`, `UserProfile`, `ExamCategory`, `Exam`, `Subject`, `Topic`, `Syllabus`, `Question`, `QuestionOption`, `QuestionTag`, `Test`, `TestSection`, `TestQuestion`, `TestAttempt`, `AttemptAnswer`, `TestResult`, `Leaderboard`, `StudentAnalytics`, `DailyTarget`, `Bookmark`, `StudyMaterial`, `Article`, `CurrentAffair`, `Notification`, `FeatureFlag` — plus supporting auth, attempt-integrity, section/topic result, and predicted-rank tables. Full ERD, column specs, indexes, constraints, and retention strategy are defined in [`docs/DATABASE_SCHEMA.md`](docs/DATABASE_SCHEMA.md).

---

## 31. API Requirements

Versioned REST API (`/api/v1/...`) built with NestJS Modular Monolith. Standardized JSON response/error envelopes, consistent HTTP status codes, idempotency support on submission endpoints, strict DTO validation, OpenAPI/Swagger documentation (auto-generated in non-production / internal docs), and Redis rate-limit headers (`X-RateLimit-*`). Full endpoint catalog is maintained in [`docs/API_DOCUMENTATION.md`](docs/API_DOCUMENTATION.md).

---

## 32. Performance Requirements

| Metric / Endpoint Class | Target | Notes |
|---|---|---|
| Public LCP (4G mobile) | < 2.5s | ISR + Cloudflare CDN + optimized fonts/images |
| Public INP | < 200ms | Lean Client Components, code-split Recharts/KaTeX |
| Public CLS | < 0.1 | Reserved aspect ratios & font fallback metrics |
| Cached Public API Reads (p95) | < 100ms | Redis + CDN |
| Standard Auth API Reads (p95) | < 250ms | Indexed queries + pooled connections |
| CBT Answer Save (p95) | < 150ms | Minimal upsert transaction, no heavy joins |
| CBT Submit Ack (p95) | < 500ms | Atomic state transition + idempotency; async heavy jobs |
| Initial JS Bundle (Public Pages) | Keep lean | Lazy load KaTeX/Recharts only where rendered |

---

## 33. Error and Empty States

Every interactive screen and widget must provide:
- **Loading State:** Layout-matched skeletons (never jarring centered blank spinners for full pages).
- **Empty State:** Friendly icon, concise plain-language explanation (localized EN/HI), and 1 primary next action (e.g., `"No tests attempted yet → Explore Mock Tests"`).
- **Error State:** Non-technical explanation, correlation/request ID for support, and explicit **Retry** button (never swallow errors silently or show raw stack traces).
- **Offline Banner (Global & CBT):** Clear indicator when browser goes offline; CBT engine visibly states answers are queued locally and auto-sync upon reconnect.
- **404 / 403 / 500 Pages:** Custom branded Next.js `not-found.tsx`, `error.tsx`, and `global-error.tsx` preserving navigation back home.
- **Graceful Degradation:** Missing Hindi translation falls back to English with badge; missing image shows fallback placeholder with alt text and report option.

---

## 34. Acceptance Criteria (Platform-Level Release Gate)

1. Unified `apps/web` serves both Public Website and Student Web App with clean route-group separation and zero Admin/Educator/Mobile UIs.
2. Completely free launch verified: no checkout, pricing, paywall, or subscription gates active.
3. End-to-end CBT exam flow passes automated unit, integration, and E2E tests covering: server timing, section locks, single/multi/numerical/passage questions, KaTeX, bilingual toggle, offline retry, refresh recovery, idempotent submit, negative marking, solution lockout during active attempt, and exact decimal score evaluation.
4. Security verification confirms student data isolation, zero answer-key leaks, CSRF/XSS/SQLi defenses, and active Redis rate limiting.
5. Honest data standards verified: no fabricated leaderboard/AIR numbers, explicit sample size, methodology, and freshness timestamps.
6. Bilingual (`en` / `hi`) dictionary parity passes with Devanagari font rendering cleanly across mobile and desktop.
7. Responsive layouts verified at `360px`, `768px`, `1280px`, and `1440px` without overflow or broken controls.
8. Documentation (`AGENTS.md`, `docs/*.md`) matches actual implemented code before marking any phase complete.

---

## 35. Development Roadmap Summary

Detailed phase breakdowns, tasks, dependencies, and exit criteria live in [`docs/DEVELOPMENT_ROADMAP.md`](docs/DEVELOPMENT_ROADMAP.md):

- **Phase 0:** Documentation & Architectural Foundation *(Current — Pending Review)*
- **Phase 1:** Monorepo & Main Web/API Foundation (Next.js + NestJS + Prisma + Auth + Homepage + Exam Discovery + Student Shell)
- **Phase 2:** Examination Preparation (Syllabus, Pattern, Question Practice, Bookmarks, PYQs, Mock Test Catalog)
- **Phase 3:** Online Exam Engine (Instructions, CBT UI, Auto-Save, Offline Sync, Server Submission & Evaluation, Results, Solutions)
- **Phase 4:** Student Intelligence (Analytics, Subject/Topic Diagnostics, Leaderboard, Predicted AIR, Daily Targets, Test History)
- **Phase 5:** Content Platform & Engagement (Study Materials, Current Affairs, Articles, Global Search, Notifications, Settings)
- **Phase 6:** Production Readiness & Scale Validation (Redis tuning, BullMQ workers, CDN/WAF, k6 Load Testing, Security Audit, Observability, Backups & DR Drill, CI/CD)
