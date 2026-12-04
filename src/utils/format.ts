/** A whole number in the user's locale: 11206 -> "11,206". */
export function formatCount(value: number, locale?: string): string {
  return new Intl.NumberFormat(locale).format(value);
}

/** Money short enough for a KPI card: "$9,876.50", "$12.5K". Put the full value in the card's `fullValue`. */
export function formatCompactMoney(value: number, symbol: string, locale?: string): string {
  if (Math.abs(value) < 10_000)
    return symbol + new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
  return symbol + new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

/**
 * Columns for `count` KPI cards in a container `width` px wide, so the last row is never one card alone (the Admin's rule):
 * every card in one row from 1,100 px, 3 x 2 from 700 px, 2 x 3 below; 4 cards are 2 x 2, 5 are 3 + 2, up to 3 stay in one row.
 */
export function kpiColumns(count: number, width: number): number {
  if (count <= 3) return Math.max(1, count);
  if (width >= 1100) return Math.min(count, 6);
  if (count === 4) return 2;
  if (count === 5) return 3;
  return width >= 700 ? 3 : 2;
}
