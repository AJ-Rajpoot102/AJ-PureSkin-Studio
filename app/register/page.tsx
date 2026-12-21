// Modified for the independent student store template.
// app/register/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  HiOutlineUser,
  HiOutlineMail,
  HiOutlinePhone,
  HiOutlineLockClosed,
} from "react-icons/hi";
import { HiOutlineShoppingBag, HiSparkles } from "react-icons/hi2";

export const dynamic = "force-dynamic";

// ✅ typed easing (Vercel-safe)
const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
const EASE_IN_OUT: [number, number, number, number] = [0.65, 0, 0.35, 1];

// ✅ Softskin.store brand config (edit if needed)
const BRAND = {
  name: "Softskin.store",
  tagline: "Beauty, skincare & everyday care",
  logoSrc: "/softskin-logo.png", // ✅ place in /public
};

export default function RegisterPage() {
  const router = useRouter();

  // ✅ name is BACK
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      // ✅ send name + email + phone + password
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data: { message?: string } = await res.json().catch(() => ({}));

      if (!res.ok) {
        setErrorMsg(data.message || "Registration failed");
        setLoading(false);
        return;
      }

      // ✅ auto login after register
      const result = await signIn("credentials", {
        email: form.email,
        password: form.password,
        redirect: false,
      });

      if (result?.error) {
        setErrorMsg("Account created, but login failed. Please try logging in.");
        setLoading(false);
        return;
      }

      router.push("/");
    } catch (err) {
      console.error(err);
      setErrorMsg("Something went wrong");
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100dvh-12rem)] overflow-hidden rounded-2xl sm:rounded-3xl bg-slate-950 text-slate-50">
      {/* Premium background */}
      <div className="pointer-events-none absolute inset-0">
        <motion.div
          className="absolute -left-32 -top-32 h-[30rem] w-[30rem] rounded-full bg-slate-700/30 blur-3xl"
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: EASE_OUT }}
        />
        <motion.div
          className="absolute -right-32 -bottom-32 h-[30rem] w-[30rem] rounded-full bg-emerald-500/20 blur-3xl"
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.05 }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-950/70 to-slate-900/60" />

        {/* subtle grid */}
        <div
          className="absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.12) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      <div className="store-auth-content relative flex min-h-[calc(100dvh-12rem)] items-center justify-center px-4 py-8 sm:px-8 sm:py-12">
        <div className="w-full max-w-5xl grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] items-center">
          {/* Left side – Softskin.store brand block */}
          <motion.div
            initial={{ opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT }}
            className="hidden lg:block rounded-3xl border border-white/10 bg-white/5 p-7 shadow-2xl shadow-black/40 backdrop-blur"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="relative h-11 w-11 overflow-hidden rounded-2xl border border-white/10 bg-white/5">
                  <Image
                    src={BRAND.logoSrc}
                    alt={BRAND.name}
                    fill
                    className="object-contain p-2"
                    priority
                  />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{BRAND.name}</p>
                  <p className="text-xs text-slate-300">{BRAND.tagline}</p>
                </div>
              </div>

              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-200">
                <HiOutlineShoppingBag className="h-4 w-4" />
                <span>Create account</span>
              </div>
            </div>

            <div className="mt-6">
              <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
                Join{" "}
                <span className="bg-gradient-to-r from-emerald-200 to-emerald-400 bg-clip-text text-transparent">
                  {BRAND.name}
                </span>
              </h1>

              <p className="mt-3 text-sm text-slate-300 max-w-md">
                A clean shopping experience — easy checkout, quick support, and
                skincare and self-care essentials.
              </p>

              <div className="mt-6 space-y-3 text-sm text-slate-300">
                {[
                  "Free delivery offers on selected items.",
                  "Track your orders from your dashboard.",
                  "Fast support via WhatsApp for any issue.",
                ].map((t) => (
                  <div key={t} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 rounded-full bg-emerald-300" />
                    <span>{t}</span>
                  </div>
                ))}
              </div>

              {/* shimmer strip */}
              <motion.div
                aria-hidden
                className="relative mt-8 overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-4"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE_OUT, delay: 0.12 }}
              >
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <HiSparkles className="h-4 w-4 text-emerald-200" />
                  <span>Premium quality · Simple returns · Trusted delivery</span>
                </div>
                <motion.div
                  className="pointer-events-none absolute -left-24 top-0 h-full w-40 rotate-12 bg-white/10 blur-xl"
                  animate={{ x: [0, 520] }}
                  transition={{ duration: 3.8, repeat: Infinity, ease: "linear" }}
                />
              </motion.div>
            </div>
          </motion.div>

          {/* Right side – register form card */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT, delay: 0.05 }}
            className="w-full"
          >
            <motion.div
              whileHover={{ y: -3 }}
              transition={{ duration: 0.25, ease: EASE_IN_OUT }}
              className="relative w-full rounded-3xl border border-white/10 bg-white/90 text-slate-900 shadow-2xl shadow-black/35 backdrop-blur p-4 sm:p-7"
            >
              <div className="pointer-events-none absolute inset-x-0 -top-10 mx-auto h-24 w-72 rounded-full bg-emerald-400/20 blur-3xl" />

              {/* Mobile logo header */}
              <div className="mb-5 flex items-center justify-center lg:hidden">
                <div className="flex items-center gap-3">
                  <div className="relative h-11 w-11 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                    <Image
                      src={BRAND.logoSrc}
                      alt={BRAND.name}
                      fill
                      className="object-contain p-2"
                      priority
                    />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{BRAND.name}</p>
                    <p className="text-xs text-slate-500">Create account</p>
                  </div>
                </div>
              </div>

              <div className="mb-5 text-center space-y-1">
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
                  Create your account
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Use your details and a strong password to get started.
                </p>
              </div>

              {errorMsg && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, ease: EASE_OUT }}
                  className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs sm:text-sm text-red-700"
                >
                  {errorMsg}
                </motion.div>
              )}

              <form onSubmit={handleSubmit} className="space-y-3">
                {/* ✅ Name field added without changing layout */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Full name
                  </label>
                  <div className="group flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 transition focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-200">
                    <HiOutlineUser className="h-4 w-4 text-slate-400 transition group-focus-within:text-emerald-600" />
                    <input
                      name="name"
                      type="text"
                      value={form.name}
                      onChange={handleChange}
                      className="min-w-0 w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                      placeholder="Your full name"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Email
                  </label>
                  <div className="group flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 transition focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-200">
                    <HiOutlineMail className="h-4 w-4 text-slate-400 transition group-focus-within:text-emerald-600" />
                    <input
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      className="min-w-0 w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                      placeholder="you@example.com"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Phone (WhatsApp preferred)
                  </label>
                  <div className="group flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 transition focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-200">
                    <HiOutlinePhone className="h-4 w-4 text-slate-400 transition group-focus-within:text-emerald-600" />
                    <input
                      name="phone"
                      type="tel"
                      value={form.phone}
                      onChange={handleChange}
                      className="min-w-0 w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                      placeholder="03xx-xxxxxxx"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Password
                  </label>
                  <div className="group flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 transition focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-200">
                    <HiOutlineLockClosed className="h-4 w-4 text-slate-400 transition group-focus-within:text-emerald-600" />
                    <input
                      name="password"
                      type="password"
                      value={form.password}
                      onChange={handleChange}
                      className="min-w-0 w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                      placeholder="Minimum 6 characters"
                      required
                      minLength={6}
                    />
                  </div>
                  <p className="mt-1 text-[10px] text-slate-500">
                    Use a strong password you don&apos;t use anywhere else.
                  </p>
                </div>

                <motion.button
                  type="submit"
                  disabled={loading}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.2, ease: EASE_IN_OUT }}
                  className="relative mt-3 w-full overflow-hidden rounded-full bg-gradient-to-r from-slate-900 to-slate-700 px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:from-slate-800 hover:to-slate-600 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {/* subtle shimmer on button */}
                  <motion.span
                    aria-hidden
                    className="pointer-events-none absolute -left-24 top-0 h-full w-24 rotate-12 bg-white/20 blur-lg"
                    animate={{ x: [0, 520] }}
                    transition={{ duration: 2.9, repeat: Infinity, ease: "linear" }}
                  />
                  <span className="relative">
                    {loading ? "Creating account..." : "Create account"}
                  </span>
                </motion.button>
              </form>

              <p className="mt-4 text-[11px] sm:text-xs text-center text-slate-500">
                By creating an account, you agree to receive order updates from {BRAND.name} (no spam).
              </p>

              <p className="mt-4 text-[11px] sm:text-xs text-center text-slate-600">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-emerald-700 hover:text-emerald-600 hover:underline"
                >
                  Log in
                </Link>
              </p>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
