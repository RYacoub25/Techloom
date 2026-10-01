"use client";

import {
    useState,
} from "react";

import {
    useRouter,
} from "next/navigation";

import {
    createClient,
} from "@/lib/supabase/client";
import Link from "next/link";

type Quiz = {
    id: string;
    title: string;
    description: string | null;
    time_limit_minutes: number | null;
    max_attempts: number;
    pass_percent: number;
    max_score: number;
    show_results_immediately: boolean;
    show_correct_answers: boolean;
};


type Attempt = {
    id: string;
    attempt_number: number;
    status: string;
    score: number | null;
    percentage: number | null;
    passed: boolean | null;
    started_at: string;
    expires_at: string | null;
};

function isAttemptExpired(
    attempt: Attempt
) {
    return (
        attempt.status ===
            "in_progress" &&
        attempt.expires_at !== null &&
        Number.isFinite(
            Date.parse(
                attempt.expires_at
            )
        ) &&
        Date.parse(
            attempt.expires_at
        ) <= Date.now()
    );
}


export default function QuizStartScreen({
    quiz,
    attempts,
}: {
    quiz: Quiz;
    attempts: Attempt[];
}) {

    const router =
        useRouter();


    const [
        starting,
        setStarting,
    ] = useState(false);


    const [
        error,
        setError,
    ] = useState<
        string | null
    >(null);


    const activeAttempt =
        attempts.find(
            (attempt) =>
                attempt.status ===
                "in_progress" &&
                !isAttemptExpired(attempt)
        );

    const expiredAttempt =
        attempts.find(
            (attempt) =>
                isAttemptExpired(attempt)
        );

    const latestGradedAttempt =
        attempts.find(
            (attempt) =>
                attempt.status === "graded"
        );


    const awaitingGradingAttempt =
        attempts.find(
            (attempt) =>
                attempt.status === "submitted"
        );

    const completedAttempts =
        attempts.filter(
            (attempt) =>
                attempt.status ===
                "submitted" ||
                attempt.status ===
                "graded" ||
                isAttemptExpired(attempt)
        );


    const attemptsRemaining =
        Math.max(
            0,
            quiz.max_attempts -
            completedAttempts.length
        );


    async function startQuiz() {
        if (starting) {
            return;
        }

        setStarting(true);
        setError(null);

        const supabase =
            createClient();

        const {
            data,
            error: startError,
        } = await supabase.rpc(
            "start_quiz_attempt",
            {
                p_quiz_id: quiz.id,
            }
        );


        if (startError) {
            setError(
                startError.message
            );

            setStarting(false);

            return;
        }


        const result =
            data as {
                attempt_id: string;
            };


        if (!result?.attempt_id) {
            setError(
                "Could not start the quiz."
            );

            setStarting(false);

            return;
        }


        /*
         * Reset the button before navigation.
         *
         * This prevents "Starting..." from
         * surviving when returning to this page.
         */
        setStarting(false);


        router.push(
            `/quizzes/${quiz.id}/attempt/${result.attempt_id}`
        );
    }


    return (
        <div>

            <p className="text-xs font-semibold tracking-[0.2em] text-[#7A5CFF]">
                QUIZ
            </p>


            <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">
                {quiz.title}
            </h1>


            {quiz.description && (
                <p className="mt-3 max-w-2xl text-sm leading-6 text-white/40">
                    {quiz.description}
                </p>
            )}


            <div className="mt-8 grid gap-3 sm:grid-cols-3">

                <div className="rounded-2xl border border-white/10 bg-[#0b1020] p-5">

                    <p className="text-xs text-white/30">
                        Time
                    </p>

                    <p className="mt-2 font-semibold">
                        {quiz.time_limit_minutes
                            ? `${quiz.time_limit_minutes} minutes`
                            : "No limit"}
                    </p>

                </div>


                <div className="rounded-2xl border border-white/10 bg-[#0b1020] p-5">

                    <p className="text-xs text-white/30">
                        Pass mark
                    </p>

                    <p className="mt-2 font-semibold">
                        {quiz.pass_percent}%
                    </p>

                </div>


                <div className="rounded-2xl border border-white/10 bg-[#0b1020] p-5">

                    <p className="text-xs text-white/30">
                        Attempts remaining
                    </p>

                    <p className="mt-2 font-semibold">
                        {attemptsRemaining}
                    </p>

                </div>

            </div>


            {error && (
                <div className="mt-6 rounded-2xl border border-red-400/20 bg-red-400/[0.06] px-5 py-4 text-sm text-red-300">
                    {error}
                </div>
            )}

            {/* =========================================
    RESULT
========================================= */}

            {latestGradedAttempt && (

                <div className="mt-8 overflow-hidden rounded-[28px] border border-white/10 bg-[#0b1020]">

                    <div className="bg-gradient-to-br from-[#C6FF00]/5 via-transparent to-[#7A5CFF]/10 p-6 sm:p-8">

                        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">

                            <div>

                                <p className="text-xs font-semibold tracking-[0.18em] text-[#C6FF00]">
                                    LATEST RESULT
                                </p>


                                <div className="mt-4 flex items-end gap-3">

                                    <span className="text-5xl font-semibold text-white">
                                        {latestGradedAttempt.percentage != null
                                            ? `${Number(
                                                latestGradedAttempt.percentage
                                            )}%`
                                            : "—"}
                                    </span>


                                    <span
                                        className={`mb-1 rounded-full border px-3 py-1 text-xs font-semibold ${latestGradedAttempt.passed
                                            ? "border-[#C6FF00]/25 bg-[#C6FF00]/10 text-[#C6FF00]"
                                            : "border-red-400/20 bg-red-400/[0.06] text-red-300"
                                            }`}
                                    >
                                        {latestGradedAttempt.passed
                                            ? "PASSED"
                                            : "NOT PASSED"}
                                    </span>

                                </div>


                                <p className="mt-4 text-sm text-white/40">

                                    Score:{" "}

                                    <span className="font-semibold text-white/70">
                                        {Number(
                                            latestGradedAttempt.score ??
                                            0
                                        )}
                                    </span>

                                    {" / "}

                                    <span className="font-semibold text-white/70">
                                        {Number(
                                            quiz.max_score ??
                                            0
                                        )}
                                    </span>

                                </p>


                                <p className="mt-1 text-xs text-white/25">
                                    Attempt {latestGradedAttempt.attempt_number}
                                </p>
                                {quiz.show_results_immediately &&
                                    attemptsRemaining === 0 && (

                                        <Link
                                            href={`/quizzes/${quiz.id}/results/${latestGradedAttempt.id}`}
                                            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl border border-[#00E5FF]/20 bg-[#00E5FF]/5 px-5 text-sm font-semibold text-[#00E5FF] transition hover:bg-[#00E5FF]/10"
                                        >
                                            Review Answers →
                                        </Link>

                                    )}
                            </div>


                            <div className="text-left sm:text-right">

                                <p className="text-xs text-white/30">
                                    Passing grade
                                </p>

                                <p className="mt-1 text-xl font-semibold">
                                    {quiz.pass_percent}%
                                </p>

                            </div>

                        </div>

                    </div>

                </div>

            )}
            {awaitingGradingAttempt &&
                !latestGradedAttempt && (

                    <div className="mt-8 rounded-[28px] border border-amber-300/15 bg-amber-300/[0.04] p-6">

                        <p className="text-xs font-semibold tracking-[0.18em] text-amber-200">
                            SUBMITTED
                        </p>

                        <h2 className="mt-3 text-xl font-semibold">
                            Waiting for grading
                        </h2>

                        <p className="mt-2 text-sm leading-6 text-white/35">
                            Your quiz was submitted successfully.
                            Hakim still needs to grade the written
                            questions before your final grade is available.
                        </p>

                    </div>

                )}

            {expiredAttempt &&
                !activeAttempt &&
                !awaitingGradingAttempt && (
                    <div className="mt-8 rounded-[28px] border border-amber-300/15 bg-amber-300/[0.04] p-6">
                        <p className="text-xs font-semibold tracking-[0.18em] text-amber-200">
                            TIME EXPIRED
                        </p>

                        <h2 className="mt-3 text-xl font-semibold">
                            Your attempt is being finalized
                        </h2>

                        <p className="mt-2 text-sm leading-6 text-white/35">
                            The quiz time limit has passed. Refresh this
                            page shortly to see the submitted attempt.
                        </p>
                    </div>
                )}

            <div className="mt-8">

                {activeAttempt ? (

                    <button
                        type="button"
                        onClick={() =>
                            router.push(
                                `/quizzes/${quiz.id}/attempt/${activeAttempt.id}`
                            )
                        }
                        className="rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-6 py-3 text-sm font-semibold text-[#050914]"
                    >
                        Continue Quiz →
                    </button>

                ) : expiredAttempt ? (

                    <button
                        type="button"
                        onClick={() =>
                            router.refresh()
                        }
                        className="rounded-xl border border-amber-300/20 bg-amber-300/[0.06] px-6 py-3 text-sm font-semibold text-amber-200"
                    >
                        Refresh Attempt Status
                    </button>

                ) : attemptsRemaining > 0 ? (

                    <button
                        type="button"
                        disabled={starting}
                        onClick={() =>
                            void startQuiz()
                        }
                        className="rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-6 py-3 text-sm font-semibold text-[#050914] disabled:opacity-50"
                    >
                        {starting
                            ? "Starting..."
                            : "Start Quiz →"}
                    </button>

                ) : (

                    <p className="text-sm text-white/40">
                        You have used all available attempts.
                    </p>

                )}

            </div>

        </div>
    );
}