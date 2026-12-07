/* eslint-disable @typescript-eslint/no-explicit-any */
// app/api/admin/products/route.ts
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const session = await auth();
  const user = session?.user as any | undefined;

  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();

    const {
      title,
      description,
      price,
      stock,
      isFeatured,
      tags,
      imageUrls,
    } = body;

    if (!title || !price || !Array.isArray(imageUrls) || imageUrls.length === 0) {
      return NextResponse.json(
        { message: "Title, price and at least one image are required" },
        { status: 400 }
      );
    }

    if (!Array.isArray(tags)) {
      return NextResponse.json(
        { message: "Tags must be an array" },
        { status: 400 }
      );
    }

    if (tags.length > 10) {
      return NextResponse.json(
        { message: "Maximum 10 tags allowed" },
        { status: 400 }
      );
    }

    const numericPrice = Number(price);
    const numericStock = Number(stock ?? 0);

    const product = await prisma.product.create({
      data: {
        title,
        description: description ?? "",
        price: numericPrice,
        stock: numericStock,
        isFeatured: Boolean(isFeatured),
        tags,
        images: {
          create: imageUrls.map((url: string) => ({ url })),
        },
      },
      include: {
        images: true,
      },
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error("Create product error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
