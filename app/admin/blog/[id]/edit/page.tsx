import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import EditBlogPostForm from "@/components/admin/EditBlogPostForm";

export default async function EditBlogPostPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data: post } = await supabase.from("blog_posts").select("*").eq("id", params.id).single();

  if (!post) notFound();

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold text-slate-900">Edit Blog Post</h1>
      <EditBlogPostForm post={post} />
    </div>
  );
}
