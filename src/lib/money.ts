// All amounts in the app are integers in cents. Convert only at the edges:
// when reading user input and when displaying a value.

export const CURRENCY = "BRL";

const formatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: CURRENCY,
});

export function formatCents(cents: number): string {
  return formatter.format(cents / 100);
}

/**
 * Parses what a person types in an amount field ("12", "12.5", "12,50") into cents.
 * Returns null when the text is not a valid positive amount.
 */
export function parseAmountToCents(input: string): number | null {
  const normalized = input.trim().replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
    return null;
  }

  const [whole, fraction = ""] = normalized.split(".");
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  return cents > 0 ? cents : null;
}
