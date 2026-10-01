import Link from "next/link";
import CourseForm from "../course-form";

export default function NewCoursePage() {
    return (
        <main className="mx-auto max-w-3xl px-5 py-10 sm:px-6">
            <Link href="/admin/courses" className="text-sm text-white/40 hover:text-white">← Back to courses</Link>
            <p className="mt-8 text-xs font-semibold tracking-[0.2em] text-[#00E5FF]">COURSE MANAGEMENT</p>
            <h1 className="mt-3 text-3xl font-semibold">Create course</h1>
            <CourseForm />
        </main>
    );
}
