// // app/products/[id]/ProductReviews.tsx

"use client";

import { motion, type Variants } from "framer-motion";
import { FaStar, FaRegStar } from "react-icons/fa";
import { HiUserCircle } from "react-icons/hi2";

type ReviewPlain = {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  userName: string;
  images: { id: string; url: string }[];
  order: { status: string; createdAt: string } | null;
};

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

const containerVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { staggerChildren: 0.08, duration: 0.25, ease: EASE_OUT },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 10, scale: 0.99 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { ease: EASE_OUT } },
};

export function ProductReviews({ reviews }: { reviews: ReviewPlain[] }) {
  if (!reviews.length) return null;

  const count = reviews.length;
  const average = reviews.reduce((sum, r) => sum + r.rating, 0) / count;
  const roundedAvg = Math.round(average);

  return (
    <section className="relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white/70 p-5 shadow-sm backdrop-blur sm:p-6 space-y-4">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 -top-24 h-56 w-56 rounded-full bg-slate-200/50 blur-3xl" />
        <div className="absolute -right-24 -bottom-24 h-56 w-56 rounded-full bg-emerald-200/40 blur-3xl" />
        <div className="absolute inset-0 bg-gradient-to-br from-white via-white/60 to-slate-50/60" />
      </div>

      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
            Customer reviews
          </h2>
          <p className="text-xs text-slate-600 sm:text-sm">
            Feedback from delivered orders.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white/70 px-3 py-1.5 text-xs shadow-sm backdrop-blur sm:text-sm">
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => {
              const StarIcon = star <= roundedAvg ? FaStar : FaRegStar;
              return (
                <StarIcon
                  key={star}
                  className="h-3 w-3 text-yellow-400 sm:h-4 sm:w-4"
                />
              );
            })}
          </div>
          <span className="font-semibold text-slate-900">
            {average.toFixed(1)}
          </span>
          <span className="text-slate-600">
            ({count} review{count > 1 ? "s" : ""})
          </span>
        </div>
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative space-y-3"
      >
        {reviews.map((r) => {
          const reviewDate = new Date(r.createdAt).toLocaleDateString("en-PK", {
            year: "numeric",
            month: "short",
            day: "numeric",
          });

          const deliveredDate =
            r.order &&
            new Date(r.order.createdAt).toLocaleDateString("en-PK", {
              year: "numeric",
              month: "short",
              day: "numeric",
            });

          const rounded = Math.round(r.rating);

          return (
            <motion.div
              key={r.id}
              variants={cardVariants}
              className="rounded-2xl border border-slate-200/70 bg-white/60 p-3 text-xs text-slate-700 shadow-sm backdrop-blur sm:p-4 sm:text-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <HiUserCircle className="h-8 w-8 text-slate-400" />
                  <div>
                    <p className="font-semibold text-slate-900">{r.userName}</p>
                    <p className="text-[10px] text-slate-500">
                      Reviewed on {reviewDate}
                      {deliveredDate && <> · Delivered on {deliveredDate}</>}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const StarIcon = star <= rounded ? FaStar : FaRegStar;
                      return (
                        <StarIcon
                          key={star}
                          className="h-3 w-3 text-yellow-400 sm:h-4 sm:w-4"
                        />
                      );
                    })}
                    <span className="text-[11px] font-medium text-slate-800">
                      {r.rating}/5
                    </span>
                  </div>

                  {r.order && (
                    <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                      {r.order.status === "DELIVERED"
                        ? "Delivered order"
                        : r.order.status}
                    </span>
                  )}
                </div>
              </div>

              {r.comment && (
                <p className="mt-2 text-xs text-slate-800 sm:text-sm">
                  {r.comment}
                </p>
              )}

              {r.images.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {r.images.map((img) => (
                    <div
                      key={img.id}
                      className="h-14 w-14 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 sm:h-16 sm:w-16"
                    >
                      <img
                        src={img.url}
                        alt="Review image"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          );
        })}
      </motion.div>
    </section>
  );
}
