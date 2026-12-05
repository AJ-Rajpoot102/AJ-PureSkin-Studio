"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { HiOutlineShoppingBag } from "react-icons/hi2";

export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-md rounded-3xl border border-slate-200 bg-white shadow-lg shadow-slate-200/70 p-6 sm:p-7 text-center space-y-4"
      >
        <div className="flex justify-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-700">
            <HiOutlineShoppingBag className="h-6 w-6" />
          </div>
        </div>

        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            Page not found
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto">
            The page you&apos;re looking for doesn&apos;t exist or was moved.
            No worries — you can go back to shopping and explore our products.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-2">
          <Link
            href="/products"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue-700 to-blue-500 px-5 py-2 text-xs sm:text-sm font-semibold text-white shadow-md hover:from-blue-600 hover:to-blue-500 active:scale-[0.97] transition-all"
          >
            <HiOutlineShoppingBag className="h-4 w-4" />
            <span>Return to shopping</span>
          </Link>

          <Link
            href="/"
            className="text-xs sm:text-sm font-medium text-slate-600 hover:text-slate-900 hover:underline"
          >
            Go to home page
          </Link>
        </div>

        <p className="text-[10px] sm:text-[11px] text-slate-400 pt-1">
          Error code: <span className="font-mono">404</span>
        </p>
      </motion.div>
    </div>
  );
}
