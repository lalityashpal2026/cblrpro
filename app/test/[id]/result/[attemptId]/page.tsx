import Link from "next/link";
import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { createClient } from "@/lib/supabase/server";

// CBLR paper: 150 questions x 3 marks = 450 marks. No negative marking.
const MARKS_PER_QUESTION = 3;

type Tone = "correct" | "wrong" | "skipped";

// Full class names are written out (not built dynamically) so Tailwind keeps them.
const TONES: Record<
  Tone,
  {
    id: string;
    emoji: string;
    title: string;
    subtitle: string;
    header: string;
    badge: string;
    card: string;
    qNo: string;
    chip: string;
    empty: string;
  }
> = {
  correct: {
    id: "correct",
    emoji: "✅",
    title: "Correct Answers",
    subtitle: "Questions you got right",
    header: "bg-gradient-to-r from-emerald-500 to-green-600 text-white",
    badge: "bg-white/25 text-white",
    card: "border-l-4 border-l-green-500",
    qNo: "bg-green-100 text-green-700",
    chip: "border-green-300 bg-green-50 text-green-700 hover:bg-green-100",
    empty: "No correct answers this time — review the explanations below and try again!",
  },
  wrong: {
    id: "wrong",
    emoji: "❌",
    title: "Incorrect Answers",
    subtitle: "Questions to revise — study the explanations",
    header: "bg-gradient-to-r from-rose-500 to-red-600 text-white",
    badge: "bg-white/25 text-white",
    card: "border-l-4 border-l-red-500",
    qNo: "bg-red-100 text-red-700",
    chip: "border-red-300 bg-red-50 text-red-700 hover:bg-red-100",
    empty: "No incorrect answers — excellent work! 🎉",
  },
  skipped: {
    id: "skipped",
    emoji: "⏭️",
    title: "Not Attempted",
    subtitle: "Questions you left unanswered",
    header: "bg-gradient-to-r from-amber-500 to-orange-500 text-white",
    badge: "bg-white/25 text-white",
    card: "border-l-4 border-l-amber-400",
    qNo: "bg-amber-100 text-amber-700",
    chip: "border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100",
    empty: "You attempted every question. 👏",
  },
};

// Donut meter: green / red / amber arcs sized by count, score in the centre.
function ScoreMeter({
  score,
  marks,
  totalMarks,
  correct,
  wrong,
  skipped,
}: {
  score: number;
  marks: number;
  totalMarks: number;
  correct: number;
  wrong: number;
  skipped: number;
}) {
  const total = correct + wrong + skipped || 1;
  const R = 78;
  const C = 2 * Math.PI * R;
  const segs = [
    { n: correct, color: "#4ade80" },
    { n: wrong, color: "#f87171" },
    { n: skipped, color: "#fcd34d" },
  ].filter((s) => s.n > 0);
  const gap = segs.length > 1 ? 4 : 0;
  let offset = 0;

  return (
    <div
      className="relative mx-auto mt-6 h-56 w-56 rounded-full bg-white/10 p-2 shadow-inner"
      role="img"
      aria-label={`Marks ${marks} out of ${totalMarks} (${score}%): ${correct} correct, ${wrong} incorrect, ${skipped} not attempted`}
    >
      <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90">
        <circle cx="100" cy="100" r={R} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="20" />
        {segs.map((s, i) => {
          const len = (s.n / total) * C;
          const dash = Math.max(len - gap, 0.5);
          const el = (
            <circle
              key={i}
              cx="100"
              cy="100"
              r={R}
              fill="none"
              stroke={s.color}
              strokeWidth="20"
              strokeDasharray={`${dash} ${C - dash}`}
              strokeDashoffset={-offset}
            />
          );
          offset += len;
          return el;
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-5xl font-extrabold leading-none">{marks}</span>
        <span className="mt-1 text-lg font-bold text-white/90">out of {totalMarks}</span>
        <span className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-white/80">
          Marks · {score}%
        </span>
      </div>
    </div>
  );
}

function QuestionCard({ a, number, tone }: { a: any; number: number; tone: Tone }) {
  const q = a.questions;
  const t = TONES[tone];
  return (
    <div className={`card p-5 ${t.card}`}>
      <div className="flex items-start gap-3">
        <span className={`shrink-0 rounded-md px-2 py-1 text-xs font-bold ${t.qNo}`}>Q{number}</span>
        <p className="text-sm font-medium text-slate-900">{q.question_text}</p>
      </div>

      {tone === "skipped" && (
        <p className="mt-3 inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
          Not attempted
        </p>
      )}

      <div className="mt-3 space-y-2 text-sm">
        {(["A", "B", "C", "D"] as const).map((opt) => {
          const text = q[`option_${opt.toLowerCase()}`];
          const isCorrectOpt = q.correct_option === opt;
          const isSelectedOpt = a.selected_option === opt;
          return (
            <div
              key={opt}
              className={`rounded-lg border px-3 py-2 ${
                isCorrectOpt
                  ? "border-green-400 bg-green-50"
                  : isSelectedOpt
                  ? "border-red-400 bg-red-50"
                  : "border-slate-200"
              }`}
            >
              <span className="font-semibold">{opt}.</span> {text}
              {isCorrectOpt && (
                <span className="ml-2 text-xs font-semibold text-green-700">✓ Correct Answer</span>
              )}
              {isSelectedOpt && !isCorrectOpt && (
                <span className="ml-2 text-xs font-semibold text-red-700">✗ Your Answer</span>
              )}
              {isSelectedOpt && isCorrectOpt && (
                <span className="ml-2 text-xs font-semibold text-green-700">(Your Answer)</span>
              )}
            </div>
          );
        })}
      </div>

      {q.explanation && (
        <div className="mt-3 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs text-blue-800">
          <span className="font-semibold">💡 Explanation: </span>
          {q.explanation}
        </div>
      )}
    </div>
  );
}

function Section({ tone, items }: { tone: Tone; items: { a: any; number: number }[] }) {
  const t = TONES[tone];
  return (
    <section id={t.id} className="mt-10 scroll-mt-24">
      <div className={`flex items-center justify-between rounded-2xl px-5 py-4 shadow-sm ${t.header}`}>
        <div>
          <h2 className="text-lg font-bold">
            {t.emoji} {t.title}
          </h2>
          <p className="text-xs opacity-90">{t.subtitle}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-sm font-bold ${t.badge}`}>{items.length}</span>
      </div>

      {items.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white px-4 py-6 text-center text-sm text-slate-500">
          {t.empty}
        </p>
      ) : (
        <div className="mt-4 space-y-4">
          {items.map(({ a, number }) => (
            <QuestionCard key={a.id} a={a} number={number} tone={tone} />
          ))}
        </div>
      )}
    </section>
  );
}

export default async function ResultPage({
  params,
}: {
  params: { id: string; attemptId: string };
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: attempt } = await supabase
    .from("test_attempts")
    .select("*, tests(title)")
    .eq("id", params.attemptId)
    .eq("user_id", user!.id)
    .single();

  if (!attempt) {
    redirect("/dashboard");
  }

  const { data: answers } = await supabase
    .from("answers")
    .select(
      "*, questions(question_text, option_a, option_b, option_c, option_d, correct_option, explanation, display_order)"
    )
    .eq("attempt_id", params.attemptId);

  // Same order the student saw in the test, so Q-numbers match.
  const ordered = [...(answers || [])].sort(
    (x: any, y: any) => (x.questions?.display_order ?? 0) - (y.questions?.display_order ?? 0)
  );
  const numbered = ordered.map((a: any, idx: number) => ({ a, number: idx + 1 }));

  const correctItems = numbered.filter(({ a }) => a.is_correct === true);
  const wrongItems = numbered.filter(({ a }) => a.is_correct === false);
  const skippedItems = numbered.filter(({ a }) => a.is_correct === null || a.is_correct === undefined);

  const totalQuestions =
    attempt.total_questions ||
    attempt.correct_count + attempt.wrong_count + attempt.unattempted_count;
  const marks = attempt.correct_count * MARKS_PER_QUESTION;
  const totalMarks = totalQuestions * MARKS_PER_QUESTION;

  return (
    <>
      <Navbar />
      <main className="container-page py-10">
        {/* Score banner */}
        <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-indigo-600 to-purple-600 p-8 text-center text-white shadow-lg">
          <p className="text-sm font-semibold uppercase tracking-wide text-white/80">
            {(attempt as any).tests?.title}
          </p>

          <ScoreMeter
            score={attempt.score}
            marks={marks}
            totalMarks={totalMarks}
            correct={attempt.correct_count}
            wrong={attempt.wrong_count}
            skipped={attempt.unattempted_count}
          />

          {/* Below the meter, right side: Correct, Not Attempted, and Incorrect in the far corner. Tap to jump. */}
          <div className="mt-6 flex justify-center gap-3 text-sm sm:justify-end">
            <a
              href="#correct"
              className="w-28 rounded-xl border-b-4 border-green-500 bg-white/95 p-3 text-center shadow-sm transition hover:-translate-y-0.5 hover:bg-white sm:w-36"
            >
              <div className="text-2xl font-extrabold text-green-600">{attempt.correct_count}</div>
              <div className="font-medium text-green-700">Correct</div>
            </a>
            <a
              href="#skipped"
              className="w-28 rounded-xl border-b-4 border-amber-400 bg-white/95 p-3 text-center shadow-sm transition hover:-translate-y-0.5 hover:bg-white sm:w-36"
            >
              <div className="text-2xl font-extrabold text-amber-600">{attempt.unattempted_count}</div>
              <div className="font-medium leading-tight text-amber-700">Not Attempted</div>
            </a>
            <a
              href="#wrong"
              className="w-28 rounded-xl border-b-4 border-red-500 bg-white/95 p-3 text-center shadow-sm transition hover:-translate-y-0.5 hover:bg-white sm:w-36"
            >
              <div className="text-2xl font-extrabold text-red-600">{attempt.wrong_count}</div>
              <div className="font-medium text-red-700">Incorrect</div>
            </a>
          </div>

          <Link
            href="/dashboard"
            className="mt-8 inline-flex items-center justify-center rounded-lg bg-white px-5 py-3 text-sm font-semibold text-brand-700 shadow-sm transition hover:bg-brand-50"
          >
            Back To Dashboard
          </Link>
        </div>

        {/* Same order as the tiles above: Correct, Not Attempted, Incorrect. Each question shows its explanation. */}
        <Section tone="correct" items={correctItems} />
        <Section tone="skipped" items={skippedItems} />
        <Section tone="wrong" items={wrongItems} />
      </main>
      <Footer />
    </>
  );
}
