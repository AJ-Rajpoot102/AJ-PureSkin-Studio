
// /* eslint-disable @typescript-eslint/no-explicit-any */
// /* eslint-disable @next/next/no-img-element */
// // app/cart/page.tsx
// import { auth } from "@/auth";
// import { prisma } from "@/lib/prisma";
// import { redirect } from "next/navigation";
// import Link from "next/link";

// import { HiOutlineShoppingBag } from "react-icons/hi2";
// import { FaTruck } from "react-icons/fa";
// import { MdOutlinePayment, MdOutlineShield } from "react-icons/md";
// import { CartItemsList } from "./CartItemsList";

// export const dynamic = "force-dynamic";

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

// export default async function CartPage() {
//   const session = await auth();
//   const user = session?.user as any | undefined;

//   if (!user?.id) {
//     redirect("/login?callbackUrl=/cart");
//   }

//   const cartItems = await prisma.cartItem.findMany({
//     where: { userId: user.id },
//     include: {
//       product: {
//         include: { images: true },
//       },
//     },
//     orderBy: { createdAt: "desc" },
//   });

//   const cartItemsPlain: CartItemPlain[] = cartItems.map(
//     (item: (typeof cartItems)[number]): CartItemPlain => ({
//       id: item.id,
//       quantity: item.quantity,
//       product: {
//         id: item.product.id,
//         title: item.product.title,
//         price: item.product.price,
//         images: item.product.images.map((img: { id: string; url: string }) => ({
//           id: img.id,
//           url: img.url,
//         })),
//       },
//     })
//   );

//   const subtotal = cartItemsPlain.reduce(
//     (sum: number, item: CartItemPlain) =>
//       sum + item.product.price * item.quantity,
//     0
//   );

//   const itemCount = cartItemsPlain.reduce(
//     (sum: number, item: CartItemPlain) => sum + item.quantity,
//     0
//   );

//   return (
//     <main className="space-y-6">
//       {/* Header */}
//       <section className="relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white/70 p-5 shadow-sm backdrop-blur sm:p-6">
//         {/* soft background (same vibe as hero) */}
//         <div className="pointer-events-none absolute inset-0">
//           <div className="absolute -left-24 -top-24 h-60 w-60 rounded-full bg-slate-200/50 blur-3xl" />
//           <div className="absolute -right-24 -bottom-24 h-60 w-60 rounded-full bg-emerald-200/40 blur-3xl" />
//           <div className="absolute inset-0 bg-gradient-to-br from-white via-white/60 to-slate-50/60" />
//         </div>

//         <div className="relative">
//           <div className="flex flex-wrap items-center justify-between gap-3">
//             <div className="flex items-center gap-3">
//               <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900/5 text-slate-900 shadow-sm">
//                 <HiOutlineShoppingBag className="h-5 w-5" />
//               </span>
//               <div>
//                 <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
//                   Your cart
//                 </h1>
//                 <p className="text-xs text-slate-600 sm:text-sm">
//                   Review your items before checkout. COD & EasyPaisa available in
//                   Pakistan.
//                 </p>
//               </div>
//             </div>

//             {itemCount > 0 && (
//               <p className="text-xs text-slate-600 sm:text-sm">
//                 <span className="font-semibold text-emerald-700">
//                   {itemCount}
//                 </span>{" "}
//                 item{itemCount > 1 ? "s" : ""} in cart
//               </p>
//             )}
//           </div>

//           {/* EMPTY STATE */}
//           {cartItemsPlain.length === 0 ? (
//             <div className="mt-6 flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-200 bg-white/60 px-6 py-10 text-center shadow-sm backdrop-blur">
//               <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-900/5 text-slate-900">
//                 <HiOutlineShoppingBag className="h-7 w-7" />
//               </div>
//               <div className="space-y-1">
//                 <p className="text-sm font-semibold text-slate-900 sm:text-base">
//                   Your cart is empty
//                 </p>
//                 <p className="max-w-sm text-xs text-slate-600 sm:text-sm">
//                   Explore the collection and add your favorite products to your cart.
//                 </p>
//               </div>

//               <Link
//                 href="/products"
//                 className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-slate-900 to-slate-700 px-6 py-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:from-slate-800 hover:to-slate-600 hover:shadow-md active:scale-[0.98] sm:text-sm"
//               >
//                 <HiOutlineShoppingBag className="h-4 w-4" />
//                 <span>Shop skincare</span>
//               </Link>
//             </div>
//           ) : (
//             <div className="mt-6 grid gap-6 lg:grid-cols-[3fr,2fr]">
//               {/* Items list */}
//               <CartItemsList items={cartItemsPlain} />

//               {/* Summary card */}
//               <div className="space-y-3">
//                 <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4 shadow-sm backdrop-blur sm:p-5">
//                   <h2 className="mb-3 text-sm font-semibold text-slate-900 sm:text-base">
//                     Order summary
//                   </h2>

//                   <div className="space-y-2 text-sm">
//                     <div className="flex items-center justify-between text-xs sm:text-sm">
//                       <span className="text-slate-600">Subtotal</span>
//                       <span className="font-semibold text-slate-900">
//                         Rs. {subtotal.toLocaleString("en-PK")}
//                       </span>
//                     </div>

//                     <div className="flex items-center justify-between text-xs sm:text-sm">
//                       <span className="flex items-center gap-1 text-slate-600">
//                         <FaTruck className="h-3 w-3 text-emerald-700" />
//                         Shipping
//                       </span>
//                       <span className="text-[11px] text-slate-500 sm:text-xs">
//                         Confirmed after order
//                       </span>
//                     </div>

//                     <div className="mt-2 flex items-start gap-2 rounded-xl bg-white/60 px-3 py-2 text-[11px] text-slate-600 shadow-sm backdrop-blur sm:text-xs">
//                       <MdOutlineShield className="mt-0.5 h-4 w-4 text-emerald-700" />
//                       <span>
//                         We&apos;ll confirm your address & shipping on WhatsApp
//                         before finalizing.
//                       </span>
//                     </div>
//                   </div>

//                   <div className="mt-4">
//                     <Link
//                       href="/checkout"
//                       className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-slate-900 to-slate-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-slate-800 hover:to-slate-600 hover:shadow-md active:scale-[0.98]"
//                     >
//                       <MdOutlinePayment className="h-4 w-4" />
//                       <span>Proceed to checkout</span>
//                     </Link>

//                     <p className="mt-2 text-[11px] text-slate-500">
//                       Choose COD or EasyPaisa on the next step.
//                     </p>
//                   </div>
//                 </div>

//                 <div className="space-y-1 rounded-2xl border border-slate-200/70 bg-white/60 p-3 text-[11px] text-slate-600 shadow-sm backdrop-blur sm:text-xs">
//                   <p className="font-semibold text-slate-900">
//                     Need help with your order?
//                   </p>
//                   <p>
//                     If anything looks wrong (quantity, product, address), message
//                     us on WhatsApp after placing the order — we’ll fix it quickly.
//                   </p>
//                 </div>
//               </div>
//             </div>
//           )}
//         </div>
//       </section>
//     </main>
//   );
// }
// app/cart/page.tsx
import CartClient from "./CartClient";

export const dynamic = "force-dynamic";

export default function CartPage() {
  return <CartClient />;
}
