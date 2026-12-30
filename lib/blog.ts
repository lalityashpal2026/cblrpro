// Shared helpers for the Blog section.

// Turns a title into a URL-safe slug: "CBLR Exam Date 2027!" -> "cblr-exam-date-2027"
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

// Content is stored as plain text; blank lines separate paragraphs.
// Kept intentionally simple (no markdown library) for a first version.
export function paragraphsOf(content: string): string[] {
  return content
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}
