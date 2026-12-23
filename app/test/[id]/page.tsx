import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import TestRunner from "@/components/TestRunner";
import { PLANS } from "@/lib/plans";

export default async function TestPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: test } = await supabase
    .from("tests")
    .select("*")
    .eq("id", params.id)
    .eq("is_published", true)
    .single();

  if (!test) {
    redirect("/dashboard");
  }

  // double-check active access (middleware only checks login, not payment/plan)
  const { data: activeSubs } = await supabase
    .from("subscriptions")
    .select("plan_type")
    .eq("user_id", user!.id)
    .eq("status", "active")
    .gt("expires_at", new Date().toISOString());

  const allowedExamTypes = new Set(
    (activeSubs || []).map((s) => PLANS[s.plan_type as keyof typeof PLANS]?.examType).filter(Boolean)
  );

  const hasAccess =
    test.is_free || test.exam_type === "both" || allowedExamTypes.has(test.exam_type);

  if (!hasAccess) {
    redirect("/#pricing");
  }

  const { data: questions } = await supabase
    .from("questions")
    .select("id, question_text, option_a, option_b, option_c, option_d, display_order")
    .eq("test_id", params.id)
    .order("display_order", { ascending: true });

  if (!questions || questions.length === 0) {
    redirect("/dashboard");
  }

  return <TestRunner test={test} questions={questions} />;
}
