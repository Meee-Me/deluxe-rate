export type Offer = { store: string; title: string; price: number; link: string };

// Only stores we are happy to recommend. Anything else in the results is dropped.
const TRUSTED = /amazon|flipkart|bigbasket|blinkit|zepto|jiomart|croma|reliance ?digital|swiggy|dmart/i;

// Google Shopping results (via SerpApi) -> cheapest offers from trusted stores.
export function parseOffers(json: any): Offer[] {
  return (json?.shopping_results ?? [])
    .map((r: any) => ({ store: String(r.source ?? ""), title: String(r.title ?? ""), price: Number(r.extracted_price), link: String(r.link ?? r.product_link ?? "") }))
    .filter((o: Offer) => TRUSTED.test(o.store) && o.price > 0 && o.price < 1e7 && /^https:\/\//.test(o.link))
    .sort((a: Offer, b: Offer) => a.price - b.price)
    .slice(0, 8);
}
