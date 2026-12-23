// THE SALT FLAT, the desert's last floor: its sky, its salt. Numbers in, colours out: nothing here touches a page or a file
// (tools/godot_salt.ts bakes it, godot/scripts/salt.gd lays it).
//   - THE SKY is one picture, painted upright, its foot the horizon; it wraps round from side to side. The flat is that same picture
//     seen in a finger of still water: salt.gd's shader draws it upside down from the horizon toward the eye, and slides it slowly.
//   - THE SALT is where the water has gone: plates with raised edges. Each patch is a height field and a water level: out toward its
//     rim only the raised edges stand out of the water, then nothing.
// Measures: a tile 64 x 32 picture pixels, a tile's height 39.2 of them.
import { bay, rnd } from './endless_splash';

export type RGB = readonly [number, number, number];
export const hex = (s: string): RGB => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
export const ramp = (...s: string[]): readonly RGB[] => s.map(hex);
const smooth = (t: number): number => t * t * (3 - 2 * t);
export const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
export const step = (a: number, b: number, v: number): number => smooth(clamp((v - a) / (b - a)));
/** Value noise, 0 to 1; `wrap`: how many cells round it comes back on itself along x (0: never). */
export function vn(x: number, y: number, seed: number, wrap = 0): number {
  const xi = Math.floor(x), yi = Math.floor(y);
  const u = smooth(x - xi), v = smooth(y - yi);
  const w = (i: number): number => (wrap ? ((i % wrap) + wrap) % wrap : i);
  const a = rnd(w(xi), yi, seed), b = rnd(w(xi + 1), yi, seed), c = rnd(w(xi), yi + 1, seed), d = rnd(w(xi + 1), yi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
/** A tone of a ramp by bands, dithered only where two bands meet. */
export function band(r: readonly RGB[], k: number, px: number, py: number, dither = 0.3): RGB {
  const v = clamp(k) * (r.length - 1);
  const i = Math.floor(v);
  return r[Math.min(r.length - 1, i + (v - i > 0.5 + (bay(px, py) - 0.5) * dither ? 1 : 0))];
}

// --- THE SKY ---------------------------------------------------------------------------------------------------------------

export const SKY = { w: 2048, h: 1280 } as const;
/** From the horizon up. The rose is a dusty one: the enemy's hard pink is never to be taken for it. */
const AIR = ramp('#f3d59c', '#ecc088', '#dfa57c', '#cb8a78', '#b1747c', '#956480', '#7a5680', '#62497a', '#4e3f71', '#3f3766', '#34305b', '#2b2a50');
const AIR_AT = [0, 26, 62, 112, 180, 270, 380, 510, 660, 830, 1020, 1240];
const CLOUD_LOW = ramp('#84588a', '#ad6f8a', '#d9948a', '#f2bb90', '#fbdca6', '#fff0ca');
const CLOUD_HIGH = ramp('#4a3f78', '#6b5189', '#966694', '#c4849c', '#e9aea6', '#fbdcbc');
type Cloud = { x: number; y: number; w: number; h: number; s: number };
/** Curdled noise, 0 to 1, wrapping with the sky's width; `c` dots to its biggest curd (a power of two). */
function curd(x: number, y: number, c: number, seed: number): number {
  let v = 0, a = 0.5, q = c;
  for (let i = 0; i < 4; i++) {
    v += a * Math.min(1, 1.5 * Math.abs(2 * vn(x / q, (y * 1.15) / q, seed + i, SKY.w / q) - 1));
    a /= 2;
    q /= 2;
  }
  return v / 0.9375;
}
function clouds(): Cloud[] {
  const out: Cloud[] = [];
  const row = (n: number, y0: number, dy: number, w0: number, dw: number, h0: number, dh: number, s: number): void => {
    for (let i = 0; i < n; i++) out.push({ x: ((i + 0.7 * rnd(i, 1, s)) * SKY.w) / n, y: y0 + dy * rnd(i, 2, s), w: w0 + dw * rnd(i, 3, s) ** 1.5, h: h0 + dh * rnd(i, 4, s), s: s + i });
  };
  row(4, 1010, 170, 330, 420, 70, 70, 500);
  row(4, 700, 210, 300, 620, 90, 110, 400);
  row(4, 400, 190, 260, 560, 80, 110, 300);
  row(6, 170, 120, 190, 380, 40, 60, 200);
  row(9, 10, 60, 120, 330, 16, 30, 100);
  return out;
}
/** The whole sky, row 0 the top; opaque. */
export function paintSky(): Uint8Array {
  const { w, h } = SKY;
  const d = new Uint8Array(w * h * 4);
  const set = (x: number, y: number, c: RGB): void => {
    const q = ((h - 1 - y) * w + x) * 4;
    d[q] = c[0]; d[q + 1] = c[1]; d[q + 2] = c[2]; d[q + 3] = 255;
  };
  for (let y = 0; y < h; y++) {
    let i = 0;
    while (i < AIR_AT.length - 2 && y >= AIR_AT[i + 1]) i++;
    const base = (i + clamp((y - AIR_AT[i]) / (AIR_AT[i + 1] - AIR_AT[i]))) / (AIR.length - 1);
    for (let x = 0; x < w; x++) {
      const long = (vn(x / 128, y / 34, 41, 16) - 0.5) * 0.05;
      let c = band(AIR, base + long, x, y, 0.55);
      // (thin veils of high cloud, drawn out long and level)
      const veil = vn(x / 128 + y / 300, y / 13, 42, 16) * 0.65 + vn(x / 32, y / 5, 43, 64) * 0.35;
      if (veil > 0.71 && y > 40) c = band(AIR, base - 0.13, x, y, 0.4);
      set(x, y, c);
    }
  }
  // (each heap of cloud, curdled, its foot flat and drawn out; lit from low on the left by the last of the sun)
  for (const cl of clouds()) {
    const cell = cl.h > 60 ? 128 : cl.h > 34 ? 64 : 32;
    const body = (x: number, y: number): number => {
      const dx = (x - cl.x) / (cl.w / 2), up = (y - cl.y) / cl.h;
      // (two or three towers of it, the rest low)
      const tall = Math.sqrt(Math.max(0, 1 - dx * dx)) * (0.3 + 0.75 * vn(x / (cl.h * 1.5), 5, cl.s));
      const foot = Math.min(0, up - 0.34 * vn(x / (cl.h * 0.62), 6, cl.s) - 0.1 * vn(x / 17, 7, cl.s) + 0.1) * 2.6;
      return Math.min(0.5, 1.25 * (tall - up)) + foot + 0.95 * (curd(x, y, cell, 60 + (cl.s % 7) * 5) - 0.5);
    };
    const far = Math.round(step(120, 520, cl.y) * 4) / 4;
    const R = [0, 1, 2, 3, 4, 5].map((i) => [0, 1, 2].map((j) => Math.round(CLOUD_LOW[i][j] + (CLOUD_HIGH[i][j] - CLOUD_LOW[i][j]) * far)) as unknown as RGB);
    const s = cell * 0.17;
    for (let y = Math.max(0, Math.floor(cl.y - cl.h * 0.4)); y < Math.min(h, cl.y + cl.h * 1.3); y++)
      for (let x = Math.floor(cl.x - cl.w / 2 - 8); x < cl.x + cl.w / 2 + 8; x++) {
        const b = body(x, y);
        if (b <= 0.03) continue;
        // (each heap round: bright on the side of the sun, violet away from it and in the creases)
        const k = 0.36 + 0.95 * (b - body(x - s, y - s * 0.1)) + 0.5 * (body(x, y) - body(x, y + s * 0.7)) + 0.12 * (1 - clamp((y - cl.y) / cl.h));
        set(((x % w) + w) % w, y, band(R, k, x, y, 0.3));
      }
  }
  return d;
}

// --- THE SALT --------------------------------------------------------------------------------------------------------------

export const SALT = ramp('#4c4169', '#66587f', '#84739a', '#a190ad', '#baabbb', '#d2c5c8', '#ebe0d8');
const CELL = 1.55;
/** The plates at (x, y) tiles: how far to the nearest plate's edge (tiles), and which plate. */
export function plateAt(x: number, y: number, seed: number): { edge: number; id: number } {
  const gx = Math.floor(x / CELL), gy = Math.floor(y / CELL);
  let a = 9e9, ax = 0, ay = 0, id = 0;
  const pts: [number, number, number][] = [];
  for (let j = -2; j <= 2; j++)
    for (let i = -2; i <= 2; i++) {
      const cx = gx + i, cy = gy + j;
      const px = (cx + 0.5 + 0.5 * (cy & 1) + 0.52 * (rnd(cx, cy, seed) - 0.5)) * CELL, py = (cy + 0.5 + 0.52 * (rnd(cx, cy, seed + 1) - 0.5)) * CELL;
      pts.push([px, py, Math.floor(rnd(cx, cy, seed + 2) * 997)]);
      const q = (px - x) ** 2 + (py - y) ** 2;
      if (q < a) (a = q), (ax = px), (ay = py), (id = pts[pts.length - 1][2]);
    }
  let edge = 9;
  for (const [px, py] of pts) {
    const dx = px - ax, dy = py - ay, l = Math.hypot(dx, dy);
    if (l < 1e-6) continue;
    edge = Math.min(edge, ((ax + px) / 2 - x) * (dx / l) + ((ay + py) / 2 - y) * (dy / l));
  }
  return { edge, id };
}
/** One patch of bare salt, `w` x `h` picture pixels round its middle, `rx` by `ry` tiles across the screen and up it. */
export function paintSalt(w: number, h: number, seed: number): Uint8Array {
  const d = new Uint8Array(w * h * 4);
  const H = new Float32Array(w * h), W = new Float32Array(w * h), E = new Float32Array(w * h);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const X = (i - w / 2) / 32, Y = (j - h / 2) / 16;
      const x = (X + Y) / 2 + 40, y = (Y - X) / 2 + 40;
      const wob = 0.14 * (vn(x * 2.2, y * 2.2, seed + 5) - 0.5);
      const { edge, id } = plateAt(x + wob, y - wob, seed);
      // (its raised edge: thrown up by the growing salt, broken here and there; a crack down its middle)
      const e = edge + 0.035 * (vn(x * 9, y * 9, seed + 6) - 0.5);
      const crest = 0.5 + 0.7 * vn(x * 1.7, y * 1.7, seed + 7);
      const rim = Math.max(0, 1 - Math.abs(e - 0.07) / 0.085) * crest;
      const o = j * w + i;
      H[o] = 0.15 * rim + 0.02 * vn(x * 7, y * 7, seed + 8) + 0.035 * ((id % 7) / 7);
      E[o] = e;
      const r = Math.hypot((i - w / 2) / (w / 2), (j - h / 2) / (h / 2));
      W[o] = -0.05 + 0.27 * step(0.3, 0.86, r + 0.55 * (vn(x / 2.1, y / 2.1, seed + 9) - 0.5)) + (r > 0.9 ? 1 : 0);
    }
  for (let j = 1; j < h - 1; j++)
    for (let i = 1; i < w - 1; i++) {
      const o = j * w + i;
      const up = H[o] - W[o];
      if (up <= 0) continue;
      const q = o * 4;
      const sx = (H[o + 1] - H[o - 1]) * 39, sy = (H[o + w] - H[o - w]) * 39;
      let k = 0.66 - 0.17 * sx - 0.2 * sy;
      if (E[o] < 0.02) k = 0.16;
      // (wet still, by the water)
      if (up < 0.012) k = Math.min(k, 0.34);
      else if (up < 0.03) k -= 0.12;
      const c = band(SALT, k, i, j, 0.3);
      d[q] = c[0]; d[q + 1] = c[1]; d[q + 2] = c[2]; d[q + 3] = 255;
    }
  return d;
}

// --- FAR OFF ---------------------------------------------------------------------------------------------------------------

/** The dark pyramid he came out of, far off: `w` x `h`, its foot the picture's last row. */
export function paintPyramid(w: number, h: number): Uint8Array {
  const d = new Uint8Array(w * h * 4);
  const DARK = ramp('#2a2246', '#372a50', '#4c385c', '#6d4b66');
  const ridge = w * 0.4;
  const steps = 11;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const n = Math.floor(((h - 1 - j) / h) * steps);
      const t = 1 - (n + 0.35) / steps;
      const l = ridge - ridge * t, r = ridge + (w - ridge) * t;
      if (i < l || i > r) continue;
      const lit = i < ridge;
      const edge = Math.floor(((h - 2 - j) / h) * steps) !== n;
      const c = DARK[(lit ? 2 : 0) + (edge ? 1 : 0)];
      const q = (j * w + i) * 4;
      d[q] = c[0]; d[q + 1] = c[1]; d[q + 2] = c[2]; d[q + 3] = 255;
    }
  return d;
}
