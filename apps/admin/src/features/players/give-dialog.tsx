import { useMutation, useQueryClient } from "@tanstack/react-query";
import { GiftIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { FormError } from "@/components/form-error";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { formatId, formatNumber } from "@/lib/format";
import { readForm } from "@/lib/read-form";
import type { PlayerRow, Resources } from "@/lib/types";

import { giveResources } from "./players-api";

const RESOURCES = ["food", "medicine", "money", "coins"] as const;
/** The server has the same limits. */
const MAX_GIFT = 1_000_000_000;
const MAX_REASON = 200;

/** Props for {@link GiveDialog}. */
export interface GiveDialogProps {
  /** Who gets something. */
  player: PlayerRow;
}

/**
 * Gives a player resources.
 *
 * @param props - See {@link GiveDialogProps}.
 * @returns The button and its dialog.
 */
export function GiveDialog({ player }: GiveDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const client = useQueryClient();
  const { mutate, isPending, error, reset } = useMutation({
    mutationFn: ({ gift, reason }: { gift: Resources; reason: string }) =>
      giveResources(player.id, gift, reason),
    onSuccess: () => {
      setIsOpen(false);
      toast.success(`${player.name} has received the resources.`);
      return client.invalidateQueries();
    },
  });
  const change = (next: boolean) => {
    setIsOpen(next);
    reset();
  };
  return (
    <Dialog open={isOpen} onOpenChange={change}>
      <DialogTrigger render={<Button />}>
        <GiftIcon /> Give resources
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Give resources to {player.name}</DialogTitle>
          <DialogDescription>They are added to what the player has, and appear in the game at once.</DialogDescription>
        </DialogHeader>
        <form
          className="contents"
          onSubmit={(event) => {
            event.preventDefault();
            const read = readForm(event.currentTarget);
            const [food, medicine, money, coins] = RESOURCES.map((name) => Number(read(name))) as [
              number,
              number,
              number,
              number,
            ];
            mutate({ gift: { food, medicine, money, coins }, reason: read("reason") });
          }}
        >
          <div className="grid grid-cols-2 gap-4">
            {RESOURCES.map((name) => (
              <FormField
                key={name}
                label={formatId(name)}
                name={name}
                type="number"
                inputMode="numeric"
                min={0}
                max={MAX_GIFT}
                step={1}
                placeholder="0"
                hint={`Has ${formatNumber(player[name])}`}
              />
            ))}
          </div>
          <FormField
            label="Reason"
            name="reason"
            maxLength={MAX_REASON}
            hint="Only for the audit log. You can leave it empty."
          />
          <FormError error={error} />
          <DialogFooter showCloseButton>
            <Button type="submit" disabled={isPending}>
              {isPending ? "One moment..." : "Give"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
