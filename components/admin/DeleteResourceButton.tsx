"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DeleteResourceButton({ resourceId }: { resourceId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!confirm("Delete this document? This cannot be undone.")) return;
    setLoading(true);
    await fetch(`/api/admin/resources/${resourceId}`, { method: "DELETE" });
    setLoading(false);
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
