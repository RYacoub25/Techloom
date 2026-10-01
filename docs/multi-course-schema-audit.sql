-- =========================================================
-- TECHLOOM MULTI-COURSE SCHEMA AUDIT
-- READ-ONLY: THIS SCRIPT DOES NOT MODIFY DATA
-- =========================================================

-- 1. Relevant tables and their columns
SELECT
    c.table_schema,
    c.table_name,
    c.ordinal_position,
    c.column_name,
    c.data_type,
    c.udt_name,
    c.is_nullable,
    c.column_default
FROM information_schema.columns c
WHERE c.table_schema IN ('public', 'private')
  AND c.table_name IN (
      'courses',
      'lessons',
      'lesson_content',
      'orders',
      'purchases',
      'homeworks',
      'homework_questions',
      'homework_question_options',
      'homework_submissions',
      'homework_answers',
      'lesson_progress',
      'quizzes',
      'quiz_questions',
      'quiz_question_options',
      'quiz_attempts',
      'quiz_answers',
      'profiles'
  )
ORDER BY
    c.table_schema,
    c.table_name,
    c.ordinal_position;

-- Result

[
  {
    "table_schema": "public",
    "table_name": "courses",
    "ordinal_position": 1,
    "column_name": "id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": "gen_random_uuid()"
  },
  {
    "table_schema": "public",
    "table_name": "courses",
    "ordinal_position": 2,
    "column_name": "title",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "courses",
    "ordinal_position": 3,
    "column_name": "slug",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "courses",
    "ordinal_position": 4,
    "column_name": "description",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "courses",
    "ordinal_position": 5,
    "column_name": "cover_image_url",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "courses",
    "ordinal_position": 6,
    "column_name": "is_published",
    "data_type": "boolean",
    "udt_name": "bool",
    "is_nullable": "NO",
    "column_default": "false"
  },
  {
    "table_schema": "public",
    "table_name": "courses",
    "ordinal_position": 7,
    "column_name": "created_at",
    "data_type": "timestamp with time zone",
    "udt_name": "timestamptz",
    "is_nullable": "NO",
    "column_default": "now()"
  },
  {
    "table_schema": "public",
    "table_name": "homework_answers",
    "ordinal_position": 1,
    "column_name": "id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": "gen_random_uuid()"
  },
  {
    "table_schema": "public",
    "table_name": "homework_answers",
    "ordinal_position": 2,
    "column_name": "submission_id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_answers",
    "ordinal_position": 3,
    "column_name": "question_id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_answers",
    "ordinal_position": 4,
    "column_name": "answer_text",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_answers",
    "ordinal_position": 5,
    "column_name": "selected_option_id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_answers",
    "ordinal_position": 6,
    "column_name": "file_path",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_answers",
    "ordinal_position": 7,
    "column_name": "awarded_points",
    "data_type": "numeric",
    "udt_name": "numeric",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_answers",
    "ordinal_position": 8,
    "column_name": "feedback",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_answers",
    "ordinal_position": 10,
    "column_name": "created_at",
    "data_type": "timestamp with time zone",
    "udt_name": "timestamptz",
    "is_nullable": "NO",
    "column_default": "now()"
  },
  {
    "table_schema": "public",
    "table_name": "homework_answers",
    "ordinal_position": 11,
    "column_name": "updated_at",
    "data_type": "timestamp with time zone",
    "udt_name": "timestamptz",
    "is_nullable": "NO",
    "column_default": "now()"
  },
  {
    "table_schema": "public",
    "table_name": "homework_answers",
    "ordinal_position": 12,
    "column_name": "boolean_answer",
    "data_type": "boolean",
    "udt_name": "bool",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_question_options",
    "ordinal_position": 1,
    "column_name": "id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": "gen_random_uuid()"
  },
  {
    "table_schema": "public",
    "table_name": "homework_question_options",
    "ordinal_position": 2,
    "column_name": "question_id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_question_options",
    "ordinal_position": 3,
    "column_name": "option_text",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_question_options",
    "ordinal_position": 5,
    "column_name": "option_order",
    "data_type": "integer",
    "udt_name": "int4",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_questions",
    "ordinal_position": 1,
    "column_name": "id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": "gen_random_uuid()"
  },
  {
    "table_schema": "public",
    "table_name": "homework_questions",
    "ordinal_position": 2,
    "column_name": "homework_id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_questions",
    "ordinal_position": 3,
    "column_name": "question_number",
    "data_type": "integer",
    "udt_name": "int4",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_questions",
    "ordinal_position": 4,
    "column_name": "question_type",
    "data_type": "USER-DEFINED",
    "udt_name": "question_type",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_questions",
    "ordinal_position": 5,
    "column_name": "question_text",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_questions",
    "ordinal_position": 6,
    "column_name": "points",
    "data_type": "integer",
    "udt_name": "int4",
    "is_nullable": "NO",
    "column_default": "1"
  },
  {
    "table_schema": "public",
    "table_name": "homework_questions",
    "ordinal_position": 8,
    "column_name": "explanation",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_questions",
    "ordinal_position": 9,
    "column_name": "is_required",
    "data_type": "boolean",
    "udt_name": "bool",
    "is_nullable": "NO",
    "column_default": "true"
  },
  {
    "table_schema": "public",
    "table_name": "homework_questions",
    "ordinal_position": 10,
    "column_name": "created_at",
    "data_type": "timestamp with time zone",
    "udt_name": "timestamptz",
    "is_nullable": "NO",
    "column_default": "now()"
  },
  {
    "table_schema": "public",
    "table_name": "homework_submissions",
    "ordinal_position": 1,
    "column_name": "id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": "gen_random_uuid()"
  },
  {
    "table_schema": "public",
    "table_name": "homework_submissions",
    "ordinal_position": 2,
    "column_name": "homework_id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_submissions",
    "ordinal_position": 3,
    "column_name": "student_id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_submissions",
    "ordinal_position": 4,
    "column_name": "answer_text",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_submissions",
    "ordinal_position": 5,
    "column_name": "file_path",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_submissions",
    "ordinal_position": 6,
    "column_name": "status",
    "data_type": "USER-DEFINED",
    "udt_name": "submission_status",
    "is_nullable": "NO",
    "column_default": "'submitted'::submission_status"
  },
  {
    "table_schema": "public",
    "table_name": "homework_submissions",
    "ordinal_position": 7,
    "column_name": "score",
    "data_type": "numeric",
    "udt_name": "numeric",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_submissions",
    "ordinal_position": 8,
    "column_name": "feedback",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_submissions",
    "ordinal_position": 9,
    "column_name": "submitted_at",
    "data_type": "timestamp with time zone",
    "udt_name": "timestamptz",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_submissions",
    "ordinal_position": 10,
    "column_name": "graded_at",
    "data_type": "timestamp with time zone",
    "udt_name": "timestamptz",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_submissions",
    "ordinal_position": 11,
    "column_name": "graded_by",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_submissions",
    "ordinal_position": 12,
    "column_name": "started_at",
    "data_type": "timestamp with time zone",
    "udt_name": "timestamptz",
    "is_nullable": "NO",
    "column_default": "now()"
  },
  {
    "table_schema": "public",
    "table_name": "homework_submissions",
    "ordinal_position": 13,
    "column_name": "updated_at",
    "data_type": "timestamp with time zone",
    "udt_name": "timestamptz",
    "is_nullable": "NO",
    "column_default": "now()"
  },
  {
    "table_schema": "public",
    "table_name": "homework_submissions",
    "ordinal_position": 14,
    "column_name": "auto_score",
    "data_type": "numeric",
    "udt_name": "numeric",
    "is_nullable": "NO",
    "column_default": "0"
  },
  {
    "table_schema": "public",
    "table_name": "homework_submissions",
    "ordinal_position": 15,
    "column_name": "manual_grading_required",
    "data_type": "boolean",
    "udt_name": "bool",
    "is_nullable": "NO",
    "column_default": "false"
  },
  {
    "table_schema": "public",
    "table_name": "homeworks",
    "ordinal_position": 1,
    "column_name": "id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": "gen_random_uuid()"
  },
  {
    "table_schema": "public",
    "table_name": "homeworks",
    "ordinal_position": 2,
    "column_name": "lesson_id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "homeworks",
    "ordinal_position": 3,
    "column_name": "title",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "homeworks",
    "ordinal_position": 4,
    "column_name": "instructions",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "homeworks",
    "ordinal_position": 5,
    "column_name": "homework_type",
    "data_type": "USER-DEFINED",
    "udt_name": "homework_type",
    "is_nullable": "NO",
    "column_default": "'mixed'::homework_type"
  },
  {
    "table_schema": "public",
    "table_name": "homeworks",
    "ordinal_position": 6,
    "column_name": "max_score",
    "data_type": "numeric",
    "udt_name": "numeric",
    "is_nullable": "NO",
    "column_default": "100"
  },
  {
    "table_schema": "public",
    "table_name": "homeworks",
    "ordinal_position": 7,
    "column_name": "due_at",
    "data_type": "timestamp with time zone",
    "udt_name": "timestamptz",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "homeworks",
    "ordinal_position": 8,
    "column_name": "is_published",
    "data_type": "boolean",
    "udt_name": "bool",
    "is_nullable": "NO",
    "column_default": "false"
  },
  {
    "table_schema": "public",
    "table_name": "homeworks",
    "ordinal_position": 9,
    "column_name": "created_at",
    "data_type": "timestamp with time zone",
    "udt_name": "timestamptz",
    "is_nullable": "NO",
    "column_default": "now()"
  },
  {
    "table_schema": "public",
    "table_name": "homeworks",
    "ordinal_position": 10,
    "column_name": "updated_at",
    "data_type": "timestamp with time zone",
    "udt_name": "timestamptz",
    "is_nullable": "NO",
    "column_default": "now()"
  },
  {
    "table_schema": "public",
    "table_name": "lesson_content",
    "ordinal_position": 1,
    "column_name": "lesson_id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "lesson_content",
    "ordinal_position": 2,
    "column_name": "video_asset_id",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "lesson_content",
    "ordinal_position": 3,
    "column_name": "content",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "lesson_content",
    "ordinal_position": 4,
    "column_name": "attachment_path",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "lesson_content",
    "ordinal_position": 5,
    "column_name": "updated_at",
    "data_type": "timestamp with time zone",
    "udt_name": "timestamptz",
    "is_nullable": "NO",
    "column_default": "now()"
  },
  {
    "table_schema": "public",
    "table_name": "lesson_content",
    "ordinal_position": 6,
    "column_name": "video_provider",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "YES",
    "column_default": "'mux'::text"
  },
  {
    "table_schema": "public",
    "table_name": "lesson_content",
    "ordinal_position": 7,
    "column_name": "video_playback_id",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "lesson_progress",
    "ordinal_position": 1,
    "column_name": "id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": "gen_random_uuid()"
  },
  {
    "table_schema": "public",
    "table_name": "lesson_progress",
    "ordinal_position": 2,
    "column_name": "student_id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "lesson_progress",
    "ordinal_position": 3,
    "column_name": "lesson_id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "lesson_progress",
    "ordinal_position": 4,
    "column_name": "progress_percent",
    "data_type": "integer",
    "udt_name": "int4",
    "is_nullable": "NO",
    "column_default": "0"
  },
  {
    "table_schema": "public",
    "table_name": "lesson_progress",
    "ordinal_position": 5,
    "column_name": "started_at",
    "data_type": "timestamp with time zone",
    "udt_name": "timestamptz",
    "is_nullable": "NO",
    "column_default": "now()"
  },
  {
    "table_schema": "public",
    "table_name": "lesson_progress",
    "ordinal_position": 6,
    "column_name": "last_opened_at",
    "data_type": "timestamp with time zone",
    "udt_name": "timestamptz",
    "is_nullable": "NO",
    "column_default": "now()"
  },
  {
    "table_schema": "public",
    "table_name": "lesson_progress",
    "ordinal_position": 7,
    "column_name": "completed_at",
    "data_type": "timestamp with time zone",
    "udt_name": "timestamptz",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "lesson_progress",
    "ordinal_position": 8,
    "column_name": "updated_at",
    "data_type": "timestamp with time zone",
    "udt_name": "timestamptz",
    "is_nullable": "NO",
    "column_default": "now()"
  },
  {
    "table_schema": "public",
    "table_name": "lesson_progress",
    "ordinal_position": 9,
    "column_name": "watched_seconds",
    "data_type": "numeric",
    "udt_name": "numeric",
    "is_nullable": "NO",
    "column_default": "0"
  },
  {
    "table_schema": "public",
    "table_name": "lesson_progress",
    "ordinal_position": 10,
    "column_name": "last_position_seconds",
    "data_type": "numeric",
    "udt_name": "numeric",
    "is_nullable": "NO",
    "column_default": "0"
  },
  {
    "table_schema": "public",
    "table_name": "lesson_progress",
    "ordinal_position": 11,
    "column_name": "duration_seconds",
    "data_type": "numeric",
    "udt_name": "numeric",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "ordinal_position": 1,
    "column_name": "id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": "gen_random_uuid()"
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "ordinal_position": 2,
    "column_name": "course_id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "ordinal_position": 3,
    "column_name": "title",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "ordinal_position": 4,
    "column_name": "slug",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "ordinal_position": 5,
    "column_name": "description",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "ordinal_position": 6,
    "column_name": "lesson_number",
    "data_type": "integer",
    "udt_name": "int4",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "ordinal_position": 7,
    "column_name": "estimated_duration_minutes",
    "data_type": "integer",
    "udt_name": "int4",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "ordinal_position": 8,
    "column_name": "price_piasters",
    "data_type": "integer",
    "udt_name": "int4",
    "is_nullable": "NO",
    "column_default": "0"
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "ordinal_position": 9,
    "column_name": "is_free",
    "data_type": "boolean",
    "udt_name": "bool",
    "is_nullable": "NO",
    "column_default": "false"
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "ordinal_position": 10,
    "column_name": "is_published",
    "data_type": "boolean",
    "udt_name": "bool",
    "is_nullable": "NO",
    "column_default": "false"
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "ordinal_position": 11,
    "column_name": "created_at",
    "data_type": "timestamp with time zone",
    "udt_name": "timestamptz",
    "is_nullable": "NO",
    "column_default": "now()"
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "ordinal_position": 12,
    "column_name": "unit_number",
    "data_type": "integer",
    "udt_name": "int4",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "ordinal_position": 13,
    "column_name": "unit_title",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "ordinal_position": 14,
    "column_name": "curriculum_code",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "orders",
    "ordinal_position": 1,
    "column_name": "id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": "gen_random_uuid()"
  },
  {
    "table_schema": "public",
    "table_name": "orders",
    "ordinal_position": 2,
    "column_name": "student_id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "orders",
    "ordinal_position": 3,
    "column_name": "lesson_id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "orders",
    "ordinal_position": 4,
    "column_name": "amount_piasters",
    "data_type": "integer",
    "udt_name": "int4",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "orders",
    "ordinal_position": 5,
    "column_name": "payment_provider",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "NO",
    "column_default": "'paymob'::text"
  },
  {
    "table_schema": "public",
    "table_name": "orders",
    "ordinal_position": 6,
    "column_name": "provider_order_id",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "orders",
    "ordinal_position": 7,
    "column_name": "status",
    "data_type": "USER-DEFINED",
    "udt_name": "order_status",
    "is_nullable": "NO",
    "column_default": "'pending'::order_status"
  },
  {
    "table_schema": "public",
    "table_name": "orders",
    "ordinal_position": 8,
    "column_name": "created_at",
    "data_type": "timestamp with time zone",
    "udt_name": "timestamptz",
    "is_nullable": "NO",
    "column_default": "now()"
  },
  {
    "table_schema": "public",
    "table_name": "orders",
    "ordinal_position": 9,
    "column_name": "paid_at",
    "data_type": "timestamp with time zone",
    "udt_name": "timestamptz",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "orders",
    "ordinal_position": 10,
    "column_name": "payment_method",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "orders",
    "ordinal_position": 11,
    "column_name": "payment_note",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "orders",
    "ordinal_position": 12,
    "column_name": "confirmed_by",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "profiles",
    "ordinal_position": 1,
    "column_name": "id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "profiles",
    "ordinal_position": 2,
    "column_name": "full_name",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "profiles",
    "ordinal_position": 3,
    "column_name": "role",
    "data_type": "USER-DEFINED",
    "udt_name": "user_role",
    "is_nullable": "NO",
    "column_default": "'student'::user_role"
  },
  {
    "table_schema": "public",
    "table_name": "profiles",
    "ordinal_position": 4,
    "column_name": "created_at",
    "data_type": "timestamp with time zone",
    "udt_name": "timestamptz",
    "is_nullable": "NO",
    "column_default": "now()"
  },
  {
    "table_schema": "public",
    "table_name": "profiles",
    "ordinal_position": 5,
    "column_name": "phone",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "profiles",
    "ordinal_position": 6,
    "column_name": "phone_verified_at",
    "data_type": "timestamp with time zone",
    "udt_name": "timestamptz",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "profiles",
    "ordinal_position": 7,
    "column_name": "school_name",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "profiles",
    "ordinal_position": 8,
    "column_name": "governorate",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "profiles",
    "ordinal_position": 9,
    "column_name": "city",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "profiles",
    "ordinal_position": 10,
    "column_name": "grade_level",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "NO",
    "column_default": "'second_secondary'::text"
  },
  {
    "table_schema": "public",
    "table_name": "profiles",
    "ordinal_position": 11,
    "column_name": "education_system",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "NO",
    "column_default": "'egyptian_baccalaureate'::text"
  },
  {
    "table_schema": "public",
    "table_name": "profiles",
    "ordinal_position": 12,
    "column_name": "guardian_name",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "profiles",
    "ordinal_position": 13,
    "column_name": "guardian_phone",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "profiles",
    "ordinal_position": 14,
    "column_name": "referral_source",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "profiles",
    "ordinal_position": 15,
    "column_name": "onboarding_completed",
    "data_type": "boolean",
    "udt_name": "bool",
    "is_nullable": "NO",
    "column_default": "false"
  },
  {
    "table_schema": "public",
    "table_name": "profiles",
    "ordinal_position": 16,
    "column_name": "updated_at",
    "data_type": "timestamp with time zone",
    "udt_name": "timestamptz",
    "is_nullable": "NO",
    "column_default": "now()"
  },
  {
    "table_schema": "public",
    "table_name": "profiles",
    "ordinal_position": 17,
    "column_name": "contact_email",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "purchases",
    "ordinal_position": 1,
    "column_name": "id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": "gen_random_uuid()"
  },
  {
    "table_schema": "public",
    "table_name": "purchases",
    "ordinal_position": 2,
    "column_name": "student_id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "purchases",
    "ordinal_position": 3,
    "column_name": "lesson_id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "purchases",
    "ordinal_position": 4,
    "column_name": "order_id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "purchases",
    "ordinal_position": 5,
    "column_name": "amount_piasters",
    "data_type": "integer",
    "udt_name": "int4",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "purchases",
    "ordinal_position": 6,
    "column_name": "purchased_at",
    "data_type": "timestamp with time zone",
    "udt_name": "timestamptz",
    "is_nullable": "NO",
    "column_default": "now()"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_answers",
    "ordinal_position": 1,
    "column_name": "id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": "gen_random_uuid()"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_answers",
    "ordinal_position": 2,
    "column_name": "attempt_id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_answers",
    "ordinal_position": 3,
    "column_name": "question_id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_answers",
    "ordinal_position": 4,
    "column_name": "answer_text",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_answers",
    "ordinal_position": 5,
    "column_name": "selected_option_id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_answers",
    "ordinal_position": 6,
    "column_name": "boolean_answer",
    "data_type": "boolean",
    "udt_name": "bool",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_answers",
    "ordinal_position": 7,
    "column_name": "awarded_points",
    "data_type": "numeric",
    "udt_name": "numeric",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_answers",
    "ordinal_position": 8,
    "column_name": "feedback",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_answers",
    "ordinal_position": 9,
    "column_name": "updated_at",
    "data_type": "timestamp with time zone",
    "udt_name": "timestamptz",
    "is_nullable": "NO",
    "column_default": "now()"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "ordinal_position": 1,
    "column_name": "id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": "gen_random_uuid()"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "ordinal_position": 2,
    "column_name": "quiz_id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "ordinal_position": 3,
    "column_name": "student_id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "ordinal_position": 4,
    "column_name": "attempt_number",
    "data_type": "integer",
    "udt_name": "int4",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "ordinal_position": 5,
    "column_name": "status",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "NO",
    "column_default": "'in_progress'::text"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "ordinal_position": 6,
    "column_name": "score",
    "data_type": "numeric",
    "udt_name": "numeric",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "ordinal_position": 7,
    "column_name": "percentage",
    "data_type": "numeric",
    "udt_name": "numeric",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "ordinal_position": 8,
    "column_name": "passed",
    "data_type": "boolean",
    "udt_name": "bool",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "ordinal_position": 9,
    "column_name": "started_at",
    "data_type": "timestamp with time zone",
    "udt_name": "timestamptz",
    "is_nullable": "NO",
    "column_default": "now()"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "ordinal_position": 10,
    "column_name": "submitted_at",
    "data_type": "timestamp with time zone",
    "udt_name": "timestamptz",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "ordinal_position": 11,
    "column_name": "graded_at",
    "data_type": "timestamp with time zone",
    "udt_name": "timestamptz",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "ordinal_position": 12,
    "column_name": "updated_at",
    "data_type": "timestamp with time zone",
    "udt_name": "timestamptz",
    "is_nullable": "NO",
    "column_default": "now()"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "ordinal_position": 13,
    "column_name": "expires_at",
    "data_type": "timestamp with time zone",
    "udt_name": "timestamptz",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "ordinal_position": 14,
    "column_name": "auto_score",
    "data_type": "numeric",
    "udt_name": "numeric",
    "is_nullable": "NO",
    "column_default": "0"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "ordinal_position": 15,
    "column_name": "manual_grading_required",
    "data_type": "boolean",
    "udt_name": "bool",
    "is_nullable": "NO",
    "column_default": "false"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_question_options",
    "ordinal_position": 1,
    "column_name": "id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": "gen_random_uuid()"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_question_options",
    "ordinal_position": 2,
    "column_name": "question_id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_question_options",
    "ordinal_position": 3,
    "column_name": "option_text",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_question_options",
    "ordinal_position": 4,
    "column_name": "option_order",
    "data_type": "integer",
    "udt_name": "int4",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_questions",
    "ordinal_position": 1,
    "column_name": "id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": "gen_random_uuid()"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_questions",
    "ordinal_position": 2,
    "column_name": "quiz_id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_questions",
    "ordinal_position": 3,
    "column_name": "question_number",
    "data_type": "integer",
    "udt_name": "int4",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_questions",
    "ordinal_position": 4,
    "column_name": "question_type",
    "data_type": "USER-DEFINED",
    "udt_name": "question_type",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_questions",
    "ordinal_position": 5,
    "column_name": "question_text",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_questions",
    "ordinal_position": 6,
    "column_name": "points",
    "data_type": "numeric",
    "udt_name": "numeric",
    "is_nullable": "NO",
    "column_default": "1"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_questions",
    "ordinal_position": 7,
    "column_name": "is_required",
    "data_type": "boolean",
    "udt_name": "bool",
    "is_nullable": "NO",
    "column_default": "true"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_questions",
    "ordinal_position": 8,
    "column_name": "created_at",
    "data_type": "timestamp with time zone",
    "udt_name": "timestamptz",
    "is_nullable": "NO",
    "column_default": "now()"
  },
  {
    "table_schema": "public",
    "table_name": "quizzes",
    "ordinal_position": 1,
    "column_name": "id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "NO",
    "column_default": "gen_random_uuid()"
  },
  {
    "table_schema": "public",
    "table_name": "quizzes",
    "ordinal_position": 2,
    "column_name": "course_id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "quizzes",
    "ordinal_position": 3,
    "column_name": "lesson_id",
    "data_type": "uuid",
    "udt_name": "uuid",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "quizzes",
    "ordinal_position": 4,
    "column_name": "unit_number",
    "data_type": "integer",
    "udt_name": "int4",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "quizzes",
    "ordinal_position": 5,
    "column_name": "title",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "NO",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "quizzes",
    "ordinal_position": 6,
    "column_name": "description",
    "data_type": "text",
    "udt_name": "text",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "quizzes",
    "ordinal_position": 7,
    "column_name": "time_limit_minutes",
    "data_type": "integer",
    "udt_name": "int4",
    "is_nullable": "YES",
    "column_default": null
  },
  {
    "table_schema": "public",
    "table_name": "quizzes",
    "ordinal_position": 8,
    "column_name": "max_attempts",
    "data_type": "integer",
    "udt_name": "int4",
    "is_nullable": "NO",
    "column_default": "1"
  },
  {
    "table_schema": "public",
    "table_name": "quizzes",
    "ordinal_position": 9,
    "column_name": "pass_percent",
    "data_type": "integer",
    "udt_name": "int4",
    "is_nullable": "NO",
    "column_default": "50"
  },
  {
    "table_schema": "public",
    "table_name": "quizzes",
    "ordinal_position": 10,
    "column_name": "max_score",
    "data_type": "numeric",
    "udt_name": "numeric",
    "is_nullable": "NO",
    "column_default": "0"
  },
  {
    "table_schema": "public",
    "table_name": "quizzes",
    "ordinal_position": 11,
    "column_name": "show_results_immediately",
    "data_type": "boolean",
    "udt_name": "bool",
    "is_nullable": "NO",
    "column_default": "true"
  },
  {
    "table_schema": "public",
    "table_name": "quizzes",
    "ordinal_position": 12,
    "column_name": "show_correct_answers",
    "data_type": "boolean",
    "udt_name": "bool",
    "is_nullable": "NO",
    "column_default": "true"
  },
  {
    "table_schema": "public",
    "table_name": "quizzes",
    "ordinal_position": 13,
    "column_name": "is_published",
    "data_type": "boolean",
    "udt_name": "bool",
    "is_nullable": "NO",
    "column_default": "false"
  },
  {
    "table_schema": "public",
    "table_name": "quizzes",
    "ordinal_position": 14,
    "column_name": "created_at",
    "data_type": "timestamp with time zone",
    "udt_name": "timestamptz",
    "is_nullable": "NO",
    "column_default": "now()"
  },
  {
    "table_schema": "public",
    "table_name": "quizzes",
    "ordinal_position": 15,
    "column_name": "updated_at",
    "data_type": "timestamp with time zone",
    "udt_name": "timestamptz",
    "is_nullable": "NO",
    "column_default": "now()"
  }
]



-- 2. Primary keys, foreign keys, and unique constraints
SELECT
    tc.table_schema,
    tc.table_name,
    tc.constraint_name,
    tc.constraint_type,
    kcu.column_name,
    ccu.table_schema AS referenced_schema,
    ccu.table_name AS referenced_table,
    ccu.column_name AS referenced_column
FROM information_schema.table_constraints tc
LEFT JOIN information_schema.key_column_usage kcu
    ON tc.constraint_name = kcu.constraint_name
   AND tc.table_schema = kcu.table_schema
   AND tc.table_name = kcu.table_name
LEFT JOIN information_schema.constraint_column_usage ccu
    ON tc.constraint_name = ccu.constraint_name
   AND tc.table_schema = ccu.table_schema
   AND tc.constraint_name = ccu.constraint_name
WHERE tc.table_schema IN ('public', 'private')
  AND tc.table_name IN (
      'courses',
      'lessons',
      'lesson_content',
      'orders',
      'purchases',
      'homeworks',
      'homework_questions',
      'homework_question_options',
      'homework_submissions',
      'homework_answers',
      'lesson_progress',
      'quizzes',
      'quiz_questions',
      'quiz_question_options',
      'quiz_attempts',
      'quiz_answers',
      'profiles'
  )
ORDER BY
    tc.table_schema,
    tc.table_name,
    tc.constraint_type,
    tc.constraint_name,
    kcu.ordinal_position;

-- Result

[
  {
    "table_schema": "public",
    "table_name": "courses",
    "constraint_name": "2200_17637_1_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "courses",
    "constraint_name": "2200_17637_2_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "courses",
    "constraint_name": "2200_17637_3_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "courses",
    "constraint_name": "2200_17637_6_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "courses",
    "constraint_name": "2200_17637_7_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "courses",
    "constraint_name": "courses_pkey",
    "constraint_type": "PRIMARY KEY",
    "column_name": "id",
    "referenced_schema": "public",
    "referenced_table": "courses",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "courses",
    "constraint_name": "courses_slug_key",
    "constraint_type": "UNIQUE",
    "column_name": "slug",
    "referenced_schema": "public",
    "referenced_table": "courses",
    "referenced_column": "slug"
  },
  {
    "table_schema": "public",
    "table_name": "homework_answers",
    "constraint_name": "2200_18008_10_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_answers",
    "constraint_name": "2200_18008_11_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_answers",
    "constraint_name": "2200_18008_1_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_answers",
    "constraint_name": "2200_18008_2_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_answers",
    "constraint_name": "2200_18008_3_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_answers",
    "constraint_name": "homework_answers_question_id_fkey",
    "constraint_type": "FOREIGN KEY",
    "column_name": "question_id",
    "referenced_schema": "public",
    "referenced_table": "homework_questions",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "homework_answers",
    "constraint_name": "homework_answers_selected_option_id_fkey",
    "constraint_type": "FOREIGN KEY",
    "column_name": "selected_option_id",
    "referenced_schema": "public",
    "referenced_table": "homework_question_options",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "homework_answers",
    "constraint_name": "homework_answers_submission_id_fkey",
    "constraint_type": "FOREIGN KEY",
    "column_name": "submission_id",
    "referenced_schema": "public",
    "referenced_table": "homework_submissions",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "homework_answers",
    "constraint_name": "homework_answers_pkey",
    "constraint_type": "PRIMARY KEY",
    "column_name": "id",
    "referenced_schema": "public",
    "referenced_table": "homework_answers",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "homework_answers",
    "constraint_name": "homework_answers_submission_id_question_id_key",
    "constraint_type": "UNIQUE",
    "column_name": "submission_id",
    "referenced_schema": "public",
    "referenced_table": "homework_answers",
    "referenced_column": "submission_id"
  },
  {
    "table_schema": "public",
    "table_name": "homework_answers",
    "constraint_name": "homework_answers_submission_id_question_id_key",
    "constraint_type": "UNIQUE",
    "column_name": "submission_id",
    "referenced_schema": "public",
    "referenced_table": "homework_answers",
    "referenced_column": "question_id"
  },
  {
    "table_schema": "public",
    "table_name": "homework_answers",
    "constraint_name": "homework_answers_submission_id_question_id_key",
    "constraint_type": "UNIQUE",
    "column_name": "question_id",
    "referenced_schema": "public",
    "referenced_table": "homework_answers",
    "referenced_column": "submission_id"
  },
  {
    "table_schema": "public",
    "table_name": "homework_answers",
    "constraint_name": "homework_answers_submission_id_question_id_key",
    "constraint_type": "UNIQUE",
    "column_name": "question_id",
    "referenced_schema": "public",
    "referenced_table": "homework_answers",
    "referenced_column": "question_id"
  },
  {
    "table_schema": "public",
    "table_name": "homework_question_options",
    "constraint_name": "2200_17992_1_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_question_options",
    "constraint_name": "2200_17992_2_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_question_options",
    "constraint_name": "2200_17992_3_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_question_options",
    "constraint_name": "2200_17992_5_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_question_options",
    "constraint_name": "homework_question_options_question_id_fkey",
    "constraint_type": "FOREIGN KEY",
    "column_name": "question_id",
    "referenced_schema": "public",
    "referenced_table": "homework_questions",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "homework_question_options",
    "constraint_name": "homework_question_options_pkey",
    "constraint_type": "PRIMARY KEY",
    "column_name": "id",
    "referenced_schema": "public",
    "referenced_table": "homework_question_options",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "homework_question_options",
    "constraint_name": "homework_question_options_question_id_option_order_key",
    "constraint_type": "UNIQUE",
    "column_name": "question_id",
    "referenced_schema": "public",
    "referenced_table": "homework_question_options",
    "referenced_column": "option_order"
  },
  {
    "table_schema": "public",
    "table_name": "homework_question_options",
    "constraint_name": "homework_question_options_question_id_option_order_key",
    "constraint_type": "UNIQUE",
    "column_name": "question_id",
    "referenced_schema": "public",
    "referenced_table": "homework_question_options",
    "referenced_column": "question_id"
  },
  {
    "table_schema": "public",
    "table_name": "homework_question_options",
    "constraint_name": "homework_question_options_question_id_option_order_key",
    "constraint_type": "UNIQUE",
    "column_name": "option_order",
    "referenced_schema": "public",
    "referenced_table": "homework_question_options",
    "referenced_column": "option_order"
  },
  {
    "table_schema": "public",
    "table_name": "homework_question_options",
    "constraint_name": "homework_question_options_question_id_option_order_key",
    "constraint_type": "UNIQUE",
    "column_name": "option_order",
    "referenced_schema": "public",
    "referenced_table": "homework_question_options",
    "referenced_column": "question_id"
  },
  {
    "table_schema": "public",
    "table_name": "homework_questions",
    "constraint_name": "2200_17973_10_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_questions",
    "constraint_name": "2200_17973_1_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_questions",
    "constraint_name": "2200_17973_2_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_questions",
    "constraint_name": "2200_17973_3_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_questions",
    "constraint_name": "2200_17973_4_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_questions",
    "constraint_name": "2200_17973_5_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_questions",
    "constraint_name": "2200_17973_6_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_questions",
    "constraint_name": "2200_17973_9_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_questions",
    "constraint_name": "homework_questions_points_check",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": "public",
    "referenced_table": "homework_questions",
    "referenced_column": "points"
  },
  {
    "table_schema": "public",
    "table_name": "homework_questions",
    "constraint_name": "homework_questions_homework_id_fkey",
    "constraint_type": "FOREIGN KEY",
    "column_name": "homework_id",
    "referenced_schema": "public",
    "referenced_table": "homeworks",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "homework_questions",
    "constraint_name": "homework_questions_pkey",
    "constraint_type": "PRIMARY KEY",
    "column_name": "id",
    "referenced_schema": "public",
    "referenced_table": "homework_questions",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "homework_questions",
    "constraint_name": "homework_questions_homework_id_question_number_key",
    "constraint_type": "UNIQUE",
    "column_name": "homework_id",
    "referenced_schema": "public",
    "referenced_table": "homework_questions",
    "referenced_column": "question_number"
  },
  {
    "table_schema": "public",
    "table_name": "homework_questions",
    "constraint_name": "homework_questions_homework_id_question_number_key",
    "constraint_type": "UNIQUE",
    "column_name": "homework_id",
    "referenced_schema": "public",
    "referenced_table": "homework_questions",
    "referenced_column": "homework_id"
  },
  {
    "table_schema": "public",
    "table_name": "homework_questions",
    "constraint_name": "homework_questions_homework_id_question_number_key",
    "constraint_type": "UNIQUE",
    "column_name": "question_number",
    "referenced_schema": "public",
    "referenced_table": "homework_questions",
    "referenced_column": "question_number"
  },
  {
    "table_schema": "public",
    "table_name": "homework_questions",
    "constraint_name": "homework_questions_homework_id_question_number_key",
    "constraint_type": "UNIQUE",
    "column_name": "question_number",
    "referenced_schema": "public",
    "referenced_table": "homework_questions",
    "referenced_column": "homework_id"
  },
  {
    "table_schema": "public",
    "table_name": "homework_submissions",
    "constraint_name": "2200_17750_12_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_submissions",
    "constraint_name": "2200_17750_13_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_submissions",
    "constraint_name": "2200_17750_14_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_submissions",
    "constraint_name": "2200_17750_15_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_submissions",
    "constraint_name": "2200_17750_1_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_submissions",
    "constraint_name": "2200_17750_2_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_submissions",
    "constraint_name": "2200_17750_3_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_submissions",
    "constraint_name": "2200_17750_6_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homework_submissions",
    "constraint_name": "homework_submissions_graded_by_fkey",
    "constraint_type": "FOREIGN KEY",
    "column_name": "graded_by",
    "referenced_schema": "public",
    "referenced_table": "profiles",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "homework_submissions",
    "constraint_name": "homework_submissions_homework_id_fkey",
    "constraint_type": "FOREIGN KEY",
    "column_name": "homework_id",
    "referenced_schema": "public",
    "referenced_table": "homeworks",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "homework_submissions",
    "constraint_name": "homework_submissions_student_id_fkey",
    "constraint_type": "FOREIGN KEY",
    "column_name": "student_id",
    "referenced_schema": "public",
    "referenced_table": "profiles",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "homework_submissions",
    "constraint_name": "homework_submissions_pkey",
    "constraint_type": "PRIMARY KEY",
    "column_name": "id",
    "referenced_schema": "public",
    "referenced_table": "homework_submissions",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "homework_submissions",
    "constraint_name": "homework_submissions_homework_id_student_id_key",
    "constraint_type": "UNIQUE",
    "column_name": "homework_id",
    "referenced_schema": "public",
    "referenced_table": "homework_submissions",
    "referenced_column": "homework_id"
  },
  {
    "table_schema": "public",
    "table_name": "homework_submissions",
    "constraint_name": "homework_submissions_homework_id_student_id_key",
    "constraint_type": "UNIQUE",
    "column_name": "homework_id",
    "referenced_schema": "public",
    "referenced_table": "homework_submissions",
    "referenced_column": "student_id"
  },
  {
    "table_schema": "public",
    "table_name": "homework_submissions",
    "constraint_name": "homework_submissions_homework_id_student_id_key",
    "constraint_type": "UNIQUE",
    "column_name": "student_id",
    "referenced_schema": "public",
    "referenced_table": "homework_submissions",
    "referenced_column": "homework_id"
  },
  {
    "table_schema": "public",
    "table_name": "homework_submissions",
    "constraint_name": "homework_submissions_homework_id_student_id_key",
    "constraint_type": "UNIQUE",
    "column_name": "student_id",
    "referenced_schema": "public",
    "referenced_table": "homework_submissions",
    "referenced_column": "student_id"
  },
  {
    "table_schema": "public",
    "table_name": "homeworks",
    "constraint_name": "2200_17733_10_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homeworks",
    "constraint_name": "2200_17733_1_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homeworks",
    "constraint_name": "2200_17733_2_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homeworks",
    "constraint_name": "2200_17733_3_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homeworks",
    "constraint_name": "2200_17733_4_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homeworks",
    "constraint_name": "2200_17733_5_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homeworks",
    "constraint_name": "2200_17733_6_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homeworks",
    "constraint_name": "2200_17733_8_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homeworks",
    "constraint_name": "2200_17733_9_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "homeworks",
    "constraint_name": "homeworks_lesson_id_fkey",
    "constraint_type": "FOREIGN KEY",
    "column_name": "lesson_id",
    "referenced_schema": "public",
    "referenced_table": "lessons",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "homeworks",
    "constraint_name": "homeworks_pkey",
    "constraint_type": "PRIMARY KEY",
    "column_name": "id",
    "referenced_schema": "public",
    "referenced_table": "homeworks",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "lesson_content",
    "constraint_name": "2200_17671_1_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "lesson_content",
    "constraint_name": "2200_17671_5_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "lesson_content",
    "constraint_name": "lesson_content_lesson_id_fkey",
    "constraint_type": "FOREIGN KEY",
    "column_name": "lesson_id",
    "referenced_schema": "public",
    "referenced_table": "lessons",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "lesson_content",
    "constraint_name": "lesson_content_pkey",
    "constraint_type": "PRIMARY KEY",
    "column_name": "lesson_id",
    "referenced_schema": "public",
    "referenced_table": "lesson_content",
    "referenced_column": "lesson_id"
  },
  {
    "table_schema": "public",
    "table_name": "lesson_progress",
    "constraint_name": "2200_17903_10_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "lesson_progress",
    "constraint_name": "2200_17903_1_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "lesson_progress",
    "constraint_name": "2200_17903_2_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "lesson_progress",
    "constraint_name": "2200_17903_3_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "lesson_progress",
    "constraint_name": "2200_17903_4_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "lesson_progress",
    "constraint_name": "2200_17903_5_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "lesson_progress",
    "constraint_name": "2200_17903_6_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "lesson_progress",
    "constraint_name": "2200_17903_8_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "lesson_progress",
    "constraint_name": "2200_17903_9_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "lesson_progress",
    "constraint_name": "lesson_progress_progress_percent_check",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": "public",
    "referenced_table": "lesson_progress",
    "referenced_column": "progress_percent"
  },
  {
    "table_schema": "public",
    "table_name": "lesson_progress",
    "constraint_name": "lesson_progress_lesson_id_fkey",
    "constraint_type": "FOREIGN KEY",
    "column_name": "lesson_id",
    "referenced_schema": "public",
    "referenced_table": "lessons",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "lesson_progress",
    "constraint_name": "lesson_progress_student_id_fkey",
    "constraint_type": "FOREIGN KEY",
    "column_name": "student_id",
    "referenced_schema": "public",
    "referenced_table": "profiles",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "lesson_progress",
    "constraint_name": "lesson_progress_pkey",
    "constraint_type": "PRIMARY KEY",
    "column_name": "id",
    "referenced_schema": "public",
    "referenced_table": "lesson_progress",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "lesson_progress",
    "constraint_name": "lesson_progress_student_id_lesson_id_key",
    "constraint_type": "UNIQUE",
    "column_name": "student_id",
    "referenced_schema": "public",
    "referenced_table": "lesson_progress",
    "referenced_column": "student_id"
  },
  {
    "table_schema": "public",
    "table_name": "lesson_progress",
    "constraint_name": "lesson_progress_student_id_lesson_id_key",
    "constraint_type": "UNIQUE",
    "column_name": "student_id",
    "referenced_schema": "public",
    "referenced_table": "lesson_progress",
    "referenced_column": "lesson_id"
  },
  {
    "table_schema": "public",
    "table_name": "lesson_progress",
    "constraint_name": "lesson_progress_student_id_lesson_id_key",
    "constraint_type": "UNIQUE",
    "column_name": "lesson_id",
    "referenced_schema": "public",
    "referenced_table": "lesson_progress",
    "referenced_column": "lesson_id"
  },
  {
    "table_schema": "public",
    "table_name": "lesson_progress",
    "constraint_name": "lesson_progress_student_id_lesson_id_key",
    "constraint_type": "UNIQUE",
    "column_name": "lesson_id",
    "referenced_schema": "public",
    "referenced_table": "lesson_progress",
    "referenced_column": "student_id"
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "constraint_name": "2200_17649_10_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "constraint_name": "2200_17649_11_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "constraint_name": "2200_17649_1_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "constraint_name": "2200_17649_2_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "constraint_name": "2200_17649_3_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "constraint_name": "2200_17649_4_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "constraint_name": "2200_17649_6_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "constraint_name": "2200_17649_8_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "constraint_name": "2200_17649_9_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "constraint_name": "lessons_price_piasters_check",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": "public",
    "referenced_table": "lessons",
    "referenced_column": "price_piasters"
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "constraint_name": "lessons_course_id_fkey",
    "constraint_type": "FOREIGN KEY",
    "column_name": "course_id",
    "referenced_schema": "public",
    "referenced_table": "courses",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "constraint_name": "lessons_pkey",
    "constraint_type": "PRIMARY KEY",
    "column_name": "id",
    "referenced_schema": "public",
    "referenced_table": "lessons",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "constraint_name": "lessons_course_id_lesson_number_key",
    "constraint_type": "UNIQUE",
    "column_name": "course_id",
    "referenced_schema": "public",
    "referenced_table": "lessons",
    "referenced_column": "lesson_number"
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "constraint_name": "lessons_course_id_lesson_number_key",
    "constraint_type": "UNIQUE",
    "column_name": "course_id",
    "referenced_schema": "public",
    "referenced_table": "lessons",
    "referenced_column": "course_id"
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "constraint_name": "lessons_course_id_lesson_number_key",
    "constraint_type": "UNIQUE",
    "column_name": "lesson_number",
    "referenced_schema": "public",
    "referenced_table": "lessons",
    "referenced_column": "course_id"
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "constraint_name": "lessons_course_id_lesson_number_key",
    "constraint_type": "UNIQUE",
    "column_name": "lesson_number",
    "referenced_schema": "public",
    "referenced_table": "lessons",
    "referenced_column": "lesson_number"
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "constraint_name": "lessons_course_id_slug_key",
    "constraint_type": "UNIQUE",
    "column_name": "course_id",
    "referenced_schema": "public",
    "referenced_table": "lessons",
    "referenced_column": "slug"
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "constraint_name": "lessons_course_id_slug_key",
    "constraint_type": "UNIQUE",
    "column_name": "course_id",
    "referenced_schema": "public",
    "referenced_table": "lessons",
    "referenced_column": "course_id"
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "constraint_name": "lessons_course_id_slug_key",
    "constraint_type": "UNIQUE",
    "column_name": "slug",
    "referenced_schema": "public",
    "referenced_table": "lessons",
    "referenced_column": "slug"
  },
  {
    "table_schema": "public",
    "table_name": "lessons",
    "constraint_name": "lessons_course_id_slug_key",
    "constraint_type": "UNIQUE",
    "column_name": "slug",
    "referenced_schema": "public",
    "referenced_table": "lessons",
    "referenced_column": "course_id"
  },
  {
    "table_schema": "public",
    "table_name": "orders",
    "constraint_name": "2200_17684_1_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "orders",
    "constraint_name": "2200_17684_2_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "orders",
    "constraint_name": "2200_17684_3_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "orders",
    "constraint_name": "2200_17684_4_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "orders",
    "constraint_name": "2200_17684_5_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "orders",
    "constraint_name": "2200_17684_7_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "orders",
    "constraint_name": "2200_17684_8_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "orders",
    "constraint_name": "orders_amount_piasters_check",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": "public",
    "referenced_table": "orders",
    "referenced_column": "amount_piasters"
  },
  {
    "table_schema": "public",
    "table_name": "orders",
    "constraint_name": "orders_confirmed_by_fkey",
    "constraint_type": "FOREIGN KEY",
    "column_name": "confirmed_by",
    "referenced_schema": "public",
    "referenced_table": "profiles",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "orders",
    "constraint_name": "orders_lesson_id_fkey",
    "constraint_type": "FOREIGN KEY",
    "column_name": "lesson_id",
    "referenced_schema": "public",
    "referenced_table": "lessons",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "orders",
    "constraint_name": "orders_student_id_fkey",
    "constraint_type": "FOREIGN KEY",
    "column_name": "student_id",
    "referenced_schema": "public",
    "referenced_table": "profiles",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "orders",
    "constraint_name": "orders_pkey",
    "constraint_type": "PRIMARY KEY",
    "column_name": "id",
    "referenced_schema": "public",
    "referenced_table": "orders",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "profiles",
    "constraint_name": "2200_17623_10_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "profiles",
    "constraint_name": "2200_17623_11_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "profiles",
    "constraint_name": "2200_17623_15_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "profiles",
    "constraint_name": "2200_17623_16_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "profiles",
    "constraint_name": "2200_17623_1_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "profiles",
    "constraint_name": "2200_17623_3_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "profiles",
    "constraint_name": "2200_17623_4_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "profiles",
    "constraint_name": "profiles_phone_format_check",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": "public",
    "referenced_table": "profiles",
    "referenced_column": "phone"
  },
  {
    "table_schema": "public",
    "table_name": "profiles",
    "constraint_name": "profiles_id_fkey",
    "constraint_type": "FOREIGN KEY",
    "column_name": "id",
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "profiles",
    "constraint_name": "profiles_pkey",
    "constraint_type": "PRIMARY KEY",
    "column_name": "id",
    "referenced_schema": "public",
    "referenced_table": "profiles",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "profiles",
    "constraint_name": "profiles_phone_key",
    "constraint_type": "UNIQUE",
    "column_name": "phone",
    "referenced_schema": "public",
    "referenced_table": "profiles",
    "referenced_column": "phone"
  },
  {
    "table_schema": "public",
    "table_name": "purchases",
    "constraint_name": "2200_17706_1_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "purchases",
    "constraint_name": "2200_17706_2_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "purchases",
    "constraint_name": "2200_17706_3_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "purchases",
    "constraint_name": "2200_17706_5_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "purchases",
    "constraint_name": "2200_17706_6_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "purchases",
    "constraint_name": "purchases_amount_piasters_check",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": "public",
    "referenced_table": "purchases",
    "referenced_column": "amount_piasters"
  },
  {
    "table_schema": "public",
    "table_name": "purchases",
    "constraint_name": "purchases_lesson_id_fkey",
    "constraint_type": "FOREIGN KEY",
    "column_name": "lesson_id",
    "referenced_schema": "public",
    "referenced_table": "lessons",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "purchases",
    "constraint_name": "purchases_order_id_fkey",
    "constraint_type": "FOREIGN KEY",
    "column_name": "order_id",
    "referenced_schema": "public",
    "referenced_table": "orders",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "purchases",
    "constraint_name": "purchases_student_id_fkey",
    "constraint_type": "FOREIGN KEY",
    "column_name": "student_id",
    "referenced_schema": "public",
    "referenced_table": "profiles",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "purchases",
    "constraint_name": "purchases_pkey",
    "constraint_type": "PRIMARY KEY",
    "column_name": "id",
    "referenced_schema": "public",
    "referenced_table": "purchases",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "purchases",
    "constraint_name": "purchases_order_id_key",
    "constraint_type": "UNIQUE",
    "column_name": "order_id",
    "referenced_schema": "public",
    "referenced_table": "purchases",
    "referenced_column": "order_id"
  },
  {
    "table_schema": "public",
    "table_name": "purchases",
    "constraint_name": "purchases_student_id_lesson_id_key",
    "constraint_type": "UNIQUE",
    "column_name": "student_id",
    "referenced_schema": "public",
    "referenced_table": "purchases",
    "referenced_column": "lesson_id"
  },
  {
    "table_schema": "public",
    "table_name": "purchases",
    "constraint_name": "purchases_student_id_lesson_id_key",
    "constraint_type": "UNIQUE",
    "column_name": "student_id",
    "referenced_schema": "public",
    "referenced_table": "purchases",
    "referenced_column": "student_id"
  },
  {
    "table_schema": "public",
    "table_name": "purchases",
    "constraint_name": "purchases_student_id_lesson_id_key",
    "constraint_type": "UNIQUE",
    "column_name": "lesson_id",
    "referenced_schema": "public",
    "referenced_table": "purchases",
    "referenced_column": "lesson_id"
  },
  {
    "table_schema": "public",
    "table_name": "purchases",
    "constraint_name": "purchases_student_id_lesson_id_key",
    "constraint_type": "UNIQUE",
    "column_name": "lesson_id",
    "referenced_schema": "public",
    "referenced_table": "purchases",
    "referenced_column": "student_id"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_answers",
    "constraint_name": "2200_18280_1_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_answers",
    "constraint_name": "2200_18280_2_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_answers",
    "constraint_name": "2200_18280_3_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_answers",
    "constraint_name": "2200_18280_9_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_answers",
    "constraint_name": "quiz_answers_attempt_id_fkey",
    "constraint_type": "FOREIGN KEY",
    "column_name": "attempt_id",
    "referenced_schema": "public",
    "referenced_table": "quiz_attempts",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_answers",
    "constraint_name": "quiz_answers_question_id_fkey",
    "constraint_type": "FOREIGN KEY",
    "column_name": "question_id",
    "referenced_schema": "public",
    "referenced_table": "quiz_questions",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_answers",
    "constraint_name": "quiz_answers_selected_option_id_fkey",
    "constraint_type": "FOREIGN KEY",
    "column_name": "selected_option_id",
    "referenced_schema": "public",
    "referenced_table": "quiz_question_options",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_answers",
    "constraint_name": "quiz_answers_pkey",
    "constraint_type": "PRIMARY KEY",
    "column_name": "id",
    "referenced_schema": "public",
    "referenced_table": "quiz_answers",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_answers",
    "constraint_name": "quiz_answers_attempt_id_question_id_key",
    "constraint_type": "UNIQUE",
    "column_name": "attempt_id",
    "referenced_schema": "public",
    "referenced_table": "quiz_answers",
    "referenced_column": "question_id"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_answers",
    "constraint_name": "quiz_answers_attempt_id_question_id_key",
    "constraint_type": "UNIQUE",
    "column_name": "attempt_id",
    "referenced_schema": "public",
    "referenced_table": "quiz_answers",
    "referenced_column": "attempt_id"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_answers",
    "constraint_name": "quiz_answers_attempt_id_question_id_key",
    "constraint_type": "UNIQUE",
    "column_name": "question_id",
    "referenced_schema": "public",
    "referenced_table": "quiz_answers",
    "referenced_column": "question_id"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_answers",
    "constraint_name": "quiz_answers_attempt_id_question_id_key",
    "constraint_type": "UNIQUE",
    "column_name": "question_id",
    "referenced_schema": "public",
    "referenced_table": "quiz_answers",
    "referenced_column": "attempt_id"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "constraint_name": "2200_18255_12_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "constraint_name": "2200_18255_14_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "constraint_name": "2200_18255_15_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "constraint_name": "2200_18255_1_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "constraint_name": "2200_18255_2_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "constraint_name": "2200_18255_3_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "constraint_name": "2200_18255_4_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "constraint_name": "2200_18255_5_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "constraint_name": "2200_18255_9_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "constraint_name": "quiz_attempts_attempt_number_check",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": "public",
    "referenced_table": "quiz_attempts",
    "referenced_column": "attempt_number"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "constraint_name": "quiz_attempts_status_check",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": "public",
    "referenced_table": "quiz_attempts",
    "referenced_column": "status"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "constraint_name": "quiz_attempts_quiz_id_fkey",
    "constraint_type": "FOREIGN KEY",
    "column_name": "quiz_id",
    "referenced_schema": "public",
    "referenced_table": "quizzes",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "constraint_name": "quiz_attempts_student_id_fkey",
    "constraint_type": "FOREIGN KEY",
    "column_name": "student_id",
    "referenced_schema": "public",
    "referenced_table": "profiles",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "constraint_name": "quiz_attempts_pkey",
    "constraint_type": "PRIMARY KEY",
    "column_name": "id",
    "referenced_schema": "public",
    "referenced_table": "quiz_attempts",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "constraint_name": "quiz_attempts_quiz_id_student_id_attempt_number_key",
    "constraint_type": "UNIQUE",
    "column_name": "quiz_id",
    "referenced_schema": "public",
    "referenced_table": "quiz_attempts",
    "referenced_column": "attempt_number"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "constraint_name": "quiz_attempts_quiz_id_student_id_attempt_number_key",
    "constraint_type": "UNIQUE",
    "column_name": "quiz_id",
    "referenced_schema": "public",
    "referenced_table": "quiz_attempts",
    "referenced_column": "quiz_id"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "constraint_name": "quiz_attempts_quiz_id_student_id_attempt_number_key",
    "constraint_type": "UNIQUE",
    "column_name": "quiz_id",
    "referenced_schema": "public",
    "referenced_table": "quiz_attempts",
    "referenced_column": "student_id"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "constraint_name": "quiz_attempts_quiz_id_student_id_attempt_number_key",
    "constraint_type": "UNIQUE",
    "column_name": "student_id",
    "referenced_schema": "public",
    "referenced_table": "quiz_attempts",
    "referenced_column": "student_id"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "constraint_name": "quiz_attempts_quiz_id_student_id_attempt_number_key",
    "constraint_type": "UNIQUE",
    "column_name": "student_id",
    "referenced_schema": "public",
    "referenced_table": "quiz_attempts",
    "referenced_column": "attempt_number"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "constraint_name": "quiz_attempts_quiz_id_student_id_attempt_number_key",
    "constraint_type": "UNIQUE",
    "column_name": "student_id",
    "referenced_schema": "public",
    "referenced_table": "quiz_attempts",
    "referenced_column": "quiz_id"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "constraint_name": "quiz_attempts_quiz_id_student_id_attempt_number_key",
    "constraint_type": "UNIQUE",
    "column_name": "attempt_number",
    "referenced_schema": "public",
    "referenced_table": "quiz_attempts",
    "referenced_column": "quiz_id"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "constraint_name": "quiz_attempts_quiz_id_student_id_attempt_number_key",
    "constraint_type": "UNIQUE",
    "column_name": "attempt_number",
    "referenced_schema": "public",
    "referenced_table": "quiz_attempts",
    "referenced_column": "student_id"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_attempts",
    "constraint_name": "quiz_attempts_quiz_id_student_id_attempt_number_key",
    "constraint_type": "UNIQUE",
    "column_name": "attempt_number",
    "referenced_schema": "public",
    "referenced_table": "quiz_attempts",
    "referenced_column": "attempt_number"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_question_options",
    "constraint_name": "2200_18223_1_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_question_options",
    "constraint_name": "2200_18223_2_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_question_options",
    "constraint_name": "2200_18223_3_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_question_options",
    "constraint_name": "2200_18223_4_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_question_options",
    "constraint_name": "quiz_question_options_question_id_fkey",
    "constraint_type": "FOREIGN KEY",
    "column_name": "question_id",
    "referenced_schema": "public",
    "referenced_table": "quiz_questions",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_question_options",
    "constraint_name": "quiz_question_options_pkey",
    "constraint_type": "PRIMARY KEY",
    "column_name": "id",
    "referenced_schema": "public",
    "referenced_table": "quiz_question_options",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_question_options",
    "constraint_name": "quiz_question_options_question_id_option_order_key",
    "constraint_type": "UNIQUE",
    "column_name": "question_id",
    "referenced_schema": "public",
    "referenced_table": "quiz_question_options",
    "referenced_column": "option_order"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_question_options",
    "constraint_name": "quiz_question_options_question_id_option_order_key",
    "constraint_type": "UNIQUE",
    "column_name": "question_id",
    "referenced_schema": "public",
    "referenced_table": "quiz_question_options",
    "referenced_column": "question_id"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_question_options",
    "constraint_name": "quiz_question_options_question_id_option_order_key",
    "constraint_type": "UNIQUE",
    "column_name": "option_order",
    "referenced_schema": "public",
    "referenced_table": "quiz_question_options",
    "referenced_column": "option_order"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_question_options",
    "constraint_name": "quiz_question_options_question_id_option_order_key",
    "constraint_type": "UNIQUE",
    "column_name": "option_order",
    "referenced_schema": "public",
    "referenced_table": "quiz_question_options",
    "referenced_column": "question_id"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_questions",
    "constraint_name": "2200_18204_1_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_questions",
    "constraint_name": "2200_18204_2_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_questions",
    "constraint_name": "2200_18204_3_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_questions",
    "constraint_name": "2200_18204_4_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_questions",
    "constraint_name": "2200_18204_5_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_questions",
    "constraint_name": "2200_18204_6_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_questions",
    "constraint_name": "2200_18204_7_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_questions",
    "constraint_name": "2200_18204_8_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quiz_questions",
    "constraint_name": "quiz_questions_points_check",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": "public",
    "referenced_table": "quiz_questions",
    "referenced_column": "points"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_questions",
    "constraint_name": "quiz_questions_quiz_id_fkey",
    "constraint_type": "FOREIGN KEY",
    "column_name": "quiz_id",
    "referenced_schema": "public",
    "referenced_table": "quizzes",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_questions",
    "constraint_name": "quiz_questions_pkey",
    "constraint_type": "PRIMARY KEY",
    "column_name": "id",
    "referenced_schema": "public",
    "referenced_table": "quiz_questions",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_questions",
    "constraint_name": "quiz_questions_quiz_id_question_number_key",
    "constraint_type": "UNIQUE",
    "column_name": "quiz_id",
    "referenced_schema": "public",
    "referenced_table": "quiz_questions",
    "referenced_column": "quiz_id"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_questions",
    "constraint_name": "quiz_questions_quiz_id_question_number_key",
    "constraint_type": "UNIQUE",
    "column_name": "quiz_id",
    "referenced_schema": "public",
    "referenced_table": "quiz_questions",
    "referenced_column": "question_number"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_questions",
    "constraint_name": "quiz_questions_quiz_id_question_number_key",
    "constraint_type": "UNIQUE",
    "column_name": "question_number",
    "referenced_schema": "public",
    "referenced_table": "quiz_questions",
    "referenced_column": "question_number"
  },
  {
    "table_schema": "public",
    "table_name": "quiz_questions",
    "constraint_name": "quiz_questions_quiz_id_question_number_key",
    "constraint_type": "UNIQUE",
    "column_name": "question_number",
    "referenced_schema": "public",
    "referenced_table": "quiz_questions",
    "referenced_column": "quiz_id"
  },
  {
    "table_schema": "public",
    "table_name": "quizzes",
    "constraint_name": "2200_18174_10_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quizzes",
    "constraint_name": "2200_18174_11_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quizzes",
    "constraint_name": "2200_18174_12_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quizzes",
    "constraint_name": "2200_18174_13_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quizzes",
    "constraint_name": "2200_18174_14_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quizzes",
    "constraint_name": "2200_18174_15_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quizzes",
    "constraint_name": "2200_18174_1_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quizzes",
    "constraint_name": "2200_18174_5_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quizzes",
    "constraint_name": "2200_18174_8_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quizzes",
    "constraint_name": "2200_18174_9_not_null",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": null,
    "referenced_table": null,
    "referenced_column": null
  },
  {
    "table_schema": "public",
    "table_name": "quizzes",
    "constraint_name": "quizzes_max_attempts_check",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": "public",
    "referenced_table": "quizzes",
    "referenced_column": "max_attempts"
  },
  {
    "table_schema": "public",
    "table_name": "quizzes",
    "constraint_name": "quizzes_max_score_check",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": "public",
    "referenced_table": "quizzes",
    "referenced_column": "max_score"
  },
  {
    "table_schema": "public",
    "table_name": "quizzes",
    "constraint_name": "quizzes_pass_percent_check",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": "public",
    "referenced_table": "quizzes",
    "referenced_column": "pass_percent"
  },
  {
    "table_schema": "public",
    "table_name": "quizzes",
    "constraint_name": "quizzes_time_limit_minutes_check",
    "constraint_type": "CHECK",
    "column_name": null,
    "referenced_schema": "public",
    "referenced_table": "quizzes",
    "referenced_column": "time_limit_minutes"
  },
  {
    "table_schema": "public",
    "table_name": "quizzes",
    "constraint_name": "quizzes_course_id_fkey",
    "constraint_type": "FOREIGN KEY",
    "column_name": "course_id",
    "referenced_schema": "public",
    "referenced_table": "courses",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "quizzes",
    "constraint_name": "quizzes_lesson_id_fkey",
    "constraint_type": "FOREIGN KEY",
    "column_name": "lesson_id",
    "referenced_schema": "public",
    "referenced_table": "lessons",
    "referenced_column": "id"
  },
  {
    "table_schema": "public",
    "table_name": "quizzes",
    "constraint_name": "quizzes_pkey",
    "constraint_type": "PRIMARY KEY",
    "column_name": "id",
    "referenced_schema": "public",
    "referenced_table": "quizzes",
    "referenced_column": "id"
  }
]

-- 3. Existing courses
SELECT
    *
FROM public.courses
ORDER BY
    created_at NULLS FIRST,
    id;

-- Result

[
  {
    "id": "6675db5a-1946-4368-aedc-b65f3339cdef",
    "title": "Programming - البكالوريا المصرية",
    "slug": "programming-baccalaureate",
    "description": "Programming course with Eng. Hakim Magdy for second secondary students in the Egyptian Baccalaureate system.",
    "cover_image_url": null,
    "is_published": true,
    "created_at": "2026-09-20 13:10:18.848481+00"
  }
]


-- 4. Existing lessons grouped by course
SELECT
    l.course_id,
    c.title AS course_title,
    c.slug AS course_slug,
    COUNT(*) AS lesson_count,
    COUNT(*) FILTER (WHERE l.is_published = true) AS published_lesson_count
FROM public.lessons l
LEFT JOIN public.courses c
    ON c.id = l.course_id
GROUP BY
    l.course_id,
    c.title,
    c.slug
ORDER BY
    c.title NULLS LAST;

-- Result 
[
  {
    "course_id": "6675db5a-1946-4368-aedc-b65f3339cdef",
    "course_title": "Programming - البكالوريا المصرية",
    "course_slug": "programming-baccalaureate",
    "lesson_count": 23,
    "published_lesson_count": 6
  }
]

-- 5. Existing lessons and their course relationship
SELECT
    l.id AS lesson_id,
    l.title AS lesson_title,
    l.slug AS lesson_slug,
    l.course_id,
    c.title AS course_title,
    c.slug AS course_slug,
    l.is_published,
    l.is_free,
    l.lesson_number
FROM public.lessons l
LEFT JOIN public.courses c
    ON c.id = l.course_id
ORDER BY
    c.title NULLS LAST,
    l.lesson_number NULLS LAST,
    l.created_at;

--Result 
[
  {
    "lesson_id": "19c825fd-e04f-4d9a-a5a4-296181e130b9",
    "lesson_title": "Unit 1 Lesson 1",
    "lesson_slug": "unit-1-lesson-1",
    "course_id": "6675db5a-1946-4368-aedc-b65f3339cdef",
    "course_title": "Programming - البكالوريا المصرية",
    "course_slug": "programming-baccalaureate",
    "is_published": true,
    "is_free": true,
    "lesson_number": 1
  },
  {
    "lesson_id": "8a372769-9382-49ed-ad50-cd4110e11699",
    "lesson_title": "Unit 1 Lesson 2",
    "lesson_slug": "unit-1-lesson-2",
    "course_id": "6675db5a-1946-4368-aedc-b65f3339cdef",
    "course_title": "Programming - البكالوريا المصرية",
    "course_slug": "programming-baccalaureate",
    "is_published": true,
    "is_free": false,
    "lesson_number": 2
  },
  {
    "lesson_id": "9490f5f6-a2ba-4544-ab69-e6d7dedb00b7",
    "lesson_title": "Unit 1 Lesson 3",
    "lesson_slug": "unit-1-lesson-3",
    "course_id": "6675db5a-1946-4368-aedc-b65f3339cdef",
    "course_title": "Programming - البكالوريا المصرية",
    "course_slug": "programming-baccalaureate",
    "is_published": true,
    "is_free": false,
    "lesson_number": 3
  },
  {
    "lesson_id": "150465d9-db15-45bb-a89e-22263d4878b8",
    "lesson_title": "Unit 1 Lesson 4",
    "lesson_slug": "unit-1-lesson-4",
    "course_id": "6675db5a-1946-4368-aedc-b65f3339cdef",
    "course_title": "Programming - البكالوريا المصرية",
    "course_slug": "programming-baccalaureate",
    "is_published": true,
    "is_free": false,
    "lesson_number": 4
  },
  {
    "lesson_id": "f32e4693-f053-485e-904b-19d21eca542a",
    "lesson_title": "Unit 2 Lesson 1",
    "lesson_slug": "unit-2-lesson-1",
    "course_id": "6675db5a-1946-4368-aedc-b65f3339cdef",
    "course_title": "Programming - البكالوريا المصرية",
    "course_slug": "programming-baccalaureate",
    "is_published": true,
    "is_free": false,
    "lesson_number": 5
  },
  {
    "lesson_id": "a9a2557a-0d2a-4b5f-8508-f6c8ac17dd48",
    "lesson_title": "Unit 2 Lesson 2",
    "lesson_slug": "unit-2-lesson-2",
    "course_id": "6675db5a-1946-4368-aedc-b65f3339cdef",
    "course_title": "Programming - البكالوريا المصرية",
    "course_slug": "programming-baccalaureate",
    "is_published": false,
    "is_free": false,
    "lesson_number": 6
  },
  {
    "lesson_id": "5148572c-ea1a-410a-8a25-133363704d7d",
    "lesson_title": "Unit 2 Lesson 3",
    "lesson_slug": "unit-2-lesson-3",
    "course_id": "6675db5a-1946-4368-aedc-b65f3339cdef",
    "course_title": "Programming - البكالوريا المصرية",
    "course_slug": "programming-baccalaureate",
    "is_published": true,
    "is_free": true,
    "lesson_number": 7
  },
  {
    "lesson_id": "ff500deb-d367-4faa-940f-afa048390baa",
    "lesson_title": "Unit 3 Lesson 1",
    "lesson_slug": "unit-3-lesson-1",
    "course_id": "6675db5a-1946-4368-aedc-b65f3339cdef",
    "course_title": "Programming - البكالوريا المصرية",
    "course_slug": "programming-baccalaureate",
    "is_published": false,
    "is_free": false,
    "lesson_number": 8
  },
  {
    "lesson_id": "4026c29f-39f3-4b3a-be7e-5d7ba12d79bc",
    "lesson_title": "Unit 3 Lesson 2",
    "lesson_slug": "unit-3-lesson-2",
    "course_id": "6675db5a-1946-4368-aedc-b65f3339cdef",
    "course_title": "Programming - البكالوريا المصرية",
    "course_slug": "programming-baccalaureate",
    "is_published": false,
    "is_free": false,
    "lesson_number": 9
  },
  {
    "lesson_id": "452b8a66-fa5c-48a6-ac2c-f75be5ac4c98",
    "lesson_title": "Unit 3 Lesson 3",
    "lesson_slug": "unit-3-lesson-3",
    "course_id": "6675db5a-1946-4368-aedc-b65f3339cdef",
    "course_title": "Programming - البكالوريا المصرية",
    "course_slug": "programming-baccalaureate",
    "is_published": false,
    "is_free": false,
    "lesson_number": 10
  },
  {
    "lesson_id": "88dea5a7-6f89-4b69-8c62-3038d7e49ac3",
    "lesson_title": "Unit 4 Lesson 1",
    "lesson_slug": "unit-4-lesson-1",
    "course_id": "6675db5a-1946-4368-aedc-b65f3339cdef",
    "course_title": "Programming - البكالوريا المصرية",
    "course_slug": "programming-baccalaureate",
    "is_published": false,
    "is_free": false,
    "lesson_number": 11
  },
  {
    "lesson_id": "0bfe3528-f93d-4fb8-9c28-16afe1db2619",
    "lesson_title": "Unit 4 Lesson 2",
    "lesson_slug": "unit-4-lesson-2",
    "course_id": "6675db5a-1946-4368-aedc-b65f3339cdef",
    "course_title": "Programming - البكالوريا المصرية",
    "course_slug": "programming-baccalaureate",
    "is_published": false,
    "is_free": false,
    "lesson_number": 12
  },
  {
    "lesson_id": "692b55af-8e5c-4153-a4b7-866889b99490",
    "lesson_title": "Unit 4 Lesson 3",
    "lesson_slug": "unit-4-lesson-3",
    "course_id": "6675db5a-1946-4368-aedc-b65f3339cdef",
    "course_title": "Programming - البكالوريا المصرية",
    "course_slug": "programming-baccalaureate",
    "is_published": false,
    "is_free": false,
    "lesson_number": 13
  },
  {
    "lesson_id": "7c36b540-77ff-4a80-845e-cb6769233994",
    "lesson_title": "Unit 4 Lesson 4",
    "lesson_slug": "unit-4-lesson-4",
    "course_id": "6675db5a-1946-4368-aedc-b65f3339cdef",
    "course_title": "Programming - البكالوريا المصرية",
    "course_slug": "programming-baccalaureate",
    "is_published": false,
    "is_free": false,
    "lesson_number": 14
  },
  {
    "lesson_id": "1768c344-16a9-457f-8ed8-3e1c45fc3f4c",
    "lesson_title": "Unit 5 Lesson 1",
    "lesson_slug": "unit-5-lesson-1",
    "course_id": "6675db5a-1946-4368-aedc-b65f3339cdef",
    "course_title": "Programming - البكالوريا المصرية",
    "course_slug": "programming-baccalaureate",
    "is_published": false,
    "is_free": false,
    "lesson_number": 15
  },
  {
    "lesson_id": "85d89ae6-259c-47eb-b96f-337f53919f61",
    "lesson_title": "Unit 5 Lesson 2",
    "lesson_slug": "unit-5-lesson-2",
    "course_id": "6675db5a-1946-4368-aedc-b65f3339cdef",
    "course_title": "Programming - البكالوريا المصرية",
    "course_slug": "programming-baccalaureate",
    "is_published": false,
    "is_free": false,
    "lesson_number": 16
  },
  {
    "lesson_id": "6e543168-6008-4e6e-9fe7-7fb3acd3b517",
    "lesson_title": "Unit 5 Lesson 3",
    "lesson_slug": "unit-5-lesson-3",
    "course_id": "6675db5a-1946-4368-aedc-b65f3339cdef",
    "course_title": "Programming - البكالوريا المصرية",
    "course_slug": "programming-baccalaureate",
    "is_published": false,
    "is_free": false,
    "lesson_number": 17
  },
  {
    "lesson_id": "9e12d81d-2a2a-4453-86a1-384c5d9b7175",
    "lesson_title": "Unit 6 Lesson 1",
    "lesson_slug": "unit-6-lesson-1",
    "course_id": "6675db5a-1946-4368-aedc-b65f3339cdef",
    "course_title": "Programming - البكالوريا المصرية",
    "course_slug": "programming-baccalaureate",
    "is_published": false,
    "is_free": false,
    "lesson_number": 18
  },
  {
    "lesson_id": "7687ff0d-3ece-436b-9cdc-4b4d119d9e3a",
    "lesson_title": "Unit 6 Lesson 2",
    "lesson_slug": "unit-6-lesson-2",
    "course_id": "6675db5a-1946-4368-aedc-b65f3339cdef",
    "course_title": "Programming - البكالوريا المصرية",
    "course_slug": "programming-baccalaureate",
    "is_published": false,
    "is_free": false,
    "lesson_number": 19
  },
  {
    "lesson_id": "820d84c1-e911-414a-9aa7-15de044cc527",
    "lesson_title": "Unit 6 Lesson 3",
    "lesson_slug": "unit-6-lesson-3",
    "course_id": "6675db5a-1946-4368-aedc-b65f3339cdef",
    "course_title": "Programming - البكالوريا المصرية",
    "course_slug": "programming-baccalaureate",
    "is_published": false,
    "is_free": false,
    "lesson_number": 20
  },
  {
    "lesson_id": "e214439b-122c-47a1-81af-bd9cc4f320e4",
    "lesson_title": "Unit 7 Lesson 1",
    "lesson_slug": "unit-7-lesson-1",
    "course_id": "6675db5a-1946-4368-aedc-b65f3339cdef",
    "course_title": "Programming - البكالوريا المصرية",
    "course_slug": "programming-baccalaureate",
    "is_published": false,
    "is_free": false,
    "lesson_number": 21
  },
  {
    "lesson_id": "ff1b9988-9ab3-4596-baf7-60a144c32130",
    "lesson_title": "Unit 7 Lesson 2",
    "lesson_slug": "unit-7-lesson-2",
    "course_id": "6675db5a-1946-4368-aedc-b65f3339cdef",
    "course_title": "Programming - البكالوريا المصرية",
    "course_slug": "programming-baccalaureate",
    "is_published": false,
    "is_free": false,
    "lesson_number": 22
  },
  {
    "lesson_id": "669c85c2-4ffe-4bfb-88c6-709f2f04198c",
    "lesson_title": "Unit 7 Lesson 3",
    "lesson_slug": "unit-7-lesson-3",
    "course_id": "6675db5a-1946-4368-aedc-b65f3339cdef",
    "course_title": "Programming - البكالوريا المصرية",
    "course_slug": "programming-baccalaureate",
    "is_published": false,
    "is_free": false,
    "lesson_number": 23
  }
]

-- 6. RLS status for relevant tables
SELECT
    n.nspname AS schema_name,
    cls.relname AS table_name,
    cls.relrowsecurity AS rls_enabled,
    cls.relforcerowsecurity AS forced_rls
FROM pg_class cls
JOIN pg_namespace n
    ON n.oid = cls.relnamespace
WHERE n.nspname IN ('public', 'private')
  AND cls.relkind = 'r'
  AND cls.relname IN (
      'courses',
      'lessons',
      'lesson_content',
      'orders',
      'purchases',
      'homeworks',
      'homework_questions',
      'homework_question_options',
      'homework_submissions',
      'homework_answers',
      'lesson_progress',
      'quizzes',
      'quiz_questions',
      'quiz_question_options',
      'quiz_attempts',
      'quiz_answers',
      'profiles'
  )
ORDER BY
    n.nspname,
    cls.relname;

--Result 
[
  {
    "schema_name": "public",
    "table_name": "courses",
    "rls_enabled": true,
    "forced_rls": false
  },
  {
    "schema_name": "public",
    "table_name": "homework_answers",
    "rls_enabled": true,
    "forced_rls": false
  },
  {
    "schema_name": "public",
    "table_name": "homework_question_options",
    "rls_enabled": true,
    "forced_rls": false
  },
  {
    "schema_name": "public",
    "table_name": "homework_questions",
    "rls_enabled": true,
    "forced_rls": false
  },
  {
    "schema_name": "public",
    "table_name": "homework_submissions",
    "rls_enabled": true,
    "forced_rls": false
  },
  {
    "schema_name": "public",
    "table_name": "homeworks",
    "rls_enabled": true,
    "forced_rls": false
  },
  {
    "schema_name": "public",
    "table_name": "lesson_content",
    "rls_enabled": true,
    "forced_rls": false
  },
  {
    "schema_name": "public",
    "table_name": "lesson_progress",
    "rls_enabled": true,
    "forced_rls": false
  },
  {
    "schema_name": "public",
    "table_name": "lessons",
    "rls_enabled": true,
    "forced_rls": false
  },
  {
    "schema_name": "public",
    "table_name": "orders",
    "rls_enabled": true,
    "forced_rls": false
  },
  {
    "schema_name": "public",
    "table_name": "profiles",
    "rls_enabled": true,
    "forced_rls": false
  },
  {
    "schema_name": "public",
    "table_name": "purchases",
    "rls_enabled": true,
    "forced_rls": false
  },
  {
    "schema_name": "public",
    "table_name": "quiz_answers",
    "rls_enabled": true,
    "forced_rls": false
  },
  {
    "schema_name": "public",
    "table_name": "quiz_attempts",
    "rls_enabled": true,
    "forced_rls": false
  },
  {
    "schema_name": "public",
    "table_name": "quiz_question_options",
    "rls_enabled": true,
    "forced_rls": false
  },
  {
    "schema_name": "public",
    "table_name": "quiz_questions",
    "rls_enabled": true,
    "forced_rls": false
  },
  {
    "schema_name": "public",
    "table_name": "quizzes",
    "rls_enabled": true,
    "forced_rls": false
  }
]

-- 7. Existing RLS policies
SELECT
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies
WHERE schemaname IN ('public', 'private')
  AND tablename IN (
      'courses',
      'lessons',
      'lesson_content',
      'orders',
      'purchases',
      'homeworks',
      'homework_questions',
      'homework_question_options',
      'homework_submissions',
      'homework_answers',
      'lesson_progress',
      'quizzes',
      'quiz_questions',
      'quiz_question_options',
      'quiz_attempts',
      'quiz_answers',
      'profiles'
  )
ORDER BY
    schemaname,
    tablename,
    policyname;

--Result
[
  {
    "schemaname": "public",
    "tablename": "courses",
    "policyname": "Admin can create courses",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "( SELECT private.is_admin() AS is_admin)"
  },
  {
    "schemaname": "public",
    "tablename": "courses",
    "policyname": "Admin can delete courses",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "( SELECT private.is_admin() AS is_admin)",
    "with_check": null
  },
  {
    "schemaname": "public",
    "tablename": "courses",
    "policyname": "Admin can update courses",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "( SELECT private.is_admin() AS is_admin)",
    "with_check": "( SELECT private.is_admin() AS is_admin)"
  },
  {
    "schemaname": "public",
    "tablename": "courses",
    "policyname": "Admin can view unpublished courses",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "( SELECT private.is_admin() AS is_admin)",
    "with_check": null
  },
  {
    "schemaname": "public",
    "tablename": "courses",
    "policyname": "Anyone can view published course",
    "permissive": "PERMISSIVE",
    "roles": "{anon,authenticated}",
    "cmd": "SELECT",
    "qual": "(is_published = true)",
    "with_check": null
  },
  {
    "schemaname": "public",
    "tablename": "homework_answers",
    "policyname": "Admin can view all homework answers",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "( SELECT private.is_admin() AS is_admin)",
    "with_check": null
  },
  {
    "schemaname": "public",
    "tablename": "homework_answers",
    "policyname": "Students can insert own homework answers",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(EXISTS ( SELECT 1\n   FROM (homework_submissions s\n     JOIN homework_questions q ON ((q.homework_id = s.homework_id)))\n  WHERE ((s.id = homework_answers.submission_id) AND (s.student_id = auth.uid()) AND (s.status <> 'graded'::submission_status) AND (q.id = homework_answers.question_id))))"
  },
  {
    "schemaname": "public",
    "tablename": "homework_answers",
    "policyname": "Students can update own homework answers",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(EXISTS ( SELECT 1\n   FROM homework_submissions s\n  WHERE ((s.id = homework_answers.submission_id) AND (s.student_id = auth.uid()) AND (s.status <> 'graded'::submission_status))))",
    "with_check": "(EXISTS ( SELECT 1\n   FROM (homework_submissions s\n     JOIN homework_questions q ON ((q.homework_id = s.homework_id)))\n  WHERE ((s.id = homework_answers.submission_id) AND (s.student_id = auth.uid()) AND (s.status <> 'graded'::submission_status) AND (q.id = homework_answers.question_id))))"
  },
  {
    "schemaname": "public",
    "tablename": "homework_answers",
    "policyname": "Students can view own homework answers",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(EXISTS ( SELECT 1\n   FROM homework_submissions s\n  WHERE ((s.id = homework_answers.submission_id) AND (s.student_id = auth.uid()))))",
    "with_check": null
  },
  {
    "schemaname": "public",
    "tablename": "homework_question_options",
    "policyname": "Admin can view all homework options",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "( SELECT private.is_admin() AS is_admin)",
    "with_check": null
  },
  {
    "schemaname": "public",
    "tablename": "homework_question_options",
    "policyname": "Students can view accessible homework options",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(EXISTS ( SELECT 1\n   FROM (homework_questions q\n     JOIN homeworks h ON ((h.id = q.homework_id)))\n  WHERE ((q.id = homework_question_options.question_id) AND (h.is_published = true) AND private.has_lesson_access(h.lesson_id))))",
    "with_check": null
  },
  {
    "schemaname": "public",
    "tablename": "homework_questions",
    "policyname": "Admin can view all homework questions",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "( SELECT private.is_admin() AS is_admin)",
    "with_check": null
  },
  {
    "schemaname": "public",
    "tablename": "homework_questions",
    "policyname": "Students can view accessible homework questions",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(EXISTS ( SELECT 1\n   FROM homeworks h\n  WHERE ((h.id = homework_questions.homework_id) AND (h.is_published = true) AND private.has_lesson_access(h.lesson_id))))",
    "with_check": null
  },
  {
    "schemaname": "public",
    "tablename": "homework_submissions",
    "policyname": "Admin can grade submissions",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "( SELECT private.is_admin() AS is_admin)",
    "with_check": "( SELECT private.is_admin() AS is_admin)"
  },
  {
    "schemaname": "public",
    "tablename": "homework_submissions",
    "policyname": "Admin can view all submissions",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "( SELECT private.is_admin() AS is_admin)",
    "with_check": null
  },
  {
    "schemaname": "public",
    "tablename": "homework_submissions",
    "policyname": "Students can submit homework",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((student_id = ( SELECT auth.uid() AS uid)) AND (status = 'submitted'::submission_status) AND (score IS NULL) AND (feedback IS NULL) AND (graded_at IS NULL) AND (graded_by IS NULL) AND (EXISTS ( SELECT 1\n   FROM homeworks h\n  WHERE ((h.id = homework_submissions.homework_id) AND (h.is_published = true) AND ( SELECT private.has_lesson_access(h.lesson_id) AS has_lesson_access)))))"
  },
  {
    "schemaname": "public",
    "tablename": "homework_submissions",
    "policyname": "Students can view own submissions",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(student_id = ( SELECT auth.uid() AS uid))",
    "with_check": null
  },
  {
    "schemaname": "public",
    "tablename": "homeworks",
    "policyname": "Admin can create homework",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "( SELECT private.is_admin() AS is_admin)"
  },
  {
    "schemaname": "public",
    "tablename": "homeworks",
    "policyname": "Admin can delete homework",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "( SELECT private.is_admin() AS is_admin)",
    "with_check": null
  },
  {
    "schemaname": "public",
    "tablename": "homeworks",
    "policyname": "Admin can update homework",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "( SELECT private.is_admin() AS is_admin)",
    "with_check": "( SELECT private.is_admin() AS is_admin)"
  },
  {
    "schemaname": "public",
    "tablename": "homeworks",
    "policyname": "Admin can view all homework",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "( SELECT private.is_admin() AS is_admin)",
    "with_check": null
  },
  {
    "schemaname": "public",
    "tablename": "homeworks",
    "policyname": "Students can view homework for owned lessons",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "((is_published = true) AND ( SELECT private.has_lesson_access(homeworks.lesson_id) AS has_lesson_access))",
    "with_check": null
  },
  {
    "schemaname": "public",
    "tablename": "lesson_content",
    "policyname": "Admin can create lesson content",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "( SELECT private.is_admin() AS is_admin)"
  },
  {
    "schemaname": "public",
    "tablename": "lesson_content",
    "policyname": "Admin can delete lesson content",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "( SELECT private.is_admin() AS is_admin)",
    "with_check": null
  },
  {
    "schemaname": "public",
    "tablename": "lesson_content",
    "policyname": "Admin can update lesson content",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "( SELECT private.is_admin() AS is_admin)",
    "with_check": "( SELECT private.is_admin() AS is_admin)"
  },
  {
    "schemaname": "public",
    "tablename": "lesson_content",
    "policyname": "Students can access purchased lesson content",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "( SELECT private.has_lesson_access(lesson_content.lesson_id) AS has_lesson_access)",
    "with_check": null
  },
  {
    "schemaname": "public",
    "tablename": "lesson_progress",
    "policyname": "Admin can view all lesson progress",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "( SELECT private.is_admin() AS is_admin)",
    "with_check": null
  },
  {
    "schemaname": "public",
    "tablename": "lesson_progress",
    "policyname": "Students can start own lessons",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((student_id = ( SELECT auth.uid() AS uid)) AND ( SELECT private.has_lesson_access(lesson_progress.lesson_id) AS has_lesson_access))"
  },
  {
    "schemaname": "public",
    "tablename": "lesson_progress",
    "policyname": "Students can update own lesson progress",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((student_id = ( SELECT auth.uid() AS uid)) AND ( SELECT private.has_lesson_access(lesson_progress.lesson_id) AS has_lesson_access))",
    "with_check": "((student_id = ( SELECT auth.uid() AS uid)) AND ( SELECT private.has_lesson_access(lesson_progress.lesson_id) AS has_lesson_access))"
  },
  {
    "schemaname": "public",
    "tablename": "lesson_progress",
    "policyname": "Students can view own lesson progress",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(student_id = ( SELECT auth.uid() AS uid))",
    "with_check": null
  },
  {
    "schemaname": "public",
    "tablename": "lessons",
    "policyname": "Admin can create lessons",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "( SELECT private.is_admin() AS is_admin)"
  },
  {
    "schemaname": "public",
    "tablename": "lessons",
    "policyname": "Admin can delete lessons",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "( SELECT private.is_admin() AS is_admin)",
    "with_check": null
  },
  {
    "schemaname": "public",
    "tablename": "lessons",
    "policyname": "Admin can update lessons",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "( SELECT private.is_admin() AS is_admin)",
    "with_check": "( SELECT private.is_admin() AS is_admin)"
  },
  {
    "schemaname": "public",
    "tablename": "lessons",
    "policyname": "Admin can view unpublished lessons",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "( SELECT private.is_admin() AS is_admin)",
    "with_check": null
  },
  {
    "schemaname": "public",
    "tablename": "lessons",
    "policyname": "Anyone can view published lessons",
    "permissive": "PERMISSIVE",
    "roles": "{anon,authenticated}",
    "cmd": "SELECT",
    "qual": "(is_published = true)",
    "with_check": null
  },
  {
    "schemaname": "public",
    "tablename": "orders",
    "policyname": "Admin can view all orders",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "( SELECT private.is_admin() AS is_admin)",
    "with_check": null
  },
  {
    "schemaname": "public",
    "tablename": "orders",
    "policyname": "Students can view own orders",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(student_id = ( SELECT auth.uid() AS uid))",
    "with_check": null
  },
  {
    "schemaname": "public",
    "tablename": "profiles",
    "policyname": "Admin can view all profiles",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "( SELECT private.is_admin() AS is_admin)",
    "with_check": null
  },
  {
    "schemaname": "public",
    "tablename": "profiles",
    "policyname": "Students can update own profile",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(id = ( SELECT auth.uid() AS uid))",
    "with_check": "(id = ( SELECT auth.uid() AS uid))"
  },
  {
    "schemaname": "public",
    "tablename": "profiles",
    "policyname": "Students can view own profile",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(id = ( SELECT auth.uid() AS uid))",
    "with_check": null
  },
  {
    "schemaname": "public",
    "tablename": "profiles",
    "policyname": "admin_management_profile_delete",
    "permissive": "RESTRICTIVE",
    "roles": "{anon,authenticated}",
    "cmd": "DELETE",
    "qual": "false",
    "with_check": null
  },
  {
    "schemaname": "public",
    "tablename": "profiles",
    "policyname": "admin_management_student_insert",
    "permissive": "RESTRICTIVE",
    "roles": "{anon,authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(((role)::text = 'student'::text) AND (id = ( SELECT auth.uid() AS uid)))"
  },
  {
    "schemaname": "public",
    "tablename": "purchases",
    "policyname": "Admin can view all purchases",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "( SELECT private.is_admin() AS is_admin)",
    "with_check": null
  },
  {
    "schemaname": "public",
    "tablename": "purchases",
    "policyname": "Students can view own purchases",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(student_id = ( SELECT auth.uid() AS uid))",
    "with_check": null
  },
  {
    "schemaname": "public",
    "tablename": "quiz_answers",
    "policyname": "Students can view own quiz answers",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(private.is_admin() OR (EXISTS ( SELECT 1\n   FROM quiz_attempts qa\n  WHERE ((qa.id = quiz_answers.attempt_id) AND (qa.student_id = auth.uid())))))",
    "with_check": null
  },
  {
    "schemaname": "public",
    "tablename": "quiz_attempts",
    "policyname": "Students can view own quiz attempts",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "((student_id = auth.uid()) OR private.is_admin())",
    "with_check": null
  },
  {
    "schemaname": "public",
    "tablename": "quiz_question_options",
    "policyname": "Admins can view quiz options",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "private.is_admin()",
    "with_check": null
  },
  {
    "schemaname": "public",
    "tablename": "quiz_questions",
    "policyname": "Admins can view quiz questions",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "private.is_admin()",
    "with_check": null
  },
  {
    "schemaname": "public",
    "tablename": "quizzes",
    "policyname": "Authenticated can view published quizzes",
    "permissive": "PERMISSIVE",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "((is_published = true) OR private.is_admin())",
    "with_check": null
  }
]

-- 8. Security functions related to access, admin, enrollment, and progress
SELECT
    n.nspname AS function_schema,
    p.proname AS function_name,
    pg_get_function_identity_arguments(p.oid) AS arguments,
    pg_get_function_result(p.oid) AS return_type,
    p.prosecdef AS security_definer,
    pg_get_functiondef(p.oid) AS definition
FROM pg_proc p
JOIN pg_namespace n
    ON n.oid = p.pronamespace
WHERE p.proname ILIKE ANY (ARRAY[
    '%access%',
    '%enroll%',
    '%course%',
    '%student%',
    '%analytics%',
    '%progress%',
    '%admin%'
])
ORDER BY
    n.nspname,
    p.proname;

--Result

[
  {
    "function_schema": "extensions",
    "function_name": "grant_pg_cron_access",
    "arguments": "",
    "return_type": "event_trigger",
    "security_definer": false,
    "definition": "CREATE OR REPLACE FUNCTION extensions.grant_pg_cron_access()\n RETURNS event_trigger\n LANGUAGE plpgsql\n SET search_path TO ''\nAS $function$\nBEGIN\n  IF EXISTS (\n    SELECT\n    FROM pg_event_trigger_ddl_commands() AS ev\n    JOIN pg_extension AS ext\n    ON ev.objid = ext.oid\n    WHERE ext.extname = 'pg_cron'\n  )\n  THEN\n    grant usage on schema cron to postgres with grant option;\n\n    alter default privileges in schema cron grant all on tables to postgres with grant option;\n    alter default privileges in schema cron grant all on functions to postgres with grant option;\n    alter default privileges in schema cron grant all on sequences to postgres with grant option;\n\n    alter default privileges for user supabase_admin in schema cron grant all\n        on sequences to postgres with grant option;\n    alter default privileges for user supabase_admin in schema cron grant all\n        on tables to postgres with grant option;\n    alter default privileges for user supabase_admin in schema cron grant all\n        on functions to postgres with grant option;\n\n    grant all privileges on all tables in schema cron to postgres with grant option;\n    revoke all on table cron.job from postgres;\n    grant select on table cron.job to postgres with grant option;\n    revoke trigger on cron.job_run_details from postgres;\n  END IF;\nEND;\n$function$\n"
  },
  {
    "function_schema": "extensions",
    "function_name": "grant_pg_graphql_access",
    "arguments": "",
    "return_type": "event_trigger",
    "security_definer": false,
    "definition": "CREATE OR REPLACE FUNCTION extensions.grant_pg_graphql_access()\n RETURNS event_trigger\n LANGUAGE plpgsql\n SET search_path TO ''\nAS $function$\nbegin\n    if not exists (\n        select 1\n        from pg_catalog.pg_event_trigger_ddl_commands() ev\n        join pg_catalog.pg_extension e on ev.objid = e.oid\n        where e.extname = 'pg_graphql'\n    ) then\n        return;\n    end if;\n\n    drop function if exists graphql_public.graphql;\n    create or replace function graphql_public.graphql(\n        \"operationName\" text default null,\n        query text default null,\n        variables jsonb default null,\n        extensions jsonb default null\n    )\n        returns jsonb\n        language sql\n    as $$\n        select graphql.resolve(\n            query := query,\n            variables := coalesce(variables, '{}'),\n            \"operationName\" := \"operationName\",\n            extensions := extensions\n        );\n    $$;\n\n    -- Attach the wrapper to the extension so DROP EXTENSION cascades to it,\n    -- which in turn triggers set_graphql_placeholder to reinstall the \"not enabled\" stub.\n    alter extension pg_graphql add function graphql_public.graphql(text, text, jsonb, jsonb);\n\n    grant usage on schema graphql to postgres, anon, authenticated, service_role;\n    grant execute on function graphql.resolve to postgres, anon, authenticated, service_role;\n    grant usage on schema graphql to postgres with grant option;\n    grant usage on schema graphql_public to postgres with grant option;\nend;\n$function$\n"
  },
  {
    "function_schema": "extensions",
    "function_name": "grant_pg_net_access",
    "arguments": "",
    "return_type": "event_trigger",
    "security_definer": false,
    "definition": "CREATE OR REPLACE FUNCTION extensions.grant_pg_net_access()\n RETURNS event_trigger\n LANGUAGE plpgsql\n SET search_path TO ''\nAS $function$\nBEGIN\n  IF EXISTS (\n    SELECT 1\n    FROM pg_event_trigger_ddl_commands() AS ev\n    JOIN pg_extension AS ext\n    ON ev.objid = ext.oid\n    WHERE ext.extname = 'pg_net'\n  )\n  THEN\n    IF NOT EXISTS (\n      SELECT 1\n      FROM pg_roles\n      WHERE rolname = 'supabase_functions_admin'\n    )\n    THEN\n      CREATE USER supabase_functions_admin NOINHERIT CREATEROLE LOGIN NOREPLICATION;\n    END IF;\n\n    GRANT USAGE ON SCHEMA net TO supabase_functions_admin, postgres, anon, authenticated, service_role;\n\n    IF EXISTS (\n      SELECT FROM pg_extension\n      WHERE extname = 'pg_net'\n      -- all versions in use on existing projects as of 2025-02-20\n      -- version 0.12.0 onwards don't need these applied\n      AND extversion IN ('0.2', '0.6', '0.7', '0.7.1', '0.8.0', '0.10.0', '0.11.0')\n    ) THEN\n      ALTER function net.http_get(url text, params jsonb, headers jsonb, timeout_milliseconds integer) SECURITY DEFINER;\n      ALTER function net.http_post(url text, body jsonb, params jsonb, headers jsonb, timeout_milliseconds integer) SECURITY DEFINER;\n\n      ALTER function net.http_get(url text, params jsonb, headers jsonb, timeout_milliseconds integer) SET search_path = net;\n      ALTER function net.http_post(url text, body jsonb, params jsonb, headers jsonb, timeout_milliseconds integer) SET search_path = net;\n\n      REVOKE ALL ON FUNCTION net.http_get(url text, params jsonb, headers jsonb, timeout_milliseconds integer) FROM PUBLIC;\n      REVOKE ALL ON FUNCTION net.http_post(url text, body jsonb, params jsonb, headers jsonb, timeout_milliseconds integer) FROM PUBLIC;\n\n      GRANT EXECUTE ON FUNCTION net.http_get(url text, params jsonb, headers jsonb, timeout_milliseconds integer) TO supabase_functions_admin, postgres, anon, authenticated, service_role;\n      GRANT EXECUTE ON FUNCTION net.http_post(url text, body jsonb, params jsonb, headers jsonb, timeout_milliseconds integer) TO supabase_functions_admin, postgres, anon, authenticated, service_role;\n    END IF;\n  END IF;\nEND;\n$function$\n"
  },
  {
    "function_schema": "pg_catalog",
    "function_name": "pg_indexam_progress_phasename",
    "arguments": "oid, bigint",
    "return_type": "text",
    "security_definer": false,
    "definition": "CREATE OR REPLACE FUNCTION pg_catalog.pg_indexam_progress_phasename(oid, bigint)\n RETURNS text\n LANGUAGE internal\n IMMUTABLE PARALLEL SAFE STRICT\nAS $function$pg_indexam_progress_phasename$function$\n"
  },
  {
    "function_schema": "pg_catalog",
    "function_name": "pg_replication_origin_progress",
    "arguments": "text, boolean",
    "return_type": "pg_lsn",
    "security_definer": false,
    "definition": "CREATE OR REPLACE FUNCTION pg_catalog.pg_replication_origin_progress(text, boolean)\n RETURNS pg_lsn\n LANGUAGE internal\n STRICT\nAS $function$pg_replication_origin_progress$function$\n"
  },
  {
    "function_schema": "pg_catalog",
    "function_name": "pg_replication_origin_session_progress",
    "arguments": "boolean",
    "return_type": "pg_lsn",
    "security_definer": false,
    "definition": "CREATE OR REPLACE FUNCTION pg_catalog.pg_replication_origin_session_progress(boolean)\n RETURNS pg_lsn\n LANGUAGE internal\n STRICT\nAS $function$pg_replication_origin_session_progress$function$\n"
  },
  {
    "function_schema": "pg_catalog",
    "function_name": "pg_stat_get_progress_info",
    "arguments": "cmdtype text, OUT pid integer, OUT datid oid, OUT relid oid, OUT param1 bigint, OUT param2 bigint, OUT param3 bigint, OUT param4 bigint, OUT param5 bigint, OUT param6 bigint, OUT param7 bigint, OUT param8 bigint, OUT param9 bigint, OUT param10 bigint, OUT param11 bigint, OUT param12 bigint, OUT param13 bigint, OUT param14 bigint, OUT param15 bigint, OUT param16 bigint, OUT param17 bigint, OUT param18 bigint, OUT param19 bigint, OUT param20 bigint",
    "return_type": "SETOF record",
    "security_definer": false,
    "definition": "CREATE OR REPLACE FUNCTION pg_catalog.pg_stat_get_progress_info(cmdtype text, OUT pid integer, OUT datid oid, OUT relid oid, OUT param1 bigint, OUT param2 bigint, OUT param3 bigint, OUT param4 bigint, OUT param5 bigint, OUT param6 bigint, OUT param7 bigint, OUT param8 bigint, OUT param9 bigint, OUT param10 bigint, OUT param11 bigint, OUT param12 bigint, OUT param13 bigint, OUT param14 bigint, OUT param15 bigint, OUT param16 bigint, OUT param17 bigint, OUT param18 bigint, OUT param19 bigint, OUT param20 bigint)\n RETURNS SETOF record\n LANGUAGE internal\n STABLE PARALLEL RESTRICTED STRICT ROWS 100\nAS $function$pg_stat_get_progress_info$function$\n"
  },
  {
    "function_schema": "private",
    "function_name": "guard_profile_admin_role",
    "arguments": "",
    "return_type": "trigger",
    "security_definer": true,
    "definition": "CREATE OR REPLACE FUNCTION private.guard_profile_admin_role()\n RETURNS trigger\n LANGUAGE plpgsql\n SECURITY DEFINER\n SET search_path TO ''\nAS $function$\r\nbegin\r\n    if TG_OP = 'INSERT' then\r\n        new.role := 'student';\r\n    elsif new.role is distinct from old.role then\r\n        if auth.uid() is null\r\n            or (auth.uid() = old.id and old.role::text <> 'admin')\r\n            or private.is_admin() is not true then\r\n            raise exception using errcode = '42501',\r\n                message = 'Only an existing administrator can change account roles.';\r\n        end if;\r\n\r\n        -- Shared transaction lock for role changes, including direct API updates.\r\n        perform pg_catalog.pg_advisory_xact_lock(8675309, 1);\r\n        -- Lock the caller too: a concurrent removal must not invalidate the\r\n        -- authorization check, even under a stronger transaction isolation level.\r\n        perform p.id from public.profiles as p\r\n        where p.id = auth.uid() and p.role::text = 'admin' for share;\r\n        if not found or private.is_admin() is not true then\r\n            raise exception using errcode = '42501', message = 'Administrator access required.';\r\n        end if;\r\n\r\n        if old.role::text = 'admin' and new.role::text is distinct from 'admin' then\r\n            if not exists (\r\n                select 1 from public.profiles as p\r\n                where p.role::text = 'admin' and p.id <> old.id\r\n            ) then\r\n                raise exception using errcode = '23514',\r\n                    message = 'At least one administrator must remain.';\r\n            end if;\r\n            if old.id = auth.uid() then\r\n                raise exception using errcode = '22023',\r\n                    message = 'You cannot remove your own administrator access.';\r\n            end if;\r\n        end if;\r\n    end if;\r\n\r\n    if TG_OP = 'UPDATE' and new.id is distinct from old.id then\r\n        raise exception using errcode = '42501', message = 'Account identity cannot be changed.';\r\n    end if;\r\n\r\n    return new;\r\nend;\r\n$function$\n"
  },
  {
    "function_schema": "private",
    "function_name": "has_lesson_access",
    "arguments": "p_lesson_id uuid",
    "return_type": "boolean",
    "security_definer": true,
    "definition": "CREATE OR REPLACE FUNCTION private.has_lesson_access(p_lesson_id uuid)\n RETURNS boolean\n LANGUAGE sql\n STABLE SECURITY DEFINER\n SET search_path TO ''\nAS $function$\r\n  select\r\n\r\n    private.is_admin()\r\n\r\n    or exists (\r\n      select 1\r\n      from public.lessons\r\n      where id = p_lesson_id\r\n        and is_published = true\r\n        and is_free = true\r\n    )\r\n\r\n    or exists (\r\n      select 1\r\n      from public.purchases\r\n      where lesson_id = p_lesson_id\r\n        and student_id = (select auth.uid())\r\n    );\r\n$function$\n"
  },
  {
    "function_schema": "private",
    "function_name": "is_admin",
    "arguments": "",
    "return_type": "boolean",
    "security_definer": true,
    "definition": "CREATE OR REPLACE FUNCTION private.is_admin()\n RETURNS boolean\n LANGUAGE sql\n STABLE SECURITY DEFINER\n SET search_path TO ''\nAS $function$\r\n  select exists (\r\n    select 1\r\n    from public.profiles\r\n    where id = (select auth.uid())\r\n      and role = 'admin'\r\n  );\r\n$function$\n"
  },
  {
    "function_schema": "public",
    "function_name": "get_admin_analytics_overview",
    "arguments": "",
    "return_type": "jsonb",
    "security_definer": true,
    "definition": "CREATE OR REPLACE FUNCTION public.get_admin_analytics_overview()\n RETURNS jsonb\n LANGUAGE plpgsql\n SECURITY DEFINER\n SET search_path TO ''\nAS $function$\r\ndeclare\r\n  v_result jsonb;\r\nbegin\r\n\r\n  if not private.is_admin() then\r\n    raise exception 'Admin access required';\r\n  end if;\r\n\r\n\r\n  select jsonb_build_object(\r\n\r\n    'total_students',\r\n      (\r\n        select count(*)\r\n        from public.profiles\r\n        where role = 'student'\r\n      ),\r\n\r\n    'active_students',\r\n      (\r\n        select count(distinct lp.student_id)\r\n        from public.lesson_progress lp\r\n        where coalesce(lp.progress_percent, 0) > 0\r\n           or coalesce(lp.watched_seconds, 0) > 0\r\n      ),\r\n\r\n    'published_lessons',\r\n      (\r\n        select count(*)\r\n        from public.lessons\r\n        where is_published = true\r\n      ),\r\n\r\n    'average_progress',\r\n      coalesce(\r\n        (\r\n          select round(\r\n            avg(\r\n              coalesce(\r\n                lp.progress_percent,\r\n                0\r\n              )\r\n            ),\r\n            1\r\n          )\r\n          from public.lesson_progress lp\r\n        ),\r\n        0\r\n      ),\r\n\r\n    'completed_lessons',\r\n      (\r\n        select count(*)\r\n        from public.lesson_progress lp\r\n        where coalesce(\r\n          lp.progress_percent,\r\n          0\r\n        ) >= 100\r\n      ),\r\n\r\n    'homework_submissions',\r\n      (\r\n        select count(*)\r\n        from public.homework_submissions\r\n        where status in (\r\n          'submitted',\r\n          'graded'\r\n        )\r\n      ),\r\n\r\n    'quiz_attempts',\r\n      (\r\n        select count(*)\r\n        from public.quiz_attempts\r\n        where status in (\r\n          'submitted',\r\n          'graded'\r\n        )\r\n      ),\r\n\r\n    'pending_grading',\r\n      (\r\n        (\r\n          select count(*)\r\n          from public.homework_submissions\r\n          where status = 'submitted'\r\n        )\r\n        +\r\n        (\r\n          select count(*)\r\n          from public.quiz_attempts\r\n          where status = 'submitted'\r\n        )\r\n      )\r\n\r\n  )\r\n  into v_result;\r\n\r\n\r\n  return v_result;\r\n\r\nend;\r\n$function$\n"
  },
  {
    "function_schema": "public",
    "function_name": "get_admin_lesson_analytics",
    "arguments": "p_lesson_id uuid",
    "return_type": "jsonb",
    "security_definer": true,
    "definition": "CREATE OR REPLACE FUNCTION public.get_admin_lesson_analytics(p_lesson_id uuid)\n RETURNS jsonb\n LANGUAGE plpgsql\n SECURITY DEFINER\n SET search_path TO ''\nAS $function$\r\ndeclare\r\n  v_result jsonb;\r\nbegin\r\n\r\n  if not private.is_admin() then\r\n    raise exception 'Admin access required';\r\n  end if;\r\n\r\n\r\n  if not exists (\r\n    select 1\r\n    from public.lessons\r\n    where id = p_lesson_id\r\n  ) then\r\n    raise exception 'Lesson not found';\r\n  end if;\r\n\r\n\r\n  with lesson_data as (\r\n\r\n    select\r\n      l.id,\r\n      l.title,\r\n      l.description,\r\n      l.lesson_number,\r\n      l.unit_number,\r\n      l.unit_title,\r\n      l.is_free\r\n\r\n    from public.lessons l\r\n\r\n    where l.id = p_lesson_id\r\n\r\n  ),\r\n\r\n\r\n  access_students as (\r\n\r\n    select distinct\r\n      p.id,\r\n      p.full_name,\r\n      p.phone,\r\n      p.school_name\r\n\r\n    from public.profiles p\r\n\r\n    cross join lesson_data l\r\n\r\n    where p.role = 'student'\r\n\r\n      and (\r\n        l.is_free = true\r\n\r\n        or exists (\r\n          select 1\r\n          from public.purchases pu\r\n          where pu.student_id = p.id\r\n            and pu.lesson_id = p_lesson_id\r\n        )\r\n      )\r\n\r\n  ),\r\n\r\n\r\n  progress_data as (\r\n\r\n    select\r\n      lp.student_id,\r\n\r\n      coalesce(\r\n        lp.progress_percent,\r\n        0\r\n      ) as progress_percent,\r\n\r\n      coalesce(\r\n        lp.watched_seconds,\r\n        0\r\n      ) as watched_seconds,\r\n\r\n      coalesce(\r\n        lp.last_position_seconds,\r\n        0\r\n      ) as last_position_seconds,\r\n\r\n      lp.duration_seconds\r\n\r\n    from public.lesson_progress lp\r\n\r\n    where lp.lesson_id =\r\n      p_lesson_id\r\n\r\n  ),\r\n\r\n\r\n  homework_data as (\r\n\r\n    select\r\n      hs.student_id,\r\n\r\n      count(*) filter (\r\n        where hs.status in (\r\n          'submitted',\r\n          'graded'\r\n        )\r\n      ) as submission_count,\r\n\r\n      count(*) filter (\r\n        where hs.status = 'graded'\r\n      ) as graded_count\r\n\r\n    from public.homework_submissions hs\r\n\r\n    join public.homeworks h\r\n      on h.id = hs.homework_id\r\n\r\n    where h.lesson_id =\r\n      p_lesson_id\r\n\r\n    group by hs.student_id\r\n\r\n  ),\r\n\r\n\r\n  quiz_data as (\r\n\r\n    select\r\n      qa.student_id,\r\n\r\n      count(*) filter (\r\n        where qa.status in (\r\n          'submitted',\r\n          'graded'\r\n        )\r\n      ) as attempt_count,\r\n\r\n      max(\r\n        qa.percentage\r\n      ) filter (\r\n        where qa.status = 'graded'\r\n      ) as best_percentage,\r\n\r\n      bool_or(\r\n        qa.passed = true\r\n      ) filter (\r\n        where qa.status = 'graded'\r\n      ) as has_passed\r\n\r\n    from public.quiz_attempts qa\r\n\r\n    join public.quizzes q\r\n      on q.id = qa.quiz_id\r\n\r\n    where q.lesson_id =\r\n      p_lesson_id\r\n\r\n    group by qa.student_id\r\n\r\n  )\r\n\r\n\r\n  select jsonb_build_object(\r\n\r\n    'lesson',\r\n      (\r\n        select jsonb_build_object(\r\n          'id', l.id,\r\n          'title', l.title,\r\n          'description', l.description,\r\n          'lesson_number', l.lesson_number,\r\n          'unit_number', l.unit_number,\r\n          'unit_title', l.unit_title,\r\n          'is_free', l.is_free\r\n        )\r\n\r\n        from lesson_data l\r\n      ),\r\n\r\n\r\n    'stats',\r\n      jsonb_build_object(\r\n\r\n        'access_count',\r\n          (\r\n            select count(*)\r\n            from access_students\r\n          ),\r\n\r\n        'started_count',\r\n          (\r\n            select count(*)\r\n\r\n            from access_students s\r\n\r\n            join progress_data p\r\n              on p.student_id = s.id\r\n\r\n            where p.progress_percent > 0\r\n               or p.watched_seconds > 0\r\n          ),\r\n\r\n        'completed_count',\r\n          (\r\n            select count(*)\r\n\r\n            from access_students s\r\n\r\n            join progress_data p\r\n              on p.student_id = s.id\r\n\r\n            where p.progress_percent >= 100\r\n          ),\r\n\r\n        'average_progress',\r\n          coalesce(\r\n            (\r\n              select round(\r\n                avg(\r\n                  coalesce(\r\n                    p.progress_percent,\r\n                    0\r\n                  )\r\n                ),\r\n                1\r\n              )\r\n\r\n              from access_students s\r\n\r\n              left join progress_data p\r\n                on p.student_id = s.id\r\n            ),\r\n            0\r\n          ),\r\n\r\n        'homework_submissions',\r\n          (\r\n            select count(*)\r\n\r\n            from public.homework_submissions hs\r\n\r\n            join public.homeworks h\r\n              on h.id = hs.homework_id\r\n\r\n            where h.lesson_id =\r\n              p_lesson_id\r\n\r\n              and hs.status in (\r\n                'submitted',\r\n                'graded'\r\n              )\r\n          ),\r\n\r\n        'quiz_attempts',\r\n          (\r\n            select count(*)\r\n\r\n            from public.quiz_attempts qa\r\n\r\n            join public.quizzes q\r\n              on q.id = qa.quiz_id\r\n\r\n            where q.lesson_id =\r\n              p_lesson_id\r\n\r\n              and qa.status in (\r\n                'submitted',\r\n                'graded'\r\n              )\r\n          )\r\n\r\n      ),\r\n\r\n\r\n    'students',\r\n      coalesce(\r\n        (\r\n          select jsonb_agg(\r\n            jsonb_build_object(\r\n\r\n              'id',\r\n                s.id,\r\n\r\n              'full_name',\r\n                s.full_name,\r\n\r\n              'phone',\r\n                s.phone,\r\n\r\n              'school_name',\r\n                s.school_name,\r\n\r\n              'progress_percent',\r\n                coalesce(\r\n                  p.progress_percent,\r\n                  0\r\n                ),\r\n\r\n              'watched_seconds',\r\n                coalesce(\r\n                  p.watched_seconds,\r\n                  0\r\n                ),\r\n\r\n              'homework_submissions',\r\n                coalesce(\r\n                  h.submission_count,\r\n                  0\r\n                ),\r\n\r\n              'graded_homeworks',\r\n                coalesce(\r\n                  h.graded_count,\r\n                  0\r\n                ),\r\n\r\n              'quiz_attempts',\r\n                coalesce(\r\n                  q.attempt_count,\r\n                  0\r\n                ),\r\n\r\n              'best_quiz_percentage',\r\n                q.best_percentage,\r\n\r\n              'passed_quiz',\r\n                coalesce(\r\n                  q.has_passed,\r\n                  false\r\n                )\r\n\r\n            )\r\n\r\n            order by\r\n              s.full_name nulls last\r\n          )\r\n\r\n          from access_students s\r\n\r\n          left join progress_data p\r\n            on p.student_id = s.id\r\n\r\n          left join homework_data h\r\n            on h.student_id = s.id\r\n\r\n          left join quiz_data q\r\n            on q.student_id = s.id\r\n        ),\r\n\r\n        '[]'::jsonb\r\n      )\r\n\r\n  )\r\n\r\n  into v_result;\r\n\r\n\r\n  return v_result;\r\n\r\nend;\r\n$function$\n"
  },
  {
    "function_schema": "public",
    "function_name": "get_admin_payment_analytics",
    "arguments": "",
    "return_type": "jsonb",
    "security_definer": true,
    "definition": "CREATE OR REPLACE FUNCTION public.get_admin_payment_analytics()\n RETURNS jsonb\n LANGUAGE plpgsql\n SECURITY DEFINER\n SET search_path TO ''\nAS $function$\r\ndeclare\r\n  v_result jsonb;\r\nbegin\r\n\r\n  if not private.is_admin() then\r\n    raise exception 'Admin access required';\r\n  end if;\r\n\r\n\r\n  with order_stats as (\r\n\r\n    select\r\n      o.lesson_id,\r\n\r\n      count(*) filter (\r\n        where o.status = 'paid'\r\n      ) as paid_orders,\r\n\r\n      coalesce(\r\n        sum(o.amount_piasters) filter (\r\n          where o.status = 'paid'\r\n        ),\r\n        0\r\n      ) as revenue_piasters\r\n\r\n    from public.orders o\r\n\r\n    group by o.lesson_id\r\n\r\n  ),\r\n\r\n\r\n  access_stats as (\r\n\r\n    select\r\n      p.lesson_id,\r\n      count(*) as access_count\r\n\r\n    from public.purchases p\r\n\r\n    group by p.lesson_id\r\n\r\n  )\r\n\r\n\r\n  select jsonb_build_object(\r\n\r\n    -- =========================================\r\n    -- SUMMARY\r\n    -- =========================================\r\n\r\n    'summary',\r\n      jsonb_build_object(\r\n\r\n        'revenue_piasters',\r\n          coalesce(\r\n            (\r\n              select sum(\r\n                o.amount_piasters\r\n              )\r\n\r\n              from public.orders o\r\n\r\n              where o.status = 'paid'\r\n            ),\r\n            0\r\n          ),\r\n\r\n        'paid_orders',\r\n          (\r\n            select count(*)\r\n\r\n            from public.orders o\r\n\r\n            where o.status = 'paid'\r\n          ),\r\n\r\n        'pending_orders',\r\n          (\r\n            select count(*)\r\n\r\n            from public.orders o\r\n\r\n            where o.status = 'pending'\r\n          ),\r\n\r\n        'refunded_orders',\r\n          (\r\n            select count(*)\r\n\r\n            from public.orders o\r\n\r\n            where o.status = 'refunded'\r\n          ),\r\n\r\n        'manual_grants',\r\n          (\r\n            select count(*)\r\n\r\n            from public.orders o\r\n\r\n            where o.status = 'paid'\r\n\r\n              and (\r\n                o.payment_provider = 'manual'\r\n                or o.payment_method is not null\r\n              )\r\n          ),\r\n\r\n        'complimentary_grants',\r\n          (\r\n            select count(*)\r\n\r\n            from public.orders o\r\n\r\n            where o.status = 'paid'\r\n\r\n              and o.payment_method =\r\n                'complimentary'\r\n          ),\r\n\r\n        'students_with_access',\r\n          (\r\n            select count(\r\n              distinct p.student_id\r\n            )\r\n\r\n            from public.purchases p\r\n          ),\r\n\r\n        'total_access_grants',\r\n          (\r\n            select count(*)\r\n            from public.purchases\r\n          )\r\n\r\n      ),\r\n\r\n\r\n    -- =========================================\r\n    -- RECENT ORDERS\r\n    -- =========================================\r\n\r\n    'transactions',\r\n      coalesce(\r\n        (\r\n          select jsonb_agg(\r\n            jsonb_build_object(\r\n\r\n              'id',\r\n                x.id,\r\n\r\n              'student_id',\r\n                x.student_id,\r\n\r\n              'student_name',\r\n                x.full_name,\r\n\r\n              'student_phone',\r\n                x.phone,\r\n\r\n              'lesson_id',\r\n                x.lesson_id,\r\n\r\n              'lesson_title',\r\n                x.lesson_title,\r\n\r\n              'lesson_description',\r\n                x.lesson_description,\r\n\r\n              'amount_piasters',\r\n                x.amount_piasters,\r\n\r\n              'status',\r\n                x.status,\r\n\r\n              'payment_provider',\r\n                x.payment_provider,\r\n\r\n              'payment_method',\r\n                x.payment_method,\r\n\r\n              'payment_note',\r\n                x.payment_note,\r\n\r\n              'created_at',\r\n                x.created_at\r\n            )\r\n\r\n            order by\r\n              x.created_at desc\r\n          )\r\n\r\n          from (\r\n            select\r\n              o.id,\r\n              o.student_id,\r\n\r\n              p.full_name,\r\n              p.phone,\r\n\r\n              o.lesson_id,\r\n\r\n              l.title as lesson_title,\r\n              l.description as lesson_description,\r\n\r\n              o.amount_piasters,\r\n              o.status,\r\n              o.payment_provider,\r\n              o.payment_method,\r\n              o.payment_note,\r\n              o.created_at\r\n\r\n            from public.orders o\r\n\r\n            left join public.profiles p\r\n              on p.id = o.student_id\r\n\r\n            left join public.lessons l\r\n              on l.id = o.lesson_id\r\n\r\n            order by o.created_at desc\r\n\r\n            limit 100\r\n          ) x\r\n        ),\r\n\r\n        '[]'::jsonb\r\n      ),\r\n\r\n\r\n    -- =========================================\r\n    -- LESSON BREAKDOWN\r\n    -- =========================================\r\n\r\n    'lessons',\r\n      coalesce(\r\n        (\r\n          select jsonb_agg(\r\n            jsonb_build_object(\r\n\r\n              'id',\r\n                l.id,\r\n\r\n              'title',\r\n                l.title,\r\n\r\n              'description',\r\n                l.description,\r\n\r\n              'unit_number',\r\n                l.unit_number,\r\n\r\n              'lesson_number',\r\n                l.lesson_number,\r\n\r\n              'price_piasters',\r\n                l.price_piasters,\r\n\r\n              'access_count',\r\n                coalesce(\r\n                  a.access_count,\r\n                  0\r\n                ),\r\n\r\n              'paid_orders',\r\n                coalesce(\r\n                  o.paid_orders,\r\n                  0\r\n                ),\r\n\r\n              'revenue_piasters',\r\n                coalesce(\r\n                  o.revenue_piasters,\r\n                  0\r\n                )\r\n\r\n            )\r\n\r\n            order by\r\n              l.unit_number,\r\n              l.lesson_number\r\n          )\r\n\r\n          from public.lessons l\r\n\r\n          left join access_stats a\r\n            on a.lesson_id = l.id\r\n\r\n          left join order_stats o\r\n            on o.lesson_id = l.id\r\n\r\n          where l.is_published = true\r\n        ),\r\n\r\n        '[]'::jsonb\r\n      )\r\n\r\n  )\r\n\r\n  into v_result;\r\n\r\n\r\n  return v_result;\r\n\r\nend;\r\n$function$\n"
  },
  {
    "function_schema": "public",
    "function_name": "get_admin_student_analytics",
    "arguments": "p_student_id uuid",
    "return_type": "jsonb",
    "security_definer": true,
    "definition": "CREATE OR REPLACE FUNCTION public.get_admin_student_analytics(p_student_id uuid)\n RETURNS jsonb\n LANGUAGE plpgsql\n SECURITY DEFINER\n SET search_path TO ''\nAS $function$\r\ndeclare\r\n  v_result jsonb;\r\nbegin\r\n\r\n  if not private.is_admin() then\r\n    raise exception 'Admin access required';\r\n  end if;\r\n\r\n\r\n  if not exists (\r\n    select 1\r\n    from public.profiles\r\n    where id = p_student_id\r\n      and role = 'student'\r\n  ) then\r\n    raise exception 'Student not found';\r\n  end if;\r\n\r\n\r\n  select jsonb_build_object(\r\n\r\n    -- =============================================\r\n    -- PROFILE\r\n    -- =============================================\r\n\r\n    'student',\r\n      (\r\n        select jsonb_build_object(\r\n          'id', p.id,\r\n          'full_name', p.full_name,\r\n          'phone', p.phone,\r\n          'school_name', p.school_name,\r\n          'governorate', p.governorate,\r\n          'city', p.city\r\n        )\r\n\r\n        from public.profiles p\r\n\r\n        where p.id = p_student_id\r\n      ),\r\n\r\n\r\n    -- =============================================\r\n    -- SUMMARY\r\n    -- =============================================\r\n\r\n    'summary',\r\n      jsonb_build_object(\r\n\r\n        'unlocked_lessons',\r\n          (\r\n            select count(distinct pu.lesson_id)\r\n            from public.purchases pu\r\n            where pu.student_id = p_student_id\r\n          ),\r\n\r\n        'started_lessons',\r\n          (\r\n            select count(*)\r\n            from public.lesson_progress lp\r\n            where lp.student_id = p_student_id\r\n              and (\r\n                coalesce(\r\n                  lp.progress_percent,\r\n                  0\r\n                ) > 0\r\n\r\n                or coalesce(\r\n                  lp.watched_seconds,\r\n                  0\r\n                ) > 0\r\n              )\r\n          ),\r\n\r\n        'completed_lessons',\r\n          (\r\n            select count(*)\r\n            from public.lesson_progress lp\r\n            where lp.student_id = p_student_id\r\n              and coalesce(\r\n                lp.progress_percent,\r\n                0\r\n              ) >= 100\r\n          ),\r\n\r\n        'average_progress',\r\n          coalesce(\r\n            (\r\n              select round(\r\n                avg(\r\n                  coalesce(\r\n                    lp.progress_percent,\r\n                    0\r\n                  )\r\n                ),\r\n                1\r\n              )\r\n\r\n              from public.lesson_progress lp\r\n\r\n              where lp.student_id =\r\n                p_student_id\r\n            ),\r\n            0\r\n          ),\r\n\r\n        'homework_submissions',\r\n          (\r\n            select count(*)\r\n\r\n            from public.homework_submissions hs\r\n\r\n            where hs.student_id =\r\n              p_student_id\r\n\r\n              and hs.status in (\r\n                'submitted',\r\n                'graded'\r\n              )\r\n          ),\r\n\r\n        'graded_homeworks',\r\n          (\r\n            select count(*)\r\n\r\n            from public.homework_submissions hs\r\n\r\n            where hs.student_id =\r\n              p_student_id\r\n\r\n              and hs.status =\r\n                'graded'\r\n          ),\r\n\r\n        'quiz_attempts',\r\n          (\r\n            select count(*)\r\n\r\n            from public.quiz_attempts qa\r\n\r\n            where qa.student_id =\r\n              p_student_id\r\n\r\n              and qa.status in (\r\n                'submitted',\r\n                'graded'\r\n              )\r\n          ),\r\n\r\n        'passed_quizzes',\r\n          (\r\n            select count(*)\r\n\r\n            from public.quiz_attempts qa\r\n\r\n            where qa.student_id =\r\n              p_student_id\r\n\r\n              and qa.status =\r\n                'graded'\r\n\r\n              and qa.passed =\r\n                true\r\n          )\r\n\r\n      ),\r\n\r\n\r\n    -- =============================================\r\n    -- LESSONS\r\n    -- =============================================\r\n\r\n    'lessons',\r\n      coalesce(\r\n        (\r\n          select jsonb_agg(\r\n            jsonb_build_object(\r\n\r\n              'id',\r\n                l.id,\r\n\r\n              'title',\r\n                l.title,\r\n\r\n              'description',\r\n                l.description,\r\n\r\n              'unit_number',\r\n                l.unit_number,\r\n\r\n              'lesson_number',\r\n                l.lesson_number,\r\n\r\n              'is_free',\r\n                l.is_free,\r\n\r\n              'has_access',\r\n                (\r\n                  l.is_free = true\r\n\r\n                  or exists (\r\n                    select 1\r\n\r\n                    from public.purchases pu\r\n\r\n                    where pu.student_id =\r\n                      p_student_id\r\n\r\n                      and pu.lesson_id =\r\n                        l.id\r\n                  )\r\n                ),\r\n\r\n              'progress_percent',\r\n                coalesce(\r\n                  lp.progress_percent,\r\n                  0\r\n                ),\r\n\r\n              'watched_seconds',\r\n                coalesce(\r\n                  lp.watched_seconds,\r\n                  0\r\n                ),\r\n\r\n              'duration_seconds',\r\n                lp.duration_seconds,\r\n\r\n              'homework_submissions',\r\n                (\r\n                  select count(*)\r\n\r\n                  from public.homework_submissions hs\r\n\r\n                  join public.homeworks h\r\n                    on h.id =\r\n                      hs.homework_id\r\n\r\n                  where hs.student_id =\r\n                    p_student_id\r\n\r\n                    and h.lesson_id =\r\n                      l.id\r\n\r\n                    and hs.status in (\r\n                      'submitted',\r\n                      'graded'\r\n                    )\r\n                ),\r\n\r\n              'best_homework_score',\r\n                (\r\n                  select max(\r\n                    hs.score\r\n                  )\r\n\r\n                  from public.homework_submissions hs\r\n\r\n                  join public.homeworks h\r\n                    on h.id =\r\n                      hs.homework_id\r\n\r\n                  where hs.student_id =\r\n                    p_student_id\r\n\r\n                    and h.lesson_id =\r\n                      l.id\r\n\r\n                    and hs.status =\r\n                      'graded'\r\n                ),\r\n\r\n              'quiz_attempts',\r\n                (\r\n                  select count(*)\r\n\r\n                  from public.quiz_attempts qa\r\n\r\n                  join public.quizzes q\r\n                    on q.id =\r\n                      qa.quiz_id\r\n\r\n                  where qa.student_id =\r\n                    p_student_id\r\n\r\n                    and q.lesson_id =\r\n                      l.id\r\n\r\n                    and qa.status in (\r\n                      'submitted',\r\n                      'graded'\r\n                    )\r\n                ),\r\n\r\n              'best_quiz_percentage',\r\n                (\r\n                  select max(\r\n                    qa.percentage\r\n                  )\r\n\r\n                  from public.quiz_attempts qa\r\n\r\n                  join public.quizzes q\r\n                    on q.id =\r\n                      qa.quiz_id\r\n\r\n                  where qa.student_id =\r\n                    p_student_id\r\n\r\n                    and q.lesson_id =\r\n                      l.id\r\n\r\n                    and qa.status =\r\n                      'graded'\r\n                )\r\n\r\n            )\r\n\r\n            order by\r\n              l.unit_number,\r\n              l.lesson_number\r\n          )\r\n\r\n          from public.lessons l\r\n\r\n          left join public.lesson_progress lp\r\n            on lp.lesson_id =\r\n              l.id\r\n\r\n            and lp.student_id =\r\n              p_student_id\r\n\r\n          where l.is_published =\r\n            true\r\n\r\n        ),\r\n\r\n        '[]'::jsonb\r\n      ),\r\n\r\n\r\n    -- =============================================\r\n    -- HOMEWORK HISTORY\r\n    -- =============================================\r\n\r\n    'homeworks',\r\n      coalesce(\r\n        (\r\n          select jsonb_agg(\r\n            jsonb_build_object(\r\n\r\n              'submission_id',\r\n                hs.id,\r\n\r\n              'homework_id',\r\n                h.id,\r\n\r\n              'title',\r\n                h.title,\r\n\r\n              'lesson_id',\r\n                l.id,\r\n\r\n              'lesson_title',\r\n                l.title,\r\n\r\n              'status',\r\n                hs.status,\r\n\r\n              'score',\r\n                hs.score,\r\n\r\n              'max_score',\r\n                h.max_score,\r\n\r\n              'submitted_at',\r\n                hs.submitted_at\r\n\r\n            )\r\n\r\n            order by\r\n              hs.submitted_at desc nulls last\r\n          )\r\n\r\n          from public.homework_submissions hs\r\n\r\n          join public.homeworks h\r\n            on h.id =\r\n              hs.homework_id\r\n\r\n          join public.lessons l\r\n            on l.id =\r\n              h.lesson_id\r\n\r\n          where hs.student_id =\r\n            p_student_id\r\n        ),\r\n\r\n        '[]'::jsonb\r\n      ),\r\n\r\n\r\n    -- =============================================\r\n    -- QUIZ HISTORY\r\n    -- =============================================\r\n\r\n    'quizzes',\r\n      coalesce(\r\n        (\r\n          select jsonb_agg(\r\n            jsonb_build_object(\r\n\r\n              'attempt_id',\r\n                qa.id,\r\n\r\n              'quiz_id',\r\n                q.id,\r\n\r\n              'title',\r\n                q.title,\r\n\r\n              'lesson_id',\r\n                q.lesson_id,\r\n\r\n              'lesson_title',\r\n                l.title,\r\n\r\n              'attempt_number',\r\n                qa.attempt_number,\r\n\r\n              'status',\r\n                qa.status,\r\n\r\n              'score',\r\n                qa.score,\r\n\r\n              'max_score',\r\n                q.max_score,\r\n\r\n              'percentage',\r\n                qa.percentage,\r\n\r\n              'passed',\r\n                qa.passed,\r\n\r\n              'submitted_at',\r\n                qa.submitted_at\r\n\r\n            )\r\n\r\n            order by\r\n              qa.submitted_at desc nulls last\r\n          )\r\n\r\n          from public.quiz_attempts qa\r\n\r\n          join public.quizzes q\r\n            on q.id =\r\n              qa.quiz_id\r\n\r\n          left join public.lessons l\r\n            on l.id =\r\n              q.lesson_id\r\n\r\n          where qa.student_id =\r\n            p_student_id\r\n\r\n            and qa.status in (\r\n              'submitted',\r\n              'graded'\r\n            )\r\n        ),\r\n\r\n        '[]'::jsonb\r\n      )\r\n\r\n  )\r\n\r\n  into v_result;\r\n\r\n\r\n  return v_result;\r\n\r\nend;\r\n$function$\n"
  },
  {
    "function_schema": "public",
    "function_name": "get_admin_users",
    "arguments": "",
    "return_type": "TABLE(id uuid, full_name text, phone text, contact_email text, created_at timestamp with time zone)",
    "security_definer": true,
    "definition": "CREATE OR REPLACE FUNCTION public.get_admin_users()\n RETURNS TABLE(id uuid, full_name text, phone text, contact_email text, created_at timestamp with time zone)\n LANGUAGE plpgsql\n STABLE SECURITY DEFINER\n SET search_path TO ''\nAS $function$\r\nbegin\r\n    if auth.uid() is null or private.is_admin() is not true then\r\n        raise exception using errcode = '42501', message = 'Administrator access required.';\r\n    end if;\r\n\r\n    return query\r\n    select p.id, p.full_name::text, p.phone::text, p.contact_email::text,\r\n        p.created_at::timestamptz\r\n    from public.profiles as p\r\n    where p.role::text = 'admin'\r\n    order by p.created_at, p.id;\r\nend;\r\n$function$\n"
  },
  {
    "function_schema": "public",
    "function_name": "get_student_graded_homework",
    "arguments": "p_submission_id uuid",
    "return_type": "jsonb",
    "security_definer": true,
    "definition": "CREATE OR REPLACE FUNCTION public.get_student_graded_homework(p_submission_id uuid)\n RETURNS jsonb\n LANGUAGE plpgsql\n SECURITY DEFINER\n SET search_path TO ''\nAS $function$\r\ndeclare\r\n  v_student_id uuid;\r\n  v_result jsonb;\r\nbegin\r\n\r\n  v_student_id := auth.uid();\r\n\r\n  if v_student_id is null then\r\n    raise exception 'Authentication required';\r\n  end if;\r\n\r\n\r\n  select jsonb_build_object(\r\n\r\n    'submission',\r\n    jsonb_build_object(\r\n      'id', s.id,\r\n      'status', s.status,\r\n      'score', s.score,\r\n      'feedback', s.feedback,\r\n      'submitted_at', s.submitted_at,\r\n      'graded_at', s.graded_at\r\n    ),\r\n\r\n    'homework',\r\n    jsonb_build_object(\r\n      'id', h.id,\r\n      'title', h.title,\r\n      'max_score', h.max_score\r\n    ),\r\n\r\n    'lesson',\r\n    jsonb_build_object(\r\n      'id', l.id,\r\n      'title', l.title,\r\n      'description', l.description,\r\n      'slug', l.slug\r\n    ),\r\n\r\n    'questions',\r\n    coalesce(\r\n      (\r\n        select jsonb_agg(\r\n\r\n          jsonb_build_object(\r\n\r\n            'id', q.id,\r\n            'question_number', q.question_number,\r\n            'question_type', q.question_type,\r\n            'question_text', q.question_text,\r\n            'points', q.points,\r\n\r\n            'answer',\r\n            jsonb_build_object(\r\n              'answer_text', a.answer_text,\r\n              'selected_option_id', a.selected_option_id,\r\n              'boolean_answer', a.boolean_answer,\r\n              'file_path', a.file_path,\r\n              'awarded_points', a.awarded_points,\r\n              'feedback', a.feedback\r\n            ),\r\n\r\n            'options',\r\n            coalesce(\r\n              (\r\n                select jsonb_agg(\r\n\r\n                  jsonb_build_object(\r\n                    'id', o.id,\r\n                    'option_text', o.option_text,\r\n                    'option_order', o.option_order,\r\n\r\n                    'is_correct',\r\n                    o.id = k.correct_option_id\r\n                  )\r\n\r\n                  order by o.option_order\r\n                )\r\n\r\n                from public.homework_question_options o\r\n\r\n                where o.question_id = q.id\r\n              ),\r\n              '[]'::jsonb\r\n            ),\r\n\r\n            'correct_boolean',\r\n            k.correct_boolean,\r\n\r\n            'model_answer',\r\n            k.model_answer\r\n\r\n          )\r\n\r\n          order by q.question_number\r\n        )\r\n\r\n        from public.homework_questions q\r\n\r\n        left join public.homework_answers a\r\n          on a.question_id = q.id\r\n         and a.submission_id = s.id\r\n\r\n        left join private.homework_answer_keys k\r\n          on k.question_id = q.id\r\n\r\n        where q.homework_id = h.id\r\n      ),\r\n\r\n      '[]'::jsonb\r\n    )\r\n\r\n  )\r\n\r\n  into v_result\r\n\r\n  from public.homework_submissions s\r\n\r\n  join public.homeworks h\r\n    on h.id = s.homework_id\r\n\r\n  join public.lessons l\r\n    on l.id = h.lesson_id\r\n\r\n  where s.id = p_submission_id\r\n\r\n    and s.student_id = v_student_id\r\n\r\n    and s.status = 'graded';\r\n\r\n\r\n  if v_result is null then\r\n    raise exception\r\n      'Graded submission not found';\r\n  end if;\r\n\r\n\r\n  return v_result;\r\n\r\nend;\r\n$function$\n"
  },
  {
    "function_schema": "public",
    "function_name": "get_student_quiz_result",
    "arguments": "p_attempt_id uuid",
    "return_type": "jsonb",
    "security_definer": true,
    "definition": "CREATE OR REPLACE FUNCTION public.get_student_quiz_result(p_attempt_id uuid)\n RETURNS jsonb\n LANGUAGE plpgsql\n SECURITY DEFINER\n SET search_path TO ''\nAS $function$\r\ndeclare\r\n  v_result jsonb;\r\n\r\n  v_quiz_id uuid;\r\n  v_max_attempts integer;\r\n  v_used_attempts integer;\r\nbegin\r\n\r\n  if auth.uid() is null then\r\n    raise exception 'Authentication required';\r\n  end if;\r\n\r\n\r\n  select\r\n    qa.quiz_id,\r\n    q.max_attempts\r\n\r\n  into\r\n    v_quiz_id,\r\n    v_max_attempts\r\n\r\n  from public.quiz_attempts qa\r\n\r\n  join public.quizzes q\r\n    on q.id = qa.quiz_id\r\n\r\n  where qa.id = p_attempt_id\r\n    and qa.student_id = auth.uid()\r\n    and qa.status = 'graded';\r\n\r\n\r\n  if not found then\r\n    raise exception 'Graded quiz result not found';\r\n  end if;\r\n\r\n\r\n  /*\r\n   * Count attempts already consumed.\r\n   */\r\n\r\n  select count(*)\r\n\r\n  into v_used_attempts\r\n\r\n  from public.quiz_attempts qa\r\n\r\n  where qa.quiz_id = v_quiz_id\r\n    and qa.student_id = auth.uid()\r\n    and qa.status in (\r\n      'submitted',\r\n      'graded'\r\n    );\r\n\r\n\r\n  /*\r\n   * Detailed review is unavailable while\r\n   * the student still has another attempt.\r\n   */\r\n\r\n  if v_used_attempts < v_max_attempts then\r\n    raise exception\r\n      'Answer review is available after the final attempt';\r\n  end if;\r\n\r\n\r\n  select jsonb_build_object(\r\n\r\n    'attempt',\r\n      jsonb_build_object(\r\n        'id', qa.id,\r\n        'attempt_number', qa.attempt_number,\r\n        'status', qa.status,\r\n        'score', qa.score,\r\n        'percentage', qa.percentage,\r\n        'passed', qa.passed,\r\n        'started_at', qa.started_at,\r\n        'submitted_at', qa.submitted_at,\r\n        'graded_at', qa.graded_at\r\n      ),\r\n\r\n    'quiz',\r\n      jsonb_build_object(\r\n        'id', q.id,\r\n        'title', q.title,\r\n        'description', q.description,\r\n        'max_score', q.max_score,\r\n        'pass_percent', q.pass_percent,\r\n        'show_correct_answers', q.show_correct_answers,\r\n        'show_results_immediately', q.show_results_immediately\r\n      ),\r\n\r\n    'questions',\r\n      coalesce(\r\n        (\r\n          select jsonb_agg(\r\n            jsonb_build_object(\r\n\r\n              'id', qq.id,\r\n              'question_number', qq.question_number,\r\n              'question_type', qq.question_type,\r\n              'question_text', qq.question_text,\r\n              'points', qq.points,\r\n\r\n              'awarded_points',\r\n                coalesce(\r\n                  a.awarded_points,\r\n                  0\r\n                ),\r\n\r\n              'feedback',\r\n                a.feedback,\r\n\r\n              'answer_text',\r\n                a.answer_text,\r\n\r\n              'selected_option_id',\r\n                a.selected_option_id,\r\n\r\n              'boolean_answer',\r\n                a.boolean_answer,\r\n\r\n              'correct_boolean',\r\n                case\r\n                  when q.show_correct_answers\r\n                    then k.correct_boolean\r\n                  else null\r\n                end,\r\n\r\n              'model_answer',\r\n                case\r\n                  when q.show_correct_answers\r\n                    then k.model_answer\r\n                  else null\r\n                end,\r\n\r\n              'options',\r\n                coalesce(\r\n                  (\r\n                    select jsonb_agg(\r\n                      jsonb_build_object(\r\n                        'id', qo.id,\r\n                        'text', qo.option_text,\r\n\r\n                        'is_correct',\r\n                          case\r\n                            when q.show_correct_answers\r\n                              then qo.id = k.correct_option_id\r\n                            else null\r\n                          end\r\n                      )\r\n                      order by qo.option_order\r\n                    )\r\n\r\n                    from public.quiz_question_options qo\r\n\r\n                    where qo.question_id =\r\n                      qq.id\r\n                  ),\r\n                  '[]'::jsonb\r\n                )\r\n\r\n            )\r\n            order by qq.question_number\r\n          )\r\n\r\n          from public.quiz_questions qq\r\n\r\n          left join public.quiz_answers a\r\n            on a.question_id = qq.id\r\n            and a.attempt_id = qa.id\r\n\r\n          left join private.quiz_answer_keys k\r\n            on k.question_id = qq.id\r\n\r\n          where qq.quiz_id = q.id\r\n        ),\r\n        '[]'::jsonb\r\n      )\r\n\r\n  )\r\n\r\n  into v_result\r\n\r\n  from public.quiz_attempts qa\r\n\r\n  join public.quizzes q\r\n    on q.id = qa.quiz_id\r\n\r\n  where qa.id = p_attempt_id\r\n    and qa.student_id = auth.uid()\r\n    and qa.status = 'graded';\r\n\r\n\r\n  return v_result;\r\n\r\nend;\r\n$function$\n"
  },
  {
    "function_schema": "public",
    "function_name": "grant_manual_lesson_access",
    "arguments": "p_student_id uuid, p_lesson_id uuid, p_payment_method text, p_amount_piasters integer, p_payment_note text",
    "return_type": "uuid",
    "security_definer": true,
    "definition": "CREATE OR REPLACE FUNCTION public.grant_manual_lesson_access(p_student_id uuid, p_lesson_id uuid, p_payment_method text, p_amount_piasters integer, p_payment_note text DEFAULT NULL::text)\n RETURNS uuid\n LANGUAGE plpgsql\n SECURITY DEFINER\n SET search_path TO ''\nAS $function$\r\ndeclare\r\n  v_admin_id uuid;\r\n  v_order_id uuid;\r\n  v_amount integer;\r\nbegin\r\n\r\n  v_admin_id := auth.uid();\r\n\r\n  if v_admin_id is null\r\n     or not private.is_admin() then\r\n    raise exception 'Admin access required';\r\n  end if;\r\n\r\n\r\n  -- Validate student\r\n  if not exists (\r\n    select 1\r\n    from public.profiles\r\n    where id = p_student_id\r\n      and role = 'student'\r\n  ) then\r\n    raise exception 'Student not found';\r\n  end if;\r\n\r\n\r\n  -- Validate lesson\r\n  if not exists (\r\n    select 1\r\n    from public.lessons\r\n    where id = p_lesson_id\r\n  ) then\r\n    raise exception 'Lesson not found';\r\n  end if;\r\n\r\n\r\n  -- Prevent duplicate access\r\n  if exists (\r\n    select 1\r\n    from public.purchases\r\n    where student_id = p_student_id\r\n      and lesson_id = p_lesson_id\r\n  ) then\r\n    raise exception 'Student already has access to this lesson';\r\n  end if;\r\n\r\n\r\n  -- Validate payment method\r\n  if p_payment_method not in (\r\n    'instapay',\r\n    'vodafone_cash',\r\n    'cash',\r\n    'bank_transfer',\r\n    'complimentary',\r\n    'other'\r\n  ) then\r\n    raise exception 'Invalid payment method';\r\n  end if;\r\n\r\n\r\n  -- Complimentary access always has value 0\r\n  if p_payment_method = 'complimentary' then\r\n    v_amount := 0;\r\n  else\r\n    v_amount := p_amount_piasters;\r\n  end if;\r\n\r\n\r\n  if v_amount < 0 then\r\n    raise exception 'Amount cannot be negative';\r\n  end if;\r\n\r\n\r\n  -- Create payment/order record\r\n  insert into public.orders (\r\n    student_id,\r\n    lesson_id,\r\n    amount_piasters,\r\n    payment_provider,\r\n    payment_method,\r\n    payment_note,\r\n    status,\r\n    confirmed_by,\r\n    paid_at\r\n  )\r\n  values (\r\n    p_student_id,\r\n    p_lesson_id,\r\n    v_amount,\r\n    'manual',\r\n    p_payment_method,\r\n    p_payment_note,\r\n    'paid',\r\n    v_admin_id,\r\n    now()\r\n  )\r\n  returning id into v_order_id;\r\n\r\n\r\n  -- Create lesson ownership\r\n  insert into public.purchases (\r\n    student_id,\r\n    lesson_id,\r\n    order_id,\r\n    amount_piasters\r\n  )\r\n  values (\r\n    p_student_id,\r\n    p_lesson_id,\r\n    v_order_id,\r\n    v_amount\r\n  );\r\n\r\n\r\n  return v_order_id;\r\n\r\nend;\r\n$function$\n"
  },
  {
    "function_schema": "public",
    "function_name": "prevent_student_phone_change",
    "arguments": "",
    "return_type": "trigger",
    "security_definer": true,
    "definition": "CREATE OR REPLACE FUNCTION public.prevent_student_phone_change()\n RETURNS trigger\n LANGUAGE plpgsql\n SECURITY DEFINER\n SET search_path TO ''\nAS $function$\r\nbegin\r\n\r\n  if\r\n    old.onboarding_completed = true\r\n    and old.phone is distinct from new.phone\r\n    and auth.uid() = old.id\r\n  then\r\n\r\n    raise exception\r\n      'Your mobile number cannot be changed after onboarding';\r\n\r\n  end if;\r\n\r\n\r\n  return new;\r\n\r\nend;\r\n$function$\n"
  },
  {
    "function_schema": "public",
    "function_name": "promote_user_to_admin",
    "arguments": "p_phone text",
    "return_type": "jsonb",
    "security_definer": true,
    "definition": "CREATE OR REPLACE FUNCTION public.promote_user_to_admin(p_phone text)\n RETURNS jsonb\n LANGUAGE plpgsql\n SECURITY DEFINER\n SET search_path TO ''\nAS $function$\r\ndeclare\r\n    normalized_phone text;\r\n    target public.profiles%rowtype;\r\nbegin\r\n    -- Authorize before lookup so unauthorized callers cannot probe accounts.\r\n    if auth.uid() is null or private.is_admin() is not true then\r\n        raise exception using errcode = '42501', message = 'Administrator access required.';\r\n    end if;\r\n\r\n    normalized_phone := regexp_replace(btrim(p_phone), '[[:space:]()-]', '', 'g');\r\n    if normalized_phone ~ '^01[0125][0-9]{8}$' then\r\n        normalized_phone := '+2' || normalized_phone;\r\n    elsif normalized_phone ~ '^201[0125][0-9]{8}$' then\r\n        normalized_phone := '+' || normalized_phone;\r\n    end if;\r\n\r\n    if normalized_phone is null or normalized_phone !~ '^\\+201[0125][0-9]{8}$' then\r\n        raise exception using errcode = '22023', message = 'Invalid Egyptian mobile number.';\r\n    end if;\r\n\r\n    -- STRICT refuses ambiguous phones; the row lock serializes promotions.\r\n    begin\r\n        select p.* into strict target\r\n        from public.profiles as p\r\n        where p.phone = normalized_phone\r\n        for update;\r\n    exception\r\n        when no_data_found then\r\n            raise exception using errcode = 'P0002', message = 'No account found for this mobile number.';\r\n        when too_many_rows then\r\n            raise exception using errcode = '21000', message = 'Multiple accounts have this mobile number.';\r\n    end;\r\n\r\n    if target.role::text = 'admin' then\r\n        return jsonb_build_object('status', 'already_admin', 'id', target.id,\r\n            'full_name', target.full_name);\r\n    end if;\r\n\r\n    if target.role::text is distinct from 'student' then\r\n        raise exception using errcode = '22000', message = 'Only student accounts can be promoted.';\r\n    end if;\r\n\r\n    -- Only role changes: no Auth API call, account recreation, or password reset.\r\n    update public.profiles set role = 'admin' where profiles.id = target.id;\r\n\r\n    return jsonb_build_object('status', 'promoted', 'id', target.id,\r\n        'full_name', target.full_name);\r\nend;\r\n$function$\n"
  },
  {
    "function_schema": "public",
    "function_name": "remove_admin_access",
    "arguments": "p_user_id uuid",
    "return_type": "jsonb",
    "security_definer": true,
    "definition": "CREATE OR REPLACE FUNCTION public.remove_admin_access(p_user_id uuid)\n RETURNS jsonb\n LANGUAGE plpgsql\n SECURITY DEFINER\n SET search_path TO ''\nAS $function$\r\ndeclare\r\n    target public.profiles%rowtype;\r\nbegin\r\n    if auth.uid() is null or private.is_admin() is not true then\r\n        raise exception using errcode = '42501', message = 'Administrator access required.';\r\n    end if;\r\n\r\n    perform pg_catalog.pg_advisory_xact_lock(8675309, 1);\r\n    perform p.id from public.profiles as p\r\n    where p.id = auth.uid() and p.role::text = 'admin' for share;\r\n    if not found or private.is_admin() is not true then\r\n        raise exception using errcode = '42501', message = 'Administrator access required.';\r\n    end if;\r\n\r\n    if p_user_id is null then\r\n        raise exception using errcode = '22023', message = 'An account is required.';\r\n    end if;\r\n\r\n    select p.* into target from public.profiles as p\r\n    where p.id = p_user_id for update;\r\n\r\n    if not found then\r\n        raise exception using errcode = 'P0002', message = 'Account not found.';\r\n    end if;\r\n\r\n    if target.role::text = 'student' then\r\n        return jsonb_build_object('status', 'already_student', 'id', target.id);\r\n    end if;\r\n\r\n    if target.role::text is distinct from 'admin' then\r\n        raise exception using errcode = '22023', message = 'This account is not an administrator.';\r\n    end if;\r\n\r\n    -- The guard enforces self-removal/last-admin checks for this and direct writes.\r\n    update public.profiles set role = 'student' where id = target.id;\r\n\r\n    return jsonb_build_object('status', 'removed', 'id', target.id);\r\nend;\r\n$function$\n"
  },
  {
    "function_schema": "public",
    "function_name": "revoke_manual_lesson_access",
    "arguments": "p_purchase_id uuid, p_reason text",
    "return_type": "void",
    "security_definer": true,
    "definition": "CREATE OR REPLACE FUNCTION public.revoke_manual_lesson_access(p_purchase_id uuid, p_reason text DEFAULT NULL::text)\n RETURNS void\n LANGUAGE plpgsql\n SECURITY DEFINER\n SET search_path TO ''\nAS $function$\r\ndeclare\r\n  v_order_id uuid;\r\n  v_provider text;\r\nbegin\r\n\r\n  if auth.uid() is null\r\n     or not private.is_admin() then\r\n    raise exception 'Admin access required';\r\n  end if;\r\n\r\n\r\n  select\r\n    p.order_id,\r\n    o.payment_provider\r\n  into\r\n    v_order_id,\r\n    v_provider\r\n  from public.purchases p\r\n  left join public.orders o\r\n    on o.id = p.order_id\r\n  where p.id = p_purchase_id;\r\n\r\n\r\n  if not found then\r\n    raise exception 'Purchase not found';\r\n  end if;\r\n\r\n\r\n  if v_provider is distinct from 'manual' then\r\n    raise exception 'Only manual access can be revoked here';\r\n  end if;\r\n\r\n\r\n  update public.orders\r\n  set\r\n    status = 'refunded',\r\n    payment_note =\r\n      case\r\n        when p_reason is null\r\n          or trim(p_reason) = ''\r\n        then payment_note\r\n\r\n        when payment_note is null\r\n        then 'Access revoked: ' || p_reason\r\n\r\n        else payment_note\r\n          || E'\\nAccess revoked: '\r\n          || p_reason\r\n      end\r\n  where id = v_order_id;\r\n\r\n\r\n  delete from public.purchases\r\n  where id = p_purchase_id;\r\n\r\nend;\r\n$function$\n"
  },
  {
    "function_schema": "public",
    "function_name": "save_lesson_video_progress",
    "arguments": "p_lesson_id uuid, p_position_seconds numeric, p_duration_seconds numeric, p_watched_delta_seconds numeric",
    "return_type": "jsonb",
    "security_definer": true,
    "definition": "CREATE OR REPLACE FUNCTION public.save_lesson_video_progress(p_lesson_id uuid, p_position_seconds numeric, p_duration_seconds numeric, p_watched_delta_seconds numeric)\n RETURNS jsonb\n LANGUAGE plpgsql\n SECURITY DEFINER\n SET search_path TO ''\nAS $function$\r\ndeclare\r\n  v_user_id uuid;\r\n\r\n  v_duration numeric;\r\n  v_position numeric;\r\n  v_delta numeric;\r\n\r\n  v_previous_watched numeric;\r\n  v_new_watched numeric;\r\n\r\n  v_previous_progress integer;\r\n  v_progress integer;\r\n\r\n  v_completed_at timestamptz;\r\nbegin\r\n\r\n  -- ============================================\r\n  -- AUTH\r\n  -- ============================================\r\n\r\n  v_user_id := auth.uid();\r\n\r\n\r\n  if v_user_id is null then\r\n    raise exception\r\n      'Authentication required';\r\n  end if;\r\n\r\n\r\n  -- ============================================\r\n  -- STUDENTS ONLY\r\n  -- ============================================\r\n\r\n  if not exists (\r\n    select 1\r\n\r\n    from public.profiles p\r\n\r\n    where p.id = v_user_id\r\n      and p.role = 'student'\r\n  ) then\r\n    raise exception\r\n      'Student account required';\r\n  end if;\r\n\r\n\r\n  -- ============================================\r\n  -- LESSON ACCESS\r\n  -- ============================================\r\n\r\n  if not exists (\r\n\r\n    select 1\r\n\r\n    from public.lessons l\r\n\r\n    where l.id = p_lesson_id\r\n\r\n      and l.is_published = true\r\n\r\n      and (\r\n        l.is_free = true\r\n\r\n        or exists (\r\n          select 1\r\n\r\n          from public.purchases p\r\n\r\n          where p.student_id = v_user_id\r\n            and p.lesson_id = l.id\r\n        )\r\n      )\r\n\r\n  ) then\r\n    raise exception\r\n      'Lesson access required';\r\n  end if;\r\n\r\n\r\n  -- ============================================\r\n  -- VALIDATE VIDEO VALUES\r\n  -- ============================================\r\n\r\n  v_duration :=\r\n    greatest(\r\n      0,\r\n      coalesce(\r\n        p_duration_seconds,\r\n        0\r\n      )\r\n    );\r\n\r\n\r\n  if v_duration <= 0 then\r\n    raise exception\r\n      'Invalid video duration';\r\n  end if;\r\n\r\n\r\n  v_position :=\r\n    least(\r\n      v_duration,\r\n\r\n      greatest(\r\n        0,\r\n        coalesce(\r\n          p_position_seconds,\r\n          0\r\n        )\r\n      )\r\n    );\r\n\r\n\r\n  /*\r\n    We normally send roughly 10 seconds\r\n    at a time.\r\n\r\n    Never allow one browser call to claim\r\n    hundreds of watched seconds.\r\n  */\r\n\r\n  v_delta :=\r\n    least(\r\n      15,\r\n\r\n      greatest(\r\n        0,\r\n        coalesce(\r\n          p_watched_delta_seconds,\r\n          0\r\n        )\r\n      )\r\n    );\r\n\r\n\r\n  -- ============================================\r\n  -- EXISTING PROGRESS\r\n  -- ============================================\r\n\r\n  select\r\n    coalesce(lp.watched_seconds, 0),\r\n    coalesce(lp.progress_percent, 0),\r\n    lp.completed_at\r\n\r\n  into\r\n    v_previous_watched,\r\n    v_previous_progress,\r\n    v_completed_at\r\n\r\n  from public.lesson_progress lp\r\n\r\n  where lp.student_id =\r\n      v_user_id\r\n\r\n    and lp.lesson_id =\r\n      p_lesson_id;\r\n\r\n\r\n  if not found then\r\n    v_previous_watched := 0;\r\n    v_previous_progress := 0;\r\n    v_completed_at := null;\r\n  end if;\r\n\r\n\r\n  -- ============================================\r\n  -- CALCULATE REAL WATCH PROGRESS\r\n  -- ============================================\r\n\r\n  v_new_watched :=\r\n    least(\r\n      v_duration,\r\n      v_previous_watched + v_delta\r\n    );\r\n\r\n\r\n  v_progress :=\r\n    floor(\r\n      (\r\n        v_new_watched /\r\n        v_duration\r\n      ) * 100\r\n    );\r\n\r\n\r\n  /*\r\n    Never move progress backwards.\r\n  */\r\n\r\n  v_progress :=\r\n    greatest(\r\n      v_previous_progress,\r\n      v_progress\r\n    );\r\n\r\n\r\n  /*\r\n    Techloom completion threshold:\r\n    90% actual watched time.\r\n\r\n    Once completed we display 100%.\r\n  */\r\n\r\n  if v_progress >= 90 then\r\n\r\n    v_progress := 100;\r\n\r\n    v_completed_at :=\r\n      coalesce(\r\n        v_completed_at,\r\n        now()\r\n      );\r\n\r\n  end if;\r\n\r\n\r\n  -- ============================================\r\n  -- UPSERT\r\n  -- ============================================\r\n\r\n  insert into public.lesson_progress (\r\n    student_id,\r\n    lesson_id,\r\n    progress_percent,\r\n    watched_seconds,\r\n    last_position_seconds,\r\n    duration_seconds,\r\n    started_at,\r\n    last_opened_at,\r\n    completed_at,\r\n    updated_at\r\n  )\r\n\r\n  values (\r\n    v_user_id,\r\n    p_lesson_id,\r\n    v_progress,\r\n    v_new_watched,\r\n    v_position,\r\n    v_duration,\r\n    now(),\r\n    now(),\r\n    v_completed_at,\r\n    now()\r\n  )\r\n\r\n  on conflict (\r\n    student_id,\r\n    lesson_id\r\n  )\r\n\r\n  do update set\r\n\r\n    progress_percent =\r\n      excluded.progress_percent,\r\n\r\n    watched_seconds =\r\n      excluded.watched_seconds,\r\n\r\n    last_position_seconds =\r\n      excluded.last_position_seconds,\r\n\r\n    duration_seconds =\r\n      excluded.duration_seconds,\r\n\r\n    last_opened_at =\r\n      now(),\r\n\r\n    completed_at =\r\n      excluded.completed_at,\r\n\r\n    updated_at =\r\n      now();\r\n\r\n\r\n  -- ============================================\r\n  -- RESPONSE\r\n  -- ============================================\r\n\r\n  return jsonb_build_object(\r\n\r\n    'progress_percent',\r\n      v_progress,\r\n\r\n    'watched_seconds',\r\n      v_new_watched,\r\n\r\n    'last_position_seconds',\r\n      v_position,\r\n\r\n    'duration_seconds',\r\n      v_duration,\r\n\r\n    'completed',\r\n      v_completed_at is not null\r\n\r\n  );\r\n\r\nend;\r\n$function$\n"
  },
  {
    "function_schema": "public",
    "function_name": "update_my_student_profile",
    "arguments": "p_full_name text, p_contact_email text, p_school_name text, p_governorate text, p_city text, p_guardian_name text, p_guardian_phone text, p_referral_source text",
    "return_type": "void",
    "security_definer": true,
    "definition": "CREATE OR REPLACE FUNCTION public.update_my_student_profile(p_full_name text, p_contact_email text, p_school_name text, p_governorate text, p_city text, p_guardian_name text, p_guardian_phone text, p_referral_source text)\n RETURNS void\n LANGUAGE plpgsql\n SECURITY DEFINER\n SET search_path TO ''\nAS $function$\r\nbegin\r\n\r\n  if auth.uid() is null then\r\n    raise exception 'Authentication required';\r\n  end if;\r\n\r\n\r\n  if nullif(trim(p_full_name), '') is null then\r\n    raise exception 'Full name is required';\r\n  end if;\r\n\r\n\r\n  if nullif(trim(p_contact_email), '') is null then\r\n    raise exception 'Email is required';\r\n  end if;\r\n\r\n\r\n  if nullif(trim(p_school_name), '') is null then\r\n    raise exception 'School name is required';\r\n  end if;\r\n\r\n\r\n  if nullif(trim(p_governorate), '') is null then\r\n    raise exception 'Governorate is required';\r\n  end if;\r\n\r\n\r\n  update public.profiles\r\n  set\r\n    full_name =\r\n      trim(p_full_name),\r\n\r\n    contact_email =\r\n      lower(trim(p_contact_email)),\r\n\r\n    school_name =\r\n      trim(p_school_name),\r\n\r\n    governorate =\r\n      trim(p_governorate),\r\n\r\n    city =\r\n      nullif(\r\n        trim(p_city),\r\n        ''\r\n      ),\r\n\r\n    guardian_name =\r\n      nullif(\r\n        trim(p_guardian_name),\r\n        ''\r\n      ),\r\n\r\n    guardian_phone =\r\n      nullif(\r\n        trim(p_guardian_phone),\r\n        ''\r\n      ),\r\n\r\n    referral_source =\r\n      nullif(\r\n        trim(p_referral_source),\r\n        ''\r\n      ),\r\n\r\n    updated_at =\r\n      now()\r\n\r\n  where id =\r\n    auth.uid();\r\n\r\n\r\n  if not found then\r\n    raise exception 'Profile not found';\r\n  end if;\r\n\r\nend;\r\n$function$\n"
  }
]


--Result

[
  {
    "schemaname": "public",
    "tablename": "courses",
    "indexname": "courses_pkey",
    "indexdef": "CREATE UNIQUE INDEX courses_pkey ON public.courses USING btree (id)"
  },
  {
    "schemaname": "public",
    "tablename": "courses",
    "indexname": "courses_slug_key",
    "indexdef": "CREATE UNIQUE INDEX courses_slug_key ON public.courses USING btree (slug)"
  },
  {
    "schemaname": "public",
    "tablename": "homeworks",
    "indexname": "homeworks_pkey",
    "indexdef": "CREATE UNIQUE INDEX homeworks_pkey ON public.homeworks USING btree (id)"
  },
  {
    "schemaname": "public",
    "tablename": "lesson_progress",
    "indexname": "lesson_progress_lesson_idx",
    "indexdef": "CREATE INDEX lesson_progress_lesson_idx ON public.lesson_progress USING btree (lesson_id)"
  },
  {
    "schemaname": "public",
    "tablename": "lesson_progress",
    "indexname": "lesson_progress_pkey",
    "indexdef": "CREATE UNIQUE INDEX lesson_progress_pkey ON public.lesson_progress USING btree (id)"
  },
  {
    "schemaname": "public",
    "tablename": "lesson_progress",
    "indexname": "lesson_progress_student_id_lesson_id_key",
    "indexdef": "CREATE UNIQUE INDEX lesson_progress_student_id_lesson_id_key ON public.lesson_progress USING btree (student_id, lesson_id)"
  },
  {
    "schemaname": "public",
    "tablename": "lesson_progress",
    "indexname": "lesson_progress_student_idx",
    "indexdef": "CREATE INDEX lesson_progress_student_idx ON public.lesson_progress USING btree (student_id)"
  },
  {
    "schemaname": "public",
    "tablename": "lessons",
    "indexname": "lessons_course_id_lesson_number_key",
    "indexdef": "CREATE UNIQUE INDEX lessons_course_id_lesson_number_key ON public.lessons USING btree (course_id, lesson_number)"
  },
  {
    "schemaname": "public",
    "tablename": "lessons",
    "indexname": "lessons_course_id_slug_key",
    "indexdef": "CREATE UNIQUE INDEX lessons_course_id_slug_key ON public.lessons USING btree (course_id, slug)"
  },
  {
    "schemaname": "public",
    "tablename": "lessons",
    "indexname": "lessons_pkey",
    "indexdef": "CREATE UNIQUE INDEX lessons_pkey ON public.lessons USING btree (id)"
  },
  {
    "schemaname": "public",
    "tablename": "orders",
    "indexname": "orders_pkey",
    "indexdef": "CREATE UNIQUE INDEX orders_pkey ON public.orders USING btree (id)"
  },
  {
    "schemaname": "public",
    "tablename": "orders",
    "indexname": "orders_student_id_idx",
    "indexdef": "CREATE INDEX orders_student_id_idx ON public.orders USING btree (student_id)"
  },
  {
    "schemaname": "public",
    "tablename": "purchases",
    "indexname": "purchases_lesson_id_idx",
    "indexdef": "CREATE INDEX purchases_lesson_id_idx ON public.purchases USING btree (lesson_id)"
  },
  {
    "schemaname": "public",
    "tablename": "purchases",
    "indexname": "purchases_order_id_key",
    "indexdef": "CREATE UNIQUE INDEX purchases_order_id_key ON public.purchases USING btree (order_id)"
  },
  {
    "schemaname": "public",
    "tablename": "purchases",
    "indexname": "purchases_pkey",
    "indexdef": "CREATE UNIQUE INDEX purchases_pkey ON public.purchases USING btree (id)"
  },
  {
    "schemaname": "public",
    "tablename": "purchases",
    "indexname": "purchases_student_id_idx",
    "indexdef": "CREATE INDEX purchases_student_id_idx ON public.purchases USING btree (student_id)"
  },
  {
    "schemaname": "public",
    "tablename": "purchases",
    "indexname": "purchases_student_id_lesson_id_key",
    "indexdef": "CREATE UNIQUE INDEX purchases_student_id_lesson_id_key ON public.purchases USING btree (student_id, lesson_id)"
  },
  {
    "schemaname": "public",
    "tablename": "quiz_attempts",
    "indexname": "quiz_attempts_pkey",
    "indexdef": "CREATE UNIQUE INDEX quiz_attempts_pkey ON public.quiz_attempts USING btree (id)"
  },
  {
    "schemaname": "public",
    "tablename": "quiz_attempts",
    "indexname": "quiz_attempts_quiz_id_student_id_attempt_number_key",
    "indexdef": "CREATE UNIQUE INDEX quiz_attempts_quiz_id_student_id_attempt_number_key ON public.quiz_attempts USING btree (quiz_id, student_id, attempt_number)"
  },
  {
    "schemaname": "public",
    "tablename": "quiz_attempts",
    "indexname": "quiz_attempts_quiz_student_idx",
    "indexdef": "CREATE INDEX quiz_attempts_quiz_student_idx ON public.quiz_attempts USING btree (quiz_id, student_id)"
  },
  {
    "schemaname": "public",
    "tablename": "quiz_attempts",
    "indexname": "quiz_attempts_student_id_idx",
    "indexdef": "CREATE INDEX quiz_attempts_student_id_idx ON public.quiz_attempts USING btree (student_id, updated_at DESC)"
  },
  {
    "schemaname": "public",
    "tablename": "quizzes",
    "indexname": "quizzes_pkey",
    "indexdef": "CREATE UNIQUE INDEX quizzes_pkey ON public.quizzes USING btree (id)"
  }
]