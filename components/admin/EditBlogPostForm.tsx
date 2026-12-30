"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function EditBlogPostForm({
  post,
}: {
  post: { id: string; title: string; excerpt: string | null; content: string; is_published: boolean };
}) {
  const router = useRouter();
  const [title, setTitle] = useState(post.title);
  const [excerpt, setExcerpt] = useState(post.excerpt || "");
  const [content, setContent] = useState(post.content);
  const [isPublished, setIsPublished] = useState(post.is_published);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch(`/api/admin/blog/${post.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, excerpt, content, is_published: isPublished }),
    });
    const data = await res.json().catch(() => ({}));

    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Something went wrong");
      return;
    }

    router.push("/admin/blog");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="card mt-6 space-y-4 p-6">
      <div>
        <label className="label-field">Title</label>
        <input
          type="text"
          required
          className="input-field"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>

      <div>
        <label className="label-field">Short Excerpt</label>
        <input
          type="text"
          className="input-field"
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
        />
      </div>

      <div>
        <label className="label-field">Content</label>
        <textarea
          required
          rows={14}
          className="input-field"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
      </div>

      <label className="flex items-start gap-2 rounded-lg border border-slate-200 p-3 text-sm text-slate-700">
        <input
          type="checkbox"
          className="mt-0.5"
          checked={isPublished}
          onChange={(e) => setIsPublished(e.target.checked)}
        />
        <span className="font-medium">Published (visible on /blog)</span>
      </label>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading ? "Saving..." : "Save Changes"}
      </button>
    </form>
  );
}
