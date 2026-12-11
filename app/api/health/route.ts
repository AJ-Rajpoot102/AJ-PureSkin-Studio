// app/api/health/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    // Just a simple query to test DB connection
    const productCount = await prisma.product.count();

    return NextResponse.json({
      status: "ok",
      message: "Softskin.store API is working",
      productCount,
    });
  } catch (error) {
    console.error("Health check error:", error);
    return NextResponse.json(
      { status: "error", message: "DB connection failed" },
      { status: 500 }
    );
  }
}
