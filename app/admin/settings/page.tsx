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
    setMessage(res.ok ? "✅ Settings save ho gayi!" : "❌ Kuch gadbad ho gayi");
  }

  if (loading) return <p className="text-slate-500">Load ho raha hai...</p>;

  const fields = [
    { key: "site_name", label: "Website/Academy Ka Naam" },
    { key: "exam_name", label: "Exam Ka Naam" },
    { key: "fcard_price", label: "F-Card Pro Batch Ki Price (₹)" },
    { key: "fcard_duration_months", label: "F-Card Pro Batch Validity (mahino mein)" },
    { key: "gcard_price", label: "G-Card Fast-Track Ki Price (₹)" },
    { key: "gcard_duration_months", label: "G-Card Fast-Track Validity (mahino mein)" },
    { key: "contact_email", label: "Contact Email (yahan forms ka data aayega)" },
    { key: "contact_phone", label: "Contact Phone (website par dikhega)" },
    { key: "office_address", label: "Offline Centre Address (Google Map yahan se banega)" },
    { key: "social_instagram", label: "Instagram Link" },
    { key: "social_telegram", label: "Telegram Link" },
    { key: "social_youtube", label: "YouTube Link" },
  ];

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-2xl font-bold text-slate-900">Website Settings</h1>
      <p className="mt-1 text-sm text-slate-500">
        Yahan se aap website ki basic details badal sakte hain, bina code chhue.
      </p>

      <div className="card mt-6 space-y-4 p-6">
        {fields.map((f) => (
          <div key={f.key}>
            <label className="label-field">{f.label}</label>
            <input
              type="text"
              className="input-field"
              value={settings[f.key] || ""}
              onChange={(e) => update(f.key, e.target.value)}
            />
          </div>
        ))}

        {message && <p className="text-sm">{message}</p>}

        <button onClick={handleSave} disabled={saving} className="btn-primary w-full">
          {saving ? "Save Ho Raha Hai..." : "Save Kariye"}
        </button>
      </div>

      <p className="mt-4 text-xs text-slate-400">
        Note: Price/validity change karne se purane customers ka plan nahi badlega, sirf naye payment se yeh value use hogi.
      </p>
    </div>
  );
}
