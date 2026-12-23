"use client";

import { useState } from "react";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { PLANS, PlanKey } from "@/lib/plans";

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function CheckoutButton({
  planKey,
  studentName,
  studentEmail,
  label,
  className,
}: {
  planKey: PlanKey;
  studentName?: string;
  studentEmail?: string;
  label?: string;
  className?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const plan = PLANS[planKey];

  async function handlePay() {
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planKey }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Kuch gadbad ho gayi. Dobara koshish kijiye.");
        setLoading(false);
        return;
      }

      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        order_id: data.orderId,
        name: "Aspire Academy",
        description: data.planName || plan.name,
        prefill: {
          name: studentName || "",
          email: studentEmail || "",
        },
        theme: { color: "#f59e0b" },
        handler: async function (response: any) {
          const verifyRes = await fetch("/api/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          const verifyData = await verifyRes.json();

          if (verifyRes.ok) {
            router.push("/dashboard?payment=success");
            router.refresh();
          } else {
            setError("Payment ho gaya, par verify nahi ho paya. Support se sampark karein.");
          }
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
      setLoading(false);
    } catch (e) {
      setError("Network error. Dobara koshish kijiye.");
      setLoading(false);
    }
  }

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <button
        onClick={handlePay}
        disabled={loading}
        className={className || "btn-primary w-full py-3.5 text-base"}
      >
        {loading ? "Ruko, Load Ho Raha Hai..." : (label || `Subscribe — ₹${plan.price.toLocaleString("en-IN")}`)}
      </button>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </>
  );
}
