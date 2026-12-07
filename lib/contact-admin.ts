import "server-only";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function getContactAdmin() {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") return null;
  // Check the current database role as well as the session claim.
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { id: true, role: true } });
  return user?.role === "ADMIN" ? user : null;
}
