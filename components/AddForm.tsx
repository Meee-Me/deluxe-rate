"use client";
import { useActionState, useEffect, useState } from "react";
import Script from "next/script";
import { addPrice, type FormState } from "@/app/actions";
import { CATS, UNITS, MAX } from "@/lib/constants";
import { validate } from "@/lib/validate";
import { todayIST } from "@/lib/format";
import { useDeluxe } from "@/lib/deluxe-client";
import MyPrices from "./MyPrices";

const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

type Defaults = Partial<Record<"item" | "category" | "unit" | "city" | "area", string>>;

export default function AddForm({ cities, defaults = {} }: { cities: string[]; defaults?: Defaults }) {
  const { user, token } = useDeluxe();
  const [state, action, pending] = useActionState<FormState, FormData>(addPrice, { ok: false, message: "" });
  const [clientErr, setClientErr] = useState("");
  const v: Record<string, string | undefined> = state.values ?? defaults;
  const today = todayIST();

  // A Turnstile token works once; get a fresh one after each submit.
  useEffect(() => { (window as any).turnstile?.reset(); }, [state]);

  return (
    <>
    <form
      action={action}
      noValidate
      onSubmit={(e) => {
        const r = validate(Object.fromEntries(new FormData(e.currentTarget)), todayIST());
        setClientErr(r.ok ? "" : r.error);
        if (!r.ok) e.preventDefault();
      }}
    >
      <input type="hidden" name="deluxe_token" value={token} />
      <p className="hint" style={{ margin: 0 }}>{user ? `Posting as ${user.name}. Your prices are saved to your Deluxe account.` : "Sign in with Deluxe Main (top right) to keep a list of your prices, or post as a guest."}</p>
      <label>What did you buy or pay for?
        <input name="item" required maxLength={MAX.item} placeholder="e.g. Tomatoes, Auto ride, Haircut" defaultValue={v.item} />
      </label>
      <div className="row">
        <label>Type
          <select name="category" required defaultValue={v.category}>{CATS.map((c) => <option key={c}>{c}</option>)}</select>
        </label>
        <label>Price in ₹
          <input name="price" type="number" inputMode="decimal" min="0.01" max={MAX.price - 1} step="any" required placeholder="40" defaultValue={v.price} />
        </label>
      </div>
      <div className="row">
        <label>Per
          <select name="unit" required defaultValue={v.unit}>{UNITS.map((u) => <option key={u} value={u}>per {u}</option>)}</select>
        </label>
        <label>Date
          <input name="date" type="date" required max={today} defaultValue={v.date || today} />
        </label>
      </div>
      <div className="row">
        <label>City
          <input name="city" required maxLength={MAX.city} placeholder="e.g. Bengaluru" list="cities" defaultValue={v.city} />
        </label>
        <label>Area or route <span className="hint">e.g. Indiranagar, or Station → MG Road</span>
          <input name="area" required maxLength={MAX.area} placeholder="Indiranagar" defaultValue={v.area} />
        </label>
      </div>
      <datalist id="cities">{cities.map((c) => <option key={c} value={c} />)}</datalist>
      {siteKey && (
        <>
          <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="afterInteractive" />
          <div className="cf-turnstile" data-sitekey={siteKey} />
        </>
      )}
      <p className={`msg ${clientErr || (state.message && !state.ok) ? "err" : state.ok ? "ok" : ""}`} aria-live="polite">
        {pending ? "Saving…" : clientErr || state.message}
      </p>
      <div><button className="pink" type="submit" disabled={pending}>Add my price</button></div>
    </form>
    <MyPrices token={token} bump={state} />
    </>
  );
}
