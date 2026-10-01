import Link from "next/link";

import {
    createClient,
} from "@/lib/supabase/server";


export const instant = false;


export default async function GradingPage() {
    const supabase =
        await createClient();


    // =====================================================
    // HOMEWORK SUBMISSIONS
    // =====================================================

    const {
        data: submissions,
        error: homeworkError,
    } = await supabase
        .from("homework_submissions")
        .select(`
      id,
      student_id,
      homework_id,
      status,
      auto_score,
      submitted_at
    `)
        .eq(
            "status",
            "submitted"
        )
        .order(
            "submitted_at",
            {
                ascending: true,
            }
        );


    if (homeworkError) {
        console.error(
            "Failed to load homework submissions:",
            homeworkError
        );
        throw new Error(
            "Unable to load homework submissions for grading right now."
        );
    }


    const submissionList =
        submissions ?? [];


    // =====================================================
    // QUIZ SUBMISSIONS
    // =====================================================

    const {
        data: pendingQuizAttempts,
        error: quizAttemptsError,
    } = await supabase
        .from("quiz_attempts")
        .select(`
      id,
      quiz_id,
      student_id,
      attempt_number,
      auto_score,
      submitted_at
    `)
        .eq(
            "status",
            "submitted"
        )
        .order(
            "submitted_at",
            {
                ascending: true,
            }
        );


    if (quizAttemptsError) {
        console.error(
            "Failed to load quiz submissions:",
            quizAttemptsError
        );
        throw new Error(
            "Unable to load quiz submissions for grading right now."
        );
    }


    const quizAttemptList =
        pendingQuizAttempts ?? [];


    // =====================================================
    // STUDENTS
    //
    // IMPORTANT:
    // Include students from BOTH homework and quizzes.
    // =====================================================

    const studentIds = [
        ...new Set([
            ...submissionList.map(
                (item) =>
                    item.student_id
            ),

            ...quizAttemptList.map(
                (item) =>
                    item.student_id
            ),
        ]),
    ];


    let students: {
        id: string;
        full_name: string | null;
        phone: string | null;
        school_name: string | null;
    }[] = [];


    if (studentIds.length > 0) {

        const {
            data,
            error: studentsError,
        } = await supabase
            .from("profiles")
            .select(`
        id,
        full_name,
        phone,
        school_name
      `)
            .in(
                "id",
                studentIds
            );

        if (studentsError) {
            console.error(
                "Failed to load grading students:",
                studentsError
            );
            throw new Error(
                "Unable to load students for grading right now."
            );
        }

        students =
            data ?? [];

    }


    // =====================================================
    // HOMEWORKS
    // =====================================================

    const homeworkIds = [
        ...new Set(
            submissionList.map(
                (item) =>
                    item.homework_id
            )
        ),
    ];


    let homeworks: {
        id: string;
        lesson_id: string;
        title: string;
        max_score: number;
    }[] = [];


    if (homeworkIds.length > 0) {

        const {
            data,
            error: homeworksError,
        } = await supabase
            .from("homeworks")
            .select(`
        id,
        lesson_id,
        title,
        max_score
      `)
            .in(
                "id",
                homeworkIds
            );

        if (homeworksError) {
            console.error(
                "Failed to load grading homework:",
                homeworksError
            );
            throw new Error(
                "Unable to load homework for grading right now."
            );
        }

        homeworks =
            data ?? [];

    }


    // =====================================================
    // LESSONS
    // =====================================================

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

        const {
            data,
            error: lessonsError,
        } = await supabase
            .from("lessons")
            .select(`
        id,
        title,
        description,
        curriculum_code
      `)
            .in(
                "id",
                lessonIds
            );

        if (lessonsError) {
            console.error(
                "Failed to load grading lessons:",
                lessonsError
            );
            throw new Error(
                "Unable to load lessons for grading right now."
            );
        }

        lessons =
            data ?? [];

    }


    // =====================================================
    // QUIZZES
    // =====================================================

    const quizIds = [
        ...new Set(
            quizAttemptList.map(
                (item) =>
                    item.quiz_id
            )
        ),
    ];


    let quizzes: {
        id: string;
        title: string;
        description: string | null;
        max_score: number;
        pass_percent: number;
    }[] = [];


    if (quizIds.length > 0) {

        const {
            data,
            error: quizzesError,
        } = await supabase
            .from("quizzes")
            .select(`
        id,
        title,
        description,
        max_score,
        pass_percent
      `)
            .in(
                "id",
                quizIds
            );

        if (quizzesError) {
            console.error(
                "Failed to load grading quizzes:",
                quizzesError
            );
            throw new Error(
                "Unable to load quizzes for grading right now."
            );
        }

        quizzes =
            data ?? [];

    }


    // =====================================================
    // TOTAL WAITING
    // =====================================================

    const totalWaiting =
        submissionList.length +
        quizAttemptList.length;


    // =====================================================
    // PAGE
    // =====================================================

    return (
        <main className="mx-auto max-w-7xl px-5 py-10 sm:px-6 sm:py-14">

            {/* =================================================
          HEADER
      ================================================= */}

            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">

                <div>

                    <p className="text-sm font-semibold tracking-[0.2em] text-[#7A5CFF]">
                        GRADING
                    </p>


                    <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">
                        Submissions to review
                    </h1>


                    <p className="mt-3 max-w-2xl text-sm leading-6 text-white/40 sm:text-base">
                        Review written and coding answers,
                        give feedback, and publish final grades.
                    </p>

                </div>


                <div className="rounded-2xl border border-[#00E5FF]/15 bg-[#00E5FF]/5 px-6 py-4">

                    <p className="text-xs text-white/30">
                        WAITING
                    </p>

                    <p className="mt-1 text-3xl font-semibold text-[#00E5FF]">
                        {totalWaiting}
                    </p>

                </div>

            </div>


            {/* =================================================
          HOMEWORK
      ================================================= */}

            <section className="mt-10">

                <div className="flex items-end justify-between gap-5">

                    <div>

                        <p className="text-xs font-semibold tracking-[0.18em] text-[#00E5FF]">
                            HOMEWORK SUBMISSIONS
                        </p>


                        <h2 className="mt-2 text-2xl font-semibold">
                            Homework waiting for grading
                        </h2>

                    </div>


                    <span className="rounded-full border border-[#00E5FF]/15 bg-[#00E5FF]/5 px-3 py-1 text-xs font-semibold text-[#00E5FF]">
                        {submissionList.length}
                    </span>

                </div>


                <div className="mt-6 space-y-4">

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
                                    key={
                                        submission.id
                                    }
                                    className="rounded-[26px] border border-white/10 bg-[#0b1020] p-5 sm:p-6"
                                >

                                    <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

                                        <div className="min-w-0">

                                            {/* STUDENT */}

                                            <div className="flex flex-wrap items-center gap-3">

                                                <h3 className="text-lg font-semibold">
                                                    {student?.full_name ??
                                                        "Unnamed student"}
                                                </h3>


                                                <span className="rounded-full border border-[#00E5FF]/15 bg-[#00E5FF]/10 px-3 py-1 text-[10px] font-semibold text-[#00E5FF]">
                                                    HOMEWORK
                                                </span>


                                                <span className="rounded-full bg-white/[0.04] px-3 py-1 text-[10px] font-semibold text-white/35">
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


                                            {/* HOMEWORK */}

                                            <div className="mt-5">

                                                {lesson && (

                                                    <p className="font-medium">
                                                        {lesson.title}
                                                    </p>

                                                )}


                                                {lesson?.description && (

                                                    <p className="mt-1 text-sm text-white/40">
                                                        {lesson.description}
                                                    </p>

                                                )}


                                                <p className="mt-2 text-sm font-medium text-[#A99AFF]">
                                                    {homework?.title ??
                                                        "Homework"}
                                                </p>

                                            </div>


                                            {/* META */}

                                            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-white/30">

                                                <span>
                                                    Auto score:{" "}
                                                    {Number(
                                                        submission.auto_score ??
                                                        0
                                                    )}
                                                </span>


                                                {homework && (

                                                    <span>
                                                        Total:{" "}
                                                        {Number(
                                                            homework.max_score
                                                        )}{" "}
                                                        pts
                                                    </span>

                                                )}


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
                                            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-6 text-sm font-semibold text-[#050914]"
                                        >
                                            Grade Homework →
                                        </Link>

                                    </div>

                                </div>
                            );

                        }
                    )}


                    {submissionList.length ===
                        0 && (

                            <div className="rounded-[26px] border border-dashed border-white/10 p-10 text-center">

                                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#C6FF00]/10 text-[#C6FF00]">
                                    ✓
                                </div>


                                <h3 className="mt-4 text-lg font-semibold">
                                    Homework is caught up.
                                </h3>


                                <p className="mt-2 text-sm text-white/35">
                                    There are no homework submissions waiting for review.
                                </p>

                            </div>

                        )}

                </div>

            </section>


            {/* =================================================
          QUIZZES
      ================================================= */}

            <section className="mt-14 border-t border-white/[0.07] pt-12">

                <div className="flex items-end justify-between gap-5">

                    <div>

                        <p className="text-xs font-semibold tracking-[0.18em] text-[#7A5CFF]">
                            QUIZ SUBMISSIONS
                        </p>


                        <h2 className="mt-2 text-2xl font-semibold">
                            Quizzes waiting for grading
                        </h2>

                    </div>


                    <span className="rounded-full border border-[#7A5CFF]/20 bg-[#7A5CFF]/5 px-3 py-1 text-xs font-semibold text-[#A99AFF]">
                        {quizAttemptList.length}
                    </span>

                </div>


                <div className="mt-6 space-y-4">

                    {quizAttemptList.map(
                        (attempt) => {

                            const student =
                                students.find(
                                    (item) =>
                                        item.id ===
                                        attempt.student_id
                                );


                            const quiz =
                                quizzes.find(
                                    (item) =>
                                        item.id ===
                                        attempt.quiz_id
                                );


                            return (
                                <div
                                    key={
                                        attempt.id
                                    }
                                    className="rounded-[26px] border border-white/10 bg-[#0b1020] p-5 sm:p-6"
                                >

                                    <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

                                        <div className="min-w-0">

                                            {/* STUDENT */}

                                            <div className="flex flex-wrap items-center gap-3">

                                                <h3 className="text-lg font-semibold">
                                                    {student?.full_name ??
                                                        "Unnamed student"}
                                                </h3>


                                                <span className="rounded-full border border-[#7A5CFF]/20 bg-[#7A5CFF]/10 px-3 py-1 text-[10px] font-semibold text-[#A99AFF]">
                                                    QUIZ
                                                </span>


                                                <span className="rounded-full bg-white/[0.04] px-3 py-1 text-[10px] font-semibold text-white/35">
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


                                            {/* QUIZ */}

                                            <div className="mt-5">

                                                <p className="font-medium">
                                                    {quiz?.title ??
                                                        "Quiz"}
                                                </p>


                                                {quiz?.description && (

                                                    <p className="mt-1 max-w-2xl text-sm leading-6 text-white/40">
                                                        {quiz.description}
                                                    </p>

                                                )}


                                                <p className="mt-2 text-sm text-[#A99AFF]">
                                                    Attempt{" "}
                                                    {attempt.attempt_number}
                                                </p>

                                            </div>


                                            {/* META */}

                                            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-white/30">

                                                <span>
                                                    Auto score:{" "}
                                                    {Number(
                                                        attempt.auto_score ??
                                                        0
                                                    )}
                                                </span>


                                                {quiz && (

                                                    <>
                                                        <span>
                                                            Total:{" "}
                                                            {Number(
                                                                quiz.max_score
                                                            )}{" "}
                                                            pts
                                                        </span>

                                                        <span>
                                                            Pass:{" "}
                                                            {quiz.pass_percent}%
                                                        </span>
                                                    </>

                                                )}


                                                {attempt.submitted_at && (

                                                    <span>
                                                        Submitted{" "}
                                                        {new Date(
                                                            attempt.submitted_at
                                                        ).toLocaleString(
                                                            "en-EG"
                                                        )}
                                                    </span>

                                                )}

                                            </div>

                                        </div>


                                        <Link
                                            href={`/admin/grading/quizzes/${attempt.id}`}
                                            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-6 text-sm font-semibold text-[#050914]"
                                        >
                                            Grade Quiz →
                                        </Link>

                                    </div>

                                </div>
                            );

                        }
                    )}


                    {quizAttemptList.length ===
                        0 && (

                            <div className="rounded-[26px] border border-dashed border-white/10 p-10 text-center">

                                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#7A5CFF]/10 text-[#A99AFF]">
                                    ✓
                                </div>


                                <h3 className="mt-4 text-lg font-semibold">
                                    Quizzes are caught up.
                                </h3>


                                <p className="mt-2 text-sm text-white/35">
                                    There are no quiz submissions waiting for grading.
                                </p>

                            </div>

                        )}

                </div>

            </section>


            {/* =================================================
          EVERYTHING DONE
      ================================================= */}

            {totalWaiting === 0 && (

                <section className="mt-14 rounded-[30px] border border-[#C6FF00]/15 bg-[#C6FF00]/[0.03] p-8 text-center">

                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#C6FF00]/10 text-xl text-[#C6FF00]">
                        ✓
                    </div>


                    <h2 className="mt-5 text-xl font-semibold">
                        Everything is graded.
                    </h2>


                    <p className="mt-2 text-sm text-white/35">
                        There are currently no homework or quiz submissions waiting for review.
                    </p>

                </section>

            )}

        </main>
    );
}