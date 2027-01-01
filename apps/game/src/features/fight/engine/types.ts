import type { HeroId, Side } from "@/types/hero";

/** Everything a player can press. */
export type Control =
  | "left"
  | "right"
  | "up"
  | "down"
  | "lightPunch"
  | "heavyPunch"
  | "lightKick"
  | "heavyKick"
  | "power"
  | "super";

/** Which controls are held during one step. */
export type Controls = Readonly<Record<Control, boolean>>;

/** Every attack a fighter has. The four powers differ per hero. */
export type MoveId =
  | "lightPunch"
  | "heavyPunch"
  | "lightKick"
  | "heavyKick"
  | "crouchPunch"
  | "uppercut"
  | "lowKick"
  | "sweep"
  | "airPunch"
  | "airKick"
  | "airSlam"
  | "throw"
  | "shot"
  | "rising"
  | "rush"
  | "super";

/** What a button press means before the fighter's stance is known. */
export type Command =
  | "lightPunch"
  | "heavyPunch"
  | "lightKick"
  | "heavyKick"
  | "throw"
  | "shot"
  | "rising"
  | "rush"
  | "super";

/** What a fighter is doing. */
export type Mode =
  | "stand"
  | "walk"
  | "retreat"
  | "crouch"
  | "jump"
  | "dash"
  | "backdash"
  | "attack"
  | "guard"
  | "hurt"
  | "launched"
  | "down"
  | "rise"
  | "victory";

/** How strong a hit feels. Decides the freeze, shake and sound. */
export type Weight = "light" | "heavy" | "power" | "super";

/** A rectangle in front of a fighter. */
export interface Box {
  /** Distance from the fighter's middle to the near edge, forwards. */
  x: number;
  /** Height of the bottom edge above the fighter's feet. */
  y: number;
  /** Size forwards. */
  width: number;
  /** Size upwards. */
  height: number;
}

/** A rectangle in the arena. `y` points up from the ground. */
export interface Area {
  /** The left edge. */
  left: number;
  /** The right edge. */
  right: number;
  /** The lower edge. */
  bottom: number;
  /** The upper edge. */
  top: number;
}

/** Something a move sends across the arena. */
export interface ShotData {
  /** Speed forwards in each step. */
  speed: number;
  /** Size of the area that hits. */
  width: number;
  /** Height of the area that hits. */
  height: number;
  /** Height of its middle above the ground. */
  altitude: number;
  /** How many times it can hit. */
  hits: number;
}

/** The rules of one attack. Times are in steps; there are 60 in a second. */
export interface Move {
  /** The name shown to the player. */
  name: string;
  /** Steps before it can hit. */
  startup: number;
  /** Steps in which it can hit. */
  active: number;
  /** Steps afterwards in which the fighter is open. */
  recovery: number;
  /** Health taken by each hit, out of 100. */
  damage: number;
  /** The area that hits. */
  box: Box;
  /** Which guard stops it. A throw cannot be guarded. */
  guard: "any" | "standing" | "crouching" | "none";
  /** A move can be canceled into one with a higher rank after it connects. */
  rank: number;
  /** How strong it feels. */
  weight: Weight;
  /** Steps the opponent cannot act after being hit. */
  stun: number;
  /** Speed at which the opponent slides away. */
  push: number;
  /** Throws the opponent into the air instead of stunning them. */
  launch?: { x: number; y: number };
  /** Moves the attacker while they attack. */
  travel?: { from: number; to: number; speed: number; lift?: number; passes?: boolean };
  /** How many times it can hit. One if left out. */
  hits?: number;
  /** Steps from the start in which nothing can hit the attacker. */
  invulnerable?: number;
  /** Sent out at the end of the startup. The move's own area then never hits. */
  shot?: ShotData;
}

/** What makes one hero's body different from another's. */
export interface HeroStats {
  /** Speed walking forwards. */
  walk: number;
  /** Speed walking backwards. */
  retreat: number;
  /** Speed at the start of a dash. */
  dash: number;
  /** Speed upwards at the start of a jump. */
  jump: number;
  /** Multiplies the damage the hero deals. */
  strength: number;
  /** Multiplies how far normal attacks reach. */
  reach: number;
  /** Shortens (below 1) or lengthens the startup and recovery of normal attacks. */
  tempo: number;
}

/** A button press waiting for the fighter to be free. */
export interface BufferedCommand {
  /** What to do. */
  command: Command;
  /** Steps since the press. */
  age: number;
}

/** What a fighter's player has pressed recently. */
export interface InputState {
  /** The controls of the last step. */
  held: Controls;
  /** Recent directions, newest last, relative to the way the fighter faces. */
  directions: { value: number; at: number }[];
  /** The press that is still waiting. */
  buffered: BufferedCommand | null;
  /** A double tap that is still waiting. */
  dash: "dash" | "backdash" | null;
  /** Steps seen so far. */
  clock: number;
}

/** One fighter during a round. The engine changes it in every step. */
export interface Fighter {
  /** The hero. */
  heroId: HeroId;
  /** The side of the HUD. Fighters can switch places in the arena. */
  side: Side;
  /** Position of the middle of the feet. */
  x: number;
  /** Height of the feet above the ground. */
  y: number;
  /** Speed to the right. */
  vx: number;
  /** Speed upwards. */
  vy: number;
  /** 1 when facing right, -1 when facing left. */
  facing: 1 | -1;
  /** Remaining health, from 0 to 100. */
  health: number;
  /** Health before the current combo. */
  healthBefore: number;
  /** Power for the super move, from 0 to 100. */
  power: number;
  /** What the fighter is doing. */
  mode: Mode;
  /** Steps spent in this mode. */
  age: number;
  /** The attack in progress. */
  moveId: MoveId | null;
  /** How many times the attack has connected. */
  landed: number;
  /** Whether the attack got through, instead of being guarded. */
  gotThrough: boolean;
  /** The step of the attack in which it connected last. */
  landedAt: number;
  /** Whether the stance is low, also while guarding or being hit. */
  isLow: boolean;
  /** Steps until a stunned fighter can act again. */
  stun: number;
  /** Steps in which a hit freezes the fighter. */
  freeze: number;
  /** Hits taken in the current combo. */
  comboTaken: number;
  /** Steps since the last combo against this fighter ended. */
  sinceCombo: number;
  /** Rounds won. */
  roundsWon: number;
  /** What the player pressed. */
  input: InputState;
}

/** A shot on its way. */
export interface Shot {
  /** Tells shots apart. */
  id: number;
  /** Who sent it. */
  side: Side;
  /** The sender's hero. */
  heroId: HeroId;
  /** The move it belongs to. */
  moveId: MoveId;
  /** Position of its middle. */
  x: number;
  /** 1 when flying right, -1 when flying left. */
  facing: 1 | -1;
  /** How it moves and hits. */
  data: ShotData;
  /** How many hits are left. */
  hitsLeft: number;
  /** Steps until it can hit again. */
  wait: number;
  /** Steps since it was sent. */
  age: number;
}

/** Something that happened in a step, for the picture and the sound. */
export type FightEvent =
  | { type: "hit" | "guard"; x: number; y: number; weight: Weight; by: Side; heroId: HeroId }
  | { type: "swing"; side: Side; moveId: MoveId }
  | { type: "shot" | "shotEnd"; shot: Shot }
  | { type: "power" | "super"; side: Side; moveId: MoveId }
  | { type: "jump" | "land" | "dash" | "leap"; side: Side }
  | { type: "floor"; side: Side; speed: number }
  | { type: "ko"; side: Side }
  | { type: "bell" };
