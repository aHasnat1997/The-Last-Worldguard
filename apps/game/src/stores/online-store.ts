import { create } from "zustand";

import { track } from "@/lib/analytics";
import { connect, sendOnline } from "@/lib/online/connection";
import { getFightLink, resetFightLink } from "@/lib/online/fight-link";
import type { RemotePlayer, ServerMessage } from "@/lib/online/messages";
import { HERO_SUMMARIES } from "@/lib/data/heroes";
import type { Battleground, Challenge, Contender } from "@/types/match";

import { saveChoices } from "./choices-sync";
import { selectIsFighting, useMatchStore } from "./match-store";
import { readChoices } from "./player-choices";
import { fetchServerPlayer } from "./server-player";
import { useSessionStore } from "./session-store";

/** A challenge from somebody else. */
export interface Invitation {
  /** Identifies it. */
  id: number;
  /** Who wants to fight. */
  from: Contender;
}

/** Everything about playing with others. */
export interface OnlineState {
  /** Whether the server can be reached. */
  isConnected: boolean;
  /** The email of the player who has been challenged and has not answered yet. */
  invitedEmail: string | null;
  /** Challenges from others, oldest first. */
  invitations: readonly Invitation[];
  /** What the player should know, such as why a fight has ended. */
  notice: string | null;
  /** Who wants to fight again after the end. */
  rematch: { isWanted: boolean; isOffered: boolean };
  /** Whether the opponent of the last fight has gone. */
  isAlone: boolean;
  /** Connects for as long as the player is signed in. Returns a function that ends it. */
  connect: () => () => void;
  /** Challenges the player with this email. */
  invite: (email: string) => Promise<void>;
  /** Takes the challenge back. */
  cancel: () => void;
  /** Answers a challenge. */
  answer: (id: number, accepts: boolean) => Promise<void>;
  /** Asks for the same fight again. It starts when both want it. */
  askRematch: () => void;
  /** Leaves the fight, which loses it, or the screen after it. */
  leave: () => void;
}

const FRESH = { rematch: { isWanted: false, isOffered: false }, isAlone: false } as const;

/** Why a fight ended early, for both sides. `name` is the opponent. */
const ENDINGS: Readonly<Record<"left" | "silent", (name: string, hasWon: boolean) => string>> = {
  left: (name) => `${name} has left the fight.`,
  silent: (name, hasWon) =>
    hasWon
      ? `${name} did not answer any more.`
      : "Your game stood still for too long. Keep its window visible during a fight.",
};
/** Why a fight ended without a winner. */
const CANCELLED = {
  left: "The fight was cancelled.",
  silent: "The connection between you was lost. Nobody wins this fight.",
  notReady: "The fight could not be loaded in time.",
  broken: "Your games did not match. Both of you should reload the page, then try again.",
} as const;

/**
 * Describes another player the way every screen shows contenders.
 *
 * @param player - What the server knows.
 * @returns The contender and their battleground.
 */
function readPlayer({ name, level, ...rest }: RemotePlayer): { contender: Contender; ground: Battleground } {
  const { heroId, planetName, ground } = readChoices(rest);
  const home = HERO_SUMMARIES[heroId].planet;
  const planet = planetName ?? home;
  return {
    contender: { name, heroId, planet, level, stake: {} },
    ground: { planet, scenery: ground ?? home },
  };
}

/** Shares invitations and the state of online fights between the screens. */
export const useOnlineStore = create<OnlineState>()((set, get) => {
  const getFight = (): Challenge | null => {
    const { challenge } = useMatchStore.getState();
    return challenge?.online ? challenge : null;
  };
  const isFighting = () => getFight() !== null && selectIsFighting(useMatchStore.getState());
  const forget = (id: number) =>
    set(({ invitations }) => ({ invitations: invitations.filter((other) => other.id !== id) }));

  const startFight = ({ id, side, ...players }: Extract<ServerMessage, { type: "fight" }>) => {
    const left = readPlayer(players.left);
    const right = readPlayer(players.right);
    const [own, other] = side === "left" ? [left, right] : [right, left];
    resetFightLink();
    track("online_fight_started", { hero: own.contender.heroId, opponent: other.contender.heroId });
    set({ ...FRESH, notice: null, invitedEmail: null, invitations: [] });
    useMatchStore.getState().start({
      online: { id, side },
      player: own.contender,
      opponent: other.contender,
      // First on the ground of whoever was challenged, as in every battle.
      grounds: [right.ground, left.ground],
    });
  };
  const endFight = ({ reason, winner }: Extract<ServerMessage, { type: "ended" }>) => {
    const fight = getFight();
    if (!fight || !isFighting()) return;
    if (winner === "" || reason === "notReady" || reason === "broken") {
      useMatchStore.setState({ challenge: null, outcome: null });
      set({ notice: CANCELLED[reason] });
      return;
    }
    const hasWon = winner === fight.online?.side;
    set({ notice: ENDINGS[reason](fight.opponent.name ?? "", hasWon) });
    useMatchStore.getState().finish(hasWon ? "won" : "lost");
  };

  const handle = (message: ServerMessage) => {
    switch (message.type) {
      case "blocked":
        useSessionStore.getState().block(message.message);
        break;
      case "playerChanged":
        // Without an answer, the next screen shows the new balance.
        fetchServerPlayer().catch(() => undefined);
        break;
      case "invitation": {
        const { id, from } = message;
        const invitation = { id, from: readPlayer(from).contender };
        set(({ invitations }) => ({ invitations: [...invitations, invitation] }));
        break;
      }
      case "invitationEnded": {
        const { invitedEmail } = get();
        const { id, reason } = message;
        const isReceived = get().invitations.some((other) => other.id === id);
        forget(id);
        if (isReceived || invitedEmail === null) break;
        const notices = {
          declined: `${invitedEmail} does not want to fight now.`,
          expired: `${invitedEmail} did not answer.`,
          accepted: null,
          cancelled: null,
        };
        set({ invitedEmail: null, notice: notices[reason] });
        break;
      }
      case "refused":
        // Also ends the wait for a rematch, which can be refused too.
        set({ invitedEmail: null, notice: message.message, rematch: FRESH.rematch });
        break;
      case "fight":
        startFight(message);
        break;
      case "start":
        getFightLink().hasStarted = true;
        break;
      case "steps": {
        const link = getFightLink();
        link.steps.push(...message.steps);
        link.ahead = message.ahead;
        break;
      }
      case "check":
        getFightLink().checks.set(message.step, message.sum);
        break;
      case "ended":
        endFight(message);
        break;
      case "rematch":
        set(({ rematch }) => ({ rematch: { ...rematch, isOffered: true } }));
        break;
      case "gone":
        set({ isAlone: true });
        break;
      default:
        break;
    }
  };
  const change = (isConnected: boolean) => {
    set({ isConnected });
    if (isConnected) return;
    set({ invitedEmail: null, invitations: [], isAlone: true });
    if (!isFighting()) return;
    set({ notice: "Your connection was lost." });
    useMatchStore.getState().finish("lost");
  };

  return {
    isConnected: false,
    invitedEmail: null,
    invitations: [],
    notice: null,
    ...FRESH,
    connect: () => connect({ onMessage: handle, onChange: change }),
    invite: async (email) => {
      set({ invitedEmail: email, notice: null });
      // The other side sees the player's hero. An old one is better than none.
      await saveChoices().catch(() => undefined);
      sendOnline({ type: "invite", email });
    },
    cancel: () => {
      sendOnline({ type: "cancel" });
      set({ invitedEmail: null });
    },
    answer: async (id, accepts) => {
      forget(id);
      if (accepts) await saveChoices().catch(() => undefined);
      sendOnline({ type: accepts ? "accept" : "decline", id });
    },
    askRematch: () => {
      set(({ rematch }) => ({ rematch: { ...rematch, isWanted: true } }));
      sendOnline({ type: "rematch" });
    },
    leave: () => {
      sendOnline({ type: "leave" });
      const wasFighting = isFighting();
      set({ isAlone: true, notice: wasFighting ? "You left the fight." : null });
      if (wasFighting) useMatchStore.getState().finish("lost");
    },
  };
});
