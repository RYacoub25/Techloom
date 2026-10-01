import Link from "next/link";
import { notFound } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

import QuizGradingForm from "./quiz-grading-form";


export const instant = false;


export default async function QuizGradingPage({
    params,
}: {
    params: Promise<{
        attemptId: string;
    }>;
}) {

    const {
        attemptId,
    } = await params;


    const supabase =
        await createClient();


    const {
        data,
        error,
    } = await supabase.rpc(
        "get_quiz_attempt_for_grading",
        {
            p_attempt_id:
                attemptId,
        }
    );


    if (
        error
    ) {
        console.error(
            "Could not load quiz attempt for grading:",
            error
        );

        throw new Error(
            "Unable to load this quiz attempt for grading right now."
        );
    }

    if (!data) {
        notFound();
    }

    if (
        !data.attempt ||
        !data.quiz ||
        !data.student ||
        !Array.isArray(data.questions)
    ) {
        console.error(
            "Quiz grading response was incomplete:",
            data
        );

        throw new Error(
            "The quiz grading data was incomplete."
        );
    }


    return (
        <div className="mx-auto max-w-5xl px-5 py-10 sm:px-6">

            <Link
                href="/admin/grading"
                className="text-sm text-white/35 transition hover:text-white"
            >
                ← Back to Grading
            </Link>


            <div className="mt-8">

                <p className="text-xs font-semibold tracking-[0.2em] text-[#7A5CFF]">
                    QUIZ GRADING
                </p>


                <h1 className="mt-3 text-3xl font-semibold">
                    {data.quiz.title}
                </h1>


                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/35">

                    <span>
                        {data.student.full_name}
                    </span>

                    {data.student.phone && (
                        <span>
                            {data.student.phone}
                        </span>
                    )}

                    <span>
                        Attempt{" "}
                        {data.attempt.attempt_number}
                    </span>

                </div>

            </div>


            <div className="mt-9">

                <QuizGradingForm
                    data={data}
                />

            </div>

        </div>
    );
}