import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

const noSession = { auth: { persistSession: false, autoRefreshToken: false } };
const need = (k: string) => {
  const v = process.env[k];
  if (!v) throw new Error(`Missing env var ${k}`);
  return v;
};

// Public, read-only (RLS). Safe for any server component.
export const anon = () => createClient(need("NEXT_PUBLIC_SUPABASE_URL"), need("NEXT_PUBLIC_SUPABASE_ANON_KEY"), noSession);

// Bypasses RLS. Only import this from server actions / admin code, never from client components.
export const service = () => createClient(need("NEXT_PUBLIC_SUPABASE_URL"), need("SUPABASE_SERVICE_ROLE_KEY"), noSession);

// Cookie-based session for the admin login.
export async function authClient() {
  const jar = await cookies();
  return createServerClient(need("NEXT_PUBLIC_SUPABASE_URL"), need("NEXT_PUBLIC_SUPABASE_ANON_KEY"), {
    cookies: {
      getAll: () => jar.getAll(),
      // Server components can't set cookies; actions and route handlers can. shortcut: no token-refresh proxy, so the admin signs in again after ~1h.
      setAll: (list) => { try { list.forEach(({ name, value, options }) => jar.set(name, value, options)); } catch {} },
    },
  });
}

export async function isAdmin() {
  const { data } = await (await authClient()).auth.getUser();
  const mine = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return !!mine && data.user?.email?.toLowerCase() === mine;
}
