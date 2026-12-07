// Modified for the independent student store template.

/* eslint-disable @typescript-eslint/no-explicit-any */
// app/orders/page.tsx
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { HiOutlineShoppingBag } from "react-icons/hi2";
import { OrdersClient } from "./OrdersClient";
import { GuestOrdersClient } from "./GuestOrdersClient";

export const dynamic = "force-dynamic";

type OrderItemPlain = {
  id: string;
  title: string;
  quantity: number;
  price: number;
  productId: string;
};

export type OrderPlain = {
  id: string;
  createdAt: string;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  items: OrderItemPlain[];
};

export default async function OrdersPage() {
  const session = await auth();
  const user = session?.user as any | undefined;

  // ✅ GUEST: show guest orders from localStorage (client component)
  if (!user?.id) {
    return (
      <main className="space-y-6">
        <section className="relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white/70 p-5 shadow-sm backdrop-blur sm:p-6">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -left-24 -top-24 h-64 w-64 rounded-full bg-slate-200/50 blur-3xl" />
            <div className="absolute -right-24 -bottom-24 h-64 w-64 rounded-full bg-emerald-200/40 blur-3xl" />
            <div className="absolute inset-0 bg-gradient-to-br from-white via-white/60 to-slate-50/60" />
          </div>

          <div className="relative">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900/5 text-slate-900 shadow-sm">
                  <HiOutlineShoppingBag className="h-5 w-5" />
                </span>
                <div>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                    My orders
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-600">
                    Guest orders saved on this device.
                  </p>
                </div>
              </div>

              <Link
                href="/products"
                className="text-xs sm:text-sm font-semibold text-emerald-800 hover:underline"
              >
                Browse more bags
              </Link>
            </div>

            <GuestOrdersClient />
          </div>
        </section>
      </main>
    );
  }

  // ✅ LOGGED-IN: your existing Prisma flow
  const [orders, reviews] = await Promise.all([
    prisma.order.findMany({
      where: { userId: user.id },
      include: {
        items: {
          include: { product: true },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.review.findMany({
      where: { userId: user.id },
      select: { productId: true },
    }),
  ]);

  const ordersPlain: OrderPlain[] = orders.map((order: any) => ({
    id: order.id,
    createdAt: order.createdAt.toISOString(),
    totalAmount: order.totalAmount,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    status: order.status,
    items: order.items.map((item: any) => ({
      id: item.id,
      title: item.title,
      quantity: item.quantity,
      price: item.price,
      productId: item.productId,
    })),
  }));

  const reviewedProductIds = reviews.map((r: any) => r.productId);

  return (
    <main className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white/70 p-5 shadow-sm backdrop-blur sm:p-6">
        {/* soft background like Ecommerce Store hero */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-24 -top-24 h-64 w-64 rounded-full bg-slate-200/50 blur-3xl" />
          <div className="absolute -right-24 -bottom-24 h-64 w-64 rounded-full bg-emerald-200/40 blur-3xl" />
          <div className="absolute inset-0 bg-gradient-to-br from-white via-white/60 to-slate-50/60" />
        </div>

        <div className="relative">
          {/* Header */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900/5 text-slate-900 shadow-sm">
                <HiOutlineShoppingBag className="h-5 w-5" />
              </span>
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  My orders
                </h1>
                <p className="text-xs sm:text-sm text-slate-600">
                  Track your bag orders and leave a review after delivery.
                </p>
              </div>
            </div>

            <Link
              href="/products"
              className="text-xs sm:text-sm font-semibold text-emerald-800 hover:underline"
            >
              Browse more bags
            </Link>
          </div>

          {ordersPlain.length === 0 ? (
            <div className="mt-4 flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-200 bg-white/70 px-6 py-10 text-center shadow-sm backdrop-blur">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-900/5 text-slate-900">
                <HiOutlineShoppingBag className="h-7 w-7" />
              </div>
              <div className="space-y-1">
                <p className="text-sm sm:text-base font-semibold text-slate-900">
                  You have no orders yet
                </p>
                <p className="max-w-sm text-xs sm:text-sm text-slate-600">
                  Once you place an order, it will appear here with status
                  updates and review options.
                </p>
              </div>
              <Link
                href="/products"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-slate-900 to-slate-700 px-6 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm transition-all hover:from-slate-800 hover:to-slate-600 hover:shadow-md active:scale-[0.98]"
              >
                <HiOutlineShoppingBag className="h-4 w-4" />
                <span>Start shopping</span>
              </Link>
            </div>
          ) : (
            <OrdersClient orders={ordersPlain} reviewedProductIds={reviewedProductIds} />
          )}
        </div>
      </section>
    </main>
  );
}
