"use client";

import Link from "next/link";
import {
    FormEvent,
    useEffect,
    useState,
} from "react";

import { useRouter } from "next/navigation";

import { createClient } from "@/lib/supabase/client";


export default function ResetPasswordPage() {
    const supabase =
        createClient();

    const router =
        useRouter();


    const [password, setPassword] =
        useState("");

    const [
        confirmPassword,
        setConfirmPassword,
    ] = useState("");


    const [checking, setChecking] =
        useState(true);

    const [validSession, setValidSession] =
        useState(false);

    const [loading, setLoading] =
        useState(false);

    const [error, setError] =
        useState("");


    useEffect(() => {

        async function checkSession() {

            const {
                data: { user },
            } =
                await supabase.auth.getUser();


            setValidSession(
                Boolean(user)
            );

            setChecking(false);
        }


        checkSession();

    }, [supabase]);


    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        setError("");


        if (password.length < 8) {
            setError(
                "Your password must be at least 8 characters."
            );

            return;
        }


        if (
            password !==
            confirmPassword
        ) {
            setError(
                "The passwords don't match."
            );

            return;
        }


        setLoading(true);


        const { error } =
            await supabase.auth
                .updateUser({
                    password,
                });


        if (error) {
            setLoading(false);
            setError(
                error.message
            );

            return;
        }


        /*
          Sign out the recovery session.
          Student can then log in normally
          with the new password.
        */

        await supabase.auth.signOut();


        router.replace(
            "/auth/login?reset=success"
        );

        router.refresh();
    }


    if (checking) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-[#050914] text-white">

                <div className="text-center">

                    <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-white/10 border-r-[#00E5FF] border-t-[#C6FF00]" />

                    <p className="mt-5 text-sm text-white/40">
                        Verifying your reset link...
                    </p>

                </div>

            </main>
        );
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
                        Choose a new password
                    </h1>

                    <p className="mt-3 text-sm leading-6 text-white/40">
                        Create a new password for your
                        Techloom account.
                    </p>

                </div>


                {!validSession ? (

                    <section className="rounded-[30px] border border-red-400/15 bg-[#0b1020] p-8 text-center">

                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-400/10 text-xl text-red-300">
                            !
                        </div>

                        <h2 className="mt-5 text-xl font-semibold">
                            Reset link unavailable
                        </h2>

                        <p className="mt-3 text-sm leading-6 text-white/40">
                            This password reset link is invalid,
                            expired, or has already been used.
                        </p>

                        <Link
                            href="/auth/forgot-password"
                            className="mt-6 inline-flex rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-6 py-3 text-sm font-semibold text-[#050914]"
                        >
                            Request another link
                        </Link>

                    </section>

                ) : (

                    <section className="rounded-[30px] border border-white/10 bg-[#0b1020] p-7 shadow-2xl sm:p-8">

                        <form
                            onSubmit={handleSubmit}
                            className="space-y-5"
                        >

                            <div>

                                <label className="mb-2 block text-sm font-medium text-white/55">
                                    New password
                                </label>

                                <input
                                    type="password"
                                    autoComplete="new-password"
                                    value={password}
                                    onChange={(event) =>
                                        setPassword(
                                            event.target.value
                                        )
                                    }
                                    placeholder="At least 8 characters"
                                    className="h-13 w-full rounded-2xl border border-white/10 bg-[#050914] px-4 py-3 outline-none transition placeholder:text-white/20 focus:border-[#00E5FF]/50"
                                />

                            </div>


                            <div>

                                <label className="mb-2 block text-sm font-medium text-white/55">
                                    Confirm new password
                                </label>

                                <input
                                    type="password"
                                    autoComplete="new-password"
                                    value={
                                        confirmPassword
                                    }
                                    onChange={(event) =>
                                        setConfirmPassword(
                                            event.target.value
                                        )
                                    }
                                    placeholder="Enter it again"
                                    className="h-13 w-full rounded-2xl border border-white/10 bg-[#050914] px-4 py-3 outline-none transition placeholder:text-white/20 focus:border-[#7A5CFF]/50"
                                />

                            </div>


                            <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-4">

                                <p className="text-xs text-white/35">
                                    Your password should be at least
                                    8 characters long.
                                </p>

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
                                    ? "Updating..."
                                    : "Set New Password"}
                            </button>

                        </form>

                    </section>

                )}

            </div>

        </main>
    );
}