import Lenis from "lenis";

/** The share of the remaining way that is scrolled in each picture. Lower feels heavier. */
const SMOOTHNESS = 0.09;
/** Links that lead further than this many windows jump: a flight would have to load every scene on the way. */
const LONGEST_GLIDE = 4;

/**
 * Makes the mouse wheel scroll softly. Lenis moves the real page, so pinned
 * chapters and the keyboard work as always. Touch screens are
 * soft by themselves and stay as they are.
 */
export function startSmoothScroll(): void {
  const lenis = new Lenis({ lerp: SMOOTHNESS, autoRaf: true, stopInertiaOnNavigate: true });

  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const hash = event.target.closest<HTMLAnchorElement>('a[href^="#"]')?.hash;
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (!target) return;
    const windows = Math.abs(target.getBoundingClientRect().top) / window.innerHeight;
    // A click from the keyboard has no detail. There the browser must jump itself, because that also moves the focus.
    if (event.detail === 0 || windows > LONGEST_GLIDE) {
      // Without this, a wheel that is still rolling would pull the page back.
      lenis.scrollTo(target, { immediate: true });
      return;
    }
    // If the browser followed the link as well, the goal would flash up before the glide.
    event.preventDefault();
    lenis.scrollTo(target);
  });
}
