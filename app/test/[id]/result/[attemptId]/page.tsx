import Link from "next/link";
import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { createClient } from "@/lib/supabase/server";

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
    .select("*, questions(question_text, option_a, option_b, option_c, option_d, correct_option, explanation)")
    .eq("attempt_id", params.attemptId);

  return (
    <>
      <Navbar />
      <main className="container-page py-10">
        <div className="card p-8 text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">
            {(attempt as any).tests?.title}
          </p>
          <div className="mt-4 text-5xl font-extrabold text-slate-900">
            {attempt.score}%
          </div>
          <div className="mt-6 grid grid-cols-3 gap-4 text-sm sm:max-w-md sm:mx-auto">
            <div className="rounded-lg bg-green-50 p-3">
              <div className="text-xl font-bold text-green-700">{attempt.correct_count}</div>
              <div className="text-green-700">Sahi</div>
            </div>
            <div className="rounded-lg bg-red-50 p-3">
              <div className="text-xl font-bold text-red-700">{attempt.wrong_count}</div>
              <div className="text-red-700">Galat</div>
            </div>
            <div className="rounded-lg bg-slate-100 p-3">
              <div className="text-xl font-bold text-slate-600">{attempt.unattempted_count}</div>
              <div className="text-slate-600">Chhoda</div>
            </div>
          </div>
          <Link href="/dashboard" className="btn-primary mt-8 inline-flex">
            Dashboard Par Wapas Jaayein
          </Link>
        </div>

        <div className="mt-8">
          <h2 className="text-lg font-semibold text-slate-900">Jawab Dekhiye</h2>
          <div className="mt-4 space-y-4">
            {answers?.map((a: any, idx: number) => {
              const q = a.questions;
              return (
                <div key={a.id} className="card p-5">
                  <p className="text-sm font-medium text-slate-900">
                    {idx + 1}. {q.question_text}
                  </p>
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
                          {isCorrectOpt && <span className="ml-2 text-xs font-semibold text-green-700">✓ Sahi Jawab</span>}
                          {isSelectedOpt && !isCorrectOpt && <span className="ml-2 text-xs font-semibold text-red-700">Aapka Jawab</span>}
                        </div>
                      );
                    })}
                  </div>
                  {q.explanation && (
                    <p className="mt-3 rounded-lg bg-blue-50 px-3 py-2 text-xs text-blue-800">
                      💡 {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
