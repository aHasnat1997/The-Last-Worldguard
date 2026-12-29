/** Props for {@link Announcement}. */
export interface AnnouncementProps {
  /** The text, or null for none. */
  message: string | null;
}

/**
 * Large text over the fight, such as "Round 1" or "K.O.". Screen readers read
 * it out as well.
 *
 * @param props - See {@link AnnouncementProps}.
 * @returns The text.
 */
export function Announcement({ message }: AnnouncementProps) {
  return (
    <div
      role="status"
      className="pointer-events-none absolute inset-x-0 top-1/3 grid place-items-center text-center"
    >
      {message !== null && (
        // The key makes each new text play its entrance.
        <p
          key={message}
          className="transition-[opacity,scale] duration-200 motion-safe:starting:scale-150 starting:opacity-0"
        >
          <span className="block lettering text-outline text-hits text-brass max-md:text-versus">
            {message}
          </span>
        </p>
      )}
    </div>
  );
}
