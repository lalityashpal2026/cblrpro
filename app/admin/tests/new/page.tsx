"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NewTestPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("sectional");
  const [examType, setExamType] = useState("both");
  const [duration, setDuration] = useState(150);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/admin/tests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, category, exam_type: examType, duration_minutes: duration }),
    });
    const data = await res.json();

    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Kuch gadbad ho gayi");
      return;
    }

    router.push(`/admin/tests/${data.test.id}/questions`);
  }

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-2xl font-bold text-slate-900">Naya Test Banaiye</h1>

      <form onSubmit={handleSubmit} className="card mt-6 space-y-4 p-6">
        <div>
          <label className="label-field">Test Ka Naam</label>
          <input
            type="text"
            required
            className="input-field"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Jaise: Section A - Customs Act Basics"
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

        <div>
          <label className="label-field">Ye Test Kis Plan Walon Ko Dikhega</label>
          <select
            className="input-field"
            value={examType}
            onChange={(e) => setExamType(e.target.value)}
          >
            <option value="both">Dono (F-Card aur G-Card)</option>
            <option value="fcard">Sirf F-Card Pro Batch Walon Ko</option>
            <option value="gcard">Sirf G-Card Fast-Track Walon Ko</option>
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
          <p className="mt-1 text-xs text-slate-400">Combined test ke liye 150 minutes (2.5 ghante) sahi rahega.</p>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? "Ban Raha Hai..." : "Test Banaiye → Aage Sawaal Jodiye"}
        </button>
      </form>
    </div>
  );
}
