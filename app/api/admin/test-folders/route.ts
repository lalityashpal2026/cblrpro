import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Returns the distinct folder names already used under Sectional Tests,
// so the "Create New Test" form can offer them as suggestions.
export async function GET() {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("tests")
    .select("folder_name")
    .eq("category", "sectional")
    .not("folder_name", "is", null);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const folders = Array.from(
    new Set((data || []).map((r) => r.folder_name).filter((f): f is string => !!f && f.trim() !== ""))
  ).sort((a, b) => a.localeCompare(b));

  return NextResponse.json({ folders });
}
