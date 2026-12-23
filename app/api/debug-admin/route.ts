import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";

// TEMPORARY debug route — safe to delete once the admin-access issue is resolved.
export async function GET(request: NextRequest) {
  const uid = request.nextUrl.searchParams.get("uid");
  if (!uid) {
    return NextResponse.json({ error: "no uid provided" }, { status: 400 });
  }

  try {
    const adminDb = createAdminClient();
    const { data, error } = await adminDb
      .from("profiles")
      .select("id, is_admin, full_name")
      .eq("id", uid)
      .single();

    if (error) {
      return NextResponse.json({ error: error.message, code: error.code });
    }
    return NextResponse.json({ data });
  } catch (e: any) {
    return NextResponse.json({ error: "service-role client failed: " + e.message });
  }
}
