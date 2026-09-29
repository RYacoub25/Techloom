import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LessonForm from "../../lesson-form";
import LessonVideoManager from "./lesson-video-manager";

export const instant = false;

export default async function EditLessonPage({
    params,
}: {
    params: Promise<{ lessonId: string }>;
}) {
    const { lessonId } = await params;

    const supabase = await createClient();

    const { data: lesson, error } = await supabase
        .from("lessons")
        .select(`
      id,
      course_id,
      title,
      slug,
      description,
      lesson_number,
      curriculum_code,
      unit_number,
      unit_title,
      estimated_duration_minutes,
      price_piasters,
      is_free,
      is_published
    `)
        .eq("id", lessonId)
        .single();

    if (error || !lesson) {
        console.error("Could not load lesson:", error);
        notFound();
    }
    const { data: lessonContent } =
        await supabase
            .from("lesson_content")
            .select(`
      video_asset_id,
      video_playback_id
    `)
            .eq(
                "lesson_id",
                lessonId
            )
            .maybeSingle();
    return (
        <main className="mx-auto max-w-4xl px-6 py-14">
            <p className="text-sm font-semibold tracking-[0.2em] text-[#00E5FF]">
                COURSE MANAGEMENT
            </p>

            <h1 className="mt-3 text-4xl font-semibold">
                Edit lesson
            </h1>

            <p className="mt-3 text-white/40">
                Update lesson {lesson.lesson_number}: {lesson.title}
            </p>

            <LessonForm
                courseId={lesson.course_id}
                lesson={lesson}
            />
            <div className="mt-10">
                <LessonVideoManager
                    lessonId={lessonId}
                    currentAssetId={
                        lessonContent?.video_asset_id ??
                        null
                    }
                    currentPlaybackId={
                        lessonContent?.video_playback_id ??
                        null
                    }
                />
            </div>
        </main>
    );
}