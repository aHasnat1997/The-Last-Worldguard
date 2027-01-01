import { useMutation, useQueryClient } from "@tanstack/react-query";
import { BanIcon, CircleCheckIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { FormError } from "@/components/form-error";
import { FormField } from "@/components/form-field";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { readForm } from "@/lib/read-form";
import type { PlayerRow } from "@/lib/types";

import { blockPlayer, unblockPlayer } from "./players-api";

/** The server has the same limit. */
const MAX_REASON = 200;

/** Props for {@link BlockDialog}. */
export interface BlockDialogProps {
  /** Who to block or unblock. */
  player: PlayerRow;
}

/**
 * Blocks a player, or lets a blocked one play again. Asks first.
 *
 * @param props - See {@link BlockDialogProps}.
 * @returns The button and its dialog.
 */
export function BlockDialog({ player: { id, name, blockedAt } }: BlockDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const client = useQueryClient();
  const isBlocked = blockedAt !== null;
  const { mutate, isPending, error, reset } = useMutation({
    mutationFn: (reason: string) => (isBlocked ? unblockPlayer(id) : blockPlayer(id, reason)),
    onSuccess: () => {
      setIsOpen(false);
      toast.success(isBlocked ? `${name} can play again.` : `${name} is blocked.`);
      return client.invalidateQueries();
    },
  });
  const change = (next: boolean) => {
    setIsOpen(next);
    reset();
  };
  const action = isBlocked ? "Unblock" : "Block";
  return (
    <AlertDialog open={isOpen} onOpenChange={change}>
      <AlertDialogTrigger render={<Button variant={isBlocked ? "outline" : "destructive"} />}>
        {isBlocked ? <CircleCheckIcon /> : <BanIcon />} {action}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <form
          className="contents"
          onSubmit={(event) => {
            event.preventDefault();
            mutate(readForm(event.currentTarget)("reason"));
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>
              {action} {name}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {isBlocked
                ? "The player can sign in and play again. They keep everything they had."
                : "The player is signed out at once and cannot sign in. A fight that is going on ends. They keep everything they have."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {!isBlocked && (
            <FormField
              label="Reason"
              name="reason"
              maxLength={MAX_REASON}
              hint="The player reads it. You can leave it empty."
            />
          )}
          <FormError error={error} />
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <Button type="submit" variant={isBlocked ? "default" : "destructive"} disabled={isPending}>
              {isPending ? "One moment..." : action}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
