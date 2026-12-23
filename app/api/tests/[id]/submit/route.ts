import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { PLANS } from "@/lib/plans";

export async function POST(request: Request, { params }: { params: { id: string } }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Login required" }, { status: 401 });
  }

  const { data: test } = await supabase
    .from("tests")
    .select("id, exam_type, is_free")
    .eq("id", params.id)
    .single();

  if (!test) {
    return NextResponse.json({ error: "Test not found" }, { status: 404 });
  }

  // re-check active access server-side (never trust the client)
  const { data: activeSubs } = await supabase
    .from("subscriptions")
    .select("plan_type")
    .eq("user_id", user.id)
    .eq("status", "active")
    .gt("expires_at", new Date().toISOString());

  const allowedExamTypes = new Set(
    (activeSubs || []).map((s) => PLANS[s.plan_type as keyof typeof PLANS]?.examType).filter(Boolean)
  );
  const hasAccess =
    test.is_free || test.exam_type === "both" || allowedExamTypes.has(test.exam_type);

  if (!hasAccess) {
    return NextResponse.json({ error: "No active subscription for this test" }, { status: 403 });
  }

  const { answers } = (await request.json()) as {
    answers: Record<string, "A" | "B" | "C" | "D">;
  };

  const { data: questions } = await supabase
    .from("questions")
    .select("id, correct_option")
    .eq("test_id", params.id);

  if (!questions || questions.length === 0) {
    return NextResponse.json({ error: "Test not found" }, { status: 404 });
  }

  let correctCount = 0;
  let wrongCount = 0;
  let unattemptedCount = 0;

  const answerRows = questions.map((q) => {
    const selected = answers[q.id];
    let isCorrect: boolean | null = null;

    if (!selected) {
      unattemptedCount++;
    } else if (selected === q.correct_option) {
      correctCount++;
      isCorrect = true;
    } else {
      wrongCount++;
      isCorrect = false;
    }

    return {
      question_id: q.id,
      selected_option: selected || null,
      is_correct: isCorrect,
    };
  });

  const score = Math.round((correctCount / questions.length) * 10000) / 100; // 2 decimal places

  const { data: attempt, error: attemptError } = await supabase
    .from("test_attempts")
    .insert({
      user_id: user.id,
      test_id: params.id,
      submitted_at: new Date().toISOString(),
      score,
      total_questions: questions.length,
      correct_count: correctCount,
      wrong_count: wrongCount,
      unattempted_count: unattemptedCount,
    })
    .select()
    .single();

  if (attemptError || !attempt) {
    return NextResponse.json({ error: attemptError?.message || "Could not save attempt" }, { status: 500 });
  }

  const rowsWithAttemptId = answerRows.map((r) => ({ ...r, attempt_id: attempt.id }));
  await supabase.from("answers").insert(rowsWithAttemptId);

  return NextResponse.json({ attemptId: attempt.id, score });
}
