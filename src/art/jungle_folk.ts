// WHAT THE CAMP'S FOLK AND GREEN SHARE: the Foreman's stuffs, sawdust on whatever looks up, fresh shoots on a stump. Who lives there: jungle_who.ts.
import type { Ramp } from './kit';
import { add, cross, mul, norm } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Hit } from '../dev/sculpt';
import { BARKG } from './jungle_camp';
import type { Thing } from './jungle_camp';
import { Fig, TAU, hash, lerp3, shadeOf, vnoise } from './jungle_kit';

export const LINEN: Ramp = ['#2c2440', '#5a4a5c', '#94806e', '#ccb48c', '#f4e2b4'];
export const OCHRE: Ramp = ['#2c1a2a', '#5e3a30', '#96643a', '#c89450', '#eec882'];
export const SLATE: Ramp = ['#161632', '#2a2c50', '#464a70', '#6e7090', '#a4a2b4'];
export const APRON: Ramp = ['#1a0e1c', '#3a1e26', '#64382e', '#92583a', '#c48a54'];
const DUSTR: Ramp = ['#6e4030', '#a8682e', '#d8963e', '#f5c266', '#ffe6a8'];
export const HAIRS: readonly Ramp[] = [['#140e1e', '#2a1c26', '#4a322e', '#6e4c3a', '#987050'], ['#1e1a30', '#3c364a', '#686068', '#989090', '#c8c0b8'], ['#2c1420', '#5a2c22', '#924c28', '#c47c3c', '#eab468']];
export const SKINS: readonly Ramp[] = [['#5c363e', '#8c5a4e', '#b88066', '#d8a480', '#f0c8a4'], ['#6c4048', '#a26a5c', '#cc9478', '#e8b896', '#fcdcbc'], ['#3c2430', '#643e3c', '#8c5c48', '#b07e60', '#d4a680']];
/** SAWDUST lying on whatever looks up. */
export const dusty = (ramp: Ramp, much: number, seed: number, own?: (h: Hit) => string | null) => (h: Hit): string | null => {
  const n = vnoise(h.p, 4.2, seed) * 0.65 + vnoise(h.p, 1.6, seed + 1) * 0.35;
  if (h.n[2] * 0.6 + n * 0.8 > 1.28 - 0.3 * much) return shadeOf(DUSTR, h.tone);
  const c = own ? own(h) : null;
  return c ?? (n < 0.26 ? shadeOf(ramp, h.tone - 1) : null);
};

const YOUNG: Ramp = ['#1a3a30', '#39662c', '#7a9e30', '#bccc48', '#f4ec90'];
/** Leaves grown out of a place, each a bent blade. */
function tuft(g: Fig, m: number, at: V3, out: V3, n: number, l: number, seed: number, spread = 1.1): void {
  for (let i = 0; i < n; i++) {
    const r: V3 = [hash(seed, i, 1) - 0.5, hash(seed, i, 2) - 0.5, hash(seed, i, 3) - 0.5], d = norm(add(out, mul(r, 2 * spread))), q = l * (0.65 + 0.6 * hash(seed, i, 4)), s = norm(cross(d, [r[1], 1, 0.3 + r[0]])), w = q * 0.27;
    const mid = add(at, mul(d, q * 0.5)), tip = add(add(at, mul(d, q)), [0, 0, -q * 0.28]);
    g.tri(m, 'lf' + (i % 5), at, add(mid, mul(s, w)), tip, 0.45, 0.2); g.tri(m, 'lf' + (i % 5), at, add(mid, mul(s, -w)), tip, 0.45, 0.2);
  }
}
/** Fresh shoots out of an old stump. */
export function shoots(n: number, l: number, seed: number): Thing {
  const g = new Fig(0), m = g.sc.mat({ ramp: YOUNG, crease: 0.1 }), w = g.sc.mat({ ramp: BARKG });
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU + hash(seed, i, 1), r = 6 + hash(seed, i, 2) * 14, h = l * (0.6 + hash(seed, i, 3) * 0.8), b: V3 = [Math.cos(a) * r, Math.sin(a) * r, 0], t = add(b, [Math.cos(a) * 7, Math.sin(a) * 7, h]); g.rod(w, 's' + i, [b, lerp3(b, t, 0.5), t], [1.9, 1.5, 0.8], 0.6); for (let j = 1; j < 5; j++) tuft(g, m, lerp3(b, t, 0.3 + j * 0.17), [Math.cos(a + j * 2), Math.sin(a + j * 2), 0.4], 2, 11, seed + i * 7 + j, 0.5); }
  const C = { w: 160, h: 160, ax: 80, ay: 110 };
  return { d: draw(g.sc, 'front', C.ax, C.ay, C), C, g };
}
