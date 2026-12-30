"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { claimDeviceSession } from "@/lib/deviceSession";
import PasswordInput from "@/components/PasswordInput";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function SignupPage() {
  const router = useRouter();
  const supabase = createClient();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, phone },
      },
    });
    if (!error && data.session) await claimDeviceSession(supabase);

    setLoading(false);
    if (error) {
      setError(error.message);
    } else {
      setSuccess(true);
    }
  }

  if (success) {
    return (
      <>
        <Navbar />
        <main className="container-page flex min-h-[60vh] items-center justify-center py-16">
          <div className="card max-w-md p-8 text-center">
            <div className="text-4xl">📧</div>
            <h1 className="mt-4 text-xl font-bold text-slate-900">Check Your Email</h1>
            <p className="mt-2 text-sm text-slate-500">
              We&apos;ve sent a verification link to {email}. Click it to activate your account, then log in.
            </p>
            <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
              Don&apos;t see it? Please check your <strong>Spam / Promotions</strong> folder too, and mark it as
              &quot;Not spam&quot; — this helps future emails land in your inbox directly.
            </p>
            <Link href="/login" className="btn-primary mt-6 inline-flex">
              Go To Login
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="container-page flex min-h-[70vh] items-center justify-center py-16">
        <div className="card w-full max-w-md p-8">
          <h1 className="text-2xl font-bold text-slate-900">Create Account</h1>
          <p className="mt-1 text-sm text-slate-500">Sign up to start the CBLR test series.</p>

          <form onSubmit={handleSignup} className="mt-6 space-y-4">
            <div>
              <label className="label-field">Full Name</label>
              <input
                type="text"
                required
                className="input-field"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your name"
              />
            </div>
            <div>
              <label className="label-field">Phone Number</label>
              <input
                type="tel"
                required
                className="input-field"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
              />
            </div>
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
                minLength={6}
                className="input-field"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
              />
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-brand-600">
              Login
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
