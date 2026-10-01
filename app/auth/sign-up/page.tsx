"use client";

import Link from "next/link";

import {
  useMemo,
  useState,
} from "react";

import {
  solvePow,
  getTurnstileToken,
} from "@akedly/shield";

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
    signupAttemptToken,
    setSignupAttemptToken,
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


    try {

      // =============================================
      // 1. CHECK THAT PHONE IS AVAILABLE
      // =============================================

      const {
        data: status,
        error: statusError,
      } =
        await supabase.rpc(
          "get_phone_signup_status",
          {
            p_phone:
              normalized,
          }
        );


      if (statusError) {

        console.error(
          "Phone check failed:",
          statusError
        );

        throw new Error(
          "Could not check this mobile number. Please try again."
        );

      }


      if (
        status ===
        "registered"
      ) {

        throw new Error(
          "This mobile number already has a Techloom account."
        );

      }


      /*
       * This only matters for old development
       * accounts created by the previous flow.
       *
       * New Akedly signups do NOT create an
       * account until OTP verification succeeds.
       */
      if (
        status ===
        "unverified"
      ) {

        throw new Error(
          "This mobile number already has an unfinished Techloom account."
        );

      }


      if (
        status ===
        "invalid"
      ) {

        throw new Error(
          "Enter a valid Egyptian mobile number."
        );

      }


      // =============================================
      // 2. GET AKEDLY CHALLENGE
      // =============================================

      const challengeResponse =
        await fetch(
          "/api/auth/akedly/challenge",
          {
            method:
              "GET",

            cache:
              "no-store",
          }
        );


      const challengeResult =
        await challengeResponse.json();


      if (
        !challengeResponse.ok ||
        challengeResult?.status !==
        "success"
      ) {

        throw new Error(
          challengeResult?.message ??
          "Could not start verification."
        );

      }


      const challengeData =
        challengeResult.data;


      // =============================================
      // 3. SOLVE PROOF OF WORK
      // =============================================

      let powSolution:
        | {
          challengeToken:
          string;

          nonce:
          number;
        }
        | undefined;


      if (
        challengeData
          ?.challengeRequired
      ) {

        const {
          nonce,
        } =
          await solvePow(
            challengeData.challenge,
            challengeData.difficulty
          );


        powSolution = {
          challengeToken:
            challengeData
              .challengeToken,

          nonce,
        };

      }


      // =============================================
      // 4. TURNSTILE
      // =============================================

      let turnstileToken:
        | string
        | undefined;


      if (
        challengeData
          ?.turnstile
          ?.required
      ) {

        turnstileToken =
          await getTurnstileToken(
            challengeData
              .turnstile
              .siteKey,
            {
              theme:
                "dark",
            }
          );

      }


      // =============================================
      // 5. SEND OTP THROUGH OUR SERVER
      // =============================================

      const sendResponse =
        await fetch(
          "/api/auth/akedly/send",
          {
            method:
              "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body:
              JSON.stringify({
                phoneNumber:
                  normalized,
                purpose:
                  "signup",

                ...(powSolution
                  ? {
                    powSolution,
                  }
                  : {}),

                ...(turnstileToken
                  ? {
                    turnstileToken,
                  }
                  : {}),
              }),
          }
        );


      const sendResult =
        await sendResponse.json();


      if (
        !sendResponse.ok ||
        sendResult?.status !==
        "success"
      ) {

        throw new Error(
          sendResult?.message ??
          "Could not send the verification code."
        );

      }


      const attemptToken =
        sendResult
          ?.data
          ?.otpAttemptToken;


      if (!attemptToken) {

        throw new Error(
          "Could not create a verification session."
        );

      }


      // =============================================
      // 6. SHOW OTP SCREEN
      // =============================================

      setSignupAttemptToken(
        attemptToken
      );


      setNormalizedPhone(
        normalized
      );


      setOtp("");


      setOtpSent(
        true
      );


      setMessage(
        "Verification code sent."
      );

    } catch (
    error
    ) {

      console.error(
        "Send verification error:",
        error
      );


      setError(
        error instanceof Error
          ? error.message
          : "Could not send the verification code."
      );

    } finally {

      setLoading(false);

    }

  }

  // =====================================================
  // VERIFY FAKE OTP + CREATE ACCOUNT
  // =====================================================

  async function verifyCode() {

    if (
      loading ||
      !normalizedPhone ||
      !signupAttemptToken
    ) {
      return;
    }


    setError(null);
    setMessage(null);


    if (
      !/^\d{6}$/.test(
        otp.trim()
      )
    ) {

      setError(
        "Enter the 6-digit verification code."
      );

      return;
    }


    setLoading(true);


    try {

      // =============================================
      // 1. VERIFY OTP + CREATE ACCOUNT
      // =============================================

      const response =
        await fetch(
          "/api/auth/akedly/complete-signup",
          {
            method:
              "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body:
              JSON.stringify({
                password,

                otp:
                  otp.trim(),

                signupAttemptToken,
              }),
          }
        );


      const result =
        await response.json();


      if (
        !response.ok ||
        result?.status !==
        "success"
      ) {

        throw new Error(
          result?.message ??
          "Could not verify the code."
        );

      }


      const internalEmail =
        result
          ?.data
          ?.email;


      if (!internalEmail) {

        throw new Error(
          "Account was created, but automatic login could not be completed."
        );

      }


      // =============================================
      // 2. SIGN INTO THE ACCOUNT
      //
      // Server created the account securely.
      // Browser only establishes the session now.
      // =============================================

      const {
        error: loginError,
      } =
        await supabase
          .auth
          .signInWithPassword({
            email:
              internalEmail,

            password,
          });


      if (loginError) {

        console.error(
          "Automatic login error:",
          loginError
        );


        throw new Error(
          "Your account was created successfully. Please log in."
        );

      }


      // =============================================
      // 3. ONBOARDING
      // =============================================

      router.replace(
        "/auth/onboarding"
      );

      router.refresh();

    } catch (
    error
    ) {

      console.error(
        "Signup verification error:",
        error
      );


      setError(
        error instanceof Error
          ? error.message
          : "Could not verify the code."
      );

    } finally {

      setLoading(false);

    }

  }

  // =====================================================
  // RESEND FAKE CODE
  // =====================================================

  async function resendCode() {

    if (loading) {
      return;
    }


    /*
     * Akedly does not use Supabase's
     * resend system.
     *
     * A resend is simply another
     * challenge + send request.
     */
    await sendVerificationCode();

  }

  // =====================================================
  // CHANGE PHONE
  // =====================================================

  function changePhone() {

    setOtpSent(
      false
    );

    setSignupAttemptToken(
      null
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
                    maxLength={6}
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
                            6
                          )
                      )
                    }
                    autoComplete="one-time-code"
                    placeholder="123456"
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