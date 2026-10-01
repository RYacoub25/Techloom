import Link from "next/link";

import { createClient } from "@/lib/supabase/server";


export default async function NotificationBell() {
    const supabase =
        await createClient();


    const {
        data: { user },
    } =
        await supabase.auth.getUser();


    if (!user) {
        return null;
    }


    const {
        count,
        error,
    } = await supabase
        .from("notifications")
        .select(
            "id",
            {
                count: "exact",
                head: true,
            }
        )
        .eq(
            "user_id",
            user.id
        )
        .is(
            "read_at",
            null
        );

    if (error) {
        console.error(
            "Could not load unread notification count:",
            error
        );
    }


    const unread =
        count ?? 0;


    return (
        <Link
            href="/notifications"
            aria-label="Notifications"
            className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-white/55 transition hover:border-[#7A5CFF]/30 hover:bg-[#7A5CFF]/5 hover:text-white"
        >

            <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />

                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>


            {unread > 0 && (
                <span className="absolute -right-1 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-[#C6FF00] px-1 text-[10px] font-bold text-[#050914]">

                    {unread > 99
                        ? "99+"
                        : unread}

                </span>
            )}

        </Link>
    );
}