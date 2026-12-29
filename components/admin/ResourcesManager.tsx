import { createClient, createAdminClient } from "@/lib/supabase/server";
import { attachSignedUrls, type Audience } from "@/lib/resources";
import ResourceUploadForm from "@/components/admin/ResourceUploadForm";
import ResourcePublishToggle from "@/components/admin/ResourcePublishToggle";
import DeleteResourceButton from "@/components/admin/DeleteResourceButton";

// One admin screen, used twice: once for the public website list, once for the student list.
export default async function ResourcesManager({
  audience,
  heading,
  blurb,
}: {
  audience: Audience;
  heading: string;
  blurb: React.ReactNode;
}) {
  const supabase = createClient();
  const { data } = await supabase
    .from("resources")
    .select("*")
    .eq("audience", audience)
    .order("created_at", { ascending: false });

  // student files are private, so the admin's "View" link needs a temporary signed link
  const resources = await attachSignedUrls(createAdminClient(), data || []);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{heading}</h1>
        <p className="mt-1 text-sm text-slate-500">{blurb}</p>

        <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Uploaded</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">File</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {resources.map((r: any) => (
                <tr key={r.id}>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{r.title}</div>
                    {r.description && (
                      <div className="mt-0.5 text-xs text-slate-500">{r.description}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {new Date(r.created_at).toLocaleDateString("en-IN")}
                  </td>
                  <td className="px-4 py-3">
                    <ResourcePublishToggle resourceId={r.id} isPublished={!!r.is_published} />
                  </td>
                  <td className="px-4 py-3">
                    {r.file_url ? (
                      <a
                        href={r.file_url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-brand-600 hover:underline"
                      >
                        View →
                      </a>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <DeleteResourceButton resourceId={r.id} />
                  </td>
                </tr>
              ))}
              {resources.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                    No documents uploaded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <ResourceUploadForm audience={audience} />
      </div>
    </div>
  );
}
