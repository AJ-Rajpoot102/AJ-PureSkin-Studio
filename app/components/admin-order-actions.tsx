// components/admin-order-actions.tsx
"use client";

import { useState } from "react";

type Props = {
  orderId: string;
  currentStatus: string;
  currentPaymentStatus: string;
};

const ORDER_STATUS_OPTIONS = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "RETURNED",
  "CANCELLED",
];

const PAYMENT_STATUS_OPTIONS = ["PENDING", "VERIFIED", "REJECTED"];

export function AdminOrderActions({
  orderId,
  currentStatus,
  currentPaymentStatus,
}: Props) {
  const [status, setStatus] = useState(currentStatus);
  const [paymentStatus, setPaymentStatus] = useState(currentPaymentStatus);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    try {
      setSaving(true);
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, paymentStatus }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(data.message || "Error updating order");
        setSaving(false);
        return;
      }

      setSaving(false);
    } catch (err) {
      console.error(err);
      alert("Error updating order");
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-wrap gap-2 items-center text-xs pt-2 border-t mt-2">
      <div className="flex items-center gap-1">
        <span className="font-semibold">Order status:</span>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="border rounded-md px-2 py-1 text-xs"
        >
          {ORDER_STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-1">
        <span className="font-semibold">Payment:</span>
        <select
          value={paymentStatus}
          onChange={(e) => setPaymentStatus(e.target.value)}
          className="border rounded-md px-2 py-1 text-xs"
        >
          {PAYMENT_STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        onClick={handleSave}
        disabled={saving}
        className="ml-auto px-3 py-1 rounded-md bg-blue-600 text-white text-xs font-medium hover:bg-blue-500 disabled:opacity-60"
      >
        {saving ? "Saving..." : "Save"}
      </button>
    </div>
  );
}
