import Link from "next/link";
import type { Group } from "@/lib/data";
import { inr, ago } from "@/lib/format";

export default function PriceCard({ g }: { g: Group }) {
  const pos = g.hi > g.lo ? ((g.fair - g.lo) / (g.hi - g.lo)) * 100 : 50;
  return (
    <article className="tag">
      <h3>
        <Link href={`/${g.city_slug}/${g.item_slug}`}>{g.item}</Link>
        {g.sample && <span className="chip">sample</span>}
      </h3>
      <p className="where">{g.area}, {g.city}</p>
      <p className="fair">Fair price</p>
      <div className="price">{inr(g.fair)}<small>per {g.unit}</small></div>
      <div className="strip" aria-hidden="true"><i style={{ left: `${pos.toFixed(1)}%` }} /></div>
      <div className="ends"><span>Low {inr(g.lo)}</span><span>High {inr(g.hi)}</span></div>
      <div className="meta">{g.n} {g.n === 1 ? "report" : "reports"} · last {ago(g.last_paid)}</div>
    </article>
  );
}
