// WHAT THE STOKER PAINTED ANEW SENDS OUT, BAKED (godot/scripts/stoker_anew_fx.gd lays it):  npx tsx tools/stoker_anew_fx_bake.ts [look.png]
// Makes godot/assets/monsters/stoker_anew_fx.png and .json: `flame` three sizes of torn fire, eight pictures each; `heat` the floor going hot from under,
// six stages, three of them; `scorch`; `lump` a burning coal, turning; `gleam` his fire's light on the floor before him with his bars' shadow in it, by the
// side he is seen from (0 to 7, his doors shut) and thrown open (8 to 15).
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { hash } from '../src/art/kit';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { COAL, HOT, smooth2, solidOf } from '../src/art/stoker_anew';
import { frameAt } from '../src/art/stoker_anew_moves';
import { stage } from '../src/art/skin';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';

type Pic = { px: Px; ax: number; ay: number };
const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
const put = (p: Px, x: number, y: number, c: readonly number[], a = 1): void => { const i = (y * p.w + x) * 4; p.d[i] = c[0]; p.d[i + 1] = c[1]; p.d[i + 2] = c[2]; p.d[i + 3] = Math.round(a * 255); };
/** A patch of fire on the floor: tongues of unlike height off one bed, torn, licking up. */
const flame = (size: number, f: number): Pic => {
  const W = [30, 40, 46][size], T = [17, 29, 40][size], H = T + 12, p = new Px(W, H), ax = W / 2, ay = H - 7;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = (x + 0.5 - ax) / (W * 0.46), up = (ay - y) / T;
    if (Math.abs(u) > 1) continue;
    // (each column of it its own height, going round every eight pictures)
    const ph = (f / 8) * Math.PI * 2, tall = (0.34 + 0.66 * smooth2(x / 5.2 + size * 7, 3 + Math.cos(ph) * 1.1, 701) ** 0.8 + 0.12 * Math.sin(ph * 1 + x * 0.7)) * Math.sqrt(1 - u * u) * 1.14;
    const n = smooth2(x / 4.2 + Math.sin(ph) * 0.4, y / 5.5 + (f / 8) * 6, 702 + size) * 0.6 + smooth2(x / 2, y / 2.6 + (f / 8) * 12, 712 + size) * 0.4;
    const e = up < 0 ? 1 + (up * T) / (7 * Math.sqrt(1 - u * u) + 0.01) : 1 - up / tall;
    const h = e + (n - 0.52) * 0.8;
    if (h < 0.1 || (up < 0 && e < 0.05)) continue;
    const v = up < -0.05 ? h * 4.4 : h * 7 - Math.abs(u) * 2.2;
    put(p, x, y, HOT[clamp(Math.floor(v), 0, 6)]);
  }
  return { px: p, ax, ay };
};
/** THE FLOOR GOING HOT: cracks run through the stones, the enemy's pink, gold in their middles as it nears; the stone about them dull red. */
const heat = (which: number, st: number): Pic => {
  const W = 112, H = 58, p = new Px(W, H), ax = W / 2, ay = H / 2, grow = 0.4 + 0.12 * (st + 1);
  const PINK = [[88, 14, 60], [192, 32, 106], [255, 79, 138], [255, 176, 112], [255, 240, 160]];
  // (the cells between the cracks: far from two seeds alike is a crack)
  const seeds = Array.from({ length: 16 }, (_, i) => [(hash(i, which, 721) * 2 - 1) * 1.15, (hash(i, which, 722) * 2 - 1) * 1.15] as const);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = (x + 0.5 - ax) / (W / 2), Y = (y + 0.5 - ay) / (H / 2), j = (smooth2(x / 4, y / 3, 723 + which) - 0.5) * 0.17, r = Math.hypot(X, Y);
    if (r > 1) continue;
    const ds = seeds.map(([a, b], i) => [Math.hypot(X + j - a, Y - j - b), i] as const).sort((a, b) => a[0] - b[0]), gap = ds[1][0] - ds[0][0], cell = hash(ds[0][1], which, 724);
    const reach = grow * (0.72 + 0.5 * hash(ds[0][1] * 17 + ds[1][1], which, 725));
    const wide = 0.028 + 0.012 * st, near = 1 - r;
    if (gap < wide * (0.7 + 0.9 * near) && r < reach) put(p, x, y, PINK[clamp(Math.round(1.2 + st * 0.42 + (gap < wide * 0.4 ? 1 : 0) - (r / reach) * 1.2), 0, 4)]);
    else if (gap < wide * 2.4 && r < reach * 0.96) put(p, x, y, [70, 14, 40], 0.75);
    else if (r < reach * (0.66 + 0.3 * cell)) put(p, x, y, [150, 24, 58], 0.12 + 0.05 * st * cell);
  }
  return { px: p, ax, ay };
};
const scorch = (which: number): Pic => {
  const W = 100, H = 52, p = new Px(W, H), ax = W / 2, ay = H / 2;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const r = Math.hypot((x + 0.5 - ax) / (W / 2), (y + 0.5 - ay) / (H / 2)), n = smooth2(x / 8, y / 4.5, 731 + which) * 0.6 + smooth2(x / 3, y / 2, 735 + which) * 0.4, e = 1 - r + (n - 0.62) * 1.1;
    if (e < 0.05) continue;
    if (e > 0.4 && hash(x >> 1, y, 737 + which) > 0.965) put(p, x, y, COAL[4]);
    else put(p, x, y, [16, 10, 20], e > 0.42 ? 0.75 : e > 0.2 ? 0.5 : 0.25);
  }
  return { px: p, ax, ay };
};
/** A rag of fire torn off a flying coal: `k` 0 the near one, 1 the last. */
const rag = (k: number, f: number): Pic => {
  const R = k ? 5 : 8, W = R * 4, p = new Px(W, W);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const n = smooth2(x / 3 + f * 2.7, y / 3 - f * 1.9, 761 + k) * 0.7 + smooth2(x / 1.6, y / 1.6 + f * 3, 765) * 0.3, e = 1 - Math.hypot(x + 0.5 - R * 2, y + 0.5 - R * 2) / R + (n - 0.5) * 1.5; if (e > 0.25) put(p, x, y, HOT[clamp(Math.floor(e * (k ? 3.4 : 5)), 0, 5)]); }
  return { px: p, ax: R * 2, ay: R * 2 };
};
/** A burning coal in the air: broken faces, its crust split, fire torn off behind it by the wind of its going. */
const lump = (f: number): Pic => {
  const W = 26, H = 34, p = new Px(W, H), ax = 13, ay = 23, q = (f / 8) * Math.PI * 2;
  // (broken faces, none of them in its middle; what splits it glows)
  const seeds = Array.from({ length: 6 }, (_, i) => { const b = q + i * 1.13 + hash(i, 5, 741), s = 2.2 + 5 * hash(i, 6, 741); return [Math.cos(b) * s, Math.sin(b) * s] as const; });
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = x + 0.5 - ax, Y = y + 0.5 - ay, a = Math.atan2(Y, X) - q, k0 = Math.floor(((a / (Math.PI * 2) + 2) % 1) * 7), r = 6.4 + 3 * hash(k0, 3, 741), d = Math.hypot(X, Y), ds = seeds.map(([u, v], i) => [Math.hypot(X - u, Y - v), i] as const).sort((m, n) => m[0] - n[0]), k = ds[0][1];
    if (d < r) { const face = hash(k, 1, 742), seam = ds[1][0] - ds[0][0] < 1.1; put(p, x, y, seam ? HOT[4] : COAL[Math.min(4, Math.floor(face * 3.4) + (Y < -1 ? 1 : 0))]); continue; }
    const up = -Y / 22, n = smooth2(x / 3, y / 4 + f * 1.7, 743), e = 1 - up - Math.abs(X) / (8.5 * (1 - up * 0.7)) + (n - 0.5) * 0.9;
    if (Y < 3 && e > 0.18) put(p, x, y, HOT[clamp(Math.floor(e * 6), 1, 5)]);
  }
  return { px: p, ax, ay };
};
const ORDER = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const;
const gleam = (side: number, open: boolean): Pic => {
  const W = 380, H = 200, ax = W / 2, ay = H / 2, p = new Px(W, H), st = stage(EIGHT_VIEW[ORDER[side]], 0, 0), fr = frameAt(open ? 'burst' : 'idle', open ? 1.3 : 0);
  if (!open) fr.x.heat = 0.62;
  const { mouth } = solidOf(fr), [ux, uy] = st.at([1, 0, 0]), [vx, vy] = st.at([0, 1, 0]), d = ux * vy - vx * uy, C = [[96, 22, 22], [178, 52, 24], [236, 104, 38], [255, 176, 92]];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = x + 0.5 - ax, Y = y + 0.5 - ay, q: V3 = [(X * vy - vx * Y) / d, (ux * Y - X * uy) / d, 0.2];
    // (a broad pool before him, cut into blades by the bars; dying out in the floor's own grain)
    const fwd = q[0] - mouth.c[0], n = smooth2(q[0] / 9, q[1] / 9, 751) * 0.6 + smooth2(q[0] / 3.5, q[1] / 3.5, 752) * 0.4, back = open ? 8 : 15;
    if (fwd < -14) continue;
    // (where on its way out of him the light passed his mouth: between which bars, or not at all)
    const at = Math.abs(((q[1] - mouth.c[1]) * back) / (fwd + 14 + back)), bar = !open && [1.7, 7.6, 13.8].some((c) => Math.abs(at - c) < 1.35 + 0.5 * (n - 0.5));
    const e = 1.08 - Math.hypot(fwd - 14, q[1] * 0.75) / (open ? 104 : 88) + (n - 0.5) * 0.26 - (bar ? 0.42 : 0) - clamp((at - 14.5) / 3) * 0.8;
    const k = e > 0.88 ? 3 : e > 0.64 ? 2 : e > 0.4 ? 1 : e > 0.16 ? 0 : -1;
    if (k >= 0) put(p, x, y, C[k], [0.4, 0.5, 0.58, 0.66][k]);
  }
  return { px: p, ax, ay };
};
const sets: [string, Pic[]][] = [
  ['flame', [0, 1, 2].flatMap((s) => Array.from({ length: 8 }, (_, f) => flame(s, f)))],
  ['heat', [0, 1, 2].flatMap((w) => Array.from({ length: 6 }, (_, s) => heat(w, s)))],
  ['scorch', [0, 1, 2].map(scorch)], ['lump', Array.from({ length: 8 }, (_, f) => lump(f))], ['rag', Array.from({ length: 8 }, (_, f) => rag(f >> 2, f & 3))],
  ['gleam', Array.from({ length: 16 }, (_, i) => gleam(i % 8, i > 7))],
];
// (each cut to what is on it)
for (const [, l] of sets) for (const p of l) {
  const { w, h, d } = p.px;
  let [x0, y0, x1, y1] = [w, h, -1, -1];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const q = new Px(x1 - x0 + 1, y1 - y0 + 1);
  for (let y = y0; y <= y1; y++) q.d.set(d.subarray((y * w + x0) * 4, (y * w + x1 + 1) * 4), (y - y0) * q.w * 4);
  p.px = q; p.ax -= x0; p.ay -= y0;
}
const W = 1024, pos: number[][] = [];
let x = 0, y = 0, row = 0;
for (const [, l] of sets) for (const p of l) { if (x + p.px.w > W) { x = 0; y += row + 1; row = 0; } pos.push([x, y]); x += p.px.w + 1; row = Math.max(row, p.px.h); }
const H = y + row, d = Buffer.alloc(W * H * 4), out: Record<string, number[][]> = {};
let i = 0;
for (const [name, l] of sets) { out[name] = []; for (const p of l) { const [X, Y] = pos[i++]; for (let r = 0; r < p.px.h; r++) Buffer.from(p.px.d.buffer, p.px.d.byteOffset + r * p.px.w * 4, p.px.w * 4).copy(d, ((Y + r) * W + X) * 4); out[name].push([X, Y, p.px.w, p.px.h, p.ax, p.ay]); } }
const png = encodePng(W, H, d);
writeFileSync('godot/assets/monsters/stoker_anew_fx.png', png);
writeFileSync('godot/assets/monsters/stoker_anew_fx.json', JSON.stringify(out));
if (process.argv[2]) { const e = Buffer.alloc(W * H * 4); for (let k = 0; k < W * H; k++) { const a = d[k * 4 + 3] / 255; for (let c = 0; c < 3; c++) e[k * 4 + c] = d[k * 4 + c] * a + [58, 54, 64][c] * (1 - a); e[k * 4 + 3] = 255; } writeFileSync(process.argv[2], encodePng(W, H, e)); }
console.log(`${W} by ${H}, ${((W * H * 4) / 1e6).toFixed(1)} MB in memory, ${(png.length / 1e3).toFixed(0)} KB on disk`);
