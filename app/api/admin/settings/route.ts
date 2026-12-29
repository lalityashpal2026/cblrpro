import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { NUMERIC_SETTING_KEYS } from "@/lib/pricing";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = createClient();
  const { data } = await supabase.from("site_settings").select("*");
  const settings: Record<string, string> = {};
  data?.forEach((row) => (settings[row.key] = row.value));
  return NextResponse.json({ settings });
}

export async function POST(request: Request) {
  const supabase = createClient();

  // Only admins may change settings (the database also enforces this).
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const { data: profile } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single();
  if (!profile?.is_admin) return NextResponse.json({ error: "Admin only" }, { status: 403 });

  const body = await request.json();
  const clean: Record<string, string> = {};

  for (const [key, raw] of Object.entries(body)) {
    let value = String(raw ?? "").trim();
    if (NUMERIC_SETTING_KEYS.includes(key)) {
      // "₹4,999" -> "4999"; must be a whole number above zero.
      value = value.replace(/[^0-9]/g, "");
      if (!value || parseInt(value, 10) <= 0) {
        return NextResponse.json(
          { error: "Fee and validity must be a number greater than 0 (for example 499)." },
          { status: 400 }
        );
      }
      value = String(parseInt(value, 10));
    }
    clean[key] = value;
  }

  const rows = Object.entries(clean).map(([key, value]) => ({ key, value }));
  const { error } = await supabase.from("site_settings").upsert(rows, { onConflict: "key" });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true, settings: clean });
}
