import type { ReactNode } from "react";

/** Props for {@link Page}. */
export interface PageProps {
  /** The heading and the title of the browser tab. */
  title: string;
  /** What the page is for. */
  description?: string;
  /** Filters and buttons next to the heading. */
  actions?: ReactNode;
  /** The content. */
  children: ReactNode;
}

/**
 * The frame of every page of the dashboard.
 *
 * @param props - See {@link PageProps}.
 * @returns The page.
 */
export function Page({ title, description, actions, children }: PageProps) {
  return (
    <div className="flex flex-col gap-4">
      <title>{`${title} · Worldguard admin`}</title>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">{title}</h1>
          {description !== undefined && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
        {actions}
      </header>
      {children}
    </div>
  );
}
