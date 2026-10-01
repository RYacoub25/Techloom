import Link from "next/link";


type HomeworkStatus =
    | "not_started"
    | "in_progress"
    | "submitted"
    | "graded";


type StudentHomeworkCardProps = {
    lessonSlug: string;

    homework: {
        id: string;
        title: string;
        description?: string | null;
        maxScore: number;
        dueAt?: string | null;
    };

    submission?: {
        status:
        | "in_progress"
        | "submitted"
        | "graded";

        score?: number | null;
    } | null;
};


export default function StudentHomeworkCard({
    lessonSlug,
    homework,
    submission,
}: StudentHomeworkCardProps) {

    const status: HomeworkStatus =
        submission?.status ??
        "not_started";


    const href =
        `/lessons/${lessonSlug}/homework/${homework.id}`;


    const config = {

        not_started: {
            label: "Not started",
            badge:
                "border-white/10 bg-white/[0.04] text-white/45",
            button:
                "Start Homework",
            buttonStyle:
                "bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] text-[#050914]",
        },

        in_progress: {
            label: "In progress",
            badge:
                "border-[#00E5FF]/20 bg-[#00E5FF]/5 text-[#00E5FF]",
            button:
                "Continue Homework",
            buttonStyle:
                "border border-[#00E5FF]/20 bg-[#00E5FF]/5 text-[#00E5FF]",
        },

        submitted: {
            label: "Submitted",
            badge:
                "border-[#7A5CFF]/20 bg-[#7A5CFF]/5 text-[#A99AFF]",
            button:
                "Awaiting grading",
            buttonStyle:
                "cursor-default border border-white/10 bg-white/[0.03] text-white/30",
        },

        graded: {
            label: "Graded",
            badge:
                "border-[#C6FF00]/20 bg-[#C6FF00]/5 text-[#C6FF00]",
            button:
                "View Results",
            buttonStyle:
                "border border-[#C6FF00]/20 bg-[#C6FF00]/5 text-[#C6FF00]",
        },

    }[status];


    return (
        <article className="group relative overflow-hidden rounded-[28px] border border-white/10 bg-[#0b1020] transition duration-300 hover:border-white/15">

            {/* subtle glow */}

            <div className="pointer-events-none absolute -right-20 -top-20 h-44 w-44 rounded-full bg-[#7A5CFF]/5 blur-3xl transition group-hover:bg-[#7A5CFF]/10" />


            <div className="relative p-5 sm:p-6">

                {/* TOP */}

                <div className="flex items-start justify-between gap-4">

                    <div className="flex min-w-0 items-start gap-4">

                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#7A5CFF]/15 bg-[#7A5CFF]/10">

                            <svg
                                width="21"
                                height="21"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                className="text-[#A99AFF]"
                            >
                                <path d="M9 11l3 3L22 4" />

                                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                            </svg>

                        </div>


                        <div className="min-w-0">

                            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#7A5CFF]">
                                HOMEWORK
                            </p>

                            <h3 className="mt-1 truncate text-lg font-semibold text-white">
                                {homework.title}
                            </h3>

                        </div>

                    </div>


                    <span
                        className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide ${config.badge}`}
                    >
                        {config.label}
                    </span>

                </div>


                {/* DESCRIPTION */}

                {homework.description && (
                    <p className="mt-5 line-clamp-2 text-sm leading-6 text-white/35">
                        {homework.description}
                    </p>
                )}

                {homework.dueAt && (
                    <p className="mt-4 text-xs text-white/30">
                        Due{" "}
                        {new Date(
                            homework.dueAt
                        ).toLocaleString("en-EG")}
                    </p>
                )}


                {/* RESULT */}

                {status === "graded" && (
                    <div className="mt-5 flex items-center justify-between rounded-2xl border border-[#C6FF00]/10 bg-[#C6FF00]/[0.035] px-4 py-3">

                        <span className="text-xs font-medium text-white/35">
                            Your score
                        </span>


                        <div className="flex items-baseline gap-1">

                            <span className="text-xl font-semibold text-[#C6FF00]">
                                {submission?.score ?? 0}
                            </span>

                            <span className="text-xs text-white/30">
                                / {homework.maxScore}
                            </span>

                        </div>

                    </div>
                )}


                {status === "submitted" && (
                    <div className="mt-5 rounded-2xl border border-[#7A5CFF]/10 bg-[#7A5CFF]/[0.035] px-4 py-3">

                        <p className="text-sm text-white/45">
                            Your answers were submitted successfully.
                        </p>

                        <p className="mt-1 text-xs text-white/25">
                            Hakim will publish your grade and feedback when grading is complete.
                        </p>

                    </div>
                )}


                {status === "in_progress" && (
                    <div className="mt-5 rounded-2xl border border-[#00E5FF]/10 bg-[#00E5FF]/[0.025] px-4 py-3">

                        <p className="text-sm text-white/45">
                            You have an unfinished attempt.
                        </p>

                        <p className="mt-1 text-xs text-white/25">
                            Your saved answers are waiting for you.
                        </p>

                    </div>
                )}


                {/* FOOTER */}

                <div className="mt-6 flex flex-col gap-3 border-t border-white/[0.07] pt-5 sm:flex-row sm:items-center sm:justify-between">

                    <div className="text-xs text-white/25">

                        {status === "not_started" &&
                            `${homework.maxScore} marks`}

                        {status === "in_progress" &&
                            "Progress saved automatically"}

                        {status === "submitted" &&
                            "Waiting for Hakim"}

                        {status === "graded" &&
                            "Feedback available"}

                    </div>


                    {status === "submitted" ? (

                        <div
                            className={`flex min-h-11 items-center justify-center rounded-xl px-5 text-sm font-semibold ${config.buttonStyle}`}
                        >
                            {config.button}
                        </div>

                    ) : (

                        <Link
                            href={href}
                            className={`flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition hover:translate-x-[2px] ${config.buttonStyle}`}
                        >
                            {config.button}

                            <span>
                                →
                            </span>

                        </Link>

                    )}

                </div>

            </div>

        </article>
    );
}