"use server";
import { revalidatePath } from "next/cache";
import { isAdminToken } from "@/lib/deluxe";
import { service } from "@/lib/supabase";

// Admin = the one Deluxe Main account whose id is ADMIN_DELUXE_ID. Every call re-checks the token:
// a server action is a public endpoint.
export async function adminList(token: string) {
  const { me, ok } = await isAdminToken(token);
  if (!me) return { status: "signed-out" as const };
  if (!ok) return { status: "forbidden" as const, me };
  // Flagged first so reviews don't get buried. shortcut: newest 200 only, no paging; add it past a few hundred reports a day.
  const { data, error } = await service().from("prices")
    .select("id,item,price,unit,city,area,paid_on,hidden,flagged,sample")
    .order("flagged", { ascending: false }).order("created_at", { ascending: false }).limit(200);
  if (error) throw error;
  return { status: "ok" as const, rows: data };
}

export async function adminSet(token: string, id: string, action: "hide" | "unhide" | "approve") {
  if (!(await isAdminToken(token)).ok) throw new Error("forbidden");
  const patch = action === "approve" ? { flagged: false } : { hidden: action === "hide" };
  const { error } = await service().from("prices").update(patch).eq("id", String(id));
  if (error) throw error;
  revalidatePath("/", "layout");
}
