import Link from "next/link";
import { redirect } from "next/navigation";

import StudentHeader from "@/components/student-header";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

type CourseRow = {
    id: string;
    title: string;
    slug: string;
    description: string | null;
    cover_image_url: string | null;
    display_order: number;
    lessons: {
        id: string;
        is_free: boolean;
        is_published: boolean;
    }[];
};

export default async function CoursesPage() {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect("/auth/login");
    }

    const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role, onboarding_completed")
        .eq("id", user.id)
        .single();

    if (profileError) {
        console.error("Could not load courses profile:", profileError);
        throw new Error("Unable to load your profile right now.");
    }

    if (!profile) {
        redirect("/auth/login");
    }

    if (profile.role !== "admin" && !profile.onboarding_completed) {
        redirect("/auth/onboarding");
    }

    const { data, error: coursesError } = await supabase
        .from("courses")
        .select(`
            id,
            title,
            slug,
            description,
            cover_image_url,
            display_order,
            lessons (
                id,
                is_free,
                is_published
            )
        `)
        .eq("is_published", true)
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: true });

    if (coursesError) {
        console.error("Could not load course catalog:", coursesError);
        throw new Error("Unable to load courses right now.");
    }

    const courses = (data ?? []) as CourseRow[];
    const lessonIds = courses.flatMap((course) =>
        course.lessons
            .filter((lesson) => lesson.is_published)
            .map((lesson) => lesson.id)
    );

    const [{ data: purchases, error: purchasesError }, { data: progress, error: progressError }] =
        profile.role === "admin"
            ? [{ data: [], error: null }, { data: [], error: null }]
            : await Promise.all([
                  supabase
                      .from("purchases")
                      .select("lesson_id")
                      .eq("student_id", user.id)
                      .in("lesson_id", lessonIds.length > 0 ? lessonIds : ["00000000-0000-0000-0000-000000000000"]),
                  supabase
                      .from("lesson_progress")
                      .select("lesson_id, completed_at")
                      .eq("student_id", user.id)
                      .in("lesson_id", lessonIds.length > 0 ? lessonIds : ["00000000-0000-0000-0000-000000000000"]),
              ]);

    if (purchasesError || progressError) {
        console.error("Could not load course access:", purchasesError ?? progressError);
        throw new Error("Unable to load your course access right now.");
    }

    const purchasedLessonIds = new Set((purchases ?? []).map((purchase) => purchase.lesson_id));
    const completedLessonIds = new Set(
        (progress ?? [])
            .filter((item) => item.completed_at)
            .map((item) => item.lesson_id)
    );

    return (
        <main className="min-h-screen bg-[#050914] text-white">
            <StudentHeader />
            <div className="relative mx-auto max-w-7xl px-5 py-12 sm:px-6 sm:py-16">
                <div className="pointer-events-none absolute -left-40 top-0 h-96 w-96 rounded-full bg-[#00E5FF]/5 blur-[150px]" />
                <div className="pointer-events-none absolute right-[-180px] top-20 h-96 w-96 rounded-full bg-[#7A5CFF]/10 blur-[150px]" />

                <section className="relative">
                    <p className="text-xs font-semibold tracking-[0.2em] text-[#00E5FF]">
                        TECHLOOM COURSES
                    </p>
                    <p className="mt-3 text-xs font-semibold tracking-[0.2em] text-white/35">
                        WHERE TECH MEETS CREATIVITY.
                    </p>
                    <h1 className="mt-3 text-4xl font-semibold sm:text-6xl">
                        Learn. Build. Create.
                    </h1>
                    <p className="mt-5 max-w-2xl text-lg leading-8 text-white/45">
                        Explore practical programming and AI courses, then continue learning at your own pace.
                    </p>
                </section>

                <section className="relative mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {courses.map((course) => {
                        const lessons = course.lessons.filter((lesson) => lesson.is_published);
                        const accessibleLessons = lessons.filter(
                            (lesson) =>
                                profile.role === "admin" ||
                                lesson.is_free ||
                                purchasedLessonIds.has(lesson.id)
                        ).length;
                        const completedLessons = lessons.filter((lesson) =>
                            completedLessonIds.has(lesson.id)
                        ).length;
                        const progressPercent =
                            lessons.length > 0
                                ? Math.round((completedLessons / lessons.length) * 100)
                                : 0;

                        return (
                            <article
                                key={course.id}
                                className="flex min-h-[310px] flex-col rounded-[28px] border border-white/10 bg-[#0b1020] p-6 transition hover:-translate-y-1 hover:border-[#00E5FF]/30"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="rounded-full border border-[#00E5FF]/20 bg-[#00E5FF]/10 px-3 py-1 text-[11px] font-semibold tracking-[0.12em] text-[#00E5FF]">
                                        COURSE
                                    </span>
                                    <span className="text-xs text-white/35">
                                        {lessons.length} {lessons.length === 1 ? "lesson" : "lessons"}
                                    </span>
                                </div>

                                <h2 className="mt-8 text-2xl font-semibold">{course.title}</h2>
                                <p className="mt-3 flex-1 text-sm leading-6 text-white/45">
                                    {course.description ?? "A practical Techloom learning path."}
                                </p>

                                <div className="mt-6">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-white/35">
                                            {accessibleLessons > 0 ? "Available lessons" : "Course access"}
                                        </span>
                                        <span className="font-semibold text-[#C6FF00]">
                                            {profile.role === "admin"
                                                ? "Admin preview"
                                                : `${progressPercent}% complete`}
                                        </span>
                                    </div>
                                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                                        <div
                                            className="h-full rounded-full bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF]"
                                            style={{ width: `${progressPercent}%` }}
                                        />
                                    </div>
                                </div>

                                <Link
                                    href={`/courses/${course.slug}`}
                                    className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-5 text-sm font-semibold text-[#050914]"
                                >
                                    {progressPercent > 0 ? "Continue learning →" : "View course →"}
                                </Link>
                            </article>
                        );
                    })}
                </section>

                {courses.length === 0 && (
                    <div className="relative mt-12 rounded-3xl border border-dashed border-white/10 p-16 text-center">
                        <p className="font-medium">No published courses yet.</p>
                        <p className="mt-2 text-sm text-white/35">
                            Published courses will appear here.
                        </p>
                    </div>
                )}
            </div>
        </main>
    );
}