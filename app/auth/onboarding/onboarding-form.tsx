"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { TechloomLogo } from "@/components/techloom-logo";

type Profile = {
    full_name: string | null;
    school_name: string | null;
    governorate: string | null;
    city: string | null;
    guardian_name: string | null;
    guardian_phone: string | null;
    referral_source: string | null;
    phone: string | null;
    phone_verified_at: string | null;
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

function normalizeEgyptianPhone(value: string) {
    const digits = value.replace(/\D/g, "");

    let localNumber = digits;

    if (digits.startsWith("20")) {
        localNumber = `0${digits.slice(2)}`;
    }

    if (!localNumber.startsWith("0")) {
        localNumber = `0${localNumber}`;
    }

    if (!/^01[0125]\d{8}$/.test(localNumber)) {
        throw new Error(
            "Enter a valid Egyptian mobile number."
        );
    }

    return `+20${localNumber.slice(1)}`;
}


export default function OnboardingForm({
    email,
    initialProfile,
}: {
    email: string;
    initialProfile: Profile;
}) {
    const router = useRouter();
    const supabase = createClient();

    const alreadyVerified =
        Boolean(initialProfile?.phone_verified_at);

    const [step, setStep] = useState(
        alreadyVerified ? 1 : 1
    );

    const [fullName, setFullName] = useState(
        initialProfile?.full_name ?? ""
    );

    const [schoolName, setSchoolName] = useState(
        initialProfile?.school_name ?? ""
    );

    const [governorate, setGovernorate] =
        useState(
            initialProfile?.governorate ?? ""
        );

    const [city, setCity] = useState(
        initialProfile?.city ?? ""
    );

    const [guardianName, setGuardianName] =
        useState(
            initialProfile?.guardian_name ?? ""
        );

    const [guardianPhone, setGuardianPhone] =
        useState(
            initialProfile?.guardian_phone ?? ""
        );

    const [referralSource, setReferralSource] =
        useState(
            initialProfile?.referral_source ?? ""
        );

    const [phone, setPhone] = useState(
        initialProfile?.phone ?? ""
    );

    const [pendingPhone, setPendingPhone] =
        useState("");

    const [otp, setOtp] = useState("");

    const [codeSent, setCodeSent] = useState(false);

    const [phoneVerified, setPhoneVerified] =
        useState(alreadyVerified);

    const [loading, setLoading] =
        useState(false);

    const [error, setError] = useState("");

    function sendFakeOtp() {
        setError("");

        let normalizedPhone: string;

        try {
            normalizedPhone = normalizeEgyptianPhone(phone);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Invalid phone number."
            );
            return;
        }

        setPendingPhone(normalizedPhone);
        setCodeSent(true);
        setOtp("");
    }

    async function saveStudentDetails(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        setError("");

        if (!fullName.trim()) {
            setError("Enter your full name.");
            return;
        }

        if (!schoolName.trim()) {
            setError("Enter your school name.");
            return;
        }

        if (!governorate) {
            setError("Choose your governorate.");
            return;
        }

        setLoading(true);

        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
            setLoading(false);
            router.push("/auth/login");
            return;
        }

        const { error: updateError } =
            await supabase
                .from("profiles")
                .update({
                    full_name: fullName.trim(),
                    school_name: schoolName.trim(),
                    governorate,
                    city: city.trim() || null,
                    guardian_name:
                        guardianName.trim() || null,
                    guardian_phone:
                        guardianPhone.trim() || null,
                    referral_source:
                        referralSource || null,
                    updated_at:
                        new Date().toISOString(),
                })
                .eq("id", user.id);

        setLoading(false);

        if (updateError) {
            setError(updateError.message);
            return;
        }

        if (phoneVerified) {
            setStep(3);
        } else {
            setStep(2);
        }
    }

    async function sendPhoneCode() {
        setError("");

        let normalizedPhone: string;

        try {
            normalizedPhone =
                normalizeEgyptianPhone(phone);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Invalid phone number."
            );
            return;
        }

        setLoading(true);

        const { error: phoneError } =
            await supabase.auth.updateUser({
                phone: normalizedPhone,
            });

        setLoading(false);

        if (phoneError) {
            setError(phoneError.message);
            return;
        }

        setPendingPhone(normalizedPhone);
    }

    async function verifyPhone() {
        setError("");

        if (!pendingPhone) {
            setError("Send the verification code first.");
            return;
        }

        if (otp.length !== 6) {
            setError(
                "Enter the 6-digit verification code."
            );
            return;
        }

        setLoading(true);

        const { error: verifyError } =
            await supabase.auth.verifyOtp({
                phone: pendingPhone,
                token: otp,
                type: "phone_change",
            });

        if (verifyError) {
            setLoading(false);
            setError(verifyError.message);
            return;
        }

        /*
          Securely copy the verified Auth phone
          to public.profiles.
        */
        const { error: syncError } =
            await supabase.rpc(
                "sync_verified_phone"
            );

        setLoading(false);

        if (syncError) {
            setError(syncError.message);
            return;
        }

        setPhoneVerified(true);
        setPhone(pendingPhone);
        setStep(3);
    }

    async function verifyFakeOtp() {
        setError("");

        if (otp !== "1234") {
            setError("Incorrect verification code.");
            return;
        }

        setLoading(true);

        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
            setLoading(false);
            router.push("/auth/login");
            return;
        }

        const { error: updateError } = await supabase
            .from("profiles")
            .update({
                phone: pendingPhone,
                updated_at: new Date().toISOString(),
            })
            .eq("id", user.id);

        setLoading(false);

        if (updateError) {
            setError(updateError.message);
            return;
        }

        setPhone(pendingPhone);
        setStep(3);
    }

    async function finishOnboarding() {
        setError("");
        setLoading(true);

        const { error: completeError } =
            await supabase.rpc(
                "complete_onboarding"
            );

        setLoading(false);

        if (completeError) {
            setError(completeError.message);
            return;
        }

        router.push("/programming");
        router.refresh();
    }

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
                    {[1, 2, 3].map((item) => (
                        <div
                            key={item}
                            className={`h-1.5 flex-1 rounded-full ${item <= step
                                ? "bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF]"
                                : "bg-white/10"
                                }`}
                        />
                    ))}
                </div>

                {/* STEP 1 */}

                {step === 1 && (
                    <div>
                        <p className="mb-3 text-sm font-semibold text-[#00E5FF]">
                            STEP 1 OF 3
                        </p>

                        <h1 className="text-4xl font-semibold">
                            Tell us about you
                        </h1>

                        <p className="mt-3 text-white/50">
                            الصف الثاني الثانوي • البكالوريا
                            المصرية
                        </p>

                        <form
                            onSubmit={saveStudentDetails}
                            className="mt-10 space-y-6"
                        >
                            <div className="grid gap-6 md:grid-cols-2">

                                <Field
                                    label="Full name"
                                    value={fullName}
                                    onChange={setFullName}
                                    placeholder="Ahmed Mohamed Hassan"
                                    required
                                />

                                <div>
                                    <label className="mb-2 block text-sm text-white/65">
                                        Email
                                    </label>

                                    <input
                                        value={email}
                                        disabled
                                        className="h-12 w-full rounded-xl border border-white/10 bg-white/5 px-4 text-white/40"
                                    />
                                </div>

                            </div>

                            <Field
                                label="School name"
                                value={schoolName}
                                onChange={setSchoolName}
                                placeholder="Your school"
                                required
                            />

                            <div className="grid gap-6 md:grid-cols-2">

                                <div>
                                    <label className="mb-2 block text-sm text-white/65">
                                        Governorate
                                    </label>

                                    <select
                                        value={governorate}
                                        onChange={(e) =>
                                            setGovernorate(
                                                e.target.value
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
                                                    key={item}
                                                    value={item}
                                                >
                                                    {item}
                                                </option>
                                            )
                                        )}
                                    </select>
                                </div>

                                <Field
                                    label="City / Area"
                                    value={city}
                                    onChange={setCity}
                                    placeholder="New Cairo"
                                />

                            </div>

                            <div className="border-t border-white/10 pt-8">

                                <h2 className="font-medium">
                                    Parent / Guardian
                                </h2>

                                <p className="mt-1 text-sm text-white/40">
                                    Optional for now
                                </p>

                                <div className="mt-5 grid gap-6 md:grid-cols-2">

                                    <Field
                                        label="Guardian name"
                                        value={guardianName}
                                        onChange={setGuardianName}
                                        placeholder="Optional"
                                    />

                                    <Field
                                        label="Guardian phone"
                                        value={guardianPhone}
                                        onChange={setGuardianPhone}
                                        placeholder="01xxxxxxxxx"
                                    />

                                </div>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm text-white/65">
                                    How did you hear about
                                    Techloom?
                                </label>

                                <select
                                    value={referralSource}
                                    onChange={(e) =>
                                        setReferralSource(
                                            e.target.value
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
                                <ErrorBox error={error} />
                            )}

                            <button
                                disabled={loading}
                                className="h-12 w-full rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] font-semibold text-[#050914] disabled:opacity-50"
                            >
                                {loading
                                    ? "Saving..."
                                    : "Continue"}
                            </button>
                        </form>
                    </div>
                )}

                {/* STEP 2 */}

                {step === 2 && (
                    <div className="max-w-xl">
                        <p className="mb-3 text-sm font-semibold text-[#7A5CFF]">
                            STEP 2 OF 3
                        </p>

                        <h1 className="text-4xl font-semibold">
                            Verify your phone
                        </h1>

                        <p className="mt-3 leading-7 text-white/50">
                            Add your Egyptian mobile number.
                        </p>

                        <div className="mt-10 rounded-3xl border border-white/10 bg-[#0b1020] p-7">

                            {/* DEVELOPMENT NOTICE */}

                            <div className="mb-6 rounded-xl border border-[#C6FF00]/20 bg-[#C6FF00]/5 p-4">
                                <p className="text-xs font-semibold uppercase tracking-wider text-[#C6FF00]">
                                    Development mode
                                </p>

                                <p className="mt-1 text-sm text-white/50">
                                    Use verification code{" "}
                                    <span className="font-bold text-white">
                                        1234
                                    </span>
                                </p>
                            </div>

                            {!codeSent ? (
                                <>
                                    <label className="mb-2 block text-sm text-white/65">
                                        Mobile number
                                    </label>

                                    <div className="flex">
                                        <div className="flex h-12 items-center rounded-l-xl border border-r-0 border-white/10 bg-white/5 px-4 text-white/50">
                                            +20
                                        </div>

                                        <input
                                            value={phone}
                                            onChange={(e) =>
                                                setPhone(e.target.value)
                                            }
                                            placeholder="10 1234 5678"
                                            inputMode="tel"
                                            className="h-12 flex-1 rounded-r-xl border border-white/10 bg-[#050914] px-4 outline-none focus:border-[#00E5FF]"
                                        />
                                    </div>

                                    <button
                                        type="button"
                                        onClick={sendFakeOtp}
                                        className="mt-6 h-12 w-full rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#7A5CFF] font-semibold text-[#050914]"
                                    >
                                        Send verification code
                                    </button>
                                </>
                            ) : (
                                <>
                                    <p className="text-sm text-white/50">
                                        Code sent to
                                    </p>

                                    <p className="mt-1 font-medium text-[#00E5FF]">
                                        {pendingPhone}
                                    </p>

                                    <label className="mb-2 mt-7 block text-sm text-white/65">
                                        Verification code
                                    </label>

                                    <input
                                        value={otp}
                                        onChange={(e) =>
                                            setOtp(
                                                e.target.value
                                                    .replace(/\D/g, "")
                                                    .slice(0, 4)
                                            )
                                        }
                                        inputMode="numeric"
                                        maxLength={4}
                                        placeholder="0000"
                                        className="h-14 w-full rounded-xl border border-white/10 bg-[#050914] px-4 text-center text-2xl tracking-[0.5em] outline-none focus:border-[#7A5CFF]"
                                    />

                                    <button
                                        type="button"
                                        onClick={verifyFakeOtp}
                                        disabled={loading}
                                        className="mt-5 h-12 w-full rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] font-semibold text-[#050914] disabled:opacity-50"
                                    >
                                        {loading
                                            ? "Verifying..."
                                            : "Verify phone"}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setCodeSent(false);
                                            setOtp("");
                                            setPendingPhone("");
                                            setError("");
                                        }}
                                        className="mt-4 w-full text-sm text-white/40 hover:text-white"
                                    >
                                        Change phone number
                                    </button>
                                </>
                            )}

                            {error && (
                                <div className="mt-5">
                                    <ErrorBox error={error} />
                                </div>
                            )}

                            <button
                                type="button"
                                onClick={() => {
                                    setError("");
                                    setStep(1);
                                }}
                                className="mt-5 w-full text-sm text-white/40 hover:text-white"
                            >
                                Back
                            </button>
                        </div>
                    </div>
                )}

                {/* STEP 3 */}

                {step === 3 && (
                    <div className="max-w-xl">

                        <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#C6FF00]/10 text-3xl text-[#C6FF00]">
                            ✓
                        </div>

                        <p className="mb-3 text-sm font-semibold text-[#C6FF00]">
                            STEP 3 OF 3
                        </p>

                        <h1 className="text-4xl font-semibold">
                            You're ready.
                        </h1>

                        <p className="mt-4 leading-7 text-white/50">
                            Your Techloom student profile is
                            ready. Next you'll enter Eng.
                            Hakim Magdy's Programming course.
                        </p>

                        <div className="mt-8 rounded-2xl border border-[#00E5FF]/15 bg-[#00E5FF]/5 p-5">

                            <p className="text-sm text-white/40">
                                Course
                            </p>

                            <p className="mt-1 font-medium">
                                Programming
                            </p>

                            <p className="mt-1 text-sm text-white/45">
                                البكالوريا المصرية • الصف الثاني
                                الثانوي
                            </p>

                        </div>

                        {error && (
                            <div className="mt-6">
                                <ErrorBox error={error} />
                            </div>
                        )}

                        <button
                            onClick={finishOnboarding}
                            disabled={
                                loading || !pendingPhone
                                // Change this when phone verification is implemented
                            }
                            className="mt-8 h-12 w-full rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] font-semibold text-[#050914] disabled:opacity-50"
                        >
                            {loading
                                ? "Finishing..."
                                : "Enter Programming →"}
                        </button>

                    </div>
                )}

            </div>
        </main>
    );
}


function Field({
    label,
    value,
    onChange,
    placeholder,
    required = false,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    required?: boolean;
}) {
    return (
        <div>
            <label className="mb-2 block text-sm text-white/65">
                {label}
            </label>

            <input
                value={value}
                onChange={(e) =>
                    onChange(e.target.value)
                }
                placeholder={placeholder}
                required={required}
                className="h-12 w-full rounded-xl border border-white/10 bg-[#0b1020] px-4 outline-none transition placeholder:text-white/20 focus:border-[#00E5FF]"
            />
        </div>
    );
}


function ErrorBox({
    error,
}: {
    error: string;
}) {
    return (
        <div className="rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
            {error}
        </div>
    );
}