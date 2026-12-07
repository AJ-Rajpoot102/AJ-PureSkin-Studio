// Modified for the independent student store template.
// /* eslint-disable @typescript-eslint/no-explicit-any */
// // app/admin/orders/[id]/page.tsx
// import { auth } from "@/auth";
// import { prisma } from "@/lib/prisma";
// import { notFound, redirect } from "next/navigation";
// import Link from "next/link";
// import { AdminOrderActions } from "../../../components/admin-order-actions";
// import { AdminAddReviewForm } from "../../../components/admin-add-review-form";
// import { HiOutlineArrowLeft, HiOutlineUserCircle } from "react-icons/hi2";
// import { MdOutlinePayment, MdLocalShipping } from "react-icons/md";
// export const dynamic = "force-dynamic";
// type PageProps = {
//   params: Promise<{ id: string }>;
// };

// export default async function AdminOrderDetailPage({ params }: PageProps) {
//   const { id } = await params;

//   const session = await auth();
//   const user = session?.user as any | undefined;

//   if (!user || user.role !== "ADMIN") {
//     redirect("/");
//   }

//   const order = await prisma.order.findUnique({
//     where: { id },
//     include: {
//       user: true,
//       items: {
//         include: {
//           product: {
//             include: {
//               reviews: {
//                 include: { images: true },
//                 orderBy: { createdAt: "desc" },
//               },
//             },
//           },
//         },
//       },
//     },
//   });

//   if (!order) {
//     notFound();
//   }

//   const badgeForOrderStatus = (status: string) => {
//     switch (status) {
//       case "DELIVERED":
//         return "bg-emerald-50 text-emerald-700 border-emerald-200";
//       case "SHIPPED":
//         return "bg-sky-50 text-sky-700 border-sky-200";
//       case "CONFIRMED":
//         return "bg-blue-50 text-blue-700 border-blue-200";
//       case "RETURNED":
//       case "CANCELLED":
//         return "bg-red-50 text-red-700 border-red-200";
//       default:
//         return "bg-amber-50 text-amber-700 border-amber-200";
//     }
//   };

//   return (
//     <main className="space-y-4">
//       <div className="flex items-center justify-between">
//         <Link
//           href="/admin/orders"
//           className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
//         >
//           <HiOutlineArrowLeft className="h-3 w-3" />
//           <span>Back to orders</span>
//         </Link>
//       </div>

//       {/* Order summary card */}
//       <section className="rounded-2xl border border-blue-100 bg-gradient-to-br from-slate-50 via-white to-blue-50 p-4 sm:p-5 shadow-sm space-y-3">
//         <div className="flex flex-wrap items-start justify-between gap-4 text-xs sm:text-sm text-slate-700">
//           <div className="space-y-1">
//             <p className="text-[11px] text-slate-500">
//               Order ID: <span className="font-mono">{order.id}</span>
//             </p>
//             <p className="flex items-center gap-1">
//               <HiOutlineUserCircle className="h-4 w-4 text-slate-500" />
//               <span>
//                 <span className="font-semibold">Customer:</span>{" "}
//                 {order.user?.email ?? "Unknown"}
//               </span>
//             </p>
//             <p>
//               <span className="font-semibold">Created:</span>{" "}
//               {order.createdAt.toLocaleString("en-PK")}
//             </p>
//           </div>

//           <div className="space-y-1 text-right">
//             <p className="text-lg sm:text-xl font-bold text-slate-900">
//               Rs. {order.totalAmount.toLocaleString("en-PK")}
//             </p>
//             <p className="flex items-center justify-end gap-1 text-[11px] sm:text-xs">
//               <MdOutlinePayment className="h-3 w-3 text-slate-500" />
//               <span>
//                 Payment:{" "}
//                 <span className="font-semibold">{order.paymentMethod}</span>
//               </span>
//             </p>
//             <p className="text-[11px] sm:text-xs">
//               Pay status:{" "}
//               <span className="font-semibold">{order.paymentStatus}</span>
//             </p>
//             <p className="text-[11px] sm:text-xs">
//               Order status:{" "}
//               <span
//                 className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-semibold ${badgeForOrderStatus(
//                   order.status
//                 )}`}
//               >
//                 <MdLocalShipping className="h-3 w-3" />
//                 {order.status}
//               </span>
//             </p>
//           </div>
//         </div>

//         {order.receiptUrl && (
//           <p className="text-[11px] sm:text-xs">
//             Receipt:{" "}
//             <a
//               href={order.receiptUrl}
//               target="_blank"
//               rel="noreferrer"
//               className="text-blue-600 hover:underline"
//             >
//               View EasyPaisa screenshot
//             </a>
//           </p>
//         )}

//         <div className="pt-2 border-t mt-2">
//           <AdminOrderActions
//             orderId={order.id}
//             currentStatus={order.status}
//             currentPaymentStatus={order.paymentStatus}
//           />
//         </div>
//       </section>

//       {/* Items + delivery review section */}
//       <section className="space-y-3">
//         <h2 className="text-lg font-semibold text-slate-900">
//           Items & Delivery Reviews
//         </h2>

//         {order.items.map((item: any) => {
//           const existingReviews = item.product.reviews.filter(
//             (r: any) => r.orderId === order.id
//           );

//           return (
//             <div
//               key={item.id}
//               className="rounded-2xl border border-slate-100 bg-white p-3 sm:p-4 shadow-sm space-y-3"
//             >
//               {/* Item summary */}
//               <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-slate-700">
//                 <div>
//                   <p className="font-semibold text-slate-900">
//                     {item.title}
//                   </p>
//                   <p className="text-[11px] sm:text-xs text-slate-500">
//                     Qty: {item.quantity} × Rs.{" "}
//                     {item.price.toLocaleString("en-PK")}
//                   </p>
//                 </div>
//               </div>

//               {/* Existing reviews (for this order + product) */}
//               {existingReviews.length > 0 && (
//                 <div className="rounded-xl bg-slate-50/80 p-3 text-[11px] sm:text-xs space-y-2">
//                   <p className="font-semibold text-slate-900">
//                     Existing delivery reviews:
//                   </p>
//                   {existingReviews.map((r: any) => (
//                     <div
//                       key={r.id}
//                       className="rounded-lg border border-slate-200 bg-white p-2 space-y-1"
//                     >
//                       <p>
//                         Rating:{" "}
//                         <span className="font-semibold">
//                           {r.rating}/5
//                         </span>
//                       </p>
//                       {r.comment && <p>Comment: {r.comment}</p>}
//                       {r.images.length > 0 && (
//                         <div className="mt-1 flex flex-wrap gap-2">
//                           {r.images.map((img: any) => (
//                             <img
//                               key={img.id}
//                               src={img.url}
//                               alt="Review image"
//                               className="h-14 w-14 rounded-md border object-cover"
//                             />
//                           ))}
//                         </div>
//                       )}
//                     </div>
//                   ))}
//                 </div>
//               )}

//               {/* Add / override review (admin helper form) */}
//               <div className="rounded-xl border border-dashed border-blue-200 bg-blue-50/40 p-3 text-[11px] sm:text-xs">
//                 <p className="mb-2 font-semibold text-slate-900">
//                   Add / update delivery review for this item
//                 </p>
//                 <AdminAddReviewForm
//                   productId={item.productId}
//                   orderId={order.id}
//                   defaultRating={5}
//                 />
//               </div>
//             </div>
//           );
//         })}
//       </section>
//     </main>
//   );
// }
// /* eslint-disable @typescript-eslint/no-explicit-any */
// // app/admin/orders/[id]/page.tsx
// import { auth } from "@/auth";
// import { prisma } from "@/lib/prisma";
// import { notFound, redirect } from "next/navigation";
// import Link from "next/link";
// import { AdminOrderActions } from "../../../components/admin-order-actions";
// import { AdminAddReviewForm } from "../../../components/admin-add-review-form";
// import { HiOutlineArrowLeft, HiOutlineUserCircle, HiOutlineSparkles } from "react-icons/hi2";
// import { MdOutlinePayment, MdLocalShipping } from "react-icons/md";
// import { motion } from "framer-motion";

// export const dynamic = "force-dynamic";

// type PageProps = {
//   params: Promise<{ id: string }>;
// };

// const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

// const badgeForOrderStatus = (status: string) => {
//   switch (status) {
//     case "DELIVERED":
//       return "bg-emerald-50 text-emerald-700 border-emerald-200";
//     case "SHIPPED":
//       return "bg-slate-50 text-slate-700 border-slate-200";
//     case "CONFIRMED":
//       return "bg-slate-50 text-slate-700 border-slate-200";
//     case "RETURNED":
//     case "CANCELLED":
//       return "bg-red-50 text-red-700 border-red-200";
//     default:
//       return "bg-amber-50 text-amber-700 border-amber-200";
//   }
// };

// export default async function AdminOrderDetailPage({ params }: PageProps) {
//   const { id } = await params;

//   const session = await auth();
//   const user = session?.user as any | undefined;
//   if (!user || user.role !== "ADMIN") redirect("/");

//   const order = await prisma.order.findUnique({
//     where: { id },
//     include: {
//       user: true,
//       items: {
//         include: {
//           product: {
//             include: {
//               reviews: {
//                 include: { images: true },
//                 orderBy: { createdAt: "desc" },
//               },
//             },
//           },
//         },
//       },
//     },
//   });

//   if (!order) notFound();

//   return (
//     <main className="space-y-6">
//       <div className="flex items-center justify-between">
//         <Link
//           href="/admin/orders"
//           className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
//         >
//           <HiOutlineArrowLeft className="h-3 w-3" />
//           <span>Back to orders</span>
//         </Link>
//       </div>

//       {/* Order summary (Ecommerce Store glass) */}
//       <motion.section
//         initial={{ opacity: 0, y: 12 }}
//         animate={{ opacity: 1, y: 0 }}
//         transition={{ duration: 0.45, ease: EASE_OUT }}
//         className="relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white/70 p-4 shadow-sm backdrop-blur sm:p-5"
//       >
//         <div className="pointer-events-none absolute inset-0">
//           <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-slate-200/50 blur-3xl" />
//           <div className="absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-emerald-200/40 blur-3xl" />
//           <div className="absolute inset-0 bg-gradient-to-br from-white via-white/60 to-slate-50/60" />
//         </div>

//         <div className="relative space-y-3">
//           <div className="flex flex-wrap items-start justify-between gap-4 text-xs text-slate-700 sm:text-sm">
//             <div className="space-y-1">
//               <p className="text-[11px] text-slate-500">
//                 Order ID: <span className="font-mono text-slate-800">{order.id}</span>
//               </p>

//               <p className="flex items-center gap-1">
//                 <HiOutlineUserCircle className="h-4 w-4 text-slate-500" />
//                 <span>
//                   <span className="font-semibold">Customer:</span>{" "}
//                   {order.user?.email ?? "Unknown"}
//                 </span>
//               </p>

//               <p>
//                 <span className="font-semibold">Created:</span>{" "}
//                 {order.createdAt.toLocaleString("en-PK")}
//               </p>
//             </div>

//             <div className="space-y-1 text-right">
//               <p className="text-lg font-extrabold text-slate-900 sm:text-xl">
//                 Rs. {order.totalAmount.toLocaleString("en-PK")}
//               </p>

//               <p className="flex items-center justify-end gap-1 text-[11px] sm:text-xs">
//                 <MdOutlinePayment className="h-3 w-3 text-slate-500" />
//                 <span>
//                   Payment method:{" "}
//                   <span className="font-semibold">{order.paymentMethod}</span>
//                 </span>
//               </p>

//               <p className="text-[11px] sm:text-xs">
//                 Payment status:{" "}
//                 <span className="font-semibold text-slate-800">{order.paymentStatus}</span>
//               </p>

//               <p className="text-[11px] sm:text-xs">
//                 Order status:{" "}
//                 <span
//                   className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-semibold ${badgeForOrderStatus(
//                     order.status
//                   )}`}
//                 >
//                   <MdLocalShipping className="h-3 w-3" />
//                   {order.status}
//                 </span>
//               </p>
//             </div>
//           </div>

//           {order.receiptUrl && (
//             <p className="text-[11px] sm:text-xs">
//               Receipt:{" "}
//               <a
//                 href={order.receiptUrl}
//                 target="_blank"
//                 rel="noreferrer"
//                 className="font-semibold text-emerald-700 hover:underline"
//               >
//                 View EasyPaisa screenshot
//               </a>
//             </p>
//           )}

//           <div className="border-t border-slate-200/70 pt-3">
//             <AdminOrderActions
//               orderId={order.id}
//               currentStatus={order.status}
//               currentPaymentStatus={order.paymentStatus}
//             />
//           </div>
//         </div>
//       </motion.section>

//       {/* Items + delivery review section */}
//       <section className="space-y-3">
//         <div>
//           <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
//             Items & Delivery Reviews
//           </h2>
//           <p className="text-xs text-slate-600 sm:text-sm">
//             Add delivery proof images / notes per item (admin only).
//           </p>
//         </div>

//         <div className="space-y-4">
//           {order.items.map((item: any, idx: number) => {
//             const existingReviews = item.product.reviews.filter(
//               (r: any) => r.orderId === order.id
//             );

//             return (
//               <motion.div
//                 key={item.id}
//                 initial={{ opacity: 0, y: 10 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 transition={{ duration: 0.35, ease: EASE_OUT, delay: Math.min(idx * 0.03, 0.25) }}
//                 className="rounded-2xl border border-slate-200/70 bg-white/70 p-3 shadow-sm backdrop-blur sm:p-4"
//               >
//                 {/* Item summary */}
//                 <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700 sm:text-sm">
//                   <div>
//                     <p className="font-semibold text-slate-900">{item.title}</p>
//                     <p className="text-[11px] text-slate-500 sm:text-xs">
//                       Qty: {item.quantity} × Rs. {item.price.toLocaleString("en-PK")}
//                     </p>
//                   </div>
//                 </div>

//                 {/* Existing reviews */}
//                 {existingReviews.length > 0 && (
//                   <div className="mt-3 rounded-xl border border-slate-200/70 bg-white/60 p-3 text-[11px] text-slate-700 backdrop-blur sm:text-xs space-y-2">
//                     <p className="flex items-center gap-2 font-semibold text-slate-900">
//                       <HiOutlineSparkles className="h-4 w-4" />
//                       Existing delivery reviews (this order)
//                     </p>

//                     {existingReviews.map((r: any) => (
//                       <div
//                         key={r.id}
//                         className="rounded-lg border border-slate-200 bg-white/80 p-2 space-y-1"
//                       >
//                         <p>
//                           Rating: <span className="font-semibold">{r.rating}/5</span>
//                         </p>
//                         {r.comment && <p>Comment: {r.comment}</p>}

//                         {r.images.length > 0 && (
//                           <div className="mt-1 flex flex-wrap gap-2">
//                             {r.images.map((img: any) => (
//                               // eslint-disable-next-line @next/next/no-img-element
//                               <img
//                                 key={img.id}
//                                 src={img.url}
//                                 alt="Review image"
//                                 className="h-14 w-14 rounded-lg border border-slate-200 object-cover"
//                               />
//                             ))}
//                           </div>
//                         )}
//                       </div>
//                     ))}
//                   </div>
//                 )}

//                 {/* Add / update review */}
//                 <div className="mt-3 rounded-xl border border-emerald-200/70 bg-emerald-50/40 p-3 text-[11px] sm:text-xs">
//                   <p className="mb-2 font-semibold text-slate-900">
//                     Add / update delivery review for this item
//                   </p>
//                   <AdminAddReviewForm
//                     productId={item.productId}
//                     orderId={order.id}
//                     defaultRating={5}
//                   />
//                 </div>
//               </motion.div>
//             );
//           })}
//         </div>
//       </section>
//     </main>
//   );
// }
/* eslint-disable @typescript-eslint/no-explicit-any */
// app/admin/orders/[id]/page.tsx
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import { AdminOrderDetailClient } from "./AdminOrderDetailClient";

export const dynamic = "force-dynamic";

export type AdminReviewImagePlain = { id: string; url: string };

export type AdminExistingReviewPlain = {
  id: string;
  rating: number;
  comment: string | null;
  images: AdminReviewImagePlain[];
};

export type AdminOrderDetailItemPlain = {
  id: string;
  title: string;
  quantity: number;
  price: number;
  productId: string;
  existingReviews: AdminExistingReviewPlain[];
};

export type AdminOrderDetailPlain = {
  id: string;
  createdAt: string;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  receiptUrl: string | null;
  status: string;
  userEmail: string;
  items: AdminOrderDetailItemPlain[];
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminOrderDetailPage({ params }: PageProps) {
  const { id } = await params;

  const session = await auth();
  const user = session?.user as any | undefined;
  if (!user || user.role !== "ADMIN") redirect("/");

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      user: true,
      items: {
        include: {
          product: {
            include: {
              reviews: {
                include: { images: true },
                orderBy: { createdAt: "desc" },
              },
            },
          },
        },
      },
    },
  });

  if (!order) notFound();

  const plain: AdminOrderDetailPlain = {
    id: order.id,
    createdAt: order.createdAt.toISOString(),
    totalAmount: order.totalAmount,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    receiptUrl: order.receiptUrl ?? null,
    status: order.status,
    userEmail: order.user?.email ?? "Unknown",
    items: order.items.map((item: any) => {
      const existing = item.product.reviews
        .filter((r: any) => r.orderId === order.id)
        .map((r: any) => ({
          id: r.id,
          rating: r.rating,
          comment: r.comment,
          images: r.images.map((img: any) => ({ id: img.id, url: img.url })),
        }));

      return {
        id: item.id,
        title: item.title,
        quantity: item.quantity,
        price: item.price,
        productId: item.productId,
        existingReviews: existing,
      };
    }),
  };

  return <AdminOrderDetailClient order={plain} />;
}
