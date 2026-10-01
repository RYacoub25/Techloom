import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import StudentHeader from "@/components/student-header";
import { createClient } from "@/lib/supabase/server";

type CoursePageProps = {
    params: Promise<{ slug: string }>;
};

type CourseQuiz = {
    id: string;
    title: string;
    description: string | null;
    unit_number: number | null;
    time_limit_minutes: number | null;
    max_score: number | null;
    is_published: boolean;
};

export default async function CoursePage({ params }: CoursePageProps) {
    const { slug } = await params;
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
        console.error("Could not load course profile:", profileError);
        throw new Error("Unable to load your profile right now.");
    }

    if (!profile) {
        redirect("/auth/login");
    }

    if (profile.role !== "admin" && !profile.onboarding_completed) {
        redirect("/auth/onboarding");
    }

    const { data: course, error: courseError } = await supabase
        .from("courses")
        .select(`
            id,
            title,
            slug,
            description,
            quizzes (
                id,
                title,
                description,
                unit_number,
                time_limit_minutes,
                max_score,
                is_published
            ),
            lessons (
                id,
                title,
                slug,
                description,
                lesson_number,
                unit_number,
                unit_title,
                estimated_duration_minutes,
                price_piasters,
                is_free,
                is_published
            )
        `)
        .eq("slug", slug)
        .eq("is_published", true)
        .single();

    if (courseError) {
        console.error("Could not load course:", courseError);
        throw new Error("Unable to load this course right now.");
    }

    if (!course) {
        notFound();
    }

    const lessons = (course.lessons ?? [])
        .filter((lesson) => lesson.is_published)
        .sort((a, b) => (a.lesson_number ?? 0) - (b.lesson_number ?? 0));
    const quizzes = (course.quizzes ?? [])
        .filter((quiz) => quiz.is_published)
        .sort((a, b) => (a.unit_number ?? 0) - (b.unit_number ?? 0)) as CourseQuiz[];
    const lessonIds = lessons.map((lesson) => lesson.id);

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
                      .select("lesson_id, progress_percent, completed_at")
                      .eq("student_id", user.id)
                      .in("lesson_id", lessonIds.length > 0 ? lessonIds : ["00000000-0000-0000-0000-000000000000"]),
              ]);

    if (purchasesError || progressError) {
        console.error("Could not load course progress:", purchasesError ?? progressError);
        throw new Error("Unable to load this course progress right now.");
    }

    const purchasedLessonIds = new Set((purchases ?? []).map((purchase) => purchase.lesson_id));
    const progressByLessonId = new Map(
        (progress ?? []).map((item) => [
            item.lesson_id,
            {
                progressPercent: Math.min(100, Math.max(0, Number(item.progress_percent) || 0)),
                completed: Boolean(item.completed_at),
            },
        ])
    );

    const completedCount = lessons.filter((lesson) =>
        progressByLessonId.get(lesson.id)?.completed
    ).length;
    const progressPercent =
        lessons.length > 0 ? Math.round((completedCount / lessons.length) * 100) : 0;

    return (
        <main className="min-h-screen bg-[#050914] text-white">
            <StudentHeader />
            <div className="relative mx-auto max-w-7xl px-5 py-12 sm:px-6 sm:py-16">
                <div className="pointer-events-none absolute -left-40 top-0 h-96 w-96 rounded-full bg-[#C6FF00]/5 blur-[150px]" />
                <div className="pointer-events-none absolute right-[-180px] top-20 h-96 w-96 rounded-full bg-[#7A5CFF]/10 blur-[150px]" />

                <section className="relative rounded-[32px] border border-white/10 bg-[#0b1020] p-7 sm:p-10">
                    <Link href="/courses" className="text-sm text-[#00E5FF] hover:text-white">
                        ← All courses
                    </Link>
                    <p className="mt-10 text-xs font-semibold tracking-[0.2em] text-[#C6FF00]">
                        COURSE
                    </p>
                    <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">{course.title}</h1>
                    <p className="mt-5 max-w-3xl text-lg leading-8 text-white/45">
                        {course.description ?? "A practical Techloom learning path."}
                    </p>
                    <div className="mt-8 max-w-xl">
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-white/40">Course progress</span>
                            <span className="font-semibold text-[#00E5FF]">{progressPercent}%</span>
                        </div>
                        <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                            <div
                                className="h-full rounded-full bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF]"
                                style={{ width: `${progressPercent}%` }}
                            />
                        </div>
                    </div>
                </section>

                <section className="relative mt-10">
                    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <p className="text-xs font-semibold tracking-[0.2em] text-[#00E5FF]">
                                COURSE QUIZZES
                            </p>
                            <h2 className="mt-2 text-3xl font-semibold">Test your progress</h2>
                        </div>
                        <Link
                            href="/quizzes"
                            className="text-sm text-white/40 hover:text-[#00E5FF]"
                        >
                            All quizzes →
                        </Link>
                    </div>

                    <div className="grid gap-3 md:grid-cols-2">
                        {quizzes.map((quiz) => (
                            <div
                                key={quiz.id}
                                className="flex flex-col justify-between gap-5 rounded-2xl border border-white/10 bg-[#0b1020] p-5"
                            >
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        {quiz.unit_number != null && (
                                            <span className="rounded-full border border-[#7A5CFF]/20 bg-[#7A5CFF]/5 px-2.5 py-1 text-[10px] font-semibold text-[#A99AFF]">
                                                UNIT {quiz.unit_number}
                                            </span>
                                        )}
                                        {quiz.time_limit_minutes && (
                                            <span className="text-xs text-white/35">
                                                {quiz.time_limit_minutes} min
                                            </span>
                                        )}
                                    </div>
                                    <h3 className="mt-4 text-lg font-semibold">{quiz.title}</h3>
                                    {quiz.description && (
                                        <p className="mt-2 text-sm leading-6 text-white/40">
                                            {quiz.description}
                                        </p>
                                    )}
                                </div>

                                <Link
                                    href={`/quizzes/${quiz.id}`}
                                    className="inline-flex h-10 items-center justify-center rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-5 text-sm font-semibold text-[#050914]"
                                >
                                    Open quiz →
                                </Link>
                            </div>
                        ))}
                    </div>

                    {quizzes.length === 0 && (
                        <div className="rounded-3xl border border-dashed border-white/10 p-10 text-center">
                            <p className="font-medium">No quizzes published for this course yet.</p>
                            <p className="mt-2 text-sm text-white/35">
                                Course quizzes will appear here when they are published.
                            </p>
                        </div>
                    )}
                </section>

                <section className="relative mt-10">
                    <div className="mb-6">
                        <p className="text-xs font-semibold tracking-[0.2em] text-[#7A5CFF]">
                            CURRICULUM
                        </p>
                        <h2 className="mt-2 text-3xl font-semibold">Lessons</h2>
                    </div>

                    <div className="space-y-3">
                        {lessons.map((lesson) => {
                            const lessonProgress = progressByLessonId.get(lesson.id);
                            const hasAccess =
                                profile.role === "admin" ||
                                lesson.is_free ||
                                purchasedLessonIds.has(lesson.id);

                            return (
                                <div
                                    key={lesson.id}
                                    className="flex flex-col gap-5 rounded-2xl border border-white/10 bg-[#0b1020] p-5 sm:flex-row sm:items-center sm:justify-between"
                                >
                                    <div className="flex gap-4">
                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-sm font-semibold text-[#00E5FF]">
                                            {lesson.lesson_number ?? "•"}
                                        </div>
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h3 className="font-semibold">{lesson.title}</h3>
                                                {lesson.is_free && (
                                                    <span className="rounded-full bg-[#C6FF00]/10 px-2.5 py-1 text-[10px] font-semibold text-[#C6FF00]">
                                                        FREE
                                                    </span>
                                                )}
                                                {lessonProgress?.completed && (
                                                    <span className="rounded-full bg-[#7A5CFF]/10 px-2.5 py-1 text-[10px] font-semibold text-[#A99AFF]">
                                                        COMPLETED
                                                    </span>
                                                )}
                                            </div>
                                            {lesson.description && (
                                                <p className="mt-1 text-sm text-white/40">{lesson.description}</p>
                                            )}
                                            {lessonProgress && !lessonProgress.completed && (
                                                <p className="mt-2 text-xs text-[#00E5FF]">
                                                    {Math.round(lessonProgress.progressPercent)}% watched
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <Link
                                        href={`/lessons/${lesson.slug}`}
                                        className={
                                            hasAccess
                                                ? "inline-flex h-10 items-center justify-center rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-5 text-sm font-semibold text-[#050914]"
                                                : "inline-flex h-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 px-5 text-sm font-medium text-white/60"
                                        }
                                    >
                                        {hasAccess
                                            ? lessonProgress?.completed
                                                ? "Review lesson →"
                                                : "Start lesson →"
                                            : `Unlock • ${(lesson.price_piasters / 100).toLocaleString("en-EG")} EGP`}
                                    </Link>
                                </div>
                            );
                        })}
                    </div>

                    {lessons.length === 0 && (
                        <div className="rounded-3xl border border-dashed border-white/10 p-16 text-center">
                            <p className="font-medium">No published lessons yet.</p>
                            <p className="mt-2 text-sm text-white/35">
                                Lessons will appear here when they are published.
                            </p>
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}
