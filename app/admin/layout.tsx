import { redirect } from "next/navigation";
import BrandLogo from "@/components/BrandLogo";
import Link from "next/link";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import LogoutButton from "@/components/LogoutButton";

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
          <nav className="hidden items-center gap-6 md:flex">
            <Link href="/admin" className="text-sm font-medium text-slate-600 hover:text-brand-600">Tests</Link>
            <Link href="/admin/inquiries" className="text-sm font-medium text-slate-600 hover:text-brand-600">Inquiries</Link>
            <Link href="/admin/blog" className="text-sm font-medium text-slate-600 hover:text-brand-600">Blog</Link>
            <Link href="/admin/resources" className="text-sm font-medium text-slate-600 hover:text-brand-600">Resource (Website)</Link>
            <Link href="/admin/student-resources" className="text-sm font-medium text-slate-600 hover:text-brand-600">Resources (Students)</Link>
            <Link href="/admin/grant-subscription" className="text-sm font-medium text-slate-600 hover:text-brand-600">Grant Plan</Link>
            <Link href="/admin/results" className="text-sm font-medium text-slate-600 hover:text-brand-600">Results</Link>
            <Link href="/admin/settings" className="text-sm font-medium text-slate-600 hover:text-brand-600">Settings</Link>
            <Link href="/dashboard" className="text-sm font-medium text-slate-600 hover:text-brand-600">Student View</Link>
          </nav>
          <LogoutButton />
        </div>
      </header>
      <main className="container-page py-8">{children}</main>
    </div>
  );
}
