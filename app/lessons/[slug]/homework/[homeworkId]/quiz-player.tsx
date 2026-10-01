"use client";

import {
    useRef,
    useState,
} from "react";

import { createClient } from "@/lib/supabase/client";

type QuestionType =
    | "mcq"
    | "true_false"
    | "short_answer"
    | "long_answer"
    | "code"
    | "file";

type Question = {
    id: string;
    question_number: number;
    question_type: QuestionType;
    question_text: string;
    points: number;
    is_required: boolean;
};

type Option = {
    id: string;
    question_id: string;
    option_text: string;
    option_order: number;
};

type Submission = {
    id: string;
    status:
    | "in_progress"
    | "submitted"
    | "graded";
    score: number | null;
    auto_score: number;
    feedback: string | null;
    submitted_at: string | null;
};

type Answer = {
    id: string;
    question_id: string;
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

export default function QuizPlayer({
    homeworkId,
    maxScore,
    questions,
    options,
    initialSubmission,
    initialAnswers,
}: {
    homeworkId: string;
    maxScore: number;
    questions: Question[];
    options: Option[];
    initialSubmission:
    | Submission
    | null;
    initialAnswers: Answer[];
}) {
    const supabase =
        createClient();


    const [submission, setSubmission] =
        useState<Submission | null>(
            initialSubmission
        );


    const [answers, setAnswers] =
        useState<
            Record<
                string,
                {
                    text: string;
                    optionId: string | null;
                    booleanAnswer:
                    | boolean
                    | null;
                }
            >
        >(() => {
            const value: Record<
                string,
                {
                    text: string;
                    optionId:
                    | string
                    | null;
                    booleanAnswer:
                    | boolean
                    | null;
                }
            > = {};

            initialAnswers.forEach(
                (answer) => {
                    value[
                        answer.question_id
                    ] = {
                        text:
                            answer.answer_text ??
                            "",

                        optionId:
                            answer.selected_option_id,

                        booleanAnswer:
                            answer.boolean_answer,
                    };
                }
            );

            return value;
        });


    const [savingQuestion, setSavingQuestion] =
        useState<string | null>(null);

    const [savedQuestions, setSavedQuestions] =
        useState<Set<string>>(
            new Set()
        );

    const [error, setError] =
        useState("");

    const [submitting, setSubmitting] =
        useState(false);


    const timers =
        useRef<
            Record<
                string,
                ReturnType<typeof setTimeout>
            >
        >({});


    const locked =
        submission?.status ===
        "submitted" ||
        submission?.status ===
        "graded";


    async function ensureAttempt() {
        if (submission) {
            return submission.id;
        }

        const {
            data: submissionId,
            error,
        } = await supabase.rpc(
            "start_homework_attempt",
            {
                p_homework_id:
                    homeworkId,
            }
        );

        if (error) {
            setError(error.message);
            return null;
        }

        if (
            typeof submissionId !==
            "string" ||
            !submissionId
        ) {
            setError(
                "Could not start your homework attempt. Please try again."
            );
            return null;
        }

        const created: Submission = {
            id: submissionId,
            status: "in_progress",
            score: null,
            auto_score: 0,
            feedback: null,
            submitted_at: null,
        };

        setSubmission(created);

        return submissionId;
    }


    async function saveAnswer(
        questionId: string,
        values: {
            answerText?: string | null;
            optionId?: string | null;
            booleanAnswer?:
            | boolean
            | null;
        }
    ): Promise<boolean> {
        if (locked) {
            return true;
        }

        setError("");
        setSavingQuestion(
            questionId
        );

        const submissionId =
            await ensureAttempt();

        if (!submissionId) {
            setSavingQuestion(null);
            return false;
        }


        const { error } =
            await supabase.rpc(
                "save_homework_answer",
                {
                    p_submission_id:
                        submissionId,

                    p_question_id:
                        questionId,

                    p_answer_text:
                        values.answerText ??
                        null,

                    p_selected_option_id:
                        values.optionId ??
                        null,

                    p_boolean_answer:
                        values.booleanAnswer ??
                        null,

                    p_file_path:
                        null,
                }
            );


        setSavingQuestion(null);

        if (error) {
            setError(error.message);
            return false;
        }


        setSavedQuestions(
            (current) => {
                const next =
                    new Set(current);

                next.add(questionId);

                return next;
            }
        );

        return true;
    }


    function updateText(
        questionId: string,
        value: string
    ) {
        setAnswers((current) => ({
            ...current,

            [questionId]: {
                text: value,

                optionId:
                    current[
                        questionId
                    ]?.optionId ?? null,

                booleanAnswer:
                    current[
                        questionId
                    ]?.booleanAnswer ??
                    null,
            },
        }));


        if (
            timers.current[
            questionId
            ]
        ) {
            clearTimeout(
                timers.current[
                questionId
                ]
            );
        }


        timers.current[
            questionId
        ] = setTimeout(() => {
            saveAnswer(questionId, {
                answerText:
                    value.trim()
                        ? value
                        : null,
            });
        }, 700);
    }


    async function selectOption(
        questionId: string,
        optionId: string
    ) {
        setAnswers((current) => ({
            ...current,

            [questionId]: {
                text:
                    current[
                        questionId
                    ]?.text ?? "",

                optionId,

                booleanAnswer:
                    current[
                        questionId
                    ]?.booleanAnswer ??
                    null,
            },
        }));


        await saveAnswer(
            questionId,
            {
                optionId,
            }
        );
    }


    async function selectBoolean(
        questionId: string,
        value: boolean
    ) {
        setAnswers((current) => ({
            ...current,

            [questionId]: {
                text:
                    current[
                        questionId
                    ]?.text ?? "",

                optionId:
                    current[
                        questionId
                    ]?.optionId ?? null,

                booleanAnswer:
                    value,
            },
        }));


        await saveAnswer(
            questionId,
            {
                booleanAnswer:
                    value,
            }
        );
    }


    async function submitHomework() {
        if (submitting) {
            return;
        }

        setError("");

        const unansweredRequired = questions.find((question) => {
            if (!question.is_required) {
                return false;
            }

            const answer = answers[question.id];
            if (question.question_type === "mcq") {
                return !answer?.optionId;
            }
            if (question.question_type === "true_false") {
                return answer?.booleanAnswer === null || answer?.booleanAnswer === undefined;
            }
            if (question.question_type === "file") {
                return true;
            }
            return !answer?.text?.trim();
        });

        if (unansweredRequired) {
            setError(
                unansweredRequired.question_type === "file"
                    ? `Question ${unansweredRequired.question_number} requires a file upload, which is not available yet.`
                    : `Answer required question ${unansweredRequired.question_number} before submitting.`
            );
            return;
        }


        // Save any text answers that
        // are waiting in debounce timers.

        Object.values(
            timers.current
        ).forEach((timer) =>
            clearTimeout(timer)
        );


        const submissionId =
            await ensureAttempt();

        if (!submissionId) {
            return;
        }


        setSubmitting(true);


        // Flush current written answers.

        for (const question of questions) {
            if (
                question.question_type ===
                "short_answer" ||
                question.question_type ===
                "long_answer" ||
                question.question_type ===
                "code"
            ) {
                const text =
                    answers[
                        question.id
                    ]?.text ?? "";

                const saved =
                    await saveAnswer(
                    question.id,
                    {
                        answerText:
                            text.trim()
                                ? text
                                : null,
                    }
                );

                if (!saved) {
                    setSubmitting(false);
                    return;
                }
            }
        }


        const {
            data,
            error,
        } = await supabase.rpc(
            "submit_homework_attempt",
            {
                p_submission_id:
                    submissionId,
            }
        );


        setSubmitting(false);


        if (error) {
            setError(error.message);
            return;
        }

        if (
            !data ||
            (data.status !== "graded" &&
                data.status !== "submitted") ||
            typeof data.auto_score !== "number"
        ) {
            setError(
                "The homework submission response was incomplete. Please try again."
            );
            return;
        }


        if (
            data.status === "graded"
        ) {
            setSubmission({
                id: submissionId,
                status: "graded",
                score: data.score,
                auto_score:
                    data.score,
                feedback: null,
                submitted_at:
                    new Date().toISOString(),
            });

            return;
        }


        setSubmission({
            id: submissionId,
            status: "submitted",
            score: null,
            auto_score:
                data.auto_score,
            feedback: null,
            submitted_at:
                new Date().toISOString(),
        });
    }


    // =====================================================
    // FINAL STATES
    // =====================================================

    if (
        submission?.status ===
        "graded"
    ) {
        return (
            <section className="rounded-[32px] border border-[#C6FF00]/20 bg-[#0b1020] p-8 sm:p-10">

                <p className="text-sm font-semibold tracking-[0.2em] text-[#C6FF00]">
                    HOMEWORK COMPLETE
                </p>

                <h2 className="mt-4 text-3xl font-semibold">
                    Your result
                </h2>

                <p className="mt-8 text-6xl font-semibold">
                    {submission.score}
                    <span className="text-2xl text-white/25">
                        {" "}
                        / {maxScore}
                    </span>
                </p>

                {submission.feedback && (
                    <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-5">

                        <p className="text-xs text-white/30">
                            Hakim&apos;s feedback
                        </p>

                        <p className="mt-2 whitespace-pre-wrap text-white/65">
                            {
                                submission.feedback
                            }
                        </p>

                    </div>
                )}

            </section>
        );
    }


    if (
        submission?.status ===
        "submitted"
    ) {
        return (
            <section className="rounded-[32px] border border-[#00E5FF]/20 bg-[#0b1020] p-8 text-center sm:p-12">

                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#00E5FF]/10 text-2xl">
                    ✓
                </div>

                <p className="mt-6 text-sm font-semibold tracking-[0.2em] text-[#00E5FF]">
                    SUBMITTED
                </p>

                <h2 className="mt-3 text-3xl font-semibold">
                    Homework sent to Hakim
                </h2>

                <p className="mx-auto mt-4 max-w-lg leading-7 text-white/40">
                    Your automatically graded
                    questions have already been
                    checked. Hakim will review
                    the written or coding
                    questions and publish your
                    final result.
                </p>

            </section>
        );
    }


    // =====================================================
    // QUIZ
    // =====================================================

    return (
        <div className="space-y-6">

            {questions.map(
                (question) => {
                    const answer =
                        answers[
                        question.id
                        ];

                    const questionOptions =
                        options.filter(
                            (option) =>
                                option.question_id ===
                                question.id
                        );


                    return (
                        <article
                            key={
                                question.id
                            }
                            className="overflow-hidden rounded-[28px] border border-white/10 bg-[#0b1020]"
                        >

                            {/* HEADER */}

                            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-white/[0.02] px-6 py-4">

                                <div className="flex items-center gap-3">

                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7A5CFF]/10 text-sm font-bold text-[#A99AFF]">
                                        {
                                            question.question_number
                                        }
                                    </div>

                                    <div>
                                        <p className="text-xs text-white/30">
                                            QUESTION{" "}
                                            {
                                                question.question_number
                                            }
                                        </p>

                                        <p className="mt-1 text-xs text-[#00E5FF]">
                                            {
                                                question.points
                                            }{" "}
                                            {question.points ===
                                                1
                                                ? "point"
                                                : "points"}
                                        </p>
                                    </div>

                                </div>


                                <div className="text-xs">

                                    {savingQuestion ===
                                        question.id ? (
                                        <span className="text-white/30">
                                            Saving...
                                        </span>
                                    ) : savedQuestions.has(
                                        question.id
                                    ) ? (
                                        <span className="text-[#C6FF00]">
                                            ✓ Saved
                                        </span>
                                    ) : (
                                        <span className="text-white/20">
                                            {question.is_required
                                                ? "Required"
                                                : "Optional"}
                                        </span>
                                    )}

                                </div>

                            </div>


                            <div className="p-6 sm:p-7">

                                <h3 className="whitespace-pre-wrap text-lg font-medium leading-8">
                                    {
                                        question.question_text
                                    }
                                </h3>


                                {/* ============================
                    MCQ
                ============================ */}

                                {question.question_type ===
                                    "mcq" && (
                                        <div className="mt-6 space-y-3">

                                            {questionOptions.map(
                                                (
                                                    option,
                                                    optionIndex
                                                ) => {
                                                    const selected =
                                                        answer?.optionId ===
                                                        option.id;

                                                    return (
                                                        <button
                                                            key={
                                                                option.id
                                                            }
                                                            type="button"
                                                            onClick={() =>
                                                                selectOption(
                                                                    question.id,
                                                                    option.id
                                                                )
                                                            }
                                                            className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition ${selected
                                                                ? "border-[#7A5CFF]/50 bg-[#7A5CFF]/10"
                                                                : "border-white/10 bg-[#050914] hover:border-white/20"
                                                                }`}
                                                        >

                                                            <div
                                                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-semibold ${selected
                                                                    ? "bg-[#7A5CFF] text-white"
                                                                    : "bg-white/5 text-white/40"
                                                                    }`}
                                                            >
                                                                {String.fromCharCode(
                                                                    65 +
                                                                    optionIndex
                                                                )}
                                                            </div>

                                                            <span>
                                                                {
                                                                    option.option_text
                                                                }
                                                            </span>

                                                        </button>
                                                    );
                                                }
                                            )}

                                        </div>
                                    )}


                                {/* ============================
                    TRUE FALSE
                ============================ */}

                                {question.question_type ===
                                    "true_false" && (
                                        <div className="mt-6 grid gap-3 sm:grid-cols-2">

                                            {[true, false].map(
                                                (value) => {
                                                    const selected =
                                                        answer?.booleanAnswer ===
                                                        value;

                                                    return (
                                                        <button
                                                            key={
                                                                String(
                                                                    value
                                                                )
                                                            }
                                                            type="button"
                                                            onClick={() =>
                                                                selectBoolean(
                                                                    question.id,
                                                                    value
                                                                )
                                                            }
                                                            className={`rounded-2xl border p-5 text-left transition ${selected
                                                                ? "border-[#7A5CFF]/50 bg-[#7A5CFF]/10"
                                                                : "border-white/10 bg-[#050914]"
                                                                }`}
                                                        >
                                                            <p className="font-semibold">
                                                                {value
                                                                    ? "True"
                                                                    : "False"}
                                                            </p>
                                                        </button>
                                                    );
                                                }
                                            )}

                                        </div>
                                    )}


                                {/* ============================
                    SHORT / LONG
                ============================ */}

                                {(question.question_type ===
                                    "short_answer" ||
                                    question.question_type ===
                                    "long_answer") && (
                                        <textarea
                                            rows={
                                                question.question_type ===
                                                    "short_answer"
                                                    ? 4
                                                    : 9
                                            }
                                            value={
                                                answer?.text ??
                                                ""
                                            }
                                            onChange={(
                                                event
                                            ) =>
                                                updateText(
                                                    question.id,
                                                    event.target
                                                        .value
                                                )
                                            }
                                            placeholder="Write your answer here..."
                                            className="mt-6 w-full resize-y rounded-2xl border border-white/10 bg-[#050914] p-4 leading-7 outline-none placeholder:text-white/20 focus:border-[#7A5CFF]/40"
                                        />
                                    )}


                                {/* ============================
                    CODE
                ============================ */}

                                {question.question_type ===
                                    "code" && (
                                        <textarea
                                            rows={14}
                                            spellCheck={false}
                                            value={
                                                answer?.text ??
                                                ""
                                            }
                                            onChange={(
                                                event
                                            ) =>
                                                updateText(
                                                    question.id,
                                                    event.target
                                                        .value
                                                )
                                            }
                                            placeholder="# Write or paste your code here..."
                                            className="mt-6 w-full resize-y rounded-2xl border border-white/10 bg-[#050914] p-5 font-mono text-sm leading-6 outline-none placeholder:text-white/20 focus:border-[#C6FF00]/30"
                                        />
                                    )}


                                {/* ============================
                    FILE
                ============================ */}

                                {question.question_type ===
                                    "file" && (
                                        <div className="mt-6 rounded-2xl border border-dashed border-white/15 bg-[#050914] p-8 text-center">

                                            <p className="font-medium">
                                                File upload
                                            </p>

                                            <p className="mt-2 text-sm text-white/30">
                                                File submission is not available yet. An administrator must remove this question type before publishing this homework.
                                            </p>

                                        </div>
                                    )}

                            </div>

                        </article>
                    );
                }
            )}


            {error && (
                <div className="rounded-2xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
                    {error}
                </div>
            )}


            {/* SUBMIT */}

            <section className="sticky bottom-5 z-20 rounded-[28px] border border-white/10 bg-[#090e1c]/95 p-5 shadow-2xl backdrop-blur-xl">

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                    <div>
                        <p className="font-semibold">
                            Ready to submit?
                        </p>

                        <p className="mt-1 text-xs text-white/30">
                            You won&apos;t be able to change your answers after submitting.
                        </p>
                    </div>

                    <button
                        type="button"
                        disabled={
                            submitting
                        }
                        onClick={
                            submitHomework
                        }
                        className="h-12 rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-8 text-sm font-semibold text-[#050914] disabled:opacity-50"
                    >
                        {submitting
                            ? "Submitting..."
                            : "Submit Homework"}
                    </button>

                </div>

            </section>

        </div>
    );
}