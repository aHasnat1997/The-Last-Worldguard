import { SlantedButton } from "@/components/ui/slanted-button";
import { useMenuNavigation } from "@/hooks/use-menu-navigation";
import { useOnlineStore } from "@/stores/online-store";

/** Props for {@link WaitingPanel}. */
export interface WaitingPanelProps {
  /** Who has been challenged. */
  email: string;
}

/**
 * Shown until the other player answers. The fight then opens by itself.
 *
 * @param props - See {@link WaitingPanelProps}.
 * @returns The panel.
 */
export function WaitingPanel({ email }: WaitingPanelProps) {
  const cancel = useOnlineStore((state) => state.cancel);
  const { getItemProps } = useMenuNavigation({ count: 1 });

  return (
    <section className="flex flex-col items-start gap-5 short:gap-2">
      <div role="status">
        <p className="text-action font-extrabold uppercase motion-safe:animate-pulse">
          Waiting for an answer
        </p>
        <p className="font-medium wrap-anywhere">
          {email} sees your challenge right now. The fight starts when they accept.
        </p>
      </div>
      <SlantedButton {...getItemProps(0)} variant="secondary" size="lg" onClick={cancel}>
        Cancel
      </SlantedButton>
    </section>
  );
}
