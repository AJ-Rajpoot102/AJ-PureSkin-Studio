//app/admin/orders/[id]/AdminOrderDetailClient.tsx
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { HiOutlineArrowLeft, HiOutlineUserCircle, HiOutlineSparkles } from "react-icons/hi2";
import { MdOutlinePayment, MdLocalShipping } from "react-icons/md";
import { AdminOrderActions } from "../../../components/admin-order-actions";
import { AdminAddReviewForm } from "../../../components/admin-add-review-form";
import type { AdminOrderDetailPlain } from "./page";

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

export function AdminOrderDetailClient({ order }: { order: AdminOrderDetailPlain }) {
  return (
    <main className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
        >
          <HiOutlineArrowLeft className="h-3 w-3" />
          <span>Back to orders</span>
        </Link>
      </div>

      {/* Summary */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE_OUT }}
        className="relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white/70 p-4 shadow-sm backdrop-blur sm:p-5"
      >
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-slate-200/50 blur-3xl" />
          <div className="absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-emerald-200/40 blur-3xl" />
          <div className="absolute inset-0 bg-gradient-to-br from-white via-white/60 to-slate-50/60" />
        </div>

        <div className="relative space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-4 text-xs text-slate-700 sm:text-sm">
            <div className="space-y-1">
              <p className="text-[11px] text-slate-500">
                Order ID: <span className="font-mono text-slate-800">{order.id}</span>
              </p>

              <p className="flex items-center gap-1">
                <HiOutlineUserCircle className="h-4 w-4 text-slate-500" />
                <span>
                  <span className="font-semibold">Customer:</span> {order.userEmail}
                </span>
              </p>

              <p>
                <span className="font-semibold">Created:</span>{" "}
                {new Date(order.createdAt).toLocaleString("en-PK")}
              </p>
            </div>

            <div className="space-y-1 text-right">
              <p className="text-lg font-extrabold text-slate-900 sm:text-xl">
                Rs. {order.totalAmount.toLocaleString("en-PK")}
              </p>

              <p className="flex items-center justify-end gap-1 text-[11px] sm:text-xs">
                <MdOutlinePayment className="h-3 w-3 text-slate-500" />
                <span>
                  Payment method: <span className="font-semibold">{order.paymentMethod}</span>
                </span>
              </p>

              <p className="text-[11px] sm:text-xs">
                Payment status: <span className="font-semibold">{order.paymentStatus}</span>
              </p>

              <p className="text-[11px] sm:text-xs">
                Order status:{" "}
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-semibold ${badgeForOrderStatus(
                    order.status
                  )}`}
                >
                  <MdLocalShipping className="h-3 w-3" />
                  {order.status}
                </span>
              </p>
            </div>
          </div>

          {order.receiptUrl && (
            <p className="text-[11px] sm:text-xs">
              Receipt:{" "}
              <a
                href={order.receiptUrl}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-emerald-700 hover:underline"
              >
                View EasyPaisa screenshot
              </a>
            </p>
          )}

          <div className="border-t border-slate-200/70 pt-3">
            <AdminOrderActions
              orderId={order.id}
              currentStatus={order.status}
              currentPaymentStatus={order.paymentStatus}
            />
          </div>
        </div>
      </motion.section>

      {/* Items */}
      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
            Items & Delivery Reviews
          </h2>
          <p className="text-xs text-slate-600 sm:text-sm">
            Add delivery proof images / notes per item (admin only).
          </p>
        </div>

        <div className="space-y-4">
          {order.items.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.35,
                ease: EASE_OUT,
                delay: Math.min(idx * 0.03, 0.25),
              }}
              className="rounded-2xl border border-slate-200/70 bg-white/70 p-3 shadow-sm backdrop-blur sm:p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700 sm:text-sm">
                <div>
                  <p className="font-semibold text-slate-900">{item.title}</p>
                  <p className="text-[11px] text-slate-500 sm:text-xs">
                    Qty: {item.quantity} × Rs. {item.price.toLocaleString("en-PK")}
                  </p>
                </div>
              </div>

              {/* Existing reviews */}
              {item.existingReviews.length > 0 && (
                <div className="mt-3 rounded-xl border border-slate-200/70 bg-white/60 p-3 text-[11px] text-slate-700 backdrop-blur sm:text-xs space-y-2">
                  <p className="flex items-center gap-2 font-semibold text-slate-900">
                    <HiOutlineSparkles className="h-4 w-4" />
                    Existing delivery reviews (this order)
                  </p>

                  {item.existingReviews.map((r) => (
                    <div
                      key={r.id}
                      className="rounded-lg border border-slate-200 bg-white/80 p-2 space-y-1"
                    >
                      <p>
                        Rating: <span className="font-semibold">{r.rating}/5</span>
                      </p>
                      {r.comment && <p>Comment: {r.comment}</p>}

                      {r.images.length > 0 && (
                        <div className="mt-1 flex flex-wrap gap-2">
                          {r.images.map((img) => (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              key={img.id}
                              src={img.url}
                              alt="Review image"
                              className="h-14 w-14 rounded-lg border border-slate-200 object-cover"
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Add / update */}
              <div className="mt-3 rounded-xl border border-emerald-200/70 bg-emerald-50/40 p-3 text-[11px] sm:text-xs">
                <p className="mb-2 font-semibold text-slate-900">
                  Add / update delivery review for this item
                </p>
                <AdminAddReviewForm productId={item.productId} orderId={order.id} defaultRating={5} />
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </main>
  );
}
