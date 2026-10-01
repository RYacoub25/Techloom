"use client";

import { useMemo, useRef, useState } from "react";
import Papa from "papaparse";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

type InitialHomeworkBuilder = {
    id: string;
    lesson_id: string;
    title: string;
    instructions: string | null;
    due_at: string | null;
    is_published: boolean;

    questions: Array<{
        id: string;
        type: QuestionType;
        text: string;
        points: number;
        required: boolean;

        options: Array<{
            id: string;
            text: string;
        }>;

        correctOptionIndex:
        | number
        | null;

        trueFalseAnswer:
        | "true"
        | "false"
        | null;

        modelAnswer:
        | string
        | null;
    }>;
};
type QuestionType =
    | "mcq"
    | "true_false"
    | "short_answer"
    | "long_answer"
    | "code"
    | "file";

type Option = {
    id: string;
    text: string;
};

type BuilderQuestion = {
    id: string;
    type: QuestionType;
    text: string;
    points: number;
    required: boolean;

    options: Option[];
    correctOptionIndex: number | null;

    trueFalseAnswer: "true" | "false";

    modelAnswer: string;
};

type Homework = {
    id: string;
    title: string;
    instructions: string | null;
    homework_type: "text" | "code" | "file" | "mixed";
    max_score: number;
    due_at: string | null;
    is_published: boolean;
};
type CsvRow = {
    type?: string;
    question?: string;
    points?: string;
    required?: string;

    option_a?: string;
    option_b?: string;
    option_c?: string;
    option_d?: string;

    correct_answer?: string;
    model_answer?: string;
};

type ParsedCsvQuestion = {
    rowNumber: number;
    question: BuilderQuestion | null;
    errors: string[];
    warnings: string[];
};

const questionTypeLabels: Record<QuestionType, string> = {
    mcq: "Multiple Choice",
    true_false: "True / False",
    short_answer: "Short Answer",
    long_answer: "Long Answer",
    code: "Code",
    file: "File Upload",
};

const questionTypeDescriptions: Record<QuestionType, string> = {
    mcq: "Students choose one correct answer.",
    true_false: "Quick automatically graded question.",
    short_answer: "A short written response.",
    long_answer: "A detailed written explanation.",
    code: "Student writes or pastes code.",
    file: "Student uploads their work.",
};
function toDateTimeLocal(
    value: string | null
) {
    if (!value) {
        return "";
    }

    const date = new Date(value);

    const offset =
        date.getTimezoneOffset();

    const localDate = new Date(
        date.getTime() -
        offset * 60 * 1000
    );

    return localDate
        .toISOString()
        .slice(0, 16);
}
function newId() {
    return crypto.randomUUID();
}

function createQuestion(type: QuestionType): BuilderQuestion {
    return {
        id: newId(),
        type,
        text: "",
        points: 1,
        required: true,

        options:
            type === "mcq"
                ? [
                    { id: newId(), text: "" },
                    { id: newId(), text: "" },
                    { id: newId(), text: "" },
                    { id: newId(), text: "" },
                ]
                : [],

        correctOptionIndex: type === "mcq" ? 0 : null,

        trueFalseAnswer: "true",

        modelAnswer: "",
    };
}

function normalizeQuestionType(
    value: string
): QuestionType | null {
    const normalized = value
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "_")
        .replace(/-/g, "_");

    const aliases: Record<string, QuestionType> = {
        mcq: "mcq",
        multiple_choice: "mcq",
        multiplechoice: "mcq",

        true_false: "true_false",
        truefalse: "true_false",
        tf: "true_false",

        short_answer: "short_answer",
        shortanswer: "short_answer",
        short: "short_answer",

        long_answer: "long_answer",
        longanswer: "long_answer",
        long: "long_answer",

        code: "code",

        file: "file",
        file_upload: "file",
        fileupload: "file",
    };

    return aliases[normalized] ?? null;
}

function parseBoolean(
    value: string | undefined,
    fallback = true
) {
    if (!value?.trim()) {
        return fallback;
    }

    const normalized =
        value.trim().toLowerCase();

    return ![
        "false",
        "no",
        "0",
        "n",
    ].includes(normalized);
}

function parseCsvQuestion(
    row: CsvRow,
    index: number
): ParsedCsvQuestion {
    const errors: string[] = [];
    const warnings: string[] = [];

    const rowNumber = index + 2;

    const typeValue =
        row.type?.trim() ?? "";

    const questionText =
        row.question?.trim() ?? "";

    const questionType =
        normalizeQuestionType(typeValue);

    if (!questionType) {
        errors.push(
            `Unknown question type "${typeValue || "blank"}".`
        );
    }

    if (!questionText) {
        errors.push(
            "Question text is required."
        );
    }

    const parsedPoints = Number(
        row.points?.trim() || "1"
    );

    if (
        !Number.isFinite(parsedPoints) ||
        parsedPoints <= 0
    ) {
        errors.push(
            "Points must be greater than 0."
        );
    }

    if (
        errors.length > 0 ||
        !questionType
    ) {
        return {
            rowNumber,
            question: null,
            errors,
            warnings,
        };
    }

    const question =
        createQuestion(questionType);

    question.text = questionText;
    question.points = parsedPoints;
    question.required =
        parseBoolean(row.required, true);

    // -------------------------------------
    // MCQ
    // -------------------------------------

    if (questionType === "mcq") {
        const rawOptions = [
            row.option_a,
            row.option_b,
            row.option_c,
            row.option_d,
        ];

        const options = rawOptions
            .map((option) =>
                option?.trim() ?? ""
            )
            .filter(Boolean);

        if (options.length < 2) {
            errors.push(
                "MCQ requires at least 2 answer options."
            );
        }

        question.options =
            options.map((text) => ({
                id: newId(),
                text,
            }));

        const correct =
            row.correct_answer
                ?.trim()
                .toUpperCase() ?? "";

        const correctIndex =
            ["A", "B", "C", "D"].indexOf(
                correct
            );

        if (correctIndex === -1) {
            errors.push(
                "MCQ correct_answer must be A, B, C, or D."
            );
        } else if (
            correctIndex >= options.length
        ) {
            errors.push(
                `Correct answer ${correct} does not have a matching option.`
            );
        } else {
            question.correctOptionIndex =
                correctIndex;
        }
    }

    // -------------------------------------
    // TRUE / FALSE
    // -------------------------------------

    if (
        questionType === "true_false"
    ) {
        const answer =
            row.correct_answer
                ?.trim()
                .toLowerCase() ?? "";

        if (
            answer !== "true" &&
            answer !== "false"
        ) {
            errors.push(
                'True/False correct_answer must be "true" or "false".'
            );
        } else {
            question.trueFalseAnswer =
                answer;
        }
    }

    // -------------------------------------
    // SHORT ANSWER
    // -------------------------------------

    if (
        questionType === "short_answer"
    ) {
        question.modelAnswer =
            row.model_answer?.trim() ?? "";

        if (!question.modelAnswer) {
            warnings.push(
                "No model answer was provided."
            );
        }
    }

    return {
        rowNumber,
        question:
            errors.length === 0
                ? question
                : null,
        errors,
        warnings,
    };
}

export default function HomeworkManager({
    lessonId,
    initialHomeworks,
    initialBuilder = null,
}: {
    lessonId: string;
    initialHomeworks: Homework[];

    initialBuilder?:
    | InitialHomeworkBuilder
    | null;
}) {
    const supabase = createClient();
    const router = useRouter();

    const isEditing =
        Boolean(initialBuilder);
    const [title, setTitle] =
        useState(
            initialBuilder?.title ?? ""
        );

    const [instructions, setInstructions] =
        useState(
            initialBuilder?.instructions ?? ""
        );

    const [dueAt, setDueAt] =
        useState(
            toDateTimeLocal(
                initialBuilder?.due_at ?? null
            )
        );

    const [questions, setQuestions] =
        useState<BuilderQuestion[]>(() => {
            if (!initialBuilder) {
                return [];
            }

            return initialBuilder.questions.map(
                (question) => ({
                    id:
                        question.id ||
                        newId(),

                    type: question.type,

                    text:
                        question.text ?? "",

                    points:
                        question.points ?? 1,

                    required:
                        question.required ??
                        true,

                    options:
                        question.options.map(
                            (option) => ({
                                id:
                                    option.id ||
                                    newId(),

                                text:
                                    option.text,
                            })
                        ),

                    correctOptionIndex:
                        question.correctOptionIndex ??
                        null,

                    trueFalseAnswer:
                        question.trueFalseAnswer ??
                        "true",

                    modelAnswer:
                        question.modelAnswer ??
                        "",
                })
            );
        });

    const [showQuestionTypes, setShowQuestionTypes] =
        useState(false);

    const totalPoints = useMemo(
        () =>
            questions.reduce(
                (total, question) =>
                    total + Number(question.points || 0),
                0
            ),
        [questions]
    );
    const csvInputRef =
        useRef<HTMLInputElement>(null);

    const [showCsvImport, setShowCsvImport] =
        useState(false);

    const [csvFileName, setCsvFileName] =
        useState("");

    const [csvResults, setCsvResults] =
        useState<ParsedCsvQuestion[]>([]);

    const [csvParsing, setCsvParsing] =
        useState(false);
    const validCsvQuestions =
        csvResults.filter(
            (result) =>
                result.question !== null
        );

    const invalidCsvQuestions =
        csvResults.filter(
            (result) =>
                result.errors.length > 0
        );
    const [saving, setSaving] =
        useState(false);

    const [saveError, setSaveError] =
        useState("");

    const [saveSuccess, setSaveSuccess] =
        useState("");

    const [deletingHomeworkId, setDeletingHomeworkId] =
        useState<string | null>(null);

    const [deleteError, setDeleteError] =
        useState("");

    async function deleteHomework(homework: Homework) {
        if (
            !window.confirm(
                `Delete "${homework.title}"? This permanently removes its questions, submissions, and answers.`
            )
        ) {
            return;
        }

        setDeleteError("");
        setDeletingHomeworkId(homework.id);

        const { error } = await supabase.rpc(
            "delete_homework",
            {
                p_homework_id: homework.id,
            }
        );

        setDeletingHomeworkId(null);

        if (error) {
            console.error("Could not delete homework:", {
                code: error.code,
                message: error.message,
                details: error.details,
                hint: error.hint,
            });
            setDeleteError(error.message);
            return;
        }

        router.refresh();
    }

    function updateQuestion(
        questionId: string,
        updates: Partial<BuilderQuestion>
    ) {
        setQuestions((current) =>
            current.map((question) =>
                question.id === questionId
                    ? {
                        ...question,
                        ...updates,
                    }
                    : question
            )
        );
    }

    function changeQuestionType(
        questionId: string,
        type: QuestionType
    ) {
        setQuestions((current) =>
            current.map((question) => {
                if (question.id !== questionId) {
                    return question;
                }

                const fresh = createQuestion(type);

                return {
                    ...fresh,
                    id: question.id,
                    text: question.text,
                    points: question.points,
                    required: question.required,
                };
            })
        );
    }

    function addQuestion(type: QuestionType) {
        setQuestions((current) => [
            ...current,
            createQuestion(type),
        ]);

        setShowQuestionTypes(false);
    }

    function removeQuestion(questionId: string) {
        setQuestions((current) =>
            current.filter(
                (question) => question.id !== questionId
            )
        );
    }

    function moveQuestion(
        index: number,
        direction: "up" | "down"
    ) {
        const nextIndex =
            direction === "up"
                ? index - 1
                : index + 1;

        if (
            nextIndex < 0 ||
            nextIndex >= questions.length
        ) {
            return;
        }

        const updated = [...questions];

        [updated[index], updated[nextIndex]] = [
            updated[nextIndex],
            updated[index],
        ];

        setQuestions(updated);
    }

    function updateOption(
        questionId: string,
        optionId: string,
        text: string
    ) {
        setQuestions((current) =>
            current.map((question) => {
                if (question.id !== questionId) {
                    return question;
                }

                return {
                    ...question,

                    options: question.options.map(
                        (option) =>
                            option.id === optionId
                                ? {
                                    ...option,
                                    text,
                                }
                                : option
                    ),
                };
            })
        );
    }

    function addOption(questionId: string) {
        setQuestions((current) =>
            current.map((question) =>
                question.id === questionId
                    ? {
                        ...question,

                        options: [
                            ...question.options,
                            {
                                id: newId(),
                                text: "",
                            },
                        ],
                    }
                    : question
            )
        );
    }

    function removeOption(
        questionId: string,
        optionIndex: number
    ) {
        setQuestions((current) =>
            current.map((question) => {
                if (question.id !== questionId) {
                    return question;
                }

                const updatedOptions =
                    question.options.filter(
                        (_, index) =>
                            index !== optionIndex
                    );

                let correctOptionIndex =
                    question.correctOptionIndex;

                if (
                    correctOptionIndex === optionIndex
                ) {
                    correctOptionIndex = null;
                } else if (
                    correctOptionIndex !== null &&
                    correctOptionIndex > optionIndex
                ) {
                    correctOptionIndex -= 1;
                }

                return {
                    ...question,
                    options: updatedOptions,
                    correctOptionIndex,
                };
            })
        );
    }

    async function saveHomework(
        publish: boolean
    ) {
        setSaveError("");
        setSaveSuccess("");

        if (!title.trim()) {
            setSaveError(
                "Homework title is required."
            );
            return;
        }

        if (dueAt) {
            const dueDate =
                new Date(dueAt);

            if (
                Number.isNaN(
                    dueDate.getTime()
                )
            ) {
                setSaveError(
                    "Due date must be a valid date and time."
                );
                return;
            }
        }

        for (
            let index = 0;
            index < questions.length;
            index++
        ) {
            const question =
                questions[index];

            if (
                !Number.isFinite(
                    question.points
                ) ||
                question.points <= 0
            ) {
                setSaveError(
                    `Question ${index + 1} must have a valid positive point value.`
                );
                return;
            }
        }

        if (
            publish &&
            questions.length === 0
        ) {
            setSaveError(
                "Add at least one question before publishing."
            );
            return;
        }

        if (publish) {
            for (
                let index = 0;
                index < questions.length;
                index++
            ) {
                const question =
                    questions[index];

                if (!question.text.trim()) {
                    setSaveError(
                        `Question ${index + 1
                        } has no question text.`
                    );
                    return;
                }

                if (
                    question.type === "mcq"
                ) {
                    const validOptions =
                        question.options.filter(
                            (option) =>
                                option.text.trim()
                        );

                    if (
                        validOptions.length < 2
                    ) {
                        setSaveError(
                            `Question ${index + 1
                            } needs at least 2 options.`
                        );
                        return;
                    }

                    if (
                        question.correctOptionIndex ===
                        null
                    ) {
                        setSaveError(
                            `Choose the correct answer for Question ${index + 1
                            }.`
                        );
                        return;
                    }
                }

                if (question.type === "file") {
                    setSaveError(
                        `Question ${index + 1} uses file upload, which is not available yet. Save this as a draft or choose another question type before publishing.`
                    );
                    return;
                }
            }
        }

        const totalQuestionPoints =
            questions.reduce(
                (total, question) =>
                    total + Number(question.points),
                0
            );

        if (
            questions.length > 0 &&
            (!Number.isFinite(
                totalQuestionPoints
            ) ||
                totalQuestionPoints <= 0)
        ) {
            setSaveError(
                "Homework must have a valid positive total score."
            );
            return;
        }

        setSaving(true);

        const questionPayload =
            questions.map((question) => ({
                type:
                    question.type,

                text:
                    question.text.trim(),

                points:
                    question.points,

                required:
                    question.required,

                options:
                    question.options.map(
                        (option) => ({
                            text:
                                option.text.trim(),
                        })
                    ),

                correctOptionIndex:
                    question.correctOptionIndex,

                trueFalseAnswer:
                    question.trueFalseAnswer,

                modelAnswer:
                    question.modelAnswer.trim(),
            }));


        const { error } = await supabase.rpc(
            "save_homework_builder",
            {
                p_homework_id:
                    initialBuilder?.id ??
                    null,

                p_lesson_id:
                    lessonId,

                p_title:
                    title.trim(),

                p_instructions:
                    instructions.trim() ||
                    null,

                p_due_at:
                    dueAt
                        ? new Date(
                            dueAt
                        ).toISOString()
                        : null,

                p_publish:
                    publish,

                p_questions:
                    questionPayload,
            }
        );

        setSaving(false);

        if (error) {
            setSaveError(
                error.message
            );
            return;
        }

        setSaveSuccess(
            publish
                ? "Homework published successfully."
                : "Draft saved successfully."
        );

        router.push(
            `/admin/lessons/${lessonId}/homework`
        );

        router.refresh();
    }
    function resetCsvImport() {
        setCsvFileName("");
        setCsvResults([]);

        if (csvInputRef.current) {
            csvInputRef.current.value = "";
        }
    }

    function closeCsvImport() {
        setShowCsvImport(false);
        resetCsvImport();
    }

    function handleCsvFile(
        file: File | undefined
    ) {
        if (!file) {
            return;
        }

        if (
            !file.name
                .toLowerCase()
                .endsWith(".csv")
        ) {
            window.alert(
                "Please choose a CSV file."
            );
            return;
        }

        setCsvParsing(true);
        setCsvFileName(file.name);

        Papa.parse<CsvRow>(file, {
            header: true,
            skipEmptyLines: true,
            transformHeader: (header) =>
                header
                    .trim()
                    .toLowerCase()
                    .replace(/\s+/g, "_"),

            complete: (result) => {
                const parsed =
                    result.data.map(
                        (row, index) =>
                            parseCsvQuestion(
                                row,
                                index
                            )
                    );

                setCsvResults(parsed);
                setCsvParsing(false);
            },

            error: (error) => {
                console.error(
                    "CSV parse error:",
                    error
                );

                setCsvParsing(false);

                window.alert(
                    "Could not read the CSV file."
                );
            },
        });
    }

    function importCsvQuestions() {
        const imported =
            validCsvQuestions
                .map(
                    (result) =>
                        result.question
                )
                .filter(
                    (
                        question
                    ): question is BuilderQuestion =>
                        question !== null
                );

        if (imported.length === 0) {
            return;
        }

        setQuestions((current) => [
            ...current,
            ...imported,
        ]);

        closeCsvImport();
    }

    function downloadCsvTemplate() {
        const csv = [
            [
                "type",
                "question",
                "points",
                "required",
                "option_a",
                "option_b",
                "option_c",
                "option_d",
                "correct_answer",
                "model_answer",
            ],
            [
                "mcq",
                "What does AI stand for?",
                "1",
                "true",
                "Artificial Intelligence",
                "Automated Information",
                "Artificial Internet",
                "Advanced Interface",
                "A",
                "",
            ],
            [
                "true_false",
                "Machine learning is part of AI.",
                "1",
                "true",
                "",
                "",
                "",
                "",
                "true",
                "",
            ],
            [
                "short_answer",
                "What is machine learning?",
                "2",
                "true",
                "",
                "",
                "",
                "",
                "",
                "Machine learning learns patterns from data.",
            ],
            [
                "long_answer",
                "Explain the relationship between AI and machine learning.",
                "4",
                "true",
                "",
                "",
                "",
                "",
                "",
                "",
            ],
            [
                "code",
                "Write a Python function that returns the larger of two numbers.",
                "5",
                "true",
                "",
                "",
                "",
                "",
                "",
                "",
            ],
            [
                "file",
                "Upload your completed activity sheet.",
                "3",
                "true",
                "",
                "",
                "",
                "",
                "",
                "",
            ],
        ];

        const csvText =
            Papa.unparse(csv);

        const blob = new Blob(
            [csvText],
            {
                type:
                    "text/csv;charset=utf-8;",
            }
        );

        const url =
            URL.createObjectURL(blob);

        const link =
            document.createElement("a");

        link.href = url;
        link.download =
            "techloom-homework-template.csv";

        document.body.appendChild(
            link
        );

        link.click();
        link.remove();

        URL.revokeObjectURL(url);
    }
    return (
        <div className="mt-10 space-y-12">

            {/* =====================================================
          ASSIGNMENT HEADER
      ===================================================== */}

            <section className="overflow-hidden rounded-[32px] border border-white/10 bg-[#0b1020]">

                <div className="border-b border-white/10 bg-gradient-to-r from-[#7A5CFF]/10 via-[#00E5FF]/5 to-transparent p-7 sm:p-9">

                    <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">

                        <div>
                            <p className="text-xs font-semibold tracking-[0.2em] text-[#C6FF00]">
                                HOMEWORK BUILDER
                            </p>

                            <h2 className="mt-2 text-3xl font-semibold">
                                Create assignment
                            </h2>

                            <p className="mt-2 text-sm text-white/40">
                                Add multiple question types and build the
                                whole assignment in one place.
                            </p>
                        </div>

                        <div className="rounded-2xl border border-[#00E5FF]/15 bg-[#00E5FF]/5 px-6 py-4 text-right">
                            <p className="text-xs text-white/35">
                                TOTAL SCORE
                            </p>

                            <p className="mt-1 text-3xl font-semibold text-[#00E5FF]">
                                {totalPoints}
                            </p>

                            <p className="text-xs text-white/30">
                                points
                            </p>
                        </div>

                    </div>
                </div>

                {/* Assignment details */}

                <div className="grid gap-6 p-7 sm:p-9 lg:grid-cols-2">

                    <div className="lg:col-span-2">
                        <label className="mb-2 block text-sm font-medium text-white/60">
                            Homework title
                        </label>

                        <input
                            value={title}
                            onChange={(event) =>
                                setTitle(event.target.value)
                            }
                            placeholder="Unit 1 Lesson 2 Homework"
                            className="h-13 w-full rounded-2xl border border-white/10 bg-[#050914] px-5 py-3 outline-none transition placeholder:text-white/20 focus:border-[#00E5FF]/50"
                        />
                    </div>

                    <div className="lg:col-span-2">
                        <label className="mb-2 block text-sm font-medium text-white/60">
                            General instructions
                        </label>

                        <textarea
                            rows={4}
                            value={instructions}
                            onChange={(event) =>
                                setInstructions(event.target.value)
                            }
                            placeholder="Answer all questions. Read each question carefully before submitting..."
                            className="w-full resize-none rounded-2xl border border-white/10 bg-[#050914] p-5 outline-none transition placeholder:text-white/20 focus:border-[#7A5CFF]/50"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-white/60">
                            Due date
                        </label>

                        <input
                            type="datetime-local"
                            value={dueAt}
                            onChange={(event) =>
                                setDueAt(event.target.value)
                            }
                            className="h-13 w-full rounded-2xl border border-white/10 bg-[#050914] px-5 py-3 outline-none"
                        />
                    </div>

                    <div className="flex items-end">
                        <div className="w-full rounded-2xl border border-white/10 bg-white/[0.025] px-5 py-3">
                            <p className="text-xs text-white/30">
                                QUESTIONS
                            </p>

                            <p className="mt-1 text-xl font-semibold">
                                {questions.length}
                            </p>
                        </div>
                    </div>

                </div>
            </section>

            {/* =====================================================
          QUESTIONS
      ===================================================== */}

            <section>

                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.2em] text-[#7A5CFF]">
                            QUESTIONS
                        </p>

                        <h2 className="mt-2 text-2xl font-semibold">
                            Build your homework
                        </h2>
                    </div>

                    <p className="hidden text-sm text-white/30 sm:block">
                        {questions.length} questions • {totalPoints} points
                    </p>
                </div>

                <div className="space-y-6">

                    {questions.map((question, index) => {

                        const isAutoGraded =
                            question.type === "mcq" ||
                            question.type === "true_false";

                        return (
                            <article
                                key={question.id}
                                className="overflow-hidden rounded-[28px] border border-white/10 bg-[#0b1020]"
                            >

                                {/* Question header */}

                                <div className="flex flex-col gap-4 border-b border-white/10 bg-white/[0.02] p-5 sm:flex-row sm:items-center sm:justify-between">

                                    <div className="flex items-center gap-4">

                                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#7A5CFF]/10 text-sm font-bold text-[#A99AFF]">
                                            Q{index + 1}
                                        </div>

                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">

                                                <p className="font-semibold">
                                                    Question {index + 1}
                                                </p>

                                                {isAutoGraded ? (
                                                    <span className="rounded-full bg-[#C6FF00]/10 px-3 py-1 text-[10px] font-semibold text-[#C6FF00]">
                                                        AUTO GRADED
                                                    </span>
                                                ) : (
                                                    <span className="rounded-full bg-[#00E5FF]/10 px-3 py-1 text-[10px] font-semibold text-[#00E5FF]">
                                                        HAKIM GRADES
                                                    </span>
                                                )}

                                            </div>

                                            <p className="mt-1 text-xs text-white/30">
                                                {questionTypeLabels[question.type]}
                                            </p>
                                        </div>

                                    </div>

                                    <div className="flex items-center gap-2">

                                        <button
                                            type="button"
                                            disabled={index === 0}
                                            onClick={() =>
                                                moveQuestion(index, "up")
                                            }
                                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 text-white/40 transition hover:text-white disabled:opacity-20"
                                        >
                                            ↑
                                        </button>

                                        <button
                                            type="button"
                                            disabled={
                                                index === questions.length - 1
                                            }
                                            onClick={() =>
                                                moveQuestion(index, "down")
                                            }
                                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 text-white/40 transition hover:text-white disabled:opacity-20"
                                        >
                                            ↓
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                removeQuestion(question.id)
                                            }
                                            className="rounded-xl border border-red-400/15 bg-red-400/5 px-3 py-2 text-xs text-red-300 transition hover:bg-red-400/10"
                                        >
                                            Delete
                                        </button>

                                    </div>

                                </div>

                                {/* Question body */}

                                <div className="space-y-6 p-6 sm:p-7">

                                    <div className="grid gap-5 sm:grid-cols-[1fr_120px]">

                                        <div>
                                            <label className="mb-2 block text-sm text-white/50">
                                                Question type
                                            </label>

                                            <select
                                                value={question.type}
                                                onChange={(event) =>
                                                    changeQuestionType(
                                                        question.id,
                                                        event.target.value as QuestionType
                                                    )
                                                }
                                                className="h-12 w-full rounded-xl border border-white/10 bg-[#050914] px-4 outline-none"
                                            >
                                                <option value="mcq">
                                                    Multiple Choice
                                                </option>

                                                <option value="true_false">
                                                    True / False
                                                </option>

                                                <option value="short_answer">
                                                    Short Answer
                                                </option>

                                                <option value="long_answer">
                                                    Long Answer
                                                </option>

                                                <option value="code">
                                                    Code
                                                </option>

                                                <option value="file">
                                                    File Upload
                                                </option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm text-white/50">
                                                Points
                                            </label>

                                            <input
                                                type="number"
                                                min="1"
                                                value={question.points}
                                                onChange={(event) =>
                                                    updateQuestion(
                                                        question.id,
                                                        {
                                                            points: Math.max(
                                                                1,
                                                                Number(event.target.value)
                                                            ),
                                                        }
                                                    )
                                                }
                                                className="h-12 w-full rounded-xl border border-white/10 bg-[#050914] px-4 outline-none"
                                            />
                                        </div>

                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm text-white/50">
                                            Question
                                        </label>

                                        <textarea
                                            rows={3}
                                            value={question.text}
                                            onChange={(event) =>
                                                updateQuestion(
                                                    question.id,
                                                    {
                                                        text:
                                                            event.target.value,
                                                    }
                                                )
                                            }
                                            placeholder="Write the question here..."
                                            className="w-full resize-y rounded-2xl border border-white/10 bg-[#050914] p-4 outline-none placeholder:text-white/20 focus:border-[#00E5FF]/40"
                                        />
                                    </div>

                                    {/* ======================================
                      MCQ
                  ====================================== */}

                                    {question.type === "mcq" && (
                                        <div>
                                            <div className="mb-3 flex items-center justify-between">
                                                <div>
                                                    <p className="text-sm font-medium">
                                                        Answer choices
                                                    </p>

                                                    <p className="mt-1 text-xs text-white/30">
                                                        Select the circle beside the correct answer.
                                                    </p>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        addOption(question.id)
                                                    }
                                                    className="text-xs font-medium text-[#00E5FF]"
                                                >
                                                    + Add option
                                                </button>
                                            </div>

                                            <div className="space-y-3">

                                                {question.options.map(
                                                    (option, optionIndex) => (
                                                        <div
                                                            key={option.id}
                                                            className={`flex items-center gap-3 rounded-2xl border p-3 transition ${question.correctOptionIndex ===
                                                                optionIndex
                                                                ? "border-[#C6FF00]/30 bg-[#C6FF00]/5"
                                                                : "border-white/10 bg-[#050914]"
                                                                }`}
                                                        >
                                                            <input
                                                                type="radio"
                                                                name={`correct-${question.id}`}
                                                                checked={
                                                                    question.correctOptionIndex ===
                                                                    optionIndex
                                                                }
                                                                onChange={() =>
                                                                    updateQuestion(
                                                                        question.id,
                                                                        {
                                                                            correctOptionIndex:
                                                                                optionIndex,
                                                                        }
                                                                    )
                                                                }
                                                                className="h-4 w-4"
                                                            />

                                                            <span className="w-5 text-xs font-semibold text-white/30">
                                                                {String.fromCharCode(
                                                                    65 + optionIndex
                                                                )}
                                                            </span>

                                                            <input
                                                                value={option.text}
                                                                onChange={(event) =>
                                                                    updateOption(
                                                                        question.id,
                                                                        option.id,
                                                                        event.target.value
                                                                    )
                                                                }
                                                                placeholder={`Option ${String.fromCharCode(
                                                                    65 + optionIndex
                                                                )}`}
                                                                className="h-10 flex-1 bg-transparent px-2 text-sm outline-none placeholder:text-white/20"
                                                            />

                                                            {question.options.length >
                                                                2 && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            removeOption(
                                                                                question.id,
                                                                                optionIndex
                                                                            )
                                                                        }
                                                                        className="text-xs text-red-300/60 hover:text-red-300"
                                                                    >
                                                                        Remove
                                                                    </button>
                                                                )}

                                                        </div>
                                                    )
                                                )}

                                            </div>
                                        </div>
                                    )}

                                    {/* ======================================
                      TRUE / FALSE
                  ====================================== */}

                                    {question.type ===
                                        "true_false" && (
                                            <div>
                                                <p className="mb-3 text-sm font-medium">
                                                    Correct answer
                                                </p>

                                                <div className="grid gap-3 sm:grid-cols-2">

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            updateQuestion(
                                                                question.id,
                                                                {
                                                                    trueFalseAnswer:
                                                                        "true",
                                                                }
                                                            )
                                                        }
                                                        className={`rounded-2xl border p-5 text-left transition ${question.trueFalseAnswer ===
                                                            "true"
                                                            ? "border-[#C6FF00]/30 bg-[#C6FF00]/5"
                                                            : "border-white/10 bg-[#050914]"
                                                            }`}
                                                    >
                                                        <p className="font-semibold">
                                                            True
                                                        </p>

                                                        <p className="mt-1 text-xs text-white/30">
                                                            Mark True as correct.
                                                        </p>
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            updateQuestion(
                                                                question.id,
                                                                {
                                                                    trueFalseAnswer:
                                                                        "false",
                                                                }
                                                            )
                                                        }
                                                        className={`rounded-2xl border p-5 text-left transition ${question.trueFalseAnswer ===
                                                            "false"
                                                            ? "border-[#C6FF00]/30 bg-[#C6FF00]/5"
                                                            : "border-white/10 bg-[#050914]"
                                                            }`}
                                                    >
                                                        <p className="font-semibold">
                                                            False
                                                        </p>

                                                        <p className="mt-1 text-xs text-white/30">
                                                            Mark False as correct.
                                                        </p>
                                                    </button>

                                                </div>
                                            </div>
                                        )}

                                    {/* ======================================
                      SHORT ANSWER
                  ====================================== */}

                                    {question.type ===
                                        "short_answer" && (
                                            <div className="rounded-2xl border border-[#00E5FF]/10 bg-[#00E5FF]/5 p-5">

                                                <div className="flex flex-wrap items-center justify-between gap-3">
                                                    <div>
                                                        <p className="text-sm font-medium text-[#00E5FF]">
                                                            Short answer
                                                        </p>

                                                        <p className="mt-1 text-xs leading-5 text-white/35">
                                                            The student will receive a small text box.
                                                            Hakim reviews the answer manually.
                                                        </p>
                                                    </div>

                                                    <span className="rounded-full bg-[#00E5FF]/10 px-3 py-1 text-[10px] font-semibold text-[#00E5FF]">
                                                        MANUAL GRADING
                                                    </span>
                                                </div>

                                                <div className="mt-4">
                                                    <label className="mb-2 block text-xs text-white/40">
                                                        Model answer for Hakim
                                                    </label>

                                                    <textarea
                                                        rows={2}
                                                        value={question.modelAnswer}
                                                        onChange={(event) =>
                                                            updateQuestion(
                                                                question.id,
                                                                {
                                                                    modelAnswer:
                                                                        event.target.value,
                                                                }
                                                            )
                                                        }
                                                        placeholder="Optional reference answer for grading..."
                                                        className="w-full resize-none rounded-xl border border-white/10 bg-[#050914] p-3 text-sm outline-none placeholder:text-white/20"
                                                    />
                                                </div>

                                            </div>
                                        )}

                                    {/* ======================================
                      LONG ANSWER
                  ====================================== */}

                                    {question.type ===
                                        "long_answer" && (
                                            <div className="rounded-2xl border border-[#7A5CFF]/15 bg-[#7A5CFF]/5 p-5">
                                                <p className="text-sm font-medium text-[#A99AFF]">
                                                    Long answer
                                                </p>

                                                <p className="mt-2 text-xs leading-5 text-white/35">
                                                    The student will receive a larger writing area.
                                                    Hakim will grade the response manually.
                                                </p>
                                            </div>
                                        )}

                                    {/* ======================================
                      CODE
                  ====================================== */}

                                    {question.type === "code" && (
                                        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#050914]">

                                            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
                                                <span className="text-xs font-semibold text-[#C6FF00]">
                                                    CODE ANSWER
                                                </span>

                                                <span className="text-xs text-white/25">
                                                    Manual grading
                                                </span>
                                            </div>

                                            <div className="p-5 font-mono text-sm text-white/25">
                                                # Student code editor will appear here
                                                <br />
                                                <br />
                                                def answer():
                                                <br />
                                                &nbsp;&nbsp;&nbsp;&nbsp;...
                                            </div>

                                        </div>
                                    )}

                                    {/* ======================================
                      FILE
                  ====================================== */}

                                    {question.type === "file" && (
                                        <div className="rounded-2xl border border-dashed border-white/15 bg-[#050914] p-8 text-center">

                                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#7A5CFF]/10 text-xl">
                                                ↑
                                            </div>

                                            <p className="mt-4 font-medium">
                                                File upload question
                                            </p>

                                            <p className="mt-2 text-xs text-white/30">
                                                Students will upload their answer file here.
                                            </p>

                                        </div>
                                    )}

                                    {/* Required */}

                                    <label className="flex items-center gap-3 text-sm text-white/40">
                                        <input
                                            type="checkbox"
                                            checked={question.required}
                                            onChange={(event) =>
                                                updateQuestion(
                                                    question.id,
                                                    {
                                                        required:
                                                            event.target.checked,
                                                    }
                                                )
                                            }
                                        />

                                        Required question
                                    </label>

                                </div>
                            </article>
                        );
                    })}

                </div>

                {/* =====================================================
            ADD QUESTION
        ===================================================== */}

                <div className="mt-6">

                    {!showQuestionTypes ? (
                        <div className="mt-6 grid gap-3 sm:grid-cols-2">

                            <button
                                type="button"
                                onClick={() =>
                                    setShowQuestionTypes(true)
                                }
                                className="flex items-center justify-center gap-3 rounded-[24px] border border-dashed border-[#00E5FF]/25 bg-[#00E5FF]/[0.03] p-6 text-sm font-semibold text-[#00E5FF] transition hover:bg-[#00E5FF]/5"
                            >
                                <span className="text-xl">
                                    +
                                </span>

                                Add Question
                            </button>

                            <button
                                type="button"
                                onClick={() =>
                                    setShowCsvImport(true)
                                }
                                className="flex items-center justify-center gap-3 rounded-[24px] border border-dashed border-[#7A5CFF]/25 bg-[#7A5CFF]/[0.03] p-6 text-sm font-semibold text-[#A99AFF] transition hover:bg-[#7A5CFF]/5"
                            >
                                <span className="text-xl">
                                    ↑
                                </span>

                                Import CSV
                            </button>

                        </div>
                    ) : (
                        <div className="rounded-[28px] border border-[#00E5FF]/15 bg-[#0b1020] p-6">

                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-semibold">
                                        Choose question type
                                    </p>

                                    <p className="mt-1 text-xs text-white/30">
                                        What should the student answer?
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowQuestionTypes(false)
                                    }
                                    className="text-sm text-white/35 hover:text-white"
                                >
                                    Cancel
                                </button>
                            </div>

                            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">

                                {(
                                    Object.keys(
                                        questionTypeLabels
                                    ) as QuestionType[]
                                ).map((type) => (
                                    <button
                                        key={type}
                                        type="button"
                                        onClick={() =>
                                            addQuestion(type)
                                        }
                                        className="rounded-2xl border border-white/10 bg-[#050914] p-5 text-left transition hover:border-[#7A5CFF]/40 hover:bg-[#7A5CFF]/5"
                                    >
                                        <p className="font-semibold">
                                            {questionTypeLabels[type]}
                                        </p>

                                        <p className="mt-2 text-xs leading-5 text-white/30">
                                            {
                                                questionTypeDescriptions[
                                                type
                                                ]
                                            }
                                        </p>
                                    </button>
                                ))}

                            </div>
                        </div>
                    )}
                </div>

            </section>

            {/* =====================================================
          SUMMARY / SAVE
      ===================================================== */}

            <section className="sticky bottom-5 z-20 rounded-[28px] border border-white/10 bg-[#090e1c]/95 p-5 shadow-2xl backdrop-blur-xl">

                <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

                    <div className="flex flex-wrap gap-8">

                        <div>
                            <p className="text-xs text-white/30">
                                Questions
                            </p>

                            <p className="mt-1 text-lg font-semibold">
                                {questions.length}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-white/30">
                                Total score
                            </p>

                            <p className="mt-1 text-lg font-semibold text-[#C6FF00]">
                                {totalPoints} points
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-white/30">
                                Auto graded
                            </p>

                            <p className="mt-1 text-lg font-semibold text-[#00E5FF]">
                                {
                                    questions.filter(
                                        (question) =>
                                            question.type ===
                                            "mcq" ||
                                            question.type ===
                                            "true_false"
                                    ).length
                                }
                            </p>
                        </div>

                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                        {saveError && (
                            <div className="rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-300">
                                {saveError}
                            </div>
                        )}

                        {saveSuccess && (
                            <div className="rounded-xl border border-[#C6FF00]/20 bg-[#C6FF00]/5 px-4 py-3 text-sm text-[#C6FF00]">
                                {saveSuccess}
                            </div>
                        )}
                        <button
                            type="button"
                            disabled={saving}
                            onClick={() =>
                                saveHomework(false)
                            }
                            className="h-12 rounded-xl border border-white/10 bg-white/5 px-6 text-sm font-semibold text-white/70 disabled:opacity-50"
                        >
                            {saving
                                ? "Saving..."
                                : "Save Draft"}
                        </button>

                        <button
                            type="button"
                            disabled={saving}
                            onClick={() =>
                                saveHomework(true)
                            }
                            className="h-12 rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-7 text-sm font-semibold text-[#050914] disabled:opacity-50"
                        >
                            {saving
                                ? "Saving..."
                                : isEditing
                                    ? "Save & Publish"
                                    : "Publish Homework"}
                        </button>
                    </div>
                </div>
            </section>

            {/* =====================================================
          EXISTING HOMEWORK
      ===================================================== */}
            {!isEditing && (
                <section className="pt-4">

                    <div>
                        <p className="text-xs font-semibold tracking-[0.2em] text-[#7A5CFF]">
                            EXISTING ASSIGNMENTS
                        </p>

                        <h2 className="mt-2 text-2xl font-semibold">
                            Homework for this lesson
                        </h2>
                    </div>

                    <div className="mt-6 space-y-4">

                        {initialHomeworks.map((homework) => (
                            <div
                                key={homework.id}
                                className="rounded-3xl border border-white/10 bg-[#0b1020] p-6"
                            >
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                                    <div>
                                        <div className="flex flex-wrap items-center gap-3">

                                            <h3 className="text-lg font-semibold">
                                                {homework.title}
                                            </h3>

                                            <span
                                                className={
                                                    homework.is_published
                                                        ? "rounded-full bg-[#C6FF00]/10 px-3 py-1 text-xs font-semibold text-[#C6FF00]"
                                                        : "rounded-full bg-white/5 px-3 py-1 text-xs text-white/35"
                                                }
                                            >
                                                {homework.is_published
                                                    ? "Published"
                                                    : "Draft"}
                                            </span>

                                        </div>

                                        <p className="mt-2 text-sm text-white/35">
                                            {homework.max_score} points
                                            {homework.due_at
                                                ? ` • Due ${new Date(
                                                    homework.due_at
                                                ).toLocaleString(
                                                    "en-EG"
                                                )}`
                                                : ""}
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-3">
                                        <Link
                                            href={`/admin/lessons/${lessonId}/homework/${homework.id}/edit`}
                                            className="rounded-xl border border-[#7A5CFF]/20 bg-[#7A5CFF]/5 px-5 py-2.5 text-sm font-medium text-[#A99AFF]"
                                        >
                                            Edit Homework →
                                        </Link>

                                        <button
                                            type="button"
                                            disabled={
                                                deletingHomeworkId ===
                                                homework.id
                                            }
                                            onClick={() =>
                                                deleteHomework(homework)
                                            }
                                            className="rounded-xl border border-red-400/20 bg-red-400/5 px-5 py-2.5 text-sm font-medium text-red-300 disabled:opacity-50"
                                        >
                                            {deletingHomeworkId ===
                                                homework.id
                                                ? "Deleting..."
                                                : "Delete"}
                                        </button>
                                    </div>

                                </div>
                            </div>
                        ))}

                        {deleteError && (
                            <div className="rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-300">
                                Could not delete homework: {deleteError}
                            </div>
                        )}

                        {initialHomeworks.length === 0 && (
                            <div className="rounded-3xl border border-dashed border-white/10 p-12 text-center">

                                <p className="font-medium">
                                    No homework created yet.
                                </p>

                                <p className="mt-2 text-sm text-white/30">
                                    Your first assignment will appear here.
                                </p>

                            </div>
                        )}

                    </div>
                </section>)}
            {/* =====================================================
    CSV IMPORT MODAL
===================================================== */}

            {showCsvImport && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">

                    <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[32px] border border-white/10 bg-[#0b1020] shadow-2xl">

                        {/* HEADER */}

                        <div className="flex items-start justify-between border-b border-white/10 p-6 sm:p-8">

                            <div>
                                <p className="text-xs font-semibold tracking-[0.2em] text-[#7A5CFF]">
                                    CSV IMPORT
                                </p>

                                <h2 className="mt-2 text-2xl font-semibold">
                                    Import homework questions
                                </h2>

                                <p className="mt-2 max-w-xl text-sm leading-6 text-white/35">
                                    Upload questions prepared in Excel or another spreadsheet.
                                    Valid questions will be added to the builder and can still
                                    be edited before publishing.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeCsvImport}
                                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-white/40 transition hover:bg-white/5 hover:text-white"
                            >
                                ×
                            </button>

                        </div>

                        <div className="p-6 sm:p-8">

                            {/* TEMPLATE */}

                            <div className="flex flex-col gap-4 rounded-2xl border border-[#00E5FF]/15 bg-[#00E5FF]/5 p-5 sm:flex-row sm:items-center sm:justify-between">

                                <div>
                                    <p className="font-medium">
                                        First time importing?
                                    </p>

                                    <p className="mt-1 text-xs leading-5 text-white/35">
                                        Download the template, fill it in using Excel, then save it as CSV.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={downloadCsvTemplate}
                                    className="shrink-0 rounded-xl border border-[#00E5FF]/20 bg-[#00E5FF]/5 px-4 py-2.5 text-sm font-medium text-[#00E5FF]"
                                >
                                    ↓ Download CSV Template
                                </button>

                            </div>

                            {/* UPLOAD */}

                            <input
                                ref={csvInputRef}
                                type="file"
                                accept=".csv,text/csv"
                                className="hidden"
                                onChange={(event) =>
                                    handleCsvFile(
                                        event.target.files?.[0]
                                    )
                                }
                            />

                            <button
                                type="button"
                                onClick={() =>
                                    csvInputRef.current?.click()
                                }
                                className="mt-6 w-full rounded-[24px] border border-dashed border-white/15 bg-[#050914] p-10 text-center transition hover:border-[#7A5CFF]/40"
                            >

                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#7A5CFF]/10 text-2xl text-[#A99AFF]">
                                    ↑
                                </div>

                                {csvParsing ? (
                                    <>
                                        <p className="mt-4 font-medium">
                                            Reading CSV...
                                        </p>
                                    </>
                                ) : csvFileName ? (
                                    <>
                                        <p className="mt-4 font-medium text-[#C6FF00]">
                                            {csvFileName}
                                        </p>

                                        <p className="mt-2 text-sm text-white/30">
                                            Click to choose a different CSV file.
                                        </p>
                                    </>
                                ) : (
                                    <>
                                        <p className="mt-4 font-medium">
                                            Choose a CSV file
                                        </p>

                                        <p className="mt-2 text-sm text-white/30">
                                            Export your Excel sheet as .csv and upload it here.
                                        </p>
                                    </>
                                )}

                            </button>

                            {/* RESULTS */}

                            {csvResults.length > 0 && (
                                <div className="mt-8">

                                    {/* SUMMARY */}

                                    <div className="grid gap-3 sm:grid-cols-3">

                                        <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-4">
                                            <p className="text-xs text-white/30">
                                                Found
                                            </p>

                                            <p className="mt-1 text-2xl font-semibold">
                                                {csvResults.length}
                                            </p>
                                        </div>

                                        <div className="rounded-2xl border border-[#C6FF00]/15 bg-[#C6FF00]/5 p-4">
                                            <p className="text-xs text-[#C6FF00]/60">
                                                Valid
                                            </p>

                                            <p className="mt-1 text-2xl font-semibold text-[#C6FF00]">
                                                {validCsvQuestions.length}
                                            </p>
                                        </div>

                                        <div className="rounded-2xl border border-red-400/15 bg-red-400/5 p-4">
                                            <p className="text-xs text-red-300/60">
                                                Need attention
                                            </p>

                                            <p className="mt-1 text-2xl font-semibold text-red-300">
                                                {invalidCsvQuestions.length}
                                            </p>
                                        </div>

                                    </div>

                                    {/* ROW PREVIEW */}

                                    <div className="mt-6 max-h-80 space-y-3 overflow-y-auto pr-1">

                                        {csvResults.map(
                                            (result) => (
                                                <div
                                                    key={result.rowNumber}
                                                    className={`rounded-2xl border p-4 ${result.errors.length > 0
                                                        ? "border-red-400/15 bg-red-400/5"
                                                        : "border-white/10 bg-[#050914]"
                                                        }`}
                                                >

                                                    <div className="flex items-start gap-3">

                                                        <div
                                                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-semibold ${result.errors.length > 0
                                                                ? "bg-red-400/10 text-red-300"
                                                                : "bg-[#C6FF00]/10 text-[#C6FF00]"
                                                                }`}
                                                        >
                                                            {result.errors.length > 0
                                                                ? "!"
                                                                : "✓"}
                                                        </div>

                                                        <div className="min-w-0 flex-1">

                                                            <p className="text-xs text-white/30">
                                                                CSV row {result.rowNumber}
                                                            </p>

                                                            {result.question && (
                                                                <>
                                                                    <p className="mt-1 truncate text-sm font-medium">
                                                                        {result.question.text}
                                                                    </p>

                                                                    <p className="mt-1 text-xs text-white/30">
                                                                        {
                                                                            questionTypeLabels[
                                                                            result.question.type
                                                                            ]
                                                                        }
                                                                        {" • "}
                                                                        {
                                                                            result.question
                                                                                .points
                                                                        }{" "}
                                                                        points
                                                                    </p>
                                                                </>
                                                            )}

                                                            {result.errors.map(
                                                                (message) => (
                                                                    <p
                                                                        key={message}
                                                                        className="mt-2 text-xs text-red-300"
                                                                    >
                                                                        {message}
                                                                    </p>
                                                                )
                                                            )}

                                                            {result.warnings.map(
                                                                (message) => (
                                                                    <p
                                                                        key={message}
                                                                        className="mt-2 text-xs text-yellow-200/70"
                                                                    >
                                                                        ⚠ {message}
                                                                    </p>
                                                                )
                                                            )}

                                                        </div>

                                                    </div>

                                                </div>
                                            )
                                        )}

                                    </div>

                                </div>
                            )}

                        </div>

                        {/* FOOTER */}

                        <div className="flex flex-col-reverse gap-3 border-t border-white/10 p-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">

                            <button
                                type="button"
                                onClick={closeCsvImport}
                                className="h-11 rounded-xl border border-white/10 px-5 text-sm text-white/50"
                            >
                                Cancel
                            </button>

                            {csvResults.length > 0 && (
                                <button
                                    type="button"
                                    disabled={
                                        validCsvQuestions.length ===
                                        0
                                    }
                                    onClick={
                                        importCsvQuestions
                                    }
                                    className="h-11 rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-6 text-sm font-semibold text-[#050914] disabled:opacity-40"
                                >
                                    Import{" "}
                                    {
                                        validCsvQuestions.length
                                    }{" "}
                                    Questions
                                </button>
                            )}

                        </div>

                    </div>

                </div>
            )}
        </div>
    );
}