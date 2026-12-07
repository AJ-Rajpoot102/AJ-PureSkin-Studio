// /* eslint-disable @typescript-eslint/no-explicit-any */
// import { auth } from "@/auth";
// import { prisma } from "@/lib/prisma";
// import { redirect, notFound } from "next/navigation";
// import { ProductEditClient } from "./ProductEditClient";
// export const dynamic = "force-dynamic";
// type PageProps = {
//   params: Promise<{ id: string }>;
// };

// export default async function AdminProductEditPage({ params }: PageProps) {
//   const { id } = await params;

//   const session = await auth();
//   const user = session?.user as any | undefined;

//   if (!user || user.role !== "ADMIN") {
//     redirect("/");
//   }

//   const product = await prisma.product.findUnique({
//     where: { id },
//     include: { images: true },
//   });

//   if (!product) {
//     notFound();
//   }

//   const plainProduct = {
//     id: product.id,
//     title: product.title,
//     description: product.description,
//     price: product.price,
//     stock: product.stock,
//     tags: product.tags ?? [],
//     isFeatured: product.isFeatured,
//     // 👇 Type the img parameter so it's not "implicit any"
//     images: product.images.map((img: any) => ({
//       id: img.id,
//       url: img.url,
//     })),
//   };

//   return (
//     <main className="space-y-4">
//       <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
//         Edit product
//       </h1>
//       <ProductEditClient product={plainProduct} />
//     </main>
//   );
// }
/* eslint-disable @typescript-eslint/no-explicit-any */
// app/admin/products/[id]/page.tsx
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import { HiOutlineSparkles } from "react-icons/hi2";
import { ProductEditClient } from "./ProductEditClient";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminProductEditPage({ params }: PageProps) {
  const { id } = await params;

  const session = await auth();
  const user = session?.user as any | undefined;
  if (!user || user.role !== "ADMIN") redirect("/");

  const product = await prisma.product.findUnique({
    where: { id },
    include: { images: true },
  });

  if (!product) notFound();

  const plainProduct = {
    id: product.id,
    title: product.title,
    description: product.description ?? "",
    price: product.price,
    stock: product.stock,
    tags: product.tags ?? [],
    isFeatured: !!product.isFeatured,
    images: (product.images ?? []).map((img: any) => ({
      id: img.id,
      url: img.url,
    })),
  };

  return (
    <main className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white/70 p-5 shadow-sm backdrop-blur sm:p-6">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-slate-200/50 blur-3xl" />
          <div className="absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-emerald-200/40 blur-3xl" />
          <div className="absolute inset-0 bg-gradient-to-br from-white via-white/60 to-slate-50/60" />
        </div>

        <div className="relative mb-4 flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/5 text-slate-900 shadow-sm">
            <HiOutlineSparkles className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
              Edit product
            </h1>
            <p className="text-xs text-slate-600 sm:text-sm">
              Update title, price, stock, tags, description and featured status.
            </p>
          </div>
        </div>

        <div className="relative">
          <ProductEditClient product={plainProduct} />
        </div>
      </section>
    </main>
  );
}
