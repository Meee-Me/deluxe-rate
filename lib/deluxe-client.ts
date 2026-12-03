"use client";
import { useEffect, useState } from "react";
import type { DeluxeUser } from "./deluxe";

// deluxe.js loads from Deluxe Main after the page; wait for it (give up after 15s).
export function whenDeluxe(cb: (d: any) => void) {
  let n = 0;
  const t = setInterval(() => {
    const d = (window as any).Deluxe;
    if (d?.ready) { clearInterval(t); cb(d); }
    else if (++n > 150) { clearInterval(t); cb(null); }
  }, 100);
  return () => clearInterval(t);
}

export function useDeluxe() {
  const [user, setUser] = useState<DeluxeUser | null>(null);
  const [token, setToken] = useState("");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let off: (() => void) | undefined;
    const stop = whenDeluxe((d) => {
      if (!d) return setReady(true);
      const sync = () => { setUser(d.user()); setToken(d.token() ?? ""); };
      d.ready.then(() => { sync(); setReady(true); off = d.onChange(sync); });
    });
    return () => { stop(); off?.(); };
  }, []);
  return { user, token, ready };
}
