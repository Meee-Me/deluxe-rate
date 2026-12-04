import type { MetadataRoute } from "next";
import { sitemapRows, mandiSitemapRows } from "@/lib/data";
import { siteUrl } from "@/lib/format";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const out: MetadataRoute.Sitemap = [{ url: base, changeFrequency: "daily", priority: 1 }];
  try {
    const rows = [...(await sitemapRows()), ...(await mandiSitemapRows()).map((r) => ({ city_slug: r.city_slug, item_slug: r.commodity_slug }))];
    const cities = new Set(rows.map((r) => r.city_slug));
    const items = new Set(rows.map((r) => `${r.city_slug}/${r.item_slug}`));
    for (const c of cities) out.push({ url: `${base}/${encodeURI(c)}`, changeFrequency: "daily", priority: 0.8 });
    for (const i of items) out.push({ url: `${base}/${encodeURI(i)}`, changeFrequency: "daily", priority: 0.6 });
  } catch (e) {
    console.error("sitemap: could not load groups", e); // still serve the home page entry
  }
  return out;
}
