"use client";
import { useEffect, useState } from "react";
import { myPrices } from "@/app/actions";
import { inr, dateIN } from "@/lib/format";

type Row = Awaited<ReturnType<typeof myPrices>>[number];

export default function MyPrices({ token, bump }: { token: string; bump: unknown }) {
  const [rows, setRows] = useState<Row[]>([]);
  useEffect(() => { if (token) myPrices(token).then(setRows); else setRows([]); }, [token, bump]);
  if (!rows.length) return null;
  return (
    <section style={{ marginTop: 28, maxWidth: 620 }}>
      <h3>Your prices</h3>
      <ul className="mine">
        {rows.map((r) => (
          <li key={r.id}>
            <span><strong>{r.item}</strong> {inr(r.price)} per {r.unit} · {r.area}, {r.city}</span>
            <span className="hint">{dateIN(r.paid_on)} · {r.hidden ? "hidden" : r.flagged ? "being checked" : "on the board"}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
