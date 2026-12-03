# Deluxe Rate

Crowdsourced fair-price checker for India, a Deluxe website. Next.js (App Router, TypeScript) + Supabase (Postgres), deployed on Vercel.

## Setup

1. **Supabase.** Create a project. In the SQL editor run `supabase/migrations/0001_init.sql` (or `supabase db push` with the CLI).
2. **Sample data (optional).** Run `supabase/seed.sql` to add 16 prices marked *sample* (they show a "sample" chip). Remove them any time with `supabase/unseed.sql`.
3. **Turnstile.** Create a Cloudflare Turnstile widget for your domain. Without `TURNSTILE_SECRET_KEY`, production refuses submissions on purpose.
4. **Env vars.** `cp .env.example .env.local` and fill it in. Keys are in Supabase under Project Settings > API.
5. **Admin sign-in.** In Supabase > Authentication > URL Configuration, add `https://YOUR-DOMAIN/admin/callback` (and `http://localhost:3000/admin/callback` for dev) to the redirect URLs. Set `ADMIN_EMAIL` to your email, then open `/admin` and ask for a sign-in link.
6. `npm install && npm run dev`, then `npm test` for the logic checks.

## Deploy (Vercel)

Import the repo in Vercel (framework: Next.js, nothing else to configure), add every variable from `.env.example` to the project (Production), set `NEXT_PUBLIC_SITE_URL` to your final `https://` domain, then deploy.

**Custom domain.** In Vercel > Project > Settings > Domains add your domain, then at your DNS provider add what Vercel shows. Normally:

| Host | Type | Value |
|---|---|---|
| `@` (apex, e.g. `example.in`) | A | `76.76.21.21` |
| `www` | CNAME | `cname.vercel-dns.com` |

Vercel may show project-specific values instead; use those if so.

## How it works

- **Data.** `prices` has RLS on; the public can read rows where `hidden = false`, except the `ip_hash` column. All inserts go through the server action in `app/actions.ts` with the service role key. Fair prices are medians (`percentile_cont`) computed in the `price_groups` view; `rate_board()` serves the home page.
- **Groups** are item + city + area + unit, keyed by slugs the server stores with each row.
- **Spam.** Turnstile check, then 10 submissions per hour per salted IP hash (the raw IP is never stored).
- **Outliers.** A price above 5x or below 0.2x its group's median is saved with `flagged = true` and kept out of the fair price until you press *Approve* in `/admin`. It only applies once a group has 3 reports, so new groups can start.
- **Admin.** `/admin` signs in by magic link, and only `ADMIN_EMAIL` gets in. Hide/unhide and approve flagged prices.
- **SEO.** `/[city]` and `/[city]/[item-slug]` are server-rendered and cached for 5 minutes; `/sitemap.xml` and `/robots.txt` are generated.

## Known limits (v1)

- Admin session isn't refreshed automatically; sign in again after about an hour.
- Admin lists the newest 200 rows (flagged first), no paging.
- Sitemap is a single file (up to about 10,000 groups).
- Not built yet: posting accounts, receipt photos, Hindi/regional UI, price alerts.
