// /* eslint-disable @typescript-eslint/no-explicit-any */
// // app/admin/page.tsx
// import { auth } from "@/auth";
// import { redirect } from "next/navigation";
// import Link from "next/link";
// import {
//   FaBoxOpen,
//   FaPlusCircle,
//   FaClipboardList,
//   FaStar,
// } from "react-icons/fa";
// export const dynamic = "force-dynamic";
// export default async function AdminDashboardPage() {
//   const session = await auth();
//   const user = session?.user as any | undefined;

//   if (!user || user.role !== "ADMIN") {
//     redirect("/");
//   }

//   return (
//     <main className="space-y-6">
//       {/* Header */}
//       <div className="flex items-center justify-between flex-wrap gap-3">
//         <div>
//           <h1 className="text-2xl font-semibold text-slate-900">
//             Admin Dashboard
//           </h1>
//           <p className="text-xs sm:text-sm text-slate-500">
//             Manage products, orders, and delivery reviews for CosmosE Cart.
//           </p>
//         </div>
//         <p className="text-[11px] sm:text-xs text-slate-500">
//           Logged in as <span className="font-semibold">{user.email}</span>
//         </p>
//       </div>

//       {/* Cards grid */}
//       <section className="grid gap-4 md:grid-cols-3">
//         {/* Manage products */}
//         <Link
//           href="/admin/products"
//           className="group rounded-2xl border bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
//         >
//           <div className="flex items-center gap-3 mb-2">
//             <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-100 text-sky-700">
//               <FaBoxOpen />
//             </div>
//             <div>
//               <h2 className="text-sm font-semibold text-slate-900">
//                 Products
//               </h2>
//               <p className="text-[11px] text-slate-500">
//                 View, edit or delete existing products.
//               </p>
//             </div>
//           </div>
//           <p className="text-xs text-slate-600">
//             Open the full product list, update prices, stock, tags and images.
//           </p>
//         </Link>

//         {/* Add new product */}
//         <Link
//           href="/admin/products/new"
//           className="group rounded-2xl border bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
//         >
//           <div className="flex items-center gap-3 mb-2">
//             <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
//               <FaPlusCircle />
//             </div>
//             <div>
//               <h2 className="text-sm font-semibold text-slate-900">
//                 Add product
//               </h2>
//               <p className="text-[11px] text-slate-500">
//                 Create new items with images & tags.
//               </p>
//             </div>
//           </div>
//           <p className="text-xs text-slate-600">
//             Use this whenever you want to list a new item on Softskin.store.
//           </p>
//         </Link>

//         {/* Orders */}
//         <Link
//           href="/admin/orders"
//           className="group rounded-2xl border bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
//         >
//           <div className="flex items-center gap-3 mb-2">
//             <div className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-100 text-amber-700">
//               <FaClipboardList />
//             </div>
//             <div>
//               <h2 className="text-sm font-semibold text-slate-900">Orders</h2>
//               <p className="text-[11px] text-slate-500">
//                 Confirm, ship, deliver, or manage returns.
//               </p>
//             </div>
//           </div>
//           <p className="text-xs text-slate-600">
//             Check all customer orders, update status and verify EasyPaisa
//             payments.
//           </p>
//         </Link>

//         {/* Delivery reviews info */}
//         <Link
//           href="/admin/orders"
//           className="group rounded-2xl border bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md md:col-span-3"
//         >
//           <div className="flex items-center gap-3 mb-2">
//             <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-violet-700">
//               <FaStar />
//             </div>
//             <div>
//               <h2 className="text-sm font-semibold text-slate-900">
//                 Delivery reviews & images
//               </h2>
//               <p className="text-[11px] text-slate-500">
//                 Open an order to upload delivery pictures & internal notes.
//               </p>
//             </div>
//           </div>
//           <p className="text-xs text-slate-600">
//             Inside each order detail page you already have the form to attach
//             delivered parcel images and rating from the delivery guy.
//           </p>
//         </Link>
//       </section>
//     </main>
//   );
// }
/* eslint-disable @typescript-eslint/no-explicit-any */
// app/admin/page.tsx
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { AdminDashboardClient } from "./AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await auth();
  const user = session?.user as any | undefined;

  if (!user || user.role !== "ADMIN") {
    redirect("/");
  }

  return <AdminDashboardClient email={user.email ?? "admin"} />;
}
