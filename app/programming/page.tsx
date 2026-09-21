import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { LogoutButton } from "@/components/logout-button";
import { TechloomLogo } from "@/components/techloom-logo";

export const instant = false;

type Lesson = {
    id: string;
    title: string;
    slug: string;
    description: string | null;
    lesson_number: number;
    estimated_duration_minutes: number | null;
    price_piasters: number;
    is_free: boolean;
};

export default async function ProgrammingPage() {
    const supabase = await createClient();

    // -------------------------------------------------------
    // 1. REQUIRE LOGIN
    // -------------------------------------------------------

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect("/auth/login");
    }

    // -------------------------------------------------------
    // 2. GET STUDENT PROFILE
    // -------------------------------------------------------

    const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, onboarding_completed")
        .eq("id", user.id)
        .single();

    if (!profile?.onboarding_completed) {
        redirect("/auth/onboarding");
    }

    // -------------------------------------------------------
    // 3. GET THE PROGRAMMING COURSE
    // -------------------------------------------------------

    const { data: course, error: courseError } = await supabase
        .from("courses")
        .select(`
      id,
      title,
      description
    `)
        .eq("slug", "programming-baccalaureate")
        .eq("is_published", true)
        .single();

    if (courseError || !course) {
        return (
            <main className="min-h-screen bg-[#050914] text-white">
                <div className="mx-auto max-w-6xl px-6 py-20">
                    <p className="text-red-300">
                        Programming course could not be loaded.
                    </p>
                </div>
            </main>
        );
    }

    // -------------------------------------------------------
    // 4. GET LESSONS
    // -------------------------------------------------------

    const { data: lessonsData, error: lessonsError } =
        await supabase
            .from("lessons")
            .select(`
        id,
        title,
        slug,
        description,
        lesson_number,
        estimated_duration_minutes,
        price_piasters,
        is_free
      `)
            .eq("course_id", course.id)
            .eq("is_published", true)
            .order("lesson_number", {
                ascending: true,
            });

    if (lessonsError) {
        console.error(lessonsError);
    }

    const lessons = (lessonsData ?? []) as Lesson[];

    // -------------------------------------------------------
    // 5. GET STUDENT PURCHASES
    // -------------------------------------------------------

    const { data: purchases } = await supabase
        .from("purchases")
        .select("lesson_id")
        .eq("student_id", user.id);

    const purchasedLessonIds = new Set(
        (purchases ?? []).map(
            (purchase) => purchase.lesson_id
        )
    );

    // -------------------------------------------------------
    // 6. CALCULATE ACCESS
    // -------------------------------------------------------

    const unlockedLessons = lessons.filter(
        (lesson) =>
            lesson.is_free ||
            purchasedLessonIds.has(lesson.id)
    );

    const firstName =
        profile.full_name?.trim().split(" ")[0] ??
        "Student";

    const accessPercentage =
        lessons.length > 0
            ? Math.round(
                (unlockedLessons.length / lessons.length) * 100
            )
            : 0;

    return (
        <main className="min-h-screen overflow-hidden bg-[#050914] text-white">

            {/* BACKGROUND GLOWS */}

            <div className="pointer-events-none fixed -left-60 top-40 h-[500px] w-[500px] rounded-full bg-[#C6FF00]/5 blur-[150px]" />

            <div className="pointer-events-none fixed right-[-180px] top-20 h-[500px] w-[500px] rounded-full bg-[#7A5CFF]/10 blur-[160px]" />

            <div className="pointer-events-none fixed bottom-[-200px] left-1/2 h-[450px] w-[450px] rounded-full bg-[#00E5FF]/5 blur-[150px]" />

            <div className="relative mx-auto max-w-7xl px-6 pb-20">

                {/* NAVBAR */}

                <header className="flex h-24 items-center justify-between border-b border-white/10">

                    <TechloomLogo />

                    <div className="flex items-center gap-5">

                        <div className="hidden text-right sm:block">
                            <p className="text-sm font-medium">
                                {profile.full_name}
                            </p>

                            <p className="text-xs text-white/35">
                                Student
                            </p>
                        </div>

                        <LogoutButton />
                    </div>

                </header>

                {/* HERO */}

                <section className="grid gap-12 py-16 lg:grid-cols-[1.4fr_0.6fr] lg:items-end">

                    <div>

                        <div className="mb-6 flex flex-wrap gap-3">

                            <span className="rounded-full border border-[#00E5FF]/20 bg-[#00E5FF]/5 px-4 py-2 text-xs font-medium tracking-wide text-[#00E5FF]">
                                ENG. HAKIM MAGDY
                            </span>

                            <span className="rounded-full border border-[#7A5CFF]/20 bg-[#7A5CFF]/5 px-4 py-2 text-xs font-medium text-[#A99AFF]">
                                البكالوريا المصرية
                            </span>

                        </div>

                        <p className="mb-3 text-sm font-semibold tracking-[0.2em] text-[#C6FF00]">
                            WELCOME BACK, {firstName.toUpperCase()}
                        </p>

                        <h1 className="max-w-4xl text-5xl font-semibold leading-[1.05] sm:text-6xl lg:text-7xl">
                            Programming
                            <span className="block bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] bg-clip-text text-transparent">
                                starts here.
                            </span>
                        </h1>

                        <p className="mt-6 max-w-2xl text-lg leading-8 text-white/50">
                            Learn Programming with Eng. Hakim Magdy,
                            lesson by lesson, with practical explanations,
                            exercises and homework.
                        </p>

                        <p className="mt-4 text-sm text-white/35">
                            الصف الثاني الثانوي • مادة البرمجة
                        </p>

                    </div>

                    {/* ACCESS CARD */}

                    <div className="rounded-3xl border border-white/10 bg-[#0b1020]/80 p-7 backdrop-blur">

                        <div className="flex items-start justify-between">

                            <div>
                                <p className="text-sm text-white/40">
                                    Your course access
                                </p>

                                <p className="mt-2 text-4xl font-semibold">
                                    {unlockedLessons.length}
                                    <span className="text-xl text-white/25">
                                        {" "}
                                        / {lessons.length}
                                    </span>
                                </p>
                            </div>

                            <div className="rounded-xl bg-[#C6FF00]/10 px-3 py-2 text-sm font-semibold text-[#C6FF00]">
                                {accessPercentage}%
                            </div>

                        </div>

                        <div className="mt-7 h-2 overflow-hidden rounded-full bg-white/10">
                            <div
                                className="h-full rounded-full bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF]"
                                style={{
                                    width: `${accessPercentage}%`,
                                }}
                            />
                        </div>

                        <p className="mt-4 text-sm leading-6 text-white/35">
                            This currently shows the lessons available to
                            your account. Lesson completion tracking comes
                            next.
                        </p>

                    </div>

                </section>

                {/* COURSE HEADING */}

                <section className="mt-8">

                    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">

                        <div>
                            <p className="text-sm font-semibold tracking-[0.2em] text-[#7A5CFF]">
                                COURSE CURRICULUM
                            </p>

                            <h2 className="mt-2 text-3xl font-semibold">
                                Your lessons
                            </h2>
                        </div>

                        <p className="text-sm text-white/35">
                            {lessons.length} lessons
                        </p>

                    </div>

                    {/* LESSONS */}

                    <div className="space-y-4">

                        {lessons.map((lesson) => {
                            const purchased =
                                purchasedLessonIds.has(lesson.id);

                            const unlocked =
                                lesson.is_free || purchased;

                            const price =
                                lesson.price_piasters / 100;

                            return (
                                <div
                                    key={lesson.id}
                                    className="group relative overflow-hidden rounded-3xl border border-white/10 bg-[#0b1020]/70 transition duration-300 hover:border-white/20 hover:bg-[#0d1325]"
                                >

                                    {/* subtle hover line */}
                                    <div className="absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] opacity-0 transition group-hover:opacity-100" />

                                    <div className="grid gap-6 p-6 sm:grid-cols-[80px_1fr_auto] sm:items-center sm:p-8">

                                        {/* LESSON NUMBER */}

                                        <div>
                                            <div
                                                className={`flex h-14 w-14 items-center justify-center rounded-2xl text-lg font-semibold ${unlocked
                                                    ? "border border-[#00E5FF]/20 bg-[#00E5FF]/10 text-[#00E5FF]"
                                                    : "border border-white/10 bg-white/5 text-white/30"
                                                    }`}
                                            >
                                                {String(
                                                    lesson.lesson_number
                                                ).padStart(2, "0")}
                                            </div>
                                        </div>

                                        {/* INFO */}

                                        <div>

                                            <div className="flex flex-wrap items-center gap-3">

                                                <h3 className="text-xl font-semibold">
                                                    {lesson.title}
                                                </h3>

                                                {lesson.is_free && (
                                                    <span className="rounded-full bg-[#C6FF00]/10 px-3 py-1 text-xs font-semibold text-[#C6FF00]">
                                                        FREE
                                                    </span>
                                                )}

                                                {purchased &&
                                                    !lesson.is_free && (
                                                        <span className="rounded-full bg-[#00E5FF]/10 px-3 py-1 text-xs font-semibold text-[#00E5FF]">
                                                            PURCHASED
                                                        </span>
                                                    )}

                                            </div>

                                            {lesson.description && (
                                                <p className="mt-2 max-w-2xl text-sm leading-6 text-white/40">
                                                    {lesson.description}
                                                </p>
                                            )}

                                            <div className="mt-4 flex flex-wrap gap-4 text-xs text-white/30">

                                                {lesson.estimated_duration_minutes && (
                                                    <span>
                                                        {
                                                            lesson.estimated_duration_minutes
                                                        }{" "}
                                                        min
                                                    </span>
                                                )}

                                                <span>Programming</span>

                                                {!lesson.is_free && (
                                                    <span>
                                                        {price.toLocaleString(
                                                            "en-EG"
                                                        )}{" "}
                                                        EGP
                                                    </span>
                                                )}

                                            </div>

                                        </div>

                                        {/* ACTION */}

                                        <div className="sm:min-w-[170px]">

                                            {unlocked ? (
                                                <Link
                                                    href={`/lessons/${lesson.slug}`}
                                                    className="flex h-12 items-center justify-center rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-5 font-semibold text-[#050914] transition hover:opacity-90"
                                                >
                                                    {purchased
                                                        ? "Continue →"
                                                        : "Start lesson →"}
                                                </Link>
                                            ) : (
                                                <button
                                                    type="button"
                                                    disabled
                                                    className="flex h-12 w-full cursor-not-allowed items-center justify-center rounded-xl border border-white/10 bg-white/5 px-5 text-sm font-medium text-white/35"
                                                >
                                                    🔒 Unlock •{" "}
                                                    {price.toLocaleString(
                                                        "en-EG"
                                                    )}{" "}
                                                    EGP
                                                </button>
                                            )}

                                        </div>

                                    </div>
                                </div>
                            );
                        })}

                    </div>

                    {/* EMPTY STATE */}

                    {lessons.length === 0 && (
                        <div className="rounded-3xl border border-dashed border-white/10 bg-white/[0.02] p-12 text-center">

                            <p className="text-xl font-medium">
                                No lessons yet.
                            </p>

                            <p className="mt-2 text-sm text-white/40">
                                Hakim hasn't published any lessons yet.
                            </p>

                        </div>
                    )}

                </section>

                {/* FOOTER */}

                <footer className="mt-24 border-t border-white/10 py-10">

                    <div className="flex flex-col gap-4 text-sm text-white/30 sm:flex-row sm:items-center sm:justify-between">

                        <p>
                            Techloom • Where tech meets creativity.
                        </p>

                        <div className="flex gap-5">
                            <span>LEARN.</span>
                            <span className="text-[#C6FF00]">
                                CODE.
                            </span>
                            <span className="text-[#00E5FF]">
                                CREATE.
                            </span>
                        </div>

                    </div>

                </footer>

            </div>
        </main>
    );
}