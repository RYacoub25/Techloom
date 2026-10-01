import {
    redirect,
} from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import NotificationList from "./notification-list";
import StudentHeader from "@/components/student-header";

export const instant = false;


export default async function NotificationsPage() {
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
        error: profileError,
    } =
        await supabase
            .from("profiles")
            .select(`
        role,
        onboarding_completed
      `)
            .eq(
                "id",
                user.id
            )
            .single();


    if (profileError) {
        console.error(
            "Could not load notification profile:",
            profileError
        );
        throw new Error(
            "Unable to load your profile right now."
        );
    }

    if (!profile) {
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


    const {
        data: notifications,
        error: notificationsError,
    } = await supabase
        .from("notifications")
        .select(`
      id,
      type,
      title,
      message,
      href,
      read_at,
      created_at,
      metadata
    `)
        .eq(
            "user_id",
            user.id
        )
        .order(
            "created_at",
            {
                ascending: false,
            }
        )
        .limit(50);

    if (notificationsError) {
        console.error(
            "Could not load notifications:",
            notificationsError
        );
        throw new Error(
            "Unable to load your notifications right now."
        );
    }

    if (!Array.isArray(notifications)) {
        console.error(
            "Notifications response was incomplete:",
            notifications
        );
        throw new Error(
            "The notifications response was incomplete."
        );
    }


    return (
        <main className="min-h-screen bg-[#050914] text-white">

            <div className="pointer-events-none fixed -left-40 top-20 h-96 w-96 rounded-full bg-[#7A5CFF]/10 blur-[150px]" />

            <div className="pointer-events-none fixed right-[-150px] top-60 h-96 w-96 rounded-full bg-[#00E5FF]/5 blur-[150px]" />

            <StudentHeader />
            <div className="relative mx-auto max-w-4xl px-6 py-14">



                <div className="mt-8">

                    <p className="text-xs font-semibold tracking-[0.2em] text-[#7A5CFF]">
                        NOTIFICATIONS
                    </p>

                    <h1 className="mt-3 text-4xl font-semibold">
                        What&apos;s new
                    </h1>

                    <p className="mt-3 text-white/40">
                        Grades, lesson updates and other important activity will appear here.
                    </p>

                </div>


                <NotificationList
                    initialNotifications={
                        notifications
                    }
                />

            </div>

        </main>
    );
}