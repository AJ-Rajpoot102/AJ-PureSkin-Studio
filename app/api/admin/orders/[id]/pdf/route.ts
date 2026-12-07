// Modified for the independent student store template.
//app/api/admin/orders/[id]/pdf/route.ts
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { PDFDocument, StandardFonts } from "pdf-lib";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: Request, context: RouteContext) {
  const resolvedParams = await context.params;
  const id: string | undefined = resolvedParams?.id;

  const session = await auth();
  const user = session?.user;

  if (!user || user.role !== "ADMIN") return new Response("Unauthorized", { status: 401 });
  if (!id) return new Response("Order ID required", { status: 400 });

  const order = await prisma.order.findUnique({
    where: { id },
    include: { user: true, items: true },
  });

  if (!order) return new Response("Not found", { status: 404 });

  const address = order.addressJson && typeof order.addressJson === "object" && !Array.isArray(order.addressJson) ? order.addressJson as Record<string, unknown> : null;

  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595.28, 841.89]); // A4
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

  let y = 800;
  const x = 50;

  const draw = (text: string, size = 11, isBold = false) => {
    page.drawText(text, { x, y, size, font: isBold ? bold : font });
    y -= size + 6;
  };

  draw("Ecommerce Store — Order Invoice", 16, true);
  y -= 6;

  draw(`Order ID: ${order.id}`, 11, true);
  draw(`Created: ${new Date(order.createdAt).toLocaleString("en-PK")}`);
  draw(`Customer Email: ${order.user?.email ?? "Unknown"}`);
  draw(`Payment Method: ${order.paymentMethod}`);
  draw(`Payment Status: ${order.paymentStatus}`);
  draw(`Order Status: ${order.status}`);
  y -= 10;

  draw("Shipping Address", 13, true);
  if (address) {
    draw(`Name: ${address.fullName ?? ""}`);
    draw(`Phone: ${address.phone ?? ""}`);
    draw(`City: ${address.city ?? ""}`);
    draw(`Street: ${address.street ?? ""}`);
    if (address.postalCode) draw(`Postal: ${address.postalCode}`);
    if (address.notes) draw(`Notes: ${address.notes}`);
  } else {
    draw("No address snapshot found on this order.");
  }

  y -= 10;
  draw("Items", 13, true);
  for (const it of order.items) {
    draw(`• ${it.title} — ${it.quantity} × Rs. ${Number(it.price).toLocaleString("en-PK")}`);
  }

  y -= 10;
  draw(`Total Amount: Rs. ${Number(order.totalAmount).toLocaleString("en-PK")}`, 12, true);

  const bytes = await pdf.save(); // Uint8Array
  const buf = Buffer.from(bytes); // ✅ TS-safe for Response

  return new Response(buf, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="adzify-order-${order.id}.pdf"`,
    },
  });
}
