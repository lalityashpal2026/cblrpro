import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { createClient } from "@/lib/supabase/server";

// Creates a Razorpay order for the ₹1000 / 1-year test series.
// Called from the client right before opening the Razorpay checkout popup.
export async function POST() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Login required" }, { status: 401 });
  }

  const amountRupees = Number(process.env.NEXT_PUBLIC_TEST_SERIES_PRICE || "1000");

  const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID!,
    key_secret: process.env.RAZORPAY_KEY_SECRET!,
  });

  const order = await razorpay.orders.create({
    amount: amountRupees * 100, // paise
    currency: "INR",
    receipt: `rcpt_${user.id.slice(0, 8)}_${Date.now()}`,
    notes: { user_id: user.id },
  });

  // Save a "pending" row so we can verify + update it after payment
  await supabase.from("subscriptions").insert({
    user_id: user.id,
    amount_paid: amountRupees,
    razorpay_order_id: order.id,
    status: "pending",
  });

  return NextResponse.json({
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    keyId: process.env.RAZORPAY_KEY_ID,
  });
}
