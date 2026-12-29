"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";

type Question = {
  id: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
};

type Test = {
  id: string;
  title: string;
  duration_minutes: number;
};

// Everything is saved under one key per test, so a lost connection or a
// refreshed/closed tab never costs the student their answers or extra time.
function storageKey(testId: string) {
  return `cblr_test_progress_${testId}`;
}

// Written the moment a submit succeeds. Any saved progress that started before this time belongs
// to an attempt that is already finished, so it is thrown away instead of being "restored".
function submittedKey(testId: string) {
  return `cblr_test_submitted_${testId}`;
}

type SavedProgress = {
  answers: Record<string, "A" | "B" | "C" | "D">;
  currentIndex: number;
  endsAt: number; // epoch ms - fixed at test start, so refreshing never grants extra time
  visited?: string[];
  markedForReview?: string[];
};

// Standard Indian competitive-exam (SSC/CAT-style) palette color coding.
const PALETTE_SECTION_SIZE = 50;

export default function TestRunner({
  test,
  questions,
}: {
  test: Test;
  questions: Question[];
}) {
  const router = useRouter();
  const key = storageKey(test.id);

  // Load any saved progress for this test (survives refresh / lost internet / closed tab) -
  // but only for an attempt that has NOT been submitted yet. After a submit, a retake starts fresh.
  const [initial] = useState<SavedProgress | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return null;
      const saved = JSON.parse(raw) as SavedProgress;
      const submittedAt = Number(window.localStorage.getItem(submittedKey(test.id)) || 0);
      const startedAt = (saved.endsAt || 0) - test.duration_minutes * 60 * 1000;
      if (submittedAt && submittedAt >= startedAt) {
        window.localStorage.removeItem(key);
        return null;
      }
      return saved;
    } catch {
      return null;
    }
  });

  const [currentIndex, setCurrentIndex] = useState(initial?.currentIndex || 0);
  const [answers, setAnswers] = useState<Record<string, "A" | "B" | "C" | "D">>(
    initial?.answers || {}
  );
  const [visited, setVisited] = useState<Set<string>>(
    () => new Set(initial?.visited || (questions[initial?.currentIndex || 0] ? [questions[initial?.currentIndex || 0].id] : []))
  );
  const [markedForReview, setMarkedForReview] = useState<Set<string>>(
    () => new Set(initial?.markedForReview || [])
  );
  const [paletteSection, setPaletteSection] = useState(0);
  const endsAtRef = useRef<number>(initial?.endsAt || Date.now() + test.duration_minutes * 60 * 1000);
  const [secondsLeft, setSecondsLeft] = useState(() =>
    Math.max(0, Math.round((endsAtRef.current - Date.now()) / 1000))
  );
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  const [restored] = useState(!!initial);
  const submittedRef = useRef(false);
  // Becomes true the moment a submit is first attempted (button or timer) and stays
  // true until it actually succeeds - drives automatic retry when offline.
  const [pendingSubmit, setPendingSubmit] = useState(false);
  const pendingSubmitRef = useRef(false);

  // Autosave on every change - purely local, so it keeps working with no internet at all
  useEffect(() => {
    if (submittedRef.current) return; // never save again once the test is submitted
    try {
      const progress: SavedProgress = {
        answers,
        currentIndex,
        endsAt: endsAtRef.current,
        visited: Array.from(visited),
        markedForReview: Array.from(markedForReview),
      };
      window.localStorage.setItem(key, JSON.stringify(progress));
    } catch {
      // localStorage can be unavailable (private mode, full quota) - safe to ignore
    }
  }, [answers, currentIndex, visited, markedForReview, key]);

  // Mark the current question visited, and keep the palette tab in sync with it.
  useEffect(() => {
    const q = questions[currentIndex];
    if (!q) return;
    setVisited((prev) => (prev.has(q.id) ? prev : new Set(prev).add(q.id)));
    setPaletteSection(Math.floor(currentIndex / PALETTE_SECTION_SIZE));
  }, [currentIndex, questions]);

  // Warn before an accidental tab close / refresh while a test is still in progress
  useEffect(() => {
    function beforeUnload(e: BeforeUnloadEvent) {
      if (submittedRef.current) return;
      e.preventDefault();
      e.returnValue = "";
    }
    window.addEventListener("beforeunload", beforeUnload);
    return () => window.removeEventListener("beforeunload", beforeUnload);
  }, []);

  // If the browser brings back a frozen copy of this page after the test was submitted
  // (back button), reload it so the student never sees the old answers again.
  useEffect(() => {
    function onPageShow(e: PageTransitionEvent) {
      if (e.persisted && submittedRef.current) window.location.reload();
    }
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  const handleSubmit = useCallback(async () => {
    if (submittedRef.current) return;
    pendingSubmitRef.current = true;
    setPendingSubmit(true);
    setSubmitting(true);
    setSubmitError(false);

    try {
      const res = await fetch(`/api/tests/${test.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const data = await res.json();

      if (res.ok) {
        submittedRef.current = true;
        pendingSubmitRef.current = false;
        setPendingSubmit(false);
        try {
          window.localStorage.setItem(submittedKey(test.id), String(Date.now()));
          window.localStorage.removeItem(key);
        } catch {}
        router.push(`/test/${test.id}/result/${data.attemptId}`);
      } else {
        // A real server error (not a connectivity problem) - don't keep retrying blindly
        setSubmitting(false);
        setSubmitError(true);
      }
    } catch {
      // Network/offline error - answers are already saved in localStorage, nothing is lost.
      // Stay in "pending" mode so we auto-retry as soon as the connection is back.
      setSubmitting(false);
      setSubmitError(true);
    }
  }, [answers, router, test.id, key]);

  // Auto-retry submission the moment the browser regains internet, and also
  // on a short timer as a backup (some devices don't fire the 'online' event reliably).
  useEffect(() => {
    function tryResubmit() {
      if (pendingSubmitRef.current && !submittedRef.current) handleSubmit();
    }
    window.addEventListener("online", tryResubmit);
    const retryTimer = setInterval(tryResubmit, 8000);
    return () => {
      window.removeEventListener("online", tryResubmit);
      clearInterval(retryTimer);
    };
  }, [handleSubmit]);

  // Timer - derived from a fixed end time, so losing/regaining internet or refreshing the page
  // never changes how much time is left
  useEffect(() => {
    if (secondsLeft <= 0) {
      handleSubmit();
      return;
    }
    const timer = setInterval(() => {
      setSecondsLeft(Math.max(0, Math.round((endsAtRef.current - Date.now()) / 1000)));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft, handleSubmit]);

  const question = questions[currentIndex];
  const totalAnswered = Object.keys(answers).length;

  const hours = Math.floor(secondsLeft / 3600);
  const minutes = Math.floor((secondsLeft % 3600) / 60);
  const seconds = secondsLeft % 60;
  const timeDisplay = `${hours > 0 ? hours + ":" : ""}${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  const timeCritical = secondsLeft <= 300; // last 5 minutes

  const totalMarked = markedForReview.size;

  function selectOption(opt: "A" | "B" | "C" | "D") {
    setAnswers((prev) => ({ ...prev, [question.id]: opt }));
  }

  function toggleMarkForReview() {
    setMarkedForReview((prev) => {
      const next = new Set(prev);
      if (next.has(question.id)) next.delete(question.id);
      else next.add(question.id);
      return next;
    });
  }

  function goToIndex(idx: number) {
    setCurrentIndex(idx);
  }

  function markForReviewAndNext() {
    setMarkedForReview((prev) => new Set(prev).add(question.id));
    setCurrentIndex((i) => Math.min(questions.length - 1, i + 1));
  }

  // Palette cell state, in the order Indian competitive exams (SSC/CAT-style) use it.
  function questionState(q: Question): "answered" | "markedAnswered" | "marked" | "notAnswered" | "notVisited" {
    const isAnswered = !!answers[q.id];
    const isMarked = markedForReview.has(q.id);
    const isVisited = visited.has(q.id);
    if (isAnswered && isMarked) return "markedAnswered";
    if (isMarked) return "marked";
    if (isAnswered) return "answered";
    if (isVisited) return "notAnswered";
    return "notVisited";
  }

  const paletteStateClasses: Record<ReturnType<typeof questionState>, string> = {
    answered: "bg-green-500 text-white",
    notAnswered: "bg-red-500 text-white",
    marked: "bg-purple-500 text-white",
    markedAnswered: "bg-orange-500 text-white",
    notVisited: "bg-slate-100 text-slate-600",
  };

  const sectionCount = Math.ceil(questions.length / PALETTE_SECTION_SIZE);
  const sectionStart = paletteSection * PALETTE_SECTION_SIZE;
  const sectionEnd = Math.min(questions.length, sectionStart + PALETTE_SECTION_SIZE);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top bar */}
      <div className="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div className="container-page flex items-center justify-between py-3">
          <div>
            <h1 className="text-sm font-semibold text-slate-900 sm:text-base">{test.title}</h1>
            <p className="text-xs text-slate-500">
              {totalAnswered} / {questions.length} answered
            </p>
          </div>
          <div
            className={`rounded-lg px-4 py-2 text-lg font-bold tabular-nums ${
              timeCritical ? "bg-red-50 text-red-600" : "bg-brand-50 text-brand-700"
            }`}
          >
            ⏱ {timeDisplay}
          </div>
        </div>
      </div>

      {restored && !pendingSubmit && (
        <div className="bg-blue-50 py-2 text-center text-xs font-medium text-blue-700">
          Your previous answers on this test were restored.
        </div>
      )}

      {pendingSubmit && (
        <div className="bg-amber-50 py-2 text-center text-xs font-medium text-amber-700">
          {submitError
            ? "No internet connection — your answers are safely saved on this device. Submitting automatically as soon as the connection is back. Please don't close this tab."
            : "Submitting..."}
        </div>
      )}

      <div className="container-page grid gap-6 py-6 lg:grid-cols-[1fr_280px]">
        {/* Question area */}
        <div className="card p-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
            Question {currentIndex + 1} of {questions.length}
          </p>
          <p className="mt-3 text-base font-medium text-slate-900 sm:text-lg">
            {question.question_text}
          </p>

          <div className="mt-6 space-y-3">
            {(["A", "B", "C", "D"] as const).map((opt) => {
              const text = question[`option_${opt.toLowerCase()}` as keyof Question] as string;
              const selected = answers[question.id] === opt;
              return (
                <button
                  key={opt}
                  onClick={() => selectOption(opt)}
                  className={`flex w-full items-start gap-3 rounded-lg border-2 px-4 py-3 text-left text-sm transition ${
                    selected
                      ? "border-brand-600 bg-brand-50"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                      selected ? "border-brand-500 bg-brand-500 text-navy-900" : "border-slate-300 text-slate-500"
                    }`}
                  >
                    {opt}
                  </span>
                  <span className="text-slate-800">{text}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              disabled={currentIndex === 0}
              className="btn-secondary disabled:opacity-40"
            >
              ← Previous
            </button>

            <button
              onClick={toggleMarkForReview}
              className={`rounded-lg border-2 px-4 py-2 text-sm font-semibold transition ${
                markedForReview.has(question.id)
                  ? "border-purple-500 bg-purple-50 text-purple-700"
                  : "border-slate-200 text-slate-600 hover:border-slate-300"
              }`}
            >
              {markedForReview.has(question.id) ? "✓ Marked for Review" : "Mark for Review"}
            </button>

            {currentIndex !== questions.length - 1 && (
              <button onClick={markForReviewAndNext} className="btn-secondary">
                Mark for Review &amp; Next
              </button>
            )}

            {currentIndex === questions.length - 1 ? (
              <button
                onClick={() => {
                  if (confirm("Are you sure you want to submit the test?")) handleSubmit();
                }}
                disabled={submitting || pendingSubmit}
                className="btn-primary bg-green-600 hover:bg-green-700"
              >
                {pendingSubmit ? (submitError ? "Waiting for internet..." : "Submitting...") : "Submit Test"}
              </button>
            ) : (
              <button
                onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                className="btn-primary"
              >
                Next →
              </button>
            )}
          </div>
        </div>

        {/* Question palette */}
        <div className="card h-fit p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">Question Palette</h3>
            <span className="text-xs font-medium text-slate-500">
              {totalAnswered}/{questions.length} answered
              {totalMarked > 0 ? ` · ${totalMarked} marked` : ""}
            </span>
          </div>

          {sectionCount > 1 && (
            <div className="mt-3 flex gap-1.5">
              {Array.from({ length: sectionCount }).map((_, s) => {
                const start = s * PALETTE_SECTION_SIZE + 1;
                const end = Math.min(questions.length, start + PALETTE_SECTION_SIZE - 1);
                return (
                  <button
                    key={s}
                    onClick={() => setPaletteSection(s)}
                    className={`flex-1 rounded-md px-2 py-1.5 text-xs font-semibold transition ${
                      paletteSection === s
                        ? "bg-navy-900 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {start}-{end}
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-4 grid grid-cols-6 gap-2 lg:grid-cols-5">
            {questions.slice(sectionStart, sectionEnd).map((q, i) => {
              const idx = sectionStart + i;
              const isCurrent = idx === currentIndex;
              const state = questionState(q);
              return (
                <button
                  key={q.id}
                  onClick={() => goToIndex(idx)}
                  className={`flex h-9 w-9 items-center justify-center rounded-lg text-xs font-semibold transition ${
                    isCurrent ? "ring-2 ring-offset-1 ring-brand-600" : ""
                  } ${paletteStateClasses[state]}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="mt-4 space-y-1.5 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded bg-green-500" /> Answered
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded bg-red-500" /> Not Answered
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded bg-purple-500" /> Marked for Review
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded bg-orange-500" /> Answered &amp; Marked for Review
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded bg-slate-100" /> Not Visited
            </div>
          </div>

          <button
            onClick={() => {
              if (confirm("Are you sure you want to submit the test?")) handleSubmit();
            }}
            disabled={submitting || pendingSubmit}
            className="btn-primary mt-6 w-full bg-green-600 hover:bg-green-700"
          >
            {pendingSubmit ? (submitError ? "Waiting for internet..." : "Submitting...") : "Submit Test"}
          </button>
        </div>
      </div>
    </div>
  );
}
