// THE CANTOR'S FIGHT DONE OVER (CANTOR_FIGHT, off; the drawn plan: docs/audit/2026-12-23/cantor-fight/): the same man (cantor_anew.ts) with a bell as big as a
// man's chest and pipes that rise; his moves, as they are played by godot/scripts/act1/cantor_fight.gd. Baked by tools/bake_cantor_fight.ts.
//   toll    the bell thrown over his head and he after it, off his feet; it lies on the rock and he hauls at it
//   sand    the staff rammed in and left standing, both arms up, he sings into the rock
//   shout   a breath that bends him back; double over his knees
//   down    his own voice in his face: thrown back, on his knees, up again
//   point   he leads: the bare hand up, and out at one of them
//   chord   the pipes rise while he fills himself; then all of it at once
//   empty   he hangs on his staff
import { CANTOR_BODY, CANTOR_REST, CANTOR_STAND_LONG, CANTOR_WALK, FOOT0, G0, HAND0, LHAND0, curve, holding, offShoulder } from './cantor';
import { ANEW_CANVAS, BELL_LONG, LOOK0, PINK_GLOW, RAMPS, anewStage, bellAt, paintAnew } from './cantor_anew';
import type { Look } from './cantor_anew';
import { lookOf, momentAnew } from './cantor_anew_moves';
import { Solid7, along, paint7, ring } from './anew_solid';
import { ENEMY_RIM } from './mkit';
import { add, lerp3, len, mul, norm, solve, sub } from './skeleton';
import type { Bones, Posed, Skeleton, V3 } from './skeleton';
import type { Px } from '../engine/px';
import type { WuSide } from './warrior_up';

const B = CANTOR_BODY, R = CANTOR_REST;
export const BELL_K = 2.5;
/** The bell as it comes down on the rock: for a moment the largest thing in the picture; hauled out it is his own size again. */
export function bellSwell(t: number): number { const k = (a: number, b: number): number => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); }; return 1 + 1.0 * k(0.72, 0.9) - 0.55 * k(1.06, 1.4) - 0.45 * k(1.6, 1.95); }
/** A moment of a move: his bones, `H` where his right hand is off its shoulder, `U` the staff's way, `g` how far up it he holds it, `on` how much of it is
 *  planted (its foot at `F`), `l` how far his left hand is on it, `lg` how far under the right; and of his look what is said. */
type Num = Partial<Record<Exclude<keyof Bones, 'lhIn' | 'rhIn' | 'rhx' | 'rhy' | 'rhz' | 'pt' | 'wAz' | 'wEl'>, number>>;
interface Beat extends Num { t: number; H?: V3; U?: V3; F?: V3; g?: number; on?: number; l?: number; lg?: number; jaw?: number; sing?: number; open?: number; shake?: number; fling?: number; swing?: number; clap?: number; rise?: number; W?: V3; N?: readonly [number, number] }
const S0 = momentAnew('stand', 0).q;
const BASE: Record<string, number> = { H0: HAND0[0], H1: HAND0[1], H2: HAND0[2], U0: 0, U1: 0, U2: 1, F0: FOOT0[0], F1: FOOT0[1], F2: 0, g: G0, on: 1, l: 0, lg: 10, jaw: 0, sing: 0.3, open: 0.16, shake: 0, fling: 0, swing: 0, clap: 0, rise: 0, W0: 0, W1: 0, W2: 0, N0: 0, N1: 0 };
const flat = (b: Beat): Record<string, number> => { const o: Record<string, number> = {}; for (const [k, v] of Object.entries(b)) if (Array.isArray(v)) v.forEach((q: number, i: number) => { o[k + i] = q; }); else if (k !== 't') o[k] = v as number; return o; };
type At = (t: number) => Record<string, number>;
/** Smooth ways through what the beats say (what a beat does not say, it is on its way to); `begin`, `end`: whether he stands as he begins and ends. */
function through(beats: readonly Beat[], begin = true, end = true): At {
  const rows = beats.map((b) => ({ t: b.t, v: flat(b) })), keys = new Set(rows.flatMap((r) => Object.keys(r.v)));
  const stand = (k: string): number => BASE[k] ?? (S0 as unknown as Record<string, number>)[k] ?? 0;
  const ways = [...keys].map((k) => {
    const pts = rows.filter((r) => k in r.v).map((r) => [r.t, r.v[k]] as const);
    if (begin && pts[0][0] > 0) pts.unshift([0, stand(k)]);
    if (end) pts.push([beats[beats.length - 1].t + 1e-3, stand(k)]);
    return [k, pts.length > 1 ? curve(pts) : (): number => pts[0][1]] as const;
  });
  return (t) => Object.fromEntries(ways.map(([k, f]) => [k, f(t)]));
}
export interface Move { long: number; fps: number; pace: readonly (readonly [number, number])[]; at: At; more?: (t: number, L: Look) => Partial<Look> }
const ringing = (t: number, k: number, f = 24): number => (t < 0 ? 0 : k * Math.exp(-t * 3) * Math.sin(t * f));

/** THE TOLL: its times (seconds): off his feet, the bell on the rock, its echo, up again. */
export const TOLL = { up: 0.42, hit: 0.9, echo: 1.7, long: 2.1 } as const;
const T = TOLL;
const toll = through([
  { t: 0.2, px: -7, pz: -13, pitch: 14, bend: 12, twist: -14, faceUp: -2, H: [-3, -6, -6], U: [-0.5, -0.25, 0.8], g: 26, on: 0, l: 1, lg: 9, fling: 0.35, lfx: 1.6, lfz: 0, lfp: 0, rfx: -1, rfz: 0, rfp: 0, jaw: 0.1 },
  { t: T.up, px: -2, pz: 3, pitch: -10, bend: -14, twist: -4, faceUp: 10, H: [-4, 5, 26], U: [-0.92, 0.05, 0.35], g: 18, l: 1, lg: 9, fling: 0.8, lfx: 14, lfz: 6, lfp: -6, rfx: -10, rfz: 4, rfp: 40, jaw: 0.35, sing: 0.8, open: 0.4 },
  { t: 0.66, px: -4, pz: 14, pitch: -16, bend: -22, faceUp: 14, H: [-2, 6, 32], U: [-0.62, 0.1, 0.78], g: 14, l: 1, lg: 9, fling: 0.85, lfx: 20, lfz: 12, lfp: -10, rfx: -22, rfz: 16, rfp: 46, jaw: 0.6, clap: -1.2, sing: 0.9, open: 0.4, W: [-8, 0, 0] },
  { t: 0.82, px: 6, pz: 8, pitch: 4, bend: 2, faceUp: 8, H: [10, 6, 32], U: [0.3, 0.02, 0.95], g: 12, l: 1, lg: 9, fling: 0.95, lfx: 34, lfz: 10, lfp: -6, rfx: -14, rfz: 8, rfp: 46, jaw: 0.95, sing: 1, W: [-11, 0, 0] },
  { t: T.hit, px: 30, pz: -17, pitch: 30, bend: 30, twist: 0, faceUp: 12, H: [26, 4, 9], U: [1, -0.08, -0.25], g: 12, l: 1, lg: 9, fling: 1, lfx: 46, lfz: 0, lfp: 0, rfx: -8, rfz: 0, rfp: 46, jaw: 1, clap: 1.2, sing: 1.1, open: 0, W: [-4, 0, 0] },
  { t: T.hit + 0.12, px: 33, pz: -18, pitch: 31, bend: 32, H: [26, 4, 8], U: [1, -0.08, -0.25], g: 12, lfx: 48, jaw: 0.7, W: [0, 0, 0] },
  { t: 1.24, px: 20, pz: -16, pitch: 10, bend: 12, faceUp: 0, faceTurn: 22, H: [25, 2, 0], U: [1, -0.1, -0.2], g: 17, l: 1, lg: 9, fling: 1, lfx: 46, lfp: -8, rfx: -10, rfp: 30, jaw: 0.1, sing: 0.45 },
  { t: 1.46, px: 28, pz: -15, pitch: 24, bend: 26, faceTurn: 8, H: [23, 2, 2], U: [1, -0.1, -0.24], g: 15, lfx: 46, lfp: 0, rfx: -8, rfp: 40 },
  { t: 1.72, px: 10, pz: -12, pitch: -2, bend: 2, faceTurn: 0, H: [20, 0, 4], U: [0.96, -0.08, 0.1], g: 26, on: 0, l: 1, lg: 10, fling: 0.8, lfx: 40, lfp: -4, rfx: -6, rfp: 10, clap: 0.6 },
  { t: 1.92, px: 3, pz: -3, H: [8, -6, -4], U: [0.3, 0, 1], g: 40, on: 0.2, l: 0.4, fling: 0.1, lfx: 10, lfz: 5, rfx: -1.2, rfp: 0, rfz: 0 }, { t: T.long, on: 1, lfz: 0, l: 0 },
]);
/** THE SHOUT IN HIS OWN FACE. */
export const DOWN = { long: 2.9 } as const;
const down = through([
  { t: 0.08, px: -14, pz: -9, pitch: -26, bend: -30, faceUp: 44, faceTurn: 18, H: [10, -14, 14], U: [-0.42, -0.3, 0.86], g: 38, on: 0, lfx: 14, lfz: 4, lfp: -14, rfx: -26, rfz: 0, rfp: 0, jaw: 1, sing: 0.9, open: 1.2, shake: 2.2, swing: 0.9, clap: 1.3, W: [-16, 0, 6], N: [0.18, 0.1] },
  { t: 0.3, px: -24, pz: -16, pitch: -14, bend: -18, faceUp: 30, H: [14, -14, 6], U: [-0.15, -0.35, 0.92], g: 40, lfx: -2, lfz: 0, lfp: 0, rfx: -40, rfp: 10, jaw: 0.6, open: 0.4, shake: 1.2, W: [-6, 0, 2] },
  { t: 0.52, px: -22, pz: -30, pitch: 22, bend: 26, faceUp: -22, faceTurn: 0, H: [20, -8, 2], U: [0.06, -0.05, 1], g: 30, on: 0, l: 0.9, lg: 9, lfx: 2, rfx: -44, rfp: 60, jaw: 0.25, sing: 0.12, open: -0.2, shake: 0.5, swing: 0.4, W: [0, 0, 0], N: [0.05, 0.2] },
  { t: 0.8, px: -21, pz: -33, pitch: 30, bend: 38, faceUp: -48, H: [19, -6, 6], g: 30, N: [-0.08, 0.26] }, { t: 1.25, pitch: 27, bend: 33, faceUp: -36, faceTurn: 16, H: [19, -6, 5], N: [0.07, 0.24], jaw: 0.4, swing: 0.1 },
  { t: 1.7, pitch: 30, bend: 38, faceUp: -48, faceTurn: -14, H: [19, -6, 6], N: [-0.07, 0.26], jaw: 0.15 }, { t: 2.15, px: -21, pz: -32, pitch: 27, bend: 32, faceUp: -26, faceTurn: 0, H: [19, -6, 7], l: 1, lfx: 2, rfx: -44, rfp: 60, N: [0, 0.2], jaw: 0.3 },
  { t: 2.5, px: -9, pz: -14, pitch: 14, bend: 14, faceUp: 6, H: [16, -7, 0], U: [0, 0, 1], g: 44, on: 0.4, l: 0.8, lfx: 1.6, rfx: -14, rfz: 4, rfp: 26, N: [0, 0] }, { t: DOWN.long, on: 1, l: 0, rfz: 0, rfp: 0 },
]);
/** HE LEADS THEM: the hand out, held, down. */
export const POINT = { out: 0.34, long: 1.7 } as const;
const point = through([
  { t: 0.16, pz: 3, pitch: -9, bend: -14, faceUp: 14, lhx: 6, lhy: 14, lhz: 34, le: -10, jaw: 0.2, sing: 0.7, open: 0.4 },
  { t: POINT.out, px: 7, pz: -3, pitch: 7, bend: 9, faceUp: 8, faceTurn: 0, twist: -14, lhx: 34, lhy: 3, lhz: 11, le: -10, lfx: 16, lfz: 0, jaw: 0.7, sing: 1, open: 0.7, shake: 0.4, swing: 0.3 },
  { t: 0.62, px: 5, pz: -2, pitch: 5, bend: 6, faceUp: 10, lhx: 33, lhy: 4, lhz: 14, lfx: 16, jaw: 0.75, sing: 1, shake: 0.2 }, { t: 1.12, px: 6, pz: -2, pitch: 6, bend: 7, faceUp: 10, twist: -14, lhx: 34, lhy: 4, lhz: 12, le: -10, lfx: 16, jaw: 0.6, sing: 1, open: 0.6 },
  { t: 1.34, pz: 0, pitch: -3, bend: -4, lhx: 18, lhy: 16, lhz: 14, lfx: 9, lfz: 5, jaw: 0.1 }, { t: POINT.long, lfz: 0 },
]);
/** THE CHORD: he fills himself; all of it; and then he is empty. */
export const CHORD = { hit: 2.0, out: 0.75, long: 3.05 } as const;
const HANG: Beat = { t: 0, px: 8, pz: -20, pitch: 34, bend: 38, faceUp: -44, faceTurn: 0, lfx: 20, lfz: 0, rfx: -14, rfz: 0, rfp: 40, H: [20, 0, 8], U: [0.1, 0, 1], F: [30, -8, 0], g: 34, on: 1, l: 1, lg: 9, jaw: 0.3, sing: 0.1, open: -0.2, shake: 0, rise: 0, N: [0.05, 0.24], W: [0, 0, 0], lhx: LHAND0[0], lhy: LHAND0[1], lhz: LHAND0[2] };
const chord = through([
  { t: 0.25, px: 4, pz: -8, pitch: 12, bend: 14, faceUp: -10, lhx: 16, lhy: 6, lhz: -8, jaw: 0, rise: 0, open: 0 }, { t: 0.7, px: -6, pz: 1, pitch: -8, bend: -16, faceUp: 18, lhx: 2, lhy: 18, lhz: 14, rise: 0.35, open: 0.8, sing: 0.7, jaw: 0.1, W: [4, 0, 0] },
  { t: 1.3, px: -13, pz: 2, pitch: -14, bend: -28, faceUp: 28, lhx: -5, lhy: 20, lhz: 18, rise: 0.75, open: 1, sing: 0.85, shake: 0.2, W: [6, 0, 0], H: [9, -10, -8] }, { t: 1.86, px: -18, pz: 2, pitch: -20, bend: -36, faceUp: 34, lhx: -10, lhy: 20, lhz: 21, rise: 0.9, open: 1.1, sing: 1, shake: 0.5, W: [8, 0, 0], H: [11, -10, -6] },
  { t: CHORD.hit, px: 4, pz: 6, pitch: 2, bend: -4, faceUp: 20, lhx: 6, lhy: 12, lhz: 33, rise: 1, open: 1.3, sing: 1.45, jaw: 1.08, shake: 0.5, W: [0, 0, 9], H: [8, -10, 2], N: [0, 0] }, { t: CHORD.hit + CHORD.out * 0.5, pz: 7, pitch: 0, bend: -8, faceUp: 24, lhx: 4, lhy: 12, lhz: 34, rise: 1, open: 1.2, sing: 1.45, jaw: 1.08, shake: 0.8, W: [0, 0, 10] },
  { t: CHORD.hit + CHORD.out, px: 3, pz: 4, pitch: 2, bend: -4, faceUp: 14, lhx: 6, lhy: 11, lhz: 28, rise: 0.85, open: 0.8, sing: 1.1, jaw: 0.9, shake: 0.6, W: [0, 0, 5], on: 1, H: [10, -9, -2], F: [FOOT0[0], FOOT0[1], 0] }, { ...HANG, t: CHORD.long },
], true, false);
export const EMPTY = { long: 3.0 } as const;
const empty = through([HANG, { t: 0.45, pz: -21, pitch: 37, bend: 43, faceUp: -54, jaw: 0.75, N: [0.02, 0.32], shake: 0.7 }, { t: 0.75, pz: -20, pitch: 34, bend: 38, faceUp: -42, jaw: 0.2, N: [0.05, 0.24], shake: 0 }, { t: 1.2, pz: -19, pitch: 32, bend: 34, faceUp: -36, faceTurn: 12, jaw: 0.1, N: [0.08, 0.22] }, { t: 1.5, pz: -21, pitch: 37, bend: 43, faceUp: -54, faceTurn: 0, jaw: 0.75, N: [0.02, 0.32], shake: 0.7 }, { t: 1.85, pz: -20, pitch: 34, bend: 37, faceUp: -40, jaw: 0.15, N: [0.05, 0.22], shake: 0 },
  { t: 2.35, px: 8, pz: -18, pitch: 30, bend: 32, faceUp: -24, H: [20, 0, 8], g: 34, l: 1, lfx: 20, rfx: -14, rfp: 40, F: [30, -8, 0], N: [0, 0.14], rise: 0 }, { t: 2.7, px: 4, pz: -7, pitch: 12, bend: 12, faceUp: 4, l: 0.6, lfx: 9, lfz: 5, rfx: -4, rfp: 10, F: [16, FOOT0[1], 0], N: [0, 0] }, { t: EMPTY.long, lfz: 0, rfp: 0 }], false, true);

/** THE SAND SINGS, THE SHOUT, HIS STAND, HIS WALK, STRUCK, HIS END: his own of before (cantor_anew_moves.ts), at their own moments; the sand's note held. */
export const SAND = { plant: 0.4, up: 0.75, hold: 2.62, long: 3.35 } as const;
const SHOUT_LONG = 2.2;
const old: Record<string, { of: string; from: (t: number) => number; more?: (t: number) => Partial<Look> }> = {
  idle: { of: 'stand', from: (t) => t }, walk: { of: 'walk', from: (t) => t }, reel: { of: 'reel', from: (t) => t }, die: { of: 'dying', from: (t) => t }, shout: { of: 'shout', from: (t) => t, more: (t) => ({ rise: 0.16 * Math.max(0, Math.min(1, (t - 0.3) / 0.5)) * Math.max(0, Math.min(1, (1.7 - t) / 0.3)) }) },
  sand: { of: 'rockfall', from: (t) => (t < 0.8 ? t : t < SAND.hold ? 0.8 + 1.05 * (0.5 - 0.5 * Math.cos((Math.PI * (t - 0.8)) / (SAND.hold - 0.8))) : 1.87 + (t - SAND.hold)), more: (t) => ({ rise: 0.45 * Math.max(0, Math.min(1, (t - 1.3) / 1.0)) * Math.max(0, Math.min(1, (SAND.hold + 0.3 - t) / 0.3)) }) },
};
const mv = (at: At, long: number, pace: Move['pace']): Move => ({ long, fps: 30, pace, at });
export const NEW: Record<string, Move> = {
  toll: mv(toll, T.long, [[0, 15], [0.4, 30], [1.0, 15]]), down: mv(down, DOWN.long, [[0, 30], [0.27, 15], [0.8, 7.5], [2.13, 15]]), point: mv(point, POINT.long, [[0, 30], [0.4, 10], [1.1, 15]]),
  chord: mv(chord, CHORD.long, [[0, 15], [0.8, 10], [1.8, 30], [2.1, 15]]), empty: mv(empty, EMPTY.long, [[0, 10], [2.2, 15]]),
};
/** Each list as the game plays it: how many pictures at how many a second, and how often it is painted, by from when. */
export const CF_LISTS: readonly { name: string; n: number; fps: number; pace: Move['pace'] }[] = [
  { name: 'idle', n: 32, fps: 10, pace: [[0, 10]] }, { name: 'walk', n: CANTOR_WALK.frames, fps: CANTOR_WALK.fps, pace: [[0, 16]] }, { name: 'reel', n: 22, fps: 30, pace: [[0, 15]] }, { name: 'die', n: 53, fps: 20, pace: [[0, 20]] },
  { name: 'shout', n: Math.round(SHOUT_LONG * 30) + 1, fps: 30, pace: [[0, 15], [0.6, 15], [0.9, 30], [1.13, 15]] }, { name: 'sand', n: Math.round(SAND.long * 30) + 1, fps: 30, pace: [[0, 30], [0.5, 15], [0.8, 10], [SAND.hold, 15]] },
  ...Object.entries(NEW).map(([name, m]) => ({ name, n: Math.round(m.long * 30) + 1, fps: 30, pace: m.pace })),
];
export function paintedAt(pace: Move['pace'], t: number): number { let on = pace[0]; for (const p of pace) if (t >= p[0] - 1e-6) on = p; return on[0] + Math.floor((t - on[0]) * on[1] + 1e-4) / on[1]; }

/** HOW THE BELL COMES DOWN: in the last three pictures before it strikes it swings round on its hook and lands on its mouth, broad gold side to whoever looks on; it stands in the
 *  hole it has made while he hauls, rocking toward him so that its rim lifts and the clapper swings under it; with him up again it hangs as ever.
 *  `down`: how far it is round (0 to 1); `tip`: how far it leans toward him (radians); `deep`: how deep its lip is in the ground (dots). */
export function bellFalls(t: number): { down: number; tip: number; deep: number } {
  const k = (a: number, b: number): number => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
  const down = k(0.79, 0.895) * (1 - k(1.56, 1.84)), since = t - T.hit, haul = k(1.02, 1.24) * (1 - 0.6 * k(1.24, 1.4)) + 0.9 * k(1.4, 1.56);
  return { down, tip: since < 0 ? -0.5 * (1 - down) : 0.12 * Math.exp(-since * 9) * Math.sin(since * 40) + 0.34 * haul, deep: 7 * down * (1 - 0.5 * haul) };
}
export interface Moment5 { s: Skeleton; L: Look }
function solved(m: Move, t: number, U2?: number, aside = 0): { s: Skeleton; v: Record<string, number>; foot: V3; up: V3 } {
  const v = m.at(Math.max(0, Math.min(m.long, t))), p: Record<string, unknown> = { ...S0 };
  for (const k of Object.keys(v)) if (!(k in BASE)) p[k] = v[k];
  const q = (k: string): number => v[k] ?? BASE[k], body = { ...R, ...p, rhIn: 0, rhx: HAND0[0], rhy: HAND0[1], rhz: HAND0[2] } as unknown as Posed;
  const s0 = solve(B, body), H = offShoulder(s0, false, [q('H0'), q('H1'), q('H2')]), F: V3 = [q('F0'), q('F1'), 0], on = Math.max(0, Math.min(1, q('on')));
  const free = norm([q('U0'), q('U1') + aside, U2 ?? q('U2')]), up = norm(lerp3(free, norm(sub(H, F)), on)), g = q('g') * (1 - on) + len(sub(H, F)) * on;
  const s = solve(B, { ...R, ...holding(body as Partial<Bones>, H, up, g, Math.max(0, Math.min(1, q('l'))), Math.max(1.5, g - q('lg'))) } as Posed);
  return { s, v, foot: sub(s.handR, mul(up, g)), up };
}
/** Him at `t` seconds of `list`. */
export function fightAt(list: string, t: number): Moment5 {
  const o = old[list];
  if (o) { const m = momentAnew(o.of, o.from(t)); return { s: m.s, L: { ...lookOf(o.of, m), bellK: BELL_K, coded: true, ...(o.more?.(t) ?? {}) } }; }
  const m = NEW[list], fall = list === 'toll' ? bellFalls(t) : null;
  let a = solved(m, t);
  // (the staff's end as high as the bell is, that it stands on the ground and hangs on its hook at once)
  if (fall && fall.down > 0.02) {
    const K = BELL_K * bellSwell(t), want = BELL_LONG * K - fall.deep + 1.5, u0 = a.v['U2'] ?? 0, high = (s: ReturnType<typeof solved>): number => bellAt({ staff: { foot: s.foot, up: s.up }, swing: 0, fling: 1, bellK: K }, s.s.chest[1]).hang[2];
    let lo = -0.9, hi = 0.9; for (let i = 0; i < 12; i++) { const c = (lo + hi) / 2; if (high(solved(m, t, c, 0.12 * fall.down)) < want) lo = c; else hi = c; }
    a = solved(m, t, u0 + (lo - u0) * fall.down, 0.12 * fall.down);
  }
  const b = solved(m, t - 1 / 30), q = (k: string): number => a.v[k] ?? BASE[k], k2 = (x: number): number => Math.max(-0.42, Math.min(0.42, x));
  const was = solved(m, t - 0.09).s.chest[2], [cf, cl] = a.s.chest, dot3 = (x: V3, y: V3): number => x[0] * y[0] + x[1] * y[1] + x[2] * y[2], hit = list === 'toll' ? t - T.hit : -1, fwd: V3 = [a.s.hips[0][0], a.s.hips[0][1], 0];
  const L: Look = { ...LOOK0, t, come: sub(a.s.pelvis, b.s.pelvis), lag: [k2(0.75 * dot3(was, cl)), k2(-0.75 * dot3(was, cf))], jaw: q('jaw'), sing: q('sing'), open: q('open'), shake: q('shake') + (hit > 0 ? 1.4 * Math.exp(-hit * 6) : 0), nod: [q('N0'), q('N1') + (hit > 0 ? 0.2 * ringing(hit, 1) : 0)], swing: q('swing') + (list === 'toll' && t > 1.8 ? ringing(t - 1.8, 0.4, 14) : 0), fling: q('fling'), clap: (q('clap') + (hit > 0 ? ringing(hit, 0.8, 26) : 0)) * (1 - 0.62 * (fall?.down ?? 0)),
    wind: add(mul(fwd, q('W0')), [0, 0, q('W2')]), flutter: t, staff: { foot: a.foot, up: a.up }, leftOn: q('l') > 0.6, bellK: BELL_K * (list === 'toll' ? bellSwell(t) : 1), coded: true, rise: q('rise') };
  return { s: a.s, L };
}
export const CF_CANVAS = ANEW_CANVAS;
export interface Pic { px: Px; ax: number; ay: number }
export function fightPic(list: string, t: number, side: WuSide): Pic {
  const m = fightAt(list, t), st = anewStage(side);
  const f = list === 'toll' ? bellFalls(t) : null;
  if (f && f.down > 0) m.L = { ...m.L, bellTo: { to: norm([-Math.sin(f.tip), 0, -Math.cos(f.tip)]), k: f.down, deep: f.deep } };
  // (off its hook the great bell rolls round till it lies across the picture, its gold to whoever looks on)
  if (m.L.loose) {
    const k0 = Math.max(0, Math.min(1, (t - 1.58) / 0.5)), k = k0 * k0 * (3 - 2 * k0), E = norm([st.eye[0], st.eye[1], 0]), d = m.L.loose.down, s = d[0] * -E[1] + d[1] * E[0] >= 0 ? 1 : -1;
    m.L = { ...m.L, loose: { ...m.L.loose, at: add(m.L.loose.at, [0, 0, 7.5]), down: norm(lerp3(d, norm([-E[1] * s * 0.95 + E[0] * 0.3, E[0] * s * 0.95 + E[1] * 0.3, -0.2]), k)) } };
  }
  return { px: paintAnew(m.s, m.L, st).px, ax: ANEW_CANVAS.ax, ay: ANEW_CANVAS.ay }; }
/** Where his bell's lip, his mouth and his middle pipe's mouth are, in dots of his own frame (x the way he faces, y to his left, z up). */
export function placesAt(list: string, t: number): { bell: V3; mouth: V3 } { const { s, L } = fightAt(list, t), b = bellAt(L, s.chest[1]); return { bell: add(b.hang, mul(b.down, 7 * BELL_K)), mouth: add(s.head, mul(s.face[0], 6)) }; }
void CANTOR_STAND_LONG;

// =============================================================================================
// HIS SINGERS: grown men, bare-headed as he is, a short heavy hood lying on the shoulders; each sings into one long bone pipe of his
/** Their pipes, low voice to high (dots). */
export const VOICES = [94, 80, 68, 58] as const;
export const SG_LISTS = [{ name: 'idle', n: 6, fps: 5 }, { name: 'sing', n: 6, fps: 10 }, { name: 'reel', n: 4, fps: 12 }, { name: 'die', n: 12, fps: 12 }] as const;
export function singerPic(voice: number, list: string, i: number, side: WuSide): Pic {
  const n = SG_LISTS.find((l) => l.name === list)!.n, u = i / Math.max(1, n - 1), turn = (i / n) * Math.PI * 2;
  const fall = list === 'die' ? Math.min(1, (u * 1.25) ** 2) : 0, on = list === 'sing' ? 0.9 + 0.2 * Math.sin(turn) : list === 'idle' ? 0.5 + 0.15 * Math.sin(turn) : list === 'reel' ? 0 : Math.max(0, 0.4 - 2 * u), back = list === 'reel' ? 7 * Math.sin(Math.PI * Math.min(1, (i + 1) / n)) : 0, sway = list === 'sing' ? 1.6 * Math.sin(turn) : list === 'idle' ? 0.8 * Math.sin(turn) : 0;
  const tall = VOICES[voice], b = new Solid7(), st = anewStage(side);
  // (falling he goes over backward off his stone, his pipe over him)
  const T1 = (v: V3): V3 => { const a = fall * 1.42, x = v[0] + (sway - back) * (v[2] / 60); return [x * Math.cos(a) - v[2] * Math.sin(a), v[1], Math.max(0.6, x * Math.sin(a) + v[2] * Math.cos(a) + 5 * fall)]; };
  const m = (r: keyof typeof RAMPS, o = {}): number => b.stuff({ ramp: RAMPS[r], gain: 1.2, edge: true, ...o });
  const ROBE = m('mantle', { lift: 0.06 }), CAPE = m('robe', { lift: 0.02 }), SKIN = m('skin'), BONE = m('bone', { lift: 0.04 }), DARK = m('hollow'), STOLE = m('stole'), LIN = m('lining'), IRON = m('iron');
  const FIRE = b.stuff({ ramp: PINK_GLOW, gain: 0, lift: 0.3 + 0.35 * Math.min(1, on), takes: 0, glows: true });
  const lean = -3 + 4 * Math.min(1, on), rg = (x: number, z: number, f: number, l: number, w = 0): V3[] => ring([x, 0, z], [f, 0, 0], [0, l, 0], 14, (_d, j) => 1 + (j % 2 ? w : -w)).map(T1);
  b.loft('robe', ROBE, [rg(lean * 0.6, 44, 5, 7), rg(lean * 0.4, 34, 5.5, 7, 0.02), rg(0, 20, 7, 8.4, 0.07), rg(-1, 8, 9, 10, 0.1), rg(-2, 0.8, 11, 11.6, 0.12)], { back: LIN });
  b.loft('cape', CAPE, [rg(lean, 53, 3, 3.2), rg(lean, 51, 5.4, 8.4), rg(lean * 0.8, 44, 7.6, 11, 0.03), rg(lean * 0.6, 35, 8.4, 11.4, 0.07)], { back: LIN });
  b.loft('hood', CAPE, [rg(lean - 1.4, 55.5, 4.4, 5.6), rg(lean - 2, 53, 6.4, 7.2), rg(lean - 2.4, 50.4, 5.8, 7)], {});
  b.loft('hem', STOLE, [rg(lean * 0.6, 36.4, 8.6, 11.6, 0.07), rg(lean * 0.6, 34.6, 8.8, 11.8, 0.07)], { back: LIN });
  const hx = lean + 2.4 + 1.4 * Math.min(1, on), Hd = (f: number, l: number, z: number): V3 => T1([hx + f, l, 61 + z]), hr = (f0: number, f: number, l: number, z: number): V3[] => Array.from({ length: 10 }, (_, j) => { const a = (j / 10) * Math.PI * 2; return Hd(f0 + Math.cos(a) * f, Math.sin(a) * l, z); });
  b.loft('head', SKIN, [hr(1.2, 2.6, 2.4, -6.4), hr(0.8, 3.6, 3.1, -3), hr(0.2, 4.3, 3.7, 1), hr(-0.2, 4.4, 3.8, 3.6), hr(-0.6, 3.2, 2.9, 6), hr(-0.8, 1.2, 1.1, 7)], { cap: [true, true] });
  for (const q of [1, -1]) b.block(`eye${q}`, DARK, Hd(3.9, q * 1.6, 1.1), [0.7, 0, 0], [0, 0.9, 0], [0, 0, 0.6]);
  b.block('mouth', on > 0.3 ? FIRE : DARK, Hd(4.0, 0, -3), [0.8, 0, 0], [0, 1.3, 0], [0, 0, 0.7 + 1.3 * Math.min(1, on)]);
  const px0 = hx + 8.6, tilt = 14 * fall, pp = (z: number): V3 => T1([px0 + tilt + z * (0.02 + 0.12 * fall), 0, z]);
  b.loft('pipe', BONE, along([[0.6, 2.0], [8, 2.5], [tall * 0.5, 2.7], [tall * 0.8, 3.0], [tall, 3.5]].map(([z, r]) => ({ p: pp(z), x: r, y: r })), [0, 1, 0], 9), { cap: [true, false] });
  b.loft('pipein', on > 0.3 ? FIRE : DARK, along([{ p: pp(tall - 3), x: 2.4, y: 2.4 }, { p: pp(tall + 0.1), x: 2.7, y: 2.7 }], [0, 1, 0], 9), { cap: [true, false] });
  for (const z of [16, 34]) b.loft(`band${z}`, IRON, along([{ p: pp(z), x: 3, y: 3 }, { p: pp(z + 1.6), x: 3, y: 3 }], [0, 1, 0], 9));
  for (const q of [1, -1]) {
    const sh = T1([lean, q * 8.4, 48]), hand: V3 = lerp3(T1([px0 - 0.4, q * 2, q > 0 ? 45 : 37]), T1([lean + 6, q * 15, 34]), fall), el = T1([lean + 5, q * 12, 37]);
    b.loft(`arm${q}`, ROBE, along([{ p: sh, x: 3.4, y: 3.4 }, { p: el, x: 3.8, y: 3.8 }, { p: lerp3(el, hand, 0.72), x: 4.4, y: 3.6 }], [0, 0, 1], 8), { back: LIN, cap: [true, false] });
    b.loft(`fore${q}`, SKIN, along([{ p: lerp3(el, hand, 0.5), x: 1.2, y: 1.2 }, { p: hand, x: 1.3, y: 1.3 }], [0, 0, 1], 6), { cap: [true, true] });
    if (fall < 0.2) for (let k = 0; k < 3; k++) b.loft(`f${q}${k}`, SKIN, along([-60, 0, 60, 120].map((a) => ({ p: add(add(hand, [0.6, -q * 2, 1.4 - k * 1.4]), [Math.cos((a * Math.PI) / 180) * 3.3, q * Math.sin((a * Math.PI) / 180) * 3.3, 0]), x: 0.7, y: 0.7 })), [0, 0, 1], 4), { cap: [true, true] });
  }
  if (on > 0.3) b.glows.push({ a: pp(tall), b: pp(tall + 4), r: 7, k: 0.8 * Math.min(1, on) }, { a: Hd(6, 0, -3), b: Hd(8, 0, -3), r: 5, k: 0.6 });
  return { px: paint7(b, st, [], ANEW_CANVAS.w, ANEW_CANVAS.h, ENEMY_RIM, null, PINK_GLOW).px, ax: ANEW_CANVAS.ax, ay: ANEW_CANVAS.ay };
}
