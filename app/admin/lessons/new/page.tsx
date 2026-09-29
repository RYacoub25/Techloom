import { createClient } from "@/lib/supabase/server";
import LessonForm from "../lesson-form";

export const instant = false;

export default async function NewLessonPage() {
    const supabase = await createClient();

    const { data: course } = await supabase
        .from("courses")
        .select("id")
        .eq("slug", "programming-baccalaureate")
        .single();

    if (!course) {
        return (
            <main className="mx-auto max-w-4xl px-6 py-14">
                <div className="rounded-3xl border border-red-400/20 bg-red-400/10 p-8 text-red-200">
                    Programming course could not be found.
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
                Add a new lesson to Hakim Magdy&apos;s Programming
                curriculum.
            </p>

            <LessonForm courseId={course.id} />

        </main>
    );
}