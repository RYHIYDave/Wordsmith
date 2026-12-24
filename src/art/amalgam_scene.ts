// THE OSSUARY AMALGAMATION'S ENTRANCE, MOVING (floor 4; its shapes and its loose bones: art/amalgam_rise.ts; baked by
// tools/bake_amalgam_entrance.ts; played by godot/scripts/boss_cines/amalgam.gd). One body all the way through: its fight's own eight
// lumps and six arms (art/bosses3.ts amalgamBits), moved from nothing, to a heap climbing on itself, to the crown, to thrown down on
// the floor before it, and from there into its fight's own standing picture. Times are its own clock's, seconds; the game's scene
// says when each list of it begins.
import { AM_KIT, AM_REST, OSS } from './bosses3';
import type { AmLimb } from './bosses3';
import * as R from './amalgam_rise';
import type { Shape } from './amalgam_rise';
import { amalgamActionMob } from './amalgam_action';
import { skeletonAt } from './new_mobs3';
import type { Bit, Mob, Moment } from './new_mobs3';
import type { Stage } from './skin';
import { add, lerp3, mul, norm, sub } from './skeleton';
import type { Posed, V3 } from './skeleton';
import { hash } from './kit';
import { FLAME } from './mkit';

const K = AM_KIT;
const D = Math.PI / 180;
const UPV: V3 = [0, 0, 1];
const c01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
const io = (u: number): number => { const k = c01(u); return k * k * (3 - 2 * k); };
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const at01 = (t: number, a: number, b: number): number => c01((t - a) / (b - a));
type Put = (part: string, piece: string, shape: Bit['shape']) => void;

// --- WHEN (its own clock) ---
/** The heap begins; it is half made; the last pull, all its hands on the floor; it rears; it is up, held. */
export const HEAPS = 0;
export const HALF_AT = 1.35;
export const GATHER = 1.6;
export const REARS = 1.8;
export const UP_AT = 2.2;
/** Its line begins; on its "us" (0.45 into it, by the recording) its arms are flung open. */
export const SAY = 2.3;
export const US = SAY + 0.45;
/** It draws itself back; it throws itself down; it strikes the floor. */
export const BACK = 3.72;
export const THROW = 4.0;
export const HIT = 4.2;
/** And, under the bones coming down, it is at its fight's own size and stand. */
export const SETTLED = 4.85;
export const LONG = SETTLED;
/** Its mouth lights, deep inside; and is seen to open. */
export const LIGHTS = 1.2;
export const OPENS = 1.75;
/** How far before where it stood up its fight stands, tiles (its lengths are 39.19 to one). */
export const SHIFT = 1.25;
const TILE = 39.19;

// --- WHAT IT IS MADE OF, SHAPE BY SHAPE ---
const L = (at: V3, r: V3, back = 0): { at: V3; r: V3; back?: number } => ({ at, r, back });
const FIRST: Shape = { lumps: [L([0, 0, 0], [20, 22, 3]), L([-2, 2, 2], [10, 12, 4]), L([6, -5, 1], [10, 12, 3]), L([-4, 4, 3], [7, 7, 4]), L([2, -12, 0], [9, 8, 3]), L([0, 12, 0], [9, 8, 3]), L([-10, -5, 1], [9, 9, 3]), L([-12, 6, 0], [8, 8, 2])] };
/** Drawn in low and wide before it rears. */
const LOW: Shape = { lumps: R.HALF.lumps.map((l, i) => L([l.at[0], l.at[1] * 1.04, l.at[2] * (i === 3 ? 0.76 : 0.84)], [l.r[0] * 1.06, l.r[1] * 1.08, l.r[2] * 0.86])) };
/** Come down: thrown out flat before it. */
const FALLEN: Shape = {
  lumps: [
    L([18, 0, 8], [66, 60, 12]), L([30, 0, 24], [50, 46, 26]), L([78, 0, 24], [40, 56, 26]), L([52, 0, 42], [34, 36, 22]),
    L([54, -48, 19], [36, 30, 20]), L([54, 48, 19], [36, 30, 20]), L([-12, -20, 14], [36, 34, 18]), L([-22, 18, 9], [34, 30, 12]),
  ],
};
/** Its fight's own, at rest, `SHIFT` on. */
const FIGHT: Shape = { lumps: K.LUMPS.map((l) => L([l.at[0] + SHIFT * TILE, l.at[1], l.at[2]], [...l.r] as V3)) };

function between(a: Shape, b: Shape, k: number): Shape {
  return { lumps: a.lumps.map((x, i) => L(lerp3(x.at, b.lumps[i].at, k), lerp3(x.r, b.lumps[i].r, k), mix(x.back ?? 0, b.lumps[i].back ?? 0, k))) };
}
/** Its heap pitched forward as one about the front of its foot (`deg`). */
function pitched(s: Shape, deg: number): Shape {
  const a = deg * D;
  return { lumps: s.lumps.map((l, i) => {
    // (its foot stays on the floor; from there up the whole of it goes over)
    const w = i === 0 ? 0 : i === 6 || i === 7 ? 0.35 : 1;
    const x = l.at[0] - 8;
    const th = a * w;
    return L([8 + x * Math.cos(th) + l.at[2] * Math.sin(th), l.at[1], -x * Math.sin(th) + l.at[2] * Math.cos(th)], l.r, (l.back ?? 0) - deg * w);
  }) };
}
const THROWN = 66;
function shapeAt(t: number): Shape {
  if (t < HALF_AT) {
    // (climbing on itself in heaves, each higher than the last)
    const u = at01(t, HEAPS, HALF_AT);
    const h = Math.pow(u, 1.25) + 0.045 * Math.sin(u * Math.PI * 7) * u;
    return between(FIRST, R.HALF, c01(h));
  }
  if (t < GATHER + 0.2) return between(R.HALF, LOW, io(at01(t, HALF_AT + 0.05, GATHER + 0.2)));
  if (t < UP_AT + 0.16) {
    const u = at01(t, REARS, UP_AT);
    const k = 1 - Math.pow(1 - io(u), 1.6);
    // (over its height by a little, and back to it)
    const over = t > UP_AT - 0.06 ? 0.035 * Math.sin(Math.PI * at01(t, UP_AT - 0.06, UP_AT + 0.16)) : 0;
    const s = between(LOW, R.STOOD, k);
    return { lumps: s.lumps.map((l) => L([l.at[0], l.at[1], l.at[2] * (1 + over)], l.r, l.back)) };
  }
  if (t < BACK) return R.STOOD;
  if (t < THROW) {
    const k = io(at01(t, BACK, THROW - 0.06));
    const s = pitched(R.STOOD, -9 * k);
    return { lumps: s.lumps.map((l, i) => (i === 0 ? l : L([l.at[0], l.at[1], l.at[2] * (1 + 0.025 * k)], l.r, l.back))) };
  }
  if (t < HIT) {
    const u = at01(t, THROW, HIT);
    const k = Math.pow(u, 1.7);
    return between(pitched(R.STOOD, mix(-9, THROWN, k)), FALLEN, Math.pow(u, 5));
  }
  return between(FALLEN, FIGHT, settleAt(t));
}
/** How far it has gone over from thrown down to its fight's own: not at all for a moment, pressed flat; then all of it, while the bones come down. */
const settleAt = (t: number): number => io(at01(t, HIT + 0.14, SETTLED - 0.12));
/** How it is turned toward the eye (degrees, toward its left; `side` 1 or -1 by which front it is painted from): square to you as the crown, and to the hero as it goes down. */
const turnAt = (t: number, side: number): number => -30 * side * (1 - io(at01(t, THROW - 0.04, HIT)));

// --- ITS ARMS ---
interface ArmWay {
  name: string;
  /** Out of the heap, from and by when. */
  out: number;
  by: number;
  /** While it hauls: out of which lump; where its hand is (its own space); the way its elbow goes. */
  li: number;
  deg: number;
  v: number;
  haul: V3;
  el: V3;
  /** Where its hand comes down as it throws itself on the floor. */
  down: V3;
}
const WAYS: ReadonlyArray<ArmWay> = [
  { name: 'R1', out: 0.82, by: 1.12, li: 2, deg: -45, v: 0.35, haul: [66, -80, 0], el: [0.2, -0.2, 1], down: [158, -34, 0] },
  { name: 'L1', out: 0.95, by: 1.25, li: 5, deg: 55, v: 0.3, haul: [44, 112, 0], el: [0.1, 0.1, 1], down: [162, 38, 0] },
  { name: 'L2', out: 0.68, by: 1.0, li: 3, deg: 10, v: 0.6, haul: [40, 62, 128], el: [-0.2, 0.3, 1], down: [122, 98, 0] },
  { name: 'R2', out: 1.05, by: 1.35, li: 4, deg: -100, v: 0.4, haul: [-4, -124, 0], el: [0, -0.2, 1], down: [118, -96, 0] },
  { name: 'R3', out: 1.5, by: 1.8, li: 4, deg: -60, v: 0.2, haul: [24, -104, 0], el: [0, -0.3, 1], down: [62, -122, 0] },
  { name: 'L3', out: 1.45, by: 1.75, li: 5, deg: 90, v: 0.2, haul: [4, 118, 0], el: [0, 0.3, 1], down: [66, 124, 0] },
];
/** An arm's joints at a moment, each a little behind the one before it: its shoulder goes first, then its elbow, its wrist; its fingers last (`armFull` says how they are held). */
function armAt(w: ArmWay, t: number, side: number): AmLimb & { grown: number } {
  const ray = R.CROWN.find((c) => c.name === w.name) as R.Ray;
  const i = WAYS.indexOf(w);
  const pose = (tt: number): { sh: V3; el: V3; hand: V3; r: number; k: number } => {
    const m = { s: REST_S, q: REST_Q } as unknown as Moment;
    const fr = R.frameOf(shapeAt(tt), m, turnAt(tt, side), 1);
    const grown = io(at01(tt, w.out, w.by));
    // (hauling: its hand down, then dragged in, and out again: a pull each 0.34 s, no two together)
    const pull = tt < GATHER ? 0.5 - 0.5 * Math.cos(((tt - w.by) / 0.34 + i * 0.37) * Math.PI * 2) : 0;
    const reach = mix(1, 0.74, pull * at01(tt, w.by, w.by + 0.1));
    const lift = w.haul[2] > 1 ? 0 : 14 * Math.max(0, Math.sin(((tt - w.by) / 0.34 + i * 0.37) * Math.PI * 2 + Math.PI)) * (tt > w.by && tt < GATHER ? 1 : 0);
    const shA = fr.onLump(w.li, w.deg, w.v, 0.8);
    const hA = lerp3(add(shA, [0, 0, 8]), fr.at(w.haul[0] * reach, w.haul[1] * reach, w.haul[2] + lift), grown);
    const upK = io(at01(tt, REARS + 0.02 + 0.02 * i, UP_AT + 0.05 + 0.015 * i));
    // (up, but not yet open: drawn in over it, its elbows out; on "us", flung wide, past their reach a little, and back)
    const us = at01(tt, US - 0.02, US + 0.16);
    const over = tt > US ? 0.06 * Math.sin(Math.PI * at01(tt, US + 0.08, US + 0.4)) : 0;
    const open = mix(0.36, 1, 1 - Math.pow(1 - us, 3)) + over;
    const breathe = 1 + 0.02 * Math.sin((tt - UP_AT) * 5 + i);
    const shB = fr.onLump(ray.li, ray.deg, ray.v, 0.8);
    const back = io(at01(tt, BACK - 0.05, THROW - 0.05));
    const a = ray.to * mix(0.62, 1, us) * mix(1, 0.8, back) * D;
    const way = norm(add(add(mul(fr.l, Math.sin(a)), [0, 0, Math.cos(a)]), mul(fr.f, ray.fwd + 0.25 * (1 - us) - 0.75 * back)));
    const long = (ray.a + ray.b) * (0.62 + 0.33 * open) * (us >= 1 ? breathe : 1);
    const hB = add(shB, mul(way, long));
    // (its elbows bowed out and down, as the crown has them; hauling, up; on the floor before it, up and out)
    const elB = norm(add(mul(fr.l, Math.sign(ray.to) * Math.cos(ray.to * D)), [0, 0, -Math.abs(Math.sin(ray.to * D))]));
    const elA = norm(add(add(mul(fr.f, w.el[0]), mul(fr.l, w.el[1])), [0, 0, w.el[2]]));
    // (thrown down: over the top and forward, its hand the furthest and last)
    const dk = Math.pow(at01(tt, THROW - 0.01, HIT), 1.5);
    const f0 = R.frameOf(shapeAt(tt), m, 0, 1);
    const hC = f0.at(...w.down);
    let sh = lerp3(shA, shB, upK);
    let hand = lerp3(hA, hB, upK);
    if (dk > 0) hand = add(lerp3(hand, hC, dk), [0, 0, 46 * Math.sin(Math.PI * dk)]);
    const hint = norm(add(lerp3(elA, elB, upK), mul(UPV, 1.6 * dk)));
    const g = mix(0.35, 1, grown);
    let { el, hand: h } = K.twoBone(sh, hand, ray.a * g, ray.b * g, hint);
    // (and from there into its fight's own arm)
    const k = settleAt(tt);
    if (k > 0) {
      const own = FIGHT_ARMS.find((x) => x.name === w.name) as AmLimb;
      const on = (p: V3): V3 => add(p, [SHIFT * TILE, 0, 0]);
      sh = lerp3(sh, on(own.sh), k);
      el = lerp3(el, on(own.el), k);
      h = lerp3(h, on(own.hand), k);
    }
    return { sh, el, hand: [h[0], h[1], Math.max(0, h[2])], r: mix(ray.r * mix(0.55, 1, grown), (K.ARMS.find((x) => x.name === w.name) as { r: number }).r, k), k: grown };
  };
  const now = pose(t);
  // (what goes slowly lags by what a heavy arm would; at the blow and after it all of it is there at once)
  const slow = t > HIT - 0.02 ? 0 : t > THROW ? mix(1, 0.25, at01(t, THROW, HIT - 0.03)) : 1;
  const e = pose(t - 0.045 * slow);
  const h = pose(t - 0.085 * slow);
  if (!slow) return { name: w.name, sh: now.sh, el: now.el, hand: now.hand, r: now.r, grown: now.k };
  // (the lagging points brought back to its bones' own lengths)
  const ua = Math.hypot(...sub(now.el, now.sh));
  const fa = Math.hypot(...sub(now.hand, now.el));
  const el = add(now.sh, mul(norm(sub(e.el, now.sh)), ua));
  const down = now.hand[2] < 0.5 && h.hand[2] < 0.5;
  const hand = down ? now.hand : add(el, mul(norm(sub(h.hand, el)), fa));
  return { name: w.name, sh: now.sh, el, hand: [hand[0], hand[1], Math.max(0, hand[2])], r: now.r, grown: now.k };
}
/** (for its test) Its six arms' joints at a moment. */
export const armsAt = (t: number, side: number): (AmLimb & { grown: number })[] => WAYS.map((w) => armAt(w, t, side));
/** How far its fingers are spread (0 a fist, 1 flung open): later than its arm by a tenth of a second. */
function fingersAt(t: number): number {
  const tt = t - 0.11;
  if (tt < GATHER) return 0.75;
  if (tt < US) return mix(0.75, 0.12, io(at01(tt, REARS, UP_AT)));
  if (tt < BACK) return mix(0.12, 1, 1 - Math.pow(1 - at01(tt, US, US + 0.14), 2));
  return 1;
}

// --- ITS FIGHT'S OWN, for where it ends ---
const MOB = amalgamActionMob();
const REST_S = skeletonAt(MOB, 'stand', 0);
const REST_Q = AM_REST as unknown as Posed;
const FIGHT_ARMS = K.amArms(K.amFrame(REST_S, REST_Q), REST_Q);

/** ALL OF IT at `t` of its own clock. `side`: 1 painted from its front, -1 from its other one. */
export function sceneBits(st: Stage, m0: Moment, t: number, side: number): Bit[] {
  const k = settleAt(t);
  const m: Moment = { ...m0, s: REST_S, t: mix(t + 0.7, 0, k) };
  const shape = shapeAt(t);
  const up = io(at01(t, REARS, UP_AT)) * (t < HIT ? 1 : 1 - k);
  const fr = R.frameOf(shape, m, turnAt(t, side), 1);
  if (k >= 0.6) {
    // (its fight's own way of being drawn: not reared)
    delete fr.tilt;
    delete fr.rear;
    const on: V3 = [SHIFT * TILE, 0, 0];
    const was = fr.at;
    fr.at = (a, b, c) => add(was(a, b, c), on);
  } else fr.rear = Math.max(up, 0.06);
  const arms = WAYS.map((w) => armAt(w, t, side)).filter((a) => a.grown > 0.02);
  const q = { ...REST_Q, draw: mix(1, 0.3, k), pt: mix(1, 0.3, k) } as Posed;
  const own = k >= 0.45;
  // (how much of what lies on it there is yet, and still: it falls from it as it comes to its fight's own)
  const fill = c01(0.15 + 0.85 * at01(t, HEAPS, GATHER)) * (1 - c01(k * 1.25));
  const drop = (b: Bit): boolean => {
    if (!own && (b.part === 'maw' || b.part === 'teeth' || b.part.startsWith('crowd'))) return true;
    if (own) return false;
    return b.part === 'drag' || b.part.startsWith('top') || b.part.startsWith('dead') || (b.part.startsWith('hang') && t < UP_AT) || (b.part === 'embers' && t < 0.6);
  };
  const bits = K.amalgamBits(st, { ...m, q, ropes: { burn: [[mix(at01(t, 0.4, GATHER), 0, k), 0, 0]] } }, { frame: fr, arms }).filter((b) => !drop(b))
    // (at its first it is no more than a few bones: what would stick out past its size is not on it yet)
    .filter((b) => t >= 0.9 || !/^(cage|jut|sk\d)/.test(b.part) || hash(b.part.length * 7 + b.part.charCodeAt(b.part.length - 1), 3, 511) < t / 0.9);
  const put: Put = (part, piece, shape0) => { bits.push({ part, piece, shape: shape0 }); };
  const spread = fingersAt(t);
  for (const a of arms) if (k < 0.5) R.greatHand(put, `claw${a.name}`, { ...a, r: a.r * (1 - k) }, fr, spread);
  // (the thinner arms between, up with it, last)
  const thin = io(at01(t, UP_AT - 0.12, UP_AT + 0.2)) * (1 - at01(t, HIT - 0.05, HIT + 0.2));
  if (thin > 0.05) {
    const us = 1 - Math.pow(1 - at01(t, US + 0.04, US + 0.24), 3);
    for (const B of R.BETWEEN) {
      const a = R.rayArm(fr, { ...B, to: B.to * mix(0.7, 1, us), a: B.a * thin, b: B.b * thin, r: B.r * mix(0.6, 1, thin) }, mix(0.4, 1, us));
      K.boneArm(put, `between${B.name}`, a.sh, a.el, a.hand, a.r, us, OSS);
    }
  }
  R.climbing(put, fr, Math.round(250 * fill), [1, 2, 3, 2, 4, 5, 1, 0, 6, 7], 311);
  if (up > 0.3 && t < HIT) R.roots(put, fr, io(at01(t, REARS + 0.1, UP_AT + 0.05)) * (1 - at01(t, THROW, HIT)));
  const st0 = R.STARERS.filter((_, i) => hash(i, 5, 521) < fill * 1.02);
  R.starers(put, st, fr, st0, m.t);
  R.footBits(put, st, fr, Math.round(60 * fill), c01(at01(t, 0.8, 1.6)));
  // (tumbling up over it while it climbs, and shed as it goes over)
  const loose = t < REARS ? 1 : 1 - at01(t, REARS, UP_AT - 0.1);
  if (loose > 0.05) {
    for (let i = 0; i < 44 * loose * fill; i++) {
      const li = [1, 1, 2, 4, 5, 3, 6][i % 7];
      const v = ((hash(i, 2, 351) + t * 1.7) % 1) * 1.5 - 0.5;
      const spin = t * 9 + i;
      const p = fr.onLump(li, -100 + 200 * hash(i, 1, 351) + 14 * Math.sin(spin * 0.5), v, 1.07 + 0.13 * hash(i, 6, 351));
      R.longBone(put, `tm${i % 9}`, [p[0], p[1], Math.max(2, p[2])], norm([Math.cos(spin), Math.sin(spin) * 0.8, 0.6 * Math.sin(spin * 1.3)]), 13 + 8 * hash(i, 7, 351), 1.7);
    }
  }
  // (what its uppermost hand has hauled up; it goes in at the top as it gathers itself)
  const load = at01(t, 1.0, 1.12) * (1 - at01(t, GATHER - 0.05, GATHER + 0.12));
  if (load > 0) R.armful(put, st, (arms.find((a) => a.name === 'L2') as AmLimb).hand, load);
  if (!own) {
    const lit = io(at01(t, LIGHTS, LIGHTS + 0.45));
    const gape = Math.max(0.1 * lit, 1 - Math.pow(1 - at01(t, OPENS, UP_AT + 0.02), 2.2)) * (t > HIT ? 1 - 0.75 * at01(k, 0.05, 0.45) : 1);
    // (in the crown it breathes; on its words it works)
    const said = t > SAY && t < SAY + 0.85 ? 0.16 * Math.abs(Math.sin((t - SAY) * 9.5)) : 0;
    if (lit > 0.02) R.mawBits(bits, st, fr, m.t, { open: c01(gape * (1 - said) * (1 + 0.02 * Math.sin(t * 5))), lit, small: 1 - 0.45 * k });
  }
  return bits;
}

/** Its Mob, painted at its scene's clock (its list `stand` alone, asked for at `t`). */
export function amalgamSceneMob(t: number, side: number): Mob {
  return { ...MOB, id: 'amalgam+scene', canvas: SCENE_CANVAS, bits: (st, m) => sceneBits(st, m, t, side) };
}
export const SCENE_CANVAS = { w: 700, h: 560, ax: 300, ay: 410 } as const;

/** What of its own light each picture gives off, dots from its anchor: down its throat, no more (its skulls' eyes are painted). */
export function throatAt(st: Stage, t: number, side: number): { at: [number, number]; lit: number } {
  const m = { s: REST_S, q: REST_Q } as unknown as Moment;
  const fr = R.frameOf(shapeAt(t), m, turnAt(t, side), 1);
  const p = st.at(add(fr.lumps[2].c, mul(fr.f, fr.lumps[2].r[0])));
  return { at: [p[0], p[1]], lit: io(at01(t, LIGHTS, OPENS + 0.3)) * (1 - 0.7 * settleAt(t)) };
}

// --- ITS LAST WORD, IN ITS FIGHT'S OWN BODY AND SIZE: its arms plant one after the other, hind to front, and it heaves its mouth up at
// the hero, held gaping, and lets itself down into its fight's stand (its own clock from SETTLED) ---
export const HEAVE_LONG = 1.2;
export const PLANTS: readonly number[] = [0, 0.065, 0.13, 0.2, 0.27, 0.34];
export const HEAVES = 0.44;
export const GAPES = 0.6;
const LETS = 0.92;
const heaveHands = K.handwork(Object.fromEntries((['R3', 'L3', 'R2', 'L2', 'R1', 'L1'] as const).map((n, i) => {
  const home = K.PLANT[n];
  // (its front hands and its side ones in a little, under its raised front, so that it stands on them; and out again as it comes down)
  const near: V3 = i < 2 ? home : i < 4 ? [home[0] - 5, home[1] * 0.9, 0] : [home[0] - 13, home[1], 0];
  const moves = [{ t0: PLANTS[i], t1: PLANTS[i] + 0.13, to: near, lift: i < 2 ? 11 : i < 4 ? 15 : 20 }];
  if (i >= 2) moves.push({ t0: LETS + 0.03 * i - 0.05, t1: LETS + 0.03 * i + 0.11, to: home, lift: 5 });
  return [n, { start: home, moves }];
})));
const RS = K.REST;
const jolt = PLANTS.map((t, i) => ({ at: t + 0.13, pose: { pz: RS.pz - 2.2, roll: 0, py: i % 2 ? 1.6 : -1.6, pitch: RS.pitch + 2 }, ease: 'in' as const }));
const heaveMove = K.amMove('It heaves its mouth up at him', {
  keys: [
    { at: 0, pose: {} },
    ...jolt,
    { at: GAPES, pose: { pz: RS.pz + 13, faceUp: 9, faceTilt: 21, pitch: RS.pitch - 3, px: -3, py: 0, draw: 1, pt: 1 }, ease: 'out' },
    { at: 0.72, pose: { pz: RS.pz + 11.5, faceUp: 8.4, faceTilt: 19.5, py: 0.9, draw: 0.86, pt: 1 }, ease: 'io' },
    { at: 0.82, pose: { pz: RS.pz + 13, faceUp: 9, faceTilt: 21, py: -0.8, draw: 1, pt: 1 }, ease: 'io' },
    { at: LETS, pose: { pz: RS.pz + 12, faceUp: 8.5, faceTilt: 20, py: 0, px: -3, pitch: RS.pitch - 3, draw: 0.95, pt: 1 }, ease: 'io' },
    { at: HEAVE_LONG - 0.03, pose: { pz: RS.pz, px: RS.px, py: RS.py, pitch: RS.pitch, faceUp: 0, faceTilt: 0, draw: RS.draw, pt: RS.pt }, ease: 'io' },
    { at: HEAVE_LONG, pose: {} },
  ],
}, heaveHands, { also: (t) => ({ burn: [[K.burning(t, 0.3, GAPES, LETS, HEAVE_LONG - 0.05), 0, 0]] }) });
/** Down its throat, in this move, the crown's own fire: pink at its lips, gold-white at the heart of it (its fight's flat gold is for a mouth seen small). */
const furnace = (b: Bit, m: Moment): Bit => {
  if (b.part !== 'maw' || b.shape.k !== 'ball' || m.q.draw < 0.45) return b;
  const was = b.shape.skin as (u: V3, tone: number) => string | null;
  const wide = 0.62 + 0.3 * c01((m.q.draw - 0.45) / 0.4);
  return { ...b, shape: { ...b.shape, skin: (u: V3, tone: number) => {
    const c = was(u, tone);
    if (c === null) return c;
    const h = Math.hypot(u[1], u[2] * 1.05 + 0.24) + 0.1 * Math.sin(u[1] * 19 + m.t * 11) + 0.07 * Math.sin(u[1] * 41 - m.t * 15);
    const f = h / wide;
    return f < 0.34 ? FLAME[4] : f < 0.56 ? FLAME[3] : f < 0.8 ? FLAME[2] : f < 0.98 ? FLAME[1] : f < 1.1 ? FLAME[0] : c === FLAME[3] || c === FLAME[2] ? FLAME[0] : c;
  } } };
};
/** Its fight's own Mob with that one move beside its own (its list `heave`). */
export const amalgamHeaveMob = (): Mob => ({ ...MOB, id: 'amalgam+heave', more: { ...MOB.more, heave: heaveMove }, bits: (st, m) => MOB.bits(st, m).map((b) => furnace(b, m)) });
