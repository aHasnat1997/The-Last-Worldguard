import { create } from "zustand";

import { ApiError, onBlock, onExpiry, send, setAccess, type SignIn } from "@/lib/api/client";
import type { ServerPlayer } from "@/lib/api/player";
import { identifyPlayer, track } from "@/lib/analytics";

import { saveChoices, trackChoices } from "./choices-sync";
import { useMatchStore } from "./match-store";
import { pickChoices, readChoices } from "./player-choices";
import { usePlayerStore } from "./player-store";
import { acceptPlayer } from "./server-player";

/** What the player's account is known by. */
export interface Account {
  /** Identifies the account. */
  id: number;
  /** The address they sign in with. Only they can see it. */
  email: string;
  /** The name other players see. */
  name: string;
  /** When they joined, as an ISO date. */
  createdAt: string;
}

/** What a new player types in. */
export interface Registration {
  /** The address to sign in with. */
  email: string;
  /** The name other players see. */
  name: string;
  /** The password. */
  password: string;
}

/** The answer to signing in: the account and its player. */
interface Welcome extends SignIn {
  /** Who signed in. */
  account: Account;
  /** Their progress. */
  player: ServerPlayer;
}

/** Who is signed in, and everything that changes it. Every action rejects when the server refuses. */
export interface SessionState {
  /** The account, or null while nobody is signed in. */
  account: Account | null;
  /** Why the account was blocked, or null. The player has to read it once. */
  blockMessage: string | null;
  /** Ends the session because an admin has blocked the account. */
  block: (message: string) => void;
  /** Closes the message about the block. */
  acceptBlock: () => void;
  /** Continues the session this browser had, if there is one. */
  resume: () => Promise<void>;
  /** Signs in. What the account has replaces the choices on this device. */
  signIn: (credentials: Omit<Registration, "name">) => Promise<void>;
  /** Creates an account. It takes over the choices on this device. */
  register: (registration: Registration) => Promise<void>;
  /** Signs out on this device. */
  signOut: () => Promise<void>;
  /** Changes the name other players see. */
  rename: (name: string) => Promise<void>;
  /** Changes the password and signs out every other device. */
  changePassword: (current: string, next: string) => Promise<void>;
  /** Deletes the account and all progress for good. */
  deleteAccount: (password: string) => Promise<void>;
}

/** Errors that mean that nobody is signed in. */
const ENDED: readonly string[] = ["no_session", "blocked"];

/** Shares the player's account between the screens. */
export const useSessionStore = create<SessionState>()((set) => {
  const enter = (welcome: Welcome, keepsChoices = false) => {
    setAccess(welcome);
    acceptPlayer(welcome.player);
    const choices = readChoices(welcome.player.choices);
    if (!keepsChoices) usePlayerStore.setState(choices);
    trackChoices(choices);
    set({ account: welcome.account });
    identifyPlayer(welcome.account.id);
  };
  const leave = () => {
    // First stop, or the empty choices would be saved to the account.
    trackChoices(null);
    setAccess(null);
    set({ account: null });
    identifyPlayer(null);
    usePlayerStore.setState(pickChoices(usePlayerStore.getInitialState()));
    useMatchStore.setState(useMatchStore.getInitialState());
  };
  const block = (blockMessage: string) => {
    leave();
    set({ blockMessage });
  };
  onExpiry(leave);
  onBlock(block);

  return {
    account: null,
    blockMessage: null,
    block,
    acceptBlock: () => set({ blockMessage: null }),
    resume: async () => {
      try {
        enter(await send("POST", "/api/auth/refresh"));
      } catch (error) {
        // Not signed in is a normal start, and a block has its own message.
        // No answer at all is not normal.
        if (!(error instanceof ApiError) || !ENDED.includes(error.code)) throw error;
      }
    },
    signIn: async (credentials) => enter(await send("POST", "/api/auth/login", credentials)),
    register: async (registration) => {
      enter(await send("POST", "/api/auth/register", registration), true);
      track("account_created");
    },
    signOut: async () => {
      // The last choices matter less than getting out.
      await saveChoices().catch(() => undefined);
      await send("POST", "/api/auth/logout");
      leave();
    },
    rename: async (name) => set({ account: await send("PATCH", "/api/me", { name }) }),
    changePassword: async (current, next) =>
      setAccess(await send("PUT", "/api/me/password", { current, next })),
    deleteAccount: async (password) => {
      await send("POST", "/api/me/delete", { password });
      leave();
    },
  };
});
