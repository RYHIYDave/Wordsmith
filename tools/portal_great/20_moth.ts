// LEVEL 20, WHO LOOKS OUT: THE MOTH, from the front as in her own fight (docs/audit/2026-12-23/moth-anew/fight_drawn.png, THE CLAP): fern feelers, two great dull lamps of eyes, the shaggy ruff;
// and as she opens her wings she drinks the light.   npx tsx tools/portal_great/20_moth.ts <out.png>
// FRAMES pictures side by side, W x HIGH, the wheel's middle in the middle: her wings from folded to wide. Alpha 255: as painted; 100 + n: her eyes, tone n (1 to 7): how bright they burn is the game's.
import { writeFileSync } from 'node:fs';
import { paint7 } from '../../src/art/anew_solid';
import { V, bench, ramp7 } from '../../src/art/items_bench';
import type { V3 } from '../../src/art/items_bench';
import { Drift } from '../../src/art/portal_drift';
import { encodePng } from '../png.mjs';
import { paintWithoutCanvas } from '../../tests/helpers';
paintWithoutCanvas();
const FRAMES = 8, W = 120, HIGH = 150, B = 170, out = new Uint8Array(W * FRAMES * HIGH * 4);
const h3 = (a: number, b: number, c: number): number => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
const PALE = ramp7('#2a2438', '#4a4456', '#746c78', '#a09898', '#bcb4ae', '#d6cec2', '#f6f0e4'), MID = ramp7('#16122a', '#2a243e', '#443c56', '#645a70', '#8a7e8c', '#b4a8a8', '#e0d6cc'), DARK = ramp7('#08070f', '#12101e', '#201c30', '#322c44', '#4a4258', '#6a6072', '#a0949c'), FERN = ramp7('#3a2438', '#644454', '#947478', '#bca094', '#dcc8b0', '#f2e6cc', '#fffbee'), EYE = ramp7('#010101', '#020202', '#030303', '#040404', '#050505', '#060606', '#070707');
const sm = (t: number): number => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };
for (let n = 0; n < FRAMES; n++) {
  const open = sm(n / (FRAMES - 1)), d = new Drift((a, b, c) => V(a, b, c)), b = d.s.b; b.sun = 0.62;
  b.below = { from: [0.5, -0.8, 0.3] as unknown as V3, k: 0.6 };
  const VIOL = ramp7('#0c0820', '#1c1638', '#342c58', '#544a7c', '#7c74a4', '#aca4c8', '#dcd8ec'), st = (r: typeof PALE): number => d.s.mat(r, { low: r.map((c, i) => [0, 1, 2].map((j) => Math.round(c[j] * 0.4 + VIOL[i][j] * 0.6))) as never, lows: 1, whole: 3 }), pale = st(PALE), mid = st(MID), dark = st(DARK), fern = st(FERN), horn = st(ramp7('#120812', '#22121c', '#3a2022', '#58342c', '#7c4e38', '#a47654', '#dcb88c')), eye = d.s.told(EYE, true), p = (x: number, y: number, z: number): V3 => V(x, y, z);
  // HER WINGS, a fan of strips from the shoulder, blotched dark and pale, the edge in fringes: folded they hang like a cloak; open they stand up and out, past the stones
  for (const s of [-1, 1]) for (const [hind, len, z0] of [[0, 122, -34], [1, 92, -44]]) {
    const N = 8, a0 = hind ? -86 + 30 * open : -70 + 92 * open, a1 = hind ? -58 + 60 * open : -40 + 126 * open, sx = s * (13 + 2 * open), sy = -4 + 10 * open, M = 6;
    const at = (i: number, j: number): V3 => { const u = i / N, a = ((a0 + (a1 - a0) * u) * Math.PI) / 180, l = len * (0.86 + 0.14 * Math.sin(u * 3.1)) * (j / M), k = 0.55 + 0.45 * open; return p(sx + s * Math.cos(a) * l * k, sy + Math.sin(a) * l, z0 - 6 * Math.sin((j / M) * 3) + 3 * (i % 2) + (1 - open) * 12); };
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < M; j++) { const r = h3((i + (j >> 1)) >> 1, j, 5 + hind), e = h3(i, j, 9 + hind), m = j === M - 1 ? dark : r > 0.84 ? pale : r > 0.66 ? mid : dark; b.quad(`w${s}${hind}${i % 3}`, m, at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), e > 0.7 ? 0.12 : e < 0.25 ? -0.12 : 0); }
      const q = at(i + 0.5, M), q0 = at(i + 0.5, M - 1); d.limb(dark, [[q0[0], q0[1], q0[2] + 1, 0.7], [q[0], q[1], q[2] + 1, 0.8], [q[0] + (q[0] - q0[0]) * 0.55, q[1] + (q[1] - q0[1]) * 0.55, q[2], 0.35]], 4);
      if (i % 2 === 0) { const e = at(i, M), g = at(i, 0.6); d.limb(mid, [[g[0], g[1], g[2] + 2.4, 1], [(g[0] + e[0]) / 2, (g[1] + e[1]) / 2, (g[2] + e[2]) / 2 + 3, 0.8], [e[0], e[1], e[2] + 1.5, 0.4]], 4); }
    }
  }
  // HER FUR: tongues of it, row over row, each lying over the one behind; the ruff under her chin the palest and the longest
  const tuft = (m: number, x: number, y: number, z: number, a: number, l: number, w: number, k: number): void => { const c = Math.cos(a), s = Math.sin(a), g = (h3(k, 1, 3) - 0.5) * 6; d.limb(m, [[x, y, z, w * 0.6], [x + c * l * 0.4 - s * g * 0.3, y + s * l * 0.4 + c * g * 0.3, z + 3.4, w], [x + c * l * 0.78 - s * g * 0.7, y + s * l * 0.78 + c * g * 0.7, z + 2.6, w * 0.62], [x + c * l - s * g, y + s * l + c * g, z, 0.3]], 5); };
  d.ball(dark, 0, -34, -26, 40, 46, 16); d.ball(dark, 0, 2, -8, 28, 25, 14);
  for (let r = 0; r < 7; r++) { const y = -70 + r * 10.5, m = 19 - r; for (let i = 0; i < m; i++) { const k = r * 31 + i, x = ((i + 0.5) / m - 0.5) * (84 - r * 5) + 4 * (h3(k, 2, 1) - 0.5), a = -Math.PI / 2 + x * 0.012 + 0.3 * (h3(k, 3, 1) - 0.5) + 0.09 * open * Math.sign(x), t = h3(k, 4, 1); tuft(t > 0.52 ? pale : t > 0.2 ? mid : dark, x, y + 9, -14 + r * 2.4 - Math.abs(x) * 0.18, a, 21 + 11 * h3(k, 5, 1), 2.1 + 1.5 * h3(k, 6, 1), k); } }
  // (her crown: it stands up and out, shorter, darker toward the middle)
  for (let r = 0; r < 4; r++) for (let i = 0; i < 25; i++) { const k = 300 + r * 40 + i, a = -0.35 + (Math.PI + 0.7) * ((i + 0.5 * (r % 2)) / 24), R = 25 - r * 5.2, t = h3(k, 4, 2); tuft(r > 2 ? (t > 0.4 ? dark : mid) : t > 0.55 ? pale : t > 0.2 ? mid : dark, Math.cos(a) * R * 1.12, 6 + Math.sin(a) * R * 0.86, -6 + r * 3.4, a + 0.4 * (h3(k, 3, 2) - 0.5), 15 + 10 * h3(k, 5, 2), 1.8 + 1.1 * h3(k, 6, 2), k); }
  // HER FACE: short dark fur between the eyes, and under them her tongue, coiled up like a watch spring
  for (let i = 0; i < 14; i++) tuft(i % 4 === 1 ? pale : i % 2 ? mid : dark, (i % 4 - 1.5) * 3, 21 - i * 2.2, 7 + i * 0.5, -Math.PI / 2 + (i % 4 - 1.5) * 0.3, 11, 1.9, 500 + i);
  { const c: number[][] = [], roll = 13 - 1.5 * open; for (let i = 0; i <= 44; i++) { const u = i / 44, a = Math.PI * 0.62 - u * Math.PI * 4.3, R = roll * (1 - 0.84 * u); c.push([1 + Math.cos(a) * R, -20 + Math.sin(a) * R, 19 + 5 * u, 1.75 - 0.5 * u]); } d.limb(horn, [[-3, 2, 12, 1.4], [-5, -4, 18, 1.8], ...c], 6); }
  // HER EYES, two great dull lamps: r tells the game where on the ball a dot lies
  for (const s of [-1, 1]) {
    const cx = s * 18.5, cy = 4, R = 14.6; d.s.b.ball('eye', eye, p(cx, cy, 4), p(R, 0, 0), p(0, 0, R * 0.8), p(0, R * 1.08, 0), 10, 18);
    // (a rim of short dark fur over it and a pale one under it, as hers has)
    for (let i = 0; i < 19; i++) { const a = (i / 19) * Math.PI * 2, under = Math.sin(a) < -0.1; tuft(under ? pale : dark, cx + Math.cos(a) * (R + 0.6), cy + Math.sin(a) * (R * 1.08 + 0.6), 7, a + s * 0.25, under ? 13 : 7, under ? 2.1 : 1.8, 600 + i + s * 20); }
  }
  // HER FEELERS, two ferns: they part as she wakes
  for (const s of [-1, 1]) {
    const lean = 0.2 + 0.16 * open, L = 66, q = (u: number): [number, number, number] => [s * (7 + L * (Math.sin(lean) * u + 0.22 * u * u)), 24 + L * (Math.cos(lean) * u - 0.16 * u * u * u), 10 + 6 * Math.sin(u * 3)];
    d.limb(horn, [0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => { const [x, y, z] = q(u); return [x, y, z + 2, 2.1 - 1.4 * u]; }), 5);
    for (let i = 1; i < 16; i++) for (const e of [-1, 1]) { const u = (i + (e > 0 ? 0.3 : 0)) / 16, [x, y, z] = q(u), [x1, y1] = q(u + 0.02), l = Math.hypot(x1 - x, y1 - y), tx = (x1 - x) / l, ty = (y1 - y) / l, w = 15 * Math.sin(Math.PI * (0.12 + 0.8 * u)) ** 0.8, dx = tx * 0.5 - ty * e * 0.87, dy = ty * 0.5 + tx * e * 0.87; d.limb(fern, [[x, y, z, 1], [x + dx * w * 0.6 + tx * 0.6, y + dy * w * 0.6 + ty * 0.6, z + 1, 0.95], [x + dx * w + tx * 2.6, y + dy * w + ty * 2.6, z - 1, 0.3]], 4); }
  }
  const { px } = paint7(b, bench(0.8, B / 2, B / 2 + 9, B), [], B, B, null, null, undefined, [-0.42, 0.62, 0.66]);
  for (let y = 0; y < HIGH; y++) for (let x = 0; x < W; x++) {
    const i = ((y + (B - HIGH) / 2) * B + x + (B - W) / 2) * 4, o = (y * W * FRAMES + n * W + x) * 4; if (!px.d[i + 3]) continue;
    if (px.d[i] < 9 && px.d[i] === px.d[i + 1] && px.d[i] === px.d[i + 2]) {
      const X = x + 0.5 - W / 2, Yy = -(y + 0.5 - HIGH / 2), s = X > 0 ? 1 : -1, u = (X - s * 18.5 * 0.8) / (14.6 * 0.8), v = (Yy + 9 - 4 * 0.8) / (15.8 * 0.8), r = Math.hypot(u, v);
      // (a lamp behind smoked glass: dull in the middle and low, dark at the rim, the braziers a bent streak on it)
      const lamp = Math.hypot(u + 0.02, v + 0.24), glint = Math.hypot((u + 0.38) / 0.24, (v - 0.44 + 0.3 * (u + 0.38)) / 0.12) < 1 || Math.hypot((u - 0.42) / 0.11, (v - 0.36) / 0.08) < 1;
      out.set([0, 0, 0, 100 + (glint ? 7 : r > 0.93 ? 1 : lamp < 0.26 ? 6 : lamp < 0.46 ? 5 : lamp < 0.68 ? 4 : lamp < 0.88 ? 3 : 2)], o);
    } else out.set([px.d[i], px.d[i + 1], px.d[i + 2], 255], o);
  }
}
writeFileSync(process.argv[2], encodePng(W * FRAMES, HIGH, Buffer.from(out.buffer)));
