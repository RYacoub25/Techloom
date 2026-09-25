"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";


export default function StudentNavLinks() {
    const pathname =
        usePathname();


    const links = [
        {
            label: "Home",
            href: "/dashboard",
        },
        {
            label: "Programming",
            href: "/programming",
        },
        {
            label: "My Profile",
            href: "/profile",
        },
        {
            label: "Quizzes",
            href: "/quizzes",
        }
    ];


    return (
        <nav className="hidden items-center gap-1 md:flex">

            {links.map((link) => {
                const active =
                    link.href === "/dashboard"
                        ? pathname === "/dashboard"

                        : link.href === "/programming"
                            ? pathname === "/programming" ||
                            pathname.startsWith("/lessons/")

                            : pathname.startsWith(
                                link.href
                            );

                return (
                    <Link
                        key={link.href}
                        href={link.href}
                        className={`rounded-xl px-4 py-2.5 text-sm font-medium transition ${active
                            ? "bg-white/[0.06] text-white"
                            : "text-white/45 hover:bg-white/[0.04] hover:text-white"
                            }`}
                    >
                        {link.label}
                    </Link>
                );

            })}

        </nav>
    );
}