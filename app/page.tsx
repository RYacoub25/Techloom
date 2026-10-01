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

    const { data: courses, error } = await supabase
        .from("courses")
        .select("id, title, slug, description, cover_image_url, display_order")
        .eq("is_published", true)
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: true });

    if (error) {
        console.error("Could not load public courses:", error);
    }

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
                                <Link href="/dashboard" className="inline-flex min-h-11 items-center rounded-xl bg-[#C6FF00] px-5 text-sm font-semibold text-[#050914]">
                                    Go to dashboard
                                </Link>
                                <LogoutButton />
                            </>
                        ) : (
                            <>
                                <Link href="/auth/login" className="inline-flex min-h-11 items-center rounded-xl border border-white/10 px-4 text-sm font-medium text-white/70 transition hover:border-white/25 hover:text-white">
                                    Log in
                                </Link>
                                <Link href="/auth/sign-up" className="hidden min-h-11 items-center rounded-xl bg-[#C6FF00] px-5 text-sm font-semibold text-[#050914] sm:inline-flex">
                                    Create account
                                </Link>
                            </>
                        )}
                    </nav>
                </header>

                <section className="py-16 sm:py-24">
                    <p className="text-sm font-semibold tracking-[0.22em] text-[#00E5FF]">
                        TECHLOOM
                    </p>
                    <p className="mt-3 text-xs font-semibold tracking-[0.2em] text-white/35">
                        WHERE TECH MEETS CREATIVITY.
                    </p>
                    <h1 className="mt-4 max-w-4xl text-4xl font-semibold leading-tight sm:text-6xl">
                        Learn. Build. Create.
                    </h1>
                    <p className="mt-6 max-w-3xl text-lg leading-8 text-white/45">
                        Learn programming, AI, and technology through practical courses built for steady progress.
                    </p>
                    <div className="mt-8 flex flex-wrap gap-3">
                        <Link href={user ? "/dashboard" : "/auth/sign-up"} className="inline-flex min-h-12 items-center rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-6 text-sm font-semibold text-[#050914]">
                            {user ? "Continue learning" : "Start learning"}
                        </Link>
                        <Link href="/courses" className="inline-flex min-h-12 items-center rounded-xl border border-white/10 px-6 text-sm font-medium text-white/65 hover:border-white/25 hover:text-white">
                            Explore courses
                        </Link>
                    </div>
                </section>

                <section aria-labelledby="courses-heading">
                    <div className="mb-8">
                        <p className="text-sm font-semibold tracking-[0.2em] text-[#7A5CFF]">COURSES</p>
                        <h2 id="courses-heading" className="mt-2 text-3xl font-semibold">Choose your learning path</h2>
                    </div>

                    {error ? (
                        <p className="rounded-2xl border border-red-400/20 bg-red-400/5 p-5 text-sm text-red-200">
                            Courses are temporarily unavailable. Please try again shortly.
                        </p>
                    ) : (
                        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                            {(courses ?? []).map((course) => (
                                <Link key={course.id} href={user ? `/courses/${course.slug}` : "/auth/sign-up"} className="group rounded-[28px] border border-white/10 bg-[#0b1020] p-6 transition hover:-translate-y-1 hover:border-[#00E5FF]/30">
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="rounded-full border border-[#00E5FF]/20 bg-[#00E5FF]/10 px-3 py-1 text-[10px] font-semibold tracking-[0.12em] text-[#00E5FF]">COURSE</span>
                                        <span className="text-xs text-white/30">Learn at your pace</span>
                                    </div>
                                    <h3 className="mt-8 text-2xl font-semibold group-hover:text-[#00E5FF]">{course.title}</h3>
                                    <p className="mt-3 min-h-20 text-sm leading-6 text-white/45">
                                        {course.description ?? "A practical Techloom learning path."}
                                    </p>
                                    <p className="mt-7 text-sm font-medium text-[#C6FF00]">
                                        {user ? "View course →" : "Start this course →"}
                                    </p>
                                </Link>
                            ))}
                        </div>
                    )}

                    {!error && courses?.length === 0 && (
                        <p className="rounded-2xl border border-dashed border-white/10 p-10 text-center text-sm text-white/40">
                            Courses will appear here soon.
                        </p>
                    )}
                </section>
            </div>
        </main>
    );
}
