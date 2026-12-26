// LEVEL 15, WHO LOOKS OUT: THE CENSOR. From inside, one stroke of a great wet brush across the light, then a second, and the light is out; a drop runs down over the stones on to the floor;
// then his strokes run off. His ink and his way of a stroke: tools/censor_shaft_stroke.ts of art/censor (accbe8c70): begun fat, hair by hair, wet lines of light along it.
//   npx tsx tools/portal_great/15_censor.ts <out.png>      W wide; one under another, each HIGH high, the wheel's middle in its middle (the wheel's own plane, before it leans):
//     the first stroke, the second: r: when each dot is covered (1 to 255 of its own stroke), g: its ink (1 to 7);  how the ink runs off: r: when each dot is free again, g: how far it has slid by then;
//     the brush going right, two pictures; going left, two (rgba, its tuft's middle in the picture's middle);  the drop's way over the stones and its pool (r: when, g: its ink)
import { writeFileSync } from 'node:fs';
import { paint7 } from '../../src/art/anew_solid';
import { V, bench, ramp7 } from '../../src/art/items_bench';
import type { V3 } from '../../src/art/items_bench';
import { Drift } from '../../src/art/portal_drift';
import { encodePng } from '../png.mjs';
import { paintWithoutCanvas } from '../../tests/helpers';
paintWithoutCanvas();
const W = 144, HIGH = 160, PARTS = 8, out = new Uint8Array(W * HIGH * PARTS * 4);
const h3 = (a: number, b: number, c: number): number => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
const wave = (x: number, s: number): number => { const i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); return h3(i, s, 7) * (1 - k) + h3(i + 1, s, 7) * k; };
const put = (part: number, x: number, y: number, r: number, g: number, b = 0, a = 255): void => { if (x < 0 || y < 0 || x >= W || y >= HIGH) return; out.set([r, g, b, a], ((part * HIGH + y) * W + x) * 4); };
/** THE STROKES: the middle of each, as far as it has gone (`u` 0 to 1), and how broad it is there. */
export const WAY = [(u: number): [number, number] => [-80 + 160 * u, -14 - 34 * Math.sin(u * 1.9 + 0.2) + 10 * u], (u: number): [number, number] => [80 - 160 * u, 26 + 22 * Math.sin(u * 2.2 + 0.1) - 4 * u]];
const HALF = [(u: number): number => 38 - 7 * u, (u: number): number => 43 - 4 * u];
for (let n = 0; n < 2; n++) for (let y = 0; y < HIGH; y++) for (let x = 0; x < W; x++) {
  const X = x + 0.5 - W / 2, Y = y + 0.5 - HIGH / 2, u = n ? (80 - X) / 160 : (X + 80) / 160, [, my] = WAY[n](u), v = (Y - my) / HALF[n](u), edge = 1 + 0.12 * (wave(u * 6, n * 5 + (v > 0 ? 1 : 0)) - 0.5) + 0.06 * (wave(u * 24, n * 5 + 2 + (v > 0 ? 1 : 0)) - 0.5);
  if (Math.abs(v) > edge) continue;
  const q = (v + 1.1) * 15, hair = Math.floor(q), f = q - hair, late = 0.05 * v * v + 0.05 * h3(hair, n, 31) - 0.03 * wave(X / 5, hair + 3), on = wave(u * 4.2 + hair * 7.3, hair + n * 31 + 90), high = Math.exp(-(((v + 0.5) / 0.32) ** 2));
  // (the outer hairs run dry before the end: there the light still comes through, for a moment, until the wet draws together over it)
  const to = 0.62 + 0.5 * h3(hair, n, 13) - 0.18 * v * v, dry = Math.max(0, (u - to * 0.7) / (to * 0.4)), gap = dry > 0 && Math.abs(f - 0.5) > 0.6 - 0.42 * dry * (0.5 + h3(hair, n, 17));
  const ink = f > 0.22 && f < 0.75 && on > 0.93 - 0.45 * high ? (on > 1.05 - 0.45 * high ? 7 : 6) : h3(hair, n, 23) > 0.55 && on > 0.5 ? 3 : on < 0.2 ? 2 : 1;
  put(n, x, y, Math.max(1, Math.min(250, Math.round(((u + late - 0.1) / 0.8 + (gap ? 0.35 + 0.3 * h3(x, y >> 2, 5) : 0)) * 200))), ink);
}
// (threads that hang from the first stroke, each with a heavy end)
for (let i = 0; i < 15; i++) {
  const x = Math.round(16 + 112 * (i + h3(i, 1, 41)) / 15), u = (x - W / 2 + 80) / 160, y0 = Math.round(HIGH / 2 + WAY[0](u)[1] + HALF[0](u) * 0.96), l = 7 + 34 * h3(i, 2, 42) ** 1.5, w = 0.6 + 1.3 * h3(i, 3, 43);
  for (let k = -4; k < l; k++) { const b = k > l - 6 && k < l - 1.5 ? w + 1 : w * (1 - 0.35 * (k / l)); for (let g = -Math.round(b); g <= Math.round(b); g++) { const o = (y0 + k) * W + x + g; if (!out[o * 4 + 3] || k > 0) put(0, x + g, y0 + k, Math.min(250, Math.round(((u - 0.1) / 0.8) * 200 + 14 + k * 3.4)), g === -Math.round(b) && k > l * 0.4 ? 6 : 1); } }
}
// (what neither has covered: the wet draws together over it, last of all)
let bare = 0;
for (let y = 0; y < HIGH; y++) for (let x = 0; x < W; x++) { const a = out[(y * W + x) * 4 + 3], b = out[((HIGH + y) * W + x) * 4 + 3], X = (x + 0.5 - W / 2) / 55, Y = (y + 0.5 - HIGH / 2) / 67; if (!a && !b && X * X + Y * Y < 1.05) { bare++; put(1, x, y, 215 + Math.round(35 * h3(x >> 1, y >> 1, 77)), 1); } }
console.log('dots of the light that no stroke covers:', bare);
// HOW IT RUNS OFF: in runnels, each with its own haste; it lets go above first
for (let y = 0; y < HIGH; y++) for (let x = 0; x < W; x++) {
  const col = x / 6.5 + 1.3 * (wave(y / 19, 61) - 0.5), a = wave(col, 51), b = wave(x / 2.4, 53), fast = 0.55 + 0.75 * a + 0.22 * (b - 0.5), v = y / HIGH, t = 0.04 + (v / fast) * 0.62 + 0.05 * h3(x, y >> 3, 9), thread = wave(x / 3.1, 57) > 0.83 ? 0.2 : 0;
  put(2, x, y, Math.max(1, Math.min(250, Math.round((t + thread) * 250))), Math.round(20 + 60 * fast));
}
// THE BRUSH, from within: its tuft pressed flat against the light, hairs dragged behind it, the bone handle going back into the deep
const HAIR = ramp7('#03040a', '#060812', '#0a0f1c', '#0f1728', '#17243a', '#2e4460', '#b4c8dc'), BONE = ramp7('#1a1226', '#38283a', '#66504e', '#9c8468', '#ccb88c', '#ecdfb8', '#fffbe8'), GILT = ramp7('#1c0c1a', '#44201c', '#7c4420', '#b87a2c', '#e6b048', '#ffdc80', '#fff8d4');
for (let k = 0; k < 4; k++) {
  const s = k < 2 ? 1 : -1, j = k % 2, d = new Drift((a, b, c) => V(a, b, c)); d.s.b.sun = 0.5; const o = k < 2 ? -1 : 1;
  const hair = d.stuff(HAIR, true), bone = d.stuff(BONE), gilt = d.stuff(GILT, true), root: number[] = [s * 20, o * (17 + j * 2), -30];
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * Math.PI * 2 + h3(i, j, 1), r = 6 + 6 * h3(i, 2, j), up = Math.sin(a), side = Math.cos(a), l = 30 + 16 * h3(i, 3, j), dy = up * (16 + 10 * h3(i, 4, 1)), wob = 5 * (h3(i, 5, j) - 0.5);
    d.limb(hair, [[root[0] + side * r * 0.8, root[1] + up * r, root[2] + 8, 3.4], [root[0] * 0.45 + side * 9, o * 8 + dy * 0.75, -9 + 3 * side, 4.4], [-s * 4 + side * 7, dy * 0.95 + wob * 0.5, 0, 3.6], [-s * (l * 0.75), dy * 1.06 + wob, 1 + 2 * h3(i, 6, 1), 2.2], [-s * (l + 12 * h3(i, 7, j)), dy * 1.12 + wob * 2, 1, 0.5]], 5);
  }
  const lean = (z: number): [number, number] => [root[0] + s * (-30 - z) * 0.34, root[1] + o * (-30 - z) * 0.42];
  for (const [z0, z1, r0, r1, m] of [[-24, -40, 13, 11.5, gilt], [-40, -45, 12.8, 12.8, gilt], [-45, -62, 10, 8, gilt], [-62, -74, 7.4, 9, bone], [-74, -110, 7.6, 6.8, bone], [-110, -180, 7, 5.4, bone]] as number[][]) d.limb(m, [[...lean(z0), z0, r0], [...lean((z0 + z1) / 2), (z0 + z1) / 2, (r0 + r1) / 2], [...lean(z1), z1, r1]], 9);
  const { px, z } = paint7(d.s.b, bench(1, HIGH / 2, HIGH / 2, HIGH), [], HIGH, HIGH, null, null, undefined, [-0.42, 0.62, 0.66]);
  for (let y = 0; y < HIGH; y++) for (let x = 0; x < W; x++) { const q = y * HIGH + x + (HIGH - W) / 2; if (!px.d[q * 4 + 3]) continue; const e = z[q] > -60 ? 0 : z[q] > -90 ? 0.25 : z[q] > -120 ? 0.5 : 0.75; put(3 + k, x, y, ...([0, 1, 2].map((c) => Math.round(px.d[q * 4 + c] * (1 - e) + [30, 16, 34][c] * e)) as [number, number, number])); }
}
// THE DROP'S WAY: from the light's lower edge down over the stones, slower over each, a turn aside in every joint, and off the rim to the floor, where it lies in a pool. (Here the picture's top is that edge, x its middle.)
for (let y = 0; y < 60; y++) { const x = W / 2 + Math.round(4 * Math.sin(y * 0.13) + 2.2 * Math.sin(y * 0.41)), w = y < 6 ? 3 : 1.4 + 0.8 * wave(y / 6, 3); for (let g = -Math.round(w); g <= Math.round(w); g++) put(7, x + g, y, 1 + Math.round((y / 60) * 120), g === -Math.round(w) && wave(y / 5, 8) > 0.35 ? 6 : 1); }
writeFileSync(process.argv[2], encodePng(W, HIGH * PARTS, Buffer.from(out.buffer)));
