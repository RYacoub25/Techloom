import { redirect } from "next/navigation";

import StudentHeader from "@/components/student-header";

import {
    createClient,
} from "@/lib/supabase/server";

import QuizPlayer from "./quiz-player";


export const instant = false;


export default async function QuizAttemptPage({
    params,
}: {
    params: Promise<{
        quizId: string;
        attemptId: string;
    }>;
}) {

    const {
        quizId,
        attemptId,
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
        data,
        error,
    } = await supabase.rpc(
        "get_quiz_attempt",
        {
            p_attempt_id:
                attemptId,
        }
    );


    if (
        error ||
        !data
    ) {
        redirect(
            `/quizzes/${quizId}`
        );
    }


    if (
        data.attempt.quiz_id !==
        quizId
    ) {
        redirect("/quizzes");
    }


    if (
        data.attempt.status !==
        "in_progress"
    ) {
        redirect(
            `/quizzes/${quizId}`
        );
    }


    return (
        <main className="min-h-screen bg-[#050914] text-white">

            <StudentHeader />


            <div className="mx-auto max-w-4xl px-5 py-10 sm:px-6">

                <QuizPlayer
                    data={data}
                />

            </div>

        </main>
    );
}