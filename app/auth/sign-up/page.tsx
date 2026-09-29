"use client";

import Link from "next/link";

import {
  useMemo,
  useState,
} from "react";

import {
  useRouter,
} from "next/navigation";

import TechloomLogo
  from "@/components/techloom-logo";

import {
  createClient,
} from "@/lib/supabase/client";

import {
  formatEgyptPhone,
  normalizeEgyptPhone,
  phoneToDevEmail,
} from "@/lib/phone";


export default function SignUpPage() {

  const router =
    useRouter();


  const supabase =
    useMemo(
      () => createClient(),
      []
    );


  const [
    phone,
    setPhone,
  ] = useState("");


  const [
    password,
    setPassword,
  ] = useState("");


  const [
    confirmPassword,
    setConfirmPassword,
  ] = useState("");


  const [
    otp,
    setOtp,
  ] = useState("");


  const [
    otpSent,
    setOtpSent,
  ] = useState(false);


  const [
    normalizedPhone,
    setNormalizedPhone,
  ] = useState<
    string | null
  >(null);


  const [
    loading,
    setLoading,
  ] = useState(false);


  const [
    error,
    setError,
  ] = useState<
    string | null
  >(null);


  const [
    message,
    setMessage,
  ] = useState<
    string | null
  >(null);


  // =====================================================
  // SEND FAKE VERIFICATION CODE
  // =====================================================

  async function sendVerificationCode() {

    if (loading) {
      return;
    }


    setError(null);
    setMessage(null);


    const normalized =
      normalizeEgyptPhone(
        phone
      );


    if (!normalized) {

      setError(
        "Enter a valid Egyptian mobile number."
      );

      return;
    }


    if (
      password.length < 8
    ) {

      setError(
        "Password must be at least 8 characters."
      );

      return;
    }


    if (
      password !==
      confirmPassword
    ) {

      setError(
        "Passwords do not match."
      );

      return;
    }


    setLoading(true);


    /*
     * DEV MODE
     *
     * Check duplicate phone BEFORE
     * showing the verification screen.
     *
     * NO SMS is sent here.
     * NO Supabase phone signup is used.
     */

    const {
      data: available,
      error: checkError,
    } = await supabase.rpc(
      "is_phone_available_dev",
      {
        p_phone:
          normalized,
      }
    );


    if (checkError) {

      console.error(
        "Phone availability check failed:",
        checkError
      );


      setError(
        "Could not check this mobile number. Please try again."
      );

      setLoading(false);

      return;
    }


    if (!available) {

      setError(
        "This mobile number already has a Techloom account."
      );

      setLoading(false);

      return;
    }


    /*
     * Fake OTP.
     */

    setNormalizedPhone(
      normalized
    );


    setOtpSent(
      true
    );


    setMessage(
      "Development verification code: 1234"
    );


    setLoading(false);
  }


  // =====================================================
  // VERIFY FAKE OTP + CREATE ACCOUNT
  // =====================================================

  async function verifyCode() {

    if (
      loading ||
      !normalizedPhone
    ) {
      return;
    }


    setError(null);
    setMessage(null);


    if (
      otp.trim() !==
      "1234"
    ) {

      setError(
        "The verification code is incorrect."
      );

      return;
    }


    setLoading(true);


    /*
     * DEV AUTH
     *
     * Supabase Email Auth stays behind the
     * scenes while the user experiences
     * phone-first authentication.
     */

    const internalEmail =
      phoneToDevEmail(
        normalizedPhone
      );


    const {
      data: signUpData,
      error: signUpError,
    } =
      await supabase.auth.signUp({
        email:
          internalEmail,

        password,

        options: {
          data: {
            signup_phone:
              normalizedPhone,

            auth_mode:
              "fake_phone_dev",
          },
        },
      });


    if (signUpError) {

      console.error(
        "Dev signup error:",
        signUpError
      );


      const errorMessage =
        signUpError.message
          .toLowerCase();


      if (
        errorMessage.includes(
          "already registered"
        ) ||
        errorMessage.includes(
          "already exists"
        ) ||
        errorMessage.includes(
          "user already"
        )
      ) {

        setError(
          "This mobile number already has a Techloom account."
        );

      } else {

        setError(
          signUpError.message
        );

      }


      setLoading(false);

      return;
    }


    if (
      !signUpData.user
    ) {

      setError(
        "Could not create your account."
      );

      setLoading(false);

      return;
    }


    /*
     * IMPORTANT:
     *
     * For this development fake OTP flow
     * we deliberately leave:
     *
     * phone_verified_at = NULL
     *
     * because 1234 is not real verification.
     */

    const {
      error: profileError,
    } = await supabase.rpc(
      "set_my_dev_signup_phone",
      {
        p_phone:
          normalizedPhone,
      }
    );


    if (profileError) {

      console.error(
        "Profile phone save error:",
        profileError
      );


      setError(
        "Account created, but we could not finish your profile."
      );

      setLoading(false);

      return;
    }


    setLoading(false);


    router.replace(
      "/auth/onboarding"
    );


    router.refresh();
  }


  // =====================================================
  // RESEND FAKE CODE
  // =====================================================

  function resendCode() {

    if (
      loading ||
      !normalizedPhone
    ) {
      return;
    }


    setError(null);


    /*
     * DEV MODE:
     * no SMS provider yet.
     */

    setMessage(
      "Development verification code: 1234"
    );
  }


  // =====================================================
  // CHANGE PHONE
  // =====================================================

  function changePhone() {

    setOtpSent(
      false
    );


    setOtp("");


    setNormalizedPhone(
      null
    );


    setError(null);
    setMessage(null);
  }


  // =====================================================
  // UI
  // =====================================================

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#050914] px-5 py-10 text-white">

      <div className="pointer-events-none fixed left-1/2 top-0 h-[450px] w-[650px] -translate-x-1/2 rounded-full bg-[#7A5CFF]/10 blur-[170px]" />


      <div className="relative w-full max-w-md">

        {/* LOGO */}

        <div className="mb-8 flex justify-center">

          <TechloomLogo />

        </div>


        <div className="rounded-[30px] border border-white/10 bg-[#0b1020] p-6 shadow-2xl sm:p-8">

          {!otpSent ? (

            <>
              {/* =====================================
                  CREATE ACCOUNT
              ===================================== */}

              <div>

                <p className="text-xs font-semibold tracking-[0.2em] text-[#7A5CFF]">
                  CREATE ACCOUNT
                </p>


                <h1 className="mt-3 text-3xl font-semibold">
                  Join Techloom
                </h1>


                <p className="mt-3 text-sm leading-6 text-white/35">
                  Your mobile number will be your
                  Techloom account ID.
                </p>

              </div>


              <div className="mt-8 space-y-5">

                {/* PHONE */}

                <label className="block">

                  <span className="text-xs text-white/40">
                    Mobile number
                  </span>


                  <div className="mt-2 flex min-h-12 overflow-hidden rounded-xl border border-white/10 bg-[#050914] focus-within:border-[#7A5CFF]/50">

                    <div className="flex items-center border-r border-white/10 px-4 text-sm text-white/35">
                      🇪🇬 +2
                    </div>


                    <input
                      type="tel"
                      inputMode="tel"
                      value={
                        phone
                      }
                      onChange={(
                        event
                      ) =>
                        setPhone(
                          event.target.value
                        )
                      }
                      placeholder="01012345678"
                      autoComplete="tel"
                      className="min-w-0 flex-1 bg-transparent px-4 text-sm text-white outline-none placeholder:text-white/15"
                    />

                  </div>


                  <p className="mt-2 text-xs text-white/20">
                    Example: 01012345678
                  </p>

                </label>


                {/* PASSWORD */}

                <label className="block">

                  <span className="text-xs text-white/40">
                    Password
                  </span>


                  <input
                    type="password"
                    value={
                      password
                    }
                    onChange={(
                      event
                    ) =>
                      setPassword(
                        event.target.value
                      )
                    }
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    className="mt-2 min-h-12 w-full rounded-xl border border-white/10 bg-[#050914] px-4 text-sm outline-none transition placeholder:text-white/15 focus:border-[#7A5CFF]/50"
                  />

                </label>


                {/* CONFIRM PASSWORD */}

                <label className="block">

                  <span className="text-xs text-white/40">
                    Confirm password
                  </span>


                  <input
                    type="password"
                    value={
                      confirmPassword
                    }
                    onChange={(
                      event
                    ) =>
                      setConfirmPassword(
                        event.target.value
                      )
                    }
                    autoComplete="new-password"
                    placeholder="Repeat your password"
                    className="mt-2 min-h-12 w-full rounded-xl border border-white/10 bg-[#050914] px-4 text-sm outline-none transition placeholder:text-white/15 focus:border-[#7A5CFF]/50"
                  />

                </label>

              </div>


              {/* ERROR */}

              {error && (

                <ErrorBox
                  text={
                    error
                  }
                />

              )}


              {/* MESSAGE */}

              {message && (

                <SuccessBox
                  text={
                    message
                  }
                />

              )}


              {/* SEND */}

              <button
                type="button"
                disabled={
                  loading
                }
                onClick={() =>
                  void sendVerificationCode()
                }
                className="mt-7 min-h-12 w-full rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-5 text-sm font-semibold text-[#050914] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >

                {loading
                  ? "Checking..."
                  : "Send verification code"}

              </button>


              <p className="mt-6 text-center text-sm text-white/30">

                Already have an account?{" "}

                <Link
                  href="/auth/login"
                  className="font-medium text-[#00E5FF]"
                >
                  Log in
                </Link>

              </p>

            </>

          ) : (

            <>
              {/* =====================================
                  VERIFY MOBILE
              ===================================== */}

              <div>

                <p className="text-xs font-semibold tracking-[0.2em] text-[#00E5FF]">
                  VERIFY MOBILE
                </p>


                <h1 className="mt-3 text-3xl font-semibold">
                  Verify your mobile
                </h1>


                <p className="mt-3 text-sm leading-6 text-white/35">
                  Enter the verification code for
                </p>


                <p className="mt-2 font-semibold text-white">

                  {normalizedPhone
                    ? formatEgyptPhone(
                      normalizedPhone
                    )
                    : phone}

                </p>


                <button
                  type="button"
                  onClick={
                    changePhone
                  }
                  className="mt-2 text-xs font-medium text-[#A99AFF]"
                >
                  Change mobile number
                </button>

              </div>


              {/* OTP */}

              <div className="mt-8">

                <label className="block">

                  <span className="text-xs text-white/40">
                    Verification code
                  </span>


                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={
                      otp
                    }
                    onChange={(
                      event
                    ) =>
                      setOtp(
                        event.target.value
                          .replace(
                            /\D/g,
                            ""
                          )
                          .slice(
                            0,
                            4
                          )
                      )
                    }
                    autoComplete="one-time-code"
                    placeholder="1234"
                    className="mt-2 min-h-14 w-full rounded-xl border border-white/10 bg-[#050914] px-4 text-center font-mono text-2xl tracking-[0.4em] outline-none transition placeholder:text-white/10 focus:border-[#00E5FF]/50"
                  />

                </label>

              </div>


              {/* ERROR */}

              {error && (

                <ErrorBox
                  text={
                    error
                  }
                />

              )}


              {/* DEV CODE */}

              {message && (

                <SuccessBox
                  text={
                    message
                  }
                />

              )}


              {/* VERIFY */}

              <button
                type="button"
                disabled={
                  loading
                }
                onClick={() =>
                  void verifyCode()
                }
                className="mt-7 min-h-12 w-full rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-5 text-sm font-semibold text-[#050914] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >

                {loading
                  ? "Creating account..."
                  : "Verify & Continue"}

              </button>


              <div className="mt-5 text-center">

                <p className="text-xs text-white/25">
                  Didn&apos;t receive the code?
                </p>


                <button
                  type="button"
                  disabled={
                    loading
                  }
                  onClick={
                    resendCode
                  }
                  className="mt-2 text-sm font-medium text-[#00E5FF] disabled:opacity-40"
                >
                  Resend verification code
                </button>

              </div>

            </>

          )}

        </div>

      </div>

    </main>
  );
}


// =====================================================
// ERROR BOX
// =====================================================

function ErrorBox({
  text,
}: {
  text: string;
}) {

  return (
    <div className="mt-5 rounded-xl border border-red-400/20 bg-red-400/[0.06] px-4 py-3 text-sm text-red-300">
      {text}
    </div>
  );
}


// =====================================================
// SUCCESS BOX
// =====================================================

function SuccessBox({
  text,
}: {
  text: string;
}) {

  return (
    <div className="mt-5 rounded-xl border border-[#C6FF00]/15 bg-[#C6FF00]/[0.04] px-4 py-3 text-sm text-[#C6FF00]">
      {text}
    </div>
  );
}