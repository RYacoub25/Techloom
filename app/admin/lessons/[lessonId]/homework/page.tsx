import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import HomeworkManager from "./homework-manager";

export const instant = false;

export default async function LessonHomeworkPage({
    params,
}: {
    params: Promise<{ lessonId: string }>;
}) {
    const { lessonId } = await params;

    const supabase = await createClient();

    const { data: lesson } = await supabase
        .from("lessons")
        .select(`
      id,
      title,
      description,
      curriculum_code
    `)
        .eq("id", lessonId)
        .single();

    if (!lesson) {
        notFound();
    }

    const { data: homeworks } = await supabase
        .from("homeworks")
        .select(`
      id,
      title,
      instructions,
      homework_type,
      max_score,
      due_at,
      is_published
    `)
        .eq("lesson_id", lessonId)
        .order("created_at", {
            ascending: false,
        });

    return (
        <main className="mx-auto max-w-6xl px-6 py-14">
            <p className="text-sm font-semibold tracking-[0.2em] text-[#00E5FF]">
                HOMEWORK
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
                lessonId={lesson.id}
                initialHomeworks={homeworks ?? []}
            />
        </main>
    );
}