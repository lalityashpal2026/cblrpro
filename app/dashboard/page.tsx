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

          {tests.length > 0 ? (
            <div className="mt-4 space-y-10">
              {(
                [
                  { key: "sectional", label: "Sectional Tests" },
                  { key: "combined", label: "Full Length Mock Tests" },
                  { key: "previous_year", label: "Previous Year Questions" },
                ] as const
              ).map(({ key, label }) => {
                const group = tests.filter((t) => (t.category || "sectional") === key);
                if (group.length === 0) return null;
                return (
                  <div key={key}>
                    <h3 className="flex items-center gap-2 text-base font-semibold text-slate-800">
                      {label}
                      <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
                        {group.length}
                      </span>
                    </h3>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {group.map((test) => {
                        const bestAttempt = bestAttemptByTest.get(test.id);
                        return (
                          <div key={test.id} className="card p-5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="inline-flex rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700">
                                {test.category === "combined"
                                  ? "Combined Mock"
                                  : test.category === "previous_year"
                                  ? "Previous Year"
                                  : "Sectional"}
                              </span>
                              {test.is_free && (
                                <span className="inline-flex rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">
                                  Free
                                </span>
                              )}
                            </div>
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
                              {bestAttempt ? "Retake Test" : "Start Test"}
                            </Link>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : !hasAccess ? (
            <p className="mt-3 text-sm text-slate-500">
              Once you activate a plan, all tests will show up here.
            </p>
          ) : (
            <p className="mt-3 text-sm text-slate-500">
              No tests have been uploaded yet. New tests are coming soon.
            </p>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
