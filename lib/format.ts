export const norm = (s: unknown) => String(s ?? "").trim().replace(/\s+/g, " ");

// Group key. Keeps letters/marks/digits of any script so Hindi etc. don't collapse to "".
export const slugify = (s: string) =>
  norm(s).normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "");

export const inr = (n: number) =>
  "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: n < 100 ? 2 : 0 });

// Today's date in India (UTC+5:30) as YYYY-MM-DD; same on server and client.
export const todayIST = () => new Date(Date.now() + 19800000).toISOString().slice(0, 10);

export function ago(ds: string) {
  const days = Math.round((Date.parse(todayIST()) - Date.parse(ds)) / 864e5);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 31) return `${days} days ago`;
  return dateIN(ds);
}

// URL params arrive percent-encoded for non-ASCII slugs.
export function decode(s: string) {
  try { return decodeURIComponent(s); } catch { return s; }
}

// Tolerates a missing "https://" or trailing slash in the env var.
export const siteUrl = () => {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || "localhost:3000";
  return (/^https?:\/\//.test(raw) ? raw : `${raw.startsWith("localhost") ? "http" : "https"}://${raw}`).replace(/\/+$/, "");
};

export const dateIN = (ds: string) =>
  new Date(ds + "T00:00:00Z").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
