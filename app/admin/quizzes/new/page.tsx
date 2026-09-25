import Link from "next/link";

import {
    createClient,
} from "@/lib/supabase/server";

import QuizBuilder from "../quiz-builder";


export const instant =
    false;


export default async function NewQuizPage() {

    const supabase =
        await createClient();


    const {
        data: lessons,
    } = await supabase
        .from("lessons")
        .select(`
      id,
      title,
      description,
      unit_number,
      lesson_number
    `)
        .order(
            "unit_number",
            {
                ascending: true,
            }
        )
        .order(
            "lesson_number",
            {
                ascending: true,
            }
        );


    return (
        <div className="mx-auto max-w-5xl px-5 py-10 sm:px-6">

            <Link
                href="/admin/quizzes"
                className="text-sm text-white/35 transition hover:text-white"
            >
                ← Back to Quizzes
            </Link>


            <div className="mt-7">

                <p className="text-xs font-semibold tracking-[0.2em] text-[#7A5CFF]">
                    NEW QUIZ
                </p>

                <h1 className="mt-3 text-3xl font-semibold">
                    Create Quiz
                </h1>

                <p className="mt-2 text-sm text-white/35">
                    Configure the quiz and add its questions.
                </p>

            </div>


            <div className="mt-9">

                <QuizBuilder
                    lessons={
                        lessons ?? []
                    }
                />

            </div>

        </div>
    );
}