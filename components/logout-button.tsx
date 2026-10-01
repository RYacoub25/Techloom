"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function LogoutButton() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogout() {
    setLoading(true);
    setError("");

    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Logout failed:", error.message);
      setError("Could not sign out. Please try again.");
      setLoading(false);
      return;
    }

    router.push("/auth/login");
    router.refresh();
  }

  return (
    <div className="flex items-center gap-3">
      {error && (
        <p role="alert" className="max-w-48 text-xs text-red-300">
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={handleLogout}
        disabled={loading}
        className="min-h-11 rounded-xl border border-white/10 px-4 py-2 text-sm text-white/60 transition hover:border-[#00E5FF]/40 hover:text-[#00E5FF] disabled:opacity-50"
      >
        {loading ? "Signing out..." : "Sign out"}
      </button>
    </div>
  );
}