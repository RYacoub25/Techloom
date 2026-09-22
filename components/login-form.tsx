"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { TechloomLogo } from "./techloom-logo";

export function LoginForm() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setLoading(true);
    setError("");

    // 1. Sign in
    const { data, error: loginError } =
      await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

    if (loginError) {
      setLoading(false);
      setError(loginError.message);
      return;
    }

    if (!data.user) {
      setLoading(false);
      setError("Could not sign in.");
      return;
    }

    // 2. Check onboarding status
    const { data: profile, error: profileError } =
      await supabase
        .from("profiles")
        .select("role,onboarding_completed")
        .eq("id", data.user.id)
        .single();

    setLoading(false);

    if (profileError) {
      setError(profileError.message);
      return;
    }

    // 3. Redirect correctly
    if (profile?.role === "admin") {
      router.push("/admin");
    } else if (profile?.onboarding_completed) {
      router.push("/programming");
    } else {
      router.push("/auth/onboarding");
    }

    router.refresh();
  }

  return (
    <main className="min-h-screen bg-[#050914] text-white">
      <div className="grid min-h-screen lg:grid-cols-2">

        {/* LEFT BRAND PANEL */}
        <section className="relative hidden overflow-hidden border-r border-white/10 lg:flex lg:flex-col lg:justify-between lg:p-14">

          {/* Background glow */}
          <div className="absolute -left-40 top-1/3 h-96 w-96 rounded-full bg-[#C6FF00]/10 blur-[120px]" />

          <div className="absolute right-0 top-16 h-96 w-96 rounded-full bg-[#7A5CFF]/10 blur-[130px]" />

          <div className="absolute bottom-0 right-1/4 h-72 w-72 rounded-full bg-[#00E5FF]/10 blur-[110px]" />

          {/* Brand */}
          <div className="relative z-10">
            <TechloomLogo href="/auth/login" className="h-12 w-52" />

            <p className="mt-2 text-sm tracking-[0.2em] text-white/40">
              WHERE TECH MEETS CREATIVITY.
            </p>
          </div>

          {/* Main message */}
          <div className="relative z-10 max-w-xl">
            <div className="mb-6 inline-flex rounded-full border border-[#00E5FF]/20 bg-[#00E5FF]/5 px-4 py-2 text-sm text-[#00E5FF]">
              Programming • البكالوريا المصرية
            </div>

            <h1 className="text-6xl font-semibold leading-[1.04]">
              Welcome
              <br />
              back to
              <br />

              <span className="bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] bg-clip-text text-transparent">
                Techloom.
              </span>
            </h1>

            <p className="mt-8 max-w-lg text-lg leading-8 text-white/55">
              Continue learning Programming with Eng. Hakim
              Magdy and keep building your skills lesson by
              lesson.
            </p>
          </div>

          {/* Footer text */}
          <div className="relative z-10 flex items-center gap-6 text-sm text-white/30">
            <span>LEARN.</span>
            <span className="text-[#C6FF00]">•</span>
            <span>CODE.</span>
            <span className="text-[#00E5FF]">•</span>
            <span>CREATE.</span>
          </div>
        </section>

        {/* LOGIN SIDE */}
        <section className="flex items-center justify-center px-6 py-12 sm:px-10">
          <div className="w-full max-w-md">

            {/* Mobile brand */}
            <div className="mb-10 lg:hidden">
              <TechloomLogo href="/auth/login" className="h-10 w-44" />

              <p className="mt-2 text-xs tracking-[0.18em] text-white/30">
                WHERE TECH MEETS CREATIVITY.
              </p>
            </div>

            {/* Heading */}
            <div className="mb-8">
              <p className="mb-3 text-sm font-semibold tracking-wider text-[#00E5FF]">
                WELCOME BACK
              </p>

              <h2 className="text-4xl font-semibold">
                Sign in
              </h2>

              <p className="mt-3 text-white/50">
                Continue your Programming journey.
              </p>
            </div>

            {/* Form */}
            <form
              onSubmit={handleLogin}
              className="space-y-5"
            >
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm text-white/70"
                >
                  Email address
                </label>

                <input
                  id="email"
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
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="text-sm text-white/70"
                  >
                    Password
                  </label>

                  <Link
                    href="/auth/forgot-password"
                    className="text-xs text-white/40 transition hover:text-[#00E5FF]"
                  >
                    Forgot password?
                  </Link>
                </div>

                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="h-12 w-full rounded-xl border border-white/10 bg-[#0b1020] px-4 outline-none transition placeholder:text-white/20 focus:border-[#7A5CFF]"
                />
              </div>

              {/* Error */}
              {error && (
                <div className="rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
                  {error}
                </div>
              )}

              {/* Button */}
              <button
                type="submit"
                disabled={loading}
                className="h-12 w-full rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] font-semibold text-[#050914] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading
                  ? "Signing in..."
                  : "Sign in"}
              </button>
            </form>

            {/* Signup */}
            <p className="mt-8 text-center text-sm text-white/40">
              New to Techloom?{" "}
              <Link
                href="/auth/sign-up"
                className="font-medium text-[#00E5FF] transition hover:text-[#C6FF00]"
              >
                Create an account
              </Link>
            </p>

            {/* Course info */}
            <div className="mt-10 border-t border-white/10 pt-7">
              <div className="flex items-center justify-between text-xs">
                <span className="text-white/35">
                  ENG. HAKIM MAGDY
                </span>

                <span className="text-[#7A5CFF]">
                  PROGRAMMING
                </span>
              </div>
            </div>

          </div>
        </section>

      </div>
    </main>
  );
}