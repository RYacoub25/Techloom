"use client";

import {
    useState,
} from "react";

import {
    useRouter,
} from "next/navigation";

import { createClient } from "@/lib/supabase/client";


type Notification = {
    id: string;

    type: string;

    title: string;

    message: string;

    href: string | null;

    read_at:
    | string
    | null;

    created_at: string;

    metadata:
    | Record<
        string,
        unknown
    >
    | null;
};


export default function NotificationList({
    initialNotifications,
}: {
    initialNotifications:
    Notification[];
}) {
    const supabase =
        createClient();

    const router =
        useRouter();


    const [
        notifications,
        setNotifications,
    ] = useState(
        initialNotifications
    );


    const [loadingId, setLoadingId] =
        useState<string | null>(null);


    const [markingAll, setMarkingAll] =
        useState(false);

    const [actionError, setActionError] =
        useState<string | null>(null);


    const unreadCount =
        notifications.filter(
            (notification) =>
                !notification.read_at
        ).length;


    async function openNotification(
        notification: Notification
    ) {
        setActionError(null);
        setLoadingId(
            notification.id
        );


        if (!notification.read_at) {
            const { error } =
                await supabase.rpc(
                    "mark_notification_read",
                    {
                        p_notification_id:
                            notification.id,
                    }
                );


            if (!error) {
                setNotifications(
                    (current) =>
                        current.map(
                            (item) =>
                                item.id ===
                                    notification.id
                                    ? {
                                        ...item,

                                        read_at:
                                            new Date().toISOString(),
                                    }
                                    : item
                        )
                );
            } else {
                console.error(
                    "Could not mark notification read:",
                    error
                );
                setActionError(
                    "This notification could not be marked as read. You can still open it."
                );
            }
        }


        setLoadingId(null);


        router.push(
            notification.href ??
            "/programming"
        );
    }


    async function markAllRead() {
        setActionError(null);
        setMarkingAll(
            true
        );


        const { error } =
            await supabase.rpc(
                "mark_all_notifications_read"
            );


        setMarkingAll(
            false
        );


        if (error) {
            console.error(
                "Could not mark notifications read:",
                error
            );
            setActionError(
                "Notifications could not be marked as read. Please try again."
            );

            return;
        }


        const now =
            new Date().toISOString();


        setNotifications(
            (current) =>
                current.map(
                    (notification) => ({
                        ...notification,

                        read_at:
                            notification.read_at ??
                            now,
                    })
                )
        );


        router.refresh();
    }


    return (
        <section className="mt-10">

            {actionError && (
                <div
                    role="alert"
                    className="mb-5 rounded-2xl border border-red-400/20 bg-red-400/[0.06] px-5 py-4 text-sm text-red-300"
                >
                    {actionError}
                </div>
            )}

            {notifications.length >
                0 && (
                    <div className="mb-5 flex items-center justify-between gap-4">

                        <p className="text-sm text-white/35">
                            {unreadCount > 0
                                ? `${unreadCount} unread`
                                : "You're all caught up"}
                        </p>


                        {unreadCount > 0 && (
                            <button
                                type="button"
                                disabled={
                                    markingAll
                                }
                                onClick={
                                    markAllRead
                                }
                                className="text-sm font-medium text-[#00E5FF] disabled:opacity-50"
                            >
                                {markingAll
                                    ? "Marking..."
                                    : "Mark all as read"}
                            </button>
                        )}

                    </div>
                )}


            <div className="space-y-3">

                {notifications.map(
                    (notification) => {

                        const unread =
                            !notification.read_at;


                        return (
                            <button
                                key={
                                    notification.id
                                }
                                type="button"
                                disabled={
                                    loadingId ===
                                    notification.id
                                }
                                onClick={() =>
                                    openNotification(
                                        notification
                                    )
                                }
                                className={`relative w-full overflow-hidden rounded-3xl border p-5 text-left transition sm:p-6 ${unread
                                    ? "border-[#7A5CFF]/25 bg-[#7A5CFF]/[0.06]"
                                    : "border-white/10 bg-[#0b1020]"
                                    }`}
                            >

                                {unread && (
                                    <div className="absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF]" />
                                )}


                                <div className="flex items-start gap-4">

                                    <div
                                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${unread
                                            ? "bg-[#C6FF00]/10 text-[#C6FF00]"
                                            : "bg-white/5 text-white/35"
                                            }`}
                                    >
                                        ✓
                                    </div>


                                    <div className="min-w-0 flex-1">

                                        <div className="flex flex-wrap items-center justify-between gap-3">

                                            <h2
                                                className={`font-semibold ${unread
                                                    ? "text-white"
                                                    : "text-white/60"
                                                    }`}
                                            >
                                                {
                                                    notification.title
                                                }
                                            </h2>


                                            {unread && (
                                                <span className="h-2 w-2 shrink-0 rounded-full bg-[#C6FF00]" />
                                            )}

                                        </div>


                                        <p className="mt-2 text-sm leading-6 text-white/40">
                                            {
                                                notification.message
                                            }
                                        </p>


                                        <div className="mt-4 flex items-center justify-between gap-4">

                                            <span className="text-xs text-white/25">
                                                {new Date(
                                                    notification.created_at
                                                ).toLocaleString(
                                                    "en-EG"
                                                )}
                                            </span>


                                            <span className="text-xs font-medium text-[#A99AFF]">
                                                {loadingId ===
                                                    notification.id
                                                    ? "Opening..."
                                                    : "View result →"}
                                            </span>

                                        </div>

                                    </div>

                                </div>

                            </button>
                        );
                    }
                )}


                {notifications.length ===
                    0 && (
                        <div className="rounded-[28px] border border-dashed border-white/10 p-14 text-center">

                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#7A5CFF]/10 text-xl">
                                🔔
                            </div>

                            <h2 className="mt-5 text-xl font-semibold">
                                No notifications yet
                            </h2>

                            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-white/35">
                                Homework grades and important course updates will appear here.
                            </p>

                        </div>
                    )}

            </div>

        </section>
    );
}