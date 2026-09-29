export const STUDENTS_PAGE_SIZE = 25;

export function studentSearch(value: string) {
    const query = value.trim().slice(0, 80);
    if (!query) return null;

    // Choose one column, avoiding interpolation into PostgREST's .or() grammar.
    if (/^[+\d\s()-]+$/.test(query) && /\d/.test(query)) {
        const compact = query.replace(/[\s()-]/g, "");
        const phone = compact.startsWith("0")
            ? "+2" + compact
            : compact.startsWith("20") ? "+" + compact : compact;
        return { column: "phone", pattern: "%" + phone + "%" } as const;
    }

    // Treat SQL LIKE wildcard characters literally in name searches.
    return {
        column: "full_name",
        pattern: "%" + query.replace(/[\\%_]/g, "\\$&") + "%",
    } as const;
}

export function studentPage(value: string | undefined) {
    if (!value || !/^[1-9]\d*$/.test(value)) return 1;
    const page = Number(value);
    return Number.isSafeInteger(page) && page <= 1_000_000 ? page : 1;
}

export function studentsHref(query: string, page = 1, studentId = "") {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (page > 1) params.set("page", String(page));
    if (studentId) params.set("student", studentId);
    return "/admin/students" + (params.size ? "?" + params.toString() : "");
}

export function contactEmail(value: string | null) {
    const email = value?.trim();
    return email && !email.toLowerCase().endsWith("@dev.techloom.local")
        ? email : null;
}
