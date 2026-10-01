"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import TechloomLogo from "@/components/techloom-logo";
import { LogoutButton } from "@/components/logout-button";
import AdminNavLinks from "@/components/admin-nav-links";


export default function AdminHeader({
    pendingGradingCount = 0,
}: {
    pendingGradingCount?: number;
}) {
    const [mobileOpen, setMobileOpen] =
        useState(false);

    const pathname =
        usePathname();


    const mobileLinks = [
        {
            label: "Dashboard",
            href: "/admin",
            exact: true,
        },
        {
            label: "Lessons",
            href: "/admin/lessons",
        },
        {
            label: "Courses",
            href: "/admin/courses",
        },
        {
            label: "Quizzes",
            href: "/admin/quizzes",
        },
        {
            label: "Students",
            href: "/admin/students",
        },
        {
            label: "Analytics",
            href: "/admin/analytics",
        },
        {
            label: "Payments & Access",
            href: "/admin/access",
        },
        {
            label: "Grading",
            href: "/admin/grading",
            badge: pendingGradingCount,
        },
        {
            href: "/admin/admins",
            label: "Admins",
        }

    ];


    return (
        <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#050914]">

            {/* =========================================
          TOP HEADER ROW
      ========================================= */}

            <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-5 sm:h-[76px] sm:px-6">

                {/* LOGO */}

                <div className="flex min-w-0 items-center gap-3">

                    <TechloomLogo
                        href="/admin"
                        className="shrink-0"
                    />


                    <span className="hidden rounded-lg border border-[#7A5CFF]/20 bg-[#7A5CFF]/10 px-2 py-1 text-[9px] font-bold tracking-[0.15em] text-[#A99AFF] sm:inline">
                        ADMIN
                    </span>

                </div>


                {/* =========================================
            DESKTOP
        ========================================= */}

                <div className="ml-auto hidden items-center gap-2 xl:flex">

                    <AdminNavLinks
                        pendingGradingCount={
                            pendingGradingCount
                        }
                    />


                    <div className="mx-1 h-6 w-px bg-white/10" />


                    <Link
                        href="/programming"
                        className="rounded-xl border border-[#00E5FF]/15 bg-[#00E5FF]/5 px-4 py-2.5 text-sm font-medium text-[#00E5FF] transition hover:bg-[#00E5FF]/10"
                    >
                        Student View
                        <span className="ml-2">
                            ↗
                        </span>
                    </Link>


                    <LogoutButton />

                </div>


                {/* =========================================
            MOBILE MENU BUTTON
        ========================================= */}

                <button
                    type="button"
                    onClick={() =>
                        setMobileOpen(
                            (current) =>
                                !current
                        )
                    }
                    aria-expanded={
                        mobileOpen
                    }
                    aria-label="Admin menu"
                    className={`ml-auto flex h-11 items-center gap-2 rounded-xl border px-3.5 text-sm font-medium transition xl:hidden ${mobileOpen
                        ? "border-[#7A5CFF]/40 bg-[#7A5CFF]/10 text-white"
                        : "border-white/10 bg-white/[0.03] text-white/60"
                        }`}
                >

                    {mobileOpen ? (
                        <>
                            <svg
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                            >
                                <path d="M18 6 6 18" />
                                <path d="m6 6 12 12" />
                            </svg>

                            <span>
                                Close
                            </span>
                        </>
                    ) : (
                        <>
                            <svg
                                width="19"
                                height="19"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                            >
                                <path d="M4 6h16" />
                                <path d="M4 12h16" />
                                <path d="M4 18h16" />
                            </svg>

                            <span>
                                Menu
                            </span>
                        </>
                    )}

                </button>

            </div>


            {/* =========================================
          MOBILE EXPANDED MENU
          IMPORTANT: NOT ABSOLUTE
      ========================================= */}

            {mobileOpen && (
                <div className="border-t border-white/[0.07] bg-[#050914] px-5 pb-5 pt-4 xl:hidden">

                    <div className="mx-auto max-w-7xl">

                        <nav className="space-y-2">

                            {mobileLinks.map(
                                (link) => {

                                    const active =
                                        link.exact
                                            ? pathname ===
                                            link.href
                                            : pathname.startsWith(
                                                link.href
                                            );


                                    return (
                                        <Link
                                            key={
                                                link.href
                                            }
                                            href={
                                                link.href
                                            }
                                            onClick={() =>
                                                setMobileOpen(
                                                    false
                                                )
                                            }
                                            className={`flex min-h-12 w-full items-center justify-between rounded-2xl border px-4 text-sm font-medium transition ${active
                                                ? "border-[#7A5CFF]/35 bg-[#7A5CFF]/10 text-white"
                                                : "border-white/[0.08] bg-[#0b1020] text-white/55"
                                                }`}
                                        >

                                            <span>
                                                {
                                                    link.label
                                                }
                                            </span>


                                            <div className="flex items-center gap-3">

                                                {(link.badge ??
                                                    0) >
                                                    0 && (
                                                        <span className="flex min-w-6 items-center justify-center rounded-full bg-[#C6FF00] px-1.5 py-0.5 text-[10px] font-bold text-[#050914]">
                                                            {(link.badge ??
                                                                0) >
                                                                99
                                                                ? "99+"
                                                                : link.badge}
                                                        </span>
                                                    )}


                                                <span className="text-white/20">
                                                    →
                                                </span>

                                            </div>

                                        </Link>
                                    );
                                }
                            )}

                        </nav>


                        {/* DIVIDER */}

                        <div className="my-4 h-px bg-white/[0.07]" />


                        {/* STUDENT VIEW */}

                        <Link
                            href="/programming"
                            onClick={() =>
                                setMobileOpen(
                                    false
                                )
                            }
                            className="flex min-h-12 w-full items-center justify-between rounded-2xl border border-[#00E5FF]/20 bg-[#00E5FF]/5 px-4 text-sm font-medium text-[#00E5FF]"
                        >
                            <span>
                                Student View
                            </span>

                            <span>
                                ↗
                            </span>
                        </Link>


                        {/* SIGN OUT */}

                        <div className="mt-2">
                            <LogoutButton />
                        </div>

                    </div>

                </div>
            )}

        </header>
    );
}