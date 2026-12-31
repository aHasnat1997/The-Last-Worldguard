import { cn } from "@/lib/utils";

/** Props for {@link ScreenHeader}. */
export interface ScreenHeaderProps {
  /** The screen's main heading. */
  title: string;
  /** One line under the title. */
  subtitle?: string;
  /** Extra classes for layout. */
  className?: string;
}

/**
 * The large title at the top of a screen. Use one per screen.
 *
 * @param props - See {@link ScreenHeaderProps}.
 * @returns The header.
 * @example
 * <ScreenHeader title="Verdara" subtitle="Home of Orun, level 12" />
 */
export function ScreenHeader({ title, subtitle, className }: ScreenHeaderProps) {
  return (
    <header className={cn("uppercase", className)}>
      <h1 className="text-display font-extrabold wrap-anywhere">{title}</h1>
      {subtitle !== undefined && (
        <p className="text-heading font-light text-muted">{subtitle}</p>
      )}
    </header>
  );
}
