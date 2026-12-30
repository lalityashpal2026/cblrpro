import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import PublishToggle from "@/components/admin/PublishToggle";
import FreeToggle from "@/components/admin/FreeToggle";
import DeleteTestButton from "@/components/admin/DeleteTestButton";

// One tile per admin section — lets the admin jump anywhere from the main
// page body, not just the top nav bar (handy on smaller screens / scroll).
const ADMIN_SECTIONS = [
  { href: "/admin", label: "Tests", emoji: "📝", desc: "Create tests, add questions, publish" },
  { href: "/admin/results", label: "Results", emoji: "📊", desc: "Every student's test scores" },
  { href: "/admin/grant-subscription", label: "Grant Plan", emoji: "🎁", desc: "Manually activate a plan by email" },
  { href: "/admin/inquiries", label: "Inquiries", emoji: "📞", desc: "Counselling call requests" },
  { href: "/admin/blog", label: "Blog", emoji: "✍️", desc: "Write & manage blog posts" },
  { href: "/admin/resources", label: "Resources (Website)", emoji: "🌐", desc: "Public resource links" },
  { href: "/admin/student-resources", label: "Resources (Students)", emoji: "🎓", desc: "Resources for logged-in students" },
  { href: "/admin/settings", label: "Settings", emoji: "⚙️", desc: "Prices, plan duration, site info" },
  { href: "/dashboard", label: "Student View", emoji: "👀", desc: "See the site as a student sees it" },
];

function AdminSectionTiles() {
  return (
    <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {ADMIN_SECTIONS.map((s) => (
        <Link
          key={s.href}
          href={s.href}
          className="card flex flex-col gap-1 p-4 transition hover:border-brand-400 hover:shadow-md"
        >
          <span className="text-2xl">{s.emoji}</span>
          <span className="font-semibold text-slate-900">{s.label}</span>
          <span className="text-xs text-slate-500">{s.desc}</span>
        </Link>
      ))}
    </div>
  );
}

export default async function AdminHomePage() {
  const supabase = createClient();

  const { data: tests } = await supabase
    .from("tests")
    .select("*, questions(count)")
    .order("created_at", { ascending: false });

  return (
    <div>
      <AdminSectionTiles />

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">All Tests</h1>
        <Link href="/admin/tests/new" className="btn-primary">
          + Create New Test
        </Link>
      </div>

      <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Folder</th>
              <th className="px-4 py-3">Plan</th>
              <th className="px-4 py-3">Free?</th>
              <th className="px-4 py-3">Questions</th>
              <th className="px-4 py-3">Duration</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tests?.map((test: any) => (
              <tr key={test.id}>
                <td className="px-4 py-3 font-medium text-slate-900">{test.title}</td>
                <td className="px-4 py-3 capitalize text-slate-600">{test.category}</td>
                <td className="px-4 py-3 text-slate-600">
                  {test.category === "sectional" ? test.folder_name || "—" : "—"}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {test.exam_type === "fcard" ? "F-Card Only" : test.exam_type === "gcard" ? "G-Card Only" : "Both"}
                </td>
                <td className="px-4 py-3">
                  <FreeToggle testId={test.id} isFree={!!test.is_free} />
                </td>
                <td className="px-4 py-3 text-slate-600">{test.questions?.[0]?.count ?? 0}</td>
                <td className="px-4 py-3 text-slate-600">{test.duration_minutes} min</td>
                <td className="px-4 py-3">
                  <PublishToggle testId={test.id} isPublished={test.is_published} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-4">
                    <Link
                      href={`/admin/tests/${test.id}/questions`}
                      className="font-medium text-brand-600 hover:underline"
                    >
                      Add Questions →
                    </Link>
                    <DeleteTestButton testId={test.id} testTitle={test.title} />
                  </div>
                </td>
              </tr>
            ))}
            {(!tests || tests.length === 0) && (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-slate-400">
                  No tests yet. Click &quot;Create New Test&quot; above.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
