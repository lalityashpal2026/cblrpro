// Shared helpers for the two resource lists.
//   "public"   -> main website Resource page, visible without login (public storage bucket)
//   "students" -> Student Dashboard Resources, login required (private storage bucket)
import type { SupabaseClient } from "@supabase/supabase-js";

export type Audience = "public" | "students";

export const PUBLIC_BUCKET = "resources";
export const STUDENT_BUCKET = "student-resources";

export function parseAudience(value: unknown): Audience {
  return value === "students" ? "students" : "public";
}

export function bucketFor(audience: Audience): string {
  return audience === "students" ? STUDENT_BUCKET : PUBLIC_BUCKET;
}

// Student files live in a private bucket, so they have no permanent public link.
// This swaps in a temporary signed link (default 1 hour) for each student row.
// Pass only rows the current user is already allowed to see.
export async function attachSignedUrls(
  admin: SupabaseClient,
  rows: any[],
  expiresInSeconds = 3600
): Promise<any[]> {
  const studentRows = rows.filter((r) => r.audience === "students" && r.storage_path);
  if (studentRows.length === 0) return rows;

  const { data } = await admin.storage
    .from(STUDENT_BUCKET)
    .createSignedUrls(
      studentRows.map((r) => r.storage_path),
      expiresInSeconds
    );

  // an entry has no signedUrl if that one file could not be signed - treated as "no link"
  const urlByPath = new Map<string | null, string | null>(
    (data || []).map((d) => [d.path, d.signedUrl])
  );

  return rows.map((r) =>
    r.audience === "students" ? { ...r, file_url: urlByPath.get(r.storage_path) || "" } : r
  );
}
