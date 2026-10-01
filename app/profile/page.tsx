import {
    redirect,
} from "next/navigation";

import {
    createClient,
} from "@/lib/supabase/server";

import ProfileForm
    from "./profile-form";


export const instant = false;


export default async function ProfilePage() {

    const supabase =
        await createClient();


    const {
        data: { user },
    } =
        await supabase.auth.getUser();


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
      phone,
      phone_verified_at,
      school_name,
      governorate,
      city,
      guardian_name,
      guardian_phone,
      referral_source,
      onboarding_completed
    `)
        .eq(
            "id",
            user.id
        )
        .single();


    if (error) {

        console.error(
            "Profile load error:",
            error
        );

        throw new Error(
            "Unable to load your profile right now."
        );
    }

    if (!profile) {
        redirect(
            "/dashboard"
        );
    }


    if (
        !profile.onboarding_completed
    ) {

        redirect(
            "/auth/onboarding"
        );

    }


    return (
        <ProfileForm
            profile={
                profile
            }
        />
    );
}