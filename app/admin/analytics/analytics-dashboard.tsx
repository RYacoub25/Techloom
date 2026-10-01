"use client";

import {
    type ComponentProps,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

import {
    useSearchParams,
    useRouter,
} from "next/navigation";

import {
    createClient,
} from "@/lib/supabase/client";

import OverviewAnalytics
    from "./overview-analytics";

import LessonAnalytics
    from "./lesson-analytics";

import PaymentAnalytics
    from "./payment-analytics";

type Tab =
    | "overview"
    | "lessons"
    | "payments";

type PaymentFilters = {
    lesson: string;
    status: string;
    method: string;
};


type LessonOption = {
    id: string;
    title: string;
    description: string | null;
    lesson_number: number | null;
    unit_number: number | null;
    unit_title: string | null;
    course_id?: string | null;
    course_title?: string | null;
    course_slug?: string | null;
};

function isTab(
    value: string | null
): value is Tab {
    return (
        value === "overview" ||
        value === "lessons" ||
        value === "payments"
    );
}

function isRecord(
    value: unknown
): value is Record<string, unknown> {
    return Boolean(
        value &&
        typeof value === "object" &&
        !Array.isArray(value)
    );
}

function isLessonAnalyticsData(
    value: unknown
): value is ComponentProps<typeof LessonAnalytics>["data"] {
    if (!isRecord(value)) {
        return false;
    }

    const lesson =
        value.lesson;

    const stats =
        value.stats;

    return (
        isRecord(lesson) &&
        typeof lesson.id === "string" &&
        typeof lesson.title === "string" &&
        isRecord(stats) &&
        Array.isArray(value.students)
    );
}

function isPaymentAnalyticsData(
    value: unknown
): value is ComponentProps<typeof PaymentAnalytics>["data"] {
    if (!isRecord(value)) {
        return false;
    }

    const summary =
        value.summary;

    return (
        isRecord(summary) &&
        Array.isArray(value.transactions) &&
        Array.isArray(value.lessons)
    );
}

export default function AnalyticsDashboard({
    initialOverview,
    lessons,
    initialError,
}: {
    initialOverview: ComponentProps<typeof OverviewAnalytics>["data"];
    lessons: LessonOption[];
    initialError: string | null;
}) {

    const supabase =
        useMemo(
            () => createClient(),
            []
        );

    const router =
        useRouter();

    const searchParams =
        useSearchParams();

    const lessonRequestId =
        useRef(0);


    const [
        activeTab,
        setActiveTab,
    ] = useState<Tab>(
        () => {
            const tab =
                searchParams.get(
                    "tab"
                );

            return isTab(tab)
                ? tab
                : "overview";
        }
    );


    const [
        selectedLessonId,
        setSelectedLessonId,
    ] = useState(
        () => {
            const requestedLesson =
                searchParams.get(
                    "lesson"
                );

            return requestedLesson &&
                lessons.some(
                    (lesson) =>
                        lesson.id ===
                        requestedLesson
                )
                ? requestedLesson
                : lessons[0]?.id ??
                    "";
        }
    );

    const courseOptions =
        useMemo(
            () =>
                Array.from(
                    new Map(
                        lessons
                            .filter(
                                (lesson) =>
                                    lesson.course_id &&
                                    lesson.course_title
                            )
                            .map(
                                (lesson) => [
                                    lesson.course_id,
                                    {
                                        id: lesson.course_id as string,
                                        title: lesson.course_title as string,
                                    },
                                ]
                            )
                    ).values()
                ).sort(
                    (a, b) =>
                        a.title.localeCompare(b.title)
                ),
            [lessons]
        );

    const requestedCourse =
        searchParams.get("course");

    const selectedCourseId =
        requestedCourse &&
        courseOptions.some(
            (course) =>
                course.id === requestedCourse
        )
            ? requestedCourse
            : "all";

    const filteredLessons =
        selectedCourseId === "all"
            ? lessons
            : lessons.filter(
                (lesson) =>
                    lesson.course_id ===
                    selectedCourseId
            );


    const [
        lessonData,
        setLessonData,
    ] = useState<ComponentProps<typeof LessonAnalytics>["data"]>(
        null
    );


    const [
        lessonLoading,
        setLessonLoading,
    ] = useState(false);


    const [
        lessonError,
        setLessonError,
    ] = useState<
        string | null
    >(null);

    const [
        paymentData,
        setPaymentData,
    ] = useState<ComponentProps<typeof PaymentAnalytics>["data"]>(
        null
    );


    const [
        paymentLoading,
        setPaymentLoading,
    ] = useState(false);


    const [
        paymentError,
        setPaymentError,
    ] = useState<
        string | null
    >(null);

    const paymentFilters: PaymentFilters = {
    lesson:
        searchParams.get(
            "paymentLesson"
        ) ??
        "all",
    status:
        searchParams.get(
            "paymentStatus"
        ) ??
        "all",
    method:
        searchParams.get(
            "paymentMethod"
        ) ??
        "all",
    };

    const updateAnalyticsUrl =
    useCallback(
        (
            tab: Tab,
            lessonId = selectedLessonId
        ) => {
            const params =
                new URLSearchParams(
                    searchParams.toString()
                );

            params.set(
                "tab",
                tab
            );

            if (
                tab === "lessons" &&
                lessonId
            ) {
                params.set(
                    "lesson",
                    lessonId
                );
            } else {
                params.delete(
                    "lesson"
                );
            }

            if (
                tab !== "payments"
            ) {
                params.delete(
                    "paymentLesson"
                );
                params.delete(
                    "paymentStatus"
                );
                params.delete(
                    "paymentMethod"
                );
            }

            router.replace(
                `/admin/analytics?${params.toString()}`,
                {
                    scroll: false,
                }
            );
        },
        [
            router,
            searchParams,
            selectedLessonId,
        ]
    );

    const updateCourseFilter =
        useCallback(
            (courseId: string) => {
                const nextLesson =
                    courseId === "all"
                        ? lessons[0]?.id ?? ""
                        : lessons.find(
                            (lesson) =>
                                lesson.course_id ===
                                courseId
                        )?.id ?? "";

                setSelectedLessonId(nextLesson);
                setLessonData(null);

                const params =
                    new URLSearchParams(
                        searchParams.toString()
                    );

                params.set("tab", "lessons");

                if (courseId === "all") {
                    params.delete("course");
                } else {
                    params.set("course", courseId);
                }

                if (nextLesson) {
                    params.set("lesson", nextLesson);
                } else {
                    params.delete("lesson");
                }

                router.replace(
                    `/admin/analytics?${params.toString()}`,
                    { scroll: false }
                );
            },
            [lessons, router, searchParams]
        );

    const updatePaymentUrl =
        useCallback(
            (
                filters: PaymentFilters
            ) => {
                const params =
                    new URLSearchParams(
                        searchParams.toString()
                    );

                params.set(
                    "tab",
                    "payments"
                );
                params.delete(
                    "lesson"
                );

                for (
                    const [
                        key,
                        value,
                    ] of [
                        ["paymentLesson", filters.lesson],
                        ["paymentStatus", filters.status],
                        ["paymentMethod", filters.method],
                    ]
                ) {
                    if (
                        value &&
                        value !== "all"
                    ) {
                        params.set(
                            key,
                            value
                        );
                    } else {
                        params.delete(
                            key
                        );
                    }
                }

                router.replace(
                    `/admin/analytics?${params.toString()}`,
                    {
                        scroll: false,
                    }
                );
            },
            [
                router,
                searchParams,
            ]
        );

    const loadLessonAnalytics =
    useCallback(
        async (
            lessonId: string
        ) => {
            const requestId =
                lessonRequestId.current +
                1;

            lessonRequestId.current =
                requestId;

            setSelectedLessonId(
                lessonId
            );

            updateAnalyticsUrl(
                "lessons",
                lessonId
            );

            setLessonError(
                null
            );

            if (!lessonId) {
                setLessonData(
                    null
                );

                return;
            }

            setLessonLoading(
                true
            );

            const {
                data,
                error,
            } = await supabase.rpc(
                "get_admin_lesson_analytics",
                {
                    p_lesson_id:
                        lessonId,
                }
            );

            if (error) {
                if (
                    requestId !==
                    lessonRequestId.current
                ) {
                    return;
                }

                console.error(
                    "Lesson analytics error:",
                    error
                );

                setLessonError(
                    error.message
                );

                setLessonLoading(
                    false
                );

                return;
            }

            if (
                requestId !==
                lessonRequestId.current
            ) {
                return;
            }

            if (!isLessonAnalyticsData(data)) {
                setLessonError(
                    "Lesson analytics returned an unexpected response."
                );
                setLessonLoading(
                    false
                );
                return;
            }

            setLessonData(
                data
            );

            setLessonLoading(
                false
            );
        },
        [
            supabase,
            updateAnalyticsUrl,
        ]
    );

    async function loadPaymentAnalytics() {

        if (
            paymentData ||
            paymentLoading
        ) {
            return;
        }


        setPaymentLoading(
            true
        );

        setPaymentError(
            null
        );


        const {
            data,
            error,
        } = await supabase.rpc(
            "get_admin_payment_analytics"
        );


        if (error) {

            console.error(
                "Payment analytics error:",
                error
            );


            setPaymentError(
                error.message
            );

            setPaymentLoading(
                false
            );

            return;

        }


        if (!isPaymentAnalyticsData(data)) {
            setPaymentError(
                "Payment analytics returned an unexpected response."
            );
            setPaymentLoading(
                false
            );
            return;
        }

        setPaymentData(
            data
        );

        setPaymentLoading(
            false
        );

    }

    function openLessons() {

        setActiveTab(
            "lessons"
        );

        updateAnalyticsUrl(
            "lessons"
        );

    }

    useEffect(() => {
        if (
            activeTab === "lessons" &&
            selectedLessonId &&
            !lessonData &&
            !lessonLoading
        ) {
            void loadLessonAnalytics(
                selectedLessonId
            );
        }
    }, [
        activeTab,
        selectedLessonId,
        lessonData,
        lessonLoading,
        loadLessonAnalytics,
    ]);


    return (
        <main className="mx-auto max-w-7xl px-5 py-10 sm:px-6 sm:py-14">

            {/* HEADER */}

            <div>

                <p className="text-xs font-semibold tracking-[0.2em] text-[#7A5CFF]">
                    ANALYTICS
                </p>


                <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">
                    Course insights
                </h1>


                <p className="mt-3 max-w-2xl text-sm leading-6 text-white/40">
                    Understand student activity,
                    lesson performance, homework,
                    quizzes and course progress.
                </p>

            </div>


            {/* TABS */}

            <div
                role="tablist"
                aria-label="Analytics views"
                className="mt-8 flex flex-wrap gap-2 rounded-2xl border border-white/[0.07] bg-[#0b1020] p-2"
            >

                <TabButton
                    id="analytics-tab-overview"
                    controls="analytics-panel-overview"
                    active={
                        activeTab ===
                        "overview"
                    }
                    onClick={() =>
                        (() => {
                            setActiveTab("overview");
                            updateAnalyticsUrl("overview");
                        })()
                    }
                >
                    Overview
                </TabButton>


                <TabButton
                    id="analytics-tab-lessons"
                    controls="analytics-panel-lessons"
                    active={
                        activeTab ===
                        "lessons"
                    }
                    onClick={
                        openLessons
                    }
                >
                    Lessons
                </TabButton>
                <TabButton
                    id="analytics-tab-payments"
                    controls="analytics-panel-payments"
                    active={
                        activeTab ===
                        "payments"
                    }
                    onClick={() => {

                        setActiveTab(
                            "payments"
                        );

                        updateAnalyticsUrl(
                            "payments"
                        );

                        void loadPaymentAnalytics();

                    }}
                >
                    Payments & Access
                </TabButton>
            </div>


            {/* CONTENT */}

            <div className="mt-8">

                {initialError && (
                    <div
                        role="alert"
                        className="mb-6 rounded-[24px] border border-red-400/20 bg-red-400/[0.05] p-5 text-sm text-red-300"
                    >
                        Analytics data could not be loaded completely:{" "}
                        {initialError}
                    </div>
                )}

                {activeTab ===
                    "overview" && (

                        <div
                            id="analytics-panel-overview"
                            role="tabpanel"
                            aria-labelledby="analytics-tab-overview"
                            tabIndex={0}
                        >
                            <OverviewAnalytics
                                data={
                                    initialOverview
                                }
                                onRetry={() =>
                                    router.refresh()
                                }
                            />
                        </div>

                    )}


                {activeTab ===
                    "lessons" && (

                        <div
                            id="analytics-panel-lessons"
                            role="tabpanel"
                            aria-labelledby="analytics-tab-lessons"
                            tabIndex={0}
                        >
                            <LessonAnalytics
                                lessons={
                                    filteredLessons
                                }
                                selectedLessonId={
                                    selectedLessonId
                                }
                                data={
                                    lessonData
                                }
                                loading={
                                    lessonLoading
                                }
                                error={
                                    lessonError
                                }
                                onRetry={() =>
                                    void loadLessonAnalytics(
                                        selectedLessonId
                                    )
                                }
                                onLessonChange={
                                    loadLessonAnalytics
                                }
                                courseOptions={
                                    courseOptions
                                }
                                selectedCourseId={
                                    selectedCourseId
                                }
                                onCourseChange={
                                    updateCourseFilter
                                }
                            />
                        </div>

                    )}


                {activeTab ===
                    "payments" && (

                        <div
                            id="analytics-panel-payments"
                            role="tabpanel"
                            aria-labelledby="analytics-tab-payments"
                            tabIndex={0}
                        >
                            <PaymentAnalytics
                                data={
                                    paymentData
                                }
                                loading={
                                    paymentLoading
                                }
                                error={
                                    paymentError
                                }
                                onRetry={() =>
                                    void loadPaymentAnalytics()
                                }
                                initialFilters={
                                    paymentFilters
                                }
                                onFiltersChange={
                                    updatePaymentUrl
                                }
                            />
                        </div>

                    )}

            </div>

        </main>
    );
}


function TabButton({
    active,
    id,
    controls,
    onClick,
    children,
}: {
    active: boolean;
    id: string;
    controls: string;
    onClick: () => void;
    children: React.ReactNode;
}) {

    return (
        <button
            type="button"
            id={id}
            role="tab"
            aria-controls={controls}
            aria-selected={active}
            onClick={
                onClick
            }
            className={`rounded-xl px-5 py-2.5 text-sm font-medium transition ${active
                ? "bg-white text-[#050914]"
                : "text-white/40 hover:bg-white/[0.04] hover:text-white"
                }`}
        >
            {children}
        </button>
    );
}