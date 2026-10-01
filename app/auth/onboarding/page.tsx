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
      onboarding_completed
    `)
        .eq(
            "id",
            user.id
        )
        .single();


    if (error) {

        console.error(
            "Could not load onboarding profile:",
            {
                code:
                    error.code,
                message:
                    error.message,
                details:
                    error.details,
                hint:
                    error.hint,
            }
        );

        throw new Error(
            "Unable to load your onboarding profile right now."
        );
    }

    if (!profile) {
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