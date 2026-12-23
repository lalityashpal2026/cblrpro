"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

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

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="container-page py-10">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white font-bold">
                A
              </div>
              <span className="text-base font-bold text-slate-900">Aspire Academy</span>
            </div>
            <p className="mt-3 text-sm text-slate-500">
              CBLR exam ki sabse bharosemand test series — sectional tests, combined mocks aur previous year questions ek hi jagah.
            </p>
            {(igLink || tgLink || ytLink) && (
              <div className="mt-4 flex gap-4 text-sm font-medium">
                {igLink && (
                  <a href={igLink} target="_blank" rel="noopener noreferrer" className="text-slate-500 hover:text-brand-600">
                    Instagram
                  </a>
                )}
                {tgLink && (
                  <a href={tgLink} target="_blank" rel="noopener noreferrer" className="text-slate-500 hover:text-brand-600">
                    Telegram
                  </a>
                )}
                {ytLink && (
                  <a href={ytLink} target="_blank" rel="noopener noreferrer" className="text-slate-500 hover:text-brand-600">
                    YouTube
                  </a>
                )}
              </div>
            )}
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-900">Quick Links</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li><Link href="/#pricing" className="hover:text-brand-600">Plans</Link></li>
              <li><Link href="/login" className="hover:text-brand-600">Student Login</Link></li>
              <li><Link href="/about" className="hover:text-brand-600">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-brand-600">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-900">Contact</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              {contactPhone && (
                <li>
                  <a href={`tel:${contactPhone}`} className="hover:text-brand-600">{contactPhone}</a>
                </li>
              )}
              <li>
                <a href={`mailto:${contactEmail}`} className="hover:text-brand-600">{contactEmail}</a>
              </li>
              <li>cblrexam.com</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-6 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} Aspire Academy. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
