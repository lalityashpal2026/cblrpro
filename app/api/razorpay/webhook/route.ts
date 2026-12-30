import { NextResponse } from "next/server";
import crypto from "crypto";
import { createAdminClient } from "@/lib/supabase/server";
import { getPlan } from "@/lib/plans";
import { parsePositiveInt } from "@/lib/pricing";

// Safety-net endpoint: Razorpay calls this server-to-server whenever a
// payment is captured. Normally /api/razorpay/verify (called from the
// student's browser right after checkout) activates the subscription. But
// if the student's browser/network drops between "payment captured" and
// that verify call running, the payment is captured in Razorpay while our
// side never activates it (this is exactly what happened before — the
// subscriptions table had no INSERT/UPDATE policy; that part is fixed, but
// a dropped browser/network can still skip the verify call entirely). This
// webhook independently activates the plan in that case, so no payment can
// be captured without the student's access being unlocked.
//
// One-time setup needed in the Razorpay dashboard (Settings → Webhooks):
//   URL: https://www.cblrexam.com/api/razorpay/webhook
//   Active events: payment.captured
//   Secret: set the same value as RAZORPAY_WEBHOOK_SECRET in Vercel env vars.
export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature") || "";
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

  if (!webhookSecret) {
    // Not configured yet — accept but no-op, rather than erroring on every
    // real payment until the dashboard side is set up.
    return NextResponse.json({ received: true, note: "webhook secret not configured" });
  }

  const expectedSignature = crypto.createHmac("sha256", webhookSecret).update(rawBody).digest("hex");

  if (expectedSignature !== signature) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  let event: any;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  if (event.event !== "payment.captured") {
    return NextResponse.json({ received: true });
  }

  const payment = event.payload?.payment?.entity;
  const orderId = payment?.order_id as string | undefined;
  const paymentId = payment?.id as string | undefined;

  if (!orderId) {
    return NextResponse.json({ received: true });
  }

  const admin = createAdminClient();

  const { data: rows } = await admin
    .from("subscriptions")
    .select("id, status, plan_type")
    .eq("razorpay_order_id", orderId)
    .limit(1);

  const row = rows?.[0];

  // Already activated by the normal verify flow, or we don't recognise this
  // order at all — nothing to do.
  if (!row || row.status === "active") {
    return NextResponse.json({ received: true });
  }

  const plan = getPlan(row.plan_type) || getPlan("fcard_pro")!;

  const { data: durationSetting } = await admin
    .from("site_settings")
    .select("value")
    .eq("key", `${plan.examType}_duration_months`)
    .limit(1);

  const durationMonths = parsePositiveInt(durationSetting?.[0]?.value, plan.durationMonths);

  const startsAt = new Date();
  const expiresAt = new Date();
  expiresAt.setMonth(expiresAt.getMonth() + durationMonths);

  await admin
    .from("subscriptions")
    .update({
      razorpay_payment_id: paymentId,
      status: "active",
      starts_at: startsAt.toISOString(),
      expires_at: expiresAt.toISOString(),
    })
    .eq("id", row.id);

  return NextResponse.json({ received: true });
}
