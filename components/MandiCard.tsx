import Link from "next/link";
import type { Mandi } from "@/lib/data";
import { inr, ago } from "@/lib/format";

// Official wholesale rate (data.gov.in). Shop prices are usually higher, so it is labelled as such.
export default function MandiCard({ m }: { m: Mandi }) {
  const pos = m.hi > m.lo ? ((m.fair - m.lo) / (m.hi - m.lo)) * 100 : 50;
  return (
    <article className="tag">
      <h3><Link href={`/${m.city_slug}/${m.commodity_slug}`}>{m.commodity}</Link><span className="chip">mandi rate</span></h3>
      <p className="where">{m.market}, {m.city}</p>
      <p className="fair">Wholesale price</p>
      <div className="price">{inr(m.fair)}<small>per kg</small></div>
      <div className="strip" aria-hidden="true"><i style={{ left: `${pos.toFixed(1)}%` }} /></div>
      <div className="ends"><span>Low {inr(m.lo)}</span><span>High {inr(m.hi)}</span></div>
      <div className="meta">Government mandi data · {ago(m.arrival_date)}. Shop prices are usually higher.</div>
    </article>
  );
}
