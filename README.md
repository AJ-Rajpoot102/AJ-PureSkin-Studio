# Ecommerce Store - free template by Salman Khan

A Next.js ecommerce starter for students and people who want their own store. Each person creates their **own GitHub repository, Supabase project, administrator and Vercel project**. Your products, users, orders and uploaded pictures live in your own accounts.

This cleaned template does not include the original store's credentials or customer database. Contact and payment details are fake. **Never send money to `s01932830198`**. Replace all demo details before accepting real orders.

## What is included?

- Products, product pictures, cart, registration and password login.
- Signed-in and guest checkout, with prices in Pakistani rupees.
- Cash on delivery and manual EasyPaisa payment screenshot submission.
- Admin screens for products, orders, payment verification and reviews.
- Optional contact form connected to your own Formspree form.

EasyPaisa is **not an integrated payment gateway**. The app does not collect money automatically or verify bank transfers. An administrator checks the actual transaction separately. There is no built-in order email sender, email verification or password reset. Changing your contact email does not add these features.

## Is everything free?

Students should use this project as a personal, non-commercial learning demo on Vercel Hobby. The source template is free under the included Apache 2.0 license. Retain its license and attribution when redistributing it. Use your own images or pictures you have permission to use.

Running locally does not require paid hosting. At this guide's check on 29 November 2026, Supabase's Free plan lists a 500 MB database, 1 GB file storage and pausing after a week of inactivity. These are limits, not unlimited resources. Check [Supabase pricing](https://supabase.com/pricing) before choosing a plan.

**Vercel Hobby permits personal, non-commercial use.** It can suit a learning demo; do not assume a real business selling products qualifies. Choose a hosting plan that permits commercial stores when launching one. Read [Vercel's Hobby rules](https://vercel.com/docs/plans/hobby). A custom domain, email provider or payment service may also cost money. A Vercel `.vercel.app` address avoids buying a domain for a demo.

## One database or two?

Use **one Supabase project** containing two different services:

| Part | Stores | Connection |
| --- | --- | --- |
| PostgreSQL database | Products, image URLs, users, carts, orders and reviews | Prisma using `DATABASE_URL` |
| Migration connection | Creates tables in that same database | Prisma CLI using `DIRECT_URL` |
| Supabase Storage | Actual product pictures, review pictures and payment screenshots | Server upload routes using your project URL and private service-role key |
| Vercel | Your Next.js website and server routes | Your own GitHub repo and environment settings |

`DATABASE_URL` and `DIRECT_URL` are **two routes to the same database**, not two databases. `NEXT_PUBLIC_SUPABASE_URL` is an API address. Changing only it does not change Prisma's database connection. All your Supabase values should refer to your own project.

The original code can connect Prisma to another PostgreSQL host independently from Storage. This guide uses a single Supabase project to keep setup simple. Website login uses NextAuth with Prisma's `User` table, **not Supabase Auth**.

## 1. Install the tools (Windows beginners)

1. Download [Git for Windows](https://git-scm.com/downloads/win) and run the installer. Standard options are sufficient.
2. Install [Visual Studio Code](https://code.visualstudio.com/).
3. Install a currently supported [Node.js LTS release](https://nodejs.org/en/download). Next.js 16 requires Node 20.9 or later. npm is included with Node.js.
4. Restart VS Code so it can find the installed tools.
5. Choose **Terminal > New Terminal** in VS Code. Use PowerShell and run each command separately:

```powershell
git --version
node --version
npm --version
```

Each should print a version. If a command is not recognized, restart VS Code or check its installation. If PowerShell blocks `npm.ps1`, use `npm.cmd` wherever this guide says `npm`.

Create your own accounts at [GitHub](https://github.com/), [Supabase](https://supabase.com/) and [Vercel](https://vercel.com/). Every student needs separate accounts/projects and credentials.

## 2. Get your own copy: template, fork or clone

The public template is [salmankhani-sk/ecommerce-store](https://github.com/salmankhani-sk/ecommerce-store). Each student creates their own copy and uses Vercel Hobby only for personal, non-commercial learning.

### Option A: GitHub template button (recommended)

 **Settings > General > Template repository**, open the template's GitHub page and choose **Use this template > Create a new repository**. Select your own account, name it `ecommerce-store`, and create it. This gives you a separate repo without the teacher's commit history.

Clone **your own new repository**:

```powershell
git clone https://github.com/YOUR_USERNAME/ecommerce-store.git
cd ecommerce-store
code .
```

Open a new terminal in this VS Code window. **Keep `.git`**: it already belongs to your own repo.

### Option B: Fork

Open the  repo, select **Fork**, choose your account and optionally rename the fork `ecommerce-store`. Clone your fork using the commands above.

A fork keeps commit history and the relationship to the teacher's repository. Each student still connects separate Supabase and Vercel projects. Forking copies no database, environment secrets or uploaded files. **Keep `.git`** and push to your own fork. Public forks are visible, so never commit secrets.

### Option C: Clone, remove history and create an unrelated repo

Use this when there is no template button and you want an unrelated repository:

```powershell
git clone https://github.com/salmankhani-sk/ecommerce-store.git ecommerce-store
cd ecommerce-store
code .
```

In the project terminal check your current folder:

```powershell
Get-Location
Get-ChildItem -Force
```

Confirm the path ends in **your newly cloned `ecommerce-store`** and contains `package.json`, `app` and `prisma`. Then remove only this copy's hidden Git history folder:

```powershell
Remove-Item -LiteralPath .git -Recurse -Force
git init
git branch -M main
```

Removing `.git` removes local history and remote settings. It does not delete source files or the teacher's GitHub repo. **Keep `.gitignore` and `.gitattributes`**: they are useful project settings. In particular, `.gitignore` protects `.env` from being committed.

On GitHub select **New repository**, use your account, name it `ecommerce-store`, and leave the initialize README/license/gitignore boxes unchecked. Those files already exist locally. Connect your empty repo:

```powershell
git remote add origin https://github.com/YOUR_USERNAME/ecommerce-store.git
```

If Git asks for your identity when committing, configure your own details:

```powershell
git config user.name "Your Name"
git config user.email "your-github-email@example.com"
```

Use Git's browser sign-in when pushing. Do not put passwords or access tokens in these commands.

## 3. Create your own Supabase project

1. Sign in to Supabase and select **New project**. Use a new project for this store, never the teacher's production database.
2. Choose a name and region, and save the database password privately. It is different from your Supabase login password.
3. Wait for the project to become ready.
4. Open its **Connect** dialog. Find the **transaction pooler** and **session pooler** PostgreSQL connection strings for your project.
5. Find the project API URL and API keys in the project settings/API keys section. Dashboard wording may change; use the current project documentation if needed.

See [Supabase's Prisma connection guide](https://supabase.com/docs/guides/database/prisma). This Prisma 6 app uses transaction pooling for runtime and session pooling or direct access for migrations.

## 4. Create `.env` BEFORE installing dependencies

In your project terminal run:

```powershell
Copy-Item -LiteralPath .env.example -Destination .env
```

Open `.env` in VS Code and replace every placeholder with your own values. Keep quotation marks around values. Do not accidentally name it `.env.txt`.

| Variable | Your value | Visibility |
| --- | --- | --- |
| `DATABASE_URL` | Transaction pooler URL on port 6543; keep `pgbouncer=true`, `connection_limit=1` and `sslmode=require` | Private |
| `DIRECT_URL` | Session pooler URL on port 5432, or a supported direct URL; used for migrations | Private |
| `NEXT_PUBLIC_SUPABASE_URL` | Your project API URL, `https://...supabase.co` | Public |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your legacy anon API key; retained for the existing browser helper, not a database password | Public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Your legacy service-role key; used only on the server | **Private** |
| `AUTH_SECRET` | A fresh random value from the command below | **Private** |
| `AUTH_URL` | `http://localhost:3000` locally; your own HTTPS website URL on Vercel | Public |
| `NEXT_PUBLIC_FORMSPREE_ENDPOINT` | Your own Formspree form URL; leave blank to disable sending | Public |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` locally; your own HTTPS website URL on Vercel | Public |

Generate your own authentication secret:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Paste the generated text into `AUTH_SECRET`. Every student must generate a different one.

Replace the password placeholder in both database URLs. URL-encode special password characters: for example `@` becomes `%40`, and `#` becomes `%23`. Copy the correct project-specific pooler username too, usually `postgres.PROJECT_REF`. The session pooler is useful on IPv4 networks where the direct IPv6 host cannot be reached.

Never add `NEXT_PUBLIC_` to a private key's name: that prefix exposes a value to visitors. Never commit `.env`, share it in screenshots or paste it into public issues. The example file contains placeholders only.

## 5. Install dependencies and create database tables

Save your `.env`, then run:

```powershell
npm ci
npx prisma migrate deploy
npx prisma generate
```

`npm ci` installs the lockfile's versions and generates Prisma's client. `DIRECT_URL` is needed even at installation time because Prisma loads its configuration. `migrate deploy` creates the app tables from the included migrations in your new database.

Do not run reset commands or these migrations on someone else's database. There is no copy of the original products or customers. An empty shop is expected before you add products.

The included template migration enables row-level security on app tables. Do not add public policies granting browser users access to user, order or account tables. Prisma uses the database-owner connection on the server; browser requests go through Next.js API routes. Database table security is separate from Storage bucket settings.

## 6. Create storage buckets for pictures

In **your Supabase project > Storage**, create these exact names:

| Bucket name | Visibility | Purpose |
| --- | --- | --- |
| `product-images` | Public | Pictures uploaded by the add-product page |
| `products` | Public | Admin review images, suitable for public display |
| `payment-receipts` | **Private** | Payment screenshots, readable only by signed-in store admins through the app |

Allow PNG, JPEG and WebP images and set a 3 MB limit. **Do not add anonymous upload/update/delete policies.** This cleaned template uploads through `/api/uploads` using the server-only service-role key. Product and review uploads require an admin session. Guest checkout can upload receipts into the private bucket. Read [Supabase Storage access control](https://supabase.com/docs/guides/storage/security/access-control).

Do not make receipts Public to resolve errors. Check the exact bucket name and server key instead. Do not put customer addresses or other private information into public review pictures. Receipt links are app paths, not public Supabase URLs.

## 7. Run locally and create your own admin

```powershell
npm run dev
```

Keep this terminal running and visit [localhost:3000](http://localhost:3000). Press **Ctrl+C** in the terminal to stop the server.

1. Visit `/register` and register with your own email and a strong password. The account starts as a normal customer.
2. In **your Supabase project > Table Editor > User**, find the row you just registered. Confirm its email and change `role` from `USER` to `ADMIN`. Save. This is the app's `User` table, not Supabase's `auth.users` table.
3. Alternatively run this in your own project's SQL Editor after replacing the example email:

```sql
UPDATE public."User"
SET "role" = 'ADMIN'
WHERE "email" = 'your-own-email@example.com';
```

4. Sign out of the app and sign in again. Roles are included in the login session, so an existing session does not immediately change.
5. Open `/admin`. Add a product at `/admin/products/new`: enter its title, description, price, stock and tags, select your pictures and save. Check it on the public product page.

There are no shared admin emails or default admin passwords. Admin emails and roles live in your own database; adding an email to `.env` does not create an admin. The app does not verify email ownership, so never promote a stranger merely because they registered a familiar email. To remove admin access, change the role back and invalidate existing sessions; rotating `AUTH_SECRET` signs everyone out.

## 8. Customize contact, checkout and branding

In VS Code open a file in Explorer, edit it and press **Ctrl+S**. Use **Ctrl+Shift+F** to search the whole project.

Start with **`lib/store-config.ts`**. Replace the demo contact email, phone, WhatsApp number, social links, payment number and account title. These feed the checkout, footer and contact links. WhatsApp needs international digits only: no `+`, spaces or local leading zero. The `name` field is a reference; existing page titles still need to be edited in their files.

| File | What to change |
| --- | --- |
| `lib/store-config.ts` | Your real contact information and payment recipient; replace every demo value |
| `app/checkout/page.tsx` | COD/EasyPaisa labels, address fields, payment instructions, totals and Pakistan/free-delivery messages |
| `app/api/orders/route.ts` | Server total calculation and order validation; update together with checkout when adding delivery fees, taxes or discounts |
| `app/cart/CartClient.tsx` | Cart total and shipping summary wording |
| `prisma/schema.prisma` | Payment method enum when adding a new method; needs a migration and matching UI/server changes |
| `app/components/navbar.tsx` | Store name/tagline and the credit: This ecommerce store is free by Salman Khan |
| `app/components/footer.tsx` | Footer wording and optional creator portfolio link |
| `app/components/hero.tsx`, `app/page.tsx` | Home-page copy and promotions |
| `app/about/page.tsx` | Your own store story and actual service promises |
| `app/contact/page.tsx` | Contact form wording; destination comes from your own env setting |
| `app/policies/policy-client.tsx`, `app/policies/page.tsx` | Your actual returns, refunds and delivery terms |
| `app/layout.tsx` | Browser titles, description, keywords and sharing images; domain uses `NEXT_PUBLIC_SITE_URL` |
| `app/login/page.tsx`, `app/register/page.tsx` | Login/registration branding |
| `app/api/admin/orders/[id]/pdf/route.ts` | Invoice heading and filename |
| `public/store-logo.svg`, `public/hero-bag.png` and other public images | Your own branding and pictures |

Shipping currently adds **zero** to the order total. Editing displayed delivery charges alone does not charge them: change server calculations and browser totals together. Renaming EasyPaisa does not integrate another payment service. Ask a developer for help with payment gateways, schema migrations or server calculations.

For email, edit `storeConfig.email` for your public contact address. To receive form submissions, create your own [Formspree](https://formspree.io/) form, verify its recipient and add its endpoint to `NEXT_PUBLIC_FORMSPREE_ENDPOINT`. Blank means the form sends nothing and displays a configuration message. Automatic order emails or password resets require a separately implemented email provider.

Add product images through the admin add-product screen. The existing edit-product screen changes text, price and stock; it does not replace images. For replacement pictures, upload them to your own product-images bucket, copy their public URLs, then carefully update the matching ProductImage rows in your own Supabase Table Editor. Ask a developer for help if you are unsure which row belongs to a product. Files live in Storage; only their URLs live in database rows. Deleting a product does not guarantee uploaded files are deleted. Remove unused files separately only after checking no product references them.

## 9. Check locally and push your code

Test registration/login, product uploads, cart, signed-in and guest checkout, admin payment receipt access and order status changes. Use fake data and dummy screenshots; do not transfer actual money. Log out and confirm admin pages and receipt links are denied.

Check that `.env` is ignored before committing:

```powershell
git check-ignore .env
git status --short
```

The first command should print `.env`. Never proceed with `.env` staged. `.env.example` should be committed because it has placeholders only.

```powershell
npm run build
git add .
git diff --cached --name-only
```

Check the staged filenames for credentials, `.env`, `node_modules` or `.next`. Then:

```powershell
git commit -m "Set up my ecommerce store"
git push -u origin main
```

Use your branch's actual name if a fork uses a different one. If a secret ever reaches GitHub, rotate it immediately; removing it in the latest commit does not erase old commits.

## 10. Deploy to your own Vercel account

1. In your own Vercel account choose **Add New > Project** and connect your GitHub account if needed.
2. Import **your own ecommerce-store repo**. Framework is Next.js, root directory is the repo root, build command is `npm run build`. Do not use static export: this app needs server routes and database access.
3. Before deploying, add every variable from `.env.example` in the project's **Environment Variables**, with your own real values. Vercel does not get your laptop's ignored `.env`. Enter values without the surrounding quotation marks used in `.env` files.
4. Use the student-owned Supabase project you tested locally. Apply migrations locally first; the normal build does not apply them.
5. Set `AUTH_URL` and `NEXT_PUBLIC_SITE_URL` to your own Vercel HTTPS URL, for example `https://your-unique-store.vercel.app`. If you learn the assigned address only after deploying, update both settings and **redeploy**. Keep localhost only in your laptop's `.env`.
6. Choose environment scopes deliberately. Production is sufficient for an initial demo. Preview branches need appropriate URLs/settings and preferably a separate test database; do not expose real customer databases to untrusted branches.
7. Click **Deploy**. On failure inspect its logs: missing variables, database connection and Node compatibility are common causes.
8. Open your deployed site and repeat the admin, image and checkout tests. Your locally created admin works there when both use the same database.

Changing environment variables requires a redeployment, especially `NEXT_PUBLIC_` values which are built into the website. Pushing to your own connected production branch redeploys your own site. It does not alter the teacher's site or another student's store.

## Troubleshooting

| Problem | What to check |
| --- | --- |
| Missing `DIRECT_URL` during install | Create `.env` before `npm ci`; Prisma loads its config while generating |
| Database connection failure | Active project, correct host/username/port, URL-encoded password and network access |
| Tables not found | Run `npx prisma migrate deploy` on your new database |
| Empty products page | Add your own products; the template does not include database content |
| Bucket not found/upload failure | Exact bucket names, service-role key, project URL, PNG/JPEG/WebP and 3 MB maximum |
| Admin upload forbidden | Promote your account then sign out and sign in again |
| Receipt link forbidden | Receipt viewing requires an admin session; keep its bucket Private |
| Contact form unconfigured | Set your own Formspree endpoint then restart/redeploy |
| Authentication host error | Correct HTTPS `AUTH_URL` and `AUTH_SECRET`, then redeploy and sign in again |
| Old public settings | Save, restart dev server after env edits, push and redeploy |
| Supabase stops after inactivity | Check whether the Free project is paused in its dashboard |

## Before taking real customer orders

This is a learning starter. Review current dependency advisories and update/test pinned Next.js and React versions before public launch. The inherited dependencies include Next.js 16.0.7; later fixes appear in the [official Next.js security update](https://nextjs.org/blog/security-update-2025-12-11). A successful build does not establish security.

Have a developer review order validation, stock handling and concurrent orders, add rate limiting/abuse protection for registration, orders and guest receipt uploads, and arrange backups and unused-file cleanup. Guest receipt uploads intentionally work without login; file limits and the same-origin check are not complete anti-abuse protection. Check hosting and storage limits and choose plans that permit your business.

## Teacher: publish this cleaned template

The template is published at [salmankhani-sk/ecommerce-store](https://github.com/salmankhani-sk/ecommerce-store). Keep the original deployed app separate. Students can choose **Use this template** to create an independent repository. No existing Vercel deployment needs to change.

Keep `.gitignore`, `.gitattributes`, `.env.example`, lockfile, migrations and `LICENSE`. Exclude `.env`, `.vercel`, `.next`, dependencies and private credentials. Publishing source does not publish database content or create students' service accounts. Each student follows the guide with their own accounts.
