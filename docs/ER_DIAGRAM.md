# Entity-Relationship Diagram (ER Diagram) — RankHub

> Reflects the normalized PostgreSQL 16 + Prisma schema implemented in `apps/api/prisma/schema.prisma`.

```mermaid
erDiagram
    users ||--o| user_profiles : has
    users ||--o| user_preferences : configures
    users ||--o{ user_sessions : opens
    user_sessions ||--o{ refresh_tokens : rotates
    users ||--o{ verification_tokens : receives
    users ||--o{ user_exam_preferences : selects
    users ||--o{ user_activity_logs : emits
    users ||--o{ test_attempts : takes
    users ||--o{ test_bookmarks : saves
    users ||--o{ practice_responses : answers
    users ||--o{ study_plans : owns
    users ||--o{ student_statistics : tracks
    users ||--o{ topic_performance : measures
    users ||--o{ subject_performance : measures
    users ||--o{ daily_activity : records
    users ||--o{ user_notifications : receives
    users ||--o{ audit_logs : triggers

    exam_categories ||--o{ examinations : groups
    examinations ||--o{ exam_stages : has
    examinations ||--o{ exam_patterns : defines
    examinations ||--o{ exam_syllabus : publishes
    examinations ||--o{ tests : offers
    examinations ||--o{ educational_resources : tags
    examinations ||--o{ articles : tags
    exam_stages ||--o{ exam_syllabus : scopes
    exam_subjects ||--o{ exam_topics : contains
    exam_subjects ||--o{ exam_syllabus : includes
    exam_topics ||--o{ exam_syllabus : details

    questions ||--o{ question_options : has
    questions ||--o{ question_translations : translates
    questions ||--o{ question_explanations : explains
    questions ||--o{ question_tag_mappings : tagged
    question_tags ||--o{ question_tag_mappings : maps
    questions ||--o{ question_subject_mappings : belongs
    exam_subjects ||--o{ question_subject_mappings : maps
    questions ||--o{ question_topic_mappings : belongs
    exam_topics ||--o{ question_topic_mappings : maps

    test_categories ||--o{ tests : classifies
    tests ||--o{ test_sections : splits
    test_sections ||--o{ test_questions : orders
    questions ||--o{ test_questions : placed_in
    tests ||--o{ test_attempts : attempted_via
    test_attempts ||--o{ test_attempt_answers : persists
    test_attempts ||--o{ test_attempt_events : logs
    test_attempts ||--o| test_results : produces
    test_results ||--o{ test_section_results : breaks_down
    tests ||--o{ leaderboard_entries : ranks

    study_plans ||--o{ study_plan_tasks : contains
    notifications ||--o{ user_notifications : delivers
```

## Key Relationship Rules
- **Single Source of Truth:** `test_results`, `student_statistics`, `subject_performance`, `topic_performance`, and `leaderboard_entries` are reproducible from `test_attempts`, `test_attempt_answers`, and `test_questions`.
- **Answer Key Protection:** `question_options.is_correct`, `questions.numerical_answer`, and `question_explanations` are strictly isolated from active CBT attempt queries.
- **No Duplicate Active Attempts / Results:** Partial unique index on `test_attempts(user_id, test_id)` where `status = 'IN_PROGRESS'`, and unique constraint on `test_results(attempt_id)`.
- **Soft Deletion / Archiving:** Referenced `examinations`, `questions`, and `tests` are archived/deactivated rather than hard-deleted so historical results remain intact.
