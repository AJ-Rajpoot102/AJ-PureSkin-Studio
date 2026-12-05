
// /* eslint-disable @typescript-eslint/no-explicit-any */
// // app/admin/orders/page.tsx
// import { auth } from "@/auth";
// import { prisma } from "@/lib/prisma";
// import { redirect } from "next/navigation";
// import { AdminOrdersClient } from "./AdminOrdersClient";

// export const dynamic = "force-dynamic";

// export type AdminOrderItemPlain = {
//   id: string;
//   title: string;
//   quantity: number;
//   price: number;
// };

// export type AdminOrderPlain = {
//   id: string;
//   createdAt: string;
//   totalAmount: number;
//   paymentMethod: string;
//   paymentStatus: string;
//   receiptUrl: string | null;
//   status: string;
//   userEmail: string;
//   items: AdminOrderItemPlain[];
// };

// export default async function AdminOrdersPage() {
//   const session = await auth();
//   const user = session?.user as any | undefined;

//   if (!user || user.role !== "ADMIN") redirect("/");

//   const orders = await prisma.order.findMany({
//     include: {
//       user: true,
//       items: { include: { product: true } },
//     },
//     orderBy: { createdAt: "desc" },
//   });

//   const ordersPlain: AdminOrderPlain[] = orders.map((o: any) => ({
//     id: o.id,
//     createdAt: o.createdAt.toISOString(),
//     totalAmount: o.totalAmount,
//     paymentMethod: o.paymentMethod,
//     paymentStatus: o.paymentStatus,
//     receiptUrl: o.receiptUrl ?? null,
//     status: o.status,
//     userEmail: o.user?.email ?? "Unknown",
//     items: o.items.map((it: any) => ({
//       id: it.id,
//       title: it.title,
//       quantity: it.quantity,
//       price: it.price,
//     })),
//   }));

//   const totalOrders = ordersPlain.length;
//   const deliveredCount = ordersPlain.filter((o) => o.status === "DELIVERED").length;
//   const pendingCount = ordersPlain.filter(
//     (o) => o.status === "PENDING" || o.status === "CONFIRMED"
//   ).length;

//   return (
//     <AdminOrdersClient
//       orders={ordersPlain}
//       totalOrders={totalOrders}
//       deliveredCount={deliveredCount}
//       pendingCount={pendingCount}
//     />
//   );
// }
// app/admin/orders/page.tsx
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { AdminOrdersClient } from "./AdminOrdersClient";

export const dynamic = "force-dynamic";

export type AddressSnapshot = {
  fullName: string;
  phone: string;
  city: string;
  street: string;
  postalCode?: string | null;
  notes?: string | null;
};

export type AdminOrderItemPlain = {
  id: string;
  title: string;
  quantity: number;
  price: number;
};

export type AdminOrderPlain = {
  id: string;
  createdAt: string;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  receiptUrl: string | null;
  status: string;
  userEmail: string;
  address: AddressSnapshot | null; // ✅ ADD THIS
  items: AdminOrderItemPlain[];
};

export default async function AdminOrdersPage() {
  const session = await auth();
  const user = session?.user as any | undefined;

  if (!user || user.role !== "ADMIN") redirect("/");

  const orders = await prisma.order.findMany({
    include: {
      user: true,
      items: { include: { product: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const ordersPlain: AdminOrderPlain[] = orders.map((o: any) => {
    const a = (o.addressJson ?? null) as AddressSnapshot | null;

    return {
      id: o.id,
      createdAt: o.createdAt.toISOString(),
      totalAmount: o.totalAmount,
      paymentMethod: o.paymentMethod,
      paymentStatus: o.paymentStatus,
      receiptUrl: o.receiptUrl ?? null,
      status: o.status,
      userEmail: o.user?.email ?? "Unknown",
      address: a, // ✅ MAPPED
      items: o.items.map((it: any) => ({
        id: it.id,
        title: it.title,
        quantity: it.quantity,
        price: it.price,
      })),
    };
  });

  const totalOrders = ordersPlain.length;
  const deliveredCount = ordersPlain.filter((o) => o.status === "DELIVERED").length;
  const pendingCount = ordersPlain.filter(
    (o) => o.status === "PENDING" || o.status === "CONFIRMED"
  ).length;

  return (
    <AdminOrdersClient
      orders={ordersPlain}
      totalOrders={totalOrders}
      deliveredCount={deliveredCount}
      pendingCount={pendingCount}
    />
  );
}
