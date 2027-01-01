import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

/**
 * The addresses are not known when the image is built. `docker-entry.sh`
 * writes the real ones into the pages when the container starts.
 */
const SITE_URL = process.env.SITE_URL ?? "https://website.invalid";

export default defineConfig({
  site: SITE_URL,
  trailingSlash: "always",
  server: { port: 5175 },
  integrations: [sitemap()],
  build: { assets: "assets" },
  vite: {
    plugins: [tailwindcss()],
    // The Content-Security-Policy in nginx.conf only allows scripts from files.
    build: { assetsInlineLimit: 0 },
  },
});
