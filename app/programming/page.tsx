import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

export default async function ProgrammingPage() {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect("/auth/login");
    }

    const { data: profile } = await supabase
        .from("profiles")
        .select("onboarding_completed")
        .eq("id", user.id)
        .single();

    if (!profile?.onboarding_completed) {
        redirect("/auth/onboarding");
    }

    return (
        <main className="min-h-screen bg-[#050914] px-6 py-20 text-white">
            <div className="mx-auto max-w-6xl">
                <div className="font-bold tracking-[0.3em] text-[#C6FF00]">
                    TECHLOOM
                </div>

                <p className="mt-10 text-sm font-medium text-[#00E5FF]">
                    ENG. HAKIM MAGDY
                </p>

                <h1 className="mt-3 text-5xl font-semibold">
                    Programming
                </h1>

                <p className="mt-4 text-xl text-white/45">
                    الصف الثاني الثانوي • البكالوريا المصرية
                </p>

                <div className="mt-16 rounded-3xl border border-white/10 bg-[#0b1020] p-10">
                    <p className="text-white/50">
                        Course curriculum coming next.
                    </p>
                </div>
            </div>
        </main>
    );
}