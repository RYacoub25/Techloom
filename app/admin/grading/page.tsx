import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

export default async function GradingPage() {
    const supabase = await createClient();

    const { data: submissions } =
        await supabase
            .from("homework_submissions")
            .select(`
        id,
        student_id,
        homework_id,
        status,
        auto_score,
        submitted_at
      `)
            .eq("status", "submitted")
            .order("submitted_at", {
                ascending: true,
            });

    const submissionList =
        submissions ?? [];


    const studentIds = [
        ...new Set(
            submissionList.map(
                (item) => item.student_id
            )
        ),
    ];


    const homeworkIds = [
        ...new Set(
            submissionList.map(
                (item) => item.homework_id
            )
        ),
    ];


    let students: {
        id: string;
        full_name: string | null;
        phone: string | null;
        school_name: string | null;
    }[] = [];


    if (studentIds.length > 0) {
        const { data } =
            await supabase
                .from("profiles")
                .select(`
          id,
          full_name,
          phone,
          school_name
        `)
                .in("id", studentIds);

        students = data ?? [];
    }


    let homeworks: {
        id: string;
        lesson_id: string;
        title: string;
        max_score: number;
    }[] = [];


    if (homeworkIds.length > 0) {
        const { data } =
            await supabase
                .from("homeworks")
                .select(`
          id,
          lesson_id,
          title,
          max_score
        `)
                .in("id", homeworkIds);

        homeworks = data ?? [];
    }


    const lessonIds = [
        ...new Set(
            homeworks.map(
                (item) =>
                    item.lesson_id
            )
        ),
    ];


    let lessons: {
        id: string;
        title: string;
        description: string | null;
        curriculum_code: string | null;
    }[] = [];


    if (lessonIds.length > 0) {
        const { data } =
            await supabase
                .from("lessons")
                .select(`
          id,
          title,
          description,
          curriculum_code
        `)
                .in("id", lessonIds);

        lessons = data ?? [];
    }


    return (
        <main className="mx-auto max-w-7xl px-6 py-14">

            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">

                <div>
                    <p className="text-sm font-semibold tracking-[0.2em] text-[#7A5CFF]">
                        GRADING
                    </p>

                    <h1 className="mt-3 text-4xl font-semibold">
                        Submissions to review
                    </h1>

                    <p className="mt-3 text-white/40">
                        Review written and coding answers,
                        give feedback, and publish final grades.
                    </p>
                </div>

                <div className="rounded-2xl border border-[#00E5FF]/15 bg-[#00E5FF]/5 px-6 py-4">
                    <p className="text-xs text-white/30">
                        WAITING
                    </p>

                    <p className="mt-1 text-3xl font-semibold text-[#00E5FF]">
                        {submissionList.length}
                    </p>
                </div>

            </div>


            <div className="mt-10 space-y-4">

                {submissionList.map(
                    (submission) => {
                        const student =
                            students.find(
                                (item) =>
                                    item.id ===
                                    submission.student_id
                            );

                        const homework =
                            homeworks.find(
                                (item) =>
                                    item.id ===
                                    submission.homework_id
                            );

                        const lesson =
                            lessons.find(
                                (item) =>
                                    item.id ===
                                    homework?.lesson_id
                            );


                        return (
                            <div
                                key={submission.id}
                                className="rounded-3xl border border-white/10 bg-[#0b1020] p-6"
                            >

                                <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

                                    <div>

                                        <div className="flex flex-wrap items-center gap-3">

                                            <h2 className="text-lg font-semibold">
                                                {student?.full_name ??
                                                    "Unnamed student"}
                                            </h2>

                                            <span className="rounded-full bg-[#00E5FF]/10 px-3 py-1 text-xs font-semibold text-[#00E5FF]">
                                                NEEDS REVIEW
                                            </span>

                                        </div>


                                        <p className="mt-2 text-sm text-white/35">
                                            {student?.phone ??
                                                "No phone"}

                                            {student?.school_name
                                                ? ` • ${student.school_name}`
                                                : ""}
                                        </p>


                                        <div className="mt-5">

                                            <p className="font-medium">
                                                {lesson?.title}
                                            </p>

                                            {lesson?.description && (
                                                <p className="mt-1 text-sm text-white/40">
                                                    {lesson.description}
                                                </p>
                                            )}

                                            <p className="mt-2 text-sm text-[#A99AFF]">
                                                {homework?.title}
                                            </p>

                                        </div>


                                        <div className="mt-4 flex flex-wrap gap-5 text-xs text-white/30">

                                            <span>
                                                Auto score:{" "}
                                                {submission.auto_score}
                                            </span>

                                            {submission.submitted_at && (
                                                <span>
                                                    Submitted{" "}
                                                    {new Date(
                                                        submission.submitted_at
                                                    ).toLocaleString(
                                                        "en-EG"
                                                    )}
                                                </span>
                                            )}

                                        </div>

                                    </div>


                                    <Link
                                        href={`/admin/grading/${submission.id}`}
                                        className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-6 text-sm font-semibold text-[#050914]"
                                    >
                                        Grade Submission →
                                    </Link>

                                </div>

                            </div>
                        );
                    }
                )}


                {submissionList.length === 0 && (
                    <div className="rounded-3xl border border-dashed border-white/10 p-16 text-center">

                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#C6FF00]/10 text-xl">
                            ✓
                        </div>

                        <h2 className="mt-5 text-xl font-semibold">
                            You're all caught up.
                        </h2>

                        <p className="mt-2 text-sm text-white/35">
                            There are no homework submissions waiting for review.
                        </p>

                    </div>
                )}

            </div>

        </main>
    );
}