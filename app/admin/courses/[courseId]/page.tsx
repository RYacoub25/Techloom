import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function AdminCourseDetailsPage({
    params,
}: {
    params: Promise<{ courseId: string }>;
}) {
    const { courseId } = await params;
    const supabase = await createClient();

    const { data: course, error: courseError } = await supabase
        .from("courses")
        .select(`
            id,
            title,
            slug,
            description,
            cover_image_url,
            display_order,
            is_published,
            lessons (
                id,
                title,
                lesson_number,
                is_published
            )
        `)
        .eq("id", courseId)
        .single();

    if (courseError) {
        console.error("Could not load admin course:", courseError);
        throw new Error("Unable to load this course right now.");
    }

    if (!course) {
        notFound();
    }

    const lessonIds = course.lessons.map((lesson) => lesson.id);
    const { count: quizCount, error: quizError } = await supabase
        .from("quizzes")
        .select("id", { count: "exact", head: true })
        .eq("course_id", course.id);

    if (quizError) {
        console.error("Could not load admin course quiz count:", quizError);
        throw new Error("Unable to load this course quizzes right now.");
    }

    const publishedLessons = course.lessons.filter(
        (lesson) => lesson.is_published
    ).length;

    return (
        <main className="mx-auto max-w-7xl px-5 py-10 sm:px-6">
            <Link
                href="/admin/courses"
                className="text-sm text-white/40 hover:text-white"
            >
                ← Back to courses
            </Link>

            <section className="mt-8 rounded-[30px] border border-white/10 bg-[#0b1020] p-7 sm:p-9">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                        <div className="flex flex-wrap items-center gap-3">
                            <p className="text-xs font-semibold tracking-[0.2em] text-[#00E5FF]">
                                COURSE DETAILS
                            </p>
                            <span
                                className={`rounded-full px-3 py-1 text-[10px] font-semibold ${
                                    course.is_published
                                        ? "bg-[#C6FF00]/10 text-[#C6FF00]"
                                        : "bg-white/5 text-white/40"
                                }`}
                            >
                                {course.is_published ? "PUBLISHED" : "DRAFT"}
                            </span>
                        </div>
                        <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">
                            {course.title}
                        </h1>
                        <p className="mt-2 text-sm text-white/35">/{course.slug}</p>
                        <p className="mt-5 max-w-3xl text-sm leading-7 text-white/50">
                            {course.description ?? "No course description yet."}
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Link
                            href={`/admin/courses/${course.id}/edit`}
                            className="rounded-xl border border-[#00E5FF]/20 bg-[#00E5FF]/5 px-4 py-2.5 text-sm font-medium text-[#00E5FF]"
                        >
                            Edit course
                        </Link>
                        <Link
                            href={`/courses/${course.slug}`}
                            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white/60"
                        >
                            Student view
                        </Link>
                    </div>
                </div>

                <div className="mt-8 grid gap-3 sm:grid-cols-3">
                    <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
                        <p className="text-xs text-white/30">Lessons</p>
                        <p className="mt-2 text-3xl font-semibold">{course.lessons.length}</p>
                        <p className="mt-1 text-xs text-white/30">
                            {publishedLessons} published
                        </p>
                    </div>
                    <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
                        <p className="text-xs text-white/30">Quizzes</p>
                        <p className="mt-2 text-3xl font-semibold">{quizCount ?? 0}</p>
                        <p className="mt-1 text-xs text-white/30">Assigned to this course</p>
                    </div>
                    <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
                        <p className="text-xs text-white/30">Display order</p>
                        <p className="mt-2 text-3xl font-semibold">{course.display_order}</p>
                        <p className="mt-1 text-xs text-white/30">Catalog position</p>
                    </div>
                </div>
            </section>

            <section className="mt-8 rounded-[30px] border border-white/10 bg-[#0b1020] p-7 sm:p-9">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.2em] text-[#C6FF00]">
                            COURSE CONTENT
                        </p>
                        <h2 className="mt-2 text-2xl font-semibold">Lessons</h2>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Link
                            href={`/admin/lessons?course=${encodeURIComponent(course.slug)}`}
                            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/60"
                        >
                            Manage lessons
                        </Link>
                        <Link
                            href={`/admin/lessons/new?course=${encodeURIComponent(course.slug)}`}
                            className="rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-4 py-2 text-sm font-semibold text-[#050914]"
                        >
                            + Add lesson
                        </Link>
                    </div>
                </div>

                <div className="mt-6 space-y-2">
                    {course.lessons
                        .slice()
                        .sort(
                            (a, b) =>
                                (a.lesson_number ?? 0) - (b.lesson_number ?? 0)
                        )
                        .map((lesson) => (
                            <div
                                key={lesson.id}
                                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-4 py-3"
                            >
                                <div className="flex items-center gap-3">
                                    <span className="text-xs text-white/30">
                                        {String(lesson.lesson_number ?? "—").padStart(2, "0")}
                                    </span>
                                    <span className="text-sm font-medium">{lesson.title}</span>
                                </div>
                                <span
                                    className={`text-[10px] font-semibold ${
                                        lesson.is_published
                                            ? "text-[#C6FF00]"
                                            : "text-white/30"
                                    }`}
                                >
                                    {lesson.is_published ? "PUBLISHED" : "DRAFT"}
                                </span>
                            </div>
                        ))}

                    {course.lessons.length === 0 && (
                        <p className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-sm text-white/35">
                            No lessons have been added to this course yet.
                        </p>
                    )}
                </div>
            </section>

            <section className="mt-8 grid gap-4 md:grid-cols-2">
                <Link
                    href={`/admin/quizzes?course=${encodeURIComponent(course.slug)}`}
                    className="rounded-3xl border border-white/10 bg-[#0b1020] p-6 transition hover:border-[#7A5CFF]/30"
                >
                    <p className="text-xs font-semibold tracking-[0.18em] text-[#A99AFF]">
                        ASSESSMENTS
                    </p>
                    <h2 className="mt-3 text-xl font-semibold">Manage course quizzes</h2>
                    <p className="mt-2 text-sm leading-6 text-white/40">
                        Review and edit quizzes assigned to {course.title}.
                    </p>
                </Link>
                <Link
                    href="/admin/access"
                    className="rounded-3xl border border-white/10 bg-[#0b1020] p-6 transition hover:border-[#00E5FF]/30"
                >
                    <p className="text-xs font-semibold tracking-[0.18em] text-[#67EDFF]">
                        ACCESS
                    </p>
                    <h2 className="mt-3 text-xl font-semibold">Manage student access</h2>
                    <p className="mt-2 text-sm leading-6 text-white/40">
                        Use the existing access workflow to grant or review lesson access for this course.
                    </p>
                </Link>
            </section>
        </main>
    );
}
