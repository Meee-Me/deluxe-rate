"use server";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { service } from "@/lib/supabase";
import { validate } from "@/lib/validate";
import { isOutlier } from "@/lib/outlier";
import { slugify, todayIST } from "@/lib/format";
import { RATE_LIMIT_PER_HOUR } from "@/lib/constants";
import { deluxeUser } from "@/lib/deluxe";

export type FormState = { ok: boolean; message: string; values?: Record<string, string> };

const FIELDS = ["item", "category", "price", "unit", "date", "city", "area"];

export async function addPrice(_prev: FormState, fd: FormData): Promise<FormState> {
  // Return the typed values on every outcome so React's automatic form reset doesn't wipe them.
  const values = Object.fromEntries(FIELDS.map((k) => [k, String(fd.get(k) ?? "")]));
  const fail = (message: string): FormState => ({ ok: false, message, values });

  const v = validate(values, todayIST());
  if (!v.ok) return fail(v.error);
  const d = v.data;

  // Human check. Fails closed in production if Turnstile isn't configured.
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (secret) {
    try {
      const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        body: new URLSearchParams({ secret, response: String(fd.get("cf-turnstile-response") ?? "") }),
      });
      if (!(await r.json()).success) return fail("Please complete the human check and try again.");
    } catch {
      return fail("Couldn't run the human check. Try again.");
    }
  } else if (process.env.NODE_ENV === "production") {
    return fail("Adding prices is switched off until the site owner finishes setup.");
  }

  const salt = process.env.IP_HASH_SALT;
  if (!salt) return fail("Adding prices is switched off until the site owner finishes setup.");
  const h = await headers();
  const ip = (h.get("x-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || "unknown").trim();
  const ip_hash = createHash("sha256").update(salt + ip).digest("hex");

  const db = service();
  // Signed in with Deluxe Main? A bad or expired token just means posting as a guest.
  const me = await deluxeUser(fd.get("deluxe_token"));
  const since = new Date(Date.now() - 36e5).toISOString();
  const who = me ? `ip_hash.eq.${ip_hash},account_id.eq.${me.id.replace(/[^\w-]/g, "")}` : `ip_hash.eq.${ip_hash}`;
  const { count } = await db.from("prices").select("id", { count: "exact", head: true }).or(who).gte("created_at", since);
  if ((count ?? 0) >= RATE_LIMIT_PER_HOUR) return fail("That's a lot of prices in one hour. Please try again a bit later.");

  const item_slug = slugify(d.item), city_slug = slugify(d.city), area_slug = slugify(d.area);
  const { data: g } = await db.from("price_groups").select("fair,n")
    .match({ city_slug, item_slug, area_slug, unit: d.unit }).maybeSingle();
  const flagged = !!g && isOutlier(d.price, g.fair, g.n);

  const { error } = await db.from("prices").insert({
    item: d.item, category: d.category, price: d.price, unit: d.unit, city: d.city, area: d.area, paid_on: d.date,
    item_slug, city_slug, area_slug, ip_hash, flagged, account_id: me?.id ?? null,
  });
  if (error) {
    console.error("insert failed", error.message);
    return fail("Couldn't save. Check your connection and try again.");
  }

  revalidatePath("/");
  revalidatePath(`/${city_slug}`);
  revalidatePath(`/${city_slug}/${item_slug}`);
  return {
    ok: true,
    message: flagged
      ? "Thanks! That price is far from the usual, so it will show on the board once we've checked it."
      : `Thanks! ${d.item} in ${d.area} is on the board.`,
    values: { ...values, ...d, price: "", item: "", date: d.date, },
  };
}

// The signed-in person's own reports, newest first, with every date.
export async function myPrices(token: string) {
  const me = await deluxeUser(token);
  if (!me) return [];
  const { data } = await service().from("prices")
    .select("id,item,price,unit,area,city,paid_on,hidden,flagged")
    .eq("account_id", me.id).order("created_at", { ascending: false }).limit(30);
  return data ?? [];
}
