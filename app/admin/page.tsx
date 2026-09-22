import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export const instant = false;

export default async function AdminPage() {
    const supabase = await createClient();

    const [
        studentsResult,
        lessonsResult,
        submissionsResult,
        ordersResult,
        recentLessonsResult,
    ] = await Promise.all([
        supabase
            .from("profiles")
            .select("*", {
                count: "exact",
                head: true,
            })
            .eq("role", "student"),

        supabase
            .from("lessons")
            .select("*", {
                count: "exact",
                head: true,
            })
            .eq("is_published", true),

        supabase
            .from("homework_submissions")
            .select("*", {
                count: "exact",
                head: true,
            })
            .eq("status", "submitted"),

        supabase
            .from("orders")
            .select("amount_piasters")
            .eq("status", "paid"),

        supabase
            .from("lessons")
            .select(`
        id,
        title,
        lesson_number,
        price_piasters,
        is_free,
        is_published
      `)
            .order("lesson_number", {
                ascending: true,
            })
            .limit(5),
    ]);

    const totalRevenue =
        ordersResult.data?.reduce(
            (sum, order) =>
                sum + order.amount_piasters,
            0
        ) ?? 0;
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
        redirect("/auth/login");
    }

    const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, onboarding_completed")
        .eq("id", user.id)
        .single();

    const recentLessons =
        recentLessonsResult.data ?? [];

    const firstName =
        profile?.full_name?.trim().split(" ")[0] ??
        "Admin";

    const stats = [
        {
            label: "Students",
            value: studentsResult.count ?? 0,
            accent: "text-[#00E5FF]",
        },
        {
            label: "Published Lessons",
            value: lessonsResult.count ?? 0,
            accent: "text-[#C6FF00]",
        },
        {
            label: "To Review",
            value: submissionsResult.count ?? 0,
            accent: "text-[#A99AFF]",
        },
        {
            label: "Revenue",
            value: `${(
                totalRevenue / 100
            ).toLocaleString("en-EG")} EGP`,
            accent: "text-white",
        },
    ];

    return (
        <main className="mx-auto max-w-7xl px-6 py-14">

            {/* HEADING */}

            <section className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p className="text-sm font-semibold tracking-[0.2em] text-[#00E5FF]">
                        ADMIN DASHBOARD
                    </p>

                    <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">
                        Welcome back, {firstName}.
                    </h1>

                    <p className="mt-3 text-white/40">
                        Manage Techloom's Programming course.
                    </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                    <Link
                        href="/programming"
                        className="flex h-12 items-center justify-center rounded-xl border border-[#00E5FF]/20 bg-[#00E5FF]/5 px-6 font-medium text-[#00E5FF] transition hover:bg-[#00E5FF]/10"
                    >
                        Preview Student View →
                    </Link>

                    <Link
                        href="/admin/lessons/new"
                        className="flex h-12 items-center justify-center rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-6 font-semibold text-[#050914] transition hover:opacity-90"
                    >
                        + Add Lesson
                    </Link>
                </div>
            </section>

            {/* STATS */}

            <section className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => (
                    <div
                        key={stat.label}
                        className="rounded-3xl border border-white/10 bg-[#0b1020]/80 p-7"
                    >
                        <p className="text-sm text-white/40">
                            {stat.label}
                        </p>

                        <p
                            className={`mt-3 text-3xl font-semibold ${stat.accent}`}
                        >
                            {stat.value}
                        </p>
                    </div>
                ))}
            </section>

            {/* QUICK ACTIONS */}

            <section className="mt-14">
                <p className="text-sm font-semibold tracking-[0.2em] text-[#7A5CFF]">
                    QUICK ACTIONS
                </p>

                <h2 className="mt-2 text-2xl font-semibold">
                    Manage your course
                </h2>

                <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    <Link
                        href="/admin/lessons/new"
                        className="group rounded-3xl border border-white/10 bg-[#0b1020] p-7 transition hover:border-[#00E5FF]/30"
                    >
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#00E5FF]/10 text-2xl text-[#00E5FF]">
                            +
                        </div>

                        <h3 className="mt-6 text-xl font-semibold">
                            Create a lesson
                        </h3>

                        <p className="mt-2 text-sm leading-6 text-white/40">
                            Add the lesson title, description,
                            duration, price and publication status.
                        </p>

                        <p className="mt-5 text-sm font-medium text-[#00E5FF]">
                            Add lesson →
                        </p>
                    </Link>

                    <Link
                        href="/admin/lessons"
                        className="group rounded-3xl border border-white/10 bg-[#0b1020] p-7 transition hover:border-[#C6FF00]/30"
                    >
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#C6FF00]/10 text-xl text-[#C6FF00]">
                            01
                        </div>

                        <h3 className="mt-6 text-xl font-semibold">
                            Manage lessons
                        </h3>

                        <p className="mt-2 text-sm leading-6 text-white/40">
                            View published lessons and drafts in
                            curriculum order.
                        </p>

                        <p className="mt-5 text-sm font-medium text-[#C6FF00]">
                            View lessons →
                        </p>
                    </Link>
                    <Link
                        href="/admin/access"
                        className="group rounded-3xl border border-white/10 bg-[#0b1020] p-7 transition hover:border-[#7A5CFF]/30"
                    >
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#7A5CFF]/10 text-xl text-[#A99AFF]">
                            $
                        </div>

                        <h3 className="mt-6 text-xl font-semibold">
                            Grant lesson access
                        </h3>

                        <p className="mt-2 text-sm leading-6 text-white/40">
                            Record InstaPay, Vodafone Cash, cash or complimentary access.
                        </p>

                        <p className="mt-5 text-sm font-medium text-[#A99AFF]">
                            Payments & Access →
                        </p>
                    </Link>
                </div>
            </section>

            {/* RECENT LESSONS */}

            <section className="mt-14">
                <div className="flex items-end justify-between">
                    <div>
                        <p className="text-sm font-semibold tracking-[0.2em] text-[#C6FF00]">
                            COURSE
                        </p>

                        <h2 className="mt-2 text-2xl font-semibold">
                            Lessons
                        </h2>
                    </div>

                    <Link
                        href="/admin/lessons"
                        className="text-sm text-white/40 hover:text-[#00E5FF]"
                    >
                        View all →
                    </Link>
                </div>

                <div className="mt-6 overflow-hidden rounded-3xl border border-white/10 bg-[#0b1020]">
                    {recentLessons.length === 0 ? (
                        <div className="p-10 text-center">
                            <p className="text-white/50">
                                No lessons yet.
                            </p>

                            <Link
                                href="/admin/lessons/new"
                                className="mt-4 inline-block text-sm text-[#00E5FF]"
                            >
                                Create the first lesson →
                            </Link>
                        </div>
                    ) : (
                        recentLessons.map((lesson) => (
                            <div
                                key={lesson.id}
                                className="flex flex-col gap-4 border-b border-white/10 p-6 last:border-b-0 sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div className="flex items-center gap-5">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/5 text-sm font-semibold text-white/40">
                                        {String(
                                            lesson.lesson_number
                                        ).padStart(2, "0")}
                                    </div>

                                    <div>
                                        <p className="font-medium">
                                            {lesson.title}
                                        </p>

                                        <div className="mt-1 flex gap-3 text-xs text-white/35">
                                            <span>
                                                {lesson.is_free
                                                    ? "Free"
                                                    : `${(
                                                        lesson.price_piasters /
                                                        100
                                                    ).toLocaleString(
                                                        "en-EG"
                                                    )} EGP`}
                                            </span>

                                            <span>•</span>

                                            <span>
                                                {lesson.is_published
                                                    ? "Published"
                                                    : "Draft"}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div
                                    className={
                                        lesson.is_published
                                            ? "text-xs font-medium text-[#C6FF00]"
                                            : "text-xs font-medium text-white/30"
                                    }
                                >
                                    {lesson.is_published
                                        ? "LIVE"
                                        : "DRAFT"}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </section>

        </main>
    );
}