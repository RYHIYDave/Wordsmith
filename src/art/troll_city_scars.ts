// WHAT THE CHIEFTAIN DOES TO THE GROUND OF THE TROLLS' CITY, painted dot by dot in the city's own colours (tools/troll_city_scars_bake.ts puts it on a sheet; Godot lays it down:
// chief_jungle_ground.gd): the pit a tree leaves, the lane his rolling tears, in pieces that are laid one over the other, the turf it rolls up, clods, what is left of a tree that
// broke; and two cloths, turf and earth, for the plates of ground that rise under his blows. One light: from before and the left, high.
import { h2, noise } from './solid/shapes';

type RGB = readonly [number, number, number];
const R = (q: string): RGB[] => q.split(' ').map((h) => [0, 2, 4].map((k) => parseInt(h.slice(k, k + 2), 16)) as unknown as RGB);
const SOIL = R('24161e 3a262a 52342e 6e4832 865c3a 9a6e44 b08654 c8a472 e2c69c'), TURF = R('18262c 26382e 3a5034 546a3a 6e843e 869848 9cac54 b4c068 d6d892'), MOSS = R('12222a 1a322e 284832 3c6034 547a36 70943a 90ae42 b4c654 dade7e');
const BARK = R('1e1828 2e2432 44343a 5e4a42 7a624e 967c5e b09672 cab48e e2d0ae'), FLESH = R('4a2430 74402e a06a3e c89654 e2b870 f0d08c f8e2ac fcecc4 fff6d8'), LEAF = R('10303c 19503e 22603c 2c6e38 478e38 5e9e3c 84b444 acce4e e6e67c'), STONE = R('1e2036 2c3048 42485c 5c646e 767e7e 90968c a8aa98 c0beaa dcd6c4');
const { min: mn, max: mx, abs: ab, hypot: hy, floor: fl, cos, sin, PI } = Math;
const clamp = (v: number, a: number, b: number): number => mn(b, mx(a, v));

/** A picture being painted: its dots, where its middle is. */
export interface Cloth { name: string; w: number; h: number; ax: number; ay: number; d: Uint8ClampedArray }
const cloth = (name: string, w: number, h: number, ax = fl(w / 2), ay = fl(h / 2)): Cloth => ({ name, w, h, ax, ay, d: new Uint8ClampedArray(w * h * 4) });
const set = (c: Cloth, x: number, y: number, col: RGB, a = 255): void => { const i = fl(x) + c.ax, j = fl(y) + c.ay; if (i < 0 || j < 0 || i >= c.w || j >= c.h) return; const k = (j * c.w + i) * 4; if (a < 255 && c.d[k + 3] === 255) return; c.d.set([col[0], col[1], col[2], a], k); };
const has = (c: Cloth, x: number, y: number): boolean => { const i = fl(x) + c.ax, j = fl(y) + c.ay; return i >= 0 && j >= 0 && i < c.w && j < c.h && c.d[(j * c.w + i) * 4 + 3] === 255; };
/** One of a ramp's nine tones, `v` between them told by the dot's own grain. */
const tone = (ramp: readonly RGB[], v: number, x: number, y: number): RGB => ramp[clamp(fl(v + (((fl(x) + fl(y) * 2) & 3) + 0.5) / 4 * 0.7 + 0.15), 0, 8)];
const n2 = noise;

/** A CLOD at (x, y), `r` dots: lit above on the left, its own shade on the ground. */
function clod(c: Cloth, x: number, y: number, r: number, seed: number, ramp = SOIL, base = 3.4): void {
  for (let j = -r; j <= r * 1.2 + 1; j++) for (let i = -r * 1.5; i <= r * 1.9; i++) { const e = hy(i / 1.35, j); if (hy((i - r * 0.5) / 1.4, (j - r * 0.35) * 1.2) < r && e >= r) set(c, x + i, y + j, SOIL[1], 120); }
  for (let j = -r; j <= r; j++) for (let i = -r * 1.5; i <= r * 1.5; i++) { const e = hy(i / 1.35, j) + (h2(fl(i) + seed * 7, fl(j), seed) - 0.5) * mn(1, r * 0.3); if (e < r) set(c, x + i, y + j, tone(ramp, base + (-j * 0.9 - i * 0.35) / r * 2 + (h2(fl(i / 2), fl(j / 2), seed + 3) - 0.5) * 1.4, i, j)); }
}
/** A ROLL OF TURF torn off and turned over at its edge: its grass above, blades out of it, its broken side of earth below with roots hanging, its shade. */
function sod(c: Cloth, x: number, y: number, l: number, turn: number, seed: number): void {
  const u = [cos(turn), sin(turn) * 0.5], th = 3.2 + l * 0.16, deep = 3 + 3 * h2(seed, 1);
  const inside = (i: number, j: number): number => { const a = (i * u[0] + j * 2 * sin(turn)) / 1, k = clamp(a / l, -1, 1), wob = 0.75 + 0.5 * n2(k * 3 + seed, seed * 2.3, 5); return th * Math.sqrt(1 - k * k) * wob - ab(j - k * l * u[1]) * (ab(a) > l ? 9 : 1); };
  for (let j = -l - 12; j < l + 14; j++) for (let i = -l - 12; i < l + 16; i++) if (inside(i - 5, j - deep - 1.5) > 0) set(c, x + i, y + j, SOIL[0], 130);
  for (let j = -l - 12; j < l + 14; j++) for (let i = -l - 8; i < l + 8; i++) {
    if (inside(i, j) > 0) set(c, x + i, y + j, tone(TURF, 5.6 - 1.4 * (j - (i / l) * l * 0.5 * sin(turn)) / th * 0.6 + (n2((x + i) / 1.6, (y + j) / 4, 7) - 0.5) * 2.6, i, j));
    else { let k = 0; for (let q = 1; q <= deep; q++) if (inside(i, j - q) > 0) { k = q; break; } if (k) set(c, x + i, y + j, tone(SOIL, 4.6 - k * 0.55 - (i / l) * 0.8 + (h2(fl(i / 2), fl(j / 2), seed) - 0.5) * 1.8, i, j)); }
  }
  for (let b = 0; b < l * 0.9; b++) { const i = (h2(seed, b, 8) * 2 - 1) * l * 0.85, j0 = (i / l) * l * 0.5 * sin(turn) - th * 0.3, tall = 3 + 4 * h2(seed, b, 9), lean = (h2(seed, b, 10) - 0.4) * 1.1; if (inside(i, j0) <= 0) continue; for (let q = 0; q < tall; q++) set(c, x + i + lean * q * (0.4 + q / tall), y + j0 - q, tone(TURF, 4.4 + (b % 2) * 1.3 + (q / tall) * 1.8, i, q)); }
  for (let b = 0; b < l * 0.3; b++) { const i = (h2(seed, b, 11) * 2 - 1) * l * 0.7, j0 = (i / l) * l * 0.5 * sin(turn) + th * 0.8, len = 3 + 4 * h2(seed, b, 12); for (let q = 0; q < len; q++) set(c, x + i + sin(q * 0.8 + b) * 1.2, y + j0 + q, SOIL[q < len * 0.6 ? 6 : 5]); }
}
/** A LEAF: pointed, its rib. */
function leaf(c: Cloth, x: number, y: number, l: number, a: number, ramp: readonly RGB[], v: number): void {
  const p = cos(a), s = sin(a) * 0.62;
  for (let q = -l; q <= l; q += 0.5) { const w = l * 0.46 * Math.pow(mx(0, 1 - (q / l) ** 2), 0.8); for (let r = -w; r <= w; r += 0.5) set(c, x + p * q - s * r, y + s * q + p * r * 0.62, ramp[clamp(Math.round(v + (ab(r) < 0.4 ? 1 : r < 0 ? 0.4 : -1.1)), 0, 8)]); }
}

/** THE PIT A TREE LEAVES: about two tiles across. One sees its far wall, layered, lit, cut roots out of it; its near wall one does not see; its bottom is dark, and darkest under the near lip. */
export function pit(k: number, name = `pit${k}`): Cloth {
  const c = cloth(name, 230, 132, 115, 62), sd = 20 + k * 9;
  const rim = (a: number): number => 1.02 * (0.84 + 0.30 * n2(cos(a) * 1.5 + sd, sin(a) * 1.5, 1) + 0.16 * n2(cos(a) * 5 + sd, sin(a) * 5, 2));
  const D = (x: number, y: number): number => { const u = (x / 32 + y / 16) / 2, w = (y / 16 - x / 32) / 2; return rim(Math.atan2(w, u)) - hy(u, w); };
  // (what was thrown out: earth close about it, then crumbs)
  for (let y = -62; y < 68; y++) for (let x = -115; x < 115; x++) {
    const d = D(x, y), g = n2(x / 2.4, y / 1.6, sd) * 0.55 + n2(x / 8, y / 4.5, sd + 1) * 0.6;
    if (d > 0) continue;
    if (-d < 0.13 + 0.5 * (g - 0.36)) set(c, x, y, tone(SOIL, 4.9 + d * 1.6 + (g - 0.55) * 4.2, x, y));
    else if (-d < 0.7 && h2(fl(x / 2), y, sd) < 0.12 * (1 + d / 0.7)) set(c, x, y, tone(SOIL, 3 + g * 3, x, y));
  }
  // (the hole)
  for (let x = -100; x < 100; x++) {
    let top = 99, bot = -99; for (let y = -60; y < 66; y++) if (D(x, y) > 0) { top = mn(top, y); bot = mx(bot, y); }
    if (bot < top) continue;
    const span = bot - top, deep = mn(span * 0.72, 23 + 5 * n2(x / 9, 3, sd + 4));
    for (let y = top; y <= bot; y++) {
      if (D(x, y) <= 0) continue;
      const q = y - top, side = x / 70, grain = n2(x / 2.2, y / 3.2, sd + 5), band = n2(x / 16, q / 3.4 + n2(x / 7, 0, sd + 6), sd + 7);
      if (q < deep) {
        // its far wall: black humus with the grass's roots, then red earth, stones in it, falling into the dark
        const v = q < 4 + 2 * grain ? 2.0 + grain * 1.6 : 6.1 - 3.9 * (q / deep) ** 1.5 + (band - 0.5) * 2.2 + (grain - 0.5) * 1.6 - side * 1.0;
        set(c, x, y, tone(SOIL, v, x, y));
      } else { const under = (bot - y) / mx(6, span * 0.35); set(c, x, y, tone(SOIL, 0.1 + mn(1, under) * (0.5 + 1.7 * grain * n2(x / 7, y / 4, sd + 8)), x, y)); }
    }
    // (its near lip: a bright crumbling edge over the dark)
    for (let q = 0; q < 2 + 2 * h2(x, 1, sd); q++) set(c, x, bot - q, tone(SOIL, 6.4 - q * 1.2 + (h2(x, q, sd + 9) - 0.5) * 1.6, x, q));
  }
  for (let i = 0; i < 6; i++) { const x = (h2(i, 1, sd + 10) - 0.5) * 90, r = 2 + 2.5 * h2(i, 2, sd + 10); let top = -60; while (top < 60 && D(x, top) <= 0) top++; if (D(x, top + 8 + r) > 0) for (let b = -r; b <= r; b++) for (let a = -r * 1.3; a <= r * 1.3; a++) if (hy(a / 1.3, b) < r) set(c, x + a, top + 8 + r + b + 6 * h2(i, 3, sd), tone(STONE, 4.6 - (b * 0.9 + a * 0.3) / r * 2, a, b)); }
  // (roots torn through: out of its wall, and over its lip)
  for (let i = 0; i < 17; i++) {
    const a = h2(i, 1, sd + 11) * 2 * PI, far = sin(a) + cos(a) < 0.3, r0 = rim(a), len = far ? 13 + 16 * h2(i, 2, sd + 11) : 9 + 9 * h2(i, 2, sd + 11), wide = 1 + 1.6 * h2(i, 3, sd + 11);
    let x = (cos(a) - sin(a)) * r0 * 32, y = (cos(a) + sin(a)) * r0 * 16 + (far ? 5 : 0), dir = far ? PI / 2 + (h2(i, 4, sd + 11) - 0.5) * 1.8 - x * 0.006 : Math.atan2(-y, -x) + (h2(i, 4, sd + 11) - 0.5) * 1.6;
    for (let q = 0; q < len; q += 0.6) { const w = wide * (1 - 0.75 * q / len); for (let b = -w; b <= w; b += 0.7) set(c, x - sin(dir) * b, y + cos(dir) * b, tone(BARK, 6.2 - (b / w) * 1.6 - (far ? 2.0 * q / len : 0), x, y)); x += cos(dir) * 0.6; y += sin(dir) * 0.6; dir += (h2(i, fl(q / 3), sd + 12) - 0.5) * 0.5; }
  }
  // (clods and turf thrown out round it)
  for (let i = 0; i < 9; i++) { const a = (i + h2(i, 1, sd + 13) * 0.8) / 9 * 2 * PI, r = rim(a) * (1.18 + 0.28 * h2(i, 2, sd + 13)), x = (cos(a) - sin(a)) * r * 32, y = (cos(a) + sin(a)) * r * 16; if (i % 3 === 1) sod(c, x, y, 8 + 5 * h2(i, 3, sd + 13), h2(i, 4, sd + 13) * 1.6 - 0.8, sd + i); else clod(c, x, y, 2 + 3.6 * h2(i, 3, sd + 13), sd + i); }
  return c;
}

/** Half the lane his rolling tears, tiles; how long one piece of it is, half. */
export const LANE = 0.62, PIECE = 0.62;
/** THE LANE HE TEARS, in pieces laid one over the other along his way (`k` of 8 ways it runs, 22 and a half degrees apart on the ground; `n` which of three): first all their beds (`rim`: turf broken off, dark crumbs), then
 *  all their earth (`earth`): dragged long, its side toward the light in shade, the other lit, wet in the middle. */
export function lane(k: number, n: number, layer: 'rim' | 'earth'): Cloth {
  const c = cloth(`${layer}${k}_${n}`, 150, 92), a = (k * PI) / 8, u = [cos(a), sin(a)], sd = 60 + n * 17 + k;
  // (which of its two sides is lit: the one that faces before and left)
  const os = [(-u[1] - u[0]) * 32, (-u[1] + u[0]) * 16], lit = os[1] * 1.6 - os[0] * 0.4 < 0 ? 1 : -1;
  for (let y = -46; y < 46; y++) for (let x = -75; x < 75; x++) {
    const X = (x / 32 + y / 16) / 2, Y = (y / 16 - x / 32) / 2, f = X * u[0] + Y * u[1], w = -X * u[1] + Y * u[0], fine = n2(x / 2.2, y / 1.5, sd), mid = n2(x / 8, y / 5, sd + 1), rag = (fine - 0.5) * 0.16 + (mid - 0.5) * 0.4;
    const s = w * lit, d = mn(LANE + (layer === 'rim' ? 0.13 : 0) - ab(w), (PIECE + (layer === 'rim' ? 0.09 : 0) - ab(f)) * 1.0) + rag;
    if (d <= 0) continue;
    if (layer === 'rim') { set(c, x, y, d > 0.10 || fine > 0.5 ? tone(SOIL, 1.5 + fine * 1.8, x, y) : tone(TURF, 1.4 + fine * 2, x, y)); continue; }
    const drag = n2(f * 1.0 + sd, w * 13, sd + 2), drag2 = n2(f * 2.6 + sd, w * 30, sd + 3), e = s / LANE;
    let v = 3.9 + (drag - 0.5) * 2.0 + (drag2 - 0.5) * 0.9 + (mid - 0.5) * 2.2 + (fine - 0.5) * 1.8 + (e > 0.6 ? (e - 0.6) * 6.5 : e < -0.55 ? (e + 0.55) * 5.5 : 0) - 0.5 * (1 - e * e);
    if (d < 0.05) v += e > 0 ? 1.0 : -0.8;
    set(c, x, y, tone(SOIL, v, x, y));
  }
  if (layer === 'earth') {
    for (let i = 0; i < 7; i++) { const f = (h2(i, 1, sd + 5) - 0.5) * 0.9, w = (h2(i, 2, sd + 5) - 0.5) * 1.3 * LANE, X = f * u[0] - w * u[1], Y = f * u[1] + w * u[0]; clod(c, (X - Y) * 32, (X + Y) * 16, 1.4 + 2.2 * h2(i, 3, sd + 5) ** 2, sd + i, i === 3 ? STONE : SOIL, i === 3 ? 4.5 : 4.2); }
    if (n === 1) { const w = (h2(1, 2, sd + 6) - 0.5) * 0.8, X = -w * u[1], Y = w * u[0]; sod(c, (X - Y) * 32, (X + Y) * 16, 7, h2(2, 2, sd + 6) - 0.5, sd); }
  }
  return c;
}

/** A NICK IN THE TURF, where a blade came down in it: a hand's breadth of earth laid open, ragged, a flap of grass turned over its edge, blades bent away from it. */
export function nick(k: number): Cloth {
  const c = cloth(`nick${k}`, 72, 46), sd = 170 + k * 7, a = [0.3, -0.5, 1.0, -1.1][k], C = cos(a), Sn = sin(a);
  for (let y = -23; y < 23; y++) for (let x = -36; x < 36; x++) {
    const u = x * C + y * 2 * Sn, w = -x * Sn + y * 2 * C, fine = n2(x / 2, y / 1.6, sd), d = 1 - hy(u / 19, w / 8.5) + (fine - 0.5) * 0.7 + (n2(x / 6, y / 4, sd + 1) - 0.5) * 0.5;
    if (d > 0) set(c, x, y, tone(SOIL, 3.6 + (fine - 0.5) * 2.6 + (w < -3 ? -1.4 : w > 3 ? 1.3 : 0), x, y));
  }
  for (let b = 0; b < 26; b++) { const t = h2(b, 1, sd + 2) * 2 * PI, r = 0.8 + 0.3 * h2(b, 2, sd + 2), x0 = cos(t) * 19 * r * C - sin(t) * 8.5 * r * Sn, y0 = (cos(t) * 19 * r * Sn + sin(t) * 8.5 * r * C) / 2, l = 5 + 5 * h2(b, 3, sd + 2), way = Math.atan2(y0 * 2, x0) + (h2(b, 4, sd + 2) - 0.5) * 0.9; for (let q = 0; q < l; q += 0.7) set(c, x0 + cos(way) * q, y0 + sin(way) * q * 0.5 - 2.2 * sin((q / l) * PI * 0.8), tone(TURF, (b % 2 ? 4.4 : 6.2) + (q / l) * 1.6, b, q)); }
  sod(c, (k % 2 ? 9 : -9) * C, (k % 2 ? 9 : -9) * Sn * 0.5 + 3, 6, a * 0.6, sd);
  return c;
}

/** WHAT IS LEFT OF A TREE THAT BROKE: its trunk in lengths, split, pale inside, its leaves in heaps. */
export function wreck(k: number): Cloth {
  const c = cloth(`wreck${k}`, 250, 140), sd = 140 + k * 13;
  const heap = (x0: number, y0: number, r: number, n: number, sh: boolean): void => {
    if (sh) for (let y = -r; y < r; y++) for (let x = -r * 1.8; x < r * 1.8; x++) if (hy(x / 1.7, y) + (n2(x / 5, y / 3, sd + n) - 0.5) * r * 0.7 < r * 0.86) set(c, x0 + x + 5, y0 + y * 0.75 + 4, SOIL[0], 130);
    for (let i = 0; i < n; i++) { const a = h2(i, n, sd) * 2 * PI, q = Math.sqrt(h2(i, n, sd + 1)) * r, up = (1 - q / r) * r * 0.5; leaf(c, x0 + cos(a) * q * 1.6, y0 + sin(a) * q * 0.7 - up * (i / n), 5 + 4 * h2(i, n, sd + 2), h2(i, n, sd + 3) * 2 * PI, LEAF, 2.2 + 3.6 * (i / n) + 1.3 * (h2(i, n, sd + 4) - 0.5) - sin(a) * 0.4); }
  };
  const log = (x0: number, y0: number, x1: number, y1: number, r: number, s: number): void => {
    const L = hy(x1 - x0, y1 - y0), u = [(x1 - x0) / L, (y1 - y0) / L], o = [-u[1], u[0]], dn = o[1] > 0 ? 1 : -1;
    for (let q = 0; q <= L; q += 0.5) for (let w = -r * 0.8; w <= r * 0.8; w += 0.5) set(c, x0 + u[0] * q + o[0] * w + 4 + r * 0.4, y0 + u[1] * q + o[1] * w + r * 0.8 + 2, SOIL[0], 150);
    for (let q = -7; q <= L + 7; q += 0.4) for (let w = -r; w <= r; w += 0.4) {
      const e = w / r, end = mn(q + 7 * h2(fl(w * 0.9 + 40), s, sd) * (1.1 - ab(e)), L - q + 7 * h2(fl(w * 0.9 + 90), s, sd) * (1.1 - ab(e))), taper = 1 - 0.18 * (q / L);
      if (end < 0 || ab(e) > taper) continue;
      const pale = end < 7 + 6 * h2(fl(w * 1.1 + 40), s, sd + 1) || (s % 2 === 0 && ab(e + 0.25) < 0.3 * (1 - ab(q / L - 0.55) * 2.2));
      const v = 4.7 - e * dn * 2.6 + (n2(q / 9, w * 1.1 + s * 9, sd + 2) - 0.5) * 2.4;
      set(c, x0 + u[0] * q + o[0] * w, y0 + u[1] * q + o[1] * w, tone(pale ? FLESH : BARK, pale ? v + 0.7 : v, x0 + q, y0 + w));
    }
  };
  // (crumbs, chips, leaves blown about)
  for (let i = 0; i < 90; i++) { const a = h2(i, 1, sd + 5) * 2 * PI, q = Math.sqrt(h2(i, 2, sd + 5)), x = cos(a) * q * 112, y = sin(a) * q * 56; if (i % 3 === 0) leaf(c, x, y, 3.5 + 3 * h2(i, 3, sd + 5), h2(i, 4, sd + 5) * 6.3, LEAF, 4 + 2.4 * h2(i, 5, sd + 5)); else if (i % 3 === 1) { const l = 3 + 6 * h2(i, 3, sd + 5), t = h2(i, 4, sd + 5) * PI; for (let p = 0; p < l; p += 0.6) { set(c, x + cos(t) * p, y + sin(t) * 0.6 * p, FLESH[5 + (i % 2)]); set(c, x + cos(t) * p, y + sin(t) * 0.6 * p + 1, FLESH[2]); } } else clod(c, x, y, 1.4 + 2 * h2(i, 3, sd + 5), sd + i); }
  const m = k % 2 ? -1 : 1;
  heap(-62 * m, -14, 26, 90, true); log(-30 * m, -24, 34 * m, -12, 6.5, 1); heap(-74 * m, 14, 19, 56, true); log(18 * m, 26, 78 * m, 4, 7.5, 2); log(-50 * m, 26, -8 * m, 12, 5, 3); heap(56 * m, -22, 13, 30, true);
  if (k === 2) log(-6, 4, 14, 36, 5.5, 4);
  return c;
}

/** TURF AND EARTH as a cloth without an end, for what rises of the ground: bright, so that a plate's own tone dims it. */
export function weave(kind: 'turf' | 'earth'): Cloth {
  const W = 256, H = 128, c = cloth(kind, W, H, 0, 0);
  // (closing on itself: near an end it goes over into what lies beyond the other)
  const round = (x: number, y: number, f: (a: number, b: number) => number): number => { const e = 24, p = mx(0, 1 - x / e), q = mx(0, 1 - y / e), g = (a: number): number => f(a, y) * (1 - q) + f(a, y + H) * q; return g(x) * (1 - p) + g(x + W) * p; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (kind === 'turf') {
      const v = round(x, y, (a, b) => (n2(a / 34, b / 18, 201) - 0.5) * 1.5 + (n2(a / 9, b / 5, 202) - 0.5) * 1.2 + (n2(a / 1.6, b / 5.5, 203) - 0.5) * 2.4 + (n2(a / 2.3, b / 1.5, 204) - 0.5) * 0.8);
      set(c, x, y, tone(n2(x / 40, y / 22, 205) > 0.62 ? MOSS : TURF, 6.7 + v, x, y));
    } else {
      const v = round(x, y, (a, b) => (n2(a / 20, b / 6, 211) - 0.5) * 2.4 + (n2(a / 3, b / 2.4, 212) - 0.5) * 2.2 + (n2(a / 1.4, b / 1.4, 213) - 0.5) * 1.2);
      set(c, x, y, tone(SOIL, 6.7 + v, x, y));
    }
  }
  if (kind === 'turf') for (let i = 0; i < 170; i++) { const x = 4 + h2(i, 1, 206) * 248, y = 9 + h2(i, 2, 206) * 116, n = 4 + fl(h2(i, 3, 206) * 3); for (let b = 0; b < n; b++) { const l = 5 + 4 * h2(i, b, 207), lean = (b / (n - 1) - 0.5) * 1.6 + 0.2; for (let q = 0; q < l; q++) set(c, x + (b - n / 2) + lean * q * (q / l) * 0.9, y - q, tone(TURF, (b % 2 ? 5.2 : 7.0) + (q / l) * 1.2, b, q)); } }
  else for (let i = 0; i < 60; i++) { const x = 6 + h2(i, 1, 216) * 240, y = 5 + h2(i, 2, 216) * 116, r = 1 + 2.2 * h2(i, 3, 216); for (let b = -r; b <= r; b++) for (let a = -r * 1.3; a <= r * 1.3; a++) if (hy(a / 1.3, b) < r) set(c, x + a, y + b, tone(i % 4 ? SOIL : STONE, 6.6 - (b * 0.9 + a * 0.3) / r * 1.8, a, b)); }
  return c;
}

export function sods(): Cloth[] {
  const L: Cloth[] = [];
  for (let k = 0; k < 8; k++) { const c = cloth(`sod${k}`, 96, 70); sod(c, 0, 0, 10 + 7 * h2(k, 1, 301), [0.7, 0.45, 0.2, -0.2, -0.5, -0.7, 0.1, -0.35][k], 300 + k); L.push(c); }
  for (let k = 0; k < 6; k++) { const c = cloth(`clod${k}`, 36, 26); clod(c, -2, 0, 2.4 + 0.9 * k, 320 + k); if (k === 4) clod(c, 9, 4, 2.4, 331); L.push(c); }
  return L;
}
