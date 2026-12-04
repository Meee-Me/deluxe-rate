import test from "node:test";
import assert from "node:assert/strict";
import { validate } from "../lib/validate.ts";
import { isOutlier } from "../lib/outlier.ts";
import { slugify, inr, ago, todayIST, siteUrl } from "../lib/format.ts";

const good = { item: " Tomato ", category: "Groceries", price: "40", unit: "kg", date: "2026-01-01", city: "Bengaluru", area: "Indiranagar" };

test("validate accepts a good price and normalises text", () => {
  const r = validate(good, "2026-01-02");
  assert.ok(r.ok && r.data.item === "Tomato" && r.data.price === 40);
});

test("validate rejects bad input", () => {
  for (const bad of [
    { ...good, price: "0" }, { ...good, price: "10000000" }, { ...good, price: "abc" },
    { ...good, date: "2026-01-03" }, { ...good, item: "x".repeat(61) }, { ...good, city: "???" },
    { ...good, city: "Admin" }, { ...good, unit: "tonne" }, { ...good, category: "Nope" }, { ...good, area: " " },
  ]) assert.equal(validate(bad, "2026-01-02").ok, false, JSON.stringify(bad));
});

test("outliers: 5x / 0.2x of the median, only with enough reports", () => {
  assert.equal(isOutlier(201, 40, 5), true);
  assert.equal(isOutlier(7, 40, 5), true);
  assert.equal(isOutlier(200, 40, 5), false);
  assert.equal(isOutlier(8, 40, 5), false);
  assert.equal(isOutlier(500, 40, 2), false);
});

test("slugify keeps Indic scripts and strips punctuation", () => {
  assert.equal(slugify("  Auto  to MG Road! "), "auto-to-mg-road");
  assert.equal(slugify("आलू"), "आलू");
  assert.equal(slugify("???"), "");
});

test("formatting", () => {
  assert.equal(inr(1234567), "₹12,34,567");
  assert.equal(inr(32.5), "₹32.5");
  assert.equal(ago(todayIST()), "today");
});

test("siteUrl accepts a bare host or a full URL", () => {
  for (const [env, want] of [["deluxe-rate.vercel.app", "https://deluxe-rate.vercel.app"], ["https://a.in/", "https://a.in"], ["localhost:3000", "http://localhost:3000"]]) {
    process.env.NEXT_PUBLIC_SITE_URL = env;
    assert.equal(siteUrl(), want);
  }
});

test("mandi: quintal prices become per-kg, dates become ISO, junk is dropped", async () => {
  const { parseMandi } = await import("../lib/mandi.ts");
  const row = parseMandi({ Commodity: "Potato", Market: "Yeshwantpur", Variety: "Local", Arrival_Date: "04/12/2026", Min_Price: "1800", Max_Price: "2600", Modal_Price: "2200" }, "Bengaluru");
  assert.deepEqual([row?.modal_kg, row?.min_kg, row?.arrival_date, row?.commodity_slug], [22, 18, "2026-12-04", "potato"]);
  assert.equal(parseMandi({ commodity: "Potato", market: "X", arrival_date: "2026-12-04", min_price: "1", max_price: "1", modal_price: "1" }, "Pune"), null);
  assert.equal(parseMandi({ commodity: "Potato", market: "X", arrival_date: "04/12/2026", min_price: "0", max_price: "5", modal_price: "3" }, "Pune"), null);
});

test("online offers: trusted stores only, cheapest first, https links only", async () => {
  const { parseOffers } = await import("../lib/offers.ts");
  const offers = parseOffers({ shopping_results: [
    { source: "Flipkart", title: "Rice 5kg", extracted_price: 400, link: "https://flipkart.com/a" },
    { source: "Sketchy Shop", title: "Rice 5kg", extracted_price: 50, link: "https://sketchy.example/a" },
    { source: "Amazon.in", title: "Rice 5kg", extracted_price: 350, link: "https://amazon.in/b" },
    { source: "BigBasket", title: "Rice 5kg", extracted_price: 300, link: "javascript:alert(1)" },
    { source: "Amazon.in", title: "Rice 5kg", extracted_price: 350, link: "https://amazon.in/b", thumbnail: "https://img.example/a.jpg" },
    { source: "Zepto", title: "Rice 1kg", extracted_price: 90, link: "https://zepto.com/c", thumbnail: "javascript:alert(1)" },
  ] });
  assert.deepEqual(offers.map((o) => o.store), ["Zepto", "Amazon.in", "Flipkart"], "cheapest first, duplicates and bad links dropped");
  assert.equal(offers[0].thumbnail, "", "non-https photo dropped");
});

test("best pick skips cheap offers nobody has reviewed", async () => {
  const { bestPick } = await import("../lib/offers.ts");
  const o = (price: number, rating: number | null, reviews: number | null) => ({ store: "S", title: "t", price, link: "https://x", rating, reviews, thumbnail: "" });
  assert.equal(bestPick([o(100, null, null), o(120, 3.5, 900), o(150, 4.3, 800), o(160, 4.8, 9000)])?.price, 150);
  assert.equal(bestPick([o(100, 4.9, 3), o(110, null, null)]), null);
});
