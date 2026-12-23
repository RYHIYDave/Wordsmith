// WHAT THE CANTOR'S VOICE DOES TO THE CANYON, BAKED FOR GODOT (laid by godot/scripts/act1/cantor_voice.gd while CANTOR_ANEW is on): torn dust,
// the front of his shout, stones, splinters of his pipes, ribbons of his robe, a cracked floor. Lit from the upper left, as all else.
//   npx tsx tools/bake_cantor_voice.ts [look.png]     Makes godot/assets/act1/cantor_voice.png and .json: name to its pictures, each [x, y, w, h, ax, ay].
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { Solid7, along, paint7, ramp7, ring } from '../src/art/anew_solid';
import type { RGB } from '../src/art/anew_solid';
import { PINK_GLOW, RAMPS } from '../src/art/cantor_anew';
import { stage } from '../src/art/skin';
import { add, cross, mul, norm } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';

declare const process: { argv: string[] };
const h1 = (a: number, b = 0, c = 0): number => { const x = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return x - Math.floor(x); };
const vn = (x: number, y: number, s: number): number => {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return (h1(i, j, s) * (1 - u) + h1(i + 1, j, s) * u) * (1 - v) + (h1(i, j + 1, s) * (1 - u) + h1(i + 1, j + 1, s) * u) * v;
};
const SAND = ramp7('#5a3a4e', '#825450', '#aa7458', '#c8946a', '#deb082', '#f0cc9c', '#fce8c4');
const ROCK = ramp7('#2c1c34', '#4e3040', '#74484a', '#a06650', '#c4885e', '#e2ae7c', '#f8d8a8');
type Pic = { px: Px; ax: number; ay: number };
const sets: Record<string, Pic[]> = {};
const cut = (px: Px, ax: number, ay: number): Pic => {
  let x0 = px.w, y0 = px.h, x1 = -1, y1 = -1;
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) return { px: new Px(1, 1), ax: 0, ay: 0 };
  const o = new Px(x1 - x0 + 1, y1 - y0 + 1);
  for (let y = 0; y < o.h; y++) o.d.set(px.d.subarray(((y + y0) * px.w + x0) * 4, ((y + y0) * px.w + x1 + 1) * 4), y * o.w * 4);
  return { px: o, ax: ax - x0, ay: ay - y0 };
};
/** Heaps of dust as one body: `heaps` [x, y (up), r]; what is thinner than `thin` is torn away; `hot`: how much of the light in it shows (pink to gold), low down. */
function dust(W: number, H: number, heaps: readonly (readonly [number, number, number])[], seed: number, thin: number, tones: readonly RGB[], hot = 0, drift = 0): Pic {
  const px = new Px(W, H), ax = W >> 1, ay = H - 4;
  const z = (x: number, y: number): number => {
    const wx = x + (vn(x * 0.12, y * 0.12 + drift, seed) - 0.5) * 11, wy = y + (vn(x * 0.12 + 9, y * 0.12 + drift, seed + 1) - 0.5) * 11;
    let m = 0;
    for (const [a, b, r] of heaps) { const d = Math.hypot(wx - a, (wy - b) * 1.12) / r; if (d < 1) m = Math.max(m, Math.sqrt(1 - d * d) * r); }
    return m > 0 ? m + (vn(x * 0.3, y * 0.3 + drift * 2, seed + 2) - 0.5) * 5 : 0;
  };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = i - ax, y = ay - j;
    if (y < -3) continue;
    const m = z(x, y);
    if (m <= 0.6 || vn(x * 0.21 + 31, y * 0.21 - drift, seed + 3) * 0.6 + vn(x * 0.45, y * 0.45, seed + 4) * 0.4 < thin) continue;
    const gx = z(x + 1.5, y) - z(x - 1.5, y), gy = z(x, y + 1.5) - z(x, y - 1.5);
    const n = norm([-gx, -gy, 3.2]);
    const k = 0.24 + 0.72 * Math.max(0, n[0] * -0.56 + n[1] * 0.58 + n[2] * 0.5);
    let t = Math.max(0, Math.min(6, Math.floor(k * 6.6)));
    let ramp = tones;
    if (hot > 0) {
      // (one sheet of light at its foot, its upper edge torn in tongues; the lumps before it dark against it)
      const g = hot * (1.12 - y / (H * 0.5)) + (vn(x * 0.13, y * 0.07 + drift, seed + 6) - 0.5) * 0.55 - (n[1] < -0.2 ? 0.16 : 0);
      if (g > 0.62) { ramp = PINK_GLOW; t = Math.min(6, 2 + Math.floor((g - 0.62) * 9)); }
      else if (g > 0.44) t = Math.max(t, 4);
    }
    const c = ramp[t];
    px.d.set([c[0], c[1], c[2], 255], (j * W + i) * 4);
  }
  return cut(px, ax, ay);
}
// ---- torn dust going up and thinning: six of it, eight pictures each ----
for (let s = 0; s < 6; s++) sets[`puff${s}`] = Array.from({ length: 8 }, (_, f) => {
  const u = (f + 0.6) / 8, big = [15, 12, 18, 10, 14, 20][s] * (0.55 + 0.75 * Math.sqrt(u));
  return dust(84, 64, Array.from({ length: 6 }, (_, i): [number, number, number] => [(h1(s, i) - 0.5) * big * (1.4 + 1.6 * u), 3 + h1(s, i, 2) * big * (0.4 + 1.5 * u), big * (0.42 + 0.4 * h1(s, i, 3))]), 50 + s, 0.16 + 0.52 * u * u, SAND, 0, u * 1.4);
});
// ---- the front of his voice: dust thrown off the floor in leaning tongues, a light at its foot: four of it, seven pictures ----
for (let s = 0; s < 4; s++) sets[`front${s}`] = Array.from({ length: 7 }, (_, f) => {
  const u = (f + 0.5) / 7, up = Math.min(1, u * 2.6), high = [44, 34, 50, 38][s] * (up * (1.12 - 0.45 * u));
  const heaps: [number, number, number][] = [];
  for (let k = 0; k < 5; k++) {
    const x0 = (k - 2) * 9 + (h1(s, k) - 0.5) * 6, hh = high * (0.45 + 0.65 * h1(s, k, 5)), lean = 7 + 12 * h1(s, k, 6);
    for (let q = 0; q < 6; q++) { const v = q / 5; heaps.push([x0 + lean * v * v + (h1(s, k, q) - 0.5) * 4, 3 + hh * v, (10.5 - 6.5 * v) * (0.8 + 0.3 * u)]); }
  }
  return dust(96, 72, heaps, 80 + s * 3, 0.1 + 0.55 * u * u, SAND, 1.0 - 0.85 * u, u * 1.8);
});
// ---- his breath out of the pipes: torn, pink burning to gold ----
for (let s = 0; s < 3; s++) sets[`breath${s}`] = Array.from({ length: 6 }, (_, f) => {
  const u = (f + 0.5) / 6, r = 5 + 8 * u;
  return dust(48, 44, Array.from({ length: 5 }, (_, i): [number, number, number] => [(h1(s, i, 9) - 0.5) * r * 2, 14 + (h1(s, i, 8) - 0.5) * r * 1.7, r * (0.45 + 0.3 * h1(s, i, 7))]), 120 + s, 0.14 + 0.55 * u, u > 0.45 ? SAND : PINK_GLOW, u < 0.65 ? 1.6 - 1.6 * u : 0, u);
});
// ---- solid things, turning ----
const C = { w: 90, h: 90, ax: 45, ay: 45 };
const solid = (f: (b: Solid7) => void, rim: string | null = null, bare = false): Pic => {
  const b = new Solid7();
  f(b);
  const { px } = paint7(b, stage('front', C.ax, C.ay, C), [], C.w, C.h, rim, null, PINK_GLOW);
  // (no dark line round a stone: the tool's own is taken off)
  if (bare) for (let i = 0; i < px.d.length; i += 4) if (px.d[i] === 18 && px.d[i + 1] === 15 && px.d[i + 2] === 44) px.d[i + 3] = 0;
  return cut(px, C.ax, C.ay);
};
const turn = (a: number, w: number): [V3, V3, V3] => { const z = norm([Math.sin(w) * Math.sin(a), Math.cos(w) * Math.sin(a), Math.cos(a)]), x = norm(cross(z, [0.3, 0.8, 0.5])); return [x, cross(z, x), z]; };
// (a stone: a block with its corners knocked off, no two sides alike)
for (const [n, r, count] of [['pebble', 2.4, 4], ['stone', 5, 6], ['rock', 9.5, 8], ['block', 15, 8]] as const) for (let s = 0; s < 3; s++) sets[`${n}${s}`] = Array.from({ length: count }, (_, f) => solid((b) => {
  const m = b.stuff({ ramp: ROCK, gain: 1.35, lift: 0.03, edge: r > 4, whole: r > 6 ? 4 : 1 });
  const [x, y, z] = turn((f / count) * Math.PI * 2, 0.7 + s);
  const at = (a: number, i: number): V3 => { const n1 = 7, g = (i / n1) * Math.PI * 2 + 0.35 * (h1(s, i, 11) - 0.5), k = [0.55, 1, 0.94, 0.5][a] * (0.72 + 0.42 * h1(s, i, 12)); return add(mul(x, Math.cos(g) * r * k * 1.15), add(mul(y, Math.sin(g) * r * k * 0.86), mul(z, r * ([-0.8, -0.38, 0.34, 0.76][a] + 0.2 * (h1(s, i, a) - 0.5))))); };
  b.loft('r', m, [0, 1, 2, 3].map((a) => Array.from({ length: 7 }, (_, i) => at(a, i))), { cap: [true, true], dk: (i, j) => 0.07 * (h1(i, j, s) - 0.5) });
}, null, true));
// (a length of pipe, hollow, broken at both ends)
for (let s = 0; s < 3; s++) sets[`shard${s}`] = Array.from({ length: 8 }, (_, f) => solid((b) => {
  const m = b.stuff({ ramp: RAMPS.bone, gain: 1.3 }), d = b.stuff({ ramp: RAMPS.hollow });
  const [x, y, z] = turn((f / 8) * Math.PI * 2, 1.1 + s), L = [9, 6, 4][s], r = [2.9, 2.6, 2.2][s], n = s === 2 ? 5 : 8, all = s === 2 ? 180 : 360;
  const rr = (o: number, k: number, q: number): V3[] => Array.from({ length: n }, (_, j) => { const a = ((j / (all === 360 ? n : n - 1)) * all * Math.PI) / 180; return add(mul(z, o + q * 3.4 * (h1(s, j, o > 0 ? 1 : 2) - 0.5)), add(mul(x, Math.cos(a) * r * k), mul(y, Math.sin(a) * r * k))); });
  b.loft('p', m, [rr(-L, 1, 1), rr(L, 1, 1)], { open: all !== 360 });
  b.loft('i', d, [rr(L, 0.7, 1), rr(-L, 0.7, 1)], { open: all !== 360 });
}));
// (a ribbon of his robe, whipping as it goes)
for (let s = 0; s < 4; s++) sets[`ribbon${s}`] = Array.from({ length: 8 }, (_, f) => solid((b) => {
  const out = b.stuff({ ramp: RAMPS.robe, gain: 1.3, lift: 0.04, whole: 3 }), inn = b.stuff({ ramp: RAMPS.lining, gain: 1.1 }), pink = b.stuff({ ramp: RAMPS.stole, gain: 1.1 });
  const p = (f / 8) * Math.PI * 2, L = [30, 22, 26, 17][s], w = [5.5, 4, 3.4, 5][s], a0 = [0.5, -0.4, 1.2, 2.2][s];
  const rows: V3[][] = [-1, 0, 1].map((e) => Array.from({ length: 9 }, (_, i) => {
    const u = i / 8, wv = Math.sin(u * 5.2 + p + e * 0.5) * (2 + 6 * u), wide = w * (1 - 0.55 * u) * e;
    return [(u - 0.5) * L * Math.cos(a0) + wide * Math.sin(a0) * 0.7, (u - 0.5) * L * Math.sin(a0) - wide * Math.cos(a0) * 0.7, wv + wide * 0.5 * Math.sin(p + u * 3)] as V3;
  }));
  b.loft('r', s === 2 ? pink : out, rows, { open: true, back: inn });
}));
// (a splinter of brush)
for (let s = 0; s < 2; s++) sets[`twig${s}`] = Array.from({ length: 6 }, (_, f) => solid((b) => {
  const m = b.stuff({ ramp: RAMPS.wood, gain: 1.1, bold: 1.8 }), [x, y, z] = turn((f / 6) * Math.PI * 2, s);
  const T = (q: V3[]): void => b.loft('t', m, along(q.map((p) => ({ p, x: 0.7, y: 0.7 })), y, 4));
  T([mul(z, -7), mul(x, 1), mul(z, 7)]); T([mul(x, 1), add(mul(z, 4), mul(y, 4))]); T([mul(z, -3), add(mul(z, -5), mul(x, -4))]);
}));
void ring;
// ---- the floor where the bell came down: broken in plates, tilted, dark between, their raised edges lit: three pictures, growing; then two of the light in it ----
for (const [name, hot] of [['crack', false], ['glow', true]] as const) sets[name] = Array.from({ length: 3 }, (_, f) => {
  const W = 150, H = 84, px = new Px(W, H), g = [0.55, 0.85, 1][f];
  const spoke = Array.from({ length: 9 }, (_, i) => ({ a: ((i + 0.6 * (h1(i, 3) - 0.5)) / 9) * Math.PI * 2, l: (26 + 40 * h1(i, 4)) * g }));
  const near = (x: number, y: number): number => {
    const r = Math.hypot(x, y * 2), a = Math.atan2(y * 2, x) + 0.16 * Math.sin(r * 0.21) + 0.1 * Math.sin(r * 0.53 + 2);
    let d = 99;
    for (const s of spoke) { let e = Math.abs(((a - s.a + Math.PI * 3) % (Math.PI * 2)) - Math.PI); e = e * r; const w = 3.4 * (1 - r / s.l) + 0.3; if (r < s.l) d = Math.min(d, e - w); }
    // (two rings of plates between them)
    for (const [q, w] of [[17, 1.6], [33, 0.9]] as const) { const rr = q * g * (0.82 + 0.36 * vn(a * 2.4 + 9, q, 31)); if (h1(Math.floor(a * 1.6), q) > 0.2) d = Math.min(d, Math.abs(r - rr) - w); }
    if (r < 6 * g) d = Math.min(d, -1);
    return d;
  };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = i - W / 2, y = j - H / 2, d = near(x, y), r = Math.hypot(x, y * 2);
    let c: RGB | null = null;
    if (hot) { if (d < 0) c = PINK_GLOW[Math.min(6, 2 + Math.floor((1 - r / 66) * 4.4 + (d < -1 ? 1 : 0)))]; }
    else if (d < 0) c = ROCK[d < -1 ? 0 : 1];
    else if (near(x - 1.2, y - 1.2) < 0) c = SAND[5];
    else if (near(x + 1.4, y + 1.4) < 0) c = ROCK[2];
    else if (r < 24 * g && vn(x * 0.2, y * 0.3, 77) > 0.5) c = SAND[2];
    if (c) px.d.set([c[0], c[1], c[2], 255], (j * W + i) * 4);
  }
  return cut(px, W / 2, H / 2);
});
// ---- on one sheet ----
const W = 1024;
let x = 0, y = 0, high = 0;
const at: { p: Pic; x: number; y: number }[] = [], out: Record<string, number[][]> = {};
const flat = Object.entries(sets).flatMap(([n, l]) => l.map((p, i) => ({ n, p, i }))).sort((a, b) => b.p.px.h - a.p.px.h || (a.n < b.n ? -1 : 1) || a.i - b.i);
for (const { n, p, i } of flat) {
  if (x + p.px.w + 1 > W) { x = 0; y += high + 1; high = 0; }
  high = Math.max(high, p.px.h);
  at.push({ p, x, y });
  (out[n] ??= [])[i] = [x, y, p.px.w, p.px.h, p.ax, p.ay];
  x += p.px.w + 1;
}
const sheet = new Px(W, y + high);
for (const { p, x: X, y: Y } of at) for (let r = 0; r < p.px.h; r++) sheet.d.set(p.px.d.subarray(r * p.px.w * 4, (r + 1) * p.px.w * 4), ((Y + r) * W + X) * 4);
writeFileSync('godot/assets/act1/cantor_voice.png', Buffer.from(encodePng(sheet.w, sheet.h, sheet.d)));
writeFileSync('godot/assets/act1/cantor_voice.json', JSON.stringify(out));
console.log(`cantor_voice: ${flat.length} pictures, ${sheet.w} x ${sheet.h}, ${((sheet.w * sheet.h * 4) / 1e6).toFixed(1)} MB`);
if (process.argv[2]) {
  const o = new Px(sheet.w, sheet.h);
  for (let i = 0; i < o.d.length; i += 4) o.d.set(sheet.d[i + 3] ? sheet.d.subarray(i, i + 4) : [184, 132, 98, 255], i);
  writeFileSync(process.argv[2], Buffer.from(encodePng(o.w, o.h, o.d)));
}
