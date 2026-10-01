"use client";

import {
    useMemo,
    useState,
} from "react";

import { useRouter } from "next/navigation";

import { createClient } from "@/lib/supabase/client";


type QuestionType =
    | "mcq"
    | "true_false"
    | "short_answer"
    | "long_answer"
    | "code"
    | "file";


type GradingQuestion = {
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
        file_path: string | null;
        awarded_points:
        | number
        | null;
        feedback: string | null;
    };

    options: {
        id: string;
        option_text: string;
        option_order: number;
        is_correct: boolean;
    }[];

    correct_boolean:
    | boolean
    | null;

    model_answer:
    | string
    | null;
};


type GradingData = {
    submission: {
        id: string;
        status: string;
        auto_score: number;
        score: number | null;
        feedback: string | null;
        submitted_at: string | null;
    };

    student: {
        id: string;
        full_name: string | null;
        phone: string | null;
        school_name: string | null;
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
        curriculum_code: string | null;
    };

    questions: GradingQuestion[];
};


export default function GradingForm({
    gradingData,
}: {
    gradingData: GradingData;
}) {
    const supabase =
        createClient();

    const router =
        useRouter();


    const [scores, setScores] =
        useState<
            Record<string, number | "">
        >(() => {
            const initial: Record<
                string,
                number | ""
            > = {};

            gradingData.questions.forEach(
                (question) => {
                    if (
                        question.question_type !==
                        "mcq" &&
                        question.question_type !==
                        "true_false"
                    ) {
                        initial[question.id] =
                            question.answer
                                .awarded_points ??
                            "";
                    }
                }
            );

            return initial;
        });


    const [feedback, setFeedback] =
        useState<Record<string, string>>(
            () => {
                const initial: Record<
                    string,
                    string
                > = {};

                gradingData.questions.forEach(
                    (question) => {
                        initial[question.id] =
                            question.answer
                                .feedback ??
                            "";
                    }
                );

                return initial;
            }
        );


    const [
        overallFeedback,
        setOverallFeedback,
    ] = useState(
        gradingData.submission
            .feedback ?? ""
    );


    const [saving, setSaving] =
        useState(false);

    const [error, setError] =
        useState("");


    const manualQuestions =
        gradingData.questions.filter(
            (question) =>
                question.question_type !==
                "mcq" &&
                question.question_type !==
                "true_false"
        );


    const manualScore =
        useMemo(() => {
            return manualQuestions.reduce(
                (total, question) => {
                    const value =
                        scores[question.id];

                    return (
                        total +
                        (typeof value === "number"
                            ? value
                            : 0)
                    );
                },
                0
            );
        }, [
            manualQuestions,
            scores,
        ]);


    const currentTotal =
        Number(
            gradingData.submission
                .auto_score ?? 0
        ) + manualScore;


    async function publishGrade() {
        setError("");

        if (
            gradingData.submission.status !==
            "submitted"
        ) {
            setError(
                "This submission is no longer awaiting grading."
            );
            return;
        }


        for (
            const question of
            manualQuestions
        ) {
            const value =
                scores[question.id];

            if (
                value === "" ||
                value === undefined
            ) {
                setError(
                    `Grade Question ${question.question_number} before publishing.`
                );

                return;
            }


            const numericValue =
                Number(value);

            if (
                !Number.isFinite(
                    numericValue
                ) ||
                numericValue < 0 ||
                numericValue >
                question.points
            ) {
                setError(
                    `Question ${question.question_number} must be between 0 and ${question.points} points.`
                );

                return;
            }
        }


        setSaving(true);


        const grades =
            manualQuestions.map(
                (question) => ({
                    question_id:
                        question.id,

                    awarded_points:
                        Number(
                            scores[
                                question.id
                            ]
                        ),

                    feedback:
                        feedback[
                            question.id
                        ]?.trim() ||
                        null,
                })
            );


        const {
            data: finalScore,
            error: gradeError,
        } = await supabase.rpc(
            "grade_homework_submission",
            {
                p_submission_id:
                    gradingData.submission.id,

                p_grades:
                    grades,

                p_overall_feedback:
                    overallFeedback.trim() ||
                    null,
            }
        );


        setSaving(false);


        if (gradeError) {
            setError(
                gradeError.message
            );

            return;
        }

        const {
            error: notificationError,
        } = await supabase.rpc(
            "create_homework_graded_notification",
            {
                p_submission_id:
                    gradingData.submission.id,
            }
        );

        if (notificationError) {
            console.error(
                "Grade published, but notification creation failed:",
                notificationError
            );
            setError(
                `Grade published, but the student notification could not be created: ${notificationError.message}`
            );
            return;
        }


        window.alert(
            `Grade published: ${finalScore}/${gradingData.homework.max_score}`
        );


        router.push(
            "/admin/grading"
        );

        router.refresh();
    }


    return (
        <div className="mt-10">

            {/* STUDENT SUMMARY */}

            <section className="rounded-[28px] border border-white/10 bg-[#0b1020] p-6">

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

                    <div>
                        <p className="text-xs text-white/30">
                            Student
                        </p>

                        <p className="mt-1 font-medium">
                            {gradingData.student
                                .full_name}
                        </p>
                    </div>


                    <div>
                        <p className="text-xs text-white/30">
                            Phone
                        </p>

                        <p className="mt-1 font-medium">
                            {gradingData.student
                                .phone ?? "—"}
                        </p>
                    </div>


                    <div>
                        <p className="text-xs text-white/30">
                            Auto score
                        </p>

                        <p className="mt-1 font-medium text-[#00E5FF]">
                            {
                                gradingData
                                    .submission
                                    .auto_score
                            }
                        </p>
                    </div>


                    <div>
                        <p className="text-xs text-white/30">
                            Current total
                        </p>

                        <p className="mt-1 text-xl font-semibold text-[#C6FF00]">
                            {currentTotal}
                            <span className="text-sm text-white/25">
                                {" "}
                                /{" "}
                                {
                                    gradingData
                                        .homework
                                        .max_score
                                }
                            </span>
                        </p>
                    </div>

                </div>

            </section>


            {/* QUESTIONS */}

            <div className="mt-8 space-y-6">

                {gradingData.questions.map(
                    (question) => {
                        const autoGraded =
                            question.question_type ===
                            "mcq" ||
                            question.question_type ===
                            "true_false";


                        return (
                            <article
                                key={question.id}
                                className="overflow-hidden rounded-[28px] border border-white/10 bg-[#0b1020]"
                            >

                                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-white/[0.02] p-5">

                                    <div className="flex items-center gap-3">

                                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7A5CFF]/10 text-sm font-bold text-[#A99AFF]">
                                            Q{
                                                question.question_number
                                            }
                                        </div>

                                        <div>
                                            <p className="text-sm font-medium">
                                                {question.points}{" "}
                                                {question.points ===
                                                    1
                                                    ? "point"
                                                    : "points"}
                                            </p>

                                            <p className="mt-1 text-xs text-white/30">
                                                {
                                                    question.question_type
                                                }
                                            </p>
                                        </div>

                                    </div>


                                    {autoGraded ? (
                                        <span className="rounded-full bg-[#C6FF00]/10 px-3 py-1 text-xs font-semibold text-[#C6FF00]">
                                            AUTO GRADED
                                        </span>
                                    ) : (
                                        <span className="rounded-full bg-[#00E5FF]/10 px-3 py-1 text-xs font-semibold text-[#00E5FF]">
                                            REVIEW
                                        </span>
                                    )}

                                </div>


                                <div className="p-6 sm:p-7">

                                    <h3 className="whitespace-pre-wrap text-lg font-medium leading-8">
                                        {
                                            question.question_text
                                        }
                                    </h3>


                                    {/* MCQ */}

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
                                                                        ? "border-red-400/20 bg-red-400/5"
                                                                        : "border-white/10 bg-[#050914]"
                                                                    }`}
                                                            >

                                                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-xs">
                                                                    {String.fromCharCode(
                                                                        65 +
                                                                        index
                                                                    )}
                                                                </div>

                                                                <span className="flex-1">
                                                                    {
                                                                        option.option_text
                                                                    }
                                                                </span>

                                                                {option.is_correct && (
                                                                    <span className="text-xs font-semibold text-[#C6FF00]">
                                                                        CORRECT
                                                                    </span>
                                                                )}

                                                                {selected && (
                                                                    <span className="text-xs text-[#00E5FF]">
                                                                        STUDENT
                                                                    </span>
                                                                )}

                                                            </div>
                                                        );
                                                    }
                                                )}

                                            </div>
                                        )}


                                    {/* TRUE FALSE */}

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
                                                                        ? "border-red-400/20 bg-red-400/5"
                                                                        : "border-white/10 bg-[#050914]"
                                                                    }`}
                                                            >
                                                                <p className="font-semibold">
                                                                    {value
                                                                        ? "True"
                                                                        : "False"}
                                                                </p>

                                                                {correct && (
                                                                    <p className="mt-2 text-xs text-[#C6FF00]">
                                                                        Correct answer
                                                                    </p>
                                                                )}

                                                                {selected && (
                                                                    <p className="mt-1 text-xs text-[#00E5FF]">
                                                                        Student answer
                                                                    </p>
                                                                )}

                                                            </div>
                                                        );
                                                    }
                                                )}

                                            </div>
                                        )}


                                    {/* WRITTEN / CODE */}

                                    {(question.question_type ===
                                        "short_answer" ||
                                        question.question_type ===
                                        "long_answer" ||
                                        question.question_type ===
                                        "code") && (
                                            <div className="mt-6">

                                                <p className="mb-2 text-xs font-semibold tracking-[0.15em] text-white/30">
                                                    STUDENT ANSWER
                                                </p>

                                                <div
                                                    className={`whitespace-pre-wrap rounded-2xl border border-white/10 bg-[#050914] p-5 leading-7 ${question.question_type ===
                                                        "code"
                                                        ? "font-mono text-sm"
                                                        : "text-white/70"
                                                        }`}
                                                >
                                                    {question.answer
                                                        .answer_text ||
                                                        "No answer"}
                                                </div>


                                                {question.model_answer && (
                                                    <div className="mt-4 rounded-2xl border border-[#7A5CFF]/15 bg-[#7A5CFF]/5 p-5">

                                                        <p className="text-xs font-semibold text-[#A99AFF]">
                                                            MODEL ANSWER
                                                        </p>

                                                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-white/55">
                                                            {
                                                                question.model_answer
                                                            }
                                                        </p>

                                                    </div>
                                                )}

                                            </div>
                                        )}


                                    {/* FILE */}

                                    {question.question_type ===
                                        "file" && (
                                            <div className="mt-6 rounded-2xl border border-dashed border-white/15 p-6">

                                                {question.answer
                                                    .file_path ? (
                                                    <p className="text-sm">
                                                        Uploaded file:{" "}
                                                        {
                                                            question.answer
                                                                .file_path
                                                        }
                                                    </p>
                                                ) : (
                                                    <p className="text-sm text-white/30">
                                                        No file uploaded.
                                                    </p>
                                                )}

                                            </div>
                                        )}


                                    {/* AUTO SCORE */}

                                    {autoGraded && (
                                        <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">

                                            <span className="text-sm text-white/35">
                                                Automatic score
                                            </span>

                                            <span className="font-semibold text-[#C6FF00]">
                                                {question.answer
                                                    .awarded_points ??
                                                    0}
                                                {" / "}
                                                {
                                                    question.points
                                                }
                                            </span>

                                        </div>
                                    )}


                                    {/* MANUAL GRADING */}

                                    {!autoGraded && (
                                        <div className="mt-7 border-t border-white/10 pt-6">

                                            <div className="grid gap-5 sm:grid-cols-[150px_1fr]">

                                                <div>
                                                    <label className="mb-2 block text-sm text-white/50">
                                                        Score
                                                    </label>

                                                    <div className="flex">
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            max={
                                                                question.points
                                                            }
                                                            step="0.5"
                                                            value={
                                                                scores[
                                                                question.id
                                                                ] ?? ""
                                                            }
                                                            onChange={(
                                                                event
                                                            ) =>
                                                                setScores(
                                                                    (
                                                                        current
                                                                    ) => ({
                                                                        ...current,

                                                                        [question.id]:
                                                                            event
                                                                                .target
                                                                                .value ===
                                                                                ""
                                                                                ? ""
                                                                                : Number(
                                                                                    event
                                                                                        .target
                                                                                        .value
                                                                                ),
                                                                    })
                                                                )
                                                            }
                                                            className="h-12 w-full rounded-l-xl border border-white/10 bg-[#050914] px-4 outline-none"
                                                        />

                                                        <div className="flex h-12 items-center rounded-r-xl border border-l-0 border-white/10 bg-white/5 px-3 text-sm text-white/35">
                                                            /{" "}
                                                            {
                                                                question.points
                                                            }
                                                        </div>
                                                    </div>
                                                </div>


                                                <div>
                                                    <label className="mb-2 block text-sm text-white/50">
                                                        Question feedback
                                                    </label>

                                                    <textarea
                                                        rows={3}
                                                        value={
                                                            feedback[
                                                            question.id
                                                            ] ?? ""
                                                        }
                                                        onChange={(
                                                            event
                                                        ) =>
                                                            setFeedback(
                                                                (
                                                                    current
                                                                ) => ({
                                                                    ...current,

                                                                    [question.id]:
                                                                        event
                                                                            .target
                                                                            .value,
                                                                })
                                                            )
                                                        }
                                                        placeholder="Optional feedback for this answer..."
                                                        className="w-full resize-none rounded-xl border border-white/10 bg-[#050914] p-4 outline-none placeholder:text-white/20 focus:border-[#7A5CFF]/40"
                                                    />
                                                </div>

                                            </div>

                                        </div>
                                    )}

                                </div>

                            </article>
                        );
                    }
                )}

            </div>


            {/* OVERALL FEEDBACK */}

            <section className="mt-8 rounded-[28px] border border-white/10 bg-[#0b1020] p-6">

                <p className="text-sm font-semibold text-[#A99AFF]">
                    OVERALL FEEDBACK
                </p>

                <textarea
                    rows={5}
                    value={
                        overallFeedback
                    }
                    onChange={(event) =>
                        setOverallFeedback(
                            event.target.value
                        )
                    }
                    placeholder="Write an overall comment for the student..."
                    className="mt-4 w-full resize-none rounded-2xl border border-white/10 bg-[#050914] p-4 outline-none placeholder:text-white/20"
                />

            </section>


            {error && (
                <div className="mt-5 rounded-2xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
                    {error}
                </div>
            )}


            {/* FINAL BAR */}

            <section className="sticky bottom-5 z-20 mt-6 rounded-[28px] border border-white/10 bg-[#090e1c]/95 p-5 shadow-2xl backdrop-blur-xl">

                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

                    <div>
                        <p className="text-xs text-white/30">
                            FINAL SCORE
                        </p>

                        <p className="mt-1 text-3xl font-semibold text-[#C6FF00]">
                            {currentTotal}
                            <span className="text-lg text-white/25">
                                {" "}
                                /{" "}
                                {
                                    gradingData
                                        .homework
                                        .max_score
                                }
                            </span>
                        </p>
                    </div>


                    <button
                        type="button"
                        disabled={saving}
                        onClick={
                            publishGrade
                        }
                        className="h-12 rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-8 text-sm font-semibold text-[#050914] disabled:opacity-50"
                    >
                        {saving
                            ? "Publishing..."
                            : "Publish Grade"}
                    </button>

                </div>

            </section>

        </div>
    );
}