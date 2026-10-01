import { createClient } from "@/lib/supabase/server";
import LessonForm from "../lesson-form";

export const instant = false;

type NewLessonPageProps = {
    searchParams: Promise<{ course?: string }>;
};

export default async function NewLessonPage({ searchParams }: NewLessonPageProps) {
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

    if (!course) {
        return (
            <main className="mx-auto max-w-4xl px-6 py-14">
                <div className="rounded-3xl border border-red-400/20 bg-red-400/10 p-8 text-red-200">
                    No course is available for this lesson.
                </div>
            </main>
        );
    }

    return (
        <main className="mx-auto max-w-4xl px-6 py-14">

            <p className="text-sm font-semibold tracking-[0.2em] text-[#00E5FF]">
                COURSE MANAGEMENT
            </p>

            <h1 className="mt-3 text-4xl font-semibold">
                Create lesson
            </h1>

            <p className="mt-3 text-white/40">
                Add a new lesson to the {course.title} curriculum.
            </p>

            <div className="mt-8 flex flex-wrap gap-2">
                {courses?.map((item) => (
                    <a
                        key={item.id}
                        href={`/admin/lessons/new?course=${encodeURIComponent(item.slug)}`}
                        className={
                            item.id === course.id
                                ? "rounded-xl bg-[#00E5FF]/15 px-4 py-2 text-sm font-medium text-[#00E5FF]"
                                : "rounded-xl border border-white/10 px-4 py-2 text-sm text-white/50 hover:border-[#00E5FF]/30 hover:text-white"
                        }
                    >
                        {item.title}
                    </a>
                ))}
            </div>

            <LessonForm courseId={course.id} />

        </main>
    );
}