
// // app/cart/CartItemsList.tsx
// "use client";


// import { useTransition } from "react";
// import { useRouter } from "next/navigation";
// import { motion } from "framer-motion";
// import { FaTrash } from "react-icons/fa";

// type CartItemPlain = {
//   id: string;
//   quantity: number;
//   product: {
//     id: string;
//     title: string;
//     price: number;
//     images: { id: string; url: string }[];
//   };
// };

// const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

// export function CartItemsList({ items }: { items: CartItemPlain[] }) {
//   const [isPending, startTransition] = useTransition();
//   const router = useRouter();

//   const handleRemove = (productId: string) => {
//     startTransition(async () => {
//       await fetch(`/api/cart?productId=${productId}`, { method: "DELETE" });
//       router.refresh();
//     });
//   };

//   if (items.length === 0) return null;

//   return (
//     <motion.div
//       initial="hidden"
//       animate="show"
//       variants={{
//         hidden: { opacity: 0, y: 10 },
//         show: {
//           opacity: 1,
//           y: 0,
//           transition: { staggerChildren: 0.06, ease: EASE_OUT },
//         },
//       }}
//       className="space-y-3"
//     >
//       {items.map((item) => {
//         const imageUrl = item.product.images[0]?.url;
//         const lineTotal = item.product.price * item.quantity;

//         return (
//           <motion.div
//             key={item.id}
//             variants={{
//               hidden: { opacity: 0, y: 10, scale: 0.995 },
//               show: {
//                 opacity: 1,
//                 y: 0,
//                 scale: 1,
//                 transition: { duration: 0.28, ease: EASE_OUT },
//               },
//             }}
//             whileHover={{ y: -2 }}
//             className="group flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white/70 p-3 shadow-sm backdrop-blur transition-all sm:p-4"
//           >
//             {imageUrl && (
//               <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl border border-slate-200/70 bg-slate-50 sm:h-20 sm:w-20">
//                 {/* eslint-disable-next-line @next/next/no-img-element */}
//                 <img
//                   src={imageUrl}
//                   alt={item.product.title}
//                   className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
//                 />
//               </div>
//             )}

//             <div className="flex-1 space-y-1">
//               <p className="line-clamp-2 text-sm font-semibold text-slate-900">
//                 {item.product.title}
//               </p>

//               <p className="text-[11px] text-slate-500">
//                 Qty: <span className="font-medium">{item.quantity}</span> · Each:{" "}
//                 <span className="font-medium">
//                   Rs. {item.product.price.toLocaleString("en-PK")}
//                 </span>
//               </p>

//               <p className="text-[11px] text-emerald-700">
//                 In stock · Ready to ship
//               </p>
//             </div>

//             <div className="flex flex-col items-end gap-2">
//               <p className="text-sm font-extrabold text-slate-900">
//                 Rs. {lineTotal.toLocaleString("en-PK")}
//               </p>

//               <button
//                 type="button"
//                 onClick={() => handleRemove(item.product.id)}
//                 disabled={isPending}
//                 className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white/60 px-3 py-1 text-[11px] font-semibold text-slate-800 shadow-sm backdrop-blur transition-all hover:bg-white hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
//               >
//                 <FaTrash className="h-3 w-3 text-rose-600" />
//                 <span className="hidden sm:inline">Remove</span>
//               </button>
//             </div>
//           </motion.div>
//         );
//       })}
//     </motion.div>
//   );
// }
"use client";

import { getStockIssue } from "@/lib/stock";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { FaTrash } from "react-icons/fa";

type CartItemPlain = {
  id: string;
  quantity: number;
  product: {
    id: string;
    title: string;
    price: number;
    stock: number;
    images: { id: string; url: string }[];
  };
};

type Mode = "guest" | "auth";

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
const GUEST_CART_KEY = "adzify_guest_cart_v1";

type GuestCartItem = { productId: string; quantity: number };

function readGuestCart(): GuestCartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeGuestCart(items: GuestCartItem[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
}

export function CartItemsList({
  items,
  mode,
  onGuestCartChanged,
  disabled,
}: {
  items: CartItemPlain[];
  mode: Mode;
  onGuestCartChanged?: () => void;
  disabled?: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleRemoveAuth = (productId: string) => {
    startTransition(async () => {
      await fetch(`/api/cart?productId=${productId}`, { method: "DELETE" });
      router.refresh();
    });
  };

  const handleRemoveGuest = (productId: string) => {
    startTransition(async () => {
      const cart = readGuestCart();
      const next = cart.filter((i) => i.productId !== productId);
      writeGuestCart(next);

      // refresh UI
      onGuestCartChanged?.();
      router.refresh();
    });
  };

  if (items.length === 0) return null;

  return (
    <motion.div
      initial="hidden"
      animate="show"
      variants={{
        hidden: { opacity: 0, y: 10 },
        show: {
          opacity: 1,
          y: 0,
          transition: { staggerChildren: 0.06, ease: EASE_OUT },
        },
      }}
      className="space-y-3"
    >
      {items.map((item) => {
        const imageUrl = item.product.images[0]?.url;
        const lineTotal = item.product.price * item.quantity;

        return (
          <motion.div
            key={item.id}
            variants={{
              hidden: { opacity: 0, y: 10, scale: 0.995 },
              show: {
                opacity: 1,
                y: 0,
                scale: 1,
                transition: { duration: 0.28, ease: EASE_OUT },
              },
            }}
            whileHover={{ y: -2 }}
            className="group grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-2xl sm:flex border border-slate-200/70 bg-white/70 p-3 shadow-sm backdrop-blur transition-all sm:p-4"
          >
            {imageUrl && (
              <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl border border-slate-200/70 bg-slate-50 sm:h-20 sm:w-20">
                <img
                  src={imageUrl}
                  alt={item.product.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
            )}

            <div className="flex-1 space-y-1">
              <p className="line-clamp-2 text-sm font-semibold text-slate-900">
                {item.product.title}
              </p>

              <p className="text-[11px] text-slate-500">
                Qty: <span className="font-medium">{item.quantity}</span> · Each:{" "}
                <span className="font-medium">
                  Rs. {item.product.price.toLocaleString("en-PK")}
                </span>
              </p>

              {getStockIssue(item.product.stock, item.quantity) ? (
                <p className="rounded-lg bg-red-50 p-2 text-xs font-semibold text-red-800">{getStockIssue(item.product.stock, item.quantity)}</p>
              ) : <p className="text-[11px] text-emerald-700">In stock · Ready to ship</p>}
            </div>

            <div className="col-span-2 flex items-center justify-between gap-2 sm:flex-col sm:items-end">
              <p className="text-sm font-extrabold text-slate-900">
                Rs. {lineTotal.toLocaleString("en-PK")}
              </p>

              <button
                type="button"
                onClick={() =>
                  mode === "auth"
                    ? handleRemoveAuth(item.product.id)
                    : handleRemoveGuest(item.product.id)
                }
                aria-label={`Remove ${item.product.title} from cart`}
                disabled={disabled || isPending}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white/60 min-h-11 px-3 py-2 text-[11px] font-semibold text-slate-800 shadow-sm backdrop-blur transition-all hover:bg-white hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <FaTrash className="h-3 w-3 text-rose-600" />
                <span className="hidden sm:inline">Remove</span>
              </button>
            </div>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
