import { NextResponse } from "next/server";
import crypto from "crypto";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { getPlan } from "@/lib/plans";
import { parsePositiveInt } from "@/lib/pricing";

// Verifies the payment signature Razorpay sends back after checkout,
// then marks the subscription active and sets the plan's expiry (6 or 3 months).
export async function POST(request: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Login required" }, { status: 401 });
  }

  const body = await request.json();
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  if (expectedSignature !== razorpay_signature) {
    return NextResponse.json({ error: "Payment verification failed" }, { status: 400 });
  }

  // Uses the admin (service role) client for the same reason as create-order:
  // subscriptions has no INSERT/UPDATE policy for the logged-in user, only SELECT.
  const admin = createAdminClient();

  // find the pending row we created in create-order to know which plan this was
  const { data: pendingRow, error: findError } = await admin
    .from("subscriptions")
    .select("plan_type")
    .eq("razorpay_order_id", razorpay_order_id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (findError || !pendingRow) {
    return NextResponse.json(
      { error: "Could not find this order. Please contact support with your payment ID." },
      { status: 404 }
    );
  }

  const plan = getPlan(pendingRow?.plan_type || "fcard_pro") || getPlan("fcard_pro")!;

  const { data: durationSetting } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", `${plan.examType}_duration_months`)
    .maybeSingle();

  const durationMonths = parsePositiveInt(durationSetting?.value, plan.durationMonths);

  const startsAt = new Date();
  const expiresAt = new Date();
  expiresAt.setMonth(expiresAt.getMonth() + durationMonths);

  const { error } = await admin
    .from("subscriptions")
    .update({
      razorpay_payment_id,
      status: "active",
      starts_at: startsAt.toISOString(),
      expires_at: expiresAt.toISOString(),
    })
    .eq("razorpay_order_id", razorpay_order_id)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, expiresAt: expiresAt.toISOString() });
}
