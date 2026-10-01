"use client";

import {
    FormEvent,
    useState,
} from "react";

import {
    createClient,
} from "@/lib/supabase/client";

import {
    normalizeEgyptPhone,
} from "@/lib/phone";


type Profile = {

    full_name:
    string | null;

    contact_email:
    string | null;

    phone:
    string | null;

    phone_verified_at:
    string | null;

    school_name:
    string | null;

    governorate:
    string | null;

    city:
    string | null;

    guardian_name:
    string | null;

    guardian_phone:
    string | null;

    referral_source:
    string | null;

    onboarding_completed:
    boolean;
};


const governorates = [
    "Cairo",
    "Giza",
    "Alexandria",
    "Qalyubia",
    "Sharqia",
    "Dakahlia",
    "Gharbia",
    "Monufia",
    "Beheira",
    "Kafr El Sheikh",
    "Damietta",
    "Port Said",
    "Ismailia",
    "Suez",
    "Fayoum",
    "Beni Suef",
    "Minya",
    "Assiut",
    "Sohag",
    "Qena",
    "Luxor",
    "Aswan",
    "Red Sea",
    "New Valley",
    "Matrouh",
    "North Sinai",
    "South Sinai",
];


function formatPhone(
    value:
        string | null
) {

    if (!value) {
        return "Not available";
    }


    if (
        value.startsWith(
            "+2"
        )
    ) {

        return (
            "0" +
            value.slice(3)
        );

    }


    return value;
}


function validEmail(
    value: string
) {

    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        value
    );
}


export default function ProfileForm({
    profile,
}: {
    profile: Profile;
}) {

    const supabase =
        createClient();


    const [
        fullName,
        setFullName,
    ] = useState(
        profile.full_name ??
        ""
    );


    const [
        contactEmail,
        setContactEmail,
    ] = useState(
        profile.contact_email ??
        ""
    );


    const [
        schoolName,
        setSchoolName,
    ] = useState(
        profile.school_name ??
        ""
    );


    const [
        governorate,
        setGovernorate,
    ] = useState(
        profile.governorate ??
        ""
    );


    const [
        city,
        setCity,
    ] = useState(
        profile.city ??
        ""
    );


    const [
        guardianName,
        setGuardianName,
    ] = useState(
        profile.guardian_name ??
        ""
    );


    const [
        guardianPhone,
        setGuardianPhone,
    ] = useState(
        profile.guardian_phone ??
        ""
    );


    const [
        referralSource,
        setReferralSource,
    ] = useState(
        profile.referral_source ??
        ""
    );


    const [
        loading,
        setLoading,
    ] = useState(false);


    const [
        error,
        setError,
    ] = useState("");


    const [
        success,
        setSuccess,
    ] = useState("");


    async function saveProfile(
        event:
            FormEvent<HTMLFormElement>
    ) {

        event.preventDefault();

        setError("");
        setSuccess("");


        if (
            !fullName.trim()
        ) {

            setError(
                "Enter your full name."
            );

            return;

        }


        if (
            !contactEmail.trim() ||
            !validEmail(
                contactEmail.trim()
            )
        ) {

            setError(
                "Enter a valid email address."
            );

            return;

        }


        if (
            !schoolName.trim()
        ) {

            setError(
                "Enter your school name."
            );

            return;

        }

        if (
            !city.trim()
        ) {
            setError(
                "Enter your city or area."
            );
            return;
        }


        if (
            !governorate
        ) {

            setError(
                "Choose your governorate."
            );

            return;

        }

        if (
            !guardianName.trim()
        ) {
            setError(
                "Enter the guardian's name."
            );
            return;
        }

        if (
            !normalizeEgyptPhone(
                guardianPhone
            )
        ) {
            setError(
                "Enter a valid Egyptian guardian mobile number."
            );
            return;
        }


        setLoading(true);


        const {
            error:
            updateError,
        } = await supabase.rpc(
            "update_my_student_profile",
            {
                p_full_name:
                    fullName.trim(),

                p_contact_email:
                    contactEmail
                        .trim()
                        .toLowerCase(),

                p_school_name:
                    schoolName.trim(),

                p_governorate:
                    governorate,

                p_city:
                    city.trim(),

                p_guardian_name:
                    guardianName.trim(),

                p_guardian_phone:
                    normalizeEgyptPhone(
                        guardianPhone
                    ),

                p_referral_source:
                    referralSource,
            }
        );


        setLoading(false);


        if (updateError) {

            console.error(
                "Profile update error:",
                updateError
            );


            setError(
                updateError.message
            );

            return;

        }


        setSuccess(
            "Your profile has been updated."
        );
    }


    return (
        <main className="min-h-screen bg-[#050914] px-5 py-10 text-white">

            <div className="mx-auto max-w-3xl">

                {/* HEADER */}

                <div>

                    <p className="text-xs font-semibold tracking-[0.18em] text-[#00E5FF]">
                        MY PROFILE
                    </p>


                    <h1 className="mt-3 text-4xl font-semibold">
                        Account details
                    </h1>


                    <p className="mt-3 text-sm text-white/40">
                        Keep your Techloom information up to date.
                    </p>

                </div>


                {/* PHONE / ACCOUNT ID */}

                <div className="mt-8 rounded-3xl border border-[#C6FF00]/15 bg-[#C6FF00]/[0.03] p-6">

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                        <div>

                            <p className="text-xs font-semibold tracking-[0.16em] text-[#C6FF00]">
                                ACCOUNT MOBILE
                            </p>


                            <p className="mt-2 text-xl font-medium">
                                {formatPhone(
                                    profile.phone
                                )}
                            </p>

                        </div>


                        <span className="w-fit rounded-full border border-[#C6FF00]/20 bg-[#C6FF00]/5 px-3 py-1 text-[10px] font-semibold text-[#C6FF00]">
                            ACCOUNT ID
                        </span>

                    </div>


                    <p className="mt-4 max-w-xl text-xs leading-5 text-white/30">
                        Your mobile number is your Techloom login ID
                        and cannot be changed from your profile.
                    </p>

                </div>


                {/* FORM */}

                <form
                    onSubmit={
                        saveProfile
                    }
                    className="mt-8 rounded-3xl border border-white/10 bg-[#0b1020] p-6 sm:p-8"
                >

                    <div className="grid gap-6 md:grid-cols-2">

                        <Field
                            label="Full name"
                            value={
                                fullName
                            }
                            onChange={
                                setFullName
                            }
                            placeholder="Ahmed Mohamed Hassan"
                            autoComplete="name"
                            required
                        />


                        <Field
                            label="Contact email"
                            value={
                                contactEmail
                            }
                            onChange={
                                setContactEmail
                            }
                            placeholder="ahmed@example.com"
                            type="email"
                            autoComplete="email"
                            required
                        />

                    </div>


                    <p className="mt-3 text-xs text-white/25">
                        This email is for contact only. You still log in using your mobile number.
                    </p>


                    <div className="mt-7">

                        <Field
                            label="School name"
                            value={
                                schoolName
                            }
                            onChange={
                                setSchoolName
                            }
                            placeholder="Your school"
                            autoComplete="organization"
                            required
                        />

                    </div>


                    <div className="mt-7 grid gap-6 md:grid-cols-2">

                        <div>

                            <label className="mb-2 block text-sm text-white/60">
                                Governorate
                            </label>


                            <select
                                value={
                                    governorate
                                }
                                onChange={(
                                    event
                                ) =>
                                    setGovernorate(
                                        event.target.value
                                    )
                                }
                                required
                                className="h-12 w-full rounded-xl border border-white/10 bg-[#050914] px-4 outline-none transition focus:border-[#00E5FF]/60"
                            >

                                <option value="">
                                    Select governorate
                                </option>


                                {governorates.map(
                                    (item) => (

                                        <option
                                            key={
                                                item
                                            }
                                            value={
                                                item
                                            }
                                        >
                                            {item}
                                        </option>

                                    )
                                )}

                            </select>

                        </div>


                        <Field
                            label="City / Area"
                            value={
                                city
                            }
                            onChange={
                                setCity
                            }
                            placeholder="New Cairo"
                            autoComplete="address-level2"
                            required
                        />

                    </div>


                    {/* GUARDIAN */}

                    <div className="mt-8 border-t border-white/10 pt-8">

                        <h2 className="font-medium">
                            Parent / Guardian
                        </h2>


                        <div className="mt-5 grid gap-6 md:grid-cols-2">

                            <Field
                                label="Guardian name"
                                value={
                                    guardianName
                                }
                                onChange={
                                    setGuardianName
                                }
                                placeholder="Mohamed Hassan"
                                autoComplete="name"
                                required
                            />


                            <Field
                                label="Guardian phone"
                                value={
                                    guardianPhone
                                }
                                onChange={
                                    setGuardianPhone
                                }
                                placeholder="01xxxxxxxxx"
                                type="tel"
                                autoComplete="tel"
                                required
                            />

                        </div>

                    </div>


                    {/* REFERRAL */}

                    <div className="mt-8 border-t border-white/10 pt-8">

                        <label className="mb-2 block text-sm text-white/60">
                            How did you hear about Techloom?
                        </label>


                        <select
                            value={
                                referralSource
                            }
                            onChange={(
                                event
                            ) =>
                                setReferralSource(
                                    event.target.value
                                )
                            }
                            className="h-12 w-full rounded-xl border border-white/10 bg-[#050914] px-4 outline-none transition focus:border-[#7A5CFF]/60"
                        >

                            <option value="">
                                Select an option
                            </option>

                            <option value="friend">
                                Friend
                            </option>

                            <option value="school">
                                School
                            </option>

                            <option value="instagram">
                                Instagram
                            </option>

                            <option value="facebook">
                                Facebook
                            </option>

                            <option value="tiktok">
                                TikTok
                            </option>

                            <option value="other">
                                Other
                            </option>

                        </select>

                    </div>


                    {error && (

                        <div
                            role="alert"
                            aria-live="polite"
                            className="mt-6 rounded-xl border border-red-400/20 bg-red-400/[0.06] px-4 py-3 text-sm text-red-300"
                        >
                            {error}
                        </div>

                    )}


                    {success && (

                        <div
                            role="status"
                            aria-live="polite"
                            className="mt-6 rounded-xl border border-[#C6FF00]/20 bg-[#C6FF00]/[0.05] px-4 py-3 text-sm text-[#C6FF00]"
                        >
                            {success}
                        </div>

                    )}


                    <button
                        type="submit"
                        disabled={
                            loading
                        }
                        className="mt-7 h-12 w-full rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] font-semibold text-[#050914] disabled:opacity-50"
                    >
                        {loading
                            ? "Saving..."
                            : "Save changes"}
                    </button>

                </form>

            </div>

        </main>
    );
}


function Field({
    label,
    value,
    onChange,
    placeholder,
    autoComplete,
    type = "text",
    required = false,
}: {
    label: string;

    value: string;

    onChange:
    (value: string) =>
        void;

    placeholder?: string;

    autoComplete?: string;

    type?: string;

    required?: boolean;
}) {

    return (
        <div>

            <label className="mb-2 block text-sm text-white/60">
                {label}
            </label>


            <input
                type={
                    type
                }
                value={
                    value
                }
                onChange={(
                    event
                ) =>
                    onChange(
                        event.target.value
                    )
                }
                placeholder={
                    placeholder
                }
                autoComplete={
                    autoComplete
                }
                required={
                    required
                }
                className="h-12 w-full rounded-xl border border-white/10 bg-[#050914] px-4 outline-none transition placeholder:text-white/20 focus:border-[#00E5FF]/60"
            />

        </div>
    );
}