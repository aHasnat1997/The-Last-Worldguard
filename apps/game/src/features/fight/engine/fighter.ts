import { ARENA, FULL, MOTION, TIMING } from "./constants";
import { HERO_KITS } from "./hero-kits";
import { getNextInChain } from "./chains";
import { createInput, isHoldingBack } from "./input";
import { getLength, getMove } from "./moves";
import type { Command, Fighter, FightEvent, Mode, MoveId } from "./types";
import type { HeroId, Side } from "@/types/hero";

/** Modes in which a fighter may do anything. */
const FREE_MODES: ReadonlySet<Mode> = new Set(["stand", "walk", "retreat", "crouch"]);
/** Commands that only work on the ground. */
const GROUND_ONLY: ReadonlySet<Command> = new Set(["throw", "shot", "rising", "rush", "super"]);
/** A power or throw may still replace a normal attack this early. */
const REPLACE_STEPS = 4;
/** A connected attack can be canceled for this long. */
const CANCEL_STEPS = 18;
/** Share of the distance to a launched opponent covered in each step. */
const LEAP_REACH = 0.02;
/** The highest rank that can follow itself, so jabs can be repeated. */
const REPEATABLE_RANK = 0;

const STANDING: Partial<Record<Command, MoveId>> = {};
const LOW: Partial<Record<Command, MoveId>> = {
  lightPunch: "crouchPunch",
  heavyPunch: "uppercut",
  lightKick: "lowKick",
  heavyKick: "sweep",
};
const AIR: Partial<Record<Command, MoveId>> = {
  lightPunch: "airPunch",
  heavyPunch: "airSlam",
  lightKick: "airKick",
  heavyKick: "airKick",
};

/**
 * Creates a fighter at the start of a round.
 *
 * @param heroId - The hero.
 * @param side - The side they start on.
 * @returns The fighter.
 */
export function createFighter(heroId: HeroId, side: Side): Fighter {
  const direction = side === "left" ? -1 : 1;
  return {
    heroId,
    side,
    x: ARENA.width / 2 + (direction * ARENA.startDistance) / 2,
    y: 0,
    vx: 0,
    vy: 0,
    facing: side === "left" ? 1 : -1,
    health: FULL,
    healthBefore: FULL,
    power: 0,
    mode: "stand",
    age: 0,
    moveId: null,
    landed: 0,
    gotThrough: false,
    landedAt: 0,
    isLow: false,
    stun: 0,
    freeze: 0,
    comboTaken: 0,
    sinceCombo: TIMING.comboShown,
    roundsWon: 0,
    input: createInput(),
  };
}

/**
 * Switches a fighter to another mode.
 *
 * @param fighter - The fighter.
 * @param mode - What they do from now on.
 */
export function setMode(fighter: Fighter, mode: Mode): void {
  fighter.mode = mode;
  fighter.age = 0;
  if (mode !== "attack") fighter.moveId = null;
}

/**
 * Checks whether a fighter can start something new.
 *
 * @param fighter - The fighter.
 * @returns True when nothing holds them up.
 */
export function isFree(fighter: Fighter): boolean {
  return FREE_MODES.has(fighter.mode);
}

/**
 * Checks whether nothing can hit a fighter at the moment.
 *
 * @param fighter - The fighter.
 * @returns True while they are safe.
 */
export function isSafe(fighter: Fighter): boolean {
  const { mode, age, moveId, heroId } = fighter;
  if (mode === "down" || mode === "rise" || mode === "victory") return true;
  if (mode === "backdash") return age < MOTION.backdashSafe;
  if (mode === "stand") return fighter.stun > 0;
  if (mode !== "attack" || !moveId) return false;
  return age < (getMove(heroId, moveId).invulnerable ?? 0);
}

/**
 * Finds the attack a command stands for in the current stance.
 *
 * @param fighter - The fighter.
 * @param command - The command.
 * @returns The attack, or null when it is not possible now.
 */
function chooseMove(fighter: Fighter, command: Command): MoveId | null {
  const isAirborne = fighter.y > 0;
  if (command === "super" && fighter.power < FULL) command = "heavyPunch";
  if (isAirborne && GROUND_ONLY.has(command)) return null;
  const { held } = fighter.input;
  const stance = isAirborne ? AIR : held.down && !held.up ? LOW : STANDING;
  return stance[command] ?? command;
}

/**
 * Checks whether the attack in progress may be cut short by another one.
 *
 * @param fighter - The attacker.
 * @param next - The attack they want.
 * @param isChained - Whether it is the next one of a chain.
 * @returns True when the attacks can be linked.
 */
function canCancel(fighter: Fighter, next: MoveId, isChained: boolean): boolean {
  if (fighter.mode !== "attack" || !fighter.moveId) return false;
  const current = getMove(fighter.heroId, fighter.moveId);
  const { rank } = getMove(fighter.heroId, next);
  const inTime = fighter.landed > 0 && fighter.age - fighter.landedAt <= CANCEL_STEPS;
  if (isChained && inTime) return true;
  const isStrongerPress = fighter.age <= REPLACE_STEPS && rank > current.rank;
  if (fighter.landed === 0) return isStrongerPress && (next === "throw" || rank > 2);
  if (fighter.y > 0 && current.rank > 2) return false;
  return inTime && (rank > current.rank || (rank === REPEATABLE_RANK && current.rank === rank));
}

/**
 * Jumps after an opponent who was just launched, to go on hitting in the air.
 *
 * @param fighter - The attacker.
 * @param opponent - The other fighter.
 * @param events - Collects what happened.
 * @returns True when the fighter has jumped.
 */
function tryLeap(fighter: Fighter, opponent: Fighter, events: FightEvent[]): boolean {
  const { moveId, landed, input, side } = fighter;
  const isLauncher = moveId === "uppercut" && landed > 0 && opponent.mode === "launched";
  const command = input.buffered?.command;
  const wantsMore = input.held.up || (command !== undefined && !GROUND_ONLY.has(command));
  if (!isLauncher || !wantsMore) return false;
  fighter.y = 1;
  fighter.vy = MOTION.leap;
  // Flies along with the opponent, and closes the gap on the way.
  fighter.vx = opponent.vx + (opponent.x - fighter.x) * LEAP_REACH;
  fighter.isLow = false;
  setMode(fighter, "jump");
  events.push({ type: "leap", side });
  return true;
}

/**
 * Starts the attack the player asked for, if it is possible now.
 *
 * @param fighter - The fighter.
 * @param hasShot - Whether a shot of theirs is still on its way.
 * @param events - Collects what happened.
 */
function tryAttack(fighter: Fighter, hasShot: boolean, events: FightEvent[]): void {
  const { buffered } = fighter.input;
  if (!buffered) return;
  const chained =
    fighter.moveId && fighter.gotThrough ? getNextInChain(fighter.moveId, buffered.command) : null;
  const moveId = chained ?? chooseMove(fighter, buffered.command);
  if (!moveId || (moveId === "shot" && hasShot)) return;
  const isReady = isFree(fighter) || fighter.mode === "jump" || fighter.mode === "dash";
  if (!isReady && !canCancel(fighter, moveId, chained !== null)) return;

  fighter.input.buffered = null;
  setMode(fighter, "attack");
  fighter.moveId = moveId;
  fighter.landed = 0;
  fighter.gotThrough = false;
  fighter.isLow = moveId === "crouchPunch" || moveId === "lowKick" || moveId === "sweep";
  const { side } = fighter;
  const { rank } = getMove(fighter.heroId, moveId);
  if (moveId === "super") {
    fighter.power = 0;
    events.push({ type: "super", side, moveId });
  } else {
    events.push({ type: rank > 2 ? "power" : "swing", side, moveId });
  }
}

/**
 * Lets a free fighter walk, crouch, jump and dash.
 *
 * @param fighter - The fighter.
 * @param events - Collects what happened.
 */
function moveFreely(fighter: Fighter, events: FightEvent[]): void {
  const { held, dash } = fighter.input;
  const { heroId, facing, side } = fighter;
  const stats = HERO_KITS[heroId].stats;
  const horizontal = Number(held.right) - Number(held.left);
  const isForward = horizontal === facing;

  if (held.up) {
    const speed = isForward ? MOTION.jumpForward : MOTION.jumpBack;
    fighter.vx = horizontal * speed;
    fighter.vy = stats.jump;
    fighter.isLow = false;
    setMode(fighter, "jump");
    events.push({ type: "jump", side });
  } else if (dash) {
    fighter.input.dash = null;
    fighter.isLow = false;
    fighter.vx = facing * stats.dash * (dash === "dash" ? 1 : -1);
    setMode(fighter, dash);
    events.push({ type: "dash", side });
  } else {
    const mode = held.down ? "crouch" : horizontal === 0 ? "stand" : isForward ? "walk" : "retreat";
    fighter.isLow = held.down;
    fighter.vx = 0;
    if (mode === "walk") fighter.vx = horizontal * stats.walk;
    if (mode === "retreat") fighter.vx = horizontal * stats.retreat;
    if (mode !== fighter.mode) setMode(fighter, mode);
  }
}

/**
 * Moves an attacker the way the attack says, and ends the attack in time.
 *
 * @param fighter - The attacker.
 */
function continueAttack(fighter: Fighter): void {
  if (!fighter.moveId) return;
  const move = getMove(fighter.heroId, fighter.moveId);
  const { travel } = move;
  if (travel?.lift && fighter.age === travel.from) fighter.vy = travel.lift;
  if (travel && fighter.age >= travel.from && fighter.age < travel.to) {
    fighter.vx = fighter.facing * travel.speed;
  } else if (fighter.y === 0) {
    fighter.vx *= MOTION.friction;
  }
  if (fighter.age >= getLength(move)) setMode(fighter, fighter.y > 0 ? "jump" : "stand");
}

/**
 * Applies gravity and lands fighters who reach the ground.
 *
 * @param fighter - The fighter.
 * @param events - Collects what happened.
 */
function fall(fighter: Fighter, events: FightEvent[]): void {
  const isAirborne = fighter.y > 0 || fighter.vy > 0;
  if (!isAirborne) return;
  const extra = fighter.mode === "launched" ? fighter.comboTaken * MOTION.juggleGravity : 0;
  fighter.y += fighter.vy;
  fighter.vy -= MOTION.gravity + extra;
  if (fighter.y > 0) return;

  const speed = -fighter.vy;
  fighter.y = 0;
  fighter.vy = 0;
  const { side } = fighter;
  if (fighter.mode === "launched") {
    setMode(fighter, "down");
    events.push({ type: "floor", side, speed });
  } else if (fighter.mode === "jump") {
    fighter.vx = 0;
    setMode(fighter, "stand");
    events.push({ type: "land", side });
  } else if (fighter.mode === "attack" && fighter.moveId?.startsWith("air")) {
    fighter.vx = 0;
    setMode(fighter, "stand");
    events.push({ type: "land", side });
  }
}

/**
 * Counts down everything that ends by itself.
 *
 * @param fighter - The fighter.
 */
function recover(fighter: Fighter): void {
  const { mode, age } = fighter;
  if (mode === "stand" && fighter.stun > 0) fighter.stun -= 1;
  if (mode === "dash" || mode === "backdash") {
    fighter.vx *= 0.95;
    const length = mode === "dash" ? MOTION.dashSteps : MOTION.backdashSteps;
    if (age >= length) setMode(fighter, "stand");
  } else if (mode === "hurt" || mode === "guard") {
    fighter.vx *= MOTION.friction;
    fighter.stun -= 1;
    if (fighter.stun <= 0) setMode(fighter, "stand");
  } else if (mode === "down") {
    fighter.vx *= MOTION.friction;
    if (age >= TIMING.down && fighter.health > 0) setMode(fighter, "rise");
  } else if (mode === "rise" && age >= TIMING.rise) {
    setMode(fighter, "stand");
    // A short safe time, so nobody is hit the moment they stand up.
    fighter.stun = TIMING.riseSafe;
  }

  const isInCombo = fighter.mode === "hurt" || fighter.mode === "launched";
  if (isInCombo) {
    fighter.sinceCombo = 0;
  } else {
    fighter.sinceCombo += 1;
    fighter.healthBefore = fighter.health;
    if (fighter.sinceCombo > TIMING.comboShown) fighter.comboTaken = 0;
  }
}

/**
 * Moves one fighter forward by one step.
 *
 * @param fighter - The fighter. It is changed.
 * @param opponent - The other fighter, whom they face.
 * @param hasShot - Whether a shot of theirs is still on its way.
 * @param events - Collects what happened.
 */
export function stepFighter(
  fighter: Fighter,
  opponent: Fighter,
  hasShot: boolean,
  events: FightEvent[],
): void {
  if (fighter.freeze > 0) {
    fighter.freeze -= 1;
    return;
  }
  fighter.age += 1;
  if (isFree(fighter) && opponent.x !== fighter.x) {
    fighter.facing = opponent.x > fighter.x ? 1 : -1;
  }
  if (!tryLeap(fighter, opponent, events)) tryAttack(fighter, hasShot, events);
  if (isFree(fighter)) moveFreely(fighter, events);
  if (fighter.mode === "attack") continueAttack(fighter);
  recover(fighter);
  fighter.x += fighter.vx;
  fall(fighter, events);
}

/**
 * Checks whether a fighter is guarding against an attack of the given kind.
 *
 * @param fighter - The fighter under attack.
 * @param guard - Which guard stops the attack.
 * @returns True when the attack is stopped.
 */
export function isGuarding(
  fighter: Fighter,
  guard: "any" | "standing" | "crouching" | "none",
): boolean {
  const canGuard = isFree(fighter) || fighter.mode === "guard";
  if (!canGuard || fighter.y > 0 || guard === "none" || !isHoldingBack(fighter)) return false;
  const { down } = fighter.input.held;
  return guard === "any" || (guard === "crouching") === down;
}
