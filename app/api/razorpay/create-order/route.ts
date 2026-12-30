import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { getPlan } from "@/lib/plans";
import { parsePositiveInt } from "@/lib/pricing";

// Creates a Razorpay order for one of the two plans (F-Card Pro / G-Card Fast-Track).
// Called from the client right before opening the Razorpay checkout popup.
export async function POST(request: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Login required" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const planKey = body.planKey as string;
  const plan = getPlan(planKey);

  if (!plan) {
    return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
  }

  // Purchases for G-Card Fast-Track are paused for now — remove this block
  // to re-enable (also restore the CheckoutButton on the homepage).
  if (planKey === "gcard_fasttrack") {
    return NextResponse.json(
      { error: "This plan is currently unavailable for purchase." },
      { status: 403 }
    );
  }

  // Price can be overridden from site_settings (admin editable) else falls back to lib/plans.ts
  const { data: settingsRows } = await supabase
    .from("site_settings")
    .select("key, value")
    .in("key", [`${plan.examType}_price`]);

  const settingPrice = settingsRows?.find((r) => r.key === `${plan.examType}_price`)?.value;
  const amountRupees = parsePositiveInt(settingPrice, plan.price);

  const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID!,
    key_secret: process.env.RAZORPAY_KEY_SECRET!,
  });

  const order = await razorpay.orders.create({
    amount: amountRupees * 100, // paise
    currency: "INR",
    receipt: `rcpt_${user.id.slice(0, 8)}_${Date.now()}`,
    notes: { user_id: user.id, plan_key: plan.key },
  });

  // Save a "pending" row so we can verify + update it after payment.
  // Uses the admin (service role) client because the subscriptions table's
  // RLS policies only cover SELECT — there is no INSERT policy for the
  // logged-in user, so this write would otherwise fail silently.
  const admin = createAdminClient();
  const { error: insertError } = await admin.from("subscriptions").insert({
    user_id: user.id,
    plan_name: plan.name,
    plan_type: plan.key,
    amount_paid: amountRupees,
    razorpay_order_id: order.id,
    status: "pending",
  });

  if (insertError) {
    return NextResponse.json({ error: "Could not start checkout. Please try again." }, { status: 500 });
  }

  return NextResponse.json({
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    keyId: process.env.RAZORPAY_KEY_ID,
    planName: plan.name,
  });
}
