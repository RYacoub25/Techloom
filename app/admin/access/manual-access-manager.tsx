"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Student = {
    id: string;
    full_name: string | null;
    school_name: string | null;
    phone: string | null;
};

type Lesson = {
    id: string;
    title: string;
    lesson_number: number;
    price_piasters: number;
    is_free: boolean;
    is_published: boolean;
};

type ManualAccess = {
    purchaseId: string;
    studentName: string;
    schoolName: string | null;
    lessonTitle: string;
    lessonNumber: number;
    amountPiasters: number;
    paymentMethod: string | null;
    paymentNote: string | null;
    purchasedAt: string;
};

const paymentMethods = [
    {
        value: "instapay",
        label: "InstaPay",
    },
    {
        value: "vodafone_cash",
        label: "Vodafone Cash",
    },
    {
        value: "cash",
        label: "Cash",
    },
    {
        value: "bank_transfer",
        label: "Bank Transfer",
    },
    {
        value: "complimentary",
        label: "Complimentary",
    },
    {
        value: "other",
        label: "Other",
    },
];

export default function ManualAccessManager({
    students,
    lessons,
    manualAccess,
}: {
    students: Student[];
    lessons: Lesson[];
    manualAccess: ManualAccess[];
}) {
    const supabase = createClient();
    const router = useRouter();

    const [studentId, setStudentId] =
        useState("");

    const [studentSearch, setStudentSearch] = useState("");

    const [lessonId, setLessonId] =
        useState("");

    const [paymentMethod, setPaymentMethod] =
        useState("instapay");

    const [amount, setAmount] =
        useState(0);

    const [note, setNote] =
        useState("");

    const [loading, setLoading] =
        useState(false);

    const [error, setError] =
        useState("");

    const [success, setSuccess] =
        useState("");

    const selectedLesson = useMemo(
        () =>
            lessons.find(
                (lesson) =>
                    lesson.id === lessonId
            ),
        [lessons, lessonId]
    );

    function handleLessonChange(
        newLessonId: string
    ) {
        setLessonId(newLessonId);

        const lesson = lessons.find(
            (item) =>
                item.id === newLessonId
        );

        if (lesson) {
            setAmount(
                lesson.price_piasters / 100
            );
        }
    }

    function handlePaymentMethodChange(
        method: string
    ) {
        setPaymentMethod(method);

        if (method === "complimentary") {
            setAmount(0);
        } else if (selectedLesson) {
            setAmount(
                selectedLesson.price_piasters /
                100
            );
        }
    }

    async function grantAccess(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!studentId) {
            setError("Choose a student.");
            return;
        }

        if (!lessonId) {
            setError("Choose a lesson.");
            return;
        }

        if (
            !Number.isFinite(amount) ||
            amount < 0 ||
            (paymentMethod !== "complimentary" && amount <= 0)
        ) {
            setError(
                paymentMethod === "complimentary"
                    ? "Enter a valid amount."
                    : "Enter an amount greater than zero."
            );
            return;
        }

        setLoading(true);

        const { error: grantError } =
            await supabase.rpc(
                "grant_manual_lesson_access",
                {
                    p_student_id:
                        studentId,
                    p_lesson_id:
                        lessonId,
                    p_payment_method:
                        paymentMethod,
                    p_amount_piasters:
                        Math.round(
                            amount * 100
                        ),
                    p_payment_note:
                        note.trim() || null,
                }
            );

        setLoading(false);

        if (grantError) {
            console.error("Could not grant lesson access:", {
                code: grantError.code,
                message: grantError.message,
                details: grantError.details,
                hint: grantError.hint,
            });
            setError(
                grantError.code === "23505"
                    ? "This student already has access to that lesson."
                    : grantError.message || "Could not grant lesson access."
            );
            return;
        }

        setSuccess(
            "Lesson access granted successfully."
        );

        setStudentId("");
        setStudentSearch("");
        setLessonId("");
        setPaymentMethod("instapay");
        setAmount(0);
        setNote("");


        router.refresh();
    }

    async function revokeAccess(
        purchaseId: string
    ) {
        const confirmed =
            window.confirm(
                "Revoke this student's lesson access?"
            );

        if (!confirmed) {
            return;
        }

        const reason =
            window.prompt(
                "Reason for revoking access (optional):"
            );

        setError("");
        setSuccess("");
        setLoading(true);

        const { error: revokeError } =
            await supabase.rpc(
                "revoke_manual_lesson_access",
                {
                    p_purchase_id:
                        purchaseId,
                    p_reason:
                        reason?.trim() || null,
                }
            );

        setLoading(false);

        if (revokeError) {
            console.error("Could not revoke lesson access:", {
                code: revokeError.code,
                message: revokeError.message,
                details: revokeError.details,
                hint: revokeError.hint,
            });
            setError(
                revokeError.message || "Could not revoke lesson access."
            );
            return;
        }

        setSuccess(
            "Lesson access revoked."
        );

        router.refresh();
    }

    const filteredStudents = useMemo(() => {
        const query = studentSearch
            .trim()
            .toLowerCase();

        if (!query) {
            return [];
        }

        const phoneQuery = query.replace(/\D/g, "");

        return students
            .filter((student) => {
                const name =
                    student.full_name?.toLowerCase() ?? "";

                const phone =
                    student.phone?.replace(/\D/g, "") ?? "";

                const matchesName =
                    name.includes(query);

                const matchesPhone =
                    phoneQuery.length > 0 &&
                    phone.includes(phoneQuery);

                return matchesName || matchesPhone;
            })
            .slice(0, 8);
    }, [students, studentSearch]);

    return (
        <div className="mt-10 grid gap-10 xl:grid-cols-[420px_1fr]">

            {/* GRANT ACCESS */}

            <section className="self-start rounded-3xl border border-white/10 bg-[#0b1020] p-7">

                <p className="text-sm font-semibold text-[#C6FF00]">
                    GRANT ACCESS
                </p>

                <h2 className="mt-2 text-2xl font-semibold">
                    Record payment
                </h2>

                <p className="mt-2 text-sm leading-6 text-white/40">
                    Confirm a manual payment or
                    give complimentary access.
                </p>

                <form
                    onSubmit={grantAccess}
                    className="mt-7 space-y-6"
                >

                    {/* STUDENT */}
                    <div>
                        <label className="mb-2 block text-sm text-white/60">
                            Student
                        </label>

                        <div className="relative">

                            <input
                                type="text"
                                value={studentSearch}
                                onChange={(e) => {
                                    setStudentSearch(e.target.value);

                                    // If Hakim starts typing again,
                                    // remove the previous selection.
                                    setStudentId("");
                                }}
                                placeholder="Search by name or phone number"
                                className="h-12 w-full rounded-xl border border-white/10 bg-[#050914] px-4 outline-none placeholder:text-white/20 focus:border-[#00E5FF]"
                            />

                            {/* SEARCH RESULTS */}

                            {!studentId &&
                                studentSearch.trim() !== "" && (
                                    <div className="absolute left-0 right-0 top-[56px] z-30 max-h-80 overflow-y-auto rounded-2xl border border-white/10 bg-[#0b1020] p-2 shadow-2xl">

                                        {filteredStudents.length > 0 ? (
                                            filteredStudents.map(
                                                (student) => (
                                                    <button
                                                        key={student.id}
                                                        type="button"
                                                        onClick={() => {
                                                            setStudentId(
                                                                student.id
                                                            );

                                                            setStudentSearch(
                                                                student.full_name ??
                                                                student.phone ??
                                                                "Student"
                                                            );
                                                        }}
                                                        className="flex w-full items-center justify-between rounded-xl p-4 text-left transition hover:bg-white/5"
                                                    >
                                                        <div>
                                                            <p className="font-medium text-white">
                                                                {student.full_name ??
                                                                    "Unnamed student"}
                                                            </p>

                                                            <div className="mt-1 flex flex-wrap gap-2 text-xs text-white/35">

                                                                {student.phone && (
                                                                    <span>
                                                                        {student.phone}
                                                                    </span>
                                                                )}

                                                                {student.phone &&
                                                                    student.school_name && (
                                                                        <span>•</span>
                                                                    )}

                                                                {student.school_name && (
                                                                    <span>
                                                                        {
                                                                            student.school_name
                                                                        }
                                                                    </span>
                                                                )}

                                                            </div>
                                                        </div>

                                                        <span className="text-xs font-medium text-[#00E5FF]">
                                                            Select
                                                        </span>
                                                    </button>
                                                )
                                            )
                                        ) : (
                                            <div className="p-5 text-center">
                                                <p className="text-sm text-white/40">
                                                    No students found.
                                                </p>
                                            </div>
                                        )}

                                    </div>
                                )}

                        </div>

                        {/* SELECTED STUDENT */}

                        {studentId && (
                            <div className="mt-3 flex items-center justify-between rounded-xl border border-[#C6FF00]/15 bg-[#C6FF00]/5 px-4 py-3">

                                <div>
                                    <p className="text-xs font-semibold text-[#C6FF00]">
                                        STUDENT SELECTED
                                    </p>

                                    <p className="mt-1 text-sm text-white/60">
                                        {
                                            students.find(
                                                (student) =>
                                                    student.id === studentId
                                            )?.phone
                                        }
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setStudentId("");
                                        setStudentSearch("");
                                    }}
                                    className="text-xs text-white/40 transition hover:text-white"
                                >
                                    Change
                                </button>

                            </div>
                        )}

                    </div>
                    {/* LESSON */}

                    <div>
                        <label className="mb-2 block text-sm text-white/60">
                            Lesson
                        </label>

                        <select
                            value={lessonId}
                            onChange={(e) =>
                                handleLessonChange(
                                    e.target.value
                                )
                            }
                            className="h-12 w-full rounded-xl border border-white/10 bg-[#050914] px-4 outline-none focus:border-[#7A5CFF]"
                        >
                            <option value="">
                                Select lesson
                            </option>

                            {lessons.map(
                                (lesson) => (
                                    <option
                                        key={lesson.id}
                                        value={lesson.id}
                                    >
                                        {String(
                                            lesson.lesson_number
                                        ).padStart(
                                            2,
                                            "0"
                                        )}
                                        {" • "}
                                        {lesson.title}
                                        {!lesson.is_published
                                            ? " • Draft"
                                            : ""}
                                    </option>
                                )
                            )}
                        </select>
                    </div>

                    {/* METHOD */}

                    <div>
                        <label className="mb-2 block text-sm text-white/60">
                            Payment method
                        </label>

                        <select
                            value={paymentMethod}
                            onChange={(e) =>
                                handlePaymentMethodChange(
                                    e.target.value
                                )
                            }
                            className="h-12 w-full rounded-xl border border-white/10 bg-[#050914] px-4 outline-none focus:border-[#00E5FF]"
                        >
                            {paymentMethods.map(
                                (method) => (
                                    <option
                                        key={
                                            method.value
                                        }
                                        value={
                                            method.value
                                        }
                                    >
                                        {method.label}
                                    </option>
                                )
                            )}
                        </select>
                    </div>

                    {/* AMOUNT */}

                    <div>
                        <label className="mb-2 block text-sm text-white/60">
                            Amount received
                        </label>

                        <div className="flex">
                            <input
                                type="number"
                                min="0"
                                value={amount}
                                disabled={
                                    paymentMethod ===
                                    "complimentary"
                                }
                                onChange={(e) =>
                                    setAmount(
                                        Number(
                                            e.target.value
                                        )
                                    )
                                }
                                className="h-12 flex-1 rounded-l-xl border border-white/10 bg-[#050914] px-4 outline-none disabled:text-white/30"
                            />

                            <div className="flex h-12 items-center rounded-r-xl border border-l-0 border-white/10 bg-white/5 px-5 text-sm text-white/40">
                                EGP
                            </div>
                        </div>
                    </div>

                    {/* NOTE */}

                    <div>
                        <label className="mb-2 block text-sm text-white/60">
                            Reference / Notes
                        </label>

                        <textarea
                            value={note}
                            onChange={(e) =>
                                setNote(e.target.value)
                            }
                            rows={3}
                            placeholder="InstaPay reference, transfer note, reason for complimentary access..."
                            className="w-full resize-none rounded-xl border border-white/10 bg-[#050914] p-4 outline-none placeholder:text-white/20 focus:border-[#7A5CFF]"
                        />
                    </div>

                    {error && (
                        <div className="rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="rounded-xl border border-[#C6FF00]/20 bg-[#C6FF00]/5 p-4 text-sm text-[#C6FF00]">
                            {success}
                        </div>
                    )}

                    <button
                        disabled={loading}
                        className="h-12 w-full rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] font-semibold text-[#050914] disabled:opacity-50"
                    >
                        {loading
                            ? "Confirming..."
                            : "Confirm Payment & Grant Access"}
                    </button>

                </form>
            </section>

            {/* CURRENT MANUAL ACCESS */}

            <section>

                <div>
                    <p className="text-sm font-semibold tracking-[0.2em] text-[#7A5CFF]">
                        MANUAL ACCESS
                    </p>

                    <h2 className="mt-2 text-2xl font-semibold">
                        Confirmed students
                    </h2>
                </div>

                <div className="mt-6 space-y-4">

                    {manualAccess.map(
                        (access) => (
                            <div
                                key={
                                    access.purchaseId
                                }
                                className="rounded-3xl border border-white/10 bg-[#0b1020] p-6"
                            >
                                <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

                                    <div>

                                        <div className="flex flex-wrap items-center gap-3">
                                            <p className="font-semibold">
                                                {
                                                    access.studentName
                                                }
                                            </p>

                                            <span className="rounded-full bg-[#C6FF00]/10 px-3 py-1 text-xs font-medium text-[#C6FF00]">
                                                ACCESS GRANTED
                                            </span>
                                        </div>

                                        {access.schoolName && (
                                            <p className="mt-1 text-sm text-white/35">
                                                {
                                                    access.schoolName
                                                }
                                            </p>
                                        )}

                                        <p className="mt-4 text-sm text-white/70">
                                            Lesson{" "}
                                            {
                                                access.lessonNumber
                                            }
                                            {" • "}
                                            {
                                                access.lessonTitle
                                            }
                                        </p>

                                        <div className="mt-3 flex flex-wrap gap-4 text-xs text-white/35">

                                            <span>
                                                {(
                                                    access.amountPiasters /
                                                    100
                                                ).toLocaleString(
                                                    "en-EG"
                                                )}{" "}
                                                EGP
                                            </span>

                                            <span>
                                                {
                                                    paymentMethods.find(
                                                        (item) =>
                                                            item.value ===
                                                            access.paymentMethod
                                                    )?.label ??
                                                    access.paymentMethod
                                                }
                                            </span>

                                            <span>
                                                {new Date(
                                                    access.purchasedAt
                                                ).toLocaleDateString(
                                                    "en-EG"
                                                )}
                                            </span>

                                        </div>

                                        {access.paymentNote && (
                                            <p className="mt-3 text-xs text-white/30">
                                                Note:{" "}
                                                {
                                                    access.paymentNote
                                                }
                                            </p>
                                        )}

                                    </div>

                                    <button
                                        type="button"
                                        disabled={loading}
                                        onClick={() =>
                                            revokeAccess(
                                                access.purchaseId
                                            )
                                        }
                                        className="rounded-xl border border-red-400/15 bg-red-400/5 px-4 py-2 text-sm text-red-300 hover:bg-red-400/10 disabled:opacity-50"
                                    >
                                        Revoke Access
                                    </button>

                                </div>
                            </div>
                        )
                    )}

                    {manualAccess.length ===
                        0 && (
                            <div className="rounded-3xl border border-dashed border-white/10 p-12 text-center">

                                <p className="font-medium">
                                    No manual access yet.
                                </p>

                                <p className="mt-2 text-sm text-white/35">
                                    Confirm a payment to unlock
                                    a student&apos;s first lesson.
                                </p>


                            </div>
                        )}

                </div>

            </section>

        </div>
    );
}