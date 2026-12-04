"use client";
import { useRef, useState } from "react";
import { inr } from "@/lib/format";
import type { Offer } from "@/lib/offers";

const stars = (o: Offer) => (o.rating ? `★ ${o.rating} · ${(o.reviews ?? 0).toLocaleString("en-IN")} reviews` : "no reviews yet");

// Photo cards (images load as you scroll). Tap one to see its options.
export default function OfferGrid({ offers, bestIndex }: { offers: Offer[]; bestIndex: number }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const [i, setI] = useState(0);
  const o = offers[i];
  return (
    <>
      <div className="board">
        {offers.map((x, k) => (
          <button type="button" className="offer" key={k} onClick={() => { setI(k); dlg.current?.showModal(); }}>
            {x.thumbnail ? <img src={x.thumbnail} alt={x.title} loading="lazy" referrerPolicy="no-referrer" /> : <span className="noimg">No photo</span>}
            <span>{k === 0 && <span className="chip">Cheapest</span>}{k === bestIndex && <span className="chip">Best pick</span>}</span>
            <strong className="price">{inr(x.price)}</strong>
            <span>{x.store}</span>
            <span className="t">{x.title}</span>
          </button>
        ))}
      </div>
      <dialog ref={dlg} className="sheet" onClick={(e) => { if (e.target === dlg.current) dlg.current?.close(); }}>
        {o && (
          <div>
            {o.thumbnail && <img src={o.thumbnail} alt={o.title} referrerPolicy="no-referrer" />}
            <h3>{o.title}</h3>
            <p className="price">{inr(o.price)}</p>
            <p className="meta">{o.store} · {stars(o)}</p>
            <a className="btn pink" href={o.link} target="_blank" rel="noopener noreferrer nofollow">Open on {o.store}</a>{" "}
            <button type="button" onClick={() => dlg.current?.close()}>Close</button>
            {offers.length > 1 && (
              <>
                <h4>Other options</h4>
                <ul className="mine">
                  {offers.filter((_, k) => k !== i).slice(0, 5).map((x, k) => (
                    <li key={k}><a href={x.link} target="_blank" rel="noopener noreferrer nofollow">{x.store}: {inr(x.price)}</a><span className="hint">{x.title}</span></li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
