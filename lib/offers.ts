export type Offer = { store: string; title: string; price: number; link: string; rating: number | null; reviews: number | null; thumbnail: string };

// Only stores we are happy to recommend. Anything else in the results is dropped.
const TRUSTED = /amazon|flipkart|bigbasket|blinkit|zepto|jiomart|croma|reliance ?digital|swiggy|dmart/i;

// Google Shopping results (via SerpApi) -> cheapest offers from trusted stores.
export function parseOffers(json: any): Offer[] {
  return (json?.shopping_results ?? [])
    .map((r: any) => ({ store: String(r.source ?? ""), title: String(r.title ?? ""), price: Number(r.extracted_price), link: String(r.link ?? r.product_link ?? ""), rating: Number(r.rating) || null, reviews: Number(r.reviews) || null, thumbnail: /^https:\/\//.test(String(r.thumbnail ?? "")) ? String(r.thumbnail) : "" }))
    .filter((o: Offer) => TRUSTED.test(o.store) && o.price > 0 && o.price < 1e7 && /^https:\/\//.test(o.link))
    .filter((o: Offer, i: number, all: Offer[]) => all.findIndex((x) => x.store === o.store && x.title === o.title && x.price === o.price) === i)
    .sort((a: Offer, b: Offer) => a.price - b.price)
    .slice(0, 12);
}

// Best pick = cheapest offer that real buyers rate well: 4.0+ stars from 50+ reviews. offers must be sorted cheapest first.
// shortcut: assumes the compared products are alike; pack sizes and brands can differ. Tune the cut-offs with real data.
export const bestPick = (offers: Offer[]) => offers.find((o) => (o.rating ?? 0) >= 4 && (o.reviews ?? 0) >= 50) ?? null;
