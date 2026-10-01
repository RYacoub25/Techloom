import Link from "next/link";
import {
    notFound,
    redirect,
} from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import TechloomLogo from "@/components/techloom-logo";
import { LogoutButton } from "@/components/logout-button";

import QuizPlayer from "./quiz-player";
import GradedHomeworkReview, {
    type GradedHomeworkData,
} from "./graded-homework-review";


export const instant = false;

export default async function HomeworkPage({
    params,
}: {
    params: Promise<{
        slug: string;
        homeworkId: string;
    }>;
}) {
    const {
        slug,
        homeworkId,
    } = await params;

    const supabase =
        await createClient();


    // =====================================================
    // USER
    // =====================================================

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect("/auth/login");
    }


    const { data: profile } =
        await supabase
            .from("profiles")
            .select(`
        role,
        onboarding_completed
      `)
            .eq("id", user.id)
            .single();


    if (!profile) {
        redirect("/auth/login");
    }


    if (profile.role === "admin") {
        redirect("/admin");
    }


    if (!profile.onboarding_completed) {
        redirect("/auth/onboarding");
    }


    // =====================================================
    // LESSON
    // =====================================================

    const { data: lesson } =
        await supabase
            .from("lessons")
            .select(`
        id,
        title,
        description,
        slug,
        is_free
      `)
            .eq("slug", slug)
            .single();


    if (!lesson) {
        notFound();
    }


    let hasAccess =
        lesson.is_free;


    if (!hasAccess) {
        const { data: purchase } =
            await supabase
                .from("purchases")
                .select("id")
                .eq("student_id", user.id)
                .eq("lesson_id", lesson.id)
                .maybeSingle();

        hasAccess = Boolean(purchase);
    }


    if (!hasAccess) {
        redirect(
            `/lessons/${lesson.slug}`
        );
    }


    // =====================================================
    // HOMEWORK
    // =====================================================

    const {
        data: homework,
        error: homeworkError,
    } =
        await supabase
            .from("homeworks")
            .select(`
        id,
        lesson_id,
        title,
        instructions,
        max_score,
        due_at,
        is_published
      `)
            .eq("id", homeworkId)
            .eq("lesson_id", lesson.id)
            .eq("is_published", true)
            .single();


    if (homeworkError) {
        console.error(
            "Could not load homework:",
            homeworkError
        );
        throw new Error(
            "Unable to load this homework right now."
        );
    }

    if (!homework) {
        notFound();
    }


    // =====================================================
    // QUESTIONS
    // =====================================================

    const {
        data: questions,
        error: questionsError,
    } =
        await supabase
            .from("homework_questions")
            .select(`
        id,
        question_number,
        question_type,
        question_text,
        points,
        is_required
      `)
            .eq(
                "homework_id",
                homework.id
            )
            .order("question_number");


    if (questionsError) {
        console.error(
            "Could not load homework questions:",
            questionsError
        );
        throw new Error(
            "Unable to load the homework questions right now."
        );
    }

    const questionList =
        questions ?? [];


    const questionIds =
        questionList.map(
            (question) => question.id
        );


    let options: {
        id: string;
        question_id: string;
        option_text: string;
        option_order: number;
    }[] = [];


    if (questionIds.length > 0) {
        const {
            data,
            error: optionsError,
        } =
            await supabase
                .from(
                    "homework_question_options"
                )
                .select(`
          id,
          question_id,
          option_text,
          option_order
        `)
                .in(
                    "question_id",
                    questionIds
                )
                .order("option_order");

        if (optionsError) {
            console.error(
                "Could not load homework options:",
                optionsError
            );
            throw new Error(
                "Unable to load the homework choices right now."
            );
        }

        options = data ?? [];
    }


    // =====================================================
    // EXISTING SUBMISSION
    // =====================================================

    const {
        data: submission,
        error: submissionError,
    } =
        await supabase
            .from(
                "homework_submissions"
            )
            .select(`
        id,
        status,
        score,
        auto_score,
        feedback,
        submitted_at
      `)
            .eq(
                "homework_id",
                homework.id
            )
            .eq(
                "student_id",
                user.id
            )
            .maybeSingle();

    if (submissionError) {
        console.error(
            "Could not load homework submission:",
            submissionError
        );
        throw new Error(
            "Unable to load your homework attempt right now."
        );
    }


    let gradedReview:
        | GradedHomeworkData
        | null = null;


    let answers: {
        id: string;
        question_id: string;

        answer_text:
        | string
        | null;

        selected_option_id:
        | string
        | null;

        boolean_answer:
        | boolean
        | null;

        file_path:
        | string
        | null;

        awarded_points:
        | number
        | null;

        feedback:
        | string
        | null;
    }[] = [];


    // =====================================================
    // GRADED RESULT
    // =====================================================

    if (
        submission?.status ===
        "graded"
    ) {

        const {
            data,
            error:
            gradedReviewError,
        } = await supabase.rpc(
            "get_student_graded_homework",
            {
                p_submission_id:
                    submission.id,
            }
        );


        if (gradedReviewError || !data) {
            console.error(
                "Could not load graded homework:",
                gradedReviewError ?? {
                    message:
                        "No graded homework result was returned.",
                }
            );
            throw new Error(
                "Unable to load your graded homework result right now."
            );
        }

        gradedReview =
            data as unknown as GradedHomeworkData;


        // =====================================================
        // ACTIVE SUBMISSION
        // =====================================================

    } else if (submission) {

        const {
            data,
            error: answersError,
        } =
            await supabase
                .from("homework_answers")
                .select(`
        id,
        question_id,
        answer_text,
        selected_option_id,
        boolean_answer,
        file_path,
        awarded_points,
        feedback
      `)
                .eq(
                    "submission_id",
                    submission.id
                );


        if (answersError) {
            console.error(
                "Could not load homework answers:",
                answersError
            );
            throw new Error(
                "Unable to load your saved homework answers right now."
            );
        }

        answers = data ?? [];

    }



    return (
        <main className="min-h-screen bg-[#050914] text-white">

            <div className="pointer-events-none fixed -left-52 top-40 h-96 w-96 rounded-full bg-[#C6FF00]/5 blur-[140px]" />

            <div className="pointer-events-none fixed right-[-150px] top-20 h-96 w-96 rounded-full bg-[#7A5CFF]/10 blur-[150px]" />


            <div className="relative mx-auto max-w-5xl px-6 pb-24">

                <header className="flex h-24 items-center justify-between border-b border-white/10">

                    <TechloomLogo />

                    <div className="flex items-center gap-4">

                        <Link
                            href={`/lessons/${lesson.slug}`}
                            className="hidden text-sm text-white/40 hover:text-[#00E5FF] sm:block"
                        >
                            ← Lesson
                        </Link>

                        <LogoutButton />

                    </div>
                </header>


                <section className="py-12">

                    <p className="text-sm font-semibold tracking-[0.2em] text-[#7A5CFF]">
                        HOMEWORK
                    </p>

                    <h1 className="mt-3 text-4xl font-semibold">
                        {homework.title}
                    </h1>

                    {homework.instructions && (
                        <p className="mt-5 max-w-3xl whitespace-pre-wrap leading-7 text-white/45">
                            {
                                homework.instructions
                            }
                        </p>
                    )}

                    <div className="mt-6 flex flex-wrap gap-5 text-sm text-white/30">

                        <span>
                            {questionList.length}{" "}
                            questions
                        </span>

                        <span>
                            {homework.max_score}{" "}
                            points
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

                    </div>

                </section>


                {gradedReview ? (

                    <GradedHomeworkReview
                        data={
                            gradedReview
                        }
                    />

                ) : (

                    <QuizPlayer
                        homeworkId={
                            homework.id
                        }

                        maxScore={
                            homework.max_score
                        }

                        questions={
                            questionList
                        }

                        options={
                            options
                        }

                        initialSubmission={
                            submission
                        }

                        initialAnswers={
                            answers
                        }
                    />

                )}

            </div>
        </main>
    );
}