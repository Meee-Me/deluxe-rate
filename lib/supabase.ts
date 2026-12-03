import { createClient } from "@supabase/supabase-js";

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
