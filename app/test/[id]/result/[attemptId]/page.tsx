import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ResultTabs from "@/components/ResultTabs";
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

// Half-dial gauge: 0 on the left, total marks (450) on the right, needle shows the score.
const CX = 170;
const CY = 170;
const R = 110;
const BAND = 22;

function pt(r: number, deg: number) {
  const rad = (deg * Math.PI) / 180;
  return { x: CX + r * Math.cos(rad), y: CY + r * Math.sin(rad) };
}

// Arc along the top half: 180deg = left end, 360deg = right end.
function arc(r: number, fromDeg: number, toDeg: number) {
  const a = pt(r, fromDeg);
  const b = pt(r, toDeg);
  const large = toDeg - fromDeg > 180 ? 1 : 0;
  return `M ${a.x.toFixed(2)} ${a.y.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
}

function ScoreGauge({
  marks,
  totalMarks,
  percent,
}: {
  marks: number;
  totalMarks: number;
  percent: number;
}) {
  const frac = totalMarks > 0 ? Math.min(Math.max(marks / totalMarks, 0), 1) : 0;
  const rotate = 180 * frac; // needle is drawn pointing at 0 (left); this turns it clockwise
  const fillSweep = frac > 0 ? Math.max(180 * frac, 2) : 0;
  const needleLen = R - 6;

  const ticks = Array.from({ length: 21 }, (_, i) => ({ i, deg: 180 + 9 * i, major: i % 4 === 0 }));
  const labels = Array.from({ length: 6 }, (_, i) => ({
    i,
    deg: 180 + 36 * i,
    value: Math.round((totalMarks * i) / 5),
  }));

  return (
    <div
      className="mx-auto mt-4 w-full max-w-md"
      role="img"
      aria-label={`Marks ${marks} out of ${totalMarks} (${percent}%)`}
    >
      <svg viewBox="0 0 340 196" className="w-full">
        <defs>
          <linearGradient id="gaugeBand" gradientUnits="userSpaceOnUse" x1={CX - R} y1="0" x2={CX + R} y2="0">
            <stop offset="0" stopColor="#ef4444" />
            <stop offset="0.5" stopColor="#fbbf24" />
            <stop offset="1" stopColor="#22c55e" />
          </linearGradient>
        </defs>

        {/* full scale, dimmed */}
        <path d={arc(R, 180, 360)} fill="none" stroke="url(#gaugeBand)" strokeWidth={BAND} opacity="0.3" />
        {/* the part the student has scored, bright */}
        {fillSweep > 0 && (
          <path d={arc(R, 180, 180 + fillSweep)} fill="none" stroke="url(#gaugeBand)" strokeWidth={BAND} />
        )}

        {ticks.map((t) => {
          const p1 = pt(R + 16, t.deg);
          const p2 = pt(R + (t.major ? 28 : 22), t.deg);
          return (
            <line
              key={t.i}
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              stroke={t.major ? "#78716c" : "#d6cfc4"}
              strokeWidth={t.major ? 2 : 1.5}
              strokeLinecap="round"
            />
          );
        })}

        {labels.map((l) => {
          const p = pt(R + 44, l.deg);
          return (
            <text
              key={l.i}
              x={p.x}
              y={p.y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="13"
              fontWeight="700"
              fill="#57534e"
            >
              {l.value}
            </text>
          );
        })}

        {/* needle: sweeps from 0 to the score when the page opens */}
        <g transform={`rotate(${rotate} ${CX} ${CY})`}>
          <polygon
            points={`${CX},${CY - 7} ${CX - needleLen},${CY} ${CX},${CY + 7}`}
            fill="#1e293b"
            stroke="#ffffff"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <animateTransform
            attributeName="transform"
            type="rotate"
            from={`0 ${CX} ${CY}`}
            to={`${rotate} ${CX} ${CY}`}
            dur="1.4s"
            begin="0s"
            fill="freeze"
            calcMode="spline"
            keyTimes="0;1"
            keySplines="0.2 0.8 0.2 1"
          />
        </g>
        <circle cx={CX} cy={CY} r="14" fill="#1e293b" stroke="#ffffff" strokeWidth="3" />
        <circle cx={CX} cy={CY} r="5" fill="#ffffff" />
      </svg>

      <div className="-mt-1 text-center">
        <div className="text-6xl font-extrabold leading-none tracking-tight text-slate-900">{marks}</div>
        <div className="mt-2 text-base font-semibold text-stone-600">out of {totalMarks} marks</div>
        <div className="mt-3 inline-block rounded-full bg-white/70 px-3 py-1 text-xs font-semibold text-stone-700 ring-1 ring-stone-300">
          {percent}% score
        </div>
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
    <section className="mt-8">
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
        {/* Score banner with three tabs (Correct / Not Attempted / Incorrect); only the chosen list is shown. */}
        <ResultTabs
          title={(attempt as any).tests?.title || ""}
          gauge={
            <ScoreGauge
              marks={marks}
              totalMarks={totalMarks}
              percent={Number(Number(attempt.score).toFixed(1))}
            />
          }
          counts={{
            correct: attempt.correct_count,
            skipped: attempt.unattempted_count,
            wrong: attempt.wrong_count,
          }}
          panels={{
            correct: <Section tone="correct" items={correctItems} />,
            skipped: <Section tone="skipped" items={skippedItems} />,
            wrong: <Section tone="wrong" items={wrongItems} />,
          }}
        />
      </main>
      <Footer />
    </>
  );
}
