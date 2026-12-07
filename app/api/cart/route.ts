/* eslint-disable @typescript-eslint/no-explicit-any */
// app/api/cart/route.ts
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { OUT_OF_STOCK_MESSAGE } from "@/lib/stock";

// 🔹 GET – return current user's cart (for checkout/order summary)
export async function GET() {
  const session = await auth();
  const user = session?.user as any | undefined;

  if (!user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const cartItems = await prisma.cartItem.findMany({
      where: { userId: user.id },
      include: {
        product: {
          include: { images: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // 👇 Explicit types for item & img
    const items = cartItems.map((item: any) => ({
      id: item.id,
      quantity: item.quantity,
      product: {
        id: item.product.id,
        title: item.product.title,
        price: item.product.price,
        stock: item.product.stock,
        images: item.product.images.map((img: any) => ({
          id: img.id,
          url: img.url,
        })),
      },
    }));

    // 👇 Explicit types for sum & item so TS is happy
    const subtotal = items.reduce(
      (sum: number, item: any) => sum + item.product.price * item.quantity,
      0
    );

    return NextResponse.json({ items, subtotal }, { status: 200 });
  } catch (error) {
    console.error("Cart GET error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

// 🔹 ADD / INCREMENT item
export async function POST(req: Request) {
  const session = await auth();
  const user = session?.user as any | undefined;

  if (!user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { productId, quantity } = body;

    if (!productId) {
      return NextResponse.json(
        { message: "productId is required" },
        { status: 400 }
      );
    }

    const qty = Number(quantity ?? 1);
    if (qty <= 0) {
      return NextResponse.json(
        { message: "Quantity must be at least 1" },
        { status: 400 }
      );
    }

    // Ensure product exists
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 }
      );
    }

    // 🚫 Block adding if product is out of stock
    if (product.stock <= 0) {
      return NextResponse.json(
        { message: OUT_OF_STOCK_MESSAGE, code: "OUT_OF_STOCK" },
        { status: 400 }
      );
    }

    // Upsert cart item (one row per product per user)
    const existing = await prisma.cartItem.findUnique({
      where: {
        userId_productId: {
          userId: user.id,
          productId,
        },
      },
    });

    // ✅ New quantity must not exceed stock
    const newQuantity = (existing?.quantity ?? 0) + qty;

    if (newQuantity > product.stock) {
      return NextResponse.json(
        {
          message: `Only ${product.stock} piece(s) available in stock.`,
        },
        { status: 400 }
      );
    }

    let cartItem;
    if (existing) {
      cartItem = await prisma.cartItem.update({
        where: { id: existing.id },
        data: {
          quantity: newQuantity,
        },
      });
    } else {
      cartItem = await prisma.cartItem.create({
        data: {
          userId: user.id,
          productId,
          quantity: qty,
        },
      });
    }

    return NextResponse.json(cartItem, { status: 200 });
  } catch (error) {
    console.error("Cart POST error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

// 🔹 UPDATE quantity
export async function PATCH(req: Request) {
  const session = await auth();
  const user = session?.user as any | undefined;

  if (!user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { productId, quantity } = body;

    if (!productId) {
      return NextResponse.json(
        { message: "productId is required" },
        { status: 400 }
      );
    }

    const qty = Number(quantity);
    if (Number.isNaN(qty)) {
      return NextResponse.json(
        { message: "quantity must be a number" },
        { status: 400 }
      );
    }

    if (qty <= 0) {
      // remove if quantity <= 0
      await prisma.cartItem.deleteMany({
        where: { userId: user.id, productId },
      });
      return NextResponse.json({ message: "Item removed" }, { status: 200 });
    }

    // ✅ Check product & stock before updating cart
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 }
      );
    }

    if (product.stock <= 0) return NextResponse.json({ message: OUT_OF_STOCK_MESSAGE, code: "OUT_OF_STOCK" }, { status: 400 });

    if (qty > product.stock) {
      return NextResponse.json(
        {
          message: `Only ${product.stock} piece(s) available in stock.`,
        },
        { status: 400 }
      );
    }

    const updated = await prisma.cartItem.updateMany({
      where: { userId: user.id, productId },
      data: { quantity: qty },
    });

    if (updated.count === 0) {
      return NextResponse.json(
        { message: "Cart item not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: "Updated" }, { status: 200 });
  } catch (error) {
    console.error("Cart PATCH error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

// 🔹 REMOVE item
export async function DELETE(req: Request) {
  const session = await auth();
  const user = session?.user as any | undefined;

  if (!user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const productId = searchParams.get("productId");

  if (!productId) {
    return NextResponse.json(
      { message: "productId query param is required" },
      { status: 400 }
    );
  }

  try {
    await prisma.cartItem.deleteMany({
      where: { userId: user.id, productId },
    });

    return NextResponse.json({ message: "Removed" }, { status: 200 });
  } catch (error) {
    console.error("Cart DELETE error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
