// Modified for the independent student store template.

/* eslint-disable @typescript-eslint/no-explicit-any */
// app/admin/products/page.tsx
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { HiOutlineSparkles } from "react-icons/hi2";
import { AdminProductsClient } from "./AdminProductsClient";

export const dynamic = "force-dynamic";

type ProductPlain = {
  id: string;
  title: string;
  description: string;
  price: number;
  stock: number;
  tags: string[];
  isFeatured: boolean;
  createdAt: string;
  images: { id: string; url: string }[];
};

export default async function AdminProductsPage() {
  const session = await auth();
  const user = session?.user as any | undefined;

  if (!user || user.role !== "ADMIN") redirect("/");

  const products = await prisma.product.findMany({
    include: { images: true },
    orderBy: { createdAt: "desc" },
  });

  const plain: ProductPlain[] = products.map((p: any) => ({
    id: p.id,
    title: p.title,
    description: p.description ?? "",
    price: p.price,
    stock: p.stock,
    tags: p.tags ?? [],
    isFeatured: !!p.isFeatured,
    createdAt: p.createdAt.toISOString(),
    images: (p.images ?? []).map((img: any) => ({ id: img.id, url: img.url })),
  }));

  return (
    <main className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white/70 p-5 shadow-sm backdrop-blur sm:p-6">
        {/* soft background (Ecommerce Store palette) */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-slate-200/50 blur-3xl" />
          <div className="absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-emerald-200/40 blur-3xl" />
          <div className="absolute inset-0 bg-gradient-to-br from-white via-white/60 to-slate-50/60" />
        </div>

        {/* Header */}
        <div className="relative flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/5 text-slate-900 shadow-sm">
              <HiOutlineSparkles className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                Products
              </h1>
              <p className="text-xs text-slate-600 sm:text-sm">
                Manage Ecommerce Store — images, stock, pricing, tags, and featured items.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[11px] text-slate-500 sm:text-xs">
              Total:{" "}
              <span className="font-semibold text-emerald-700">{plain.length}</span>
            </p>

            <Link
              href="/admin/products/new"
              className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-slate-900 to-slate-700 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:from-slate-800 hover:to-slate-600 hover:shadow-md active:scale-[0.98] sm:text-sm"
            >
              + Add Product
            </Link>
          </div>
        </div>

        {/* Content */}
        <div className="relative mt-5">
          {plain.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white/70 px-6 py-10 text-center">
              <p className="text-sm font-semibold text-slate-900">No products yet</p>
              <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                Add your first product to start selling.
              </p>
              <Link
                href="/admin/products/new"
                className="mt-4 inline-flex items-center justify-center rounded-full bg-slate-900 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-slate-800 sm:text-sm"
              >
                Add Product
              </Link>
            </div>
          ) : (
            <AdminProductsClient products={plain} />
          )}
        </div>
      </section>
    </main>
  );
}
