import Link from "next/link";
import TechloomLogo from "@/components/techloom-logo";
import { LogoutButton } from "@/components/logout-button";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

export default async function HomePage() {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    const { data: course, error: courseError } = await supabase
        .from("courses")
        .select("id, title, description")
        .eq("slug", "programming-baccalaureate")
        .maybeSingle();

    const { data: lessons, error: lessonsError } = course
        ? await supabase
            .from("lessons")
            .select(`
                id,
                title,
                slug,
                description,
                lesson_number,
                curriculum_code,
                unit_number,
                unit_title,
                estimated_duration_minutes,
                price_piasters,
                is_free
            `)
            .eq("course_id", course.id)
            .eq("is_published", true)
            .order("unit_number", { ascending: true })
            .order("lesson_number", { ascending: true })
        : { data: null, error: null };

    const loadError = courseError || lessonsError;
    const groupedLessons = new Map<number, {
        unitNumber: number;
        unitTitle: string;
        lessons: NonNullable<typeof lessons>;
    }>();

    (lessons ?? []).forEach((lesson) => {
        const unitNumber = lesson.unit_number ?? 0;
        const unit = groupedLessons.get(unitNumber);

        if (unit) {
            unit.lessons.push(lesson);
            return;
        }

        groupedLessons.set(unitNumber, {
            unitNumber,
            unitTitle: lesson.unit_title ?? (
                unitNumber > 0
                    ? `Unit ${unitNumber}`
                    : "Course lessons"
            ),
            lessons: [lesson],
        });
    });

    return (
        <main className="min-h-screen bg-[#050914] text-white">
            <div className="pointer-events-none fixed -left-52 top-40 h-96 w-96 rounded-full bg-[#C6FF00]/5 blur-[140px]" />
            <div className="pointer-events-none fixed right-[-150px] top-20 h-96 w-96 rounded-full bg-[#7A5CFF]/10 blur-[150px]" />

            <div className="relative mx-auto max-w-7xl px-5 pb-24 sm:px-6">
                <header className="flex h-[76px] items-center justify-between border-b border-white/[0.07]">
                    <TechloomLogo href="/" className="shrink-0" />

                    <nav className="flex items-center gap-3" aria-label="Account">
                        {user ? (
                            <>
                                <Link
                                    href="/dashboard"
                                    className="inline-flex min-h-11 items-center rounded-xl bg-[#C6FF00] px-5 text-sm font-semibold text-[#050914]"
                                >
                                    Go to dashboard
                                </Link>
                                <LogoutButton />
                            </>
                        ) : (
                            <>
                                <Link
                                    href="/auth/login"
                                    className="inline-flex min-h-11 items-center rounded-xl border border-white/10 px-4 text-sm font-medium text-white/70 transition hover:border-white/25 hover:text-white"
                                >
                                    Log in
                                </Link>
                                <Link
                                    href="/auth/sign-up"
                                    className="hidden min-h-11 items-center rounded-xl bg-[#C6FF00] px-5 text-sm font-semibold text-[#050914] sm:inline-flex"
                                >
                                    Create account
                                </Link>
                            </>
                        )}
                    </nav>
                </header>

                <section className="py-16 sm:py-24">
                    <p className="text-sm font-semibold tracking-[0.22em] text-[#00E5FF]">
                        EGYPTIAN BACCALAUREATE • SECOND SECONDARY
                    </p>
                    <h1 className="mt-4 max-w-4xl text-4xl font-semibold leading-tight sm:text-6xl">
                        {course?.title ?? "Programming & Artificial Intelligence"}
                    </h1>
                    <p className="mt-6 max-w-3xl text-lg leading-8 text-white/45">
                        {course?.description ??
                            "Learn with Eng. Hakim Magdy through structured lessons, practical exercises, and homework."}
                    </p>
                    <div className="mt-8 flex flex-wrap gap-3">
                        <Link
                            href={user ? "/dashboard" : "/auth/sign-up"}
                            className="inline-flex min-h-12 items-center rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-6 text-sm font-semibold text-[#050914]"
                        >
                            {user ? "Continue learning" : "Start learning"}
                        </Link>
                        {!user && (
                            <p className="flex items-center text-sm text-white/35">
                                Log in to open lessons and track your progress.
                            </p>
                        )}
                    </div>
                </section>

                <section aria-labelledby="curriculum-heading">
                    <div className="mb-10">
                        <p className="text-sm font-semibold tracking-[0.2em] text-[#7A5CFF]">
                            CURRICULUM
                        </p>
                        <h2 id="curriculum-heading" className="mt-2 text-3xl font-semibold">
                            Explore the lessons
                        </h2>
                        <p className="mt-3 max-w-2xl text-sm leading-6 text-white/40">
                            Preview the learning path. Sign in to open a lesson and access its protected video, materials, and activities.
                        </p>
                    </div>

                    {loadError ? (
                        <div role="alert" className="rounded-3xl border border-red-400/20 bg-red-400/5 p-6 text-sm text-red-200">
                            Lessons are temporarily unavailable. Please try again later.
                        </div>
                    ) : groupedLessons.size === 0 ? (
                        <div className="rounded-3xl border border-dashed border-white/10 p-16 text-center">
                            <p className="font-medium">No published lessons yet.</p>
                            <p className="mt-2 text-sm text-white/35">
                                Published lessons will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-8">
                            {Array.from(groupedLessons.values()).map((unit) => (
                                <section
                                    key={unit.unitNumber}
                                    className="rounded-[32px] border border-white/10 bg-[#080d19]/70 p-5 sm:p-8"
                                >
                                    <div className="mb-6 flex items-end justify-between gap-4 border-b border-white/10 pb-6">
                                        <div>
                                            {unit.unitNumber > 0 && (
                                                <p className="text-xs font-semibold tracking-[0.2em] text-[#00E5FF]">
                                                    UNIT {unit.unitNumber}
                                                </p>
                                            )}
                                            <h3 className="mt-2 text-2xl font-semibold">
                                                {unit.unitTitle}
                                            </h3>
                                        </div>
                                        <p className="text-sm text-white/30">
                                            {unit.lessons.length} {unit.lessons.length === 1 ? "lesson" : "lessons"}
                                        </p>
                                    </div>

                                    <div className="space-y-4">
                                        {unit.lessons.map((lesson) => (
                                            <article
                                                key={lesson.id}
                                                className="rounded-2xl border border-white/10 bg-[#0b1020] p-5 transition hover:border-[#7A5CFF]/30 sm:p-6"
                                            >
                                                <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                                                    <div className="flex gap-4">
                                                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-sm font-semibold text-[#00E5FF]">
                                                            {lesson.curriculum_code ?? lesson.lesson_number ?? "•"}
                                                        </div>
                                                        <div>
                                                            <div className="flex flex-wrap items-center gap-3">
                                                                <h4 className="text-lg font-semibold">{lesson.title}</h4>
                                                                {lesson.is_free && (
                                                                    <span className="rounded-full bg-[#C6FF00]/10 px-3 py-1 text-[11px] font-semibold text-[#C6FF00]">
                                                                        FREE
                                                                    </span>
                                                                )}
                                                            </div>
                                                            {lesson.description && (
                                                                <p className="mt-2 text-sm leading-6 text-white/40">
                                                                    {lesson.description}
                                                                </p>
                                                            )}
                                                            {lesson.estimated_duration_minutes && (
                                                                <p className="mt-3 text-xs text-white/25">
                                                                    {lesson.estimated_duration_minutes} minutes
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <Link
                                                        href={user ? `/lessons/${lesson.slug}` : "/auth/login"}
                                                        className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 px-6 text-sm font-medium text-white/70 transition hover:border-[#7A5CFF]/40 hover:text-white"
                                                    >
                                                        {user ? "Open lesson →" : "Log in to view →"}
                                                    </Link>
                                                </div>
                                            </article>
                                        ))}
                                    </div>
                                </section>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}
