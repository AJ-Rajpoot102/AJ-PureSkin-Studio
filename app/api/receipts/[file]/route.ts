// Private payment receipts are accessible only to a signed-in store administrator.
import { auth } from "@/auth";
import { storageClient } from "@/lib/supabase-server";

export async function GET(_request: Request, context: { params: Promise<{ file: string }> }) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") return new Response("Forbidden", { status: 403 });
  const { file } = await context.params;
  if (!/^[0-9a-f-]{36}\.(png|jpg|webp)$/.test(file)) {
    return new Response("Not found", { status: 404 });
  }
  const { data, error } = await storageClient().storage.from("payment-receipts").download(file);
  if (error || !data) return new Response("Not found", { status: 404 });
  return new Response(data, { headers: {
    "Content-Type": data.type,
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  } });
}
