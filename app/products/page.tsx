// Modified for the independent student store template.

// // app/products/page.tsx
// import { prisma } from "@/lib/prisma";
// import { ProductsGrid } from "../components/products-grid";
// import { HiSparkles } from "react-icons/hi2";

// export const dynamic = "force-dynamic";

// type PlainProduct = {
//   id: string;
//   title: string;
//   description: string;
//   price: number;
//   stock: number;
//   isFeatured: boolean;
//   tags: string[];
//   images: { id: string; url: string }[];
//   ratingCount: number;
//   averageRating: number;
// };

// export default async function ProductsPage() {
//   const products = await prisma.product.findMany({
//     include: {
//       images: true,
//       reviews: true,
//     },
//     orderBy: { createdAt: "desc" },
//   });

//   const plainProducts: PlainProduct[] = products.map((p) => {
//     const ratingCount = p.reviews.length;
//     const averageRating =
//       ratingCount > 0
//         ? p.reviews.reduce((sum: number, r) => sum + r.rating, 0) /
//           ratingCount
//         : 0;

//     return {
//       id: p.id,
//       title: p.title,
//       description: p.description ?? "",
//       price: p.price,
//       stock: p.stock,
//       isFeatured: p.isFeatured,
//       tags: p.tags ?? [],
//       images: p.images.map((img) => ({ id: img.id, url: img.url })),
//       ratingCount,
//       averageRating,
//     };
//   });

//   return (
//     <main className="space-y-6">
//       <section className="relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white/70 p-5 shadow-sm backdrop-blur sm:p-6">
//         {/* soft background */}
//         <div className="pointer-events-none absolute inset-0">
//           <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-slate-200/50 blur-3xl" />
//           <div className="absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-emerald-200/40 blur-3xl" />
//           <div className="absolute inset-0 bg-gradient-to-br from-white via-white/60 to-slate-50/60" />
//         </div>

//         <div className="relative mb-4 flex flex-wrap items-center justify-between gap-3">
//           <div className="flex items-center gap-2">
//             <span className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white/70 text-slate-900 shadow-sm backdrop-blur">
//               <HiSparkles className="h-5 w-5" />
//             </span>
//             <div>
//               <h1 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
//                 All products
//               </h1>
//               <p className="text-xs text-slate-600 sm:text-sm">
//                 Explore Softskin.store for skincare and self-care essentials,
//                 with clear product details and easy checkout.
//               </p>
//             </div>
//           </div>

//           {plainProducts.length > 0 && (
//             <p className="text-[11px] text-slate-600 sm:text-xs">
//               Showing{" "}
//               <span className="font-semibold text-emerald-700">
//                 {plainProducts.length}
//               </span>{" "}
//               products
//             </p>
//           )}
//         </div>

//         <div className="relative">
//           {/* ✅ hide tag keywords + category filters on products page */}
//           <ProductsGrid
//             products={plainProducts}
//             title="All products"
//             showCategories={false}
//           />
//         </div>
//       </section>
//     </main>
//   );
// }
// app/products/page.tsx
import { prisma } from "@/lib/prisma";
import { HiSparkles } from "react-icons/hi2";
import { ProductsClient } from "./ProductsClient";

export const dynamic = "force-dynamic";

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

export default async function ProductsPage() {
  const products = await prisma.product.findMany({
    include: {
      images: true,
      reviews: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const plainProducts: PlainProduct[] = products.map((p) => {
    const ratingCount = p.reviews.length;
    const averageRating =
      ratingCount > 0
        ? p.reviews.reduce((sum: number, r) => sum + r.rating, 0) /
          ratingCount
        : 0;

    return {
      id: p.id,
      title: p.title,
      description: p.description ?? "",
      price: p.price,
      stock: p.stock,
      isFeatured: p.isFeatured,
      tags: p.tags ?? [],
      images: p.images.map((img) => ({
        id: img.id,
        url: img.url,
      })),
      ratingCount,
      averageRating,
    };
  });

  return (
    <main className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white/70 p-5 shadow-sm backdrop-blur sm:p-6">
        {/* soft background */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-slate-200/50 blur-3xl" />
          <div className="absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-emerald-200/40 blur-3xl" />
          <div className="absolute inset-0 bg-gradient-to-br from-white via-white/60 to-slate-50/60" />
        </div>

        {/* HEADER */}
        <div className="relative mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white/70 text-slate-900 shadow-sm backdrop-blur">
              <HiSparkles className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
                All products
              </h1>
              <p className="text-xs text-slate-600 sm:text-sm">
                Explore Softskin.store for skincare and self-care essentials, clear product details, and easy checkout.
              </p>
            </div>
          </div>

          {plainProducts.length > 0 && (
            <p className="text-[11px] text-slate-600 sm:text-xs">
              Showing{" "}
              <span className="font-semibold text-emerald-700">
                {plainProducts.length}
              </span>{" "}
              products
            </p>
          )}
        </div>

        {/* SEARCH + SORT + GRID (CLIENT) */}
        <div className="relative">
          <ProductsClient products={plainProducts} />
        </div>
      </section>
    </main>
  );
}
