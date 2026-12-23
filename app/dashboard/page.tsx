import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "@/components/LogoutButton";
import { PLANS } from "@/lib/plans";

export default async function DashboardPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user!.id)
    .single();

  const { data: activeSubs } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("user_id", user!.id)
    .eq("status", "active")
    .gt("expires_at", new Date().toISOString())
    .order("expires_at", { ascending: false });

  const hasAccess = (activeSubs?.length || 0) > 0;
  // which exam types the student currently has paid access to
  const allowedExamTypes = new Set(
    (activeSubs || []).map((s) => PLANS[s.plan_type as keyof typeof PLANS]?.examType).filter(Boolean)
  );
  const latestExpiry = activeSubs?.[0]?.expires_at;

  const { data: allTests } = hasAccess
    ? await supabase
        .from("tests")
        .select("*")
        .eq("is_published", true)
        .order("display_order", { ascending: true })
    : { data: [] };

  // only show tests that match a plan the student has bought ('both' is always visible)
  const tests = (allTests || []).filter(
    (t) => t.exam_type === "both" || allowedExamTypes.has(t.exam_type)
  );

  const { data: attempts } = await supabase
    .from("test_attempts")
    .select("test_id, score, submitted_at")
    .eq("user_id", user!.id)
    .not("submitted_at", "is", null);

  const bestAttemptByTest = new Map<string, any>();
  (attempts || []).forEach((a) => {
    const existing = bestAttemptByTest.get(a.test_id);
    if (!existing || (a.score ?? 0) > (existing.score ?? 0)) {
      bestAttemptByTest.set(a.test_id, a);
    }
  });

  return (
    <>
      <Navbar />
      <main className="container-page py-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Namaste, {profile?.full_name || "Student"} 👋
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {hasAccess
                ? `Aapka plan (${(activeSubs || []).map((s) => s.plan_name).join(", ")}) ${new Date(latestExpiry).toLocaleDateString("en-IN")} tak active hai.`
                : "Abhi aapka koi active plan nahi hai."}
            </p>
          </div>
          <LogoutButton />
        </div>

        {!hasAccess && (
          <div className="card mt-6 flex flex-col items-start gap-4 border-amber-200 bg-amber-50 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-semibold text-amber-900">Koi Plan Activate Kijiye</h3>
              <p className="mt-1 text-sm text-amber-800">
                F-Card Pro Batch ya G-Card Fast-Track lekar sabhi tests khol dijiye.
              </p>
            </div>
            <Link href="/#pricing" className="btn-primary whitespace-nowrap">
              Plans Dekhein
            </Link>
          </div>
        )}

        <div className="mt-8">
          <h2 className="text-lg font-semibold text-slate-900">Aapke Tests</h2>

          {!hasAccess ? (
            <p className="mt-3 text-sm text-slate-500">
              Plan activate karne ke baad yahan sabhi tests dikhenge.
            </p>
          ) : tests.length > 0 ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {tests.map((test) => {
                const bestAttempt = bestAttemptByTest.get(test.id);
                return (
                  <div key={test.id} className="card p-5">
                    <span className="inline-flex rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700">
                      {test.category === "combined"
                        ? "Combined Mock"
                        : test.category === "previous_year"
                        ? "Previous Year"
                        : "Sectional"}
                    </span>
                    <h3 className="mt-3 font-semibold text-slate-900">{test.title}</h3>
                    <p className="mt-1 text-sm text-slate-500">
                      {test.total_questions} questions • {test.duration_minutes} minutes
                    </p>
                    {bestAttempt && (
                      <p className="mt-2 text-xs font-medium text-green-700">
                        Best Score: {bestAttempt.score}%
                      </p>
                    )}
                    <Link
                      href={`/test/${test.id}`}
                      className="btn-primary mt-4 w-full"
                    >
                      {bestAttempt ? "Dobara Dein" : "Test Shuru Karein"}
                    </Link>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="mt-3 text-sm text-slate-500">
              Abhi koi test upload nahi hua hai. Jald hi tests aa jayenge.
            </p>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
