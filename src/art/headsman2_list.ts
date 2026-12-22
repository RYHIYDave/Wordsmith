// THE HEADSMAN'S ENTRANCE, MOVE 2: HIS LIST (src/art/headsman2_scene.ts says the scene and why every pose is turned round). Nothing of
// the game's art imports it; it is painted only by tools/godot_bake_entrance_move.ts (list `list`).
//
// THE REAL ACTION: a headsman done honing, then a clerk shaking open a long roll. Out of his work (the whetstone's first frame, where
// it goes round): the axe lifted high before his face and turned, he sights down the edge (a glint runs down it); the stone into his
// sash and the axe swung up onto his shoulder; the roll pulled from his sash and shaken down once, hard: old parchment, it unrolls
// under its own weight, slaps the stones and bounces, its curled end rolling on along the floor before him, the hanging length
// swaying and settling. He bends his hood to it and reads down it in jerks, line by line, down to the floor; STOPS: his hand
// closes on the roll, a name on it alight in the enemy's gold, and he is still.
//
// Its frames (30 a second; 37 frames, 1.2 s): 0 out of the whetstone; 5 to 10 the axe up before his face, sighted down (the glint
// running); 13 the stone to his sash, the axe on his shoulder by 15; 17 the roll out and up; 19 shaken down, 19 to 24 unrolling to
// the floor, bouncing and swaying till 30; 22 to 31 read down; 31 STOPPED, the name alight; 31 to 36 still.

import { footwork } from './bosses3';
import { H2_GUARD, axeWay, axed, headsman2Bits } from './headsman2';
import type { P } from './headsman2';
import { FLAME } from './mkit';
import { hash } from './kit';
import type { Ramp } from './kit';
import type { Bit, Mob, MobMove } from './new_mobs3';
import { add, heading, mul, norm, solve, sub } from './skeleton';
import type { Motion, Posed, V3 } from './skeleton';
import { B, FPS, LOOK_EDGE, LOOK_LIGHT, LOOK_LIST, LOOK_NAME, R, ROUND, hoodLag, leftElbow, lookAt, looking, posedAt, rightElbow, smoothed, turned, turnedV } from './headsman2_scene';
import type { Look } from './headsman2_scene';
import { AXE_UP, PLANTS, WHET_END, WHET_LONG, sparks, stoneBits, whetHead } from './headsman2_whet';

export const LIST_NAME = 'His list';
export const LIST_LONG = 36 / 30;
/** The roll shaken open (s), when it is all the way out, when he stops on the name. */
export const LIST_AT = { shake: 19 / 30, out: 24 / 30, found: 31 / 30 };
/** The list: its width, its whole length, the roll's radius rolled up, and how far down it the name is (a share of its length). */
/** How fast he casts the list down as he lets it go (his lengths a second). */
export const CAST = 260;
/** The way the list runs out along the floor from his hand (facing ahead): to his left (and a little back), onto the open stones of his yard,
 * away from its near wall (in his corner of the yard, before him and to his left is under that wall's top as the eye sees it). */
export const LIE: V3 = norm([-0.3, 1, 0]);
export const ROLL = { wide: 18, long: 150, r: 4, name: 0.78 };

// (said facing ahead, as every move of his is; then turned round)
const f = (n: number): number => n / 30;
const AHEAD = (v: V3): V3 => turnedV(v, ROUND);
/** His sash, where the stone goes and the roll comes from (facing ahead). */
const SASH: V3 = [10, 10, 60];
/** Where he holds the roll's top to read it: before him and a little to his left, at his chest (the list runs out to his left). */
const HOLD: V3 = [27, 14, 78];
/** The axe on his shoulder as he stands in his guard. */
// (as his stand has it: his right hand on his chest's own axes, so that the axe goes where his chest goes, not left behind as he turns)
const GUARD: P = { rhIn: R.rhIn, rhx: R.rhx, rhy: R.rhy, rhz: R.rhz, wAz: R.wAz, wEl: R.wEl, wRoll: R.wRoll, pAz: R.pAz, pEl: R.pEl, draw: R.draw, re: R.re };
void H2_GUARD;

/** The axe on its way up from before him to his shoulder: straight up beside his right shoulder, the edge out to his right. */
export const SWING_UP: P = { rhIn: 2, rhx: 14, rhy: -18, rhz: 82, ...axeWay(norm(heading(-150, 70)), [0.3, -1, 0]), draw: 1 };
void AXE_UP;
/** The axe lifted before his face to sight down its edge: his right hand at his chin, the haft nearly upright and a little forward,
 * the head over his hood's brow, the edge turned away from him. */
export const AXE_SIGHT: P = { rhIn: 2, rhx: 26, rhy: -8, rhz: 94, ...axeWay(norm(heading(8, 80)), [1, 0, -0.2]), draw: 1 };
const SIGHT: P = { yaw: R.yaw - 6, twist: R.twist - 4, faceTurn: R.faceTurn - 6, faceUp: R.faceUp + 14, pitch: R.pitch - 3, pz: R.pz + 1 };
const STAND: P = { yaw: R.yaw + 6, twist: R.twist + 4, faceTurn: R.faceTurn + 8, faceUp: R.faceUp - 6, pitch: R.pitch + 1 };
const PULL: P = { yaw: R.yaw + 10, twist: R.twist + 8, faceTurn: R.faceTurn + 14, faceUp: R.faceUp - 16, pitch: R.pitch + 4, bend: R.bend + 2, pz: R.pz - 1 };
const SHAKE: P = { px: R.px + 1.5, yaw: R.yaw + 4, twist: R.twist + 2, faceTurn: R.faceTurn + 10, faceUp: R.faceUp - 24, pitch: R.pitch + 8, bend: R.bend + 5, pz: R.pz - 3 };
/** Reading: his hood bent to the line he is on, `k` of the way down the roll (0 its top). */
const READ = (k: number): P => ({ px: R.px + 1, yaw: R.yaw - 8, twist: R.twist - 6, faceTurn: R.faceTurn - 12, faceUp: R.faceUp - 18 - 22 * k, pitch: R.pitch + 6 + 8 * k, bend: R.bend + 4 + 8 * k, pz: R.pz - 2 - 2 * k });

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
      // (the axe up before his face and turned to the light, his hood tipped to sight down the edge: the stone hand out of the way)
      { at: f(5), pose: at([6, 24, 66], SIGHT, AXE_SIGHT, [0.1, 0.8, -0.5]), ease: 'out' },
      { at: f(10), pose: at([6, 25, 64], { ...SIGHT, faceUp: (SIGHT.faceUp as number) - 4 }, AXE_SIGHT, [0.1, 0.8, -0.5]), ease: 'io' },
      { at: f(13), pose: at(add(SASH, [6, 4, 8]), STAND, swing), ease: 'in' },
      { at: f(15), pose: at(SASH, STAND), ease: 'out' },
      { at: f(17), pose: at(add(HOLD, [-9, 0, 6]), PULL), ease: 'io' },
      // (shaken open: flung on and down, slowing at the bottom, and drawn back up as it runs out)
      { at: f(19), pose: at(add(HOLD, [-1, 0, 0]), SHAKE), ease: 'out' },
      { at: f(22), pose: at(HOLD, READ(0)), ease: 'io' },
      { at: f(24), pose: at(HOLD, READ(0.15)), ease: 'io' },
      // (read down in jerks: a line, held, the next; down to the floor)
      { at: f(26), pose: at(HOLD, READ(0.4)), ease: 'out' },
      { at: f(27), pose: at(HOLD, READ(0.42)), ease: 'hold' },
      { at: f(29), pose: at(HOLD, READ(0.62)), ease: 'out' },
      { at: f(30), pose: at(HOLD, READ(0.64)), ease: 'hold' },
      // (STOPPED on the name: the hand closes and jerks the roll taut; the body still)
      { at: f(31), pose: at(add(HOLD, [0, 0, 2]), READ(0.8)), ease: 'out' },
      { at: LIST_LONG, pose: at(add(HOLD, [0, 0, 2]), { ...READ(0.8), faceUp: (READ(0.8).faceUp as number) - 2 }), ease: 'hold' },
    ],
  },
  R,
  ));
}
/** WHERE HE LOOKS: up off the edge to the axe in the light, held; down onto the list as it drops open; one slow sinking as he reads; dead still on the name. */
const listLook = (t: number): Look =>
  lookAt([
    { look: LOOK_LIGHT, from: 0, to: f(5) },
    { look: LOOK_LIST, from: f(17), to: f(23) },
    { look: LOOK_NAME, from: f(23), to: LIST_AT.found, ease: (k) => k * (2 - k) },
  ], LOOK_EDGE, t);
export const LIST_MOTION: Motion = looking(listMotion(SWING_UP), listLook);
/** Where his head is at `t` of it (before it, at the end of his honing's round). */
export const listHead = (t: number): V3 => (t < 0 ? whetHead(t) : solve(B, posedAt(LIST_MOTION.keys, LIST_FEET, t)).head);
void smoothed;
/** The pose it ends in (turned round, as the keys are): where the turn begins. */
export const LIST_END: P = LIST_MOTION.keys[LIST_MOTION.keys.length - 1].pose as P;
export const LIST_FEET = footwork(B, { L: { start: PLANTS.L, moves: [] }, R: { start: PLANTS.R, moves: [] } });

// --- THE LIST ITSELF ---

/** Parchment, old and yellowed, quieter than the figures' pale (a place's), and its ink. */
const PARCH: Ramp = ['#3a2a2c', '#4a3630', '#8a7258', '#b49a76', '#d2bc94'];
const INK = '#2a1820';
/** How far the roll is out at `t` of the list (0 to 1): it runs out under its weight, a little fast at the end. */
export const outAt = (t: number): number => (t < LIST_AT.shake ? 0 : t >= LIST_AT.out ? 1 : 1 - (1 - (t - LIST_AT.shake) / (LIST_AT.out - LIST_AT.shake)) ** 2);
export const alightAt = (t: number): number => (t < LIST_AT.found ? 0 : Math.min(1, (t - LIST_AT.found) / 0.05));
/**
 * How the roll moves once it has hit the floor (`s` seconds after it is out): its curled end bounced up off the stones and down
 * again, twice, smaller; the hanging length swung on past his hand and back, dying away (his lengths: [the end's lift, the swing]).
 */
export function bounceAt(s: number): [number, number] {
  if (s < 0) return [0, 0];
  const hop = s < 0.16 ? 9 * Math.sin((Math.PI * s) / 0.16) : s < 0.26 ? 3 * Math.sin((Math.PI * (s - 0.16)) / 0.1) : 0;
  const sway = 7 * Math.exp(-s / 0.22) * Math.sin(2 * Math.PI * (s / 0.3) + 0.4);
  return [hop, sway];
}

/** THE NAMES: rows of them, uneven, as many hands wrote them: their spacing, their length, where each begins, a second word now and then. */
function rowsOf(): Array<{ at: number; h: number; from: number; len: number; gap: number; len2: number }> {
  const out: Array<{ at: number; h: number; from: number; len: number; gap: number; len2: number }> = [];
  let s = 7;
  for (let i = 0; s < ROLL.long - 6; i++) {
    const h = 1 + (hash(i, 1, 83) < 0.3 ? 1 : 0);
    const from = -ROLL.wide / 2 + 1.6 + 2.2 * hash(i, 2, 84);
    const len = 4 + 7 * hash(i, 3, 85);
    const two = hash(i, 4, 86) < 0.45;
    out.push({ at: s, h, from, len, gap: two ? 1.5 + hash(i, 5, 87) : 0, len2: two ? 2 + 3.5 * hash(i, 6, 88) : 0 });
    s += 3.3 + 2.4 * hash(i, 7, 89);
  }
  return out;
}
const ROWS = rowsOf();
/** The row of the name he stops on (the one nearest ROLL.name down the roll). */
const NAME_ROW = ROWS.reduce((b, r, i) => (Math.abs(r.at - ROLL.long * ROLL.name) < Math.abs(ROWS[b].at - ROLL.long * ROLL.name) ? i : b), 0);

/** The strip's skin: a point of a panel `b` from its middle is `from + dir * b` along the strip from its top; the name alight `lit` (0 to 1). */
function names(from: number, dir: number, lit: number) {
  return (a: number, b: number, front: boolean, tone: number): string | null => {
    const s = from + dir * b;
    // (thin old skin: lit through from either side, the back a shade under the front; its long edges darker, ragged now and then)
    const lit2 = Math.max(2, Math.min(4, tone + (front ? 1 : 0)));
    if (Math.abs(a) > ROLL.wide / 2 - 0.8) return hash(Math.round(s * 1.5), a > 0 ? 1 : 2, 81) < 0.22 ? null : PARCH[Math.max(1, lit2 - 2)];
    // (a stain or two of age)
    if (hash(Math.round(s / 6), Math.round(a / 4), 90) < 0.08) return PARCH[Math.max(1, lit2 - 1)];
    for (let i = 0; i < ROWS.length; i++) {
      const r = ROWS[i];
      if (s < r.at || s > r.at + r.h + 0.6) continue;
      const inA = (a >= r.from && a <= r.from + r.len) || (r.gap > 0 && a >= r.from + r.len + r.gap && a <= r.from + r.len + r.gap + r.len2);
      if (!inA || a > ROLL.wide / 2 - 1.2) continue;
      // (the name he stops on, alight: the enemy's fire, gold at its heart)
      if (i === NAME_ROW && lit > 0) return lit > 0.5 ? FLAME[4] : FLAME[3];
      // (from behind, the ink seen through the old skin, fainter)
      return front ? INK : PARCH[1];
    }
    return PARCH[lit2];
  };
}

/**
 * THE LIST at `t` of the list (or of the turn after it: `drop` seconds since he let it go, the roll falling): its top in his left
 * hand (`hand`), hanging down from it to the floor, swaying, and on from there along the floor before him, its curled end at the
 * last of it. Out `k` of its length; `since` seconds since it all ran out (its bounce and its sway: bounceAt). Square to him, its
 * face toward him (so its names are up where it lies). Where the name is, a glow when it is alight.
 */
export function listBits(put: (part: string, piece: string, shape: Bit['shape']) => void, hand: V3, k: number, lit: number, drop = -1, since = -1): void {
  const along = AHEAD(LIE);
  const across = AHEAD(norm([-LIE[1], LIE[0], 0]));
  // (cast down: its top thrown at the floor, `CAST` a second, and falling on under its weight, till it lies)
  const top: V3 = [hand[0] + along[0] * 2.5, hand[1] + along[1] * 2.5, Math.max(0.9, hand[2] - 1 - (drop > 0 ? CAST * drop + 300 * drop * drop : 0))];
  const out = ROLL.long * k;
  if (k <= 0.001) {
    // (rolled up in his fist)
    put('list', 'list', { k: 'rod', a: add(top, mul(across, ROLL.wide / 2)), b: add(top, mul(across, -ROLL.wide / 2)), ra: ROLL.r, rb: ROLL.r, ramp: PARCH });
    return;
  }
  const FLOOR = 0.7;
  const [hop, sway] = since >= 0 ? bounceAt(since) : [0, 0];
  const hang = Math.max(0, Math.min(out, top[2] - FLOOR));
  const lie = out - hang;
  // (the hanging length: two panels, its foot swung on along the way it lies and back (sway), bowed a little out toward him)
  if (hang > 0.5) {
    const mid: V3 = add([top[0], top[1], top[2] - hang / 2], mul(along, sway * 0.35 + 1.5));
    const foot0: V3 = add([top[0], top[1], FLOOR], mul(along, sway));
    const halfA = (p: V3, q: V3, from: number): void => {
      const c: V3 = mul(add(p, q), 0.5);
      put('list', 'list', { k: 'panel', c, u: mul(across, ROLL.wide / 2), v: mul(sub(p, q), 0.5), skin: names(from, -1, lit) });
    };
    halfA(top, mid, hang / 4);
    halfA(mid, foot0, (hang * 3) / 4);
  }
  const foot: V3 = add([top[0], top[1], FLOOR], mul(along, sway));
  if (lie > 0.5) {
    // (lying along the stones, its last part lifted with the curled end as it bounces)
    const flat = Math.max(0.5, lie - 14);
    const c = add(foot, mul(along, flat / 2));
    put('list', 'list', { k: 'panel', c, u: mul(across, ROLL.wide / 2), v: mul(along, flat / 2), skin: names(hang + flat / 2, 1, lit) });
    if (lie > flat + 0.5) {
      const p0 = add(foot, mul(along, flat));
      const p1: V3 = add(add(p0, mul(along, lie - flat)), [0, 0, hop]);
      put('list', 'list', { k: 'panel', c: mul(add(p0, p1), 0.5), u: mul(across, ROLL.wide / 2), v: mul(sub(p1, p0), 0.5), skin: names(hang + flat + (lie - flat) / 2, 1, lit) });
    }
  }
  // (its curled end, what is left rolled up, at the last of it: a fat curl, up off the stones as it bounces)
  const rr = Math.max(2.2, ROLL.r * (1 - 0.35 * k));
  const end: V3 = lie > 0 ? add(foot, add(mul(along, lie + rr * 0.6), [0, 0, rr - FLOOR + hop])) : [top[0], top[1], top[2] - out - rr];
  put('list', 'list', { k: 'rod', a: add(end, mul(across, ROLL.wide / 2 + 0.3)), b: add(end, mul(across, -ROLL.wide / 2 - 0.3)), ra: rr, rb: rr, ramp: PARCH });
  // (the name alight: a glow on it)
  if (lit > 0) {
    const sN = ROWS[NAME_ROW].at + 1;
    const p: V3 = sN < hang ? [top[0], top[1], top[2] - sN] : add(foot, mul(along, sN - hang));
    put('listglow', 'listglow', { k: 'glow', p: add(p, [0, 0, 1]), c: FLAME[3], r: 10, a: 0.6 * lit });
  }
}

/** His left hand as he is posed at `t` of the list. */
export function handAt(t: number): V3 {
  return solve(B, posedAt(LIST_MOTION.keys, LIST_FEET, t)).handL;
}

/** HIS BITS IN HIS LIST: his own; the stone till it is in his sash; the list from the moment it is out of it; the whetstone's last sparks falling. */
export function listBits2(st: Parameters<Mob['bits']>[0], m: Parameters<Mob['bits']>[1]): Bit[] {
  const bits = headsman2Bits(st, m, hoodLag(m.s.head, listHead(m.t - 1 / FPS)));
  const put = (part: string, piece: string, shape: Bit['shape']): void => {
    bits.push({ part, piece, shape });
  };
  if (m.t < f(14)) stoneBits(put, m.s.handL);
  if (m.t >= f(16)) listBits(put, m.s.handL, outAt(m.t), alightAt(m.t), -1, m.t >= LIST_AT.out ? m.t - LIST_AT.out : -1);
  if (!m.bare) sparks(WHET_LONG + m.t, put);
  return bits;
}

/** The glint running down the edge as he sights along it. */
const sightGlint = (t: number): number => (t < f(5) ? Math.max(0, (t - f(3)) / f(2)) : t < f(10) ? 1 : Math.max(0, 1 - (t - f(10)) / f(3)));
export const LIST_MOVE: MobMove = { name: LIST_NAME, motion: LIST_MOTION, rest: R, feet: LIST_FEET, glint: sightGlint };
