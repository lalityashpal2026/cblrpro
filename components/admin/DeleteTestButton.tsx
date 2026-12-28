"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DeleteTestButton({
  testId,
  testTitle,
}: {
  testId: string;
  testTitle: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (
      !confirm(
        `Delete "${testTitle}"? This will also remove all its questions and any student attempts. This cannot be undone.`
      )
    )
      return;

    setLoading(true);
    const res = await fetch(`/api/admin/tests/${testId}`, { method: "DELETE" });
    setLoading(false);

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      alert(body.error || "Failed to delete test.");
      return;
    }

    router.refresh();
  }

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="text-sm font-medium text-red-600 hover:underline disabled:opacity-50"
    >
      {loading ? "Deleting..." : "Delete"}
    </button>
  );
}
