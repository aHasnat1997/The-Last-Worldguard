import type { ReactNode } from "react";

/** Props for {@link StatusMessage}. */
export interface StatusMessageProps {
  /** What happened, in a few words. */
  title: string;
  /** The element for the title. Use "h1" when the message is the whole screen. */
  titleAs?: "p" | "h1";
  /** More detail or what the player can do. */
  description?: string;
  /** Use "alert" for failures, so screen readers announce them at once. */
  role?: "status" | "alert";
  /** Buttons that help the player continue. */
  children?: ReactNode;
}

/**
 * A centered message in place of content: loading, empty, failed or not ready.
 *
 * @param props - See {@link StatusMessageProps}.
 * @returns The message.
 * @example
 * <StatusMessage title="No upgrades yet" description="Win a fight to unlock some." />
 */
export function StatusMessage({
  title,
  titleAs: Title = "p",
  description,
  role = "status",
  children,
}: StatusMessageProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
      <div role={role}>
        <Title className="text-action font-extrabold uppercase">{title}</Title>
        {description !== undefined && <p className="font-medium text-muted">{description}</p>}
      </div>
      {children}
    </div>
  );
}
