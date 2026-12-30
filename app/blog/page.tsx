import Link from "next/link";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "CBLR Exam Blog — Notifications, Tips & Updates",
  description:
    "Latest CBLR / Customs Broker Licence exam notifications, previous year paper updates, study tips and announcements from Aspire Academy.",
};

export const revalidate = 300; // re-check for new posts every 5 minutes

export default async function BlogIndexPage() {
  const supabase = createClient();
  const { data: posts } = await supabase
    .from("blog_posts")
    .select("id, title, slug, excerpt, created_at")
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  return (
    <>
      <Navbar />
      <PageHero tag="Blog" title="CBLR Exam" accent="Updates & Articles">
        Exam notifications, previous year paper breakdowns and preparation tips — updated regularly.
      </PageHero>
      <main className="container-page py-10">
        {posts && posts.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="card flex flex-col gap-2 p-6 transition hover:border-brand-300 hover:shadow-md"
              >
                <span className="text-xs font-medium text-slate-400">
                  {new Date(post.created_at).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
                <h2 className="text-lg font-semibold text-slate-900">{post.title}</h2>
                {post.excerpt && <p className="text-sm text-slate-500 line-clamp-3">{post.excerpt}</p>}
                <span className="mt-2 text-sm font-medium text-brand-600">Read more →</span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            No articles published yet. New CBLR exam updates will show up here soon.
          </p>
        )}
      </main>
      <Footer />
    </>
  );
}
