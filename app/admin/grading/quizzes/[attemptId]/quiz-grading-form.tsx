"use client";

import {
    useMemo,
    useState,
} from "react";

import {
    useRouter,
} from "next/navigation";

import {
    createClient,
} from "@/lib/supabase/client";


type Question = {
    id: string;
    question_number: number;
    question_type: string;
    question_text: string;
    points: number;

    answer_text:
    | string
    | null;

    awarded_points:
    | number
    | null;

    feedback:
    | string
    | null;

    model_answer:
    | string
    | null;
};


type GradingData = {
    attempt: {
        id: string;
        attempt_number: number;
        auto_score: number;
    };

    quiz: {
        id: string;
        title: string;
        max_score: number;
        pass_percent: number;
    };

    student: {
        id: string;
        full_name: string;
        phone: string | null;
    };

    questions: Question[];
};


export default function QuizGradingForm({
    data,
}: {
    data: GradingData;
}) {

    const router =
        useRouter();


    const supabase =
        useMemo(
            () => createClient(),
            []
        );


    const manualQuestions =
        data.questions.filter(
            (question) =>
                question.question_type ===
                "short_answer" ||
                question.question_type ===
                "code"
        );


    const [
        grades,
        setGrades,
    ] = useState(() => {

        const initial:
            Record<
                string,
                {
                    awardedPoints: string;
                    feedback: string;
                }
            > = {};


        for (
            const question
            of manualQuestions
        ) {

            initial[
                question.id
            ] = {
                awardedPoints:
                    question.awarded_points !=
                        null
                        ? String(
                            question.awarded_points
                        )
                        : "",

                feedback:
                    question.feedback ??
                    "",
            };

        }


        return initial;

    });


    const [
        saving,
        setSaving,
    ] = useState(false);


    const [
        error,
        setError,
    ] = useState<
        string | null
    >(null);


    const manualScore =
        manualQuestions.reduce(
            (
                total,
                question
            ) => {

                const value =
                    Number(
                        grades[
                            question.id
                        ]?.awardedPoints
                    );


                return total +
                    (
                        Number.isFinite(
                            value
                        )
                            ? value
                            : 0
                    );

            },
            0
        );


    const projectedScore =
        Number(
            data.attempt.auto_score ??
            0
        )
        +
        manualScore;

    const autoScore =
        Number(
            data.attempt.auto_score ??
            0
        );


    async function publishGrade() {

        setError(null);

        if (
            !Number.isFinite(autoScore) ||
            autoScore < 0 ||
            autoScore >
            Number(data.quiz.max_score)
        ) {
            setError(
                "The automatic quiz score is invalid. Refresh the page and try again."
            );
            return;
        }


        for (
            const question
            of manualQuestions
        ) {

            const raw =
                grades[
                    question.id
                ]?.awardedPoints;


            if (
                raw === "" ||
                raw == null
            ) {

                setError(
                    `Question ${question.question_number} must be graded.`
                );

                return;
            }


            const points =
                Number(raw);


            if (
                !Number.isFinite(
                    points
                ) ||
                points < 0 ||
                points >
                Number(
                    question.points
                )
            ) {

                setError(
                    `Question ${question.question_number} must be between 0 and ${question.points} points.`
                );

                return;
            }

        }


        setSaving(true);


        const payload =
            manualQuestions.map(
                (question) => ({
                    question_id:
                        question.id,

                    awarded_points:
                        Number(
                            grades[
                                question.id
                            ].awardedPoints
                        ),

                    feedback:
                        grades[
                            question.id
                        ].feedback,
                })
            );


        const {
            data: gradingResult,
            error:
            gradingError,
        } = await supabase.rpc(
            "grade_quiz_attempt",
            {
                p_attempt_id:
                    data.attempt.id,

                p_grades:
                    payload,
            }
        );


        if (gradingError) {

            setError(
                gradingError.message
            );

            setSaving(false);

            return;

        }

        if (
            gradingResult !== null &&
            typeof gradingResult !== "object"
        ) {
            setError(
                "The grading response was incomplete. Please try again."
            );
            setSaving(false);
            return;
        }


        router.push(
            "/admin/grading"
        );

        router.refresh();

    }


    return (
        <div className="space-y-6">

            {/* SCORE SUMMARY */}

            <section className="rounded-[26px] border border-white/10 bg-[#0b1020] p-6">

                <div className="grid gap-5 sm:grid-cols-3">

                    <div>

                        <p className="text-xs text-white/30">
                            Auto score
                        </p>

                        <p className="mt-2 text-2xl font-semibold">
                            {Number(
                                data.attempt.auto_score ??
                                0
                            )}
                        </p>

                    </div>


                    <div>

                        <p className="text-xs text-white/30">
                            Manual score
                        </p>

                        <p className="mt-2 text-2xl font-semibold text-[#00E5FF]">
                            {manualScore}
                        </p>

                    </div>


                    <div>

                        <p className="text-xs text-white/30">
                            Projected total
                        </p>

                        <p className="mt-2 text-2xl font-semibold text-[#C6FF00]">
                            {projectedScore}
                            {" / "}
                            {Number(
                                data.quiz.max_score
                            )}
                        </p>

                    </div>

                </div>

            </section>


            {/* MANUAL QUESTIONS */}

            {manualQuestions.map(
                (question) => (

                    <section
                        key={question.id}
                        className="rounded-[26px] border border-white/10 bg-[#0b1020] p-5 sm:p-7"
                    >

                        <div className="flex items-start justify-between gap-5">

                            <div>

                                <p className="text-xs font-semibold text-[#A99AFF]">
                                    QUESTION{" "}
                                    {question.question_number}
                                </p>

                                <p className="mt-1 text-xs uppercase text-white/25">
                                    {question.question_type.replace(
                                        "_",
                                        " "
                                    )}
                                </p>

                            </div>


                            <span className="text-sm text-white/35">
                                {question.points} pts
                            </span>

                        </div>


                        <h2 className="mt-5 text-lg font-medium leading-7">
                            {question.question_text}
                        </h2>


                        {/* STUDENT ANSWER */}

                        <div className="mt-6">

                            <p className="text-[10px] font-semibold tracking-wider text-white/25">
                                STUDENT ANSWER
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


                        {/* MODEL ANSWER */}

                        {question.model_answer && (

                            <div className="mt-5">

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


                        {/* SCORE */}

                        <div className="mt-6 grid gap-4 sm:grid-cols-[180px_1fr]">

                            <label>

                                <span className="text-xs text-white/35">
                                    Awarded points
                                </span>


                                <div className="relative mt-2">

                                    <input
                                        type="number"
                                        min="0"
                                        max={
                                            question.points
                                        }
                                        step="0.5"
                                        value={
                                            grades[
                                                question.id
                                            ].awardedPoints
                                        }
                                        onChange={(
                                            event
                                        ) =>
                                            setGrades(
                                                (
                                                    current
                                                ) => ({
                                                    ...current,

                                                    [question.id]: {
                                                        ...current[
                                                        question.id
                                                        ],

                                                        awardedPoints:
                                                            event.target.value,
                                                    },
                                                })
                                            )
                                        }
                                        className="w-full rounded-xl border border-white/10 bg-[#050914] px-4 py-3 pr-14 text-sm outline-none focus:border-[#7A5CFF]/40"
                                    />


                                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-white/25">
                                        / {question.points}
                                    </span>

                                </div>

                            </label>


                            <label>

                                <span className="text-xs text-white/35">
                                    Feedback
                                </span>


                                <textarea
                                    value={
                                        grades[
                                            question.id
                                        ].feedback
                                    }
                                    onChange={(
                                        event
                                    ) =>
                                        setGrades(
                                            (
                                                current
                                            ) => ({
                                                ...current,

                                                [question.id]: {
                                                    ...current[
                                                    question.id
                                                    ],

                                                    feedback:
                                                        event.target.value,
                                                },
                                            })
                                        )
                                    }
                                    rows={3}
                                    placeholder="Optional feedback for the student..."
                                    className="mt-2 w-full resize-y rounded-xl border border-white/10 bg-[#050914] px-4 py-3 text-sm outline-none focus:border-[#00E5FF]/40"
                                />

                            </label>

                        </div>

                    </section>

                )
            )}


            {error && (

                <div className="rounded-2xl border border-red-400/20 bg-red-400/[0.06] px-5 py-4 text-sm text-red-300">
                    {error}
                </div>

            )}


            {/* PUBLISH */}

            <div className="sticky bottom-4 z-20 flex items-center justify-between gap-5 rounded-2xl border border-white/10 bg-[#070b16]/95 p-4 shadow-2xl backdrop-blur-xl">

                <p className="hidden text-xs text-white/30 sm:block">
                    Final score: {projectedScore} /{" "}
                    {Number(
                        data.quiz.max_score
                    )}
                </p>


                <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                        void publishGrade()
                    }
                    className="ml-auto w-full rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-6 py-3 text-sm font-semibold text-[#050914] disabled:opacity-50 sm:w-auto"
                >
                    {saving
                        ? "Publishing..."
                        : "Publish Grade"}
                </button>

            </div>

        </div>
    );
}