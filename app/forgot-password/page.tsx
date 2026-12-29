"use client";

import { useState } from "react";
import Link from "next/link";
import { createRecoveryClient } from "@/lib/supabase/recovery";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const { error } = await createRecoveryClient().auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (error) setError(error.message);
    else setSent(true);
  }

  return (
    <>
      <Navbar />
      <main className="container-page flex min-h-[60vh] items-center justify-center py-16">
        <div className="card w-full max-w-md p-8">
          <h1 className="text-2xl font-bold text-slate-900">Forgot Password</h1>
          {sent ? (
            <p className="mt-3 text-sm text-slate-600">
              If an account exists for <b>{email}</b>, a password reset link has been sent to it.
              Please check your inbox (and spam folder).
            </p>
          ) : (
            <form onSubmit={submit} className="mt-4 space-y-4">
              <p className="text-sm text-slate-500">
                Enter your registered email. We will send you a link to set a new password.
              </p>
              <input
                type="email"
                required
                className="input-field"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
              />
              {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? "Sending..." : "Send Reset Link"}
              </button>
            </form>
          )}
          <p className="mt-6 text-center text-sm">
            <Link href="/login" className="font-semibold text-brand-600">
              Back to Login
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
