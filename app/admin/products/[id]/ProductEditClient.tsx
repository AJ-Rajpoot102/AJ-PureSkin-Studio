// /* eslint-disable @typescript-eslint/no-explicit-any */
// "use client";

// import { useState } from "react";
// import { useRouter } from "next/navigation";

// type ProductPlain = {
//   id: string;
//   title: string;
//   description: string;
//   price: number;
//   stock: number;
//   tags: string[];
//   isFeatured: boolean;
//   images: { id: string; url: string }[];
// };

// export function ProductEditClient({ product }: { product: ProductPlain }) {
//   const router = useRouter();
//   const [form, setForm] = useState({
//     title: product.title,
//     description: product.description,
//     price: product.price.toString(),
//     stock: product.stock.toString(),
//     tags: product.tags.join(", "),
//     isFeatured: product.isFeatured,
//   });

//   const [saving, setSaving] = useState(false);
//   const [message, setMessage] = useState<string | null>(null);

//   const handleChange = (
//     e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
//   ) => {
//     const { name, value, type, checked } = e.target as any;
//     setForm((prev) => ({
//       ...prev,
//       [name]: type === "checkbox" ? checked : value,
//     }));
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setSaving(true);
//     setMessage(null);

//     const price = Number(form.price);
//     const stock = Number(form.stock);
//     const tags = form.tags
//       .split(",")
//       .map((t) => t.trim())
//       .filter(Boolean);

//     try {
//       const res = await fetch(`/api/admin/products/${product.id}`, {
//         method: "PATCH",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           title: form.title,
//           description: form.description,
//           price,
//           stock,
//           tags,
//           isFeatured: form.isFeatured,
//         }),
//       });

//       if (!res.ok) {
//         setMessage("Failed to save changes.");
//       } else {
//         setMessage("Changes saved.");
//         router.refresh();
//       }
//     } catch (err) {
//       console.error(err);
//       setMessage("Unexpected error.");
//     } finally {
//       setSaving(false);
//     }
//   };

//   return (
//     <form
//       onSubmit={handleSubmit}
//       className="space-y-4 rounded-2xl border border-slate-100 bg-white p-4 sm:p-5 shadow-sm text-sm"
//     >
//       <div className="grid gap-3 sm:grid-cols-2">
//         <div>
//           <label className="mb-1 block text-xs font-semibold text-slate-700">
//             Title
//           </label>
//           <input
//             name="title"
//             value={form.title}
//             onChange={handleChange}
//             required
//             className="w-full rounded-md border px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500"
//           />
//         </div>
//         <div>
//           <label className="mb-1 block text-xs font-semibold text-slate-700">
//             Price (Rs)
//           </label>
//           <input
//             name="price"
//             type="number"
//             min={0}
//             value={form.price}
//             onChange={handleChange}
//             required
//             className="w-full rounded-md border px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500"
//           />
//         </div>
//       </div>

//       <div className="grid gap-3 sm:grid-cols-2">
//         <div>
//           <label className="mb-1 block text-xs font-semibold text-slate-700">
//             Stock
//           </label>
//           <input
//             name="stock"
//             type="number"
//             min={0}
//             value={form.stock}
//             onChange={handleChange}
//             required
//             className="w-full rounded-md border px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500"
//           />
//           <p className="mt-1 text-[11px] text-slate-500">
//             Set to <span className="font-semibold">0</span> if product is out
//             of stock. We will block customers from buying it.
//           </p>
//         </div>
//         <div>
//           <label className="mb-1 block text-xs font-semibold text-slate-700">
//             Tags (comma separated)
//           </label>
//           <input
//             name="tags"
//             value={form.tags}
//             onChange={handleChange}
//             className="w-full rounded-md border px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500"
//             placeholder="electronics, kitchen, gift"
//           />
//         </div>
//       </div>

//       <div>
//         <label className="mb-1 block text-xs font-semibold text-slate-700">
//           Description
//         </label>
//         <textarea
//           name="description"
//           rows={4}
//           value={form.description}
//           onChange={handleChange}
//           className="w-full rounded-md border px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500"
//         />
//       </div>

//       <div className="flex items-center gap-2">
//         <input
//           id="isFeatured"
//           name="isFeatured"
//           type="checkbox"
//           checked={form.isFeatured}
//           onChange={handleChange}
//           className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
//         />
//         <label
//           htmlFor="isFeatured"
//           className="text-xs font-medium text-slate-700"
//         >
//           Mark as featured product
//         </label>
//       </div>

//       <button
//         type="submit"
//         disabled={saving}
//         className="inline-flex items-center justify-center rounded-full bg-blue-700 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-600 disabled:opacity-60"
//       >
//         {saving ? "Saving..." : "Save changes"}
//       </button>

//       {message && (
//         <p className="text-xs text-slate-600">
//           {message}
//         </p>
//       )}
//     </form>
//   );
// }
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { HiCheckCircle, HiExclamationTriangle } from "react-icons/hi2";

type ProductPlain = {
  id: string;
  title: string;
  description: string;
  price: number;
  stock: number;
  tags: string[];
  isFeatured: boolean;
  images: { id: string; url: string }[];
};

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function ProductEditClient({ product }: { product: ProductPlain }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [form, setForm] = useState({
    title: product.title,
    description: product.description ?? "",
    price: String(product.price),
    stock: String(product.stock),
    tags: product.tags.join(", "),
    isFeatured: product.isFeatured,
  });

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type, checked } = e.target as any;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    const price = Number(form.price);
    const stock = Number(form.stock);
    const tags = form.tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    if (Number.isNaN(price) || price < 0) {
      setMessage({ type: "err", text: "Price must be a valid number." });
      setSaving(false);
      return;
    }

    if (Number.isNaN(stock) || stock < 0) {
      setMessage({ type: "err", text: "Stock must be a valid number." });
      setSaving(false);
      return;
    }

    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          price,
          stock,
          tags,
          isFeatured: form.isFeatured,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setMessage({ type: "err", text: data.message || "Failed to save changes." });
      } else {
        setMessage({ type: "ok", text: "Changes saved successfully." });
        startTransition(() => router.refresh());
      }
    } catch (err) {
      console.error(err);
      setMessage({ type: "err", text: "Unexpected error while saving." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EASE_OUT }}
      className="space-y-4 rounded-2xl border border-slate-200/70 bg-white/70 p-4 shadow-sm backdrop-blur sm:p-5"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Bag title
          </label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            required
            className="w-full rounded-lg border border-slate-200 bg-white/80 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Price (Rs)
          </label>
          <input
            name="price"
            type="number"
            min={0}
            value={form.price}
            onChange={handleChange}
            required
            className="w-full rounded-lg border border-slate-200 bg-white/80 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Stock
          </label>
          <input
            name="stock"
            type="number"
            min={0}
            value={form.stock}
            onChange={handleChange}
            required
            className="w-full rounded-lg border border-slate-200 bg-white/80 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
          />
          <p className="mt-1 text-[11px] text-slate-500">
            Set to <span className="font-semibold">0</span> to block purchases (out of stock).
          </p>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Tags (comma separated)
          </label>
          <input
            name="tags"
            value={form.tags}
            onChange={handleChange}
            className="w-full rounded-lg border border-slate-200 bg-white/80 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
            placeholder="women, tote, leather"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">
          Description
        </label>
        <textarea
          name="description"
          rows={4}
          value={form.description}
          onChange={handleChange}
          className="w-full rounded-lg border border-slate-200 bg-white/80 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          id="isFeatured"
          name="isFeatured"
          type="checkbox"
          checked={form.isFeatured}
          onChange={handleChange}
          className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-400"
        />
        <label htmlFor="isFeatured" className="text-xs font-semibold text-slate-700">
          Mark as featured bag
        </label>
      </div>

      {message && (
        <div
          className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-xs ${
            message.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {message.type === "ok" ? (
            <HiCheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
          ) : (
            <HiExclamationTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" />
          )}
          <p>{message.text}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={saving || isPending}
        className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-slate-900 to-slate-700 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:from-slate-800 hover:to-slate-600 hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {saving ? "Saving..." : "Save changes"}
      </button>
    </motion.form>
  );
}
