// THE HEADSMAN'S ENTRANCE, MOVE 2: HIS LIST (src/art/headsman2_scene.ts says the scene and why every pose is turned round). Nothing of
// the game's art imports it; it is painted only by tools/godot_bake_entrance_move.ts (list `list`).
//
// THE REAL ACTION: a clerk shaking open a long roll. The stone tucked into his sash; the axe swung up onto his shoulder (his guard,
// as he stands: art/headsman2.ts H2_GUARD); the roll pulled from his sash, lifted, and shaken down once, hard: it unrolls under its
// own weight to the floor and its roll runs on along the stones. He bends his hood to it and reads down it in jerks, line by line;
// STOPS: his hand closes on the roll, a name on it burning (the enemy's gold), and he is still. A long pale strip from his chest to
// the floor and on along it, so that it reads as a list on a phone.
//
// Its frames (30 a second; 31 frames, 1.0 s): 0 to 7 the stone to his sash and the axe up onto his shoulder; 7 to 9 the roll out
// and up; 10 shaken down, 10 to 16 unrolling to the floor; 16 to 24 read down; 24 STOPPED, the name alight; 24 to 30 still.

import { footwork } from './bosses3';
import { H2_GUARD, axeWay, axed, headsman2Bits } from './headsman2';
import type { P } from './headsman2';
import { FLAME } from './mkit';
import { hash } from './kit';
import type { Ramp } from './kit';
import type { Bit, Mob, MobMove } from './new_mobs3';
import { add, heading, mul, norm, solve } from './skeleton';
import type { Motion, Posed, V3 } from './skeleton';
import { B, R, ROUND, leftElbow, posedAt, rightElbow, smoothed, turned, turnedV } from './headsman2_scene';
import { AXE_UP, PLANTS, WHET_END, WHET_LONG, sparks, stoneBits } from './headsman2_whet';

export const LIST_NAME = 'His list';
export const LIST_LONG = 1.0;
/** The roll shaken open (s), when it is all the way out, when he stops on the name. */
export const LIST_AT = { shake: 10 / 30, out: 16 / 30, found: 24 / 30 };
/** The list: its width, its whole length, the roll's radius rolled up, and how far down it the name is (a share of its length). */
/** How fast he casts the list down as he lets it go (his lengths a second). */
export const CAST = 260;
export const ROLL = { wide: 14, long: 128, r: 3.4, name: 0.4 };

// (said facing ahead, as every move of his is; then turned round)
const f = (n: number): number => n / 30;
const AHEAD = (v: V3): V3 => turnedV(v, ROUND);
/** His sash, where the stone goes and the roll comes from (facing ahead). */
const SASH: V3 = [10, 10, 60];
/** Where he holds the roll's top to read it: before him and a little to his right, at his chest. */
const HOLD: V3 = [27, -14, 80];
/** The axe on his shoulder as he stands in his guard. */
// (as his stand has it: his right hand on his chest's own axes, so that the axe goes where his chest goes, not left behind as he turns)
const GUARD: P = { rhIn: R.rhIn, rhx: R.rhx, rhy: R.rhy, rhz: R.rhz, wAz: R.wAz, wEl: R.wEl, wRoll: R.wRoll, pAz: R.pAz, pEl: R.pEl, draw: R.draw, re: R.re };
void H2_GUARD;

/** The axe on its way up from before him to his shoulder: straight up beside his right shoulder, the edge out to his right. */
export const SWING_UP: P = { rhIn: 2, rhx: 14, rhy: -18, rhz: 82, ...axeWay(norm(heading(-150, 70)), [0.3, -1, 0]), draw: 1 };
void AXE_UP;
const STAND: P = { yaw: R.yaw + 6, twist: R.twist + 4, faceTurn: R.faceTurn + 8, faceUp: R.faceUp - 6, pitch: R.pitch + 1 };
const PULL: P = { yaw: R.yaw + 10, twist: R.twist + 8, faceTurn: R.faceTurn + 14, faceUp: R.faceUp - 16, pitch: R.pitch + 4, bend: R.bend + 2, pz: R.pz - 1 };
const SHAKE: P = { px: R.px + 1.5, yaw: R.yaw + 4, twist: R.twist + 2, faceTurn: R.faceTurn + 10, faceUp: R.faceUp - 24, pitch: R.pitch + 8, bend: R.bend + 5, pz: R.pz - 3 };
/** Reading: his hood bent to the line he is on, `k` of the way down the roll (0 its top). */
const READ = (k: number): P => ({ px: R.px + 1, yaw: R.yaw - 8, twist: R.twist - 6, faceTurn: R.faceTurn - 12, faceUp: R.faceUp - 18 - 34 * k, pitch: R.pitch + 6 + 6 * k, bend: R.bend + 4 + 5 * k, pz: R.pz - 2 - 2 * k });

/** A key: his body, the axe (in his guard but at first), his left hand at `h` (facing ahead), elbows; turned round. */
const at = (h: V3, body: P, axe: P = GUARD, wantL: V3 = [0.1, 0.7, -0.6]): P => onFloor(turned(leftElbow({ ...body, ...axe, lhIn: 2, lhx: h[0], lhy: h[1], lhz: h[2] }, wantL)));
/** A pose with his right hand said as a point on the floor's axes, where it is (his guard holds it on his chest: the same place). */
function onFloor(p: P): P {
  if (p.rhIn === 2) return p;
  const s = solve(B, { ...R, ...p } as Posed);
  return { ...p, rhIn: 2, rhx: s.handR[0], rhy: s.handR[1], rhz: s.handR[2] };
}
void rightElbow;
/** The whetstone's last pose said facing ahead again (its keys are turned round). */
const fromWhet = (): P => WHET_END;

/** The list's keys, the axe swung up by way of `swing` (tools/whet_grip_probe.ts `--list` searched for it). */
export function listMotion(swing: P): Motion {
  return smoothed(axed(
  {
    keys: [
      { at: 0, pose: fromWhet() },
      { at: f(4), pose: at(add(SASH, [6, 4, 8]), STAND, swing), ease: 'in' },
      { at: f(7), pose: at(SASH, STAND), ease: 'out' },
      { at: f(9), pose: at(add(HOLD, [-9, 0, 6]), PULL), ease: 'io' },
      // (shaken down, hard: the hand down and out, the body after it)
      // (shaken open: flung on and down, slowing at the bottom, and drawn back up as it runs out)
      { at: f(11), pose: at(add(HOLD, [-1, 0, 0]), SHAKE), ease: 'out' },
      { at: f(14), pose: at(HOLD, READ(0)), ease: 'io' },
      { at: f(16), pose: at(HOLD, READ(0.05)), ease: 'io' },
      // (read down in jerks: a line, held, the next)
      { at: f(18), pose: at(HOLD, READ(0.18)), ease: 'out' },
      { at: f(19), pose: at(HOLD, READ(0.2)), ease: 'hold' },
      { at: f(21), pose: at(HOLD, READ(0.33)), ease: 'out' },
      { at: f(22), pose: at(HOLD, READ(0.35)), ease: 'hold' },
      // (STOPPED on the name: the hand closes and jerks the roll taut; the body still)
      { at: f(24), pose: at(add(HOLD, [0, 0, 1.5]), READ(ROLL.name)), ease: 'out' },
      { at: LIST_LONG, pose: at(add(HOLD, [0, 0, 1.5]), { ...READ(ROLL.name), faceUp: (READ(ROLL.name).faceUp as number) - 2 }), ease: 'hold' },
    ],
  },
  R,
  ));
}
export const LIST_MOTION: Motion = listMotion(SWING_UP);
void smoothed;
/** The pose it ends in (turned round, as the keys are): where the turn begins. */
export const LIST_END: P = LIST_MOTION.keys[LIST_MOTION.keys.length - 1].pose as P;
export const LIST_FEET = footwork(B, { L: { start: PLANTS.L, moves: [] }, R: { start: PLANTS.R, moves: [] } });

// --- THE LIST ITSELF ---

/** Parchment, quieter than the figures' pale (a place's), and its ink. */
const PARCH: Ramp = ['#3a2c32', '#3a2c32', '#8a7564', '#bba68a', '#d6c4a4'];
const INK = '#2a1820';
/** How far the roll is out at `t` of the list (0 to 1), and whether the name is alight. */
export const outAt = (t: number): number => (t < LIST_AT.shake ? 0 : t >= LIST_AT.out ? 1 : 1 - (1 - (t - LIST_AT.shake) / (LIST_AT.out - LIST_AT.shake)) ** 2);
export const alightAt = (t: number): number => (t < LIST_AT.found ? 0 : Math.min(1, (t - LIST_AT.found) / 0.05));

/** The strip's skin: names in ink, row on row; a point of the panel `b` from its middle is `from + dir * b` along the strip from its top; the name alight `lit` (0 to 1). */
function names(from: number, dir: number, lit: number) {
  return (a: number, b: number, front: boolean, tone: number): string | null => {
    const s = from + dir * b;
    // (its two long edges a shade darker; ragged at the very edge now and then)
    // (thin old skin: lit through from either side, the back a shade under the front)
    const lit2 = Math.max(2, Math.min(4, tone + (front ? 1 : 0)));
    if (Math.abs(a) > ROLL.wide / 2 - 0.6) return hash(Math.round(s), a > 0 ? 1 : 2, 81) < 0.15 ? null : PARCH[lit2 - 1];
    const row = Math.floor(s / 3.4);
    const inRow = s - row * 3.4;
    const len = 3 + 4.5 * hash(row, 0, 82);
    const nameRow = Math.floor((ROLL.long * ROLL.name) / 3.4);
    // (the name he stops on, alight across the whole roll: the enemy's fire, gold at its heart)
    if (row === nameRow && lit > 0 && inRow > 0.5 && inRow < 2.8 && Math.abs(a) < ROLL.wide / 2 - 0.9) return lit > 0.5 && inRow > 1.1 && inRow < 2.2 ? FLAME[4] : FLAME[3];
    if (inRow > 1.1 && inRow < 2.1 && a > -ROLL.wide / 2 + 1.2 && a < -ROLL.wide / 2 + 1.2 + len && s > 4) {
      // (from behind, the ink seen through the old skin, fainter)
      return front ? INK : PARCH[1];
    }
    return PARCH[lit2];
  };
}

/**
 * THE LIST at `t` of the list (or of the turn after it: `drop` seconds since he let it go, the roll falling): its top in his left
 * hand (`hand`), hanging straight down from it to the floor, and on from there along the floor ahead of him (as turned), its roll
 * at its end. Out `k` of its length. Its face toward him. Where the name is, a glow when it is alight.
 */
export function listBits(put: (part: string, piece: string, shape: Bit['shape']) => void, hand: V3, k: number, lit: number, drop = -1): void {
  // (held out before him and a little to his right, square to him as a roll is held to be read; it runs on along the floor before him)
  const along = AHEAD(norm([1, -1, 0]));
  const across = AHEAD(norm([1, 1, 0]));
  // (cast down: its top thrown at the floor, `CAST` a second, and falling on under its weight, till it lies)
  const top: V3 = [hand[0] + along[0] * 2.5, hand[1] + along[1] * 2.5, Math.max(0.9, hand[2] - 1 - (drop > 0 ? CAST * drop + 300 * drop * drop : 0))];
  const out = ROLL.long * k;
  if (k <= 0.001) {
    // (rolled up in his fist)
    put('list', 'list', { k: 'rod', a: add(top, mul(across, ROLL.wide / 2)), b: add(top, mul(across, -ROLL.wide / 2)), ra: ROLL.r, rb: ROLL.r, ramp: PARCH });
    return;
  }
  const FLOOR = 0.7;
  const hang = Math.max(0, Math.min(out, top[2] - FLOOR));
  const lie = out - hang;
  if (hang > 0.5) {
    const c: V3 = [top[0], top[1], top[2] - hang / 2];
    put('list', 'list', { k: 'panel', c, u: mul(across, ROLL.wide / 2), v: [0, 0, hang / 2], skin: names(hang / 2, -1, lit) });
  }
  const foot: V3 = [top[0], top[1], FLOOR];
  if (lie > 0.5) {
    const c = add(foot, mul(along, lie / 2));
    put('list', 'list', { k: 'panel', c, u: mul(across, ROLL.wide / 2), v: mul(along, lie / 2), skin: names(hang + lie / 2, 1, lit) });
  }
  // (its roll, what is left rolled up, at its end)
  const rr = Math.max(1.4, ROLL.r * (1 - 0.45 * k));
  const end: V3 = lie > 0 ? add(foot, add(mul(along, lie + rr), [0, 0, rr - FLOOR])) : [top[0], top[1], top[2] - out - rr];
  put('list', 'list', { k: 'rod', a: add(end, mul(across, ROLL.wide / 2 + 0.3)), b: add(end, mul(across, -ROLL.wide / 2 - 0.3)), ra: rr, rb: rr, ramp: PARCH });
  // (the name alight: a glow on it)
  if (lit > 0) {
    const s = ROLL.long * ROLL.name + 1.6;
    const p: V3 = s < hang ? [top[0], top[1], top[2] - s] : add(foot, mul(along, s - hang));
    put('listglow', 'listglow', { k: 'glow', p: add(p, mul(across, -1)), c: FLAME[3], r: 8, a: 0.55 * lit });
  }
}

/** His left hand as he is posed at `t` of the list. */
export function handAt(t: number): V3 {
  return solve(B, posedAt(LIST_MOTION.keys, LIST_FEET, t)).handL;
}

/** HIS BITS IN HIS LIST: his own; the stone till it is in his sash; the list from the moment it is out of it; the whetstone's last sparks falling. */
export function listBits2(st: Parameters<Mob['bits']>[0], m: Parameters<Mob['bits']>[1]): Bit[] {
  const bits = headsman2Bits(st, m);
  const put = (part: string, piece: string, shape: Bit['shape']): void => {
    bits.push({ part, piece, shape });
  };
  if (m.t < f(7)) stoneBits(put, m.s.handL);
  if (m.t >= f(8)) listBits(put, m.s.handL, outAt(m.t), alightAt(m.t));
  if (!m.bare) sparks(WHET_LONG + m.t, put);
  return bits;
}

export const LIST_MOVE: MobMove = { name: LIST_NAME, motion: LIST_MOTION, rest: R, feet: LIST_FEET };
