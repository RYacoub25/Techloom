import Link from "next/link";
import { redirect } from "next/navigation";

import StudentHeader from "@/components/student-header";
import { createClient } from "@/lib/supabase/server";


export const instant = false;


type ResultOption = {
    id: string;
    text: string;
    is_correct: boolean | null;
};


type ResultQuestion = {
    id: string;
    question_number: number;

    question_type:
    | "mcq"
    | "true_false"
    | "short_answer"
    | "code";

    question_text: string;

    points: number;

    awarded_points: number;

    feedback: string | null;

    answer_text: string | null;

    selected_option_id:
    | string
    | null;

    boolean_answer:
    | boolean
    | null;

    correct_boolean:
    | boolean
    | null;

    model_answer:
    | string
    | null;

    options: ResultOption[];
};


type QuizResult = {
    attempt: {
        id: string;
        attempt_number: number;
        status: string;
        score: number | null;
        percentage: number | null;
        passed: boolean | null;
        started_at: string;
        submitted_at: string | null;
        graded_at: string | null;
    };

    quiz: {
        id: string;
        title: string;
        description: string | null;
        max_score: number;
        pass_percent: number;
        show_correct_answers: boolean;
        show_results_immediately: boolean;
    };

    questions: ResultQuestion[];
};


export default async function QuizResultPage({
    params,
}: {
    params: Promise<{
        quizId: string;
        attemptId: string;
    }>;
}) {

    const {
        quizId,
        attemptId,
    } = await params;


    const supabase =
        await createClient();


    const {
        data: { user },
    } = await supabase.auth.getUser();


    if (!user) {
        redirect("/auth/login");
    }


    const {
        data,
        error,
    } = await supabase.rpc(
        "get_student_quiz_result",
        {
            p_attempt_id:
                attemptId,
        }
    );


    if (error) {

        console.error(
            "Could not load quiz result:",
            error
        );

        throw new Error(
            "Unable to load this quiz result right now."
        );
    }

    if (!data) {
        redirect(
            `/quizzes/${quizId}`
        );
    }

    if (
        !data.attempt ||
        !data.quiz ||
        !Array.isArray(data.questions)
    ) {
        console.error(
            "Quiz result response was incomplete:",
            data
        );

        throw new Error(
            "The quiz result data was incomplete."
        );
    }


    const result =
        data as QuizResult;


    /*
     * Prevent someone from mixing:
     *
     * /quizzes/QUIZ_A/results/ATTEMPT_FROM_QUIZ_B
     */

    if (
        result.quiz.id !==
        quizId
    ) {
        redirect("/quizzes");
    }

    if (
        !result.quiz.show_results_immediately &&
        result.attempt.status !== "graded"
    ) {
        redirect(`/quizzes/${quizId}`);
    }


    const {
        quiz,
        attempt,
        questions,
    } = result;


    return (
        <main className="min-h-screen bg-[#050914] text-white">

            <StudentHeader />


            <div className="mx-auto max-w-4xl px-5 py-10 sm:px-6 sm:py-14">

                {/* =========================================
            BACK
        ========================================= */}

                <Link
                    href={`/quizzes/${quiz.id}`}
                    className="text-sm text-white/35 transition hover:text-white"
                >
                    ← Back to Quiz
                </Link>


                {/* =========================================
            HEADER
        ========================================= */}

                <section className="mt-8">

                    <p className="text-xs font-semibold tracking-[0.2em] text-[#7A5CFF]">
                        QUIZ RESULT
                    </p>


                    <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">
                        {quiz.title}
                    </h1>


                    <p className="mt-2 text-sm text-white/30">
                        Attempt {attempt.attempt_number}
                    </p>

                </section>


                {/* =========================================
            SCORE
        ========================================= */}

                <section className="mt-8 overflow-hidden rounded-[30px] border border-white/10 bg-[#0b1020]">

                    <div className="bg-gradient-to-br from-[#C6FF00]/5 via-transparent to-[#7A5CFF]/10 p-6 sm:p-8">

                        <div className="flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">

                            <div>

                                <p className="text-xs font-semibold tracking-[0.18em] text-[#C6FF00]">
                                    FINAL RESULT
                                </p>


                                <div className="mt-4 flex flex-wrap items-center gap-4">

                                    <span className="text-5xl font-semibold sm:text-6xl">
                                        {attempt.percentage != null
                                            ? `${Number(
                                                attempt.percentage
                                            )}%`
                                            : "—"}
                                    </span>


                                    <span
                                        className={`rounded-full border px-4 py-1.5 text-xs font-semibold ${attempt.passed
                                            ? "border-[#C6FF00]/25 bg-[#C6FF00]/10 text-[#C6FF00]"
                                            : "border-red-400/20 bg-red-400/[0.06] text-red-300"
                                            }`}
                                    >
                                        {attempt.passed
                                            ? "PASSED"
                                            : "NOT PASSED"}
                                    </span>

                                </div>


                                <p className="mt-5 text-sm text-white/40">

                                    Score{" "}

                                    <span className="font-semibold text-white">
                                        {Number(
                                            attempt.score ??
                                            0
                                        )}
                                    </span>

                                    {" / "}

                                    <span className="font-semibold text-white">
                                        {Number(
                                            quiz.max_score
                                        )}
                                    </span>

                                </p>

                            </div>


                            <div className="sm:text-right">

                                <p className="text-xs text-white/30">
                                    Passing grade
                                </p>

                                <p className="mt-1 text-2xl font-semibold">
                                    {quiz.pass_percent}%
                                </p>

                            </div>

                        </div>

                    </div>

                </section>


                {/* =========================================
            REVIEW
        ========================================= */}

                <section className="mt-10">

                    <div>

                        <p className="text-xs font-semibold tracking-[0.18em] text-[#00E5FF]">
                            ANSWER REVIEW
                        </p>

                        <h2 className="mt-2 text-2xl font-semibold">
                            Your answers
                        </h2>


                        {!quiz.show_correct_answers && (

                            <p className="mt-2 text-sm text-white/35">
                                Correct answers are hidden for this quiz.
                            </p>

                        )}

                    </div>


                    <div className="mt-6 space-y-5">

                        {questions.map(
                            (question) => {

                                const fullPoints =
                                    Number(
                                        question.awarded_points
                                    ) >=
                                    Number(
                                        question.points
                                    );


                                return (
                                    <article
                                        key={question.id}
                                        className="rounded-[26px] border border-white/10 bg-[#0b1020] p-5 sm:p-7"
                                    >

                                        {/* QUESTION HEADER */}

                                        <div className="flex items-start justify-between gap-5">

                                            <div>

                                                <p className="text-xs font-semibold text-[#A99AFF]">
                                                    QUESTION {question.question_number}
                                                </p>


                                                <p className="mt-1 text-xs uppercase text-white/20">
                                                    {question.question_type.replace(
                                                        "_",
                                                        " "
                                                    )}
                                                </p>

                                            </div>


                                            <div className="text-right">

                                                <p
                                                    className={`text-sm font-semibold ${fullPoints
                                                        ? "text-[#C6FF00]"
                                                        : "text-white/65"
                                                        }`}
                                                >
                                                    {Number(
                                                        question.awarded_points
                                                    )}
                                                    {" / "}
                                                    {Number(
                                                        question.points
                                                    )}
                                                </p>

                                                <p className="mt-1 text-[10px] text-white/25">
                                                    POINTS
                                                </p>

                                            </div>

                                        </div>


                                        {/* QUESTION */}

                                        <h3 className="mt-5 text-base font-medium leading-7 sm:text-lg">
                                            {question.question_text}
                                        </h3>


                                        {/* =====================================
                        MCQ
                    ===================================== */}

                                        {question.question_type ===
                                            "mcq" && (

                                                <div className="mt-6 space-y-3">

                                                    {question.options.map(
                                                        (
                                                            option,
                                                            optionIndex
                                                        ) => {

                                                            const selected =
                                                                question.selected_option_id ===
                                                                option.id;


                                                            const correct =
                                                                quiz.show_correct_answers &&
                                                                option.is_correct ===
                                                                true;


                                                            return (
                                                                <div
                                                                    key={option.id}
                                                                    className={`flex items-center gap-4 rounded-2xl border p-4 ${correct
                                                                            ? "border-[#C6FF00]/30 bg-[#C6FF00]/[0.06]"
                                                                            : selected &&
                                                                            quiz.show_correct_answers
                                                                            ? "border-red-400/30 bg-red-500/[0.08]"
                                                                            : "border-white/[0.07] bg-white/[0.015]"
                                                                        }`}
                                                                >

                                                                    <span
                                                                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs ${correct
                                                                            ? "border-[#C6FF00]/30 text-[#C6FF00]"
                                                                            : selected
                                                                                ? "border-red-300/40 text-red-200"
                                                                                : "border-white/10 text-white/25"
                                                                            }`}
                                                                    >
                                                                        {String.fromCharCode(
                                                                            65 +
                                                                            optionIndex
                                                                        )}
                                                                    </span>


                                                                    <span className="flex-1 text-sm">
                                                                        {option.text}
                                                                    </span>


                                                                    {selected && (

                                                                        <span className={`text-[10px] font-semibold ${correct
                                                                            ? "text-[#A99AFF]"
                                                                            : quiz.show_correct_answers
                                                                                ? "text-red-200"
                                                                                : "text-white/50"
                                                                            }`}>
                                                                            YOUR ANSWER
                                                                        </span>

                                                                    )}


                                                                    {correct && (

                                                                        <span className="text-[10px] font-semibold text-[#C6FF00]">
                                                                            CORRECT
                                                                        </span>

                                                                    )}

                                                                </div>
                                                            );

                                                        }
                                                    )}

                                                </div>

                                            )}


                                        {/* =====================================
                        TRUE FALSE
                    ===================================== */}

                                        {question.question_type ===
                                            "true_false" && (

                                                <div className="mt-6 grid gap-3 sm:grid-cols-2">

                                                    <div className="rounded-2xl border border-red-400/20 bg-red-500/[0.08] p-4">

                                                        <p className="text-[10px] font-semibold tracking-wider text-white/25">
                                                            YOUR ANSWER
                                                        </p>

                                                        <p className="mt-2 text-sm font-medium">
                                                            {question.boolean_answer ===
                                                                null
                                                                ? "No answer"
                                                                : question.boolean_answer
                                                                    ? "True"
                                                                    : "False"}
                                                        </p>

                                                    </div>


                                                    {quiz.show_correct_answers && (

                                                        <div className="rounded-2xl border border-[#C6FF00]/20 bg-[#C6FF00]/[0.04] p-4">

                                                            <p className="text-[10px] font-semibold tracking-wider text-[#C6FF00]/60">
                                                                CORRECT ANSWER
                                                            </p>

                                                            <p className="mt-2 text-sm font-medium text-[#C6FF00]">
                                                                {question.correct_boolean ===
                                                                    null
                                                                    ? "—"
                                                                    : question.correct_boolean
                                                                        ? "True"
                                                                        : "False"}
                                                            </p>

                                                        </div>

                                                    )}

                                                </div>

                                            )}


                                        {/* =====================================
                        SHORT ANSWER / CODE
                    ===================================== */}

                                        {(question.question_type ===
                                            "short_answer" ||
                                            question.question_type ===
                                            "code") && (

                                                <div className="mt-6 space-y-4">

                                                    <div>

                                                        <p className="text-[10px] font-semibold tracking-wider text-white/25">
                                                            YOUR ANSWER
                                                        </p>


                                                        <div
                                                            className={`mt-2 whitespace-pre-wrap rounded-2xl border border-white/[0.07] bg-[#050914] p-4 text-sm leading-6 ${question.question_type ===
                                                                "code"
                                                                ? "font-mono"
                                                                : ""
                                                                }`}
                                                        >
                                                            {question.answer_text?.trim()
                                                                ? question.answer_text
                                                                : "No answer"}
                                                        </div>

                                                    </div>


                                                    {quiz.show_correct_answers &&
                                                        question.model_answer && (

                                                            <div>

                                                                <p className="text-[10px] font-semibold tracking-wider text-[#C6FF00]/60">
                                                                    MODEL ANSWER
                                                                </p>


                                                                <div
                                                                    className={`mt-2 whitespace-pre-wrap rounded-2xl border border-[#C6FF00]/15 bg-[#C6FF00]/[0.03] p-4 text-sm leading-6 ${question.question_type ===
                                                                        "code"
                                                                        ? "font-mono"
                                                                        : ""
                                                                        }`}
                                                                >
                                                                    {question.model_answer}
                                                                </div>

                                                            </div>

                                                        )}

                                                </div>

                                            )}


                                        {/* =====================================
                        HAKIM FEEDBACK
                    ===================================== */}

                                        {question.feedback && (

                                            <div className="mt-6 rounded-2xl border border-[#00E5FF]/15 bg-[#00E5FF]/[0.04] p-4">

                                                <p className="text-[10px] font-semibold tracking-wider text-[#00E5FF]">
                                                    HAKIM&apos;S FEEDBACK
                                                </p>


                                                <p className="mt-2 text-sm leading-6 text-white/60">
                                                    {question.feedback}
                                                </p>

                                            </div>

                                        )}

                                    </article>
                                );

                            }
                        )}

                    </div>

                </section>


                {/* =========================================
            BOTTOM
        ========================================= */}

                <div className="mt-10 flex flex-wrap gap-3">

                    <Link
                        href={`/quizzes/${quiz.id}`}
                        className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-5 text-sm font-medium text-white/60"
                    >
                        Back to Quiz
                    </Link>


                    <Link
                        href="/quizzes"
                        className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#7A5CFF]/20 bg-[#7A5CFF]/5 px-5 text-sm font-medium text-[#A99AFF]"
                    >
                        All Quizzes
                    </Link>

                </div>

            </div>

        </main>
    );
}