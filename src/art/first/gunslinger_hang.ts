// WHAT HANGS ON THE GUNSLINGER AND FOLLOWS HIM: the two long tails of his coat, open before him, and the one free end of his
// scarf over his left shoulder. Real cloth (art/first/gunslinger_cloth.ts), stepped through a move once; every side takes it from there.
import { Hung } from './gunslinger_cloth';
import type { Now, Rod, SheetOf } from './gunslinger_cloth';
import { GF_BODY as B } from './gunslinger_bones';
import { add, at3, len, lerp3, mul, norm, sub } from './gunslinger_paint';
import type { Skeleton, V3 } from '../skeleton';

const D = Math.PI / 180;
/** Each of his coat's two tails: from which to which angle round his belt it hangs (0 before him, 90 at his left); how much of the wind it gets; how much a light wind opens it to its own side (a strong one lays both out behind him). */
export interface Tail { a: number; b: number; of: SheetOf; lee: number; open: number }
export const TAILS: readonly Tail[] = [
  { a: 70, b: 178, of: { cols: 9, rows: 13, long: 41, flare: 2.1, stiff: 0.8, air: 0.6, tame: 2.5 }, lee: 1, open: 0.8 },
  { a: 182, b: 290, of: { cols: 9, rows: 13, long: 41, flare: 2.1, stiff: 0.8, air: 0.6, tame: 2.5 }, lee: 1, open: 2.2 },
];
/** (what hangs comes in this order: the two tails, then the scarf's free end) */
export const SCARF_AT = TAILS.length;
export const SCARF: SheetOf = { cols: 4, rows: 13, long: 49, flare: 0.5, stiff: 0.12, air: 0.8, tame: 4 };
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
  return [[-4.0, 6.6, 1.6], [-5.6, 4.6, 2.0], [-6.6, 2.4, 2.0], [-7.0, 0.0, 1.6]].map(([a, b, c]) => at3(s.neck, f, a, l, b, u, c));
}
/** What his cloth is given at a moment. `phase` (radians, a whole number of rounds in a loop): the wave that runs down the scarf and, weaker, down the tails; none if not given. `spread`: how hard a turn throws the two tails out to their sides. */
export function tailsNow(s: Skeleton, wind: V3, floor = 0.7, phase?: number, spread = 0): Now[] {
  const wave = (k: number, n: number, off: number): Now['wave'] => (phase === undefined ? undefined : { k: k * Math.min(1, len(wind) / 74) ** 1.5, n, at: phase + off });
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
      return { top: deg.map((a) => onBelt(w, a, 0.2, -1)), out: deg.map((a) => norm(sub(onBelt(w, a, 1), onBelt(w, a)))), rods: legs, wind: add(mul(wind, t.lee), mul(s.hips[1], (n ? -1 : 1) * t.open * (len(wind) < 85 ? len(wind) : Math.max(24, 170 - len(wind))) + (n ? -1 : 1) * spread)), floor, wave: wave(130, 0.8, n * 1.7) };
    }),
    { top: root, out: root.map(() => norm(add(mul(s.upper[0], -1), mul(s.upper[1], 0.35)))), rods: back, wind: add(add(mul(wind, len(wind) < 100 ? 2.6 : 1.9), mul(s.upper[1], len(wind) < 100 ? 0 : 200)), [0, 0, len(wind) < 100 ? Math.max(0, Math.min(62, 1.4 * (120 - len(wind)))) : -95]), floor, wave: wave(len(wind) < 100 ? 820 : 430, 1.2, 0) },
  ];
}
/** (`calm`: how much sooner than standing it comes to rest: in a fast move it would else whip itself into a string. `flare`: how much broader its tails are at their foot than at his belt; on the run, in a strong wind, 1: a broad sheet would fold up against his back) */
export const hangTails = (s: Skeleton, wind: V3 = [0, 0, 0], calm = 0, flare = 2.1): Hung[] => tailsNow(s, wind).map((n, i) => { const of = i < SCARF_AT ? TAILS[i].of : SCARF; return new Hung({ ...of, ...(i < SCARF_AT ? { flare, stiff: flare > 1.5 ? 0.8 : 0.6 } : {}), tame: (of.tame ?? 0) + calm }, n); });
