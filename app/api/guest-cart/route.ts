/* eslint-disable @typescript-eslint/no-explicit-any */
// app/api/guest-cart/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { items } = body as { items: { productId: string; quantity: number }[] };

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ items: [] }, { status: 200 });
    }

    const ids = items.map((i) => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: ids } },
      include: { images: true },
    });

    const productMap = new Map(products.map((p) => [p.id, p]));

    const full = items
      .map((it) => {
        const p: any = productMap.get(it.productId);
        if (!p) return null;
        return {
          id: `guest-${it.productId}`,
          quantity: it.quantity,
          product: {
            id: p.id,
            title: p.title,
            price: p.price,
            stock: p.stock,
            images: p.images.map((img: any) => ({ id: img.id, url: img.url })),
          },
        };
      })
      .filter(Boolean);

    return NextResponse.json({ items: full }, { status: 200 });
  } catch (e) {
    console.error("guest-cart error", e);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
