import "server-only";
import nodemailer from "contact-mailer";
import { isEmail, type ContactInput } from "./contact-validation";

export type DeliveryStatus = "SENT" | "FAILED" | "NOT_CONFIGURED";

export function getContactMailConfig() {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASSWORD;
  const from = process.env.SMTP_FROM?.trim();
  const to = process.env.CONTACT_EMAIL?.trim();
  if (!host || !user || !pass || !from || !to) return null;
  const port = Number(process.env.SMTP_PORT || 587);
  if (!Number.isInteger(port) || port < 1 || port > 65535 || !isEmail(from) || !isEmail(to)) return null;
  return { host, port, user, pass, from, to };
}

export async function sendContactNotification(input: ContactInput & { id: string }): Promise<DeliveryStatus> {
  const config = getContactMailConfig();
  if (!config) return "NOT_CONFIGURED";
  try {
    const transport = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.port === 465,
      requireTLS: config.port !== 465,
      auth: { user: config.user, pass: config.pass },
      connectionTimeout: 5000,
      greetingTimeout: 5000,
      socketTimeout: 8000,
      disableFileAccess: true,
      disableUrlAccess: true,
    });
    const result = await transport.sendMail({
      from: config.from,
      to: config.to,
      replyTo: { name: input.name, address: input.email },
      subject: "New store contact message",
      text: ["New contact message", `Reference: ${input.id}`, `Name: ${input.name}`, `Email: ${input.email}`, `WhatsApp: ${input.whatsapp || "Not provided"}`, "", input.message].join("\n"),
    });
    return result.accepted.length > 0 ? "SENT" : "FAILED";
  } catch {
    // Never log SMTP credentials or the customer's message.
    console.error("Contact notification failed; the message remains in the admin inbox.");
    return "FAILED";
  }
}
