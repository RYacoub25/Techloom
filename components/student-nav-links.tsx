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
            label: "Courses",
            href: "/courses",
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


    function linkClass(
        href: string,
        compact = false
    ) {
        const active =
            href === "/dashboard"
                ? pathname === "/dashboard"
                : href === "/courses"
                    ? pathname === "/courses" ||
                    pathname.startsWith("/courses/") ||
                    pathname === "/programming" ||
                    pathname.startsWith("/lessons/")
                    : pathname.startsWith(href);

        return `rounded-xl ${compact
            ? "px-3 py-2 text-xs"
            : "px-4 py-2.5 text-sm"
            } font-medium transition ${active
                ? "bg-white/[0.06] text-white"
                : "text-white/45 hover:bg-white/[0.04] hover:text-white"
            }`;
    }

    return (
        <>
            <nav className="hidden items-center gap-1 md:flex">

                {links.map((link) => (
                    <Link
                        key={link.href}
                        href={link.href}
                        className={linkClass(link.href)}
                    >
                        {link.label}
                    </Link>
                ))}

            </nav>

            <nav
                aria-label="Mobile navigation"
                className="flex w-full items-center gap-1 overflow-x-auto border-t border-white/[0.07] px-5 py-2 md:hidden"
            >
                {links.map((link) => (
                    <Link
                        key={link.href}
                        href={link.href}
                        className={`shrink-0 ${linkClass(
                            link.href,
                            true
                        )}`}
                    >
                        {link.label}
                    </Link>
                ))}
            </nav>
        </>
    );
}