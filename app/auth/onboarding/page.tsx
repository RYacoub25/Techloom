import { redirect } from "next/navigation";

import {
    createClient,
} from "@/lib/supabase/server";

import OnboardingForm
    from "./onboarding-form";


export const instant = false;


export default async function OnboardingPage() {

    const supabase =
        await createClient();


    const {
        data: { user },
    } = await supabase.auth.getUser();


    if (!user) {
        redirect(
            "/auth/login"
        );
    }


    const {
        data: profile,
        error,
    } = await supabase
        .from("profiles")
        .select(`
      full_name,
      contact_email,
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
        .eq(
            "id",
            user.id
        )
        .single();


    if (
        error ||
        !profile
    ) {

        console.error(
            "Could not load onboarding profile:",
            error
        );

        redirect(
            "/auth/login"
        );
    }


    if (
        profile.onboarding_completed
    ) {

        redirect(
            "/dashboard"
        );

    }


    return (
        <OnboardingForm
            initialProfile={
                profile
            }
        />
    );
}