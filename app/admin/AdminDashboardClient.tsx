// Modified for the independent student store template.
"use client";

import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import { FaBoxOpen, FaPlusCircle, FaClipboardList, FaStar, FaEnvelope } from "react-icons/fa";
import { HiOutlineSparkles } from "react-icons/hi2";

type Props = { email: string };

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

const container: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
  },
};

const item: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE_OUT } },
};

export function AdminDashboardClient({ email }: Props) {
  return (
    <main className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white/70 p-5 shadow-sm backdrop-blur sm:p-6">
        {/* soft background (Ecommerce Store style) */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-slate-200/50 blur-3xl" />
          <div className="absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-emerald-200/40 blur-3xl" />
          <div className="absolute inset-0 bg-gradient-to-br from-white via-white/60 to-slate-50/60" />
        </div>

        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="relative space-y-5"
        >
          {/* Header */}
          <motion.div
            variants={item}
            className="flex flex-wrap items-start justify-between gap-3"
          >
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/70 px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur">
                <HiOutlineSparkles className="h-4 w-4" />
                <span>Ecommerce Store · Admin</span>
              </div>

              <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                Admin dashboard
              </h1>
              <p className="text-xs text-slate-600 sm:text-sm">
                Manage products, orders, reviews, and contact messages.
              </p>
            </div>

            <p className="text-[11px] text-slate-600 sm:text-xs">
              Logged in as <span className="font-semibold text-slate-900">{email}</span>
            </p>
          </motion.div>

          {/* Cards grid */}
          <motion.section
            variants={container}
            className="grid gap-4 md:grid-cols-3"
          >
            <Card
              href="/admin/products"
              title="Products"
              subtitle="View, edit or delete products."
              desc="Open the full product list, update prices, stock, tags and images."
              icon={<FaBoxOpen className="h-4 w-4" />}
              badge="All items"
            />

            <Card
              href="/admin/products/new"
              title="Add new product"
              subtitle="Create a new product with images & tags."
              desc="Use this to list a new product on Ecommerce Store."
              icon={<FaPlusCircle className="h-4 w-4" />}
              badge="Create"
              accent="emerald"
            />

            <Card
              href="/admin/orders"
              title="Orders"
              subtitle="Confirm, ship, deliver, or manage returns."
              desc="Check customer orders, update status and verify EasyPaisa receipts."
              icon={<FaClipboardList className="h-4 w-4" />}
              badge="Track"
            />

            <Card
              href="/admin/messages"
              title="Contact inbox"
              subtitle="Read messages from your customers."
              desc="All contact submissions are saved here, even when email is unavailable."
              icon={<FaEnvelope className="h-4 w-4" />}
              badge="Messages"
              accent="emerald"
            />

            <WideCard
              href="/admin/orders"
              title="Customer reviews & images"
              subtitle="Open an order to see review details and uploaded images."
              desc="Reviews appear after delivery. Use them to improve quality, packaging, and delivery experience."
              icon={<FaStar className="h-4 w-4" />}
            />
          </motion.section>
        </motion.div>
      </section>
    </main>
  );
}

function Card({
  href,
  title,
  subtitle,
  desc,
  icon,
  badge,
  accent,
}: {
  href: string;
  title: string;
  subtitle: string;
  desc: string;
  icon: React.ReactNode;
  badge: string;
  accent?: "emerald";
}) {
  const accentStyles =
    accent === "emerald"
      ? "bg-emerald-50 text-emerald-800 border-emerald-200/70"
      : "bg-white/70 text-slate-800 border-slate-200/70";

  const iconWrap =
    accent === "emerald"
      ? "bg-emerald-100 text-emerald-700"
      : "bg-slate-900/5 text-slate-900";

  return (
    <motion.div variants={item}>
      <Link
        href={href}
        className="group relative block overflow-hidden rounded-2xl border border-slate-200/70 bg-white/70 p-4 shadow-sm backdrop-blur transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
      >
        <div className="absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-slate-200/40 blur-2xl" />
          <div className="absolute -right-10 -bottom-10 h-40 w-40 rounded-full bg-emerald-200/30 blur-2xl" />
        </div>

        <div className="relative mb-2 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-full ${iconWrap}`}
            >
              {icon}
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">{title}</h2>
              <p className="text-[11px] text-slate-600">{subtitle}</p>
            </div>
          </div>

          <span
            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold shadow-sm backdrop-blur ${accentStyles}`}
          >
            {badge}
          </span>
        </div>

        <p className="relative text-xs leading-relaxed text-slate-700">{desc}</p>
      </Link>
    </motion.div>
  );
}

function WideCard({
  href,
  title,
  subtitle,
  desc,
  icon,
}: {
  href: string;
  title: string;
  subtitle: string;
  desc: string;
  icon: React.ReactNode;
}) {
  return (
    <motion.div variants={item} className="md:col-span-3">
      <Link
        href={href}
        className="group relative block overflow-hidden rounded-2xl border border-slate-200/70 bg-white/70 p-4 shadow-sm backdrop-blur transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
      >
        <div className="absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          <div className="absolute -left-10 -top-10 h-44 w-44 rounded-full bg-slate-200/40 blur-2xl" />
          <div className="absolute -right-10 -bottom-10 h-44 w-44 rounded-full bg-emerald-200/30 blur-2xl" />
        </div>

        <div className="relative mb-2 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            {icon}
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">{title}</h2>
            <p className="text-[11px] text-slate-600">{subtitle}</p>
          </div>
        </div>

        <p className="relative text-xs leading-relaxed text-slate-700">{desc}</p>
      </Link>
    </motion.div>
  );
}
