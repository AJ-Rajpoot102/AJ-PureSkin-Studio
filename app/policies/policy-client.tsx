// Modified for the independent student store template.
"use client";

import { storeConfig } from "@/lib/store-config";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useMemo, useState } from "react";
import {
  ShieldCheck,
  RefreshCcw,
  PackageX,
  Wallet,
  Truck,
  SearchCheck,
  MessageCircle,
  Mail,
  ChevronDown,
  Sparkles,
} from "lucide-react";

type Item = {
  id: string;
  title: string;
  icon: React.ReactNode;
  points: string[];
};

export default function PolicyPageClient() {
  // ✅ Ecommerce Store palette (edit these 6 values to match your exact brand colors)
  const palette = useMemo(
    () => ({
      bg: "#0B0F19", // deep navy/black
      card: "rgba(255,255,255,0.06)",
      border: "rgba(255,255,255,0.10)",
      text: "#EAF0FF",
      muted: "rgba(234,240,255,0.72)",
      brand: "#F6C453", // premium gold
      brand2: "#7C5CFF", // accent purple
    }),
    []
  );

  const items: Item[] = [
    {
      id: "eligibility",
      title: "Eligibility for Return or Exchange",
      icon: <ShieldCheck className="h-5 w-5" />,
      points: [
        "Requests must be made within 3 days of delivery.",
        "If we send a wrong color (different from what you ordered), the item will be eligible for exchange.",
        "The product must be unused and in original condition.",
        "Only incorrect or manufacturing defect items are eligible for return or exchange.",
      ],
    },
    {
      id: "non-returnable",
      title: "Non-Returnable Items",
      icon: <PackageX className="h-5 w-5" />,
      points: [
        "Used or damaged bags.",
        "Minor color differences due to screen or lighting variation.",
        "If you do not like the product or change your mind, returns are not allowed; however, exchange is possible.",
        "Sale, discounted, or promotional items.",
        "Customized or clearance products.",
      ],
    },
    {
      id: "exchange",
      title: "Exchange Policy",
      icon: <RefreshCcw className="h-5 w-5" />,
      points: [
        "Only one exchange is allowed per order.",
        "Exchange is subject to product availability.",
        "If the exchanged item is higher in price, the customer must pay the difference.",
        "If the exchanged item is lower in price, the price difference will not be refunded.",
        "In case of change of mind or dislike, only exchange will be offered, no refund.",
      ],
    },
    {
      id: "refund",
      title: "Refund Policy",
      icon: <Wallet className="h-5 w-5" />,
      points: [
        "Cash refunds are not available.",
        "Approved returns will be provided as store credit or replacement only.",
        "Shipping and delivery charges are non-refundable.",
      ],
    },
    {
      id: "shipping",
      title: "Shipping Responsibility",
      icon: <Truck className="h-5 w-5" />,
      points: [
        "Return or exchange shipping costs will be borne by the customer.",
        "If the item is incorrect or defective from our side, Ecommerce Store will cover the shipping cost.",
        "We are not responsible for items lost during return shipment.",
      ],
    },
    {
      id: "inspection",
      title: "Inspection & Approval",
      icon: <SearchCheck className="h-5 w-5" />,
      points: [
        "All returned or exchanged items will be inspected upon arrival.",
        "Ecommerce Store reserves the right to approve or reject any return or exchange request.",
      ],
    },
  ];

  const [openId, setOpenId] = useState(items[0]?.id);

  return (
    <div
      style={
        {
          "--adz-bg": palette.bg,
          "--adz-card": palette.card,
          "--adz-border": palette.border,
          "--adz-text": palette.text,
          "--adz-muted": palette.muted,
          "--adz-brand": palette.brand,
          "--adz-brand2": palette.brand2,
        } as React.CSSProperties
      }
      className="min-h-screen text-[color:var(--adz-text)]"
    >
      {/* Background */}
      <div className="pointer-events-none fixed inset-0 -z-10 bg-[color:var(--adz-bg)]">
        <div className="absolute left-[-10%] top-[-20%] h-[520px] w-[520px] rounded-full blur-3xl opacity-40"
          style={{ background: "radial-gradient(circle, var(--adz-brand), transparent 60%)" }}
        />
        <div className="absolute right-[-10%] top-[10%] h-[560px] w-[560px] rounded-full blur-3xl opacity-35"
          style={{ background: "radial-gradient(circle, var(--adz-brand2), transparent 60%)" }}
        />
        <div className="absolute bottom-[-25%] left-[20%] h-[520px] w-[520px] rounded-full blur-3xl opacity-25"
          style={{ background: "radial-gradient(circle, #22d3ee, transparent 60%)" }}
        />
        <div className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,.2) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
      </div>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
        {/* Top bar */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8 flex items-center justify-between gap-3"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-[color:var(--adz-border)] bg-[color:var(--adz-card)] px-4 py-2 text-sm backdrop-blur hover:opacity-90 transition"
          >
            <span className="inline-block h-2 w-2 rounded-full"
              style={{
                background:
                  "linear-gradient(135deg, var(--adz-brand), var(--adz-brand2))",
              }}
            />
            Back to Home
          </Link>

          <div className="hidden sm:flex items-center gap-2">
            <span className="rounded-full border border-[color:var(--adz-border)] bg-[color:var(--adz-card)] px-3 py-1 text-xs backdrop-blur">
              Updated: {new Date().toLocaleDateString()}
            </span>
          </div>
        </motion.div>

        {/* Hero */}
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-3xl border border-[color:var(--adz-border)] bg-[color:var(--adz-card)] p-6 sm:p-10 backdrop-blur"
        >
          <div className="absolute right-[-80px] top-[-80px] h-[220px] w-[220px] rounded-full blur-3xl opacity-30"
            style={{ background: "radial-gradient(circle, var(--adz-brand), transparent 60%)" }}
          />
          <div className="absolute bottom-[-90px] left-[-90px] h-[260px] w-[260px] rounded-full blur-3xl opacity-25"
            style={{ background: "radial-gradient(circle, var(--adz-brand2), transparent 60%)" }}
          />

          <div className="flex flex-col gap-5 sm:gap-6">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[color:var(--adz-border)] bg-black/20 px-4 py-2 text-xs sm:text-sm">
              <Sparkles className="h-4 w-4" />
              Ecommerce Store • Customer Care
            </div>

            <div>
              <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight">
                Return & Exchange Policy
              </h1>
              <p className="mt-3 max-w-2xl text-sm sm:text-base text-[color:var(--adz-muted)]">
                At Ecommerce Store, customer satisfaction is important to us.
                Please read the following policy carefully before placing your order.
              </p>
            </div>

            {/* Quick highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Highlight label="Request Window" value="Within 3 days of delivery" />
              <Highlight label="Refund Type" value="No cash • Store credit/replacement" />
              <Highlight label="Exchange Limit" value="One exchange per order" />
            </div>
          </div>
        </motion.section>

        {/* Body */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Sticky mini-nav */}
          <motion.aside
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="lg:col-span-4"
          >
            <div className="lg:sticky lg:top-6 rounded-3xl border border-[color:var(--adz-border)] bg-[color:var(--adz-card)] p-5 backdrop-blur">
              <p className="text-sm font-medium">Jump to section</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {items.map((it) => (
                  <button
                    key={it.id}
                    onClick={() => {
                      setOpenId(it.id);
                      document.getElementById(it.id)?.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                      });
                    }}
                    className={`rounded-full border px-3 py-2 text-xs transition ${
                      openId === it.id
                        ? "border-transparent"
                        : "border-[color:var(--adz-border)] hover:bg-white/5"
                    }`}
                    style={
                      openId === it.id
                        ? {
                            background:
                              "linear-gradient(135deg, rgba(246,196,83,.18), rgba(124,92,255,.18))",
                          }
                        : undefined
                    }
                  >
                    {it.title}
                  </button>
                ))}
              </div>

              <div className="mt-6 rounded-2xl border border-[color:var(--adz-border)] bg-black/20 p-4">
                <p className="text-xs text-[color:var(--adz-muted)]">
                  Tip: For faster processing, send clear product images and your order details.
                </p>
              </div>
            </div>
          </motion.aside>

          {/* Right: Accordions */}
          <motion.section
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="lg:col-span-8"
          >
            <div className="space-y-4">
              {items.map((it, idx) => {
                const isOpen = openId === it.id;
                return (
                  <div
                    key={it.id}
                    id={it.id}
                    className="scroll-mt-24 rounded-3xl border border-[color:var(--adz-border)] bg-[color:var(--adz-card)] backdrop-blur"
                  >
                    <button
                      onClick={() => setOpenId(isOpen ? "" : it.id)}
                      className="flex w-full items-center justify-between gap-3 p-5 sm:p-6 text-left"
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className="mt-0.5 inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-[color:var(--adz-border)] bg-black/20"
                          style={{
                            boxShadow:
                              "0 0 0 1px rgba(255,255,255,.04) inset",
                          }}
                        >
                          <span
                            className="inline-flex"
                            style={{
                              color: "var(--adz-brand)",
                            }}
                          >
                            {it.icon}
                          </span>
                        </div>
                        <div>
                          <p className="text-base sm:text-lg font-semibold">
                            {idx + 1}. {it.title}
                          </p>
                          <p className="mt-1 text-xs sm:text-sm text-[color:var(--adz-muted)]">
                            Tap to {isOpen ? "collapse" : "expand"} details
                          </p>
                        </div>
                      </div>

                      <ChevronDown
                        className={`h-5 w-5 transition ${
                          isOpen ? "rotate-180" : "rotate-0"
                        }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.35 }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 pb-6 sm:px-6">
                            <ul className="space-y-2">
                              {it.points.map((p, i) => (
                                <li
                                  key={i}
                                  className="flex gap-3 rounded-2xl border border-[color:var(--adz-border)] bg-black/20 p-3 text-sm"
                                >
                                  <span
                                    className="mt-1 inline-block h-2 w-2 shrink-0 rounded-full"
                                    style={{
                                      background:
                                        "linear-gradient(135deg, var(--adz-brand), var(--adz-brand2))",
                                    }}
                                  />
                                  <span className="text-[color:var(--adz-text)]">
                                    {p}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            {/* Contact / Request section */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.55 }}
              className="mt-6 overflow-hidden rounded-3xl border border-[color:var(--adz-border)] bg-[color:var(--adz-card)] p-6 sm:p-8 backdrop-blur"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
                <div>
                  <h2 className="text-xl sm:text-2xl font-semibold">
                    How to Request a Return or Exchange
                  </h2>
                  <p className="mt-2 text-sm text-[color:var(--adz-muted)]">
                    Please contact us with clear product images and your order details.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href={`https://wa.me/${storeConfig.whatsapp}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium border border-transparent transition hover:opacity-95"
                    style={{
                      background:
                        "linear-gradient(135deg, rgba(246,196,83,.22), rgba(124,92,255,.22))",
                    }}
                  >
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp
                  </a>

                  <a
                    href={`mailto:${storeConfig.email}`}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium border border-[color:var(--adz-border)] bg-black/20 transition hover:bg-white/5"
                  >
                    <Mail className="h-4 w-4" />
                    Email
                  </a>
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-[color:var(--adz-border)] bg-black/20 p-4 text-sm text-[color:var(--adz-muted)]">
                <span className="font-medium text-[color:var(--adz-text)]">
                  Note:
                </span>{" "}
                Shipping and delivery charges are non-refundable. Return/exchange requests are subject
                to inspection and approval.
              </div>
            </motion.div>
          </motion.section>
        </div>

        {/* Footer */}
        <div className="mt-10 text-center text-xs text-[color:var(--adz-muted)]">
          © {new Date().getFullYear()} Ecommerce Store. All rights reserved.
        </div>
      </main>
    </div>
  );
}

function Highlight({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[color:var(--adz-border)] bg-black/20 p-4">
      <p className="text-xs text-[color:var(--adz-muted)]">{label}</p>
      <p className="mt-1 text-sm font-semibold">{value}</p>
    </div>
  );
}
