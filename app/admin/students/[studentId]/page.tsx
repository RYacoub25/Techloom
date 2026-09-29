import { redirect } from "next/navigation";
import { requireStudentAdmin } from "../data";
import { studentPage, studentsHref } from "../search";

export const instant = false;

// Compatibility only: all student account and analytics UI lives at /admin/students.
export default async function LegacyStudentPage({
    params, searchParams,
}: {
    params: Promise<{ studentId: string }>;
    searchParams: Promise<{ q?: string | string[]; page?: string | string[] }>;
}) {
    await requireStudentAdmin();
    const { studentId } = await params;
    const search = await searchParams;
    const query = (typeof search.q === "string" ? search.q : "").trim().slice(0, 80);
    const page = studentPage(typeof search.page === "string" ? search.page : undefined);
    redirect(studentsHref(query, page, studentId));
}
