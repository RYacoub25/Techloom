"use client";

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

import {
    normalizeEgyptPhone,
} from "@/lib/phone";

import TechloomLogo
    from "@/components/techloom-logo";


type Profile = {
    full_name: string | null;
    contact_email: string | null;

    school_name: string | null;

    governorate: string | null;
    city: string | null;

    guardian_name: string | null;
    guardian_phone: string | null;

    referral_source: string | null;

    phone: string | null;

    onboarding_completed: boolean;
} | null;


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
        | string
        | null
) {

    if (!value) {
        return "No mobile number";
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


function isValidEmail(
    value: string
) {

    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        value
    );
}


export default function OnboardingForm({
    initialProfile,
}: {
    initialProfile: Profile;
}) {

    const router =
        useRouter();


    const supabase =
        createClient();


    const [
        step,
        setStep,
    ] = useState(1);


    const [
        fullName,
        setFullName,
    ] = useState(
        initialProfile?.full_name ??
        ""
    );


    const [
        contactEmail,
        setContactEmail,
    ] = useState(
        initialProfile?.contact_email ??
        ""
    );


    const [
        schoolName,
        setSchoolName,
    ] = useState(
        initialProfile?.school_name ??
        ""
    );


    const [
        governorate,
        setGovernorate,
    ] = useState(
        initialProfile?.governorate ??
        ""
    );


    const [
        city,
        setCity,
    ] = useState(
        initialProfile?.city ??
        ""
    );


    const [
        guardianName,
        setGuardianName,
    ] = useState(
        initialProfile?.guardian_name ??
        ""
    );


    const [
        guardianPhone,
        setGuardianPhone,
    ] = useState(
        initialProfile?.guardian_phone ??
        ""
    );


    const [
        referralSource,
        setReferralSource,
    ] = useState(
        initialProfile?.referral_source ??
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


    // =====================================================
    // SAVE PROFILE DETAILS
    // =====================================================

    async function saveStudentDetails(
        event:
            FormEvent<HTMLFormElement>
    ) {

        event.preventDefault();

        setError("");


        if (
            !fullName.trim()
        ) {

            setError(
                "Enter your full name."
            );

            return;

        }


        if (
            !contactEmail.trim()
        ) {

            setError(
                "Enter your email address."
            );

            return;

        }


        if (
            !isValidEmail(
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

        if (!city.trim()) {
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

        if (!guardianName.trim()) {
            setError(
                "Enter the guardian's name."
            );
            return;
        }

        const normalizedGuardianPhone =
            normalizeEgyptPhone(
                guardianPhone
            );

        if (!normalizedGuardianPhone) {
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
            "save_onboarding_details",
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
                    normalizedGuardianPhone,

                p_referral_source:
                    referralSource,
            }
        );

        setLoading(false);


        if (updateError) {

            setError(
                updateError.message
            );

            return;

        }


        setStep(2);
    }


    // =====================================================
    // COMPLETE ONBOARDING
    // =====================================================

    async function finishOnboarding() {

        setError("");

        setLoading(true);


        const {
            error:
            completeError,
        } =
            await supabase.rpc(
                "complete_onboarding"
            );


        setLoading(false);


        if (completeError) {

            setError(
                completeError.message
            );

            return;

        }


        router.push(
            "/dashboard"
        );


        router.refresh();
    }


    // =====================================================
    // UI
    // =====================================================

    return (
        <main className="min-h-screen bg-[#050914] px-6 py-12 text-white">

            <div className="mx-auto max-w-3xl">

                {/* HEADER */}

                <div className="mb-10">

                    <TechloomLogo />


                    <p className="mt-2 text-sm tracking-[0.15em] text-white/35">
                        WHERE TECH MEETS CREATIVITY.
                    </p>

                </div>


                {/* PROGRESS */}

                <div className="mb-12 flex items-center gap-3">

                    {[1, 2].map(
                        (item) => (

                            <div
                                key={
                                    item
                                }
                                className={`h-1.5 flex-1 rounded-full ${item <= step
                                    ? "bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF]"
                                    : "bg-white/10"
                                    }`}
                            />

                        )
                    )}

                </div>


                {/* =================================================
            STEP 1
        ================================================= */}

                {step === 1 && (

                    <div>

                        <p className="mb-3 text-sm font-semibold text-[#00E5FF]">
                            STEP 1 OF 2
                        </p>


                        <h1 className="text-4xl font-semibold">
                            Tell us about you
                        </h1>


                        <p className="mt-3 text-white/50">
                            الصف الثاني الثانوي • البكالوريا المصرية
                        </p>


                        {/* ACCOUNT MOBILE */}

                        <div className="mt-8 rounded-2xl border border-[#C6FF00]/15 bg-[#C6FF00]/[0.03] p-5">

                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                                <div>

                                    <p className="text-xs font-semibold tracking-[0.16em] text-[#C6FF00]">
                                        ACCOUNT MOBILE
                                    </p>


                                    <p className="mt-2 font-medium">
                                        {formatPhone(
                                            initialProfile?.phone ??
                                            null
                                        )}
                                    </p>

                                </div>


                                <span className="w-fit rounded-full border border-[#C6FF00]/20 bg-[#C6FF00]/5 px-3 py-1 text-[10px] font-semibold text-[#C6FF00]">
                                    ACCOUNT ID
                                </span>

                            </div>


                            <p className="mt-3 text-xs leading-5 text-white/30">
                                This mobile number was set during signup
                                and cannot be changed from your profile.
                            </p>

                        </div>


                        <form
                            onSubmit={
                                saveStudentDetails
                            }
                            className="mt-10 space-y-6"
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
                                    label="Email"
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


                            <p className="-mt-3 text-xs text-white/25">
                                Your email is used as contact information.
                                Your mobile number remains your Techloom account ID.
                            </p>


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


                            <div className="grid gap-6 md:grid-cols-2">

                                <div>

                                    <label className="mb-2 block text-sm text-white/65">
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
                                        className="h-12 w-full rounded-xl border border-white/10 bg-[#0b1020] px-4 outline-none focus:border-[#00E5FF]"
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

                            <div className="border-t border-white/10 pt-8">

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

                            <div>

                                <label className="mb-2 block text-sm text-white/65">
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
                                    className="h-12 w-full rounded-xl border border-white/10 bg-[#0b1020] px-4 outline-none focus:border-[#7A5CFF]"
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

                                <ErrorBox
                                    error={
                                        error
                                    }
                                />

                            )}


                            <button
                                disabled={
                                    loading
                                }
                                className="h-12 w-full rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] font-semibold text-[#050914] disabled:opacity-50"
                            >
                                {loading
                                    ? "Saving..."
                                    : "Continue"}
                            </button>

                        </form>

                    </div>

                )}


                {/* =================================================
            STEP 2
        ================================================= */}

                {step === 2 && (

                    <div className="max-w-xl">

                        <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#C6FF00]/10 text-3xl text-[#C6FF00]">
                            ✓
                        </div>


                        <p className="mb-3 text-sm font-semibold text-[#C6FF00]">
                            STEP 2 OF 2
                        </p>


                        <h1 className="text-4xl font-semibold">
                            You&apos;re ready.
                        </h1>


                        <p className="mt-4 leading-7 text-white/50">
                            Your Techloom student profile is ready.
                            Next you&apos;ll enter Eng. Hakim Magdy&apos;s
                            Programming course.
                        </p>


                        <div className="mt-8 rounded-2xl border border-[#00E5FF]/15 bg-[#00E5FF]/5 p-5">

                            <p className="text-sm text-white/40">
                                Course
                            </p>


                            <p className="mt-1 font-medium">
                                Programming
                            </p>


                            <p className="mt-1 text-sm text-white/45">
                                البكالوريا المصرية • الصف الثاني الثانوي
                            </p>

                        </div>


                        <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.02] p-5">

                            <p className="text-xs text-white/30">
                                Account mobile
                            </p>


                            <p className="mt-2 font-medium">
                                {formatPhone(
                                    initialProfile?.phone ??
                                    null
                                )}
                            </p>


                            <p className="mt-4 text-xs text-white/30">
                                Contact email
                            </p>


                            <p className="mt-2 font-medium">
                                {contactEmail}
                            </p>

                        </div>


                        {error && (

                            <div className="mt-6">

                                <ErrorBox
                                    error={
                                        error
                                    }
                                />

                            </div>

                        )}


                        <button
                            type="button"
                            onClick={
                                finishOnboarding
                            }
                            disabled={
                                loading
                            }
                            className="mt-8 h-12 w-full rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] font-semibold text-[#050914] disabled:opacity-50"
                        >
                            {loading
                                ? "Finishing..."
                                : "Enter Programming →"}
                        </button>


                        <button
                            type="button"
                            onClick={() => {

                                setError("");

                                setStep(1);

                            }}
                            disabled={
                                loading
                            }
                            className="mt-4 w-full text-sm text-white/40 transition hover:text-white disabled:opacity-50"
                        >
                            Back
                        </button>

                    </div>

                )}

            </div>

        </main>
    );
}


// =====================================================
// FIELD
// =====================================================

function Field({
    label,
    value,
    onChange,
    placeholder,
    autoComplete,
    required = false,
    type = "text",
}: {
    label: string;
    value: string;

    onChange:
    (value: string) =>
        void;

    placeholder?: string;

    autoComplete?: string;

    required?: boolean;

    type?: string;
}) {

    return (
        <div>

            <label className="mb-2 block text-sm text-white/65">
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
                className="h-12 w-full rounded-xl border border-white/10 bg-[#0b1020] px-4 outline-none transition placeholder:text-white/20 focus:border-[#00E5FF]"
            />

        </div>
    );
}


// =====================================================
// ERROR
// =====================================================

function ErrorBox({
    error,
}: {
    error: string;
}) {

    return (
        <div
            role="alert"
            aria-live="polite"
            className="rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300"
        >
            {error}
        </div>
    );
}