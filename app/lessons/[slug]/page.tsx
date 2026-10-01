import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import HomeworkSection from "./homework-section";
import LessonVideo from "./lesson-video";
import { createMuxVideoTokens } from "@/lib/mux-playback";
import StudentHeader from "@/components/student-header";


export const instant = false;

export default async function LessonPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;

    const supabase = await createClient();

    // -----------------------------------------------------
    // 1. REQUIRE LOGIN
    // -----------------------------------------------------

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect("/auth/login");
    }

    // -----------------------------------------------------
    // 2. GET PROFILE
    // -----------------------------------------------------

    const {
        data: profile,
        error: profileError,
    } = await supabase
        .from("profiles")
        .select(`
      full_name,
      role,
      onboarding_completed
    `)
        .eq("id", user.id)
        .single();

    if (profileError) {
        console.error(
            "Could not load lesson profile:",
            profileError
        );
        throw new Error(
            "Unable to load your profile right now."
        );
    }

    if (!profile) {
        redirect("/auth/login");
    }

    // Student must finish onboarding.
    // Admin does not need student onboarding.
    if (
        profile.role !== "admin" &&
        !profile.onboarding_completed
    ) {
        redirect("/auth/onboarding");
    }

    // -----------------------------------------------------
    // 3. GET LESSON
    // -----------------------------------------------------

    const { data: lesson, error: lessonError } =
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
        is_free,
        is_published,
        course_id
      `)
            .eq("slug", slug)
            .maybeSingle();

    if (lessonError) {
        console.error(
            "Could not load lesson:",
            lessonError
        );
        throw new Error(
            "Unable to load this lesson right now."
        );
    }

    if (!lesson) {
        notFound();
    }

    if (profile.role !== "admin" && !lesson.is_published) {
        notFound();
    }

    // -----------------------------------------------------
    // HOMEWORK
    // -----------------------------------------------------

    const {
        data: homeworks,
        error: homeworksError,
    } = await supabase
        .from("homeworks")
        .select(`
    id,
    title,
    instructions,
    max_score,
    due_at
  `)
        .eq("lesson_id", lesson.id)
        .eq("is_published", true)
        .order("created_at", {
            ascending: true,
        });

    if (homeworksError) {
        console.error(
            "Could not load lesson homework:",
            homeworksError
        );
        throw new Error(
            "Unable to load this lesson's homework right now."
        );
    }

    const homeworkList = homeworks ?? [];

    const homeworkIds = homeworkList.map(
        (homework) => homework.id
    );

    let submissions: {
        id: string;
        homework_id: string;
        status:
        | "in_progress"
        | "submitted"
        | "graded";
        score: number | null;
    }[] = [];

    if (
        profile.role !== "admin" &&
        homeworkIds.length > 0
    ) {
        const {
            data,
            error: submissionsError,
        } = await supabase
            .from("homework_submissions")
            .select(`
      id,
      homework_id,
      status,
      score
    `)
            .eq("student_id", user.id)
            .in("homework_id", homeworkIds);

        if (submissionsError) {
            console.error(
                "Could not load homework submissions:",
                submissionsError
            );
            throw new Error(
                "Unable to load your homework progress right now."
            );
        }

        submissions = data ?? [];
    }
    // -----------------------------------------------------
    // 4. CHECK ACCESS
    // -----------------------------------------------------

    const isAdmin = profile.role === "admin";

    let purchased = false;

    if (!lesson.is_free && !isAdmin) {
        const {
            data: purchase,
            error: purchaseError,
        } = await supabase
            .from("purchases")
            .select("id")
            .eq("student_id", user.id)
            .eq("lesson_id", lesson.id)
            .maybeSingle();

        if (purchaseError) {
            console.error(
                "Could not load lesson access:",
                purchaseError
            );
            throw new Error(
                "Unable to verify your access to this lesson right now."
            );
        }

        purchased = Boolean(purchase);
    }
    let lessonProgress: {
        progress_percent: number;
        watched_seconds: number;
        last_position_seconds: number;
        duration_seconds: number | null;
        completed_at: string | null;
    } | null = null;


    if (
        profile.role === "student"
    ) {

        const {
            data: progressData,
            error: progressError,
        } = await supabase
            .from("lesson_progress")
            .select(`
      progress_percent,
      watched_seconds,
      last_position_seconds,
      duration_seconds,
      completed_at
    `)
            .eq(
                "student_id",
                user.id
            )
            .eq(
                "lesson_id",
                lesson.id
            )
            .maybeSingle();

        if (progressError) {
            console.error(
                "Could not load lesson progress:",
                progressError
            );
            throw new Error(
                "Unable to load your lesson progress right now."
            );
        }

        lessonProgress =
            progressData;

    }
    const hasAccess =
        isAdmin ||
        lesson.is_free ||
        purchased;

    // -----------------------------------------------------
    // 5. LOCKED LESSON
    // -----------------------------------------------------

    if (!hasAccess) {
        const price =
            lesson.price_piasters / 100;

        return (
            <main className="min-h-screen bg-[#050914] text-white">
                <div className="mx-auto max-w-6xl px-6">

                    <StudentHeader />
                    {/* LOCKED */}

                    <section className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center text-center">

                        <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-white/10 bg-white/5 text-3xl">
                            🔒
                        </div>

                        <p className="mt-8 text-sm font-semibold tracking-[0.2em] text-[#7A5CFF]">
                            LESSON {String(
                                lesson.lesson_number
                            ).padStart(2, "0")}
                        </p>

                        <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">
                            {lesson.title}
                        </h1>

                        {lesson.description && (
                            <p className="mt-5 max-w-xl leading-7 text-white/45">
                                {lesson.description}
                            </p>
                        )}

                        <div className="mt-8 rounded-2xl border border-white/10 bg-[#0b1020] px-8 py-5">
                            <p className="text-sm text-white/35">
                                Lesson price
                            </p>

                            <p className="mt-1 text-3xl font-semibold text-[#C6FF00]">
                                {price.toLocaleString("en-EG")} EGP
                            </p>
                        </div>

                        <div className="mt-8 w-full max-w-xl rounded-3xl border border-[#00E5FF]/20 bg-[#00E5FF]/[0.05] p-6 text-left">
                            <p className="text-sm font-semibold tracking-[0.16em] text-[#00E5FF]">
                                UNLOCK THIS LESSON
                            </p>

                            <ol className="mt-4 space-y-3 text-sm leading-6 text-white/65">
                                <li>
                                    <span className="font-semibold text-white">1.</span>{" "}
                                    Send {price.toLocaleString("en-EG")} EGP by InstaPay to{" "}
                                    <strong className="text-white">+201274940007</strong>.
                                </li>
                                <li>
                                    <span className="font-semibold text-white">2.</span>{" "}
                                    Take a screenshot of the successful transaction.
                                </li>
                                <li>
                                    <span className="font-semibold text-white">3.</span>{" "}
                                    Send the screenshot on WhatsApp to the same number using
                                    the mobile number you used to log in.
                                </li>
                            </ol>

                            <a
                                href="https://wa.me/201274940007?text=Hello%20Techloom%2C%20I%20sent%20the%20payment%20screenshot%20for%20this%20lesson.%20My%20login%20mobile%20number%20is%3A%20"
                                target="_blank"
                                rel="noreferrer"
                                className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#25D366] px-6 text-sm font-semibold text-[#052e16] transition hover:bg-[#25D366]/90"
                            >
                                Send screenshot on WhatsApp
                            </a>
                        </div>

                        <Link
                            href="/programming"
                            className="mt-5 text-sm text-white/40 hover:text-white"
                        >
                            ← Back to curriculum
                        </Link>

                    </section>
                </div>
            </main>
        );
    }
    // -----------------------------------------------------
    // RECORD STUDENT LESSON ACTIVITY
    // -----------------------------------------------------

    if (!isAdmin) {
        const now = new Date().toISOString();

        const { error: progressError } = await supabase
            .from("lesson_progress")
            .upsert(
                {
                    student_id: user.id,
                    lesson_id: lesson.id,
                    last_opened_at: now,
                    updated_at: now,
                },
                {
                    onConflict: "student_id,lesson_id",
                }
            );

        if (progressError) {
            console.error(
                "Could not update lesson progress:",
                progressError
            );
        }
    }
    // -----------------------------------------------------
    // 6. FETCH PRIVATE LESSON CONTENT
    // -----------------------------------------------------

    const {
        data: lessonContent,
        error: lessonContentError,
    } = await supabase
        .from("lesson_content")
        .select(`
    content,
    attachment_path,
    video_provider,
    video_asset_id,
    video_playback_id
  `)
        .eq(
            "lesson_id",
            lesson.id
        )
        .maybeSingle();

    if (lessonContentError) {
        console.error(
            "Could not load lesson content:",
            {
                code:
                    lessonContentError.code,
                message:
                    lessonContentError.message,
                details:
                    lessonContentError.details,
                hint:
                    lessonContentError.hint,
            }
        );

        throw new Error(
            "Unable to load this lesson's content right now."
        );
    }

    let videoTokens: {
        playback: string;
        thumbnail: string;
        storyboard: string;
    } | null = null;

    let videoTokenError =
        false;


    if (
        lessonContent?.video_provider ===
        "mux" &&
        lessonContent.video_playback_id
    ) {
        try {
            videoTokens =
                await createMuxVideoTokens(
                    lessonContent.video_playback_id
                );
        } catch (error) {
            console.error(
                "Could not create Mux playback tokens:",
                error
            );
            videoTokenError = true;
        }
    }
    // -----------------------------------------------------
    // 7. RENDER LESSON
    // -----------------------------------------------------

    return (
        <main className="min-h-screen bg-[#050914] text-white">

            {/* Background */}

            <div className="pointer-events-none fixed -left-52 top-40 h-96 w-96 rounded-full bg-[#C6FF00]/5 blur-[140px]" />

            <div className="pointer-events-none fixed right-[-150px] top-20 h-96 w-96 rounded-full bg-[#7A5CFF]/10 blur-[150px]" />

            <div className="relative mx-auto max-w-7xl px-6 pb-20">

                <StudentHeader />
                {/* LESSON HEADER */}

                <section className="py-14">

                    <div className="flex flex-wrap items-center gap-3">

                        <span className="rounded-full border border-[#00E5FF]/20 bg-[#00E5FF]/5 px-4 py-2 text-xs font-semibold text-[#00E5FF]">
                            LESSON{" "}
                            {String(
                                lesson.lesson_number
                            ).padStart(2, "0")}
                        </span>

                        {lesson.is_free && (
                            <span className="rounded-full bg-[#C6FF00]/10 px-4 py-2 text-xs font-semibold text-[#C6FF00]">
                                FREE
                            </span>
                        )}

                        {purchased && (
                            <span className="rounded-full bg-[#7A5CFF]/10 px-4 py-2 text-xs font-semibold text-[#A99AFF]">
                                PURCHASED
                            </span>
                        )}

                        {isAdmin && (
                            <span className="rounded-full bg-white/5 px-4 py-2 text-xs font-semibold text-white/40">
                                ADMIN ACCESS
                            </span>
                        )}

                    </div>

                    <h1 className="mt-6 max-w-4xl text-4xl font-semibold leading-tight sm:text-6xl">
                        {lesson.title}
                    </h1>

                    {lesson.description && (
                        <p className="mt-6 max-w-3xl text-lg leading-8 text-white/45">
                            {lesson.description}
                        </p>
                    )}

                    <div className="mt-7 flex flex-wrap gap-5 text-sm text-white/35">

                        {lesson.estimated_duration_minutes && (
                            <span>
                                {lesson.estimated_duration_minutes} minutes
                            </span>
                        )}

                        <span>Eng. Hakim Magdy</span>

                        <span>Programming</span>

                    </div>

                </section>

                {/* VIDEO */}

                <section>

                    <div className="mb-5">

                        <p className="text-sm font-semibold tracking-[0.2em] text-[#00E5FF]">
                            VIDEO LESSON
                        </p>

                        <h2 className="mt-2 text-2xl font-semibold">
                            Watch the lesson
                        </h2>

                    </div>


                    {lessonContent?.video_playback_id &&
                        videoTokens ? (

                        <LessonVideo
                            playbackId={
                                lessonContent.video_playback_id
                            }

                            tokens={
                                videoTokens
                            }

                            title={
                                lesson.title
                            }

                            lessonId={
                                lesson.id
                            }

                            trackProgress={
                                profile.role ===
                                "student"
                            }

                            initialProgress={{
                                progressPercent:
                                    lessonProgress
                                        ?.progress_percent ??
                                    0,

                                watchedSeconds:
                                    Number(
                                        lessonProgress
                                            ?.watched_seconds ??
                                        0
                                    ),

                                lastPositionSeconds:
                                    Number(
                                        lessonProgress
                                            ?.last_position_seconds ??
                                        0
                                    ),

                                completed:
                                    Boolean(
                                        lessonProgress
                                            ?.completed_at
                                    ),
                            }}
                        />

                    ) : videoTokenError ? (

                        <div className="flex aspect-video items-center justify-center rounded-[28px] border border-red-400/20 bg-red-400/[0.05] px-6 text-center">
                            <div>
                                <p className="font-medium text-red-200">
                                    Video playback is temporarily unavailable.
                                </p>
                                <p className="mt-2 text-sm text-red-200/60">
                                    Please refresh this lesson or try again later.
                                </p>
                            </div>
                        </div>

                    ) : (

                        <div className="flex aspect-video items-center justify-center rounded-[28px] border border-dashed border-white/10 bg-[#0b1020]">

                            <div className="text-center">

                                <p className="font-medium">
                                    Video coming soon
                                </p>

                                <p className="mt-2 text-sm text-white/30">
                                    This lesson doesn&apos;t have a video yet.
                                </p>

                            </div>

                        </div>

                    )}

                </section>

                {/* LESSON BODY */}

                <section className="mt-10 grid gap-8 lg:grid-cols-[1fr_320px]">

                    <div className="rounded-3xl border border-white/10 bg-[#0b1020] p-7 sm:p-9">

                        <p className="text-sm font-semibold tracking-[0.2em] text-[#00E5FF]">
                            LESSON NOTES
                        </p>

                        {lessonContent?.content ? (
                            <div className="mt-6 whitespace-pre-wrap leading-8 text-white/70">
                                {lessonContent.content}
                            </div>
                        ) : (
                            <div className="mt-6 rounded-2xl border border-dashed border-white/10 p-8">

                                <p className="font-medium">
                                    Lesson content coming soon.
                                </p>

                                <p className="mt-2 text-sm leading-6 text-white/35">
                                    Hakim can add lesson notes and resources
                                    here later.
                                </p>

                            </div>
                        )}

                    </div>

                    {/* SIDEBAR */}

                    <aside className="space-y-5">

                        <div className="rounded-3xl border border-white/10 bg-[#0b1020] p-6">

                            <p className="text-sm font-semibold text-[#C6FF00]">
                                YOUR LESSON
                            </p>

                            <div className="mt-5 space-y-4 text-sm">

                                <div className="flex justify-between">
                                    <span className="text-white/35">
                                        Lesson
                                    </span>

                                    <span>
                                        {lesson.lesson_number}
                                    </span>
                                </div>

                                <div className="flex justify-between">
                                    <span className="text-white/35">
                                        Duration
                                    </span>

                                    <span>
                                        {lesson.estimated_duration_minutes
                                            ? `${lesson.estimated_duration_minutes} min`
                                            : "—"}
                                    </span>
                                </div>

                                <div className="flex justify-between">
                                    <span className="text-white/35">
                                        Access
                                    </span>

                                    <span className="text-[#00E5FF]">
                                        Unlocked
                                    </span>
                                </div>

                            </div>

                        </div>

                        {/* HOMEWORK PLACEHOLDER */}
                        <section className="mt-10">
                            <div className="mb-6">
                                <p className="text-sm font-semibold tracking-[0.2em] text-[#7A5CFF]">
                                    HOMEWORK
                                </p>

                                <h2 className="mt-2 text-2xl font-semibold">
                                    Practice this lesson
                                </h2>
                            </div>

                            {isAdmin ? (
                                <div className="rounded-3xl border border-white/10 bg-[#0b1020] p-7">
                                    <p className="font-medium">
                                        You&apos;re previewing as an admin.
                                    </p>

                                    <p className="mt-2 text-sm text-white/35">
                                        Student homework submissions aren&apos;t available in admin preview mode.
                                    </p>

                                    <Link
                                        href={`/admin/lessons/${lesson.id}/homework`}
                                        className="mt-5 inline-flex rounded-xl border border-[#7A5CFF]/20 bg-[#7A5CFF]/5 px-5 py-3 text-sm font-medium text-[#A99AFF]"
                                    >
                                        Manage Homework →
                                    </Link>
                                </div>
                            ) : (
                                <HomeworkSection
                                    lessonSlug={lesson.slug}
                                    homeworks={homeworkList.map(
                                        (homework) => ({
                                            ...homework,
                                            description: null,
                                        })
                                    )}
                                    submissions={submissions}
                                />
                            )}
                        </section>
                    </aside>

                </section>

                {/* BACK */}

                <div className="mt-12">
                    <Link
                        href="/programming"
                        className="text-sm text-white/40 transition hover:text-[#00E5FF]"
                    >
                        ← Back to Programming
                    </Link>
                </div>

            </div>
        </main>
    );
}