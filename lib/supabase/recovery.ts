// Password-reset client: implicit flow, nothing stored. The reset link then works even if the
// student opens the email on a different phone/browser than the one that asked for it.
import { createClient } from "@supabase/supabase-js";

export function createRecoveryClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { flowType: "implicit", persistSession: false } }
  );
}
