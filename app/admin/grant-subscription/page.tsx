"use client";

import { useState } from "react";
import { PLANS, PlanKey } from "@/lib/plans";

export default function GrantSubscriptionPage() {
  const [email, setEmail] = useState("");
  const [planKey, setPlanKey] = useState<PlanKey>("fcard_pro");
  const [amountPaid, setAmountPaid] = useState("");
  const [durationMonths, setDurationMonths] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<{ studentName: string | null; expiresAt: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(null);

    const res = await fetch("/api/admin/grant-subscription", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        planKey,
        amountPaid: amountPaid ? Number(amountPaid) : 0,
        durationMonths: durationMonths ? Number(durationMonths) : undefined,
      }),
    });
    const data = await res.json();

    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Something went wrong");
      return;
    }

    setSuccess({ studentName: data.studentName, expiresAt: data.expiresAt });
    setEmail("");
    setAmountPaid("");
    setDurationMonths("");
  }

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-2xl font-bold text-slate-900">Grant Subscription Manually</h1>
      <p className="mt-1 text-sm text-slate-500">
        Use this only when a student paid you outside Razorpay checkout (bank transfer, UPI, cash) —
        Razorpay payments on the site now activate automatically on their own.
      </p>

      <form onSubmit={handleSubmit} className="card mt-6 space-y-4 p-6">
        <div>
          <label className="label-field">Student&apos;s Email</label>
          <input
            type="email"
            required
            className="input-field"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@example.com"
          />
          <p className="mt-1 text-xs text-slate-400">
            Must be the exact email they signed up with on the site.
          </p>
        </div>

        <div>
          <label className="label-field">Plan</label>
          <select
            className="input-field"
            value={planKey}
            onChange={(e) => setPlanKey(e.target.value as PlanKey)}
          >
            {Object.values(PLANS).map((plan) => (
              <option key={plan.key} value={plan.key}>
                {plan.name} ({plan.durationMonths} months)
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label-field">Amount Received (₹, optional — just for your records)</label>
          <input
            type="number"
            min="0"
            className="input-field"
            value={amountPaid}
            onChange={(e) => setAmountPaid(e.target.value)}
            placeholder="e.g. 4999"
          />
        </div>

        <div>
          <label className="label-field">Duration Override (months, optional)</label>
          <input
            type="number"
            min="1"
            className="input-field"
            value={durationMonths}
            onChange={(e) => setDurationMonths(e.target.value)}
            placeholder={`Leave blank for the plan's default (${PLANS[planKey].durationMonths} months)`}
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}
        {success && (
          <p className="text-sm text-green-700">
            Activated{success.studentName ? ` for ${success.studentName}` : ""} — valid until{" "}
            {new Date(success.expiresAt).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
            .
          </p>
        )}

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? "Activating..." : "Activate Plan"}
        </button>
      </form>
    </div>
  );
}
