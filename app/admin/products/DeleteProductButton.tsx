/* eslint-disable @typescript-eslint/no-explicit-any */
// app/admin/products/DeleteProductButton.tsx
"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MdDeleteOutline } from "react-icons/md";

type Props = {
  productId: string;
  productTitle: string;
};

export function DeleteProductButton({ productId, productTitle }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (loading) return;

    const ok = window.confirm(
      `Are you sure you want to delete "${productTitle}"?\n\nThis will also remove its reviews, images, cart items, and order items.`
    );
    if (!ok) return;

    try {
      setLoading(true);

      const res = await fetch(`/api/admin/products/${productId}`, {
        method: "DELETE",
      });

      const data = await res.json().catch(() => ({} as any));

      if (!res.ok) {
        alert(data.message || "Failed to delete product.");
        setLoading(false);
        return;
      }

      // Refresh the list
      router.refresh();
    } catch (err) {
      console.error(err);
      alert("Unexpected error while deleting product.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={loading}
      className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
    >
      <MdDeleteOutline className="h-3 w-3" />
      <span>{loading ? "Deleting..." : "Delete"}</span>
    </button>
  );
}
