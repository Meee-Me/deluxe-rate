"use client";
import { useRef } from "react";
import { useRouter } from "next/navigation";
import { CATS } from "@/lib/constants";

type Props = { cities: { city_slug: string; city: string }[]; q: string; city: string; cat: string };

// Filters live in the URL so the server renders the board (and the page is shareable).
export default function Filters({ cities, q, city, cat }: Props) {
  const router = useRouter();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const set = (k: string, v: string) => {
    const p = new URLSearchParams(window.location.search);
    if (v) p.set(k, v); else p.delete(k);
    router.replace(p.size ? `/?${p}` : "/", { scroll: false });
  };
  return (
    <div className="search" role="search">
      <input type="search" defaultValue={q} placeholder="Search: tomato, auto to station, haircut…" aria-label="Search item or area" autoComplete="off"
        onChange={(e) => { clearTimeout(timer.current); const v = e.target.value; timer.current = setTimeout(() => set("q", v.trim()), 300); }} />
      <select aria-label="City" defaultValue={city} onChange={(e) => set("city", e.target.value)}>
        <option value="">All cities</option>
        {cities.map((c) => <option key={c.city_slug} value={c.city_slug}>{c.city}</option>)}
      </select>
      <select aria-label="Category" defaultValue={cat} onChange={(e) => set("cat", e.target.value)}>
        <option value="">All types</option>
        {CATS.map((c) => <option key={c}>{c}</option>)}
      </select>
    </div>
  );
}
