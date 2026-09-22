import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { LoginForm } from "@/components/login-form";

export const instant = false;

export default async function LoginPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Nobody is logged in
  if (!user) {
    return <LoginForm />;
  }

  // Already logged in: determine where they belong
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, onboarding_completed")
    .eq("id", user.id)
    .single();

  if (profile?.role === "admin") {
    redirect("/admin");
  }

  if (profile?.onboarding_completed) {
    redirect("/programming");
  }

  redirect("/auth/onboarding");
}