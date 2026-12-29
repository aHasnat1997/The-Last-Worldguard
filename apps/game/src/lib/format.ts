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
