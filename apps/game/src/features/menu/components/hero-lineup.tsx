import { HeroImage } from "@/components/game/hero-image";

/**
 * The three heroes side by side, standing on the bottom edge of the screen.
 *
 * They overlap and run off the screen on purpose, which is why this picture is
 * layered with absolute positions instead of a grid.
 *
 * @returns The picture.
 */
export function HeroLineup() {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute right-0 bottom-0 h-45 w-320 origin-bottom-right short:scale-75">
        <HeroImage
          heroId="tushar"
          alt="Tushar, the ice avatar"
          className="absolute -bottom-49 left-37.5 w-197.5 max-w-none"
        />
        <HeroImage
          heroId="rudro"
          alt="Rudro, the fire avatar"
          className="absolute -bottom-74.5 left-84 w-225 max-w-none"
        />
        <HeroImage
          heroId="bijli"
          alt="Bijli, the storm avatar"
          className="absolute -bottom-37 left-191 w-180 max-w-none"
        />
      </div>
      <div className="absolute inset-x-0 bottom-0 h-62.5 bg-linear-to-t from-ink from-30% to-transparent" />
    </div>
  );
}
