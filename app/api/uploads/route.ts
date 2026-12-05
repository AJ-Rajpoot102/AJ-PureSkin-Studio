// Modified for the independent student store template.
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { storageClient } from "@/lib/supabase-server";

export async function POST(request: Request) {
  // Same-origin browser submissions only. Production stores should also add abuse protection.
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return NextResponse.json({ message: "Invalid origin" }, { status: 403 });
  }
  if (Number(request.headers.get("content-length")) > 4 * 1024 * 1024) {
    return NextResponse.json({ message: "Maximum image size is 3 MB" }, { status: 413 });
  }
  try {
    const form = await request.formData();
    const bucket = String(form.get("bucket"));
    if (!["product-images", "products", "payment-receipts"].includes(bucket)) {
      return NextResponse.json({ message: "Invalid bucket" }, { status: 400 });
    }
    if (bucket !== "payment-receipts") {
      const session = await auth();
      if (session?.user?.role !== "ADMIN") {
        return NextResponse.json({ message: "Admin access required" }, { status: 403 });
      }
    }
    const file = form.get("file");
    if (!(file instanceof File) || file.size === 0 || file.size > 3 * 1024 * 1024) {
      return NextResponse.json({ message: "Choose an image under 3 MB" }, { status: 400 });
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    // Check file signatures instead of trusting the browser MIME type or extension.
    const png = [137, 80, 78, 71, 13, 10, 26, 10].every((v, i) => bytes[i] === v);
    const jpeg = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
    const webp = String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
    const extension = png ? "png" : jpeg ? "jpg" : webp ? "webp" : null;
    if (!extension) {
      return NextResponse.json({ message: "Use PNG, JPEG or WebP images" }, { status: 400 });
    }
    const path = `${crypto.randomUUID()}.${extension}`;
    const client = storageClient();
    const { error } = await client.storage.from(bucket).upload(path, bytes, {
      contentType: extension === "jpg" ? "image/jpeg" : `image/${extension}`,
      upsert: false,
    });
    if (error) throw error;
    const url = bucket === "payment-receipts"
      ? `/api/receipts/${path}`
      : client.storage.from(bucket).getPublicUrl(path).data.publicUrl;
    return NextResponse.json({ url }, { status: 201 });
  } catch (error) {
    console.error("Storage upload failed", error);
    return NextResponse.json({ message: "Upload failed. Check your storage configuration." }, { status: 500 });
  }
}
