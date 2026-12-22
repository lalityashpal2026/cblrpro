import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Bulk-add questions to a test. Expects body.questions = array of:
// { question_text, option_a, option_b, option_c, option_d, correct_option, explanation? }
export async function POST(request: Request, { params }: { params: { id: string } }) {
  const supabase = createClient();
  const body = await request.json();
  const questions = body.questions as Array<{
    question_text: string;
    option_a: string;
    option_b: string;
    option_c: string;
    option_d: string;
    correct_option: "A" | "B" | "C" | "D";
    explanation?: string;
  }>;

  if (!questions || questions.length === 0) {
    return NextResponse.json({ error: "Koi sawaal nahi mila" }, { status: 400 });
  }

  const { data: existing } = await supabase
    .from("questions")
    .select("display_order")
    .eq("test_id", params.id)
    .order("display_order", { ascending: false })
    .limit(1);

  let nextOrder = (existing?.[0]?.display_order ?? -1) + 1;

  const rows = questions.map((q) => ({
    test_id: params.id,
    question_text: q.question_text,
    option_a: q.option_a,
    option_b: q.option_b,
    option_c: q.option_c,
    option_d: q.option_d,
    correct_option: q.correct_option,
    explanation: q.explanation || null,
    display_order: nextOrder++,
  }));

  const { error } = await supabase.from("questions").insert(rows);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // keep tests.total_questions in sync
  const { count } = await supabase
    .from("questions")
    .select("*", { count: "exact", head: true })
    .eq("test_id", params.id);

  await supabase.from("tests").update({ total_questions: count || 0 }).eq("id", params.id);

  return NextResponse.json({ success: true, added: rows.length });
}

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data: questions } = await supabase
    .from("questions")
    .select("*")
    .eq("test_id", params.id)
    .order("display_order", { ascending: true });

  const { data: test } = await supabase.from("tests").select("*").eq("id", params.id).single();

  return NextResponse.json({ test, questions });
}
