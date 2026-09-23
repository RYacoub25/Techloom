import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { TechloomLogo } from "@/components/techloom-logo";
import { LogoutButton } from "@/components/logout-button";
import AdminHeader from "@/components/admin-header";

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

    const {
        count: pendingGradingCount,
    } = await supabase
        .from("homework_submissions")
        .select("id", {
            count: "exact",
            head: true,
        })
        .eq("status", "submitted");

    return (
        <div className="min-h-screen bg-[#050914] text-white">
            {/* background glow */}
            <div className="pointer-events-none fixed -left-52 top-40 h-96 w-96 rounded-full bg-[#C6FF00]/5 blur-[130px]" />

            <div className="pointer-events-none fixed right-[-120px] top-16 h-96 w-96 rounded-full bg-[#7A5CFF]/10 blur-[140px]" />
            <AdminHeader
                pendingGradingCount={
                    pendingGradingCount ?? 0
                }
            />


            <div className="relative z-10">
                {children}
            </div>
        </div>
    );
}