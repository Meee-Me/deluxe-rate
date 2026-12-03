// Server side of "Sign in with Deluxe Main": ask Main whose token this is.
const MAIN = process.env.DELUXE_MAIN_URL || "https://deluxe-main.vercel.app";

export type DeluxeUser = { id: string; name: string; handle: string };

// Returns the account only for a live token that Main issued to *this* site (app "rate").
export async function deluxeUser(token: unknown): Promise<DeluxeUser | null> {
  if (typeof token !== "string" || !token || token.length > 500) return null;
  try {
    const r = await fetch(`${MAIN}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    if (!r.ok) return null;
    const j = await r.json();
    return j.app === "rate" && j.user?.id ? j.user : null;
  } catch {
    return null;
  }
}

export async function isAdminToken(token: unknown) {
  const me = await deluxeUser(token);
  const admin = process.env.ADMIN_DELUXE_ID?.trim();
  return { me, ok: !!me && !!admin && me.id === admin };
}
