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
  solvePow,
  getTurnstileToken,
} from "@akedly/shield";

import TechloomLogo
  from "@/components/techloom-logo";

import {
  normalizeEgyptPhone,
  formatEgyptPhone,
} from "@/lib/phone";


type Step =
  | "phone"
  | "reset"
  | "success";


export default function ForgotPasswordPage() {

  const router =
    useRouter();


  const [
    step,
    setStep,
  ] =
    useState<Step>(
      "phone"
    );


  const [
    phone,
    setPhone,
  ] =
    useState("");


  const [
    normalizedPhone,
    setNormalizedPhone,
  ] =
    useState<
      string | null
    >(null);


  const [
    otpAttemptToken,
    setOtpAttemptToken,
  ] =
    useState<
      string | null
    >(null);


  const [
    otp,
    setOtp,
  ] =
    useState("");


  const [
    newPassword,
    setNewPassword,
  ] =
    useState("");


  const [
    confirmPassword,
    setConfirmPassword,
  ] =
    useState("");


  const [
    loading,
    setLoading,
  ] =
    useState(false);


  const [
    error,
    setError,
  ] =
    useState("");


  const [
    message,
    setMessage,
  ] =
    useState("");


  // =============================================
  // SEND RESET OTP
  // =============================================

  async function sendResetCode(
    event?:
      FormEvent<HTMLFormElement>
  ) {

    event?.preventDefault();


    if (loading) {
      return;
    }


    setError("");
    setMessage("");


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


    setLoading(true);


    try {

      // =====================================
      // 1. GET AKEDLY CHALLENGE
      // =====================================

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
        await challengeResponse
          .json();


      if (
        !challengeResponse.ok ||
        challengeResult?.status !==
        "success"
      ) {

        throw new Error(
          challengeResult
            ?.message ??
          "Could not start verification."
        );

      }


      const challengeData =
        challengeResult.data;


      // =====================================
      // 2. PROOF OF WORK
      // =====================================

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
            challengeData
              .challenge,

            challengeData
              .difficulty
          );


        powSolution = {
          challengeToken:
            challengeData
              .challengeToken,

          nonce,
        };

      }


      // =====================================
      // 3. TURNSTILE
      // =====================================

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


      // =====================================
      // 4. SEND OTP
      // =====================================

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
                  "password_reset",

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
        await sendResponse
          .json();


      if (
        !sendResponse.ok ||
        sendResult?.status !==
        "success"
      ) {

        throw new Error(
          sendResult
            ?.message ??
          "Could not send the verification code."
        );

      }


      const token =
        sendResult
          ?.data
          ?.otpAttemptToken;


      if (!token) {

        throw new Error(
          "Could not create a password reset session."
        );

      }


      setNormalizedPhone(
        normalized
      );


      setOtpAttemptToken(
        token
      );


      setOtp("");


      setStep(
        "reset"
      );


      setMessage(
        "Verification code sent."
      );

    } catch (
    err
    ) {

      console.error(
        "Forgot password send OTP error:",
        err
      );


      setError(
        err instanceof Error
          ? err.message
          : "Could not send the verification code."
      );

    } finally {

      setLoading(false);

    }

  }


  // =============================================
  // RESET PASSWORD
  // =============================================

  async function resetPassword(
    event:
      FormEvent<HTMLFormElement>
  ) {

    event.preventDefault();


    if (
      loading ||
      !otpAttemptToken
    ) {
      return;
    }


    setError("");
    setMessage("");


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


    if (
      newPassword.length < 8
    ) {

      setError(
        "Password must be at least 8 characters."
      );

      return;

    }


    if (
      newPassword !==
      confirmPassword
    ) {

      setError(
        "Passwords do not match."
      );

      return;

    }


    setLoading(true);


    try {

      const response =
        await fetch(
          "/api/auth/akedly/complete-password-reset",
          {
            method:
              "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body:
              JSON.stringify({
                otp:
                  otp.trim(),

                newPassword,

                otpAttemptToken,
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
          result
            ?.message ??
          "Could not reset your password."
        );

      }


      setOtpAttemptToken(
        null
      );


      setOtp("");
      setNewPassword("");
      setConfirmPassword("");


      setStep(
        "success"
      );

    } catch (
    err
    ) {

      console.error(
        "Password reset error:",
        err
      );


      setError(
        err instanceof Error
          ? err.message
          : "Could not reset your password."
      );

    } finally {

      setLoading(false);

    }

  }


  // =============================================
  // CHANGE PHONE
  // =============================================

  function changePhone() {

    setStep(
      "phone"
    );

    setNormalizedPhone(
      null
    );

    setOtpAttemptToken(
      null
    );

    setOtp("");

    setError("");
    setMessage("");

  }


  // =============================================
  // UI
  // =============================================

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#050914] px-5 py-10 text-white">

      <div className="pointer-events-none fixed left-1/2 top-0 h-[450px] w-[650px] -translate-x-1/2 rounded-full bg-[#7A5CFF]/10 blur-[170px]" />


      <div className="relative w-full max-w-md">

        <div className="mb-8 flex justify-center">
          <TechloomLogo />
        </div>


        <div className="rounded-[30px] border border-white/10 bg-[#0b1020] p-6 shadow-2xl sm:p-8">

          {/* ================================= */}
          {/* STEP 1 — PHONE                   */}
          {/* ================================= */}

          {step === "phone" && (

            <>

              <p className="text-xs font-semibold tracking-[0.2em] text-[#00E5FF]">
                PASSWORD RESET
              </p>


              <h1 className="mt-3 text-3xl font-semibold">
                Forgot your password?
              </h1>


              <p className="mt-3 text-sm leading-6 text-white/35">
                Enter the mobile number linked
                to your Techloom account.
              </p>


              <form
                onSubmit={
                  sendResetCode
                }
                className="mt-8 space-y-5"
              >

                <label className="block">

                  <span className="text-xs text-white/40">
                    Mobile number
                  </span>


                  <div className="mt-2 flex min-h-12 overflow-hidden rounded-xl border border-white/10 bg-[#050914] focus-within:border-[#00E5FF]/50">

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
                      className="min-w-0 flex-1 bg-transparent px-4 text-sm outline-none placeholder:text-white/15"
                    />

                  </div>

                </label>


                {error && (

                  <div className="rounded-xl border border-red-400/20 bg-red-400/[0.06] px-4 py-3 text-sm text-red-300">
                    {error}
                  </div>

                )}


                <button
                  type="submit"
                  disabled={
                    loading
                  }
                  className="min-h-12 w-full rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-5 text-sm font-semibold text-[#050914] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >

                  {loading
                    ? "Sending..."
                    : "Send verification code"}

                </button>

              </form>


              <p className="mt-6 text-center text-sm text-white/30">

                Remember your password?{" "}

                <Link
                  href="/auth/login"
                  className="font-medium text-[#00E5FF]"
                >
                  Log in
                </Link>

              </p>

            </>

          )}


          {/* ================================= */}
          {/* STEP 2 — OTP + PASSWORD          */}
          {/* ================================= */}

          {step === "reset" && (

            <>

              <p className="text-xs font-semibold tracking-[0.2em] text-[#7A5CFF]">
                VERIFY YOUR NUMBER
              </p>


              <h1 className="mt-3 text-3xl font-semibold">
                Create a new password
              </h1>


              <p className="mt-3 text-sm leading-6 text-white/35">

                We sent a 6-digit code to{" "}

                <span className="font-medium text-[#00E5FF]">
                  {normalizedPhone
                    ? formatEgyptPhone(
                      normalizedPhone
                    )
                    : ""}
                </span>

              </p>


              <form
                onSubmit={
                  resetPassword
                }
                className="mt-8 space-y-5"
              >

                <label className="block">

                  <span className="text-xs text-white/40">
                    Verification code
                  </span>


                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={
                      6
                    }
                    value={
                      otp
                    }
                    onChange={(
                      event
                    ) => {

                      const value =
                        event.target.value
                          .replace(
                            /\D/g,
                            ""
                          )
                          .slice(
                            0,
                            6
                          );


                      setOtp(
                        value
                      );

                    }}
                    placeholder="000000"
                    autoComplete="one-time-code"
                    className="mt-2 min-h-12 w-full rounded-xl border border-white/10 bg-[#050914] px-4 text-center text-lg tracking-[0.4em] outline-none focus:border-[#00E5FF]/50"
                  />

                </label>


                <label className="block">

                  <span className="text-xs text-white/40">
                    New password
                  </span>


                  <input
                    type="password"
                    value={
                      newPassword
                    }
                    onChange={(
                      event
                    ) =>
                      setNewPassword(
                        event.target.value
                      )
                    }
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    className="mt-2 min-h-12 w-full rounded-xl border border-white/10 bg-[#050914] px-4 text-sm outline-none placeholder:text-white/15 focus:border-[#7A5CFF]/50"
                  />

                </label>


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
                    className="mt-2 min-h-12 w-full rounded-xl border border-white/10 bg-[#050914] px-4 text-sm outline-none placeholder:text-white/15 focus:border-[#7A5CFF]/50"
                  />

                </label>


                {message && (

                  <div className="rounded-xl border border-[#00E5FF]/20 bg-[#00E5FF]/[0.05] px-4 py-3 text-sm text-[#00E5FF]">
                    {message}
                  </div>

                )}


                {error && (

                  <div className="rounded-xl border border-red-400/20 bg-red-400/[0.06] px-4 py-3 text-sm text-red-300">
                    {error}
                  </div>

                )}


                <button
                  type="submit"
                  disabled={
                    loading
                  }
                  className="min-h-12 w-full rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-5 text-sm font-semibold text-[#050914] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >

                  {loading
                    ? "Updating..."
                    : "Reset password"}

                </button>

              </form>


              <div className="mt-5 flex items-center justify-between">

                <button
                  type="button"
                  disabled={
                    loading
                  }
                  onClick={() =>
                    void sendResetCode()
                  }
                  className="text-xs font-medium text-[#00E5FF] disabled:opacity-40"
                >
                  Resend code
                </button>


                <button
                  type="button"
                  disabled={
                    loading
                  }
                  onClick={
                    changePhone
                  }
                  className="text-xs text-white/40 transition hover:text-white/70 disabled:opacity-40"
                >
                  Change number
                </button>

              </div>

            </>

          )}


          {/* ================================= */}
          {/* STEP 3 — SUCCESS                 */}
          {/* ================================= */}

          {step === "success" && (

            <div className="text-center">

              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#C6FF00]/30 bg-[#C6FF00]/10 text-2xl text-[#C6FF00]">
                ✓
              </div>


              <h1 className="mt-6 text-3xl font-semibold">
                Password updated
              </h1>


              <p className="mt-3 text-sm leading-6 text-white/40">
                Your Techloom password has been
                changed successfully.
              </p>


              <button
                type="button"
                onClick={
                  () =>
                    router.replace(
                      "/auth/login"
                    )
                }
                className="mt-8 min-h-12 w-full rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-5 text-sm font-semibold text-[#050914]"
              >
                Log in with new password
              </button>

            </div>

          )}

        </div>

      </div>

    </main>
  );

}