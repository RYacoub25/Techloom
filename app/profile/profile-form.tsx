"use client";

import Link from "next/link";

import {
    FormEvent,
    useState,
} from "react";

import {
    useRouter,
} from "next/navigation";

import {
    createClient,
} from "@/lib/supabase/client";


type ProfileData = {
    fullName: string;
    phone: string;
    schoolName: string;
    governorate: string;
    city: string;
};


export default function ProfileForm({
    email,
    initialProfile,
}: {
    email: string;
    initialProfile: ProfileData;
}) {
    const supabase =
        createClient();

    const router =
        useRouter();


    const [editing, setEditing] =
        useState(false);

    const [saving, setSaving] =
        useState(false);

    const [success, setSuccess] =
        useState("");

    const [error, setError] =
        useState("");


    const [form, setForm] =
        useState<ProfileData>(
            initialProfile
        );


    function updateField(
        field: keyof ProfileData,
        value: string
    ) {
        setForm(
            (current) => ({
                ...current,
                [field]: value,
            })
        );
    }


    function cancelEditing() {
        setForm(
            initialProfile
        );

        setEditing(false);
        setError("");
        setSuccess("");
    }


    async function handleSubmit(
        event:
            FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        setError("");
        setSuccess("");


        if (!form.fullName.trim()) {
            setError(
                "Your full name is required."
            );

            return;
        }


        if (!form.phone.trim()) {
            setError(
                "Your phone number is required."
            );

            return;
        }


        setSaving(true);


        const { error } =
            await supabase.rpc(
                "update_my_profile",
                {
                    p_full_name:
                        form.fullName,

                    p_phone:
                        form.phone,

                    p_school_name:
                        form.schoolName,

                    p_governorate:
                        form.governorate,

                    p_city:
                        form.city,
                }
            );


        setSaving(false);


        if (error) {
            console.error(
                "Profile update failed:",
                error
            );

            setError(
                error.message
            );

            return;
        }


        setSuccess(
            "Profile updated successfully."
        );

        setEditing(false);

        router.refresh();
    }


    const inputClass =
        "w-full rounded-2xl border border-white/10 bg-[#050914] px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-[#00E5FF]/40 disabled:cursor-default disabled:bg-white/[0.02] disabled:text-white/45";


    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-6"
        >

            {/* =========================================
          PERSONAL INFO
      ========================================= */}

            <section className="rounded-[30px] border border-white/10 bg-[#0b1020] p-6 sm:p-8">

                <div className="flex items-center justify-between gap-4">

                    <div>

                        <p className="text-xs font-semibold tracking-[0.18em] text-[#00E5FF]">
                            PERSONAL
                        </p>

                        <h2 className="mt-2 text-xl font-semibold">
                            Personal information
                        </h2>

                    </div>


                    {!editing && (
                        <button
                            type="button"
                            onClick={() => {
                                setEditing(true);
                                setSuccess("");
                            }}
                            className="rounded-xl border border-[#00E5FF]/20 bg-[#00E5FF]/5 px-4 py-2 text-sm font-medium text-[#00E5FF]"
                        >
                            Edit Profile
                        </button>
                    )}

                </div>


                <div className="mt-7 grid gap-5 sm:grid-cols-2">

                    <div>

                        <label className="mb-2 block text-xs font-medium text-white/35">
                            Full name
                        </label>

                        <input
                            value={form.fullName}
                            disabled={!editing}
                            onChange={(event) =>
                                updateField(
                                    "fullName",
                                    event.target.value
                                )
                            }
                            className={inputClass}
                        />

                    </div>


                    <div>

                        <label className="mb-2 block text-xs font-medium text-white/35">
                            Phone number
                        </label>

                        <input
                            value={form.phone}
                            disabled={!editing}
                            onChange={(event) =>
                                updateField(
                                    "phone",
                                    event.target.value
                                )
                            }
                            className={inputClass}
                        />

                    </div>

                </div>

            </section>


            {/* =========================================
          SCHOOL INFO
      ========================================= */}

            <section className="rounded-[30px] border border-white/10 bg-[#0b1020] p-6 sm:p-8">

                <p className="text-xs font-semibold tracking-[0.18em] text-[#7A5CFF]">
                    SCHOOL
                </p>

                <h2 className="mt-2 text-xl font-semibold">
                    School information
                </h2>


                <div className="mt-7 grid gap-5 sm:grid-cols-2">

                    <div className="sm:col-span-2">

                        <label className="mb-2 block text-xs font-medium text-white/35">
                            School name
                        </label>

                        <input
                            value={
                                form.schoolName
                            }
                            disabled={!editing}
                            onChange={(event) =>
                                updateField(
                                    "schoolName",
                                    event.target.value
                                )
                            }
                            className={inputClass}
                        />

                    </div>


                    <div>

                        <label className="mb-2 block text-xs font-medium text-white/35">
                            Governorate
                        </label>

                        <input
                            value={
                                form.governorate
                            }
                            disabled={!editing}
                            onChange={(event) =>
                                updateField(
                                    "governorate",
                                    event.target.value
                                )
                            }
                            className={inputClass}
                        />

                    </div>


                    <div>

                        <label className="mb-2 block text-xs font-medium text-white/35">
                            City
                        </label>

                        <input
                            value={form.city}
                            disabled={!editing}
                            onChange={(event) =>
                                updateField(
                                    "city",
                                    event.target.value
                                )
                            }
                            className={inputClass}
                        />

                    </div>

                </div>

            </section>


            {/* =========================================
          ACCOUNT
      ========================================= */}

            <section className="rounded-[30px] border border-white/10 bg-[#0b1020] p-6 sm:p-8">

                <p className="text-xs font-semibold tracking-[0.18em] text-[#C6FF00]">
                    ACCOUNT
                </p>

                <h2 className="mt-2 text-xl font-semibold">
                    Account & security
                </h2>


                <div className="mt-7">

                    <label className="mb-2 block text-xs font-medium text-white/35">
                        Email address
                    </label>

                    <div className="rounded-2xl border border-white/10 bg-white/[0.02] px-4 py-3 text-sm text-white/45">
                        {email}
                    </div>

                    <p className="mt-2 text-xs text-white/25">
                        Your login email cannot be changed from your profile yet.
                    </p>

                </div>


                <div className="mt-6 border-t border-white/10 pt-6">

                    <Link
                        href="/auth/forgot-password"
                        className="inline-flex items-center gap-2 rounded-xl border border-[#7A5CFF]/20 bg-[#7A5CFF]/5 px-4 py-2.5 text-sm font-medium text-[#A99AFF] transition hover:bg-[#7A5CFF]/10"
                    >
                        Reset Password
                        <span>→</span>
                    </Link>

                </div>

            </section>


            {/* =========================================
          MESSAGES
      ========================================= */}

            {error && (
                <div className="rounded-2xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-300">
                    {error}
                </div>
            )}


            {success && (
                <div className="rounded-2xl border border-[#C6FF00]/20 bg-[#C6FF00]/5 p-4 text-sm text-[#C6FF00]">
                    ✓ {success}
                </div>
            )}


            {/* =========================================
          EDIT ACTIONS
      ========================================= */}

            {editing && (
                <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">

                    <button
                        type="button"
                        disabled={saving}
                        onClick={
                            cancelEditing
                        }
                        className="rounded-xl border border-white/10 px-5 py-3 text-sm font-medium text-white/45 transition hover:bg-white/5 hover:text-white"
                    >
                        Cancel
                    </button>


                    <button
                        type="submit"
                        disabled={saving}
                        className="rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-6 py-3 text-sm font-semibold text-[#050914] disabled:opacity-50"
                    >
                        {saving
                            ? "Saving..."
                            : "Save Changes"}
                    </button>

                </div>
            )}

        </form>
    );
}