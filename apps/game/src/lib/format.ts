const amountFormat = new Intl.NumberFormat("en-US");

/**
 * Formats a quantity with thousands separators.
 *
 * @param amount - The quantity to format.
 * @returns Text such as "2,450".
 */
export function formatAmount(amount: number): string {
  return amountFormat.format(amount);
}

const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });

/**
 * Formats a day.
 *
 * @param date - An ISO date.
 * @returns Text such as "Dec 31, 2026".
 */
export function formatDate(date: string): string {
  return dateFormat.format(new Date(date));
}
