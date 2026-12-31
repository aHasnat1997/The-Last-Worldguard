/** Cuts of paint around the hero: the shape, its color, and when it starts to drift. */
const STROKES = [
  { path: "M22 520c64-14 118-50 156-108-2 22-8 38-18 52l16-6c-38 44-92 68-154 62z", fill: "fill-white", delay: "[animation-delay:-3s]" },
  { path: "M930 578c60-22 108-62 140-122 0 24-6 42-16 58l16-6c-34 44-80 68-140 70z", fill: "fill-white", delay: "[animation-delay:-6s]" },
  { path: "M1180 250l50-46-10 40 60 4-92 26z", fill: "fill-accent-glow", delay: "[animation-delay:-2s]" },
  { path: "M902 150c10-12 24-14 32-10-4 14-18 20-32 10z", fill: "fill-white", delay: "[animation-delay:-4s]" },
  { path: "M0 300l70 26-22 2 34 22-58-14z", fill: "fill-accent-glow", delay: "[animation-delay:-5s]" },
  { path: "M372 196c12-2 20 6 20 14-10 2-20-4-20-14z", fill: "fill-accent-glow", delay: "" },
] as const;

/**
 * Sharp cuts of paint that fly around the hero. Only decoration, so screen
 * readers skip it.
 *
 * @returns The picture. It fills its parent.
 */
export function PaintStrokes() {
  return (
    <svg
      viewBox="0 0 1280 720"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="absolute inset-0 size-full"
    >
      {STROKES.map(({ path, fill, delay }) => (
        <path key={path} d={path} className={`animate-drift ${fill} ${delay}`} />
      ))}
    </svg>
  );
}
