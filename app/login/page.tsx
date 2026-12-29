"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { loginOneDevice, OTHER_DEVICE_TITLE, OTHER_DEVICE_HELP, SESSION_ENDED_NOTICE } from "@/lib/deviceSession";
import PasswordInput from "@/components/PasswordInput";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false); // account is logged in on another device

  const reason = searchParams.get("reason");
  const notice =
    reason === "other_device"
      ? SESSION_ENDED_NOTICE
      : reason === "password_changed"
      ? "Your password has been changed. Please login with the new password."
      : "";

  async function doLogin(force: boolean) {
    setError("");
    setBusy(false);
    setLoading(true);

    const result = await loginOneDevice(supabase, email, password, force);

    setLoading(false);
    if (result === "wrong") {
      setError("Incorrect email or password. Please try again.");
    } else if (result === "busy") {
      setBusy(true);
    } else {
      const redirect = searchParams.get("redirect") || "/dashboard";
      router.push(redirect);
      router.refresh();
    }
  }

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    doLogin(false);
  }

  return (
    <main className="container-page flex min-h-[70vh] items-center justify-center py-16">
      <div className="card w-full max-w-md p-8">
        <h1 className="text-2xl font-bold text-slate-900">Login</h1>
        <p className="mt-1 text-sm text-slate-500">Welcome back to your account.</p>

        {notice && (
          <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">{notice}</p>
        )}

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label className="label-field">Email</label>
            <input
              type="email"
              required
              className="input-field"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@email.com"
            />
          </div>
          <div>
            <label className="label-field">Password</label>
            <PasswordInput
              required
              className="input-field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password"
            />
            <div className="mt-1.5 text-right">
              <Link href="/forgot-password" className="text-sm font-semibold text-brand-600">
                Forgot password?
              </Link>
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
          )}

          {busy && (
            <div className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-3 text-sm text-amber-900">
              <p className="font-semibold">{OTHER_DEVICE_TITLE}</p>
              <p className="mt-1">{OTHER_DEVICE_HELP}</p>
              <button
                type="button"
                disabled={loading}
                onClick={() => doLogin(true)}
                className="btn-secondary btn-sm mt-3 w-full"
              >
                {loading ? "Please wait..." : "Log out the other device & login here"}
              </button>
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? "Logging In..." : "Login"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="font-semibold text-brand-600">
            Create Account
          </Link>
        </p>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <>
      <Navbar />
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
      <Footer />
    </>
  );
}
