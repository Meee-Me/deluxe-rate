import { cache } from "react";
import { anon } from "./supabase.ts";

export type Group = {
  city_slug: string; item_slug: string; area_slug: string; unit: string;
  item: string; city: string; area: string; category: string;
  fair: number; lo: number; hi: number; n: number; last_paid: string; sample: boolean;
};
export type City = { city_slug: string; city: string; n: number };

const ok = <T,>(r: { data: T | null; error: unknown }) => {
  if (r.error) throw r.error;
  return r.data as T;
};

export const board = cache(async (q: string, city: string, cat: string) =>
  ok<Group[]>(await anon().rpc("rate_board", { q: q.slice(0, 80), p_city: city, p_cat: cat, lim: 60 })));

export const cities = cache(async () =>
  ok<City[]>(await anon().from("price_cities").select("city_slug,city,n").order("city")));

const byReports = <T extends { order: Function }>(s: T) => s.order("n", { ascending: false }).order("last_paid", { ascending: false });

export const cityGroups = cache(async (citySlug: string) =>
  ok<Group[]>(await byReports(anon().from("price_groups").select("*").eq("city_slug", citySlug)).limit(200)));

export const itemGroups = cache(async (citySlug: string, itemSlug: string) =>
  ok<Group[]>(await byReports(anon().from("price_groups").select("*").eq("city_slug", citySlug).eq("item_slug", itemSlug)).limit(100)));

// shortcut: one page of 10k groups; a sitemap index is needed beyond the 50,000 URL limit.
export const sitemapRows = async () =>
  ok<Pick<Group, "city_slug" | "item_slug">[]>(await anon().from("price_groups").select("city_slug,item_slug").limit(10000));

export type Report = { paid_on: string; area: string; price: number; unit: string; sample: boolean };
export const recentReports = cache(async (citySlug: string, itemSlug: string) =>
  ok<Report[]>(await anon().from("prices").select("paid_on,area,price,unit,sample")
    .eq("city_slug", citySlug).eq("item_slug", itemSlug).eq("flagged", false)
    .order("paid_on", { ascending: false }).order("created_at", { ascending: false }).limit(50)));

export type Mandi = {
  city_slug: string; city: string; commodity_slug: string; commodity: string;
  market_slug: string; market: string; arrival_date: string; lo: number; hi: number; fair: number;
};
export const mandiBoard = cache(async (q: string, city: string, lim: number) =>
  ok<Mandi[]>(await anon().rpc("mandi_board", { q: q.slice(0, 80), p_city: city, lim })));
export const mandiForCity = cache(async (citySlug: string) => mandiBoard("", citySlug, 200));
export const mandiForItem = cache(async (citySlug: string, itemSlug: string) =>
  ok<Mandi[]>(await anon().from("mandi_latest").select("*").eq("city_slug", citySlug).eq("commodity_slug", itemSlug).order("market")));
export const mandiSitemapRows = async () =>
  ok<{ city_slug: string; commodity_slug: string }[]>(await anon().from("mandi_latest").select("city_slug,commodity_slug").limit(10000));
