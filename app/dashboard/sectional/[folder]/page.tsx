import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { createClient } from "@/lib/supabase/server";
import { PLANS } from "@/lib/plans";
import { marksFor, totalMarksFor } from "@/lib/marks";

// Shows the tests inside one Sectional Tests folder (e.g. "Customs Act").
// Mirrors /dashboard/[category], but filtered down to a single folder.
export default async function SectionalFolderPage({
  params,
}: {
  params: { folder: string };
}) {
  const folder = decodeURIComponent(params.folder);
  if (!folder) notFound();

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
    .eq("category", "sectional")
    .order("display_order", { ascending: true });

  // Tests with no folder_name fall under "General" (see /dashboard/[category]).
  const testsInFolder = (allTests || []).filter((t) => (t.folder_name || "General") === folder);
  if (testsInFolder.length === 0) notFound();

  const tests = testsInFolder.filter((t) => {
    if (t.is_free) return true;
    if (!hasAccess) return false;
    return t.exam_type === "both" || allowedExamTypes.has(t.exam_type);
  });

  const { data: attempts } = await supabase
    .from("test_attempts")
    .select("id, test_id, score, correct_count, total_questions, submitted_at")
    .eq("user_id", user!.id)
    .not("submitted_at", "is", null);

  const bestAttemptByTest = new Map<string, any>();
  const lastAttemptByTest = new Map<string, any>();
  (attempts || []).forEach((a) => {
    const best = bestAttemptByTest.get(a.test_id);
    if (!best || (a.score ?? 0) > (best.score ?? 0)) {
      bestAttemptByTest.set(a.test_id, a);
    }
    const last = lastAttemptByTest.get(a.test_id);
    if (!last || new Date(a.submitted_at).getTime() > new Date(last.submitted_at).getTime()) {
      lastAttemptByTest.set(a.test_id, a);
    }
  });

  return (
    <>
      <Navbar />
      <main className="container-page py-10">
        <Link
          href="/dashboard/sectional"
          className="text-sm font-medium text-brand-600 hover:underline"
        >
          ← Back to Sectional Tests
        </Link>

        <h1 className="mt-3 text-2xl font-bold text-slate-900">📁 {folder}</h1>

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
              const lastAttempt = lastAttemptByTest.get(test.id);
              return (
                <div key={test.id} className="card p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700">
                      {folder}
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
                  {lastAttempt && (
                    <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
                      <div className="flex items-center justify-between gap-2">
                        <span>Previous attempt</span>
                        <span className="text-sm font-bold text-slate-900">
                          {marksFor(lastAttempt.correct_count)} / {totalMarksFor(lastAttempt.total_questions || test.total_questions)} marks
                        </span>
                      </div>
                      {bestAttempt && bestAttempt.id !== lastAttempt.id && (
                        <div className="mt-1 flex items-center justify-between gap-2">
                          <span>Best attempt</span>
                          <span className="font-semibold text-green-700">
                            {marksFor(bestAttempt.correct_count)} / {totalMarksFor(bestAttempt.total_questions || test.total_questions)} marks
                          </span>
                        </div>
                      )}
                      <Link
                        href={`/test/${test.id}/result/${lastAttempt.id}`}
                        className="mt-2 inline-block font-medium text-brand-600 hover:underline"
                      >
                        View previous result →
                      </Link>
                    </div>
                  )}
                  <Link href={`/test/${test.id}`} className="btn-primary mt-4 w-full">
                    {lastAttempt ? "Retake Test" : "Start Test"}
                  </Link>
                </div>
              );
            })}
          </div>
        ) : !hasAccess ? (
          <p className="mt-6 text-sm text-slate-500">
            Once you activate a plan, tests in this folder will show up here.
          </p>
        ) : (
          <p className="mt-6 text-sm text-slate-500">
            No tests have been added to this folder yet.
          </p>
        )}
      </main>
      <Footer />
    </>
  );
}
