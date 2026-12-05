// Modified for the independent student store template.

// app/orders/OrdersClient.tsx
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { FaStar, FaRegStar } from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";
import type { OrderPlain } from "./page";

type OrderItemPlain = OrderPlain["items"][number];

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
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.28, ease: EASE_OUT } },
};

const reviewVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.22, ease: EASE_OUT } },
  exit: { opacity: 0, y: 6, transition: { duration: 0.18, ease: EASE_OUT } },
};

export function OrdersClient({
  orders,
  reviewedProductIds,
}: {
  orders: OrderPlain[];
  reviewedProductIds: string[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  const [rating, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleOpenReview = (item: OrderItemPlain) => {
    setActiveItemId((prev) => (prev === item.id ? null : item.id));
    setRating(0);
    setHoverRating(0);
    setComment("");
  };

  const handleSubmitReview = async (orderId: string, item: OrderItemPlain) => {
    if (!rating || !comment.trim()) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: item.productId,
          orderId,
          rating,
          comment,
        }),
      });

      if (!res.ok) {
        // keep it simple, but log for debugging
        const data = await res.json().catch(() => ({}));
        console.error("Review submit error:", data);
        return;
      }

      setActiveItemId(null);
      setRating(0);
      setComment("");

      startTransition(() => {
        router.refresh();
      });
    } catch (err) {
      console.error("Review submit error", err);
    } finally {
      setSubmitting(false);
    }
  };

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

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-4"
    >
      {orders.map((order) => {
        const canReview = order.status === "DELIVERED";

        return (
          <motion.div
            key={order.id}
            variants={cardVariants}
            className="rounded-2xl border border-slate-200/70 bg-white/70 p-4 shadow-sm backdrop-blur sm:p-5"
          >
            {/* Order header */}
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200/60 pb-3 text-xs text-slate-700 sm:text-sm">
              <div className="space-y-1">
                <p className="flex items-center gap-2 font-semibold text-slate-900">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-900/5 text-slate-900">
                    <HiSparkles className="h-4 w-4" />
                  </span>
                  <span>Order #{order.id.slice(0, 8)}</span>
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

            {/* Items + review */}
            <div className="mt-3 space-y-3 text-xs text-slate-700 sm:text-sm">
              {order.items.map((item) => {
                const hasReview = reviewedProductIds.includes(item.productId);

                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200/60 bg-white/50 p-3 shadow-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-slate-900">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {item.quantity} × Rs. {item.price.toLocaleString("en-PK")}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-sm font-extrabold text-slate-900">
                          Rs. {(item.price * item.quantity).toLocaleString("en-PK")}
                        </p>

                        {canReview ? (
                          hasReview ? (
                            <p className="mt-1 text-[10px] font-semibold text-emerald-700">
                              ✅ Review submitted
                            </p>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleOpenReview(item)}
                              className="mt-1 inline-flex items-center gap-1 rounded-full border border-emerald-200/70 bg-emerald-50/50 px-3 py-1 text-[11px] font-semibold text-emerald-800 transition-all hover:bg-emerald-50"
                            >
                              {activeItemId === item.id ? "Close review" : "Add review"}
                            </button>
                          )
                        ) : (
                          <p className="mt-1 text-[10px] text-slate-400">
                            Review available after delivery
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Review form */}
                    <AnimatePresence mode="wait">
                      {canReview && !hasReview && activeItemId === item.id && (
                        <motion.div
                          key={`review-${item.id}`}
                          variants={reviewVariants}
                          initial="hidden"
                          animate="visible"
                          exit="exit"
                          className="mt-3 space-y-2 rounded-2xl border border-slate-200/70 bg-white/70 p-3 text-[11px] shadow-sm backdrop-blur sm:text-xs"
                        >
                          <p className="font-semibold text-slate-900">
                            Rate & review this item
                          </p>

                          {/* Stars */}
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => {
                              const isFilled = (hoverRating || rating) >= star;
                              const StarIcon = isFilled ? FaStar : FaRegStar;

                              return (
                                <button
                                  key={star}
                                  type="button"
                                  onMouseEnter={() => setHoverRating(star)}
                                  onMouseLeave={() => setHoverRating(0)}
                                  onClick={() => setRating(star)}
                                  className="text-yellow-400 transition-transform hover:scale-110"
                                >
                                  <StarIcon className="h-4 w-4" />
                                </button>
                              );
                            })}
                            <span className="ml-2 text-slate-500">
                              {rating ? `${rating}/5` : "Select rating"}
                            </span>
                          </div>

                          {/* Comment */}
                          <div>
                            <textarea
                              rows={3}
                              className="w-full rounded-lg border border-slate-200 bg-white/70 px-2 py-2 text-[11px] text-slate-900 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-200 sm:text-xs"
                              placeholder="Share your experience: quality, comfort, stitching, packaging..."
                              value={comment}
                              onChange={(e) => setComment(e.target.value)}
                            />
                          </div>

                          <div className="flex items-center justify-between gap-3">
                            <p className="text-[10px] text-slate-500">
                              Your review helps other Ecommerce Store customers.
                            </p>

                            <button
                              type="button"
                              disabled={!rating || !comment.trim() || submitting || isPending}
                              onClick={() => handleSubmitReview(order.id, item)}
                              className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-slate-900 to-slate-700 px-4 py-1.5 text-[11px] font-semibold text-white shadow-sm transition-all hover:from-slate-800 hover:to-slate-600 hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {submitting ? "Submitting..." : "Submit review"}
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
