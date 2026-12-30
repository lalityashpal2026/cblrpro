"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import BrandLogo from "@/components/BrandLogo";

export default function Footer() {
  const [settings, setSettings] = useState<Record<string, string>>({});

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("site_settings")
      .select("key, value")
      .then(({ data }) => {
        const obj: Record<string, string> = {};
        (data || []).forEach((row) => (obj[row.key] = row.value));
        setSettings(obj);
      });
  }, []);

  const contactEmail = settings.contact_email || "info@cblrexam.com";
  const contactPhone = settings.contact_phone || "";
  const igLink = settings.social_instagram || "";
  const tgLink = settings.social_telegram || "";
  const ytLink = settings.social_youtube || "";

  const linkClass = "text-slate-400 transition hover:text-brand-500";

  return (
    <footer className="bg-navy-900 text-[0.9rem] text-slate-400">
      <div className="container-page py-10">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 font-bold text-white">
              <BrandLogo size={28} inverted />
              <span>Aspire Academy</span>
            </div>
            <p className="mt-3 text-sm text-slate-400">
              CBLR exam ki sabse bharosemand test series — sectional tests, combined mocks aur previous year questions ek hi jagah.
            </p>
            {(igLink || tgLink || ytLink) && (
              <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold text-brand-500">
                {igLink && (
                  <a href={igLink} target="_blank" rel="noopener noreferrer" className="hover:text-brand-600 hover:underline">
                    Instagram
                  </a>
                )}
                {tgLink && (
                  <a href={tgLink} target="_blank" rel="noopener noreferrer" className="hover:text-brand-600 hover:underline">
                    Telegram
                  </a>
                )}
                {ytLink && (
                  <a href={ytLink} target="_blank" rel="noopener noreferrer" className="hover:text-brand-600 hover:underline">
                    YouTube
                  </a>
                )}
              </div>
            )}
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Quick Links</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/#pricing" className={linkClass}>Plans</Link></li>
              <li><Link href="/syllabus" className={linkClass}>Syllabus</Link></li>
              <li><Link href="/blog" className={linkClass}>Blog</Link></li>
              <li><Link href="/login" className={linkClass}>Student Login</Link></li>
              <li><Link href="/about" className={linkClass}>About Us</Link></li>
              <li><Link href="/contact" className={linkClass}>Contact</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Contact</h4>
            <ul className="mt-3 space-y-2 text-sm">
              {contactPhone && (
                <li>
                  <a href={`tel:${contactPhone}`} className={linkClass}>{contactPhone}</a>
                </li>
              )}
              <li>
                <a href={`mailto:${contactEmail}`} className={linkClass}>{contactEmail}</a>
              </li>
              <li>cblrexam.com</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-between gap-2.5 border-t border-white/10 pt-6 text-sm text-slate-400">
          <p>© {new Date().getFullYear()} Aspire Academy (cblrexam.com). All rights reserved.</p>
          <p>Built for CBLR F-Card &amp; G-Card Aspirants</p>
        </div>
      </div>
    </footer>
  );
}
