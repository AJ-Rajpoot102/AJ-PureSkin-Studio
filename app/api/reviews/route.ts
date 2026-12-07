/* eslint-disable @typescript-eslint/no-explicit-any */
// app/api/reviews/route.ts
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const session = await auth();
  const user = session?.user as any | undefined;

  if (!user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { productId, orderId, rating, comment } = body;

    if (!productId || !orderId || !rating) {
      return NextResponse.json(
        { message: "productId, orderId and rating are required" },
        { status: 400 }
      );
    }

    const r = Number(rating);
    if (Number.isNaN(r) || r < 1 || r > 5) {
      return NextResponse.json(
        { message: "Rating must be between 1 and 5" },
        { status: 400 }
      );
    }

    // 1) Ensure order belongs to user, contains product
    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId: user.id,
        items: {
          some: { productId },
        },
      },
      select: {
        id: true,
        status: true,
      },
    });

    if (!order) {
      return NextResponse.json(
        { message: "Order not found for this user and product" },
        { status: 404 }
      );
    }

    // 2) Only allow review after DELIVERED
    // status is stored as a string like "DELIVERED"
    if (order.status !== "DELIVERED") {
      return NextResponse.json(
        { message: "You can review only after the order is delivered" },
        { status: 400 }
      );
    }

    // 3) Check if review already exists for this (user, product)
    const existing = await prisma.review.findUnique({
      where: {
        userId_productId: {
          userId: user.id,
          productId,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { message: "You already submitted a review for this product" },
        { status: 409 }
      );
    }

    // 4) Create first review only
    const review = await prisma.review.create({
      data: {
        userId: user.id,
        productId,
        orderId: order.id,
        rating: r,
        comment: comment ?? "",
      },
    });

    return NextResponse.json(review, { status: 201 });
  } catch (error) {
    console.error("Review POST error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
