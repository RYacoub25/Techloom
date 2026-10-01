type OverviewData = {
    total_students: number;
    active_students: number;
    published_lessons: number;
    average_progress: number;
    completed_lessons: number;
    homework_submissions: number;
    quiz_attempts: number;
    pending_grading: number;
};


export default function OverviewAnalytics({
    data,
    onRetry,
}: {
    data: OverviewData | null;
    onRetry: () => void;
}) {

    if (!data) {

        return (
            <div
                role="alert"
                className="rounded-[28px] border border-red-400/20 bg-red-400/[0.04] p-6 text-sm text-red-300"
            >
                <p>Analytics could not be loaded.</p>
                <button
                    type="button"
                    onClick={onRetry}
                    className="mt-4 min-h-10 rounded-xl border border-red-300/30 px-4 text-sm font-semibold text-red-100 transition hover:bg-red-300/10"
                >
                    Try again
                </button>
            </div>
        );

    }


    return (
        <div>

            <div>

                <p className="text-xs font-semibold tracking-[0.18em] text-[#00E5FF]">
                    OVERVIEW
                </p>


                <h2 className="mt-2 text-2xl font-semibold">
                    Platform performance
                </h2>

            </div>


            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

                <StatCard
                    label="Students"
                    value={
                        data.total_students
                    }
                />

                <StatCard
                    label="Active students"
                    value={
                        data.active_students
                    }
                />

                <StatCard
                    label="Published lessons"
                    value={
                        data.published_lessons
                    }
                />

                <StatCard
                    label="Average progress"
                    value={`${Number(
                        data.average_progress
                    )}%`}
                />

                <StatCard
                    label="Lesson completions"
                    value={
                        data.completed_lessons
                    }
                />

                <StatCard
                    label="Homework submissions"
                    value={
                        data.homework_submissions
                    }
                />

                <StatCard
                    label="Quiz attempts"
                    value={
                        data.quiz_attempts
                    }
                />

                <StatCard
                    label="Waiting for grading"
                    value={
                        data.pending_grading
                    }
                    highlight
                />

            </div>

        </div>
    );
}


function StatCard({
    label,
    value,
    highlight = false,
}: {
    label: string;
    value: string | number;
    highlight?: boolean;
}) {

    return (
        <div
            className={`rounded-[24px] border p-5 ${highlight
                ? "border-[#C6FF00]/15 bg-[#C6FF00]/[0.03]"
                : "border-white/10 bg-[#0b1020]"
                }`}
        >

            <p className="text-xs text-white/30">
                {label}
            </p>


            <p
                className={`mt-3 text-3xl font-semibold ${highlight
                    ? "text-[#C6FF00]"
                    : "text-white"
                    }`}
            >
                {value}
            </p>

        </div>
    );
}