import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { itemGroups } from "@/lib/data";
import { decode } from "@/lib/format";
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
          <p style={{ marginTop: 28 }}>
            <Link href={`/${gs[0].city_slug}`}>All prices in {gs[0].city}</Link> · <Link href="/#add">Add what you paid →</Link>
          </p>
        </div>
      </main>
    </>
  );
}
