import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import PublishToggle from "@/components/admin/PublishToggle";

export default async function AdminHomePage() {
  const supabase = createClient();

  const { data: tests } = await supabase
    .from("tests")
    .select("*, questions(count)")
    .order("created_at", { ascending: false });

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Sabhi Tests</h1>
        <Link href="/admin/tests/new" className="btn-primary">
          + Naya Test Banaiye
        </Link>
      </div>

      <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Plan</th>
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
                  {test.exam_type === "fcard" ? "F-Card Only" : test.exam_type === "gcard" ? "G-Card Only" : "Dono"}
                </td>
                <td className="px-4 py-3 text-slate-600">{test.questions?.[0]?.count ?? 0}</td>
                <td className="px-4 py-3 text-slate-600">{test.duration_minutes} min</td>
                <td className="px-4 py-3">
                  <PublishToggle testId={test.id} isPublished={test.is_published} />
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/admin/tests/${test.id}/questions`}
                    className="font-medium text-brand-600 hover:underline"
                  >
                    Sawaal Jodiye →
                  </Link>
                </td>
              </tr>
            ))}
            {(!tests || tests.length === 0) && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                  Abhi koi test nahi hai. &quot;Naya Test Banaiye&quot; dabaiye.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
