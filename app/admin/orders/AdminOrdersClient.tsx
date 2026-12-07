//app/admin/orders/AdminOrdersClient.tsx
"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  HiOutlineClipboard,
  HiOutlineUserCircle,
  HiOutlineSparkles,
} from "react-icons/hi2";
import { MdOutlinePayment, MdLocalShipping } from "react-icons/md";
import { AdminOrderActions } from "../../components/admin-order-actions";
import type { AdminOrderPlain } from "./page";

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

const badgeForOrderStatus = (status: string) => {
  switch (status) {
    case "DELIVERED":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "SHIPPED":
    case "CONFIRMED":
      return "bg-slate-50 text-slate-700 border-slate-200";
    case "RETURNED":
    case "CANCELLED":
      return "bg-red-50 text-red-700 border-red-200";
    default:
      return "bg-amber-50 text-amber-700 border-amber-200";
  }
};

const badgeForPaymentStatus = (status: string) => {
  switch (status) {
    case "VERIFIED":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "REJECTED":
      return "bg-red-50 text-red-700 border-red-200";
    default:
      return "bg-slate-50 text-slate-700 border-slate-200";
  }
};

export function AdminOrdersClient({
  orders,
  totalOrders,
  deliveredCount,
  pendingCount,
}: {
  orders: AdminOrderPlain[];
  totalOrders: number;
  deliveredCount: number;
  pendingCount: number;
}) {
  const [orderStatus, setOrderStatus] = useState<
    "ALL" | "PENDING" | "CONFIRMED" | "SHIPPED" | "DELIVERED" | "RETURNED" | "CANCELLED"
  >("ALL");

  const [payStatus, setPayStatus] = useState<"ALL" | "PENDING" | "VERIFIED" | "REJECTED">("ALL");

  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();

    return orders.filter((o) => {
      const okOrder = orderStatus === "ALL" ? true : o.status === orderStatus;
      const okPay = payStatus === "ALL" ? true : o.paymentStatus === payStatus;

      const searchable = [
        o.id,
        o.userEmail,
        o.address?.fullName,
        o.address?.phone,
        o.address?.city,
        o.address?.street,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const okQuery = query ? searchable.includes(query) : true;

      return okOrder && okPay && okQuery;
    });
  }, [orders, orderStatus, payStatus, q]);

  return (
    <main className="space-y-6">
      {/* Header */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white/70 p-5 shadow-sm backdrop-blur sm:p-6">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-slate-200/50 blur-3xl" />
          <div className="absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-emerald-200/40 blur-3xl" />
          <div className="absolute inset-0 bg-gradient-to-br from-white via-white/60 to-slate-50/60" />
        </div>

        <div className="relative flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/5 text-slate-900 shadow-sm">
                <HiOutlineClipboard className="h-5 w-5" />
              </span>
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
                  Admin · Orders
                </h1>
                <p className="text-xs sm:text-sm text-slate-600">
                  Review orders, receipts, delivery address and progress.
                </p>
              </div>
            </div>

            {totalOrders > 0 && (
              <div className="flex flex-wrap gap-2 text-[11px] sm:text-xs">
                <span className="rounded-full border border-slate-200 bg-white/70 px-3 py-1 font-medium text-slate-700 shadow-sm backdrop-blur">
                  Total: <span className="font-semibold text-slate-900">{totalOrders}</span>
                </span>
                <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 font-medium text-amber-700">
                  Pending / Confirmed: <span className="font-semibold">{pendingCount}</span>
                </span>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-medium text-emerald-700">
                  Delivered: <span className="font-semibold">{deliveredCount}</span>
                </span>
              </div>
            )}
          </div>

          {/* Filters */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {(["ALL", "PENDING", "CONFIRMED", "SHIPPED", "DELIVERED"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setOrderStatus(s)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                    orderStatus === s
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white/70 text-slate-700 hover:bg-white"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <select
                value={payStatus}
                onChange={(e) => setPayStatus(e.target.value as typeof payStatus)}
                className="rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-xs font-semibold text-slate-700 outline-none"
              >
                <option value="ALL">Payment: ALL</option>
                <option value="PENDING">Payment: PENDING</option>
                <option value="VERIFIED">Payment: VERIFIED</option>
                <option value="REJECTED">Payment: REJECTED</option>
              </select>

              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search: order id, email, phone, city..."
                className="w-full sm:w-72 rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-xs text-slate-700 outline-none focus:ring-2 focus:ring-emerald-200"
              />
            </div>
          </div>

          <p className="text-[11px] text-slate-500">
            Showing <span className="font-semibold text-slate-900">{filtered.length}</span> orders
          </p>
        </div>
      </section>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white/70 px-6 py-10 text-center">
          <p className="text-sm font-semibold text-slate-900">No matching orders</p>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            Try changing filters or search query.
          </p>
        </div>
      ) : (
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_OUT }}
          className="space-y-4"
        >
          {filtered.map((order, idx) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.35,
                ease: EASE_OUT,
                delay: Math.min(idx * 0.03, 0.25),
              }}
              className="rounded-2xl border border-slate-200/70 bg-white/70 p-4 shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:shadow-md sm:p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 text-xs sm:text-sm text-slate-700">
                {/* Left */}
                <div className="space-y-1">
                  <p className="text-[11px] text-slate-500">
                    Order:{" "}
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-semibold text-emerald-700 hover:underline"
                    >
                      {order.id.slice(0, 8)}...
                    </Link>
                  </p>

                  <p className="flex items-center gap-1">
                    <HiOutlineUserCircle className="h-4 w-4 text-slate-500" />
                    <span>
                      <span className="font-semibold">Customer:</span> {order.userEmail}
                    </span>
                  </p>

                  <p className="text-[11px] text-slate-500">
                    Created: {new Date(order.createdAt).toLocaleString("en-PK")}
                  </p>
                </div>

                {/* Right */}
                <div className="space-y-1 text-right">
                  <p className="text-lg sm:text-xl font-extrabold text-slate-900">
                    Rs. {order.totalAmount.toLocaleString("en-PK")}
                  </p>

                  <div className="flex flex-col items-end gap-1">
                    <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white/70 px-2.5 py-1 text-[11px] font-medium text-slate-700 shadow-sm backdrop-blur sm:text-xs">
                      <MdOutlinePayment className="h-3 w-3 text-slate-500" />
                      {order.paymentMethod} ({order.paymentStatus})
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold sm:text-xs ${badgeForOrderStatus(
                        order.status
                      )}`}
                    >
                      <MdLocalShipping className="h-3 w-3" />
                      {order.status}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium sm:text-xs ${badgeForPaymentStatus(
                        order.paymentStatus
                      )}`}
                    >
                      Payment: {order.paymentStatus}
                    </span>
                  </div>
                </div>
              </div>

              {/* ✅ Address */}
              {order.address && (
                <div className="mt-3 rounded-xl border border-slate-200/70 bg-white/60 p-3 text-[11px] text-slate-700 backdrop-blur sm:text-xs">
                  <p className="font-semibold text-slate-900">Delivery Address</p>
                  <p className="mt-1">
                    {order.address.fullName} • {order.address.phone}
                  </p>
                  <p>
                    {order.address.street}, {order.address.city}
                  </p>
                  {order.address.postalCode && <p>Postal: {order.address.postalCode}</p>}
                  {order.address.notes && <p>Notes: {order.address.notes}</p>}
                </div>
              )}

              {/* Receipt */}
              {order.receiptUrl && (
                <div className="mt-2 text-[11px] sm:text-xs">
                  <span className="font-semibold">Receipt: </span>
                  <a
                    href={order.receiptUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-emerald-700 hover:underline"
                  >
                    View EasyPaisa screenshot
                  </a>
                </div>
              )}

              {/* Items */}
              <div className="mt-3 rounded-xl border border-slate-200/70 bg-white/60 p-3 text-[11px] text-slate-700 backdrop-blur sm:text-xs">
                <p className="mb-1 flex items-center gap-2 font-semibold text-slate-900">
                  <HiOutlineSparkles className="h-4 w-4" />
                  Items
                </p>
                <ul className="list-disc space-y-0.5 pl-4">
                  {order.items.map((it) => (
                    <li key={it.id}>
                      {it.title} – {it.quantity} × Rs. {it.price.toLocaleString("en-PK")}
                    </li>
                  ))}
                </ul>
              </div>

              {/* ✅ Actions + PDF */}
              <div className="mt-3 border-t border-slate-200/70 pt-3 flex flex-wrap items-center justify-between gap-2">
                <AdminOrderActions
                  orderId={order.id}
                  currentStatus={order.status}
                  currentPaymentStatus={order.paymentStatus}
                />

                <a
                  href={`/api/admin/orders/${order.id}/pdf`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/70 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-white"
                >
                  Download PDF
                </a>
              </div>
            </motion.div>
          ))}
        </motion.section>
      )}
    </main>
  );
}
