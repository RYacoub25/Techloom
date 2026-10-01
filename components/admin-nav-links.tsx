"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";


export default function AdminNavLinks({
    pendingGradingCount = 0,
}: {
    pendingGradingCount?: number;
}) {
    const pathname = usePathname();


    const links = [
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
        <nav className="hidden items-center gap-1 xl:flex">

            {links.map((link) => {

                const active =
                    link.exact
                        ? pathname === link.href
                        : pathname.startsWith(link.href);


                return (
                    <Link
                        key={link.href}
                        href={link.href}
                        className={`flex items-center gap-1 whitespace-nowrap rounded-xl px-2 py-2.5 text-xs font-medium transition ${active
                            ? "bg-white/[0.07] text-white"
                            : "text-white/45 hover:bg-white/[0.04] hover:text-white"
                            }`}
                    >
                        {link.label}


                        {(link.badge ?? 0) > 0 && (
                            <span className="flex min-w-5 items-center justify-center rounded-full bg-[#C6FF00] px-1.5 py-0.5 text-[10px] font-bold text-[#050914]">
                                {(link.badge ?? 0) > 99
                                    ? "99+"
                                    : link.badge}
                            </span>
                        )}

                    </Link>
                );

            })}

        </nav>
    );
}