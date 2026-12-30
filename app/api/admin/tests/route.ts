import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = createClient();
  const body = await request.json();

  const { data, error } = await supabase
    .from("tests")
    .insert({
      title: body.title,
      category: body.category,
      exam_type: body.exam_type || "both",
      duration_minutes: body.duration_minutes,
      display_order: body.display_order || 0,
      is_free: !!body.is_free,
      folder_name:
        body.category === "sectional" && body.folder_name && body.folder_name.trim() !== ""
          ? body.folder_name.trim()
          : null,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ test: data });
}
