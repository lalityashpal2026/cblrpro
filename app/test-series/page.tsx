import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CheckoutButton from "@/components/CheckoutButton";
import { createClient } from "@/lib/supabase/server";

export default async function TestSeriesPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let profile = null;
  let hasActiveAccess = false;

  if (user) {
    const { data: profileData } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();
    profile = profileData;

    const { data: activeSub } = await supabase
      .from("subscriptions")
      .select("*")
      .eq("user_id", user.id)
      .eq("status", "active")
      .gt("expires_at", new Date().toISOString())
      .maybeSingle();

    hasActiveAccess = !!activeSub;
  }

  return (
    <>
      <Navbar />
      <main className="container-page py-16">
        <div className="mx-auto max-w-md">
          <div className="card border-2 border-brand-600 p-8 text-center">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-brand-600">
              CBLR Test Series
            </h3>
            <div className="mt-4 flex items-baseline justify-center gap-1">
              <span className="text-5xl font-extrabold text-slate-900">₹1,000</span>
              <span className="text-slate-500">/ 1 year</span>
            </div>
            <ul className="mt-6 space-y-3 text-left text-sm text-slate-600">
              {[
                "Sabhi sectional tests",
                "Combined full-length mocks",
                "Previous year question papers",
                "1 saal ki poori validity",
                "Unlimited re-attempts",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-0.5 text-green-600">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8">
              {!user ? (
                <Link href="/login?redirect=/test-series" className="btn-primary w-full py-3.5 text-base">
                  Login Karke Aage Badhein
                </Link>
              ) : hasActiveAccess ? (
                <Link href="/dashboard" className="btn-primary w-full py-3.5 text-base">
                  Aapka Plan Active Hai — Dashboard Jaayein
                </Link>
              ) : (
                <CheckoutButton studentName={profile?.full_name} studentEmail={user.email} />
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
