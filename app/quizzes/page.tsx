import Link from "next/link";
import { redirect } from "next/navigation";

import StudentHeader from "@/components/student-header";
import { createClient } from "@/lib/supabase/server";


export const instant = false;


type QuizRow = {
    id: string;
    title: string;
    description: string | null;
    course_id: string | null;
    lesson_id: string | null;
    unit_number: number | null;
    time_limit_minutes: number | null;
    max_attempts: number;
    pass_percent: number;
    max_score: number;
};


type AttemptRow = {
    id: string;
    quiz_id: string;
    attempt_number: number;
    status: "in_progress" | "submitted" | "graded";
    score: number | null;
    percentage: number | null;
    passed: boolean | null;
};


export default async function QuizzesPage() {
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
      role,
      onboarding_completed
    `)
        .eq("id", user.id)
        .maybeSingle();


    if (profileError) {
        console.error(
            "Could not load student profile:",
            profileError
        );

        throw new Error(
            "Unable to load your profile right now."
        );
    }

    if (!profile) {
        redirect("/auth/login");
    }


    if (
        profile.role === "admin"
    ) {
        redirect("/admin/quizzes");
    }


    if (
        !profile.onboarding_completed
    ) {
        redirect("/auth/onboarding");
    }


    // =====================================================
    // PUBLISHED QUIZZES
    // =====================================================

    const {
        data: quizRows,
        error: quizError,
    } = await supabase
        .from("quizzes")
        .select(`
      id,
      title,
      description,
      course_id,
      lesson_id,
      unit_number,
      time_limit_minutes,
      max_attempts,
      pass_percent,
      max_score
    `)
        .eq(
            "is_published",
            true
        )
        .order(
            "unit_number",
            {
                ascending: true,
            }
        )
        .order(
            "created_at",
            {
                ascending: true,
            }
        );


    if (quizError) {
        console.error(
            "Failed to load quizzes:",
            quizError
        );

        throw new Error(
            "Unable to load quizzes right now."
        );
    }

    if (!Array.isArray(quizRows)) {
        console.error(
            "Quiz list response was incomplete:",
            quizRows
        );

        throw new Error(
            "The quiz list response was incomplete."
        );
    }

    const quizzes =
        quizRows as QuizRow[];

    const { data: courses, error: coursesError } = await supabase
        .from("courses")
        .select("id, title, slug, display_order")
        .eq("is_published", true)
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: true });

    if (coursesError) {
        console.error("Could not load quiz courses:", coursesError);
        throw new Error("Unable to load quiz courses right now.");
    }

    const courseById = new Map(
        (courses ?? []).map((course) => [course.id, course])
    );

    const quizLessonIds = quizzes
        .map((quiz) => quiz.lesson_id)
        .filter((lessonId): lessonId is string => Boolean(lessonId));
    const { data: quizLessons, error: quizLessonsError } = await supabase
        .from("lessons")
        .select(`
            id,
            title,
            course:courses (
                title,
                slug,
                display_order
            )
        `)
        .in(
            "id",
            quizLessonIds.length > 0
                ? quizLessonIds
                : ["00000000-0000-0000-0000-000000000000"]
        );

    if (quizLessonsError) {
        console.error("Could not load quiz course context:", quizLessonsError);
        throw new Error("Unable to load quiz course context right now.");
    }

    const quizCourseById = new Map(
        (quizLessons ?? []).map((lesson) => [
            lesson.id,
            lesson.course[0] ?? null,
        ])
    );

    const quizGroups = Array.from(
        quizzes.reduce((groups, quiz) => {
            const course =
                courseById.get(quiz.course_id ?? "") ??
                quizCourseById.get(quiz.lesson_id ?? "");

            if (!course) {
                return groups;
            }

            const group = groups.get(course.slug) ?? { course, quizzes: [] as QuizRow[] };
            group.quizzes.push(quiz);
            groups.set(course.slug, group);
            return groups;
        }, new Map<string, { course: { title: string; slug: string; display_order: number }; quizzes: QuizRow[] }>())
    ).sort((a, b) => a[1].course.display_order - b[1].course.display_order);


    // =====================================================
    // STUDENT ATTEMPTS
    // =====================================================

    const {
        data: attemptRows,
        error: attemptError,
    } = await supabase
        .from("quiz_attempts")
        .select(`
      id,
      quiz_id,
      attempt_number,
      status,
      score,
      percentage,
      passed
    `)
        .eq(
            "student_id",
            user.id
        )
        .order(
            "attempt_number",
            {
                ascending: false,
            }
        );


    if (attemptError) {
        console.error(
            "Failed to load quiz attempts:",
            attemptError
        );

        throw new Error(
            "Unable to load your quiz attempts right now."
        );
    }

    if (!Array.isArray(attemptRows)) {
        console.error(
            "Quiz attempt list response was incomplete:",
            attemptRows
        );

        throw new Error(
            "The quiz attempt list response was incomplete."
        );
    }

    const attempts =
        attemptRows as AttemptRow[];


    // =====================================================
    // PAGE
    // =====================================================

    return (
        <main className="min-h-screen bg-[#050914] text-white">

            <StudentHeader />


            <div className="relative mx-auto max-w-6xl px-5 py-10 sm:px-6 sm:py-14">

                {/* BACKGROUND */}

                <div className="pointer-events-none absolute -left-40 top-0 h-80 w-80 rounded-full bg-[#7A5CFF]/10 blur-[140px]" />

                <div className="pointer-events-none absolute -right-40 top-40 h-80 w-80 rounded-full bg-[#00E5FF]/5 blur-[140px]" />


                {/* =================================================
            HEADER
        ================================================= */}

                <section className="relative">

                    <p className="text-xs font-semibold tracking-[0.2em] text-[#7A5CFF]">
                        QUIZZES
                    </p>


                    <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">
                        Test what you&apos;ve learned.
                    </h1>


                    <p className="mt-3 max-w-xl text-sm leading-6 text-white/35">
                        Complete quizzes, track your attempts,
                        and review your results.
                    </p>

                </section>


                {/* =================================================
            QUIZ LIST
        ================================================= */}

                <section className="relative mt-10 space-y-4">

                    {quizGroups.map(([courseSlug, group]) => (
                        <div key={courseSlug} className="space-y-4">
                            <div className="flex items-end justify-between gap-4 pt-3">
                                <div>
                                    <p className="text-xs font-semibold tracking-[0.2em] text-[#00E5FF]">
                                        COURSE QUIZZES
                                    </p>
                                    <h2 className="mt-2 text-2xl font-semibold">
                                        {group.course.title}
                                    </h2>
                                </div>
                                <Link
                                    href={`/courses/${group.course.slug}`}
                                    className="text-sm text-white/40 hover:text-[#00E5FF]"
                                >
                                    View course →
                                </Link>
                            </div>

                            {group.quizzes.map((quiz) => {

                            const quizAttempts =
                                attempts.filter(
                                    (attempt) =>
                                        attempt.quiz_id ===
                                        quiz.id
                                );


                            const activeAttempt =
                                quizAttempts.find(
                                    (attempt) =>
                                        attempt.status ===
                                        "in_progress"
                                );


                            const latestGraded =
                                quizAttempts.find(
                                    (attempt) =>
                                        attempt.status ===
                                        "graded"
                                );


                            const awaitingGrading =
                                quizAttempts.find(
                                    (attempt) =>
                                        attempt.status ===
                                        "submitted"
                                );


                            const usedAttempts =
                                quizAttempts.filter(
                                    (attempt) =>
                                        attempt.status ===
                                        "submitted" ||
                                        attempt.status ===
                                        "graded"
                                ).length;


                            const attemptsRemaining =
                                Math.max(
                                    0,
                                    quiz.max_attempts -
                                    usedAttempts
                                );


                            return (
                                <article
                                    key={quiz.id}
                                    className="rounded-[28px] border border-white/10 bg-[#0b1020] p-5 sm:p-7"
                                >

                                    <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">

                                        {/* =====================================
                        QUIZ INFO
                    ===================================== */}

                                        <div className="min-w-0">

                                            {/* BADGES */}

                                            <div className="flex flex-wrap items-center gap-2">

                                                {quiz.unit_number != null && (

                                                    <span className="rounded-full border border-[#7A5CFF]/20 bg-[#7A5CFF]/5 px-3 py-1 text-[10px] font-semibold text-[#A99AFF]">
                                                        UNIT {quiz.unit_number}
                                                    </span>

                                                )}


                                                {activeAttempt && (

                                                    <span className="rounded-full border border-[#00E5FF]/20 bg-[#00E5FF]/5 px-3 py-1 text-[10px] font-semibold text-[#00E5FF]">
                                                        IN PROGRESS
                                                    </span>

                                                )}


                                                {!activeAttempt &&
                                                    awaitingGrading && (

                                                        <span className="rounded-full border border-amber-300/20 bg-amber-300/[0.05] px-3 py-1 text-[10px] font-semibold text-amber-200">
                                                            AWAITING GRADING
                                                        </span>

                                                    )}


                                                {!activeAttempt &&
                                                    !awaitingGrading &&
                                                    latestGraded && (

                                                        <span
                                                            className={`rounded-full border px-3 py-1 text-[10px] font-semibold ${latestGraded.passed
                                                                ? "border-[#C6FF00]/20 bg-[#C6FF00]/5 text-[#C6FF00]"
                                                                : "border-red-400/20 bg-red-400/[0.05] text-red-300"
                                                                }`}
                                                        >
                                                            {latestGraded.passed
                                                                ? "PASSED"
                                                                : "COMPLETED"}
                                                        </span>

                                                    )}

                                            </div>


                                            {/* TITLE */}

                                            <h2 className="mt-4 text-xl font-semibold">
                                                {quiz.title}
                                            </h2>


                                            {/* DESCRIPTION */}

                                            {quiz.description && (

                                                <p className="mt-2 max-w-2xl text-sm leading-6 text-white/35">
                                                    {quiz.description}
                                                </p>

                                            )}


                                            {/* DETAILS */}

                                            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-white/30">

                                                <span>
                                                    {quiz.time_limit_minutes
                                                        ? `${quiz.time_limit_minutes} min`
                                                        : "No time limit"}
                                                </span>


                                                <span>
                                                    Pass {quiz.pass_percent}%
                                                </span>


                                                <span>
                                                    {Number(
                                                        quiz.max_score ??
                                                        0
                                                    )}{" "}
                                                    points
                                                </span>


                                                <span>
                                                    {attemptsRemaining}{" "}
                                                    {attemptsRemaining === 1
                                                        ? "attempt"
                                                        : "attempts"}{" "}
                                                    remaining
                                                </span>

                                            </div>


                                            {/* RESULT */}

                                            {latestGraded && (

                                                <div className="mt-5">

                                                    <p className="text-xs text-white/30">
                                                        Latest result
                                                    </p>


                                                    <div className="mt-1 flex items-center gap-3">

                                                        <p
                                                            className={`text-lg font-semibold ${latestGraded.passed
                                                                ? "text-[#C6FF00]"
                                                                : "text-white/65"
                                                                }`}
                                                        >
                                                            {latestGraded.percentage !=
                                                                null
                                                                ? `${Number(
                                                                    latestGraded.percentage
                                                                )}%`
                                                                : "Graded"}
                                                        </p>


                                                        {latestGraded.score !=
                                                            null && (

                                                                <span className="text-xs text-white/25">
                                                                    {Number(
                                                                        latestGraded.score
                                                                    )}{" "}
                                                                    /{" "}
                                                                    {Number(
                                                                        quiz.max_score
                                                                    )}
                                                                </span>

                                                            )}

                                                    </div>

                                                </div>

                                            )}

                                        </div>


                                        {/* =====================================
                        ACTION
                    ===================================== */}

                                        <div className="shrink-0">

                                            {activeAttempt ? (

                                                <Link
                                                    href={`/quizzes/${quiz.id}`}
                                                    className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-[#00E5FF]/20 bg-[#00E5FF]/5 px-5 text-sm font-semibold text-[#00E5FF] transition hover:bg-[#00E5FF]/10 sm:w-auto"
                                                >
                                                    Continue Quiz →
                                                </Link>

                                            ) : awaitingGrading ? (

                                                <Link
                                                    href={`/quizzes/${quiz.id}`}
                                                    className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-5 text-sm font-medium text-white/50 sm:w-auto"
                                                >
                                                    View Submission →
                                                </Link>

                                            ) : attemptsRemaining >
                                                0 ? (

                                                <Link
                                                    href={`/quizzes/${quiz.id}`}
                                                    className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-5 text-sm font-semibold text-[#050914] transition hover:opacity-90 sm:w-auto"
                                                >
                                                    {latestGraded
                                                        ? "Try Again →"
                                                        : "Start Quiz →"}
                                                </Link>

                                            ) : (

                                                <Link
                                                    href={`/quizzes/${quiz.id}`}
                                                    className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-5 text-sm font-medium text-white/45 transition hover:bg-white/[0.05] sm:w-auto"
                                                >
                                                    View Results →
                                                </Link>

                                            )}

                                        </div>

                                    </div>

                                </article>
                            );

                            })}
                        </div>
                    ))}


                    {/* =================================================
              EMPTY STATE
          ================================================= */}

                    {quizzes.length === 0 && (

                        <div className="rounded-[28px] border border-dashed border-white/10 bg-white/[0.01] px-6 py-16 text-center">

                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#7A5CFF]/20 bg-[#7A5CFF]/10 text-xl font-semibold text-[#A99AFF]">
                                ?
                            </div>


                            <h2 className="mt-5 text-xl font-semibold">
                                No quizzes yet
                            </h2>


                            <p className="mt-2 text-sm text-white/35">
                                Published quizzes will appear here.
                            </p>


                            <Link
                                href="/dashboard"
                                className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-5 text-sm font-medium text-white/55 transition hover:bg-white/[0.06]"
                            >
                                Back to Programming
                            </Link>

                        </div>

                    )}

                </section>

            </div>

        </main>
    );
}