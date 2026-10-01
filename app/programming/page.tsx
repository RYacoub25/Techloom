import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import StudentHeader from "@/components/student-header";

export const instant = false;

export default async function ProgrammingPage() {
    const supabase = await createClient();

    // -----------------------------------------------------
    // USER
    // -----------------------------------------------------

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect("/auth/login");
    }

    // -----------------------------------------------------
    // PROFILE
    // -----------------------------------------------------

    const {
        data: profile,
        error: profileError,
    } = await supabase
        .from("profiles")
        .select("full_name, role, onboarding_completed")
        .eq("id", user.id)
        .single();

    if (profileError) {
        console.error(
            "Could not load programming profile:",
            profileError
        );
        throw new Error(
            "Unable to load your profile right now."
        );
    }

    if (!profile) {
        redirect("/auth/login");
    }

    if (
        profile.role !== "admin" &&
        !profile.onboarding_completed
    ) {
        redirect("/auth/onboarding");
    }

    const isAdmin = profile.role === "admin";

    // -----------------------------------------------------
    // COURSE
    // -----------------------------------------------------

    const {
        data: course,
        error: courseError,
    } = await supabase
        .from("courses")
        .select("id, title, description")
        .eq("slug", "programming-baccalaureate")
        .single();

    if (courseError) {
        console.error(
            "Could not load programming course:",
            courseError
        );
        throw new Error(
            "Unable to load the programming course right now."
        );
    }

    if (!course) {
        return (
            <main className="min-h-screen bg-[#050914] text-white">
                <div className="mx-auto max-w-6xl px-6 py-20">
                    <p>Course not found.</p>
                </div>
            </main>
        );
    }

    // -----------------------------------------------------
    // LESSONS
    // Only published lessons appear in student curriculum
    // -----------------------------------------------------

    const {
        data: lessons,
        error: lessonsError,
    } = await supabase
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
      is_free,
      is_published
    `)
        .eq("course_id", course.id)
        .eq("is_published", true)
        .order("lesson_number");

    if (lessonsError) {
        console.error(
            "Could not load programming lessons:",
            lessonsError
        );
        throw new Error(
            "Unable to load the programming lessons right now."
        );
    }

    const lessonList = lessons ?? [];

    // -----------------------------------------------------
    // PURCHASES
    // -----------------------------------------------------

    let purchasedLessonIds = new Set<string>();
    let progressByLessonId = new Map<string, {
        progress_percent: number;
        completed_at: string | null;
    }>();

    if (!isAdmin) {
        const [
            { data: purchases, error: purchasesError },
            { data: progress, error: progressError },
        ] = await Promise.all([
            supabase
                .from("purchases")
                .select("lesson_id")
                .eq("student_id", user.id),
            supabase
                .from("lesson_progress")
                .select("lesson_id, progress_percent, completed_at")
                .eq("student_id", user.id)
                .in("lesson_id", lessonList.map((lesson) => lesson.id)),
        ]);

        if (purchasesError || progressError) {
            console.error(
                "Could not load programming access or progress:",
                purchasesError ?? progressError
            );
            throw new Error(
                "Unable to load your course access and progress right now."
            );
        }

        purchasedLessonIds = new Set(
            (purchases ?? []).map(
                (purchase) => purchase.lesson_id
            )
        );

        progressByLessonId = new Map(
            (progress ?? []).map((item) => [
                item.lesson_id,
                {
                    progress_percent: Math.min(100, Math.max(0, Number(item.progress_percent) || 0)),
                    completed_at: item.completed_at,
                },
            ])
        );
    }

    // -----------------------------------------------------
    // GROUP LESSONS BY UNIT
    // -----------------------------------------------------

    const units = new Map<
        number,
        {
            unitNumber: number;
            unitTitle: string;
            lessons: typeof lessonList;
        }
    >();

    lessonList.forEach((lesson) => {
        if (!lesson.unit_number) {
            return;
        }

        if (!units.has(lesson.unit_number)) {
            units.set(lesson.unit_number, {
                unitNumber: lesson.unit_number,
                unitTitle:
                    lesson.unit_title ??
                    `Unit ${lesson.unit_number}`,
                lessons: [],
            });
        }

        units
            .get(lesson.unit_number)!
            .lessons.push(lesson);
    });

    const groupedUnits = Array.from(
        units.values()
    ).sort(
        (a, b) =>
            a.unitNumber - b.unitNumber
    );

    // -----------------------------------------------------
    // ACCESS STATS
    // -----------------------------------------------------

    const unlockedCount = lessonList.filter(
        (lesson) =>
            isAdmin ||
            lesson.is_free ||
            purchasedLessonIds.has(lesson.id)
    ).length;

    return (
        <main className="min-h-screen bg-[#050914] text-white">
            {/* BACKGROUND */}

            <div className="pointer-events-none fixed -left-52 top-40 h-96 w-96 rounded-full bg-[#C6FF00]/5 blur-[140px]" />

            <div className="pointer-events-none fixed right-[-150px] top-20 h-96 w-96 rounded-full bg-[#7A5CFF]/10 blur-[150px]" />

            <div className="relative mx-auto max-w-7xl px-6 pb-24">

                <StudentHeader />
                {/* HERO */}

                <section className="py-16">
                    {isAdmin && (
                        <div className="mb-7 inline-flex rounded-full border border-[#C6FF00]/20 bg-[#C6FF00]/5 px-4 py-2 text-xs font-semibold text-[#C6FF00]">
                            ADMIN STUDENT PREVIEW
                        </div>
                    )}

                    <p className="text-sm font-semibold tracking-[0.22em] text-[#00E5FF]">
                        EGYPTIAN BACCALAUREATE • SECOND SECONDARY
                    </p>

                    <h1 className="mt-4 max-w-4xl text-4xl font-semibold leading-tight sm:text-6xl">
                        Programming & Artificial Intelligence
                    </h1>

                    <p className="mt-6 max-w-3xl text-lg leading-8 text-white/45">
                        Learn with Eng. Hakim Magdy through
                        structured lessons, practical exercises,
                        and homework.
                    </p>

                    {!isAdmin && (
                        <div className="mt-10 max-w-md rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-white/40">
                                    Course access
                                </span>

                                <span className="text-sm font-semibold text-[#C6FF00]">
                                    {unlockedCount} / {lessonList.length}
                                </span>
                            </div>

                            <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                                <div
                                    className="h-full rounded-full bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF]"
                                    style={{
                                        width:
                                            lessonList.length === 0
                                                ? "0%"
                                                : `${(unlockedCount /
                                                    lessonList.length) *
                                                100
                                                }%`,
                                    }}
                                />
                            </div>
                        </div>
                    )}
                </section>

                {/* CURRICULUM */}

                <section>
                    <div className="mb-10">
                        <p className="text-sm font-semibold tracking-[0.2em] text-[#7A5CFF]">
                            CURRICULUM
                        </p>

                        <h2 className="mt-2 text-3xl font-semibold">
                            Your learning path
                        </h2>
                    </div>

                    <div className="space-y-12">
                        {groupedUnits.map((unit) => (
                            <section
                                key={unit.unitNumber}
                                className="rounded-[32px] border border-white/10 bg-[#080d19]/70 p-5 sm:p-8"
                            >
                                {/* UNIT HEADER */}

                                <div className="mb-7 flex flex-col gap-3 border-b border-white/10 pb-7 sm:flex-row sm:items-end sm:justify-between">
                                    <div>
                                        <p className="text-xs font-semibold tracking-[0.2em] text-[#00E5FF]">
                                            UNIT {unit.unitNumber}
                                        </p>

                                        <h3 className="mt-2 text-2xl font-semibold sm:text-3xl">
                                            {unit.unitTitle}
                                        </h3>
                                    </div>

                                    <p className="text-sm text-white/30">
                                        {unit.lessons.length}{" "}
                                        {unit.lessons.length === 1
                                            ? "lesson"
                                            : "lessons"}
                                    </p>
                                </div>

                                {/* LESSONS */}

                                <div className="space-y-4">
                                    {unit.lessons.map((lesson) => {
                                        const purchased =
                                            purchasedLessonIds.has(
                                                lesson.id
                                            );

                                        const hasAccess =
                                            isAdmin ||
                                            lesson.is_free ||
                                            purchased;

                                        const progress =
                                            progressByLessonId.get(lesson.id);
                                        const completed =
                                            Boolean(progress?.completed_at);
                                        const inProgress =
                                            !completed &&
                                            Boolean(progress && progress.progress_percent > 0);

                                        const price =
                                            lesson.price_piasters /
                                            100;

                                        return (
                                            <div
                                                key={lesson.id}
                                                className="group rounded-2xl border border-white/10 bg-[#0b1020] p-5 transition hover:border-white/20 sm:p-6"
                                            >
                                                <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

                                                    {/* LEFT */}

                                                    <div className="flex gap-4">
                                                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-sm font-semibold text-[#00E5FF]">
                                                            {lesson.curriculum_code ??
                                                                lesson.lesson_number}
                                                        </div>

                                                        <div>
                                                            <div className="flex flex-wrap items-center gap-3">

                                                                <h4 className="text-lg font-semibold">
                                                                    {lesson.title}
                                                                </h4>

                                                                {lesson.is_free && (
                                                                    <span className="rounded-full bg-[#C6FF00]/10 px-3 py-1 text-[11px] font-semibold text-[#C6FF00]">
                                                                        FREE
                                                                    </span>
                                                                )}

                                                                {purchased && (
                                                                    <span className="rounded-full bg-[#7A5CFF]/10 px-3 py-1 text-[11px] font-semibold text-[#A99AFF]">
                                                                        PURCHASED
                                                                    </span>
                                                                )}

                                                                {completed && (
                                                                    <span className="rounded-full bg-[#C6FF00]/10 px-3 py-1 text-[11px] font-semibold text-[#C6FF00]">
                                                                        COMPLETED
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
                                                                    {
                                                                        lesson.estimated_duration_minutes
                                                                    }{" "}
                                                                    minutes
                                                                </p>
                                                            )}

                                                            {inProgress && (
                                                                <div className="mt-3 max-w-xs">
                                                                    <div className="flex items-center justify-between text-[11px] text-white/35">
                                                                        <span>Video progress</span>
                                                                        <span>{Math.round(progress?.progress_percent ?? 0)}%</span>
                                                                    </div>
                                                                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                                                                        <div
                                                                            className="h-full rounded-full bg-gradient-to-r from-[#00E5FF] to-[#7A5CFF]"
                                                                            style={{ width: `${progress?.progress_percent ?? 0}%` }}
                                                                        />
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* RIGHT */}

                                                    <div className="shrink-0">
                                                        {hasAccess ? (
                                                            <Link
                                                                href={`/lessons/${lesson.slug}`}
                                                                className="inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-6 text-sm font-semibold text-[#050914]"
                                                            >
                                                                {completed
                                                                    ? "Review lesson →"
                                                                    : purchased || inProgress
                                                                    ? "Continue lesson →"
                                                                    : "Start lesson →"}
                                                            </Link>
                                                        ) : (
                                                            <Link
                                                                href={`/lessons/${lesson.slug}`}
                                                                className="inline-flex h-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 px-6 text-sm font-medium text-white/60 transition hover:border-[#7A5CFF]/30 hover:text-white"
                                                            >
                                                                🔒 Payment instructions •{" "}
                                                                {price.toLocaleString(
                                                                    "en-EG"
                                                                )}{" "}
                                                                EGP
                                                            </Link>
                                                        )}
                                                    </div>

                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </section>
                        ))}
                    </div>

                    {groupedUnits.length === 0 && (
                        <div className="rounded-3xl border border-dashed border-white/10 p-16 text-center">
                            <p className="font-medium">
                                No published lessons yet.
                            </p>

                            <p className="mt-2 text-sm text-white/35">
                                Published lessons will appear here.
                            </p>
                        </div>
                    )}
                </section>

            </div>
        </main>
    );
}