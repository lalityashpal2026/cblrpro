// Helpers for the plan fee / validity values that the admin edits in Settings.
// Admins sometimes type "₹4,999" or "499 " — keep only the digits so the website,
// the checkout and the Razorpay order always agree on the same number.

export function parsePositiveInt(value: unknown, fallback: number): number {
  const digits = String(value ?? "").replace(/[^0-9]/g, "");
  const n = digits ? parseInt(digits, 10) : NaN;
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export function formatINR(n: number): string {
  return n.toLocaleString("en-IN");
}

export function monthsLabel(n: number): string {
  return n === 1 ? "1 month" : `${n} months`;
}

// Settings that must always be a whole number greater than zero.
export const NUMERIC_SETTING_KEYS = [
  "fcard_price",
  "fcard_duration_months",
  "gcard_price",
  "gcard_duration_months",
];
