import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cityGroups } from "@/lib/data";
import { decode } from "@/lib/format";
import PriceCard from "@/components/PriceCard";

export const revalidate = 300;
type P = { params: Promise<{ city: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const slug = decode((await params).city);
  const gs = await cityGroups(slug);
  if (!gs.length) return {};
  const city = gs[0].city;
  return {
    title: `Fair prices in ${city} today | Deluxe Rate`,
    description: `What people actually paid in ${city} today: ${gs.slice(0, 4).map((g) => g.item).join(", ")} and more. Check the fair price before you pay.`,
    alternates: { canonical: `/${slug}` },
  };
}

export default async function CityPage({ params }: P) {
  const slug = decode((await params).city);
  const gs = await cityGroups(slug);
  if (!gs.length) notFound();
  return (
    <>
      <header className="band hero">
        <div className="wrap">
          <h1>Fair prices in {gs[0].city}</h1>
          <p className="lead">What people near you actually paid. The big number is the median, so one wild quote can&apos;t skew it.</p>
        </div>
      </header>
      <main className="band">
        <div className="wrap">
          <div className="board">{gs.map((g) => <PriceCard key={g.item_slug + g.area_slug + g.unit} g={g} />)}</div>
          <p style={{ marginTop: 28 }}><Link href="/#add">Paid for something in {gs[0].city}? Add your price →</Link></p>
        </div>
      </main>
    </>
  );
}
