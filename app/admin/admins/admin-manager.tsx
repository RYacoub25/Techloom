"use client";


import {
    FormEvent,
    useMemo,
    useTransition,
    useState,
} from "react";

import {
    useRouter,
} from "next/navigation";

import {
    createClient,
} from "@/lib/supabase/client";

import {
    formatEgyptPhone,
    normalizeEgyptPhone,
} from "@/lib/phone";


import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";

type AdminUser = {
    id: string;
    full_name:
    | string
    | null;
    phone:
    | string
    | null;
    contact_email:
    | string
    | null;
    created_at: string;
};


export default function AdminManager({
    initialAdmins,
    currentUserId,
}: {
    currentUserId: string;
    initialAdmins:
    AdminUser[];
}) {

    const router =
        useRouter();


    const supabase =
        useMemo(() => createClient(), []);


    const [
        phone,
        setPhone,
    ] =
        useState("");


    const [
        loading,
        setLoading,
    ] =
        useState(false);


    const [
        error,
        setError,
    ] =
        useState("");


    const [
        success,
        setSuccess,
    ] =
        useState("");



    const [pendingRemoval, setPendingRemoval] = useState<AdminUser | null>(null);
    const [removing, setRemoving] = useState(false);
    const [removalError, setRemovalError] = useState("");
    const [removalMessage, setRemovalMessage] = useState("");
    const [refreshing, startRefresh] = useTransition();
    const busy = loading || removing || refreshing;

    async function removeAdmin() {
        if (!pendingRemoval || busy) return;
        setRemoving(true);
        setRemovalError("");
        setRemovalMessage("");

        try {
            const { data, error: removeError } = await supabase.rpc("remove_admin_access", {
                p_user_id: pendingRemoval.id,
            });
            if (removeError) {
                const errorDetails = {
                    code: removeError.code ?? "",
                    message: removeError.message ?? "",
                    details: removeError.details ?? "",
                    hint: removeError.hint ?? "",
                };
                const errorText = Object.values(errorDetails).join(" ").toLowerCase();
                const migrationMissing = errorDetails.code === "PGRST202"
                    || errorDetails.code === "42883"
                    || errorText.includes("remove_admin_access")
                    || errorText.includes("schema cache")
                    || errorText.includes("function not found");

                console.error("Remove admin access error:", errorDetails);
                setRemovalError(
                    migrationMissing
                        ? "The administrator-removal database migration is not available yet. Apply 202609260002_remove_admin_access.sql, then refresh this page."
                        : removeError.code === "42501"
                        ? "Only an existing administrator can remove admin access."
                        : removeError.code === "23514"
                            ? "At least one administrator must remain."
                            : removeError.code === "22023"
                                ? "You cannot remove your own administrator access."
                                : removeError.code === "P0002"
                                    ? "This account no longer exists. Refresh the page."
                                    : "Could not remove admin access. Please try again."
                );
                return;
            }
            if (data?.status !== "removed" && data?.status !== "already_student") {
                setRemovalError("Could not confirm the change. Refresh the page and try again.");
                return;
            }
            setRemovalMessage(data.status === "already_student"
                ? "This account is already a student."
                : "Admin access removed. The account is now a student.");
            setPendingRemoval(null);
            startRefresh(() => router.refresh());
        } catch {
            setRemovalError("Could not reach the server. Please try again.");
        } finally {
            setRemoving(false);
        }
    }

    async function promoteAdmin(
        event:
            FormEvent<HTMLFormElement>
    ) {

        event.preventDefault();

        if (busy) {
            return;
        }

        setError("");
        setSuccess("");


        const normalized =
            normalizeEgyptPhone(
                phone
            );


        if (!normalized) {

            setError(
                "Enter a valid Egyptian mobile number."
            );

            return;
        }


        setLoading(true);


        try {
            const {
                data,
                error:
                promoteError,
            } =
                await supabase.rpc(
                    "promote_user_to_admin",
                    {
                        p_phone:
                            normalized,
                    }
                );


            if (promoteError) {

                setError(
                    promoteError.code === "42501"
                        ? "Only an existing administrator can manage administrators."
                        : promoteError.code === "P0002"
                            ? "No Techloom account was found with this mobile number. Ask the person to sign up first."
                            : promoteError.code === "22023"
                                ? "Enter a valid Egyptian mobile number."
                                : "Could not grant administrator access. Please try again."
                );

                return;
            }


            if (data?.status !== "already_admin" && data?.status !== "promoted") {
                setError("Could not confirm administrator access. Refresh the page and try again.");
                return;
            }

            if (
                data?.status ===
                "already_admin"
            ) {

                setSuccess(
                    "This account is already an administrator."
                );

            } else {

                setSuccess(
                    `${data?.full_name ?? "Account"} now has administrator access.`
                );

            }


            setPhone("");

            router.refresh();
        } catch {
            setError("Could not reach the server. Please try again.");
        } finally {
            setLoading(false);
        }
    }


    return (
        <div className="space-y-8">
            <Dialog open={pendingRemoval !== null} onOpenChange={(open) => {
                if (!open && !removing) setPendingRemoval(null);
            }}>
                <DialogContent className="rounded-3xl border-white/10 bg-[#0b1020] text-white" showCloseButton={!removing}>
                    <DialogHeader>
                        <DialogTitle>Remove admin access?</DialogTitle>
                        <DialogDescription className="mt-2 text-white/60">
                            {pendingRemoval?.full_name || "This account"}
                            {pendingRemoval?.phone ? ` (${formatEgyptPhone(pendingRemoval.phone)})` : ""}
                            {" will become a student. Their mobile login, password, purchases, and learning history will be kept."}
                        </DialogDescription>
                    </DialogHeader>
                    {removalError && <p role="alert" className="text-sm text-red-300">{removalError}</p>}
                    <DialogFooter>
                        <button type="button" disabled={removing} onClick={() => setPendingRemoval(null)}
                            className="min-h-11 rounded-xl border border-white/15 px-5 text-sm disabled:opacity-50">
                            Cancel
                        </button>
                        <button type="button" disabled={busy} onClick={() => void removeAdmin()}
                            className="min-h-11 rounded-xl bg-red-500 px-5 text-sm font-semibold text-white disabled:opacity-50">
                            {removing ? "Removing..." : "Remove admin"}
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>


            {/* ADD ADMIN */}

            <section className="rounded-3xl border border-white/10 bg-[#0b1020] p-6">

                <h2 className="text-xl font-semibold text-white">
                    Add administrator
                </h2>

                <p className="mt-2 text-sm leading-6 text-white/40">
                    The person must already have a Techloom account.
                </p>


                <form
                    onSubmit={
                        promoteAdmin
                    }
                    className="mt-6 max-w-xl"
                >

                    <label htmlFor="admin-phone" className="block text-sm text-white/65">
                        Mobile number
                    </label>


                    <div className="mt-2 flex">

                        <div className="flex min-h-12 items-center rounded-l-xl border border-r-0 border-white/10 bg-white/5 px-4 text-sm text-white/45">
                            🇪🇬 +2
                        </div>


                        <input
                            id="admin-phone"
                            type="tel"
                            autoComplete="tel"
                            required
                            disabled={busy}
                            value={
                                phone
                            }
                            onChange={
                                (
                                    event
                                ) =>
                                    setPhone(
                                        event
                                            .target
                                            .value
                                    )
                            }
                            inputMode="tel"
                            placeholder="01288226853"
                            className="min-h-12 min-w-0 flex-1 rounded-r-xl border border-white/10 bg-[#050914] px-4 text-sm text-white outline-none placeholder:text-white/15 focus:border-[#00E5FF]/50"
                        />

                    </div>


                    <p className="mt-2 text-xs text-white/25">
                        Enter the normal Egyptian number beginning with 01.
                    </p>


                    {error && (
                        <div role="alert" className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                            {error}
                        </div>
                    )}


                    {success && (
                        <div role="status" className="mt-4 rounded-xl border border-[#C6FF00]/20 bg-[#C6FF00]/5 px-4 py-3 text-sm text-[#C6FF00]">
                            {success}
                        </div>
                    )}


                    <button
                        type="submit"
                        disabled={
                            busy
                        }
                        className="mt-5 min-h-11 rounded-xl bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] px-6 text-sm font-semibold text-[#050914] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                    >

                        {loading
                            ? "Adding..."
                            : "Make Administrator"}

                    </button>

                </form>

            </section>


            {/* CURRENT ADMINS */}

            <section>

                <div className="mb-4">

                    <h2 className="text-xl font-semibold text-white">
                        Current administrators
                    </h2>
                    <p className="mt-2 text-xs text-white/40">Your own admin access is protected. At least one administrator must remain.</p>
                    {removalMessage && <p role="status" className="mt-3 text-sm text-[#C6FF00]">{removalMessage}</p>}

                    <p className="mt-1 text-sm text-white/35">
                        {initialAdmins.length} administrator
                        {initialAdmins.length === 1
                            ? ""
                            : "s"}
                    </p>

                </div>


                <div className="overflow-hidden rounded-2xl border border-white/10">

                    {initialAdmins.length === 0 ? (

                        <div className="bg-[#0b1020] p-6 text-sm text-white/40">
                            No administrators found.
                        </div>

                    ) : (

                        <div className="divide-y divide-white/10">

                            {initialAdmins.map(
                                (
                                    admin
                                ) => (

                                    <div
                                        key={
                                            admin.id
                                        }
                                        className="flex flex-col justify-between gap-4 bg-[#0b1020] p-5 sm:flex-row sm:items-center"
                                    >

                                        <div>

                                            <p className="font-medium text-white">
                                                {admin.full_name ??
                                                    "Unnamed administrator"}
                                            </p>


                                            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-white/35">

                                                {admin.phone && (
                                                    <span>
                                                        {formatEgyptPhone(
                                                            admin.phone
                                                        )}
                                                    </span>
                                                )}


                                                {admin.contact_email && (
                                                    <span>
                                                        {admin.contact_email}
                                                    </span>
                                                )}

                                            </div>

                                        </div>


                                        <div className="flex flex-wrap items-center gap-3">
                                            <span className="rounded-full border border-[#C6FF00]/20 bg-[#C6FF00]/5 px-3 py-1 text-xs font-medium text-[#C6FF00]">
                                                Admin
                                            </span>
                                            {admin.id === currentUserId ? (
                                                <span className="text-xs text-white/40">Your account</span>
                                            ) : (
                                                <button type="button" disabled={busy || initialAdmins.length <= 1}
                                                    onClick={() => {
                                                        setRemovalError("");
                                                        setRemovalMessage("");
                                                        setPendingRemoval(admin);
                                                    }}
                                                    aria-label={`Remove admin access for ${admin.full_name || admin.phone || "this account"}`}
                                                    className="min-h-11 rounded-xl border border-red-400/25 bg-red-400/5 px-4 text-sm text-red-300 hover:bg-red-400/10 disabled:cursor-not-allowed disabled:opacity-50">
                                                    Remove admin
                                                </button>
                                            )}
                                        </div>

                                    </div>

                                )
                            )}

                        </div>

                    )}

                </div>

            </section>

        </div>
    );
}