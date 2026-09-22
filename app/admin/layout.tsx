import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { TechloomLogo } from "@/components/techloom-logo";
import { LogoutButton } from "@/components/logout-button";

export const instant = false;

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect("/auth/login");
    }

    const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, role")
        .eq("id", user.id)
        .single();

    if (profile?.role !== "admin") {
        redirect("/programming");
    }

    return (
        <div className="min-h-screen bg-[#050914] text-white">
            {/* background glow */}
            <div className="pointer-events-none fixed -left-52 top-40 h-96 w-96 rounded-full bg-[#C6FF00]/5 blur-[130px]" />

            <div className="pointer-events-none fixed right-[-120px] top-16 h-96 w-96 rounded-full bg-[#7A5CFF]/10 blur-[140px]" />

            {/* NAV */}
            <header className="relative z-10 border-b border-white/10">
                <div className="mx-auto flex h-24 max-w-7xl items-center justify-between px-6">
                    <div className="flex items-center gap-10">
                        <TechloomLogo
                            href="/admin"
                            className="h-10 w-44"
                        />

                        <nav className="hidden items-center gap-6 md:flex">
                            <Link
                                href="/admin"
                                className="text-sm text-white/50 transition hover:text-[#00E5FF]"
                            >
                                Dashboard
                            </Link>

                            <Link
                                href="/admin/lessons"
                                className="text-sm text-white/50 transition hover:text-[#00E5FF]"
                            >
                                Lessons
                            </Link>
                            <Link
                                href="/admin/access"
                                className="text-sm text-white/50 transition hover:text-[#00E5FF]"
                            >
                                Payments & Access
                            </Link>
                        </nav>
                    </div>

                    <div className="flex items-center gap-5">
                        <div className="hidden text-right sm:block">
                            <p className="text-sm font-medium">
                                {profile.full_name ?? "Hakim"}
                            </p>

                            <p className="text-xs font-medium text-[#C6FF00]">
                                ADMIN
                            </p>
                        </div>

                        <LogoutButton />
                    </div>
                </div>
            </header>

            <div className="relative z-10">
                {children}
            </div>
        </div>
    );
}