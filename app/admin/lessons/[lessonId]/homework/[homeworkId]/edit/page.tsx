import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

import HomeworkManager from "../../homework-manager";

export const instant = false;

export default async function EditHomeworkPage({
    params,
}: {
    params: Promise<{
        lessonId: string;
        homeworkId: string;
    }>;
}) {
    const {
        lessonId,
        homeworkId,
    } = await params;

    const supabase =
        await createClient();


    const {
        data: lesson,
        error: lessonError,
    } =
        await supabase
            .from("lessons")
            .select(`
        id,
        title,
        description
      `)
            .eq("id", lessonId)
            .single();

    if (lessonError) {
        console.error(
            "Could not load lesson for homework editing:",
            lessonError
        );
        throw new Error(
            "Unable to load this lesson right now."
        );
    }

    if (!lesson) {
        notFound();
    }


    const {
        data: builder,
        error,
    } = await supabase.rpc(
        "get_homework_builder",
        {
            p_homework_id:
                homeworkId,
        }
    );


    if (error || !builder) {
        console.error(
            "Could not load homework:",
            error
        );

        notFound();
    }


    return (
        <main className="mx-auto max-w-6xl px-6 py-14">

            <p className="text-sm font-semibold tracking-[0.2em] text-[#00E5FF]">
                EDIT HOMEWORK
            </p>

            <h1 className="mt-3 text-4xl font-semibold">
                {lesson.title}
            </h1>

            {lesson.description && (
                <p className="mt-2 text-white/40">
                    {lesson.description}
                </p>
            )}

            <HomeworkManager
                lessonId={lessonId}
                initialHomeworks={[]}
                initialBuilder={
                    builder
                }
            />

        </main>
    );
}