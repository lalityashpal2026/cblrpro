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
    { key: "correct", label: "Correct", count: counts.correct, number: "text-green-400", border: "border-green-500" },
    { key: "skipped", label: "Not Attempted", count: counts.skipped, number: "text-amber-300", border: "border-amber-400" },
    { key: "wrong", label: "Incorrect", count: counts.wrong, number: "text-red-400", border: "border-red-500" },
  ];

  return (
    <>
      <div className="overflow-hidden rounded-3xl bg-gradient-to-b from-zinc-800 to-zinc-900 p-6 text-center text-white shadow-lg sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-zinc-400">{title}</p>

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
                    ? "-translate-y-0.5 bg-white/20 shadow-lg ring-2 ring-white/70"
                    : "bg-white/10 ring-1 ring-white/10 hover:bg-white/15"
                }`}
              >
                <div className={`text-3xl font-extrabold ${t.number}`}>{t.count}</div>
                <div className="mt-0.5 font-medium leading-tight text-zinc-200">{t.label}</div>
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-zinc-400">Tap a box to see those questions with their explanations</p>

        <Link
          href="/dashboard"
          className="mt-6 inline-flex items-center justify-center rounded-lg bg-white px-5 py-3 text-sm font-semibold text-zinc-900 shadow-sm transition hover:bg-zinc-100"
        >
          Back To Dashboard
        </Link>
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
