import Link from "next/link";
import { redirect } from "next/navigation";
import { getContactAdmin } from "@/lib/contact-admin";
import { getContactMailConfig } from "@/lib/contact-mail";
import { prisma } from "@/lib/prisma";
import { MessageCard } from "./MessageCard";

export const dynamic = "force-dynamic";

export default async function MessagesPage({ searchParams }: { searchParams: Promise<{ page?: string; filter?: string }> }) {
  if (!await getContactAdmin()) redirect("/login?callbackUrl=/admin/messages");
  const params = await searchParams;
  const unreadOnly = params.filter === "unread";
  const where = unreadOnly ? { isRead: false } : {};
  const total = await prisma.contactMessage.count({ where });
  const unread = unreadOnly ? total : await prisma.contactMessage.count({ where: { isRead: false } });
  const pages = Math.max(1, Math.ceil(total / 20));
  const requested = Number(params.page);
  const page = Number.isSafeInteger(requested) && requested > 0 ? Math.min(requested, pages) : 1;
  const messages = await prisma.contactMessage.findMany({ where, orderBy: [{ createdAt: "desc" }, { id: "desc" }], skip: (page - 1) * 20, take: 20 });
  const pageUrl = (value: number) => `/admin/messages?page=${value}${unreadOnly ? "&filter=unread" : ""}`;
  return (
    <section className="mx-auto max-w-4xl space-y-6">
      <Link href="/admin" className="inline-flex min-h-11 items-center text-sm font-medium text-slate-600 hover:text-slate-900">← Admin dashboard</Link>
      <div className="flex flex-wrap items-start justify-between gap-4"><div><h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Contact inbox</h1><p className="mt-2 text-sm text-slate-600">{unread} unread · {total} {unreadOnly ? "unread " : ""}message{total === 1 ? "" : "s"}</p></div><Link href={pageUrl(page)} className="inline-flex min-h-11 items-center rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700">Refresh inbox</Link></div>
      {!getContactMailConfig() && <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">Messages are saved here. To also receive email notifications, add your SMTP settings and CONTACT_EMAIL to your environment. See the contact setup section in the README.</p>}
      <nav aria-label="Filter messages" className="flex flex-wrap gap-2"><Link aria-current={!unreadOnly ? "page" : undefined} href="/admin/messages" className={`min-h-11 rounded-full px-5 py-3 text-sm font-semibold ${!unreadOnly ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-700"}`}>All messages</Link><Link aria-current={unreadOnly ? "page" : undefined} href="/admin/messages?filter=unread" className={`min-h-11 rounded-full px-5 py-3 text-sm font-semibold ${unreadOnly ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-700"}`}>Unread ({unread})</Link></nav>
      {messages.length ? <div className="space-y-4">{messages.map(message => <MessageCard key={message.id} message={{ ...message, createdAt: message.createdAt.toISOString() }} />)}</div> : <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center"><h2 className="font-semibold text-slate-900">{unreadOnly ? "You're all caught up" : "No messages yet"}</h2><p className="mt-2 text-sm text-slate-500">{unreadOnly ? "There are no unread messages." : "Messages submitted through the contact page will appear here."}</p></div>}
      {pages > 1 && <nav aria-label="Inbox pages" className="flex flex-wrap items-center justify-between gap-3 text-sm">{page > 1 ? <Link href={pageUrl(page - 1)} className="min-h-11 rounded-full border px-4 py-3">← Previous</Link> : <span />}<span>Page {page} of {pages}</span>{page < pages && <Link href={pageUrl(page + 1)} className="min-h-11 rounded-full border px-4 py-3">Next →</Link>}</nav>}
    </section>
  );
}
