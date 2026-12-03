export const CATS = ["Vegetables & fruit", "Groceries", "Transport", "Services", "Food & tea", "Rent"] as const;
export const UNITS = ["kg", "piece", "dozen", "litre", "trip", "visit", "plate", "month"] as const;
export const MAX = { item: 60, city: 40, area: 60, price: 1e7 };
export const RATE_LIMIT_PER_HOUR = 10;
// City slugs that would collide with real routes.
export const RESERVED_SLUGS = ["admin", "api"];
