type LessonOption = {
    id: string;
    title: string;
    description: string | null;
    lesson_number: number | null;
    unit_number: number | null;
    unit_title: string | null;
    course_title?: string | null;
};


type StudentRow = {
    id: string;
    full_name: string | null;
    phone: string | null;
    school_name: string | null;

    progress_percent: number;

    watched_seconds: number;

    homework_submissions: number;

    graded_homeworks: number;

    quiz_attempts: number;

    best_quiz_percentage:
    | number
    | null;

    passed_quiz: boolean;
};


type LessonData = {
    lesson: {
        id: string;
        title: string;
        description: string | null;
        unit_number: number | null;
        is_free: boolean;
    };

    stats: {
        access_count: number;
        started_count: number;
        completed_count: number;
        average_progress: number;
        homework_submissions: number;
        quiz_attempts: number;
    };

    students: StudentRow[];
};


function formatWatchTime(
    seconds: number
) {

    const minutes =
        Math.floor(
            Number(
                seconds ??
                0
            ) / 60
        );


    if (minutes < 60) {
        return `${minutes}m`;
    }


    const hours =
        Math.floor(
            minutes / 60
        );


    const remaining =
        minutes % 60;


    return `${hours}h ${remaining}m`;
}


export default function LessonAnalytics({
    lessons,
    selectedLessonId,
    data,
    loading,
    error,
    onLessonChange,
    onRetry,
    courseOptions,
    selectedCourseId,
    onCourseChange,
}: {
    lessons: LessonOption[];

    selectedLessonId: string;

    data: LessonData | null;

    loading: boolean;

    error: string | null;

    onLessonChange:
    (lessonId: string) =>
        void;

    onRetry:
    () =>
        void;

    courseOptions: {
        id: string;
        title: string;
    }[];

    selectedCourseId: string;

    onCourseChange:
    (courseId: string) =>
        void;
}) {

    return (
        <div>

            {/* HEADER / SELECT */}

            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">

                <div>

                    <p className="text-xs font-semibold tracking-[0.18em] text-[#7A5CFF]">
                        LESSON ANALYTICS
                    </p>


                    <h2 className="mt-2 text-2xl font-semibold">
                        Explore a lesson
                    </h2>

                </div>


                {lessons.length > 0 && (
                    <div className="flex w-full flex-col gap-3 lg:w-[520px] lg:flex-row">
                    {courseOptions.length > 0 && (
                    <label className="w-full lg:w-[190px]">
                    <span className="mb-2 block text-xs text-white/35">
                        Course
                    </span>
                    <select
                        value={selectedCourseId}
                        onChange={(event) =>
                            onCourseChange(event.target.value)
                        }
                        className="min-h-12 w-full rounded-xl border border-white/10 bg-[#0b1020] px-4 text-sm text-white outline-none focus:border-[#7A5CFF]/40"
                    >
                        <option value="all">All courses</option>
                        {courseOptions.map((course) => (
                            <option key={course.id} value={course.id}>
                                {course.title}
                            </option>
                        ))}
                    </select>
                    </label>
                    )}
                    <label className="w-full lg:flex-1">

                    <span className="mb-2 block text-xs text-white/35">
                        Select lesson
                    </span>


                    <select
                        value={
                            selectedLessonId
                        }
                        onChange={(
                            event
                        ) =>
                            void onLessonChange(
                                event.target.value
                            )
                        }
                        className="min-h-12 w-full rounded-xl border border-white/10 bg-[#0b1020] px-4 text-sm text-white outline-none focus:border-[#7A5CFF]/40"
                    >

                        {lessons.map(
                            (lesson) => (

                                <option
                                    key={
                                        lesson.id
                                    }
                                    value={
                                        lesson.id
                                    }
                                >
                                    {lesson.course_title
                                        ? `${lesson.course_title} — `
                                        : ""}
                                    {lesson.unit_number !=
                                        null
                                        ? `Unit ${lesson.unit_number} — `
                                        : ""}
                                    {lesson.title}
                                </option>

                            )
                        )}

                    </select>

                    </label>
                    </div>
                )}

            </div>

            {lessons.length === 0 && !loading && !error && (
                <div className="mt-8 rounded-[26px] border border-dashed border-white/10 p-10 text-center text-sm text-white/35">
                    No published lessons are available for lesson analytics.
                </div>
            )}


            {/* LOADING */}

            {loading && (

                <div className="mt-8 rounded-[28px] border border-white/10 bg-[#0b1020] p-12 text-center">

                    <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-white/10 border-t-[#00E5FF]" />

                    <p className="mt-4 text-sm text-white/35">
                        Loading lesson analytics...
                    </p>

                </div>

            )}


            {/* ERROR */}

            {!loading &&
                error && (

                    <div
                        role="alert"
                        className="mt-8 rounded-[24px] border border-red-400/20 bg-red-400/[0.05] p-5 text-sm text-red-300"
                    >
                        <p>{error}</p>
                        <button
                            type="button"
                            onClick={onRetry}
                            className="mt-4 min-h-10 rounded-xl border border-red-300/30 px-4 text-sm font-semibold text-red-100 transition hover:bg-red-300/10"
                        >
                            Try again
                        </button>
                    </div>

                )}


            {/* DATA */}

            {!loading &&
                !error &&
                data && (

                    <div className="mt-8">

                        {/* LESSON */}

                        <div className="rounded-[28px] border border-white/10 bg-[#0b1020] p-6">

                            <div className="flex flex-wrap items-start justify-between gap-5">

                                <div>

                                    <p className="text-xs font-semibold text-[#A99AFF]">
                                        {data.lesson.unit_number !=
                                            null
                                            ? `UNIT ${data.lesson.unit_number}`
                                            : "LESSON"}
                                    </p>


                                    <h3 className="mt-2 text-2xl font-semibold">
                                        {data.lesson.title}
                                    </h3>


                                    {data.lesson.description && (

                                        <p className="mt-2 max-w-2xl text-sm text-white/35">
                                            {data.lesson.description}
                                        </p>

                                    )}

                                </div>


                                {data.lesson.is_free && (

                                    <span className="rounded-full border border-[#C6FF00]/20 bg-[#C6FF00]/5 px-3 py-1 text-xs font-semibold text-[#C6FF00]">
                                        FREE
                                    </span>

                                )}

                            </div>

                        </div>


                        {/* STATS */}

                        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">

                            <MiniStat
                                label="Access"
                                value={
                                    data.stats.access_count
                                }
                            />

                            <MiniStat
                                label="Started"
                                value={
                                    data.stats.started_count
                                }
                            />

                            <MiniStat
                                label="Completed"
                                value={
                                    data.stats.completed_count
                                }
                            />

                            <MiniStat
                                label="Avg. progress"
                                value={`${Number(
                                    data.stats.average_progress
                                )}%`}
                            />

                            <MiniStat
                                label="Homework"
                                value={
                                    data.stats.homework_submissions
                                }
                            />

                            <MiniStat
                                label="Quiz attempts"
                                value={
                                    data.stats.quiz_attempts
                                }
                            />

                        </div>


                        {/* TABLE */}

                        <div className="mt-8">

                            <h3 className="text-xl font-semibold">
                                Students
                            </h3>


                            <p className="mt-2 text-sm text-white/35">
                                Students who currently have
                                access to this lesson.
                            </p>


                            {data.students.length >
                                0 ? (

                                <div className="mt-5 overflow-x-auto rounded-[26px] border border-white/10 bg-[#0b1020]">

                                    <table className="w-full min-w-[950px]">

                                        <thead>

                                            <tr className="border-b border-white/[0.07] text-left text-[10px] font-semibold uppercase tracking-wider text-white/25">

                                                <th className="px-5 py-4">
                                                    Student
                                                </th>

                                                <th className="px-5 py-4">
                                                    Progress
                                                </th>

                                                <th className="px-5 py-4">
                                                    Watched
                                                </th>

                                                <th className="px-5 py-4">
                                                    Homework
                                                </th>

                                                <th className="px-5 py-4">
                                                    Quiz attempts
                                                </th>

                                                <th className="px-5 py-4">
                                                    Best quiz
                                                </th>

                                            </tr>

                                        </thead>


                                        <tbody>

                                            {data.students.map(
                                                (student) => (

                                                    <tr
                                                        key={
                                                            student.id
                                                        }
                                                        className="border-b border-white/[0.05] last:border-0"
                                                    >

                                                        <td className="px-5 py-5">

                                                            <p className="font-medium">
                                                                {student.full_name ??
                                                                    "Unnamed student"}
                                                            </p>

                                                            <p className="mt-1 text-xs text-white/30">
                                                                {student.phone ??
                                                                    "No phone"}
                                                            </p>

                                                            {student.school_name && (

                                                                <p className="mt-1 text-xs text-white/20">
                                                                    {student.school_name}
                                                                </p>

                                                            )}

                                                        </td>


                                                        <td className="px-5 py-5">

                                                            <div className="flex items-center gap-3">

                                                                <div className="h-2 w-24 overflow-hidden rounded-full bg-white/[0.06]">

                                                                    <div
                                                                        className="h-full rounded-full bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF]"
                                                                        style={{
                                                                            width:
                                                                                `${Math.min(
                                                                                    100,
                                                                                    Math.max(
                                                                                        0,
                                                                                        Number(
                                                                                            student.progress_percent
                                                                                        )
                                                                                    )
                                                                                )}%`,
                                                                        }}
                                                                    />

                                                                </div>

                                                                <span className="text-sm">
                                                                    {Math.round(
                                                                        Number(
                                                                            student.progress_percent
                                                                        )
                                                                    )}%
                                                                </span>

                                                            </div>

                                                        </td>


                                                        <td className="px-5 py-5 text-sm text-white/55">
                                                            {formatWatchTime(
                                                                student.watched_seconds
                                                            )}
                                                        </td>


                                                        <td className="px-5 py-5">

                                                            <p className="text-sm">
                                                                {student.homework_submissions}
                                                            </p>

                                                            <p className="mt-1 text-xs text-white/25">
                                                                {student.graded_homeworks} graded
                                                            </p>

                                                        </td>


                                                        <td className="px-5 py-5 text-sm">
                                                            {student.quiz_attempts}
                                                        </td>


                                                        <td className="px-5 py-5">

                                                            {student.best_quiz_percentage !=
                                                                null ? (

                                                                <span
                                                                    className={`text-sm font-semibold ${student.passed_quiz
                                                                        ? "text-[#C6FF00]"
                                                                        : "text-white/60"
                                                                        }`}
                                                                >
                                                                    {Number(
                                                                        student.best_quiz_percentage
                                                                    )}%
                                                                </span>

                                                            ) : (

                                                                <span className="text-white/20">
                                                                    —
                                                                </span>

                                                            )}

                                                        </td>

                                                    </tr>

                                                )
                                            )}

                                        </tbody>

                                    </table>

                                </div>

                            ) : (

                                <div className="mt-5 rounded-[26px] border border-dashed border-white/10 p-10 text-center text-sm text-white/35">
                                    No students currently have
                                    access to this lesson.
                                </div>

                            )}

                        </div>

                    </div>

                )}

        </div>
    );
}


function MiniStat({
    label,
    value,
}: {
    label: string;
    value: string | number;
}) {

    return (
        <div className="rounded-[22px] border border-white/10 bg-[#0b1020] p-5">

            <p className="text-xs text-white/30">
                {label}
            </p>

            <p className="mt-2 text-2xl font-semibold">
                {value}
            </p>

        </div>
    );
}