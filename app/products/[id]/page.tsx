
// app/products/[id]/page.tsx
import { prisma } from "@/lib/prisma";
import { OUT_OF_STOCK_MESSAGE } from "@/lib/stock";
import { notFound } from "next/navigation";
import { AddToCartButton } from "../../components/add-to-cart-button";
import { ProductReviews } from "./ProductReviews";
import { ProductGallery } from "./ProductGallery";
import { FaStar, FaRegStar } from "react-icons/fa";

export const dynamic = "force-dynamic";

type ProductDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { id } = await params;
  if (!id) notFound();

  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      images: true,
      reviews: {
        include: { images: true, user: true, order: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!product) notFound();

  const ratingCount = product.reviews.length;
  const averageRating =
    ratingCount > 0
      ? product.reviews.reduce((sum: number, r) => sum + r.rating, 0) /
        ratingCount
      : 0;

  const plainReviews = product.reviews.map((r) => ({
    id: r.id,
    rating: r.rating,
    comment: r.comment,
    createdAt: r.createdAt.toISOString(),
    userName: r.user?.name || r.user?.email || "Customer",
    images: r.images.map((img) => ({ id: img.id, url: img.url })),
    order: r.order
      ? { status: r.order.status, createdAt: r.order.createdAt.toISOString() }
      : null,
  }));

  const roundedAvg = Math.round(averageRating);
  const isOutOfStock = product.stock <= 0;

  const galleryImages = product.images.map((img) => ({
    id: img.id,
    url: img.url,
  }));

  return (
    <main className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white/70 p-5 shadow-sm backdrop-blur sm:p-6">
        {/* soft background */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-slate-200/50 blur-3xl" />
          <div className="absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-emerald-200/40 blur-3xl" />
          <div className="absolute inset-0 bg-gradient-to-br from-white via-white/60 to-slate-50/60" />
        </div>

        <div className="relative grid gap-6 md:grid-cols-2">
          <ProductGallery images={galleryImages} alt={product.title} />

          <div className="space-y-4">
            <div className="space-y-2">
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl md:text-3xl">
                {product.title}
              </h1>

              {ratingCount > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const StarIcon = star <= roundedAvg ? FaStar : FaRegStar;
                      return (
                        <StarIcon
                          key={star}
                          className="h-3 w-3 text-yellow-400 sm:h-4 sm:w-4"
                        />
                      );
                    })}
                  </div>
                  <span className="font-semibold text-slate-800">
                    {averageRating.toFixed(1)}
                  </span>
                  <span className="text-slate-500">
                    ({ratingCount} review{ratingCount > 1 ? "s" : ""})
                  </span>
                </div>
              )}

              <p className="text-sm text-slate-700 sm:text-base">
                {product.description}
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Rs. {product.price.toLocaleString("en-PK")}
              </p>
              <p className="text-sm text-slate-600">
                Stock:{" "}
                {isOutOfStock ? (
                  <span className="font-semibold text-red-600">Out of stock</span>
                ) : (
                  <span className="font-semibold text-emerald-700">
                    {product.stock} available
                  </span>
                )}
              </p>
            </div>

            {product.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 text-[11px] sm:text-xs">
                {product.tags.map((tag: string) => (
                  <span
                    key={tag}
                    className="rounded-full border border-emerald-200/70 bg-emerald-50/60 px-2.5 py-1 font-medium text-emerald-800 shadow-sm backdrop-blur"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {isOutOfStock ? (
              <div className="mt-2 space-y-3 rounded-xl border border-red-200 bg-red-50 p-4">
                <p role="status" className="text-sm font-semibold text-red-800">
                  {OUT_OF_STOCK_MESSAGE}
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    disabled
                    className="inline-flex items-center justify-center rounded-full bg-slate-200 px-5 py-2 text-sm font-semibold text-slate-500 cursor-not-allowed"
                  >
                    Out of stock
                  </button>
                  <button
                    disabled
                    className="inline-flex items-center justify-center rounded-full bg-slate-200 px-5 py-2 text-sm font-semibold text-slate-500 cursor-not-allowed"
                  >
                    Currently unavailable
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-2 flex flex-wrap gap-3">
                <AddToCartButton productId={product.id} stock={product.stock} mode="add" />
                <AddToCartButton productId={product.id} stock={product.stock} mode="buy-now" />
              </div>
            )}
          </div>
        </div>
      </section>

      <ProductReviews reviews={plainReviews} />
    </main>
  );
}
