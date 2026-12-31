import {
  defineConfig,
  minimal2023Preset as preset,
} from "@vite-pwa/assets-generator/config";

/** The dark of the game (`--color-ink`). The icon is round, and phones fill the corners with this color. */
const resizeOptions = { background: "#0d0b0a" };

export default defineConfig({
  headLinkOptions: {
    preset: "2023",
  },
  preset: {
    ...preset,
    maskable: { ...preset.maskable, resizeOptions },
    apple: { ...preset.apple, resizeOptions, padding: 0.1 },
  },
  images: ["public/game-icon.png"],
});
