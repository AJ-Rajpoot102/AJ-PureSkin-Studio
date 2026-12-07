/* eslint-disable @typescript-eslint/no-explicit-any */
// app/api/admin/orders/[id]/route.ts
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const VALID_ORDER_STATUS = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "RETURNED",
  "CANCELLED",
] as const;

const VALID_PAYMENT_STATUS = ["PENDING", "VERIFIED", "REJECTED"] as const;

type ParamsProps = {
  params: Promise<{ id: string }>;
};

export async function PATCH(req: Request, { params }: ParamsProps) {
  const { id } = await params;

  const session = await auth();
  const user = session?.user as any | undefined;

  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  if (!id) {
    return NextResponse.json({ message: "Order ID required" }, { status: 400 });
  }

  try {
    const body = await req.json();
    const { status, paymentStatus } = body as {
      status?: string;
      paymentStatus?: string;
    };

    const data: any = {};

    if (status) {
      if (!VALID_ORDER_STATUS.includes(status as any)) {
        return NextResponse.json(
          { message: "Invalid order status" },
          { status: 400 }
        );
      }
      data.status = status;
    }

    if (paymentStatus) {
      if (!VALID_PAYMENT_STATUS.includes(paymentStatus as any)) {
        return NextResponse.json(
          { message: "Invalid payment status" },
          { status: 400 }
        );
      }
      data.paymentStatus = paymentStatus;
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json(
        { message: "Nothing to update" },
        { status: 400 }
      );
    }

    const updated = await prisma.order.update({
      where: { id },
      data,
    });

    return NextResponse.json(updated, { status: 200 });
  } catch (error) {
    console.error("Admin order PATCH error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
