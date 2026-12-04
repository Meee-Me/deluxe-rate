import { unstable_cache } from "next/cache";
import { service } from "./supabase.ts";
import { parseOffers, type Offer } from "./offers.ts";

// Cached 6h per search; the daily cap (take_budget) is only spent on a cache miss.
// Throws when unavailable so a failure isn't cached.
const fetchOffers = (q: string) =>
  unstable_cache(async () => {
    const limit = Number(process.env.ONLINE_DAILY_LIMIT || 30);
    const { data } = await service().rpc("take_budget", { p_limit: limit });
    if (!data) throw new Error("daily limit reached");
    const u = new URLSearchParams({ engine: "google_shopping", q, gl: "in", hl: "en", api_key: process.env.SERPAPI_KEY! });
    const res = await fetch(`https://serpapi.com/search.json?${u}`, { cache: "no-store" });
    if (!res.ok) throw new Error(`price lookup answered ${res.status}`);
    return parseOffers(await res.json());
  }, ["online-offers", q.toLowerCase()], { revalidate: 21600 })();

export async function onlineOffers(q: string): Promise<{ offers: Offer[]; note?: string }> {
  if (!process.env.SERPAPI_KEY) return { offers: [] };
  try {
    return { offers: await fetchOffers(q) };
  } catch (e) {
    console.error("online offers:", e);
    return { offers: [], note: "Live store prices are unavailable right now. Use the store buttons above." };
  }
}
