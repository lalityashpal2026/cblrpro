"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function NewTestPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("sectional");
  const [examType, setExamType] = useState("both");
  const [duration, setDuration] = useState(150);
  const [isFree, setIsFree] = useState(false);
  const [folderName, setFolderName] = useState("");
  const [existingFolders, setExistingFolders] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/test-folders")
      .then((res) => res.json())
      .then((data) => setExistingFolders(data.folders || []))
      .catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/admin/tests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        category,
        exam_type: examType,
        duration_minutes: duration,
        is_free: isFree,
        folder_name: folderName,
      }),
    });
    const data = await res.json();

    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Something went wrong");
      return;
    }

    router.push(`/admin/tests/${data.test.id}/questions`);
  }

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-2xl font-bold text-slate-900">Create New Test</h1>

      <form onSubmit={handleSubmit} className="card mt-6 space-y-4 p-6">
        <div>
          <label className="label-field">Test Name</label>
          <input
            type="text"
            required
            className="input-field"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Section A - Customs Act Basics"
          />
        </div>

        <div>
          <label className="label-field">Category</label>
          <select
            className="input-field"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="sectional">Sectional Test</option>
            <option value="combined">Combined Mock (Full Length)</option>
            <option value="previous_year">Previous Year Paper</option>
          </select>
        </div>

        {category === "sectional" && (
          <div>
            <label className="label-field">Folder (Section)</label>
            <input
              type="text"
              list="folder-suggestions"
              className="input-field"
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              placeholder="e.g. Customs Act, FTP, Valuation..."
            />
            <datalist id="folder-suggestions">
              {existingFolders.map((f) => (
                <option key={f} value={f} />
              ))}
            </datalist>
            <p className="mt-1 text-xs text-slate-400">
              Tests with the same folder name show up together under Sectional Tests. Type an
              existing folder&apos;s name to add this test to it, or a new name to start a new
              folder. Leave blank to keep it outside any folder.
            </p>
          </div>
        )}

        <div>
          <label className="label-field">Which Plan Can See This Test</label>
          <select
            className="input-field"
            value={examType}
            onChange={(e) => setExamType(e.target.value)}
          >
            <option value="both">Both (F-Card and G-Card)</option>
            <option value="fcard">F-Card Pro Batch Only</option>
            <option value="gcard">G-Card Fast-Track Only</option>
          </select>
        </div>

        <div>
          <label className="label-field">Duration (minutes)</label>
          <input
            type="number"
            required
            min={1}
            className="input-field"
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
          />
          <p className="mt-1 text-xs text-slate-400">150 minutes (2.5 hours) is right for a combined test.</p>
        </div>

        <label className="flex items-start gap-2 rounded-lg border border-slate-200 p-3 text-sm text-slate-700">
          <input
            type="checkbox"
            className="mt-0.5"
            checked={isFree}
            onChange={(e) => setIsFree(e.target.checked)}
          />
          <span>
            <span className="font-medium">Free for everyone</span>
            <br />
            <span className="text-xs text-slate-400">
              Any student who signs up and logs in can take this test, even without buying a plan.
              Use this for a free mock test to attract sign-ups.
            </span>
          </span>
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? "Creating..." : "Create Test → Add Questions Next"}
        </button>
      </form>
    </div>
  );
}
