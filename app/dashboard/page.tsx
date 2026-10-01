import Link from "next/link";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import StudentHeader from "@/components/student-header";


export const instant = false;


type ProgressRow = {
    lesson_id: string;
    progress_percent: number;
    last_position_seconds: number;
    last_opened_at: string | null;
    completed_at: string | null;
};


type LessonRow = {
    id: string;
    title: string;
    description: string | null;
    slug: string;
    unit_number: number | null;
    lesson_number: number | null;
};

type QuizActivityRow = {
    id: string;
    quiz_id: string;
    attempt_number: number;
    status: string;
    percentage: number | null;
};

type QuizRow = {
    id: string;
    title: string;
};

type DashboardCourse = {
    id: string;
    title: string;
    slug: string;
    description: string | null;
    lessons: {
        id: string;
        is_free: boolean;
        is_published: boolean;
    }[];
};


export default async function DashboardPage() {
    const supabase =
        await createClient();


    // =====================================================
    // AUTH
    // =====================================================

    const {
        data: { user },
    } = await supabase.auth.getUser();


    if (!user) {
        redirect("/auth/login");
    }


    const {
        data: profile,
        error: profileError,
    } = await supabase
        .from("profiles")
        .select(`
      full_name,
      role,
      onboarding_completed
    `)
        .eq("id", user.id)
        .single();


    if (profileError) {
        console.error(
            "Could not load dashboard profile:",
            profileError
        );
        throw new Error(
            "Unable to load your profile right now."
        );
    }

    if (!profile) {
        redirect("/auth/login");
    }


    if (profile.role === "admin") {
        redirect("/admin");
    }


    if (!profile.onboarding_completed) {
        redirect("/auth/onboarding");
    }

    // =====================================================
    // COURSES
    // =====================================================

    const {
        data: courseRows,
        error: coursesError,
    } = await supabase
        .from("courses")
        .select(`
      id,
      title,
      slug,
      description,
      lessons (
        id,
        is_published,
        is_free
      )
    `)
        .eq("is_published", true)
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: true });

    if (coursesError) {
        console.error(
            "Could not load dashboard courses:",
            coursesError
        );
        throw new Error(
            "Unable to load your courses right now."
        );
    }

    const dashboardCourses =
        (courseRows ?? []) as DashboardCourse[];

    const dashboardLessonIds =
        dashboardCourses.flatMap((course) =>
            course.lessons
                .filter((lesson) => lesson.is_published)
                .map((lesson) => lesson.id)
        );

    const {
        data: courseProgressRows,
        error: courseProgressError,
    } = await supabase
        .from("lesson_progress")
        .select("lesson_id, completed_at")
        .eq("student_id", user.id)
        .in(
            "lesson_id",
            dashboardLessonIds.length > 0
                ? dashboardLessonIds
                : ["00000000-0000-0000-0000-000000000000"]
        );

    if (courseProgressError) {
        console.error(
            "Could not load dashboard course progress:",
            courseProgressError
        );
        throw new Error(
            "Unable to load your course progress right now."
        );
    }

    const {
        data: dashboardPurchaseRows,
        error: dashboardPurchaseError,
    } = await supabase
        .from("purchases")
        .select("lesson_id")
        .eq("student_id", user.id)
        .in(
            "lesson_id",
            dashboardLessonIds.length > 0
                ? dashboardLessonIds
                : ["00000000-0000-0000-0000-000000000000"]
        );

    if (dashboardPurchaseError) {
        console.error(
            "Could not load dashboard course access:",
            dashboardPurchaseError
        );
        throw new Error(
            "Unable to load your course access right now."
        );
    }

    const purchasedDashboardLessonIds = new Set(
        (dashboardPurchaseRows ?? []).map((row) => row.lesson_id)
    );

    const completedDashboardLessonIds = new Set(
        (courseProgressRows ?? [])
            .filter((row) => row.completed_at)
            .map((row) => row.lesson_id)
    );


    // =====================================================
    // TOTAL LESSONS
    // =====================================================

    const {
        count: totalLessons,
        error: totalLessonsError,
    } = await supabase
        .from("lessons")
        .select("id", {
            count: "exact",
            head: true,
        })
        .eq("is_published", true);

    if (totalLessonsError) {
        console.error(
            "Could not load total lessons:",
            totalLessonsError
        );
        throw new Error(
            "Unable to load your course progress right now."
        );
    }

    // =====================================================
    // COMPLETED LESSONS
    // =====================================================

    const {
        count: completedLessons,
        error: completedLessonsError,
    } = await supabase
        .from("lesson_progress")
        .select("id", {
            count: "exact",
            head: true,
        })
        .eq(
            "student_id",
            user.id
        )
        .not(
            "completed_at",
            "is",
            null
        );

    if (completedLessonsError) {
        console.error(
            "Could not load completed lessons:",
            completedLessonsError
        );
        throw new Error(
            "Unable to load your course progress right now."
        );
    }

    // =====================================================
    // RECENT PROGRESS
    // =====================================================

    const {
        data: progressRows,
        error: progressError,
    } = await supabase
        .from("lesson_progress")
        .select(`
      lesson_id,
      progress_percent,
      last_position_seconds,
      last_opened_at,
      completed_at
    `)
        .eq(
            "student_id",
            user.id
        )
        .order(
            "last_opened_at",
            {
                ascending: false,
            }
        )
        .limit(10);

    if (progressError) {
        console.error(
            "Could not load dashboard progress:",
            progressError
        );
        throw new Error(
            "Unable to load your learning progress right now."
        );
    }

    const progress =
        (progressRows ?? []) as ProgressRow[];


    const lessonIds =
        progress.map(
            (item) => item.lesson_id
        );


    let lessons: LessonRow[] = [];


    if (lessonIds.length > 0) {

        const {
            data,
            error: lessonsError,
        } = await supabase
            .from("lessons")
            .select(`
        id,
        title,
        description,
        slug,
        unit_number,
        lesson_number
      `)
            .in(
                "id",
                lessonIds
            );

        if (lessonsError) {
            console.error(
                "Could not load dashboard lessons:",
                lessonsError
            );
            throw new Error(
                "Unable to load your recent lessons right now."
            );
        }

        lessons =
            (data ?? []) as LessonRow[];

    }


    const lessonMap =
        new Map(
            lessons.map(
                (lesson) => [
                    lesson.id,
                    lesson,
                ]
            )
        );


    // Most recently opened incomplete lesson
    const continueProgress =
        progress.find(
            (item) =>
                !item.completed_at &&
                item.progress_percent < 100
        ) ?? null;


    const continueLesson =
        continueProgress
            ? lessonMap.get(
                continueProgress.lesson_id
            ) ?? null
            : null;


    // =====================================================
    // HOMEWORK SUBMISSIONS
    // =====================================================

    const {
        data: submissionRows,
        error: submissionsError,
    } = await supabase
        .from("homework_submissions")
        .select(`
      id,
      homework_id,
      status,
      score,
      submitted_at,
      updated_at
    `)
        .eq(
            "student_id",
            user.id
        )
        .order(
            "updated_at",
            {
                ascending: false,
            }
        )
        .limit(4);

    if (submissionsError) {
        console.error(
            "Could not load dashboard homework submissions:",
            submissionsError
        );
        throw new Error(
            "Unable to load your homework activity right now."
        );
    }


    const submissions =
        submissionRows ?? [];


    const homeworkIds =
        submissions.map(
            (item) =>
                item.homework_id
        );


    let homeworkMap =
        new Map<
            string,
            {
                id: string;
                title: string;
                max_score: number;
                lesson_id: string;
            }
        >();


    if (homeworkIds.length > 0) {

        const {
            data: homeworks,
            error: homeworksError,
        } = await supabase
            .from("homeworks")
            .select(`
        id,
        title,
        max_score,
        lesson_id
      `)
            .in(
                "id",
                homeworkIds
            );

        if (homeworksError) {
            console.error(
                "Could not load dashboard homework:",
                homeworksError
            );
            throw new Error(
                "Unable to load your homework activity right now."
            );
        }

        const homeworkLessonIds =
            (homeworks ?? []).map(
                (homework) =>
                    homework.lesson_id
            );


        const missingLessonIds =
            homeworkLessonIds.filter(
                (id) =>
                    !lessonMap.has(id)
            );


        if (missingLessonIds.length > 0) {

            const {
                data: extraLessons,
                error: extraLessonsError,
            } = await supabase
                .from("lessons")
                .select(`
      id,
      title,
      description,
      slug,
      unit_number,
      lesson_number
    `)
                .in(
                    "id",
                    missingLessonIds
                );

            if (extraLessonsError) {
                console.error(
                    "Could not load dashboard homework lessons:",
                    extraLessonsError
                );
                throw new Error(
                    "Unable to load your homework lessons right now."
                );
            }


            for (
                const lesson
                of extraLessons ?? []
            ) {
                lessonMap.set(
                    lesson.id,
                    lesson as LessonRow
                );
            }

        }

        homeworkMap =
            new Map(
                (homeworks ?? []).map(
                    (homework) => [
                        homework.id,
                        homework,
                    ]
                )
            );

    }


    // =====================================================
    // NOTIFICATIONS
    // =====================================================

    const {
        data: notifications,
        error: notificationsError,
    } = await supabase
        .from("notifications")
        .select(`
      id,
      title,
      message,
      href,
      read_at,
      created_at
    `)
        .eq(
            "user_id",
            user.id
        )
        .order(
            "created_at",
            {
                ascending: false,
            }
        )
        .limit(3);

    if (notificationsError) {
        console.error(
            "Could not load dashboard notifications:",
            notificationsError
        );
        throw new Error(
            "Unable to load your notifications right now."
        );
    }

    const {
        data: quizAttempts,
        error: quizAttemptsError,
    } = await supabase
        .from("quiz_attempts")
        .select(`
      id,
      quiz_id,
      attempt_number,
      status,
      percentage
    `)
        .eq("student_id", user.id)
        .order("attempt_number", {
            ascending: false,
        })
        .limit(4);

    if (quizAttemptsError) {
        console.error(
            "Could not load dashboard quiz activity:",
            quizAttemptsError
        );
        throw new Error(
            "Unable to load your quiz activity right now."
        );
    }

    const quizActivity =
        (quizAttempts ?? []) as QuizActivityRow[];

    const quizIds = quizActivity.map(
        (attempt) => attempt.quiz_id
    );

    let quizMap = new Map<string, QuizRow>();

    if (quizIds.length > 0) {
        const {
            data: quizzes,
            error: quizzesError,
        } = await supabase
            .from("quizzes")
            .select("id, title")
            .in("id", quizIds);

        if (quizzesError) {
            console.error(
                "Could not load dashboard quizzes:",
                quizzesError
            );
            throw new Error(
                "Unable to load your quiz activity right now."
            );
        }

        quizMap = new Map(
            (quizzes ?? []).map(
                (quiz) => [quiz.id, quiz]
            )
        );
    }

    const firstName =
        profile.full_name
            ?.trim()
            .split(" ")[0] ??
        "there";


    const total =
        totalLessons ?? 0;

    const completed =
        completedLessons ?? 0;

    const courseProgress =
        total > 0
            ? Math.round(
                (completed / total) *
                100
            )
            : 0;


    return (
        <main className="min-h-screen bg-[#050914] text-white">

            <StudentHeader />


            <div className="relative mx-auto max-w-7xl px-5 py-10 sm:px-6 sm:py-14">

                {/* BACKGROUND GLOWS */}

                <div className="pointer-events-none absolute -left-40 top-0 h-96 w-96 rounded-full bg-[#7A5CFF]/10 blur-[150px]" />

                <div className="pointer-events-none absolute right-[-180px] top-40 h-96 w-96 rounded-full bg-[#00E5FF]/5 blur-[150px]" />


                {/* =================================================
            WELCOME
        ================================================= */}

                <section className="relative">

                    <p className="text-xs font-semibold tracking-[0.2em] text-[#C6FF00]">
                        STUDENT DASHBOARD
                    </p>

                    <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">
                        Welcome back, {firstName}.
                    </h1>

                    <p className="mt-3 text-sm text-white/35">
                        Pick up where you left off and keep building.
                    </p>

                </section>


                {/* =================================================
            TOP GRID
        ================================================= */}

                <div className="relative mt-10 grid gap-5 lg:grid-cols-[1.5fr_0.8fr]">

                    {/* CONTINUE LEARNING */}

                    <section className="overflow-hidden rounded-[30px] border border-white/10 bg-[#0b1020]">

                        <div className="bg-gradient-to-br from-[#00E5FF]/8 via-transparent to-[#7A5CFF]/10 p-6 sm:p-8">

                            <p className="text-xs font-semibold tracking-[0.18em] text-[#00E5FF]">
                                CONTINUE LEARNING
                            </p>


                            {continueLesson &&
                                continueProgress ? (

                                <>
                                    <h2 className="mt-4 text-2xl font-semibold">
                                        {continueLesson.title}
                                    </h2>

                                    {continueLesson.description && (
                                        <p className="mt-2 text-sm leading-6 text-white/40">
                                            {
                                                continueLesson.description
                                            }
                                        </p>
                                    )}


                                    <div className="mt-7">

                                        <div className="flex items-center justify-between text-xs">

                                            <span className="text-white/35">
                                                Video progress
                                            </span>

                                            <span className="font-semibold text-[#00E5FF]">
                                                {
                                                    continueProgress.progress_percent
                                                }
                                                %
                                            </span>

                                        </div>


                                        <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/[0.07]">

                                            <div
                                                className="h-full rounded-full bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF]"
                                                style={{
                                                    width:
                                                        `${Math.min(
                                                            100,
                                                            continueProgress.progress_percent
                                                        )}%`,
                                                }}
                                            />

                                        </div>

                                    </div>


                                    <Link
                                        href={`/lessons/${continueLesson.slug}`}
                                        className="mt-7 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-5 py-3 text-sm font-semibold text-[#050914]"
                                    >
                                        Continue Lesson
                                        <span>→</span>
                                    </Link>
                                </>

                            ) : (

                                <>
                                    <h2 className="mt-4 text-2xl font-semibold">
                                        Ready to start?
                                    </h2>

                                    <p className="mt-3 text-sm leading-6 text-white/40">
                                        Choose a lesson from one of your courses and start learning.
                                    </p>

                                    <Link
                                        href="/courses"
                                        className="mt-7 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-5 py-3 text-sm font-semibold text-[#050914]"
                                    >
                                        Browse Lessons
                                        <span>→</span>
                                    </Link>
                                </>

                            )}

                        </div>

                    </section>


                    {/* COURSE PROGRESS */}

                    <section className="rounded-[30px] border border-white/10 bg-[#0b1020] p-6 sm:p-8">

                        <p className="text-xs font-semibold tracking-[0.18em] text-[#7A5CFF]">
                            ALL COURSES
                        </p>


                        <div className="mt-6 flex items-end gap-2">

                            <span className="text-5xl font-semibold">
                                {courseProgress}%
                            </span>

                            <span className="mb-1 text-sm text-white/30">
                                complete overall
                            </span>

                        </div>


                        <div className="mt-6 h-2 overflow-hidden rounded-full bg-white/[0.07]">

                            <div
                                className="h-full rounded-full bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF]"
                                style={{
                                    width:
                                        `${courseProgress}%`,
                                }}
                            />

                        </div>


                        <div className="mt-6 flex items-center justify-between border-t border-white/[0.07] pt-5">

                            <div>

                                <p className="text-2xl font-semibold">
                                    {completed}
                                </p>

                                <p className="mt-1 text-xs text-white/30">
                                    Completed
                                </p>

                            </div>


                            <div className="text-right">

                                <p className="text-2xl font-semibold">
                                    {total}
                                </p>

                                <p className="mt-1 text-xs text-white/30">
                                    Total lessons
                                </p>

                            </div>

                        </div>

                    </section>

                </div>


                {/* =================================================
            MY COURSES
        ================================================= */}

                <section className="relative mt-5 rounded-[30px] border border-white/10 bg-[#0b1020] p-6 sm:p-8">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <p className="text-xs font-semibold tracking-[0.18em] text-[#C6FF00]">
                                MY COURSES
                            </p>
                            <h2 className="mt-2 text-2xl font-semibold">
                                Keep building your skills
                            </h2>
                        </div>
                        <Link
                            href="/courses"
                            className="text-sm font-medium text-[#00E5FF]"
                        >
                            Browse all courses →
                        </Link>
                    </div>

                    <div className="mt-6 grid gap-4 md:grid-cols-2">
                        {dashboardCourses.map((course) => {
                            const lessons = course.lessons.filter(
                                (lesson) => lesson.is_published
                            );
                            const completed = lessons.filter((lesson) =>
                                completedDashboardLessonIds.has(lesson.id)
                            ).length;
                            const accessible = lessons.filter(
                                (lesson) =>
                                    lesson.is_free ||
                                    purchasedDashboardLessonIds.has(lesson.id)
                            ).length;
                            const percent =
                                lessons.length > 0
                                    ? Math.round((completed / lessons.length) * 100)
                                    : 0;

                            return (
                                <Link
                                    key={course.id}
                                    href={`/courses/${course.slug}`}
                                    className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 transition hover:border-[#00E5FF]/30 hover:bg-white/[0.04]"
                                >
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="min-w-0">
                                            <h3 className="truncate font-semibold">
                                                {course.title}
                                            </h3>
                                            <p className="mt-1 text-xs text-white/35">
                                                {completed} of {lessons.length} lessons completed
                                            </p>
                                        </div>
                                        <span className="shrink-0 text-sm font-semibold text-[#00E5FF]">
                                            {percent}%
                                        </span>
                                    </div>
                                    <p className="mt-3 text-xs text-white/40">
                                        {accessible > 0
                                            ? `${accessible} lesson${accessible === 1 ? "" : "s"} available`
                                            : "No lessons unlocked yet"}
                                    </p>
                                    <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
                                        <div
                                            className="h-full rounded-full bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF]"
                                            style={{ width: `${percent}%` }}
                                        />
                                    </div>
                                </Link>
                            );
                        })}
                    </div>

                    {dashboardCourses.length === 0 && (
                        <p className="mt-6 rounded-2xl border border-dashed border-white/10 p-6 text-sm text-white/35">
                            No published courses are available yet.
                        </p>
                    )}
                </section>


                {/* =================================================
            BOTTOM GRID
        ================================================= */}

                <div className="relative mt-5 grid gap-5 lg:grid-cols-2">

                    {/* HOMEWORK */}

                    <section className="rounded-[30px] border border-white/10 bg-[#0b1020] p-6 sm:p-7">

                        <div className="flex items-center justify-between gap-4">

                            <div>

                                <p className="text-xs font-semibold tracking-[0.18em] text-[#A99AFF]">
                                    HOMEWORK
                                </p>

                                <h2 className="mt-2 text-xl font-semibold">
                                    Recent activity
                                </h2>

                            </div>

                        </div>


                        <div className="mt-6 space-y-3">

                            {submissions.length >
                                0 ? (

                                submissions.map(
                                    (submission) => {

                                        const homework =
                                            homeworkMap.get(
                                                submission.homework_id
                                            );


                                        if (!homework) {
                                            return null;
                                        }


                                        const lesson =
                                            lessonMap.get(
                                                homework.lesson_id
                                            );


                                        return (
                                            <Link
                                                key={
                                                    submission.id
                                                }
                                                href={
                                                    lesson
                                                        ? `/lessons/${lesson.slug}/homework/${homework.id}`
                                                        : "/programming"
                                                }
                                                className="flex items-center justify-between gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 transition hover:bg-white/[0.04]"
                                            >

                                                <div className="min-w-0">

                                                    <p className="truncate text-sm font-medium">
                                                        {
                                                            homework.title
                                                        }
                                                    </p>

                                                    <p className="mt-1 text-xs capitalize text-white/30">
                                                        {
                                                            submission.status.replace(
                                                                "_",
                                                                " "
                                                            )
                                                        }
                                                    </p>

                                                </div>


                                                {submission.status ===
                                                    "graded" && (
                                                        <div className="shrink-0 text-right">

                                                            <span className="font-semibold text-[#C6FF00]">
                                                                {
                                                                    submission.score ??
                                                                    0
                                                                }
                                                            </span>

                                                            <span className="text-xs text-white/30">
                                                                {" "}
                                                                /{" "}
                                                                {
                                                                    homework.max_score
                                                                }
                                                            </span>

                                                        </div>
                                                    )}

                                            </Link>
                                        );
                                    }
                                )

                            ) : (

                                <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center">

                                    <p className="text-sm text-white/35">
                                        No homework activity yet.
                                    </p>

                                </div>

                            )}

                        </div>

                    </section>

                    {/* QUIZZES */}

                    <section className="rounded-[30px] border border-white/10 bg-[#0b1020] p-6 sm:p-7">
                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <p className="text-xs font-semibold tracking-[0.18em] text-[#00E5FF]">
                                    QUIZZES
                                </p>
                                <h2 className="mt-2 text-xl font-semibold">
                                    Recent activity
                                </h2>
                            </div>

                            <Link
                                href="/quizzes"
                                className="text-xs font-medium text-[#00E5FF]"
                            >
                                View all →
                            </Link>
                        </div>

                        <div className="mt-6 space-y-3">
                            {quizActivity.length > 0 ? (
                                quizActivity.map((attempt) => {
                                    const quiz = quizMap.get(
                                        attempt.quiz_id
                                    );

                                    if (!quiz) {
                                        return null;
                                    }

                                    return (
                                        <Link
                                            key={attempt.id}
                                            href={`/quizzes/${quiz.id}`}
                                            className="flex items-center justify-between gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 transition hover:bg-white/[0.04]"
                                        >
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-medium">
                                                    {quiz.title}
                                                </p>
                                                <p className="mt-1 text-xs capitalize text-white/30">
                                                    Attempt {attempt.attempt_number}{" "}
                                                    ·{" "}
                                                    {attempt.status.replace(
                                                        "_",
                                                        " "
                                                    )}
                                                </p>
                                            </div>

                                            {attempt.percentage != null && (
                                                <span className="shrink-0 font-semibold text-[#C6FF00]">
                                                    {Number(
                                                        attempt.percentage
                                                    )}%
                                                </span>
                                            )}
                                        </Link>
                                    );
                                })
                            ) : (
                                <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center">
                                    <p className="text-sm text-white/35">
                                        No quiz activity yet.
                                    </p>
                                    <Link
                                        href="/quizzes"
                                        className="mt-4 inline-block text-sm font-medium text-[#00E5FF]"
                                    >
                                        Browse quizzes →
                                    </Link>
                                </div>
                            )}
                        </div>
                    </section>


                    {/* NOTIFICATIONS */}

                    <section className="rounded-[30px] border border-white/10 bg-[#0b1020] p-6 sm:p-7">

                        <div className="flex items-center justify-between gap-4">

                            <div>

                                <p className="text-xs font-semibold tracking-[0.18em] text-[#C6FF00]">
                                    NOTIFICATIONS
                                </p>

                                <h2 className="mt-2 text-xl font-semibold">
                                    What&apos;s new
                                </h2>

                            </div>


                            <Link
                                href="/notifications"
                                className="text-xs font-medium text-[#00E5FF]"
                            >
                                View all →
                            </Link>

                        </div>


                        <div className="mt-6 space-y-3">

                            {(notifications ??
                                []).length > 0 ? (

                                notifications?.map(
                                    (notification) => (

                                        <Link
                                            key={
                                                notification.id
                                            }
                                            href={
                                                notification.href ??
                                                "/notifications"
                                            }
                                            className="relative block rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 transition hover:bg-white/[0.04]"
                                        >

                                            {!notification.read_at && (
                                                <span className="absolute right-4 top-4 h-2 w-2 rounded-full bg-[#C6FF00]" />
                                            )}


                                            <p className="pr-5 text-sm font-medium">
                                                {
                                                    notification.title
                                                }
                                            </p>

                                            <p className="mt-1 line-clamp-2 text-xs leading-5 text-white/30">
                                                {
                                                    notification.message
                                                }
                                            </p>

                                        </Link>

                                    )
                                )

                            ) : (

                                <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center">

                                    <p className="text-sm text-white/35">
                                        Nothing new yet.
                                    </p>

                                </div>

                            )}

                        </div>

                    </section>

                </div>

            </div>

        </main>
    );
}