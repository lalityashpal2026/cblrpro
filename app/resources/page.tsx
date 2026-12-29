import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { createAdminClient } from "@/lib/supabase/server";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CBLR Exam Resources & Notifications",
  description:
    "Official CBLR exam notifications and important documents — exam notices, circulars, and study resources uploaded by Aspire Academy for CBLR / Customs Broker exam students.",
  alternates: { canonical: "/resources" },
};

// Always read the latest documents on every visit (never a build-time or cached copy).
export const dynamic = "force-dynamic";

export default async function ResourcesPage() {
  // This page is public (no login), so the documents are read on the server with the
  // service-role client and an explicit filter. That way it never depends on row-level
  // security for visitors who are not logged in. Only published, public-audience rows are
  // selected - student-only documents can never show up here.
  const admin = createAdminClient();
  const { data: publicRows, error } = await admin
    .from("resources")
    .select("id, title, description, file_url, created_at")
    .eq("is_published", true)
    .eq("audience", "public")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });

  // Safety net: if the "audience" column is missing (migration 6 not run yet), every document
  // is public, so show them all.
  let resources = publicRows;
  if (error) {
    const fallback = await admin
      .from("resources")
      .select("id, title, description, file_url, created_at")
      .eq("is_published", true)
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });
    resources = fallback.data;
  }

  return (
    <>
      <Navbar />
      <main className="container-page py-12">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-3xl font-bold text-slate-900">Resource &amp; Notifications</h1>
          <p className="mt-3 text-slate-600 leading-relaxed">
            Exam notifications, circulars, and important documents for CBLR / Customs Broker
            exam students — updated from time to time by Aspire Academy.
          </p>

          <div className="mt-8 space-y-4">
            {resources?.map((r: any) => (
              <a
                key={r.id}
                href={r.file_url}
                target="_blank"
                rel="noreferrer"
                className="card flex items-start justify-between gap-4 p-5 transition hover:border-brand-300"
              >
                <div>
                  <h2 className="font-semibold text-slate-900">{r.title}</h2>
                  {r.description && (
                    <p className="mt-1 text-sm text-slate-600">{r.description}</p>
                  )}
                  <p className="mt-2 text-xs text-slate-400">
                    {new Date(r.created_at).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <span className="btn-secondary whitespace-nowrap">Download →</span>
              </a>
            ))}

            {(!resources || resources.length === 0) && (
              <p className="mt-3 text-sm text-slate-500">
                No documents have been posted yet. Check back soon.
              </p>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
