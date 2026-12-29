"use client";

import { useEffect, useState } from "react";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => {
        setSettings(d.settings || {});
        setLoading(false);
      });
  }, []);

  function update(key: string, value: string) {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSave() {
    setSaving(true);
    setMessage("");
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    setSaving(false);
    if (res.ok) {
      const d = await res.json().catch(() => ({}));
      if (d.settings) setSettings((prev) => ({ ...prev, ...d.settings }));
      setMessage("✅ Settings saved! The website now shows the new fees.");
    } else {
      const d = await res.json().catch(() => ({}));
      setMessage(`❌ ${d.error || "Something went wrong"}`);
    }
  }

  if (loading) return <p className="text-slate-500">Loading...</p>;

  const fields: { key: string; label: string; numeric?: boolean }[] = [
    { key: "site_name", label: "Website / Academy Name" },
    { key: "exam_name", label: "Exam Name" },
    { key: "fcard_price", label: "F-Card Pro Batch Price (₹)", numeric: true },
    { key: "fcard_duration_months", label: "F-Card Pro Batch Validity (months)", numeric: true },
    { key: "gcard_price", label: "G-Card Fast-Track Price (₹)", numeric: true },
    { key: "gcard_duration_months", label: "G-Card Fast-Track Validity (months)", numeric: true },
    { key: "contact_email", label: "Contact Email (form submissions arrive here)" },
    { key: "contact_phone", label: "Contact Mobile Number (shown on the Contact page)" },
    { key: "office_address", label: "Address (shown on the Contact page, used to build the Google Map)" },
    { key: "social_instagram", label: "Instagram Link" },
    { key: "social_telegram", label: "Telegram Link" },
    { key: "social_youtube", label: "YouTube Link" },
  ];

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-2xl font-bold text-slate-900">Website Settings</h1>
      <p className="mt-1 text-sm text-slate-500">
        Change the website&apos;s basic details here, without touching any code.
      </p>

      <div className="card mt-6 space-y-4 p-6">
        {fields.map((f) => (
          <div key={f.key}>
            <label className="label-field">{f.label}</label>
            <input
              type="text"
              inputMode={f.numeric ? "numeric" : undefined}
              placeholder={f.numeric ? "Only a number, e.g. 499" : undefined}
              className="input-field"
              value={settings[f.key] || ""}
              onChange={(e) => update(f.key, e.target.value)}
            />
          </div>
        ))}

        {message && <p className="text-sm">{message}</p>}

        <button onClick={handleSave} disabled={saving} className="btn-primary w-full">
          {saving ? "Saving..." : "Save"}
        </button>
      </div>

      <p className="mt-4 text-xs text-slate-400">
        Note: Changing the price/validity here does not affect existing students&apos;
        plans — it only applies to new payments made after the change.
      </p>
    </div>
  );
}
