import { createClient, createAdminClient } from "@/lib/supabase/server";

// Lists every test a student has submitted, newest first — name, email,
// which test, score and when. Read-only summary for the admin; the
// per-question breakdown stays on the student's own result page.
export default async function AdminResultsPage({
  searchParams,
}: {
  searchParams?: { q?: string };
}) {
  const supabase = createClient();
  const q = (searchParams?.q || "").trim().toLowerCase();

  const { data: attempts } = await supabase
    .from("test_attempts")
    .select(
      "id, user_id, submitted_at, score, total_questions, correct_count, wrong_count, unattempted_count, tests(title, category, exam_type), profiles(full_name)"
    )
    .not("submitted_at", "is", null)
    .order("submitted_at", { ascending: false })
    .limit(300);

  // profiles has no email column — it only lives in auth.users, so resolve
  // it via the GoTrue admin API and merge it in here.
  const admin = createAdminClient();
  const { data: usersPage } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  const emailById = new Map((usersPage?.users || []).map((u) => [u.id, u.email || ""]));

  const rows = (attempts || []).map((a: any) => ({
    ...a,
    email: emailById.get(a.user_id) || "",
    testTitle: a.tests?.title || "Untitled Test",
  }));

  const filtered = q
    ? rows.filter(
        (r) =>
          r.profiles?.full_name?.toLowerCase().includes(q) ||
          r.email.toLowerCase().includes(q) ||
          r.testTitle.toLowerCase().includes(q)
      )
    : rows;

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Student Test Results</h1>
      <p className="mt-1 text-sm text-slate-500">
        Every submitted test attempt, most recent first (last 300). Search by student name, email or test name.
      </p>

      <form className="mt-4" method="get">
        <input
          type="text"
          name="q"
          defaultValue={searchParams?.q || ""}
          placeholder="Search name, email or test..."
          className="input-field max-w-sm"
        />
      </form>

      <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Student</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Test</th>
              <th className="px-4 py-3">Score</th>
              <th className="px-4 py-3">Correct / Wrong / Skipped</th>
              <th className="px-4 py-3">Submitted</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((r: any) => (
              <tr key={r.id}>
                <td className="px-4 py-3 font-medium text-slate-900">{r.profiles?.full_name || "—"}</td>
                <td className="px-4 py-3 text-slate-600">{r.email || "—"}</td>
                <td className="px-4 py-3 text-slate-600">{r.testTitle}</td>
                <td className="px-4 py-3 font-semibold text-slate-900">{r.score}%</td>
                <td className="px-4 py-3 text-slate-600">
                  <span className="text-green-700">{r.correct_count}</span>
                  {" / "}
                  <span className="text-red-600">{r.wrong_count}</span>
                  {" / "}
                  <span className="text-slate-500">{r.unattempted_count}</span>
                </td>
                <td className="px-4 py-3 text-slate-500">
                  {r.submitted_at ? new Date(r.submitted_at).toLocaleString("en-IN") : "—"}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                  No test attempts found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
