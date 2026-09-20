import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import OnboardingForm from "./onboarding-form";

export const instant = false;

export default async function OnboardingPage() {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect("/auth/login");
    }

    const { data: profile } = await supabase
        .from("profiles")
        .select(`
      full_name,
      school_name,
      governorate,
      city,
      guardian_name,
      guardian_phone,
      referral_source,
      phone,
      phone_verified_at,
      onboarding_completed
    `)
        .eq("id", user.id)
        .single();

    if (profile?.onboarding_completed) {
        redirect("/programming");
    }

    return (
        <OnboardingForm
            email={user.email ?? ""}
            initialProfile={profile}
        />
    );
}