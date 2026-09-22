import Link from "next/link";

type Homework = {
    id: string;
    title: string;
    instructions: string | null;
    max_score: number;
    due_at: string | null;
};

type Submission = {
    id: string;
    homework_id: string;
    status:
    | "in_progress"
    | "submitted"
    | "graded";
    score: number | null;
};

export default function HomeworkSection({
    lessonSlug,
    homeworks,
    submissions,
}: {
    lessonSlug: string;
    homeworks: Homework[];
    submissions: Submission[];
}) {
    if (homeworks.length === 0) {
        return (
            <div className="rounded-3xl border border-white/10 bg-[#0b1020] p-7">
                <p className="text-sm font-semibold text-[#A99AFF]">
                    HOMEWORK
                </p>

                <p className="mt-3 text-sm text-white/35">
                    No homework has been published for this lesson yet.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {homeworks.map((homework) => {
                const submission =
                    submissions.find(
                        (item) =>
                            item.homework_id ===
                            homework.id
                    );

                return (
                    <div
                        key={homework.id}
                        className="rounded-3xl border border-[#7A5CFF]/20 bg-[#0b1020] p-6"
                    >
                        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">

                            <div>
                                <div className="flex flex-wrap items-center gap-3">

                                    <h3 className="text-xl font-semibold">
                                        {homework.title}
                                    </h3>

                                    {submission?.status ===
                                        "graded" && (
                                            <span className="rounded-full bg-[#C6FF00]/10 px-3 py-1 text-xs font-semibold text-[#C6FF00]">
                                                GRADED
                                            </span>
                                        )}

                                    {submission?.status ===
                                        "submitted" && (
                                            <span className="rounded-full bg-[#00E5FF]/10 px-3 py-1 text-xs font-semibold text-[#00E5FF]">
                                                SUBMITTED
                                            </span>
                                        )}

                                    {submission?.status ===
                                        "in_progress" && (
                                            <span className="rounded-full bg-[#7A5CFF]/10 px-3 py-1 text-xs font-semibold text-[#A99AFF]">
                                                IN PROGRESS
                                            </span>
                                        )}

                                </div>

                                {homework.instructions && (
                                    <p className="mt-3 max-w-2xl text-sm leading-6 text-white/40">
                                        {homework.instructions}
                                    </p>
                                )}

                                <div className="mt-4 flex flex-wrap gap-4 text-xs text-white/30">

                                    <span>
                                        {homework.max_score} points
                                    </span>

                                    {homework.due_at && (
                                        <span>
                                            Due{" "}
                                            {new Date(
                                                homework.due_at
                                            ).toLocaleString(
                                                "en-EG"
                                            )}
                                        </span>
                                    )}

                                    {submission?.status ===
                                        "graded" &&
                                        submission.score !==
                                        null && (
                                            <span className="font-semibold text-[#C6FF00]">
                                                Score:{" "}
                                                {submission.score}/
                                                {homework.max_score}
                                            </span>
                                        )}

                                </div>
                            </div>

                            <Link
                                href={`/lessons/${lessonSlug}/homework/${homework.id}`}
                                className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-6 text-sm font-semibold text-[#050914]"
                            >
                                {submission?.status ===
                                    "graded"
                                    ? "View Results →"
                                    : submission
                                        ? "Continue Homework →"
                                        : "Start Homework →"}
                            </Link>

                        </div>
                    </div>
                );
            })}
        </div>
    );
}