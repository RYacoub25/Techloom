import Image from "next/image";
import Link from "next/link";

import NotificationBell from "@/components/notification-bell";
import { LogoutButton } from "@/components/logout-button";
import StudentNavLinks from "@/components/student-nav-links";
import TechloomLogo from "./techloom-logo";


export default function StudentHeader() {
    return (
        <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#050914]/85 backdrop-blur-xl">

            <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-6">

                {/* =========================================
            LOGO
        ========================================= */}

                <TechloomLogo
                    href="/dashboard"
                    className="shrink-0"
                />


                {/* =========================================
            DESKTOP NAV
        ========================================= */}

                <div className="ml-auto flex items-center gap-2">

                    <StudentNavLinks />


                    <div className="mx-1 hidden h-6 w-px bg-white/10 md:block" />


                    <NotificationBell />


                    <Link
                        href="/profile"
                        aria-label="My Profile"
                        className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-white/50 transition hover:border-[#7A5CFF]/30 hover:bg-[#7A5CFF]/5 hover:text-white md:hidden"
                    >
                        <svg
                            width="19"
                            height="19"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M20 21a8 8 0 0 0-16 0" />
                            <circle
                                cx="12"
                                cy="7"
                                r="4"
                            />
                        </svg>
                    </Link>


                    <LogoutButton />

                </div>

            </div>

        </header>
    );
}