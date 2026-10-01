import {
    createClient,
} from "@/lib/supabase/server";

import type {
    ComponentProps,
} from "react";

import AnalyticsDashboard
    from "./analytics-dashboard";

import OverviewAnalytics
    from "./overview-analytics";


export const instant = false;

function isRecord(
    value: unknown
): value is Record<string, unknown> {
    return Boolean(
        value &&
        typeof value === "object" &&
        !Array.isArray(value)
    );
}

function toFiniteNumber(
    value: unknown
): number | null {
    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return null;
    }

    const number =
        typeof value === "number"
            ? value
            : Number(value);

    return Number.isFinite(number)
        ? number
        : null;
}

function normalizeOverviewData(
    value: unknown
): ComponentProps<typeof OverviewAnalytics>["data"] {
    if (!isRecord(value)) {
        return null;
    }

    const keys = [
        "total_students",
        "active_students",
        "published_lessons",
        "average_progress",
        "completed_lessons",
        "homework_submissions",
        "quiz_attempts",
        "pending_grading",
    ] as const;

    const numbers = keys.map(
        (key) =>
            toFiniteNumber(
                value[key]
            )
    );

    if (
        numbers.some(
            (number) =>
                number === null
        )
    ) {
        return null;
    }

    return Object.fromEntries(
        keys.map(
            (key, index) => [
                key,
                numbers[index],
            ]
        )
    ) as ComponentProps<typeof OverviewAnalytics>["data"];
}

function areLessonOptions(
    value: unknown
): value is ComponentProps<typeof AnalyticsDashboard>["lessons"] {
    return Array.isArray(value) &&
        value.every(
            (lesson) =>
                isRecord(lesson) &&
                typeof lesson.id === "string" &&
                typeof lesson.title === "string"
        );
}

function normalizeLessonOptions(
    value: unknown
): ComponentProps<typeof AnalyticsDashboard>["lessons"] {
    if (!areLessonOptions(value)) {
        return [];
    }

    return value.map((lesson) => {
        const rawCourse =
            (lesson as typeof lesson & {
                courses?: {
                    title?: unknown;
                    slug?: unknown;
                } | null;
            }).courses;

        return {
            ...lesson,
            course_id:
                typeof lesson.course_id === "string"
                    ? lesson.course_id
                    : null,
            course_title:
                rawCourse &&
                typeof rawCourse.title === "string"
                    ? rawCourse.title
                    : null,
            course_slug:
                rawCourse &&
                typeof rawCourse.slug === "string"
                    ? rawCourse.slug
                    : null,
        };
    });
}


export default async function AnalyticsPage() {
    const supabase =
        await createClient();


    const [
        overviewResponse,
        lessonsResponse,
    ] = await Promise.all([

        supabase.rpc(
            "get_admin_analytics_overview"
        ),

        supabase
            .from("lessons")
            .select(`
        id,
        title,
        description,
        lesson_number,
        unit_number,
        unit_title,
        course_id,
        courses (
          title,
          slug
        )
      `)
            .eq(
                "is_published",
                true
            )
            .order(
                "unit_number",
                {
                    ascending: true,
                }
            )
            .order(
                "lesson_number",
                {
                    ascending: true,
                }
            ),

    ]);


    const queryErrors = [
        overviewResponse.error,
        lessonsResponse.error,
    ].filter(
        (
            error
        ): error is NonNullable<typeof overviewResponse.error> =>
            Boolean(error)
    );

    const normalizedOverview =
        overviewResponse.error
            ? null
            : normalizeOverviewData(
                overviewResponse.data
            );

    const invalidOverview =
        !overviewResponse.error &&
        normalizedOverview === null;

    const invalidLessons =
        !lessonsResponse.error &&
        !areLessonOptions(
            lessonsResponse.data
        );

    const normalizedLessons =
        lessonsResponse.error
            ? []
            : normalizeLessonOptions(
                lessonsResponse.data
            );

    const validationErrors = [
        invalidOverview
            ? "Overview analytics returned an unexpected response."
            : null,
        invalidLessons
            ? "Published lessons returned an unexpected response."
            : null,
    ].filter(
        (
            message
        ): message is string =>
            Boolean(message)
    );

    if (
        queryErrors.length > 0 ||
        validationErrors.length > 0
    ) {
        console.error(
            "Analytics page query errors:",
            [
                ...queryErrors.map(
                (error) => ({
                    code: error.code,
                    message: error.message,
                    details: error.details,
                    hint: error.hint,
                })
                ),
                ...validationErrors.map(
                    (message) => ({
                        message,
                    })
                ),
            ]
        );
    }


    return (
        <AnalyticsDashboard
            initialOverview={
                normalizedOverview
            }
            lessons={
                normalizedLessons
            }
            initialError={
                queryErrors.length > 0 ||
                validationErrors.length > 0
                    ? [
                        ...queryErrors.map(
                            (error) =>
                                error.message
                        ),
                        ...validationErrors,
                    ].join(" ")
                    : null
            }
        />
    );
}