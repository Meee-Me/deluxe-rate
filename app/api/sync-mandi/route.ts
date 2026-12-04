import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { service } from "@/lib/supabase";
import { MANDI_CITIES, parseMandi, type MandiRow } from "@/lib/mandi";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
const RESOURCE = "9ef84268-d588-465a-a308-a864a43d0070"; // "Current daily price of various commodities from various markets (mandi)"

// Daily job (vercel.json). Vercel Cron sends "Authorization: Bearer $CRON_SECRET".
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET, key = process.env.DATA_GOV_API_KEY;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new NextResponse("Unauthorized", { status: 401 });
  if (!key) return NextResponse.json({ error: "DATA_GOV_API_KEY is not set" }, { status: 500 });

  const db = service(), report: Record<string, unknown> = {};
  for (const c of MANDI_CITIES) {
    try {
      const q = new URLSearchParams({ "api-key": key, format: "json", limit: "1000", "filters[state.keyword]": c.state, "filters[district]": c.district });
      const res = await fetch(`https://api.data.gov.in/resource/${RESOURCE}?${q}`, { cache: "no-store" });
      if (!res.ok) throw new Error(`data.gov.in answered ${res.status}`);
      const records: Record<string, unknown>[] = (await res.json()).records ?? [];
      const rows = new Map<string, MandiRow>();
      for (const r of records) {
        const p = parseMandi(r, c.city);
        if (p) rows.set([p.city_slug, p.commodity_slug, p.variety, p.market_slug, p.arrival_date].join("|"), p);
      }
      const list = [...rows.values()];
      for (let i = 0; i < list.length; i += 500) {
        const { error } = await db.from("mandi_prices").upsert(list.slice(i, i + 500), { onConflict: "city_slug,commodity_slug,variety,market_slug,arrival_date" });
        if (error) throw error;
      }
      report[c.city] = { fetched: records.length, saved: list.length };
    } catch (e) {
      report[c.city] = { error: e instanceof Error ? e.message : String(e) };
    }
  }
  await db.from("mandi_prices").delete().lt("arrival_date", new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10));
  revalidatePath("/", "layout");
  return NextResponse.json(report);
}
