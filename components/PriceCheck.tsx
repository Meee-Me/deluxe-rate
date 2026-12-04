"use client";
import { useState } from "react";
import { inr } from "@/lib/format";

export type Ref = { label: string; fair: number; unit: string; wholesale: boolean };

// Compares the price seen on a store with the fair price we hold.
export default function PriceCheck({ refs }: { refs: Ref[] }) {
  const [i, setI] = useState(0);
  const [price, setPrice] = useState("");
  const [qty, setQty] = useState("1");
  const r = refs[i];
  const per = Number(price) / Number(qty);
  const ratio = per / r.fair;
  const ok = per > 0 && isFinite(per);
  // shortcut: fixed 1.1x / 1.4x cut-offs; tune once there are real online-vs-local comparisons.
  const verdict = !ok ? "" : r.wholesale ? `That is ${ratio.toFixed(1)}x the wholesale mandi rate. Online and shop prices are normally higher than wholesale.`
    : ratio <= 1.1 ? "Good deal: at or near the fair price." : ratio <= 1.4 ? "A bit high. Check another store." : "Expensive. Compare another store before you pay.";
  return (
    <form onSubmit={(e) => e.preventDefault()} noValidate>
      <label>Compare with
        <select value={i} onChange={(e) => setI(Number(e.target.value))}>
          {refs.map((x, k) => <option key={k} value={k}>{x.label}: {inr(x.fair)} per {x.unit}</option>)}
        </select>
      </label>
      <div className="row">
        <label>Price on the store (₹)<input type="number" inputMode="decimal" min="0" step="any" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="120" /></label>
        <label>How many {r.unit}?<input type="number" inputMode="decimal" min="0" step="any" value={qty} onChange={(e) => setQty(e.target.value)} /></label>
      </div>
      <p className="msg" aria-live="polite">{ok ? `${inr(per)} per ${r.unit}. ${verdict}` : ""}</p>
    </form>
  );
}
