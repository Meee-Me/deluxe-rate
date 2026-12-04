import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { itemGroups, recentReports, mandiForItem } from "@/lib/data";
import { decode, inr, dateIN } from "@/lib/format";
import PriceCard from "@/components/PriceCard";
import MandiCard from "@/components/MandiCard";

export const revalidate = 300;
type P = { params: Promise<{ city: string; item: string }> };

// A page can hold user reports, official mandi rates, or both.
async function load({ params }: P) {
  const { city, item } = await params;
  const [c, i] = [decode(city), decode(item)];
  const [gs, ms] = await Promise.all([itemGroups(c, i), mandiForItem(c, i)]);
  const name = gs[0]?.item ?? ms[0]?.commodity ?? "", cityName = gs[0]?.city ?? ms[0]?.city ?? "";
  const single = gs.length > 0 && new Set(gs.map((g) => g.area_slug)).size === 1 && ms.length === 0;
  return { c, i, gs, ms, name, cityName, where: single ? `${gs[0].area}, ${cityName}` : cityName };
}

export async function generateMetadata(p: P): Promise<Metadata> {
  const { c, i, gs, ms, name, cityName, where } = await load(p);
  if (!name) return {};
  const fact = gs[0] ? `fair price is about ₹${gs[0].fair} per ${gs[0].unit}, from ${gs[0].n} ${gs[0].n === 1 ? "report" : "reports"} by people who paid` : `wholesale mandi rate is about ₹${ms[0].fair} per kg`;
  return {
    title: `${name} price in ${where} today | Deluxe Rate`,
    description: `${name} in ${cityName}: ${fact}. Check before you pay.`,
    alternates: { canonical: `/${c}/${i}` },
  };
}

export default async function ItemPage(p: P) {
  const { c, i, gs, ms, name, cityName, where } = await load(p);
  if (!name) notFound();
  const reports = gs.length ? await recentReports(c, i) : [];
  const g0 = gs[0];
  const addLink = `/?${new URLSearchParams(g0 ? { p_item: g0.item, p_city: g0.city, p_area: g0.area, p_unit: g0.unit, p_cat: g0.category } : { p_item: name, p_city: cityName })}#add`;
  return (
    <>
      <header className="band hero">
        <div className="wrap">
          <h1>{name} price in {where} today</h1>
          <p className="lead">The fair price is the median of what people actually paid, so you know when to bargain.</p>
        </div>
      </header>
      <main className="band">
        <div className="wrap">
          <div className="board">
            {gs.map((g) => <PriceCard key={g.area_slug + g.unit} g={g} />)}
            {ms.map((m) => <MandiCard key={m.market_slug} m={m} />)}
          </div>
          {reports.length > 0 && (
            <div className="reports tbl">
              <h2>Every report</h2>
              <table>
                <thead><tr><th>Date</th><th>Where</th><th>Paid</th></tr></thead>
                <tbody>
                  {reports.map((r, k) => (
                    <tr key={k}><td>{dateIN(r.paid_on)}</td><td>{r.area}{r.sample && <span className="chip">sample</span>}</td><td>{inr(r.price)} per {r.unit}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p style={{ marginTop: 28 }}>
            <Link href={`/${c}`}>All prices in {cityName}</Link> · <Link href={addLink}>Add what you paid →</Link>
          </p>
        </div>
      </main>
    </>
  );
}
