"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type LessonData = {
    id: string;
    title: string;
    description: string | null;
    lesson_number: number;
    curriculum_code: string | null;
    unit_number: number | null;
    unit_title: string | null;
    estimated_duration_minutes: number | null;
    price_piasters: number;
    is_free: boolean;
    is_published: boolean;
    slug: string;
};

function createSlug(title: string, lessonNumber: number) {
    const cleaned = title
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[^\w\s-]/g, "")
        .trim()
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");

    return cleaned
        ? `${lessonNumber}-${cleaned}`
        : `lesson-${lessonNumber}`;
}

export default function LessonForm({
    courseId,
    lesson,
}: {
    courseId: string;
    lesson?: LessonData;
}) {
    const router = useRouter();
    const supabase = createClient();

    const editing = Boolean(lesson);

    const [title, setTitle] = useState(
        lesson?.title ?? ""
    );

    const [lessonNumber, setLessonNumber] =
        useState(lesson?.lesson_number ?? 1);

    const [description, setDescription] =
        useState(lesson?.description ?? "");

    const [curriculumCode, setCurriculumCode] =
        useState(lesson?.curriculum_code ?? "");

    const [unitNumber, setUnitNumber] =
        useState(lesson?.unit_number ?? 1);

    const [unitTitle, setUnitTitle] =
        useState(lesson?.unit_title ?? "");

    const [duration, setDuration] =
        useState(
            lesson?.estimated_duration_minutes ?? 60
        );

    const [price, setPrice] =
        useState(
            lesson
                ? lesson.price_piasters / 100
                : 150
        );

    const [isFree, setIsFree] =
        useState(lesson?.is_free ?? false);

    const [published, setPublished] =
        useState(
            lesson?.is_published ?? false
        );

    const [loading, setLoading] =
        useState(false);

    const [error, setError] =
        useState("");

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        setError("");

        if (!title.trim()) {
            setError("Enter a lesson title.");
            return;
        }

        if (lessonNumber < 1) {
            setError(
                "Lesson number must be at least 1."
            );
            return;
        }

        if (!Number.isInteger(unitNumber) || unitNumber < 1) {
            setError("Unit number must be at least 1.");
            return;
        }

        if (duration !== null && (!Number.isInteger(duration) || duration < 1)) {
            setError("Duration must be at least 1 minute.");
            return;
        }

        if (!isFree && price <= 0) {
            setError("Enter a valid lesson price.");
            return;
        }

        setLoading(true);

        const slug = createSlug(
            title,
            lessonNumber
        );

        const lessonData = {
            course_id: courseId,
            title: title.trim(),
            slug,
            description:
                description.trim() || null,
            lesson_number: lessonNumber,
            curriculum_code: curriculumCode.trim() || null,
            unit_number: unitNumber,
            unit_title: unitTitle.trim() || null,
            estimated_duration_minutes:
                duration || null,
            price_piasters: isFree
                ? 0
                : Math.round(price * 100),
            is_free: isFree,
            is_published: published,
        };

        let saveError;

        if (editing && lesson) {
            const { error } = await supabase
                .from("lessons")
                .update(lessonData)
                .eq("id", lesson.id);

            saveError = error;
        } else {
            const { error } = await supabase
                .from("lessons")
                .insert(lessonData);

            saveError = error;
        }

        setLoading(false);

        if (saveError) {
            setError(saveError.message);
            return;
        }

        router.push("/admin/lessons");
        router.refresh();
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="mt-10 space-y-8"
        >
            <section className="rounded-3xl border border-white/10 bg-[#0b1020] p-7">

                <h2 className="text-xl font-semibold">
                    Lesson information
                </h2>

                <p className="mt-1 text-sm text-white/40">
                    The information students see in the
                    Programming curriculum.
                </p>

                <div className="mt-7 space-y-6">

                    <div>
                        <label className="mb-2 block text-sm text-white/65">
                            Lesson title *
                        </label>

                        <input
                            value={title}
                            onChange={(e) =>
                                setTitle(e.target.value)
                            }
                            required
                            placeholder="Variables & Data Types"
                            className="h-12 w-full rounded-xl border border-white/10 bg-[#050914] px-4 outline-none placeholder:text-white/20 focus:border-[#00E5FF]"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm text-white/65">
                            Description
                        </label>

                        <textarea
                            value={description}
                            onChange={(e) =>
                                setDescription(
                                    e.target.value
                                )
                            }
                            rows={5}
                            placeholder="What will students learn?"
                            className="w-full resize-none rounded-xl border border-white/10 bg-[#050914] p-4 outline-none placeholder:text-white/20 focus:border-[#00E5FF]"
                        />
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2">

                        <div>
                            <label className="mb-2 block text-sm text-white/65">
                                Lesson number *
                            </label>

                            <input
                                type="number"
                                min="1"
                                value={lessonNumber}
                                onChange={(e) =>
                                    setLessonNumber(
                                        Number(e.target.value)
                                    )
                                }
                                className="h-12 w-full rounded-xl border border-white/10 bg-[#050914] px-4 outline-none focus:border-[#7A5CFF]"
                            />
                        </div>

                        <div className="grid gap-6 sm:grid-cols-2">
                            <div>
                                <label htmlFor="lesson-unit-number" className="mb-2 block text-sm text-white/65">
                                    Unit number *
                                </label>
                                <input
                                    id="lesson-unit-number"
                                    type="number"
                                    min="1"
                                    step="1"
                                    value={unitNumber}
                                    onChange={(e) => setUnitNumber(Number(e.target.value))}
                                    className="h-12 w-full rounded-xl border border-white/10 bg-[#050914] px-4 outline-none focus:border-[#7A5CFF]"
                                />
                            </div>

                            <div>
                                <label htmlFor="lesson-curriculum-code" className="mb-2 block text-sm text-white/65">
                                    Curriculum code
                                </label>
                                <input
                                    id="lesson-curriculum-code"
                                    value={curriculumCode}
                                    onChange={(e) => setCurriculumCode(e.target.value)}
                                    maxLength={30}
                                    placeholder="1.1"
                                    className="h-12 w-full rounded-xl border border-white/10 bg-[#050914] px-4 outline-none placeholder:text-white/20 focus:border-[#7A5CFF]"
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="lesson-unit-title" className="mb-2 block text-sm text-white/65">
                                Unit title
                            </label>
                            <input
                                id="lesson-unit-title"
                                value={unitTitle}
                                onChange={(e) => setUnitTitle(e.target.value)}
                                maxLength={120}
                                placeholder="Introduction to programming"
                                className="h-12 w-full rounded-xl border border-white/10 bg-[#050914] px-4 outline-none placeholder:text-white/20 focus:border-[#7A5CFF]"
                            />
                            <p className="mt-2 text-xs text-white/30">
                                Lessons with the same unit number and title appear together in the student curriculum.
                            </p>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm text-white/65">
                                Duration (minutes)
                            </label>

                            <input
                                type="number"
                                min="1"
                                value={duration}
                                onChange={(e) =>
                                    setDuration(
                                        Number(e.target.value)
                                    )
                                }
                                className="h-12 w-full rounded-xl border border-white/10 bg-[#050914] px-4 outline-none focus:border-[#7A5CFF]"
                            />
                        </div>

                    </div>

                </div>
            </section>

            <section className="rounded-3xl border border-white/10 bg-[#0b1020] p-7">

                <h2 className="text-xl font-semibold">
                    Lesson access
                </h2>

                <p className="mt-1 text-sm text-white/40">
                    Set whether the lesson is free or paid.
                </p>

                <label className="mt-7 flex cursor-pointer items-center gap-3">
                    <input
                        type="checkbox"
                        checked={isFree}
                        onChange={(e) =>
                            setIsFree(e.target.checked)
                        }
                        className="h-5 w-5 accent-[#C6FF00]"
                    />

                    <div>
                        <p className="font-medium">
                            Free lesson
                        </p>

                        <p className="text-sm text-white/35">
                            All students can access it.
                        </p>
                    </div>
                </label>

                {!isFree && (
                    <div className="mt-7 max-w-sm">
                        <label className="mb-2 block text-sm text-white/65">
                            Price
                        </label>

                        <div className="flex">
                            <input
                                type="number"
                                min="1"
                                value={price}
                                onChange={(e) =>
                                    setPrice(
                                        Number(e.target.value)
                                    )
                                }
                                className="h-12 flex-1 rounded-l-xl border border-white/10 bg-[#050914] px-4 outline-none focus:border-[#00E5FF]"
                            />

                            <div className="flex h-12 items-center rounded-r-xl border border-l-0 border-white/10 bg-white/5 px-5 text-sm text-white/50">
                                EGP
                            </div>
                        </div>
                    </div>
                )}

            </section>

            <section className="rounded-3xl border border-white/10 bg-[#0b1020] p-7">

                <label className="flex cursor-pointer items-start gap-3">
                    <input
                        type="checkbox"
                        checked={published}
                        onChange={(e) =>
                            setPublished(
                                e.target.checked
                            )
                        }
                        className="mt-1 h-5 w-5 accent-[#00E5FF]"
                    />

                    <div>
                        <p className="font-medium">
                            Published
                        </p>

                        <p className="mt-1 text-sm text-white/35">
                            Published lessons appear to students.
                            Drafts remain visible only to Hakim.
                        </p>
                    </div>
                </label>

            </section>

            {error && (
                <div className="rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
                    {error}
                </div>
            )}

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

                <button
                    type="button"
                    onClick={() =>
                        router.push("/admin/lessons")
                    }
                    className="h-12 rounded-xl border border-white/10 px-6 text-sm text-white/50 hover:text-white"
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={loading}
                    className="h-12 rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-8 font-semibold text-[#050914] disabled:opacity-50"
                >
                    {loading
                        ? "Saving..."
                        : editing
                            ? "Save Changes"
                            : published
                                ? "Publish Lesson"
                                : "Save Draft"}
                </button>

            </div>
        </form>
    );
}