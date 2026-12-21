// Modified for the independent student store template.
/* eslint-disable @typescript-eslint/no-explicit-any */
// app/page.tsx
import { prisma } from "@/lib/prisma";
import { Hero } from "./components/hero";
import { ProductsGrid } from "./components/products-grid";
import Link from "next/link";
import { FaSearch, FaBoxOpen, FaTruck } from "react-icons/fa";
import { MdOutlinePayment } from "react-icons/md";
import { HiSparkles } from "react-icons/hi2";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [featured, latest] = await Promise.all([
    prisma.product.findMany({
      where: { isFeatured: true },
      include: { images: true },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    prisma.product.findMany({
      include: { images: true },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
  ]);

  const mapToPlain = (list: any[]) =>
    list.map((p) => ({
      id: p.id,
      title: p.title,
      description: p.description,
      price: p.price,
      stock: p.stock,
      isFeatured: p.isFeatured,
      tags: p.tags ?? [],
      images: p.images.map((img: any) => ({ id: img.id, url: img.url })),
    }));

  const featuredPlain = mapToPlain(featured);
  const latestPlain = mapToPlain(latest);

  return (
    <main className="space-y-10">
      {/* HERO SECTION */}
      <Hero />

      {/* HOW IT WORKS */}
      <section
        id="how-it-works"
        className="rounded-3xl border border-slate-200/70 bg-white/70 p-5 shadow-sm backdrop-blur sm:p-6"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase text-pink-700">
              How Softskin.store works
            </p>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              Simple 3-step shopping experience
            </h2>
          </div>
          <p className="max-w-sm text-xs sm:text-sm text-slate-500">
            We keep the process clean and transparent so you always know what&apos;s
            happening with your order.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {/* Step 1 */}
          <div className="group rounded-2xl border border-slate-200/70 bg-white/60 p-4 sm:p-5 shadow-sm backdrop-blur transition-all duration-200 hover:-translate-y-1 hover:border-slate-300 hover:shadow-md">
            <div className="mb-2 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/5 text-slate-900 text-lg">
                <FaSearch />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase text-pink-700">
                  1 · Product selection
                </p>
                <h3 className="text-sm font-semibold text-slate-900">
                  We hunt useful products
                </h3>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-600">
              Our team picks small, practical items with good quality and price.
              Only selected products are listed - not random bulk catalog spam.
            </p>
          </div>

          {/* Step 2 */}
          <div className="group rounded-2xl border border-slate-200/70 bg-white/60 p-4 sm:p-5 shadow-sm backdrop-blur transition-all duration-200 hover:-translate-y-1 hover:border-slate-300 hover:shadow-md">
            <div className="mb-2 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/5 text-slate-900 text-lg">
                <FaBoxOpen />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase text-pink-700">
                  2 · Order & payment
                </p>
                <h3 className="text-sm font-semibold text-slate-900">
                  COD or EasyPaisa
                </h3>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-600">
              Add items to cart, share your full address, and choose Cash on
              Delivery or EasyPaisa. For EasyPaisa, you upload the payment
              screenshot and we verify it on our side.
            </p>
          </div>

          {/* Step 3 */}
          <div className="group rounded-2xl border border-slate-200/70 bg-white/60 p-4 sm:p-5 shadow-sm backdrop-blur transition-all duration-200 hover:-translate-y-1 hover:border-slate-300 hover:shadow-md">
            <div className="mb-2 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/5 text-slate-900 text-lg">
                <FaTruck />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase text-pink-700">
                  3 · Delivery & support
                </p>
                <h3 className="text-sm font-semibold text-slate-900">
                  Packed & shipped with care
                </h3>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-600">
              We prepare your parcel, hand it over to the courier, and stay
              available for any return or exchange discussion. Real people,
              straightforward communication.
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/60 pt-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-600">
            <MdOutlinePayment className="h-4 w-4 text-pink-700" />
            <span>COD & EasyPaisa available for orders in Pakistan.</span>
          </div>

          <Link
            href="/products"
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white/60 px-4 py-1.5 text-xs sm:text-sm font-medium text-slate-900 shadow-sm backdrop-blur transition-all duration-150 hover:bg-white hover:shadow-md active:scale-[0.98]"
          >
            <HiSparkles className="h-4 w-4" />
            <span>Start browsing products</span>
          </Link>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-900/5 text-slate-900 text-lg">
              <HiSparkles />
            </span>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                Featured products
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-500">
                Hand-picked items we recommend starting with.
              </p>
            </div>
          </div>

          <Link
            href="/products"
            className="text-xs sm:text-sm font-medium text-slate-700 hover:text-slate-900 hover:underline"
          >
            View all products
          </Link>
        </div>

        {featuredPlain.length === 0 ? (
          <p className="text-sm text-slate-500">
            No featured products yet. Once you mark products as{" "}
            <code className="rounded bg-slate-100 px-1 text-[11px]">
              isFeatured
            </code>{" "}
            in the admin panel, they will automatically appear here.
          </p>
        ) : (
          <ProductsGrid
            products={featuredPlain}
            title="Featured products"
            showCategories={false}
          />
        )}
      </section>

      {/* LATEST PRODUCTS */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              Latest arrivals
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-500">
              Recently added products - see what&apos;s new in the store.
            </p>
          </div>
          <Link
            href="/products"
            className="text-xs sm:text-sm font-medium text-slate-700 hover:text-slate-900 hover:underline"
          >
            Browse full catalog
          </Link>
        </div>

        {latestPlain.length === 0 ? (
          <p className="text-sm text-slate-500">
            No products found yet. Add products from the admin dashboard to show
            them on the homepage.
          </p>
        ) : (
          <ProductsGrid
            products={latestPlain}
            title="Latest arrivals"
            showCategories={false}
          />
        )}
      </section>
    </main>
  );
}
