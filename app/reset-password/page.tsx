"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createRecoveryClient } from "@/lib/supabase/recovery";
import PasswordInput from "@/components/PasswordInput";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function ResetPasswordPage() {
  const [supabase] = useState(createRecoveryClient);
  const [state, setState] = useState<"checking" | "ready" | "invalid">("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // the email link brings the student here with a one-time reset session in the address
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setState(data.session ? "ready" : "invalid"));
  }, [supabase]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) return setError("Both passwords must match.");
    setError("");
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setLoading(false);
      return setError(error.message);
    }
    await supabase.auth.signOut(); // logs the account out everywhere, then login with the new password
    window.location.href = "/login?reason=password_changed";
  }

  return (
    <>
      <Navbar />
      <main className="container-page flex min-h-[60vh] items-center justify-center py-16">
        <div className="card w-full max-w-md p-8">
          <h1 className="text-2xl font-bold text-slate-900">Set New Password</h1>
          {state === "checking" && <p className="mt-3 text-sm text-slate-500">Checking your link...</p>}
          {state === "invalid" && (
            <p className="mt-3 text-sm text-slate-600">
              This reset link is invalid or has expired.{" "}
              <Link href="/forgot-password" className="font-semibold text-brand-600">
                Request a new link
              </Link>
            </p>
          )}
          {state === "ready" && (
            <form onSubmit={submit} className="mt-4 space-y-4">
              <PasswordInput required minLength={6} className="input-field" value={password}
                onChange={(e) => setPassword(e.target.value)} placeholder="New password (min. 6 characters)" />
              <PasswordInput required minLength={6} className="input-field" value={confirm}
                onChange={(e) => setConfirm(e.target.value)} placeholder="Confirm new password" />
              {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? "Saving..." : "Save New Password"}
              </button>
            </form>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
