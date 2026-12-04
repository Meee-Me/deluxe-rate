import type { Metadata } from "next";
import { STORES } from "@/lib/stores";
import { onlineOffers } from "@/lib/online";
import { bestPick } from "@/lib/offers";
import OfferGrid from "@/components/OfferGrid";

export const metadata: Metadata = {
  title: "Shop online: cheapest trusted prices | Deluxe Rate",
  description: "See the cheapest prices on trusted online stores like Amazon, Flipkart and BigBasket, with photos, ratings and a best pick.",
};

export default async function Shop({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw ?? "").trim().slice(0, 80);
  const online = q ? await onlineOffers(q) : { offers: [] as Awaited<ReturnType<typeof onlineOffers>>["offers"] };
  const best = bestPick(online.offers);
  const enc = encodeURIComponent(q);
  return (
    <>
      <header className="band hero">
        <div className="wrap">
          <h1>Shop online, pay the least.</h1>
          <p className="lead">Search what you want. We show the cheapest prices from trusted stores, and a best pick that real buyers rate well.</p>
          <form className="search" action="/shop" role="search" style={{ gridTemplateColumns: "minmax(0,1fr) auto" }}>
            <input name="q" type="search" defaultValue={q} placeholder="What do you want to buy? e.g. rice, mixer, headphones" aria-label="What to buy" autoComplete="off" />
            <button type="submit">Find the cheapest</button>
          </form>
        </div>
      </header>
      <main className="band">
        <div className="wrap">
          {!q && <div className="empty">Type what you want to buy above.</div>}
          {q && online.offers.length > 0 && (
            <>
              <h2>Cheapest for “{q}”</h2>
              <p className="status">Cheapest first, trusted stores only. Tap a photo for its options. Prices can be a few hours old, so confirm on the store before you pay.{!best && " No offer has enough reviews to call a best pick, so check the ratings."}</p>
              <OfferGrid offers={online.offers} bestIndex={best ? online.offers.indexOf(best) : -1} />
            </>
          )}
          {q && !online.offers.length && <p className="status">{online.note ?? "No trusted-store prices found for that. Try the store searches below."}</p>}
          {q && (
            <>
              <h2 style={{ marginTop: 40 }}>Search on the store itself</h2>
              <div className="board">
                {STORES.map((s) => (
                  <article className="tag" key={s.name}>
                    <h3>{s.name}</h3>
                    <p className="where">{s.about}</p>
                    <a className="btn pink" href={s.url(enc)} target="_blank" rel="noopener noreferrer">Search {s.name}</a>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      </main>
    </>
  );
}
