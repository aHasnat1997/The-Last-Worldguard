import type { APIRoute } from "astro";

/**
 * Lets search engines read every page and shows them the list of all pages.
 *
 * @param context - The request.
 * @param context.site - The address of the website.
 * @returns The file.
 */
export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL("/sitemap-index.xml", site).href}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
