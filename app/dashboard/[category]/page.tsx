import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { createClient } from "@/lib/supabase/server";
import { PLANS } from "@/lib/plans";

const CATEGORY_LABELS: Record<string, string> = {
  sectional: "Sectional Tests",
  combined: "Full Length Mock Tests",
  previous_year: "Previous Year Questions",
};

export default async function DashboardCategoryPage({
  params,
}: {
  params: { category: string };
}) {
  const { category } = params;
  if (!CATEGORY_LABELS[category]) notFound();

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: activeSubs } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("user_id", user!.id)
    .eq("status", "active")
    .gt("expires_at", new Date().toISOString())
    .order("expires_at", { ascending: false });

  const hasAccess = (activeSubs?.length || 0) > 0;
  const allowedExamTypes = new Set(
    (activeSubs || []).map((s) => PLANS[s.plan_type as keyof typeof PLANS]?.examType).filter(Boolean)
  );

  const { data: allTests } = await supabase
    .from("tests")
    .select("*")
    .eq("is_published", true)
    .eq("category", category)
    .order("display_order", { ascending: true });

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
        <Link href="/dashboard" className="text-sm font-medium text-brand-600 hover:underline">
          ← Back to Dashboard
        </Link>

        <h1 className="mt-3 text-2xl font-bold text-slate-900">{CATEGORY_LABELS[category]}</h1>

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

        {tests.length > 0 ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tests.map((test) => {
              const bestAttempt = bestAttemptByTest.get(test.id);
              return (
                <div key={test.id} className="card p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700">
                      {CATEGORY_LABELS[category]}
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
                  <Link href={`/test/${test.id}`} className="btn-primary mt-4 w-full">
                    {bestAttempt ? "Retake Test" : "Start Test"}
                  </Link>
                </div>
              );
            })}
          </div>
        ) : !hasAccess ? (
          <p className="mt-6 text-sm text-slate-500">
            Once you activate a plan, tests in this section will show up here.
          </p>
        ) : (
          <p className="mt-6 text-sm text-slate-500">
            No tests have been added to this section yet. New tests are coming soon.
          </p>
        )}
      </main>
      <Footer />
    </>
  );
}
