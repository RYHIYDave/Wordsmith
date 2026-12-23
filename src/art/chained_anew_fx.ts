// WHAT THE CHAINED ONE PAINTED ANEW SENDS OUT (art/chained_anew.ts): the links of a chain run out across the hall, his hook, his ball; the slabs his blows heave up;
// dust, sparks, links torn loose; and the floor broken by them: two rails of chain, a star of eight, the hole his brow beats, the pit his ball leaves, the furrow
// it is dragged home along. Iron and stone, and heat only in what has just been struck. Baked by tools/chained_anew_fx_bake.ts; laid by godot/scripts/chained_anew_fx.gd.
import { Px } from '../engine/px';
import { edge, hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { Solid7, paint7 } from './anew_solid';
import type { RGB } from './anew_solid';
import { stage } from './skin';
import { BALL_R, HOT7, IRON7, STONE7, ballOnEnd, clamp, hookOnEnd, link, mixn, turnv } from './chained_anew';
import { add, cross, mul, norm } from './skeleton';
import type { V3 } from './skeleton';
const TAU = Math.PI * 2;
export interface Pic { px: Px; ax: number; ay: number }
const smooth = (k: number): number => { const v = clamp(k); return v * v * (3 - 2 * v); };
/** Solids painted as the camera sees the hall: x the way the floor's x goes, y against the floor's y, z up. `floor`: what is under it is not seen. */
function solid(size: number, rim: boolean, make: (b: Solid7, m: { iron: number; hot: number; stone: number; rust: number }) => void, floor = false, up = 0.5): Pic {
  const W = size * 2 + 1, H = size * 2 + 1, ax = size, ay = Math.round(size * 2 * up), b = new Solid7();
  b.fire = HOT7;
  const m = {
    iron: b.stuff({ ramp: IRON7, gain: 1.35, lift: 0.02, edge: true, gloss: 0.955, shine: 2, takes: 0.9, bold: 1.2 }), hot: b.stuff({ ramp: HOT7, takes: 0, glows: true, gain: 0.9, lift: 0.2 }),
    stone: b.stuff({ ramp: STONE7, gain: 1.4, lift: 0.03, edge: true }), rust: b.stuff({ ramp: STONE7 }),
  };
  make(b, m);
  const st = stage('front', ax, ay, { w: W, h: H }), dr = paint7(b, st, [], W, H, null), bk = st.back;
  if (floor) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = y * W + x; if (dr.stuff[k] >= 0 && bk[2][0] * (x + 0.5 - ax) + bk[2][1] * (y + 0.5 - ay) + bk[2][2] * dr.z[k] < -0.5) { dr.px.d[k * 4 + 3] = 0; dr.stuff[k] = -1; } }
  if (rim) edge(dr.px, ENEMY_RIM);
  return { px: dr.px, ax, ay };
}
const way = (a: number, el = 0): V3 => [Math.cos(a) * Math.cos(el), -Math.sin(a) * Math.cos(el), Math.sin(el)];

// --- a chain out across the hall: a link by the way it lies on the SCREEN, its broad side or its edge to the eye -----------------------------------------------
export const LINK_WAYS = 24;
export function paintLink(w: number, broad: boolean, hot: boolean): Pic {
  const st = stage('front', 0, 0, { w: 8, h: 8 }), bk = st.back, a = (w / LINK_WAYS) * Math.PI, ca = Math.cos(a), sa = Math.sin(a);
  const of = (x: number, y: number): V3 => norm([bk[0][0] * x + bk[0][1] * y, bk[1][0] * x + bk[1][1] * y, bk[2][0] * x + bk[2][1] * y]);
  const t = of(ca, sa), s = of(-sa, ca), eye = cross(t, s);
  return solid(9, false, (b, m) => link(b, 'l', hot ? m.hot : m.iron, [0, 0, 0], t, broad ? eye : norm(add(s, mul(eye, 0.35))), 9.6, 6.4, 1.3));
}
/** His hook, flying point first (`lie`: dragged home along the floor on its side). */
export const HOOK_WAYS = 32;
export const paintHook = (w: number, lie: boolean): Pic => { const a = (w / HOOK_WAYS) * TAU, t = way(a, lie ? 0 : -0.1), s = cross([0, 0, 1], t); return solid(40, true, (b, m) => hookOnEnd(b, 'h', m, lie ? [0, 0, 2.6] : mul(t, -14), t, lie ? s : [0, 0, 1], 1.08)); };
/** His ball: turning over as it flies (`roll` of `BALL_N`), its staple last. */
export const BALL_N = 12;
export const paintBall = (i: number): Pic => { const a = (i / BALL_N) * TAU, up = turnv([0, 0, 1], norm([-1, -1, 0]), (a * 180) / Math.PI); return solid(30, true, (b, m) => ballOnEnd(b, m, [0, 0, 0], up)); };

// --- WHAT IS HEAVED UP ----------------------------------------------------------------------------------------------------------------------------------------------
/** A slab of the hall's floor, broken: `big` its half-length, tipped to `up`. */
function slab(b: Solid7, m: number, c: V3, big: number, up: V3, seed: number): void {
  const x = norm(cross([0.3 + hash(seed, 1, 2), 0.8, 0.1], up)), y = cross(up, x), N = 6;
  const P = Array.from({ length: N }, (_, i) => { const a = (i / N) * TAU + 0.5 * hash(i, seed, 3), r = big * (0.7 + 0.55 * hash(i, seed, 4)); return add(add(c, mul(x, Math.cos(a) * r)), mul(y, Math.sin(a) * r * 0.8)); });
  b.loft(`sl${seed}`, m, [P.map((p) => add(p, mul(up, -big * 0.42))), P], { cap: [true, true], dk: (_i, j) => (j % 2 ? -0.05 : 0.03) });
}
export const SLAB_N = 12, SLAB_KINDS = 4;
/** One lump of floor thrown up beside a crack and left lying tipped (`kind` 0, 1 large; 2, 3 small): 20 pictures a second. */
export const paintSlab = (i: number, kind: number): Pic => {
  const t = i / 20, big = [9, 7.5, 5.2, 4][kind], hi = [30, 24, 26, 18][kind], T = 0.34, k = clamp(t / T), z = 4 * hi * k * (1 - k), lean = mixn(0.2, [0.85, 0.7, 0.4, 0.3][kind], k), a = kind * 2.1 + 0.6, spin = (1 - k) * 2.2;
  return solid(44, false, (b, m) => { slab(b, m.stone, [0, 0, big * 0.25 + z], big, norm([Math.cos(a + spin) * lean, Math.sin(a + spin) * lean, 1]), kind + 5); if (kind < 2) slab(b, m.stone, [big * 0.9, -big * 0.5, big * 0.1 + z * 0.55], big * 0.55, norm([-0.4 * k, 0.3, 1]), kind + 15); }, true, 0.72);
};
export const DUST_N = 14;
/** Stone dust: heaps that roll out and thin; lighter on top. */
export function paintDust(i: number, kind: number): Pic {
  const W = 97, H = 73, ax = 48, ay = 54, px = new Px(W, H), k = i / (DUST_N - 1);
  const heaps = Array.from({ length: 7 }, (_, j) => { const a = hash(j, kind, 2) * TAU, r = (6 + 26 * hash(j, kind, 3)) * smooth(0.25 + k); return { x: ax + Math.cos(a) * r, y: ay + Math.sin(a) * r * 0.5 - (6 + 20 * hash(j, kind, 4)) * k - 4, r: (6 + 7 * hash(j, kind, 5)) * (0.55 + 0.75 * Math.sqrt(k)) * (1 - 0.35 * k) }; });
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let best = 9, up = 0;
    for (const h of heaps) { const d = Math.hypot((x - h.x) / 1.25, y - h.y) / h.r + 0.35 * (hash(x >> 1, y >> 1, kind + (i >> 1)) - 0.5); if (d < best) { best = d; up = (h.y - y) / h.r; } }
    if (best > 0.95 - 0.55 * k ** 2) continue;
    if (k > 0.45 && hash(x >> 1, y >> 1, 77) < (k - 0.45) * 1.6) continue;
    const c: RGB = up > 0.35 ? [150, 142, 160] : up > -0.2 ? [104, 96, 122] : [68, 60, 92], o = (y * W + x) * 4;
    px.d[o] = c[0]; px.d[o + 1] = c[1]; px.d[o + 2] = c[2]; px.d[o + 3] = k < 0.4 ? 225 : k < 0.7 ? 160 : 96;
  }
  return { px, ax, ay };
}
export const SPARK_N = 8;
/** Iron on stone, or iron torn: torn sparks thrown up and out, each going cold. */
export function paintSparks(i: number, kind: number): Pic {
  const W = 121, H = 105, ax = 60, ay = 78, px = new Px(W, H), t = (i + 0.4) / 20;
  for (let j = 0; j < 26; j++) {
    const a = hash(j, kind, 1) * TAU, v = 60 + 150 * hash(j, kind, 2), up = 50 + 190 * hash(j, kind, 3), life = 0.18 + 0.24 * hash(j, kind, 4);
    if (t > life) continue;
    const at = (q: number): [number, number] => [ax + Math.cos(a) * v * q, ay + Math.sin(a) * v * q * 0.5 - up * q + 330 * q * q], [x1, y1] = at(t), [x0, y0] = at(Math.max(0, t - 0.028)), n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)), c = HOT7[clamp(Math.round(6 - (t / life) * 4.2), 1, 6)];
    for (let q = 0; q <= n; q++) { const x = Math.round(x0 + ((x1 - x0) * q) / (n || 1)), y = Math.round(y0 + ((y1 - y0) * q) / (n || 1)); if (x < 0 || y < 0 || x >= W || y >= H) continue; const o = (y * W + x) * 4; px.d[o] = c[0]; px.d[o + 1] = c[1]; px.d[o + 2] = c[2]; px.d[o + 3] = 255; if (j % 3 === 0 && x + 1 < W) { px.d[o + 4] = c[0]; px.d[o + 5] = c[1]; px.d[o + 6] = c[2]; px.d[o + 7] = 255; } }
  }
  return { px, ax, ay };
}

// --- WHAT LIES ON THE FLOOR, SEEN FROM STRAIGHT ABOVE: 32 dots a tile --------------------------------------------------------------------------------------------------
export const FLAT = 32;
export interface Flat { dark: Px; glow: Px; ax: number; ay: number }
type Pts = [number, number][];
const DEEP: RGB = [8, 6, 20], LIP: RGB = [128, 120, 136], SHADE: RGB = [34, 29, 52];
const set = (p: Px, x: number, y: number, c: RGB, a = 255): void => { if (x < 0 || y < 0 || x >= p.w || y >= p.h) return; const i = (y * p.w + x) * 4; p.d[i] = c[0]; p.d[i + 1] = c[1]; p.d[i + 2] = c[2]; p.d[i + 3] = a; };
const has = (p: Px, x: number, y: number): boolean => x >= 0 && y >= 0 && x < p.w && y < p.h && p.d[(y * p.w + x) * 4 + 3] > 0;
function crack(f: Flat, pts: Pts, wide: (k: number) => number, hot = 1): void {
  const n = pts.length - 1;
  for (let i = 0; i < n; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], L = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 1.5));
    for (let q = 0; q <= L; q++) {
      const w = wide((i + q / L) / n), x = ax + ((bx - ax) * q) / L, y = ay + ((by - ay) * q) / L, r = Math.ceil(w / 2 + 1);
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        const X = Math.round(x + dx), Y = Math.round(y + dy), d = Math.hypot(X - x, Y - y);
        if (d <= w / 2 || (!dx && !dy)) { set(f.dark, X, Y, DEEP); if (d < w * 0.3 && w * hot > 2) { const g = HOT7[d < w * 0.14 ? 4 : 2], o = (Y * f.glow.w + X) * 4; if (X >= 0 && Y >= 0 && X < f.glow.w && Y < f.glow.h && f.glow.d[o] < g[0]) set(f.glow, X, Y, g); } } else if (d <= w / 2 + 1 && !has(f.dark, X, Y)) set(f.dark, X, Y, dx + dy > 0 ? LIP : SHADE);
      }
    }
  }
}
function broken(a: readonly [number, number], b: readonly [number, number], step: number, jag: number, seed: number): Pts {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(L / step)), nx = -(b[1] - a[1]) / (L || 1), ny = (b[0] - a[0]) / (L || 1), out: Pts = [];
  for (let i = 0; i <= n; i++) { const k = i / n, o = i === 0 || i === n ? 0 : (hash(i, seed, 1) - 0.5) * 2 * jag; out.push([a[0] + (b[0] - a[0]) * k + nx * o, a[1] + (b[1] - a[1]) * k + ny * o]); }
  return out;
}
/** The print of a chain beaten into stone: link after link, each a hole with its lit lip; still hot where it struck. */
function print(f: Flat, pts: Pts, size: number, hot: number): void {
  let L = 0;
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push((L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])));
  const n = Math.round(L / (size * 0.95));
  for (let j = 0; j < n; j++) {
    const d = ((j + 0.5) / n) * L, i = Math.max(1, cum.findIndex((c) => c >= d)), k = (d - cum[i - 1]) / (cum[i] - cum[i - 1] || 1), x = mixn(pts[i - 1][0], pts[i][0], k), y = mixn(pts[i - 1][1], pts[i][1], k), a = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]), lo = size * 0.62, wi = j % 2 ? size * 0.2 : size * 0.4, r = Math.ceil(size);
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const u = (dx * Math.cos(a) + dy * Math.sin(a)) / lo, v = (-dx * Math.sin(a) + dy * Math.cos(a)) / wi, q = Math.hypot(u, v), X = Math.round(x + dx), Y = Math.round(y + dy);
      if (q <= 1 && !(j % 2 === 0 && q < 0.42)) { set(f.dark, X, Y, DEEP); if (hot > 0 && q > 0.55 && q < 0.95) set(f.glow, X, Y, HOT7[hash(X, Y, j) > 0.5 ? 3 : 2]); } else if (q <= 1.35 && q > 1 && !has(f.dark, X, Y)) set(f.dark, X, Y, dx + dy > 0 ? LIP : SHADE, 230);
    }
  }
}
const blank = (w: number, h: number, ax: number, ay: number): Flat => ({ dark: new Px(w, h), glow: new Px(w, h), ax, ay });
/** THE TWO RAILS of his lash's end, from before his feet to 6.4 tiles: the prints of two chains (`one`: a single one), and the floor split along each. From 1 tile before him on. */
export function flatRails(one: boolean): Flat {
  const W = Math.round(5.6 * FLAT), H = 64, m = 32, f = blank(W, H, Math.round(-0.9 * FLAT), m);
  for (const s of one ? [0] : [-1, 1]) {
    const y = m + s * 12;
    crack(f, broken([44, y], [W - 3, y + s * 4], 10, 3.4, s + 5), (k) => 7.5 * (1 - 0.8 * k) * (0.7 + 0.6 * hash(Math.floor(k * 13), s + 2, 3)) + 0.8);
    print(f, [[2, y], [104, y]], 8.4, 1);
    for (let i = 0; i < 9; i++) { const x = 40 + i * 14 + 8 * hash(i, s + 3, 1), o = (hash(i, s + 3, 2) > 0.5 ? 1 : -1), l = (8 + 12 * hash(i, s + 3, 3)) * (1 - i * 0.05); crack(f, broken([x, y], [x + l * 0.9, clamp(y + o * l * 0.8, 3, H - 3)], 6, 1.6, i + s * 9 + 20), (k) => 2.8 * (1 - k) + 0.5); }
  }
  return f;
}
/** THE STAR of his whirl's end: the wheel of chain come down round him, eight ways, 3.5 tiles; no hoop. */
export function flatStar(): Flat {
  const R = 3.5 * FLAT, half = Math.ceil(R + 10), f = blank(half * 2, half * 2, half, half);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + 0.2 * (hash(i, 3, 1) - 0.5) + 0.2, far = R * (0.94 + 0.06 * hash(i, 3, 2)), bend = (hash(i, 3, 3) - 0.5) * 0.35, on = (q: number, d: number): [number, number] => [half + Math.cos(a + d) * q, half + Math.sin(a + d) * q];
    print(f, [on(20, -bend), on(R * 0.4, 0), on(R * 0.7, bend * 0.5), on(far, bend)], 8, 1);
    crack(f, broken(on(R * 0.5, bend * 0.2), on(far + 6, bend * 1.3), 7, 3.4, i + 40), (k) => 4.6 * Math.sin(Math.PI * clamp(k * 0.8 + 0.15)) + 0.6);
    for (let j = 0; j < 3; j++) { const q = R * (0.42 + 0.2 * j), d = bend * (q / R), s = hash(i, j, 5) > 0.5 ? 1 : -1, l = 0.16 + 0.14 * hash(i, j, 6); crack(f, broken(on(q, d), on(q + 14 * hash(i, j, 7), d + s * l), 6, 2.4, i * 5 + j), (k) => 2.8 * (1 - k) + 0.4); }
  }
  return f;
}
/** A HOLE BEATEN IN THE FLOOR, `r` tiles: broken plates round a middle that has gone down (`deep`: his ball's, caved in; or his brow's: the print of a round of iron). */
export function flatHole(r: number, deep: boolean): Flat {
  const R = r * FLAT, half = Math.ceil(R + 6), f = blank(half * 2, half * 2, half, half), tiers = deep ? [[0.94, 9], [0.62, 7], [0.3, 5]] : [[0.62, 7], [0.32, 5]];
  const edgeOf = (a: number, k: number, n: number, s: number): number => { const q = ((a / TAU) % 1 + 1) % 1 * n, i = Math.floor(q), u = q - i; return R * k * mixn(0.72 + 0.42 * hash(i, s, 2), 0.72 + 0.42 * hash((i + 1) % n, s, 2), u); };
  for (let y = 0; y < half * 2; y++) for (let x = 0; x < half * 2; x++) {
    const dx = x - half - R * 0.06, dy = y - half + R * 0.04, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    // (plate under plate, each tier further down and darker, each plate its own tilt; only the last a hole)
    let t = -1;
    tiers.forEach(([k, n], i) => { if (d < edgeOf(a + i * 0.7, k, n, 7 + i)) t = i; });
    if (t < 0) continue;
    // (not all of the outermost goes: here and there the floor holds, and no edge runs round it)
    if (t === 0 && deep) { const [k0, n0] = tiers[0], i0 = Math.floor((((a / TAU) % 1 + 1) % 1) * n0); void k0; if (hash(i0, 31, 2) < 0.4) continue; }
    const [k, n] = tiers[t], q = (((a + t * 0.7) / TAU) % 1 + 1) % 1 * n, i = Math.floor(q), rim = edgeOf(a + t * 0.7, k, n, 7 + t) - d, seam = Math.min(q - i, 1 - q + i) * d < 1.6;
    if (t === tiers.length - 1) { set(f.dark, x, y, rim < 1.4 ? SHADE : DEEP); continue; }
    const tone = clamp(Math.floor(1.6 + 1.5 * Math.cos((i / n) * TAU - 0.8) + 1.2 * (hash(i, t, 9) - 0.5)) - t, 0, 3);
    set(f.dark, x, y, rim < 1.5 ? (dx + dy > 0 && t > 0 ? LIP : DEEP) : seam ? DEEP : ([[18, 15, 34], [34, 29, 52], [54, 47, 72], [82, 74, 96]] as RGB[])[tone]);
  }
  const N = deep ? 7 : 6;
  for (let i = 0; i < N; i++) { const a = ((i + 0.8 * hash(i, 4, 1)) / N) * TAU, l = R * (0.75 + 0.27 * hash(i, 4, 2)), p = (q: number, o: number): [number, number] => [half + Math.cos(a + o) * q, half + Math.sin(a + o) * q]; crack(f, broken(p(R * 0.3, 0), p(l, (hash(i, 4, 3) - 0.5) * 0.5), 7, 3.6, i + 60), (k) => (deep ? 4.6 : 4) * (1 - k) + 0.6); if (hash(i, 4, 4) > 0.3) crack(f, broken(p(l * 0.6, 0.03), p(l * 0.95, 0.42 * (hash(i, 4, 5) > 0.5 ? 1 : -1)), 6, 2, i + 80), (k) => 2.4 * (1 - k) + 0.4); }
  return f;
}
/** THE FURROW a great weight is dragged home along: swells and narrows, its banks thrown up, fallen in here and there; from 0 on, 7 tiles (`wide` in dots). */
export function flatFurrow(wide: number, seed: number): Flat {
  const W = 7 * FLAT, H = Math.ceil(wide * 2.2), m = H / 2, f = blank(W, H, 0, m);
  for (let x = 0; x < W; x++) {
    const w = wide * 0.5 * (0.72 + 0.5 * mixn(hash(x >> 4, seed, 1), hash((x >> 4) + 1, seed, 1), (x % 16) / 16)), mid = m + 1.6 * Math.sin(x * 0.07 + seed) + (hash(x >> 3, seed, 2) - 0.5) * 1.6, shut = hash(x >> 3, seed, 3) > 0.84;
    for (let y = 0; y < H; y++) { const d = (y + 0.5 - mid) / w; if (Math.abs(d) < 1) { if (shut && hash(x >> 1, y >> 1, 4) > 0.3) set(f.dark, x, y, hash(x >> 1, y >> 1, 5) > 0.5 ? [58, 51, 74] : [40, 35, 58]); else set(f.dark, x, y, d < -0.45 ? DEEP : d < 0.35 ? [20, 16, 36] : [48, 42, 64]); } else if (Math.abs(d) < 1.45 && hash(x >> 1, y >> 1, seed + 6) > 0.35) set(f.dark, x, y, d > 0 ? [122, 114, 132] : [72, 64, 90]); }
  }
  return f;
}
/** HOW FAR HIS CHAINS WILL REACH, gathered: scars of iron on the floor round him, torn arcs at `r` tiles, none whole; the enemy's pink. */
export function flatReach(r: number): Flat {
  const R = r * FLAT, half = Math.ceil(R + 8), f = blank(half * 2, half * 2, half, half);
  for (let i = 0; i < 17; i++) { const a = (i / 17) * TAU, l = (TAU / 17) * (0.55 + 0.4 * hash(i, 6, 1)), q = R - 5 * hash(i, 6, 2), n = 9, pts: Pts = Array.from({ length: n + 1 }, (_, j) => { const u = a + (l * j) / n, rr = q + (hash(j, i, 7) - 0.5) * 2.4 - 6 * Math.abs(j / n - 0.5) * hash(i, 6, 3); return [half + Math.cos(u) * rr, half + Math.sin(u) * rr]; }); crack(f, pts, (k) => 1.4 + 4.4 * Math.sin(Math.PI * k)); }
  return f;
}
export { BALL_R };
