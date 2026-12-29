"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { claimDeviceSession, isLoginInProgress } from "@/lib/deviceSession";

const CHECK_EVERY_MS = 60_000;
const PROTECTED = ["/dashboard", "/test", "/admin"];

// Runs quietly on every page. While a student is logged in it
//  1. tells the server "this device is still in use" (keeps the one-device lock fresh), and
//  2. logs this device out if the account was taken over by another device.
export default function DeviceGuard() {
  useEffect(() => {
    const supabase = createClient();
    let hadSession = false;
    let leaving = false;

    function leave() {
      if (leaving) return;
      leaving = true;
      window.location.href = "/login?reason=other_device";
    }

    async function check() {
      if (leaving || isLoginInProgress()) return;
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        // we had a session on this page and now it is gone (revoked elsewhere)
        const onProtected = PROTECTED.some((p) => window.location.pathname.startsWith(p));
        if (hadSession && onProtected) leave();
        return;
      }
      hadSession = true;

      if (isLoginInProgress()) return;
      const result = await claimDeviceSession(supabase);
      if (result === "busy" || result === "ended") {
        await supabase.auth.signOut({ scope: "local" });
        leave();
      }
    }

    check();
    const timer = window.setInterval(check, CHECK_EVERY_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") check();
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  return null;
}
