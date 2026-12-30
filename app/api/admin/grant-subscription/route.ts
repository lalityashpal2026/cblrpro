import { NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { getPlan } from "@/lib/plans";

async function requireAdmin() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const admin = createAdminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .single();

  return profile?.is_admin ? user : null;
}

// Manually grants/activates a plan for a student by email — for payments
// received outside Razorpay checkout (bank transfer, UPI, cash, or a
// payment that didn't auto-activate for some reason).
export async function POST(request: Request) {
  const adminUser = await requireAdmin();
  if (!adminUser) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const email = (body.email as string || "").trim().toLowerCase();
  const planKey = body.planKey as string;
  const amountPaid = Number(body.amountPaid) || 0;
  const durationMonthsOverride = body.durationMonths ? Number(body.durationMonths) : null;

  const plan = getPlan(planKey);
  if (!email || !plan) {
    return NextResponse.json({ error: "Email and a valid plan are both required" }, { status: 400 });
  }

  const admin = createAdminClient();

  // Student accounts don't store email on the profiles table — it only lives
  // on auth.users, which PostgREST doesn't expose. Look it up via the GoTrue
  // admin API instead, then fetch the matching profile for the full name.
  const { data: usersPage, error: listError } = await admin.auth.admin.listUsers({
    page: 1,
    perPage: 1000,
  });

  const matchedAuthUser = listError
    ? null
    : usersPage.users.find((u) => u.email?.toLowerCase() === email);

  if (!matchedAuthUser) {
    return NextResponse.json(
      { error: `No student account found with the email "${email}". Check the spelling.` },
      { status: 404 }
    );
  }

  const { data: profileRow } = await admin
    .from("profiles")
    .select("full_name")
    .eq("id", matchedAuthUser.id)
    .maybeSingle();

  const userRow = { id: matchedAuthUser.id, full_name: profileRow?.full_name ?? null };

  const durationMonths = durationMonthsOverride || plan.durationMonths;
  const startsAt = new Date();
  const expiresAt = new Date();
  expiresAt.setMonth(expiresAt.getMonth() + durationMonths);

  const { error: insertError } = await admin.from("subscriptions").insert({
    user_id: userRow.id,
    plan_name: plan.name,
    plan_type: plan.key,
    amount_paid: amountPaid,
    status: "active",
    starts_at: startsAt.toISOString(),
    expires_at: expiresAt.toISOString(),
  });

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  return NextResponse.json({
    success: true,
    studentName: userRow.full_name,
    expiresAt: expiresAt.toISOString(),
  });
}
