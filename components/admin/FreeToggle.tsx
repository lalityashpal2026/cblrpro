"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function FreeToggle({
  testId,
  isFree,
}: {
  testId: string;
  isFree: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function toggle() {
    setLoading(true);
    await fetch(`/api/admin/tests/${testId}/free`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_free: !isFree }),
    });
    setLoading(false);
    router.refresh();
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        isFree ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-500"
      }`}
      title="Free tests are visible to every signed-up student, with no paid plan required"
    >
      {isFree ? "Free for All" : "Paid Plan Only"}
    </button>
  );
}
