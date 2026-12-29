import { NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { bucketFor, parseAudience } from "@/lib/resources";

async function requireAdmin() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const admin = createAdminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .single();

  return profile?.is_admin ? user : null;
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const user = await requireAdmin();
  if (!user) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const { is_published } = await request.json();
  const admin = createAdminClient();

  const { error } = await admin
    .from("resources")
    .update({ is_published })
    .eq("id", params.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const user = await requireAdmin();
  if (!user) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const admin = createAdminClient();

  const { data: resource } = await admin
    .from("resources")
    .select("storage_path, audience")
    .eq("id", params.id)
    .single();

  if (resource?.storage_path) {
    // remove the file from whichever bucket this resource was uploaded to
    const bucket = bucketFor(parseAudience(resource.audience));
    await admin.storage.from(bucket).remove([resource.storage_path]).catch(() => {});
  }

  const { error } = await admin.from("resources").delete().eq("id", params.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
