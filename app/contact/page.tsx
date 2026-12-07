"use client";

import { useRef, useState, type FormEvent } from "react";
import { Mail } from "lucide-react";

const emptyForm = { name: "", email: "", whatsapp: "", message: "", website: "" };

export default function ContactPage() {
  const [form, setForm] = useState(emptyForm);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const submissionId = useRef<string | null>(null);
  const inFlight = useRef(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    inFlight.current = true;
    setSending(true);
    setStatus(null);
    submissionId.current ??= crypto.randomUUID();
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, submissionId: submissionId.current }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Your message could not be sent. Please try again.");
      setStatus({ type: "success", message: data.message });
      setForm(emptyForm);
      submissionId.current = null;
    } catch (error) {
      setStatus({ type: "error", message: error instanceof Error ? error.message : "Please check your connection and try again." });
    } finally {
      inFlight.current = false;
      setSending(false);
    }
  }

  const fieldClass = "mt-2 min-h-12 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600";
  return (
    <section className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:rounded-3xl">
      <div className="border-b border-slate-100 bg-gradient-to-br from-slate-50 to-emerald-50/60 p-5 sm:p-8">
        <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm"><Mail className="h-5 w-5" aria-hidden="true" /></span>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Get in touch</h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">Have a question about a product, order, or return? Send us a message and our team will get back to you.</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-8" aria-busy={sending}>
        <div hidden aria-hidden="true"><label htmlFor="contact-website">Website</label><input id="contact-website" name="website" value={form.website} onChange={e => setForm({ ...form, website: e.target.value })} tabIndex={-1} autoComplete="off" /></div>
        <fieldset disabled={sending} className="space-y-5 disabled:opacity-70">
          <legend className="sr-only">Your contact details and message</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <div><label htmlFor="contact-name" className="text-sm font-semibold text-slate-700">Full name</label><input id="contact-name" name="name" autoComplete="name" required maxLength={100} placeholder="Your name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className={fieldClass} /></div>
            <div><label htmlFor="contact-email" className="text-sm font-semibold text-slate-700">Email address</label><input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className={fieldClass} /></div>
          </div>
          <div><label htmlFor="contact-phone" className="text-sm font-semibold text-slate-700">WhatsApp number <span className="font-normal text-slate-500">(optional)</span></label><input id="contact-phone" name="whatsapp" type="tel" autoComplete="tel" maxLength={32} placeholder="Your WhatsApp number" value={form.whatsapp} onChange={e => setForm({ ...form, whatsapp: e.target.value })} className={fieldClass} /></div>
          <div><label htmlFor="contact-message" className="text-sm font-semibold text-slate-700">Your message</label><textarea id="contact-message" name="message" required maxLength={5000} rows={5} placeholder="How can we help?" value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} className={fieldClass + " resize-y"} /><p className="mt-1 text-xs text-slate-500">Please don’t include passwords or payment card details.</p></div>
          <button type="submit" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-wait sm:w-auto">{sending ? "Sending…" : "Send message"}</button>
        </fieldset>
        {status && <p role={status.type === "error" ? "alert" : "status"} className={`rounded-xl border p-4 text-sm leading-6 ${status.type === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-red-200 bg-red-50 text-red-700"}`}>{status.message}</p>}
      </form>
    </section>
  );
}
