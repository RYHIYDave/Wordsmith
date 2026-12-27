// WHAT HANGS ON THE GUNSLINGER AND FOLLOWS HIM: the four parts of his coat's skirt, open before him, and the one free end of his
// scarf over his left shoulder. Real cloth (art/first/gunslinger_cloth.ts), stepped through a move once; every side takes it from there.
import { Hung } from './gunslinger_cloth';
import type { Now, Rod, SheetOf } from './gunslinger_cloth';
import { GF_BODY as B } from './gunslinger_bones';
import { add, at3, len, lerp3, mul, norm, sub } from './gunslinger_paint';
import type { Skeleton, V3 } from '../skeleton';

const D = Math.PI / 180;
/** Each part of his coat's skirt: from which to which angle round his belt it hangs (0 before him, 90 at his left); how much of the wind it gets; how much the wind opens it to its own side;
 * `turned`: how much of its width is folded back at the edge toward his front (it shows the lining). Two short ones over his hips, two long ones behind: they open like a fan when he turns. */
export interface Tail { a: number; b: number; of: SheetOf; lee: number; open: number; turned: number }
export const TAILS: readonly Tail[] = [
  { a: 58, b: 112, of: { cols: 6, rows: 12, long: 36, flare: 1.0, stiff: 0.3, air: 0.6 }, lee: 0.45, open: 0.1, turned: 0.34 },
  { a: 98, b: 178, of: { cols: 7, rows: 13, long: 42, flare: 1.1, stiff: 0.3, air: 0.6 }, lee: 1, open: 0.6, turned: 0 },
  { a: 182, b: 262, of: { cols: 7, rows: 13, long: 42, flare: 1.1, stiff: 0.3, air: 0.6 }, lee: 1, open: 0.5, turned: 0 },
  { a: 248, b: 302, of: { cols: 6, rows: 12, long: 36, flare: 1.0, stiff: 0.3, air: 0.6 }, lee: 0.45, open: 0.1, turned: 0.34 },
];
/** (what hangs comes in this order: the four of his coat, then the scarf's free end) */
export const SCARF_AT = TAILS.length;
export const SCARF: SheetOf = { cols: 4, rows: 13, long: 44, flare: 0.35, stiff: 0.1, air: 0.9 };
export interface Belt { c: V3; f: V3; l: V3; u: V3; a: number; b: number }
/** Where his belt runs: its middle, its ways, its half-lengths before and to the side. */
export function beltOf(s: Skeleton): Belt {
  const [hf, hl, hu] = s.hips;
  return { c: add(s.pelvis, mul(hu, B.waist * 0.72)), f: hf, l: hl, u: hu, a: B.waistDeep + 1.9, b: B.waistHalf + 2.1 };
}
export const onBelt = (w: Belt, deg: number, more = 0, up = 0): V3 => at3(at3(w.c, w.f, Math.cos(deg * D) * (w.a + more), w.l, Math.sin(deg * D) * (w.b + more)), w.u, up);
/** Where the scarf's free end leaves its wrap: behind his left shoulder. */
export function scarfRoot(s: Skeleton): V3[] {
  const [f, l, u] = s.upper;
  return [[-3.2, 7.2, 0.6], [-5.0, 5.4, 1.2], [-6.2, 3.2, 1.4], [-6.8, 0.8, 1.2]].map(([a, b, c]) => at3(s.neck, f, a, l, b, u, c));
}
export function tailsNow(s: Skeleton, wind: V3, floor = 0.7): Now[] {
  const w = beltOf(s), legs: Rod[] = [
    { a: s.hipL, b: s.kneeL, ra: B.legR[0] + 1.6, rb: B.legR[1] + 2.2 }, { a: s.hipR, b: s.kneeR, ra: B.legR[0] + 1.6, rb: B.legR[1] + 2.2 },
    { a: s.kneeL, b: s.ankleL, ra: B.legR[1] + 2.2, rb: B.legR[2] + 2.2 }, { a: s.kneeR, b: s.ankleR, ra: B.legR[1] + 2.2, rb: B.legR[2] + 2.2 },
    { a: add(s.hipL, mul(s.hips[2], 1.5)), b: add(s.hipR, mul(s.hips[2], 1.5)), ra: B.pelvisDeep + 1.2, rb: B.pelvisDeep + 1.2 },
    ...[0.4, 0.7, 1].map((k): Rod => ({ a: lerp3(s.hipL, s.kneeL, k), b: lerp3(s.hipR, s.kneeR, k), ra: 4.6 - 1.4 * k, rb: 4.6 - 1.4 * k })),
  ];
  const back: Rod[] = [{ a: s.waist, b: at3(s.neck, s.upper[2], -4), ra: B.waistDeep + 2.6, rb: B.ribDeep + 2.4 }, { a: s.shoulderL, b: s.elbowL, ra: B.armR[0] + 2, rb: B.armR[1] + 2 }, { a: s.elbowL, b: s.handL, ra: B.armR[1] + 2, rb: B.armR[2] + 2 }, { a: s.shoulderL, b: s.shoulderR, ra: 3.6, rb: 3.6 }, ...legs];
  const root = scarfRoot(s);
  return [
    ...TAILS.map((t, n): Now => {
      const C = t.of.cols, deg = Array.from({ length: C }, (_, j) => t.a + ((t.b - t.a) * j) / (C - 1));
      return { top: deg.map((a) => onBelt(w, a, n === 0 || n === 3 ? 0.7 : 0.2, -1)), out: deg.map((a) => norm(sub(onBelt(w, a, 1), onBelt(w, a)))), rods: legs, wind: add(mul(wind, t.lee), mul(s.hips[1], (n > 1 ? -1 : 1) * t.open * len(wind))), floor };
    }),
    { top: root, out: root.map(() => norm(add(mul(s.upper[0], -1), mul(s.upper[1], 0.35)))), rods: back, wind: mul(wind, 1.9), floor },
  ];
}
export const hangTails = (s: Skeleton, wind: V3 = [0, 0, 0]): Hung[] => tailsNow(s, wind).map((n, i) => new Hung(i < SCARF_AT ? TAILS[i].of : SCARF, n));
