/* eslint-disable @typescript-eslint/no-explicit-any */
// app/api/admin/reviews/route.ts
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
    const { productId, orderId, rating, comment, imageUrls } = body as {
      productId: string;
      orderId?: string;
      rating: number;
      comment?: string;
      imageUrls?: string[];
    };

    if (!productId || !rating) {
      return NextResponse.json(
        { message: "productId and rating required" },
        { status: 400 }
      );
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { message: "Rating must be between 1 and 5" },
        { status: 400 }
      );
    }

    const review = await prisma.review.create({
      data: {
        productId,
        orderId: orderId ?? null,
        userId: user.id,
        rating,
        comment: comment ?? "",
        images: imageUrls && imageUrls.length > 0
          ? {
              create: imageUrls.map((url) => ({ url })),
            }
          : undefined,
      },
      include: {
        images: true,
      },
    });

    return NextResponse.json(review, { status: 201 });
  } catch (error) {
    console.error("Admin review POST error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
