import Link from "next/link";
import { formatEgyptPhone } from "@/lib/phone";
import type { requireStudentAdmin } from "./data";
import { contactEmail } from "./search";
import StudentActivity, { displayDate, type StudentActivityData } from "./student-activity";

export default async function StudentDetails({
    studentId, clearHref, supabase,
}: {
    studentId: string;
    clearHref: string;
    supabase: Awaited<ReturnType<typeof requireStudentAdmin>>;
}) {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(studentId)) {
        return <SelectionError text="This student link is invalid. Choose an account from the list." clearHref={clearHref} />;
    }
    const { data: student, error } = await supabase.from("profiles")
        .select("id, full_name, phone, contact_email, school_name, governorate, city, guardian_name, guardian_phone, referral_source, onboarding_completed, phone_verified_at, created_at")
        .eq("id", studentId)
        .eq("role", "student")
        .maybeSingle();

    if (error) {
        return <SelectionError text="Could not load this student. Refresh and try again." clearHref={clearHref} />;
    }
    if (!student) {
        return <SelectionError text="Student not found. The account may no longer be a student." clearHref={clearHref} />;
    }

    const { data: activityResult, error: activityError } = await supabase.rpc(
        "get_admin_student_analytics", { p_student_id: student.id }
    );
    const activity = activityResult as StudentActivityData | null;
    const activityAvailable = !activityError && activity !== null && activity.student?.id === student.id
        && activity.summary && Array.isArray(activity.lessons)
        && Array.isArray(activity.homeworks) && Array.isArray(activity.quizzes);
    if (activityAvailable && activity) {
        const lessonIds = [
            ...activity.lessons.map((lesson) => lesson.id),
            ...activity.homeworks.map((item) => item.lesson_id),
            ...activity.quizzes
                .map((item) => item.lesson_id)
                .filter((lessonId): lessonId is string => Boolean(lessonId)),
        ];
        const uniqueLessonIds = [...new Set(lessonIds)];
        const { data: lessonContext, error: lessonContextError } = await supabase
            .from("lessons")
            .select(`
                id,
                course:courses (
                    title,
                    slug
                )
            `)
            .in(
                "id",
                uniqueLessonIds.length > 0
                    ? uniqueLessonIds
                    : ["00000000-0000-0000-0000-000000000000"]
            );

        if (lessonContextError) {
            return <SelectionError text="Could not load course activity context. Refresh and try again." clearHref={clearHref} />;
        }

        const courseByLessonId = new Map(
            (lessonContext ?? []).map((lesson) => [
                lesson.id,
                lesson.course[0] ?? null,
            ])
        );
        const addCourse = (lessonId: string | null) => {
            const course = lessonId ? courseByLessonId.get(lessonId) : null;
            return {
                course_title: course?.title ?? null,
                course_slug: course?.slug ?? null,
            };
        };

        activity.lessons = activity.lessons.map((lesson) => ({
            ...lesson,
            ...addCourse(lesson.id),
        }));
        activity.homeworks = activity.homeworks.map((item) => ({
            ...item,
            ...addCourse(item.lesson_id),
        }));
        activity.quizzes = activity.quizzes.map((item) => ({
            ...item,
            ...addCourse(item.lesson_id),
        }));
    }
    const accountDetails = [
        ["Mobile", student.phone ? formatEgyptPhone(student.phone) : "Not provided"],
        ["Contact email", contactEmail(student.contact_email) || "Not provided"],
        ["School", student.school_name || "Not provided"],
        ["Governorate", student.governorate || "Not provided"],
        ["City", student.city || "Not provided"],
        ["Guardian", student.guardian_name || "Not provided"],
        ["Guardian mobile", student.guardian_phone ? formatEgyptPhone(student.guardian_phone) : "Not provided"],
        ["Referral source", student.referral_source || "Not provided"],
        ["Onboarding", student.onboarding_completed ? "Complete" : "Incomplete"],
        ["Mobile verification", student.phone_verified_at ? displayDate(student.phone_verified_at) : "Not verified"],
        ["Joined", student.created_at ? displayDate(student.created_at) : "Unavailable"],
        ["Account ID", student.id],
    ];

    return (
        <div className="space-y-7">
            <Link href={clearHref} className="text-sm text-white/50 hover:text-white">Clear selection</Link>
            <header>
                <p className="text-xs font-semibold tracking-[0.18em] text-[#A99AFF]">STUDENT ACCOUNT</p>
                <h2 className="mt-3 break-words text-2xl font-semibold">{student.full_name || "Unnamed student"}</h2>
                <p className="mt-2 text-sm text-white/45">{student.phone ? formatEgyptPhone(student.phone) : "Mobile not provided"}</p>
            </header>
            <nav aria-label="Student sections" className="flex flex-wrap gap-3 text-sm">
                {[["account", "Account"], ["lessons", "Lessons & progress"], ["homework", "Homework"], ["quizzes", "Quiz results"]].map(([id, label]) => <a key={id} href={`#${id}`} className="rounded-xl border border-white/10 px-4 py-2.5 text-white/65 hover:bg-white/5">{label}</a>)}
            </nav>
            <details id="account" className="scroll-mt-24 rounded-3xl border border-white/10 bg-[#0b1020] p-5 sm:p-7">
                <summary className="cursor-pointer text-lg font-semibold">Account & guardian information</summary>
                <dl className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {accountDetails.map(([label, value]) => <div key={label}><dt className="text-xs text-white/40">{label}</dt><dd className="mt-2 break-words text-sm text-white/80">{value}</dd></div>)}
                </dl>
            </details>
            {activityAvailable && activity ? <StudentActivity data={activity} /> : (
                <div role="alert" className="rounded-2xl border border-red-400/20 bg-red-400/5 p-5 text-sm text-red-200">
                    Could not load lesson, homework, and quiz activity. Account information is still available. Refresh to try again.
                </div>
            )}
        </div>
    );
}

function SelectionError({ text, clearHref }: { text: string; clearHref: string }) {
    return <div role="alert" className="rounded-3xl border border-red-400/20 bg-red-400/5 p-6 text-sm text-red-200">
        <p>{text}</p><Link href={clearHref} className="mt-3 inline-block underline">Clear selection</Link>
    </div>;
}
