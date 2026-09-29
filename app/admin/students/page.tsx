import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { formatEgyptPhone } from "@/lib/phone";
import TechloomLoader from "@/components/techloom-loader";
import { requireStudentAdmin } from "./data";
import StudentDetails from "./student-details";
import { studentPage, studentSearch, studentsHref, STUDENTS_PAGE_SIZE } from "./search";

export const instant = false;

export default async function StudentsPage({
    searchParams,
}: {
    searchParams: Promise<{ q?: string | string[]; page?: string | string[]; student?: string | string[] }>;
}) {
    const supabase = await requireStudentAdmin();
    const params = await searchParams;
    const query = (typeof params.q === "string" ? params.q : "").trim().slice(0, 80);
    const page = studentPage(typeof params.page === "string" ? params.page : undefined);
    const selectedId = typeof params.student === "string" ? params.student : "";
    const search = studentSearch(query);

    let request = supabase
        .from("profiles")
        .select("id, full_name, phone, school_name, onboarding_completed", { count: "exact" })
        .eq("role", "student");
    if (search) request = request.ilike(search.column, search.pattern);

    const { data: students, count, error } = await request
        .order("created_at", { ascending: false })
        .order("id")
        .range((page - 1) * STUDENTS_PAGE_SIZE, page * STUDENTS_PAGE_SIZE - 1);
    const total = count ?? 0;
    const totalPages = Math.max(1, Math.ceil(total / STUDENTS_PAGE_SIZE));
    if ((!error || error.code === "PGRST103") && page > totalPages) {
        redirect(studentsHref(query, totalPages, selectedId));
    }

    return (
        <main className="mx-auto max-w-7xl space-y-7 px-5 py-8 sm:px-6 sm:py-10">
            <header>
                <p className="text-xs font-semibold tracking-[0.18em] text-[#A99AFF]">STUDENTS</p>
                <h1 className="mt-3 text-3xl font-semibold">Students & learning insights</h1>
                <p className="mt-2 text-sm text-white/45">Find a student and explore their account, lesson access, progress, and results in one place.</p>
            </header>

            <div className="grid items-start gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
                <aside aria-label="Find a student" className="min-w-0 rounded-3xl border border-white/10 bg-[#0b1020] p-5">
                    <form action="/admin/students" method="get">
                        <label htmlFor="student-search" className="text-sm font-medium text-white/75">Search by name or mobile</label>
                        {selectedId && <input type="hidden" name="student" value={selectedId} />}
                        <input id="student-search" name="q" type="search" defaultValue={query} key={query}
                            maxLength={80} placeholder="Name or 01012345678"
                            className="mt-3 min-h-12 w-full min-w-0 rounded-xl border border-white/10 bg-[#050914] px-3 text-sm outline-none focus:border-[#00E5FF]/50" />
                        <div className="mt-3 flex items-center gap-3">
                            <button type="submit" className="min-h-11 flex-1 rounded-xl bg-[#C6FF00] px-4 text-sm font-semibold text-[#050914]">Search</button>
                            {query && <Link href={studentsHref("", 1, selectedId)} className="px-2 text-sm text-white/50 hover:text-white">Clear</Link>}
                        </div>
                        <p className="mt-3 text-xs leading-5 text-white/35">Use a full or partial name, 01… mobile, or +201… number.</p>
                    </form>

                    {error ? (
                        <p role="alert" className="mt-5 rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-200">
                            Could not load students. <Link href={studentsHref(query, page, selectedId)} className="underline">Try again</Link>.
                        </p>
                    ) : (
                        <>
                            <p className="mb-3 mt-6 text-xs text-white/40">{total} student{total === 1 ? "" : "s"}{query ? " found" : ""}</p>
                            {!students?.length ? (
                                <p className="rounded-xl border border-dashed border-white/10 p-5 text-sm text-white/45">No students found. {query ? "Try another name or mobile." : "New student accounts will appear here."}</p>
                            ) : (
                                <ul className="max-h-72 space-y-2 overflow-y-auto pr-1 lg:max-h-[36rem]">
                                    {students.map(student => {
                                        const selected = student.id.toLowerCase() === selectedId.toLowerCase();
                                        return (
                                            <li key={student.id}>
                                                <Link href={studentsHref(query, page, student.id) + "#student-details"}
                                                    aria-current={selected ? "true" : undefined}
                                                    className={`block rounded-2xl border p-4 transition ${selected ? "border-[#7A5CFF]/40 bg-[#7A5CFF]/10" : "border-white/5 hover:border-white/15 hover:bg-white/5"}`}>
                                                    <p className={`break-words text-sm font-medium ${selected ? "text-[#A99AFF]" : "text-white"}`}>{student.full_name || "Unnamed student"}</p>
                                                    <p className="mt-1 text-xs text-white/60">{student.phone ? formatEgyptPhone(student.phone) : "Mobile not provided"}</p>
                                                    {student.school_name && <p className="mt-1 truncate text-xs text-white/35">{student.school_name}</p>}
                                                    <p className="mt-2 text-[11px] text-white/40">{selected ? "Selected · " : ""}{student.onboarding_completed ? "Onboarding complete" : "Onboarding incomplete"}</p>
                                                </Link>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                            <nav aria-label="Student result pages" className="mt-5 flex items-center justify-between gap-2 text-xs">
                                {page > 1 ? <Link scroll={false} href={studentsHref(query, page - 1, selectedId)} className="rounded-lg border border-white/10 px-3 py-2">Previous</Link> : <span />}
                                <span className="text-white/40">{page} / {totalPages}</span>
                                {page < totalPages ? <Link scroll={false} href={studentsHref(query, page + 1, selectedId)} className="rounded-lg border border-white/10 px-3 py-2">Next</Link> : <span />}
                            </nav>
                        </>
                    )}
                </aside>

                <section id="student-details" aria-label="Selected student" className="min-w-0 scroll-mt-24">
                    {selectedId ? (
                        <Suspense key={selectedId} fallback={<TechloomLoader message="Loading student details..." />}>
                            <StudentDetails studentId={selectedId} clearHref={studentsHref(query, page)} supabase={supabase} />
                        </Suspense>
                    ) : (
                        <div className="rounded-3xl border border-dashed border-white/10 p-10 text-center sm:p-16">
                            <h2 className="text-xl font-semibold">Choose a student</h2>
                            <p className="mt-3 text-sm leading-6 text-white/40">Search by name or mobile, then select an account to see profile details, learning progress, homework, and quiz results.</p>
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}
