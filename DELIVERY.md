# Decor 41 — safe delivery checklist

Use this before handing the live site to the client. Stack: **Netlify** (Next.js) + **Neon** (Postgres) + **Cloudflare R2** (images) + **Razorpay** + **Auth.js (Google)** + **Resend** (admin password reset).

## 1. Hosting & env (production)

- [ ] Netlify site linked to this repo (`base = web` via `netlify.toml`)
- [ ] Neon production `DATABASE_URL` set in Netlify
- [ ] `AUTH_SECRET` is a long random value (not the seed default)
- [ ] Google OAuth: production redirect URIs match live domain
- [ ] `NEXT_PUBLIC_SITE_URL` = live HTTPS URL (no trailing slash issues)
- [ ] Razorpay: test first, then **live** `RAZORPAY_*` + `NEXT_PUBLIC_RAZORPAY_KEY_ID`
- [ ] R2 bucket + keys set; media uploads work from admin
- [ ] Contact / WhatsApp public vars match the brand
- [ ] Resend: `RESEND_API_KEY` + `EMAIL_FROM` (verified domain/sender) for admin forgot-password emails

## 2. Database & admin access

- [ ] Schema sync: Netlify build runs `prisma db push` automatically. If tables are still missing, run `npx prisma db push` from `web/` against the production `DATABASE_URL`.
- [ ] Seed once if needed (`npm run db:seed`) — **do not re-seed a live database** (it wipes products/orders). Then **change admin password**. If the catalog is already loaded another way, create the admin row without running the full seed.
- [ ] Sign in at `/admin/login`
- [ ] Change password at **Admin → Account** (or use Forgot password → email link)
- [ ] Confirm forgot/reset email arrives (check spam); without Resend, resets only log a **dev** link locally

## 3. Content & catalog (~300 products)

- [ ] Categories / subcategories correct
- [ ] Products: names, prices, variants, sizes, stock, photos (WebP/JPEG, keep files lean)
- [ ] Hero images (desktop + mobile) in Settings
- [ ] Min order, shipping fees, contact block in Settings
- [ ] Coupons / reviews as needed
- [ ] Images live on **R2**, not in git

## 4. Speed (ISR already enabled)

Storefront pages revalidate about every **120 seconds**. Admin create/update/delete of products, categories, settings, reviews, and coupons also busts cache via `revalidateStorefront()`.

- [ ] Home / category / product load quickly after warm cache
- [ ] After editing a product in admin, the public page updates promptly
- [ ] Search API and admin remain dynamic (correct)

## 5. Smoke test (live domain)

- [ ] Home, category, product, search, cart, checkout
- [ ] Custom order / lead form
- [ ] Google customer login (if enabled)
- [ ] Razorpay test/live payment path
- [ ] Admin CRUD: products, categories, settings, reviews, coupons
- [ ] Admin Account: change password
- [ ] Admin forgot → email → reset → login

## 6. Security & handover

- [ ] Default seed password no longer works
- [ ] No secrets in git (`.env` local only)
- [ ] Transfer Netlify / Neon / R2 / Razorpay / Google Cloud / Resend ownership or shared access
- [ ] Neon backup / dump taken; note R2 bucket name
- [ ] Share: live URL, `/admin`, admin email, how to reset password, this checklist

## Quick ops

| Task | Where |
|------|--------|
| Change admin password or login email | `/admin/account` |
| Forgot password | `/admin/forgot-password` |
| Reset via email | Link in Resend email → `/admin/reset-password?token=…` |
| Bust storefront cache | Save any product/category/settings/review/coupon in admin |
| Schema update | `cd web && npx prisma db push` |
