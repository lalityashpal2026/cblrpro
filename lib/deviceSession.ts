// One student account = one device at a time.
// The rule itself lives in the database function claim_device_session()
// (supabase/migration_7_single_device.sql). If that migration has not been run yet,
// every call here quietly returns "skipped" and logins keep working as before.
import type { SupabaseClient } from "@supabase/supabase-js";

export type DeviceClaim = "ok" | "busy" | "ended" | "skipped";

export const OTHER_DEVICE_TITLE = "This account is already logged in on another device.";
export const OTHER_DEVICE_HELP =
  "Please log out there first. If you cannot reach that device, use the button below to log it out and continue here. (If that device was simply closed without logging out, it frees up by itself in about 10 minutes.)";
export const SESSION_ENDED_NOTICE =
  "You were logged out because this account was logged in on another device. Please login again.";

// true while a login is in progress, so the background check does not interfere
let loginInProgress = false;
export function isLoginInProgress() {
  return loginInProgress;
}

export async function claimDeviceSession(
  supabase: SupabaseClient,
  force = false
): Promise<DeviceClaim> {
  try {
    const { data, error } = await supabase.rpc("claim_device_session", { p_force: force });
    if (error || typeof data !== "string") return "skipped";
    if (data === "ok" || data === "busy" || data === "ended") return data;
    return "skipped";
  } catch {
    return "skipped";
  }
}

export type DeviceLoginResult = "ok" | "busy" | "wrong";

// Login that respects the one-device rule.
//  - "wrong": email/password rejected
//  - "busy": the account is active on another device; this login has been cancelled
//  - "ok": logged in (if force is true, any other device has been logged out)
export async function loginOneDevice(
  supabase: SupabaseClient,
  email: string,
  password: string,
  force = false
): Promise<DeviceLoginResult> {
  loginInProgress = true;
  try {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return "wrong";

    const claim = await claimDeviceSession(supabase, force);
    if (claim === "busy" || claim === "ended") {
      // only this browser's login is removed; the other device stays logged in
      await supabase.auth.signOut({ scope: "local" });
      return "busy";
    }
    return "ok";
  } finally {
    loginInProgress = false;
  }
}
