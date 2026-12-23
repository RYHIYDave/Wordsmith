// THE STILL FIELD: the king of the open dunes goes under among what an army left standing in the sand, and holds still; one of these heaps is
// what stands on his own back. Told by the wind alone: every banner blows one way, his the other (`with` 1, `against` -1); and a thread of
// sand runs off his (drawn by the game). Each heap has one banner, long and torn, in FLAP pictures. Painted as the entrance's battlefield is
// (sandking_field.ts); baked by tools/kingarmy_bake.ts.
import { patch, tubeGrid } from './sandking';
import type { Paint } from './sandking';
import { WIND, add, helm, leant, mul, ribs, shaft, shield, stone, wheel } from './sandking_field';
import type { Thing } from './sandking_field';
import { hash } from './kit';
import type { Ramp } from './kit';
import type { Stage } from './skin';
import type { V3 } from './skeleton';

const TAU = Math.PI * 2;
export const FLAP = 6;
const RAG: Ramp = ['#3c0a18', '#6a1020', '#a01c28', '#cc3830', '#ea6a48'];
const PALL: Ramp = ['#3a3444', '#5a5260', '#857c84', '#b0a69e', '#d8cebc'];
const tone = (nl: number): number => (nl > 0.92 ? 4 : nl > 0.56 ? 3 : nl > 0.2 ? 2 : nl > -0.22 ? 1 : 0);

/** A pole with a long torn banner standing out from it, one wave running through the whole of it; `way` 1 down the wind, -1 against it. */
const banner = (at: V3, lean: V3, long: number, ramp: Ramp, seed: number, way: number, i: number, big = 1): Thing => (put: Paint, st: Stage) => {
  shaft(at, lean, long, 3.4, seed, 'broken')(put, st);
  const top = add(at, mul(lean, long * 0.96)), L = 92 * big, H = 40 * big, side: V3 = [-WIND[1], WIND[0], 0];
  put('cloth', top, (p) => patch(p, st, Array.from({ length: 19 }, (_, a) => Array.from({ length: 9 }, (_2, b): V3 => {
    const t = a / 18, s = b / 8, w = (t * 1.35 - i / FLAP) * TAU, k = Math.min(1, t * 2.2);
    const q = add(top, mul(WIND, way * L * t * (1 - 0.06 * s)));
    return add(add(q, mul(side, 9 * k * Math.sin(w + s * 0.7))), [0, 0, -H * s * (1 - 0.3 * t) - 13 * t * t + 6 * k * Math.sin(w * 1.0 + 0.9)]);
  })), (s, t, nl) => {
    const rag = 0.68 + 0.34 * hash(Math.floor(s * 7), 2, seed);
    if (t > rag || (hash(Math.floor(s * 7), Math.floor(t * 9), seed + 3) > 0.95 && t > 0.3)) return null;
    const w = (t * 1.35 - i / FLAP) * TAU;
    return ramp[Math.max(0, Math.min(4, tone(nl * 0.5 + 0.28 + 0.46 * Math.cos(w)) - (s > 0.8 && s < 0.88 ? 1 : 0)))];
  }));
  put('ring', top, (p) => patch(p, st, tubeGrid([add(top, [0, 0, 1]), add(top, [0, 0, -H * 0.96])], [1, 0, 0], () => [4.2, 4.2], undefined, 7), () => ramp[1], true));
};
const all = (...d: Thing[]): Thing => (put, st) => d.forEach((q) => q(put, st));
export interface Heap { name: string; drift: [number, number, number, number][]; draw: (way: number, i: number) => Thing }
export const HEAPS: Heap[] = [
  { name: 'spears', drift: [[0, 0, 44, 11]], draw: (w, i) => all(shaft([-26, 16, 0], leant(20, 8), 100, 3, 11, 'spear'), shaft([-34, -12, 0], leant(30, -14), 76, 3, 12, 'spear'), banner([4, 0, 0], leant(9, 6), 142, RAG, 51, w, i), shaft([30, -18, 0], leant(17, 20), 48, 3, 13, 'broken')) },
  { name: 'shields', drift: [[0, 0, 48, 12]], draw: (w, i) => all(banner([-10, 8, 0], leant(12, -8), 130, PALL, 52, w, i), shield([22, -8, 8], 27, 40, 24, 3), shield([-22, -20, 5], 24, 66, 40, 8, PALL), helm([32, 20, 8], [0.3, -0.2, 1], [1, 0.3, 0], 4)) },
  { name: 'wheel', drift: [[4, 0, 56, 13]], draw: (w, i) => all(wheel([4, -6, 6], 42, 32, -24, -10, 214, 4), banner([-20, 18, 0], leant(8, 10), 146, RAG, 53, w, i), shaft([36, 12, 0], leant(26, 4), 78, 3, 14, 'spear')) },
  { name: 'ribs', drift: [[20, 0, 56, 11]], draw: (w, i) => all(ribs([-26, -6, 0], 28, 6, 0.95, 3), banner([-14, 24, 0], leant(14, 0), 134, PALL, 54, w, i), shaft([34, 22, 0], leant(30, -6), 66, 3, 15, 'broken')) },
  { name: 'stone', drift: [[0, 0, 46, 12]], draw: (w, i) => all(stone([14, -10, 0], 19, 58, 36, leant(10, 30), 7), banner([-18, 10, 0], leant(11, 8), 138, RAG, 55, w, i), shaft([38, 6, 0], leant(22, 10), 88, 3, 16, 'spear'), helm([-34, -16, 7], [0.9, -0.5, 0.5], [0.2, 1, -0.2], 9)) },
];
