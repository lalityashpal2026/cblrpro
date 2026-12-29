// Sends a "Book a Free Counselling Call" request: saved in our database (shows up in
// Admin -> Inquiries) and, if configured, emailed through Web3Forms straight from the browser.

export type CounsellingResult =
  | { ok: true; emailed: boolean }
  | { ok: false; error: string };

export async function submitCounselling(input: {
  name: string;
  countryCode: string;
  phone: string; // 10 digits
  message: string;
}): Promise<CounsellingResult> {
  if (!/^[6-9][0-9]{9}$/.test(input.phone)) {
    return { ok: false, error: "Please enter a valid 10-digit mobile number." };
  }
  const fullPhone = input.countryCode + input.phone;

  let dbOk = false;
  try {
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName: input.name, phone: fullPhone, message: input.message }),
    });
    dbOk = res.ok;
  } catch {
    dbOk = false;
  }
  if (!dbOk) return { ok: false, error: "Something went wrong. Please try again." };

  // Web3Forms access keys are meant to be public; this must run in the browser.
  const key = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY;
  let emailed = false;
  if (key) {
    try {
      const emailRes = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: key,
          subject: "New Counselling Request - Aspire Academy",
          from_name: "cblrexam.com Website",
          name: input.name,
          phone: fullPhone,
          message: input.message || "(no query provided)",
        }),
      });
      const data = await emailRes.json().catch(() => ({}));
      emailed = !!data.success;
    } catch {
      emailed = false;
    }
  }
  return { ok: true, emailed };
}
