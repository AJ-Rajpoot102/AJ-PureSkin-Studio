import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getContactAdmin } from "@/lib/contact-admin";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return NextResponse.json({ message: "Invalid origin." }, { status: 403 });
  try {
    if (!await getContactAdmin()) return NextResponse.json({ message: "Admin access required." }, { status: 403 });
    const { id } = await context.params;
    if (!/^[a-z0-9]{1,40}$/.test(id)) return NextResponse.json({ message: "Invalid message." }, { status: 400 });
    let body;
    try { body = await request.json(); } catch { return NextResponse.json({ message: "Invalid request." }, { status: 400 }); }
    if (!body || typeof body.isRead !== "boolean") return NextResponse.json({ message: "Invalid read status." }, { status: 400 });
    const result = await prisma.contactMessage.updateMany({ where: { id }, data: { isRead: body.isRead } });
    if (result.count === 0) return NextResponse.json({ message: "Message not found." }, { status: 404 });
    return NextResponse.json({ isRead: body.isRead });
  } catch {
    return NextResponse.json({ message: "Could not update the message. Please try again." }, { status: 503 });
  }
}
