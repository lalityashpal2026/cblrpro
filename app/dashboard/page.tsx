import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "@/components/LogoutButton";
import { PLANS } from "@/lib/plans";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams?: { payment?: string };
}) {
  const paymentSuccess = searchParams?.payment === "success";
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

  // Always fetch published tests - free tests must show up even for students
  // with no active plan at all.
  const { data: allTests } = await supabase
    .from("tests")
    .select("*")
    .eq("is_published", true)
    .order("display_order", { ascending: true });

  // Free tests are visible to every signed-up student. Paid tests only show
  // once the student has an active plan that matches ('both' = either paid plan).
  const tests = (allTests || []).filter((t) => {
    if (t.is_free) return true;
    if (!hasAccess) return false;
    return t.exam_type === "both" || allowedExamTypes.has(t.exam_type);
  });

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

  // number of student-only documents available (shown on the Resources card)
  const { count: studentResourceCount } = await supabase
    .from("resources")
    .select("id", { count: "exact", head: true })
    .eq("is_published", true)
    .eq("audience", "students");

  return (
    <>
      <Navbar />
      <main className="container-page py-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Welcome, {profile?.full_name || "Student"} 👋
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {hasAccess
                ? `Your plan (${(activeSubs || []).map((s) => s.plan_name).join(", ")}) is active until ${new Date(latestExpiry).toLocaleDateString("en-IN")}.`
                : "You don't have an active plan right now."}
            </p>
          </div>
          <LogoutButton />
        </div>

        {paymentSuccess && hasAccess && (
          <div className="card mt-6 flex items-center gap-3 border-green-200 bg-green-50 p-5">
            <span className="text-2xl">🎉</span>
            <div>
              <h3 className="font-semibold text-green-900">Thank you for buying — your plan is now active!</h3>
              <p className="mt-0.5 text-sm text-green-800">
                All tests for your plan are unlocked below. All the best for your preparation!
              </p>
            </div>
          </div>
        )}

        {!hasAccess && (
          <div className="card mt-6 flex flex-col items-start gap-4 border-amber-200 bg-amber-50 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-semibold text-amber-900">Activate A Plan</h3>
              <p className="mt-1 text-sm text-amber-800">
                Get F-Card Pro Batch or G-Card Fast-Track to unlock all tests.
              </p>
            </div>
            <Link href="/#pricing" className="btn-primary whitespace-nowrap">
              View Plans
            </Link>
          </div>
        )}

        <div className="mt-8">
          <h2 className="text-lg font-semibold text-slate-900">Your Tests</h2>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {(
              [
                { key: "sectional", label: "Sectional Tests", desc: "Topic-wise practice tests" },
                { key: "combined", label: "Full Length Mock Tests", desc: "Complete 150-question mocks" },
                { key: "previous_year", label: "Previous Year Questions", desc: "Actual past CBLR papers" },
              ] as const
            ).map(({ key, label, desc }) => {
              const count = tests.filter((t) => (t.category || "sectional") === key).length;
              return (
                <Link
                  key={key}
                  href={`/dashboard/${key}`}
                  className="card flex flex-col gap-1 p-6 transition hover:border-brand-300 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-slate-900">{label}</h3>
                    <span className="inline-flex rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700">
                      {count}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500">{desc}</p>
                  <span className="mt-3 text-sm font-medium text-brand-600">
                    {count > 0 ? "View tests →" : "Coming soon"}
                  </span>
                </Link>
              );
            })}
          </div>

          {tests.length === 0 && !hasAccess && (
            <p className="mt-4 text-sm text-slate-500">
              Once you activate a plan, all tests will show up here.
            </p>
          )}
        </div>

        <div className="mt-8">
          <Link
            href="/dashboard/resources"
            className="card flex flex-col gap-1 border-l-4 border-l-brand-500 p-6 transition hover:border-brand-300 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">📚 Resources</h3>
              <span className="inline-flex rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700">
                {studentResourceCount ?? 0}
              </span>
            </div>
            <p className="text-sm text-slate-500">
              Study material, notes and documents shared by Aspire Academy for students.
            </p>
            <span className="mt-3 text-sm font-medium text-brand-600">
              {(studentResourceCount ?? 0) > 0 ? "View resources →" : "Coming soon"}
            </span>
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
