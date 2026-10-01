import Link from "next/link";
import {
    notFound,
} from "next/navigation";

import {
    createClient,
} from "@/lib/supabase/server";

import QuizBuilder from "../../quiz-builder";


export const instant =
    false;


export default async function EditQuizPage({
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


    const [
        quizResult,
        lessonsResult,
        coursesResult,
        quizCourseResult,
    ] = await Promise.all([

        supabase.rpc(
            "get_quiz_builder",
            {
                p_quiz_id:
                    quizId,
            }
        ),

        supabase
            .from("lessons")
            .select(`
        id,
        title,
        description,
        unit_number,
        lesson_number,
        course:courses (
          id,
          title,
          slug
        )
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
            ),

        supabase
            .from("courses")
            .select("id, title, slug")
            .order("display_order", { ascending: true })
            .order("created_at", { ascending: true }),

        supabase
            .from("quizzes")
            .select("course_id, lesson_id")
            .eq("id", quizId)
            .single(),
    ]);


    if (
        quizResult.error ||
        !quizResult.data
    ) {
        notFound();
    }

    const builderLessons = (lessonsResult.data ?? []).map((lesson) => ({
        ...lesson,
        course: Array.isArray(lesson.course)
            ? lesson.course[0] ?? null
            : lesson.course,
    }));
    const initialQuiz = {
        ...quizResult.data,
        course_id:
            quizCourseResult.data?.course_id ??
            builderLessons.find(
                (lesson) => lesson.id === quizCourseResult.data?.lesson_id
            )?.course?.id ??
            null,
    };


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
                    EDIT QUIZ
                </p>

                <h1 className="mt-3 text-3xl font-semibold">
                    {quizResult.data.title}
                </h1>

            </div>


            <div className="mt-9">

                <QuizBuilder
                    lessons={
                        builderLessons
                    }
                    courses={coursesResult.data ?? []}
                    initialQuiz={
                        initialQuiz
                    }
                />

            </div>

        </div>
    );
}