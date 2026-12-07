
// "use client";

// import { useMemo, useState } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import Link from "next/link";
// import { AddToCartButton } from "../components/add-to-cart-button";

// type ProductImage = {
//   id: string;
//   url: string;
// };

// type Product = {
//   id: string;
//   title: string;
//   description: string;
//   price: number;
//   stock: number;
//   isFeatured: boolean;
//   tags: string[];
//   images: ProductImage[];
// };

// type Props = {
//   products: Product[];
//   title?: string;
//   showCategories?: boolean;
// };

// export function ProductsGrid({
//   products,
//   title = "All Products",
//   showCategories = true,
// }: Props) {
//   const [activeTag, setActiveTag] = useState<string>("all");

//   const allTags = useMemo(() => {
//     const set = new Set<string>();
//     products.forEach((p) => {
//       (p.tags || []).forEach((tag) => {
//         if (tag.trim()) set.add(tag.trim());
//       });
//     });
//     return Array.from(set);
//   }, [products]);

//   const filteredProducts =
//     activeTag === "all"
//       ? products
//       : products.filter((p) => p.tags?.includes(activeTag));

//   return (
//     <section className="space-y-5">
//       <div className="flex flex-wrap items-center justify-between gap-3">
//         <div>
//           <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
//           <p className="text-xs text-slate-500">
//             Filter by category using tags. First tag can be treated as main
//             category.
//           </p>
//         </div>

//         {showCategories && allTags.length > 0 && (
//           <div
//             id="categories"
//             className="flex flex-wrap gap-2 rounded-full bg-slate-100 px-2 py-2"
//           >
//             <button
//               type="button"
//               onClick={() => setActiveTag("all")}
//               className={`rounded-full px-3 py-1 text-xs font-medium ${
//                 activeTag === "all"
//                   ? "bg-slate-900 text-white"
//                   : "bg-white text-slate-700 hover:bg-slate-200"
//               }`}
//             >
//               All
//             </button>

//             {allTags.map((tag) => (
//               <button
//                 key={tag}
//                 type="button"
//                 onClick={() => setActiveTag(tag)}
//                 className={`rounded-full px-3 py-1 text-xs font-medium ${
//                   activeTag === tag
//                     ? "bg-slate-900 text-white"
//                     : "bg-white text-slate-700 hover:bg-slate-200"
//                 }`}
//               >
//                 {tag}
//               </button>
//             ))}
//           </div>
//         )}
//       </div>

//       <AnimatePresence mode="popLayout">
//         {filteredProducts.length === 0 ? (
//           <motion.p
//             key="no-products"
//             initial={{ opacity: 0, y: 6 }}
//             animate={{ opacity: 1, y: 0 }}
//             exit={{ opacity: 0, y: -6 }}
//             className="text-sm text-slate-500"
//           >
//             No products found for this category yet.
//           </motion.p>
//         ) : (
//           <motion.div
//             key={activeTag}
//             layout
//             initial={{ opacity: 0, y: 8 }}
//             animate={{ opacity: 1, y: 0 }}
//             exit={{ opacity: 0, y: -8 }}
//             className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4"
//           >
//             {filteredProducts.map((product, index) => (
//               <motion.article
//                 key={product.id}
//                 layout
//                 initial={{ opacity: 0, y: 12, scale: 0.98 }}
//                 animate={{ opacity: 1, y: 0, scale: 1 }}
//                 transition={{
//                   duration: 0.2,
//                   delay: index * 0.03,
//                   ease: "easeOut",
//                 }}
//                 className="group flex flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition-shadow hover:shadow-md"
//               >
//                 {/* Product image */}
//                 <Link href={`/products/${product.id}`} className="block">
//                   {/* ✅ FIX: square container for 1080x1080 images */}
//                   <div className="relative aspect-square w-full overflow-hidden bg-slate-100">
//                     {product.images[0] ? (
//                       <img
//                         src={product.images[0].url}
//                         alt={product.title}
//                         className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
//                         loading="lazy"
//                       />
//                     ) : (
//                       <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
//                         No image
//                       </div>
//                     )}

//                     {product.isFeatured && (
//                       <span className="absolute left-2 top-2 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-semibold text-white">
//                         FEATURED
//                       </span>
//                     )}
//                   </div>
//                 </Link>

//                 {/* Content */}
//                 <div className="flex flex-1 flex-col gap-2 p-3">
//                   <Link href={`/products/${product.id}`}>
//                     <h2 className="line-clamp-1 text-sm font-semibold text-slate-900">
//                       {product.title}
//                     </h2>
//                   </Link>

//                   <p className="line-clamp-2 text-[11px] text-slate-500">
//                     {product.description}
//                   </p>

//                   <div className="mt-1 flex items-center justify-between">
//                     <p className="text-base font-bold text-slate-900">
//                       Rs. {product.price.toLocaleString("en-PK")}
//                     </p>

//                     <p className="text-[11px] text-slate-500">
//                       {product.stock > 0 ? (
//                         <span className="font-medium text-emerald-600">
//                           In stock ({product.stock})
//                         </span>
//                       ) : (
//                         <span className="font-medium text-red-500">
//                           Out of stock
//                         </span>
//                       )}
//                     </p>
//                   </div>

//                   {/* Tags */}
//                   <div className="flex flex-wrap gap-1">
//                     {product.tags.slice(0, 3).map((tag) => (
//                       <span
//                         key={tag}
//                         className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] text-slate-600"
//                       >
//                         #{tag}
//                       </span>
//                     ))}
//                   </div>

//                   {/* Actions */}
//                   <div className="mt-2 flex gap-2">
//                     <AddToCartButton productId={product.id} mode="add" />
//                     <AddToCartButton productId={product.id} mode="buy-now" />
//                   </div>
//                 </div>
//               </motion.article>
//             ))}
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </section>
//   );
// }
"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { AddToCartButton } from "../components/add-to-cart-button";

type ProductImage = {
  id: string;
  url: string;
};

type Product = {
  id: string;
  title: string;
  description: string;
  price: number;
  stock: number;
  isFeatured: boolean;
  tags: string[];
  images: ProductImage[];
};

type Props = {
  products: Product[];
  title?: string;
  showCategories?: boolean;
};

export function ProductsGrid({
  products,
  title = "All Products",
  showCategories = true,
}: Props) {
  const [activeTag, setActiveTag] = useState<string>("all");

  const allTags = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      (p.tags || []).forEach((tag) => {
        const t = (tag ?? "").trim();
        if (t) set.add(t);
      });
    });
    return Array.from(set);
  }, [products]);

  // ✅ If categories/tags are hidden, don't filter by tags at all.
  const filteredProducts =
    showCategories === false || activeTag === "all"
      ? products
      : products.filter((p) => p.tags?.includes(activeTag));

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>

          {/* ✅ Hide helper text when showCategories is false */}
          {showCategories && (
            <p className="text-xs text-slate-500">
              Filter by category using tags. First tag can be treated as main
              category.
            </p>
          )}
        </div>

        {/* ✅ Hide category buttons when showCategories is false */}
        {showCategories && allTags.length > 0 && (
          <div
            id="categories"
            className="flex flex-wrap gap-2 rounded-2xl bg-slate-100 px-2 py-2"
          >
            <button
              type="button"
              onClick={() => setActiveTag("all")}
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                activeTag === "all"
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-700 hover:bg-slate-200"
              }`}
            >
              All
            </button>

            {allTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setActiveTag(tag)}
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  activeTag === tag
                    ? "bg-slate-900 text-white"
                    : "bg-white text-slate-700 hover:bg-slate-200"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence mode="popLayout">
        {filteredProducts.length === 0 ? (
          <motion.p
            key="no-products"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="text-sm text-slate-500"
          >
            No products found for this category yet.
          </motion.p>
        ) : (
          <motion.div
            // ✅ When categories are hidden, don't tie animation to activeTag
            key={showCategories ? activeTag : "all"}
            layout
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {filteredProducts.map((product, index) => (
              <motion.article
                key={product.id}
                layout
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  duration: 0.2,
                  delay: index * 0.03,
                  ease: "easeOut",
                }}
                className="group flex flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition-shadow hover:shadow-md"
              >
                {/* Product image */}
                <Link href={`/products/${product.id}`} className="block">
                  {/* ✅ FIX: square container for 1080x1080 images */}
                  <div className="relative aspect-square w-full overflow-hidden bg-slate-100">
                    {product.images[0] ? (
                      <img
                        src={product.images[0].url}
                        alt={product.title}
                        className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
                        No image
                      </div>
                    )}

                    {product.stock <= 0 && <span className="absolute inset-x-0 bottom-0 bg-red-700 px-3 py-2 text-center text-xs font-bold tracking-wide text-white">OUT OF STOCK</span>}
                    {product.isFeatured && (
                      <span className="absolute left-2 top-2 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                        FEATURED
                      </span>
                    )}
                  </div>
                </Link>

                {/* Content */}
                <div className="flex flex-1 flex-col gap-2 p-3">
                  <Link href={`/products/${product.id}`}>
                    <h2 className="line-clamp-1 text-sm font-semibold text-slate-900">
                      {product.title}
                    </h2>
                  </Link>

                  <p className="line-clamp-2 text-[11px] text-slate-500">
                    {product.description}
                  </p>

                  <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-base font-bold text-slate-900">
                      Rs. {product.price.toLocaleString("en-PK")}
                    </p>

                    <p className="text-[11px] text-slate-500">
                      {product.stock > 0 ? (
                        <span className="font-medium text-emerald-600">
                          In stock ({product.stock})
                        </span>
                      ) : (
                        <span className="font-medium text-red-500">
                          Out of stock
                        </span>
                      )}
                    </p>
                  </div>

                  {/* ✅ Hide keyword chips when showCategories is false */}
                  {showCategories && (
                    <div className="flex flex-wrap gap-1">
                      {product.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] text-slate-600"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {product.stock <= 0 && <p className="rounded-lg bg-red-50 p-3 text-xs font-medium leading-5 text-red-800">Currently unavailable. Please check back later.</p>}
                  {/* Actions */}
                  <div className="mt-2 grid grid-cols-1 gap-2">
                    <AddToCartButton productId={product.id} stock={product.stock} mode="add" />
                    <AddToCartButton productId={product.id} stock={product.stock} mode="buy-now" />
                  </div>
                </div>
              </motion.article>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
