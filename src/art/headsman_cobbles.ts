// THE HEADSMAN'S YARD BROKEN BY HIS AXE: the yard's own cobbles (src/art/yard_anew.ts `cobble`: the same rows, the same size, the same nine tones, the same
// moon) torn up out of the dark earth and the grey bedding they sat in. A small world of its own in tiles: each stone a low dome with a shoulder and
// sides, turned as it was thrown; the ground a skin with a trench in it; one light, and what stands before it throws a shade. Seen as the game sees.
//   burst     his vault's (headsman_anew_slam.ts): a trench along the way of the blow, stones heaved up either side, others flown and lying about.
//   gouge     his fight's (headsman_fight_fx.gd): a stroke's one straight cut across three or four stones; a leap's, longer, stones up along it.
import { Px } from '../engine/px';
import { h2, noise } from './solid/shapes';

type V = [number, number, number];
type C = [number, number, number];
const COBBLE: C[] = [[17, 20, 44], [22, 31, 60], [29, 44, 76], [40, 62, 96], [56, 82, 114], [78, 104, 130], [112, 134, 148], [164, 176, 168], [236, 234, 204]];
const EARTH: C[] = [[20, 15, 28], [34, 25, 36], [50, 37, 44], [68, 51, 54], [88, 68, 64], [110, 88, 78]];
const GRIT: C[] = [[40, 44, 66], [58, 64, 86], [80, 86, 104], [104, 110, 122], [132, 136, 140], [158, 160, 154]];
const HOT: C[] = [[60, 12, 52], [110, 20, 66], [168, 32, 84], [232, 64, 118], [255, 112, 138], [255, 184, 150]];
const SETS = [COBBLE, EARTH, GRIT, HOT], TOP = [8, 5, 5, 5];
const CS = 0.26, Z = 39.2, TAU = Math.PI * 2, mn = Math.min, mx = Math.max, ab = Math.abs;
const AX = 0.8, AY = -0.38, LL = Math.hypot(AX, AY, 1), LX = -AX / LL, LY = -AY / LL, LZ = 1 / LL;

/** Which stone of the rows a place is of. */
interface Cell { i: number; j: number; x: number; y: number; h: number; gap: number }
function cellAt(x: number, y: number): Cell {
  const X = x / CS, Y = y / CS, J = Math.floor(Y); let f1 = 9, f2 = 9; const c: Cell = { i: 0, j: 0, x: 0, y: 0, h: 0, gap: 0 };
  for (let b = -1; b <= 1; b++) { const j = J + b, off = (j & 1) * 0.5, I = Math.floor(X - off); for (let a = -1; a <= 1; a++) {
    const i = I + a, px = i + off + 0.5 + (h2(i, j, 91) - 0.5) * 0.46, py = j + 0.5 + (h2(i, j, 92) - 0.5) * 0.34, d = mx(ab(X - px) * 0.94, ab(Y - py) * 1.06, (ab(X - px) + ab(Y - py)) * 0.72);
    if (d < f1) { f2 = f1; f1 = d; c.i = i; c.j = j; c.x = px * CS; c.y = py * CS; c.h = h2(i, j, 93); } else if (d < f2) f2 = d;
  } }
  c.gap = f2 - f1; return c;
}

class World {
  near: Float32Array; m: Int8Array; v: Float32Array; at: Float32Array; high = new Map<number, number>();
  constructor(readonly w: number, readonly h: number, readonly ax: number, readonly ay: number) { const n = w * h; this.near = new Float32Array(n).fill(-1e9); this.m = new Int8Array(n).fill(-1); this.v = new Float32Array(n); this.at = new Float32Array(n * 3); }
  key(x: number, y: number): number { return (Math.round(x / 0.03) + 500) * 1000 + Math.round(y / 0.03) + 500; }
  /** One flat piece; `grain`: how rough its stuff is. */
  tri(a: V, b: V, c: V, m: number, base: number, grain = 0): void {
    const s = [a, b, c].map((p) => [(p[0] - p[1]) * 32 + this.ax, (p[0] + p[1]) * 16 - p[2] * Z + this.ay]);
    const D = (s[1][0] - s[0][0]) * (s[2][1] - s[0][1]) - (s[2][0] - s[0][0]) * (s[1][1] - s[0][1]);
    if (ab(D) < 1e-6) return;
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = Math.hypot(n[0], n[1], n[2]) || 1; n = n.map((q) => q / l);
    if (n[0] + n[1] + n[2] * 0.816 < 0) n = n.map((q) => -q);
    const lit = mx(-0.25, n[0] * LX + n[1] * LY + n[2] * LZ), tone = base + (lit - LZ) * 4.6;
    const x0 = mx(0, Math.floor(mn(s[0][0], s[1][0], s[2][0]))), x1 = mn(this.w - 1, Math.ceil(mx(s[0][0], s[1][0], s[2][0]))), y0 = mx(0, Math.floor(mn(s[0][1], s[1][1], s[2][1]))), y1 = mn(this.h - 1, Math.ceil(mx(s[0][1], s[1][1], s[2][1])));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const X = x + 0.5, Y = y + 0.5, k1 = ((X - s[0][0]) * (s[2][1] - s[0][1]) - (s[2][0] - s[0][0]) * (Y - s[0][1])) / D, k2 = ((s[1][0] - s[0][0]) * (Y - s[0][1]) - (X - s[0][0]) * (s[1][1] - s[0][1])) / D, k0 = 1 - k1 - k2;
      if (k0 < -0.001 || k1 < -0.001 || k2 < -0.001) continue;
      const p: V = [0, 1, 2].map((q) => a[q] * k0 + b[q] * k1 + c[q] * k2) as V, e = p[0] + p[1] + p[2] * 0.816, i = y * this.w + x;
      const K = this.key(p[0], p[1]); if ((this.high.get(K) ?? -9) < p[2]) this.high.set(K, p[2]);
      if (e <= this.near[i]) continue;
      this.near[i] = e; this.m[i] = m; this.at[i * 3] = p[0]; this.at[i * 3 + 1] = p[1]; this.at[i * 3 + 2] = p[2];
      this.v[i] = tone + (grain ? (h2(x, y, 7) - 0.5) * grain : 0);
    }
  }
  /** A cobble: `r` its breadth, `tall` its height; leaned by `lean` toward the way `to`, turned by `spin`. `cut`: only the half of it on one side of a line through it. */
  stone(c: V, r: number, tall: number, s: number, lean: number, to: number, spin: number, base: number, cut?: [number, number]): void {
    const N = 7, ring = (R: number, z: number): V[] => Array.from({ length: N }, (_, k) => { const a = (k / N) * TAU + spin, f = R * (0.88 + 0.26 * h2(k, s, 5)); let x = Math.cos(a) * f, y = Math.sin(a) * f * 0.94;
      if (cut) { const d = x * cut[0] + y * cut[1]; if (d < 0) { x -= cut[0] * d; y -= cut[1] * d; } }
      // (leaned: about the level line across its way)
      const ux = Math.cos(to), uy = Math.sin(to), p = x * ux + y * uy, q = -x * uy + y * ux, P = p * Math.cos(lean) + z * Math.sin(lean), W = -p * Math.sin(lean) + z * Math.cos(lean);
      return [c[0] + P * ux - q * uy, c[1] + P * uy + q * ux, c[2] + W]; });
    const A = ring(r * 0.78, tall), B = ring(r, tall * 0.7), C = ring(r * 0.84, -tall * 0.4), mid = A.reduce((o, p) => [o[0] + p[0] / N, o[1] + p[1] / N, o[2] + p[2] / N] as V, [0, 0, 0] as V), under = C.reduce((o, p) => [o[0] + p[0] / N, o[1] + p[1] / N, o[2] + p[2] / N] as V, [0, 0, 0] as V);
    for (let k = 0; k < N; k++) {
      const j = (k + 1) % N, pale = cut && ab((B[k][0] - B[j][0]) * cut[0] + (B[k][1] - B[j][1]) * cut[1]) < 0.012 && ((B[k][0] + B[j][0]) / 2 - c[0]) * cut[0] + ((B[k][1] + B[j][1]) / 2 - c[1]) * cut[1] < r * 0.2 ? 1.5 : 0;
      this.tri(mid, A[k], A[j], 0, base); this.tri(A[k], B[k], B[j], 0, base + pale * 0.7); this.tri(A[k], B[j], A[j], 0, base + pale * 0.7);
      this.tri(B[k], C[k], C[j], 0, base - 0.5 + pale); this.tri(B[k], C[j], B[j], 0, base - 0.5 + pale); this.tri(under, C[k], C[j], 0, base - 1.3);
    }
  }
  /** Painted; `open`: where the ground is broken (elsewhere the yard's own floor lies before whatever is lower than it). */
  paint(open: (x: number, y: number) => boolean): Px {
    const px = new Px(this.w, this.h);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const i = y * this.w + x; if (this.m[i] < 0) continue;
      const p = [this.at[i * 3], this.at[i * 3 + 1], this.at[i * 3 + 2]], m = this.m[i];
      if (p[2] < -0.005) { const a = (x + 0.5 - this.ax) / 32, b = (y + 0.5 - this.ay) / 16; if (!open((a + b) / 2, (b - a) / 2)) continue; }
      let v = this.v[i];
      if (m !== 3) for (let s = 0.05; s < 0.9; s += 0.045) if ((this.high.get(this.key(p[0] - AX * s, p[1] - AY * s)) ?? -9) > p[2] + s + 0.03) { v -= m ? 1.3 : 1.7; break; }
      const c = SETS[m][mx(0, mn(TOP[m], Math.round(v)))], o = i * 4; px.d[o] = c[0]; px.d[o + 1] = c[1]; px.d[o + 2] = c[2]; px.d[o + 3] = 255;
    }
    return px;
  }
}

/** How a blow has broken the ground: `long` and `wide` half the broken ground, `deep` its trench, `tw`, `tl` half the trench; `up` how high the stones are heaved. */
export interface Break { dir: number; long: number; wide: number; tw: number; tl: number; deep: number; up: number; thrown: number; far: number; seed: number }
export const VAULT: Break = { dir: -Math.PI / 4, long: 1.72, wide: 1.3, tw: 0.3, tl: 1.35, deep: 0.34, up: 0.26, thrown: 34, far: 2.35, seed: 3 };
export const leapAt = (dir: number): Break => ({ dir, long: 1.12, wide: 0.52, tw: 0.13, tl: 1.02, deep: 0.24, up: 0.17, thrown: 9, far: 1.35, seed: 11 });
const local = (B: Break, x: number, y: number): [number, number] => { const c = Math.cos(B.dir), s = Math.sin(B.dir); return [x * c + y * s, -x * s + y * c]; };
/** How far out in the broken ground a stone lies: 1 at its edge. */
const out = (B: Break, c: Cell): number => { const [p, d] = local(B, c.x, c.y); return Math.hypot(p / B.long, d / B.wide) + (h2(c.i, c.j, B.seed) - 0.5) * 0.42; };
const trench = (B: Break, p: number, d: number): number => { const k = 1 - (p / B.tl) ** 2; return k <= 0 ? 9 : ab(d + 0.05 * (noise(p * 5, 1, B.seed) - 0.5)) / (B.tw * Math.sqrt(k) * (0.82 + 0.36 * noise(p * 7, 3, B.seed))); };
/** (a stone of the yard in the moon: its fifth and sixth tone) */
const BASE = 6.35;
const toned = (r: number): number => (r > 0.9 ? 1 : r < 0.1 ? -0.9 : (r - 0.5) * 0.7);
/** The thrown stones: whence, whither, how long in the air. */
export const thrown = (B: Break): { from: V; to: V; T: number; up: number; r: number; s: number }[] => Array.from({ length: B.thrown }, (_, i) => {
  const p = (h2(i, 1, B.seed) - 0.5) * 1.6 * B.tl, side = i & 1 ? 1 : -1, c = Math.cos(B.dir), s = Math.sin(B.dir), a = B.dir + side * (Math.PI / 2 + (h2(i, 2, B.seed) - 0.5) * 1.9), f = B.far * (0.36 + 0.64 * Math.sqrt(h2(i, 3, B.seed)));
  return { from: [p * c, p * s, 0], to: [p * c * 0.6 + Math.cos(a) * f, p * s * 0.6 + Math.sin(a) * f, 0], T: 0.34 + 0.36 * h2(i, 4, B.seed), up: (0.9 + 1.7 * h2(i, 5, B.seed)) * mn(1, B.far / 1.9), r: CS * (0.36 + 0.16 * h2(i, 6, B.seed)) * (i % 4 === 3 ? 0.62 : 1), s: i * 7 + B.seed };
});

/** THE BROKEN GROUND, `t` seconds after the blow. */
export function broken(B: Break, t: number, w: number, h: number, ax: number, ay: number): Px {
  const W = new World(w, h, ax, ay), R = mx(B.long, B.wide) * 1.35, ease = (u: number): number => 1 - (1 - mx(0, mn(1, u))) ** 3, heat = mx(0, 1 - t / 0.4);
  const opened = (c: Cell): boolean => out(B, c) < 1, open = (x: number, y: number): boolean => opened(cellAt(x, y));
  // the ground under the stones: grey bedding, and the earth where the axe went down through it, thrown up along the lips
  const G = 0.045, zAt = (x: number, y: number): number => { const [p, d] = local(B, x, y), q = trench(B, p, d), k = ease(t / 0.05); return -0.06 + (noise(x * 9, y * 9, 2) - 0.5) * 0.05 + k * (q < 1 ? -B.deep * (1 - q * q) : B.deep * 0.42 * mx(0, 1 - ab(q - 1.35) / 0.75)); };
  for (let x = -R; x < R; x += G) for (let y = -R; y < R; y += G) {
    if (!open(x + G / 2, y + G / 2)) continue;
    const [p, d] = local(B, x, y), q = trench(B, p, d), P = (a: number, b: number): V => [a, b, zAt(a, b)], a = P(x, y), b = P(x + G, y), c = P(x + G, y + G), e = P(x, y + G);
    const dug = q < 1.75 + (noise(x * 6, y * 6, 5) - 0.5) * 1.1, hot = heat > 0 && q < 0.75 * heat + 0.1, m = hot ? 3 : dug ? 1 : 2, base = hot ? 1.2 + 3.6 * heat * (1 - q) : dug ? 3.4 : 2.9;
    W.tri(a, b, c, m, base, m === 3 ? 0.6 : 1.5); W.tri(a, c, e, m, base, m === 3 ? 0.6 : 1.5);
  }
  // the stones of the rows, heaved, leaned away from the trench, some gone
  const n = Math.ceil(R / CS) + 1;
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
    const c: Cell = { i, j, x: (i + (j & 1) * 0.5 + 0.5 + (h2(i, j, 91) - 0.5) * 0.46) * CS, y: (j + 0.5 + (h2(i, j, 92) - 0.5) * 0.34) * CS, h: h2(i, j, 93), gap: 0 };
    const o = out(B, c); if (o >= 1) continue;
    const [p, d] = local(B, c.x, c.y), q = trench(B, p, d), r1 = h2(i, j, 21), r2 = h2(i, j, 22);
    if (q < 1.05 || (o < 0.8 && r1 < 0.2)) continue;
    const near = mx(0, 1 - o), k = ease((t - 0.01 - o * 0.05) / 0.07) * (1 - 0.35 * ease((t - 0.1) / 0.25)), lift = B.up * (0.12 + 1.5 * near) * (0.5 + r2) * k, side = d > 0 ? 1 : -1, away = B.dir + (side * Math.PI) / 2 + (r2 - 0.5) * 1.3;
    const push = (0.03 + 0.2 * near) * k * (B.up / 0.26);
    W.stone([c.x + Math.cos(away) * push, c.y + Math.sin(away) * push, lift - 0.02], CS * 0.55, 0.085, i * 31 + j, -(0.1 + 0.95 * near * (0.4 + r1)) * k, away, r2 * TAU, BASE + toned(c.h) * 1.2, r1 > 0.8 ? [Math.cos(r2 * 9), Math.sin(r2 * 9)] : undefined);
  }
  for (const s of thrown(B)) if (t >= s.T) lying(W, s.to, s.r, s.s);
  return W.paint(open);
}
/** A stone that has come down where it lies, a crumb of earth or two by it. */
function lying(W: World, at: V, r: number, s: number): void {
  W.stone([at[0], at[1], 0.03], r, 0.08, s, (h2(s, 1) - 0.5) * 1.5, h2(s, 2) * TAU, h2(s, 3) * TAU, BASE + toned(h2(s, 4)), s % 5 === 0 ? [0.6, 0.8] : undefined);
  if (h2(s, 5) < 0.5) W.stone([at[0] + 0.16 * (h2(s, 6) - 0.3), at[1] + 0.2 * (h2(s, 7) - 0.5), 0.01], 0.04, 0.04, s + 3, 0.2, 0, 1, 3.4);
}
/** WHAT FLIES, `t` seconds after it: the same stones on their way, crumbs of earth with them. */
export function flying(B: Break, t: number, w: number, h: number, ax: number, ay: number): Px {
  const W = new World(w, h, ax, ay);
  for (const s of thrown(B)) {
    const k = t / s.T; if (k >= 1) continue;
    const at: V = [s.from[0] + (s.to[0] - s.from[0]) * k, s.from[1] + (s.to[1] - s.from[1]) * k, s.up * 4 * k * (1 - k) + 0.05];
    W.stone(at, s.r, 0.12, s.s, t * (8 + 9 * h2(s.s, 8)) + s.s, h2(s.s, 2) * TAU, h2(s.s, 3) * TAU, BASE + 0.1 + toned(h2(s.s, 4)));
    for (let q = 0; q < 2; q++) { const z = at[2] * (0.5 + 0.3 * q) + 0.05, e = 0.7 + 0.2 * q; const m: V = [at[0] * e + 0.1 * (h2(s.s, q, 9) - 0.5), at[1] * e + 0.1 * (h2(s.s, q, 10) - 0.5), z]; W.tri([m[0], m[1], m[2] + 0.05], [m[0] + 0.05, m[1] - 0.02, m[2]], [m[0] - 0.03, m[1] + 0.05, m[2]], 1, 4.6); }
  }
  return W.paint(() => false);
}
/** ONE STRAIGHT CUT across three or four stones, `half` its half length: a deep dark slit, the wall of it the moon reaches lit, pale and broken along both its lips; a
 *  few chips beside it. Nothing runs off from it to the sides. */
export function gouge(dir: number, half: number, w: number, h: number, ax: number, ay: number): Px {
  const W = new World(w, h, ax, ay), c = Math.cos(dir), s = Math.sin(dir), px = new Px(w, h);
  // (the floor lies foreshortened: a slit that runs toward the eye would look half as long and twice as wide: `thin` evens it out)
  const thin = Math.pow(Math.hypot((c - s) * 32, (c + s) * 16) / 45.25, 0.85);
  half *= Math.min(1.4, Math.pow(1 / thin, 0.6));
  for (let i = 0; i < 7; i++) { const p = (h2(i, 1, 61) - 0.5) * 1.8 * half, d = (i & 1 ? 1 : -1) * (0.17 + 0.2 * h2(i, 2, 61)), r = 0.03 + 0.032 * h2(i, 3, 61); W.stone([p * c - d * s, p * s + d * c, 0.012], r, 0.055, i + 70, 0.6 * (h2(i, 4, 61) - 0.5), i, i, 7); }
  // (which lip the light falls on: the one across the slit from the moon)
  const sun = LX * -s + LY * c > 0 ? -1 : 1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const a = (x + 0.5 - ax) / 32, b = (y + 0.5 - ay) / 16, X = (a + b) / 2, Y = (b - a) / 2, p = X * c + Y * s, d = -X * s + Y * c, u = p / half;
    if (ab(u) >= 1 || ab(d) > 0.3) continue;
    // (in bites of a stone's edge at a time, each side its own; deepest a third of the way along)
    const e = d > 0 ? 1 : -1, bite = Math.floor(p / 0.075 + e * 0.3), g = thin * (0.08 * Math.sqrt(1 - u * u) * (1 - 0.25 * u) + (h2(bite, e + 3, 62) - 0.5) * 0.026), lip = h2(bite, e + 3, 63) < 0.16 ? 0 : (0.5 + 0.5 * thin) * (0.022 + 0.05 * h2(bite, e + 3, 64)) * Math.sqrt(1 - u * u), q = ab(d);
    let k: C | null = null;
    if (q < g) k = e === sun && q > g * 0.5 ? COBBLE[3] : q < g * 0.3 ? EARTH[0] : q < g * 0.7 ? EARTH[1] : EARTH[2];
    else if (q < g + lip) k = COBBLE[h2(bite, e + 3, 65) < 0.35 ? 8 : 7];
    if (k) { const o = (y * w + x) * 4; px.d[o] = k[0]; px.d[o + 1] = k[1]; px.d[o + 2] = k[2]; px.d[o + 3] = 255; }
  }
  const chips = W.paint(() => false);
  for (let i = 0; i < px.d.length; i += 4) if (chips.d[i + 3]) for (let q = 0; q < 4; q++) px.d[i + q] = chips.d[i + q];
  return px;
}
/** One loose cobble as it turns in the air (`k` of 8). */
export function loose(k: number, r: number, w: number, h: number, ax: number, ay: number): Px { const W = new World(w, h, ax, ay); W.stone([0, 0, 0], r, 0.12, 5, (k / 8) * TAU, 0.7, 0.4, BASE + 0.2); return W.paint(() => false); }
/** THE ENEMY'S LIGHT IN THE JOINTS of the ground he will strike, `k` from 0 to 1: from its edge in to the line of the blade. */
export function joints(B: Break, k: number, w: number, h: number, ax: number, ay: number): Px {
  const px = new Px(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const a = (x + 0.5 - ax) / 32, b = (y + 0.5 - ay) / 16, X = (a + b) / 2, Y = (b - a) / 2, c = cellAt(X, Y), o = out(B, c);
    if (o >= 1) continue;
    const [p, d] = local(B, X, Y), q = trench(B, p, d), on = mn(1, mx(0, k * 2.2 - (1 - o) * 1.1)), rim = o > 0.84;
    let t = -1;
    if (q < 0.34 && k > 0.25) t = k > 0.7 ? 5 : 3; else if (c.gap < 0.1 && on > 0 && (rim || h2(c.i, c.j, 77) < 0.25 + 0.5 * on)) t = rim ? (k > 0.6 ? 4 : 3) : on > 0.7 ? 2 : 1;
    if (t >= 0) { const q4 = (y * w + x) * 4, z = HOT[t]; px.d[q4] = z[0]; px.d[q4 + 1] = z[1]; px.d[q4 + 2] = z[2]; px.d[q4 + 3] = 255; }
  }
  return px;
}
