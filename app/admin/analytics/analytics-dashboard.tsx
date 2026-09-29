"use client";

import {
    type ComponentProps,
    useMemo,
    useState,
} from "react";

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


type LessonOption = {
    id: string;
    title: string;
    description: string | null;
    lesson_number: number | null;
    unit_number: number | null;
    unit_title: string | null;
};

export default function AnalyticsDashboard({
    initialOverview,
    lessons,
}: {
    initialOverview: ComponentProps<typeof OverviewAnalytics>["data"];
    lessons: LessonOption[];
}) {

    const supabase =
        useMemo(
            () => createClient(),
            []
        );


    const [
        activeTab,
        setActiveTab,
    ] = useState<Tab>(
        "overview"
    );


    const [
        selectedLessonId,
        setSelectedLessonId,
    ] = useState(
        lessons[0]?.id ??
        ""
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

    async function loadLessonAnalytics(
        lessonId: string
    ) {

        setSelectedLessonId(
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


        setLessonData(
            data
        );

        setLessonLoading(
            false
        );

    }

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


        if (
            !lessonData &&
            selectedLessonId
        ) {

            void loadLessonAnalytics(
                selectedLessonId
            );

        }

    }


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

            <div className="mt-8 flex flex-wrap gap-2 rounded-2xl border border-white/[0.07] bg-[#0b1020] p-2">

                <TabButton
                    active={
                        activeTab ===
                        "overview"
                    }
                    onClick={() =>
                        setActiveTab(
                            "overview"
                        )
                    }
                >
                    Overview
                </TabButton>


                <TabButton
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
                    active={
                        activeTab ===
                        "payments"
                    }
                    onClick={() => {

                        setActiveTab(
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

                {activeTab ===
                    "overview" && (

                        <OverviewAnalytics
                            data={
                                initialOverview
                            }
                        />

                    )}


                {activeTab ===
                    "lessons" && (

                        <LessonAnalytics
                            lessons={
                                lessons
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
                            onLessonChange={
                                loadLessonAnalytics
                            }
                        />

                    )}


                {activeTab ===
                    "payments" && (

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
                        />

                    )}

            </div>

        </main>
    );
}


function TabButton({
    active,
    onClick,
    children,
}: {
    active: boolean;
    onClick: () => void;
    children: React.ReactNode;
}) {

    return (
        <button
            type="button"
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