"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import { HiOutlineShoppingBag } from "react-icons/hi2";
import { readGuestOrders, type GuestOrder } from "@/lib/guest-storage";

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

const containerVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { staggerChildren: 0.06, duration: 0.25, ease: EASE_OUT },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 10, scale: 0.995 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.28, ease: EASE_OUT },
  },
};

export function GuestOrdersClient() {
  const [orders, setOrders] = useState<GuestOrder[]>([]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setOrders(readGuestOrders()));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const hasOrders = orders.length > 0;

  const sorted = useMemo(() => {
    return [...orders].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [orders]);

  const statusBadgeClasses = (status: string) => {
    const s = status.toLowerCase();
    if (s.includes("delivered"))
      return "bg-emerald-50/70 text-emerald-800 border-emerald-200/60";
    if (s.includes("shipped") || s.includes("confirmed"))
      return "bg-slate-900/5 text-slate-800 border-slate-200/70";
    if (s.includes("cancel"))
      return "bg-rose-50/70 text-rose-800 border-rose-200/60";
    if (s.includes("pending"))
      return "bg-amber-50/70 text-amber-800 border-amber-200/60";
    return "bg-slate-50/70 text-slate-700 border-slate-200/60";
  };

  if (!hasOrders) {
    return (
      <div className="mt-4 flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-200 bg-white/70 px-6 py-10 text-center shadow-sm backdrop-blur">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-900/5 text-slate-900">
          <HiOutlineShoppingBag className="h-7 w-7" />
        </div>

        <div className="space-y-1">
          <p className="text-sm sm:text-base font-semibold text-slate-900">
            You have no guest orders yet
          </p>
          <p className="max-w-sm text-xs sm:text-sm text-slate-600">
            Guest orders are stored on this device. Place an order and it will
            appear here.
          </p>
        </div>

        <Link
          href="/products"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-slate-900 to-slate-700 px-6 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm transition-all hover:from-slate-800 hover:to-slate-600 hover:shadow-md active:scale-[0.98]"
        >
          <HiOutlineShoppingBag className="h-4 w-4" />
          <span>Start shopping</span>
        </Link>

        <p className="mt-2 text-[11px] text-slate-500">
          Tip: If you clear browser storage, guest orders will disappear.
        </p>
      </div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-4"
    >
      {sorted.map((order) => (
        <motion.div
          key={order.id}
          variants={cardVariants}
          className="rounded-2xl border border-slate-200/70 bg-white/70 p-4 shadow-sm backdrop-blur sm:p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200/60 pb-3 text-xs text-slate-700 sm:text-sm">
            <div className="space-y-1">
              <p className="font-semibold text-slate-900">
                Order #{order.id.slice(0, 8)}
              </p>
              <p className="text-slate-600">
                <span className="font-semibold text-slate-800">Placed:</span>{" "}
                {new Date(order.createdAt).toLocaleString("en-PK")}
              </p>
            </div>

            <div className="space-y-1 text-right">
              <p className="text-sm font-extrabold text-slate-900">
                Rs. {order.totalAmount.toLocaleString("en-PK")}
              </p>
              <p className="text-[11px] text-slate-600">
                Payment:{" "}
                <span className="font-semibold text-slate-800">
                  {order.paymentMethod} ({order.paymentStatus})
                </span>
              </p>
              <div className="flex justify-end">
                <span
                  className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusBadgeClasses(
                    order.status
                  )}`}
                >
                  {order.status}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-3 space-y-2 text-xs text-slate-700 sm:text-sm">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200/60 bg-white/50 p-3 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-900">{item.title}</p>
                    <p className="text-[11px] text-slate-500">
                      {item.quantity} × Rs. {item.price.toLocaleString("en-PK")}
                    </p>
                  </div>
                  <p className="text-sm font-extrabold text-slate-900">
                    Rs. {(item.price * item.quantity).toLocaleString("en-PK")}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}
