"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    async function loadUser(u: User | null) {
      setUser(u);
      if (!u) {
        setIsAdmin(false);
        return;
      }
      const { data: profile } = await supabase
        .from("profiles")
        .select("is_admin")
        .eq("id", u.id)
        .single();
      setIsAdmin(!!profile?.is_admin);
    }

    supabase.auth.getUser().then(({ data }) => loadUser(data.user));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      loadUser(session?.user ?? null);
    });
    return () => listener.subscription.unsubscribe();
  }, [supabase]);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white font-bold">
            A
          </div>
          <span className="text-lg font-bold text-slate-900">
            Aspire Academy
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          <Link href="/" className="text-sm font-medium text-slate-600 hover:text-brand-600">
            Home
          </Link>
          <Link href="/#pricing" className="text-sm font-medium text-slate-600 hover:text-brand-600">
            Plans
          </Link>
          <Link href="/syllabus" className="text-sm font-medium text-slate-600 hover:text-brand-600">
            Syllabus
          </Link>
          {user ? (
            <Link href="/dashboard/resources" className="text-sm font-medium text-slate-600 hover:text-brand-600">
              Resources
            </Link>
          ) : (
            <Link href="/resources" className="text-sm font-medium text-slate-600 hover:text-brand-600">
              Resource
            </Link>
          )}
          <Link href="/about" className="text-sm font-medium text-slate-600 hover:text-brand-600">
            About
          </Link>
          <Link href="/contact" className="text-sm font-medium text-slate-600 hover:text-brand-600">
            Contact
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <Link href={isAdmin ? "/admin" : "/dashboard"} className="btn-primary">
              {isAdmin ? "Admin Dashboard" : "Dashboard"}
            </Link>
          ) : (
            <>
              <Link href="/login" className="btn-secondary">
                Login
              </Link>
              <Link href="/signup" className="btn-primary">
                Sign Up
              </Link>
            </>
          )}
        </div>

        <button
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 md:hidden"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Menu"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {menuOpen ? (
              <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
            ) : (
              <path d="M3 6h18M3 12h18M3 18h18" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 pb-4 pt-2 md:hidden">
          <div className="flex flex-col gap-3">
            <Link href="/" className="py-1 text-sm font-medium text-slate-700">Home</Link>
            <Link href="/#pricing" className="py-1 text-sm font-medium text-slate-700">Plans</Link>
            <Link href="/syllabus" className="py-1 text-sm font-medium text-slate-700">Syllabus</Link>
            {user ? (
              <Link href="/dashboard/resources" className="py-1 text-sm font-medium text-slate-700">Resources</Link>
            ) : (
              <Link href="/resources" className="py-1 text-sm font-medium text-slate-700">Resource</Link>
            )}
            <Link href="/about" className="py-1 text-sm font-medium text-slate-700">About</Link>
            <Link href="/contact" className="py-1 text-sm font-medium text-slate-700">Contact</Link>
            <div className="mt-2 flex gap-3">
              {user ? (
                <Link href={isAdmin ? "/admin" : "/dashboard"} className="btn-primary w-full">
                  {isAdmin ? "Admin Dashboard" : "Dashboard"}
                </Link>
              ) : (
                <>
                  <Link href="/login" className="btn-secondary w-full">Login</Link>
                  <Link href="/signup" className="btn-primary w-full">Sign Up</Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
