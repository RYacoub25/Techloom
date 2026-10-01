import Link from "next/link";

import { createClient } from "@/lib/supabase/server";


export const instant = false;


export default async function AdminQuizzesPage() {
    const supabase = await createClient();


    const {
        data: quizzes,
        error,
    } = await supabase
        .from("quizzes")
        .select(`
      id,
      title,
      description,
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


    const publishedCount =
        quizList.filter(
            (quiz) =>
                quiz.is_published
        ).length;


    const draftCount =
        quizList.length -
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
                    href="/admin/quizzes/new"
                    className="inline-flex min-h-11 items-center justify-center rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-5 text-sm font-semibold text-[#050914]"
                >
                    + New Quiz
                </Link>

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
                        {quizList.length}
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

                {quizList.map(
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

                                    </div>


                                    {/* TITLE */}

                                    <h2 className="mt-4 text-lg font-semibold transition group-hover:text-[#A99AFF] sm:text-xl">
                                        {quiz.title}
                                    </h2>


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
                            href="/admin/quizzes/new"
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