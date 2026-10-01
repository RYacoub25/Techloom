type StudentLesson = {
    id: string;
    title: string;
    description: string | null;
    unit_number: number | null;
    lesson_number: number | null;
    course_title?: string | null;
    course_slug?: string | null;

    is_free: boolean;
    has_access: boolean;

    progress_percent: number;
    watched_seconds: number;
    duration_seconds: number | null;

    homework_submissions: number;
    best_homework_score: number | null;

    quiz_attempts: number;
    best_quiz_percentage: number | null;
};


type HomeworkHistory = {
    submission_id: string;
    homework_id: string;
    title: string;

    lesson_id: string;
    lesson_title: string;
    course_title?: string | null;
    course_slug?: string | null;

    status: string;

    score: number | null;
    max_score: number;

    submitted_at: string | null;
};


type QuizHistory = {
    attempt_id: string;
    quiz_id: string;

    title: string;

    lesson_id: string | null;
    lesson_title: string | null;
    course_title?: string | null;
    course_slug?: string | null;

    attempt_number: number;

    status: string;

    score: number | null;
    max_score: number;

    percentage: number | null;

    passed: boolean | null;

    submitted_at: string | null;
};


export type StudentActivityData = {
    student: {
        id: string;

        full_name: string | null;
        phone: string | null;

        school_name: string | null;

        governorate: string | null;
        city: string | null;
    };

    summary: {
        unlocked_lessons: number;
        started_lessons: number;
        completed_lessons: number;

        average_progress: number;

        homework_submissions: number;
        graded_homeworks: number;

        quiz_attempts: number;
        passed_quizzes: number;
    };

    lessons: StudentLesson[];

    homeworks: HomeworkHistory[];

    quizzes: QuizHistory[];
};

