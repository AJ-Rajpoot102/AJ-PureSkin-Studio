import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { CONTACT_SUCCESS, parseContactInput, readContactBody } from "@/lib/contact-validation";
import { getContactMailConfig, sendContactNotification } from "@/lib/contact-mail";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return NextResponse.json({ message: "Invalid origin." }, { status: 403 });
  }
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return NextResponse.json({ message: "Expected a JSON message." }, { status: 415 });
  }
  let input;
  try { input = parseContactInput(await readContactBody(request)); }
  catch (error) {
    return NextResponse.json({ message: error instanceof Error ? error.message : "Invalid message." }, { status: 400 });
  }
  if (input === "spam") return NextResponse.json({ message: CONTACT_SUCCESS });
  try {
    const result = await prisma.$transaction(async (tx) => {
      // Serialize submissions from the same email, including simultaneous retries.
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${input.email}))`;
      const existing = await tx.contactMessage.findUnique({ where: { submissionId: input.submissionId } });
      if (existing) return { kind: "duplicate" as const };
      const recent = await tx.contactMessage.count({ where: { email: input.email, createdAt: { gte: new Date(Date.now() - 15 * 60_000) } } });
      if (recent >= 5) return { kind: "limited" as const };
      const message = await tx.contactMessage.create({ data: { ...input, emailStatus: getContactMailConfig() ? "PENDING" : "NOT_CONFIGURED" } });
      return { kind: "created" as const, message };
    }, { maxWait: 10_000, timeout: 15_000 });
    if (result.kind === "limited") return NextResponse.json({ message: "Too many messages. Please try again in 15 minutes." }, { status: 429, headers: { "Retry-After": "900" } });
    if (result.kind === "created") {
      const emailStatus = await sendContactNotification(result.message);
      try {
        await prisma.contactMessage.update({ where: { id: result.message.id }, data: { emailStatus, emailSentAt: emailStatus === "SENT" ? new Date() : null } });
      } catch {
        // Saving the message already succeeded. Do not ask the customer to resubmit.
        console.error("Could not update contact notification status.");
      }
    }
    return NextResponse.json({ message: CONTACT_SUCCESS }, { status: result.kind === "created" ? 201 : 200 });
  } catch {
    console.error("Contact message could not be saved.");
    return NextResponse.json({ message: "We couldn't save your message. Please try again shortly." }, { status: 503 });
  }
}
