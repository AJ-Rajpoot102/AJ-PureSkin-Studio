// "use client";

// import { useRouter } from "next/navigation";
// import { useState } from "react";
// import Link from "next/link";
// import { FaTrash, FaEdit, FaStar } from "react-icons/fa";

// type ProductPlain = {
//   id: string;
//   title: string;
//   description: string;
//   price: number;
//   stock: number;
//   tags: string[];
//   isFeatured: boolean;
//   createdAt: string;
//   images: { id: string; url: string }[];
// };

// export function AdminProductsClient({ products }: { products: ProductPlain[] }) {
//   const router = useRouter();
//   const [deletingId, setDeletingId] = useState<string | null>(null);

//   const handleDelete = async (id: string) => {
//     const ok = window.confirm(
//       "Are you sure you want to delete this product? This cannot be undone."
//     );
//     if (!ok) return;

//     setDeletingId(id);
//     try {
//       const res = await fetch(`/api/admin/products/${id}`, {
//         method: "DELETE",
//       });
//       if (!res.ok) {
//         console.error("Failed to delete product");
//       } else {
//         router.refresh();
//       }
//     } catch (err) {
//       console.error(err);
//     } finally {
//       setDeletingId(null);
//     }
//   };

//   return (
//     <div className="grid gap-4 md:grid-cols-2">
//       {products.map((p) => {
//         const inStock = p.stock > 0;
//         return (
//           <div
//             key={p.id}
//             className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm"
//           >
//             {p.images[0] && (
//               <div className="h-40 w-full overflow-hidden bg-slate-100">
//                 <img
//                   src={p.images[0].url}
//                   alt={p.title}
//                   className="h-full w-full object-cover"
//                 />
//               </div>
//             )}

//             <div className="space-y-2 p-3 sm:p-4">
//               <div className="flex items-start justify-between gap-2">
//                 <div className="space-y-1">
//                   <h2 className="text-sm sm:text-base font-semibold text-slate-900">
//                     {p.title}
//                   </h2>
//                   <p className="line-clamp-2 text-[11px] sm:text-xs text-slate-600">
//                     {p.description}
//                   </p>
//                 </div>

//                 {/* Stock badge */}
//                 <span
//                   className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
//                     inStock
//                       ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
//                       : "bg-red-50 text-red-700 border border-red-100"
//                   }`}
//                 >
//                   {inStock ? `In stock (${p.stock})` : "Out of stock"}
//                 </span>
//               </div>

//               <p className="text-sm font-bold text-slate-900">
//                 Rs. {p.price.toLocaleString("en-PK")}
//               </p>

//               <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] sm:text-xs text-slate-500">
//                 <p>
//                   Tags:{" "}
//                   {p.tags.length > 0 ? p.tags.join(", ") : "No tags added"}
//                 </p>
//                 {p.isFeatured && (
//                   <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
//                     <FaStar className="h-3 w-3" />
//                     Featured
//                   </span>
//                 )}
//               </div>

//               {/* Actions */}
//               <div className="mt-2 flex items-center justify-between gap-2">
//                 <Link
//                   href={`/admin/products/${p.id}`}
//                   className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
//                 >
//                   <FaEdit className="h-3 w-3" />
//                   <span>Edit</span>
//                 </Link>

//                 <button
//                   type="button"
//                   onClick={() => handleDelete(p.id)}
//                   disabled={deletingId === p.id}
//                   className="inline-flex items-center gap-1 rounded-full bg-red-50 px-3 py-1 text-[11px] font-medium text-red-700 hover:bg-red-100 disabled:opacity-60"
//                 >
//                   <FaTrash className="h-3 w-3" />
//                   <span>{deletingId === p.id ? "Deleting..." : "Delete"}</span>
//                 </button>
//               </div>
//             </div>
//           </div>
//         );
//       })}
//     </div>
//   );
// }
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { motion, type Variants } from "framer-motion";
import { FaEdit, FaTrash, FaStar } from "react-icons/fa";

type ProductPlain = {
  id: string;
  title: string;
  description: string;
  price: number;
  stock: number;
  tags: string[];
  isFeatured: boolean;
  createdAt: string;
  images: { id: string; url: string }[];
};

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

const container: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { staggerChildren: 0.07 } },
};

const card: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE_OUT } },
};

export function AdminProductsClient({ products }: { products: ProductPlain[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (id: string, title: string) => {
    const ok = window.confirm(
      `Delete "${title}"?\n\nThis will also remove its reviews, images, cart items, and order items.`
    );
    if (!ok) return;

    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        alert(data.message || "Failed to delete product.");
        setDeletingId(null);
        return;
      }

      startTransition(() => router.refresh());
    } catch (err) {
      console.error(err);
      alert("Unexpected error while deleting product.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="grid gap-4 md:grid-cols-2"
    >
      {products.map((p) => {
        const img = p.images[0]?.url;
        const inStock = p.stock > 0;

        return (
          <motion.div
            key={p.id}
            variants={card}
            className="group overflow-hidden rounded-2xl border border-slate-200/70 bg-white/70 shadow-sm backdrop-blur transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
          >
            {/* Image */}
            <div className="relative h-44 w-full overflow-hidden bg-slate-100">
              {img ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={img} alt={p.title} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs text-slate-500">
                  No image uploaded
                </div>
              )}

              <div className="absolute left-3 top-3 flex items-center gap-2">
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold shadow-sm backdrop-blur ${
                    inStock
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-red-200 bg-red-50 text-red-700"
                  }`}
                >
                  {inStock ? `In stock (${p.stock})` : "Out of stock"}
                </span>

                {p.isFeatured && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white/70 px-2 py-0.5 text-[10px] font-semibold text-slate-800 shadow-sm backdrop-blur">
                    <FaStar className="h-3 w-3 text-amber-500" />
                    Featured
                  </span>
                )}
              </div>
            </div>

            {/* Content */}
            <div className="space-y-2 p-3 sm:p-4">
              <div className="space-y-1">
                <h2 className="text-sm font-extrabold text-slate-900 sm:text-base">
                  {p.title}
                </h2>
                <p className="line-clamp-2 text-[11px] text-slate-600 sm:text-xs">
                  {p.description || "—"}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-extrabold text-slate-900">
                  Rs. {p.price.toLocaleString("en-PK")}
                </p>

                <p className="text-[10px] text-slate-500">
                  {new Date(p.createdAt).toLocaleDateString("en-PK", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </p>
              </div>

              <p className="text-[10px] text-slate-500 sm:text-[11px]">
                Tags:{" "}
                <span className="text-slate-700">
                  {p.tags.length ? p.tags.join(", ") : "No tags"}
                </span>
              </p>

              {/* Actions */}
              <div className="mt-2 flex items-center justify-between gap-2">
                <Link
                  href={`/admin/products/${p.id}`}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white/70 px-3 py-1 text-[11px] font-semibold text-slate-800 shadow-sm transition hover:bg-white"
                >
                  <FaEdit className="h-3 w-3" />
                  <span>Edit</span>
                </Link>

                <button
                  type="button"
                  onClick={() => handleDelete(p.id, p.title)}
                  disabled={deletingId === p.id || isPending}
                  className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-[11px] font-semibold text-red-700 shadow-sm transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <FaTrash className="h-3 w-3" />
                  <span>{deletingId === p.id ? "Deleting..." : "Delete"}</span>
                </button>
              </div>
            </div>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
