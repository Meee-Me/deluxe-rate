import type { Metadata } from "next";
import { board, mandiBoard } from "@/lib/data";
import { STORES } from "@/lib/stores";
import { onlineOffers } from "@/lib/online";
import { inr } from "@/lib/format";
import PriceCheck, { type Ref } from "@/components/PriceCheck";

export const metadata: Metadata = {
  title: "Order online: trusted stores and a fair-price check | Deluxe Rate",
  description: "Find what you want on trusted online stores, then check the price you see against the fair price before you pay.",
};

export default async function Shop({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw ?? "").trim().slice(0, 80);
  const [groups, mandi, online] = q ? await Promise.all([board(q, "", ""), mandiBoard(q, "", 5), onlineOffers(q)]) : [[], [], { offers: [] } as Awaited<ReturnType<typeof onlineOffers>>];
  const refs: Ref[] = [
    ...groups.slice(0, 5).map((g) => ({ label: `${g.item}, ${g.area}`, fair: g.fair, unit: g.unit, wholesale: false })),
    ...mandi.map((m) => ({ label: `${m.commodity} mandi rate, ${m.city}`, fair: m.fair, unit: "kg", wholesale: true })),
  ];
  const enc = encodeURIComponent(q);
  return (
    <>
      <header className="band hero">
        <div className="wrap">
          <h1>Order online, the smart way.</h1>
          <p className="lead">Search what you want, open it on a trusted store, then check the price you see against the fair price before you pay.</p>
          <form className="search" action="/shop" role="search" style={{ gridTemplateColumns: "minmax(0,1fr) auto" }}>
            <input name="q" type="search" defaultValue={q} placeholder="What do you want to buy? e.g. rice, tomato, mixer" aria-label="What to buy" autoComplete="off" />
            <button type="submit">Find stores</button>
          </form>
        </div>
      </header>
      <main className="band">
        <div className="wrap">
          {q ? (
            <>
              {(online.offers.length > 0 || online.note) && (
                <>
                  <h2>Lowest prices found for “{q}”</h2>
                  {online.note ? <p className="status">{online.note}</p> : (
                    <>
                      <p className="status">From trusted stores only, cheapest first. Prices come from a price-lookup service and can be a few hours old, so confirm on the store before you pay.</p>
                      <div className="tbl">
                        <table>
                          <thead><tr><th>Store</th><th>Product</th><th>Price</th></tr></thead>
                          <tbody>
                            {online.offers.map((o, k) => (
                              <tr key={k}><td>{o.store}</td><td><a href={o.link} target="_blank" rel="noopener noreferrer nofollow">{o.title}</a></td><td>{inr(o.price)}</td></tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}
                </>
              )}
              <h2 style={{ marginTop: 40 }}>Trusted stores for “{q}”</h2>
              <p className="status">Each button opens that store&apos;s own search. We don&apos;t show their prices here, so compare the price on a couple of stores.</p>
              <div className="board">
                {STORES.map((s) => (
                  <article className="tag" key={s.name}>
                    <h3>{s.name}</h3>
                    <p className="where">{s.about}</p>
                    <a href={s.url(enc)} target="_blank" rel="noopener noreferrer"><button type="button" className="pink">Search {s.name}</button></a>
                  </article>
                ))}
              </div>
              <h2 style={{ marginTop: 40 }}>Is the price fair?</h2>
              {refs.length ? <PriceCheck refs={refs} /> : <p className="status">We have no reports for “{q}” yet, so there is no fair price to compare with. Paid for it? <a href={`/?${new URLSearchParams({ p_item: q })}#add`}>Add your price</a>.</p>}
            </>
          ) : (
            <div className="empty">Type what you want to buy above.</div>
          )}
        </div>
      </main>
    </>
  );
}
