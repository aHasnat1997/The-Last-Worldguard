import type { Side } from "@/types/hero";

/** What the server tells about another player. */
export interface RemotePlayer {
  /** The name of the person. */
  name: string;
  /** Their hero. Not checked. */
  heroId: string;
  /** The name of their planet. Empty when it is that of the hero's planet. */
  planetName: string;
  /** Their battleground. Empty when it is the hero's own. */
  ground: string;
  /** Their level. */
  level: number;
}

/** Everything the server sends. */
export type ServerMessage =
  | { type: "welcome" | "denied" | "pong" | "start" | "rematch" | "gone" }
  /** An admin has given the player something. */
  | { type: "playerChanged" }
  | { type: "blocked"; message: string }
  | { type: "invited"; id: number }
  | { type: "invitation"; id: number; from: RemotePlayer }
  | {
      type: "invitationEnded";
      id: number;
      reason: "accepted" | "declined" | "cancelled" | "expired";
    }
  | { type: "refused"; code: string; message: string }
  | { type: "fight"; id: number; side: Side; left: RemotePlayer; right: RemotePlayer }
  | { type: "steps"; steps: number[]; ahead: number }
  | { type: "check"; step: number; sum: number }
  | {
      type: "ended";
      reason: "left" | "silent" | "notReady" | "broken";
      winner: Side | "";
    };

/** Everything the game sends. */
export type ClientMessage =
  | { type: "hello"; token: string }
  | {
      type:
        | "ping"
        | "cancel"
        | "leave"
        | "ready"
        | "finished"
        | "rematch"
        | "broken";
    }
  | { type: "invite"; email: string }
  | { type: "accept" | "decline"; id: number }
  | { type: "busy"; busy: boolean }
  | { type: "steps"; steps: number[]; ahead: number }
  | { type: "check"; step: number; sum: number };
