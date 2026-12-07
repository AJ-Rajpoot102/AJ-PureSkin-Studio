"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

type Message = { id: string; name: string; email: string; whatsapp: string | null; message: string; isRead: boolean; emailStatus: string; createdAt: string };
const deliveryLabels: Record<string, string> = { SENT: "Email notification sent", FAILED: "Email failed · message saved here", NOT_CONFIGURED: "Saved in inbox · email not configured", PENDING: "Saved in inbox · email status pending" };

export function MessageCard({ message }: { message: Message }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function toggleRead() {
    setPending(true); setError("");
    try {
      const response = await fetch(`/api/admin/messages/${message.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isRead: !message.isRead }) });
      if (!response.ok) { const data = await response.json(); throw new Error(data.message); }
      router.refresh();
    } catch (error) { setError(error instanceof Error ? error.message : "Could not update this message."); }
    finally { setPending(false); }
  }
  return (
    <article className={`min-w-0 rounded-2xl border bg-white p-5 sm:p-6 ${message.isRead ? "border-slate-200" : "border-emerald-300 shadow-sm"}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0"><h2 className="break-words font-semibold text-slate-900">{message.name}</h2><a className="mt-1 block break-all text-sm text-emerald-700 underline underline-offset-4" href={`mailto:${message.email}`}>{message.email}</a>{message.whatsapp && <p className="mt-1 break-words text-sm text-slate-600">WhatsApp: {message.whatsapp}</p>}</div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${message.isRead ? "bg-slate-100 text-slate-600" : "bg-emerald-50 text-emerald-800"}`}>{message.isRead ? "Read" : "Unread"}</span>
      </div>
      <p className="mt-5 whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">{message.message}</p>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <div className="space-y-1 text-xs text-slate-500"><time dateTime={message.createdAt}>{new Date(message.createdAt).toLocaleString("en-GB", { timeZone: "UTC", dateStyle: "medium", timeStyle: "short" })} UTC</time><p>{deliveryLabels[message.emailStatus] || "Saved in inbox"}</p></div>
        <button type="button" onClick={toggleRead} disabled={pending} className="min-h-11 rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">{pending ? "Updating…" : message.isRead ? "Mark unread" : "Mark read"}</button>
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
    </article>
  );
}
