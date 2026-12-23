// THE PYRAMID'S FIVE: WHAT FLIES, SMOKES AND BREAKS about them (second to the body always). Pieces are solids thrown and fallen in the
// figure's own lengths; dust, smoke and cracks are dots of the picture. The ground's own colours; no round puffs, no hoops.
import type { Px } from '../engine/px';
import type { Ramp } from './kit';
import { FLAME } from './mkit';
import { add, mul, norm, project, sub } from './skeleton';
import type { V3 } from './skeleton';
import { Fig, TAU, clamp01, hash, shadeOf } from './desert_kit';
import type { Canvas } from './desert_kit';
import { dot } from './desert_show';

export const TOMB_DUST: Ramp = ['#4a3840', '#74594e', '#a08062', '#caa87e', '#ecd6a8'];
type Prim = Fig['sc']['prims'][number];
/** ALL OF A FIGURE LET GO, piece by piece: each solid once its time has come (`go`, frames; under 0 never) is thrown out from the middle
 *  and falls, bounces once and lies; what `melts` says shrinks to nothing after it has landed. */
export function letGo(g: Fig, t: number, mid: V3, go: (p: Prim, i: number) => number, o: { out: number; up: number; melts: (p: Prim) => boolean; size?: number }): void {
  const kept: Prim[] = [];
  g.sc.prims.forEach((p, i) => {
    const at = go(p, i);
    const s = (t - at) / 30;
    if (at < 0 || s <= 0) { kept.push(p); return; }
    const c: V3 = p.k === 'cone' ? mul(add(p.a, p.b), 0.5) : p.k === 'tri' ? mul(add(add(p.a, p.b), p.c), 1 / 3) : p.c;
    // (what is of one piece goes one way)
    let n = 0;
    for (const ch of p.piece) n = (n * 31 + ch.charCodeAt(0)) % 9973;
    const r = p.k === 'cone' ? Math.max(p.ra, p.rb) : p.k === 'tri' ? 0.7 : Math.min(...p.axes.map((a) => Math.hypot(...a)));
    const away = norm([c[0] - g.W(mid)[0] + (hash(n, 1, 7) - 0.5) * 6, c[1] - g.W(mid)[1] + (hash(n, 2, 7) - 0.5) * 6, 0], [1, 0, 0]);
    const v = o.out * (0.35 + hash(n, 3, 7));
    const vu = o.up * (0.3 + hash(n, 4, 7));
    const land = (vu + Math.sqrt(vu * vu + 2 * 420 * Math.max(0, c[2] - r))) / 420;
    const on = Math.min(s, land);
    const by: V3 = [away[0] * v * on, away[1] * v * on, s < land ? vu * s - 210 * s * s : r - c[2] + Math.max(0, Math.sin((s - land) * 16)) * 2.4 * Math.exp(-(s - land) * 10)];
    const k = o.melts(p) ? 1 - clamp01((s - land) / 0.4) : 1;
    if (k < 0.1) return;
    // (over as it flies, and flat at last: long things lie down)
    const lie = clamp01(s / Math.max(0.05, land));
    const m = (q: V3): V3 => { const w = mul(sub(q, c), k); return add(add(c, [w[0], w[1], w[2] * (1 - lie * 0.86)]), by); };
    if (p.k === 'cone') kept.push({ ...p, a: m(p.a), b: m(p.b), ra: p.ra * k, rb: p.rb * k });
    else if (p.k === 'tri') kept.push({ ...p, a: m(p.a), b: m(p.b), c: m(p.c) });
    else kept.push({ ...p, c: add(c, by), axes: p.axes.map((a) => mul(a, k)) as unknown as readonly [V3, V3, V3] });
  });
  g.sc.prims.splice(0, g.sc.prims.length, ...kept);
}
/** PIECES BROKEN OUT at `at`, thrown along `way`, `age` frames ago. */
export function chips(g: Fig, m: number, at: V3, way: V3, age: number, n: number, size: number, force: number, seed: number, spreadL = 14, spreadU = 18): void {
  if (age < 0) return;
  const s = age / 30;
  for (let i = 0; i < n; i++) {
    const r = size * (0.35 + hash(i, 1, seed) ** 2);
    const c: V3 = [at[0], at[1] + (hash(i, 2, seed) - 0.5) * 2 * spreadL, Math.max(r, at[2] + (hash(i, 3, seed) - 0.5) * 2 * spreadU)];
    const v = mul(way, force * (0.4 + hash(i, 4, seed)));
    const vu = force * (hash(i, 5, seed) * 1.1 - 0.1);
    const land = (vu + Math.sqrt(vu * vu + 840 * Math.max(0, c[2] - r * 0.6))) / 420;
    const on = Math.min(s, land);
    const p: V3 = [c[0] + v[0] * on + (hash(i, 6, seed) - 0.5) * 20 * on, c[1] + v[1] * on + (hash(i, 7, seed) - 0.5) * 30 * on, s < land ? c[2] + vu * s - 210 * s * s : r * 0.6];
    const a = hash(i, 8, seed) * TAU + (s < land ? s * 9 : land * 9);
    g.boxOn(m, 'chip' + i, p, [Math.cos(a) * r, Math.sin(a) * r, 0], [-Math.sin(a) * r * 0.8, Math.cos(a) * r * 0.8, 0], [0, 0, r * 0.5], r * 0.15, 0);
  }
}
/** DUST run out low over the floor and up a little, torn, never a ring: `age` frames, `size` its reach (lengths). */
export function dustOut(px: Px, g: Fig, C: Canvas, at: V3, age: number, size: number, seed: number, much = 1, r: Ramp = TOMB_DUST, coarse = 0): void {
  const s = age / 30;
  if (s < 0 || s > 1.25) return;
  for (let j = 0; j < 13 * much; j++) {
    // (tongues of it, each its own way, length and speed)
    const a = (j + hash(j, 1, seed) * 0.9) / (13 * much) * TAU;
    const far = size * (0.35 + hash(j, 2, seed) * 0.8) * (1 - (1 - clamp01(s / 0.7)) ** 3);
    for (let i = 0; i < 60 + coarse * 90; i++) {
      const k = hash(i, j, seed + 1);
      if (hash(i, j, seed + 2) < s * 0.95) continue;
      const q = far * (0.45 + 0.55 * k);
      const w = (0.12 + 0.2 * k) * (hash(i, j, seed + 3) - 0.5) * 2;
      const up = hash(i, j, seed + 4) ** 2 * size * 0.3 * (0.3 + s);
      const p = project(g.W([at[0] + Math.cos(a + w) * q, at[1] + Math.sin(a + w) * q, at[2] + up]), 'front');
      dot(px, C.ax + p[0], C.ay + p[1], shadeOf(r, 1.2 + hash(i, j, seed + 5) * 2.8 - s), (hash(i, j, 3) < 0.35 ? 2 : 1) + (hash(i, j, 8) < coarse * 0.7 ? 1 + coarse : 0));
    }
  }
}
/** SMOKE off a thing that the sun burns: thin torn threads that lean and break as they rise, brown to pale. `f`: the moment, frames. */
export function smoke(px: Px, g: Fig, C: Canvas, from: readonly V3[], f: number, high: number, seed: number, loop = 36): void {
  from.forEach((o, n) => {
    for (let i = 0; i < 120; i++) {
      const k = (hash(i, n, seed) + f / loop) % 1;
      if (hash(i, n, seed + 1) < k * 0.8) continue;
      const lean = Math.sin(k * 6 + n * 2 + hash(0, n, seed) * 5) * 4 * k;
      const p = project(g.W([o[0] + lean - k * 5, o[1] + lean * 0.7 + (hash(i, n, 4) - 0.5) * (1.5 + k * 6), o[2] + k * high]), 'front');
      dot(px, C.ax + p[0], C.ay + p[1], k < 0.1 ? FLAME[3] : k < 0.18 ? FLAME[2] : shadeOf(['#3a2838', '#5c4650', '#86706c', '#b09a88', '#d8c6a8'], 0.4 + k * 3), k > 0.2 && hash(i, n, 5) < 0.55 ? 2 : 1);
    }
  });
}
