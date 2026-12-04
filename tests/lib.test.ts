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
