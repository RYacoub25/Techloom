"use client";

import {
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

import {
    useRouter,
} from "next/navigation";

import {
    createClient,
} from "@/lib/supabase/client";


type Option = {
    id: string;
    text: string;
};


type Question = {
    id: string;
    question_number: number;

    question_type:
    | "mcq"
    | "true_false"
    | "short_answer"
    | "code";

    question_text: string;

    points: number;

    is_required: boolean;

    options: Option[];

    answer: {
        answer_text:
        | string
        | null;

        selected_option_id:
        | string
        | null;

        boolean_answer:
        | boolean
        | null;
    } | null;
};


type QuizData = {
    attempt: {
        id: string;
        quiz_id: string;
        attempt_number: number;
        status: string;
        started_at: string;
        expires_at:
        | string
        | null;
    };

    quiz: {
        id: string;
        title: string;
        description:
        | string
        | null;
        max_score: number;
    };

    questions: Question[];
};


export default function QuizPlayer({
    data,
}: {
    data: QuizData;
}) {

    const router =
        useRouter();


    const supabase =
        useMemo(
            () => createClient(),
            []
        );


    const [
        answers,
        setAnswers,
    ] = useState(() => {

        const initial:
            Record<
                string,
                {
                    answerText: string;
                    selectedOptionId:
                    | string
                    | null;
                    booleanAnswer:
                    | boolean
                    | null;
                }
            > = {};


        for (
            const question
            of data?.questions ?? []
        ) {

            initial[
                question.id
            ] = {
                answerText:
                    question.answer
                        ?.answer_text ??
                    "",

                selectedOptionId:
                    question.answer
                        ?.selected_option_id ??
                    null,

                booleanAnswer:
                    question.answer
                        ?.boolean_answer ??
                    null,
            };

        }


        return initial;

    });


    const [
        secondsLeft,
        setSecondsLeft,
    ] = useState<
        number | null
    >(null);


    const [
        submitting,
        setSubmitting,
    ] = useState(false);


    const [
        error,
        setError,
    ] = useState<
        string | null
    >(null);

    const [
        timedOut,
        setTimedOut,
    ] = useState(false);


    const timers =
        useRef<
            Record<
                string,
                ReturnType<
                    typeof setTimeout
                >
            >
        >({});

    const expirySubmissionStarted =
        useRef(false);


    // =============================================
    // TIMER
    // =============================================

    useEffect(() => {

        if (
            !data.attempt
                .expires_at
        ) {
            return;
        }


        function updateTimer() {

            const remaining =
                Math.max(
                    0,

                    Math.floor(
                        (
                            new Date(
                                data.attempt
                                    .expires_at!
                            ).getTime() -
                            Date.now()
                        ) /
                        1000
                    )
                );


            setSecondsLeft(
                remaining
            );


            if (
                remaining === 0 &&
                !expirySubmissionStarted.current
            ) {
                expirySubmissionStarted.current =
                    true;
                setTimedOut(true);

                void submitQuiz(
                    true
                );
            }

        }


        updateTimer();


        const interval =
            setInterval(
                updateTimer,
                1000
            );


        return () =>
            clearInterval(
                interval
            );

    }, []);


    // =============================================
    // SAVE ANSWER
    // =============================================

    async function saveAnswer(
        question:
            Question,

        value: {
            answerText?: string;
            selectedOptionId?:
            | string
            | null;
            booleanAnswer?:
            | boolean
            | null;
        }
    ): Promise<boolean> {

        const current =
            answers[
            question.id
            ];


        const {
            error:
            saveError,
        } = await supabase.rpc(
            "save_quiz_answer",
            {
                p_attempt_id:
                    data.attempt.id,

                p_question_id:
                    question.id,

                p_answer_text:
                    value.answerText ??
                    current.answerText,

                p_selected_option_id:
                    value.selectedOptionId !==
                        undefined
                        ? value.selectedOptionId
                        : current.selectedOptionId,

                p_boolean_answer:
                    value.booleanAnswer !==
                        undefined
                        ? value.booleanAnswer
                        : current.booleanAnswer,
            }
        );


        if (saveError) {
            console.error(
                "Quiz autosave failed:",
                saveError
            );
            return false;
        }

        return true;
    }


    function updateText(
        question:
            Question,

        text:
            string
    ) {

        setAnswers(
            (current) => ({
                ...current,

                [question.id]: {
                    ...current[
                    question.id
                    ],

                    answerText:
                        text,
                },
            })
        );


        const existing =
            timers.current[
            question.id
            ];


        if (existing) {
            clearTimeout(
                existing
            );
        }


        timers.current[
            question.id
        ] =
            setTimeout(
                () => {
                    void saveAnswer(
                        question,
                        {
                            answerText:
                                text,
                        }
                    );
                },
                700
            );

    }


    function selectOption(
        question:
            Question,

        optionId:
            string
    ) {

        setAnswers(
            (current) => ({
                ...current,

                [question.id]: {
                    ...current[
                    question.id
                    ],

                    selectedOptionId:
                        optionId,
                },
            })
        );


        void saveAnswer(
            question,
            {
                selectedOptionId:
                    optionId,
            }
        );

    }


    function selectBoolean(
        question:
            Question,

        value:
            boolean
    ) {

        setAnswers(
            (current) => ({
                ...current,

                [question.id]: {
                    ...current[
                    question.id
                    ],

                    booleanAnswer:
                        value,
                },
            })
        );


        void saveAnswer(
            question,
            {
                booleanAnswer:
                    value,
            }
        );

    }


    // =============================================
    // SUBMIT
    // =============================================

    async function submitQuiz(
        automatic =
            false
    ) {

        if (submitting) {
            return;
        }


        if (
            !automatic
        ) {

            const unansweredRequired =
                data.questions.filter(
                    (question) => {

                        if (
                            !question.is_required
                        ) {
                            return false;
                        }


                        const answer =
                            answers[
                            question.id
                            ];


                        if (
                            question.question_type ===
                            "mcq"
                        ) {
                            return !answer
                                .selectedOptionId;
                        }


                        if (
                            question.question_type ===
                            "true_false"
                        ) {
                            return (
                                answer.booleanAnswer ===
                                null
                            );
                        }


                        return (
                            answer.answerText
                                .trim() ===
                            ""
                        );

                    }
                );


            if (
                unansweredRequired.length >
                0
            ) {

                setError(
                    `You still have ${unansweredRequired.length} required question(s) unanswered.`
                );

                return;
            }

        }


        setSubmitting(true);
        setError(null);


        /*
         * Save any pending text fields before submit.
         */
        for (
            const question
            of data.questions
        ) {

            if (
                question.question_type ===
                "short_answer" ||
                question.question_type ===
                "code"
            ) {

                const saved =
                    await saveAnswer(
                    question,
                    {
                        answerText:
                            answers[
                                question.id
                            ].answerText,
                    }
                );

                if (!saved) {
                    if (automatic) {
                        console.warn(
                            "Quiz timeout submission is continuing with the last saved answer:",
                            question.id
                        );
                        continue;
                    }

                    setError(
                        "One or more answers could not be saved. Please try again."
                    );
                    setSubmitting(false);
                    return;
                }
            }

        }


        const {
            data:
            result,

            error:
            submitError,
        } = await supabase.rpc(
            "submit_quiz_attempt",
            {
                p_attempt_id:
                    data.attempt.id,
            }
        );


        if (submitError) {

            setError(
                automatic
                    ? `Time expired, but the quiz could not be submitted: ${submitError.message}`
                    : submitError.message
            );

            setSubmitting(false);

            return;
        }

        if (
            !result ||
            typeof result !== "object"
        ) {
            setError(
                "The quiz submission response was incomplete. Please try again."
            );
            setSubmitting(false);
            return;
        }


        console.log(
            "Quiz submitted:",
            result
        );


        router.replace(
            `/quizzes/${data.quiz.id}`
        );

        router.refresh();

    }


    function formatTime(
        seconds:
            number
    ) {

        const minutes =
            Math.floor(
                seconds / 60
            );

        const remaining =
            seconds % 60;


        return `${minutes}:${remaining
            .toString()
            .padStart(
                2,
                "0"
            )}`;

    }


    return (
        <div>

            {/* HEADER */}

            <div className="flex flex-col gap-5 border-b border-white/[0.07] pb-7 sm:flex-row sm:items-start sm:justify-between">

                <div>

                    <p className="text-xs font-semibold tracking-[0.18em] text-[#7A5CFF]">
                        ATTEMPT {data.attempt.attempt_number}
                    </p>

                    <h1 className="mt-3 text-3xl font-semibold">
                        {data.quiz.title}
                    </h1>

                    <p className="mt-2 text-sm text-white/30">
                        {data.questions.length} questions
                    </p>

                </div>


                {secondsLeft !==
                    null && (

                        <div
                            className={`rounded-2xl border px-5 py-3 ${secondsLeft <= 60
                                ? "border-red-400/30 bg-red-400/[0.08] text-red-300"
                                : "border-[#00E5FF]/20 bg-[#00E5FF]/5 text-[#00E5FF]"
                                }`}
                        >

                            <p className="text-[10px] font-semibold tracking-wider opacity-60">
                                TIME LEFT
                            </p>

                            <p className="mt-1 font-mono text-xl font-semibold">
                                {formatTime(
                                    secondsLeft
                                )}
                            </p>

                        </div>

                    )}

            </div>

            {timedOut && (
                <div className="mt-5 rounded-2xl border border-amber-300/20 bg-amber-300/[0.06] px-5 py-4 text-sm text-amber-200">
                    Time expired. Submitting the answers that were saved.
                </div>
            )}


            {/* QUESTIONS */}

            <div className="mt-8 space-y-5">

                {data.questions.map(
                    (
                        question,
                        index
                    ) => {

                        const answer =
                            answers[
                            question.id
                            ];


                        return (
                            <section
                                key={
                                    question.id
                                }
                                className="rounded-[26px] border border-white/10 bg-[#0b1020] p-5 sm:p-7"
                            >

                                <div className="flex items-start justify-between gap-5">

                                    <p className="text-xs font-semibold text-[#A99AFF]">
                                        QUESTION {index + 1}
                                    </p>

                                    <span className="text-xs text-white/25">
                                        {question.points} pts
                                    </span>

                                </div>


                                <h2 className="mt-4 text-base font-medium leading-7 sm:text-lg">
                                    {question.question_text}
                                </h2>


                                {/* MCQ */}

                                {question.question_type ===
                                    "mcq" && (

                                        <div className="mt-6 space-y-3">

                                            {question.options.map(
                                                (
                                                    option,
                                                    optionIndex
                                                ) => {

                                                    const selected =
                                                        answer.selectedOptionId ===
                                                        option.id;


                                                    return (
                                                        <button
                                                            key={
                                                                option.id
                                                            }
                                                            type="button"
                                                            onClick={() =>
                                                                selectOption(
                                                                    question,
                                                                    option.id
                                                                )
                                                            }
                                                            className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition ${selected
                                                                ? "border-[#7A5CFF]/50 bg-[#7A5CFF]/10"
                                                                : "border-white/[0.08] bg-white/[0.02] hover:bg-white/[0.04]"
                                                                }`}
                                                        >

                                                            <span
                                                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs ${selected
                                                                    ? "border-[#A99AFF] bg-[#7A5CFF]/20 text-white"
                                                                    : "border-white/10 text-white/30"
                                                                    }`}
                                                            >
                                                                {String.fromCharCode(
                                                                    65 +
                                                                    optionIndex
                                                                )}
                                                            </span>

                                                            <span className="text-sm">
                                                                {option.text}
                                                            </span>

                                                        </button>
                                                    );

                                                }
                                            )}

                                        </div>

                                    )}


                                {/* TRUE / FALSE */}

                                {question.question_type ===
                                    "true_false" && (

                                        <div className="mt-6 grid grid-cols-2 gap-3">

                                            {[true, false].map(
                                                (value) => {

                                                    const selected =
                                                        answer.booleanAnswer ===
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
                                                                    question,
                                                                    value
                                                                )
                                                            }
                                                            className={`rounded-2xl border px-5 py-4 text-sm font-medium transition ${selected
                                                                ? "border-[#C6FF00]/40 bg-[#C6FF00]/10 text-[#C6FF00]"
                                                                : "border-white/10 bg-white/[0.02] text-white/50"
                                                                }`}
                                                        >
                                                            {value
                                                                ? "True"
                                                                : "False"}
                                                        </button>
                                                    );

                                                }
                                            )}

                                        </div>

                                    )}


                                {/* SHORT ANSWER */}

                                {question.question_type ===
                                    "short_answer" && (

                                        <textarea
                                            value={
                                                answer.answerText
                                            }
                                            onChange={(
                                                event
                                            ) =>
                                                updateText(
                                                    question,
                                                    event.target.value
                                                )
                                            }
                                            rows={4}
                                            placeholder="Type your answer..."
                                            className="mt-6 w-full resize-y rounded-2xl border border-white/10 bg-[#050914] px-4 py-3 text-sm outline-none focus:border-[#7A5CFF]/40"
                                        />

                                    )}


                                {/* CODE */}

                                {question.question_type ===
                                    "code" && (

                                        <textarea
                                            value={
                                                answer.answerText
                                            }
                                            onChange={(
                                                event
                                            ) =>
                                                updateText(
                                                    question,
                                                    event.target.value
                                                )
                                            }
                                            rows={10}
                                            spellCheck={false}
                                            placeholder="Write your code here..."
                                            className="mt-6 w-full resize-y rounded-2xl border border-white/10 bg-[#050914] px-4 py-4 font-mono text-sm leading-6 outline-none focus:border-[#00E5FF]/40"
                                        />

                                    )}

                            </section>
                        );

                    }
                )}

            </div>


            {error && (

                <div className="mt-6 rounded-2xl border border-red-400/20 bg-red-400/[0.06] px-5 py-4 text-sm text-red-300">
                    {error}
                </div>

            )}


            {/* SUBMIT */}

            <div className="sticky bottom-4 z-20 mt-8 rounded-2xl border border-white/10 bg-[#070b16]/95 p-4 shadow-2xl backdrop-blur-xl">

                <div className="flex items-center justify-between gap-4">

                    <p className="hidden text-xs text-white/30 sm:block">
                        Your answers save automatically.
                    </p>


                    <button
                        type="button"
                        disabled={
                            submitting
                        }
                        onClick={() =>
                            void submitQuiz()
                        }
                        className="ml-auto w-full rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-6 py-3 text-sm font-semibold text-[#050914] disabled:opacity-50 sm:w-auto"
                    >
                        {submitting
                            ? "Submitting..."
                            : "Submit Quiz"}
                    </button>

                </div>

            </div>

        </div>
    );
}