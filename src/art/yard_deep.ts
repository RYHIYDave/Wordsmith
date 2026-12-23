// WHAT LIES BEYOND THE HEADSMAN'S YARD: one wide picture under everything (art/yard_anew.ts is the yard), sliding a little as he goes and
// closing on itself from left to right. Above: the night sky, the great low moon behind the keep. Below it the prison goes on, a town of
// towers on its rock, row behind row, each row paler, with mist between; at the bottom the ravine, and a bridge over it.
// Numbers of its own (COLOURS): 1 to SKY are the sky, where the clouds run (live: prison_anew.gd).
import { h2, noise } from './solid/shapes';

export const PW = 1792, PH = 800;
export const MOON = { x: 420, y: 250, r: 100 };
type RGB = [number, number, number];
export const COLOURS: RGB[] = [[0, 0, 0]];
const lerp = (a: RGB, b: RGB, t: number): RGB => [0, 1, 2].map((q) => Math.round(a[q] + (b[q] - a[q]) * t)) as RGB;
const ramp = (n: number, ...c: RGB[]): number => { const at = COLOURS.length; for (let i = 0; i < n; i++) { const t = (i / (n - 1)) * (c.length - 1), k = Math.min(c.length - 2, Math.floor(t)); COLOURS.push(lerp(c[k], c[k + 1], t - k)); } return at; };
// (from the top of the sky to its foot, then the same with the moon's glow in it)
const NIGHT = ramp(14, [13, 18, 46], [22, 34, 70], [38, 58, 98], [62, 84, 120]);
const GLOW = ramp(8, [44, 60, 98], [60, 78, 112], [88, 102, 126], [132, 136, 138]);
const STAR = ramp(3, [92, 112, 150], [170, 184, 196], [248, 244, 222]);
const DISC = ramp(6, [196, 186, 150], [222, 212, 176], [240, 232, 200], [254, 250, 228]);
export const SKY = COLOURS.length - 1;
const MISTS = ramp(12, [30, 42, 80], [48, 66, 104], [72, 92, 124], [98, 116, 138]);
/** For each row of the town, from the farthest: its dark side, its middle, its lit edge, its roofs dark and lit. */
const ROWS = [0, 1, 2, 3].map((k) => {
  const f = [0.68, 0.48, 0.3, 0.14][k], m: RGB = [70, 92, 126];
  return ramp(5, ...([[26, 28, 64], [42, 48, 88], [104, 110, 128], [24, 40, 76], [88, 118, 132]] as RGB[]).map((c) => lerp(c, m, f)));
});
const LAMP = ramp(3, [150, 88, 74], [228, 146, 74], [255, 220, 140]);

const wrap = (x: number): number => ((x % PW) + PW) % PW;
const away = (x: number, c: number): number => wrap(x - c + PW / 2) - PW / 2;
/** A building of a row: its middle, half its breadth, its top; `k`: 0 battlements, 1 a cap, 2 a gable. */
type House = { x: number; w: number; y: number; k: number; cap: number; s: number };
const TOWN: { foot: number; h: House[]; top: Float32Array }[] = [];
const SIZE = [1, 1.4, 2.0, 2.9];
export function lay(): void {
  TOWN.length = 0;
  const base = [388, 452, 556, 700];
  for (let r = 0; r < 4; r++) {
    const h: House[] = [], size = SIZE[r], top = new Float32Array(PW), n = [9, 7, 5, 4][r];
    // the rock each row stands on: crags with gaps between, where the mist lies
    const hill = (x: number, n: number, s: number): number => { const u = (x / PW) * n, i = Math.floor(u), f = u - i, k = f; return h2(((i % n) + n) % n, r, s) * (1 - k) + h2((i + 1) % n, r, s) * k; };
    for (let x = 0; x < PW; x++) {
      const t = Math.pow(hill(x, n, 51), 1.3) * 108 + hill(x, n * 4, 52) * 20 + hill(x, n * 13, 53) * 13 + hill(x, n * 41, 55) * 5;
      top[x] = base[r] + 34 * size * 0.6 - t * size * 0.62;
    }
    // roofs huddled on the crags, and towers standing out of them
    for (let x = 4, i = 0; x < PW - 14 * size; i++) {
      const w = (5 + 6 * h2(i, r, 1)) * size, c = Math.round(x + w) % PW, up = base[r] - top[c];
      if (up > 14 * size && h2(i, r, 6) < 0.86) h.push({ x: x + w, w, y: top[c] - (5 + 13 * h2(i, r, 2)) * size, k: h2(i, r, 3) < 0.8 ? 2 : 0, cap: w * (0.8 + 0.4 * h2(i, r, 4)), s: i * 4 + r });
      x += w * (1.5 + h2(i, r, 7) * 0.9);
    }
    const m = [12, 9, 6, 4][r];
    for (let i = 0; i < m; i++) {
      const x = ((i + 0.15 + 0.7 * h2(i, r, 11)) / m) * PW, w = (4.5 + 4.5 * h2(i, r, 12)) * size, c = Math.round(x) % PW;
      if ((r > 1 && Math.abs(away(x, MOON.x)) < 210) || base[r] - top[c] < 8 * size) continue;
      h.push({ x, w, y: top[c] - (30 + 44 * h2(i, r, 13)) * size, k: h2(i, r, 14) < 0.45 ? 0 : h2(i, r, 14) < 0.85 ? 3 : 1, cap: w * (0.7 + 0.3 * h2(i, r, 15)), s: i * 7 + r + 90 });
    }
    if (r === 1) for (let x = MOON.x - 190; x < MOON.x + 190; x++) top[wrap(x)] = Math.min(top[wrap(x)], 372 + Math.pow(Math.abs(x - MOON.x) / 190, 2) * 90 + hill(x, 60, 54) * 8);
    TOWN.push({ foot: base[r] + 46 * size, h, top });
  }
}
const mxx = Math.max;
const par = (x: number, y: number): number => (x + y) & 1;
const step = (at: number, n: number, v: number, x: number, y: number): number => { const i = Math.floor(v); return at + Math.max(0, Math.min(n - 1, v - i > 0.4 + 0.2 * par(x, y) ? i + 1 : i)); };

function house(q: House, x: number, y: number, r: number): number {
  const u = away(x, q.x), a = Math.abs(u), R = ROWS[r], s = SIZE[r];
  if (q.k === 3) { // (its head fallen in, in steps)
    const lost = Math.floor(mxx((u * (q.s & 1 ? 1 : -1)) / q.w + 0.35, 0) * 3.2 + h2(Math.floor(u / (2.5 * s)), q.s, 9) * 0.9) * 4 * s;
    if (y < q.y + lost) return 0;
  }
  if (y < q.y) {
    if (q.k === 0) return y > q.y - 2.6 * s && ((Math.floor(((u + q.w * 3) / (2.3 * s))) & 1) === 0) && a < q.w ? R + (u < -q.w * 0.3 ? 2 : 1) : 0;
    const t = (y - q.y + q.cap) / q.cap;
    if (t < 0) return q.k === 1 && a < 0.6 && y > q.y - q.cap - 5 * s ? R : 0;
    const e = q.k === 1 ? q.w * 1.28 : q.w * 1.08;
    if (a > e * t + 0.4) return 0;
    return R + (u < -e * t * 0.12 ? 4 : 3);
  }
  if (a > q.w) return 0;
  // (his light behind a window or two)
  const g = 5.2 * s, i = Math.floor((u + 400) / g), j = Math.floor((y - q.y) / (g * 1.5)), fx = (u + 400) / g - i, fy = (y - q.y) / (g * 1.5) - j;
  if (j > 0 && fx > 0.36 && fx < 0.68 && fy > 0.3 && fy < 0.72 && a < q.w * 0.86) { const l = h2(i, j, q.s); if (l < 0.05) return LAMP + (r > 1 ? 2 : r); if (l < 0.3 && r > 0) return R; }
  if (q.k === 1 && y < q.y + 1.6 * s) return R;
  return R + (u < -q.w * 0.42 ? 2 : u < q.w * 0.15 ? 1 : 0);
}
/** THE KEEP, across the moon's face: a prison, not a castle: blunt square towers of unlike height, one fallen in, a hoarding of timber under
 *  another's head, and from that one a gibbet's arm out into the light. */
const BLOCKS: [number, number, number, number][] = [ // (its left, its right, its top, how much of its head is gone toward the right)
  [-128, -92, 318, 0], [-66, -26, 196, 34], [-98, 92, 298, 0], [4, 66, 232, 0], [88, 112, 268, 22], [112, 146, 332, 10],
];
function keep(x: number, y: number): number {
  const u = away(x, MOON.x), R = ROWS[1];
  if (Math.abs(u) > 170 || y < 170) return 0;
  // the gibbet: its post on the great tower, its arm, a brace, a rope and what hangs in it
  if ((u >= 54 && u < 58 && y > 186 && y < 236) || (y >= 187 && y < 191 && u >= 50 && u < 97) || (Math.abs(u - 58 - (206 - y)) < 2 && y > 190 && y < 206) || (u >= 91 && u < 93 && y >= 190 && y < 204)) return R;
  const c = Math.hypot(u - 92, (y - 212) * 0.8);
  if (c < 7.5 && c > 4.6) return R;
  // ravens: two on the wall's head, one on the arm, two in the air
  for (const [a, b] of [[-44, 193], [22, 229], [72, 184]]) if ((Math.abs(u - a) < 3 && Math.abs(y - b) < 2) || (Math.abs(u - a - 3) < 1.5 && Math.abs(y - b + 3) < 1.5) || (Math.abs(u - a + 4) < 2 && Math.abs(y - b - 1) < 1)) return R;
  for (const [a, b] of [[-12, 176], [4, 186]]) if (Math.abs(Math.abs(u - a) * 0.55 - (y - b + 3)) < 1.1 && Math.abs(u - a) < 8) return R;
  // the hoarding: boards on struts, broader than the tower
  if (u >= -3 && u < 73 && y >= 246 && y < 268) return y < 249 ? R + 2 : y > 265 ? R : Math.floor((u + 3) / 5) % 4 === 1 && y > 254 && y < 260 ? R : R + ((Math.floor((u + 3) / 5) & 1) && u < 40 ? 1 : 0);
  if (y >= 268 && y < 280 && ((Math.abs(u + 3 - (y - 268) * 0.6) < 1.6) || (Math.abs(u - 72 + (y - 268) * 0.6) < 1.6))) return R;
  let at = 0;
  for (const [a, b, top, gone] of BLOCKS) {
    if (u < a || u >= b) continue;
    const w = b - a, t = (u - a) / w, lost = gone ? Math.floor(mxx(0, t - 0.4) * 5.5 + h2(Math.floor(u / 5), a, 9) * 0.7) * (gone / 4) : 0;
    const tooth = gone || top === 298 ? 0 : Math.floor((u - a) / 7) & 1 ? 7 : 0;
    if (y < top + lost + tooth) continue;
    // courses, only just; narrow slits, few lit
    const j = Math.floor((y - top) / 21), i = Math.floor((u - a) / 15), slit = Math.abs(((u - a) % 15) - 7.5) < 1.6 && (y - top) % 21 > 9 && (y - top) % 21 < 16 && u - a > 8 && b - u > 6;
    at = slit ? (h2(i, j, a) < 0.09 ? LAMP + 1 : R) : t < 0.16 ? R + 2 : t < 0.55 ? R + 1 : R;
  }
  return at;
}
/** THE BRIDGE: far below, from one rock to the other on tall arches. */
export const BRIDGE = { x0: 250, x1: 1010, y: 548 };
function bridge(x: number, y: number): number {
  if (x < BRIDGE.x0 || x > BRIDGE.x1) return 0;
  const R = ROWS[2], d = y - BRIDGE.y;
  if (d < -7 || d > 150) return 0;
  if (d < 0) return d > -3 || (x >> 2) % 2 === 0 ? R + 2 : 0;
  const n = 76, u = ((x - BRIDGE.x0) % n) - n / 2, a = Math.abs(u);
  if (d < 9) return d < 3 ? R + 2 : R + 1;
  const hole = a < 29 && (d > 38 || Math.hypot(u, d - 38) < 29);
  return hole ? 0 : u < 0 ? R : R + 2 - (d > 40 ? 1 : 0);
}
export function dot(x: number, y: number): number {
  // what stands, the nearest row first; its foot goes into the mist
  for (let r = 3; r >= 0; r--) {
    if (r === 2) { const b = bridge(x, y); if (b && y - BRIDGE.y < 60 + 60 * h2(x >> 1, y >> 1, 5)) return b; }
    const T = TOWN[r], size = SIZE[r];
    let c = 0;
    for (const q of T.h) { if (Math.abs(away(x, q.x)) > q.w * 1.4 || y > T.top[x] + 5 * size) continue; const k = house(q, x, y, r); if (k) c = k; }
    if (r === 1) { const k = keep(x, y); if (k && y < T.top[x] + 5) c = k; }
    if (!c && y > T.top[x]) {
      // bare rock: broken faces, the left of each catching a little light
      const e = T.top[wrap(x - 5)] - T.top[wrap(x + 5)], g = 13 * size, d = y - T.top[x];
      const i = Math.floor((x + d * 0.35) / g), f = ((x + d * 0.35) / g - i) * g, j = Math.floor(d / (g * 1.9) + h2(i, r, 33) * 2), l = h2(i, j, r + 32);
      const fall = g * (0.25 + 0.5 * l) + ((d / (g * 1.9) + h2(i, r, 33) * 2) - j) * g * 0.35;
      c = ROWS[r] + (d < 7 * size && e > 1.5 ? 2 : f < fall ? (l > 0.9 && d < 26 * size ? 2 : l > 0.35 ? 1 : 0) : 0);
    }
    if (!c) continue;
    const f = (y - T.foot + 34 * size) / (46 * size) + (noise(x * 0.018, r * 3 + y * 0.03, 8) - 0.5) * 0.9;
    if (f < 0 || h2(x >> 1, y >> 1, r + 20) * 0.75 + par(x, y) * 0.25 > f) return c;
    return step(MISTS, 12, 10 - r * 2.4 - Math.max(0, y - T.foot) / (26 * size), x, y);
  }
  if (y > 392) {
    // the ravine: mist in long banks
    const n = noise(x * 0.006 + 0.0, y * 0.03, 41) * 0.7 + noise(x * 0.02, y * 0.07, 42) * 0.3;
    return step(MISTS, 12, 8.5 - (y - 392) / 52 + (n - 0.5) * 3.2, x, y);
  }
  const mx = away(x, MOON.x), my = y - MOON.y, q = Math.hypot(mx, my);
  if (q < MOON.r) {
    // (its seas, and its lower left edge a shade darker)
    const sea = noise(mx * 0.022 + 7, my * 0.022, 61) * 0.65 + noise(mx * 0.06, my * 0.06 + 3, 62) * 0.35;
    const cr = [[-38, 34, 15], [30, -48, 11], [52, 30, 18], [-8, -14, 9], [-60, -22, 8]].some(([a, b, r]) => Math.abs(Math.hypot(mx - a, my - b) - r) < 1.6 && mx - a < 0);
    return step(DISC, 6, 4.9 - Math.max(0, sea - 0.5) * 11 - (q > MOON.r - 4 ? 0.9 : 0) - (cr ? 1.4 : 0) + (sea < 0.36 ? 0.5 : 0), x, y);
  }
  const g = 5.6 - Math.sqrt(q - MOON.r) * 0.5 + (noise(x * 0.012, y * 0.05, 74) - 0.5) * 2.4 + (noise(x * 0.04, y * 0.13, 75) - 0.5) * 1.2;
  if (g > 0.3 && q < 330) return step(GLOW, 8, g, x, y);
  if (y < 340 && h2(x, y, 71) > 0.9982) return STAR + Math.floor(h2(x, y, 72) * 2.99);
  if (y < 330 && h2((x - 1), y, 71) > 0.99955) return STAR + 1;
  return step(NIGHT, 14, (y / 392) * 13 + (noise(x * 0.01, y * 0.02, 73) - 0.5) * 1.5, x, y);
}
/** TORN CLOUDS: how thick, 0 to 1, closing on itself both ways (CW x CH). */
export const CW = 512, CH = 256;
export function cloud(x: number, y: number): number {
  const per = (u: number, v: number, nx: number, ny: number, s: number): number => { // noise that repeats each nx, ny
    const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, p = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b), h = (m: number, n: number): number => h2(((m % nx) + nx) % nx, ((n % ny) + ny) % ny, s);
    return (h(i, j) * (1 - p) + h(i + 1, j) * p) * (1 - q) + (h(i, j + 1) * (1 - p) + h(i + 1, j + 1) * p) * q;
  };
  const X = x / CW, Y = y / CH, w = per(X * 6, Y * 6, 6, 6, 5) * 0.25;
  let v = 0, k = 0.5;
  for (const [nx, ny] of [[3, 4], [7, 9], [15, 20], [32, 44]]) { v += k * per((X + w * 0.3) * nx, Y * ny, nx, ny, nx); k *= 0.55; }
  return Math.max(0, Math.min(1, v / 1.0 * 1.05));
}

/** Its colours by night, and by day: the same town in a gold morning, the moon a pale coin in it. */
export const tones = (): { night: RGB[]; day: RGB[] } => ({
  night: COLOURS,
  day: COLOURS.map((c, i) => {
    if (!i) return c;
    if (i < GLOW) return lerp([122, 160, 196], [244, 214, 176], (i - NIGHT) / 13);
    if (i < STAR) return lerp([214, 206, 194], [252, 236, 200], (i - GLOW) / 7);
    if (i < DISC) return [176, 196, 212]; // (no star by day)
    if (i <= SKY) return lerp([240, 226, 190], [255, 252, 236], (i - DISC) / 5);
    if (i < MISTS + 12) return lerp([112, 128, 152], [236, 216, 190], (i - MISTS) / 11);
    return [c[0] * 0.72 + 62, c[1] * 0.7 + 58, c[2] * 0.6 + 58].map(Math.round) as RGB;
  }),
});
let laid = false;
export const ready = (): void => { if (!laid) (laid = true), lay(); };
