/* eslint-disable @typescript-eslint/no-explicit-any */
// app/api/admin/products/[id]/route.ts
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

//  UPDATE product (you already had this logic – keeping it here)
export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  const user = session?.user as any | undefined;

  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;

  if (!id) {
    return NextResponse.json({ message: "Missing product id" }, { status: 400 });
  }

  try {
    const body = await req.json();
    const { title, description, price, stock, tags, isFeatured } = body;

    const updated = await prisma.product.update({
      where: { id },
      data: {
        title,
        description,
        price,
        stock,
        tags,
        isFeatured,
      },
    });

    return NextResponse.json(updated, { status: 200 });
  } catch (error) {
    console.error("Admin product PATCH error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE product (with related records)
export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  const user = session?.user as any | undefined;

  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;

  if (!id) {
    return NextResponse.json({ message: "Missing product id" }, { status: 400 });
  }

  try {
    // 1) Delete review images linked to this product
    await prisma.reviewImage.deleteMany({
      where: {
        review: {
          productId: id,
        },
      },
    });

    // 2) Delete reviews for this product
    await prisma.review.deleteMany({
      where: { productId: id },
    });

    // 3) Delete cart items for this product
    await prisma.cartItem.deleteMany({
      where: { productId: id },
    });

    // 4) Delete order items for this product
    //    (for now we allow this – order record will remain but without items)
    await prisma.orderItem.deleteMany({
      where: { productId: id },
    });

    // 5) Delete product images
    await prisma.productImage.deleteMany({
      where: { productId: id },
    });

    // 6) Finally delete the product
    await prisma.product.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Product deleted" }, { status: 200 });
  } catch (error) {
    console.error("Admin product DELETE error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
