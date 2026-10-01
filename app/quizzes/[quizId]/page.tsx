import { redirect } from "next/navigation";

import StudentHeader from "@/components/student-header";

import {
    createClient,
} from "@/lib/supabase/server";

import QuizStartScreen from "./quiz-start-screen";


export const instant = false;


export default async function QuizzesPage({
    params,
}: {
    params: Promise<{
        quizId: string;
    }>;
}) {

    const {
        quizId,
    } = await params;


    const supabase =
        await createClient();


    const {
        data: { user },
    } =
        await supabase.auth.getUser();


    if (!user) {
        redirect("/auth/login");
    }


    const {
        data: quiz,
        error: quizError,
    } = await supabase
        .from("quizzes")
        .select(`
      id,
      title,
      description,
      time_limit_minutes,
      max_attempts,
      pass_percent,
      max_score,
      show_results_immediately,
      show_correct_answers
    `)
        .eq("id", quizId)
        .eq("is_published", true)
        .maybeSingle();

    if (quizError) {
        console.error(
            "Could not load quiz:",
            quizError
        );

        throw new Error(
            "Unable to load this quiz right now."
        );
    }

    if (!quiz) {
        redirect("/quizzes");
    }


    const {
        data: attempts,
        error: attemptsError,
    } = await supabase
        .from("quiz_attempts")
        .select(`
      id,
      attempt_number,
      status,
      score,
      percentage,
      passed,
      started_at,
      expires_at
    `)
        .eq(
            "quiz_id",
            quizId
        )
        .eq(
            "student_id",
            user.id
        )
        .order(
            "attempt_number",
            {
                ascending: false,
            }
        );

    if (attemptsError) {
        console.error(
            "Could not load quiz attempts:",
            attemptsError
        );

        throw new Error(
            "Unable to load your quiz attempts right now."
        );
    }

    if (
        !Array.isArray(attempts) ||
        attempts.some(
            (attempt) =>
                typeof attempt.id !== "string" ||
                typeof attempt.attempt_number !==
                    "number" ||
                typeof attempt.status !== "string"
        )
    ) {
        console.error(
            "Quiz attempts response was incomplete:",
            attempts
        );

        throw new Error(
            "The quiz attempts data was incomplete."
        );
    }


    return (
        <main className="min-h-screen bg-[#050914] text-white">

            <StudentHeader />


            <div className="mx-auto max-w-4xl px-5 py-10 sm:px-6">

                <QuizStartScreen
                    quiz={quiz}
                    attempts={
                        attempts
                    }
                />

            </div>

        </main>
    );
}