import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import BlogPublishToggle from "@/components/admin/BlogPublishToggle";
import DeleteBlogPostButton from "@/components/admin/DeleteBlogPostButton";

export default async function AdminBlogPage() {
  const supabase = createClient();
  const { data: posts } = await supabase
    .from("blog_posts")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Blog Posts</h1>
        <Link href="/admin/blog/new" className="btn-primary">
          + New Post
        </Link>
      </div>
      <p className="mt-1 text-sm text-slate-500">
        Posts show up on the public <span className="font-medium">/blog</span> page once marked
        &quot;Live&quot;. Use this for exam notifications, previous year paper updates and tips —
        fresh posts here help the site rank better on Google.
      </p>

      <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Created</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {posts?.map((post: any) => (
              <tr key={post.id}>
                <td className="px-4 py-3 font-medium text-slate-900">{post.title}</td>
                <td className="px-4 py-3 text-slate-500">/blog/{post.slug}</td>
                <td className="px-4 py-3 text-slate-600">
                  {new Date(post.created_at).toLocaleDateString("en-IN")}
                </td>
                <td className="px-4 py-3">
                  <BlogPublishToggle postId={post.id} isPublished={post.is_published} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-4">
                    <Link
                      href={`/admin/blog/${post.id}/edit`}
                      className="font-medium text-brand-600 hover:underline"
                    >
                      Edit
                    </Link>
                    <DeleteBlogPostButton postId={post.id} postTitle={post.title} />
                  </div>
                </td>
              </tr>
            ))}
            {(!posts || posts.length === 0) && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                  No posts yet. Click &quot;+ New Post&quot; above.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
