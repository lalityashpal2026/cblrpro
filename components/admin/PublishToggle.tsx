"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function PublishToggle({
  testId,
  isPublished,
}: {
  testId: string;
  isPublished: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function toggle() {
    setLoading(true);
    await fetch(`/api/admin/tests/${testId}/publish`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_published: !isPublished }),
    });
    setLoading(false);
    router.refresh();
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        isPublished ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-600"
      }`}
    >
      {isPublished ? "Live" : "Draft"}
    </button>
  );
}
