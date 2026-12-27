// THE CANYON SCORPION'S VENOM (floor 8; godot/scripts/act1/mountain_two.gd `mark`, "scorpion:glob"), painted dot by dot: a spat lump drawn out as it flies,
// the low crown it bursts in, the pool that runs out in uneven tongues and eats the ground, what is left of it. WET: a bright broken edge where the evening
// falls on it, dark and deep behind that, a hot gold heart that runs out into the tongues, slow bubbles; the sand round it dark where it soaks in. The enemy's
// pink is one dot at its rim. Its reach (1.4 tiles), its times and its harm are the game's (act1/scorpion.gd); a dot here is a dot of the screen (a tile 64 by 32).
import type { Clip, Entry, Shown } from './mountain_solid';

const hex = (s: string, a = 255): Entry => [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16), a] as unknown as Entry;
/** Its own list of colours: [name, how many]. */
const INK: [string, Entry[]][] = [
  ['none', [hex('000000', 0)]],
  ['pink', [hex('ff4f8a', 240)]],
  // (the liquid: bottle green, a sick yellow-green)
  ['wet', ['1c2f22', '2a4222', '3d5820', '576f1e', '7a8b20', 'a3a828', 'cdc63e'].map((c) => hex(c))],
  ['gold', ['7d6a16', 'b48a1c', 'e6b22c', 'ffd95e', 'fff2b4'].map((c) => hex(c))],
  // (the evening on its edge, rose gold)
  ['sky', ['a88a4a', 'e2bd78', 'fff0cc'].map((c) => hex(c))],
  // (the sand it soaks into, darker the nearer; what it leaves)
  ['soak', [hex('2a1430', 80), hex('2a1430', 130), hex('24122a', 175)]],
  ['stain', [hex('2c1c26', 120), hex('241a20', 175), hex('1a1618', 205), hex('4a4a22', 190)]],
  ['steam', [hex('a8ac84', 70), hex('c4c69a', 105), hex('dedcb4', 140)]],
];
const AT: Record<string, number> = {};
export const VENOM_INK: Entry[] = [];
for (const [n, c] of INK) { AT[n] = VENOM_INK.length; VENOM_INK.push(...c); }

const fl = Math.floor, mn = Math.min, mx = Math.max;
const cl = (v: number, a = 0, b = 1): number => mx(a, mn(b, v));
const h3 = (a: number, b = 0, c = 0): number => { const q = Math.sin(a * 127.1 + b * 311.7 + c * 74.7 + 3.1) * 43758.5453; return q - fl(q); };
const ease = (v: number): number => v * v * (3 - 2 * v);
function noise(x: number, y: number, k: number): number {
  const i = fl(x), j = fl(y), u = ease(x - i), v = ease(y - j), a = h3(i, j, k), b = h3(i + 1, j, k), c = h3(i, j + 1, k), d = h3(i + 1, j + 1, k);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
class Dots {
  d: Uint8Array;
  constructor(readonly w: number, readonly h: number, readonly ox: number, readonly oy: number) { this.d = new Uint8Array(w * h); }
  put(x: number, y: number, c: number): void { const i = fl(x) + this.ox, j = fl(y) + this.oy; if (i >= 0 && j >= 0 && i < this.w && j < this.h) this.d[j * this.w + i] = c; }
  get(x: number, y: number): number { const i = fl(x) + this.ox, j = fl(y) + this.oy; return i >= 0 && j >= 0 && i < this.w && j < this.h ? this.d[j * this.w + i] : 0; }
  // (a drop: longer the way it goes, its light on the upper left)
  drop(x: number, y: number, vx: number, vy: number, r: number, tone = 4): void {
    const v = Math.hypot(vx, vy) || 1, ux = vx / v, uy = vy / v, long = r * (1 + mn(1.3, v * 0.012));
    for (let j = -fl(long + 1); j <= long + 1; j++) for (let i = -fl(long + 1); i <= long + 1; i++) {
      const a = i * ux + j * uy, b = -i * uy + j * ux, k = a < 0 ? 1 + a / (long * 1.25) : 1, wide = r * 0.8 * Math.sqrt(mx(0, k)) * (a > 0 ? Math.sqrt(mx(0, 1 - (a / r) ** 2)) : 1);
      if (Math.abs(b) > wide || a > r) continue;
      const lit = (-i - j) / (r + 0.5);
      this.put(x + i, y + j, lit > 0.75 && r > 1.4 ? AT.sky + 2 : AT.wet + cl(tone + (lit > 0.1 ? 1 : lit < -0.6 ? -2 : 0), 0, 6));
    }
  }
  shown(): Shown { return { w: this.w, h: this.h, x: -this.ox, y: -this.oy, d: this.d, shines: [] } as unknown as Shown; }
}

// --- the pool ---
/** (dots over the floor from its middle to 1.4 tiles: across the screen; up it half as many) */
const R = 1.4 * Math.SQRT2 * 32;
const SHAPES = 4;
type Ball = { x: number; y: number; r: number; late: number };
/** A shape: great lumps that lie into one another, off the middle, and tongues that run from them, bent, no two as long, swollen where they stop. */
function laid(s: number): Ball[] {
  const o: Ball[] = [], n = 7 + (s % 2), turn = h3(s, 1) * 6.283;
  for (let i = 0; i < 6; i++) { const a = turn + i * 1.05 + h3(s, i, 2) * 0.7, k = R * (0.28 + 0.2 * h3(s, i, 3)); o.push({ x: Math.cos(a) * k, y: Math.sin(a) * k, r: R * (0.36 + 0.13 * h3(s, i, 4)), late: 0 }); }
  o.push({ x: 0, y: 0, r: R * 0.5, late: 0 });
  for (let i = 0; i < n; i++) {
    let a = turn + ((i + 0.65 * (h3(s, i, 5) - 0.5)) / n) * 6.283;
    const far = R * (0.8 + 0.24 * h3(s, i, 6)), w = R * (0.1 + 0.1 * h3(s, i, 7)), bend = (h3(s, i, 8) - 0.5) * 0.24;
    let x = Math.cos(a) * R * 0.5, y = Math.sin(a) * R * 0.5;
    const K = 6, step = (far - R * 0.5) / K;
    for (let j = 1; j <= K; j++) { a += bend; x += Math.cos(a) * step; y += Math.sin(a) * step; o.push({ x, y, r: w * (j === K ? 1.18 : 1.25 - 0.09 * j), late: j / K }); }
  }
  // (and a gout or two that fell by itself)
  for (let i = 0; i < 3; i++) { const a = turn + 1 + i * 2.1 + h3(s, i, 9), k = R * (0.98 + 0.06 * h3(s, i, 10)); o.push({ x: Math.cos(a) * k, y: Math.sin(a) * k, r: R * (0.035 + 0.03 * h3(s, i, 11)), late: 0.7 }); }
  return o;
}
const SHAPE = Array.from({ length: SHAPES }, (_, s) => laid(s));
/** How deep in it a dot is (dots over the floor; under 0 outside), `g` of the way run out. */
function deep(s: number, x: number, y: number, g: number): number {
  let q = 0;
  for (const b of SHAPE[s]) {
    const run = b.late > 0 ? cl((g - 0.35 - 0.45 * b.late) / 0.2) : cl(0.42 + g * 0.62);
    if (run <= 0) continue;
    const k = b.late > 0 ? 1 : mn(1, 0.45 + g * 0.6), e = b.r * run - Math.hypot(x - b.x * k, y - b.y * k);
    if (e > -26) q += Math.exp(e * 0.3);
  }
  return (q > 0 ? Math.log(q) / 0.3 : -40) + (noise(x / 11, y / 11, s + 20) - 0.5) * 6.5 + (noise(x / 4, y / 4, s + 30) - 0.5) * 2.6;
}
const LOOP = 12;
type Bubble = { x: number; y: number; r: number; at: number };
const BUBBLES: Bubble[][] = SHAPE.map((_, s) => {
  const o: Bubble[] = [];
  for (let i = 0; i < 90 && o.length < 7; i++) {
    const a = h3(s, i, 40) * 6.283, k = R * 0.86 * Math.sqrt(h3(s, i, 41)), x = Math.cos(a) * k, y = Math.sin(a) * k, r = [6.4, 3.2, 5, 2.4, 4.2, 2.8, 3.6][o.length];
    if (deep(s, x, y, 1) > r + 4 && o.every((b) => Math.hypot(b.x - x, b.y - y) > 21)) o.push({ x, y, r, at: fl(o.length * 5.2) % LOOP });
  }
  return o;
});
/** One picture: `g` run out so far, `f` of its slow round, `sunk` (0 to 1) gone into the ground. */
function pool(s: number, g: number, f: number, sunk: number): Shown {
  const W = 180, H = 108, o = new Dots(W, H, 90, 54), a = (f / LOOP) * 6.283, ca = Math.cos(a) * 1.7, sa = Math.sin(a) * 1.7;
  const D = new Float32Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) D[j * W + i] = deep(s, i - 90 + 0.5, (j - 54 + 0.5) * 2, g);
  const at = (i: number, j: number): number => (i < 0 || j < 0 || i >= W || j >= H ? -40 : D[j * W + i]);
  // (as it sinks its edge goes inward, torn, and what stood in the hollows stays longest)
  const low = (x: number, y: number): number => (sunk <= 0 ? 0 : sunk * 47 * (0.62 + 0.76 * noise(x / 15, y / 15, s + 50)));
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = i - 90 + 0.5, y = (j - 54 + 0.5) * 2, was = at(i, j), d = was - low(x, y);
    if (d <= 0) {
      if (was > 0) {
        // (WHAT IT LEAVES: wet dark ground, a crust of it where it lay longest)
        const n = noise(x / 9, y / 9, s + 60), m = noise(x / 5, y / 5, s + 61);
        o.put(i - 90, j - 54, AT.stain + (d > -5 && sunk < 0.95 ? 2 : m > 0.74 && was > 9 ? 3 : was + n * 14 > 15 ? 1 : 0));
      } else {
        // (the sand round it, darker as it soaks in: patches, not a band)
        const wide = (2 + 11 * noise(x / 13, y / 13, s + 70)) * g, k = -was / mx(0.1, wide);
        if (k < 1 && was > -13) o.put(i - 90, j - 54, AT.soak + (k < 0.4 ? 2 : k < 0.72 ? 1 : 0));
      }
      continue;
    }
    // (which way its edge looks here, on the floor)
    const gx = at(i - 1, j) - at(i + 1, j) - (sunk > 0 ? low(x - 1, y) - low(x + 1, y) : 0), gy = at(i, j - 1) - at(i, j + 1) - (sunk > 0 ? low(x, y - 2) - low(x, y + 2) : 0), gl = Math.hypot(gx, gy) || 1, lit = (-gx * 0.62 - gy * 0.78) / gl;
    const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => { const X = x + u, Y = y + v * 2; return at(i + u, j + v) - low(X, Y) <= 0; });
    const broken = noise(x / 6 + 9, y / 6, s + 80);
    if (edge) { o.put(i - 90, j - 54, AT.pink); continue; }
    // (its heart, off the middle, drawn out along the tongues in cords that turn over one another: never a ring)
    const wx = x + 13 * (noise(x / 21, y / 21, s + 90) - 0.5) + ca, wy = y + 13 * (noise(x / 21 + 5, y / 21, s + 91) - 0.5) + sa;
    const cord = (1 - Math.abs(noise(wx / 19, wy / 15, s + 92) * 2 - 1)) ** 2.2, thread = (1 - Math.abs(noise(wx / 9, wy / 8, s + 97) * 2 - 1)) ** 3, fine = noise(wx / 7, wy / 7, s + 93), r = Math.hypot(x - (h3(s, 94) - 0.5) * 22, y - (h3(s, 95) - 0.5) * 22) / R;
    const heat = cl((d - 2) / 12) * ((1.08 - 0.62 * r) * (0.22 + 0.7 * cord + 0.32 * thread)) + (fine - 0.5) * 0.2 - sunk * 0.2;
    let c: number;
    if (heat > 0.86) c = AT.gold + 3; else if (heat > 0.74) c = AT.gold + 2; else if (heat > 0.65) c = AT.gold + 1;
    else c = AT.wet + (heat > 0.55 ? 5 : heat > 0.44 ? 4 : heat > 0.33 ? 3 : heat > 0.23 ? 2 : heat > 0.12 ? 1 : 0);
    // (ITS WET EDGE: it stands a hair over the ground; the light on the side it comes from, broken; its own dark on the other, and a green shine in from there)
    if (d < 3.4 && lit > 0.2) c = broken > 0.62 ? AT.sky + 2 : broken > 0.36 ? AT.sky + 1 : AT.wet + 4;
    else if (d < 5.6 && lit > 0.2) c = AT.wet + (broken > 0.5 ? 3 : 1);
    else if (d < 2.4 && lit < -0.2) c = AT.wet + (broken > 0.55 ? 1 : 0);
    else if (d > 4 && d < 7.5 && lit < -0.45 && broken > 0.42) c = AT.wet + (broken > 0.62 ? 6 : 5);
    // (the evening lying on it: a few long still glints)
    else if (d > 8 && noise((x + ca * 2) / 19, y / 4.4, s + 96) > 0.845) c = broken > 0.5 ? AT.sky + 1 : AT.sky;
    o.put(i - 90, j - 54, c);
  }
  // SLOW BUBBLES: each swells through most of the round, stands, bursts into a torn lip and three drops
  if (g >= 1 && sunk < 0.45) for (const b of BUBBLES[s]) {
    const t = (f - b.at + LOOP) % LOOP, X = b.x, Y = b.y / 2;
    if (deep(s, b.x, b.y, 1) - low(b.x, b.y) < b.r) continue;
    if (t < 9) {
      const r = b.r * [0.4, 0.55, 0.68, 0.8, 0.88, 0.95, 1, 1.05, 1.08][t], ry = r * 0.92;
      for (let v = -fl(ry) - 1; v <= r * 0.45 + 1; v++) for (let u = -fl(r) - 2; u <= r + 2; u++) {
        const k = Math.hypot(u / r, v / (v < 0 ? ry : r * 0.45));
        if (k > 1) { if (v > 0 && Math.hypot((u - 1) / (r + 1.4), v / (r * 0.45 + 1.4)) <= 1) o.put(X + u, Y + v, AT.wet); continue; }
        const l = (-u * 0.65 - v * 0.75) / r;
        o.put(X + u, Y + v, k > 0.78 ? (l > 0.45 ? AT.sky + 1 : l > -0.1 ? AT.wet + 5 : AT.wet + 2) : l > 0.44 ? AT.sky + 2 : l > 0.1 ? AT.wet + 6 : l > -0.3 ? AT.wet + 4 : l > -0.55 ? AT.wet + 3 : AT.gold + 1);
      }
    } else {
      const k = t - 9, r = b.r * (1.05 + 0.22 * k);
      for (let q = 0; q < 26; q++) { const w = (q / 26) * 6.283; if (h3(q >> 2, b.at, s) < 0.25 + 0.25 * k) continue; o.put(X + Math.cos(w) * r, Y + Math.sin(w) * r * 0.5, Math.cos(w) + Math.sin(w) < -0.3 ? AT.sky + 1 : AT.wet + 5 - k); }
      if (k < 2) for (let q = 0; q < 3; q++) { const u = (q - 1) * (3 + 2.4 * k) + h3(q, b.at, s), v = -b.r * (0.8 + 0.5 * h3(q, s)) - 2 + 3.2 * k * k; o.put(X + u, Y + v, AT.wet + 6); o.put(X + u, Y + v + 1, AT.wet + 4); }
    }
  }
  return o.shown();
}
const RUN = [0.2, 0.42, 0.6, 0.76, 0.9, 0.98], SINK = [0.12, 0.28, 0.46, 0.64, 0.82, 1.2];
/** A shape's pictures: running out (6), its round (12), sinking (5), what it leaves (1). */
export const POOL_N = RUN.length + LOOP + SINK.length;
const one = (s: number) => (i: number): Shown => (i < 6 ? pool(s, RUN[i], i, 0) : i < 6 + LOOP ? pool(s, 1, i - 6, 0) : pool(s, 1, (i - 6 - LOOP) * 2, SINK[i - 6 - LOOP]));

// --- where it comes down ---
const G = 420;
/** THE CROWN: low, a torn sheet thrown up round where it fell, its points of all heights leaning out, their drops flung on and falling. */
function crown(f: number): Shown {
  const o = new Dots(190, 110, 95, 74), t = (f + 0.5) / 30, u = t / 0.34;
  // (its points: where, how broad, how high: none like the next; rounded, a bead at some; between them it sags and is torn open)
  const rim = (a: number): number => { let q = 0.3 + 0.25 * noise(a * 2.2, 1, 6); for (let i = 0; i < 9; i++) { const c = i * 0.698 + 0.62 * (h3(i, 7) - 0.5), b = 0.17 + 0.2 * h3(i, 9), v = Math.abs(((a - c + 9.425) % 6.283) - 3.1416); if (v < b) q = mx(q, (0.55 + 0.6 * h3(i, 8)) * (1 - (v / b) ** 2) ** 0.7); } return q; };
  if (u < 1) {
    const r = 9 + 33 * Math.sqrt(u), high = 29 * 4 * u * (1 - u) * (1 - 0.25 * u) + (f === 0 ? 4 : 0);
    const N = 520;
    for (const near of [false, true]) for (let q = 0; q < N; q++) {
      const a = (q / N) * 6.283, s = Math.sin(a);
      if (s > 0 !== near) continue;
      const tall = high * rim(a) * (near ? 0.85 : 1), lean = 0.3 + 0.35 * noise(a * 3, 2, 9);
      if (noise(a * 5, 3, 10) < 0.1 + 0.3 * u * u) continue;
      for (let z = 0; z < tall; z++) {
        const k = z / tall, R1 = r + z * lean, x = Math.cos(a) * R1, y = s * R1 * 0.5 - z, thin = noise(a * 9, z / 5, 5);
        if (u > 0.55 && thin < (u - 0.55) * 1.5) continue;
        // (inside of the far side is seen, lit; outside of the near side, dark at its foot)
        const l = near ? (Math.cos(a) < -0.2 ? 1 : 0) : (Math.cos(a) > 0.1 ? 1 : 0);
        o.put(x, y, k > 0.8 ? (l ? AT.sky + 2 : AT.wet + 6) : k > 0.5 ? AT.wet + 4 + l : k > 0.22 ? AT.wet + 3 + l : AT.wet + 2);
      }
    }
  }
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * 6.283 + 0.3 * h3(i, 1), t0 = 0.03 + 0.07 * h3(i, 2), v = 95 + 120 * h3(i, 3), up = 80 + 85 * h3(i, 4), q = t - t0, r = 1.1 + 1.9 * h3(i, 5) ** 1.6;
    if (q < 0) continue;
    const z = 14 + up * q - 0.5 * G * q * q, r0 = 9 + 33 * Math.sqrt(t0 / 0.34) + 3, x = Math.cos(a) * (r0 + v * q), y = Math.sin(a) * (r0 + v * q) * 0.5;
    if (z > 0) o.drop(x, y - z, Math.cos(a) * v, Math.sin(a) * v * 0.5 - (up - G * q), r, 4 + (i % 3 === 0 ? 1 : 0));
    else if (z > -26) { o.put(x, y, AT.wet + 5); o.put(x + 1, y, AT.wet + 3); o.put(x - 1, y, AT.wet + 4); if (r > 2) { o.put(x, y + 1, AT.wet + 1); o.put(x + 1, y + 1, AT.wet + 1); } }
  }
  return o.shown();
}
// --- in the air ---
export const WAYS = 16;
/** THE LUMP, spat: its head heavy and lobed, drawn out behind into two strings that tear; seen flying `way` of sixteen over the screen, three shapes that quiver. */
function lump(i: number): Shown {
  const o = new Dots(56, 56, 28, 28), way = fl(i / 3), w = i % 3, a = (way / WAYS) * 6.283, ux = Math.cos(a), uy = Math.sin(a), long = [15, 18, 13][w], fat = [6.2, 5.4, 6.8][w];
  for (let j = -27; j < 28; j++) for (let k = -27; k < 28; k++) {
    const p = k * ux + j * uy, q = -k * uy + j * ux;
    // (its half breadth at each place along it; the string wags)
    const wag = Math.sin(p * 0.42 + w * 2.1) * mn(2.6, mx(0, -p) * 0.2), b = q - wag;
    let half = p > fat ? 0 : p > 0 ? fat * Math.sqrt(1 - (p / fat) ** 2) : p > -long ? fat * (1 + p / long) ** 0.8 * (1 + 0.16 * Math.sin(p * 0.9 + w * 2)) : 0;
    half += half > 1 ? (noise(k / 3 + w * 5, j / 3, 3) - 0.5) * 1.8 : 0;
    if (Math.abs(b) > half || half < 0.6) continue;
    const l = (-k * 0.6 - j * 0.8 + p * -0.2) / fat, in_ = half - Math.abs(b), hot = in_ > 2.2 && p > -long * 0.45 && noise(k / 3.4, j / 3.4 + w * 4, 8) > 0.45;
    o.put(k, j, in_ < 1.1 ? (l > 0.35 ? AT.sky + 2 : l > -0.15 ? AT.wet + 5 : AT.wet + 1) : hot ? AT.gold + (l > 0.1 ? 3 : l > -0.35 ? 2 : 1) : AT.wet + (l > 0.35 ? 6 : l > 0 ? 5 : l > -0.35 ? 3 : 2));
  }
  for (let n = 0; n < 2; n++) o.drop(-ux * (long + 3 + n * 5 + w), -uy * (long + 3 + n * 5 + w) + (n ? 2 : -1), ux * 60, uy * 60, 1.7 - 0.5 * n, 5);
  return o.shown();
}
const fleck = (i: number): Shown => { const o = new Dots(12, 12, 6, 6); o.drop(0, 0, 0, 40, [2.4, 1.8, 1.2][i], 5); return o.shown(); };
// --- the steam ---
/** Low and creeping, thin torn wisps that come off it and lean away to the right, never higher than a man's knee. */
function steam(f: number): Shown {
  const W = 150, H = 70, o = new Dots(W, H, 75, 46), N = 16;
  for (let i = 0; i < 5; i++) {
    const p = ((f / N + i * 0.37) % 1), a = h3(i, 100) * 6.283, x0 = Math.cos(a) * R * 0.5 * h3(i, 101) ** 0.5 + p * 21, y0 = Math.sin(a) * R * 0.25 - 2 - p * 9, long = 13 + 10 * h3(i, 102), k = Math.sin(p * Math.PI);
    for (let u = -long; u <= long; u++) {
      const q = u / long, half = (1 - q * q) * 4.1 * k * (0.55 + 0.75 * noise(u / 5 + i * 9, p * 5, 103)), mid = y0 + Math.sin(u * 0.17 + i * 2 + p * 4) * 2.2 - q * 2;
      for (let v = -half; v <= half * 0.7; v++) { const n = noise((x0 + u) / 5 - p * 3, (mid + v) / 2.4, 104 + i); if (n < 0.3 + 0.22 * (1 - k)) continue; o.put(x0 + u, mid + v, AT.steam + (v < -half * 0.35 && n > 0.5 ? 2 : v < half * 0.3 ? 1 : 0)); }
    }
  }
  return o.shown();
}

const clip = (frames: number, fps: number, pic: (i: number) => Shown): Clip => ({ frames, fps, one: true, pic: (i: number) => pic(i) }) as unknown as Clip;
export const VENOM: Record<string, Clip> = {
  ...Object.fromEntries(SHAPE.map((_, s) => [`pool${s}`, clip(POOL_N, 6, one(s))])),
  splash: clip(20, 30, crown), glob: clip(WAYS * 3, 12, lump), fleck: clip(3, 1, fleck), steam: clip(16, 8, steam),
};
