import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * Without this list, tailwind-merge reads our font sizes as text colors and
 * drops them whenever a color such as `text-muted` follows.
 */
const mergeClasses = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        "key",
        "caption",
        "note",
        "body",
        "heading",
        "title",
        "action",
        "action-lg",
        "banner",
        "timer",
        "versus",
        "hits",
        "menu",
        "menu-selected",
        "name",
        "display",
        "hero",
        "giant",
      ],
    },
  },
});

/**
 * Joins class names and resolves conflicting Tailwind classes; the last one wins.
 *
 * @param inputs - Class names, arrays or conditional objects.
 * @returns The merged class string.
 */
export function cn(...inputs: ClassValue[]): string {
  return mergeClasses(clsx(inputs));
}
