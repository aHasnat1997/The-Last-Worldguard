import { Dialog } from "@/components/ui/dialog";
import { useSessionStore } from "@/stores/session-store";

/**
 * Tells a player that an admin has blocked their account, and why. By then they
 * are signed out, wherever they were.
 *
 * @returns The dialog.
 */
export function BlockedDialog() {
  const message = useSessionStore((state) => state.blockMessage);
  const accept = useSessionStore((state) => state.acceptBlock);
  return (
    <Dialog
      open={message !== null}
      onClose={accept}
      title="Account blocked"
      description={message}
      actions={[{ label: "OK", onSelect: accept }]}
    />
  );
}
