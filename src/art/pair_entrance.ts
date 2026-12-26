// HOW THE LOBSTER AND THE CRANE COME IN (floor 13; the scene: godot/scripts/boss_cines/scraper_anew.gd). THE YARD IS QUIET, SHEETS ON THE LINES. One of the sheets has legs. It unfolds:
// that is her wing. She claps her beak on the paving; in the great washing tub the water jumps; a claw comes over its rim, then the other, far too large for it; it bursts; he stands
// there, dripping. He lifts his crusher, she sets her beak on it: tock.
// Lists beside those they fight with (art/lobster_moves.ts, crane_moves.ts), the same two bodies by the same painters, each seen from the one side the scene shows it from (`view`).
import type { Px } from '../engine/px';
import { hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import { EIGHT_VIEW } from './facings_turn';
import { stage } from './skin';
import type { PaintView } from './skin';
import { add, len, norm } from './skeleton';
import type { V3 } from './skeleton';
import { LB_FEET, LB_Z, lobsterSolid, paintLb } from './lobster';
import type { Arm, LbPose, Painted7 } from './lobster';
import { CR_FEET, CR_Z, TO_TIP, paintCr } from './crane';
import type { CrPose } from './crane';
import { CRUSH0, CUT0, LB, lbStand } from './lobster_moves';
import type { Move } from './lobster_moves';
import { crStand } from './crane_moves';
import { D, KN, KV, at3, clamp, mixn, ownOf, ownWay, shake, sm, sq } from './pair_kit';

export type Side = keyof typeof EIGHT_VIEW;
export type Shown<P> = Move<P> & { view: Side };
const TAU = Math.PI * 2;

// ================================================================ HER ================================================================
const HEAD0: V3 = [24, 0, CR_Z + 57], LOOK0: V3 = [1, 0, -0.32];
const crFresh = (): CrPose => ({ ...crStand(0), feet: [[...CR_FEET[0]] as V3, [...CR_FEET[1]] as V3], grip: [0, 0] });
/** Her head put where it is over the floor, looking along `look`; `s`: how much the neck stands up into it. */
function headAt(P: CrPose, head: V3, look: V3, s = 1, out?: V3): void {
  P.head = ownOf(P, head); P.beak = ownWay(P, norm(look));
  P.in = norm(add(ownWay(P, [0.12 * s, 0, s]), ownWay(P, at3([0, 0, 0], norm(look), 1.2 * (1 - s)))));
  P.out = out ?? norm(add([1, 0, 0.12], ownWay(P, [0, 0, 0.35 * s])));
}
const foot = (i: 0 | 1, dx: number, z = 0, dy = 0): V3 => [CR_FEET[i][0] + dx, CR_FEET[i][1] + dy, z];
/** How it hangs: its end at her left shoulder, over the floor; as high as the line, a little shorter than the washing. */
const HUNG = { k: 1, at: 0, hand: 1, wave: 0, from: [31, 22, 107] as V3, wide: 1.5, long: 54 };
/** ONE OF THE SHEETS HAS LEGS: her left wing hangs across her as the washing hangs on its line, all the rest of her behind it, her head too. */
function veiled(t: number): CrPose {
  const P = crFresh();
  // (she stands bolt upright behind it, thin, as a heron in the reeds; her neck folded down before her breast)
  P.z = 61; P.x = 0; P.pitch = -58; P.cape = { ...HUNG, at: 1.2 * Math.sin((TAU * t) / 2), wave: t / 2 };
  headAt(P, [14, 2, 72], norm([0.1, -1, -0.24]), 0.2, norm([-0.7, 0.25, -0.6]));
  P.feet = [foot(0, 2, 0, 1), foot(1, 5, 0, -1)]; P.crown = 0; P.eye = 0; P.alive = false; P.tail = -30;
  return P;
}
/** The sheet is tired of standing: one foot up, scratches the other, and is set down again. */
export const SHIFTS = { long: 0.7 } as const;
function shifts(t: number): CrPose {
  const P = veiled(t), k = Math.sin(Math.PI * clamp(t / 0.62)) ** 0.7, r = 3 * Math.sin(t * 34) * (t > 0.16 && t < 0.46 ? 1 : 0);
  P.feet[1] = foot(1, 4 + 4 * k, 17 * k + r, 5 * k); P.y = 2.2 * k; P.z -= 1.2 * k;
  return P;
}
/** Up over it comes the crown, the neck, one eye; she looks down at the hero over her own wing, and lays her head over to look better. */
export const PEEKS = { long: 0.95, up: 0.46 } as const;
function peeks(t: number): CrPose {
  const P = veiled(1.0 + t), u = KN(t, [[0, 0], [PEEKS.up, 1, 'out']]), k = KN(t, [[0.5, 0], [0.66, 1, 'out']]);
  P.z = mixn(61, 70, u);
  const H = KV(u, [[0, [14, 2, 72]], [0.4, [17, 2, 106], 'lin'], [1, [22, -4, 148], 'lin']]), L = KV(u, [[0, [0.1, -1, -0.28]], [0.4, [0.4, -0.8, 0.6], 'lin'], [1, [0.72, -0.66, -0.3], 'lin']]);
  headAt(P, H, [L[0], L[1] - 0.12 * k, L[2] - 0.16 * k], mixn(0.4, 1, u)); P.tilt = 26 * k;
  P.crown = 0.2 + 0.5 * k; P.eye = clamp(t / 0.3) * (1 + 0.5 * k); P.alive = t > 0.2; P.tail = 0;
  return P;
}
/** IT UNFOLDS: it is flung up and over and out to her left, and it is her wing, gold on its other side; and there is the other. She stands there with both of them wide, and looks down at him. */
export const UNFOLDS = { long: 0.86, open: 0.4 } as const;
function unfolds(t: number): CrPose {
  const P = peeks(PEEKS.long), a = KN(t, [[0, 0], [0.07, -9, 'out'], [0.27, 158, 'in'], [0.4, 168]]), o = sm((t - 0.1) / 0.18), k = 1 - sm((t - 0.27) / 0.12);
  P.cape = { ...HUNG, k, at: a, hand: 1 - sm((t - 0.1) / 0.16), wave: 0.5 + t, from: [mixn(31, 24, o), mixn(22, 14, o), mixn(107, 95, o)], wide: mixn(1.5, 1, sm((t - 0.08) / 0.16)), long: mixn(54, 40, sm((t - 0.08) / 0.16)) };
  P.open = o; P.lift = KN(t, [[0.1, -20], [0.28, 40, 'out'], [0.4, 28], [0.6, 33], [0.76, 30], [0.86, 48, 'in']]); P.bend = KN(t, [[0, 0], [0.26, -14], [0.34, 22, 'out'], [0.4, 14]]); P.twist = 58; P.sweep = 4; P.flex = KN(t, [[0.1, 0], [0.24, -40], [0.34, 14], [0.4, 0]]);
  P.pitch = mixn(-58, -16, o); P.z = mixn(70, CR_Z + 6, o); P.feet = [foot(0, 10 * o, 0, 2), foot(1, -8 * o, 0, -2)];
  headAt(P, [mixn(22, 12, o), mixn(-4, 0, o), mixn(148, CR_Z + 68, o)], [mixn(0.72, 1, o), mixn(-0.78, 0, o) - 0.5 * sm((t - 0.42) / 0.14), mixn(-0.46, -0.3, o) - 0.12 * sm((t - 0.42) / 0.14)]); P.tilt = 26 * (1 - o) + 16 * sm((t - 0.42) / 0.14);
  P.crown = 0.7 + 0.3 * o; P.eye = 1.5; P.gape = 0.6 * o * (1 - sm((t - 0.44) / 0.1)); P.alive = true; P.tail = 10 * o;
  return P;
}
/** Down beside the tub: legs before her, wings braking; folded; she stands. */
export const LANDS = { long: 0.42 } as const;
function lands(t: number): CrPose {
  const P = crFresh(), u = clamp(t / 0.16), f = sm((t - 0.14) / 0.26);
  P.pitch = KN(t, [[0, -26], [0.16, -14], [LANDS.long, 0]]); P.z = KN(t, [[0, CR_Z + 12], [0.13, CR_Z - 12, 'in'], [LANDS.long, CR_Z]]);
  P.feet = [foot(0, mixn(24, 6, u), 12 * (1 - u)), foot(1, mixn(6, -4, u), 14 * (1 - u))];
  P.open = 1 - f; P.lift = KN(t, [[0, 58], [0.16, 20], [LANDS.long, 0]]); P.bend = 16 * (1 - f); P.twist = 34 * (1 - f); P.sweep = -12 * (1 - f); P.flex = 14 * (1 - u);
  headAt(P, [HEAD0[0] - 10 * (1 - u), 0, HEAD0[2] - 6 * Math.sin(Math.PI * u)], LOOK0); P.crown = 0.8; P.eye = 1.2;
  return P;
}
/** SHE CLAPS HER BEAK ON THE PAVING, three times, right before the tub; draws up, lays her head over, and listens. */
export const CLAPS = { long: 1.15, hits: [0.12, 0.42, 0.72], x: 98 } as const;
function claps(t: number): CrPose {
  const S = CLAPS, P = crFresh(), i = t < 0.2 ? 0 : t < 0.5 ? 1 : 2, h = S.hits[i], e = sm((t - 0.8) / 0.3);
  // (1: her beak's point on the paving; 0: drawn up over it)
  const k = i === 0 ? KN(t, [[0, -0.2], [h, 1, 'in'], [h + 0.05, 1], [0.24, 0.45]]) : KN(t, [[S.hits[i - 1] + 0.05, 1], [h - 0.13, 0.25, 'out'], [h - 0.06, 0.2], [h, 1, 'in'], [h + 0.05, 1], [0.95, 0.1]]);
  const down = clamp(k), tip: V3 = [S.x, 0, mixn(46, -1, down)];
  P.pitch = mixn(16, 30, down); P.z = CR_Z - 6 - 7 * down; P.x = -6 + 8 * down; P.feet = [foot(0, 12), foot(1, -14)];
  const look = norm([mixn(0.75, 0.56, down), 0, mixn(-0.6, -0.86, down)]);
  headAt(P, at3(tip, look, -TO_TIP), look, 0.35); P.gape = k < 0.9 ? 0.9 * (1 - down) : 0; P.tail = 10 + 12 * down; P.crown = 0.6; P.eye = 1.25;
  if (e > 0) {
    const Q = crStand(0);
    P.pitch *= 1 - e; P.z = mixn(P.z, CR_Z, e); P.x *= 1 - e; P.tail *= 1 - e; P.feet = [foot(0, 12 * (1 - e)), foot(1, -14 * (1 - e))];
    const from = at3(tip, look, -TO_TIP), H: V3 = [mixn(from[0], HEAD0[0] + 2, e), 6 * e, mixn(from[2], HEAD0[2] - 3, e)];
    headAt(P, H, norm([mixn(look[0], 1, e), -0.5 * e, mixn(look[2], -0.62, e)]), mixn(0.35, 1, e)); P.tilt = 24 * e; P.gape = 0; void Q;
  }
  return P;
}
/** TOCK. High beside him: she bends her neck over to her left, and sets the point of her beak on his claw. (`TOP`: where the top of it is, from her floor point.) */
export const TOCK = { long: 1.45, hit: 0.58, up: 1.04 } as const;
export const TOCK_AT: V3 = [21, 80, 96];
function tock(t: number): CrPose {
  const P = crFresh(), a = KN(t, [[0, 0], [0.42, 1, 'out'], [TOCK.up, 1], [TOCK.long, 0]]), k = KN(t, [[0.28, 1], [0.47, 1.12], [TOCK.hit, 0, 'in'], [TOCK.up, 0], [TOCK.up + 0.2, 1]]);
  P.yaw = 12 * a; P.roll = -7 * a; P.z = CR_Z - 2 * a; P.y = 5 * a; P.feet = [foot(0, 3 * a, 0, 5 * a), foot(1, 0)];
  const look = norm([0.12, 0.75, -0.62]), at: V3 = at3(TOCK_AT, look, -TO_TIP - 24 * k), H: V3 = [mixn(HEAD0[0], at[0], a), mixn(0, at[1], a), mixn(HEAD0[2], at[2], a)];
  headAt(P, H, norm([mixn(1, look[0], a), look[1] * a, mixn(-0.32, look[2], a)]), 1, norm([1 - 0.5 * a, 0.55 * a, 0.3 + 0.2 * a]));
  P.crown = 0.3 + 0.5 * a; P.eye = 1.1 + 0.4 * a; P.tail = 6 * a;
  return P;
}
const n30 = (long: number): number => Math.round(long * 30);
export const CR_IN: Record<string, Shown<CrPose>> = {
  veil: { n: 12, fps: 6, loop: true, pose: veiled, fine: [[0, 9]], view: 'toward' },
  shifts: { n: n30(SHIFTS.long), fps: 30, pose: shifts, view: 'toward' },
  peeks: { n: n30(PEEKS.long), fps: 30, pose: peeks, view: 'toward' },
  unfolds: { n: n30(UNFOLDS.long), fps: 30, pose: unfolds, fine: [[0.1, 0.3]], view: 'toward' },
  lands: { n: n30(LANDS.long), fps: 30, pose: lands, view: 'side' },
  claps: { n: n30(CLAPS.long), fps: 30, pose: claps, fine: [[0.06, 0.13], [0.34, 0.43], [0.64, 0.73]], view: 'side' },
  tock: { n: n30(TOCK.long), fps: 30, pose: tock, fine: [[0.44, 0.62]], view: 'toward' },
};

// ================================================================ THE GREAT WASHING TUB ================================================================
/** The yard's own wood, iron, linen and water (art/millrace_anew.ts RAMPS), seven tones a stuff. */
export const WOOD = ramp7('#1c1630', '#2f2443', '#4c3650', '#6c4c4e', '#966a54', '#c89a70', '#f0d6ae');
export const IRON = ramp7('#141228', '#24223f', '#383654', '#54506e', '#7c7286', '#b4a89c', '#f4e8d4');
const LINEN = ramp7('#684c7a', '#8a6486', '#b27c86', '#d69880', '#fcd89c', '#ffecc2', '#fffae6');
const WATER = ramp7('#1b2454', '#28427a', '#34508a', '#4668a0', '#6a8cb4', '#a8c0c8', '#fff0c4');
export const TUB = { r0: 52, r1: 60, h: 48, water: 40, thick: 4.5 } as const;
export interface TubPose {
  /** How far its staves are pushed apart (0 to 1); how it rocks (dots to its left, toward us). */
  swell: number;
  rock: [number, number];
  /** The water: how high it stands up in the middle; what is flung up out of it: how high, how far on (0 thrown to 1 back in); its rings' round. */
  heap: number;
  fling: number;
  on: number;
  round: number;
  /** He in it (over the floor under the tub's middle): nobody yet, or his claws, or his claws and his face. */
  lb: LbPose | null;
  face: boolean;
}
const wallR = (z: number, swell: number): number => mixn(TUB.r0, TUB.r1, z / TUB.h) * (1 + 0.1 * swell * Math.sin(Math.PI * clamp(z / TUB.h * 0.8 + 0.1)));
export function tubSolid(T: TubPose): Solid7 {
  const b = T.lb ? lobsterSolid(T.lb) : new Solid7();
  if (T.lb) {
    // (of him only what has come out of the water)
    const names = b.parts(), had = b.tris.splice(0), W0 = TUB.water, keep = T.face ? /^(claw|stalk|cup|eye|brow|whip|peg|beak|head|tooth|thorn|fork|back)/ : /^claw/;
    for (const t of had) {
      if (!keep.test(names[t.g])) continue;
      const c = t.p.reduce((s, p) => s + Math.hypot(p[0], p[1]), 0) / 3, z = t.p.reduce((s, p) => s + p[2], 0) / 3;
      if (c < TUB.r1 - 4 && z < W0) continue;
      b.tris.push(t);
    }
    if (!T.face) b.glows.length = 0;
  }
  const S = T.swell, move = (p: V3): V3 => [p[0] + T.rock[1] * (p[2] / TUB.h), p[1] + T.rock[0] * (p[2] / TUB.h), p[2]];
  // --- its staves: planks set up on end, no two alike, bent a little; two of them longer, a hole in each: its ears ---
  const N = 22;
  for (let j = 0; j < N; j++) {
    const ear = j === 5 || j === 16, one = hash(j, 3, 5), up = TUB.h + (ear ? 13 : 2.2 * (hash(j, 8, 2) - 0.5)), gap = (0.35 + 2.6 * S * (0.4 + 0.6 * hash(j, 5, 5))) / TUB.r1, a0 = ((j - 0.5) / N) * TAU + gap, a1 = ((j + 0.5) / N) * TAU - gap, off = S * 5 * hash(j, 2, 9);
    const m = b.stuff({ ramp: WOOD, gain: 1.45, lift: -0.02 + 0.16 * (one - 0.5), whole: 3, paint: (u, v, t) => {
      if (ear && u > 0.84 && u < 0.94 && v < 0.25 && Math.abs(v * 4 - 0.5) < 0.24) return -6;
      if (v > 0.25) return v < 0.5 || v > 0.75 ? -2 : -1;
      const w = v * 4;
      if (u < 0.1 + 0.06 * hash(j, 1, 1)) return -1;
      if (w < 0.1) return 1; if (w > 0.9) return -1;
      const g = Math.floor(w * 5), l = hash(g, j, 7);
      if (l > 0.55 && hash(Math.floor(u * 9 + l * 7), g + j * 5, 3) > 0.42) return -1;
      return one > 0.8 && Math.abs(u - 0.62) < 0.05 && Math.abs(w - 0.5) < 0.2 ? -2 : 0;
    } });
    const row = (z: number, r: number): V3[] => { const R = r + off, q = R - TUB.thick; return [[a1, R], [a0, R], [a0, q], [a1, q]].map(([a, d]) => move([Math.cos(a) * d, Math.sin(a) * d, z])); };
    b.loft(`stave${j}`, m, [row(0, wallR(0, S)), row(TUB.h * 0.5, wallR(TUB.h * 0.5, S)), row(TUB.h * 0.9, wallR(TUB.h * 0.9, S)), row(up, wallR(up, S))], { cap: [false, true] });
  }
  // --- two hoops of iron, a rivet in each ---
  for (const [k, z] of [[0, 9], [1, 36]] as const) {
    const m = b.stuff({ ramp: IRON, gain: 1.5, lift: 0.04, gloss: 0.95, shine: 1, whole: 2, paint: (u) => (hash(Math.floor(u * 40), k, 4) > 0.86 ? -1 : 0) }), R = (q: number, d: number): V3[] => Array.from({ length: 45 }, (_, i): V3 => { const a = (i / 44) * TAU; return move([Math.cos(a) * (wallR(q, S) + d + S * 3), Math.sin(a) * (wallR(q, S) + d + S * 3), q]); });
    const rows = [R(z - 2.8, 0.4), R(z - 2.8, 2), R(z + 2.8, 2), R(z + 2.8, 0.4)];
    b.loft(`hoop${k}`, m, rows[0].map((_, i) => rows.map((r) => r[i])), {});
    const a = 0.35 - 0.8 * k; b.ball(`rivet${k}`, m, move([Math.cos(a) * (wallR(z, S) + 2.4 + S * 3), Math.sin(a) * (wallR(z, S) + 2.4 + S * 3), z]), [1.6, 0, 0], [0, 1.6, 0], [0, 0, 1.6], 3, 6, 0.1);
  }
  // --- the water: it lies in it, dark, thin broken rings of light on it; struck from under, it stands up in the middle ---
  {
    const m = b.stuff({ ramp: WATER, gain: 0.7, lift: -0.16, least: 1, whole: 2, paint: (u, v, _t, p) => {
      const r = Math.hypot(p[0], p[1]), q = (r / 13 - T.round) % 1, w = q < 0 ? q + 1 : q, c = Math.floor(v * 30);
      return w < 0.16 && hash(c >> 1, Math.floor(r / 13 - T.round) & 7, 3) > 0.46 ? 3 : hash(c, Math.floor(r / 7), 6) > 0.9 ? 1 : 0;
    } });
    // (a round back of water, steep at its sides, not a cone; the water round its foot sinks)
    const H = (r: number, a: number): number => TUB.water + T.heap * (r < 30 ? (1 - (r / 30) ** 2) ** 1.6 : 0) * (0.88 + 0.24 * hash(Math.round(a * 1.6), 2, 2)) - 0.2 * T.heap * Math.exp(-(((r - 36) / 9) ** 2));
    const rows = [0.1, 5, 10, 15, 20, 25, 31, 39, 47, 55].map((r) => Array.from({ length: 21 }, (_, i): V3 => { const a = (i / 20) * TAU, q = Math.min(r, wallR(TUB.water, S) - 3); return move([Math.cos(a) * q, Math.sin(a) * q, H(q, a)]); }));
    b.loft('water', m, rows, { open: true, back: m });
    // (what is thrown up out of it: thick lumps, no two alike, torn off its top and back again)
    if (T.fling > 0.02) for (let i = 0; i < 8; i++) {
      const big = i < 4, a = i * 2.4 + 0.5, far = (big ? 5 + 12 * hash(i, 4, 4) : 14 + 24 * hash(i, 4, 4)) * (0.2 + T.on), up = big ? 0.62 + 0.3 * hash(i, 7, 1) : 0.7 + 0.6 * hash(i, 7, 1), z = TUB.water + T.fling * up * (4 * T.on * (1 - T.on)) + 2, r = (big ? 5.6 + 3 * hash(i, 2, 6) : 2 + 1.2 * hash(i, 2, 6)) * (1 - 0.35 * T.on) * Math.min(1, T.fling / 24);
      if (z < TUB.water + 4) continue;
      // (long the way it flies: upward, then over and down)
      const v = 1 - 2 * T.on, w = norm([Math.cos(a) * 0.5, Math.sin(a) * 0.5, 1.3 * v]), x = sq([0.3, 0.2, 1], w), y: V3 = [w[1] * x[2] - w[2] * x[1], w[2] * x[0] - w[0] * x[2], w[0] * x[1] - w[1] * x[0]], c = move([Math.cos(a) * far, Math.sin(a) * far, z]);
      b.ball(`drop${i}`, m, c, [x[0] * r, x[1] * r, x[2] * r], [y[0] * r * 0.8, y[1] * r * 0.8, y[2] * r * 0.8], [w[0] * r * 1.45, w[1] * r * 1.45, w[2] * r * 1.45], 4, 7, 0.16);
    }
  }
  // --- a sheet still hanging over its rim on her far side, and the ridged board one rubs it on ---
  {
    const l = b.stuff({ ramp: LINEN, gain: 1.4, lift: 0.02, whole: 4, paint: (u, _v) => (u > 0.9 ? -1 : 0) }), a0 = 98 * D, R = wallR(TUB.h, S);
    const rows = [[-9, -8], [-3, 2.5], [2.5, 3], [5, -10], [5.6, -24], [6.2, -33]].map(([d, z], i) => Array.from({ length: 7 }, (_, j): V3 => { const a = a0 + (j / 6) * 40 * D, f = 1.5 * Math.sin(j * 1.9 + 0.6) * (i > 1 ? 1 : 0.3); return move([Math.cos(a) * (R + d + f), Math.sin(a) * (R + d + f), TUB.h + z + (i === 5 ? 3 * hash(j, 6, 2) : 0)]); }));
    b.loft('over', l, rows, { open: true, back: l, dk: (_i, j) => (j % 2 ? 0.08 : -0.1) });
    const w = b.stuff({ ramp: WOOD, gain: 1.45, lift: 0.08, whole: 2 }), tin = b.stuff({ ramp: IRON, gain: 1.3, lift: 0.16, gloss: 0.9, shine: 1, paint: (u) => ((u * 9) % 1 < 0.4 ? -2 : 0) });
    const c = (x: number, z: number): V3 => move([-42 - z * 0.24, -20 + x, 34 + z]);
    b.loft('board', tin, [2, 26].map((z) => [c(-10, z), c(10, z)]), { open: true, back: tin });
    for (const x of [-12, 12]) b.loft(`rail${x}`, w, along([{ p: c(x, -4), x: 2.2, y: 2.2 }, { p: c(x, 31), x: 2.2, y: 2.2 }], [1, 0, 0], 4, 45), { cap: [true, true] });
    b.loft('top', w, along([{ p: c(-14, 28), x: 2.6, y: 2.6 }, { p: c(14, 28), x: 2.6, y: 2.6 }], [0, 0, 1], 4, 45), { cap: [true, true] });
  }
  return b;
}
export const TUB_CANVAS = { w: 460, h: 420, ax: 230, ay: 230 } as const;
export function paintTub(T: TubPose, view: PaintView): Painted7 {
  const st = stage(view, TUB_CANVAS.ax, TUB_CANVAS.ay, TUB_CANVAS), px: Px = paint7(tubSolid(T), st, [], TUB_CANVAS.w, TUB_CANVAS.h, null).px;
  return { px, at: st.at, ax: TUB_CANVAS.ax, ay: TUB_CANVAS.ay };
}

// ================================================================ HIM IN IT ================================================================
const quiet = (t: number): TubPose => ({ swell: 0, rock: [0, 0], heap: 0, fling: 0, on: 0, round: t, lb: null, face: false });
/** She claps; the water jumps, three times, each time higher (HOPS.hits: a moment after her beak). */
export const HOPS = { long: 1.15, hits: [0.14, 0.44, 0.74], high: [18, 27, 40] } as const;
function hops(t: number): TubPose {
  const P = quiet(t * 0.9), i = HOPS.hits.reduce((n, h, k) => (t >= h ? k : n), -1);
  if (i < 0) return P;
  const a = t - HOPS.hits[i], big = HOPS.high[i], long = i === 2 ? 0.4 : 0.3;
  P.heap = 0.8 * big * KN(a, [[0, 0.2], [0.05, 1, 'out'], [0.14, 0.4], [0.2, -0.25], [0.3, 0.1], [0.4, 0]]); P.fling = big * 2.1; P.on = clamp(a / long); if (P.on >= 1) P.fling = 0;
  P.round = t * 2.4; P.rock = [1.2 * Math.sin(a * 60) * Math.exp(-a * 14) * (i + 1), 0];
  return P;
}
/** His arms, told where they are over the floor. */
const over = (P: LbPose, hand: V3, fwd: V3, up: V3, open: number, elbow?: V3): Arm => ({ hand: ownOf(P, hand), fwd: ownWay(P, norm(fwd)), up: ownWay(P, norm(up)), open, elbow });
/** A CLAW COMES OVER THE RIM, THEN THE OTHER, far too large for that tub; between them two eyes; its staves creak and give. */
export const COMES = { long: 1.1, cut: 0.2, crush: 0.62, eyes: 0.72 } as const;
const curled = [30, 62, 88, 106, 118, 124];
function inside(rise: number): LbPose {
  const P: LbPose = { ...lbStand(0), x: mixn(-20, -14, rise), y: 0, z: mixn(-34, 26, rise), pitch: mixn(-10, -27, rise), loose: true, tail: curled.slice(), wag: [0, 0, 0, 0, 0, 0], fan: 0.3 };
  P.feet = LB_FEET.map((_, i): V3 => { const r = i >> 1, s = i % 2 ? -1 : 1; return [[26, 12, -4, -16][r], s * 26, -26]; });
  return P;
}
/** One of the two: up out of the water, gaping, and down over the rim, `h`: when it strikes it. `s`: his left (1) or his right. */
function reaches(P: LbPose, t: number, h: number, s: number): Arm {
  const a = t - h, y = s > 0 ? 29 : -30, big = s > 0 ? 0 : 3;
  const hand = KV(a, [[-0.2, [16, y * 0.7, 2]], [-0.1, [26, y * 0.85, 46], 'out'], [-0.05, [32, y * 0.9, 66 + big], 'out'], [0, [63, y, 57 + big], 'in'], [0.08, [64, y, 55 + big]], [0.3, [64, y, 56 + big]]]);
  const fwd = KV(a, [[-0.2, [0.1, 0.05 * s, 1]], [-0.05, [0.28, 0.08 * s, 1]], [0, [0.8, 0.14 * s, -0.56], 'in'], [0.3, [0.78, 0.12 * s, -0.6]]]), up = KV(a, [[-0.2, [-1, 0, 0.1]], [-0.05, [-1, 0, 0.3]], [0, [0.56, 0, 0.8], 'in']]);
  return over(P, hand, fwd, up, KN(a, [[-0.2, 0.2], [-0.08, 0.9, 'out'], [0, 0.55, 'in'], [0.05, 0.12]]), [-0.2, s * 0.7, 0.8]);
}
function comes(t: number): TubPose {
  const S = COMES, e = sm((t - S.eyes) / 0.24), P = quiet(t * 1.6), L = inside(e), c = t - S.cut, k = t - S.crush;
  L.arms = [reaches(L, t, S.cut, 1), t < S.crush - 0.2 ? over(L, [10, -20, -20], [0, 0, 1], [-1, 0, 0], 0) : reaches(L, t, S.crush, -1)];
  // (the feelers lie along the rim, then stand up)
  L.ants = L.ants.map((l) => l.map(([r, q], i): [number, number] => [r + 24 - 6 * i, q + 26 + 8 * i])) as LbPose['ants'];
  L.eyes = e * (1 + 0.5 * sm((t - 0.9) / 0.1)); L.chew = t * 3;
  const tr = shake(t, S.crush + 0.02, S.long, 1.4 * sm((t - S.crush) / 0.4), 1);
  P.lb = L; P.face = e > 0.02;
  P.swell = KN(t, [[S.cut, 0], [S.cut + 0.03, 0.14, 'out'], [S.crush, 0.12], [S.crush + 0.03, 0.42, 'out'], [0.86, 0.46], [S.long, 1.0, 'in']]);
  P.rock = [tr + (c > 0 ? 3 * Math.exp(-c * 9) * Math.cos(c * 30) : 0) - (k > 0 ? 5 * Math.exp(-k * 8) * Math.cos(k * 28) : 0), (c > 0 ? 2.5 * Math.exp(-c * 8) : 0) + (k > 0 ? 4 * Math.exp(-k * 7) : 0)];
  P.heap = 7 * Math.exp(-((t / 0.12) ** 2)) + (k > -0.2 ? 9 * Math.exp(-(((k + 0.14) / 0.07) ** 2)) : 0) + 5 * e; P.fling = c > -0.12 && c < 0.2 ? 26 : k > -0.12 && k < 0.24 ? 34 : 0; P.on = clamp((c < 0.2 ? c + 0.12 : k + 0.12) / 0.34);
  return P;
}
/** It is gone from round him: his claws drop, his back comes down, all he had folded under him goes out; there he stands. */
export const RISES = { long: 0.6 } as const;
function rises(t: number): LbPose {
  const F = comes(COMES.long).lb!, S = lbStand(0), u = clamp(t / 0.17), e = u * u, w = sm((t - 0.06) / 0.4), P: LbPose = { ...S, arms: [S.arms[0], S.arms[1]] };
  P.x = mixn(F.x, 0, w); P.z = KN(t, [[0, F.z], [0.05, F.z + 7, 'out'], [0.2, LB_Z - 9, 'in'], [0.36, LB_Z + 3], [RISES.long, LB_Z]]); P.pitch = KN(t, [[0, F.pitch], [0.2, 5, 'in'], [0.36, -3], [RISES.long, 0]]);
  const hold = (a: Arm, b2: Arm): Arm => ({ hand: KV(e, [[0, a.hand], [1, b2.hand, 'lin']]), fwd: KV(e, [[0, a.fwd], [1, b2.fwd, 'lin']]), up: KV(e, [[0, a.up], [1, b2.up, 'lin']]), open: mixn(a.open, KN(t, [[0.17, 0.6], [0.3, 0.7], [RISES.long, 0.14]]), e), elbow: u < 1 ? a.elbow : undefined });
  P.arms = [hold(F.arms[0], CUT0), hold(F.arms[1], CRUSH0)];
  P.loose = false; P.feet = LB_FEET.map((f, i): V3 => { const q = sm(clamp((t - 0.02 - 0.02 * (i >> 1)) / 0.17)); return [mixn(f[0] * 0.5, f[0], q), mixn(f[1] * 0.56, f[1], q), 12 * Math.sin(Math.PI * q)]; });
  P.tail = curled.map((d, i) => { const q = sm((t - 0.08 - 0.03 * i) / 0.32); return mixn(d, S.tail[i] - 12 * Math.sin(Math.PI * q) * (i / 5), q); }); P.fan = KN(t, [[0, 0.3], [0.4, 1.2], [RISES.long, 0.6]]);
  P.ants = S.ants.map((l) => l.map(([r, q], i): [number, number] => [r + 20 * (1 - w), q + 34 * (1 - w) * (i / 3)])) as LbPose['ants']; P.eyes = 1.5 - 0.4 * w; P.chew = t * 3;
  return P;
}
/** He lifts the crusher to her, shut, its back up; it is knocked down a little by her beak; he has it down again. */
export const OFFERS = { long: 1.45 } as const;
function offers(t: number): LbPose {
  const S = lbStand(0), k = KN(t, [[0, 0], [0.4, 1.04, 'out'], [0.5, 1], [TOCK.up, 1], [OFFERS.long, 0]]), nod = t > TOCK.hit ? Math.exp(-(t - TOCK.hit) * 9) * Math.cos((t - TOCK.hit) * 26) : 0, P: LbPose = { ...S, arms: [{ ...S.arms[0] }, S.arms[1]] };
  P.pitch = -8 * k; P.z = LB_Z + 4 * k; P.x = -3 * k; P.roll = 4 * k; P.yaw = -7 * k;
  // (held out to her on its side, that all of it is seen: a fist to be knocked)
  const at = ownOf(P, [56, -58, 77 - 5 * nod]), q = sm(k);
  P.arms[1] = { hand: KV(q, [[0, CRUSH0.hand], [0.5, [74, -50, 16], 'lin'], [1, at, 'lin']]), fwd: KV(q, [[0, CRUSH0.fwd], [0.5, [0.8, -0.55, 0.2], 'lin'], [1, ownWay(P, norm([0.25, -0.93, 0.25 - 0.08 * nod])), 'lin']]), up: KV(q, [[0, CRUSH0.up], [1, ownWay(P, norm([0.12, 0.26, 0.95])), 'lin']]), open: mixn(0.16, 0.03, q), elbow: [-0.3, -1, 0.2] };
  P.feet = LB_FEET.map((f, i): V3 => [f[0], f[1], i < 2 ? 5 * k : 0]); P.tail = S.tail.map((d, i) => d - (4 + 2 * i) * k);
  P.ants = S.ants.map((l, s) => l.map(([r, e], i): [number, number] => (s ? [r + (34 + 8 * i) * k, e + (44 - 4 * i) * k] : [r - 4 * k, e + 14 * k * (1 - i / 4)]))) as LbPose['ants']; P.eyes = 1 + 0.4 * k;
  return P;
}
export const TUBS = ['soak', 'hops', 'comes'] as const;
const onFloor = (l: string): ((t: number) => LbPose) => LB[l].pose;
void onFloor; void sq; void len;
export const LB_IN: Record<string, Shown<LbPose> | Shown<TubPose>> = {
  soak: { n: 8, fps: 5, loop: true, pose: (t) => quiet(t / 1.6), fine: [[0, 9]], view: 'toward' },
  hops: { n: n30(HOPS.long), fps: 30, pose: hops, fine: [[0.12, 0.22], [0.42, 0.52], [0.72, 0.84]], view: 'toward' },
  comes: { n: n30(COMES.long), fps: 30, pose: comes, fine: [[0.06, 0.24], [0.48, 0.68], [0.94, 1.1]], view: 'toward' },
  rises: { n: n30(RISES.long), fps: 30, pose: rises, fine: [[0, 0.24]], view: 'toward' },
  offers: { n: n30(OFFERS.long), fps: 30, pose: offers, fine: [[0.56, 0.7]], view: 'toward' },
};
export function entrancePainted(who: 'lb' | 'cr', list: string, i: number): Painted7 {
  const m = (who === 'lb' ? LB_IN : CR_IN)[list], view = EIGHT_VIEW[m.view], P = m.pose(i / m.fps);
  if (who === 'cr') return paintCr(P as CrPose, view);
  return (TUBS as readonly string[]).includes(list) ? paintTub(P as TubPose, view) : paintLb(P as LbPose, view);
}
void ENEMY_RIM; void ring;
