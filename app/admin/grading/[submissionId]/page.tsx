import {
    notFound,
} from "next/navigation";

import { createClient } from "@/lib/supabase/server";

import GradingForm from "./grading-form";

export const instant = false;

export default async function GradeSubmissionPage({
    params,
}: {
    params: Promise<{
        submissionId: string;
    }>;
}) {
    const { submissionId } =
        await params;

    const supabase =
        await createClient();


    const {
        data,
        error,
    } = await supabase.rpc(
        "get_submission_for_grading",
        {
            p_submission_id:
                submissionId,
        }
    );


    if (error) {
        console.error(
            "Could not load submission:",
            error
        );

        throw new Error(
            "Unable to load this submission for grading right now."
        );
    }

    if (!data) {
        notFound();
    }


    return (
        <main className="mx-auto max-w-6xl px-6 py-14">

            <p className="text-sm font-semibold tracking-[0.2em] text-[#7A5CFF]">
                GRADING
            </p>

            <h1 className="mt-3 text-4xl font-semibold">
                {data.student.full_name}
            </h1>

            <p className="mt-2 text-white/40">
                {data.lesson.title}
                {data.lesson.description
                    ? ` • ${data.lesson.description}`
                    : ""}
            </p>

            <p className="mt-1 text-sm text-[#A99AFF]">
                {data.homework.title}
            </p>


            <GradingForm
                gradingData={data}
            />

        </main>
    );
}