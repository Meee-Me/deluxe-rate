import type { Metadata } from "next";
import { isAdmin, service } from "@/lib/supabase";
import { inr } from "@/lib/format";
import { approve, sendLink, setHidden, signOut } from "./actions";

export const metadata: Metadata = { title: "Admin | Deluxe Rate", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Admin({ searchParams }: { searchParams: Promise<{ sent?: string }> }) {
  if (!(await isAdmin())) {
    const { sent } = await searchParams;
    return (
      <main className="band"><div className="wrap">
        <h1>Admin</h1>
        <form action={sendLink}>
          <label>Owner email<input name="email" type="email" required autoComplete="email" /></label>
          <div><button className="pink" type="submit">Email me a sign-in link</button></div>
          {sent && <p className="msg ok">If that is the owner email, a link is on its way.</p>}
        </form>
      </div></main>
    );
  }

  // Newest 200, flagged first so reviews don't get buried. shortcut: no paging; add it past a few hundred reports a day.
  const { data: rows, error } = await service().from("prices")
    .select("id,item,price,unit,city,area,paid_on,created_at,hidden,flagged,sample")
    .order("flagged", { ascending: false }).order("created_at", { ascending: false }).limit(200);
  if (error) throw error;

  return (
    <main className="band"><div className="wrap">
      <h1>Admin</h1>
      <form action={signOut}><button type="submit">Sign out</button></form>
      <div className="admin" style={{ marginTop: 20 }}>
        <table>
          <thead><tr><th>Item</th><th>Price</th><th>Where</th><th>Paid</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {rows!.map((r) => (
              <tr key={r.id}>
                <td>{r.item}</td>
                <td>{inr(r.price)} / {r.unit}</td>
                <td>{r.area}, {r.city}</td>
                <td>{r.paid_on}</td>
                <td>
                  {r.hidden && <span className="chip">hidden</span>}
                  {r.flagged && <span className="chip">flagged</span>}
                  {r.sample && <span className="chip">sample</span>}
                </td>
                <td>
                  {r.flagged && <form action={approve}><input type="hidden" name="id" value={r.id} /><button type="submit">Approve</button></form>}{" "}
                  <form action={setHidden}>
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="hidden" value={r.hidden ? "0" : "1"} />
                    <button type="submit">{r.hidden ? "Unhide" : "Hide"}</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div></main>
  );
}
