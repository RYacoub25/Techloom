"use client";

import Link from "next/link";

import {
  FormEvent,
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
  normalizeEgyptPhone,
  phoneToDevEmail,
} from "@/lib/phone";


export default function LoginPage() {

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
    loading,
    setLoading,
  ] = useState(false);


  const [
    error,
    setError,
  ] = useState("");


  // =====================================================
  // LOGIN
  // =====================================================

  async function handleLogin(
    event:
      FormEvent<HTMLFormElement>
  ) {

    event.preventDefault();

    setError("");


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


    if (!password) {

      setError(
        "Enter your password."
      );

      return;
    }


    setLoading(true);


    /*
     * DEV PHONE AUTH
     *
     * Student enters phone.
     *
     * We convert it internally to the
     * hidden Supabase Auth email.
     */

    const internalEmail =
      phoneToDevEmail(
        normalized
      );


    const {
      data,
      error:
      loginError,
    } =
      await supabase.auth
        .signInWithPassword({
          email:
            internalEmail,

          password,
        });



    if (
      loginError ||
      !data.user
    ) {

      console.error(
        "Login error:",
        loginError
      );


      setError(
        "Incorrect mobile number or password."
      );

      setLoading(false);

      return;
    }


    /*
     * Load profile so we know where
     * the student should go.
     */

    const {
      data: profile,
      error:
      profileError,
    } = await supabase
      .from("profiles")
      .select(`
        role,
        onboarding_completed
      `)
      .eq(
        "id",
        data.user.id
      )
      .maybeSingle();


    setLoading(false);


    if (
      profileError ||
      !profile
    ) {

      console.error(
        "Profile load error:",
        profileError
      );


      setError(
        "Could not load your Techloom profile."
      );

      return;
    }


    /*
     * Admin
     */

    if (
      profile.role ===
      "admin"
    ) {

      router.replace(
        "/admin"
      );

      router.refresh();

      return;
    }


    /*
     * Student still needs onboarding.
     */

    if (
      !profile.onboarding_completed
    ) {

      router.replace(
        "/auth/onboarding"
      );

      router.refresh();

      return;
    }


    /*
     * Normal student.
     */

    router.replace(
      "/dashboard"
    );

    router.refresh();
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

          {/* HEADER */}

          <div>

            <p className="text-xs font-semibold tracking-[0.2em] text-[#00E5FF]">
              WELCOME BACK
            </p>


            <h1 className="mt-3 text-3xl font-semibold">
              Log in to Techloom
            </h1>


            <p className="mt-3 text-sm leading-6 text-white/35">
              Continue learning with your
              mobile number and password.
            </p>

          </div>


          {/* FORM */}

          <form
            onSubmit={
              handleLogin
            }
            className="mt-8 space-y-5"
          >

            {/* MOBILE */}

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
                  className="min-w-0 flex-1 bg-transparent px-4 text-sm text-white outline-none placeholder:text-white/15"
                />

              </div>

            </label>


            {/* PASSWORD */}

            <label className="block">

              <div className="flex items-center justify-between gap-4">

                <span className="text-xs text-white/40">
                  Password
                </span>


                <Link
                  href="/auth/forgot-password"
                  className="text-xs font-medium text-[#A99AFF]"
                >
                  Forgot password?
                </Link>

              </div>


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
                autoComplete="current-password"
                placeholder="Your password"
                className="mt-2 min-h-12 w-full rounded-xl border border-white/10 bg-[#050914] px-4 text-sm outline-none transition placeholder:text-white/15 focus:border-[#00E5FF]/50"
              />

            </label>


            {/* ERROR */}

            {error && (

              <div className="rounded-xl border border-red-400/20 bg-red-400/[0.06] px-4 py-3 text-sm text-red-300">
                {error}
              </div>

            )}


            {/* SUBMIT */}

            <button
              type="submit"
              disabled={
                loading
              }
              className="min-h-12 w-full rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-5 text-sm font-semibold text-[#050914] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading
                ? "Logging in..."
                : "Log in"}
            </button>

          </form>


          {/* SIGN UP */}

          <p className="mt-6 text-center text-sm text-white/30">

            New to Techloom?{" "}

            <Link
              href="/auth/sign-up"
              className="font-medium text-[#00E5FF]"
            >
              Create account
            </Link>

          </p>

        </div>

      </div>

    </main>
  );
}