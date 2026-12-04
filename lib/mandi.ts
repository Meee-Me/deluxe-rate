import { slugify } from "./format.ts";

// Cities whose mandi prices we pull. State and district must match data.gov.in's spelling.
export const MANDI_CITIES = [
  { city: "Bengaluru", state: "Karnataka", district: "Bangalore" },
  { city: "Mumbai", state: "Maharashtra", district: "Mumbai" },
  { city: "Delhi", state: "NCT of Delhi", district: "Delhi" },
  { city: "Pune", state: "Maharashtra", district: "Pune" },
];

export type MandiRow = {
  commodity: string; commodity_slug: string; variety: string; market: string; market_slug: string;
  city: string; city_slug: string; arrival_date: string; min_kg: number; max_kg: number; modal_kg: number;
};

const field = (r: Record<string, unknown>, k: string) => {
  const key = Object.keys(r).find((x) => x.toLowerCase() === k);
  return key ? String(r[key] ?? "").trim() : "";
};
const round2 = (n: number) => Math.round(n * 100) / 100;

// The API quotes rupees per quintal (100 kg) with dd/mm/yyyy dates; we store rupees per kg.
export function parseMandi(r: Record<string, unknown>, city: string): MandiRow | null {
  const commodity = field(r, "commodity"), market = field(r, "market");
  const d = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(field(r, "arrival_date"));
  const [min_kg, max_kg, modal_kg] = ["min_price", "max_price", "modal_price"].map((k) => round2(Number(field(r, k)) / 100));
  if (!commodity || !market || !d || ![min_kg, max_kg, modal_kg].every((n) => n > 0 && n < 1e5)) return null;
  const commodity_slug = slugify(commodity), market_slug = slugify(market);
  if (!commodity_slug || !market_slug) return null;
  return {
    commodity, commodity_slug, variety: field(r, "variety"), market, market_slug,
    city, city_slug: slugify(city), arrival_date: `${d[3]}-${d[2]}-${d[1]}`, min_kg, max_kg, modal_kg,
  };
}
