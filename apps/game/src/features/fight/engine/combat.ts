import { getBody, getShotArea, getStrike, overlaps } from "./boxes";
import { ARENA, COMBAT, FREEZE, FULL, MOTION, TIMING } from "./constants";
import { isGuarding, isSafe, setMode } from "./fighter";
import { getMove } from "./moves";
import type { Area, Fighter, FightEvent, Move, Shot } from "./types";

/** Where the two areas of a hit meet. */
interface Contact {
  /** Across the arena. */
  x: number;
  /** Above the ground. */
  y: number;
}

/** What is needed to work out a hit. */
interface Hit {
  /** Who is hit. */
  target: Fighter;
  /** The rules of the attack. */
  move: Move;
  /** 1 when the attack goes right, -1 when it goes left. */
  direction: 1 | -1;
  /** Where it connects. */
  contact: Contact;
  /** Whether more hits of the same attack may follow. */
  hasMore: boolean;
}

/**
 * Finds the middle of the overlap of two areas.
 *
 * @param a - One area.
 * @param b - The other area.
 * @returns The point where the impact shows.
 */
function getContact(a: Area, b: Area): Contact {
  return {
    x: (Math.max(a.left, b.left) + Math.min(a.right, b.right)) / 2,
    y: (Math.max(a.bottom, b.bottom) + Math.min(a.top, b.top)) / 2,
  };
}

/**
 * Adds power for the super move.
 *
 * @param fighter - The fighter.
 * @param amount - How much.
 */
function charge(fighter: Fighter, amount: number): void {
  fighter.power = Math.min(FULL, fighter.power + amount);
}

/**
 * Lets an attack connect, guarded or not.
 *
 * @param attacker - Who attacks.
 * @param hit - The attack and where it connects.
 * @param events - Collects what happened.
 */
function applyHit(attacker: Fighter, hit: Hit, events: FightEvent[]): void {
  const { target, move, direction, contact, hasMore } = hit;
  const { weight } = move;
  const isGuarded = isGuarding(target, move.guard);
  const freeze = FREEZE[weight];
  target.freeze = freeze;
  events.push({
    type: isGuarded ? "guard" : "hit",
    ...contact,
    weight,
    by: attacker.side,
    heroId: attacker.heroId,
  });

  // Near a wall the attacker slides back instead, so nobody is stuck in a corner.
  const isAtWall =
    direction === 1 ? target.x > ARENA.width - ARENA.wall - 1 : target.x < ARENA.wall + 1;
  const slide = (speed: number) => {
    if (isAtWall && attacker.y === 0 && !move.shot) attacker.vx = -direction * speed;
    else target.vx = direction * speed;
  };

  if (isGuarded) {
    const isPower = weight === "power" || weight === "super";
    if (isPower) target.health = Math.max(1, target.health - move.damage * COMBAT.chip);
    charge(attacker, move.damage * COMBAT.powerPerGuard);
    charge(target, move.damage * COMBAT.powerPerGuard);
    target.isLow = target.input.held.down;
    target.stun = Math.round(move.stun * COMBAT.guardStun);
    setMode(target, "guard");
    slide(move.push * COMBAT.guardPush);
    return;
  }

  attacker.gotThrough = true;
  const share = Math.max(COMBAT.minShare, 1 - target.comboTaken * COMBAT.comboLoss);
  const isNewCombo = target.sinceCombo > 0;
  const damage = move.damage * (isNewCombo ? 1 : share);
  target.comboTaken = isNewCombo ? 1 : target.comboTaken + 1;
  target.sinceCombo = 0;
  target.health = Math.max(0, target.health - damage);
  if (weight !== "super") charge(attacker, damage * COMBAT.powerPerHit);
  charge(target, damage * COMBAT.powerPerHurt);

  const isKnockout = target.health <= 0;
  const flies = isKnockout || target.y > 0 || target.mode === "launched";
  const launch = move.launch ?? (flies ? { x: move.push * 0.6, y: 9 } : null);
  if (launch && !(hasMore && !isKnockout && target.y === 0)) {
    // Attacks with several hits hold the target in place until the last one.
    const strength = hasMore ? 0.4 : 1;
    target.vx = direction * launch.x * strength;
    target.vy = isKnockout && launch.y > 0 ? Math.max(launch.y, 13) : launch.y * (hasMore ? 0.6 : 1);
    target.y = Math.max(target.y, 1);
    target.isLow = false;
    target.facing = direction === 1 ? -1 : 1;
    setMode(target, "launched");
    if (attacker.y > 0 && !move.shot && move.rank < 3) {
      // Both float on together, so the next hit of the combo can reach.
      attacker.vy = MOTION.airHold;
      attacker.vx = target.vx;
    }
  } else {
    target.isLow = target.isLow && target.y === 0;
    target.stun = move.stun;
    setMode(target, "hurt");
    slide(hasMore ? move.push * 0.4 : move.push);
  }
  if (isKnockout) events.push({ type: "ko", side: target.side });
}

/**
 * Checks whether a target can still be hit in this combo.
 *
 * @param target - The fighter under attack.
 * @returns True when a hit counts.
 */
function canBeHit(target: Fighter): boolean {
  const isDoneFalling = target.mode === "launched" && target.comboTaken >= COMBAT.maxJuggle;
  return !isSafe(target) && !isDoneFalling;
}

/**
 * Finds the attack area of a fighter that touches the target in this step.
 *
 * @param attacker - Who attacks.
 * @param target - Who may be hit.
 * @returns The hit, or null.
 */
export function findStrike(attacker: Fighter, target: Fighter): Hit | null {
  const strike = getStrike(attacker);
  if (!strike || !attacker.moveId || attacker.freeze > 0 || !canBeHit(target)) return null;
  const move = getMove(attacker.heroId, attacker.moveId);
  const hits = move.hits ?? 1;
  const isWaiting =
    attacker.landed > 0 && attacker.age - attacker.landedAt < TIMING.betweenHits;
  const body = getBody(target);
  if (attacker.landed >= hits || isWaiting || !overlaps(strike, body)) return null;
  if (attacker.moveId === "throw" && (target.y > 0 || target.mode === "hurt")) return null;
  return {
    target,
    move,
    direction: attacker.facing,
    contact: getContact(strike, body),
    hasMore: attacker.landed + 1 < hits,
  };
}

/**
 * Applies a hit found by {@link findStrike}.
 *
 * @param attacker - Who attacks.
 * @param hit - The hit.
 * @param events - Collects what happened.
 */
export function landStrike(attacker: Fighter, hit: Hit, events: FightEvent[]): void {
  attacker.landed += 1;
  attacker.landedAt = attacker.age;
  attacker.freeze = FREEZE[hit.move.weight];
  applyHit(attacker, hit, events);
}

/**
 * Creates the shot of an attack whose startup has just ended.
 *
 * @param attacker - Who attacks.
 * @param id - A number no other shot has.
 * @returns The shot, or null when the attack sends none now.
 */
export function createShot(attacker: Fighter, id: number): Shot | null {
  const { heroId, moveId, side, facing, x, age, freeze } = attacker;
  if (attacker.mode !== "attack" || !moveId || freeze > 0) return null;
  const { shot: data, startup } = getMove(heroId, moveId);
  if (!data || age !== startup) return null;
  const start = x + facing * (90 + data.width / 2);
  return {
    id,
    side,
    heroId,
    moveId,
    x: start,
    facing,
    data,
    hitsLeft: data.hits,
    wait: 0,
    age: 0,
  };
}

/**
 * Moves a shot and lets it hit.
 *
 * @param shot - The shot. It is changed.
 * @param attacker - Who sent it.
 * @param target - Who may be hit.
 * @param events - Collects what happened.
 */
export function stepShot(
  shot: Shot,
  attacker: Fighter,
  target: Fighter,
  events: FightEvent[],
): void {
  shot.age += 1;
  if (shot.wait > 0) {
    shot.wait -= 1;
    return;
  }
  shot.x += shot.facing * shot.data.speed;
  const area = getShotArea(shot);
  const body = getBody(target);
  if (!canBeHit(target) || !overlaps(area, body)) return;
  shot.hitsLeft -= 1;
  shot.wait = TIMING.betweenHits + FREEZE[getMove(shot.heroId, shot.moveId).weight];
  applyHit(
    attacker,
    {
      target,
      move: getMove(shot.heroId, shot.moveId),
      direction: shot.facing,
      contact: getContact(area, body),
      hasMore: shot.hitsLeft > 0,
    },
    events,
  );
}

/**
 * Lets shots of both fighters that meet cancel each other out.
 *
 * @param shots - Every shot on its way.
 */
export function clashShots(shots: readonly Shot[]): void {
  for (const a of shots) {
    for (const b of shots) {
      const canMeet = a.side === "left" && b.side === "right" && a.hitsLeft > 0 && b.hitsLeft > 0;
      if (!canMeet || !overlaps(getShotArea(a), getShotArea(b))) continue;
      const strength = Math.min(a.hitsLeft, b.hitsLeft);
      a.hitsLeft -= strength;
      b.hitsLeft -= strength;
    }
  }
}
