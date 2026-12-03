import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { itemGroups, recentReports } from "@/lib/data";
import { decode, inr, dateIN } from "@/lib/format";
import PriceCard from "@/components/PriceCard";

export const revalidate = 300;
type P = { params: Promise<{ city: string; item: string }> };

const heading = (gs: Awaited<ReturnType<typeof itemGroups>>) => {
  const where = new Set(gs.map((g) => g.area_slug)).size === 1 ? `${gs[0].area}, ${gs[0].city}` : gs[0].city;
  return `${gs[0].item} price in ${where}`;
};

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { city, item } = await params;
  const gs = await itemGroups(decode(city), decode(item));
  if (!gs.length) return {};
  const g = gs[0];
  return {
    title: `${heading(gs)} today | Deluxe Rate`,
    description: `${g.item} in ${g.city}: fair price is about ₹${g.fair} per ${g.unit}, from ${g.n} ${g.n === 1 ? "report" : "reports"} by people who paid. Check before you pay.`,
    alternates: { canonical: `/${decode(city)}/${decode(item)}` },
  };
}

export default async function ItemPage({ params }: P) {
  const { city, item } = await params;
  const gs = await itemGroups(decode(city), decode(item));
  if (!gs.length) notFound();
  const reports = await recentReports(decode(city), decode(item));
  const g0 = gs[0];
  const addLink = `/?${new URLSearchParams({ p_item: g0.item, p_city: g0.city, p_area: g0.area, p_unit: g0.unit, p_cat: g0.category })}#add`;
  return (
    <>
      <header className="band hero">
        <div className="wrap">
          <h1>{heading(gs)} today</h1>
          <p className="lead">The fair price is the median of what people actually paid, so you know when to bargain.</p>
        </div>
      </header>
      <main className="band">
        <div className="wrap">
          <div className="board">{gs.map((g) => <PriceCard key={g.area_slug + g.unit} g={g} />)}</div>
          <div className="reports tbl">
            <h2>Every report</h2>
            <table>
              <thead><tr><th>Date</th><th>Where</th><th>Paid</th></tr></thead>
              <tbody>
                {reports.map((r, i) => (
                  <tr key={i}><td>{dateIN(r.paid_on)}</td><td>{r.area}{r.sample && <span className="chip">sample</span>}</td><td>{inr(r.price)} per {r.unit}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ marginTop: 28 }}>
            <Link href={`/${gs[0].city_slug}`}>All prices in {gs[0].city}</Link> · <Link href={addLink}>Add what you paid →</Link>
          </p>
        </div>
      </main>
    </>
  );
}
