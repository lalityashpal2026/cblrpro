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
    return NextResponse.json({ error: "Naam aur phone number zaroori hai" }, { status: 400 });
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
  const accessKey = process.env.WEB3FORMS_ACCESS_KEY;
  let emailed = false;

  if (accessKey) {
    try {
      const emailRes = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: accessKey,
          subject: "Naya Counselling Request - Aspire Academy",
          from_name: "cblrexam.com Website",
          name: fullName,
          phone,
          message: message || "(koi query nahi likhi)",
        }),
      });
      const emailData = await emailRes.json();
      emailed = !!emailData.success;
    } catch {
      emailed = false;
    }
  }

  return NextResponse.json({ success: true, emailed });
}
