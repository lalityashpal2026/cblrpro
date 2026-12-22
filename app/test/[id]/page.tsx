import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import TestRunner from "@/components/TestRunner";

export default async function TestPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // double-check active access (middleware only checks login, not payment)
  const { data: activeSub } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("user_id", user!.id)
    .eq("status", "active")
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();

  if (!activeSub) {
    redirect("/test-series");
  }

  const { data: test } = await supabase
    .from("tests")
    .select("*")
    .eq("id", params.id)
    .eq("is_published", true)
    .single();

  if (!test) {
    redirect("/dashboard");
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
