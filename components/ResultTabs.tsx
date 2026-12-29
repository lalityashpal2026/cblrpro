"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";

type Key = "correct" | "skipped" | "wrong";

// The score banner (title, gauge, three tabs) plus the list of questions for the chosen tab.
// Correct / Not Attempted / Incorrect are three separate views: only the one that was tapped is shown.
export default function ResultTabs({
  title,
  gauge,
  counts,
  panels,
  initial = "correct",
}: {
  title: string;
  gauge: ReactNode;
  counts: { correct: number; skipped: number; wrong: number };
  panels: Record<Key, ReactNode>;
  initial?: Key;
}) {
  const [active, setActive] = useState<Key>(initial);
  const panelRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  // After the student taps a tab, bring the list into view (it can be below the fold on a phone).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    panelRef.current?.scrollIntoView?.({ behavior: "smooth", block: "start" });
  }, [active]);

  // Full class names are written out (not built dynamically) so Tailwind keeps them.
  const tabs: { key: Key; label: string; count: number; number: string; border: string }[] = [
    { key: "correct", label: "Correct", count: counts.correct, number: "text-green-600", border: "border-green-500" },
    { key: "skipped", label: "Not Attempted", count: counts.skipped, number: "text-amber-600", border: "border-amber-400" },
    { key: "wrong", label: "Incorrect", count: counts.wrong, number: "text-red-600", border: "border-red-500" },
  ];

  return (
    <>
      <div className="relative overflow-hidden rounded-3xl border border-stone-300/70 bg-[#f6efe4] p-6 text-center text-slate-900 shadow-lg sm:p-8">
        {/* Soft decoration (behind the content): faint dotted pattern that fades out towards the middle, plus a few warm rings in the corners. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: "radial-gradient(circle, rgba(120, 85, 40, 0.16) 1.4px, transparent 1.6px)",
            backgroundSize: "20px 20px",
            WebkitMaskImage: "radial-gradient(ellipse at 50% 45%, transparent 25%, #000 85%)",
            maskImage: "radial-gradient(ellipse at 50% 45%, transparent 25%, #000 85%)",
          }}
        />
        <div aria-hidden="true" className="pointer-events-none absolute -left-20 -top-20 h-56 w-56 rounded-full border-[22px] border-amber-900/[0.06]" />
        <div aria-hidden="true" className="pointer-events-none absolute -left-8 -top-8 h-32 w-32 rounded-full border-[10px] border-amber-900/[0.06]" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-24 h-64 w-64 rounded-full border-[24px] border-amber-900/[0.06]" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-10 -right-10 h-36 w-36 rounded-full border-[10px] border-amber-900/[0.06]" />

        <div className="relative">
        <p className="text-sm font-semibold uppercase tracking-wide text-stone-500">{title}</p>

        {gauge}

        {/* Three tabs, side by side, centred under the gauge */}
        <div role="tablist" aria-label="Result details" className="mt-8 flex justify-center gap-3 text-sm">
          {tabs.map((t) => {
            const selected = active === t.key;
            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                id={`tab-${t.key}`}
                aria-selected={selected}
                aria-controls="result-panel"
                onClick={() => setActive(t.key)}
                className={`w-28 rounded-xl border-b-4 p-3 text-center transition sm:w-36 ${t.border} ${
                  selected
                    ? "-translate-y-0.5 bg-white shadow-lg ring-2 ring-slate-400"
                    : "bg-white shadow-sm ring-1 ring-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className={`text-3xl font-extrabold ${t.number}`}>{t.count}</div>
                <div className="mt-0.5 font-medium leading-tight text-slate-700">{t.label}</div>
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-stone-500">Tap a box to see those questions with their explanations</p>

        <Link
          href="/dashboard"
          className="mt-6 inline-flex items-center justify-center rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700"
        >
          Back To Dashboard
        </Link>
        </div>
      </div>

      <div
        ref={panelRef}
        id="result-panel"
        role="tabpanel"
        aria-labelledby={`tab-${active}`}
        className="scroll-mt-24"
      >
        {panels[active]}
      </div>
    </>
  );
}
