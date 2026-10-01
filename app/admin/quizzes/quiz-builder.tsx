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


type Lesson = {
    id: string;
    title: string;
    description: string | null;
    unit_number: number | null;
    lesson_number: number | null;
    course: {
        id: string;
        title: string;
        slug: string;
    } | null;
};

type Course = {
    id: string;
    title: string;
    slug: string;
};


type QuizOption = {
    text: string;
    is_correct: boolean;
};


type QuizQuestion = {
    localId: string;

    question_type:
    | "mcq"
    | "true_false"
    | "short_answer"
    | "code";

    question_text: string;

    points: number;

    is_required: boolean;

    options: QuizOption[];

    correct_boolean:
    | boolean
    | null;

    model_answer: string;
};


type InitialQuiz = {
    id: string;
    course_id: string | null;

    lesson_id:
    | string
    | null;

    title: string;

    description:
    | string
    | null;

    time_limit_minutes:
    | number
    | null;

    max_attempts: number;

    pass_percent: number;

    show_results_immediately: boolean;

    show_correct_answers: boolean;

    is_published: boolean;

    questions: Array<{
        id?: string;

        question_type:
        | "mcq"
        | "true_false"
        | "short_answer"
        | "code";

        question_text: string;

        points: number;

        is_required: boolean;

        correct_boolean:
        | boolean
        | null;

        model_answer:
        | string
        | null;

        options: QuizOption[];
    }>;
};


function createQuestion(
    type:
        QuizQuestion["question_type"]
): QuizQuestion {

    return {
        localId:
            crypto.randomUUID(),

        question_type:
            type,

        question_text:
            "",

        points:
            1,

        is_required:
            true,

        options:
            type === "mcq"
                ? [
                    {
                        text: "",
                        is_correct: true,
                    },
                    {
                        text: "",
                        is_correct: false,
                    },
                    {
                        text: "",
                        is_correct: false,
                    },
                    {
                        text: "",
                        is_correct: false,
                    },
                ]
                : [],

        correct_boolean:
            type === "true_false"
                ? true
                : null,

        model_answer:
            "",
    };

}


export default function QuizBuilder({
    courses,
    lessons,
    initialQuiz,
}: {
    courses: Course[];
    lessons: Lesson[];

    initialQuiz?: InitialQuiz;
}) {

    const router =
        useRouter();


    const supabase =
        useMemo(
            () => createClient(),
            []
        );


    const [
        quizId,
        setQuizId,
    ] = useState<
        string | null
    >(
        initialQuiz?.id ??
        null
    );


    const [
        title,
        setTitle,
    ] = useState(
        initialQuiz?.title ??
        ""
    );


    const [
        description,
        setDescription,
    ] = useState(
        initialQuiz?.description ??
        ""
    );


    const [
        lessonId,
        setLessonId,
    ] = useState(
        initialQuiz?.lesson_id ??
        ""
    );

    const [
        courseId,
        setCourseId,
    ] = useState(
        initialQuiz?.course_id ??
        ""
    );


    const [
        timeLimit,
        setTimeLimit,
    ] = useState(
        initialQuiz
            ?.time_limit_minutes
            ?.toString() ??
        ""
    );


    const [
        maxAttempts,
        setMaxAttempts,
    ] = useState(
        initialQuiz
            ?.max_attempts ??
        1
    );


    const [
        passPercent,
        setPassPercent,
    ] = useState(
        initialQuiz
            ?.pass_percent ??
        50
    );


    const [
        showResultsImmediately,
        setShowResultsImmediately,
    ] = useState(
        initialQuiz
            ?.show_results_immediately ??
        true
    );


    const [
        showCorrectAnswers,
        setShowCorrectAnswers,
    ] = useState(
        initialQuiz
            ?.show_correct_answers ??
        true
    );


    const [
        questions,
        setQuestions,
    ] = useState<
        QuizQuestion[]
    >(
        initialQuiz
            ? initialQuiz.questions.map(
                (question) => ({
                    localId:
                        question.id ??
                        crypto.randomUUID(),

                    question_type:
                        question.question_type,

                    question_text:
                        question.question_text,

                    points:
                        Number(
                            question.points
                        ),

                    is_required:
                        question.is_required,

                    options:
                        question.options ??
                        [],

                    correct_boolean:
                        question.correct_boolean,

                    model_answer:
                        question.model_answer ??
                        "",
                })
            )
            : []
    );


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


    const totalPoints =
        questions.reduce(
            (
                total,
                question
            ) =>
                total +
                Number(
                    question.points ||
                    0
                ),
            0
        );


    function addQuestion(
        type:
            QuizQuestion["question_type"]
    ) {

        setQuestions(
            (current) => [
                ...current,
                createQuestion(type),
            ]
        );

    }


    function updateQuestion(
        index: number,
        updates:
            Partial<QuizQuestion>
    ) {

        setQuestions(
            (current) =>
                current.map(
                    (
                        question,
                        questionIndex
                    ) =>
                        questionIndex ===
                            index
                            ? {
                                ...question,
                                ...updates,
                            }
                            : question
                )
        );

    }


    function removeQuestion(
        index: number
    ) {

        setQuestions(
            (current) =>
                current.filter(
                    (
                        _,
                        questionIndex
                    ) =>
                        questionIndex !==
                        index
                )
        );

    }


    function moveQuestion(
        index: number,
        direction:
            -1 | 1
    ) {

        const newIndex =
            index + direction;


        if (
            newIndex < 0 ||
            newIndex >=
            questions.length
        ) {
            return;
        }


        setQuestions(
            (current) => {

                const copy =
                    [...current];

                [
                    copy[index],
                    copy[newIndex],
                ] = [
                        copy[newIndex],
                        copy[index],
                    ];


                return copy;

            }
        );

    }


    function updateOption(
        questionIndex:
            number,

        optionIndex:
            number,

        text:
            string
    ) {

        setQuestions(
            (current) =>
                current.map(
                    (
                        question,
                        index
                    ) => {

                        if (
                            index !==
                            questionIndex
                        ) {
                            return question;
                        }


                        return {
                            ...question,

                            options:
                                question.options.map(
                                    (
                                        option,
                                        currentOptionIndex
                                    ) =>
                                        currentOptionIndex ===
                                            optionIndex
                                            ? {
                                                ...option,
                                                text,
                                            }
                                            : option
                                ),
                        };

                    }
                )
        );

    }


    function markCorrectOption(
        questionIndex:
            number,

        optionIndex:
            number
    ) {

        setQuestions(
            (current) =>
                current.map(
                    (
                        question,
                        index
                    ) => {

                        if (
                            index !==
                            questionIndex
                        ) {
                            return question;
                        }


                        return {
                            ...question,

                            options:
                                question.options.map(
                                    (
                                        option,
                                        currentOptionIndex
                                    ) => ({
                                        ...option,

                                        is_correct:
                                            currentOptionIndex ===
                                            optionIndex,
                                    })
                                ),
                        };

                    }
                )
        );

    }


    async function saveQuiz(
        publish:
            boolean
    ) {

        setError(null);

        if (!courseId) {
            setError("Choose the course this quiz belongs to.");
            return;
        }


        if (
            title.trim() ===
            ""
        ) {
            setError(
                "Quiz title is required."
            );

            return;
        }


        if (
            publish &&
            questions.length === 0
        ) {
            setError(
                "Add at least one question before publishing."
            );

            return;
        }

        const parsedTimeLimit =
            timeLimit.trim() === ""
                ? null
                : Number(timeLimit);

        if (
            parsedTimeLimit !== null &&
            (!Number.isFinite(parsedTimeLimit) ||
                parsedTimeLimit <= 0)
        ) {
            setError(
                "Time limit must be a positive number of minutes."
            );
            return;
        }

        const parsedMaxAttempts =
            Number(maxAttempts);

        if (
            !Number.isInteger(parsedMaxAttempts) ||
            parsedMaxAttempts <= 0
        ) {
            setError(
                "Maximum attempts must be a positive whole number."
            );
            return;
        }

        const parsedPassPercent =
            Number(passPercent);

        if (
            !Number.isFinite(parsedPassPercent) ||
            parsedPassPercent < 0 ||
            parsedPassPercent > 100
        ) {
            setError(
                "Passing percentage must be between 0 and 100."
            );
            return;
        }


        for (
            let index = 0;
            index <
            questions.length;
            index++
        ) {

            const question =
                questions[index];


            if (
                question.question_text
                    .trim() ===
                ""
            ) {

                setError(
                    `Question ${index + 1
                    } needs question text.`
                );

                return;
            }


            if (
                !Number.isFinite(
                    Number(question.points)
                ) ||
                Number(question.points) <= 0
            ) {

                setError(
                    `Question ${index + 1
                    } must have points greater than 0.`
                );

                return;
            }


            if (
                question.question_type ===
                "mcq"
            ) {

                const validOptions =
                    question.options.filter(
                        (option) =>
                            option.text.trim() !==
                            ""
                    );


                if (
                    validOptions.length <
                    2
                ) {

                    setError(
                        `Question ${index + 1
                        } needs at least two options.`
                    );

                    return;
                }


                if (
                    !validOptions.some(
                        (option) =>
                            option.is_correct
                    )
                ) {

                    setError(
                        `Question ${index + 1
                        } needs a correct answer.`
                    );

                    return;
                }

                if (
                    validOptions.filter(
                        (option) =>
                            option.is_correct
                    ).length !== 1
                ) {
                    setError(
                        `Question ${index + 1} must have exactly one correct answer.`
                    );
                    return;
                }

            }

            if (
                question.question_type ===
                "true_false" &&
                typeof question.correct_boolean !==
                    "boolean"
            ) {
                setError(
                    `Question ${index + 1} needs a correct True/False answer.`
                );
                return;
            }

        }


        setSaving(true);


        const payload =
            questions.map(
                (question) => ({

                    question_type:
                        question.question_type,

                    question_text:
                        question.question_text,

                    points:
                        Number(
                            question.points
                        ),

                    is_required:
                        question.is_required,

                    options:
                        question.options,

                    correct_boolean:
                        question.correct_boolean,

                    model_answer:
                        question.model_answer,

                })
            );


        const {
            data,
            error:
            saveError,
        } = await supabase.rpc(
            "save_quiz_builder",
            {
                p_quiz_id:
                    quizId,

                p_lesson_id:
                    lessonId ||
                    null,

                p_title:
                    title,

                p_description:
                    description,

                p_time_limit_minutes:
                    parsedTimeLimit,

                p_max_attempts:
                    parsedMaxAttempts,

                p_pass_percent:
                    parsedPassPercent,

                p_show_results_immediately:
                    showResultsImmediately,

                p_show_correct_answers:
                    showCorrectAnswers,

                p_is_published:
                    publish,

                p_questions:
                    payload,
            }
        );


        if (saveError) {

            console.error(
                saveError
            );


            setError(
                saveError.message
            );


            setSaving(false);

            return;
        }


        if (
            typeof data !==
            "string" ||
            data.trim() === ""
        ) {
            setError(
                "The quiz save response was incomplete. Please try again."
            );
            setSaving(false);
            return;
        }

        const savedId =
            data;

        const { error: courseError } = await supabase
            .from("quizzes")
            .update({ course_id: courseId })
            .eq("id", savedId);

        if (courseError) {
            console.error("Could not assign quiz course:", courseError);
            setError("The quiz was saved, but its course could not be assigned.");
            setSaving(false);
            return;
        }


        setQuizId(
            savedId
        );


        setSaving(false);



        router.push(
            "/admin/quizzes"
        );

        router.refresh();
    }


    return (
        <div className="space-y-8">

            {/* ==============================================
          QUIZ SETTINGS
      ============================================== */}

            <section className="rounded-[28px] border border-white/10 bg-[#0b1020] p-6 sm:p-8">

                <div className="flex flex-col gap-2">

                    <p className="text-xs font-semibold tracking-[0.18em] text-[#7A5CFF]">
                        QUIZ SETTINGS
                    </p>

                    <h2 className="text-xl font-semibold">
                        Quiz information
                    </h2>

                </div>


                <div className="mt-7 grid gap-5 sm:grid-cols-2">

                    <label>
                        <span className="text-xs text-white/45">
                            Course
                        </span>

                        <select
                            value={courseId}
                            onChange={(event) => {
                                setCourseId(event.target.value);
                                setLessonId("");
                            }}
                            className="mt-2 w-full rounded-xl border border-white/10 bg-[#050914] px-4 py-3 text-sm outline-none"
                        >
                            <option value="">Choose a course</option>
                            {courses.map((course) => (
                                <option key={course.id} value={course.id}>
                                    {course.title}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="sm:col-span-2">

                        <span className="text-xs text-white/45">
                            Quiz title
                        </span>

                        <input
                            value={title}
                            onChange={(
                                event
                            ) =>
                                setTitle(
                                    event.target.value
                                )
                            }
                            placeholder="e.g. Unit 1 Quiz"
                            className="mt-2 w-full rounded-xl border border-white/10 bg-[#050914] px-4 py-3 text-sm outline-none transition focus:border-[#7A5CFF]/50"
                        />

                    </label>


                    <label className="sm:col-span-2">

                        <span className="text-xs text-white/45">
                            Description
                        </span>

                        <textarea
                            value={
                                description
                            }
                            onChange={(
                                event
                            ) =>
                                setDescription(
                                    event.target.value
                                )
                            }
                            rows={3}
                            placeholder="What does this quiz cover?"
                            className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-[#050914] px-4 py-3 text-sm outline-none transition focus:border-[#7A5CFF]/50"
                        />

                    </label>


                    <label>

                        <span className="text-xs text-white/45">
                            Related lesson
                        </span>

                        <select
                            value={
                                lessonId
                            }
                            onChange={(
                                event
                            ) =>
                                setLessonId(
                                    event.target.value
                                )
                            }
                            className="mt-2 w-full rounded-xl border border-white/10 bg-[#050914] px-4 py-3 text-sm outline-none"
                        >

                            <option value="">
                                No specific lesson
                            </option>

                            {lessons
                                .filter((lesson) =>
                                    !courseId ||
                                    lesson.course?.slug ===
                                    courses.find((course) => course.id === courseId)?.slug
                                )
                                .map(
                                (lesson) => (

                                    <option
                                        key={
                                            lesson.id
                                        }
                                        value={
                                            lesson.id
                                        }
                                    >
                                        {lesson.course
                                            ? `${lesson.course.title} · `
                                            : ""}
                                        {lesson.title}
                                        {lesson.description
                                            ? ` — ${lesson.description}`
                                            : ""}
                                    </option>

                                )
                            )}

                        </select>

                    </label>


                    <label>

                        <span className="text-xs text-white/45">
                            Time limit
                        </span>

                        <div className="relative mt-2">

                            <input
                                type="number"
                                min="1"
                                value={
                                    timeLimit
                                }
                                onChange={(
                                    event
                                ) =>
                                    setTimeLimit(
                                        event.target.value
                                    )
                                }
                                placeholder="No limit"
                                className="w-full rounded-xl border border-white/10 bg-[#050914] px-4 py-3 pr-16 text-sm outline-none"
                            />

                            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-white/25">
                                min
                            </span>

                        </div>

                    </label>


                    <label>

                        <span className="text-xs text-white/45">
                            Maximum attempts
                        </span>

                        <input
                            type="number"
                            min="1"
                            value={
                                maxAttempts
                            }
                            onChange={(
                                event
                            ) =>
                                setMaxAttempts(
                                    Math.max(
                                        1,
                                        Number(
                                            event.target.value
                                        )
                                    )
                                )
                            }
                            className="mt-2 w-full rounded-xl border border-white/10 bg-[#050914] px-4 py-3 text-sm outline-none"
                        />

                    </label>


                    <label>

                        <span className="text-xs text-white/45">
                            Pass mark
                        </span>

                        <div className="relative mt-2">

                            <input
                                type="number"
                                min="0"
                                max="100"
                                value={
                                    passPercent
                                }
                                onChange={(
                                    event
                                ) =>
                                    setPassPercent(
                                        Math.min(
                                            100,
                                            Math.max(
                                                0,
                                                Number(
                                                    event.target.value
                                                )
                                            )
                                        )
                                    )
                                }
                                className="w-full rounded-xl border border-white/10 bg-[#050914] px-4 py-3 pr-10 text-sm outline-none"
                            />

                            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-white/25">
                                %
                            </span>

                        </div>

                    </label>

                </div>


                <div className="mt-6 space-y-3 border-t border-white/[0.07] pt-6">

                    <label className="flex cursor-pointer items-center justify-between gap-5 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">

                        <div>

                            <p className="text-sm font-medium">
                                Show results immediately
                            </p>

                            <p className="mt-1 text-xs text-white/30">
                                Students see their result after submission.
                            </p>

                        </div>

                        <input
                            type="checkbox"
                            checked={
                                showResultsImmediately
                            }
                            onChange={(
                                event
                            ) =>
                                setShowResultsImmediately(
                                    event.target.checked
                                )
                            }
                            className="h-5 w-5 accent-[#7A5CFF]"
                        />

                    </label>


                    <label className="flex cursor-pointer items-center justify-between gap-5 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">

                        <div>

                            <p className="text-sm font-medium">
                                Show correct answers
                            </p>

                            <p className="mt-1 text-xs text-white/30">
                                Reveal answers when the student&apos;s result is available.
                            </p>

                        </div>

                        <input
                            type="checkbox"
                            checked={
                                showCorrectAnswers
                            }
                            onChange={(
                                event
                            ) =>
                                setShowCorrectAnswers(
                                    event.target.checked
                                )
                            }
                            className="h-5 w-5 accent-[#C6FF00]"
                        />

                    </label>

                </div>

            </section>


            {/* ==============================================
          QUESTION HEADER
      ============================================== */}

            <section>

                <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">

                    <div>

                        <p className="text-xs font-semibold tracking-[0.18em] text-[#00E5FF]">
                            QUESTIONS
                        </p>

                        <h2 className="mt-2 text-2xl font-semibold">
                            Build your quiz
                        </h2>

                        <p className="mt-2 text-sm text-white/30">
                            {questions.length} questions • {totalPoints} points
                        </p>

                    </div>


                    <div className="flex flex-wrap gap-2">

                        <button
                            type="button"
                            onClick={() =>
                                addQuestion(
                                    "mcq"
                                )
                            }
                            className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs font-medium transition hover:bg-white/[0.06]"
                        >
                            + MCQ
                        </button>

                        <button
                            type="button"
                            onClick={() =>
                                addQuestion(
                                    "true_false"
                                )
                            }
                            className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs font-medium transition hover:bg-white/[0.06]"
                        >
                            + True / False
                        </button>

                        <button
                            type="button"
                            onClick={() =>
                                addQuestion(
                                    "short_answer"
                                )
                            }
                            className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs font-medium transition hover:bg-white/[0.06]"
                        >
                            + Short Answer
                        </button>

                        <button
                            type="button"
                            onClick={() =>
                                addQuestion(
                                    "code"
                                )
                            }
                            className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs font-medium transition hover:bg-white/[0.06]"
                        >
                            + Code
                        </button>

                    </div>

                </div>


                {/* QUESTIONS */}

                <div className="mt-6 space-y-4">

                    {questions.map(
                        (
                            question,
                            index
                        ) => (

                            <div
                                key={
                                    question.localId
                                }
                                className="rounded-[26px] border border-white/10 bg-[#0b1020] p-5 sm:p-6"
                            >

                                <div className="flex items-start justify-between gap-4">

                                    <div>

                                        <p className="text-xs font-semibold text-[#A99AFF]">
                                            QUESTION {index + 1}
                                        </p>

                                        <p className="mt-1 text-xs uppercase text-white/25">
                                            {
                                                question.question_type.replace(
                                                    "_",
                                                    " "
                                                )
                                            }
                                        </p>

                                    </div>


                                    <div className="flex gap-1">

                                        <button
                                            type="button"
                                            disabled={
                                                index === 0
                                            }
                                            onClick={() =>
                                                moveQuestion(
                                                    index,
                                                    -1
                                                )
                                            }
                                            className="h-9 w-9 rounded-lg border border-white/10 text-white/40 disabled:opacity-20"
                                        >
                                            ↑
                                        </button>

                                        <button
                                            type="button"
                                            disabled={
                                                index ===
                                                questions.length -
                                                1
                                            }
                                            onClick={() =>
                                                moveQuestion(
                                                    index,
                                                    1
                                                )
                                            }
                                            className="h-9 w-9 rounded-lg border border-white/10 text-white/40 disabled:opacity-20"
                                        >
                                            ↓
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                removeQuestion(
                                                    index
                                                )
                                            }
                                            className="h-9 rounded-lg border border-red-400/15 px-3 text-xs text-red-300"
                                        >
                                            Delete
                                        </button>

                                    </div>

                                </div>


                                <textarea
                                    value={
                                        question.question_text
                                    }
                                    onChange={(
                                        event
                                    ) =>
                                        updateQuestion(
                                            index,
                                            {
                                                question_text:
                                                    event.target.value,
                                            }
                                        )
                                    }
                                    rows={3}
                                    placeholder="Enter the question..."
                                    className="mt-5 w-full resize-none rounded-xl border border-white/10 bg-[#050914] px-4 py-3 text-sm outline-none focus:border-[#7A5CFF]/40"
                                />


                                <div className="mt-4 flex flex-wrap items-center gap-4">

                                    <label>

                                        <span className="text-xs text-white/30">
                                            Points
                                        </span>

                                        <input
                                            type="number"
                                            min="1"
                                            value={
                                                question.points
                                            }
                                            onChange={(
                                                event
                                            ) =>
                                                updateQuestion(
                                                    index,
                                                    {
                                                        points:
                                                            Number(
                                                                event.target.value
                                                            ),
                                                    }
                                                )
                                            }
                                            className="ml-2 w-20 rounded-lg border border-white/10 bg-[#050914] px-3 py-2 text-sm"
                                        />

                                    </label>


                                    <label className="flex items-center gap-2 text-xs text-white/45">

                                        <input
                                            type="checkbox"
                                            checked={
                                                question.is_required
                                            }
                                            onChange={(
                                                event
                                            ) =>
                                                updateQuestion(
                                                    index,
                                                    {
                                                        is_required:
                                                            event.target.checked,
                                                    }
                                                )
                                            }
                                            className="accent-[#7A5CFF]"
                                        />

                                        Required

                                    </label>

                                </div>


                                {/* MCQ */}

                                {question.question_type ===
                                    "mcq" && (

                                        <div className="mt-6 space-y-3">

                                            <p className="text-xs font-medium text-white/35">
                                                Select the correct answer
                                            </p>


                                            {question.options.map(
                                                (
                                                    option,
                                                    optionIndex
                                                ) => (

                                                    <div
                                                        key={
                                                            optionIndex
                                                        }
                                                        className="flex items-center gap-3"
                                                    >

                                                        <input
                                                            type="radio"
                                                            checked={
                                                                option.is_correct
                                                            }
                                                            onChange={() =>
                                                                markCorrectOption(
                                                                    index,
                                                                    optionIndex
                                                                )
                                                            }
                                                            className="accent-[#C6FF00]"
                                                        />


                                                        <input
                                                            value={
                                                                option.text
                                                            }
                                                            onChange={(
                                                                event
                                                            ) =>
                                                                updateOption(
                                                                    index,
                                                                    optionIndex,
                                                                    event.target.value
                                                                )
                                                            }
                                                            placeholder={`Option ${optionIndex +
                                                                1
                                                                }`}
                                                            className="flex-1 rounded-xl border border-white/10 bg-[#050914] px-4 py-3 text-sm outline-none"
                                                        />

                                                    </div>

                                                )
                                            )}

                                        </div>

                                    )}


                                {/* TRUE FALSE */}

                                {question.question_type ===
                                    "true_false" && (

                                        <div className="mt-6">

                                            <p className="text-xs font-medium text-white/35">
                                                Correct answer
                                            </p>


                                            <div className="mt-3 flex gap-3">

                                                {[
                                                    true,
                                                    false,
                                                ].map(
                                                    (value) => (

                                                        <button
                                                            key={
                                                                String(
                                                                    value
                                                                )
                                                            }
                                                            type="button"
                                                            onClick={() =>
                                                                updateQuestion(
                                                                    index,
                                                                    {
                                                                        correct_boolean:
                                                                            value,
                                                                    }
                                                                )
                                                            }
                                                            className={`rounded-xl border px-5 py-2.5 text-sm ${question.correct_boolean ===
                                                                value
                                                                ? "border-[#C6FF00]/30 bg-[#C6FF00]/10 text-[#C6FF00]"
                                                                : "border-white/10 bg-white/[0.02] text-white/40"
                                                                }`}
                                                        >
                                                            {value
                                                                ? "True"
                                                                : "False"}
                                                        </button>

                                                    )
                                                )}

                                            </div>

                                        </div>

                                    )}


                                {/* TEXT / CODE MODEL ANSWER */}

                                {(
                                    question.question_type ===
                                    "short_answer" ||
                                    question.question_type ===
                                    "code"
                                ) && (

                                        <div className="mt-6">

                                            <label>

                                                <span className="text-xs font-medium text-white/35">
                                                    Model answer
                                                </span>

                                                <textarea
                                                    value={
                                                        question.model_answer
                                                    }
                                                    onChange={(
                                                        event
                                                    ) =>
                                                        updateQuestion(
                                                            index,
                                                            {
                                                                model_answer:
                                                                    event.target.value,
                                                            }
                                                        )
                                                    }
                                                    rows={
                                                        question.question_type ===
                                                            "code"
                                                            ? 6
                                                            : 3
                                                    }
                                                    placeholder={
                                                        question.question_type ===
                                                            "code"
                                                            ? "Enter expected/reference code..."
                                                            : "Enter the expected answer..."
                                                    }
                                                    className={`mt-2 w-full resize-y rounded-xl border border-white/10 bg-[#050914] px-4 py-3 text-sm outline-none ${question.question_type ===
                                                        "code"
                                                        ? "font-mono"
                                                        : ""
                                                        }`}
                                                />

                                            </label>

                                        </div>

                                    )}

                            </div>

                        )
                    )}


                    {questions.length ===
                        0 && (

                            <div className="rounded-[28px] border border-dashed border-white/10 p-12 text-center">

                                <p className="text-lg font-medium">
                                    No questions yet
                                </p>

                                <p className="mt-2 text-sm text-white/30">
                                    Choose a question type above to start building.
                                </p>

                            </div>

                        )}

                </div>

            </section>


            {/* ==============================================
          ERROR
      ============================================== */}

            {error && (

                <div className="rounded-2xl border border-red-400/20 bg-red-400/[0.06] px-5 py-4 text-sm text-red-300">
                    {error}
                </div>

            )}


            {/* ==============================================
          SAVE
      ============================================== */}

            <div className="sticky bottom-4 z-20 flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#070b16]/95 p-4 shadow-2xl backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">

                <div className="text-xs text-white/30">
                    {questions.length} questions • {totalPoints} total points
                </div>


                <div className="flex gap-3">

                    <button
                        type="button"
                        disabled={saving}
                        onClick={() =>
                            void saveQuiz(
                                false
                            )
                        }
                        className="flex-1 rounded-xl border border-white/10 px-5 py-3 text-sm font-medium text-white/60 disabled:opacity-50 sm:flex-none"
                    >
                        {saving
                            ? "Saving..."
                            : "Save Draft"}
                    </button>


                    <button
                        type="button"
                        disabled={saving}
                        onClick={() =>
                            void saveQuiz(
                                true
                            )
                        }
                        className="flex-1 rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-5 py-3 text-sm font-semibold text-[#050914] disabled:opacity-50 sm:flex-none"
                    >
                        {saving
                            ? "Saving..."
                            : "Publish Quiz"}
                    </button>

                </div>

            </div>

        </div>
    );
}