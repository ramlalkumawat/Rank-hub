# Database Schema Specification — RankHub

> **Status:** Draft v1.0 (Phase 0 — Pending Review)  
> **Engine:** PostgreSQL 16+  
> **ORM:** Prisma ORM (`apps/api/prisma/schema.prisma`)  
> **Naming Convention:** Tables & columns in `snake_case` (PostgreSQL via `@@map` / `@map`); Prisma models & API fields in `camelCase`.  
> **Primary Keys:** UUID (`gen_random_uuid()`) for all core entities to prevent sequential ID enumeration.  
> **Score Precision:** `DECIMAL(8, 2)` — never `FLOAT`/`DOUBLE` for marks, negative marking, or percentiles.

---

## 1. Entity Relationship Overview

```mermaid
erDiagram
    USER ||--|| USER_PROFILE : has
    USER ||--o{ AUTH_SESSION : owns
    USER ||--o{ VERIFICATION_TOKEN : receives
    USER ||--o{ USER_EXAM_PREFERENCE : selects
    USER ||--o{ TEST_ATTEMPT : takes
    USER ||--o{ DAILY_TARGET : plans
    USER ||--o{ BOOKMARK : saves
    USER ||--o{ NOTIFICATION : gets
    USER ||--o{ STUDENT_ANALYTICS : tracks
    USER ||--o{ TOPIC_PERFORMANCE : measures

    EXAM_CATEGORY ||--o{ EXAM : groups
    EXAM ||--o{ SYLLABUS : defines
    EXAM ||--o{ TEST : offers
    EXAM ||--o{ STUDY_MATERIAL : tags
    EXAM ||--o{ CURRENT_AFFAIR : tags
    EXAM ||--o{ PREDICTED_RANK_SNAPSHOT : estimates

    SUBJECT ||--o{ TOPIC : contains
    SYLLABUS ||--o{ SUBJECT : references

    QUESTION ||--o{ QUESTION_OPTION : has
    QUESTION ||--o{ QUESTION_TAG_MAPPING : labeled
    QUESTION_TAG ||--o{ QUESTION_TAG_MAPPING : maps
    SUBJECT ||--o{ QUESTION : categorizes
    TOPIC ||--o{ QUESTION : categorizes

    TEST ||--o{ TEST_SECTION : divides
    TEST_SECTION ||--o{ TEST_QUESTION : orders
    QUESTION ||--o{ TEST_QUESTION : included_in

    TEST ||--o{ TEST_ATTEMPT : attempted_via
    TEST_ATTEMPT ||--o{ ATTEMPT_ANSWER : stores
    TEST_ATTEMPT ||--o{ ATTEMPT_INTEGRITY_EVENT : logs
    TEST_ATTEMPT ||--o| TEST_RESULT : produces
    TEST_RESULT ||--o{ TEST_SECTION_RESULT : breaks_down
    TEST ||--o{ LEADERBOARD : ranks
```

---

## 2. Enums

```prisma
enum UserRole {
  STUDENT
  CONTENT_EDITOR   // Reserved for future CLI/seed workflows; no portal UI built
  ADMIN            // Reserved for future ops; no admin panel UI built
}

enum UserStatus {
  ACTIVE
  SUSPENDED
  PENDING_DELETION
}

enum Language {
  EN
  HI
}

enum VerificationTokenType {
  EMAIL_VERIFY
  PASSWORD_RESET
}

enum QuestionType {
  SINGLE_CHOICE
  MULTI_CHOICE
  NUMERICAL
  PASSAGE_BASED
}

enum Difficulty {
  EASY
  MEDIUM
  HARD
}

enum TestType {
  FULL_LENGTH
  SECTIONAL
  SUBJECT
  TOPIC
  PYQ
  PRACTICE
  LIVE_SCHEDULED
}

enum TestStatus {
  DRAFT
  SCHEDULED
  PUBLISHED
  ARCHIVED
}

enum AttemptStatus {
  IN_PROGRESS
  SUBMITTED       // Locked; awaiting/running evaluation
  EVALUATED
  ABANDONED
}

enum PaletteStatus {
  NOT_VISITED
  NOT_ANSWERED
  ANSWERED
  MARKED_REVIEW
  ANSWERED_MARKED_REVIEW
}

enum TargetType {
  TOPIC_STUDY
  QUESTION_PRACTICE
  MOCK_TEST
  PYQ_SOLVE
  REVISION
  CURRENT_AFFAIRS
  CUSTOM
}

enum TargetStatus {
  PENDING
  IN_PROGRESS
  COMPLETED
  MISSED
  SKIPPED
}

enum TargetPriority {
  LOW
  MEDIUM
  HIGH
}

enum BookmarkTargetType {
  QUESTION
  STUDY_MATERIAL
  CURRENT_AFFAIR
  ARTICLE
  TEST
}

enum MaterialType {
  PDF
  NOTES
  FORMULA_SHEET
  CHEAT_SHEET
  EBOOK
}

enum NotificationType {
  TEST_RESULT_READY
  LIVE_TEST_REMINDER
  DAILY_TARGET_REMINDER
  EXAM_UPDATE
  SYSTEM_ANNOUNCEMENT
  WELCOME
}

enum ConfidenceTier {
  INSUFFICIENT
  LOW
  MEDIUM
  HIGH
}
```

---

## 3. Core Tables & Field Specifications

### 3.1 Identity, Auth & Preferences

#### `users` (`User`)
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `UUID` | PK, default `gen_random_uuid()` |
| `email` | `VARCHAR(255)` | UNIQUE, NOT NULL (stored lowercase trimmed) |
| `password_hash` | `TEXT` | NOT NULL (Argon2id) |
| `role` | `UserRole` | NOT NULL, default `STUDENT` |
| `status` | `UserStatus` | NOT NULL, default `ACTIVE` |
| `email_verified_at` | `TIMESTAMPTZ` | NULL |
| `last_login_at` | `TIMESTAMPTZ` | NULL |
| `created_at` | `TIMESTAMPTZ` | NOT NULL, default `now()` |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL |
| `deleted_at` | `TIMESTAMPTZ` | NULL (soft delete / deletion grace) |

#### `user_profiles` (`UserProfile`)
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `UUID` | PK |
| `user_id` | `UUID` | UNIQUE FK → `users.id` ON DELETE CASCADE |
| `full_name` | `VARCHAR(100)` | NOT NULL |
| `display_name` | `VARCHAR(60)` | NOT NULL |
| `avatar_key` | `TEXT` | NULL (S3 object key, never raw local path) |
| `bio` | `VARCHAR(300)` | NULL |
| `state` | `VARCHAR(60)` | NULL |
| `city` | `VARCHAR(60)` | NULL |
| `preferred_language` | `Language` | NOT NULL, default `EN` |
| `preferred_test_language` | `Language` | NOT NULL, default `EN` |
| `daily_goal_minutes` | `INT` | NOT NULL, default `120` |
| `daily_goal_questions` | `INT` | NOT NULL, default `30` |
| `show_on_public_leaderboard` | `BOOLEAN` | NOT NULL, default `true` |
| `notification_prefs` | `JSONB` | NOT NULL, default `{ emailResult: true, emailReminder: true, inApp: true }` |
| `onboarding_completed_at` | `TIMESTAMPTZ` | NULL |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | NOT NULL |

#### `auth_sessions` (`AuthSession`) — *Supporting Auth Table*
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `UUID` | PK |
| `user_id` | `UUID` | FK → `users.id` ON DELETE CASCADE |
| `token_family_id` | `UUID` | NOT NULL (revoked together on token reuse) |
| `refresh_token_hash` | `CHAR(64)` | UNIQUE, NOT NULL (SHA-256) |
| `user_agent` | `VARCHAR(255)` | NULL |
| `ip_address` | `VARCHAR(64)` | NULL |
| `expires_at` | `TIMESTAMPTZ` | NOT NULL |
| `revoked_at` | `TIMESTAMPTZ` | NULL |
| `created_at` | `TIMESTAMPTZ` | NOT NULL |
*Indexes:* `(user_id, revoked_at)`, `(token_family_id)`, `(expires_at)`.

#### `verification_tokens` (`VerificationToken`) — *Supporting Auth Table*
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `UUID` | PK |
| `user_id` | `UUID` | FK → `users.id` ON DELETE CASCADE |
| `type` | `VerificationTokenType` | NOT NULL |
| `token_hash` | `CHAR(64)` | UNIQUE, NOT NULL (SHA-256) |
| `expires_at` | `TIMESTAMPTZ` | NOT NULL |
| `consumed_at` | `TIMESTAMPTZ` | NULL |
| `created_at` | `TIMESTAMPTZ` | NOT NULL |

#### `user_exam_preferences` (`UserExamPreference`) — *Supporting Student Table*
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `UUID` | PK |
| `user_id` | `UUID` | FK → `users.id` ON DELETE CASCADE |
| `exam_id` | `UUID` | FK → `exams.id` ON DELETE CASCADE |
| `is_primary` | `BOOLEAN` | NOT NULL, default `false` |
| `target_exam_date` | `DATE` | NULL |
| `created_at` | `TIMESTAMPTZ` | NOT NULL |
*Constraints:* UNIQUE `(user_id, exam_id)`. Partial unique index: at most one `is_primary = true` per `user_id`.

---

### 3.2 Examination Taxonomy & Syllabus

#### `exam_categories` (`ExamCategory`)
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `UUID` | PK |
| `slug` | `VARCHAR(60)` | UNIQUE, NOT NULL (e.g., `ssc`, `banking`, `railway`) |
| `name_en` | `VARCHAR(100)` | NOT NULL |
| `name_hi` | `VARCHAR(100)` | NULL |
| `description_en` | `TEXT` | NULL |
| `description_hi` | `TEXT` | NULL |
| `icon_name` | `VARCHAR(40)` | NULL |
| `display_order` | `INT` | NOT NULL, default `0` |
| `is_active` | `BOOLEAN` | NOT NULL, default `true` |

#### `exams` (`Exam`)
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `UUID` | PK |
| `category_id` | `UUID` | FK → `exam_categories.id` |
| `slug` | `VARCHAR(100)` | UNIQUE, NOT NULL (e.g., `ssc-cgl`) |
| `short_name` | `VARCHAR(40)` | NOT NULL (e.g., `SSC CGL`) |
| `name_en` | `VARCHAR(160)` | NOT NULL |
| `name_hi` | `VARCHAR(160)` | NULL |
| `conducting_body` | `VARCHAR(160)` | NULL (e.g., Staff Selection Commission) |
| `description_en` / `description_hi` | `TEXT` | NULL |
| `eligibility_en` / `eligibility_hi` | `TEXT` | NULL |
| `pattern_summary` | `JSONB` | Structured tiers/stages, marking, duration |
| `key_dates` | `JSONB` | Notification, exam window, `lastVerifiedAt` |
| `reference_applicant_pool_size` | `INT` | NULL (for Predicted AIR band; requires source) |
| `reference_pool_source` | `VARCHAR(200)` | NULL (e.g., official commission report year) |
| `is_popular` | `BOOLEAN` | NOT NULL, default `false` |
| `is_active` | `BOOLEAN` | NOT NULL, default `true` |
| `seo_title` / `seo_description` | `VARCHAR` | NULL |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | NOT NULL |
*Indexes:* `(category_id, is_active)`, `(is_popular, is_active)`, GIN trigram index on `(name_en, short_name)`.

#### `subjects` (`Subject`)
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `UUID` | PK |
| `slug` | `VARCHAR(100)` | UNIQUE, NOT NULL |
| `name_en` | `VARCHAR(120)` | NOT NULL |
| `name_hi` | `VARCHAR(120)` | NULL |
| `description_en` / `description_hi` | `TEXT` | NULL |
| `display_order` | `INT` | NOT NULL, default `0` |

#### `topics` (`Topic`)
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `UUID` | PK |
| `subject_id` | `UUID` | FK → `subjects.id` |
| `parent_topic_id` | `UUID` | NULL FK → `topics.id` (for subtopics) |
| `slug` | `VARCHAR(120)` | NOT NULL |
| `name_en` | `VARCHAR(160)` | NOT NULL |
| `name_hi` | `VARCHAR(160)` | NULL |
| `display_order` | `INT` | NOT NULL, default `0` |
*Constraints:* UNIQUE `(subject_id, slug)`.

#### `syllabi` (`Syllabus`)
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `UUID` | PK |
| `exam_id` | `UUID` | FK → `exams.id` ON DELETE CASCADE |
| `stage_name_en` | `VARCHAR(100)` | NOT NULL (e.g., `Tier 1`, `Prelims`) |
| `stage_name_hi` | `VARCHAR(100)` | NULL |
| `subject_id` | `UUID` | FK → `subjects.id` |
| `topic_id` | `UUID` | NULL FK → `topics.id` |
| `subtopics_json` | `JSONB` | Optional checklist items EN/HI |
| `weightage_note` | `VARCHAR(80)` | NULL (e.g., `"2–3 questions expected"`) |
| `display_order` | `INT` | NOT NULL, default `0` |
| `version_year` | `INT` | NOT NULL, default `2026` |
*Indexes:* `(exam_id, stage_name_en, display_order)`, `(subject_id, topic_id)`.

---

### 3.3 Question Bank

#### `questions` (`Question`)
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `UUID` | PK |
| `parent_passage_id` | `UUID` | NULL FK → `questions.id` (shared comprehension passage) |
| `exam_id` | `UUID` | NULL FK → `exams.id` (primary exam attribution) |
| `subject_id` | `UUID` | FK → `subjects.id` |
| `topic_id` | `UUID` | FK → `topics.id` |
| `type` | `QuestionType` | NOT NULL |
| `difficulty` | `Difficulty` | NOT NULL, default `MEDIUM` |
| `stem_en` | `TEXT` | NOT NULL (sanitized markdown/HTML + KaTeX delimiters) |
| `stem_hi` | `TEXT` | NULL |
| `passage_en` / `passage_hi` | `TEXT` | NULL (populated on passage parent row) |
| `image_key` | `TEXT` | NULL (S3 object key for diagram/figure) |
| `numerical_answer` | `DECIMAL(14, 4)` | NULL (**NEVER** exposed during active exam) |
| `numerical_tolerance` | `DECIMAL(10, 4)` | NULL, default `0` |
| `explanation_en` | `TEXT` | NULL (**NEVER** exposed during active exam) |
| `explanation_hi` | `TEXT` | NULL |
| `is_pyq` | `BOOLEAN` | NOT NULL, default `false` |
| `pyq_year` | `INT` | NULL |
| `pyq_shift` | `VARCHAR(80)` | NULL |
| `is_public_sample` | `BOOLEAN` | NOT NULL, default `false` (guest preview subset) |
| `is_active` | `BOOLEAN` | NOT NULL, default `true` |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | NOT NULL |
*Indexes:* `(subject_id, topic_id, difficulty, is_active)`, `(exam_id, is_pyq, pyq_year)`, `(parent_passage_id)`, `(is_public_sample, is_active)`.

#### `question_options` (`QuestionOption`)
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `UUID` | PK |
| `question_id` | `UUID` | FK → `questions.id` ON DELETE CASCADE |
| `label` | `VARCHAR(8)` | NOT NULL (`A`, `B`, `C`, `D`, `E`) |
| `text_en` | `TEXT` | NOT NULL |
| `text_hi` | `TEXT` | NULL |
| `image_key` | `TEXT` | NULL |
| `is_correct` | `BOOLEAN` | NOT NULL (**NEVER** selected in active exam DTO) |
| `display_order` | `INT` | NOT NULL |
*Indexes:* `(question_id, display_order)`.

#### `question_tags` (`QuestionTag`) & `question_tag_mappings` (`QuestionTagMapping`)
- `question_tags`: `id` (UUID PK), `slug` (UNIQUE), `name_en`, `name_hi`.
- `question_tag_mappings`: composite PK `(question_id, tag_id)`.

#### `practice_responses` (`PracticeResponse`) — *Supporting Practice History Table*
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `UUID` | PK |
| `user_id` | `UUID` | FK → `users.id` ON DELETE CASCADE |
| `question_id` | `UUID` | FK → `questions.id` |
| `selected_option_ids` | `UUID[]` | default `{}` |
| `numerical_response` | `DECIMAL(14, 4)` | NULL |
| `is_correct` | `BOOLEAN` | NOT NULL |
| `time_spent_seconds` | `INT` | NOT NULL, default `0` |
| `answered_at` | `TIMESTAMPTZ` | NOT NULL, default `now()` |
*Indexes:* `(user_id, question_id, answered_at DESC)`, `(user_id, is_correct)`.

#### `question_reports` (`QuestionReport`) — *Supporting Quality Feedback Table*
- `id` (UUID PK), `user_id` (FK), `question_id` (FK), `reason` (VARCHAR: `TYPO`, `WRONG_ANSWER`, `TRANSLATION`, `IMAGE_BROKEN`, `OTHER`), `note` (VARCHAR 500), `status` (`OPEN` / `REVIEWED`), `created_at`.

---

### 3.4 Tests, Sections & Attempts (CBT Engine)

#### `tests` (`Test`)
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `UUID` | PK |
| `exam_id` | `UUID` | FK → `exams.id` |
| `slug` | `VARCHAR(140)` | UNIQUE, NOT NULL |
| `title_en` | `VARCHAR(200)` | NOT NULL |
| `title_hi` | `VARCHAR(200)` | NULL |
| `description_en` / `description_hi` | `TEXT` | NULL |
| `instructions_en` / `instructions_hi` | `TEXT` | NULL |
| `type` | `TestType` | NOT NULL |
| `status` | `TestStatus` | NOT NULL, default `DRAFT` |
| `difficulty` | `Difficulty` | NOT NULL, default `MEDIUM` |
| `total_questions` | `INT` | NOT NULL |
| `total_marks` | `DECIMAL(8, 2)` | NOT NULL |
| `duration_seconds` | `INT` | NOT NULL |
| `has_sectional_timing` | `BOOLEAN` | NOT NULL, default `false` |
| `evaluate_marked_answered` | `BOOLEAN` | NOT NULL, default `true` |
| `allow_free_section_switch` | `BOOLEAN` | NOT NULL, default `true` |
| `partial_multi_correct` | `BOOLEAN` | NOT NULL, default `false` |
| `languages_available` | `Language[]` | NOT NULL, default `{EN}` |
| `pyq_year` / `pyq_shift` | `INT` / `VARCHAR(80)` | NULL |
| `pdf_material_id` | `UUID` | NULL FK → `study_materials.id` |
| `starts_at` / `ends_at` | `TIMESTAMPTZ` | NULL (for `LIVE_SCHEDULED`) |
| `solutions_release_at` | `TIMESTAMPTZ` | NULL (optional embargo until live window ends) |
| `content_version` | `INT` | NOT NULL, default `1` (Redis snapshot cache key) |
| `is_featured` | `BOOLEAN` | NOT NULL, default `false` |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | NOT NULL |
*Indexes:* `(exam_id, type, status, starts_at)`, `(status, is_featured)`, `(type, pyq_year)`.

#### `test_sections` (`TestSection`)
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `UUID` | PK |
| `test_id` | `UUID` | FK → `tests.id` ON DELETE CASCADE |
| `subject_id` | `UUID` | NULL FK → `subjects.id` |
| `title_en` | `VARCHAR(140)` | NOT NULL |
| `title_hi` | `VARCHAR(140)` | NULL |
| `display_order` | `INT` | NOT NULL |
| `duration_seconds` | `INT` | NULL (required if `test.has_sectional_timing = true`) |
| `question_count` | `INT` | NOT NULL |
| `max_marks` | `DECIMAL(8, 2)` | NOT NULL |
*Constraints:* UNIQUE `(test_id, display_order)`.

#### `test_questions` (`TestQuestion`)
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `UUID` | PK |
| `test_id` | `UUID` | FK → `tests.id` ON DELETE CASCADE |
| `section_id` | `UUID` | FK → `test_sections.id` ON DELETE CASCADE |
| `question_id` | `UUID` | FK → `questions.id` |
| `display_order` | `INT` | NOT NULL |
| `marks_positive` | `DECIMAL(6, 2)` | NOT NULL (e.g., `2.00`) |
| `marks_negative` | `DECIMAL(6, 2)` | NOT NULL, default `0.00` (e.g., `0.50`, stored positive magnitude) |
*Constraints:* UNIQUE `(test_id, question_id)`, UNIQUE `(section_id, display_order)`.

#### `test_attempts` (`TestAttempt`)
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `UUID` | PK |
| `user_id` | `UUID` | FK → `users.id` |
| `test_id` | `UUID` | FK → `tests.id` |
| `attempt_number` | `INT` | NOT NULL, default `1` |
| `is_ranked` | `BOOLEAN` | NOT NULL, default `true` (`false` for re-attempts on ranked tests) |
| `status` | `AttemptStatus` | NOT NULL, default `IN_PROGRESS` |
| `selected_language` | `Language` | NOT NULL, default `EN` |
| `active_section_id` | `UUID` | NULL FK → `test_sections.id` |
| `section_started_at` | `TIMESTAMPTZ` | NULL |
| `section_expires_at` | `TIMESTAMPTZ` | NULL |
| `started_at` | `TIMESTAMPTZ` | NOT NULL, default `now()` |
| `expires_at` | `TIMESTAMPTZ` | NOT NULL (`startedAt + durationSeconds`) |
| `submitted_at` | `TIMESTAMPTZ` | NULL |
| `evaluated_at` | `TIMESTAMPTZ` | NULL |
| `auto_submitted` | `BOOLEAN` | NOT NULL, default `false` |
| `time_spent_seconds` | `INT` | NOT NULL, default `0` |
| `submit_idempotency_key` | `VARCHAR(80)` | NULL, UNIQUE per attempt |
| `test_content_version` | `INT` | NOT NULL (tracks exact question set attempted) |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | NOT NULL |
*Indexes:* `(user_id, test_id, attempt_number)`, `(user_id, status, started_at DESC)`, `(status, expires_at)` (expiry sweep worker), partial unique `(user_id, test_id) WHERE status = 'IN_PROGRESS'` (prevents duplicate concurrent active attempts!).

#### `attempt_answers` (`AttemptAnswer`)
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `UUID` | PK |
| `attempt_id` | `UUID` | FK → `test_attempts.id` ON DELETE CASCADE |
| `question_id` | `UUID` | FK → `questions.id` |
| `section_id` | `UUID` | FK → `test_sections.id` |
| `selected_option_ids` | `UUID[]` | NOT NULL, default `{}` |
| `numerical_response` | `DECIMAL(14, 4)` | NULL |
| `palette_status` | `PaletteStatus` | NOT NULL, default `NOT_VISITED` |
| `time_spent_seconds` | `INT` | NOT NULL, default `0` |
| `client_seq` | `BIGINT` | NOT NULL, default `0` (prevents stale out-of-order overwrite) |
| `saved_at` | `TIMESTAMPTZ` | NOT NULL, default `now()` |
*Constraints:* UNIQUE `(attempt_id, question_id)`.  
*Scale Note:* Partition by `RANGE (saved_at)` or `HASH (attempt_id)` once row volume crosses tens of millions.

#### `attempt_integrity_events` (`AttemptIntegrityEvent`) — *Neutral Audit Telemetry*
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `UUID` | PK |
| `attempt_id` | `UUID` | FK → `test_attempts.id` ON DELETE CASCADE |
| `event_type` | `VARCHAR(40)` | `TAB_HIDDEN`, `WINDOW_BLUR`, `FULLSCREEN_EXIT`, `MULTI_TAB_DETECTED`, `NETWORK_OFFLINE`, `RECONNECTED` |
| `metadata` | `JSONB` | NULL |
| `occurred_at` | `TIMESTAMPTZ` | NOT NULL, default `now()` |
*Indexes:* `(attempt_id, occurred_at)`.

---

### 3.5 Results, Analytics, Leaderboards & Predicted AIR

#### `test_results` (`TestResult`)
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `UUID` | PK |
| `attempt_id` | `UUID` | UNIQUE FK → `test_attempts.id` ON DELETE CASCADE |
| `user_id` | `UUID` | FK → `users.id` |
| `test_id` | `UUID` | FK → `tests.id` |
| `exam_id` | `UUID` | FK → `exams.id` |
| `is_ranked` | `BOOLEAN` | NOT NULL |
| `total_score` | `DECIMAL(8, 2)` | NOT NULL (can be negative!) |
| `max_marks` | `DECIMAL(8, 2)` | NOT NULL |
| `correct_count` | `INT` | NOT NULL |
| `incorrect_count` | `INT` | NOT NULL |
| `unattempted_count` | `INT` | NOT NULL |
| `accuracy_percent` | `DECIMAL(5, 2)` | NOT NULL |
| `time_spent_seconds` | `INT` | NOT NULL |
| `cached_rank` | `INT` | NULL (updated asynchronously by leaderboard worker) |
| `cached_percentile` | `DECIMAL(5, 2)` | NULL |
| `total_participants_snapshot` | `INT` | NULL |
| `rank_updated_at` | `TIMESTAMPTZ` | NULL |
| `evaluated_at` | `TIMESTAMPTZ` | NOT NULL |
*Indexes:* `(user_id, evaluated_at DESC)`, `(test_id, is_ranked, total_score DESC, accuracy_percent DESC, incorrect_count ASC, time_spent_seconds ASC, evaluated_at ASC)`, `(exam_id, user_id, evaluated_at DESC)`.

#### `test_section_results` (`TestSectionResult`) — *Supporting Breakdown Table*
- `id` (UUID PK), `result_id` (FK → `test_results.id`), `section_id` (FK), `score` (`DECIMAL(8,2)`), `max_marks`, `correct_count`, `incorrect_count`, `unattempted_count`, `accuracy_percent`, `time_spent_seconds`. UNIQUE `(result_id, section_id)`.

#### `leaderboards` (`Leaderboard`)
Materialized durable snapshot synchronized with Redis `ZSET` (`lb:test:{testId}`, `lb:exam:{examId}:{window}`).
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `UUID` | PK |
| `scope` | `VARCHAR(16)` | `TEST` or `EXAM` |
| `test_id` | `UUID` | NULL FK → `tests.id` |
| `exam_id` | `UUID` | FK → `exams.id` |
| `window_key` | `VARCHAR(24)` | NOT NULL (`ALL_TIME`, `LAST_30D`) |
| `user_id` | `UUID` | FK → `users.id` |
| `attempt_id` | `UUID` | NULL FK → `test_attempts.id` |
| `rank` | `INT` | NOT NULL |
| `score` | `DECIMAL(8, 2)` | NOT NULL |
| `accuracy_percent` | `DECIMAL(5, 2)` | NOT NULL |
| `incorrect_count` | `INT` | NOT NULL |
| `time_spent_seconds` | `INT` | NOT NULL |
| `percentile` | `DECIMAL(5, 2)` | NOT NULL |
| `participant_count` | `INT` | NOT NULL |
| `refreshed_at` | `TIMESTAMPTZ` | NOT NULL |
*Indexes:* UNIQUE `(scope, test_id, exam_id, window_key, user_id)` *(handled with explicit non-null sentinel or partial uniques in migration)*; `(test_id, window_key, rank)`; `(exam_id, window_key, rank)`.

#### `student_analytics` (`StudentAnalytics`)
Pre-aggregated per `(user_id, exam_id)` (where `exam_id` NULL = overall rollup across all exams via separate partial unique index).
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `UUID` | PK |
| `user_id` | `UUID` | FK → `users.id` ON DELETE CASCADE |
| `exam_id` | `UUID` | NULL FK → `exams.id` |
| `tests_attempted` | `INT` | NOT NULL, default `0` |
| `questions_practiced` | `INT` | NOT NULL, default `0` |
| `avg_score_percent` | `DECIMAL(5, 2)` | NOT NULL, default `0` |
| `highest_score_percent` | `DECIMAL(5, 2)` | NOT NULL, default `0` |
| `avg_accuracy_percent` | `DECIMAL(5, 2)` | NOT NULL, default `0` |
| `avg_time_per_question_sec` | `DECIMAL(6, 2)` | NOT NULL, default `0` |
| `current_streak_days` | `INT` | NOT NULL, default `0` |
| `longest_streak_days` | `INT` | NOT NULL, default `0` |
| `last_active_date` | `DATE` | NULL (IST) |
| `weekly_trend_json` | `JSONB` | Last 12 weeks summary |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL |

#### `topic_performances` (`TopicPerformance`) — *Supporting Weak/Strong Topic Table*
- `id` (UUID PK), `user_id` (FK), `exam_id` (NULL FK), `subject_id` (FK), `topic_id` (FK), `attempted_count`, `correct_count`, `incorrect_count`, `accuracy_percent`, `avg_time_seconds`, `status` (`STRONG` | `MODERATE` | `WEAK` | `INSUFFICIENT_DATA`), `updated_at`.
- UNIQUE `(user_id, topic_id, exam_id)` (with partial unique for `exam_id IS NULL`).

#### `predicted_rank_snapshots` (`PredictedRankSnapshot`) — *Supporting AIR Estimate Table*
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `UUID` | PK |
| `user_id` | `UUID` | FK → `users.id` ON DELETE CASCADE |
| `exam_id` | `UUID` | FK → `exams.id` |
| `sample_size` | `INT` | NOT NULL (unique ranked participants) |
| `user_mocks_counted` | `INT` | NOT NULL |
| `estimated_percentile` | `DECIMAL(5, 2)` | NULL (NULL when insufficient data) |
| `percentile_low` / `percentile_high` | `DECIMAL(5, 2)` | NULL |
| `estimated_rank_low` / `estimated_rank_high` | `INT` | NULL (NULL if no reference applicant pool) |
| `reference_pool_size` | `INT` | NULL |
| `confidence_tier` | `ConfidenceTier` | NOT NULL |
| `methodology_version` | `VARCHAR(20)` | NOT NULL (e.g., `v1.0-weighted-recency`) |
| `computed_at` | `TIMESTAMPTZ` | NOT NULL |
*Indexes:* `(user_id, exam_id, computed_at DESC)`.

---

### 3.6 Planner, Bookmarks & Content Hub

#### `daily_targets` (`DailyTarget`)
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `UUID` | PK |
| `user_id` | `UUID` | FK → `users.id` ON DELETE CASCADE |
| `exam_id` | `UUID` | NULL FK → `exams.id` |
| `subject_id` | `UUID` | NULL FK → `subjects.id` |
| `topic_id` | `UUID` | NULL FK → `topics.id` |
| `test_id` | `UUID` | NULL FK → `tests.id` |
| `type` | `TargetType` | NOT NULL |
| `title` | `VARCHAR(140)` | NOT NULL |
| `goal_value` | `INT` | NULL (e.g., `30`) |
| `completed_value` | `INT` | NOT NULL, default `0` |
| `unit` | `VARCHAR(24)` | NULL (`questions`, `minutes`, `mocks`, `pages`) |
| `target_date` | `DATE` | NOT NULL (IST date) |
| `priority` | `TargetPriority` | NOT NULL, default `MEDIUM` |
| `status` | `TargetStatus` | NOT NULL, default `PENDING` |
| `completed_at` | `TIMESTAMPTZ` | NULL |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | NOT NULL |
*Indexes:* `(user_id, target_date, status)`.

#### `bookmarks` (`Bookmark`)
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `UUID` | PK |
| `user_id` | `UUID` | FK → `users.id` ON DELETE CASCADE |
| `target_type` | `BookmarkTargetType` | NOT NULL |
| `target_id` | `UUID` | NOT NULL |
| `note` | `VARCHAR(500)` | NULL |
| `created_at` | `TIMESTAMPTZ` | NOT NULL |
*Constraints:* UNIQUE `(user_id, target_type, target_id)`. Index `(user_id, target_type, created_at DESC)`.

#### `study_materials` (`StudyMaterial`)
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `UUID` | PK |
| `slug` | `VARCHAR(140)` | UNIQUE, NOT NULL |
| `exam_id` | `UUID` | NULL FK → `exams.id` |
| `subject_id` | `UUID` | NULL FK → `subjects.id` |
| `topic_id` | `UUID` | NULL FK → `topics.id` |
| `type` | `MaterialType` | NOT NULL |
| `title_en` / `title_hi` | `VARCHAR(200)` | NOT NULL / NULL |
| `summary_en` / `summary_hi` | `TEXT` | NULL |
| `body_en` / `body_hi` | `TEXT` | NULL (for inline `NOTES`) |
| `file_key` | `TEXT` | NULL (S3 object key for PDF/EBOOK) |
| `file_size_bytes` | `BIGINT` | NULL |
| `page_count` | `INT` | NULL |
| `language` | `Language` | NOT NULL, default `EN` |
| `download_count` | `INT` | NOT NULL, default `0` |
| `is_published` | `BOOLEAN` | NOT NULL, default `false` |
| `published_at` | `TIMESTAMPTZ` | NULL |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | NOT NULL |
*Indexes:* `(exam_id, type, is_published, published_at DESC)`, `(subject_id, topic_id)`.

#### `articles` (`Article`)
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `UUID` | PK |
| `slug` | `VARCHAR(160)` | UNIQUE, NOT NULL |
| `exam_id` | `UUID` | NULL FK → `exams.id` |
| `category` | `VARCHAR(60)` | NOT NULL (`STRATEGY`, `NOTIFICATION_GUIDE`, `SUBJECT_TIPS`, `SYLLABUS_BREAKDOWN`) |
| `title_en` / `title_hi` | `VARCHAR(220)` | NOT NULL / NULL |
| `excerpt_en` / `excerpt_hi` | `TEXT` | NULL |
| `body_en` / `body_hi` | `TEXT` | NOT NULL / NULL (sanitized markdown/HTML) |
| `cover_image_key` | `TEXT` | NULL |
| `read_time_minutes` | `INT` | NOT NULL, default `5` |
| `is_published` | `BOOLEAN` | NOT NULL, default `false` |
| `published_at` | `TIMESTAMPTZ` | NULL |
| `seo_title` / `seo_description` | `VARCHAR` | NULL |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | NOT NULL |

#### `current_affairs` (`CurrentAffair`)
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `UUID` | PK |
| `slug` | `VARCHAR(160)` | UNIQUE, NOT NULL |
| `category` | `VARCHAR(40)` | NOT NULL (`NATIONAL`, `ECONOMY`, `POLITY`, `SCIENCE_TECH`, etc.) |
| `event_date` | `DATE` | NOT NULL |
| `title_en` / `title_hi` | `VARCHAR(220)` | NOT NULL / NULL |
| `summary_en` / `summary_hi` | `TEXT` | NOT NULL / NULL (bullet key facts) |
| `body_en` / `body_hi` | `TEXT` | NULL |
| `source_reference` | `VARCHAR(200)` | NULL |
| `linked_test_id` | `UUID` | NULL FK → `tests.id` (optional daily quiz) |
| `relevant_exam_ids` | `UUID[]` | NOT NULL, default `{}` |
| `is_published` | `BOOLEAN` | NOT NULL, default `false` |
| `published_at` | `TIMESTAMPTZ` | NULL |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | NOT NULL |
*Indexes:* `(is_published, event_date DESC, category)`.

---

### 3.7 Notifications & Feature Flags

#### `notifications` (`Notification`)
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `UUID` | PK |
| `user_id` | `UUID` | FK → `users.id` ON DELETE CASCADE |
| `type` | `NotificationType` | NOT NULL |
| `title_en` / `title_hi` | `VARCHAR(160)` | NOT NULL / NULL |
| `body_en` / `body_hi` | `VARCHAR(400)` | NOT NULL / NULL |
| `action_url` | `VARCHAR(255)` | NULL (validated relative path only) |
| `read_at` | `TIMESTAMPTZ` | NULL |
| `created_at` | `TIMESTAMPTZ` | NOT NULL |
*Indexes:* `(user_id, read_at, created_at DESC)`.

#### `feature_flags` (`FeatureFlag`)
| Column | Type | Constraints / Notes |
|---|---|---|
| `id` | `UUID` | PK |
| `key` | `VARCHAR(80)` | UNIQUE, NOT NULL (e.g., `PAYMENTS_ENABLED`, `EVALUATION_ASYNC_MODE`, `PREDICTED_AIR_ENABLED`) |
| `is_enabled` | `BOOLEAN` | NOT NULL, default `false` |
| `description` | `VARCHAR(300)` | NULL |
| `config` | `JSONB` | NULL (thresholds, rollout %) |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL |

Initial seeded flags (Free Launch Policy):
- `PAYMENTS_ENABLED = false`
- `SUBSCRIPTIONS_ENABLED = false`
- `PREMIUM_CONTENT_GATES_ENABLED = false`
- `EVALUATION_ASYNC_MODE = false` *(flippable during peak live-mock bursts)*
- `PREDICTED_AIR_ENABLED = true`
- `EMAIL_DELIVERY_ENABLED = false` *(enabled once SMTP/SES credentials are supplied)*

#### `contact_submissions` (`ContactSubmission`) — *Supporting Support Inbox Table*
- `id` (UUID PK), `name`, `email`, `subject`, `message`, `ip_hash` (SHA-256), `created_at`.

---

## 4. Data Integrity, Retention & Indexing Notes

- **Migrations:** All schema changes go through `prisma migrate dev` (local) / `prisma migrate deploy` (CI/CD). Never use `db push` in production.
- **Soft Deletion:** Never hard-delete `exams`, `subjects`, `topics`, `questions`, or `tests` referenced by `test_attempts`. Mark `is_active = false` / `status = 'ARCHIVED'`.
- **Full-Text Search:** Add PostgreSQL `pg_trgm` extension + GIN indexes in migration SQL on `exams(name_en, short_name)`, `tests(title_en)`, `study_materials(title_en)`, `articles(title_en)`, `current_affairs(title_en)`.
- **Data Retention:** Prune expired/revoked `auth_sessions` and consumed `verification_tokens` older than 30 days via a scheduled BullMQ maintenance job. Retain `attempt_integrity_events` for 180 days unless flagged.
- **Backup & Recovery:** Daily automated encrypted snapshots + WAL point-in-time recovery (PITR). Target RPO ≤ 5 minutes, RTO ≤ 60 minutes (validated in Phase 6 DR drill).
