import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { attachSignedUrls } from "@/lib/resources";

// Student Dashboard "Resources" - only for logged-in students.
// (middleware already redirects visitors who are not logged in)
export default async function StudentResourcesPage() {
  const supabase = createClient();

  // Row-level security only returns published student documents to logged-in users.
  const { data } = await supabase
    .from("resources")
    .select("*")
    .eq("is_published", true)
    .eq("audience", "students")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });

  // Student files sit in a private bucket: make 1-hour download links for these rows only.
  const resources = await attachSignedUrls(createAdminClient(), data || []);

  return (
    <>
      <Navbar />
      <main className="container-page py-10">
        <Link href="/dashboard" className="text-sm font-medium text-brand-600 hover:underline">
          ← Back to Dashboard
        </Link>

        <div className="mt-4 overflow-hidden rounded-xl bg-gradient-to-br from-navy-900 to-navy-700 p-6 text-white shadow-md">
          <h1 className="text-2xl font-bold">📚 <span className="text-brand-500">Resources</span></h1>
          <p className="mt-1 text-sm text-slate-300">
            Study material, notes and documents shared by Aspire Academy for enrolled students.
          </p>
        </div>

        <div className="mt-6 space-y-4">
          {resources.map((r: any) => (
            <a
              key={r.id}
              href={r.file_url || undefined}
              target="_blank"
              rel="noreferrer"
              className="card flex items-start justify-between gap-4 border-l-4 border-l-brand-500 p-5 transition hover:border-brand-300 hover:shadow-md"
            >
              <div>
                <h2 className="font-semibold text-slate-900">{r.title}</h2>
                {r.description && <p className="mt-1 text-sm text-slate-600">{r.description}</p>}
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

          {resources.length === 0 && (
            <p className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-8 text-center text-sm text-slate-500">
              No resources have been shared yet. Check back soon.
            </p>
          )}
        </div>

        <p className="mt-8 text-sm text-slate-500">
          Looking for exam notifications and circulars?{" "}
          <Link href="/resources" className="font-medium text-brand-600 hover:underline">
            Open the public Resource page →
          </Link>
        </p>
      </main>
      <Footer />
    </>
  );
}
