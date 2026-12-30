import { NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/blog";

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

export async function POST(request: Request) {
  const user = await requireAdmin();
  if (!user) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const title = (body.title as string || "").trim();
  const content = (body.content as string || "").trim();

  if (!title || !content) {
    return NextResponse.json({ error: "Title and content are both required" }, { status: 400 });
  }

  const admin = createAdminClient();
  const baseSlug = slugify(body.slug?.trim() || title);

  // Make sure the slug is unique — append -2, -3... if it's already taken.
  let slug = baseSlug;
  for (let i = 2; i < 50; i++) {
    const { data: existing } = await admin.from("blog_posts").select("id").eq("slug", slug).maybeSingle();
    if (!existing) break;
    slug = `${baseSlug}-${i}`;
  }

  const { data, error } = await admin
    .from("blog_posts")
    .insert({
      title,
      slug,
      excerpt: (body.excerpt as string || "").trim() || null,
      content,
      is_published: !!body.is_published,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ post: data });
}
