"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ProductsGrid } from "../components/products-grid";
import { ProductsToolbar } from "./ProductsToolbar";

/**
 * IMPORTANT:
 * This type MUST match the product shape sent from page.tsx
 * and expected by ProductsGrid
 */
type PlainProduct = {
  id: string;
  title: string;
  description: string;
  price: number;
  stock: number;
  isFeatured: boolean;
  tags: string[];
  images: { id: string; url: string }[];
  ratingCount: number;
  averageRating: number;
};

export function ProductsClient({
  products,
}: {
  products: PlainProduct[];
}) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<
    "latest" | "price-asc" | "price-desc" | "rating" | "featured"
  >("latest");

  const filtered = useMemo(() => {
    let list = [...products];

    // 🔍 SEARCH
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.tags.join(" ").toLowerCase().includes(q)
      );
    }

    // ↕️ SORT
    switch (sort) {
      case "price-asc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        list.sort((a, b) => b.averageRating - a.averageRating);
        break;
      case "featured":
        list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
        break;
      default:
        break;
    }

    return list;
  }, [products, search, sort]);

  return (
    <div className="space-y-4">
      <ProductsToolbar
        search={search}
        setSearch={setSearch}
        sort={sort}
        setSort={setSort}
      />

      <AnimatePresence mode="wait">
        <motion.div
          key={search + sort}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <ProductsGrid
            products={filtered}
            title="All Products"
            showCategories={false}
          />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
