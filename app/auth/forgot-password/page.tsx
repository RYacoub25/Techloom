"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const supabase = createClient();

  const [email, setEmail] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [sent, setSent] =
    useState(false);


  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");

    const cleanEmail =
      email.trim().toLowerCase();

    if (!cleanEmail) {
      setError(
        "Enter your email address."
      );

      return;
    }


    setLoading(true);


    const redirectTo =
      `${window.location.origin}/auth/reset-callback`;


    const { error } =
      await supabase.auth
        .resetPasswordForEmail(
          cleanEmail,
          {
            redirectTo,
          }
        );


    setLoading(false);


    if (error) {
      setError(error.message);
      return;
    }


    /*
      Keep this generic.

      We don't want the page to reveal
      whether an email has an account.
    */
    setSent(true);
  }


  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050914] px-6 py-16 text-white">

      <div className="pointer-events-none absolute -left-40 top-10 h-[420px] w-[420px] rounded-full bg-[#7A5CFF]/10 blur-[150px]" />

      <div className="pointer-events-none absolute -right-40 bottom-10 h-[420px] w-[420px] rounded-full bg-[#00E5FF]/10 blur-[150px]" />


      <div className="relative w-full max-w-md">

        <div className="mb-8 text-center">

          <p className="text-xs font-semibold tracking-[0.22em] text-[#C6FF00]">
            TECHLOOM
          </p>

          <h1 className="mt-4 text-3xl font-semibold">
            Forgot your password?
          </h1>

          <p className="mt-3 text-sm leading-6 text-white/40">
            Enter the email you use for Techloom
            and we'll send you a link to choose a
            new password.
          </p>

        </div>


        <section className="rounded-[30px] border border-white/10 bg-[#0b1020] p-7 shadow-2xl sm:p-8">

          {!sent ? (

            <form
              onSubmit={handleSubmit}
              className="space-y-5"
            >

              <div>
                <label className="mb-2 block text-sm font-medium text-white/55">
                  Email address
                </label>

                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) =>
                    setEmail(
                      event.target.value
                    )
                  }
                  placeholder="you@example.com"
                  className="h-13 w-full rounded-2xl border border-white/10 bg-[#050914] px-4 py-3 outline-none transition placeholder:text-white/20 focus:border-[#00E5FF]/50"
                />
              </div>


              {error && (
                <div className="rounded-2xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
                  {error}
                </div>
              )}


              <button
                type="submit"
                disabled={loading}
                className="h-12 w-full rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] font-semibold text-[#050914] disabled:opacity-50"
              >
                {loading
                  ? "Sending..."
                  : "Send Reset Link"}
              </button>

            </form>

          ) : (

            <div className="text-center">

              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#C6FF00]/10 text-2xl text-[#C6FF00]">
                ✓
              </div>

              <h2 className="mt-5 text-xl font-semibold">
                Check your email
              </h2>

              <p className="mt-3 text-sm leading-6 text-white/40">
                If an account exists for
                <span className="font-medium text-white/70">
                  {" "}
                  {email}
                </span>
                , you'll receive a password reset link.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSent(false);
                  setError("");
                }}
                className="mt-6 text-sm font-medium text-[#00E5FF]"
              >
                Try another email
              </button>

            </div>

          )}

        </section>


        <div className="mt-6 text-center">

          <Link
            href="/auth/login"
            className="text-sm text-white/40 transition hover:text-[#00E5FF]"
          >
            ← Back to login
          </Link>

        </div>

      </div>

    </main>
  );
}