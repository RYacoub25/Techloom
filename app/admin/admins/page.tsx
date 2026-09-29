import {
    createClient,
} from "@/lib/supabase/server";

import AdminManager from "./admin-manager";
import { redirect } from "next/navigation";


export const instant = false;


export default async function AdminsPage() {

    const supabase =
        await createClient();

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect("/auth/login");
    }

    const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

    if (profile?.role !== "admin") {
        redirect("/programming");
    }


    const {
        data: admins,
        error,
    } =
        await supabase.rpc(
            "get_admin_users"
        );


    return (
        <div className="mx-auto max-w-7xl space-y-8 px-5 py-8 sm:px-6 sm:py-10">

            <div>
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#7A5CFF]">
                    Access management
                </p>

                <h1 className="mt-2 text-3xl font-semibold text-white">
                    Administrators
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-white/45">
                    Manage administrator access for existing Techloom accounts.
                </p>
            </div>


            {error ? (
                <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-200">
                    Could not load administrators.
                </div>
            ) : (
                <AdminManager
                    currentUserId={user.id}
                    initialAdmins={
                        admins ?? []
                    }
                />
            )}

        </div>
    );
}