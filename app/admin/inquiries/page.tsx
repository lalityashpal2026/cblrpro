import { createClient } from "@/lib/supabase/server";

export default async function AdminInquiriesPage() {
  const supabase = createClient();

  const { data: inquiries } = await supabase
    .from("inquiries")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Counselling Call Requests</h1>
      <p className="mt-1 text-sm text-slate-500">
        &quot;Book a Free Counselling Call&quot; form se jo bhi log apna naam/number dete hain, wo sab yahan dikhega (email par bhi jaata hai).
      </p>

      <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Naam</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Query</th>
              <th className="px-4 py-3">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {inquiries?.map((inq: any) => (
              <tr key={inq.id}>
                <td className="px-4 py-3 font-medium text-slate-900">{inq.full_name}</td>
                <td className="px-4 py-3 text-slate-600">
                  <a href={`tel:${inq.phone}`} className="text-brand-600 hover:underline">{inq.phone}</a>
                </td>
                <td className="px-4 py-3 text-slate-600">{inq.message || "—"}</td>
                <td className="px-4 py-3 text-slate-500">
                  {new Date(inq.created_at).toLocaleString("en-IN")}
                </td>
              </tr>
            ))}
            {(!inquiries || inquiries.length === 0) && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-400">
                  Abhi koi request nahi aayi hai.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
