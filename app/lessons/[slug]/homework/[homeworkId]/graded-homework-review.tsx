import Link from "next/link";


type QuestionType =
    | "mcq"
    | "true_false"
    | "short_answer"
    | "long_answer"
    | "code"
    | "file";


export type GradedHomeworkData = {

    submission: {
        id: string;
        status: "graded";
        score: number | null;
        feedback: string | null;
        submitted_at: string | null;
        graded_at: string | null;
    };

    homework: {
        id: string;
        title: string;
        max_score: number;
    };

    lesson: {
        id: string;
        title: string;
        description: string | null;
        slug: string;
    };

    questions: Array<{

        id: string;

        question_number: number;

        question_type: QuestionType;

        question_text: string;

        points: number;

        answer: {
            answer_text: string | null;

            selected_option_id:
            | string
            | null;

            boolean_answer:
            | boolean
            | null;

            file_path:
            | string
            | null;

            awarded_points:
            | number
            | null;

            feedback:
            | string
            | null;
        };

        options: Array<{
            id: string;
            option_text: string;
            option_order: number;
            is_correct: boolean;
        }>;

        correct_boolean:
        | boolean
        | null;

        model_answer:
        | string
        | null;

    }>;
};


export default function GradedHomeworkReview({
    data,
}: {
    data: GradedHomeworkData;
}) {

    const score =
        Number(
            data.submission.score ?? 0
        );


    const maxScore =
        Number(
            data.homework.max_score ?? 0
        );


    const percentage =
        maxScore > 0
            ? Math.round(
                (score / maxScore) *
                100
            )
            : 0;


    return (
        <div className="space-y-8">

            {/* ============================================
          RESULT HERO
      ============================================ */}

            <section className="overflow-hidden rounded-[32px] border border-[#C6FF00]/15 bg-[#0b1020]">

                <div className="bg-gradient-to-r from-[#C6FF00]/10 via-[#00E5FF]/5 to-[#7A5CFF]/10 p-7 sm:p-9">

                    <div className="flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">

                        <div>

                            <p className="text-xs font-semibold tracking-[0.2em] text-[#C6FF00]">
                                HOMEWORK GRADED
                            </p>

                            <h2 className="mt-3 text-3xl font-semibold">
                                Your result is ready
                            </h2>

                            <p className="mt-3 text-sm text-white/40">
                                Review your answers,
                                feedback and corrections
                                below.
                            </p>

                        </div>


                        <div className="min-w-[180px] rounded-3xl border border-[#C6FF00]/15 bg-[#050914]/70 p-6 text-center">

                            <p className="text-xs tracking-[0.15em] text-white/30">
                                FINAL SCORE
                            </p>

                            <p className="mt-3 text-5xl font-semibold">
                                {score}

                                <span className="text-xl text-white/25">
                                    {" "}
                                    / {maxScore}
                                </span>
                            </p>

                            <p className="mt-3 text-sm font-semibold text-[#C6FF00]">
                                {percentage}%
                            </p>

                        </div>

                    </div>


                    {data.submission.graded_at && (
                        <p className="mt-7 text-xs text-white/25">
                            Graded{" "}
                            {new Date(
                                data.submission.graded_at
                            ).toLocaleString(
                                "en-EG"
                            )}
                        </p>
                    )}

                </div>


                {/* OVERALL FEEDBACK */}

                {data.submission.feedback && (
                    <div className="border-t border-white/10 p-7 sm:p-9">

                        <p className="text-xs font-semibold tracking-[0.18em] text-[#A99AFF]">
                            HAKIM'S OVERALL FEEDBACK
                        </p>

                        <p className="mt-4 whitespace-pre-wrap leading-7 text-white/65">
                            {
                                data.submission
                                    .feedback
                            }
                        </p>

                    </div>
                )}

            </section>


            {/* ============================================
          QUESTIONS
      ============================================ */}

            <section>

                <div className="mb-6">

                    <p className="text-xs font-semibold tracking-[0.2em] text-[#00E5FF]">
                        ANSWER REVIEW
                    </p>

                    <h2 className="mt-2 text-2xl font-semibold">
                        Review every question
                    </h2>

                    <p className="mt-2 text-sm text-white/35">
                        See your answers, score and
                        Hakim's feedback for each
                        question.
                    </p>

                </div>


                <div className="space-y-6">

                    {data.questions.map(
                        (question) => {

                            const awarded =
                                Number(
                                    question.answer
                                        .awarded_points ??
                                    0
                                );


                            const fullMarks =
                                awarded ===
                                Number(
                                    question.points
                                );


                            const isAutomatic =
                                question.question_type ===
                                "mcq" ||
                                question.question_type ===
                                "true_false";


                            return (
                                <article
                                    key={question.id}
                                    className="overflow-hidden rounded-[28px] border border-white/10 bg-[#0b1020]"
                                >

                                    {/* HEADER */}

                                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-white/[0.02] p-5 sm:px-6">

                                        <div className="flex items-center gap-3">

                                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#7A5CFF]/10 text-sm font-bold text-[#A99AFF]">
                                                Q{
                                                    question.question_number
                                                }
                                            </div>


                                            <div>

                                                <p className="text-sm font-medium">
                                                    Question{" "}
                                                    {
                                                        question.question_number
                                                    }
                                                </p>

                                                <p className="mt-1 text-xs text-white/30">
                                                    {
                                                        question.question_type
                                                    }
                                                </p>

                                            </div>

                                        </div>


                                        <div
                                            className={`rounded-full px-4 py-2 text-sm font-semibold ${fullMarks
                                                ? "bg-[#C6FF00]/10 text-[#C6FF00]"
                                                : "bg-[#7A5CFF]/10 text-[#A99AFF]"
                                                }`}
                                        >
                                            {awarded} /{" "}
                                            {
                                                question.points
                                            }
                                        </div>

                                    </div>


                                    <div className="p-6 sm:p-7">

                                        <h3 className="whitespace-pre-wrap text-lg font-medium leading-8">
                                            {
                                                question.question_text
                                            }
                                        </h3>


                                        {/* ==================================
                        MCQ
                    ================================== */}

                                        {question.question_type ===
                                            "mcq" && (
                                                <div className="mt-6 space-y-3">

                                                    {question.options.map(
                                                        (
                                                            option,
                                                            index
                                                        ) => {

                                                            const selected =
                                                                question.answer
                                                                    .selected_option_id ===
                                                                option.id;


                                                            return (
                                                                <div
                                                                    key={
                                                                        option.id
                                                                    }
                                                                    className={`flex items-center gap-4 rounded-2xl border p-4 ${option.is_correct
                                                                        ? "border-[#C6FF00]/30 bg-[#C6FF00]/5"
                                                                        : selected
                                                                            ? "border-red-400/25 bg-red-400/5"
                                                                            : "border-white/10 bg-[#050914]"
                                                                        }`}
                                                                >

                                                                    <div
                                                                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-semibold ${option.is_correct
                                                                            ? "bg-[#C6FF00]/10 text-[#C6FF00]"
                                                                            : selected
                                                                                ? "bg-red-400/10 text-red-300"
                                                                                : "bg-white/5 text-white/35"
                                                                            }`}
                                                                    >
                                                                        {String.fromCharCode(
                                                                            65 +
                                                                            index
                                                                        )}
                                                                    </div>


                                                                    <span className="flex-1 text-sm sm:text-base">
                                                                        {
                                                                            option.option_text
                                                                        }
                                                                    </span>


                                                                    <div className="flex flex-col items-end gap-1">

                                                                        {option.is_correct && (
                                                                            <span className="text-[10px] font-semibold text-[#C6FF00]">
                                                                                CORRECT
                                                                            </span>
                                                                        )}


                                                                        {selected && (
                                                                            <span className="text-[10px] font-semibold text-[#00E5FF]">
                                                                                YOUR ANSWER
                                                                            </span>
                                                                        )}

                                                                    </div>

                                                                </div>
                                                            );
                                                        }
                                                    )}

                                                </div>
                                            )}


                                        {/* ==================================
                        TRUE / FALSE
                    ================================== */}

                                        {question.question_type ===
                                            "true_false" && (
                                                <div className="mt-6 grid gap-3 sm:grid-cols-2">

                                                    {[true, false].map(
                                                        (value) => {

                                                            const selected =
                                                                question.answer
                                                                    .boolean_answer ===
                                                                value;


                                                            const correct =
                                                                question.correct_boolean ===
                                                                value;


                                                            return (
                                                                <div
                                                                    key={
                                                                        String(
                                                                            value
                                                                        )
                                                                    }
                                                                    className={`rounded-2xl border p-5 ${correct
                                                                        ? "border-[#C6FF00]/30 bg-[#C6FF00]/5"
                                                                        : selected
                                                                            ? "border-red-400/25 bg-red-400/5"
                                                                            : "border-white/10 bg-[#050914]"
                                                                        }`}
                                                                >

                                                                    <p className="font-semibold">
                                                                        {value
                                                                            ? "True"
                                                                            : "False"}
                                                                    </p>


                                                                    {correct && (
                                                                        <p className="mt-2 text-xs font-semibold text-[#C6FF00]">
                                                                            Correct answer
                                                                        </p>
                                                                    )}


                                                                    {selected && (
                                                                        <p className="mt-1 text-xs font-semibold text-[#00E5FF]">
                                                                            Your answer
                                                                        </p>
                                                                    )}

                                                                </div>
                                                            );
                                                        }
                                                    )}

                                                </div>
                                            )}


                                        {/* ==================================
                        WRITTEN ANSWERS
                    ================================== */}

                                        {(question.question_type ===
                                            "short_answer" ||
                                            question.question_type ===
                                            "long_answer") && (
                                                <div className="mt-6">

                                                    <p className="text-xs font-semibold tracking-[0.15em] text-white/30">
                                                        YOUR ANSWER
                                                    </p>

                                                    <div className="mt-2 whitespace-pre-wrap rounded-2xl border border-white/10 bg-[#050914] p-5 leading-7 text-white/65">

                                                        {question.answer
                                                            .answer_text ||
                                                            "No answer submitted."}

                                                    </div>

                                                </div>
                                            )}


                                        {/* ==================================
                        CODE
                    ================================== */}

                                        {question.question_type ===
                                            "code" && (
                                                <div className="mt-6">

                                                    <p className="text-xs font-semibold tracking-[0.15em] text-white/30">
                                                        YOUR CODE
                                                    </p>

                                                    <pre className="mt-2 overflow-x-auto whitespace-pre-wrap rounded-2xl border border-white/10 bg-[#050914] p-5 font-mono text-sm leading-6 text-white/70">
                                                        {question.answer
                                                            .answer_text ||
                                                            "No code submitted."}
                                                    </pre>

                                                </div>
                                            )}


                                        {/* ==================================
                        FILE
                    ================================== */}

                                        {question.question_type ===
                                            "file" && (
                                                <div className="mt-6 rounded-2xl border border-white/10 bg-[#050914] p-5">

                                                    <p className="text-xs font-semibold tracking-[0.15em] text-white/30">
                                                        YOUR FILE
                                                    </p>

                                                    <p className="mt-2 text-sm text-white/60">

                                                        {question.answer
                                                            .file_path ??
                                                            "No file submitted."}

                                                    </p>

                                                </div>
                                            )}


                                        {/* ==================================
                        MODEL ANSWER
                    ================================== */}

                                        {!isAutomatic &&
                                            question.model_answer && (

                                                <div className="mt-5 rounded-2xl border border-[#7A5CFF]/15 bg-[#7A5CFF]/5 p-5">

                                                    <p className="text-xs font-semibold tracking-[0.15em] text-[#A99AFF]">
                                                        MODEL ANSWER
                                                    </p>

                                                    <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-white/55">
                                                        {
                                                            question.model_answer
                                                        }
                                                    </p>

                                                </div>
                                            )}


                                        {/* ==================================
                        QUESTION FEEDBACK
                    ================================== */}

                                        {question.answer
                                            .feedback && (

                                                <div className="mt-5 rounded-2xl border border-[#00E5FF]/15 bg-[#00E5FF]/5 p-5">

                                                    <p className="text-xs font-semibold tracking-[0.15em] text-[#00E5FF]">
                                                        HAKIM'S FEEDBACK
                                                    </p>

                                                    <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-white/65">
                                                        {
                                                            question.answer
                                                                .feedback
                                                        }
                                                    </p>

                                                </div>
                                            )}


                                        {/* SCORE FOOTER */}

                                        <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">

                                            <span className="text-sm text-white/35">
                                                Question score
                                            </span>

                                            <span
                                                className={`font-semibold ${fullMarks
                                                    ? "text-[#C6FF00]"
                                                    : "text-[#A99AFF]"
                                                    }`}
                                            >
                                                {awarded}
                                                {" / "}
                                                {
                                                    question.points
                                                }
                                            </span>

                                        </div>

                                    </div>

                                </article>
                            );
                        }
                    )}

                </div>

            </section>


            {/* BACK */}

            <div className="flex justify-center pt-2">

                <Link
                    href={`/lessons/${data.lesson.slug}`}
                    className="rounded-xl border border-white/10 bg-white/5 px-6 py-3 text-sm font-medium text-white/60 transition hover:bg-white/10 hover:text-white"
                >
                    ← Back to Lesson
                </Link>

            </div>

        </div>
    );
}