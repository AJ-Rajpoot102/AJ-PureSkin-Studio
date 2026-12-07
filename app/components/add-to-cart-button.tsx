/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { HiOutlineShoppingBag } from "react-icons/hi2";
import { MdCheckCircle, MdErrorOutline, MdClose } from "react-icons/md";

// ✅ Use shared guest storage helpers (recommended)
import { readGuestCart, writeGuestCart } from "@/lib/guest-storage";
import { getStockIssue } from "@/lib/stock";

type Props = {
  productId: string;
  stock: number;
  mode?: "add" | "buy-now";
};

type ToastState = {
  visible: boolean;
  type: "success" | "error";
  message: string;
};

export function AddToCartButton({ productId, stock, mode = "add" }: Props) {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<ToastState>({
    visible: false,
    type: "success",
    message: "",
  });

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ visible: true, type, message });
    window.setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 2500);
  };

  const isOutOfStock = stock <= 0;

  const addToGuestCart = async () => {
    const cart = readGuestCart();
    const idx = cart.findIndex((i) => i.productId === productId);

    const quantity = (idx >= 0 ? cart[idx].quantity : 0) + 1;
    // Recheck current inventory rather than trusting an old catalog snapshot.
    const response = await fetch("/api/guest-cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: [{ productId, quantity }] }),
    });
    const data = await response.json();
    if (!response.ok) {
      showToast("error", "Could not check product availability. Please try again.");
      return false;
    }
    const product = data.items?.[0]?.product;
    if (!product) {
      showToast("error", "This product is no longer available.");
      return false;
    }
    const issue = getStockIssue(product.stock, quantity);
    if (issue) { showToast("error", issue); return false; }

    if (idx >= 0) cart[idx].quantity += 1;
    else cart.push({ productId, quantity: 1 });

    // ✅ This will also emit: window.dispatchEvent("adzify:guest-cart-updated")
    writeGuestCart(cart);
    return true;
  };

  const handleClick = async () => {
    if (isOutOfStock || status === "loading") return;
    if (loading) return;

    try {
      setLoading(true);

      // ✅ Guest flow (no login)
      if (!session) {
        if (!await addToGuestCart()) { setLoading(false); return; }

        if (mode === "buy-now") {
          router.push("/checkout");
          return;
        }

        showToast("success", "Item added to your cart.");
        setLoading(false);
        return;
      }

      // ✅ Logged-in flow (DB cart)
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity: 1 }),
      });

      const data = await res.json().catch(() => ({} as any));

      if (!res.ok) {
        const message =
          data?.message ||
          "There was an issue adding this item. Please try again.";
        showToast("error", message);
        setLoading(false);
        return;
      }

      // ✅ Update navbar badge for logged-in too (optional but helpful)
      // If your navbar fetches /api/cart count, it may update on navigation/refresh.
      // This event is safe; navbar can ignore if it doesn't listen.
      window.dispatchEvent(new Event("adzify:guest-cart-updated"));

      if (mode === "buy-now") {
        router.push("/checkout");
        return;
      }

      showToast("success", "Item added to your cart.");
      setLoading(false);
    } catch (err) {
      console.error(err);
      showToast("error", "Network error. Please try again.");
      setLoading(false);
    }
  };

  const isBuyNow = mode === "buy-now";

  // ✅ Navbar-ish palette:
  // - Add to Cart: slate gradient like navbar primaryButton
  // - Buy Now: pill style like navbar pillButton
  const buttonClass = isBuyNow
    ? "inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white/70 px-5 py-2.5 text-sm font-semibold text-slate-800 shadow-sm backdrop-blur transition-all hover:bg-white hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
    : "inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-slate-900 to-slate-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-slate-800 hover:to-slate-600 hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60";

  const toastNode = useMemo(() => {
    if (!toast.visible) return null;

    return createPortal(
      <div role={toast.type === "error" ? "alert" : "status"} className="fixed bottom-4 right-4 z-[9999] max-w-[calc(100vw-2rem)] sm:max-w-xs animate-cc-slide-up">
        <div
          className={`relative overflow-hidden rounded-2xl border bg-white/95 shadow-xl backdrop-blur ${
            toast.type === "success" ? "border-emerald-200" : "border-red-200"
          }`}
        >
          <div
            className={`h-1 w-full ${
              toast.type === "success"
                ? "bg-gradient-to-r from-emerald-500 to-emerald-400"
                : "bg-gradient-to-r from-red-500 to-red-400"
            }`}
          />

          <div className="flex items-start gap-3 px-3 py-3">
            <div className="mt-0.5">
              {toast.type === "success" ? (
                <MdCheckCircle className="h-5 w-5 text-emerald-500" />
              ) : (
                <MdErrorOutline className="h-5 w-5 text-red-500" />
              )}
            </div>

            <div className="flex-1">
              <p className="text-xs font-semibold text-slate-900">
                {toast.type === "success"
                  ? "Added to cart"
                  : "Something went wrong"}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-600">{toast.message}</p>

              {toast.type === "success" && (
                <button
                  type="button"
                  onClick={() => router.push("/cart")}
                  className="mt-2 text-[11px] font-semibold text-slate-900 underline underline-offset-2"
                >
                  View cart
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setToast((prev) => ({ ...prev, visible: false }))}
              className="rounded-full p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
              aria-label="Close"
            >
              <MdClose className="h-3 w-3" />
            </button>
          </div>
        </div>

        <style jsx global>{`
          @keyframes cc-slide-up {
            0% {
              opacity: 0;
              transform: translateY(10px) scale(0.98);
            }
            100% {
              opacity: 1;
              transform: translateY(0) scale(1);
            }
          }
          .animate-cc-slide-up {
            animation: cc-slide-up 0.18s ease-out;
          }
        `}</style>
      </div>,
      document.body
    );
  }, [toast.visible, toast.type, toast.message, router]);

  return (
    <>
      <button type="button" onClick={handleClick} disabled={loading || isOutOfStock || status === "loading"} className={buttonClass}>
        <HiOutlineShoppingBag className="h-4 w-4" />
        <span>
          {isOutOfStock
            ? "Out of stock"
            : loading
            ? isBuyNow
              ? "Processing..."
              : "Adding..."
            : isBuyNow
            ? "Buy Now"
            : "Add to Cart"}
        </span>
      </button>

      {/* ✅ Portal toast (never clipped) */}
      {toastNode}
    </>
  );
}

// /* eslint-disable @typescript-eslint/no-explicit-any */
// "use client";

// import { useEffect, useMemo, useState } from "react";
// import { createPortal } from "react-dom";
// import { useSession } from "next-auth/react";
// import { useRouter } from "next/navigation";
// import { HiOutlineShoppingBag } from "react-icons/hi2";
// import { MdCheckCircle, MdErrorOutline, MdClose } from "react-icons/md";

// type Props = {
//   productId: string;
//   mode?: "add" | "buy-now";
// };

// type ToastState = {
//   visible: boolean;
//   type: "success" | "error";
//   message: string;
// };

// type GuestCartItem = {
//   productId: string;
//   quantity: number;
// };

// const GUEST_CART_KEY = "adzify_guest_cart_v1";

// function readGuestCart(): GuestCartItem[] {
//   if (typeof window === "undefined") return [];
//   try {
//     const raw = localStorage.getItem(GUEST_CART_KEY);
//     const parsed = raw ? JSON.parse(raw) : [];
//     return Array.isArray(parsed) ? parsed : [];
//   } catch {
//     return [];
//   }
// }

// function writeGuestCart(items: GuestCartItem[]) {
//   if (typeof window === "undefined") return;
//   localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
// }

// export function AddToCartButton({ productId, mode = "add" }: Props) {
//   const { data: session, status } = useSession();
//   const router = useRouter();

//   const [loading, setLoading] = useState(false);
//   const [toast, setToast] = useState<ToastState>({
//     visible: false,
//     type: "success",
//     message: "",
//   });

//   // ✅ Portal needs "mounted" check
//   const [mounted, setMounted] = useState(false);
//   useEffect(() => setMounted(true), []);

//   const showToast = (type: "success" | "error", message: string) => {
//     setToast({ visible: true, type, message });
//     window.setTimeout(() => {
//       setToast((prev) => ({ ...prev, visible: false }));
//     }, 2500);
//   };

//   const addToGuestCart = () => {
//     const cart = readGuestCart();
//     const idx = cart.findIndex((i) => i.productId === productId);

//     if (idx >= 0) cart[idx].quantity += 1;
//     else cart.push({ productId, quantity: 1 });

//     writeGuestCart(cart);
//   };

//   const handleClick = async () => {
//     if (status === "loading") return;
//     if (loading) return;

//     try {
//       setLoading(true);

//       // ✅ Guest flow
//       if (!session) {
//         addToGuestCart();

//         if (mode === "buy-now") {
//           router.push("/checkout");
//           return;
//         }

//         showToast("success", "Item added to your cart.");
//         setLoading(false);
//         return;
//       }

//       // ✅ Logged-in flow (DB cart)
//       const res = await fetch("/api/cart", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ productId, quantity: 1 }),
//       });

//       const data = await res.json().catch(() => ({} as any));

//       if (!res.ok) {
//         const message =
//           data?.message ||
//           "There was an issue adding this item. Please try again.";
//         showToast("error", message);
//         setLoading(false);
//         return;
//       }

//       if (mode === "buy-now") {
//         router.push("/checkout");
//         return;
//       }

//       showToast("success", "Item added to your cart.");
//       setLoading(false);
//     } catch (err) {
//       console.error(err);
//       showToast("error", "Network error. Please try again.");
//       setLoading(false);
//     }
//   };

//   const isBuyNow = mode === "buy-now";

//   const toastNode = useMemo(() => {
// //     if (!toast.visible) return null;

//     return createPortal(
//       <div className="fixed bottom-4 right-4 z-[9999] max-w-xs animate-cc-slide-up">
//         <div
//           className={`relative overflow-hidden rounded-2xl border bg-white/95 shadow-xl backdrop-blur ${
//             toast.type === "success" ? "border-emerald-200" : "border-red-200"
//           }`}
//         >
//           <div
//             className={`h-1 w-full ${
//               toast.type === "success"
//                 ? "bg-gradient-to-r from-emerald-500 to-emerald-400"
//                 : "bg-gradient-to-r from-red-500 to-red-400"
//             }`}
//           />

//           <div className="flex items-start gap-3 px-3 py-3">
//             <div className="mt-0.5">
//               {toast.type === "success" ? (
//                 <MdCheckCircle className="h-5 w-5 text-emerald-500" />
//               ) : (
//                 <MdErrorOutline className="h-5 w-5 text-red-500" />
//               )}
//             </div>

//             <div className="flex-1">
//               <p className="text-xs font-semibold text-slate-900">
//                 {toast.type === "success" ? "Added to cart" : "Something went wrong"}
//               </p>
//               <p className="mt-0.5 text-[11px] text-slate-600">{toast.message}</p>

//               {/* Optional quick link */}
//               {toast.type === "success" && (
//                 <button
//                   type="button"
//                   onClick={() => router.push("/cart")}
//                   className="mt-2 text-[11px] font-semibold text-slate-900 underline underline-offset-2"
//                 >
//                   View cart
//                 </button>
//               )}
//             </div>

//             <button
//               type="button"
//               onClick={() => setToast((prev) => ({ ...prev, visible: false }))}
//               className="rounded-full p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
//               aria-label="Close"
//             >
//               <MdClose className="h-3 w-3" />
//             </button>
//           </div>
//         </div>

//         <style jsx global>{`
//           @keyframes cc-slide-up {
//             0% {
//               opacity: 0;
//               transform: translateY(10px) scale(0.98);
//             }
//             100% {
//               opacity: 1;
//               transform: translateY(0) scale(1);
//             }
//           }
//           .animate-cc-slide-up {
//             animation: cc-slide-up 0.18s ease-out;
//           }
//         `}</style>
//       </div>,
//       document.body
//     );
//   }, [toast.visible, toast.type, toast.message, router]);

//   return (
//     <>
//       <button
//         type="button"
//         onClick={handleClick}
//         disabled={loading}
//         className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all
//         ${
//           isBuyNow
//             ? "border border-blue-600 bg-white text-blue-700 hover:bg-blue-50"
//             : "bg-gradient-to-r from-blue-700 to-blue-500 text-white shadow-md hover:from-blue-600 hover:to-blue-500 hover:shadow-lg"
//         }
//         disabled:cursor-not-allowed disabled:opacity-60`}
//       >
//         <HiOutlineShoppingBag className="h-4 w-4" />
//         <span>
//           {loading
//             ? isBuyNow
//               ? "Processing..."
//               : "Adding..."
//             : isBuyNow
//             ? "Buy Now"
//             : "Add to Cart"}
//         </span>
//       </button>

//       {/* ✅ Portal toast (cannot be clipped now) */}
//       {toastNode}
//     </>
//   );
// }
