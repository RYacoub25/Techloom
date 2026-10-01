import { createClient } from "@/lib/supabase/server";
import ManualAccessManager from "./manual-access-manager";

export const instant = false;

export default async function AdminAccessPage() {
    const supabase = await createClient();

    const [
        studentsResult,
        lessonsResult,
        purchasesResult,
        ordersResult,
    ] = await Promise.all([
        supabase
            .from("profiles")
            .select(`
        id,
        full_name,
        school_name,
        phone
      `)
            .eq("role", "student")
            .order("full_name"),

        supabase
            .from("lessons")
            .select(`
        id,
        title,
        lesson_number,
        price_piasters,
        is_free,
        is_published
      `)
            .order("unit_number", { ascending: true, nullsFirst: false })
            .order("lesson_number", { ascending: true }),

        supabase
            .from("purchases")
            .select(`
        id,
        student_id,
        lesson_id,
        order_id,
        amount_piasters,
        purchased_at
      `)
            .order("purchased_at", {
                ascending: false,
            }),

        supabase
            .from("orders")
            .select(`
        id,
        payment_provider,
        payment_method,
        payment_note,
        status
      `),
    ]);

    const firstError =
        studentsResult.error ??
        lessonsResult.error ??
        purchasesResult.error ??
        ordersResult.error;

    if (firstError) {
        console.error("Could not load payment and access data:", firstError);
    }

    const students =
        studentsResult.data ?? [];

    const lessons =
        lessonsResult.data ?? [];

    const purchases =
        purchasesResult.data ?? [];

    const orders =
        ordersResult.data ?? [];

    const orderMap = new Map(
        orders.map((order) => [
            order.id,
            order,
        ])
    );

    const manualAccess = purchases
        .map((purchase) => {
            const order = purchase.order_id
                ? orderMap.get(purchase.order_id)
                : null;

            if (
                !order ||
                order.payment_provider !== "manual"
            ) {
                return null;
            }

            const student = students.find(
                (item) =>
                    item.id === purchase.student_id
            );

            const lesson = lessons.find(
                (item) =>
                    item.id === purchase.lesson_id
            );

            if (!student || !lesson) {
                return null;
            }

            return {
                purchaseId: purchase.id,
                studentName:
                    student.full_name ??
                    "Unnamed student",
                schoolName:
                    student.school_name,
                lessonTitle: lesson.title,
                lessonNumber:
                    lesson.lesson_number,
                amountPiasters:
                    purchase.amount_piasters,
                paymentMethod:
                    order.payment_method,
                paymentNote:
                    order.payment_note,
                purchasedAt:
                    purchase.purchased_at,
            };
        })
        .filter(
            (
                item
            ): item is NonNullable<
                typeof item
            > => Boolean(item)
        );

    return (
        <main className="mx-auto max-w-7xl px-6 py-14">
            <div>
                <p className="text-sm font-semibold tracking-[0.2em] text-[#00E5FF]">
                    ACCESS MANAGEMENT
                </p>

                <h1 className="mt-3 text-4xl font-semibold">
                    Payments & Access
                </h1>

                <p className="mt-3 max-w-2xl leading-7 text-white/40">
                    Record manual payments and unlock
                    individual lessons for students.
                </p>
            </div>

            {firstError ? (
                <div role="alert" className="mt-10 rounded-2xl border border-red-400/20 bg-red-400/10 p-5 text-sm text-red-200">
                    Could not load payment and access records. Refresh the page and try again.
                </div>
            ) : (
                <ManualAccessManager
                    students={students}
                    lessons={lessons}
                    manualAccess={manualAccess}
                />
            )}
        </main>
    );
}