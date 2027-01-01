/**
 * Reads which page of a list the address asks for.
 *
 * @param params - The parameters of the address.
 * @returns The number of the page. The first is 1.
 */
export function readPage(params: URLSearchParams): number {
  const page = Number(params.get("page"));
  return Number.isInteger(page) && page > 0 ? page : 1;
}
