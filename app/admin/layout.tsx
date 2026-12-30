import { redirect } from "next/navigation";
import BrandLogo from "@/components/BrandLogo";
import Link from "next/link";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import LogoutButton from "@/components/LogoutButton";
import AdminSectionTiles from "@/components/admin/AdminSectionTiles";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // Use the service-role client here so the admin check never depends on
  // RLS/cookie-session behavior — it reads is_admin directly, bypassing RLS.
  const adminDb = createAdminClient();
  const { data: profile, error: profileError } = await adminDb
    .from("profiles")
    .select("is_admin, full_name")
    .eq("id", user.id)
    .single();

  if (profileError) {
    console.error("Admin check failed:", profileError.message, "for user", user.id);
  }

  if (!profile?.is_admin) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="container-page flex h-16 items-center justify-between">
          <Link href="/admin" className="flex items-center gap-2">
            <BrandLogo size={36} />
            <span className="text-lg font-bold text-slate-900">Admin Dashboard</span>
          </Link>
          {/* Section links now live as cards on the admin home page body —
              top bar kept clean, just the logout button. */}
          <LogoutButton />
        </div>
      </header>
      <main className="container-page py-8">
        <AdminSectionTiles />
        {children}
      </main>
    </div>
  );
}
