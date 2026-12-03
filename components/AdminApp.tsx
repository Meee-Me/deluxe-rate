"use client";
import { useCallback, useEffect, useState } from "react";
import { useDeluxe } from "@/lib/deluxe-client";
import { adminList, adminSet } from "@/app/admin/actions";
import { inr, dateIN } from "@/lib/format";

type Res = Awaited<ReturnType<typeof adminList>>;

export default function AdminApp() {
  const { token, ready } = useDeluxe();
  const [res, setRes] = useState<Res | null>(null);
  const load = useCallback(() => (token ? adminList(token).then(setRes) : setRes({ status: "signed-out" })), [token]);
  useEffect(() => { if (ready) load(); }, [ready, load]);

  if (!ready || !res) return <p className="status">Loading…</p>;
  if (res.status === "signed-out")
    return <><p>Sign in with your Deluxe account to continue.</p><button className="pink" onClick={() => (window as any).Deluxe?.signIn()}>Sign in with Deluxe Main</button></>;
  if (res.status === "forbidden")
    return (
      <p>
        You&apos;re signed in as <strong>{res.me.name}</strong>, but this isn&apos;t the admin account. To make it the admin, set
        <code> ADMIN_DELUXE_ID={res.me.id} </code> in the site&apos;s environment variables and redeploy.
      </p>
    );
  const act = (id: string, a: "hide" | "unhide" | "approve") => adminSet(token, id, a).then(load);
  return (
    <div className="tbl">
      <table>
        <thead><tr><th>Item</th><th>Price</th><th>Where</th><th>Paid</th><th>Status</th><th></th></tr></thead>
        <tbody>
          {res.rows.map((r) => (
            <tr key={r.id}>
              <td>{r.item}</td>
              <td>{inr(r.price)} / {r.unit}</td>
              <td>{r.area}, {r.city}</td>
              <td>{dateIN(r.paid_on)}</td>
              <td>{r.hidden && <span className="chip">hidden</span>}{r.flagged && <span className="chip">flagged</span>}{r.sample && <span className="chip">sample</span>}</td>
              <td>
                {r.flagged && <button onClick={() => act(r.id, "approve")}>Approve</button>}{" "}
                <button onClick={() => act(r.id, r.hidden ? "unhide" : "hide")}>{r.hidden ? "Unhide" : "Hide"}</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
