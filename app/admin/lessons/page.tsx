import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { LessonActions } from "./lesson-actions";

export const instant = false;

type AdminLessonsPageProps = {
    searchParams: Promise<{ course?: string }>;
};

export default async function AdminLessonsPage({
    searchParams,
}: AdminLessonsPageProps) {
    const supabase = await createClient();
    const { course: courseSlug } = await searchParams;

    const { data: courses, error: coursesError } = await supabase
        .from("courses")
        .select("id, title, slug")
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: true });

    if (coursesError) {
        console.error("Could not load lesson courses:", coursesError);
        throw new Error("Unable to load courses right now.");
    }

    const course =
        courses?.find((item) => item.slug === courseSlug) ??
        courses?.find((item) => item.slug === "programming-baccalaureate") ??
        courses?.[0];

    const { data: lessons } = course
        ? await supabase
            .from("lessons")
            .select(`
          id,
          title,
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
            .eq("course_id", course.id)
            .order("unit_number", { ascending: true, nullsFirst: false })
            .order("lesson_number", { ascending: true })
        : { data: [] };

    return (
        <main className="mx-auto max-w-7xl px-6 py-14">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p className="text-sm font-semibold tracking-[0.2em] text-[#00E5FF]">
                        COURSE MANAGEMENT
                    </p>

                    <h1 className="mt-3 text-4xl font-semibold">
                        Lessons
                    </h1>

                    <p className="mt-3 text-white/40">
                        {course.title}
                    </p>
                </div>

                <Link
                    href={`/admin/lessons/new?course=${encodeURIComponent(course.slug)}`}
                    className="flex h-12 items-center justify-center rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-6 font-semibold text-[#050914]"
                >
                    + New Lesson
                </Link>
            </div>

            <div className="mt-8 flex flex-wrap gap-2">
                {courses?.map((item) => (
                    <Link
                        key={item.id}
                        href={`/admin/lessons?course=${encodeURIComponent(item.slug)}`}
                        className={
                            item.id === course?.id
                                ? "rounded-xl bg-[#00E5FF]/15 px-4 py-2 text-sm font-medium text-[#00E5FF]"
                                : "rounded-xl border border-white/10 px-4 py-2 text-sm text-white/50 hover:border-[#00E5FF]/30 hover:text-white"
                        }
                    >
                        {item.title}
                    </Link>
                ))}
            </div>

            <div className="mt-10 space-y-4">
                {(lessons ?? []).map((lesson) => (
                    <div
                        key={lesson.id}
                        className="grid gap-6 rounded-3xl border border-white/10 bg-[#0b1020] p-6 sm:grid-cols-[70px_1fr_auto] sm:items-center"
                    >
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5 font-semibold text-white/40">
                            {String(lesson.lesson_number).padStart(2, "0")}
                        </div>

                        <div>
                            <div className="flex flex-wrap items-center gap-3">
                                <h2 className="text-lg font-semibold">
                                    {lesson.title}
                                </h2>

                                <span
                                    className={`rounded-full px-3 py-1 text-xs font-semibold ${lesson.is_published
                                        ? "bg-[#C6FF00]/10 text-[#C6FF00]"
                                        : "bg-white/5 text-white/30"
                                        }`}
                                >
                                    {lesson.is_published
                                        ? "PUBLISHED"
                                        : "DRAFT"}
                                </span>
                            </div>

                            <p className="mt-2 text-xs font-medium tracking-wide text-[#00E5FF]/70">
                                Unit {lesson.unit_number ?? "—"}
                                {lesson.unit_title ? ` · ${lesson.unit_title}` : ""}
                                {lesson.curriculum_code ? ` · ${lesson.curriculum_code}` : ""}
                            </p>

                            {lesson.description && (
                                <p className="mt-2 max-w-2xl text-sm text-white/40">
                                    {lesson.description}
                                </p>
                            )}

                            <div className="mt-3 flex flex-wrap gap-4 text-xs text-white/30">
                                {lesson.estimated_duration_minutes && (
                                    <span>
                                        {lesson.estimated_duration_minutes} min
                                    </span>
                                )}

                                <span>
                                    {lesson.is_free
                                        ? "Free"
                                        : `${(
                                            lesson.price_piasters / 100
                                        ).toLocaleString("en-EG")} EGP`}
                                </span>
                            </div>
                        </div>

                        <LessonActions
                            lessonId={lesson.id}
                            lessonTitle={lesson.title}
                            isPublished={lesson.is_published}
                        />
                    </div>
                ))}

                {(lessons ?? []).length === 0 && (
                    <div className="rounded-3xl border border-dashed border-white/10 p-12 text-center">
                        <p className="text-lg font-medium">
                            No lessons yet.
                        </p>

                        <p className="mt-2 text-sm text-white/40">
                            Create the first lesson for this course.
                        </p>
                    </div>
                )}
            </div>
        </main>
    );
}