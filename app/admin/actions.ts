"use server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { authClient, isAdmin, service } from "@/lib/supabase";
import { siteUrl } from "@/lib/format";

// Magic-link login. Only the owner's email is ever mailed; the reply looks the same either way.
export async function sendLink(fd: FormData) {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  if (email && email === process.env.ADMIN_EMAIL?.trim().toLowerCase()) {
    const origin = (await headers()).get("origin") || siteUrl();
    await (await authClient()).auth.signInWithOtp({ email, options: { emailRedirectTo: `${origin}/admin/callback` } });
  }
  redirect("/admin?sent=1");
}

export async function signOut() {
  await (await authClient()).auth.signOut();
  redirect("/admin");
}

// Every mutation re-checks the session: a server action is a public endpoint.
async function update(fd: FormData, patch: { hidden?: boolean; flagged?: boolean }) {
  if (!(await isAdmin())) throw new Error("forbidden");
  const { error } = await service().from("prices").update(patch).eq("id", String(fd.get("id")));
  if (error) throw error;
  revalidatePath("/", "layout");
}
export const setHidden = async (fd: FormData) => update(fd, { hidden: fd.get("hidden") === "1" });
export const approve = async (fd: FormData) => update(fd, { flagged: false });
