import "server-only";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Each page awaits this before requesting any other student's records.
// Use the caller's session so existing database authorization still applies.
export async function requireStudentAdmin() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect("/auth/login");

    const { data: profile, error } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

    if (error || profile?.role !== "admin") redirect("/programming");
    return supabase;
}
