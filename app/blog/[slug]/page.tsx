import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { createClient } from "@/lib/supabase/server";
import { paragraphsOf } from "@/lib/blog";

const siteUrl = "https://cblrexam.com";

async function getPost(slug: string) {
  const supabase = createClient();
  const { data: post } = await supabase
    .from("blog_posts")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  return post;
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const post = await getPost(params.slug);
  if (!post) return {};

  const description = post.excerpt || paragraphsOf(post.content)[0]?.slice(0, 160) || "";
  return {
    title: post.title,
    description,
    alternates: { canonical: `${siteUrl}/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description,
      publishedTime: post.created_at,
      modifiedTime: post.updated_at,
    },
  };
}

export default async function BlogPostPage({ params }: { params: { slug: string } }) {
  const post = await getPost(params.slug);
  if (!post) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt || undefined,
    datePublished: post.created_at,
    dateModified: post.updated_at,
    author: { "@type": "EducationalOrganization", name: "Aspire Academy" },
    publisher: { "@type": "EducationalOrganization", name: "Aspire Academy" },
    mainEntityOfPage: `${siteUrl}/blog/${post.slug}`,
  };

  return (
    <>
      <Navbar />
      <main className="container-page py-10">
        <Link href="/blog" className="text-sm font-medium text-brand-600 hover:underline">
          ← Back to Blog
        </Link>

        <article className="mx-auto mt-4 max-w-2xl">
          <span className="text-xs font-medium text-slate-400">
            {new Date(post.created_at).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </span>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">{post.title}</h1>

          <div className="prose prose-slate mt-6 max-w-none">
            {paragraphsOf(post.content).map((para, i) => (
              <p key={i} className="mb-4 leading-relaxed text-slate-700">
                {para}
              </p>
            ))}
          </div>
        </article>
      </main>
      <Footer />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
