# Ecommerce Store — student template by Salman Khan

A Next.js ecommerce starter with products, a cart, guest and signed-in checkout, an admin dashboard, and a private contact inbox. Each student uses **their own repository, Supabase project, administrator, and hosting account**. Cloning the code does not copy another store’s database, passwords, products, or uploaded images.

## Start here: clone → install → run

Install [Node.js 22 or 24 LTS](https://nodejs.org/en/download), [Git](https://git-scm.com/downloads), and optionally [VS Code](https://code.visualstudio.com/). Minimum supported Node version: **20.9**. Reopen your terminal after installation.

1. On [this template repository](https://github.com/salmankhani-sk/ecommerce-store), choose **Use this template → Create a new repository**. Choose your own account and repository name. Use the default `main` branch.
2. Clone **your new repository**, then run these commands in its folder:

```powershell
git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
cd YOUR_REPOSITORY
npm install
npm run dev
```

Open **http://localhost:3000**. On a new clone, you will see the **first-time setup page**, not a database error. Installation generates Prisma Client without requiring database credentials. The first development run creates an ignored `.env` file from `.env.example` and generates a unique local `AUTH_SECRET`. It never overwrites an existing `.env` or `.env.local`.

**The setup page is expected until you connect your own database.** It is not a demo database or a working store yet. Stop the server with **Ctrl+C** before completing the steps below. If PowerShell blocks `npm.ps1`, use `npm.cmd` instead of `npm`.

For repeatable installs with the committed lockfile, `npm ci` also works. Do not delete the lockfile or run `npm audit fix --force` to solve a setup problem. The lockfile uses patched Next.js/React/Auth.js versions. npm audit still reports four high-severity advisories in Prisma 6 CLI/config dependencies; resolving those through the suggested Prisma major upgrade requires a separate migration and testing. An audit warning is different from an installation failure.

## 1. Create your own database and fill in .env

Create a project in [Supabase](https://supabase.com/dashboard), save its database password privately, and wait until it is ready. A new project has no store data. Use a learning/test project, not someone else’s live customer database.

Open your project’s **Connect** dialog. Copy the transaction pooler and session pooler connection strings. They are two connections to the **same database**:

| Setting | What to enter |
| --- | --- |
| `DATABASE_URL` | Transaction pooler URL on port **6543**. Keep `pgbouncer=true`, `connection_limit=1`, and `sslmode=require`. |
| `DIRECT_URL` | Session pooler URL on port **5432**, or a direct connection that your network supports. Used by migrations. |
| `AUTH_SECRET` | Keep the random value generated on first run, or generate your own value using the command below. Use at least 32 characters. |
| `AUTH_URL` | `http://localhost:3000` locally; your website’s HTTPS URL when deployed. |
| `NEXT_PUBLIC_SITE_URL` | The same local/deployed website URL, used by metadata. |

Replace **every placeholder in both database URLs**, including the project-specific username, host, and password. URL-encode special password characters: `@` becomes `%40`, `#` becomes `%23`. Do not replace the pooler username with your login email. Session pooling is helpful on IPv4-only networks where the direct IPv6 hostname cannot be reached. See [Supabase’s Prisma guide](https://supabase.com/docs/guides/database/prisma).

If you created `.env` manually, generate your own authentication secret:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Paste the output into `AUTH_SECRET`; do not post it publicly. Use `.env` for the beginner workflow. If you deliberately use Next.js `.env.local` files, the `dev`, `doctor`, and `db:setup` commands load them too.

## 2. Create the store tables

With the development server stopped and your own database URLs saved:

```powershell
npm run db:setup
npm run doctor
npm run dev
```

`db:setup` applies the included Prisma migrations and generates Prisma Client. It does **not** reset the database, insert products, or create a shared administrator. It refuses placeholder/malformed database URLs. Only run it against a database you own and intend to use for this store.

`doctor` checks the Node version, required settings, database connection, and core tables without printing secret values. On startup, missing settings, missing core tables, or an unreachable database lead to setup instructions. After fixing configuration, stop and restart `npm run dev` so it can check again.

The template uses PostgreSQL through Prisma. Website login uses **NextAuth and the app’s `User` table**, not Supabase Auth. Included migrations enable row-level security; the private contact inbox also revokes browser-role access. Keep sensitive tables private. Browser requests use the app’s server routes, not direct table access.

## 3. Create your own administrator

There are **no shared/default admin emails or passwords** in the template. Values in `.env` do not create an administrator.

1. Open `/register` and create your own account with your own email and password.
2. In **your Supabase project**, open Table Editor → public `User`. Find the account you just registered and change its `role` from `USER` to `ADMIN`. This is not the `auth.users` table.
3. Alternatively, run this in your own project’s SQL Editor, replacing the email:

```sql
UPDATE public."User"
SET "role" = 'ADMIN'
WHERE "email" = 'your-own-email@example.com';
```

4. Sign out and sign in again, then open `/admin`.

Confirm that you own the account before promoting it. Registration does not verify email ownership. Admin roles are stored in login sessions; changing roles may require sign-in again. Rotating `AUTH_SECRET` invalidates existing sessions.

## 4. Configure image storage

Browsing text-only products and receiving contact messages does not require storage credentials. Uploading pictures does. Add these to your private environment:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Your project API URL, `https://YOUR_PROJECT_REF.supabase.co`. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your project’s legacy anon key, retained for the existing browser helper. |
| `SUPABASE_SERVICE_ROLE_KEY` | Your project’s private legacy service-role key; server uploads only. Never prefix this with `NEXT_PUBLIC_`. |

Create these buckets in your own Supabase Storage:

| Bucket | Visibility | Purpose |
| --- | --- | --- |
| `product-images` | Public | Product pictures |
| `products` | Public | Public review/delivery pictures |
| `payment-receipts` | **Private** | Payment screenshots |

Allow PNG, JPEG, and WebP; maximum image size is **3 MB**. Do not add anonymous upload/update/delete policies. Uploads use the server-only service-role key; product/review uploads require an admin session. Guest checkout permits receipt upload. Receipts are viewed through protected app routes—do not make their bucket public to fix an error. See [Storage access control](https://supabase.com/docs/guides/storage/security/access-control).

Add products at `/admin/products/new`. The storefront starts empty. Set stock to `0` to show **Out of stock** and disable purchasing. Existing unavailable cart items show a warning, and guest/signed-in checkout reject zero-stock items. The edit screen updates product text, price, stock, tags, and featured status; image replacement is not built into that screen.

## 5. Contact inbox and optional SMTP

Every accepted message sent through `/contact` is saved in your database. Open **Admin dashboard → Contact inbox** (`/admin/messages`) to see messages, filter unread items, and mark them read/unread. Visitors and ordinary accounts cannot read the inbox. There is no third-party form service to configure.

**An email address alone cannot authorize the website to send email.** For optional email notifications, obtain SMTP credentials from your mail provider and configure these server-only values:

```dotenv
CONTACT_EMAIL="owner@your-domain.com"
SMTP_HOST="smtp.your-provider.com"
SMTP_PORT="587"
SMTP_USER="your-smtp-username"
SMTP_PASSWORD="your-provider-smtp-password"
SMTP_FROM="verified-sender@your-domain.com"
```

`CONTACT_EMAIL` is the receiving mailbox. `SMTP_FROM` must be a plain email address your provider allows you to send from. Some providers require an app password or verified domain. Replying to a notification addresses the customer. Port 465 uses immediate TLS; other ports require STARTTLS. Certificate checks stay enabled. Restart locally or redeploy after environment changes.

Leave SMTP values blank for **inbox-only mode**. If sending fails, the message remains in the admin inbox with its email status. SMTP acceptance is not proof of inbox delivery; also check spam and provider logs. No automatic customer confirmation, order email, email verification, or password-reset mail is implemented.

Contact input validation, a size limit, honeypot, same-origin checks, duplicate protection, and a five-messages-per-sender-email/15-minute limit are included. Public stores still need deployment-level abuse protection; the email-based limit alone is not a complete spam defense.

## 6. Customize the store

Start with **`lib/store-config.ts`**. Replace the demo contact email, phone, social links, WhatsApp number, payment account number, and account title. WhatsApp uses international digits only, without `+`, spaces, or a local leading zero. Demo payment details are fake: **never send money to `s01932830198`**.

| File | What to change |
| --- | --- |
| `app/components/navbar.tsx`, `footer.tsx` | Store name, tagline, footer wording |
| `app/components/hero.tsx`, `app/page.tsx` | Homepage content and imagery |
| `app/layout.tsx`, `public/store-logo.svg` | Metadata and logo |
| `app/about/page.tsx`, `app/policies/` | Your actual store story and policies |
| `app/contact/page.tsx` | Contact form wording; inbox works independently of SMTP |
| `app/checkout/page.tsx`, `app/api/orders/route.ts` | Checkout wording and matching server calculations |

The layout adapts to portrait and landscape phones, tablets, and desktops. Cash on delivery and manual EasyPaisa screenshot submission are included. **EasyPaisa is not an integrated payment gateway**: the app neither transfers money nor verifies payments automatically. An administrator checks actual transactions separately. Shipping currently adds zero; changing displayed charges alone does not update server totals.

## 7. Test and deploy your own copy

```powershell
npm test
npm run typecheck
npm run lint
npm run build
```

Tests cover contact validation, SMTP/inbox fallback, admin access, stock messaging, and unavailable checkout items. Also test registration, login, product uploads, cart, guest/signed-in checkout, admin payment receipt access, order updates, and portrait/landscape layouts using fake data and dummy receipts. Confirm that logged-out visitors cannot open admin features.

Check secrets are ignored before committing:

```powershell
git check-ignore .env
git status --short
```

Keep `.env.example`, `package-lock.json`, migrations, `.gitignore`, `.gitattributes`, and `LICENSE`. Never commit `.env`, `.env.local`, credentials, `node_modules`, `.next`, or `.vercel`. Keep the original license and required source attribution when redistributing. Use images you own or have permission to use.

For deployment, import **your own repository** into your hosting account, choose Next.js, and use `npm run build`. This is a server application; do not use static export. Apply migrations to your own database before deployment. Add all required environment settings to the host; `.env` is not uploaded automatically. Set `AUTH_URL` and `NEXT_PUBLIC_SITE_URL` to your own HTTPS address, then redeploy. Optional storage and SMTP settings must be added separately. An admin created against that same database will work on the deployed site.

Use plans suitable for your intended use. [Vercel Hobby](https://vercel.com/docs/plans/hobby) is intended for personal, non-commercial learning; check the rules before running a real business. [Supabase pricing](https://supabase.com/pricing) describes storage/database limits and project pausing. Review payment validation, stock concurrency, rate limiting, dependency advisories, backups, and file cleanup before accepting real customers.

## Troubleshooting

| Symptom | What to do |
| --- | --- |
| Node version / `EBADENGINE` error | Install Node 22 or 24 LTS, reopen the terminal, and reinstall dependencies. Minimum is 20.9. |
| `npm` not recognized / PowerShell script blocked | Reopen the terminal after Node installation; use `npm.cmd` on Windows if needed. |
| First run opens `/setup` | Expected until your own environment and database are ready. Follow its steps, then restart dev. |
| Missing `DIRECT_URL` during installation | Use the latest template. Current installation does not require it; `db:setup` still does. |
| Prisma Client not generated | Stop dev and run `npx prisma generate`. Do not use `--ignore-scripts` for the normal install. |
| Prisma `EPERM` / locked engine DLL on Windows | Stop all dev/build processes for this project, then rerun `npm run db:setup` or `npx prisma generate`. |
| Missing table / relation does not exist | Save your own database URLs, stop dev, run `npm run db:setup`, then restart. |
| Connection timeout / wrong password | Run `npm run doctor`; check active project, pooler username, ports, URL-encoded password, and network. Session pooling supports IPv4. |
| Prisma connection pool timeout | Avoid repeated reloads during compilation; check project status/network and database connection settings. Run doctor and restart dev. |
| Empty products page | Add products through your own admin. Template copies contain no shared products. |
| Cannot access admin | Register your own account, promote its database role, sign out, and sign in again. No default admin password exists. |
| Upload fails / bucket not found | Check storage settings, exact bucket names, role, file type, and 3 MB limit. Keep receipts private. |
| Contact notification email missing | Check `/admin/messages` first, then SMTP credentials, authorized sender, spam, and provider logs. |
| Contact submission cannot be saved | Run doctor and apply the contact-message migration with `npm run db:setup`. |
| Port 3000 is busy | Stop the other local server, or use `npm run dev -- --port 3001` and update both local URL settings to match. |
| `npm ci` lockfile mismatch | Use the lockfile committed with this release; do not mix dependency files from different copies. |
| Old settings remain visible | Save `.env`, stop/restart dev, or redeploy after hosted environment changes. |

## Template updates and existing student repositories

This repository’s **`main` branch is the template source**. A new repository created from it gets the files available at creation time. **Existing template-generated repositories do not automatically receive future changes.** They have independent histories and their own customizations.

For an existing student copy, back up/commit your work first, compare the updated source, and bring over the changes deliberately. Keep your own `.env`, branding, database, and accounts. After bringing over dependency/schema changes, stop dev, run `npm install`, `npm run db:setup`, `npm run doctor`, and test again. Fork users can use GitHub’s sync workflow, resolving conflicts with their own changes. Do not overwrite a student’s live environment or database to update source code.

The 5 December 2026 update adds installation without preconfigured database credentials, guided first-run setup, diagnostic/database commands, portrait/landscape improvements, product wording in admin, a private contact inbox with optional SMTP, and clearer zero-stock purchase protection.
