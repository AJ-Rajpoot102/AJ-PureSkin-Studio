// Modified for the independent student store template.
// app/contact/page.tsx
"use client";

import { storeConfig } from "@/lib/store-config";
import { useState } from "react";
import { motion } from "framer-motion";
import { FaWhatsapp, FaPhoneAlt, FaEnvelope } from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";

export const dynamic = "force-dynamic";

const FORMSPREE_ENDPOINT = process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT || ""; // ✅ your endpoint
const WHATSAPP_NUMBER = storeConfig.whatsapp;
const WHATSAPP_LINK = `https://wa.me/${WHATSAPP_NUMBER}`;

// ✅ typed easing (Vercel-safe)
const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
const EASE_IN_OUT: [number, number, number, number] = [0.65, 0, 0.35, 1];

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    whatsapp: "",
    message: "",
    // ✅ honeypot (spam trap)
    website: "",
  });

  const [sending, setSending] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusType, setStatusType] = useState<"success" | "error" | null>(
    null
  );

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // ✅ if bot filled honeypot, silently ignore
    if (formData.website.trim().length > 0) return;

    if (!FORMSPREE_ENDPOINT) {
      setStatusType("error");
      setStatusMessage("Contact form is not configured. Please contact the store directly.");
      return;
    }
    setSending(true);
    setStatusMessage(null);
    setStatusType(null);

    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        whatsapp: formData.whatsapp,
        message: formData.message,
      };

      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        setFormData({ name: "", email: "", whatsapp: "", message: "", website: "" });
        setStatusType("success");
        setStatusMessage(
          "Thanks! Your message has been sent. The Ecommerce Store team will contact you on WhatsApp or email."
        );
      } else {
        setStatusType("error");
        setStatusMessage(
          "Message failed to send. Please try again or contact us on WhatsApp."
        );
      }
    } catch (error) {
      console.error(error);
      setStatusType("error");
      setStatusMessage(
        "Unexpected error. Please check your internet connection and try again."
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="space-y-8">
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE_OUT }}
        className="relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white/70 p-6 shadow-sm backdrop-blur sm:p-8"
      >
        {/* ✅ Ecommerce Store palette background (slate + emerald like your products pages) */}
        <div className="pointer-events-none absolute inset-0">
          <motion.div
            className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-slate-200/50 blur-3xl"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease: EASE_OUT }}
          />
          <motion.div
            className="absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-emerald-200/40 blur-3xl"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.05 }}
          />
          <div className="absolute inset-0 bg-gradient-to-br from-white via-white/60 to-slate-50/60" />
        </div>

        {/* Header */}
        <div className="relative">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE_OUT, delay: 0.05 }}
            className="flex items-start gap-3"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900/5 text-slate-900 shadow-sm">
              <HiSparkles className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Contact Ecommerce Store
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-slate-600 sm:text-base">
                Have a question about a product, an order, or a return? Send us a
                message — it goes straight to our email via Formspree.
              </p>
            </div>
          </motion.div>
        </div>

        <div className="relative mt-6 grid gap-8 md:grid-cols-[3fr,2fr]">
          {/* FORM */}
          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE_OUT, delay: 0.12 }}
            className="space-y-4 rounded-2xl border border-slate-200/70 bg-white/60 p-4 text-sm shadow-sm backdrop-blur sm:p-5"
          >
            {/* honeypot */}
            <input
              type="text"
              name="website"
              value={formData.website}
              onChange={handleChange}
              className="hidden"
              tabIndex={-1}
              autoComplete="off"
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Full name
                </label>
                <motion.input
                  whileFocus={{ scale: 1.01 }}
                  transition={{ duration: 0.2, ease: EASE_IN_OUT }}
                  name="name"
                  type="text"
                  required
                  className="w-full rounded-lg border border-slate-200 bg-white/70 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-200"
                  placeholder="Your name"
                  value={formData.name}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Email
                </label>
                <motion.input
                  whileFocus={{ scale: 1.01 }}
                  transition={{ duration: 0.2, ease: EASE_IN_OUT }}
                  name="email"
                  type="email"
                  className="w-full rounded-lg border border-slate-200 bg-white/70 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-200"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                WhatsApp number
              </label>
              <motion.input
                whileFocus={{ scale: 1.01 }}
                transition={{ duration: 0.2, ease: EASE_IN_OUT }}
                name="whatsapp"
                type="tel"
                required
                className="w-full rounded-lg border border-slate-200 bg-white/70 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-200"
                placeholder="031x-xxxxxxx"
                value={formData.whatsapp}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Message
              </label>
              <motion.textarea
                whileFocus={{ scale: 1.01 }}
                transition={{ duration: 0.2, ease: EASE_IN_OUT }}
                name="message"
                required
                rows={4}
                className="w-full rounded-lg border border-slate-200 bg-white/70 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-200"
                placeholder="Ask about a product, order, or any issue..."
                value={formData.message}
                onChange={handleChange}
              />
            </div>

            <motion.button
              type="submit"
              disabled={sending}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.2, ease: EASE_IN_OUT }}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-slate-900 to-slate-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-slate-800 hover:to-slate-600 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
            >
              {sending ? "Sending..." : "Send message"}
            </motion.button>

            {statusMessage && (
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: EASE_OUT }}
                className={`mt-2 text-xs ${
                  statusType === "success" ? "text-emerald-700" : "text-red-600"
                }`}
              >
                {statusMessage}
              </motion.p>
            )}
          </motion.form>

          {/* CONTACT INFO */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE_OUT, delay: 0.18 }}
            className="space-y-4 text-sm text-slate-700"
          >
            <motion.div
              whileHover={{ y: -2 }}
              transition={{ duration: 0.2, ease: EASE_IN_OUT }}
              className="space-y-3 rounded-2xl border border-slate-200/70 bg-white/60 p-4 shadow-sm backdrop-blur"
            >
              <h2 className="text-sm font-semibold text-slate-900">
                WhatsApp & phone
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Contact the Ecommerce Store team directly on WhatsApp for faster replies
                about orders and deliveries.
              </p>

              <div className="mt-2 space-y-2 text-xs sm:text-sm">
                <p className="flex items-center gap-2">
                  <FaWhatsapp className="h-4 w-4 text-emerald-600" />
                  <a
                    href={WHATSAPP_LINK}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-slate-900 transition-colors"
                  >
                    <span className="font-semibold">WhatsApp:</span>{" "}
                    {WHATSAPP_NUMBER}
                  </a>
                </p>
                <p className="flex items-center gap-2 text-slate-600">
                  <FaPhoneAlt className="h-3 w-3 text-slate-700" />
                  {WHATSAPP_NUMBER}
                </p>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ y: -2 }}
              transition={{ duration: 0.2, ease: EASE_IN_OUT }}
              className="space-y-2 rounded-2xl border border-slate-200/70 bg-white/60 p-4 text-xs sm:text-sm shadow-sm backdrop-blur"
            >
              <div className="flex items-center gap-2">
                <FaEnvelope className="h-4 w-4 text-slate-800" />
                <h2 className="text-sm font-semibold text-slate-900">
                  Typical response time
                </h2>
              </div>
              <p className="text-slate-600">
                We are a small team, so replies might not be instant — but we try
                to respond within a few hours on working days.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </motion.section>
    </main>
  );
}
