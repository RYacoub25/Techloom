"use client";

import Link from "next/link";

import {
  useState,
} from "react";

import {
  useRouter,
} from "next/navigation";

import TechloomLogo
  from "@/components/techloom-logo";

import {
  normalizeEgyptPhone,
  formatEgyptPhone,
} from "@/lib/phone";


export default function ForgotPasswordPage() {

  const router =
    useRouter();


  const [
    step,
    setStep,
  ] = useState<
    1 | 2 | 3
  >(1);


  const [
    phone,
    setPhone,
  ] = useState("");


  const [
    normalizedPhone,
    setNormalizedPhone,
  ] = useState<
    string | null
  >(null);


  const [
    otp,
    setOtp,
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
    loading,
    setLoading,
  ] = useState(false);


  const [
    error,
    setError,
  ] = useState("");


  const [
    message,
    setMessage,
  ] = useState("");


  // ================================================
  // STEP 1
  // ================================================

  function sendCode() {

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


    setNormalizedPhone(
      normalized
    );


    setOtp("");


    setMessage(
      "Development verification code: 1234"
    );


    setStep(2);
  }


  // ================================================
  // STEP 2
  // ================================================

  function verifyCode() {

    setError("");


    if (
      otp !== "1234"
    ) {

      setError(
        "Incorrect verification code."
      );

      return;

    }


    setStep(3);
  }


  // ================================================
  // STEP 3
  // ================================================

  async function resetPassword() {

    setError("");
    setMessage("");


    if (!normalizedPhone) {

      setError(
        "Mobile number is missing."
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

      const response =
        await fetch(
          "/api/auth/dev-reset-password",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body:
              JSON.stringify({
                phone:
                  normalizedPhone,

                otp,

                password,
              }),
          }
        );


      const rawText =
        await response.text();


      let result:
        {
          success?: boolean;
          error?: string;
        } = {};


      if (rawText) {

        try {

          result =
            JSON.parse(
              rawText
            );

        } catch {

          console.error(
            "Reset API returned non-JSON:",
            rawText
          );


          throw new Error(
            "The password reset server returned an invalid response."
          );

        }

      }


      if (!response.ok) {

        throw new Error(
          result.error ??
          `Password reset failed (${response.status}).`
        );

      }


      if (
        !result.success
      ) {

        throw new Error(
          "Password reset did not complete."
        );

      }


      setMessage(
        "Password updated successfully."
      );


      setTimeout(
        () => {

          router.replace(
            "/auth/login"
          );

        },
        800
      );

    } catch (err) {

      console.error(
        "Reset password error:",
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


  return (
    <main className="flex min-h-screen items-center justify-center bg-[#050914] px-5 py-10 text-white">

      <div className="pointer-events-none fixed left-1/2 top-0 h-[450px] w-[650px] -translate-x-1/2 rounded-full bg-[#7A5CFF]/10 blur-[170px]" />


      <div className="relative w-full max-w-md">

        <div className="mb-8 flex justify-center">
          <TechloomLogo />
        </div>


        <div className="rounded-[30px] border border-white/10 bg-[#0b1020] p-6 shadow-2xl sm:p-8">

          {/* =========================================
              STEP 1
          ========================================= */}

          {step === 1 && (
            <>

              <p className="text-xs font-semibold tracking-[0.2em] text-[#00E5FF]">
                PASSWORD RESET
              </p>


              <h1 className="mt-3 text-3xl font-semibold">
                Forgot your password?
              </h1>


              <p className="mt-3 text-sm leading-6 text-white/35">
                Enter the mobile number linked to your
                Techloom account.
              </p>


              <label className="mt-8 block">

                <span className="text-xs text-white/40">
                  Mobile number
                </span>


                <div className="mt-2 flex min-h-12 overflow-hidden rounded-xl border border-white/10 bg-[#050914] focus-within:border-[#00E5FF]/50">

                  <div className="flex items-center border-r border-white/10 px-4 text-sm text-white/35">
                    🇪🇬 +2
                  </div>


                  <input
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
                    type="tel"
                    inputMode="tel"
                    placeholder="01012345678"
                    className="min-w-0 flex-1 bg-transparent px-4 text-sm outline-none placeholder:text-white/15"
                  />

                </div>

              </label>


              {error && (
                <ErrorBox
                  text={
                    error
                  }
                />
              )}


              <button
                type="button"
                onClick={
                  sendCode
                }
                className="mt-7 min-h-12 w-full rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] font-semibold text-[#050914]"
              >
                Send verification code
              </button>


              <Link
                href="/auth/login"
                className="mt-5 block text-center text-sm text-white/40"
              >
                Back to login
              </Link>

            </>
          )}


          {/* =========================================
              STEP 2
          ========================================= */}

          {step === 2 && (
            <>

              <p className="text-xs font-semibold tracking-[0.2em] text-[#7A5CFF]">
                VERIFY MOBILE
              </p>


              <h1 className="mt-3 text-3xl font-semibold">
                Enter your code
              </h1>


              <p className="mt-3 text-sm text-white/35">
                Verification code for
              </p>


              <p className="mt-2 font-medium">
                {normalizedPhone
                  ? formatEgyptPhone(
                    normalizedPhone
                  )
                  : phone}
              </p>


              {message && (
                <div className="mt-6 rounded-xl border border-[#C6FF00]/15 bg-[#C6FF00]/5 p-4 text-sm text-[#C6FF00]">
                  {message}
                </div>
              )}


              <input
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
                maxLength={4}
                inputMode="numeric"
                placeholder="1234"
                className="mt-7 min-h-14 w-full rounded-xl border border-white/10 bg-[#050914] px-4 text-center font-mono text-2xl tracking-[0.4em] outline-none focus:border-[#7A5CFF]/50"
              />


              {error && (
                <ErrorBox
                  text={
                    error
                  }
                />
              )}


              <button
                type="button"
                onClick={
                  verifyCode
                }
                className="mt-7 min-h-12 w-full rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] font-semibold text-[#050914]"
              >
                Verify
              </button>


              <button
                type="button"
                onClick={() => {
                  setError("");
                  setStep(1);
                }}
                className="mt-5 w-full text-sm text-white/40"
              >
                Change mobile number
              </button>

            </>
          )}


          {/* =========================================
              STEP 3
          ========================================= */}

          {step === 3 && (
            <>

              <p className="text-xs font-semibold tracking-[0.2em] text-[#C6FF00]">
                NEW PASSWORD
              </p>


              <h1 className="mt-3 text-3xl font-semibold">
                Create a new password
              </h1>


              <div className="mt-8 space-y-5">

                <label className="block">

                  <span className="text-xs text-white/40">
                    New password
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
                    placeholder="At least 8 characters"
                    className="mt-2 min-h-12 w-full rounded-xl border border-white/10 bg-[#050914] px-4 outline-none focus:border-[#00E5FF]/50"
                  />

                </label>


                <label className="block">

                  <span className="text-xs text-white/40">
                    Confirm new password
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
                    placeholder="Repeat your password"
                    className="mt-2 min-h-12 w-full rounded-xl border border-white/10 bg-[#050914] px-4 outline-none focus:border-[#00E5FF]/50"
                  />

                </label>

              </div>


              {error && (
                <ErrorBox
                  text={
                    error
                  }
                />
              )}


              <button
                type="button"
                disabled={
                  loading
                }
                onClick={() =>
                  void resetPassword()
                }
                className="mt-7 min-h-12 w-full rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] font-semibold text-[#050914] disabled:opacity-50"
              >
                {loading
                  ? "Updating..."
                  : "Reset password"}
              </button>

            </>
          )}

        </div>

      </div>

    </main>
  );
}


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