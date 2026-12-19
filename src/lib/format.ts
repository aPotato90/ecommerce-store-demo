const currency = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" });

/** Formats integer kobo as Nigerian naira, e.g. 1_850_000 -> "₦18,500.00". */
export function formatPrice(kobo: number): string {
  return currency.format(kobo / 100);
}

export function pluralize(count: number, singular: string, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}

const wholeNaira = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

/**
 * Catalogue prices: whole naira without ".00" ("₦54,000"). Falls back to `formatPrice` when
 * there are kobo, so no amount is ever rounded for display. Cart and checkout keep kobo.
 */
export function formatShelfPrice(kobo: number): string {
  return kobo % 100 === 0 ? wholeNaira.format(kobo / 100) : formatPrice(kobo);
}
