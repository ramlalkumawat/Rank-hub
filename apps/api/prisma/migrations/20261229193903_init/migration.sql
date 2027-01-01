-- CreateEnum
CREATE TYPE "UserRoleCode" AS ENUM ('STUDENT', 'CONTENT_EDITOR', 'ADMIN');

-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('ACTIVE', 'SUSPENDED', 'PENDING_DELETION');

-- CreateEnum
CREATE TYPE "Language" AS ENUM ('EN', 'HI');

-- CreateEnum
CREATE TYPE "VerificationTokenType" AS ENUM ('EMAIL_VERIFY', 'PASSWORD_RESET');

-- CreateEnum
CREATE TYPE "QuestionType" AS ENUM ('SINGLE_CHOICE', 'MULTI_CHOICE', 'NUMERICAL', 'TRUE_FALSE', 'PASSAGE_BASED');

-- CreateEnum
CREATE TYPE "Difficulty" AS ENUM ('EASY', 'MEDIUM', 'HARD');

-- CreateEnum
CREATE TYPE "TestType" AS ENUM ('FULL_LENGTH', 'SECTIONAL', 'SUBJECT', 'TOPIC', 'PYQ', 'PRACTICE', 'LIVE_SCHEDULED');

-- CreateEnum
CREATE TYPE "TestStatus" AS ENUM ('DRAFT', 'SCHEDULED', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "AttemptStatus" AS ENUM ('IN_PROGRESS', 'SUBMITTED', 'EVALUATED', 'ABANDONED');

-- CreateEnum
CREATE TYPE "PaletteStatus" AS ENUM ('NOT_VISITED', 'NOT_ANSWERED', 'ANSWERED', 'MARKED_REVIEW', 'ANSWERED_MARKED_REVIEW');

-- CreateEnum
CREATE TYPE "TaskType" AS ENUM ('TOPIC_STUDY', 'QUESTION_PRACTICE', 'MOCK_TEST', 'PYQ_SOLVE', 'REVISION', 'CURRENT_AFFAIRS', 'CUSTOM');

-- CreateEnum
CREATE TYPE "TaskStatus" AS ENUM ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'MISSED', 'SKIPPED');

-- CreateEnum
CREATE TYPE "TaskPriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH');

-- CreateEnum
CREATE TYPE "BookmarkTargetType" AS ENUM ('QUESTION', 'EDUCATIONAL_RESOURCE', 'ARTICLE', 'TEST');

-- CreateEnum
CREATE TYPE "ResourceType" AS ENUM ('PDF', 'NOTES', 'FORMULA_SHEET', 'CHEAT_SHEET', 'EBOOK');

-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('TEST_RESULT_READY', 'LIVE_TEST_REMINDER', 'STUDY_REMINDER', 'ANNOUNCEMENT', 'ACCOUNT', 'WELCOME');

-- CreateEnum
CREATE TYPE "ConfidenceTier" AS ENUM ('INSUFFICIENT', 'LOW', 'MEDIUM', 'HIGH');

-- CreateTable
CREATE TABLE "roles" (
    "id" UUID NOT NULL,
    "code" "UserRoleCode" NOT NULL,
    "name" VARCHAR(60) NOT NULL,
    "description" VARCHAR(200),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "permissions" (
    "id" UUID NOT NULL,
    "code" VARCHAR(80) NOT NULL,
    "description" VARCHAR(200),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "permissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "role_permissions" (
    "role_id" UUID NOT NULL,
    "permission_id" UUID NOT NULL,

    CONSTRAINT "role_permissions_pkey" PRIMARY KEY ("role_id","permission_id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role_id" UUID NOT NULL,
    "status" "UserStatus" NOT NULL DEFAULT 'ACTIVE',
    "email_verified_at" TIMESTAMP(3),
    "last_login_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_profiles" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "full_name" VARCHAR(100) NOT NULL,
    "display_name" VARCHAR(60) NOT NULL,
    "avatar_key" TEXT,
    "bio" VARCHAR(300),
    "state" VARCHAR(60),
    "city" VARCHAR(60),
    "show_on_public_leaderboard" BOOLEAN NOT NULL DEFAULT true,
    "onboarding_completed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_preferences" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "preferred_language" "Language" NOT NULL DEFAULT 'EN',
    "preferred_test_language" "Language" NOT NULL DEFAULT 'EN',
    "daily_goal_minutes" INTEGER NOT NULL DEFAULT 120,
    "daily_goal_questions" INTEGER NOT NULL DEFAULT 30,
    "email_result_alerts" BOOLEAN NOT NULL DEFAULT true,
    "email_study_reminders" BOOLEAN NOT NULL DEFAULT true,
    "in_app_notifications" BOOLEAN NOT NULL DEFAULT true,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_preferences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_sessions" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "token_family_id" UUID NOT NULL,
    "user_agent" VARCHAR(255),
    "ip_address" VARCHAR(64),
    "last_active_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "revoked_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "refresh_tokens" (
    "id" UUID NOT NULL,
    "session_id" UUID NOT NULL,
    "token_hash" CHAR(64) NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "rotated_at" TIMESTAMP(3),
    "revoked_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "refresh_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "verification_tokens" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "type" "VerificationTokenType" NOT NULL,
    "token_hash" CHAR(64) NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "consumed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "verification_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_activity_logs" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "action" VARCHAR(80) NOT NULL,
    "entity_type" VARCHAR(50),
    "entity_id" UUID,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_activity_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exam_categories" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(60) NOT NULL,
    "name_en" VARCHAR(100) NOT NULL,
    "name_hi" VARCHAR(100),
    "description_en" TEXT,
    "description_hi" TEXT,
    "icon_name" VARCHAR(40),
    "display_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "exam_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "examinations" (
    "id" UUID NOT NULL,
    "category_id" UUID NOT NULL,
    "slug" VARCHAR(100) NOT NULL,
    "short_name" VARCHAR(40) NOT NULL,
    "name_en" VARCHAR(160) NOT NULL,
    "name_hi" VARCHAR(160),
    "conducting_body" VARCHAR(160),
    "description_en" TEXT,
    "description_hi" TEXT,
    "eligibility_en" TEXT,
    "eligibility_hi" TEXT,
    "languages_available" "Language"[] DEFAULT ARRAY['EN']::"Language"[],
    "instructions_en" TEXT,
    "instructions_hi" TEXT,
    "is_verified_content" BOOLEAN NOT NULL DEFAULT false,
    "is_demo_content" BOOLEAN NOT NULL DEFAULT true,
    "is_popular" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "reference_applicant_pool_size" INTEGER,
    "reference_pool_source" VARCHAR(200),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "examinations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exam_stages" (
    "id" UUID NOT NULL,
    "examination_id" UUID NOT NULL,
    "slug" VARCHAR(80) NOT NULL,
    "name_en" VARCHAR(120) NOT NULL,
    "name_hi" VARCHAR(120),
    "display_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "exam_stages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exam_subjects" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(100) NOT NULL,
    "name_en" VARCHAR(120) NOT NULL,
    "name_hi" VARCHAR(120),
    "description_en" TEXT,
    "description_hi" TEXT,
    "display_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "exam_subjects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exam_topics" (
    "id" UUID NOT NULL,
    "subject_id" UUID NOT NULL,
    "slug" VARCHAR(120) NOT NULL,
    "name_en" VARCHAR(160) NOT NULL,
    "name_hi" VARCHAR(160),
    "display_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "exam_topics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exam_syllabus" (
    "id" UUID NOT NULL,
    "examination_id" UUID NOT NULL,
    "stage_id" UUID,
    "subject_id" UUID NOT NULL,
    "topic_id" UUID,
    "details_en" TEXT,
    "details_hi" TEXT,
    "weightage_note" VARCHAR(80),
    "version_year" INTEGER NOT NULL DEFAULT 2026,
    "is_demo_content" BOOLEAN NOT NULL DEFAULT true,
    "display_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "exam_syllabus_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exam_patterns" (
    "id" UUID NOT NULL,
    "examination_id" UUID NOT NULL,
    "stage_id" UUID,
    "section_name_en" VARCHAR(120) NOT NULL,
    "section_name_hi" VARCHAR(120),
    "total_questions" INTEGER NOT NULL,
    "total_marks" DECIMAL(8,2) NOT NULL,
    "negative_marks" DECIMAL(6,2) NOT NULL DEFAULT 0,
    "duration_minutes" INTEGER,
    "display_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "exam_patterns_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_exam_preferences" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "examination_id" UUID NOT NULL,
    "is_primary" BOOLEAN NOT NULL DEFAULT false,
    "target_exam_date" DATE,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_exam_preferences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "question_difficulty_levels" (
    "id" UUID NOT NULL,
    "code" "Difficulty" NOT NULL,
    "label_en" VARCHAR(40) NOT NULL,
    "label_hi" VARCHAR(40),
    "weight" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "question_difficulty_levels_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "questions" (
    "id" UUID NOT NULL,
    "type" "QuestionType" NOT NULL,
    "difficulty_level_id" UUID NOT NULL,
    "parent_passage_id" UUID,
    "image_key" TEXT,
    "numerical_answer" DECIMAL(14,4),
    "numerical_tolerance" DECIMAL(10,4) DEFAULT 0,
    "is_pyq" BOOLEAN NOT NULL DEFAULT false,
    "pyq_year" INTEGER,
    "pyq_shift" VARCHAR(80),
    "is_demo_content" BOOLEAN NOT NULL DEFAULT true,
    "is_public_sample" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "question_options" (
    "id" UUID NOT NULL,
    "question_id" UUID NOT NULL,
    "label" VARCHAR(8) NOT NULL,
    "text_en" TEXT NOT NULL,
    "text_hi" TEXT,
    "image_key" TEXT,
    "is_correct" BOOLEAN NOT NULL DEFAULT false,
    "display_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "question_options_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "question_translations" (
    "id" UUID NOT NULL,
    "question_id" UUID NOT NULL,
    "language" "Language" NOT NULL,
    "stem_text" TEXT NOT NULL,
    "passage_text" TEXT,

    CONSTRAINT "question_translations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "question_explanations" (
    "id" UUID NOT NULL,
    "question_id" UUID NOT NULL,
    "language" "Language" NOT NULL,
    "body" TEXT NOT NULL,

    CONSTRAINT "question_explanations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "question_tags" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(80) NOT NULL,
    "name_en" VARCHAR(80) NOT NULL,
    "name_hi" VARCHAR(80),

    CONSTRAINT "question_tags_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "question_tag_mappings" (
    "question_id" UUID NOT NULL,
    "tag_id" UUID NOT NULL,

    CONSTRAINT "question_tag_mappings_pkey" PRIMARY KEY ("question_id","tag_id")
);

-- CreateTable
CREATE TABLE "question_subject_mappings" (
    "question_id" UUID NOT NULL,
    "subject_id" UUID NOT NULL,

    CONSTRAINT "question_subject_mappings_pkey" PRIMARY KEY ("question_id","subject_id")
);

-- CreateTable
CREATE TABLE "question_topic_mappings" (
    "question_id" UUID NOT NULL,
    "topic_id" UUID NOT NULL,

    CONSTRAINT "question_topic_mappings_pkey" PRIMARY KEY ("question_id","topic_id")
);

-- CreateTable
CREATE TABLE "practice_responses" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "question_id" UUID NOT NULL,
    "selected_option_ids" UUID[] DEFAULT ARRAY[]::UUID[],
    "numerical_response" DECIMAL(14,4),
    "is_correct" BOOLEAN NOT NULL,
    "time_spent_seconds" INTEGER NOT NULL DEFAULT 0,
    "answered_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "practice_responses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "test_categories" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(60) NOT NULL,
    "name_en" VARCHAR(100) NOT NULL,
    "name_hi" VARCHAR(100),
    "display_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "test_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tests" (
    "id" UUID NOT NULL,
    "examination_id" UUID NOT NULL,
    "test_category_id" UUID,
    "slug" VARCHAR(140) NOT NULL,
    "title_en" VARCHAR(200) NOT NULL,
    "title_hi" VARCHAR(200),
    "description_en" TEXT,
    "description_hi" TEXT,
    "instructions_en" TEXT,
    "instructions_hi" TEXT,
    "type" "TestType" NOT NULL,
    "status" "TestStatus" NOT NULL DEFAULT 'DRAFT',
    "difficulty" "Difficulty" NOT NULL DEFAULT 'MEDIUM',
    "total_questions" INTEGER NOT NULL,
    "total_marks" DECIMAL(8,2) NOT NULL,
    "duration_seconds" INTEGER NOT NULL,
    "has_sectional_timing" BOOLEAN NOT NULL DEFAULT false,
    "evaluate_marked_answered" BOOLEAN NOT NULL DEFAULT true,
    "allow_free_section_switch" BOOLEAN NOT NULL DEFAULT true,
    "randomize_questions" BOOLEAN NOT NULL DEFAULT false,
    "randomize_options" BOOLEAN NOT NULL DEFAULT false,
    "languages_available" "Language"[] DEFAULT ARRAY['EN']::"Language"[],
    "starts_at" TIMESTAMP(3),
    "ends_at" TIMESTAMP(3),
    "is_demo_content" BOOLEAN NOT NULL DEFAULT true,
    "is_featured" BOOLEAN NOT NULL DEFAULT false,
    "content_version" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "tests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "test_sections" (
    "id" UUID NOT NULL,
    "test_id" UUID NOT NULL,
    "title_en" VARCHAR(140) NOT NULL,
    "title_hi" VARCHAR(140),
    "display_order" INTEGER NOT NULL,
    "duration_seconds" INTEGER,
    "question_count" INTEGER NOT NULL,
    "max_marks" DECIMAL(8,2) NOT NULL,

    CONSTRAINT "test_sections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "test_questions" (
    "id" UUID NOT NULL,
    "test_id" UUID NOT NULL,
    "section_id" UUID NOT NULL,
    "question_id" UUID NOT NULL,
    "display_order" INTEGER NOT NULL,
    "marks_positive" DECIMAL(6,2) NOT NULL,
    "marks_negative" DECIMAL(6,2) NOT NULL DEFAULT 0,

    CONSTRAINT "test_questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "test_attempts" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "test_id" UUID NOT NULL,
    "attempt_number" INTEGER NOT NULL DEFAULT 1,
    "is_ranked" BOOLEAN NOT NULL DEFAULT true,
    "status" "AttemptStatus" NOT NULL DEFAULT 'IN_PROGRESS',
    "selected_language" "Language" NOT NULL DEFAULT 'EN',
    "started_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "submitted_at" TIMESTAMP(3),
    "evaluated_at" TIMESTAMP(3),
    "auto_submitted" BOOLEAN NOT NULL DEFAULT false,
    "time_spent_seconds" INTEGER NOT NULL DEFAULT 0,
    "submit_idempotency_key" VARCHAR(80),
    "test_content_version" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "test_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "test_attempt_answers" (
    "id" UUID NOT NULL,
    "attempt_id" UUID NOT NULL,
    "question_id" UUID NOT NULL,
    "section_id" UUID NOT NULL,
    "selected_option_ids" UUID[] DEFAULT ARRAY[]::UUID[],
    "numerical_response" DECIMAL(14,4),
    "palette_status" "PaletteStatus" NOT NULL DEFAULT 'NOT_VISITED',
    "time_spent_seconds" INTEGER NOT NULL DEFAULT 0,
    "client_seq" BIGINT NOT NULL DEFAULT 0,
    "saved_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "test_attempt_answers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "test_attempt_events" (
    "id" UUID NOT NULL,
    "attempt_id" UUID NOT NULL,
    "event_type" VARCHAR(40) NOT NULL,
    "metadata" JSONB,
    "occurred_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "test_attempt_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "test_results" (
    "id" UUID NOT NULL,
    "attempt_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "test_id" UUID NOT NULL,
    "is_ranked" BOOLEAN NOT NULL,
    "total_score" DECIMAL(8,2) NOT NULL,
    "max_marks" DECIMAL(8,2) NOT NULL,
    "correct_count" INTEGER NOT NULL,
    "incorrect_count" INTEGER NOT NULL,
    "unattempted_count" INTEGER NOT NULL,
    "accuracy_percent" DECIMAL(5,2) NOT NULL,
    "time_spent_seconds" INTEGER NOT NULL,
    "cached_rank" INTEGER,
    "cached_percentile" DECIMAL(5,2),
    "evaluated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "test_results_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "test_section_results" (
    "id" UUID NOT NULL,
    "result_id" UUID NOT NULL,
    "section_id" UUID NOT NULL,
    "score" DECIMAL(8,2) NOT NULL,
    "max_marks" DECIMAL(8,2) NOT NULL,
    "correct_count" INTEGER NOT NULL,
    "incorrect_count" INTEGER NOT NULL,
    "unattempted_count" INTEGER NOT NULL,
    "accuracy_percent" DECIMAL(5,2) NOT NULL,
    "time_spent_seconds" INTEGER NOT NULL,

    CONSTRAINT "test_section_results_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "test_bookmarks" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "target_type" "BookmarkTargetType" NOT NULL,
    "target_id" UUID NOT NULL,
    "note" VARCHAR(500),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "test_bookmarks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "student_statistics" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "examination_id" UUID,
    "tests_attempted" INTEGER NOT NULL DEFAULT 0,
    "questions_practiced" INTEGER NOT NULL DEFAULT 0,
    "avg_score_percent" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "highest_score_percent" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "avg_accuracy_percent" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "current_streak_days" INTEGER NOT NULL DEFAULT 0,
    "longest_streak_days" INTEGER NOT NULL DEFAULT 0,
    "last_active_date" DATE,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "student_statistics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subject_performance" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "subject_id" UUID NOT NULL,
    "attempted_count" INTEGER NOT NULL DEFAULT 0,
    "correct_count" INTEGER NOT NULL DEFAULT 0,
    "incorrect_count" INTEGER NOT NULL DEFAULT 0,
    "accuracy_percent" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "avg_time_seconds" DECIMAL(6,2) NOT NULL DEFAULT 0,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "subject_performance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "topic_performance" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "topic_id" UUID NOT NULL,
    "attempted_count" INTEGER NOT NULL DEFAULT 0,
    "correct_count" INTEGER NOT NULL DEFAULT 0,
    "incorrect_count" INTEGER NOT NULL DEFAULT 0,
    "accuracy_percent" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "avg_time_seconds" DECIMAL(6,2) NOT NULL DEFAULT 0,
    "status" VARCHAR(24) NOT NULL DEFAULT 'INSUFFICIENT_DATA',
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "topic_performance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "daily_activity" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "activity_date" DATE NOT NULL,
    "questions_practiced" INTEGER NOT NULL DEFAULT 0,
    "tests_completed" INTEGER NOT NULL DEFAULT 0,
    "study_minutes" INTEGER NOT NULL DEFAULT 0,
    "tasks_completed" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "daily_activity_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "study_plans" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "title" VARCHAR(140) NOT NULL,
    "description" VARCHAR(300),
    "start_date" DATE NOT NULL,
    "end_date" DATE,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "study_plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "study_plan_tasks" (
    "id" UUID NOT NULL,
    "plan_id" UUID NOT NULL,
    "title" VARCHAR(140) NOT NULL,
    "task_type" "TaskType" NOT NULL DEFAULT 'CUSTOM',
    "target_date" DATE NOT NULL,
    "goal_value" INTEGER,
    "completed_value" INTEGER NOT NULL DEFAULT 0,
    "unit" VARCHAR(24),
    "priority" "TaskPriority" NOT NULL DEFAULT 'MEDIUM',
    "status" "TaskStatus" NOT NULL DEFAULT 'PENDING',
    "completed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "study_plan_tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "achievements" (
    "id" UUID NOT NULL,
    "code" VARCHAR(60) NOT NULL,
    "title_en" VARCHAR(100) NOT NULL,
    "title_hi" VARCHAR(100),
    "description" VARCHAR(240) NOT NULL,

    CONSTRAINT "achievements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "student_achievements" (
    "user_id" UUID NOT NULL,
    "achievement_id" UUID NOT NULL,
    "unlocked_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "student_achievements_pkey" PRIMARY KEY ("user_id","achievement_id")
);

-- CreateTable
CREATE TABLE "leaderboard_entries" (
    "id" UUID NOT NULL,
    "scope" VARCHAR(16) NOT NULL,
    "window_key" VARCHAR(24) NOT NULL,
    "test_id" UUID,
    "examination_id" UUID,
    "user_id" UUID NOT NULL,
    "rank" INTEGER NOT NULL,
    "score" DECIMAL(8,2) NOT NULL,
    "accuracy_percent" DECIMAL(5,2) NOT NULL,
    "time_spent_seconds" INTEGER NOT NULL,
    "percentile" DECIMAL(5,2) NOT NULL,
    "participant_count" INTEGER NOT NULL,
    "refreshed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "leaderboard_entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "articles" (
    "id" UUID NOT NULL,
    "examination_id" UUID,
    "slug" VARCHAR(160) NOT NULL,
    "category" VARCHAR(60) NOT NULL,
    "title_en" VARCHAR(220) NOT NULL,
    "title_hi" VARCHAR(220),
    "excerpt_en" TEXT,
    "excerpt_hi" TEXT,
    "body_en" TEXT NOT NULL,
    "body_hi" TEXT,
    "cover_image_key" TEXT,
    "read_time_min" INTEGER NOT NULL DEFAULT 5,
    "is_demo_content" BOOLEAN NOT NULL DEFAULT true,
    "is_published" BOOLEAN NOT NULL DEFAULT false,
    "published_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "articles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "educational_resources" (
    "id" UUID NOT NULL,
    "examination_id" UUID,
    "slug" VARCHAR(160) NOT NULL,
    "type" "ResourceType" NOT NULL,
    "title_en" VARCHAR(200) NOT NULL,
    "title_hi" VARCHAR(200),
    "summary_en" TEXT,
    "summary_hi" TEXT,
    "body_en" TEXT,
    "body_hi" TEXT,
    "file_key" TEXT,
    "file_size_bytes" BIGINT,
    "language" "Language" NOT NULL DEFAULT 'EN',
    "is_demo_content" BOOLEAN NOT NULL DEFAULT true,
    "is_published" BOOLEAN NOT NULL DEFAULT false,
    "published_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "educational_resources_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "announcements" (
    "id" UUID NOT NULL,
    "title_en" VARCHAR(180) NOT NULL,
    "title_hi" VARCHAR(180),
    "body_en" TEXT NOT NULL,
    "body_hi" TEXT,
    "action_url" VARCHAR(255),
    "is_published" BOOLEAN NOT NULL DEFAULT false,
    "starts_at" TIMESTAMP(3),
    "ends_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "announcements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" UUID NOT NULL,
    "type" "NotificationType" NOT NULL,
    "title_en" VARCHAR(160) NOT NULL,
    "title_hi" VARCHAR(160),
    "body_en" VARCHAR(400) NOT NULL,
    "body_hi" VARCHAR(400),
    "action_url" VARCHAR(255),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_notifications" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "notification_id" UUID NOT NULL,
    "read_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" UUID NOT NULL,
    "user_id" UUID,
    "action" VARCHAR(80) NOT NULL,
    "entity_type" VARCHAR(60),
    "entity_id" VARCHAR(80),
    "ip_address" VARCHAR(64),
    "user_agent" VARCHAR(255),
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "background_job_records" (
    "id" UUID NOT NULL,
    "queue_name" VARCHAR(60) NOT NULL,
    "job_key" VARCHAR(120) NOT NULL,
    "status" VARCHAR(30) NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "last_error" TEXT,
    "payload" JSONB,
    "processed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "background_job_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "system_settings" (
    "id" UUID NOT NULL,
    "key" VARCHAR(80) NOT NULL,
    "value" JSONB NOT NULL,
    "description" VARCHAR(240),
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "system_settings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "roles_code_key" ON "roles"("code");

-- CreateIndex
CREATE UNIQUE INDEX "permissions_code_key" ON "permissions"("code");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_status_deleted_at_idx" ON "users"("status", "deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "user_profiles_user_id_key" ON "user_profiles"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "user_preferences_user_id_key" ON "user_preferences"("user_id");

-- CreateIndex
CREATE INDEX "user_sessions_user_id_revoked_at_idx" ON "user_sessions"("user_id", "revoked_at");

-- CreateIndex
CREATE INDEX "user_sessions_token_family_id_idx" ON "user_sessions"("token_family_id");

-- CreateIndex
CREATE UNIQUE INDEX "refresh_tokens_token_hash_key" ON "refresh_tokens"("token_hash");

-- CreateIndex
CREATE INDEX "refresh_tokens_session_id_idx" ON "refresh_tokens"("session_id");

-- CreateIndex
CREATE INDEX "refresh_tokens_expires_at_idx" ON "refresh_tokens"("expires_at");

-- CreateIndex
CREATE UNIQUE INDEX "verification_tokens_token_hash_key" ON "verification_tokens"("token_hash");

-- CreateIndex
CREATE INDEX "verification_tokens_user_id_type_idx" ON "verification_tokens"("user_id", "type");

-- CreateIndex
CREATE INDEX "user_activity_logs_user_id_created_at_idx" ON "user_activity_logs"("user_id", "created_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "exam_categories_slug_key" ON "exam_categories"("slug");

-- CreateIndex
CREATE INDEX "exam_categories_is_active_display_order_idx" ON "exam_categories"("is_active", "display_order");

-- CreateIndex
CREATE UNIQUE INDEX "examinations_slug_key" ON "examinations"("slug");

-- CreateIndex
CREATE INDEX "examinations_category_id_is_active_idx" ON "examinations"("category_id", "is_active");

-- CreateIndex
CREATE INDEX "examinations_is_popular_is_active_idx" ON "examinations"("is_popular", "is_active");

-- CreateIndex
CREATE UNIQUE INDEX "exam_stages_examination_id_slug_key" ON "exam_stages"("examination_id", "slug");

-- CreateIndex
CREATE UNIQUE INDEX "exam_subjects_slug_key" ON "exam_subjects"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "exam_topics_subject_id_slug_key" ON "exam_topics"("subject_id", "slug");

-- CreateIndex
CREATE INDEX "exam_syllabus_examination_id_stage_id_display_order_idx" ON "exam_syllabus"("examination_id", "stage_id", "display_order");

-- CreateIndex
CREATE INDEX "exam_patterns_examination_id_stage_id_display_order_idx" ON "exam_patterns"("examination_id", "stage_id", "display_order");

-- CreateIndex
CREATE UNIQUE INDEX "user_exam_preferences_user_id_examination_id_key" ON "user_exam_preferences"("user_id", "examination_id");

-- CreateIndex
CREATE UNIQUE INDEX "question_difficulty_levels_code_key" ON "question_difficulty_levels"("code");

-- CreateIndex
CREATE INDEX "questions_is_active_is_public_sample_idx" ON "questions"("is_active", "is_public_sample");

-- CreateIndex
CREATE INDEX "questions_is_pyq_pyq_year_idx" ON "questions"("is_pyq", "pyq_year");

-- CreateIndex
CREATE INDEX "question_options_question_id_display_order_idx" ON "question_options"("question_id", "display_order");

-- CreateIndex
CREATE UNIQUE INDEX "question_translations_question_id_language_key" ON "question_translations"("question_id", "language");

-- CreateIndex
CREATE UNIQUE INDEX "question_explanations_question_id_language_key" ON "question_explanations"("question_id", "language");

-- CreateIndex
CREATE UNIQUE INDEX "question_tags_slug_key" ON "question_tags"("slug");

-- CreateIndex
CREATE INDEX "practice_responses_user_id_answered_at_idx" ON "practice_responses"("user_id", "answered_at" DESC);

-- CreateIndex
CREATE INDEX "practice_responses_user_id_question_id_idx" ON "practice_responses"("user_id", "question_id");

-- CreateIndex
CREATE UNIQUE INDEX "test_categories_slug_key" ON "test_categories"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "tests_slug_key" ON "tests"("slug");

-- CreateIndex
CREATE INDEX "tests_examination_id_type_status_idx" ON "tests"("examination_id", "type", "status");

-- CreateIndex
CREATE INDEX "tests_status_is_featured_idx" ON "tests"("status", "is_featured");

-- CreateIndex
CREATE UNIQUE INDEX "test_sections_test_id_display_order_key" ON "test_sections"("test_id", "display_order");

-- CreateIndex
CREATE UNIQUE INDEX "test_questions_test_id_question_id_key" ON "test_questions"("test_id", "question_id");

-- CreateIndex
CREATE UNIQUE INDEX "test_questions_section_id_display_order_key" ON "test_questions"("section_id", "display_order");

-- CreateIndex
CREATE INDEX "test_attempts_user_id_status_started_at_idx" ON "test_attempts"("user_id", "status", "started_at" DESC);

-- CreateIndex
CREATE INDEX "test_attempts_user_id_test_id_attempt_number_idx" ON "test_attempts"("user_id", "test_id", "attempt_number");

-- CreateIndex
CREATE INDEX "test_attempts_status_expires_at_idx" ON "test_attempts"("status", "expires_at");

-- CreateIndex
CREATE UNIQUE INDEX "test_attempt_answers_attempt_id_question_id_key" ON "test_attempt_answers"("attempt_id", "question_id");

-- CreateIndex
CREATE INDEX "test_attempt_events_attempt_id_occurred_at_idx" ON "test_attempt_events"("attempt_id", "occurred_at");

-- CreateIndex
CREATE UNIQUE INDEX "test_results_attempt_id_key" ON "test_results"("attempt_id");

-- CreateIndex
CREATE INDEX "test_results_user_id_evaluated_at_idx" ON "test_results"("user_id", "evaluated_at" DESC);

-- CreateIndex
CREATE INDEX "test_results_test_id_is_ranked_total_score_accuracy_percent_idx" ON "test_results"("test_id", "is_ranked", "total_score" DESC, "accuracy_percent" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "test_section_results_result_id_section_id_key" ON "test_section_results"("result_id", "section_id");

-- CreateIndex
CREATE INDEX "test_bookmarks_user_id_target_type_created_at_idx" ON "test_bookmarks"("user_id", "target_type", "created_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "test_bookmarks_user_id_target_type_target_id_key" ON "test_bookmarks"("user_id", "target_type", "target_id");

-- CreateIndex
CREATE INDEX "student_statistics_user_id_examination_id_idx" ON "student_statistics"("user_id", "examination_id");

-- CreateIndex
CREATE UNIQUE INDEX "subject_performance_user_id_subject_id_key" ON "subject_performance"("user_id", "subject_id");

-- CreateIndex
CREATE UNIQUE INDEX "topic_performance_user_id_topic_id_key" ON "topic_performance"("user_id", "topic_id");

-- CreateIndex
CREATE UNIQUE INDEX "daily_activity_user_id_activity_date_key" ON "daily_activity"("user_id", "activity_date");

-- CreateIndex
CREATE INDEX "study_plans_user_id_is_active_idx" ON "study_plans"("user_id", "is_active");

-- CreateIndex
CREATE INDEX "study_plan_tasks_plan_id_target_date_status_idx" ON "study_plan_tasks"("plan_id", "target_date", "status");

-- CreateIndex
CREATE UNIQUE INDEX "achievements_code_key" ON "achievements"("code");

-- CreateIndex
CREATE INDEX "leaderboard_entries_scope_window_key_test_id_rank_idx" ON "leaderboard_entries"("scope", "window_key", "test_id", "rank");

-- CreateIndex
CREATE INDEX "leaderboard_entries_scope_window_key_examination_id_rank_idx" ON "leaderboard_entries"("scope", "window_key", "examination_id", "rank");

-- CreateIndex
CREATE UNIQUE INDEX "articles_slug_key" ON "articles"("slug");

-- CreateIndex
CREATE INDEX "articles_is_published_published_at_idx" ON "articles"("is_published", "published_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "educational_resources_slug_key" ON "educational_resources"("slug");

-- CreateIndex
CREATE INDEX "educational_resources_is_published_type_published_at_idx" ON "educational_resources"("is_published", "type", "published_at" DESC);

-- CreateIndex
CREATE INDEX "user_notifications_user_id_read_at_created_at_idx" ON "user_notifications"("user_id", "read_at", "created_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "user_notifications_user_id_notification_id_key" ON "user_notifications"("user_id", "notification_id");

-- CreateIndex
CREATE INDEX "audit_logs_action_created_at_idx" ON "audit_logs"("action", "created_at" DESC);

-- CreateIndex
CREATE INDEX "audit_logs_user_id_created_at_idx" ON "audit_logs"("user_id", "created_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "background_job_records_job_key_key" ON "background_job_records"("job_key");

-- CreateIndex
CREATE INDEX "background_job_records_queue_name_status_idx" ON "background_job_records"("queue_name", "status");

-- CreateIndex
CREATE UNIQUE INDEX "system_settings_key_key" ON "system_settings"("key");

-- AddForeignKey
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_permission_id_fkey" FOREIGN KEY ("permission_id") REFERENCES "permissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_profiles" ADD CONSTRAINT "user_profiles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_preferences" ADD CONSTRAINT "user_preferences_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_sessions" ADD CONSTRAINT "user_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "refresh_tokens" ADD CONSTRAINT "refresh_tokens_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "user_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "verification_tokens" ADD CONSTRAINT "verification_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_activity_logs" ADD CONSTRAINT "user_activity_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "examinations" ADD CONSTRAINT "examinations_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "exam_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_stages" ADD CONSTRAINT "exam_stages_examination_id_fkey" FOREIGN KEY ("examination_id") REFERENCES "examinations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_topics" ADD CONSTRAINT "exam_topics_subject_id_fkey" FOREIGN KEY ("subject_id") REFERENCES "exam_subjects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_syllabus" ADD CONSTRAINT "exam_syllabus_examination_id_fkey" FOREIGN KEY ("examination_id") REFERENCES "examinations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_syllabus" ADD CONSTRAINT "exam_syllabus_stage_id_fkey" FOREIGN KEY ("stage_id") REFERENCES "exam_stages"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_syllabus" ADD CONSTRAINT "exam_syllabus_subject_id_fkey" FOREIGN KEY ("subject_id") REFERENCES "exam_subjects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_syllabus" ADD CONSTRAINT "exam_syllabus_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "exam_topics"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_patterns" ADD CONSTRAINT "exam_patterns_examination_id_fkey" FOREIGN KEY ("examination_id") REFERENCES "examinations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_patterns" ADD CONSTRAINT "exam_patterns_stage_id_fkey" FOREIGN KEY ("stage_id") REFERENCES "exam_stages"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_exam_preferences" ADD CONSTRAINT "user_exam_preferences_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_exam_preferences" ADD CONSTRAINT "user_exam_preferences_examination_id_fkey" FOREIGN KEY ("examination_id") REFERENCES "examinations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "questions" ADD CONSTRAINT "questions_difficulty_level_id_fkey" FOREIGN KEY ("difficulty_level_id") REFERENCES "question_difficulty_levels"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "question_options" ADD CONSTRAINT "question_options_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "question_translations" ADD CONSTRAINT "question_translations_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "question_explanations" ADD CONSTRAINT "question_explanations_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "question_tag_mappings" ADD CONSTRAINT "question_tag_mappings_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "question_tag_mappings" ADD CONSTRAINT "question_tag_mappings_tag_id_fkey" FOREIGN KEY ("tag_id") REFERENCES "question_tags"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "question_subject_mappings" ADD CONSTRAINT "question_subject_mappings_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "question_subject_mappings" ADD CONSTRAINT "question_subject_mappings_subject_id_fkey" FOREIGN KEY ("subject_id") REFERENCES "exam_subjects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "question_topic_mappings" ADD CONSTRAINT "question_topic_mappings_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "question_topic_mappings" ADD CONSTRAINT "question_topic_mappings_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "exam_topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "practice_responses" ADD CONSTRAINT "practice_responses_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "practice_responses" ADD CONSTRAINT "practice_responses_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tests" ADD CONSTRAINT "tests_examination_id_fkey" FOREIGN KEY ("examination_id") REFERENCES "examinations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tests" ADD CONSTRAINT "tests_test_category_id_fkey" FOREIGN KEY ("test_category_id") REFERENCES "test_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_sections" ADD CONSTRAINT "test_sections_test_id_fkey" FOREIGN KEY ("test_id") REFERENCES "tests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_questions" ADD CONSTRAINT "test_questions_test_id_fkey" FOREIGN KEY ("test_id") REFERENCES "tests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_questions" ADD CONSTRAINT "test_questions_section_id_fkey" FOREIGN KEY ("section_id") REFERENCES "test_sections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_questions" ADD CONSTRAINT "test_questions_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_attempts" ADD CONSTRAINT "test_attempts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_attempts" ADD CONSTRAINT "test_attempts_test_id_fkey" FOREIGN KEY ("test_id") REFERENCES "tests"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_attempt_answers" ADD CONSTRAINT "test_attempt_answers_attempt_id_fkey" FOREIGN KEY ("attempt_id") REFERENCES "test_attempts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_attempt_answers" ADD CONSTRAINT "test_attempt_answers_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_attempt_answers" ADD CONSTRAINT "test_attempt_answers_section_id_fkey" FOREIGN KEY ("section_id") REFERENCES "test_sections"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_attempt_events" ADD CONSTRAINT "test_attempt_events_attempt_id_fkey" FOREIGN KEY ("attempt_id") REFERENCES "test_attempts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_results" ADD CONSTRAINT "test_results_attempt_id_fkey" FOREIGN KEY ("attempt_id") REFERENCES "test_attempts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_results" ADD CONSTRAINT "test_results_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_results" ADD CONSTRAINT "test_results_test_id_fkey" FOREIGN KEY ("test_id") REFERENCES "tests"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_section_results" ADD CONSTRAINT "test_section_results_result_id_fkey" FOREIGN KEY ("result_id") REFERENCES "test_results"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_section_results" ADD CONSTRAINT "test_section_results_section_id_fkey" FOREIGN KEY ("section_id") REFERENCES "test_sections"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "test_bookmarks" ADD CONSTRAINT "test_bookmarks_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_statistics" ADD CONSTRAINT "student_statistics_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_statistics" ADD CONSTRAINT "student_statistics_examination_id_fkey" FOREIGN KEY ("examination_id") REFERENCES "examinations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subject_performance" ADD CONSTRAINT "subject_performance_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subject_performance" ADD CONSTRAINT "subject_performance_subject_id_fkey" FOREIGN KEY ("subject_id") REFERENCES "exam_subjects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "topic_performance" ADD CONSTRAINT "topic_performance_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "topic_performance" ADD CONSTRAINT "topic_performance_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "exam_topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_activity" ADD CONSTRAINT "daily_activity_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "study_plans" ADD CONSTRAINT "study_plans_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "study_plan_tasks" ADD CONSTRAINT "study_plan_tasks_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "study_plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_achievements" ADD CONSTRAINT "student_achievements_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_achievements" ADD CONSTRAINT "student_achievements_achievement_id_fkey" FOREIGN KEY ("achievement_id") REFERENCES "achievements"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leaderboard_entries" ADD CONSTRAINT "leaderboard_entries_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leaderboard_entries" ADD CONSTRAINT "leaderboard_entries_test_id_fkey" FOREIGN KEY ("test_id") REFERENCES "tests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leaderboard_entries" ADD CONSTRAINT "leaderboard_entries_examination_id_fkey" FOREIGN KEY ("examination_id") REFERENCES "examinations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "articles" ADD CONSTRAINT "articles_examination_id_fkey" FOREIGN KEY ("examination_id") REFERENCES "examinations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "educational_resources" ADD CONSTRAINT "educational_resources_examination_id_fkey" FOREIGN KEY ("examination_id") REFERENCES "examinations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_notifications" ADD CONSTRAINT "user_notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_notifications" ADD CONSTRAINT "user_notifications_notification_id_fkey" FOREIGN KEY ("notification_id") REFERENCES "notifications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
