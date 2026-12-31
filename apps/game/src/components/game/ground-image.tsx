import { getGround } from "@/lib/data/grounds";
import { cn } from "@/lib/utils";

/** Props for {@link GroundImage}. */
export interface GroundImageProps {
  /** The planet whose battleground to show. */
  planet: string;
  /** Extra classes, such as which part stays visible. */
  className?: string;
}

/**
 * A battleground that fills its parent, which needs a position of its own. It
 * is only scenery, so screen readers skip it.
 *
 * @param props - See {@link GroundImageProps}.
 * @returns The picture of the place.
 * @example
 * <GroundImage planet="Himara" className="object-bottom" />
 */
export function GroundImage({ planet, className }: GroundImageProps) {
  return (
    <img
      src={getGround(planet).source}
      alt=""
      draggable={false}
      className={cn("absolute inset-0 size-full object-cover", className)}
    />
  );
}
