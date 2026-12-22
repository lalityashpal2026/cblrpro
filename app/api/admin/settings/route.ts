import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = createClient();
  const { data } = await supabase.from("site_settings").select("*");
  const settings: Record<string, string> = {};
  data?.forEach((row) => (settings[row.key] = row.value));
  return NextResponse.json({ settings });
}

export async function POST(request: Request) {
  const supabase = createClient();
  const body = await request.json();

  const rows = Object.entries(body).map(([key, value]) => ({ key, value: String(value) }));

  const { error } = await supabase.from("site_settings").upsert(rows, { onConflict: "key" });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
