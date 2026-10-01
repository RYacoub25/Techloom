import Link from "next/link";

import {
    createClient,
} from "@/lib/supabase/server";

import QuizBuilder from "../quiz-builder";


export const instant =
    false;

type NewQuizPageProps = {
    searchParams: Promise<{ course?: string }>;
};

export default async function NewQuizPage({ searchParams }: NewQuizPageProps) {

    const supabase =
        await createClient();
    const { course: courseSlug } = await searchParams;

    const { data: courses, error: coursesError } = await supabase
        .from("courses")
        .select("id, title, slug")
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: true });

    if (coursesError) {
        console.error("Could not load quiz courses:", coursesError);
        throw new Error("Unable to load courses right now.");
    }

    const selectedCourse =
        courses?.find((course) => course.slug === courseSlug) ?? null;

    const {
        data: lessons,
    } = await supabase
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
        .eq(
            "course_id",
            selectedCourse?.id ?? "00000000-0000-0000-0000-000000000000"
        )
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

    const builderLessons = (lessons ?? []).map((lesson) => ({
        ...lesson,
        course: Array.isArray(lesson.course)
            ? lesson.course[0] ?? null
            : lesson.course,
    }));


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
                    Choose a course first, then configure the quiz and add its questions.
                </p>

            </div>

            <div className="mt-7 flex flex-wrap gap-2">
                {courses?.map((course) => (
                    <Link
                        key={course.id}
                        href={`/admin/quizzes/new?course=${encodeURIComponent(course.slug)}`}
                        className={
                            course.id === selectedCourse?.id
                                ? "rounded-xl bg-[#7A5CFF]/15 px-4 py-2 text-sm font-medium text-[#A99AFF]"
                                : "rounded-xl border border-white/10 px-4 py-2 text-sm text-white/50 hover:border-[#7A5CFF]/30 hover:text-white"
                        }
                    >
                        {course.title}
                    </Link>
                ))}
            </div>

            <div className="mt-9">

                <QuizBuilder
                    lessons={
                        builderLessons
                    }
                    courses={courses ?? []}
                />

            </div>

        </div>
    );
}