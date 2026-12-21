// Modified for the independent student store template.
"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, type Variants } from "framer-motion";
import {
  FaSearch,
  FaTruck,
  FaCode,
  FaHandshake,
  FaUserFriends,
} from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";

export const dynamic = "force-dynamic";

// ✅ Vercel-safe easings
const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
const EASE_IN_OUT: [number, number, number, number] = [0.65, 0, 0.35, 1];

const container: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { staggerChildren: 0.08, ease: EASE_OUT },
  },
};

const cardVariant: Variants = {
  hidden: { opacity: 0, y: 14, scale: 0.99 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.35, ease: EASE_OUT },
  },
};

export default function AboutPage() {
  return (
    <main className="space-y-8">
      {/* TOP SECTION */}
      <motion.section
        variants={container}
        initial="hidden"
        animate="visible"
        className="relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white/70 p-6 shadow-sm backdrop-blur sm:p-8"
      >
        {/* soft background */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-slate-200/50 blur-3xl" />
          <div className="absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-pink-200/40 blur-3xl" />
          <div className="absolute inset-0 bg-gradient-to-br from-white via-white/60 to-slate-50/60" />
        </div>

        <div className="relative grid gap-10 lg:grid-cols-2 lg:items-center">
          {/* LEFT CONTENT */}
          <div>
            <motion.div
              variants={cardVariant}
              className="mb-2 flex items-center gap-2"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/5 text-slate-900 shadow-sm">
                <HiSparkles className="h-5 w-5" />
              </span>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-pink-700">
                Our story
              </p>
            </motion.div>

            <motion.h1
              variants={cardVariant}
              className="mb-3 text-3xl font-extrabold tracking-tight text-slate-900"
            >
              About <span className="text-pink-700">AJ Pureskin Studio</span>
            </motion.h1>

            <motion.p
              variants={cardVariant}
              className="max-w-2xl text-sm text-slate-600 sm:text-base"
            >
              AJ Pureskin Studio is a Pakistan-based beauty and skincare store behind Softskin.store. We bring together thoughtfully selected products for everyday self-care, with clear product details, careful packing, and friendly support to help you shop with confidence.
            </motion.p>

            <div className="mt-6 grid gap-6 md:grid-cols-3 lg:grid-cols-1">
              {[
                {
                  icon: <FaSearch className="h-4 w-4 text-pink-700" />,
                  label: "Selection",
                  title: "Beauty and skincare, chosen with care",
                  body: "We select beauty and skincare essentials for everyday routines and provide clear product information to help you choose.",
                },
                {
                  icon: <FaTruck className="h-4 w-4 text-pink-700" />,
                  label: "Delivery",
                  title: "Packed & shipped with care",
                  body: "We pack each order carefully and share courier updates, so you know what to expect.",
                },
                {
                  icon: <FaCode className="h-4 w-4 text-pink-700" />,
                  label: "Platform",
                  title: "Care for everyday confidence",
                  body: "Our goal is simple: make it easier to discover beauty and skincare products that fit your personal routine.",
                },
              ].map((card) => (
                <motion.div
                  key={card.title}
                  variants={cardVariant}
                  className="rounded-2xl border border-slate-200/70 bg-white/60 p-4 text-sm shadow-sm backdrop-blur transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="mb-2 flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/5">
                      {card.icon}
                    </div>
                    <p className="text-xs font-semibold uppercase text-pink-700">
                      {card.label}
                    </p>
                  </div>
                  <h2 className="mb-1 font-semibold text-slate-900">
                    {card.title}
                  </h2>
                  <p className="text-xs text-slate-600 sm:text-sm">{card.body}</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* RIGHT VISUAL (PREMIUM) */}
          <motion.div variants={cardVariant} className="relative">
            {/* "Showcase" base card */}
            <div className="relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white/60 p-5 shadow-sm backdrop-blur">
              {/* premium background for transparent PNGs */}
              <div className="pointer-events-none absolute inset-0">
                <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-slate-200/60 blur-3xl" />
                <div className="absolute -right-20 -bottom-20 h-64 w-64 rounded-full bg-pink-200/50 blur-3xl" />
                <div className="absolute inset-0 bg-gradient-to-br from-white/80 via-white/50 to-slate-50/70" />
              </div>

              {/* subtle grid texture */}
              <div className="pointer-events-none absolute inset-0 opacity-[0.08]">
                <div
                  className="absolute inset-0"
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, rgba(15,23,42,0.25) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.25) 1px, transparent 1px)",
                    backgroundSize: "18px 18px",
                  }}
                />
              </div>

              <div className="relative">
                {/* stage */}
                <div className="relative mx-auto aspect-[4/3] w-full max-w-xl">
                  {/* glow ring */}
                  <div className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-slate-200/60" />

                  {/* BIG IMAGE CARD */}
                  <motion.div
                    initial={{ opacity: 0, y: 18, rotate: -2, scale: 0.98 }}
                    animate={{
                      opacity: 1,
                      y: [0, -8, 0],
                      rotate: [-2, 0, -2],
                      scale: 1,
                    }}
                    transition={{
                      opacity: { duration: 0.35, ease: EASE_OUT },
                      duration: 5.5,
                      repeat: Infinity,
                      ease: EASE_IN_OUT,
                    }}
                    whileHover={{ y: -10, rotate: -1, scale: 1.02 }}
                    className="absolute left-2 top-2 w-[76%] rounded-3xl border border-slate-200/70 bg-white/70 p-3 shadow-xl backdrop-blur"
                  >
                    <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-gradient-to-br from-white to-slate-50">
                      <Image
                        src="/softskin-logo.svg"
                        alt="AJ Pureskin Studio logo"
                        fill
                        priority
                        sizes="(max-width: 1024px) 90vw, 40vw"
                        className="object-contain p-2 drop-shadow-[0_18px_18px_rgba(0,0,0,0.18)]"
                      />
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="rounded-full bg-pink-50 px-3 py-1 text-[11px] font-semibold text-pink-700">
                        Daily skincare
                      </span>
                      <span className="text-[11px] font-medium text-slate-600">
                        Softskin.store
                      </span>
                    </div>
                  </motion.div>

                  {/* SMALL OVERLAY IMAGE CARD */}
                  <motion.div
                    initial={{ opacity: 0, y: 22, rotate: 6, scale: 0.98 }}
                    animate={{
                      opacity: 1,
                      y: [0, 10, 0],
                      rotate: [6, 3, 6],
                      scale: 1,
                    }}
                    transition={{
                      opacity: { duration: 0.35, ease: EASE_OUT, delay: 0.1 },
                      duration: 6.2,
                      repeat: Infinity,
                      ease: EASE_IN_OUT,
                    }}
                    whileHover={{ y: 6, rotate: 4, scale: 1.03 }}
                    className="absolute bottom-1 right-2 w-[52%] rounded-3xl border border-slate-200/70 bg-white/70 p-3 shadow-2xl backdrop-blur"
                  >
                    <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-gradient-to-br from-white to-slate-50">
                      <Image
                        src="/softskin-logo.svg"
                        alt="AJ Pureskin Studio beauty and skincare brand"
                        fill
                        priority
                        sizes="(max-width: 1024px) 70vw, 30vw"
                        className="object-contain p-2 drop-shadow-[0_18px_18px_rgba(0,0,0,0.18)]"
                      />
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-slate-700">
                        Everyday care
                      </span>
                      <span className="text-[11px] font-medium text-slate-600">
                        Pakistan-based
                      </span>
                    </div>
                  </motion.div>

                  {/* little sparkle dot */}
                  <motion.div
                    aria-hidden
                    className="pointer-events-none absolute left-[14%] top-[10%] h-3 w-3 rounded-full bg-pink-400/80 shadow-[0_0_28px_rgba(236,72,153,0.55)]"
                    animate={{ opacity: [0.35, 1, 0.35], scale: [1, 1.25, 1] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: EASE_IN_OUT }}
                  />
                </div>

                {/* bottom caption */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                  <span className="rounded-full bg-white/70 px-3 py-1 font-semibold text-slate-800 ring-1 ring-slate-200/70">
                    Care for your everyday routine
                  </span>
                  <span className="rounded-full bg-pink-50 px-3 py-1 font-semibold text-pink-700 ring-1 ring-pink-200/70">
                    Thoughtful products, simple shopping
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* VALUES / PROMISE */}
      <motion.section
        variants={container}
        initial="hidden"
        animate="visible"
        className="relative overflow-hidden space-y-5 rounded-3xl border border-slate-200/70 bg-white/70 p-6 shadow-sm backdrop-blur sm:p-8"
      >
        {/* soft background */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-24 -top-24 h-56 w-56 rounded-full bg-slate-200/50 blur-3xl" />
          <div className="absolute -right-24 -bottom-24 h-56 w-56 rounded-full bg-pink-200/40 blur-3xl" />
          <div className="absolute inset-0 bg-gradient-to-br from-white via-white/60 to-slate-50/60" />
        </div>

        <div className="relative">
          <motion.h2
            variants={cardVariant}
            className="text-xl font-extrabold tracking-tight text-slate-900"
          >
            What you can expect from Softskin.store
          </motion.h2>

          <div className="mt-3 grid gap-4 text-sm text-slate-700 md:grid-cols-2">
            <motion.div variants={cardVariant} className="space-y-2">
              <div className="flex items-center gap-2">
                <FaHandshake className="h-4 w-4 text-pink-700" />
                <h3 className="font-semibold text-slate-900">
                  Simple, clear ordering
                </h3>
              </div>
              <ul className="list-disc space-y-1 pl-5 text-xs sm:text-sm text-slate-600">
                <li>Clear product photos and simple descriptions.</li>
                <li>Cash on Delivery and EasyPaisa options.</li>
                <li>We confirm address & phone to avoid delivery issues.</li>
              </ul>
            </motion.div>

            <motion.div variants={cardVariant} className="space-y-2">
              <div className="flex items-center gap-2">
                <FaUserFriends className="h-4 w-4 text-pink-700" />
                <h3 className="font-semibold text-slate-900">
                  Real support (no bots)
                </h3>
              </div>
              <ul className="list-disc space-y-1 pl-5 text-xs sm:text-sm text-slate-600">
                <li>Reach us via WhatsApp or the contact page.</li>
                <li>EasyPaisa receipts are verified manually.</li>
                <li>Returns/exchanges handled with common sense.</li>
              </ul>
            </motion.div>
          </div>

          <motion.p
            variants={cardVariant}
            className="pt-2 text-sm text-slate-600"
          >
            We’re building Softskin.store with a simple goal: when you shop with us,
            you can choose products for your routine and feel comfortable ordering
            again.
          </motion.p>

          <motion.div variants={cardVariant} className="pt-3">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-slate-900 to-slate-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-slate-800 hover:to-slate-600 hover:shadow-md active:scale-[0.98]"
            >
              <HiSparkles className="h-4 w-4" />
              <span>Browse skincare</span>
            </Link>
          </motion.div>
        </div>
      </motion.section>
    </main>
  );
}
