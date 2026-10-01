import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import CourseForm from "../../course-form";

export default async function EditCoursePage({ params }: { params: Promise<{ courseId: string }> }) {
    const { courseId } = await params;
    const supabase = await createClient();
    const { data: course, error } = await supabase
        .from("courses")
        .select("id, title, slug, description, cover_image_url, display_order, is_published")
        .eq("id", courseId)
        .single();

    if (error || !course) {
        notFound();
    }

    return (
        <main className="mx-auto max-w-3xl px-5 py-10 sm:px-6">
            <Link href="/admin/courses" className="text-sm text-white/40 hover:text-white">← Back to courses</Link>
            <p className="mt-8 text-xs font-semibold tracking-[0.2em] text-[#00E5FF]">COURSE MANAGEMENT</p>
            <h1 className="mt-3 text-3xl font-semibold">Edit course</h1>
            <CourseForm course={course} />
        </main>
    );
}
