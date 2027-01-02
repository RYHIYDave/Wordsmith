// A MUMMY LEAVING THE WALL, seen coming out of either wall: four pictures, from a head and one arm and one leg out of the plaster to all
// of him out, the bands of his back still fast to it. (art/pyramid_floor.ts; the first look of him is art/pharaoh.ts sculptMummy.)
// Lengths: a picture dot up; figure space: +x right and down, +y right and UP the picture.

import type { Ramp } from './kit';
import { FLAME } from './mkit';
// (ribbon, ways: to bake, src/art/pharaoh.ts is taken from 0a0984577 for that run; the first pharaoh himself is turned down and stays out)
import { LAPIS, OCHRE, ribbon, ways } from './pharaoh';
import { add, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { Sculpt, draw } from '../dev/sculpt';
import type { Drawn, Hit } from '../dev/sculpt';
import type { Stage } from './skin';
import { rnd } from './endless_splash';

export const WM = { w: 150, h: 150, ax: 75, ay: 108 } as const;
const PLASTER: Ramp = ['#4a3850', '#86707a', '#c4b09e', '#ece0c6', '#fffaea'];
const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const bend = (a: V3, b: V3, l: number, hint: V3): V3 => {
  const ab = sub(b, a), d = Math.min(Math.hypot(...ab), 2 * l - 0.5), dir = norm(ab);
  return add(add(a, mul(dir, d / 2)), mul(norm(sub(hint, mul(dir, dot(hint, dir)))), Math.sqrt(Math.max(0, l * l - (d * d) / 4))));
};
/** `wall`: whose face it is; `k`: how far out he is, 0 to 1. His floor point is the wall's foot. */
export function wallMummy(wall: 'x' | 'y', k: number): Drawn {
  const sc = new Sculpt();
  // (out of the wall, a little turned to the eye)
  const { F, L, P: P0 } = ways(wall === 'y' ? -34 : 34);
  const N: V3 = wall === 'y' ? [0, -1, 0] : [1, 0, 0];
  const far = -3 + 17 * k;
  // (stepping down from the painted ground, 24 dots up, to the floor)
  const lift = 20 * (1 - k) ** 1.5;
  const O: V3 = [N[0] * far, N[1] * far, lift];
  const P = (f: number, l: number, u: number): V3 => add(P0(f, l, u), O);
  const cuts = [{ n: mul(N, -1), o: 0 }];
  const m = { cuts };
  const loc = (p: V3): V3 => { const q = sub(p, O); return [dot(q, F), dot(q, L), q[2]]; };
  const paint = (seed: number, dress: boolean) => (h: Hit): string | null => {
    const [f, l, u] = loc(h.p);
    const flake = rnd(Math.floor(f / 3.4 + l / 2.6), Math.floor(u / 3.1), 77 + seed);
    if (dress && u > 20 && u < 35 && flake < 0.7) return (Math.floor((u + l * 0.4) / 4) % 2 ? LAPIS : OCHRE)[Math.max(1, Math.min(4, h.tone))];
    if (flake < 0.1) return OCHRE[Math.max(1, Math.min(4, h.tone))];
    const q = (u * 0.9 + f * 0.35 + l * 0.2) / 3.6, v = q - Math.floor(q);
    return PLASTER[Math.max(0, Math.min(4, h.tone - (v < 0.27 ? 2 : rnd(Math.floor(q), 2, seed) < 0.25 ? 1 : 0)))];
  };
  const body = sc.mat({ ramp: PLASTER, crease: 0.4, paint: paint(1, true) });
  const limb = sc.mat({ ramp: PLASTER, crease: 0.35, paint: paint(2, false) });
  const dark = sc.mat({ ramp: ['#120a1c', '#1c0f28', '#2a1836', '#2a1836', '#3a2444'] });
  const A = (rf: number, rl: number, ru: number): readonly [V3, V3, V3] => [mul(F, rf), mul(L, rl), [0, 0, ru]];
  const lean = 8;
  sc.ell(body, 'b', P(0, 0, 32), A(5.4, 7.4, 6), 3, m);
  sc.cone(body, 'b', P(0, 0, 33), P(lean * 0.7, 0, 48), 5, 6, 4, m);
  sc.ell(body, 'b', P(lean, 0, 50), A(6.4, 10, 7.4), 4, m);
  sc.cone(body, 'h', P(lean + 2, 0, 57), P(lean + 5, 0, 62), 3, 3, 2, m);
  sc.ell(body, 'h', P(lean + 7, 0, 68), A(7, 6.6, 8), 2, m);
  sc.ell(dark, 'm', P(lean + 13.2, 0, 63.4), A(2, 2.7, 3.2), 0, m);
  for (const s of [1, -1]) sc.mark(P(lean + 13, s * 3, 69), FLAME[3], 2, 2, 0, 0, 4);
  for (const s of [1, -1] as const) {
    const lead = s > 0;
    const hip = P(0, s * 4, 31);
    // (the leading foot is on the floor already: the other comes after)
    const ank: V3 = lead ? add(P(15, 5, 0), [0, 0, 3.4 - lift]) : P(-11, -5, 3.4);
    const l = lead ? 16 + lift * 0.4 : 16;
    const knee = bend(hip, ank, l, F);
    sc.cone(limb, `l${s}`, hip, knee, 4.2, 3.4, 2, m);
    sc.cone(limb, `l${s}`, knee, ank, 3.4, 2.5, 1, m);
    sc.cone(limb, `l${s}`, ank, add(ank, add(mul(F, 7), [0, 0, -1.4])), 2.5, 1.9, 1, m);
    const sh = P(lean, s * 10, 54);
    const w = lead ? P(lean + 19, 13, 63) : P(lean + 4, -19, 42);
    const e = bend(sh, w, 13.5, add(mul(L, s * 0.7), [0, 0, -1]));
    sc.cone(limb, `a${s}`, sh, e, 3.1, 2.6, 1.5, m);
    sc.cone(limb, `a${s}`, e, w, 2.6, 2.1, 1, m);
    // the hand, its fingers clawed
    const d = norm(sub(w, e));
    sc.ell(limb, `h${s}`, add(w, mul(d, 2.6)), [mul(d, 3.6), mul(L, 2.8), [0, 0, 2]], 1, m);
    for (let i = 0; i < 4; i++) {
      const b0 = add(add(w, mul(d, 5)), mul(L, (i - 1.5) * 1.6));
      const b1 = add(add(b0, mul(d, 3.4)), mul(L, (i - 1.5) * 0.6));
      sc.cone(limb, `h${s}${i}`, b0, b1, 1, 0.9, 0.6, m);
      sc.cone(limb, `h${s}${i}`, b1, add(b1, add(mul(F, 1.4), [0, 0, -2.6])), 0.9, 0.5, 0.3, m);
    }
  }
  const E = (st: Stage): void => {
    // THE BANDS THAT HOLD HIM: from his back, his shoulders and the late foot to the plaster, drawn tight, sagging as he comes
    const on = (a: V3, up: number, side: number): V3 => { const q: V3 = [a[0], a[1], a[2] + up]; const o = dot(q, N); return add(sub(q, mul(N, o)), mul(wall === 'y' ? [1, 0, 0] : [0, 1, 0], side)); };
    const B = (a: V3, b: V3, w: number, seed: number): void => {
      const sag = -7 * k;
      ribbon(st, { pts: [a, add(mul(add(a, b), 0.5), [0, 0, sag]), b], w, seed, across: () => [0, 0, 1], lit: 0.2 });
    };
    if (k > 0.1) {
      B(P(lean - 2, -8, 56), on(P(lean, -8, 60), 6, -9), 3.4, 51);
      B(P(lean - 2, 8, 54), on(P(lean, 8, 58), 2, 10), 3.4, 52);
      B(P(-3, -5, 34), on(P(0, -6, 34), -2, -7), 3, 53);
      B(P(-4, 3, 30), on(P(0, 4, 26), -8, 8), 3, 54);
    }
  };
  return draw(sc, 'front', WM.ax, WM.ay, WM, E, null);
}
