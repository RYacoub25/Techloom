"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Course = {
    id?: string;
    title: string;
    slug: string;
    description: string | null;
    cover_image_url: string | null;
    display_order: number;
    is_published: boolean;
};

export default function CourseForm({ course }: { course?: Course }) {
    const router = useRouter();
    const supabase = createClient();
    const [title, setTitle] = useState(course?.title ?? "");
    const [slug, setSlug] = useState(course?.slug ?? "");
    const [description, setDescription] = useState(course?.description ?? "");
    const [coverImageUrl, setCoverImageUrl] = useState(course?.cover_image_url ?? "");
    const [displayOrder, setDisplayOrder] = useState(course?.display_order ?? 1);
    const [isPublished, setIsPublished] = useState(course?.is_published ?? false);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");

        if (!title.trim() || !slug.trim()) {
            setError("Course title and slug are required.");
            return;
        }

        if (!Number.isInteger(displayOrder) || displayOrder < 1) {
            setError("Display order must be a positive whole number.");
            return;
        }

        setSaving(true);
        const payload = {
            title: title.trim(),
            slug: slug.trim().toLowerCase(),
            description: description.trim() || null,
            cover_image_url: coverImageUrl.trim() || null,
            display_order: displayOrder,
            is_published: isPublished,
            updated_at: new Date().toISOString(),
        };

        const result = course?.id
            ? await supabase.from("courses").update(payload).eq("id", course.id)
            : await supabase.from("courses").insert(payload);

        setSaving(false);

        if (result.error) {
            setError(result.error.message);
            return;
        }

        router.push("/admin/courses");
        router.refresh();
    }

    return (
        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <label className="block">
                <span className="text-sm text-white/60">Course title *</span>
                <input value={title} onChange={(event) => setTitle(event.target.value)} className="mt-2 h-12 w-full rounded-xl border border-white/10 bg-[#050914] px-4 outline-none focus:border-[#00E5FF]" required />
            </label>

            <label className="block">
                <span className="text-sm text-white/60">Slug *</span>
                <input value={slug} onChange={(event) => setSlug(event.target.value)} placeholder="java" className="mt-2 h-12 w-full rounded-xl border border-white/10 bg-[#050914] px-4 outline-none focus:border-[#00E5FF]" required />
            </label>

            <label className="block">
                <span className="text-sm text-white/60">Description</span>
                <textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={5} className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-[#050914] p-4 outline-none focus:border-[#00E5FF]" />
            </label>

            <label className="block">
                <span className="text-sm text-white/60">Cover image URL</span>
                <input value={coverImageUrl} onChange={(event) => setCoverImageUrl(event.target.value)} className="mt-2 h-12 w-full rounded-xl border border-white/10 bg-[#050914] px-4 outline-none focus:border-[#00E5FF]" />
            </label>

            <div className="grid gap-6 sm:grid-cols-2">
                <label className="block">
                    <span className="text-sm text-white/60">Display order *</span>
                    <input type="number" min="1" value={displayOrder} onChange={(event) => setDisplayOrder(Number(event.target.value))} className="mt-2 h-12 w-full rounded-xl border border-white/10 bg-[#050914] px-4 outline-none focus:border-[#00E5FF]" />
                </label>

                <label className="flex items-center gap-3 pt-8 text-sm text-white/65">
                    <input type="checkbox" checked={isPublished} onChange={(event) => setIsPublished(event.target.checked)} className="h-4 w-4 accent-[#00E5FF]" />
                    Published and visible to students
                </label>
            </div>

            {error && <p role="alert" className="text-sm text-red-300">{error}</p>}

            <button type="submit" disabled={saving} className="inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-6 font-semibold text-[#050914] disabled:opacity-50">
                {saving ? "Saving..." : course ? "Save course" : "Create course"}
            </button>
        </form>
    );
}
