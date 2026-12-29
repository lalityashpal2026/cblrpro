"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

export default function ResourceUploadForm({
  audience = "public",
}: {
  // "public" = main website Resource page (no login), "students" = Student Dashboard Resources
  audience?: "public" | "students";
}) {
  const isStudents = audience === "students";
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setError("Please choose a file to upload");
      return;
    }
    setLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    formData.append("audience", audience);
    formData.append("file", file);

    const res = await fetch("/api/admin/resources", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();

    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Upload failed");
      return;
    }

    setTitle("");
    setDescription("");
    setFile(null);
    formRef.current?.reset();
    router.refresh();
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="card space-y-4 p-6">
      <h2 className="text-lg font-semibold text-slate-900">
        {isStudents ? "Upload to Student Dashboard" : "Upload to Main Website"}
      </h2>
      <p
        className={`rounded-lg px-3 py-2 text-xs font-medium ${
          isStudents ? "bg-purple-50 text-purple-700" : "bg-brand-50 text-brand-700"
        }`}
      >
        {isStudents
          ? "Shown only to logged-in students, inside their Dashboard > Resources."
          : "Shown to every visitor on the main website Resource page, without login."}
      </p>

      <div>
        <label className="label-field">Title</label>
        <input
          type="text"
          required
          className="input-field"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. CBLR Exam Notification - 2027 Cycle"
        />
      </div>

      <div>
        <label className="label-field">Description (optional)</label>
        <textarea
          className="input-field"
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="One or two lines about this document"
        />
      </div>

      <div>
        <label className="label-field">File (PDF, image, etc. — max 20 MB)</label>
        <input
          type="file"
          required
          className="input-field"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading ? "Uploading..." : "Upload"}
      </button>
    </form>
  );
}
