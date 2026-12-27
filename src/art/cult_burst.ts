// THE CULTISTS' FIRE UNDER THE GROUND (godot/scripts/cult_burst.gd), painted from nothing but what happens: the floor under him is the circle. Fire is pressed into the
// ground and dragged up again: a patch of it grows hot from below, its joints first; smoke is squeezed out of them; its stones darken, redden, stir and are lifted, the
// whole patch a lid on a boiling pot; and it BURSTS: the stones fly, a low heavy ball of fire rolls up and out and is black smoke in half a second, grit and embers rain,
// a scorched dent goes cold. Nothing is drawn ON the ground: no line, no sign. `cold`: he falls while he pulls: it sinks back and goes dark.
//   A dot is a dot of the screen (a tile 64 by 32). `K`: how large (1: 1.4 tiles round). Two grounds: SLABS (paving, planks, flags) and CLODS (sand, earth, turf, scree);
//   the ground's own seven tones are each floor's (small_trolls' slam_<floor>-pal: src/art/troll_slam.ts STONES), so that what flies is what lay there.
import { STONES } from './troll_slam';

const hx = (s: string, a = 255): number[] => [parseInt(s.slice(-6, -4), 16), parseInt(s.slice(-4, -2), 16), parseInt(s.slice(-2), 16), a];
/** Numbers: 1 to 7 the ground's own (dark to light); its stones scorched; the glow under it and the fire; the smoke; the scorch on what stays. */
const G = 1, SCORCH = 8, RED = 12, HOT = 16, SMOKE = 24, DARK = 30, LAIN = 33;
const FIXED: [number, number[][]][] = [
  [SCORCH, ['150e18', '231820', '35242a', '4c3434'].map((c) => hx(c))],
  [RED, ['3a1220', '64182a', '962a30', 'c44838'].map((c) => hx(c))],
  // (its fire: raw flesh, ember, rose, orange, gold; nothing white)
  [HOT, ['4a0c26', '7e1430', 'b8243c', 'ea4546', 'ff7448', 'ffa24c', 'ffca66', 'ffe59a'].map((c) => hx(c))],
  [SMOKE, ['120c16', '1d1420', '2c202e', '40303e', '594650', '776268'].map((c) => hx(c))],
  [DARK, [hx('120814', 95), hx('120814', 150), hx('0e0610', 205)]],
  [LAIN, [hx('2c202e', 120), hx('40303e', 105), hx('594650', 90)]],
];
export const BURST_INKS: Record<string, number[][]> = Object.fromEntries(Object.entries(STONES).map(([n, r]) => {
  const o = Array.from({ length: 256 }, () => [0, 0, 0, 0]);
  const seven = r.slice(0, 7);
  while (seven.length < 7) seven.push(seven[seven.length - 1]);
  seven.forEach((c, i) => { o[G + i] = hx(c); });
  for (const [at, l] of FIXED) l.forEach((c, i) => { o[at + i] = c; });
  return [n, o];
}));

const fl = Math.floor, mn = Math.min, mx = Math.max, TAU = Math.PI * 2;
const cl = (v: number, a = 0, b = 1): number => mx(a, mn(b, v));
const sm = (v: number): number => { const q = cl(v); return q * q * (3 - 2 * q); };
const h3 = (a: number, b = 0, c = 0): number => { const q = Math.sin(a * 127.1 + b * 311.7 + c * 74.7 + 5.3) * 43758.5453; return q - fl(q); };
function noise(x: number, y: number, k: number): number {
  const i = fl(x), j = fl(y), u = sm(x - i), v = sm(y - j), a = h3(i, j, k), b = h3(i + 1, j, k), c = h3(i, j + 1, k), d = h3(i + 1, j + 1, k);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const two = (x: number, y: number, k: number): number => 0.65 * noise(x, y, k) + 0.35 * noise(x * 2.3 + 7, y * 2.3, k + 1);
export interface Pic { w: number; h: number; ox: number; oy: number; d: Uint8Array }
class Dots implements Pic {
  d: Uint8Array;
  constructor(readonly w: number, readonly h: number, readonly ox: number, readonly oy: number) { this.d = new Uint8Array(w * h); }
  put(x: number, y: number, c: number): void { const i = fl(x + this.ox), j = fl(y + this.oy); if (i >= 0 && j >= 0 && i < this.w && j < this.h) this.d[j * this.w + i] = c; }
  at(x: number, y: number): number { const i = fl(x + this.ox), j = fl(y + this.oy); return i >= 0 && j >= 0 && i < this.w && j < this.h ? this.d[j * this.w + i] : 0; }
}
/** (over the floor, dots across; up the screen half as many) */
const R0 = 1.4 * Math.SQRT2 * 32;

// --- the patch ---
type Stone = { x: number; y: number; lift: number; late: number; tx: number; ty: number; n: number };
type Ground = { stones: Stone[]; cell: Int16Array; gap: Float32Array; W: number; H: number };
const grounds = new Map<string, Ground>();
/** The patch cut in its pieces: whose each dot is, and how far from its edge. Slabs: rows of flags with joints that run on, some broken; clods: lumps of all sizes. */
function ground(slab: boolean, K: number): Ground {
  const key = `${slab} ${K}`, had = grounds.get(key);
  if (had) return had;
  const R = R0 * K, W = Math.ceil(R * 2 + 24), H = Math.ceil(R + 16), stones: Stone[] = [], cell = new Int16Array(W * H).fill(-1), gap = new Float32Array(W * H);
  const inR = (x: number, y: number): number => { const a = Math.atan2(y, x); return R * (0.93 + 0.13 * (noise(Math.cos(a) * 2.6 + 5, Math.sin(a) * 2.6 + 5, 3) - 0.5) * 2); };
  if (slab) {
    // (along the tiles' own two ways: u to the lower right, v to the lower left)
    const s = 21.5;
    for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) {
      const u = (i + (j & 1) * 0.5 + 0.16 * (h3(i, j) - 0.5)) * s * 1.18, v = (j + 0.12 * (h3(i, j, 2) - 0.5)) * s, x = (u - v) * 0.7071, y = (u + v) * 0.7071;
      if (Math.hypot(x, y) < R * 1.02) stones.push({ x, y, lift: 0, late: 0, tx: 0, ty: 0, n: 0 });
    }
  } else for (let i = 0; i < 400 && stones.length < 46 * K * K; i++) {
    const a = h3(i, 1) * TAU, r = R * Math.sqrt(h3(i, 2)), x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (stones.every((q) => Math.hypot(q.x - x, q.y - y) > 7 + 17 * h3(i, 3) ** 1.5)) stones.push({ x, y, lift: 0, late: 0, tx: 0, ty: 0, n: 0 });
  }
  stones.forEach((q, i) => { const r = Math.hypot(q.x, q.y) / R; q.late = 0.42 * r + 0.24 * h3(i, 5); q.lift = (6.5 * (1 - r * r) + 3.2 * h3(i, 6)) * Math.sqrt(K); q.tx = (q.x / R) * 0.16 + 0.22 * (h3(i, 7) - 0.5); q.ty = (q.y / R) * 0.16 + 0.22 * (h3(i, 8) - 0.5); q.n = i; });
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = i - W / 2 + 0.5, y = (j - H / 2 + 0.5) * 2;
    if (Math.hypot(x, y) > inR(x, y)) continue;
    let a = 1e9, b = 1e9, who = -1;
    const wx = x + (two(x / 9, y / 9, 12) - 0.5) * (slab ? 2.4 : 6), wy = y + (two(x / 9 + 30, y / 9, 13) - 0.5) * (slab ? 2.4 : 6);
    stones.forEach((q, n) => {
      const dx = wx - q.x, dy = wy - q.y, d = slab ? mx(Math.abs((dx + dy) * 0.7071) / 1.18, Math.abs((dy - dx) * 0.7071)) : Math.hypot(dx, dy);
      if (d < a) { b = a; a = d; who = n; } else if (d < b) b = d;
    });
    cell[j * W + i] = who; gap[j * W + i] = (b - a) * (slab ? 0.9 : 0.85);
  }
  const g = { stones, cell, gap, W, H };
  grounds.set(key, g);
  return g;
}
export const UNDER_N = 18;
/** THE GROUND GROWS HOT, `f` of UNDER_N pictures. `out` (0 to 1): it goes cold again, the fire let go of. */
export function under(slab: boolean, f: number, K = 1, out = 0): Pic {
  const g = ground(slab, K), u = (f + 1) / UNDER_N, R = R0 * K, hot = 1 - out, up = sm((u - 0.42) / 0.55) * (1 - sm(out * 1.4)), pad = 26, o = new Dots(g.W, g.H + pad, g.W / 2, g.H / 2 + pad);
  // (its joints: first a few near the middle, then all of it to its edge by six tenths of the time)
  const reach = (0.28 + 0.8 * sm(u / 0.55)) * R, beat = 0.5 + 0.5 * Math.sin(f * 2.4), seat = (i: number, j: number): [number, number] => [i - g.W / 2 + 0.5, (j - g.H / 2 + 0.5) * 2];
  const K1 = g.stones.map((q) => cl((up * 1.3 - q.late) / 0.6));
  for (let j = 0; j < g.H; j++) for (let i = 0; i < g.W; i++) {
    const n = g.cell[j * g.W + i];
    if (n < 0) continue;
    const [x, y] = seat(i, j), r = Math.hypot(x, y), here = cl((reach - r) / 9 + (two(x / 8, y / 8, 21) - 0.5) * 1.6), w = g.gap[j * g.W + i];
    if (here <= 0) continue;
    // (what is seen between and under the stones: the fire below, hottest in the middle)
    const wide = 1.0 + 1.5 * here * sm(u / 0.5) + 1.6 * up;
    if (w < wide || K1[n] > 0.02) {
      const t = (0.42 + 0.62 * u) * (1.12 - 0.42 * r / R) * here * hot + (two(x / 6, y / 6 + f * 0.35, 22) - 0.5) * 0.4 + 0.06 * beat;
      o.put(x, y / 2, t < 0.2 ? DARK + 2 : HOT + mn(6, fl((t - 0.12) * 7.4)));
    } else {
      // (the stone over it: soot creeping in from its joints, the heat after it)
      const soot = cl((u - 0.12) * 1.7) * here, e = w + (two(x / 5, y / 5, 23) - 0.5) * 5;
      if (e < 3 + 5 * soot) o.put(x, y / 2, u > 0.3 && hot > 0.5 && e < 2.2 + 3.4 * (u - 0.3) ? RED + (e < 2.4 ? 2 : 1) : DARK + (e < 2.4 + 2 * soot ? 2 : 1));
      else if (soot > 0.35) o.put(x, y / 2, DARK + (two(x / 8, y / 8, 24) < soot * 0.5 ? 1 : 0));
    }
  }
  // THE STONES LIFT, those behind first; each tips its own way off the middle
  if (up > 0.02) for (const q of [...g.stones].sort((a, b) => a.y - b.y)) {
    const k = K1[q.n] * (0.45 + 0.55 * up);
    if (K1[q.n] <= 0.02) continue;
    const jolt = u > 0.6 && out === 0 ? (h3(q.n, f) - 0.35) * 2.6 * (u - 0.5) : 0, z0 = q.lift * k + jolt;
    for (const tops of [false, true]) for (let j = 0; j < g.H; j++) for (let i = 0; i < g.W; i++) {
      const e = g.gap[j * g.W + i];
      if (g.cell[j * g.W + i] !== q.n || e < 1.3 + 0.9 * k) continue;
      const [x, y] = seat(i, j), dx = x - q.x, dy = y - q.y, z = Math.round(mx(0, z0 + (dx * q.tx + dy * q.ty) * k * 1.5));
      // (its side, lit from below; its top the ground's own, sooted, red where it is hottest)
      if (!tops) { for (let v = 0; v < z; v++) o.put(x, y / 2 - v, v < 2 && hot > 0.4 ? HOT + 2 + (v < 1 ? 1 : 0) : SCORCH + (v > z - 1.5 ? 1 : 0)); continue; }
      const red = (1 - Math.hypot(x, y) / R) * 0.55 + 0.95 * (u - 0.74) + (two(x / 6, y / 6, 25 + q.n) - 0.5) * 0.75 - out, face = -(q.tx * 0.62 + q.ty * 0.78) * 5;
      const l = e < 3.4 && dx * -0.62 + dy * -0.78 > 3 ? 5 : cl(Math.round(3 + face + (two(x / 5, y / 5, 26) - 0.5) * 2.4), 1, 5);
      const c = red > 0.6 ? RED + 3 : red > 0.45 ? RED + 2 : red > 0.33 ? RED + 1 : two(x / 7, y / 7, 27) < 0.35 + 0.4 * (u - 0.4) ? SCORCH + cl(l - 1, 1, 3) : G + mx(1, l - (u > 0.55 ? 2 : 1));
      o.put(x, y / 2 - z, c); o.put(x, y / 2 - z + 1, c);
    }
  }
  return o;
}
export const WISP_N = 18;
/** SMOKE SQUEEZED OUT OF THE JOINTS: thin hard jets, thicker as it nears, leaning off the middle; torn at their heads. (Stands; over the stones, never over a man's knee.) */
export function wisps(f: number, K = 1): Pic {
  const R = R0 * K, o = new Dots(Math.ceil(R * 2 + 40), Math.ceil(R + 64), Math.ceil(R + 20), Math.ceil(R / 2 + 44)), u = f / WISP_N;
  for (let i = 0; i < 11 * K; i++) {
    const from = 0.1 + 0.55 * h3(i, 31), a = i * 2.4 + h3(i, 32), r = R * (0.15 + 0.75 * h3(i, 33)), x0 = Math.cos(a) * r, y0 = Math.sin(a) * r * 0.5, k = cl((u - from) / 0.16), tall = (9 + 15 * h3(i, 34)) * k * (0.6 + 0.7 * u);
    for (let z = 0; z < tall; z++) {
      const q = z / tall, half = 0.7 + 2.9 * q * (1 - 0.5 * q) + 0.8 * u, mid = x0 + Math.cos(a) * z * 0.22 + Math.sin(z * 0.45 - f * 1.3 + i) * 1.5 * q + z * 0.13;
      for (let v = -half; v <= half; v++) { if (noise((mid + v) / 3, (y0 - z) / 4 + f * 0.7, 35 + i) < 0.1 + 0.42 * q) continue; o.put(mid + v, y0 - z, SMOKE + (v < -half * 0.2 ? 4 : v < half * 0.4 ? 3 : 2) + (q < 0.2 ? -2 : 0)); }
    }
  }
  return o;
}

// --- the burst ---
export const BURST_FPS = 20, BURST_N = 20;
type Lump = { x: number; y: number; z: number; r: number };
/** The ball: lumps that roll out and up from the middle, heavy, broader than high. */
function lumps(t: number, K: number): Lump[] {
  const o: Lump[] = [], out = 1 - Math.exp(-t * 11), rise = 1 - Math.exp(-t * 6);
  o.push({ x: 0, y: 0, z: 12 + 25 * rise, r: 22 * (0.6 + 0.5 * out) });
  for (let i = 0; i < 11; i++) { const a = i * 0.571 + 0.5 * h3(i, 51), d = (12 + 30 * h3(i, 52)) * (0.45 + 0.6 * out); o.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, z: 7 + (6 + 18 * h3(i, 53)) * rise, r: (12.5 + 8 * h3(i, 54)) * (0.55 + 0.52 * out) }); }
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.6 * h3(i, 55), d = 13 * out; o.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, z: 12 + 36 * rise + 7 * h3(i, 56), r: (10 + 6 * h3(i, 57)) * (0.4 + 0.65 * out) }); }
  return o.map((q) => ({ x: q.x * K, y: q.y * K, z: q.z * K, r: q.r * K }));
}
function ball(o: Dots, f: number, K: number): void {
  const t = (f + 0.6) / BURST_FPS, L = lumps(t, K), age = cl((t - 0.05) / 0.42), torn = cl((t - 0.38) / 0.5), W = o.w, H = o.h;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const X = i - o.ox + 0.5, Y = j - o.oy + 0.5;
    let best = -1e9, nx = 0, ny = 0, zz = 0;
    // (every lump's skin is broken: its edge pushed in and out by folds that roll up over it)
    const fold = two(X / (9 * K), Y / (8 * K) + t * 5, 60) - 0.5, fine = noise(X / (3.4 * K), Y / (3 * K) + t * 7, 63) - 0.5;
    for (const q of L) {
      const cy = q.y * 0.5 - q.z, dx = X - q.x, dy = (Y - cy) * 1.12, r = q.r * (1 + 0.8 * fold + 0.3 * fine), d2 = dx * dx + dy * dy;
      if (d2 >= r * r) continue;
      const s = Math.sqrt(r * r - d2) + q.y * 0.6;
      if (s > best) { best = s; nx = dx / r; ny = dy / r; zz = q.z - dy; }
    }
    if (best < -1e8) continue;
    const thin = two(X / (8 * K) + t * 2, Y / (7 * K) + t * 3, 66);
    if (thin < torn * 0.95 - 0.02) continue;
    // (hot low and in its folds, its skin black first where it is highest; the light of it from below, the place's from the upper left)
    const heat = 1.22 - 1.5 * age + (0.5 - zz / (120 * K)) * 0.5 + fold * -1.0 + fine * 0.35 - 0.22 * Math.hypot(nx, ny), lit = -nx * 0.6 - ny * 0.75 + fine * 0.7;
    if (heat > 0.24) o.put(X, Y, HOT + mn(7, mx(0, fl((heat - 0.16) * 7.2))));
    else if (heat > 0.13 && ny > -0.2) o.put(X, Y, HOT + (heat > 0.18 ? 2 : 1));
    else o.put(X, Y, SMOKE + cl(fl(1.3 + lit * 2.5 + age * 0.9), 0, 5));
  }
}
/** The stones it throws: broken pieces of that ground, turning, falling, lying a moment. */
function flung(o: Dots, slab: boolean, f: number, K: number, near: boolean): void {
  const t = (f + 0.5) / BURST_FPS, N = Math.round(17 * K);
  for (let i = 0; i < N; i++) {
    const a = (i / N) * TAU + 0.6 * h3(i, 71), y1 = Math.sin(a);
    if (y1 > 0.05 !== near) continue;
    const v = (52 + 88 * h3(i, 72)) * K, up = (150 + 130 * h3(i, 73)) * Math.sqrt(K), g = 620, land = (2 * up) / g, q = mn(t, land), z = mx(0, 5 + up * q - 0.5 * g * q * q) * (t < land ? 1 : 0), d = 20 * K + v * q, x = Math.cos(a) * d, y = y1 * d * 0.5;
    const r = (slab ? 3.2 + 4.6 * h3(i, 74) ** 1.3 : 2.4 + 4 * h3(i, 74) ** 1.6) * (0.8 + 0.2 * K), w = (t < land ? t : land) * (9 + 9 * h3(i, 75)) + i, flat = t < land ? 0.45 + 0.55 * Math.abs(Math.cos(w)) : 0.5, sides = slab ? 4 : 6;
    if (t > land + 0.35 + 0.4 * h3(i, 76)) continue;
    // (its shade under it)
    if (z > 5) for (let k = -r * 0.7; k <= r * 0.7; k++) if (!o.at(x + k, y)) o.put(x + k, y, DARK);
    const pts = Array.from({ length: sides }, (_, k) => { const b = w * 0.6 + (k / sides) * TAU, e = r * (0.78 + 0.4 * h3(i, k, 77)); return [Math.cos(b) * e, Math.sin(b) * e * flat] as const; });
    for (let j = -fl(r + 3); j <= r + 4; j++) for (let k = -fl(r + 2); k <= r + 2; k++) {
      const in_ = (c: number, e: number): boolean => pts.every((p, n) => { const m = pts[(n + 1) % sides]; return (m[0] - p[0]) * (e - p[1]) - (m[1] - p[1]) * (c - p[0]) >= 0; });
      const top = in_(k, j), side = !top && (in_(k, j - 1) || in_(k, j - 2) || (r > 5 && in_(k, j - 3)));
      if (!top && !side) continue;
      const hot = t < 0.3 && h3(i, 78) > 0.35;
      o.put(x + k, y - z + j, top ? (h3(i, 79) > 0.55 ? SCORCH + 2 + (k + j < -r * 0.4 ? 1 : 0) : G + cl(Math.round(3.4 + (-k - j) / r + 1.4 * Math.sin(w)), 2, 6)) : hot ? HOT + 3 : SCORCH + 1);
    }
  }
  // (grit, and embers that go out as they fall)
  for (let i = 0; i < 34 * K; i++) {
    const a = h3(i, 81) * TAU, y1 = Math.sin(a);
    if (y1 > 0 !== near) continue;
    const v = (40 + 130 * h3(i, 82)) * K, up = (110 + 190 * h3(i, 83)) * Math.sqrt(K), z = 6 + up * t - 260 * t * t, d = 14 * K + v * t * (1 - 0.35 * t), x = Math.cos(a) * d, y = y1 * d * 0.5;
    if (z < 0) continue;
    const ember = i % 3 === 0, c = ember ? HOT + mx(1, 6 - fl(t * 9)) : i % 3 === 1 ? G + 3 : SCORCH + 2;
    o.put(x, y - z, c); if (i % 2) o.put(x + 1, y - z, c); if (i % 4 === 1) { o.put(x, y - z + 1, ember ? HOT + 2 : SCORCH + 1); o.put(x + 1, y - z + 1, ember ? HOT + 2 : SCORCH + 1); }
  }
}
export function burst(slab: boolean, f: number, K = 1): Pic {
  const o = new Dots(Math.ceil(330 * K), Math.ceil(250 * K), Math.ceil(165 * K), Math.ceil(165 * K));
  flung(o, slab, f, K, false);
  ball(o, f, K);
  flung(o, slab, f, K, true);
  return o;
}
export const DENT_N = 10;
/** WHAT IS LEFT: a dent in that ground, its near lip in the light, its stones fallen in, black; a few cracks in it still hot, and then not. */
export function dent(slab: boolean, f: number, K = 1): Pic {
  const g = ground(slab, K), R = R0 * K, heat = 1 - f / (DENT_N - 2), o = new Dots(g.W, g.H + 8, g.W / 2, g.H / 2 + 4);
  for (let j = 0; j < g.H; j++) for (let i = 0; i < g.W; i++) {
    const n = g.cell[j * g.W + i];
    if (n < 0) continue;
    const x = i - g.W / 2 + 0.5, y = (j - g.H / 2 + 0.5) * 2, w = g.gap[j * g.W + i], r = Math.hypot(x, y) / R + (two(x / 11, y / 11, 91) - 0.5) * 0.34, q = g.stones[n], lit = (x * 0.62 + y * 0.78) / R;
    if (r > 0.96) { if (two(x / 7, y / 7, 92) < 0.5) o.put(x, y / 2, DARK); continue; }
    const rs = Math.hypot(q.x, q.y) / R + 0.14 * (h3(n, 97) - 0.5), ls = (q.x * 0.62 + q.y * 0.78) / R;
    if (rs > 0.72) {
      // (its lip: what lay there is cracked off and stands a little; the side that looks to the light is light)
      if (w < 1.6) o.put(x, y / 2, DARK + 2); else o.put(x, y / 2, ls > 0.4 ? (h3(n, 98) > 0.45 ? G + (w < 3.4 ? 3 : 2) : DARK + 1) : ls < -0.35 ? DARK + 2 : DARK + 1);
      continue;
    }
    const hot = heat * (1.05 - 0.9 * r) + (two(x / 8, y / 8, 95) - 0.5) * 0.5;
    if (w < 1.9) o.put(x, y / 2, hot > 0.18 ? HOT + mn(5, fl(hot * 7)) : SMOKE);
    else o.put(x, y / 2, SCORCH + cl(Math.round(1.1 + (q.tx + q.ty) * -4 + lit * 0.9 + (two(x / 5, y / 5, 96) - 0.5) * 2.2), 0, 3));
  }
  return o;
}

/** All of it, by name: [how many a second, its pictures]. `K` 1: the cultist's; the Flame's own size, on the temple's flags only. */
export function lists(K = 1): Record<string, Pic[]> {
  const o: Record<string, Pic[]> = {}, N = (n: number, of: (i: number) => Pic): Pic[] => Array.from({ length: n }, (_, i) => of(i));
  for (const [t, slab] of (K === 1 ? [['s', true], ['c', false]] : [['s', true]]) as [string, boolean][]) {
    o[`under_${t}`] = N(UNDER_N, (i) => under(slab, i, K)); o[`cold_${t}`] = N(5, (i) => under(slab, 11 - i, K, (i + 1) / 5));
    o[`burst_${t}`] = N(BURST_N, (i) => burst(slab, i, K)); o[`dent_${t}`] = N(DENT_N, (i) => dent(slab, i, K));
  }
  o.wisps = N(WISP_N, (i) => wisps(i, K));
  return o;
}
