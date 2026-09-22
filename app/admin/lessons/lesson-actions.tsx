"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export function LessonActions({
    lessonId,
    isPublished,
    lessonTitle,
}: {
    lessonId: string;
    isPublished: boolean;
    lessonTitle: string;
}) {
    const router = useRouter();
    const supabase = createClient();

    const [loading, setLoading] =
        useState(false);

    const [error, setError] =
        useState("");

    async function togglePublished() {
        setError("");
        setLoading(true);

        const { error } = await supabase
            .from("lessons")
            .update({
                is_published: !isPublished,
            })
            .eq("id", lessonId);

        setLoading(false);

        if (error) {
            setError(error.message);
            return;
        }

        router.refresh();
    }

    async function deleteLesson() {
        const confirmed = window.confirm(
            `Delete "${lessonTitle}"?\n\nThis cannot be undone.`
        );

        if (!confirmed) {
            return;
        }

        setError("");
        setLoading(true);

        const { error } = await supabase
            .from("lessons")
            .delete()
            .eq("id", lessonId);

        setLoading(false);

        if (error) {
            setError(error.message);
            return;
        }

        router.refresh();
    }

    return (
        <div>
            <div className="flex flex-wrap gap-2">

                <Link
                    href={`/admin/lessons/${lessonId}/edit`}
                    className="rounded-xl border border-[#00E5FF]/20 bg-[#00E5FF]/5 px-4 py-2 text-sm font-medium text-[#00E5FF]"
                >
                    Edit
                </Link>
                <Link
                    href={`/admin/lessons/${lessonId}/homework`}
                    className="rounded-xl border border-[#7A5CFF]/20 bg-[#7A5CFF]/5 px-4 py-2 text-sm font-medium text-[#A99AFF]"
                >
                    Homework
                </Link>
                <button
                    type="button"
                    onClick={togglePublished}
                    disabled={loading}
                    className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/60 transition hover:text-white disabled:opacity-50"
                >
                    {isPublished
                        ? "Unpublish"
                        : "Publish"}
                </button>

                <button
                    type="button"
                    onClick={deleteLesson}
                    disabled={loading}
                    className="rounded-xl border border-red-400/15 bg-red-400/5 px-4 py-2 text-sm text-red-300 transition hover:bg-red-400/10 disabled:opacity-50"
                >
                    Delete
                </button>

            </div>

            {error && (
                <p className="mt-2 text-xs text-red-300">
                    {error}
                </p>
            )}
        </div>
    );
}