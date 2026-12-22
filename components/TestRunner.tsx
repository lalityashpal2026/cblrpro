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

export default function TestRunner({
  test,
  questions,
}: {
  test: Test;
  questions: Question[];
}) {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, "A" | "B" | "C" | "D">>({});
  const [secondsLeft, setSecondsLeft] = useState(test.duration_minutes * 60);
  const [submitting, setSubmitting] = useState(false);
  const submittedRef = useRef(false);

  const handleSubmit = useCallback(async () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);

    const res = await fetch(`/api/tests/${test.id}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers }),
    });
    const data = await res.json();

    if (res.ok) {
      router.push(`/test/${test.id}/result/${data.attemptId}`);
    } else {
      setSubmitting(false);
      submittedRef.current = false;
      alert("Submit karne mein dikkat aayi. Dobara koshish kijiye.");
    }
  }, [answers, router, test.id]);

  // Timer
  useEffect(() => {
    if (secondsLeft <= 0) {
      handleSubmit();
      return;
    }
    const timer = setInterval(() => {
      setSecondsLeft((s) => s - 1);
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

  function selectOption(opt: "A" | "B" | "C" | "D") {
    setAnswers((prev) => ({ ...prev, [question.id]: opt }));
  }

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
                      selected ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300 text-slate-500"
                    }`}
                  >
                    {opt}
                  </span>
                  <span className="text-slate-800">{text}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-8 flex items-center justify-between">
            <button
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              disabled={currentIndex === 0}
              className="btn-secondary disabled:opacity-40"
            >
              ← Pichla
            </button>

            {currentIndex === questions.length - 1 ? (
              <button
                onClick={() => {
                  if (confirm("Kya aap test submit karna chahte hain?")) handleSubmit();
                }}
                disabled={submitting}
                className="btn-primary bg-green-600 hover:bg-green-700"
              >
                {submitting ? "Submit Ho Raha Hai..." : "Test Submit Karein"}
              </button>
            ) : (
              <button
                onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                className="btn-primary"
              >
                Agla →
              </button>
            )}
          </div>
        </div>

        {/* Question palette */}
        <div className="card h-fit p-5">
          <h3 className="text-sm font-semibold text-slate-900">Sawalon Ki Soochi</h3>
          <div className="mt-4 grid grid-cols-6 gap-2 lg:grid-cols-5">
            {questions.map((q, idx) => {
              const answered = !!answers[q.id];
              const isCurrent = idx === currentIndex;
              return (
                <button
                  key={q.id}
                  onClick={() => setCurrentIndex(idx)}
                  className={`flex h-9 w-9 items-center justify-center rounded-lg text-xs font-semibold ${
                    isCurrent
                      ? "ring-2 ring-brand-600"
                      : ""
                  } ${
                    answered
                      ? "bg-green-100 text-green-800"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
          <div className="mt-4 space-y-1.5 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded bg-green-100" /> Answered
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded bg-slate-100" /> Not Answered
            </div>
          </div>

          <button
            onClick={() => {
              if (confirm("Kya aap test submit karna chahte hain?")) handleSubmit();
            }}
            disabled={submitting}
            className="btn-primary mt-6 w-full bg-green-600 hover:bg-green-700"
          >
            {submitting ? "Submit Ho Raha Hai..." : "Test Submit Karein"}
          </button>
        </div>
      </div>
    </div>
  );
}
