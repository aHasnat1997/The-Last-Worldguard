import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "The-Last-Worldguard",
        short_name: "The-Last-Worldguard",
        description: "The-Last-Worldguard - PWA Application",
        theme_color: "#0c0c0c",
      },
      pwaAssets: { disabled: false, config: true },
      devOptions: { enabled: true },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  server: {
    port: 5173,
  },
  // Phaser is loaded when a fight starts. Without this, the dev server would
  // find it only then and reload the page, which ends the fight.
  optimizeDeps: { include: ["phaser"] },
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
  },
});
