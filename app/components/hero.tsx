// Modified for the independent student store template.
// components/hero.tsx
"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import { FaBoxOpen, FaMoneyBillWave, FaUndoAlt } from "react-icons/fa";
import { HiOutlineShoppingBag } from "react-icons/hi2";

// ✅ Easing arrays (cubic-bezier) = valid types for Framer Motion TS
const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
const EASE_IN_OUT: [number, number, number, number] = [0.65, 0, 0.35, 1];

const container: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.06 },
  },
};

const item: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE_OUT } },
};

export function Hero() {
  return (
    <section className="relative w-full overflow-hidden rounded-3xl border border-slate-200/70 bg-white/70 shadow-sm backdrop-blur">
      {/* soft background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-slate-200/50 blur-3xl" />
        <div className="absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-emerald-200/40 blur-3xl" />
        <div className="absolute inset-0 bg-gradient-to-br from-white via-white/60 to-slate-50/60" />
      </div>

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 py-10 sm:px-8 sm:py-14 lg:grid-cols-2"
      >
        {/* LEFT: Copy */}
        <div className="text-center lg:text-left">
          <motion.p
            variants={item}
            className="mx-auto inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/70 px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur lg:mx-0"
          >
            <HiOutlineShoppingBag className="h-4 w-4" />
            <span>Ecommerce Store · COD & EasyPaisa (Pakistan)</span>
          </motion.p>

          <motion.h1
            variants={item}
            className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl md:text-5xl"
          >
            Premium bags that match your{" "}
            <span className="bg-gradient-to-r from-slate-900 to-slate-500 bg-clip-text text-transparent">
              daily style.
            </span>
          </motion.h1>

          <motion.p
            variants={item}
            className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base lg:mx-0"
          >
            Ecommerce Store brings clean designs, trusted delivery, and simple checkout.
            Shop confidently with Cash on Delivery or EasyPaisa upload verification.
          </motion.p>

          {/* CTAs */}
          <motion.div
            variants={item}
            className="mt-6 flex flex-wrap justify-center gap-3 lg:justify-start"
          >
            <Link
              href="/products"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-slate-900 to-slate-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-slate-800 hover:to-slate-600 hover:shadow-md active:scale-[0.98]"
            >
              <FaBoxOpen className="h-4 w-4" />
              <span>Start shopping</span>
            </Link>

            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white/60 px-6 py-2.5 text-sm font-semibold text-slate-800 shadow-sm backdrop-blur transition-all hover:bg-white hover:shadow-md active:scale-[0.98]"
            >
              <span>How it works</span>
            </a>
          </motion.div>

          {/* Key points */}
          <motion.div
            variants={item}
            className="mt-8 grid gap-4 text-left text-sm text-slate-700 sm:grid-cols-3"
          >
            <div className="rounded-2xl border border-slate-200/70 bg-white/60 p-4 shadow-sm backdrop-blur">
              <div className="flex items-center gap-2">
                <FaMoneyBillWave className="h-4 w-4 text-emerald-600" />
                <p className="font-bold text-slate-900">Cash on Delivery</p>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Pay at your doorstep. Simple and trusted for first-time buyers.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/70 bg-white/60 p-4 shadow-sm backdrop-blur">
              <div className="flex items-center gap-2">
                <FaMoneyBillWave className="h-4 w-4 text-emerald-600" />
                <p className="font-bold text-slate-900">EasyPaisa</p>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Upload payment screenshot at checkout — we verify quickly.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/70 bg-white/60 p-4 shadow-sm backdrop-blur">
              <div className="flex items-center gap-2">
                <FaUndoAlt className="h-4 w-4 text-emerald-600" />
                <p className="font-bold text-slate-900">Returns support</p>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Straightforward communication for exchanges/returns.
              </p>
            </div>
          </motion.div>
        </div>

        {/* RIGHT: Image */}
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.55, ease: EASE_OUT }}
          className="relative mx-auto w-full max-w-md lg:max-w-lg"
        >
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: EASE_IN_OUT }}
            className="relative"
          >
            <div className="absolute inset-0 -z-10 rounded-3xl bg-gradient-to-br from-slate-200/60 to-emerald-200/40 blur-2xl" />
            <div className="rounded-3xl border border-slate-200/70 bg-white/60 p-4 shadow-sm backdrop-blur">
              <div className="relative aspect-square w-full">
                <Image
                  src="/hero-bag.png"
                  alt="Ecommerce Store hero product"
                  fill
                  priority
                  className="object-contain"
                />
              </div>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
}
