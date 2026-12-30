"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import BrandLogo from "@/components/BrandLogo";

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

  async function handleLogout() {
    await supabase.auth.signOut();
    window.location.href = "/";
  }

  const linkClass = "whitespace-nowrap text-[0.95rem] font-medium text-slate-500 transition hover:text-navy-900";
  const mobileLinkClass = "py-1.5 text-[0.95rem] font-medium text-slate-600 hover:text-navy-900";
  const close = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="container-page flex h-[68px] items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 whitespace-nowrap text-[1.2rem] text-navy-900">
          <BrandLogo size={40} />
          <span>
            Aspire <strong className="font-bold">Academy</strong>
          </span>
        </Link>

        <nav className="hidden items-center gap-4 min-[1101px]:flex">
          <Link href="/#exam-snapshot" className={linkClass}>2027 Exam</Link>
          <Link href="/syllabus" className={linkClass}>Syllabus</Link>
          <Link href="/#eligibility" className={linkClass}>Eligibility</Link>
          <Link href="/#pricing" className={linkClass}>Plans</Link>
          <Link href="/about" className={linkClass}>About</Link>
          {user ? (
            <Link href="/dashboard/resources" className={linkClass}>Resources</Link>
          ) : (
            <Link href="/resources" className={linkClass}>Resource</Link>
          )}
          <Link href="/blog" className={linkClass}>Blog</Link>
          <Link href="/contact" className={linkClass}>Contact</Link>
        </nav>

        <div className="hidden items-center gap-2.5 min-[1101px]:flex">
          {user ? (
            <>
              <Link href={isAdmin ? "/admin" : "/dashboard"} className="btn-secondary btn-sm">
                {isAdmin ? "Admin Dashboard" : "Dashboard"}
              </Link>
              <button onClick={handleLogout} className="btn-secondary btn-sm">Logout</button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-secondary btn-sm">Login</Link>
              <Link href="/signup" className="btn-primary btn-sm">Sign Up</Link>
            </>
          )}
        </div>

        <button
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 text-navy-900 min-[1101px]:hidden"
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
        <div className="border-t border-slate-200 bg-white px-5 pb-4 pt-2 min-[1101px]:hidden">
          <div className="flex flex-col gap-2">
            <Link href="/#exam-snapshot" onClick={close} className={mobileLinkClass}>2027 Exam</Link>
            <Link href="/syllabus" onClick={close} className={mobileLinkClass}>Syllabus</Link>
            <Link href="/#eligibility" onClick={close} className={mobileLinkClass}>Eligibility</Link>
            <Link href="/#pricing" onClick={close} className={mobileLinkClass}>Plans</Link>
            <Link href="/about" onClick={close} className={mobileLinkClass}>About</Link>
            {user ? (
              <Link href="/dashboard/resources" onClick={close} className={mobileLinkClass}>Resources</Link>
            ) : (
              <Link href="/resources" onClick={close} className={mobileLinkClass}>Resource</Link>
            )}
            <Link href="/blog" onClick={close} className={mobileLinkClass}>Blog</Link>
            <Link href="/contact" onClick={close} className={mobileLinkClass}>Contact</Link>
            <div className="mt-2 flex gap-3">
              {user ? (
                <>
                  <Link href={isAdmin ? "/admin" : "/dashboard"} className="btn-secondary btn-sm w-full">
                    {isAdmin ? "Admin Dashboard" : "Dashboard"}
                  </Link>
                  <button onClick={handleLogout} className="btn-secondary btn-sm w-full">Logout</button>
                </>
              ) : (
                <>
                  <Link href="/login" className="btn-secondary btn-sm w-full">Login</Link>
                  <Link href="/signup" className="btn-primary btn-sm w-full">Sign Up</Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
