import { clamp01, swell } from "./timeline";

/** A text that comes and goes while the reader scrolls through its chapter. */
interface Cue {
  /** The element. */
  element: HTMLElement;
  /** When it comes, as a share of the chapter. */
  from: number;
  /** When it is gone. Beyond 1 it stays. */
  to: number;
  /** Whether the reader flies through it, so that it also has to know how near it is. */
  isNearing: boolean;
  /** What was written last, so that nothing is written twice. */
  shown: number;
}

/** A part of the page with a scene behind it. */
export interface Chapter {
  /** The part of the page. */
  element: HTMLElement;
  /** Its texts. */
  cues: readonly Cue[];
  /** Its upper edge on the page, in pixels. */
  top: number;
  /** Its height in pixels. */
  height: number;
}

const CUE_EDGE = 0.07;
const ALMOST = 0.004;

/**
 * Finds all chapters of the page.
 *
 * @returns The chapters, from top to bottom.
 */
export function findChapters(): Chapter[] {
  return [...document.querySelectorAll<HTMLElement>("[data-scene]")].map((element) => ({
    element,
    cues: [...element.querySelectorAll<HTMLElement>("[data-cue]")].map((cue) => {
      const [from = 0, to = 1] = (cue.dataset.cue ?? "").split(" ").map(Number);
      return { element: cue, from, to, isNearing: cue.dataset.nearing !== undefined, shown: -1 };
    }),
    top: 0,
    height: 1,
  }));
}

/**
 * Measures where the chapters are. Needed again whenever the window changes.
 *
 * @param chapters - The chapters. They are changed.
 */
export function measureChapters(chapters: readonly Chapter[]): void {
  for (const chapter of chapters) {
    const box = chapter.element.getBoundingClientRect();
    chapter.top = box.top + window.scrollY;
    chapter.height = box.height;
  }
}

/**
 * Finds how far the reader is in a chapter.
 *
 * @param chapter - The chapter.
 * @param scroll - How far the page is scrolled, in pixels.
 * @param windowHeight - The height of the window.
 * @returns 0 when it fills the window for the first time, 1 when it begins to leave.
 */
export function getProgress({ top, height }: Pick<Chapter, "top" | "height">, scroll: number, windowHeight: number): number {
  return (scroll - top) / Math.max(height - windowHeight, 1);
}

/**
 * Shows the texts that belong to a moment of their chapter.
 *
 * @param chapter - The chapter.
 * @param progress - How far the reader is.
 */
export function showCues(chapter: Chapter, progress: number): void {
  for (const cue of chapter.cues) {
    if (cue.isNearing) cue.element.style.setProperty("--near", clamp01(progress / cue.to).toFixed(3));
    // A text that is there from the start must not wait for the first scroll.
    const from = cue.from <= 0 ? -1 : cue.from;
    const to = cue.to >= 1 ? 2 + CUE_EDGE : cue.to;
    const shown = clamp01(swell(from, to, CUE_EDGE, progress));
    if (Math.abs(shown - cue.shown) < ALMOST && shown !== 0 && shown !== 1) continue;
    if (shown === cue.shown) continue;
    cue.shown = shown;
    const isLeaving = progress > (cue.from + Math.min(cue.to, 1)) / 2;
    cue.element.style.setProperty("--shown", shown.toFixed(3));
    cue.element.style.setProperty("--side", isLeaving ? "-1" : "1");
    // Links that cannot be seen must not be clicked. The keyboard can reach them, see `findFocusedCue`.
    cue.element.style.pointerEvents = shown === 0 ? "none" : "auto";
  }
}

/**
 * Finds where to scroll when the keyboard reaches a link that cannot be seen yet.
 *
 * @param chapters - The chapters.
 * @param focused - What has the focus now.
 * @param windowHeight - The height of the window.
 * @returns The place on the page where its text can be read, or null when it can be read already.
 */
export function findFocusedCue(chapters: readonly Chapter[], focused: Element, windowHeight: number): number | null {
  for (const chapter of chapters) {
    const cue = chapter.cues.find(({ element }) => element.contains(focused));
    if (!cue) continue;
    if (cue.shown > 0.5) return null;
    return chapter.top + ((cue.from + cue.to) / 2) * Math.max(chapter.height - windowHeight, 0);
  }
  return null;
}
