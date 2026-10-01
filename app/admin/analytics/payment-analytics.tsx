"use client";

import {
    useEffect,
    useMemo,
    useState,
} from "react";


type PaymentSummary = {
    revenue_piasters: number;

    paid_orders: number;
    pending_orders: number;
    refunded_orders: number;

    manual_grants: number;
    complimentary_grants: number;

    students_with_access: number;
    total_access_grants: number;
};


type Transaction = {
    id: string;

    student_id: string | null;
    student_name: string | null;
    student_phone: string | null;

    lesson_id: string | null;
    lesson_title: string | null;
    lesson_description: string | null;

    amount_piasters: number;

    status:
    | "pending"
    | "paid"
    | "failed"
    | "refunded";

    payment_provider: string | null;
    payment_method: string | null;
    payment_note: string | null;

    created_at: string;
};


type LessonPaymentRow = {
    id: string;

    title: string;
    description: string | null;

    unit_number: number | null;
    lesson_number: number | null;

    price_piasters: number;

    access_count: number;
    paid_orders: number;
    revenue_piasters: number;
};


type PaymentAnalyticsData = {
    summary: PaymentSummary;
    transactions: Transaction[];
    lessons: LessonPaymentRow[];
};

type PaymentFilters = {
    lesson: string;
    status: string;
    method: string;
};

const paymentStatuses = [
    "paid",
    "pending",
    "failed",
    "refunded",
];


export default function PaymentAnalytics({
    data,
    loading,
    error,
    onRetry,
    initialFilters,
    onFiltersChange,
}: {
    data: PaymentAnalyticsData | null;
    loading: boolean;
    error: string | null;
    onRetry: () => void;
    initialFilters: PaymentFilters;
    onFiltersChange: (filters: PaymentFilters) => void;
}) {

    const [
        selectedLesson,
        setSelectedLesson,
    ] = useState(
        initialFilters.lesson
    );


    const [
        selectedStatus,
        setSelectedStatus,
    ] = useState(
        initialFilters.status
    );


    const [
        selectedMethod,
        setSelectedMethod,
    ] = useState(
        initialFilters.method
    );

    function changeFilters(
        next: Partial<PaymentFilters>
    ) {
        const filters = {
            lesson:
                next.lesson ??
                selectedLesson,
            status:
                next.status ??
                selectedStatus,
            method:
                next.method ??
                selectedMethod,
        };

        setSelectedLesson(
            filters.lesson
        );
        setSelectedStatus(
            filters.status
        );
        setSelectedMethod(
            filters.method
        );
        onFiltersChange(
            filters
        );
    }

    const activeFilterCount = [
        selectedLesson,
        selectedStatus,
        selectedMethod,
    ].filter(
        (value) =>
            value !== "all"
    ).length;

    const selectedLessonTitle =
        data?.lessons.find(
            (lesson) =>
                lesson.id ===
                selectedLesson
        )?.title;


    const paymentMethods =
        useMemo(
            () => {

                if (!data) {
                    return [];
                }


                return [
                    ...new Set(
                        data.transactions
                            .map(
                                (transaction) =>
                                    transaction.payment_method ??
                                    transaction.payment_provider
                            )
                            .filter(
                                (
                                    value
                                ): value is string =>
                                    Boolean(value)
                            )
                    ),
                ].sort();

            },
            [
                data,
            ]
        );

    useEffect(() => {
        if (!data) {
            return;
        }

        const validLesson =
            selectedLesson === "all" ||
            data.lessons.some(
                (lesson) =>
                    lesson.id ===
                    selectedLesson
            );
        const validStatus =
            selectedStatus === "all" ||
            paymentStatuses.includes(
                selectedStatus
            );
        const validMethod =
            selectedMethod === "all" ||
            paymentMethods.includes(
                selectedMethod
            );

        if (
            validLesson &&
            validStatus &&
            validMethod
        ) {
            return;
        }

        const normalizedFilters = {
            lesson: validLesson
                ? selectedLesson
                : "all",
            status: validStatus
                ? selectedStatus
                : "all",
            method: validMethod
                ? selectedMethod
                : "all",
        };

        setSelectedLesson(
            normalizedFilters.lesson
        );
        setSelectedStatus(
            normalizedFilters.status
        );
        setSelectedMethod(
            normalizedFilters.method
        );
        onFiltersChange(
            normalizedFilters
        );
    }, [
        data,
        onFiltersChange,
        paymentMethods,
        selectedLesson,
        selectedMethod,
        selectedStatus,
    ]);


    const filteredTransactions =
        useMemo(
            () => {

                if (!data) {
                    return [];
                }


                return data.transactions.filter(
                    (transaction) => {

                        const method =
                            transaction.payment_method ??
                            transaction.payment_provider ??
                            "";


                        const lessonMatches =
                            selectedLesson ===
                            "all" ||
                            transaction.lesson_id ===
                            selectedLesson;


                        const statusMatches =
                            selectedStatus ===
                            "all" ||
                            transaction.status ===
                            selectedStatus;


                        const methodMatches =
                            selectedMethod ===
                            "all" ||
                            method ===
                            selectedMethod;


                        return (
                            lessonMatches &&
                            statusMatches &&
                            methodMatches
                        );

                    }
                );

            },
            [
                data,
                selectedLesson,
                selectedStatus,
                selectedMethod,
            ]
        );


    if (loading) {

        return (
            <div className="rounded-[28px] border border-white/10 bg-[#0b1020] p-12 text-center">

                <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-white/10 border-t-[#00E5FF]" />

                <p className="mt-4 text-sm text-white/35">
                    Loading payments and access...
                </p>

            </div>
        );

    }


    if (error) {

        return (
            <div
                role="alert"
                className="rounded-[24px] border border-red-400/20 bg-red-400/[0.05] p-5 text-sm text-red-300"
            >
                <p>{error}</p>
                <button
                    type="button"
                    onClick={onRetry}
                    className="mt-4 min-h-10 rounded-xl border border-red-300/30 px-4 text-sm font-semibold text-red-100 transition hover:bg-red-300/10"
                >
                    Try again
                </button>
            </div>
        );

    }


    if (!data) {

        return (
            <div className="rounded-[28px] border border-dashed border-white/10 p-12 text-center text-sm text-white/35">
                Payment analytics could not be loaded.
            </div>
        );

    }


    return (
        <div>

            {/* =========================================
          HEADER
      ========================================= */}

            <div>

                <p className="text-xs font-semibold tracking-[0.18em] text-[#C6FF00]">
                    PAYMENTS & ACCESS
                </p>


                <h2 className="mt-2 text-2xl font-semibold">
                    Sales and lesson access
                </h2>


                <p className="mt-2 max-w-2xl text-sm leading-6 text-white/35">
                    See paid orders, manual access,
                    complimentary grants and revenue
                    across all lessons.
                </p>

            </div>


            {/* =========================================
          SUMMARY
      ========================================= */}

            <section className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

                <StatCard
                    label="Revenue"
                    value={
                        formatMoney(
                            data.summary.revenue_piasters
                        )
                    }
                    accent
                />


                <StatCard
                    label="Paid orders"
                    value={
                        data.summary.paid_orders
                    }
                />


                <StatCard
                    label="Students with access"
                    value={
                        data.summary.students_with_access
                    }
                />


                <StatCard
                    label="Total access grants"
                    value={
                        data.summary.total_access_grants
                    }
                />


                <StatCard
                    label="Manual grants"
                    value={
                        data.summary.manual_grants
                    }
                />


                <StatCard
                    label="Complimentary"
                    value={
                        data.summary.complimentary_grants
                    }
                />


                <StatCard
                    label="Pending orders"
                    value={
                        data.summary.pending_orders
                    }
                />


                <StatCard
                    label="Refunded"
                    value={
                        data.summary.refunded_orders
                    }
                />

            </section>


            {/* =========================================
          LESSON PERFORMANCE
      ========================================= */}

            <section className="mt-12">

                <p className="text-xs font-semibold tracking-[0.18em] text-[#7A5CFF]">
                    LESSON SALES
                </p>


                <h3 className="mt-2 text-xl font-semibold">
                    Performance by lesson
                </h3>


                {data.lessons.length > 0 ? (
                    <div className="mt-5 overflow-x-auto rounded-[26px] border border-white/10 bg-[#0b1020]">

                    <table className="w-full min-w-[850px]">

                        <thead>

                            <tr className="border-b border-white/[0.07] text-left text-[10px] font-semibold uppercase tracking-wider text-white/25">

                                <th className="px-5 py-4">
                                    Lesson
                                </th>

                                <th className="px-5 py-4">
                                    Price
                                </th>

                                <th className="px-5 py-4">
                                    Access
                                </th>

                                <th className="px-5 py-4">
                                    Paid
                                </th>

                                <th className="px-5 py-4">
                                    Revenue
                                </th>

                            </tr>

                        </thead>


                        <tbody>

                            {data.lessons.map(
                                (lesson) => (

                                    <tr
                                        key={
                                            lesson.id
                                        }
                                        className="border-b border-white/[0.05] last:border-0"
                                    >

                                        <td className="px-5 py-5">

                                            <p className="font-medium">
                                                {lesson.title}
                                            </p>


                                            {lesson.description && (

                                                <p className="mt-1 max-w-[360px] truncate text-xs text-white/25">
                                                    {lesson.description}
                                                </p>

                                            )}

                                        </td>


                                        <td className="px-5 py-5 text-sm text-white/55">
                                            {formatMoney(
                                                lesson.price_piasters
                                            )}
                                        </td>


                                        <td className="px-5 py-5 text-sm">
                                            {lesson.access_count}
                                        </td>


                                        <td className="px-5 py-5 text-sm">
                                            {lesson.paid_orders}
                                        </td>


                                        <td className="px-5 py-5 font-semibold text-[#C6FF00]">
                                            {formatMoney(
                                                lesson.revenue_piasters
                                            )}
                                        </td>

                                    </tr>

                                )
                            )}

                        </tbody>

                    </table>

                    </div>
                ) : (
                    <div className="mt-5 rounded-[26px] border border-dashed border-white/10 p-10 text-center text-sm text-white/35">
                        No lesson sales data is available yet.
                    </div>
                )}

            </section>


            {/* =========================================
          TRANSACTIONS
      ========================================= */}

            <section className="mt-12">

                <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">

                    <div>

                        <p className="text-xs font-semibold tracking-[0.18em] text-[#00E5FF]">
                            TRANSACTIONS
                        </p>


                        <h3 className="mt-2 text-xl font-semibold">
                            Recent activity
                        </h3>

                    </div>


                    {/* FILTERS */}

                    <div className="grid w-full gap-3 sm:grid-cols-3 lg:w-auto">

                        <select
                            value={
                                selectedLesson
                            }
                            onChange={(
                                event
                            ) =>
                                    changeFilters({
                                        lesson:
                                            event.target.value,
                                    })}
                            className="min-h-11 rounded-xl border border-white/10 bg-[#0b1020] px-3 text-sm text-white outline-none"
                        >

                            <option value="all">
                                All lessons
                            </option>


                            {data.lessons.map(
                                (lesson) => (

                                    <option
                                        key={
                                            lesson.id
                                        }
                                        value={
                                            lesson.id
                                        }
                                    >
                                        {lesson.title}
                                    </option>

                                )
                            )}

                        </select>


                        <select
                            value={
                                selectedMethod
                            }
                            onChange={(
                                event
                            ) =>
                                    changeFilters({
                                        method:
                                            event.target.value,
                                    })}
                            className="min-h-11 rounded-xl border border-white/10 bg-[#0b1020] px-3 text-sm text-white outline-none"
                        >

                            <option value="all">
                                All methods
                            </option>


                            {paymentMethods.map(
                                (method) => (

                                    <option
                                        key={
                                            method
                                        }
                                        value={
                                            method
                                        }
                                    >
                                        {formatMethod(
                                            method
                                        )}
                                    </option>

                                )
                            )}

                        </select>


                        <select
                            value={
                                selectedStatus
                            }
                            onChange={(
                                event
                            ) =>
                                    changeFilters({
                                        status:
                                            event.target.value,
                                    })}
                            className="min-h-11 rounded-xl border border-white/10 bg-[#0b1020] px-3 text-sm text-white outline-none"
                        >

                            <option value="all">
                                All statuses
                            </option>

                            {paymentStatuses.map(
                                (status) => (
                                    <option
                                        key={status}
                                        value={status}
                                    >
                                        {status
                                            .charAt(0)
                                            .toUpperCase() +
                                            status.slice(1)}
                                    </option>
                                )
                            )}

                        </select>

                    </div>

                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">

                    <span className="text-white/35">
                        Showing{" "}
                        <span className="font-semibold text-white/70">
                            {filteredTransactions.length}
                        </span>{" "}
                        of{" "}
                        <span className="font-semibold text-white/70">
                            {data.transactions.length}
                        </span>{" "}
                        transactions
                    </span>

                    {activeFilterCount > 0 && (
                        <>
                            <span className="text-white/20">·</span>
                            <span className="text-[#A99AFF]">
                                {activeFilterCount} filter
                                {activeFilterCount === 1 ? "" : "s"} active
                            </span>
                            <button
                                type="button"
                                onClick={() =>
                                    changeFilters({
                                        lesson: "all",
                                        status: "all",
                                        method: "all",
                                    })
                                }
                                className="min-h-8 rounded-lg border border-white/10 px-3 font-semibold text-white/65 transition hover:bg-white/5 hover:text-white"
                            >
                                Clear filters
                            </button>
                        </>
                    )}

                    {selectedLessonTitle && (
                        <span className="text-white/25">
                            Lesson: {selectedLessonTitle}
                        </span>
                    )}

                </div>


                <div className="mt-5 space-y-3">

                    {filteredTransactions.map(
                        (transaction) => {

                            const method =
                                transaction.payment_method ??
                                transaction.payment_provider ??
                                "Unknown";


                            return (
                                <div
                                    key={
                                        transaction.id
                                    }
                                    className="rounded-[22px] border border-white/10 bg-[#0b1020] p-5"
                                >

                                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

                                        <div className="min-w-0">

                                            <div className="flex flex-wrap items-center gap-3">

                                                <p className="font-medium">
                                                    {transaction.student_name ??
                                                        "Unnamed student"}
                                                </p>


                                                <StatusBadge
                                                    status={
                                                        transaction.status
                                                    }
                                                />

                                            </div>


                                            <p className="mt-1 text-xs text-white/30">
                                                {transaction.student_phone ??
                                                    "No phone"}
                                            </p>


                                            <p className="mt-4 text-sm text-white/65">
                                                {transaction.lesson_title ??
                                                    "Unknown lesson"}
                                            </p>


                                            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-white/30">

                                                <span>
                                                    {formatMethod(
                                                        method
                                                    )}
                                                </span>


                                                <span>
                                                    {new Date(
                                                        transaction.created_at
                                                    ).toLocaleString(
                                                        "en-EG"
                                                    )}
                                                </span>

                                            </div>


                                            {transaction.payment_note && (

                                                <p className="mt-3 max-w-2xl text-xs leading-5 text-white/25">
                                                    {transaction.payment_note}
                                                </p>

                                            )}

                                        </div>


                                        <div className="shrink-0 lg:text-right">

                                            {transaction.payment_method ===
                                                "complimentary" ? (

                                                <p className="font-semibold text-[#A99AFF]">
                                                    Complimentary
                                                </p>

                                            ) : (

                                                <p className="text-xl font-semibold text-[#C6FF00]">
                                                    {formatMoney(
                                                        transaction.amount_piasters
                                                    )}
                                                </p>

                                            )}

                                        </div>

                                    </div>

                                </div>
                            );

                        }
                    )}


                    {filteredTransactions.length ===
                        0 && (

                            <div className="rounded-[22px] border border-dashed border-white/10 p-10 text-center">

                                <p className="text-sm text-white/35">
                                    No transactions match these filters.
                                </p>

                            </div>

                        )}

                </div>

            </section>

        </div>
    );
}


function StatCard({
    label,
    value,
    accent = false,
}: {
    label: string;
    value: string | number;
    accent?: boolean;
}) {

    return (
        <div
            className={`rounded-[24px] border p-5 ${accent
                ? "border-[#C6FF00]/15 bg-[#C6FF00]/[0.03]"
                : "border-white/10 bg-[#0b1020]"
                }`}
        >

            <p className="text-xs text-white/30">
                {label}
            </p>


            <p
                className={`mt-3 text-2xl font-semibold ${accent
                    ? "text-[#C6FF00]"
                    : ""
                    }`}
            >
                {value}
            </p>

        </div>
    );
}


function StatusBadge({
    status,
}: {
    status: Transaction["status"];
}) {

    const classes = {

        paid:
            "border-[#C6FF00]/20 bg-[#C6FF00]/5 text-[#C6FF00]",

        pending:
            "border-amber-300/20 bg-amber-300/[0.05] text-amber-200",

        failed:
            "border-red-400/20 bg-red-400/[0.05] text-red-300",

        refunded:
            "border-[#A99AFF]/20 bg-[#7A5CFF]/5 text-[#A99AFF]",

    };


    return (
        <span
            className={`rounded-full border px-3 py-1 text-[10px] font-semibold uppercase ${classes[status]}`}
        >
            {status}
        </span>
    );
}


function formatMoney(
    piasters: number
) {

    return new Intl.NumberFormat(
        "en-EG",
        {
            style: "currency",
            currency: "EGP",
            maximumFractionDigits: 2,
        }
    ).format(
        Number(
            piasters ??
            0
        ) / 100
    );
}


function formatMethod(
    value: string
) {

    return value
        .replaceAll(
            "_",
            " "
        )
        .replace(
            /\b\w/g,
            (letter) =>
                letter.toUpperCase()
        );
}