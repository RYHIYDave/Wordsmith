// LEVEL 10, WHO LOOKS OUT: THE SWAMP EYE. The opening IS his eye: two lids of mud and weed that part and close over it, and behind them the ball, gold and wet
// (the light of his entrance, art/swamp-eye e79541085: its gold, its torn streaks, its slit).   npx tsx tools/portal_great/10_swamp_eye.ts <out.png>
// One picture, W wide, three parts one under another, each with the wheel's middle (as the lids stand open) at (W / 2, its own HIGH / 2):
//   the upper lid; the lower lid; the ball: r its tone (1 to 9, + 16 on a streak of water's shine that stays where it is), so that the slit, the look and the lids' shadow are the game's
import { writeFileSync } from 'node:fs';
import { paint7 } from '../../src/art/anew_solid';
import { V, bench, ramp7 } from '../../src/art/items_bench';
import type { V3 } from '../../src/art/items_bench';
import { Drift } from '../../src/art/portal_drift';
import { encodePng } from '../png.mjs';
import { paintWithoutCanvas } from '../../tests/helpers';
paintWithoutCanvas();
const W = 150, HIGH = 240, out = new Uint8Array(W * HIGH * 3 * 4);
const h3 = (a: number, b: number, c: number): number => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
const vn = (x: number, y: number, s: number): number => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, k = (t: number): number => t * t * (3 - 2 * t), L = (a: number, b: number, t: number): number => a + (b - a) * t; return L(L(h3(i, j, s), h3(i + 1, j, s), k(u)), L(h3(i, j + 1, s), h3(i + 1, j + 1, s), k(u)), k(v)); };
/** His stuffs: the bog's mud, wet; its weed; and on the side toward the ball, the ball's gold. */
const MUD = ramp7('#0a0812', '#17111a', '#271d24', '#3c2e2c', '#574536', '#806a4c', '#c0a878'), DARK = ramp7('#080810', '#101118', '#1a1c20', '#292a28', '#3e3b32', '#5c5642', '#958a62'), WEED = ramp7('#08101a', '#0e1e22', '#17322a', '#274a30', '#41663a', '#728a48', '#c0c07c'), GLOW = ramp7('#241018', '#54261a', '#8a4a1c', '#c47e28', '#eeb444', '#ffdc80', '#fff4c8');
/** A lid: rolls of mud, one over another, each an arch, thickest in the middle; the last and thickest is its edge. `s`: 1 the upper, -1 the lower. `edge`: how far its edge stands from the middle; `arch`: how much nearer at the corners. */
function lid(part: number, s: 1 | -1, edge: number, arch: number): void {
  const d = new Drift((a, b, c) => V(a, b, c)), b = d.s.b; b.sun = 0.46; b.below = { from: [0, s * 0.62, -0.5] as unknown as V3, k: 0.95 };
  const st = (r: typeof MUD, k: number): number => d.s.mat(r, { low: r.map((c, i) => [0, 1, 2].map((j) => Math.round(c[j] * (1 - k) + GLOW[i][j] * k))) as never, lows: 1, whole: 3 }), mud = st(MUD, 0.85), dark = st(DARK, 0.4), weed = st(WEED, 0.55), bed = st(DARK, 0);
  const yAt = (x: number, e: number): number => s * (e - arch * Math.min(2.2, (x / 60) ** 2));
  d.limb(bed, [[-90, s * (edge + 62), -34, 56], [0, s * (edge + 66), -34, 56], [90, s * (edge + 62), -34, 56]], 8);
  const roll = (e: number, r: number, z: number, m: number, sd: number): void => { const p: number[][] = []; for (let x = -84; x <= 84.1; x += 12) p.push([x, yAt(x, e) + (h3(x, sd, 7) - 0.5) * 4, z + (h3(x, sd, 9) - 0.5) * 4, r * (0.72 + 0.36 * Math.cos(x / 62) + 0.22 * (h3(x, sd, 3) - 0.5))]); d.limb(m, p, 9); };
  for (const [i, e, r, z, m] of [[7, 122, 17, -36, dark], [6, 101, 16, -29, mud], [5, 82, 15, -22, dark], [4, 64, 13, -13, mud], [3, 48, 12, -6, dark], [2, 34, 11, 2, mud], [1, 21, 9.5, 8, dark]] as [number, number, number, number, number][]) roll(edge + e * (s > 0 ? 1 : 0.86), r, z, m, i + part * 9);
  roll(edge + 7, 8.6, 17, mud, 20 + part);
  // (lumps in the mud; weed: grown fast in the folds, and hanging over the edge like lashes; the lower lid's stands up a little and lies over)
  for (let i = 0; i < 13; i++) { const x = -66 + 132 * h3(i, 1, part + 60), e = edge + 14 + 52 * h3(i, 2, part + 60); d.ball(i % 3 ? mud : dark, x, yAt(x, e), 12 - (e - edge) * 0.32, 3 + 2.6 * h3(i, 3, part), 2.4 + 1.6 * h3(i, 4, part), 4); }
  const r = (i: number, k: number): number => h3(i, k, part * 7 + 3), slime = st(ramp7('#0c0e14', '#1a211f', '#2e3a30', '#4a5a40', '#6e7e50', '#9ca468', '#dcdc9c'), 0.8);
  // (its lashes: blades of weed in tufts, no two alike, some long and lank, some torn off short)
  for (let i = 0, x = -66; x < 66; i++, x += 3 + 6.5 * r(i, 1)) {
    const y = yAt(x, edge + 4), l = s > 0 ? 5 + 21 * r(i, 5) ** 2.4 : 3 + 9 * r(i, 5) ** 2, lean = x * 0.09 + (r(i, 6) - 0.5) * 16, up = 6 + 16 * r(i, 7), k = 0.75 + 0.75 * r(i, 8);
    d.limb(r(i, 9) > 0.8 ? slime : weed, [[x - lean * 0.6, y + s * up, 19 - up * 0.2, k * 0.8], [x - lean * 0.25, y + s * up * 0.4, 26, k * 1.5], [x + lean * 0.2, y - s * l * 0.3, 27, k * 1.3], [x + lean * 0.7, y - s * l * 0.75, 25, k], [x + lean * 1.1, y - s * l, 23, 0.35]], 5);
  }
  // (mud that hangs from it in thick drops, about to let go)
  if (s > 0) for (const [x, l, k] of [[-37, 9, 1.5], [-12, 5, 1.2], [29, 13, 1.8], [48, 7, 1.3]]) { const y = yAt(x, edge + 2); d.limb(mud, [[x, y + 7, 23, 4.4 * k * 0.7], [x, y + 1, 25, 2.2 * k], [x + 0.6, y - l * 0.6, 25, 1.1 * k], [x + 0.8, y - l, 25, 1.9 * k], [x + 0.8, y - l - 2.4 * k, 25, 0.5]], 7); }
  // (long weed grown fast in the folds, lying down along them)
  for (let i = 0; i < 15; i++) { const x = -66 + 132 * r(i, 11), e = edge + 16 + 52 * r(i, 12), y = yAt(x, e), z = 21 - (e - edge) * 0.36, w = (r(i, 13) - 0.5) * 26; d.limb(r(i, 14) > 0.7 ? slime : weed, [[x, y, z, 0.8], [x + w * 0.35, y - 4, z + 3, 1.9 + r(i, 15)], [x + w * 0.75, y - 7 - 5 * r(i, 16), z + 3, 1.6], [x + w * 1.2, y - 8 - 12 * r(i, 17), z, 0.4]], 5); }
  const { px } = paint7(b, bench(1, HIGH / 2, HIGH / 2, HIGH), [], HIGH, HIGH, null, null, undefined, [-0.42, 0.62, 0.66]), off = (HIGH - W) / 2;
  for (let y = 0; y < HIGH; y++) for (let x = 0; x < W; x++) { const i = (y * HIGH + x + off) * 4, q = ((part * HIGH + y) * W + x) * 4; if (px.d[i + 3]) { for (let j = 0; j < 3; j++) out[q + j] = px.d[i + j]; out[q + 3] = 255; } }
}
lid(0, 1, 43, 26);
lid(1, -1, 44, 26);
// THE BALL. Tones, dark to light, as his light stands in the water of his entrance.
for (let y = 0; y < HIGH; y++) for (let x = 0; x < W; x++) {
  const X = x + 0.5 - W / 2, Yy = y + 0.5 - HIGH / 2, r = Math.hypot(X / 50, Yy / 52), a = Math.atan2(Yy, X), q = ((2 * HIGH + y) * W + x) * 4;
  // (streaks that run out from the slit, of three lengths, torn; between them darker ones; a ring of dark round them; and beyond it the wet white of him, brown and veined)
  const s1 = vn(a * 7.5 + 40, r * 1.6, 5), s2 = vn(a * 17 + 80, r * 2.6 + 9, 6), s3 = vn(a * 34 + 20, r * 4 + 3, 7), k = s1 * 0.5 + s2 * 0.34 + s3 * 0.26 + (vn(X * 0.05, Yy * 0.09, 8) - 0.5) * 0.4;
  const hot = Math.max(0, 1 - Math.hypot(X / 44, Yy / 15)) * 0.9;
  let t: number;
  if (r < 0.98 + (s2 - 0.5) * 0.1) { const base = r < 0.24 ? 6.9 : r < 0.48 ? 6 : r < 0.72 ? 4.9 : r < 0.88 ? 3.8 : 2.4; t = base + (k - 0.55) * 5.2 + hot; }
  else { const v = vn(X * 0.06 + 3, Yy * 0.08, 11), vein = Math.abs(vn(X * 0.07 + 9, Yy * 0.07, 12) - 0.5) < 0.025 ? -1 : 0; t = 2.7 - (r - 1) * 2.2 + (v - 0.5) * 2.4 + vein; }
  out[q] = Math.max(1, Math.min(9, Math.round(t + 1)));
  out[q + 3] = 255;
  // (the shine of the wet on it: where the two braziers stand, bent round the ball; and a line of it over the lower lid)
  const g = (cx: number, cy: number, rx: number, ry: number, turn: number): number => { const c = Math.cos(turn), s = Math.sin(turn), u = (X - cx) * c + (Yy - cy) * s, v = -(X - cx) * s + (Yy - cy) * c; return Math.hypot(u / rx, (v + 0.02 * u * u) / ry) + (vn(X * 0.4, Yy * 0.4, 14) - 0.5) * 0.3; };
  const lo = Math.abs(Yy - (36 - X * X * 0.0075)) < 1.1 && X > -34 && X < 26 && vn(X * 0.16, 3, 15) > 0.42 ? 0 : 9;
  if (Math.min(g(-23, -16, 8.5, 3.4, -0.62), g(24, -19, 5.5, 2.4, 0.7), g(-30, -7, 2.4, 1.7, 0), lo) < 1) out[q] += 16;
}
writeFileSync(process.argv[2], encodePng(W, HIGH * 3, Buffer.from(out.buffer)));
