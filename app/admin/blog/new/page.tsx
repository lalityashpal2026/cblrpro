"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NewBlogPostPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [isPublished, setIsPublished] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/admin/blog", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, excerpt, content, is_published: isPublished }),
    });
    const data = await res.json();

    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Something went wrong");
      return;
    }

    router.push("/admin/blog");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold text-slate-900">New Blog Post</h1>

      <form onSubmit={handleSubmit} className="card mt-6 space-y-4 p-6">
        <div>
          <label className="label-field">Title</label>
          <input
            type="text"
            required
            className="input-field"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. CBLR 2027 Exam Date Announced"
          />
        </div>

        <div>
          <label className="label-field">Short Excerpt (shown on the blog listing page)</label>
          <input
            type="text"
            className="input-field"
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="One or two lines summarising the post"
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
            placeholder="Write the post here. Leave a blank line between paragraphs."
          />
          <p className="mt-1 text-xs text-slate-400">
            Plain text only for now — leave a blank line between paragraphs, they&apos;ll show up
            as separate paragraphs on the page.
          </p>
        </div>

        <label className="flex items-start gap-2 rounded-lg border border-slate-200 p-3 text-sm text-slate-700">
          <input
            type="checkbox"
            className="mt-0.5"
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
          />
          <span>
            <span className="font-medium">Publish immediately</span>
            <br />
            <span className="text-xs text-slate-400">
              Leave unchecked to save as a draft — you can publish it later from the Blog Posts list.
            </span>
          </span>
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? "Saving..." : "Save Post"}
        </button>
      </form>
    </div>
  );
}
