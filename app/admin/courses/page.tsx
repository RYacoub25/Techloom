import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

export default async function AdminCoursesPage() {
    const supabase = await createClient();
    const { data: courses, error } = await supabase
        .from("courses")
        .select("id, title, slug, description, display_order, is_published, lessons(id)")
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: true });

    if (error) {
        console.error("Could not load admin courses:", error);
        throw new Error("Unable to load courses right now.");
    }

    return (
        <main className="mx-auto max-w-7xl px-5 py-10 sm:px-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p className="text-xs font-semibold tracking-[0.2em] text-[#00E5FF]">COURSES</p>
                    <h1 className="mt-3 text-3xl font-semibold">Course management</h1>
                    <p className="mt-2 text-sm text-white/35">Create and organize the learning paths available on Techloom.</p>
                </div>
                <Link href="/admin/courses/new" className="inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-5 text-sm font-semibold text-[#050914]">+ New course</Link>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-2">
                {(courses ?? []).map((course) => (
                    <article key={course.id} className="rounded-3xl border border-white/10 bg-[#0b1020] p-6">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <h2 className="text-xl font-semibold">{course.title}</h2>
                                <p className="mt-1 text-xs text-white/35">/{course.slug}</p>
                            </div>
                            <span className={`rounded-full px-3 py-1 text-[10px] font-semibold ${course.is_published ? "bg-[#C6FF00]/10 text-[#C6FF00]" : "bg-white/5 text-white/40"}`}>
                                {course.is_published ? "PUBLISHED" : "DRAFT"}
                            </span>
                        </div>
                        <p className="mt-4 min-h-12 text-sm leading-6 text-white/40">{course.description ?? "No description yet."}</p>
                        <div className="mt-5 flex items-center justify-between text-xs text-white/35">
                            <span>{course.lessons.length} lessons</span>
                            <span>Order {course.display_order}</span>
                        </div>
                        <div className="mt-5 flex flex-wrap gap-2">
                            <Link href={`/admin/courses/${course.id}`} className="rounded-xl border border-[#7A5CFF]/20 bg-[#7A5CFF]/5 px-4 py-2 text-sm font-medium text-[#A99AFF]">Details</Link>
                            <Link href={`/admin/courses/${course.id}/edit`} className="rounded-xl border border-[#00E5FF]/20 bg-[#00E5FF]/5 px-4 py-2 text-sm font-medium text-[#00E5FF]">Edit</Link>
                            <Link href={`/admin/lessons?course=${encodeURIComponent(course.slug)}`} className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/60">Lessons</Link>
                            <Link href={`/admin/quizzes?course=${encodeURIComponent(course.slug)}`} className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/60">Quizzes</Link>
                        </div>
                    </article>
                ))}
            </div>
        </main>
    );
}
