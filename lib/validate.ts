import { CATS, UNITS, MAX, RESERVED_SLUGS } from "./constants.ts";
import { norm, slugify } from "./format.ts";

export type PriceInput = {
  item: string; category: string; price: number; unit: string; date: string; city: string; area: string;
};
export type Result = { ok: true; data: PriceInput } | { ok: false; error: string };

// Used on the client for fast feedback and again on the server, which is the one that counts.
export function validate(raw: Record<string, unknown>, today: string): Result {
  const item = norm(raw.item), city = norm(raw.city), area = norm(raw.area);
  const category = String(raw.category ?? ""), unit = String(raw.unit ?? ""), date = String(raw.date ?? "");
  const price = Math.round(Number(raw.price) * 100) / 100;
  const err = (error: string) => ({ ok: false as const, error });

  if (!item || !city || !area) return err("Please fill in what you paid for, the city and the area.");
  if (item.length > MAX.item || city.length > MAX.city || area.length > MAX.area)
    return err(`Keep the item under ${MAX.item}, the city under ${MAX.city} and the area under ${MAX.area} characters.`);
  if (!slugify(item) || !slugify(city) || !slugify(area) || RESERVED_SLUGS.includes(slugify(city)))
    return err("Item, city and area need real letters or numbers.");
  if (!(price > 0 && price < MAX.price)) return err("Enter a price in rupees, more than zero and under 1 crore.");
  if (!(CATS as readonly string[]).includes(category)) return err("Pick a type.");
  if (!(UNITS as readonly string[]).includes(unit)) return err("Pick a unit.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(Date.parse(date)) || date > today) return err("Pick today or an earlier date.");
  return { ok: true, data: { item, category, price, unit, date, city, area } };
}
