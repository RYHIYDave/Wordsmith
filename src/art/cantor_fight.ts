// THE CANTOR'S FIGHT MADE PLAIN (CANTOR_FIGHT, off): the same man (cantor_anew.ts) with a bell as heavy as an anvil on his staff, always of ONE size; what he DOES anew, each move with his whole
// long body, his legs seen in his parted robe. Played by godot/scripts/act1/cantor_fight.gd. Baked by tools/bake_cantor_fight.ts.
//   bell    the staff back over his shoulder, the bell behind him like a wrecking ball; hips, back, arms, and the bell last: BONG. It leaps once; he has to heave it up again
//   spin    the bell goes round him at the staff's full length: he leans against it as one who throws the hammer (by where he looks, not by when: 32 pictures a turn, slow and fast)
//   fly     the bell flies on, drags him two steps and down on his knee
//   listen  bent back like a bow, light climbing in one pipe after another; then all of it out of his mouth, three times
//   gong    the staff rammed into the sand, the bell struck with the flat of his hand (draw, slap: the game sets the beat)
//   lead    his long arm up, and OUT at one of his singers
//   note    from a crouch he rises to all his height, and past it; then it is out of him; empty: he hangs on his staff
//   down    his own voice in his face: thrown back, on his knees, up again
import { CANTOR_BODY, CANTOR_DIE, CANTOR_REST, CANTOR_STAND_LONG, FOOT0, G0, HAND0, LHAND0, curve, holding, offShoulder } from './cantor';
import { ANEW_CANVAS, BELL_LONG, FILL, LOOK0, PALE, PINK_GLOW, anewStage, bellAt, paintAnew, unlined } from './cantor_anew';
import { fallenSolid } from './cantor_fallen';
import type { RAMPS } from './cantor_anew';
import type { Look } from './cantor_anew';
import { BELL_ROLL, lookOf, momentAnew } from './cantor_anew_moves';
import { Solid7, along, paint7, ring } from './anew_solid';
import { ENEMY_RIM } from './mkit';
import { MORE_TURN } from './sides_more';
import { add, lerp3, len, mul, norm, solve, sub } from './skeleton';
import type { Bones, Posed, Skeleton, V3 } from './skeleton';
import type { Px } from '../engine/px';
import type { WuSide } from './warrior_up';

const B = CANTOR_BODY, R = CANTOR_REST;
export const BELL_K = 3.0;
/** (`post`: his staff stands by itself, its foot at `F`, `tilt` from upright, and his hand is on it, whatever his body does.) */
/** A moment of a move: his bones, `H` where his right hand is off its shoulder, `U` the staff's way, `g` how far up it he holds it, `on` how much of it is
 *  planted (its foot at `F`), `l` how far his left hand is on it, `lg` how far under the right; and of his look what is said. */
type Num = Partial<Record<Exclude<keyof Bones, 'lhIn' | 'rhIn' | 'rhx' | 'rhy' | 'rhz' | 'pt' | 'wAz' | 'wEl'>, number>>;
interface Beat extends Num { t: number; H?: V3; U?: V3; F?: V3; g?: number; on?: number; l?: number; lg?: number; jaw?: number; sing?: number; open?: number; shake?: number; fling?: number; swing?: number; clap?: number; rise?: number; split?: number; spin?: number; swell?: number; post?: number; tilt?: number; W?: V3; N?: readonly [number, number] }
const S0 = momentAnew('stand', 0).q;
const BASE: Record<string, number> = { H0: HAND0[0], H1: HAND0[1], H2: HAND0[2], U0: 0, U1: 0, U2: 1, F0: FOOT0[0], F1: FOOT0[1], F2: 0, g: G0, on: 1, l: 0, lg: 10, jaw: 0, sing: 0.3, open: 0.16, shake: 0, fling: 0, swing: 0, clap: 0, rise: 0, split: 0, spin: 0, swell: 0, post: 0, tilt: 0, cr: 0, W0: 0, W1: 0, W2: 0, N0: 0, N1: 0 };
const flat = (b: Beat): Record<string, number> => { const o: Record<string, number> = {}; for (const [k, v] of Object.entries(b)) if (Array.isArray(v)) v.forEach((q: number, i: number) => { o[k + i] = q; }); else if (k !== 't') o[k] = v as number; return o; };
type At = (t: number, side?: WuSide) => Record<string, number>;
/** HOW HE HOLDS HIS STAFF WHEN HE STANDS AND GOES: out to his right at an arm's length, a little forward, upright, its crook turned out, so that the great bell hangs beside his shoulder and is seen over
 *  neither his head nor his chest from any side. `ROUND`: how far round to his right from straight ahead (degrees), by the side he is seen from: his right side to us, further forward; half to us, further back. */
const ROUND: Partial<Record<WuSide, number>> = { side: 47, sideL: 47, front: 90, backL: 90 }, REACH = 31;
interface Held { H: V3; F: V3; hand: V3; crook: V3; base: Record<string, number> }
const HELDS = new Map<WuSide, Held>();
export function heldAt(side: WuSide = 'front'): Held {
  const was = HELDS.get(side);
  if (was) return was;
  const a = ((ROUND[side] ?? 67) * Math.PI) / 180, out: V3 = [Math.cos(a), -Math.sin(a), 0], H: V3 = [out[0] * REACH, out[1] * REACH, -9];
  const h = offShoulder(solve(B, { ...R, ...S0, rhIn: 0, rhx: HAND0[0], rhy: HAND0[1], rhz: HAND0[2] } as Posed), false, H), F: V3 = [h[0] - 2 * out[0], h[1] - 2 * out[1], 0];
  const q: Held = { H, F, hand: h, crook: mul(out, -1), base: { ...BASE, H0: H[0], H1: H[1], H2: H[2], F0: F[0], F1: F[1], F2: 0, cr: 1 } };
  HELDS.set(side, q);
  return q;
}
/** THE BELL NEVER GOES BEFORE HIS FACE as he takes the staff from one side of him to the other: from the sides where it would, the staff goes another way for that moment, low before him or between two
 *  pictures: what a beat says there instead, or a beat more. */
type Ways = Partial<Record<WuSide, readonly Beat[]>>;
/** Smooth ways through what the beats say (what a beat does not say, it is on its way to); `begin`, `end`: whether he stands as he begins and ends (as he is seen standing from that side). `cr`: how far the
 *  staff's crook is turned as it is when he stands (1), not by his chest (0): it goes with the staff as he takes it up. */
function through(beats: readonly Beat[], begin = true, end = true, rather: Ways = {}): At {
  const made = (side: WuSide): At => {
    const own = rather[side] ?? [], all = own.length ? [...beats.map((b) => ({ ...b, ...own.find((w) => w.t === b.t) })), ...own.filter((w) => !beats.some((b) => b.t === w.t))].sort((x, y) => x.t - y.t) : beats;
    const rows = all.map((b) => ({ t: b.t, v: flat(b) })), keys = new Set(rows.flatMap((r) => Object.keys(r.v))), last = all[all.length - 1].t, took = rows.filter((r) => 'H0' in r.v || 'F0' in r.v).map((r) => r.t);
    const stand = (k: string): number => heldAt(side).base[k] ?? (S0 as unknown as Record<string, number>)[k] ?? 0;
    const ways = [...keys].map((k) => {
      const pts = rows.filter((r) => k in r.v).map((r) => [r.t, r.v[k]] as const);
      if (begin && pts[0][0] > 0) pts.unshift([0, stand(k)]);
      if (end) pts.push([last + 1e-3, stand(k)]);
      return [k, pts.length > 1 ? curve(pts) : (): number => pts[0][1]] as const;
    });
    const a = begin ? 0 : -1, z = end ? last : 1e9, t0 = took[0] ?? 1e9, t1 = took[took.length - 1] ?? -1e9;
    const cr = (t: number): number => (!took.length ? 1 : t < t0 && a === 0 ? 1 - t / t0 : t > t1 && z < 1e9 ? Math.max(0, (t - t1) / (z - t1)) : 0);
    return (t) => ({ ...Object.fromEntries(ways.map(([k, f]) => [k, f(t)])), cr: cr(t) });
  };
  const by = new Map<WuSide, At>();
  return (t, side = 'front') => { let m = by.get(side); if (!m) by.set(side, (m = made(side))); return m(t); };
}
export interface Move { long: number; fps: number; pace: readonly (readonly [number, number])[]; at: At; more?: (t: number, L: Look) => Partial<Look> }
const ringing = (t: number, k: number, f = 24): number => (t < 0 ? 0 : k * Math.exp(-t * 3) * Math.sin(t * f));

/** THE BELL: its times (seconds): on the sand, how it leaps, when he has it up again. */
export const BELL = { up: 0.56, hit: 0.8, leaps: 0.88, lands: 1.14, heave: 1.5, long: 2.05 } as const;
const T = BELL;
/** How high it is off the sand after its blow (dots): once, and a last little time. */
const leap = (t: number): number => 15 * Math.max(0, Math.sin(Math.PI * Math.max(0, Math.min(1, (t - T.leaps) / (T.lands - T.leaps))))) + 4 * Math.max(0, Math.sin(Math.PI * Math.max(0, Math.min(1, (t - T.lands) / 0.14))));
const bell = through([
  { t: 0.13, px: 4, pz: -9, pitch: 12, bend: 12, twist: 14, faceUp: -2, faceTurn: 0, H: [8, -8, -8], U: [0.2, -0.12, 0.98], g: 40, on: 0, l: 0.7, lg: 12, lfx: 1.6, lfz: 0, rfx: -4, rfz: 0, split: 0.1, spin: 0.2 },
  { t: 0.33, px: -10, pz: -5, pitch: -10, bend: -14, twist: -34, faceUp: 6, H: [-4, 0, 14], U: [-0.84, -0.3, 0.46], g: 17, l: 1, lg: 9, fling: 0.15, lfx: 12, lfz: 9, lfp: 14, rfx: -16, rfp: 0, jaw: 0.1, split: 0.8, spin: -0.9 },
  { t: 0.5, px: -17, pz: -17, pitch: -6, bend: -16, twist: -48, faceUp: 8, H: [-7, 2, 8], U: [-0.93, -0.36, -0.02], g: 12, fling: 0.35, lfx: 26, lfz: 17, lfp: -14, rfx: -20, jaw: 0.25, sing: 0.7, split: 1, spin: -0.4, W: [2, 0, 0] },
  { t: T.up, px: -12, pz: -14, pitch: -5, bend: -16, twist: -48, H: [-6, 3, 13], U: [-0.92, -0.32, 0.2], fling: 0.55, lfx: 36, lfz: 13, lfp: -12, rfx: -20, spin: 0.1 },
  { t: 0.65, px: 4, pz: -3, pitch: 0, bend: -10, twist: -30, faceUp: 10, H: [1, 5, 27], U: [-0.62, -0.18, 0.76], fling: 0.85, lfx: 48, lfz: 5, lfp: -8, rfx: -22, rfp: 24, jaw: 0.6, sing: 0.9, spin: 0.7, W: [-6, 0, 0] },
  { t: 0.73, px: 15, pz: 1, pitch: 10, bend: 6, twist: -8, faceUp: 10, H: [11, 6, 31], U: [0.3, 0, 0.95], g: 10, fling: 0.95, lfx: 52, lfz: 0, lfp: 0, rfx: -24, rfp: 44, jaw: 0.95, sing: 1, spin: 0.8, W: [-10, 0, 0] },
  { t: T.hit, px: 31, pz: -19, pitch: 32, bend: 32, twist: 6, faceUp: 12, H: [26, 4, 8], U: [1, -0.08, -0.25], g: 10, l: 1, lg: 8, fling: 1, lfx: 53, rfx: -28, rfz: 0, rfp: 48, jaw: 1.05, clap: 1.2, sing: 1.1, open: 0, split: 1, spin: 0.2, W: [-5, 0, 0] },
  { t: T.hit + 0.1, px: 34, pz: -21, pitch: 34, bend: 35, H: [26, 4, 7], U: [1, -0.08, -0.25], g: 10, lfx: 54, rfx: -28, jaw: 0.8, spin: 0, W: [0, 0, 0] },
  { t: 1.0, px: 29, pz: -17, pitch: 25, bend: 24, H: [26, 3, 9], g: 11, jaw: 0.4 }, { t: 1.16, px: 32, pz: -20, pitch: 31, bend: 33, H: [26, 3, 6], g: 11, faceUp: 4 },
  { t: 1.32, px: 20, pz: -15, pitch: 12, bend: 12, faceUp: 0, H: [26, 2, 3], U: [1, -0.1, -0.2], g: 14, jaw: 0.1, sing: 0.45, lfx: 54, lfp: -4, rfx: -18, rfp: 30 },
  { t: T.heave, px: 3, pz: -19, pitch: -14, bend: -6, faceUp: 14, H: [28, 1, 0], U: [1, -0.08, -0.1], g: 15, jaw: 0.35, lfx: 52, lfp: -16, rfx: -8, rfp: 0, split: 1 },
  { t: 1.66, px: 0, pz: -10, pitch: -12, bend: -10, faceUp: 10, H: [23, 0, 7], U: [0.9, -0.06, 0.42], g: 24, on: 0, l: 1, lg: 10, fling: 0.7, lfx: 46, lfz: 0, lfp: -10, rfx: -6, clap: 0.6, split: 0.8 },
  { t: 1.86, px: 3, pz: -2, pitch: 2, bend: 2, H: [9, -6, -3], U: [0.26, 0, 1], g: 40, on: 0.2, l: 0.4, fling: 0.1, lfx: 12, lfz: 7, lfp: 0, rfx: -1.2, split: 0.3 }, { t: T.long, on: 1, lfz: 0, l: 0, split: 0 },
], true, true, { front: [{ t: 0.13, H: [-2, -25, -6], U: [-0.12, -0.2, 0.97], g: 48 }, { t: 1.8, H: [17, -10, -2], U: [0.55, -0.5, 0.5], g: 40, on: 0 }, { t: 1.86, H: [9, -23, -8], U: [0.1, -0.55, 0.75], g: 48, on: 0 }], side: [{ t: 0.2, H: [-12, 0, 6], U: [-0.5, -0.3, 0.8] }, { t: 1.86, H: [18, -6, -3], U: [0.36, 0, 0.95] }] });

/** THE WHIRL: he always looks at the bell, his arms straight, his weight back against it, one foot and then the other set round. `u`: how far round (0 to 1); `k`: slow (0) or as fast as he can (1). */
export const SPIN = { turn: 32, fast: 0.42, slow: 0.7 } as const;
const whirl = (u: number, k: number): Record<string, number> => {
  const a = u * Math.PI * 2, up = Math.max(0, Math.sin(a)), dn = Math.max(0, -Math.sin(a)), mix = (x: number, y: number): number => x + (y - x) * k;
  return flat({ t: 0, px: mix(7, 10), pz: mix(-11, -14) + 1.6 * Math.cos(2 * a), py: 1.5 * Math.sin(a), pitch: mix(-17, -27), bend: mix(-4, -9), twist: 0, side: 0, faceUp: mix(8, 12), faceTurn: 0,
    H: [27, 3, mix(-8, -5)], U: [1, -0.04, mix(-0.44, -0.30)], g: 9, on: 0, l: 1, lg: 7, fling: 1, lfx: mix(20, 26), lfy: 5 + 3 * dn, lfz: 7 * dn, lfp: -10 * dn, rfx: -4 - 10 * up, rfy: -5 - 4 * up, rfz: mix(9, 14) * up, rfp: 26 * up,
    jaw: mix(0.25, 0.7), sing: mix(0.7, 1), open: mix(0.3, 0.6), split: 1, spin: mix(0.6, 1), clap: 0.8 * Math.sin(a * 3), W: [mix(2, 4), 0, 0], N: [mix(-0.10, -0.2), mix(0.10, 0.18)] } as Beat) as Record<string, number>;
};
/** HE SETS IT GOING: back to his right, low, his back turned with it; round before him, over the sand; and it has him. */
export const WIND = { long: 0.62 } as const;
const wind = through([
  { t: 0.15, px: -1, pz: -6, pitch: 5, bend: 6, twist: -26, faceUp: 2, faceTurn: 0, H: [3, -9, -5], U: [-0.15, -0.72, 0.68], g: 30, on: 0, l: 1, lg: 9, lfx: 8, lfz: 7, rfx: -8, split: 0.5, spin: -0.4 },
  { t: 0.36, px: -7, pz: -14, pitch: -2, bend: 4, twist: -58, faceUp: 4, H: [8, -14, -3], U: [-0.42, -0.9, -0.1], g: 14, l: 1, lg: 8, fling: 0.45, lfx: 24, lfz: 0, rfx: -16, jaw: 0.2, sing: 0.6, split: 1, spin: -0.7 },
  { t: 0.5, px: -2, pz: -14, pitch: -8, bend: 0, twist: -24, faceUp: 6, H: [22, -7, -6], U: [0.55, -0.8, -0.36], g: 10, fling: 0.9, lfx: 24, rfx: -10, jaw: 0.4, sing: 0.8, spin: 0.3 },
  { t: WIND.long, px: 7, pz: -11, pitch: -17, bend: -4, twist: 0, faceUp: 8, H: [27, 3, -8], U: [1, -0.04, -0.44], g: 9, l: 1, lg: 7, fling: 1, lfx: 20, lfy: 5, lfz: 0, rfx: -4, rfy: -5, rfz: 0, jaw: 0.25, sing: 0.7, open: 0.3, split: 1, spin: 0.6 },
], true, false);
/** AND IT FLIES ON. */
export const FLY = { lands: 0.44, long: 1.95 } as const;
const fly = through([
  { t: 0, px: 10, pz: -14, pitch: -25, bend: -9, faceUp: 12, faceTurn: 0, H: [27, 3, -5], U: [1, -0.04, -0.3], g: 9, on: 0, l: 1, lg: 7, fling: 1, lfx: 26, lfy: 5, lfz: 0, rfx: -4, rfy: -5, rfz: 0, jaw: 0.7, sing: 1, open: 0.6, split: 1, spin: 0.9 },
  { t: 0.1, px: 12, pz: -2, pitch: 14, bend: 6, faceUp: 14, H: [27, 2, 6], U: [1, -0.02, 0.02], lfx: 8, lfz: 12, lfp: 20, rfx: -22, rfp: 40, jaw: 1, spin: 0.4, W: [-9, 0, 0] },
  { t: 0.22, px: 16, pz: -8, pitch: 30, bend: 16, faceUp: 8, H: [27, 2, 10], U: [1, -0.02, -0.02], lfx: 48, lfz: 3, lfp: -6, rfx: -26, rfz: 4, rfp: 50, spin: 0, W: [-10, 0, 0] },
  { t: 0.33, px: 18, pz: -12, pitch: 38, bend: 24, H: [27, 2, 10], U: [1, -0.02, -0.1], lfx: 6, lfz: 0, lfp: 24, rfx: 38, rfz: 5, rfp: -6 },
  { t: FLY.lands, px: 24, pz: -27, pitch: 40, bend: 36, faceUp: -6, H: [27, 2, 7], U: [1, -0.04, -0.2], g: 9, l: 1, lfx: -18, lfz: 0, lfp: 58, rfx: 36, rfy: -8, rfz: 0, rfp: 0, jaw: 0.5, sing: 0.5, open: 0.1, W: [0, 0, 0], N: [0, 0.2] },
  { t: 0.62, px: 20, pz: -31, pitch: 34, bend: 40, faceUp: -34, H: [25, 1, 6], g: 10, jaw: 0.6, sing: 0.2, N: [0.06, 0.28] },
  { t: 0.85, pz: -28, pitch: 24, bend: 28, faceUp: -14, faceTurn: 26, jaw: 0.15, N: [0.1, 0.2] }, { t: 1.06, pz: -31, pitch: 34, bend: 39, faceUp: -36, faceTurn: -24, jaw: 0.6, N: [-0.08, 0.26] }, { t: 1.26, pz: -28, pitch: 26, bend: 28, faceUp: -10, faceTurn: 8, H: [26, 1, 5], g: 11, jaw: 0.15, N: [0.04, 0.18], lfx: -18, lfp: 58, rfx: 36, rfy: -8 },
  { t: 1.46, px: 6, pz: -17, pitch: -8, bend: -2, faceUp: 12, faceTurn: 0, H: [28, 0, 0], U: [1, -0.06, 0.0], g: 15, on: 0, fling: 0.9, lfx: 4, lfp: 10, rfx: 34, rfp: -12, N: [0, 0], jaw: 0.3, split: 1 },
  { t: 1.66, px: 3, pz: -5, pitch: -6, bend: -6, H: [16, -4, 4], U: [0.6, -0.02, 0.8], g: 30, l: 0.8, lg: 10, fling: 0.4, rfx: 14, rfz: 6, split: 0.5 }, { t: FLY.long, on: 1, l: 0, rfz: 0, rfp: 0, lfp: 0, split: 0 },
], false, true, { front: [{ t: 1.66, H: [17, -11, -2], U: [0.55, -0.5, 0.45], g: 32, on: 0 }, { t: 1.76, H: [9, -23, -8], U: [0.1, -0.55, 0.75], g: 48, on: 0 }] });
/** THE SHOUT IN HIS OWN FACE. */
export const DOWN = { long: 2.9 } as const;
const down = through([
  { t: 0.07, px: -18, pz: -4, pitch: -34, bend: -40, faceUp: 50, faceTurn: 14, H: [4, -20, 16], U: [-0.36, -0.42, 0.82], g: 44, on: 0, lhx: 2, lhy: 26, lhz: 24, lfx: 30, lfz: 22, lfp: -30, rfx: -14, rfz: 0, rfp: 0, jaw: 1, sing: 0.9, open: 1.4, shake: 2.4, swing: 0.9, clap: 1.3, W: [-18, 0, 6], N: [0.18, 0.12], split: 1, spin: 0.3 },
  { t: 0.24, px: -30, pz: -10, pitch: -26, bend: -30, faceUp: 40, H: [8, -20, 10], U: [-0.2, -0.4, 0.9], g: 46, lhx: 6, lhy: 24, lhz: 26, lfx: -8, lfz: 6, lfp: 0, rfx: -44, rfz: 0, rfp: 6, jaw: 0.8, open: 0.7, shake: 1.4, W: [-10, 0, 3] },
  { t: 0.42, px: -36, pz: -14, pitch: -10, bend: -12, faceUp: 20, H: [14, -18, 4], U: [0, -0.3, 0.95], g: 44, lhx: 14, lhy: 10, lhz: 16, lfx: -44, lfz: 0, rfx: -48, rfz: 8, open: 0.2, W: [-3, 0, 1], spin: 0 },
  { t: 0.62, px: -34, pz: -30, pitch: 24, bend: 28, faceUp: -26, faceTurn: 0, H: [18, -12, 4], U: [0.06, -0.12, 1], g: 34, on: 0, lhx: 15, lhy: -4, lhz: 6, lfx: -8, lfz: 0, lfp: 0, rfx: -56, rfz: 0, rfp: 60, jaw: 0.25, sing: 0.12, open: -0.2, shake: 0.5, swing: 0.4, W: [0, 0, 0], N: [0.05, 0.2], split: 0.8 },
  { t: 0.9, px: -33, pz: -33, pitch: 30, bend: 38, faceUp: -48, H: [18, -10, 6], g: 32, lhx: 16, lhy: -5, lhz: 9, N: [-0.08, 0.26] }, { t: 1.3, pitch: 27, bend: 33, faceUp: -36, faceTurn: 18, H: [18, -10, 5], N: [0.07, 0.24], jaw: 0.4, swing: 0.1 },
  { t: 1.7, pitch: 30, bend: 38, faceUp: -48, faceTurn: -16, H: [18, -10, 6], N: [-0.07, 0.26], jaw: 0.15, lhx: 16, lhy: -5, lhz: 9 }, { t: 2.1, px: -33, pz: -32, pitch: 26, bend: 30, faceUp: -20, faceTurn: 0, H: [18, -9, 7], l: 0.6, lfx: -8, rfx: -56, rfp: 60, N: [0, 0.2], jaw: 0.3, split: 0.8 },
  { t: 2.5, px: -14, pz: -12, pitch: 12, bend: 12, faceUp: 6, H: [14, -8, 0], U: [0, 0, 1], g: 44, on: 0.4, l: 0.6, lfx: -4, rfx: -20, rfz: 5, rfp: 26, N: [0, 0], split: 0.4 }, { t: DOWN.long, on: 1, l: 0, rfz: 0, rfp: 0, split: 0 },
], true, true, { side: [{ t: 0.07, H: [16, -18, 16], U: [0, -0.42, 0.9] }, { t: 0.24, H: [18, -19, 10], U: [0.05, -0.4, 0.9] }, { t: 0.42, H: [22, -16, 4], U: [0.06, -0.3, 0.95] }, { t: 0.62, H: [28, -10, 4], U: [0.1, -0.12, 1] }, { t: 0.9, H: [28, -8, 6] }, { t: 1.3, H: [28, -8, 5], U: [0.14, -0.12, 1] }, { t: 1.7, H: [30, -8, 5], U: [0.28, -0.12, 1] }, { t: 2.1, H: [28, -8, 6], U: [0.18, -0.1, 1] }] });
/** LISTEN! When he lets go; the three shoves of it, and all of it. */
export const LISTEN = { full: 0.92, hit: 1.0, beat: 0.5, ends: 2.35, long: 3.0 } as const;
const shove = (t: number): number => [0, 1, 2].reduce((q, i) => { const u = t - LISTEN.hit - i * LISTEN.beat; return q + (u >= 0 && u < 0.4 ? Math.exp(-u * 9) : 0); }, 0);
const listen = through([
  { t: 0.18, px: 4, pz: -10, pitch: 16, bend: 20, faceUp: -22, lhx: 18, lhy: 2, lhz: -4, H: [6, -10, -10], F: [14, -24, 0], g: 54, post: 0.4, tilt: 0, split: 0.2, swell: 0 },
  { t: 0.5, px: 7, pz: 2, pitch: -12, bend: -32, faceUp: 30, lhx: -4, lhy: 28, lhz: 6, F: [20, -28, 0], g: 58, post: 1, tilt: -0.2, split: 0.5, swell: 0.6, open: 0.7, sing: 0.5, W: [3, 0, 0] },
  { t: LISTEN.full, px: 18, pz: 0, pitch: -18, bend: -58, faceUp: 46, lhx: -14, lhy: 27, lhz: 8, F: [20, -28, 0], tilt: -0.3, lfx: 14, lfy: 5, rfx: -6, rfy: -5, lfp: 4, rfp: 26, swell: 1, open: 1.1, sing: 0.8, jaw: 0.15, shake: 0.6, split: 0.6, W: [6, 0, 0] },
  { t: LISTEN.hit, px: 28, pz: -15, pitch: 30, bend: 38, faceUp: 14, lhx: -20, lhy: 20, lhz: 12, F: [20, -28, 0], g: 56, tilt: 0.1, lfx: 50, lfy: 5, lfz: 0, lfp: 0, rfx: -26, rfy: -5, rfp: 48, swell: 0.7, open: 1.3, sing: 1.45, jaw: 1.1, shake: 1.2, split: 1, W: [-13, 0, 0], N: [0, -0.5] },
  { t: LISTEN.hit + 0.1, px: 30, pz: -17, pitch: 32, bend: 42, faceUp: 14, N: [0, 0.18] }, { t: LISTEN.hit + LISTEN.beat - 0.06, px: 24, pz: -13, pitch: 22, bend: 26, swell: 0.6, N: [0, 0] }, { t: LISTEN.hit + LISTEN.beat + 0.06, px: 31, pz: -17, pitch: 33, bend: 42, N: [0, 0.2] },
  { t: LISTEN.hit + 2 * LISTEN.beat - 0.06, px: 24, pz: -13, pitch: 22, bend: 26, swell: 0.4, sing: 1.2, N: [0, 0] }, { t: LISTEN.hit + 2 * LISTEN.beat + 0.06, px: 32, pz: -18, pitch: 34, bend: 44, jaw: 1.1, N: [0, 0.2] },
  { t: LISTEN.ends, px: 28, pz: -19, pitch: 30, bend: 42, faceUp: -12, swell: 0, open: 0.1, sing: 0.3, jaw: 0.5, shake: 0.2, lhx: 4, lhy: 12, lhz: -14, F: [20, -28, 0], g: 54, tilt: 0.12, post: 1, lfx: 50, rfx: -26, rfp: 48, W: [0, 0, 0], N: [0, 0.2], split: 1 },
  { t: 2.68, px: 12, pz: -9, pitch: 10, bend: 14, faceUp: 0, jaw: 0.1, H: [4, -10, -8], F: [12, -18, 0], tilt: 0, post: 0.4, lfx: 26, lfz: 6, rfx: -8, rfp: 16, split: 0.5 }, { t: LISTEN.long, lfz: 0, rfp: 0, split: 0, post: 0 },
]);

/** THE RINGS. In: the staff rammed; then a stroke: drawn, struck, let go (the game plays the stroke as often as it will, each draw as long as its beat); out: he takes it up again. */
export const GONG = { ram: 0.36, open: 0.5, drawn: 1.0, slap: 1.08, done: 1.4, long: 2.1 } as const;
/** (seen half from his right side it stands further off before him, the bell beyond it: there it would hang before his face) */
const POST: V3 = [27, -17, -6], POST_FRONT: V3 = [38, -13, -6];
const FREE: Beat = { t: 0, px: 4, pz: -9, pitch: 6, bend: 8, twist: 0, faceUp: 4, faceTurn: 0, lfx: 22, lfz: 0, lfy: 6, rfx: -20, rfy: -6, rfz: 0, rfp: 0, F: POST, g: 56, post: 1, l: 0, lhx: 14, lhy: 18, lhz: -2, jaw: 0.2, sing: 0.7, open: 0.4, split: 0.8, spin: 0 };
const rung = (P: V3, rather?: Ways): At => through([
  { t: 0.18, px: 2, pz: 5, pitch: -8, bend: -12, faceUp: 10, H: [14, -4, 20], U: [0.1, 0, 1], g: 48, on: 0, l: 1, lg: 12, lfx: 8, lfz: 6, rfx: -10, split: 0.5, post: 0 },
  { t: GONG.ram, px: 10, pz: -18, pitch: 16, bend: 18, faceUp: 4, F: P, g: 54, on: 1, post: 1, l: 1, lg: 12, lfx: 24, lfz: 0, lfy: 6, rfx: -20, rfy: -6, jaw: 0.4, shake: 1, split: 0.9 },
  { ...FREE, F: P, t: GONG.open },
  { t: GONG.drawn, px: -4, pz: -13, pitch: -4, bend: -8, twist: 48, faceUp: 6, faceTurn: -16, lhx: -20, lhy: 26, lhz: 9, lfx: 22, rfx: -20, F: P, g: 58, post: 1, jaw: 0.5, sing: 0.9, open: 0.7, shake: 0.4, split: 1, spin: 0.5, W: [3, 0, 0] },
  { t: GONG.slap, px: 13, pz: -9, pitch: 12, bend: 13, twist: -30, faceUp: 6, faceTurn: 0, lhx: 32, lhy: -3, lhz: 1, rfp: 34, jaw: 0.9, sing: 1.2, open: 0.2, shake: 1.6, spin: -0.9, W: [-6, 0, 0] },
  { t: GONG.slap + 0.09, px: 14, pz: -10, pitch: 14, bend: 15, twist: -42, lhx: 29, lhy: -12, lhz: 3, spin: -0.6, W: [-3, 0, 0], shake: 0.8 },
  { ...FREE, F: P, t: GONG.done, shake: 0, W: [0, 0, 0] },
  { t: 1.62, px: 8, pz: -13, pitch: 10, bend: 12, F: P, post: 1, l: 1, lg: 12, g: 48 }, { t: 1.78, px: 0, pz: -1, pitch: -6, bend: -6, H: [14, -6, 4], U: [0.1, 0, 1], g: 50, on: 0, post: 0, l: 0.6, lfx: 14, lfz: 5, split: 0.4 },
  { t: GONG.long, on: 1, lfz: 0, split: 0 },
], true, true, rather);
const gong: At = ((a: At, b: At): At => (t, side) => (side === 'front' ? b : a)(t, side))(rung(POST), rung(POST_FRONT, { front: [
  { t: 0.067, H: [8, -26, -7], U: [0.15, -0.5, 0.8], g: 56, on: 0 }, { t: 0.133, H: [17, -11, -2], U: [0.5, -0.48, 0.6], g: 50, on: 0 }, { t: 0.18, H: [17, -3, 14], U: [0.3, -0.05, 0.95], g: 48 }, { t: 1.78, H: [17, -12, -2], U: [0.5, -0.5, 0.6] }, { t: 1.88, H: [8, -24, -8], U: [0.05, -0.5, 0.8], g: 56, on: 0 },
] }));

/** HE LEADS THEM: his long arm up behind him, and OUT; held; down. */
export const LEAD = { out: 0.32, long: 1.45 } as const;
const lead = through([
  { t: 0.15, px: -8, pz: 5, pitch: -12, bend: -20, twist: 26, faceUp: 14, faceTurn: 0, lhx: -8, lhy: 15, lhz: 33, le: -10, lfx: 6, lfz: 10, lfp: 16, jaw: 0.2, sing: 0.7, open: 0.6, split: 0.6, spin: 0.4 },
  { t: LEAD.out, px: 17, pz: -10, pitch: 12, bend: 12, faceUp: 6, twist: -26, lhx: 35, lhy: 4, lhz: 10, le: -10, lfx: 42, lfz: 0, lfp: 0, rfx: -14, rfp: 34, jaw: 0.8, sing: 1, open: 0.8, shake: 0.5, swing: 0.4, split: 1, spin: -0.6, W: [-5, 0, 0] },
  { t: 0.44, px: 14, pz: -8, pitch: 9, bend: 9, twist: -22, lhx: 35, lhy: 4, lhz: 13, spin: 0, W: [0, 0, 0] }, { t: 0.98, px: 15, pz: -8, pitch: 10, bend: 10, twist: -22, lhx: 35, lhy: 4, lhz: 12, le: -10, lfx: 42, rfx: -14, rfp: 34, jaw: 0.6, sing: 1, open: 0.6, split: 1 },
  { t: 1.2, px: 4, pz: -1, pitch: -2, bend: -3, lhx: 18, lhy: 14, lhz: 12, lfx: 16, lfz: 6, rfx: -4, rfp: 8, jaw: 0.1, split: 0.4 }, { t: LEAD.long, lfz: 0, rfp: 0, split: 0 },
]);

/** THE LAST NOTE: from a crouch up to all his height; it is out of him; and then he is empty. */
export const NOTE = { low: 0.45, hit: 2.4, out: 0.7, long: 3.4 } as const;
const HANG: Beat = { t: 0, px: 8, pz: -22, pitch: 34, bend: 40, faceUp: -44, faceTurn: 0, lfx: 28, lfy: 4, lfz: 0, rfx: -20, rfy: -4, rfz: 0, rfp: 44, H: [20, 0, 8], U: [0.1, 0, 1], F: [34, -8, 0], g: 34, on: 1, l: 1, lg: 9, jaw: 0.3, sing: 0.1, open: -0.2, shake: 0, rise: 0, N: [0.05, 0.24], W: [0, 0, 0], lhx: LHAND0[0], lhy: LHAND0[1], lhz: LHAND0[2], split: 0.9 };
const note = through([
  { t: 0.2, px: 4, pz: -14, pitch: 18, bend: 22, faceUp: -22, H: [10, -14, -12], F: [8, -24, 0], lhx: 14, lhy: 2, lhz: -14, split: 0.2 }, { t: NOTE.low, px: 6, pz: -25, pitch: 30, bend: 36, faceUp: -40, lhx: 12, lhy: -2, lhz: -16, H: [10, -14, -4], F: [6, -28, 0], lfx: 10, lfy: 8, rfx: -8, rfy: -8, jaw: 0, rise: 0, open: -0.2, sing: 0.2, split: 0.5, N: [0, 0.1] },
  { t: 0.95, px: 2, pz: -15, pitch: 14, bend: 14, faceUp: -8, lhx: 10, lhy: 22, lhz: -10, H: [6, -18, -4], jaw: 0.2, rise: 0.25, open: 0.3, sing: 0.5, W: [0, 0, 3], N: [0, 0] },
  { t: 1.6, px: -1, pz: -3, pitch: -1, bend: -4, faceUp: 18, lhx: 2, lhy: 29, lhz: 10, H: [2, -22, 6], F: [2, -32, 0], rise: 0.65, open: 0.7, sing: 0.8, jaw: 0.5, shake: 0.3, swell: 0.5, W: [0, 0, 6] },
  { t: 2.3, px: -1, pz: 8, pitch: -5, bend: -12, faceUp: 32, lhx: 2, lhy: 27, lhz: 22, H: [-2, -22, 20], F: [0, -34, 0], lfx: 6, rfx: -6, lfp: 28, rfp: 28, rise: 1, open: 1.1, sing: 1.2, jaw: 0.95, shake: 0.7, swell: 1, split: 0.5, W: [0, 0, 10] },
  { t: NOTE.hit, px: 6, pz: -9, pitch: 10, bend: 12, faceUp: 16, lhx: 2, lhy: 33, lhz: 4, l: 0, H: [6, -26, 6], F: [6, -36, 0], lfx: 26, lfy: 8, lfp: 0, rfx: -18, rfy: -8, rfp: 20, rise: 1, open: 1.4, sing: 1.45, jaw: 1.12, shake: 1.4, swell: 0.6, split: 1, W: [0, 0, 13] },
  { t: NOTE.hit + NOTE.out, px: 6, pz: -8, pitch: 6, bend: 6, faceUp: 22, lhx: 4, lhy: 32, lhz: 8, l: 0, H: [4, -26, 8], F: [6, -36, 0], g: 50, on: 1, lfx: 26, lfy: 8, rfx: -18, rfy: -8, rfp: 20, rise: 0.9, open: 1, sing: 1.1, jaw: 1, shake: 1, swell: 0.2, split: 1, W: [0, 0, 6] }, { ...HANG, t: NOTE.long },
], true, false, { front: [{ t: 0.2, H: [-2, -28, -12], F: [-2, -37, 0] }, { t: NOTE.low, H: [-10, -27, -4], F: [-6, -40, 0] }, { t: 0.95, H: [-4, -27, -4], F: [-2, -38, 0] },
  { t: 3.17, H: [12, -20, 0], U: [0.3, -0.5, 0.7], g: 46, on: 0 }, { t: 3.235, H: [17, -9, 0], U: [0.5, -0.36, 0.66], g: 40, on: 0 }],
  side: [{ t: 0.95, H: [16, -20, -4], F: [18, -30, 0] }, { t: 1.6, H: [23, -20, 6], F: [25, -30, 0] }, { t: 2.3, H: [18, -20, 18], F: [22, -32, 0] }] });
export const EMPTY = { long: 2.3 } as const;
const empty = through([HANG, { t: 0.35, pz: -23, pitch: 37, bend: 45, faceUp: -54, jaw: 0.75, N: [0.02, 0.32], shake: 0.7 }, { t: 0.62, pz: -21, pitch: 32, bend: 36, faceUp: -38, faceTurn: 10, jaw: 0.2, N: [0.07, 0.22], shake: 0 }, { t: 0.95, pz: -23, pitch: 37, bend: 45, faceUp: -54, faceTurn: -6, jaw: 0.75, N: [0.02, 0.32], shake: 0.7 }, { t: 1.25, pz: -21, pitch: 33, bend: 37, faceUp: -40, faceTurn: 0, jaw: 0.15, N: [0.05, 0.22], shake: 0 },
  { t: 1.6, px: 8, pz: -19, pitch: 28, bend: 30, faceUp: -20, H: [20, 0, 8], g: 34, l: 1, lfx: 28, rfx: -20, rfp: 44, F: [34, -8, 0], N: [0, 0.14], rise: 0, split: 0.9 }, { t: 1.95, px: 4, pz: -7, pitch: 10, bend: 10, faceUp: 4, l: 0.6, lfx: 12, lfz: 6, rfx: -4, rfp: 10, F: [16, FOOT0[1], 0], N: [0, 0], split: 0.4 }, { t: EMPTY.long, lfz: 0, rfp: 0, split: 0 }], false, true, { front: [{ t: 1.6, on: 1 }, { t: 1.733, H: [21, -4, 4], U: [0.35, -0.1, 0.95], g: 44, on: 0 }, { t: 1.81, H: [16, -12, -2], U: [0.5, -0.5, 0.6], g: 50, on: 0 }, { t: 1.88, H: [8, -24, -8], U: [0.05, -0.5, 0.8], g: 56, on: 0 }, { t: 1.95, H: [2, -31, -9], F: [2, -34, 0], on: 0.6, g: 60 }] });

/** HIS STAND, HIS WALK, STRUCK, HIS END: his own of before (cantor_anew_moves.ts), at their own moments. */
const old: Record<string, { of: string; from: (t: number) => number; more?: (t: number) => Partial<Look> }> = {
  idle: { of: 'stand', from: (t) => t }, reel: { of: 'reel', from: (t) => t }, die: { of: 'dying', from: (t) => t },
};
/** HE GOES: long grand strides from the hip, his head level, the staff set down with every second one; his coat parted and hanging behind him. `pace`: tiles a second as it is painted. */
export const STRIDE = { long: 1.2, frames: 24, pace: 1.9 } as const;
const stride: At = (t, side = 'front') => {
  const T0 = STRIDE.long, v = STRIDE.pace * 45.25, D0 = 0.58 * T0, a = (t / T0) * Math.PI * 2;
  // (a foot down is carried back with the floor; then swung through, its toes last to leave)
  const foot = (mid: number, down: number, high: number): [number, number, number] => {
    const d = ((((t - mid) % T0) + T0 * 1.5) % T0) - T0 / 2;
    if (Math.abs(d) <= down / 2) return [-v * d, 0, d > down * 0.22 ? 34 * ((d - down * 0.22) / (down * 0.28)) : d < -down * 0.36 ? -12 : 0];
    const u = (d > 0 ? d - down / 2 : d + T0 - down / 2) / (T0 - down), e = u * u * (3 - 2 * u), h = Math.sin(Math.PI * u);
    return [v * (down / 2) * (2 * e - 1), high * h ** 0.8, 34 * (1 - u) * (1 - u) - 12 * u];
  };
  // (his staff he carries upright beside him, and sets it down once in every two steps)
  const [lx, lz, lp] = foot(0, D0, 8), [rx, rz, rp] = foot(T0 / 2, D0, 8), [sx, sz] = foot(0.04, 0.17 * T0, 7), at = walked(side);
  return { ...flat({ t: 0, px: 0, pz: -5 + 2.2 * Math.cos(2 * a + Math.PI), py: 2.2 * Math.cos(a), roll: 2.4 * Math.cos(a), yaw: -5 * Math.sin(a), twist: 9 * Math.sin(a), pitch: 5, bend: 3, faceUp: 6, faceTurn: 0, lfx: lx + 2, lfy: 3, lfz: lz, lfp: lp, rfx: rx + 2, rfy: -3, rfz: rz, rfp: rp,
    F: [at[0] + sx, at[1], sz], g: 57 - 0.6 * sz, on: 1, post: 1, tilt: 0.045 * Math.sin(a - 0.9), l: 0, lhx: 9 - 9 * Math.cos(a), lhy: 9, lhz: -15 + 3 * Math.cos(a), sing: 0.35, open: 0.12, jaw: 0, split: 0.62, spin: 0, N: [0.03 * Math.sin(a - 0.6), 0.02 * Math.cos(2 * a)], swing: 0.14 * Math.sin(a - 0.5), clap: 0.5 * Math.sin(a - 1.1) } as Beat), cr: 1 };
};
/** Where the staff's foot is as he goes (dots of his own frame; he leans forward, and with his side to us it goes before his face). */
const walked = (side: WuSide): V3 => { const { H } = heldAt(side); return [H[0] + (H[0] > 18 ? 7 : 3), H[1] - 9, 0]; };
/** THE LIGHT IN HIS PIPES, each move's own: nine numbers, from his left to his right. */
const nine = (f: (i: number) => number): number[] => Array.from({ length: 9 }, (_, i) => Math.max(0, Math.min(1, f(i))));
const climbs = (t: number, a: number, long: number): number => { const u = Math.max(0, Math.min(1, (t - a) / long)); return u * u * (3 - 2 * u); };
const FILLS: Record<string, (t: number) => number[]> = {
  // (one after another; and each shove takes a third of it)
  listen: (t) => { const gone = [0, 1, 2].reduce((q, i) => q + climbs(t, LISTEN.hit + i * LISTEN.beat, 0.24) / 3, 0); return nine((i) => climbs(t, 0.08 + i * 0.082, 0.16) * (1 - gone)); },
  // (with each stroke it leaps up in them, and sinks)
  gong: (t) => nine((i) => (t < GONG.slap ? 0.22 * climbs(t, GONG.open, 0.4) : 0.95 * Math.exp(-Math.max(0, t - GONG.slap - 0.05) * 5) * (1 - 0.05 * Math.abs(i - 4)))),
  lead: (t) => nine(() => 0.75 * climbs(t, 0.12, 0.2) * (1 - climbs(t, 0.9, 0.3))),
  // (all of them together, slowly, to the top; it blazes; it is gone)
  note: (t) => nine((i) => (0.94 * climbs(t, 0.35, 1.75) + 0.06 * climbs(t, 2.1, 0.25) + 0.02 * Math.sin(t * 31 + i * 2)) * (1 - climbs(t, NOTE.hit + 0.35, 0.5))),
};
const mv = (at: At, long: number, pace: Move['pace']): Move => ({ long, fps: 30, pace, at });
export const NEW: Record<string, Move> = {
  walk: mv(stride, STRIDE.long, [[0, STRIDE.frames / STRIDE.long]]),
  bell: mv(bell, BELL.long, [[0, 15], [0.5, 30], [1.2, 15]]), wind: mv(wind, WIND.long, [[0, 30]]), fly: mv(fly, FLY.long, [[0, 30], [0.5, 10], [1.3, 15]]), listen: mv(listen, LISTEN.long, [[0, 15], [0.9, 30], [1.1, 15]]), gong: mv(gong, GONG.long, [[0, 15], [1.0, 30], [1.2, 15]]),
  lead: mv(lead, LEAD.long, [[0, 30], [0.4, 10], [1.0, 15]]), note: mv(note, NOTE.long, [[0, 10], [2.3, 30], [2.5, 15]]), empty: mv(empty, EMPTY.long, [[0, 10], [1.6, 15]]), down: mv(down, DOWN.long, [[0, 30], [0.27, 15], [0.8, 7.5], [2.13, 15]]),
};
/** Each list as the game plays it: how many pictures at how many a second, and how often it is painted, by from when. `spin`: four a side, slow, and four, fast: by where he looks. */
export const CF_LISTS: readonly { name: string; n: number; fps: number; pace: Move['pace'] }[] = [
  { name: 'idle', n: 32, fps: 10, pace: [[0, 10]] }, { name: 'walk', n: STRIDE.frames, fps: STRIDE.frames / STRIDE.long, pace: [[0, STRIDE.frames / STRIDE.long]] }, { name: 'reel', n: 22, fps: 30, pace: [[0, 15]] }, { name: 'die', n: 53, fps: 20, pace: [[0, 20]] },
  { name: 'spin', n: 8, fps: 10, pace: [[0, 10]] },
  ...Object.entries(NEW).filter(([name]) => name !== 'walk').map(([name, m]) => ({ name, n: Math.round(m.long * 30) + 1, fps: 30, pace: m.pace })),
];
export function paintedAt(pace: Move['pace'], t: number): number { let on = pace[0]; for (const p of pace) if (t >= p[0] - 1e-6) on = p; return on[0] + Math.floor((t - on[0]) * on[1] + 1e-4) / on[1]; }

/** HOW THE BELL COMES DOWN: in the last pictures before it strikes it swings round on its hook and lands on its mouth, broad gold side to whoever looks on; it leaps, and stands in the
 *  hole it has made while he hauls, rocking toward him so that its rim lifts; with him up again it hangs as ever.
 *  `down`: how far it is round (0 to 1); `tip`: how far it leans toward him (radians); `deep`: how deep its lip is in the ground (dots; less than 0: over it). */
const FALLS: Record<string, { turns: number; hit: number; hauls: number; up: number }> = { bell: { turns: 0.70, hit: BELL.hit, hauls: 1.18, up: 1.52 }, fly: { turns: 0.33, hit: FLY.lands, hauls: 1.22, up: 1.38 } };
export function bellFalls(t: number, list = 'bell'): { down: number; tip: number; deep: number } | null {
  const W = FALLS[list];
  if (!W) return null;
  const k = (a: number, b: number): number => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
  const down = k(W.turns, W.hit - 0.01) * (1 - k(W.up, W.up + 0.24)), since = t - W.hit, haul = k(W.hauls, W.up), up = list === 'bell' ? leap(t) : 7 * Math.max(0, Math.sin(Math.PI * Math.max(0, Math.min(1, (since - 0.06) / 0.2))));
  return { down, tip: since < 0 ? -0.5 * (1 - down) : 0.16 * Math.exp(-since * 6) * Math.sin(since * 30) + 0.012 * up * 1.5 + 0.36 * haul, deep: 7 * down * (1 - 0.5 * haul) * (up > 0.5 ? 0 : 1) - up };
}
export interface Moment5 { s: Skeleton; L: Look }
function solved(m: Move, t: number, U2?: number, aside = 0, side: WuSide = 'front'): { s: Skeleton; v: Record<string, number>; foot: V3; up: V3 } {
  const v = m.at(m === NEW.walk ? t : Math.max(0, Math.min(m.long, t)), side), p: Record<string, unknown> = { ...S0 };
  for (const k of Object.keys(v)) if (!(k in BASE)) p[k] = v[k];
  const base = heldAt(side).base, q = (k: string): number => v[k] ?? base[k], body = { ...R, ...p, rhIn: 0, rhx: HAND0[0], rhy: HAND0[1], rhz: HAND0[2] } as unknown as Posed;
  const s0 = solve(B, body), F: V3 = [q('F0'), q('F1'), q('F2')], on = Math.max(0, Math.min(1, q('on'))), post = Math.max(0, Math.min(1, q('post'))), stands = norm([q('tilt'), 0, 1]);
  const H = lerp3(offShoulder(s0, false, [q('H0'), q('H1'), q('H2')]), add(F, mul(stands, q('g'))), post);
  const free = norm([q('U0'), q('U1') + aside, U2 ?? q('U2')]), up = norm(lerp3(lerp3(free, norm(sub(H, F)), on), stands, post)), g = (q('g') * (1 - on) + len(sub(H, F)) * on) * (1 - post) + q('g') * post;
  const s = solve(B, { ...R, ...holding(body as Partial<Bones>, H, up, g, Math.max(0, Math.min(1, q('l'))), Math.max(1.5, g - q('lg'))) } as Posed);
  return { s, v, foot: sub(s.handR, mul(up, g)), up };
}
/** HIS STAND, STRUCK, HIS END, his staff held as he holds it when he stands: struck, it leans with his hand, its foot where it stood; at his end he holds it out from him still as he screams, the bell
 *  beside him, and as he is gone both fall from there, the bell to where it has always come to lie (act1/cantor_fight.gd died). */
function reheld(list: string, o: (typeof old)[string], t: number, side: WuSide): Moment5 {
  const h = heldAt(side), GONE = CANTOR_DIE.shatter, held = (at: number): { m: ReturnType<typeof momentAnew>; L: Look; s: Skeleton; foot: V3; up: V3 } => {
    const m = momentAnew(o.of, o.from(at)), L: Look = { ...lookOf(o.of, m), bellK: BELL_K, coded: true, ...(o.more?.(at) ?? {}) };
    const free = { ...R, ...m.q, rhIn: 0, rhx: HAND0[0], rhy: HAND0[1], rhz: HAND0[2] } as Posed, s0 = solve(B, free);
    const H = list === 'idle' ? h.hand : add(m.s.handR, list === 'die' ? sub(h.hand, [FOOT0[0], FOOT0[1], G0]) : sub(offShoulder(s0, false, h.H), offShoulder(s0, false, HAND0)));
    const F = list === 'idle' ? h.F : add(L.staff.foot, sub(h.F, FOOT0)), up = norm(sub(H, F)), g = len(sub(H, F)), s = solve(B, { ...R, ...holding(free as Partial<Bones>, H, up, g) } as Posed);
    return { m, L, s, foot: sub(s.handR, mul(up, g)), up };
  };
  if (list !== 'die' || t < GONE) { const q = held(t); return { s: q.s, L: { ...q.L, staff: { foot: q.foot, up: q.up }, crook: h.crook } }; }
  const m = momentAnew(o.of, o.from(t)), L: Look = { ...lookOf(o.of, m), bellK: BELL_K, coded: true }, q = held(GONE - 1e-3), d = sub(q.foot, q.L.staff.foot);
  const now = bellAt({ staff: { foot: q.foot, up: q.up }, swing: 0, fling: 0, bellK: BELL_K }, h.crook).hang, was = bellAt({ staff: q.L.staff, swing: 0, fling: 0 }, q.m.s.chest[1]).hang;
  // (off its hook from where it hung, as great as it is; and so it comes to its own way down)
  const drop = -5.5 * (BELL_K - 1) * Math.max(0, 1 - (t - GONE) / 0.12), w = Math.max(0, Math.min(1, (t - GONE - BELL_ROLL.land * 0.5) / (BELL_ROLL.stop - BELL_ROLL.land * 0.5))), left = (1 - w) ** 2;
  return { s: m.s, L: { ...L, crook: h.crook, staff: { foot: add(L.staff.foot, [d[0], d[1], 0]), up: L.staff.up }, ...(L.loose ? { loose: { ...L.loose, at: add(add(L.loose.at, mul([now[0] - was[0], now[1] - was[1], 0], left)), [0, 0, drop]) } } : {}) } };
}
/** WHERE HE STANDS, KNEELS OR HANGS AT HIS PLANTED STAFF the great bell is turned aside of him where it would hide his face: which way it hangs from the staff (degrees to his left from straight ahead), move by
 *  move, by the side he is seen from (his right side to us, or half to us; from the others it is beside him as it is). */
const HANGS: Record<string, Partial<Record<WuSide, readonly (readonly [number, number])[]>>> = {
  gong: { front: [[0.05, -90], [0.2, 35], [1.72, 35], [1.94, -90]], side: [[0.1, -47], [0.34, -18], [1.66, -18], [2.0, -47]] },
  note: { front: [[0.1, -90], [3.06, -90], [3.36, 32]], side: [[0, -47], [0.2, -20], [0.95, -20], [1.4, -60], [2.3, -60], [2.4, -30]] },
  empty: { front: [[0, 32], [1.74, 32], [1.95, -90]], side: [[0, -30], [1.6, -30], [2.2, -47]] },
  listen: { side: [[0, -47], [0.067, -105], [0.133, -165], [2.7, -165], [2.9, -47]] },
  down: { front: [[0, -90], [0.1, -170], [2.2, -170], [2.7, -90]], side: [[0, -47], [0.1, -4], [2.2, 8], [2.7, -47]] },
};
/** (his left as the crook is to have it, for a bell that hangs that way) */
const hung = (pts: readonly (readonly [number, number])[], t: number): V3 => { const a = (curve(pts)(Math.max(pts[0][0], Math.min(pts[pts.length - 1][0], t))) * Math.PI) / 180; return [-Math.cos(a), -Math.sin(a), 0]; };
/** Him at `t` seconds of `list`. */
export function fightAt(list: string, t: number, side: WuSide = 'front'): Moment5 {
  const o = old[list];
  if (o) return reheld(list, o, t, side);
  const m = NEW[list], fall = bellFalls(t, list);
  let a = solved(m, t, undefined, 0, side);
  // (the staff's end as high as the bell is, that it stands on the ground and hangs on its hook at once)
  if (fall && fall.down > 0.02) {
    const K = BELL_K, want = BELL_LONG * K - fall.deep + 1.5, u0 = a.v['U2'] ?? 0, high = (s: ReturnType<typeof solved>): number => bellAt({ staff: { foot: s.foot, up: s.up }, swing: 0, fling: 1, bellK: K }, s.s.chest[1]).hang[2];
    let lo = -0.9, hi = 0.9; for (let i = 0; i < 12; i++) { const c = (lo + hi) / 2; if (high(solved(m, t, c, 0.12 * fall.down, side)) < want) lo = c; else hi = c; }
    a = solved(m, t, u0 + (lo - u0) * fall.down, 0.12 * fall.down, side);
  }
  const b = solved(m, t - 1 / 30, undefined, 0, side), base = heldAt(side).base, q = (k: string): number => a.v[k] ?? base[k], k2 = (x: number): number => Math.max(-0.42, Math.min(0.42, x));
  const was = solved(m, t - 0.09, undefined, 0, side).s.chest[2], [cf, cl] = a.s.chest, dot3 = (x: V3, y: V3): number => x[0] * y[0] + x[1] * y[1] + x[2] * y[2], hit = fall ? t - FALLS[list].hit : -1, fwd: V3 = [a.s.hips[0][0], a.s.hips[0][1], 0];
  const L: Look = { ...LOOK0, t, come: list === 'walk' ? [STRIDE.pace * 45.25 / 30, 0, 0] : sub(a.s.pelvis, b.s.pelvis), lag: [k2(0.75 * dot3(was, cl)), k2(-0.75 * dot3(was, cf))], jaw: q('jaw'), sing: q('sing'), open: q('open'), shake: q('shake') + (hit > 0 ? 1.4 * Math.exp(-hit * 6) : 0), nod: [q('N0'), q('N1') + (hit > 0 ? 0.2 * ringing(hit, 1) : 0)], swing: q('swing') + (fall && t > m.long - 0.2 ? ringing(t - m.long + 0.2, 0.4, 14) : 0) + (list === 'gong' && t > GONG.slap ? 1.25 * ringing(t - GONG.slap, 1, 15) : list === 'gong' ? ringing(t - GONG.ram, 0.5, 18) : 0), fling: q('fling'), clap: (q('clap') + (hit > 0 ? ringing(hit, 0.8, 26) : 0)) * (1 - 0.62 * (fall?.down ?? 0)),
    wind: add(mul(fwd, q('W0')), [0, 0, q('W2')]), flutter: t, staff: { foot: a.foot, up: a.up }, leftOn: q('l') > 0.6, bellK: BELL_K, coded: true, rise: q('rise'), split: q('split'), spin: q('spin'), swell: q('swell'), ...(HANGS[list]?.[side] ? { crook: hung(HANGS[list][side]!, t) } : list === 'gong' && t > GONG.ram - 0.1 && t < 1.7 ? { crook: [0.1, 1, 0] as V3 } : q('cr') > 1e-3 ? { crook: norm(lerp3(cl, heldAt(side).crook, q('cr'))) } : {}), ...(FILLS[list] ? { fill: FILLS[list](t) } : {}) };
  return { s: a.s, L };
}
/** Turned about where he stands by `a` (radians, to his left). */
function turned(s: Skeleton, a: number): Skeleton {
  const c = Math.cos(a), n = Math.sin(a), r = (v: V3): V3 => [v[0] * c - v[1] * n, v[0] * n + v[1] * c, v[2]];
  const all = (v: unknown): unknown => (Array.isArray(v) ? (typeof v[0] === 'number' ? r(v as unknown as V3) : v.map(all)) : v);
  return Object.fromEntries(Object.entries(s).map(([k, v]) => [k, all(v)])) as unknown as Skeleton;
}
/** HIM IN HIS WHIRL: picture `i` of a side's eight: looking `(i % 4 - 1.5) * 11.25` degrees to the left of it; from 4 on fast. */
export function spinAt(i: number, side: WuSide): Moment5 {
  const off = ((i % 4) - 1.5) * 11.25, u = (((MORE_TURN[side as keyof typeof MORE_TURN] + off) / 360) % 1 + 1) % 1, k = i >= 4 ? 1 : 0, m = mv(() => whirl(u, k), 1, [[0, 10]]), a = solved(m, 0), q = (n: string): number => a.v[n] ?? BASE[n], w = (off * Math.PI) / 180;
  const s = turned(a.s, w), c = Math.cos(w), n = Math.sin(w), r = (v: V3): V3 => [v[0] * c - v[1] * n, v[0] * n + v[1] * c, v[2]];
  return { s, L: { ...LOOK0, t: u * 1.7, come: r([0, k ? 2.6 : 1.6, 0]), lag: [0, 0], jaw: q('jaw'), sing: q('sing'), open: q('open'), shake: 0.5, nod: [q('N0'), q('N1')], swing: 0, fling: 1, clap: q('clap'), wind: r([q('W0'), 0, q('W2')]), flutter: u * 1.7, staff: { foot: r(a.foot), up: r(a.up) }, leftOn: true, bellK: BELL_K, coded: true, split: 1, spin: q('spin') } };
}
export const CF_CANVAS = ANEW_CANVAS;
export interface Pic { px: Px; ax: number; ay: number }
export function fightPic(list: string, t: number, side: WuSide): Pic {
  const st = anewStage(side);
  if (list === 'spin') { const w = spinAt(Math.round(t * 10), side); return { px: paintAnew(w.s, w.L, st).px, ax: ANEW_CANVAS.ax, ay: ANEW_CANVAS.ay }; }
  const m = fightAt(list, t, side);
  const f = bellFalls(t, list);
  if (f && f.down > 0) m.L = { ...m.L, bellTo: { to: norm([-Math.sin(f.tip), 0, -Math.cos(f.tip)]), k: f.down, deep: f.deep } };
  // (off its hook the great bell rolls round till it lies across the picture, its gold to whoever looks on)
  if (m.L.loose) {
    const k0 = Math.max(0, Math.min(1, (t - 1.58) / 0.5)), k = k0 * k0 * (3 - 2 * k0), E = norm([st.eye[0], st.eye[1], 0]), d = m.L.loose.down, s = d[0] * -E[1] + d[1] * E[0] >= 0 ? 1 : -1;
    m.L = { ...m.L, loose: { ...m.L.loose, at: add(m.L.loose.at, [0, 0, 7.5]), down: norm(lerp3(d, norm([-E[1] * s * 0.95 + E[0] * 0.3, E[0] * s * 0.95 + E[1] * 0.3, -0.2]), k)) } };
  }
  return { px: paintAnew(m.s, m.L, st).px, ax: ANEW_CANVAS.ax, ay: ANEW_CANVAS.ay }; }
/** Where his bell's lip, his mouth and his middle pipe's mouth are, in dots of his own frame (x the way he faces, y to his left, z up). */
export function placesAt(list: string, t: number): { bell: V3; mouth: V3 } { const { s, L } = list === 'spin' ? spinAt(Math.round(t * 10), 'front') : fightAt(list, t), b = bellAt(L, s.chest[1]); return { bell: add(b.hang, mul(b.down, 7 * BELL_K)), mouth: add(s.head, mul(s.face[0], 6)) }; }
void CANTOR_STAND_LONG;

// =============================================================================================
// HIS SINGERS: grown men, bare-headed as he is, a short heavy hood lying on the shoulders; each sings into one long bone pipe of his
/** Their pipes, low voice to high (dots). */
export const VOICES = [94, 80, 68, 58] as const;
/** The picture of his fall in which he strikes the sand (at twelve a second: act1/cantor_fight.gd has him down there by then). */
const LANDS = 7;
export const SG_LISTS = [{ name: 'idle', n: 6, fps: 5 }, { name: 'sing', n: 14, fps: 14 }, { name: 'reel', n: 4, fps: 12 }, { name: 'die', n: 12, fps: 12 }, { name: 'climb', n: 10, fps: 14 }] as const;
export function singerPic(voice: number, list: string, i: number, side: WuSide): Pic {
  const n = SG_LISTS.find((l) => l.name === list)!.n, u = i / Math.max(1, n - 1), turn = (i / n) * Math.PI * 2;
  // (struck down he goes over the edge each in his own way, art/cantor_fallen.ts: on his face, on his side, on his back, down on his knees; and from the picture in which he strikes the sand he lies as one built there)
  const lies = list === 'die' && i >= LANDS, fall = list === 'die' ? Math.min(1, (i / LANDS) ** 2) : 0, fill = list === 'sing' ? Math.min(1, (i + 1) / 7) : 0, on = list === 'sing' ? (i < 6 ? 0.2 : 0.95 + 0.2 * Math.sin(turn * 2)) : list === 'idle' ? 0.5 + 0.15 * Math.sin(turn) : list === 'reel' ? 0 : Math.max(0, 0.4 - 2 * u), back = list === 'reel' ? 7 * Math.sin(Math.PI * Math.min(1, (i + 1) / n)) : 0, sway = list === 'sing' ? 1.6 * Math.sin(turn) : list === 'idle' ? 0.8 * Math.sin(turn) : 0;
  // (up onto his stone: bent over his pipe, a push of the legs, and he stands)
  const up = list === 'climb' ? Math.sin(Math.PI * Math.min(1, u * 1.15)) : 0;
  const tall = VOICES[voice], b = new Solid7(), st = anewStage(side);
  // (in the air he is no plank: his legs hang back and his head goes first, his back a bow)
  const a0 = fall * 0.55, a1 = (fall * 1.65) / 60;
  const T1 = (v0: V3): V3 => {
    const v: V3 = [v0[0] + 17 * up * (v0[2] / 60), v0[1], v0[2] * (1 - 0.17 * up)], x = v[0] + (sway - back) * (v[2] / 60), y = v[1], z = v[2];
    if (!fall) return [x, y, Math.max(0.6, z)];
    // (the highest voice goes down on his knees: his robe pools under him, his trunk goes over forward)
    if (voice === 3) { const low = Math.min(z, 34), hi = Math.max(0, z - 34), b0 = 1.25 * fall, wide = 1 + 0.55 * fall * (1 - low / 34), w = z > 34 ? x : 0; return [(z > 34 ? 0 : x * wide) + hi * Math.sin(b0) + w * Math.cos(b0), y * wide, Math.max(0.6, low * (1 - 0.7 * fall) + hi * Math.cos(b0) - w * Math.sin(b0))]; }
    const a = a0 + a1 * z, on = (Math.cos(a0) - Math.cos(a)) / a1, hi = (Math.sin(a) - Math.sin(a0)) / a1 + 6 * fall, w = voice === 1 ? y : voice === 2 ? -x : x, g = on + w * Math.cos(a), h = Math.max(0.6, hi - w * Math.sin(a));
    return voice === 1 ? [x + 9 * fall * Math.sin((Math.PI * z) / 60), g, h] : [voice === 2 ? -g : g, y, h];
  };
  const m = (r: keyof typeof RAMPS, o = {}): number => b.stuff({ ramp: PALE[r], gain: 1.2, edge: true, ...o });
  const ROBE = m('mantle', { lift: 0.06 }), CAPE = m('robe', { lift: 0.02 }), SKIN = m('skin'), LIGHT = b.stuff({ ramp: FILL, gain: 1.1, lift: 0.24, takes: 0, glows: true }), BONE = m('bone', { lift: 0.04, paint: (u2: number, _v: number, tone: number) => (u2 < fill ? [LIGHT, fill < 0.99 && u2 > fill - 0.09 ? 6 : Math.max(2, Math.min(5, tone + 1))] : 0) }), DARK = m('hollow'), STOLE = m('stole'), LIN = m('lining'), IRON = m('iron');
  if (lies) {
    fallenSolid(b, voice, (i - LANDS) / (n - 1 - LANDS), { ROBE, CAPE, LIN, HEM: STOLE, SKIN, DARK, BONE, IRON }, tall);
    // (no light round him any more: he lies there)
    return { px: unlined(paint7(b, st, [], ANEW_CANVAS.w, ANEW_CANVAS.h, null, null, PINK_GLOW), b).px, ax: ANEW_CANVAS.ax, ay: ANEW_CANVAS.ay };
  }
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
  const px0 = hx + 8.6, tilt = 14 * fall, pp0 = (z: number): V3 => T1([px0 + tilt + z * (0.02 + 0.12 * fall), 0, z]), pp = (z: number): V3 => (fall ? lerp3(pp0(10), pp0(44), (z - 10) / 34) : pp0(z));
  // (half way down it is out of his hands: it breaks beside him, act1/cantor_fight_fx.gd `falls`)
  const holds = !(list === 'die' && i > 3);
  if (holds) b.loft('pipe', BONE, along([[0.6, 2.0], [8, 2.5], [tall * 0.5, 2.7], [tall * 0.8, 3.0], [tall, 3.5]].map(([z, r]) => ({ p: pp(z), x: r, y: r })), [0, 1, 0], 9), { cap: [true, false] });
  if (holds) b.loft('pipein', on > 0.3 ? FIRE : DARK, along([{ p: pp(tall - 3), x: 2.4, y: 2.4 }, { p: pp(tall + 0.1), x: 2.7, y: 2.7 }], [0, 1, 0], 9), { cap: [true, false] });
  if (holds) for (const z of [16, 34]) b.loft(`band${z}`, IRON, along([{ p: pp(z), x: 3, y: 3 }, { p: pp(z + 1.6), x: 3, y: 3 }], [0, 1, 0], 9));
  for (const q of [1, -1]) {
    const sh = T1([lean, q * 8.4, 48]), hand: V3 = lerp3(T1([px0 - 0.4, q * 2, q > 0 ? 45 : 37]), T1([lean + 6, q * 15, 34]), fall), el = T1([lean + 5, q * 12, 37]);
    b.loft(`arm${q}`, ROBE, along([{ p: sh, x: 3.4, y: 3.4 }, { p: el, x: 3.8, y: 3.8 }, { p: lerp3(el, hand, 0.72), x: 4.4, y: 3.6 }], [0, 0, 1], 8), { back: LIN, cap: [true, false] });
    b.loft(`fore${q}`, SKIN, along([{ p: lerp3(el, hand, 0.5), x: 1.2, y: 1.2 }, { p: hand, x: 1.3, y: 1.3 }], [0, 0, 1], 6), { cap: [true, true] });
    if (fall < 0.2) for (let k = 0; k < 3; k++) b.loft(`f${q}${k}`, SKIN, along([-60, 0, 60, 120].map((a) => ({ p: add(add(hand, [0.6, -q * 2, 1.4 - k * 1.4]), [Math.cos((a * Math.PI) / 180) * 3.3, q * Math.sin((a * Math.PI) / 180) * 3.3, 0]), x: 0.7, y: 0.7 })), [0, 0, 1], 4), { cap: [true, true] });
  }
  if (on > 0.3 && holds) b.glows.push({ a: pp(tall), b: pp(tall + 4), r: 7, k: 0.8 * Math.min(1, on) }, { a: Hd(6, 0, -3), b: Hd(8, 0, -3), r: 5, k: 0.6 });
  return { px: unlined(paint7(b, st, [], ANEW_CANVAS.w, ANEW_CANVAS.h, ENEMY_RIM, null, PINK_GLOW), b).px, ax: ANEW_CANVAS.ax, ay: ANEW_CANVAS.ay };
}
