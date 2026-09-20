"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SignUpPage() {
  const router = useRouter();
  const supabase = createClient();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [checkEmail, setCheckEmail] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    if (!fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    const { data, error: signUpError } =
      await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
          },
        },
      });

    setLoading(false);

    if (signUpError) {
      setError(signUpError.message);
      return;
    }

    /*
      If email confirmations are disabled,
      Supabase gives us a session immediately.
    */
    if (data.session) {
      router.push("/auth/onboarding");
      router.refresh();
      return;
    }

    /*
      With email confirmation enabled,
      wait for the student to verify.
    */
    setCheckEmail(true);
  }

  if (checkEmail) {
    return (
      <main className="min-h-screen bg-[#050914] text-white">
        <div className="mx-auto flex min-h-screen max-w-xl items-center px-6">
          <div className="w-full rounded-3xl border border-white/10 bg-[#0b1020] p-8 shadow-2xl">
            <div className="mb-6 text-sm font-semibold tracking-[0.3em] text-[#C6FF00]">
              TECHLOOM
            </div>

            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#00E5FF]/10 text-3xl">
              ✉
            </div>

            <h1 className="text-3xl font-semibold">
              Check your email
            </h1>

            <p className="mt-3 leading-7 text-white/60">
              We sent a confirmation link to
            </p>

            <p className="mt-1 font-medium text-[#00E5FF]">
              {email}
            </p>

            <p className="mt-6 leading-7 text-white/60">
              Confirm your email, then sign in to finish your
              Techloom student profile.
            </p>

            <Link
              href="/auth/login"
              className="mt-8 flex h-12 items-center justify-center rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#7A5CFF] font-semibold text-[#050914] transition hover:opacity-90"
            >
              Continue to login
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#050914] text-white">
      <div className="grid min-h-screen lg:grid-cols-2">

        {/* LEFT BRAND SIDE */}

        <section className="relative hidden overflow-hidden border-r border-white/10 lg:flex lg:flex-col lg:justify-between lg:p-14">

          <div className="absolute -left-40 top-1/3 h-96 w-96 rounded-full bg-[#C6FF00]/10 blur-[120px]" />

          <div className="absolute right-0 top-20 h-96 w-96 rounded-full bg-[#7A5CFF]/10 blur-[130px]" />

          <div className="relative">
            <div className="text-lg font-bold tracking-[0.35em] text-[#C6FF00]">
              TECHLOOM
            </div>

            <div className="mt-2 text-sm tracking-[0.2em] text-white/40">
              WHERE TECH MEETS CREATIVITY.
            </div>
          </div>

          <div className="relative max-w-xl">
            <div className="mb-6 inline-flex rounded-full border border-[#00E5FF]/20 bg-[#00E5FF]/5 px-4 py-2 text-sm text-[#00E5FF]">
              Programming • البكالوريا المصرية
            </div>

            <h2 className="text-6xl font-semibold leading-[1.05]">
              Learn.
              <br />
              Build.
              <br />

              <span className="bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] bg-clip-text text-transparent">
                Create.
              </span>
            </h2>

            <p className="mt-8 max-w-lg text-lg leading-8 text-white/55">
              Programming with Eng. Hakim Magdy for second
              secondary students.
            </p>
          </div>

          <p className="relative text-sm text-white/30">
            Skills today. Impact tomorrow.
          </p>
        </section>

        {/* FORM */}

        <section className="flex items-center justify-center px-6 py-12 sm:px-10">
          <div className="w-full max-w-md">

            <div className="mb-10 lg:hidden">
              <div className="font-bold tracking-[0.3em] text-[#C6FF00]">
                TECHLOOM
              </div>
            </div>

            <div className="mb-8">
              <p className="mb-3 text-sm font-medium text-[#00E5FF]">
                START LEARNING
              </p>

              <h1 className="text-4xl font-semibold">
                Create your account
              </h1>

              <p className="mt-3 text-white/50">
                Join Eng. Hakim Magdy's Programming course.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-5"
            >
              <div>
                <label className="mb-2 block text-sm text-white/70">
                  Full name
                </label>

                <input
                  value={fullName}
                  onChange={(e) =>
                    setFullName(e.target.value)
                  }
                  required
                  autoComplete="name"
                  placeholder="Ahmed Mohamed Hassan"
                  className="h-12 w-full rounded-xl border border-white/10 bg-[#0b1020] px-4 outline-none transition placeholder:text-white/20 focus:border-[#00E5FF]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-white/70">
                  Email address
                </label>

                <input
                  type="email"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                  required
                  autoComplete="email"
                  placeholder="ahmed@example.com"
                  className="h-12 w-full rounded-xl border border-white/10 bg-[#0b1020] px-4 outline-none transition placeholder:text-white/20 focus:border-[#00E5FF]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-white/70">
                  Password
                </label>

                <input
                  type="password"
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  required
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                  className="h-12 w-full rounded-xl border border-white/10 bg-[#0b1020] px-4 outline-none transition placeholder:text-white/20 focus:border-[#7A5CFF]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-white/70">
                  Confirm password
                </label>

                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) =>
                    setConfirmPassword(e.target.value)
                  }
                  required
                  autoComplete="new-password"
                  placeholder="Repeat your password"
                  className="h-12 w-full rounded-xl border border-white/10 bg-[#0b1020] px-4 outline-none transition placeholder:text-white/20 focus:border-[#7A5CFF]"
                />
              </div>

              {error && (
                <div className="rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
                  {error}
                </div>
              )}

              <button
                disabled={loading}
                className="h-12 w-full rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] font-semibold text-[#050914] transition hover:opacity-90 disabled:opacity-50"
              >
                {loading
                  ? "Creating account..."
                  : "Create account"}
              </button>
            </form>

            <p className="mt-8 text-center text-sm text-white/40">
              Already have an account?{" "}

              <Link
                href="/auth/login"
                className="font-medium text-[#00E5FF]"
              >
                Sign in
              </Link>
            </p>
          </div>
        </section>

      </div>
    </main>
  );
}