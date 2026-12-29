import { NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { bucketFor, parseAudience } from "@/lib/resources";

async function requireAdmin() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  // Use the service-role client for the check itself, same as the admin layout,
  // so it never depends on RLS/cookie-session edge cases.
  const admin = createAdminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .single();

  return profile?.is_admin ? user : null;
}

export async function POST(request: Request) {
  const user = await requireAdmin();
  if (!user) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const formData = await request.formData();
  const title = (formData.get("title") as string) || "";
  const description = (formData.get("description") as string) || "";
  const file = formData.get("file") as File | null;
  // "public" = main website Resource page, "students" = Student Dashboard Resources
  const audience = parseAudience(formData.get("audience"));
  const BUCKET = bucketFor(audience);

  if (!title.trim() || !file) {
    return NextResponse.json({ error: "Title and a file are both required" }, { status: 400 });
  }

  if (file.size > 20 * 1024 * 1024) {
    return NextResponse.json({ error: "File is too large (max 20 MB)" }, { status: 400 });
  }

  const admin = createAdminClient();

  // Make sure the storage bucket exists - safe to call every time, errors if it
  // already exists are ignored.
  // Public list -> public bucket. Student list -> private bucket (no open link).
  await admin.storage.createBucket(BUCKET, { public: audience === "public" }).catch(() => {});

  const ext = (file.name.split(".").pop() || "pdf").toLowerCase().replace(/[^a-z0-9]/g, "");
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext || "pdf"}`;
  const bytes = Buffer.from(await file.arrayBuffer());

  const { error: uploadError } = await admin.storage
    .from(BUCKET)
    .upload(safeName, bytes, { contentType: file.type || "application/octet-stream" });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const { data: urlData } = admin.storage.from(BUCKET).getPublicUrl(safeName);

  const { data, error } = await admin
    .from("resources")
    .insert({
      title: title.trim(),
      description: description.trim() || null,
      // student files have no permanent link; a signed link is made when they are viewed
      file_url: audience === "public" ? urlData.publicUrl : "",
      storage_path: safeName,
      audience,
    })
    .select()
    .single();

  if (error) {
    // Roll back the uploaded file if the DB insert failed, so we don't leave orphan files
    await admin.storage.from(BUCKET).remove([safeName]).catch(() => {});
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ resource: data });
}
