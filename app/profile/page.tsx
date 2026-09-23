import Link from "next/link";

import {
    redirect,
} from "next/navigation";

import {
    createClient,
} from "@/lib/supabase/server";

import ProfileForm from "./profile-form";
import StudentHeader from "@/components/student-header";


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
      phone,
      school_name,
      governorate,
      city,
      role,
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
        redirect(
            "/auth/login"
        );
    }


    if (
        profile.role ===
        "admin"
    ) {
        redirect(
            "/admin"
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
        <main className="relative min-h-screen overflow-hidden bg-[#050914] text-white">

            <div className="pointer-events-none fixed -left-40 top-20 h-[420px] w-[420px] rounded-full bg-[#7A5CFF]/10 blur-[150px]" />

            <div className="pointer-events-none fixed -right-40 top-[300px] h-[420px] w-[420px] rounded-full bg-[#00E5FF]/5 blur-[150px]" />

            <StudentHeader />

            <div className="relative mx-auto max-w-5xl px-6 py-14">




                {/* =========================================
            HEADER
        ========================================= */}

                <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">

                    <div className="flex items-center gap-5">

                        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-[26px] border border-[#7A5CFF]/20 bg-gradient-to-br from-[#7A5CFF]/15 to-[#00E5FF]/10 text-3xl font-semibold text-white">

                            {profile.full_name
                                ?.trim()
                                .charAt(0)
                                .toUpperCase() ??
                                "S"}

                        </div>


                        <div>

                            <p className="text-xs font-semibold tracking-[0.2em] text-[#7A5CFF]">
                                STUDENT PROFILE
                            </p>

                            <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">
                                {profile.full_name ??
                                    "My Profile"}
                            </h1>

                            <p className="mt-2 text-sm text-white/35">
                                Manage your Techloom student information.
                            </p>

                        </div>

                    </div>

                </div>


                {/* =========================================
            PROFILE FORM
        ========================================= */}

                <div className="mt-10">

                    <ProfileForm
                        email={
                            user.email ?? ""
                        }

                        initialProfile={{
                            fullName:
                                profile.full_name ??
                                "",

                            phone:
                                profile.phone ??
                                "",

                            schoolName:
                                profile.school_name ??
                                "",

                            governorate:
                                profile.governorate ??
                                "",

                            city:
                                profile.city ??
                                "",
                        }}
                    />

                </div>

            </div>

        </main>
    );
}