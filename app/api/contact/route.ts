import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Saves the "Book a Free Counselling Call" form to Supabase AND forwards it by
// email using Web3Forms (free, no SMTP/domain setup needed — just an access key).
export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const { fullName, phone, message } = body as {
    fullName?: string;
    phone?: string;
    message?: string;
  };

  if (!fullName || !phone) {
    return NextResponse.json({ error: "Name and phone number are required" }, { status: 400 });
  }

  if (!/^\+\d{1,3}[6-9]\d{9}$/.test(phone)) {
    return NextResponse.json({ error: "Enter a valid mobile number" }, { status: 400 });
  }

  const supabase = createClient();

  // 1. Always save to Supabase first, so nothing is lost even if email fails
  const { error: dbError } = await supabase.from("inquiries").insert({
    full_name: fullName,
    phone,
    message: message || "",
  });

  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 });
  }

  // 2. Try to email it too (not fatal if this fails — data is already saved above)
  const accessKey = process.env.WEB3FORMS_ACCESS_KEY?.trim();
  let emailed = false;
  let emailDebug: any = null;

  if (accessKey) {
    try {
      const emailRes = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: accessKey,
          subject: "New Counselling Request - Aspire Academy",
          from_name: "cblrexam.com Website",
          name: fullName,
          phone,
          message: message || "(no query provided)",
        }),
      });
      const rawText = await emailRes.text();
      let emailData: any = null;
      try {
        emailData = JSON.parse(rawText);
      } catch {
        // Web3Forms didn't return JSON (e.g. an HTML error/block page) — show
        // the status and a snippet of the raw body so the real cause is visible.
        emailed = false;
        emailDebug = {
          nonJsonResponse: true,
          status: emailRes.status,
          bodySnippet: rawText.slice(0, 200),
        };
        return NextResponse.json({ success: true, emailed, emailDebug });
      }
      emailed = !!emailData.success;
      emailDebug = emailData;
    } catch (e: any) {
      emailed = false;
      emailDebug = { fetchError: e.message };
    }
  } else {
    emailDebug = { reason: "WEB3FORMS_ACCESS_KEY not set" };
  }

  // TEMPORARY: emailDebug is returned here only to diagnose why email delivery
  // isn't working — remove this once it's confirmed working.
  return NextResponse.json({ success: true, emailed, emailDebug });
}
