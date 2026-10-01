import Link from "next/link";
import type { StudentActivityData } from "./types";
export type { StudentActivityData } from "./types";

export function displayDate(value: string | null) {
    if (!value) return "Not submitted";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "Unavailable" : date.toLocaleString("en-EG", {
        dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Cairo",
    });
}

function statusLabel(status: string) {
    if (status === "in_progress") return "In progress";
    if (status === "submitted") return "Awaiting grading";
    return status.replaceAll("_", " ");
}

function scoreLabel(score: number | null, max: number) {
    return score == null ? "Not graded" : `${Number(score)} / ${Number(max)}`;
}

export default function StudentActivity({ data }: { data: StudentActivityData }) {
    const courseGroups = new Map<string, {
        title: string;
        lessons: StudentActivityData["lessons"];
        homeworks: StudentActivityData["homeworks"];
        quizzes: StudentActivityData["quizzes"];
    }>();

    for (const lesson of data.lessons) {
        const key = lesson.course_slug ?? "unassigned";
        const group = courseGroups.get(key) ?? {
            title: lesson.course_title ?? "Unassigned course",
            lessons: [],
            homeworks: [],
            quizzes: [],
        };
        group.lessons.push(lesson);
        courseGroups.set(key, group);
    }
    for (const item of data.homeworks) {
        const key = item.course_slug ?? "unassigned";
        const group = courseGroups.get(key) ?? {
            title: item.course_title ?? "Unassigned course",
            lessons: [],
            homeworks: [],
            quizzes: [],
        };
        group.homeworks.push(item);
        courseGroups.set(key, group);
    }
    for (const item of data.quizzes) {
        const key = item.course_slug ?? "unassigned";
        const group = courseGroups.get(key) ?? {
            title: item.course_title ?? "Unassigned course",
            lessons: [],
            homeworks: [],
            quizzes: [],
        };
        group.quizzes.push(item);
        courseGroups.set(key, group);
    }

    const stats = [
        ["Unlocked lessons", data.summary.unlocked_lessons],
        ["Started lessons", data.summary.started_lessons],
        ["Completed lessons", data.summary.completed_lessons],
        ["Average progress", `${Number(data.summary.average_progress ?? 0)}%`],
        ["Homework submitted", data.summary.homework_submissions],
        ["Homework graded", data.summary.graded_homeworks],
        ["Quiz attempts", data.summary.quiz_attempts],
        ["Passed quizzes", data.summary.passed_quizzes],
    ];
    return (
        <div className="space-y-8">
            <section aria-label="Learning summary" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {stats.map(([label, value]) => (
                    <div key={label} className="rounded-2xl border border-white/10 bg-[#0b1020] p-5">
                        <p className="text-xs text-white/40">{label}</p>
                        <p className="mt-2 text-2xl font-semibold">{value}</p>
                    </div>
                ))}
            </section>

            {[...courseGroups.entries()].map(([courseKey, group]) => (
                <section key={courseKey} className="space-y-8 rounded-3xl border border-white/10 bg-white/[0.015] p-5 sm:p-7">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.18em] text-[#00E5FF]">COURSE</p>
                        <h2 className="mt-2 text-2xl font-semibold">{group.title}</h2>
                    </div>

            <section id={`lessons-${courseKey}`} className="scroll-mt-24">
                <h2 className="text-xl font-semibold">Lesson access & progress</h2>
                <p className="mt-2 text-sm text-white/40">Current access and recorded watch activity for each lesson.</p>
                {!group.lessons.length ? <Empty text="No lesson activity available." /> : (
                    <div className="mt-4 overflow-x-auto rounded-3xl border border-white/10 bg-[#0b1020]">
                        <table className="w-full min-w-[850px] text-left text-sm">
                            <thead className="border-b border-white/10 text-xs uppercase text-white/40">
                                <tr>{["Lesson", "Access", "Progress", "Watched", "Homework", "Quizzes"].map(label => <th key={label} scope="col" className="px-5 py-4">{label}</th>)}</tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {group.lessons.map(lesson => {
                                    const progress = Math.min(100, Math.max(0, Number(lesson.progress_percent) || 0));
                                    const seconds = Math.max(0, Number(lesson.watched_seconds) || 0);
                                    return (
                                        <tr key={lesson.id}>
                                            <td className="px-5 py-5">
                                                <p className="font-medium">{lesson.title}</p>
                                                {lesson.description && <p className="mt-1 max-w-sm text-xs text-white/40">{lesson.description}</p>}
                                            </td>
                                            <td className="px-5 py-5"><span className={lesson.has_access ? "text-[#C6FF00]" : "text-white/40"}>{lesson.has_access ? (lesson.is_free ? "Unlocked · Free" : "Unlocked") : "Locked"}</span></td>
                                            <td className="min-w-40 px-5 py-5">
                                                <p className="text-white/65">{Math.round(progress)}%</p>
                                                <div role="progressbar" aria-label={`${lesson.title} progress`} aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                                                    <div className="h-full bg-[#00E5FF]" style={{ width: `${progress}%` }} />
                                                </div>
                                            </td>
                                            <td className="whitespace-nowrap px-5 py-5 text-white/60">{Math.floor(seconds / 60)}m {Math.floor(seconds % 60)}s</td>
                                            <td className="px-5 py-5 text-white/60">
                                                <p>{lesson.homework_submissions} submitted</p>
                                                {lesson.best_homework_score != null && <p className="mt-1 text-xs text-[#A99AFF]">Best score: {Number(lesson.best_homework_score)}</p>}
                                            </td>
                                            <td className="px-5 py-5 text-white/60">
                                                <p>{lesson.quiz_attempts} attempts</p>
                                                {lesson.best_quiz_percentage != null && <p className="mt-1 text-xs text-[#C6FF00]">Best: {Number(lesson.best_quiz_percentage)}%</p>}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            <section id={`homework-${courseKey}`} className="scroll-mt-24">
                <h2 className="text-xl font-semibold">Homework <span className="text-sm font-normal text-white/40">({group.homeworks.length})</span></h2>
                {!group.homeworks.length ? <Empty text="No homework submissions yet." /> : (
                    <div className="mt-4 space-y-3">
                        {group.homeworks.map(item => (
                            <article key={item.submission_id} className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#0b1020] p-5 sm:flex-row">
                                <div><h3 className="font-medium">{item.title}</h3><p className="mt-1 text-sm text-white/40">{item.lesson_title}</p><p className="mt-2 text-xs text-white/35">{displayDate(item.submitted_at)}</p></div>
                                <div className="sm:text-right">
                                    <p className="text-sm capitalize text-[#00E5FF]">{statusLabel(item.status)}</p>
                                    <p className="mt-1 text-sm text-white/60">{item.status === "graded" ? scoreLabel(item.score, item.max_score) : "Final grade pending"}</p>
                                    {["submitted", "graded"].includes(item.status) && <Link href={`/admin/grading/${item.submission_id}`} className="mt-2 inline-block text-sm text-[#A99AFF] hover:underline">{item.status === "graded" ? "Review submission" : "Grade submission"} →</Link>}
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>

            <section id={`quizzes-${courseKey}`} className="scroll-mt-24">
                <h2 className="text-xl font-semibold">Quiz results <span className="text-sm font-normal text-white/40">({group.quizzes.length})</span></h2>
                {!group.quizzes.length ? <Empty text="No quiz attempts yet." /> : (
                    <div className="mt-4 space-y-3">
                        {group.quizzes.map(item => (
                            <article key={item.attempt_id} className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#0b1020] p-5 sm:flex-row">
                                <div><h3 className="font-medium">{item.title}</h3><p className="mt-1 text-sm text-white/40">{item.lesson_title || "General quiz"} · Attempt {item.attempt_number}</p><p className="mt-2 text-xs text-white/35">{displayDate(item.submitted_at)}</p></div>
                                <div className="sm:text-right">
                                    <p className="text-sm capitalize text-[#00E5FF]">{statusLabel(item.status)}</p>
                                    <p className="mt-1 text-sm text-white/60">{item.status === "graded" ? scoreLabel(item.score, item.max_score) : "Final grade pending"}</p>
                                    {item.status === "graded" && <p className="mt-1 text-sm text-[#C6FF00]">{item.percentage != null ? `${Number(item.percentage)}% · ` : ""}{item.passed == null ? "Graded" : item.passed ? "Passed" : "Not passed"}</p>}
                                    {["submitted", "graded"].includes(item.status) && <Link href={`/admin/grading/quizzes/${item.attempt_id}`} className="mt-2 inline-block text-sm text-[#A99AFF] hover:underline">{item.status === "graded" ? "Review attempt" : "Grade attempt"} →</Link>}
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>
                </section>
            ))}
        </div>
    );
}

function Empty({ text }: { text: string }) {
    return <p className="mt-4 rounded-2xl border border-dashed border-white/10 p-7 text-sm text-white/40">{text}</p>;
}
