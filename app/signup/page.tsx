"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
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

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, phone },
      },
    });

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
            <h1 className="mt-4 text-xl font-bold text-slate-900">Email Check Kijiye</h1>
            <p className="mt-2 text-sm text-slate-500">
              Humne {email} par ek verification link bheja hai. Us par click karke apna account activate kar lijiye, phir login kijiye.
            </p>
            <Link href="/login" className="btn-primary mt-6 inline-flex">
              Login Page Par Jaayein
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
          <h1 className="text-2xl font-bold text-slate-900">Account Banaiye</h1>
          <p className="mt-1 text-sm text-slate-500">CBLR test series shuru karne ke liye saaain up kijiye.</p>

          <form onSubmit={handleSignup} className="mt-6 space-y-4">
            <div>
              <label className="label-field">Pura Naam</label>
              <input
                type="text"
                required
                className="input-field"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Aapka naam"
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
                placeholder="aapka@email.com"
              />
            </div>
            <div>
              <label className="label-field">Password</label>
              <input
                type="password"
                required
                minLength={6}
                className="input-field"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Kam se kam 6 characters"
              />
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? "Account Ban Raha Hai..." : "Account Banaiye"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Pehle se account hai?{" "}
            <Link href="/login" className="font-semibold text-brand-600">
              Login Kijiye
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
