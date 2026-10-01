import StudentHomeworkCard from "@/components/student-homework-card";

type Homework = {
    id: string;
    title: string;
    instructions: string | null;
    max_score: number;
    due_at: string | null;
    description: string | null;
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
                <div className="mb-6 flex items-end justify-between gap-5">

                    <div>

                        <p className="text-xs font-semibold tracking-[0.2em] text-[#7A5CFF]">
                            PRACTICE
                        </p>

                        <h2 className="mt-2 text-2xl font-semibold">
                            Homework
                        </h2>

                        <p className="mt-2 text-sm text-white/35">
                            Practice what you learned and get feedback from Hakim.
                        </p>

                    </div>

                </div>

                <p className="mt-3 text-sm text-white/35">
                    No homework has been published for this lesson yet.
                </p>
            </div>
        );
    }

    return (
        <div className="grid gap-4">

            {homeworks.map((homework) => {

                const submission =
                    submissions.find(
                        (item) =>
                            item.homework_id ===
                            homework.id
                    );


                return (
                    <StudentHomeworkCard
                        key={homework.id}
                        lessonSlug={lessonSlug}

                        homework={{
                            id: homework.id,

                            title:
                                homework.title,

                            description: null,

                            maxScore:
                                homework.max_score,

                            dueAt:
                                homework.due_at,
                        }}

                        submission={
                            submission
                                ? {
                                    status:
                                        submission.status,

                                    score:
                                        submission.score,
                                }
                                : null
                        }
                    />
                );

            })}

        </div>
    );
}