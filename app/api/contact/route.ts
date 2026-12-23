import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Saves the "Book a Free Counselling Call" form to Supabase.
// Email delivery (Web3Forms) happens separately, directly from the browser —
// Web3Forms blocks server-to-server requests from hosts like Vercel as a bot
// (Cloudflare "Just a moment..." challenge), but accepts normal browser requests.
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

  const { error: dbError } = await supabase.from("inquiries").insert({
    full_name: fullName,
    phone,
    message: message || "",
  });

  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
