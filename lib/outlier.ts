// A new price is an outlier if it is above 5x or below 0.2x the group's fair price.
// shortcut: needs 3+ existing reports, or the 2nd report of any group would be flagged; tune MIN_REPORTS if too lax.
export const MIN_REPORTS = 3;
export const isOutlier = (price: number, fair: number, n: number) =>
  n >= MIN_REPORTS && (price > 5 * fair || price < 0.2 * fair);
