import Link from "next/link";
import { board, cities, mandiBoard } from "@/lib/data";
import MandiCard from "@/components/MandiCard";
import { CATS } from "@/lib/constants";
import Filters from "@/components/Filters";
import AddForm from "@/components/AddForm";
import PriceCard from "@/components/PriceCard";

type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function Home({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const q = one(sp.q).slice(0, 80), city = one(sp.city), cat = (CATS as readonly string[]).includes(one(sp.cat)) ? one(sp.cat) : "";
  // Mandi data is produce only, so hide it when another type is picked. shortcut: grains count as produce too.
  const [groups, cs, mandi] = await Promise.all([board(q, city, cat), cities(), !cat || cat === "Vegetables & fruit" ? mandiBoard(q, city, q ? 60 : 12) : Promise.resolve([])]);
  const pick = (k: string) => one(sp[k]).slice(0, 60);
  const defaults = { item: pick("p_item"), category: pick("p_cat"), unit: pick("p_unit"), city: pick("p_city"), area: pick("p_area") };
  const total = cs.reduce((a, c) => a + c.n, 0);

  return (
    <>
      <header className="band hero" id="top">
        <div className="wrap">
          <h1>Know the fair price before you pay.</h1>
          <p className="lead">Real prices people near you actually paid: autos, sabzi, plumbers, haircuts, rent. Check the going rate, then bargain with confidence.</p>
          <Filters cities={cs} q={q} city={city} cat={cat} />
        </div>
      </header>

      <main>
        <section className="band" id="rates">
          <div className="wrap">
            <p className="status" aria-live="polite">
              {total ? `${total.toLocaleString("en-IN")} prices shared across ${cs.length} ${cs.length === 1 ? "city" : "cities"}.` : ""}
            </p>
            {groups.length || mandi.length ? (
              <div className="board">
                {groups.map((g) => <PriceCard key={[g.city_slug, g.item_slug, g.area_slug, g.unit].join("|")} g={g} />)}
                {mandi.map((m) => <MandiCard key={[m.city_slug, m.commodity_slug, m.market_slug].join("|")} m={m} />)}
              </div>
            ) : total ? (
              <div className="empty">Nothing matches that yet. Try another word, or <a href={`/?${new URLSearchParams(q ? { p_item: q } : {})}#add`}>add this price</a>.</div>
            ) : (
              <div className="empty">No prices yet. <a href="#add">Be the first to add one.</a></div>
            )}
            {cs.length > 0 && (
              <div className="cities">
                {cs.map((c) => <Link key={c.city_slug} href={`/${c.city_slug}`}>Prices in {c.city}</Link>)}
              </div>
            )}
          </div>
        </section>

        <section className="band addband" id="add">
          <div className="wrap">
            <h2>Paid for something today?</h2>
            <p style={{ margin: "0 0 20px", color: "var(--soft)" }}>Add what you paid. Every price you share helps the next person avoid getting overcharged.</p>
            <AddForm cities={cs.map((c) => c.city)} defaults={defaults} />
          </div>
        </section>

        <section className="band how" id="how">
          <div className="wrap">
            <h2>How Deluxe Rate works</h2>
            <div className="cols">
              <div><h3>People share what they paid</h3><p>Anyone can add a price: the item, the area, the amount and the date.</p></div>
              <div><h3>We show the fair price</h3><p>The big number is the middle price people reported, so one wild quote can&apos;t skew it. The strip shows the lowest and highest.</p></div>
              <div><h3>You bargain smarter</h3><p>If you&apos;re quoted way above the fair price, you know to push back or walk away.</p></div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
