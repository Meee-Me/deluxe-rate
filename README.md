# Deluxe Rate

Crowdsourced fair-price checker for India, a Deluxe website. Next.js (App Router, TypeScript) + Supabase (Postgres), deployed on Vercel.

## Setup

1. **Supabase.** Create a project. In the SQL editor run `supabase/migrations/0001_init.sql` (or `supabase db push` with the CLI).
2. **Sample data (optional).** Run `supabase/seed.sql` to add 16 prices marked *sample* (they show a "sample" chip). Remove them any time with `supabase/unseed.sql`.
3. **Turnstile.** Create a Cloudflare Turnstile widget for your domain. Without `TURNSTILE_SECRET_KEY`, production refuses submissions on purpose.
4. **Env vars.** `cp .env.example .env.local` and fill it in. Keys are in Supabase under Project Settings > API.
5. **Deluxe Main sign-in.** The site signs in with Deluxe Main (`deluxe.js`, app id `rate`). Its address must be listed under `rate` in Deluxe Main's `worker/apps.js` (already added for `https://deluxe-rate.vercel.app`; add your own domain there or in the `APP_ORIGINS` variable of the Deluxe Main Worker, or sign-in is refused).
6. **Admin.** Open `/admin`, sign in with Deluxe Main, and it shows your account id. Put it in `ADMIN_DELUXE_ID` and redeploy.
7. **Existing database?** Run `supabase/migrations/0002_account.sql` after `0001`.
8. `npm install && npm run dev`, then `npm test` for the logic checks.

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
- **Accounts.** Signing in is optional. Signed-in posts are saved with the Deluxe account id (never shown publicly), count toward a per-account limit too, and appear under "Your prices" with their dates. Guests can still post.
- **Admin.** `/admin` is for the one Deluxe Main account in `ADMIN_DELUXE_ID`. Hide/unhide and approve flagged prices.
- **Dates.** Each item page lists every report (newest 50) with its date.
- **SEO.** `/[city]` and `/[city]/[item-slug]` are server-rendered and cached for 5 minutes; `/sitemap.xml` and `/robots.txt` are generated.

## Official mandi prices

Produce prices come from India's government mandi data (data.gov.in, Agmarknet), not from users. They are **wholesale** rates per kg and are labelled "mandi rate" on the cards. Run `supabase/migrations/0003_mandi.sql`, set `DATA_GOV_API_KEY` and `CRON_SECRET`, and a daily Vercel Cron (`vercel.json`) calls `/api/sync-mandi`. To run it now: Vercel > Project > Settings > Cron Jobs > Run. The response lists, per city, how many records came back. A city with `fetched: 0` usually means the state or district spelling in `lib/mandi.ts` needs adjusting. Cities covered are listed there too.

## Order online (`/shop`)

Links to trusted stores (`lib/stores.ts`) plus a fair-price check. With `SERPAPI_KEY` set, it also lists the cheapest live offers from trusted stores only (`lib/online.ts`, Google Shopping via SerpApi). Results are cached 6 hours per search and capped by `ONLINE_DAILY_LIMIT` per day (`supabase/migrations/0004_api_budget.sql`). Without a key the live section simply doesn't show. Prices can be a few hours old, and the page says so.

## Known limits (v1)

- Admin lists the newest 200 rows (flagged first), no paging.
- Sitemap is a single file (up to about 10,000 groups).
- Not built yet: required accounts for posting (guests can post), receipt photos, Hindi/regional UI, price alerts.
