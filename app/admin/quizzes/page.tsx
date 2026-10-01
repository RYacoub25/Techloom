import Link from "next/link";

import { createClient } from "@/lib/supabase/server";


export const instant = false;

type AdminQuizzesPageProps = {
    searchParams: Promise<{ course?: string }>;
};

export default async function AdminQuizzesPage({
    searchParams,
}: AdminQuizzesPageProps) {
    const supabase = await createClient();
    const { course: courseSlug } = await searchParams;

    const { data: courses, error: coursesError } = await supabase
        .from("courses")
        .select("id, title, slug")
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: true });

    if (coursesError) {
        console.error("Failed to load quiz courses:", coursesError);
        throw new Error("Unable to load quiz courses right now.");
    }


    const {
        data: quizzes,
        error,
    } = await supabase
        .from("quizzes")
        .select(`
      id,
      title,
      description,
      lesson_id,
      unit_number,
      time_limit_minutes,
      max_attempts,
      pass_percent,
      max_score,
      is_published,
      created_at
    `)
        .order("created_at", {
            ascending: false,
        });


    if (error) {
        console.error(
            "Failed to load quizzes:",
            error
        );

        throw new Error(
            "Unable to load quizzes right now."
        );
    }

    if (!Array.isArray(quizzes)) {
        console.error(
            "Admin quiz list response was incomplete:",
            quizzes
        );

        throw new Error(
            "The admin quiz list response was incomplete."
        );
    }

    const quizList = quizzes;

    const lessonIds = quizList
        .map((quiz) => quiz.lesson_id)
        .filter((lessonId): lessonId is string => Boolean(lessonId));
    const { data: quizLessons, error: quizLessonsError } = await supabase
        .from("lessons")
        .select(`
            id,
            title,
            course:courses (
                title,
                slug
            )
        `)
        .in(
            "id",
            lessonIds.length > 0
                ? lessonIds
                : ["00000000-0000-0000-0000-000000000000"]
        );

    if (quizLessonsError) {
        console.error("Failed to load quiz lesson context:", quizLessonsError);
        throw new Error("Unable to load quiz lesson context right now.");
    }

    const lessonContext = new Map(
        (quizLessons ?? []).map((lesson) => [
            lesson.id,
            {
                title: lesson.title,
                courseTitle: lesson.course[0]?.title ?? null,
                courseSlug: lesson.course[0]?.slug ?? null,
            },
        ])
    );

    const selectedCourse =
        courses?.find((course) => course.slug === courseSlug) ?? null;
    const visibleQuizList = selectedCourse
        ? quizList.filter(
              (quiz) =>
                  lessonContext.get(quiz.lesson_id ?? "")?.courseSlug ===
                  selectedCourse.slug
          )
        : quizList;


    const publishedCount =
        visibleQuizList.filter(
            (quiz) =>
                quiz.is_published
        ).length;


    const draftCount =
        visibleQuizList.length -
        publishedCount;


    return (
        <div className="mx-auto max-w-7xl px-5 py-10 sm:px-6">

            {/* =========================================
          PAGE HEADER
      ========================================= */}

            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">

                <div>

                    <p className="text-xs font-semibold tracking-[0.2em] text-[#7A5CFF]">
                        QUIZZES
                    </p>


                    <h1 className="mt-3 text-3xl font-semibold">
                        Quiz Management
                    </h1>


                    <p className="mt-2 max-w-xl text-sm leading-6 text-white/35">
                        Create quizzes, publish them,
                        and review student performance.
                    </p>

                </div>


                <Link
                    href={
                        selectedCourse
                            ? `/admin/quizzes/new?course=${encodeURIComponent(selectedCourse.slug)}`
                            : "/admin/quizzes/new"
                    }
                    className="inline-flex min-h-11 items-center justify-center rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-5 text-sm font-semibold text-[#050914]"
                >
                    + New Quiz
                </Link>

            </div>

            <div className="mt-7 flex flex-wrap gap-2">
                <Link
                    href="/admin/quizzes"
                    className={
                        !selectedCourse
                            ? "rounded-xl bg-[#7A5CFF]/15 px-4 py-2 text-sm font-medium text-[#A99AFF]"
                            : "rounded-xl border border-white/10 px-4 py-2 text-sm text-white/50 hover:border-[#7A5CFF]/30 hover:text-white"
                    }
                >
                    All courses
                </Link>
                {courses?.map((course) => (
                    <Link
                        key={course.id}
                        href={`/admin/quizzes?course=${encodeURIComponent(course.slug)}`}
                        className={
                            selectedCourse?.id === course.id
                                ? "rounded-xl bg-[#7A5CFF]/15 px-4 py-2 text-sm font-medium text-[#A99AFF]"
                                : "rounded-xl border border-white/10 px-4 py-2 text-sm text-white/50 hover:border-[#7A5CFF]/30 hover:text-white"
                        }
                    >
                        {course.title}
                    </Link>
                ))}
            </div>


            {/* =========================================
          STATS
      ========================================= */}

            <div className="mt-8 grid gap-3 sm:grid-cols-3">

                <div className="rounded-2xl border border-white/[0.08] bg-[#0b1020] p-5">

                    <p className="text-xs text-white/30">
                        Total quizzes
                    </p>

                    <p className="mt-2 text-3xl font-semibold">
                        {visibleQuizList.length}
                    </p>

                </div>


                <div className="rounded-2xl border border-white/[0.08] bg-[#0b1020] p-5">

                    <p className="text-xs text-white/30">
                        Published
                    </p>

                    <p className="mt-2 text-3xl font-semibold text-[#C6FF00]">
                        {publishedCount}
                    </p>

                </div>


                <div className="rounded-2xl border border-white/[0.08] bg-[#0b1020] p-5">

                    <p className="text-xs text-white/30">
                        Drafts
                    </p>

                    <p className="mt-2 text-3xl font-semibold text-[#A99AFF]">
                        {draftCount}
                    </p>

                </div>

            </div>


            {/* =========================================
          QUIZZES
      ========================================= */}

            <div className="mt-8 space-y-4">

                {visibleQuizList.map(
                    (quiz) => (

                        <Link
                            key={quiz.id}
                            href={`/admin/quizzes/${quiz.id}/edit`}
                            className="group block rounded-[26px] border border-white/10 bg-[#0b1020] p-5 transition hover:border-[#7A5CFF]/30 hover:bg-[#0d1326] sm:p-6"
                        >

                            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

                                <div className="min-w-0">

                                    {/* STATUS */}

                                    <div className="flex flex-wrap items-center gap-2">

                                        <span
                                            className={`rounded-full border px-3 py-1 text-[10px] font-semibold tracking-wide ${quiz.is_published
                                                ? "border-[#C6FF00]/20 bg-[#C6FF00]/5 text-[#C6FF00]"
                                                : "border-white/10 bg-white/[0.03] text-white/35"
                                                }`}
                                        >
                                            {quiz.is_published
                                                ? "PUBLISHED"
                                                : "DRAFT"}
                                        </span>


                                        {quiz.unit_number != null && (
                                            <span className="rounded-full border border-[#7A5CFF]/15 bg-[#7A5CFF]/5 px-3 py-1 text-[10px] font-medium text-[#A99AFF]">
                                                UNIT {quiz.unit_number}
                                            </span>
                                        )}

                                        {quiz.lesson_id &&
                                            lessonContext.get(quiz.lesson_id)?.courseTitle && (
                                                <span className="rounded-full border border-[#00E5FF]/15 bg-[#00E5FF]/5 px-3 py-1 text-[10px] font-medium text-[#67EDFF]">
                                                    {lessonContext.get(quiz.lesson_id)?.courseTitle}
                                                </span>
                                            )}

                                    </div>


                                    {/* TITLE */}

                                    <h2 className="mt-4 text-lg font-semibold transition group-hover:text-[#A99AFF] sm:text-xl">
                                        {quiz.title}
                                    </h2>

                                    {quiz.lesson_id &&
                                        lessonContext.get(quiz.lesson_id)?.title && (
                                            <p className="mt-2 text-xs text-white/35">
                                                Lesson: {lessonContext.get(quiz.lesson_id)?.title}
                                            </p>
                                        )}


                                    {quiz.description && (

                                        <p className="mt-2 line-clamp-2 max-w-2xl text-sm leading-6 text-white/35">
                                            {quiz.description}
                                        </p>

                                    )}


                                    {/* DETAILS */}

                                    <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-white/30">

                                        {quiz.time_limit_minutes ? (

                                            <span>
                                                {quiz.time_limit_minutes} min
                                            </span>

                                        ) : (

                                            <span>
                                                No time limit
                                            </span>

                                        )}


                                        <span>
                                            {quiz.max_attempts}{" "}
                                            {quiz.max_attempts === 1
                                                ? "attempt"
                                                : "attempts"}
                                        </span>


                                        <span>
                                            Pass {quiz.pass_percent}%
                                        </span>


                                        <span>
                                            {Number(
                                                quiz.max_score ?? 0
                                            )}{" "}
                                            points
                                        </span>

                                    </div>

                                </div>


                                {/* EDIT */}

                                <div className="shrink-0">

                                    <span className="inline-flex items-center gap-2 text-sm font-medium text-[#A99AFF]">
                                        Edit Quiz
                                        <span className="transition-transform group-hover:translate-x-1">
                                            →
                                        </span>
                                    </span>

                                </div>

                            </div>

                        </Link>

                    )
                )}


                {/* EMPTY STATE */}

                {quizList.length === 0 && (

                    <div className="rounded-[28px] border border-dashed border-white/10 bg-white/[0.01] px-6 py-16 text-center">

                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#7A5CFF]/20 bg-[#7A5CFF]/10 text-xl text-[#A99AFF]">
                            ?
                        </div>


                        <h2 className="mt-5 text-xl font-semibold">
                            No quizzes yet
                        </h2>


                        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-white/35">
                            Create your first quiz and
                            start testing what students
                            have learned.
                        </p>


                        <Link
                            href={
                                selectedCourse
                                    ? `/admin/quizzes/new?course=${encodeURIComponent(selectedCourse.slug)}`
                                    : "/admin/quizzes/new"
                            }
                            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-5 text-sm font-semibold text-[#050914]"
                        >
                            + Create First Quiz
                        </Link>

                    </div>

                )}

            </div>

        </div>
    );
}