// Modified for the independent student store template.
"use client";

import { useState } from "react";
import { uploadImage } from "@/lib/upload-image";

type Props = {
  productId: string;
  orderId: string;
  defaultRating?: number;
};

export function AdminAddReviewForm({
  productId,
  orderId,
  defaultRating = 5,
}: Props) {
  const [rating, setRating] = useState(defaultRating);
  const [comment, setComment] = useState("");
  const [files, setFiles] = useState<FileList | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFiles(e.target.files);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const imageUrls: string[] = [];

      // upload images (optional)
      if (files && files.length > 0) {
        for (let i = 0; i < files.length; i++) {
          const file = files[i];
          imageUrls.push(await uploadImage(file, "products"));
        }
      }

      const res = await fetch("/api/admin/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          orderId,
          rating,
          comment,
          imageUrls,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(data.message || "Error saving review");
        setLoading(false);
        return;
      }

      // reset form
      setComment("");
      setFiles(null);

      const input = document.getElementById(
        `review-files-${productId}-${orderId}`
      ) as HTMLInputElement | null;
      if (input) {
        input.value = "";
      }

      setLoading(false);
    } catch (err) {
      console.error(err);
      alert("Error saving review");
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-3 border-t pt-3 space-y-3 text-xs bg-slate-50 rounded-md p-3"
    >
      <p className="font-semibold text-slate-800 text-sm">
        Delivery review (only visible to admin for now)
</p>

      <div className="flex items-center gap-2">
        <span className="text-slate-700">Rating:</span>
        <select
          value={rating}
          onChange={(e) => setRating(Number(e.target.value))}
          className="border rounded-md px-2 py-1 text-xs bg-white"
        >
          {[5, 4, 3, 2, 1].map((r) => (
            <option key={r} value={r}>
              {r} / 5
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block mb-1 text-slate-700">Comment (optional)</label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={2}
          className="w-full border rounded-md px-2 py-1 text-xs bg-white"
          placeholder="Delivered in good condition, customer happy, etc."
        />
      </div>

      <div>
        <label className="block mb-1 text-slate-700">
          Delivery images (optional)
        </label>
        <input
          id={`review-files-${productId}-${orderId}`}
          type="file"
          multiple
          accept="image/*"
          onChange={handleFilesChange}
          className="text-xs"
        />
        <p className="text-[11px] text-slate-500 mt-1">
          e.g. parcel picture, product condition, etc.
        </p>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="px-4 py-2 rounded-md bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500 disabled:opacity-60"
      >
        {loading ? "Saving..." : "Save review"}
      </button>
    </form>
  );
}
