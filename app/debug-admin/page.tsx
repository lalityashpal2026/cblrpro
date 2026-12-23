"use client";

// TEMPORARY debug page — safe to delete once the admin-access issue is resolved.
// Shows exactly what the browser sees for the logged-in user and their profile row,
// plus what the server (service-role, RLS-bypassing) sees for the same id.
// No secrets are shown — only ids, email and the is_admin value.

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function DebugAdminPage() {
  const [output, setOutput] = useState<string>("Loading...");

  useEffect(() => {
    async function run() {
      const supabase = createClient();
      const lines: string[] = [];

      const { data: userData, error: userError } = await supabase.auth.getUser();
      lines.push("=== Browser session ===");
      if (userError) lines.push("auth.getUser() error: " + userError.message);
      lines.push("Logged in: " + (userData.user ? "yes" : "no"));
      if (userData.user) {
        lines.push("user.id: " + userData.user.id);
        lines.push("user.email: " + userData.user.email);
      }

      if (userData.user) {
        lines.push("");
        lines.push("=== Browser query on profiles (RLS applies) ===");
        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("id, is_admin, full_name")
          .eq("id", userData.user.id)
          .single();
        if (profileError) {
          lines.push("error: " + profileError.message + " (code: " + profileError.code + ")");
        } else {
          lines.push(JSON.stringify(profile));
        }

        lines.push("");
        lines.push("=== Server query on profiles (service-role, bypasses RLS) ===");
        try {
          const res = await fetch("/api/debug-admin?uid=" + encodeURIComponent(userData.user.id));
          const serverResult = await res.json();
          lines.push(JSON.stringify(serverResult));
        } catch (e: any) {
          lines.push("fetch error: " + e.message);
        }
      }

      setOutput(lines.join("\n"));
    }
    run();
  }, []);

  return (
    <div style={{ padding: 24, fontFamily: "monospace", whiteSpace: "pre-wrap", fontSize: 14 }}>
      <h1 style={{ fontSize: 18, fontWeight: "bold", marginBottom: 12 }}>Admin Debug Page (temporary)</h1>
      {output}
    </div>
  );
}
