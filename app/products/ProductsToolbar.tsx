"use client";

import { motion } from "framer-motion";
import { HiMagnifyingGlass } from "react-icons/hi2";

type SortOption =
  | "latest"
  | "price-asc"
  | "price-desc"
  | "rating"
  | "featured";

export function ProductsToolbar({
  search,
  setSearch,
  sort,
  setSort,
}: {
  search: string;
  setSearch: (v: string) => void;
  sort: SortOption;
  setSort: (v: SortOption) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-3 sm:flex-row sm:items-center"
    >
      {/* SEARCH */}
      <div className="relative min-w-0 flex-1">
        <HiMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search products"
          placeholder="Search skincare..."
          className="w-full rounded-full border border-slate-200 bg-white/70 py-2 pl-9 pr-4 text-sm outline-none focus:border-emerald-500"
        />
      </div>

      {/* SORT */}
      <select
        value={sort}
        onChange={(e) => setSort(e.target.value as SortOption)}
        aria-label="Sort products"
        className="min-h-11 max-w-full rounded-full border border-slate-200 bg-white/70 px-4 py-2 text-sm outline-none focus:border-emerald-500"
      >
        <option value="latest">Latest</option>
        <option value="price-asc">Price: Low → High</option>
        <option value="price-desc">Price: High → Low</option>
        <option value="rating">Top Rated</option>
        <option value="featured">Featured</option>
      </select>
    </motion.div>
  );
}
