export const CONTACT_MAX_BODY_BYTES = 24_000;
export const CONTACT_SUCCESS = "Thanks! Your message has been received. Our team will get back to you.";

export type ContactInput = {
  submissionId: string;
  name: string;
  email: string;
  whatsapp: string | null;
  message: string;
};

export function isEmail(value: string): boolean {
  return value.length <= 254 && /^[^\s@<>(),;:\[\]"\\]+@[^\s@<>(),;:\[\]"\\]+\.[^\s@<>(),;:\[\]"\\]+$/.test(value);
}

export function parseContactInput(value: unknown): ContactInput | "spam" {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Invalid message.");
  const body = value as Record<string, unknown>;
  if (typeof body.website === "string" && body.website.trim()) return "spam";
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const whatsapp = typeof body.whatsapp === "string" ? body.whatsapp.trim() : "";
  if (!name || name.length > 100 || /[\r\n\x00-\x1f]/.test(name)) throw new Error("Enter a name of up to 100 characters.");
  if (!isEmail(email)) throw new Error("Enter a valid email address.");
  if (whatsapp && (whatsapp.length > 32 || !/^[+\d() .-]{5,32}$/.test(whatsapp))) throw new Error("Enter a valid phone number or leave it blank.");
  if (!message || message.length > 5000 || /\x00/.test(message)) throw new Error("Enter a message of up to 5,000 characters.");
  if (typeof body.submissionId !== "string" || !/^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i.test(body.submissionId)) throw new Error("Refresh the page and try again.");
  return { submissionId: body.submissionId, name, email, whatsapp: whatsapp || null, message };
}

// Bound the actual request stream, even if Content-Length is absent or incorrect.
export async function readContactBody(request: Request): Promise<unknown> {
  if (!request.body) throw new Error("Invalid message.");
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > CONTACT_MAX_BODY_BYTES) {
        await reader.cancel();
        throw new Error("Message is too large.");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  try { return JSON.parse(new TextDecoder().decode(bytes)); }
  catch { throw new Error("Invalid message."); }
}
