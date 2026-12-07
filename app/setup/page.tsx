import Link from "next/link";
import { getSetupIssues } from "@/scripts/setup-config.cjs";

export const dynamic = "force-dynamic";

export default function SetupPage() {
  const issues = getSetupIssues();
  return (
    <main className="mx-auto max-w-3xl px-4 py-8 text-slate-900 sm:px-6 sm:py-12">
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 bg-emerald-50 p-6 sm:p-8"><p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Ecommerce Store · First-time setup</p><h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">Let’s set up your store</h1><p className="mt-3 text-sm leading-6 text-slate-600">The app is installed. Connect your own database to start browsing products, creating accounts, and receiving contact messages.</p></div>
        <div className="space-y-6 p-6 sm:p-8">
          {issues.length ? <div className="rounded-xl border border-amber-200 bg-amber-50 p-4"><h2 className="font-semibold text-amber-900">What still needs attention</h2><ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-6 text-amber-900">{issues.map(issue => <li key={issue.key}>{issue.message}</li>)}</ul></div> : <p className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">Your required environment settings are present. Run the doctor command below to verify the database.</p>}
          <ol className="list-decimal space-y-5 pl-5 text-sm leading-7 text-slate-600">
            <li><h2 className="font-semibold text-slate-900">Open the project’s .env file</h2><p>Development mode creates this private file on first run. If it is missing, copy <code>.env.example</code> to <code>.env</code>. Keep your credentials private.</p></li>
            <li><h2 className="font-semibold text-slate-900">Connect your own Supabase project</h2><p>Replace the placeholders in <code>DATABASE_URL</code> and <code>DIRECT_URL</code>. Use transaction pooling on port 6543 for runtime and session pooling on port 5432 for migrations. Keep your generated <code>AUTH_SECRET</code>. The README explains each setting.</p></li>
            <li><h2 className="font-semibold text-slate-900">Create the tables and check the connection</h2><p>Stop the dev server with Ctrl+C first, then run these commands in the project folder:</p><pre className="mt-3 overflow-x-auto rounded-xl bg-slate-900 p-4 text-xs leading-7 text-white"><code>{"npm run db:setup\nnpm run doctor\nnpm run dev"}</code></pre></li>
            <li><h2 className="font-semibold text-slate-900">Create your own administrator</h2><p>Register in the store, then follow the README to change your own account’s role to ADMIN. There are no shared admin passwords. Storage credentials and buckets are needed for image uploads; SMTP is optional for contact email notifications.</p></li>
          </ol>
          <Link href="/" className="inline-flex min-h-12 items-center justify-center rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white">Open the store after restarting</Link>
          <p className="text-xs leading-6 text-slate-500">Still having trouble? Run <code>npm run doctor</code> and check the README’s troubleshooting table. Share the error text with your teacher, without sharing .env or passwords.</p>
        </div>
      </section>
    </main>
  );
}
