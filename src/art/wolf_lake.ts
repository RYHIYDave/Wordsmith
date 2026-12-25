// THE MIST WOLF'S HALL: A MOUNTAIN LAKE FROZEN TO THE BOTTOM, by night (pictures only; tools/wolf_lake_bake.ts bakes them, godot/scripts/snow/wolf_lake.gd
// lays them). All of it in the game's dots: X to the right, G down the picture as the floor lies (a tile 64 by 32), H up. The lake's middle is 0, 0.
//   THE FALL at the back, four heroes high, frozen as it fell: pipes and curtains of ice, the moon behind them, so that it is the light of the hall.
//   A BOWL OF ROCK round it, snow on every ledge; at its foot a block of ice, broken off it: there he howls.
//   THE LAKE: dark clear ice, blue going to green, long white seams in it, the fall standing in it upside down; over it the wind has laid snow in tongues.
// The light comes from behind the fall: what looks at it is bright, what looks at us lies in blue shade.
import { hash } from './snow_kit';

export type RGB = readonly [number, number, number];
const hex = (s: string): RGB => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
/** ALL ITS INKS, stuff by stuff, each from its dark to its light. */
export const STUFF = {
  ice: ['#0c2036', '#112c45', '#173a54', '#1f4a62', '#2c5f74', '#447d8c', '#74a9b0', '#c4e4e4'],
  snow: ['#2a3363', '#3a477c', '#505f98', '#6b7cb4', '#8b9ccb', '#aebddf', '#d0dcf0', '#f2f8ff'],
  rock: ['#0e1226', '#171d38', '#232b4b', '#323c60', '#465276', '#62708f'],
  fall: ['#0d2a40', '#143c53', '#1d5068', '#2c6a7e', '#458896', '#69a8b0', '#94c8ca', '#bfe3e2', '#e2f6f3', '#fbfffb'],
  sky: ['#0d1230', '#131a40', '#1b2552', '#273468', '#384a80', '#56699c'],
  moon: ['#c9d6e8', '#e8f0f6', '#ffffff'],
  fir: ['#0b1626', '#10212f', '#18303c', '#23424a', '#35585a'],
  wood: ['#17141f', '#2a2430', '#433840', '#5f5053', '#83716c'],
} as const;
export type Stuff = keyof typeof STUFF;
export const INKS: RGB[] = [];
export const AT = {} as Record<Stuff, number>;
for (const k of Object.keys(STUFF) as Stuff[]) { AT[k] = INKS.length; for (const c of STUFF[k]) INKS.push(hex(c)); }

export const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const sm = (t: number): number => t * t * (3 - 2 * t);
export const step = (a: number, b: number, v: number): number => sm(clamp((v - a) / (b - a)));
export const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
/** One ink of a stuff, by a tone of any height. */
export const ink = (s: Stuff, t: number): number => AT[s] + clamp(Math.floor(t), 0, STUFF[s].length - 1);
const P = new Float32Array(1 << 16).map((_, i) => hash(i & 255, i >> 8, 3));
const rnd = (i: number, j: number, s: number): number => P[(((i + s * 37) & 255) + ((j + s * 91) & 255) * 256) & 65535];
export function vn(x: number, y: number, s: number): number {
  const i = Math.floor(x), j = Math.floor(y), u = sm(x - i), v = sm(y - j), a = rnd(i, j, s), b = rnd(i + 1, j, s), c = rnd(i, j + 1, s), d = rnd(i + 1, j + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export const fbm = (x: number, y: number, s: number, n = 3): number => { let t = 0, a = 0.5, w = 0; for (let i = 0; i < n; i++) { t += a * vn(x, y, s + i * 7); w += a; a *= 0.5; x = x * 2.03 + 11.7; y = y * 2.03 + 5.3; } return t / w; };

// ------------------------------------------------------------------------------------------------ WHERE EVERYTHING IS
/** The picture: how large, and where the lake's middle lies in it. */
export const PIC = { w: 2816, h: 1472, x: 1408, y: 800 } as const;
/** The fall: its middle, half its width, its lip. The moon behind it. The block of ice before it. */
export const FALL = { x: 24, half: 236, lip: 292 } as const;
export const MOON = { x: 104, h: 306, r: 47 } as const;
export const BLOCK = { x: 0, g: -190, h: 44 } as const;
/** The rock's foot: how far up the picture the bowl stands, at `x`. */
export const footOf = (x: number): number => { const u = Math.abs(x - 10) / 1000; return -262 + 250 * u ** 3.1 + 16 * (fbm(x / 170, 3, 5, 2) - 0.5) * step(200, 420, Math.abs(x - 24)) * 2; };
/** The lake's near bank. */
export const bankOf = (x: number): number => 312 - 250 * (Math.abs(x) / 1050) ** 2.2 + 26 * (fbm(x / 190, 9, 6, 2) - 0.5) * 2;
/** Is this place on the lake, `r` dots in from its edges (of the picture)? */
export const onLake = (x: number, g: number, r = 0): boolean => g > footOf(x) + 26 + r && g < bankOf(x) - 6 - r && Math.abs(x) < 880 - r * 2;

// ------------------------------------------------------------------------------------------------ THE FALL
interface Pipe { x: number; r: number; top: number; low: number; f: number; s: number; great?: boolean }
/** Its pipes. It fell over two steps of the rock: a curtain over each, that ends in points; behind them pipes down to the ice, before them four great pillars. */
const PIPES: Pipe[] = [];
for (const [lay, f, r0, r1, top, low, gaps] of [[0, 0, 8, 15, FALL.lip - 6, -20, 0], [1, 13, 8, 17, 206, 92, 0.12], [2, 27, 9, 19, FALL.lip, 186, 0.1]] as const) {
  let x = FALL.x - FALL.half + 4, i = 0;
  while (x < FALL.x + FALL.half - 4) {
    const s = lay * 100 + i++, r = r0 + (r1 - r0) * hash(s, 1, 11), edge = Math.abs(x - FALL.x) / FALL.half, wave = 26 * Math.sin(x / 47 + lay * 2) + 22 * Math.sin(x / 19 + lay);
    if (hash(s, 3, 11) > gaps) PIPES.push({ x: x + r, r, top: top + (lay === 1 ? 14 * (hash(s, 4, 11) - 0.5) + 12 * Math.sin(x / 60) : 0), low: lay ? low + wave * 0.8 + 62 * (hash(s, 5, 11) - 0.5) - 44 * edge : low, f: f + 7 * hash(s, 6, 11), s });
    x += r * 1.45 + 3 * hash(s, 7, 11);
  }
}
for (const [x, r, s] of [[-168, 23, 301], [-62, 31, 302], [54, 27, 303], [182, 25, 304]] as const) PIPES.push({ x: FALL.x + x, r, top: FALL.lip, low: -20, f: 24, s, great: true });
interface Ice { f: number; t: number }
const ICE_AT: Ice = { f: 0, t: 0 };
/** The fall's face at `x`, `h` over the ice: how far it stands out toward us, and how light it is. */
function fallAt(x: number, h: number): Ice {
  let f = -40, t = 0, thin = 1;
  const mx = (x - MOON.x) / 210, mh = (h - MOON.h + 60) / 230, back = Math.exp(-(mx * mx + mh * mh) * 0.9);
  // (behind the pipes: a hollow the light comes through)
  t = 1.4 + 5.2 * back;
  for (const p of PIPES) {
    const w = 5 * (vn(h / 60, p.s, 21) - 0.5) + 3 * Math.sin(h / 41 + p.s), d = x - p.x - w;
    if (d < -40 || d > 40 || h > p.top + 8 || h < p.low) continue;
    // (thick above, a point below; those that stand widen at their foot; the pillars are drawn in at the waist)
    const k = p.low > 0 ? clamp((h - p.low) / 62) ** 0.6 : 1, r = p.r * k * (0.9 + 0.2 * vn(h / 26, p.s, 22)) * (p.great ? 0.72 + 0.5 * ((h - 150) / 150) ** 2 : 1) + (p.low < 0 ? (p.great ? 26 : 12) * Math.exp(-h / 22) : 0);
    if (Math.abs(d) >= r) continue;
    const u = d / r, z = p.f + r * 0.8 * Math.sqrt(1 - u * u) - 10 * step(p.top - 20, p.top + 8, h);
    if (z <= f) continue;
    f = z; thin = Math.abs(u);
    // (light comes through it from behind: bright along both edges and where it is thin, blue-green in its thick middle, a hard glint down one side)
    const thick = Math.sqrt(1 - u * u) * Math.min(1, r / 15);
    t = 3.0 + 5.4 * back - 2.9 * thick + 1.5 * step(0.62, 0.95, thin) + 0.8 * (vn(x / 4.2, h / 90 + p.s, 23) - 0.5) * 2 + 0.6 * (vn(x / 12, h / 17, 24) - 0.5) * 2 + (p.great ? 0.9 : p.f > 26 ? 0.4 : 0) - (p.f < 9 ? 0.9 : 0);
    // (under the curtain before it: its shade)
    if (p.f < 24 && h > 150 && h < 200) t -= 0.7;
    if (u > -0.62 && u < -0.34 && vn(h / 24, p.s, 25) > 0.42) t += 2.2;
    if (p.low > 0 && h < p.low + 16) t += 1.6;
    if (h > p.top - 9) t += 1.4;
  }
  // (its foot stands in the heap of what sprayed and froze)
  t += 1.0 * step(46, 0, h) - 0.8 * step(120, 250, Math.abs(x - FALL.x));
  ICE_AT.f = f + 20 * step(30, 0, h); ICE_AT.t = t;
  return ICE_AT;
}
const inFall = (x: number, h: number): boolean => { const s = x < FALL.x ? 0 : 9; return Math.abs(x - FALL.x) < FALL.half + 16 * step(70, 0, h) - 46 * vn(h / 58, 4 + s, 27) - 15 * vn(h / 15, 2 + s, 26) + 12; };
export const fallTone = (x: number, h: number): number => (inFall(x, h) && h < FALL.lip ? fallAt(x, h).t : -1);

// ------------------------------------------------------------------------------------------------ THE ROCK
const topOf = (x: number): number => { const near = Math.abs(x - FALL.x) - FALL.half, up = 278 + 120 * (fbm(x / 210, 1, 31, 3) - 0.4) + 14 * (vn(x / 23, 2, 31) - 0.5) + 60 * Math.exp(-(((near - 110) / 70) ** 2)); return mix(FALL.lip + 4 + 8 * vn(x / 9, 4, 31), up, step(14, 120, near + 14 * (vn(x / 12, 5, 31) - 0.5))); };
/** (noise of flat faces: three corners to a face) */
function crag(x: number, y: number, s: number): number {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, b = rnd(i + 1, j, s), c = rnd(i, j + 1, s);
  if (u + v < 1) { const a = rnd(i, j, s); return a + (b - a) * u + (c - a) * v; }
  const d = rnd(i + 1, j + 1, s); return d + (c - d) * (1 - u) + (b - d) * (1 - v);
}
/** How far the rock stands out toward us at `x`, `h` up: great faces, broken into smaller ones; it leans back as it goes up, and has steps. */
function rockAt(x: number, h: number): number {
  const sk = x + h * 0.32 * (crag(x / 420, 1, 30) - 0.5) * 2, st = h + 54 * (crag(sk / 118, h / 260, 36) - 0.5);
  // (its steps: each runs only so far, and no two are as deep)
  let back = 0; for (let k = 0; k < 6; k++) back += (8 + 26 * rnd(k, 3, 29)) * step(0, 9, st - 34 - k * 57 - 40 * rnd(k, 1, 29)) * step(0.40, 0.62, fbm(x / 150, k * 5.3, 37, 2));
  const by = 1 - step(-10, 84, Math.abs(x - FALL.x) - FALL.half);
  return by * (26 - 44 * step(150, 290, h) + 16 * (crag(sk / 30, h / 52, 28) - 0.5) - back * 0.4) + (1 - by) * (104 * (crag(sk / 158, h / 210, 32) - 0.5) + 54 * (crag(sk / 61, h / 88, 33) - 0.5) + 17 * (crag(sk / 23, h / 36, 34) - 0.5) - 0.16 * h - back + 22);
}

export interface Painted { ink: Uint8Array; /** the ice alone, as if no snow lay on it */ bare: Uint8Array; /** how deep the snow lies, dots times 8 */ deep: Uint8Array }

// ------------------------------------------------------------------------------------------------ THE GROUND
/** What throws a shade on it, toward us: [x, g, half its width, how long]. */
export type Shade = readonly [number, number, number, number];
/** What has drifted up against the fall's foot, in a few broad heaps. */
const heap = (x: number, g: number): number => { const f = footOf(x) + 34 - g, near = Math.abs(x - FALL.x); return f <= 0 ? 0 : (8 + 24 * step(330, 200, near) * sm(vn(x / 74, 8, 76))) * (clamp(f / 34) ** 1.4) * (0.7 + 0.5 * vn(x / 60, 5, 76)); };
/** How deep the snow lies: along the wind, which goes to the right and a little down the picture. */
export function snowAt(x: number, g: number): number {
  const y = g * 2, a = x + y * 0.22, b = y - x * 0.24, wa = 70 * (fbm(a / 330, b / 170, 41, 2) - 0.5), wb = 60 * (fbm(a / 260, b / 210, 42, 2) - 0.5);
  const n = 0.72 * fbm((a + wa) / 620, (b + wb) / 250, 43, 2) + 0.20 * fbm((a + wa) / 240, (b + wb) / 96, 44, 2) + 0.08 * fbm(a / 120, b / 34, 45, 2);
  // (more where they fight, less before the fall and in one long swath; all of it toward the banks)
  const r = Math.hypot((x - 20) / 470, (g - 6) / 158), rim = step(footOf(x) + 74, footOf(x) + 8, g) + step(bankOf(x) - 60, bankOf(x) + 6, g) + step(700, 860, Math.abs(x));
  const less = 0.16 * Math.exp(-(((x - 20) / 250) ** 2) - ((g + 170) / 74) ** 2) + 0.10 * Math.exp(-(((b - 90 - 60 * Math.sin(a / 300)) / 62) ** 2));
  const pool = Math.hypot((x - 120) / 230, (g - 176) / 46), s = n - 0.47 + 0.19 * Math.exp(-r * r * r) - less - 0.24 * Math.exp(-(pool ** 3)) + rim * 0.45;
  // (a tongue: steep where the wind comes from, thin at its end)
  return s <= 0 ? s * 60 : Math.min(26, 4.2 * (1 - Math.exp(-s * 34)) + s * 40);
}
const SEAMS: number[][][] = [];
for (let i = 0; i < 13; i++) {
  let x = -800 + 1600 * hash(i, 1, 51), g = -210 + 480 * hash(i, 2, 51), a = (hash(i, 3, 51) - 0.5) * 1.0 + (i % 3 === 0 ? 0.9 : 0);
  const line: number[][] = [];
  for (let k = 0; k < 90; k++) { line.push([x, g]); a += (hash(i, k, 52) - 0.5) * 0.34; x += Math.cos(a) * 11; g += Math.sin(a) * 5.5; if (k === 30 + (i * 7) % 24 && SEAMS.length < 22) { const b: number[][] = []; let X = x, Y = g, A = a + (i % 2 ? 0.9 : -0.9); for (let q = 0; q < 34; q++) { b.push([X, Y]); A += (hash(i, q, 53) - 0.5) * 0.3; X += Math.cos(A) * 10; Y += Math.sin(A) * 5; } SEAMS.push(b); } }
  SEAMS.push(line);
}

export function paint(shades: readonly Shade[]): Painted {
  const { w, h } = PIC, out = new Uint8Array(w * h), bare = new Uint8Array(w * h), deep = new Uint8Array(w * h), seam = new Uint8Array(w * h);
  for (const L of SEAMS) for (let i = 0; i + 1 < L.length; i++) for (let k = 0; k < 14; k++) {
    const u = k / 14, x = Math.round(mix(L[i][0], L[i + 1][0], u)) + PIC.x, y = Math.round(mix(L[i][1], L[i + 1][1], u)) + PIC.y, end = Math.min(1, Math.min(i, L.length - 2 - i) / 9);
    if (x < 1 || y < 6 || x >= w - 1 || y >= h - 9) continue;
    seam[y * w + x] = 3; if (hash(x >> 3, y >> 2, 54) < end * 0.7) seam[(y + 1) * w + x] = Math.max(seam[(y + 1) * w + x], 2);
    // (it goes down into the ice, away from us: a paler face under the line)
    for (let q = 2; q < 2 + 6 * end * (0.4 + vn(i / 5, L[0][0], 55)); q++) if (!seam[(y + q) * w + x]) seam[(y + q) * w + x] = 1;
  }
  const lay = (x: number, y: number, v: number): void => { if (y >= 0 && y < h) out[y * w + x] = v + 1; };
  const surf = new Float32Array(h), nor = new Float32Array(h), nox = new Float32Array(h), dep = new Float32Array(h);
  for (let i = 0; i < w; i++) {
    const x = i - PIC.x, foot = footOf(x), top = topOf(x), near = Math.abs(x - FALL.x);
    // THE SKY, the moon, the wood on the brow
    const end = Math.min(h, Math.ceil(foot + PIC.y) + 2);
    for (let y = 0; y < end; y++) {
      const Y = y - PIC.y, H = -262 - Y, d = Math.hypot(x - MOON.x, H - MOON.h), t = 0.4 + 1.6 * step(620, 280, H) + 3.9 * Math.exp(-((d / 170) ** 1.25)) + 0.8 * (fbm(x / 260 + H / 90, H / 42, 61, 2) - 0.5) * 2 * step(60, 260, d);
      let v = ink('sky', t);
      if (d < MOON.r) v = ink('moon', d > MOON.r - 2 ? 1 : fbm(x / 17, H / 17, 62, 2) > 0.6 ? 1 : 2);
      else if (t < 1.6 && rnd(x, H, 63) > 0.9988) v = ink('moon', 1);
      lay(i, y, v);
    }
    // THE WALL, from its foot to its brow
    let y0 = Math.round(foot + PIC.y) + 1, brow = near >= FALL.half;
    const fell = near < FALL.half + 30, shine = step(640, 230, near), way = x < FALL.x ? 1 : -1;
    for (let H = 0; H < Math.max(top, fell ? FALL.lip + 20 : 0); H += 0.5) {
      if (fell && H < FALL.lip && inFall(x, H)) {
        const q = fallAt(x, H), y = Math.round(foot + q.f - H + PIC.y);
        if (y < y0) { for (let Y = y0 - 1; Y >= y; Y--) lay(i, Y, ink('fall', q.t)); y0 = y; } else if (y > y0 + 2) for (let Y = y0; Y < y; Y++) lay(i, Y, ink('fall', q.t + 1.2));
        continue;
      }
      if (fell && H >= FALL.lip && near < FALL.half) {
        // (the river it was: snow, a thick lip of it over the edge)
        const over = 5 + 6 * vn(x / 23, 3, 71);
        if (H === FALL.lip) { for (let Y = y0 + Math.round(over); Y >= y0 - 13 - 4 * vn(x / 60, 1, 71); Y--) lay(i, Y, ink('snow', Y > y0 + over - 2 ? 3.2 : 5.6 + 1.6 * Math.exp(-(((x - MOON.x) / 120) ** 2)) + 0.8 * (vn(x / 19, Y / 5, 72) - 0.5) * 2)); y0 -= 13; }
        continue;
      }
      if (H >= top) continue;
      const f = rockAt(x, H), y = Math.round(foot + f * step(0, 40, H) - H + PIC.y);
      if (y >= y0) continue;
      if (y < foot + PIC.y - FALL.lip - 14 - 6 * vn(x / 13, 6, 31) - 190 * step(4, 190, near - FALL.half)) { brow = true; break; }
      const nx = (rockAt(x + 1.5, H) - rockAt(x - 1.5, H)) / 3, nh = (rockAt(x, H + 1.5) - rockAt(x, H - 1.5)) / 3;
      // (where it lies back snow stays; where it is steep there is rock, its faces that look at the fall in the fall's light)
      const lies = -nh + 0.16 * (fbm(x / 17, H / 13, 72, 2) - 0.5) * 2;
      let c: number;
      if (lies > 0.62) c = ink('snow', 3.3 + 1.0 * shine + clamp(-nh - 0.6, 0, 1.4) * 0.9 + nx * way * 0.7 - 0.6 * step(600, 1000, near) + (lies < 0.70 ? -1 : 0));
      else c = ink('rock', 1.7 + nx * way * (1.1 + 1.3 * shine) - nh * 0.7 + 0.5 * step(110, 0, H) - 0.5 * step(700, 1200, near) + 0.5 * (crag(x / 11, H / 17, 35) - 0.5));
      for (let Y = y0 - 1; Y >= y; Y--) lay(i, Y, c);
      y0 = y;
    }
    // (snow on its brow)
    if (brow) for (let q = 0, n = 5 + 6 * vn(x / 30, 1, 75); q < n; q++) lay(i, y0 - 1 - q, ink('snow', 3.4 + q * 0.3 + 1.3 * step(620, 200, near)));
    // THE GROUND: the lake and the snow on it, from the wall's foot down to the picture's edge
    surf.fill(-1e9);
    const from = foot - 2;
    for (let G = from; G < h - PIC.y + 30; G += 0.5) {
      const s = snowAt(x, G), e = G - bankOf(x);
      // (drifts against the rock; the near bank a slope that rises, then falls away)
      const H = Math.max(0, s) + heap(x, G) + (e > -20 ? 24 * step(-20, 70, e) * (0.7 + 0.6 * vn(x / 110, 6, 77)) + 10 * (fbm(x / 90, G / 34, 78, 2) - 0.5) * step(0, 80, e) : 0);
      const y = Math.round(G - H + PIC.y), y1 = Math.min(h - 1, Math.round(G + PIC.y));
      for (let Y = Math.max(0, y); Y <= y1; Y++) { surf[Y] = G; dep[Y] = s; nor[Y] = H; }
    }
    for (let y = Math.max(0, Math.round(from + PIC.y)); y < h; y++) {
      if (surf[y] < -1e8) continue;
      const G = surf[y];
      nox[y] = G;
    }
    for (let y = Math.max(1, Math.round(from + PIC.y) - 90); y < h - 1; y++) {
      const G = surf[y]; if (G < -1e8) continue;
      // the ice
      const y2 = G * 2, dist = G + 250, up = dist * 1.12, wob = 7 * (vn(x / 30, G / 9, 81) - 0.5);
      const mir = near < 300 ? Math.max(0, fallTone(x + wob, up + 4 * (vn(x / 5, G / 3, 82) - 0.5))) * step(330, 30, dist) : 0;
      let ti = 1.5 + 1.5 * (fbm(x / 270 + y2 / 700, y2 / 190, 83, 3) - 0.42) * 2 + mir * 0.62 + 1.0 * Math.exp(-(((x - 70) / 130) ** 2)) * step(420, 0, dist) * (0.4 + 0.9 * vn(x / 7, G / 46, 84));
      // (the moon standing in it, broken into bars)
      const mg = G - 176, mw = MOON.r * 0.9 * (0.5 + 0.9 * vn(3, G / 2.4, 91)) * Math.sqrt(Math.max(0, 1 - (mg / 62) ** 2)); if (Math.abs(x - MOON.x - 9 * (vn(5, G / 5, 92) - 0.5)) < mw && vn(x / 40, G / 1.7, 93) > 0.3 + 0.25 * Math.abs(mg / 62)) ti = Math.max(ti, 6.1);
      const sq = seam[y * w + i];
      if (sq === 3) ti = 6.3; else if (sq === 2) ti = Math.max(ti, 5.2); else if (sq === 1) ti += 1.3;
      // (old bubbles, frozen one over the other)
      if (vn(x / 46, y2 / 46, 85) > 0.78 && rnd(x >> 1, G | 0, 86) > 0.93) ti += 1.6;
      bare[y * w + i] = ink('ice', ti) + 1;
      const s = dep[y];
      deep[y * w + i] = clamp(Math.round(s * 8), 0, 255);
      let shade = 0;
      for (const [sx, sg, half, long] of shades) { const v = (G - sg) / long; if (v < -0.05 || v > 1) continue; const u = (x - sx + v * long * 0.24) / (half * (1 - 0.45 * v)); if (u * u < 1 - v * v * 0.5) shade = Math.max(shade, 1 - 0.55 * v); }
      if (s <= 0) {
        // (its last dust, in streaks along the wind)
        const thin = s > -5 && fbm((x + y2 * 0.22) / 90, (y2 - x * 0.24) / 7, 87, 2) > 0.52 - s * 0.045;
        out[y * w + i] = (thin ? ink('snow', 3.2 - 1.6 * shade) : ink('ice', ti - 1.3 * shade)) + 1;
        continue;
      }
      // THE SNOW: bright where it looks at the moon behind the fall, blue where it falls away toward us
      const q = 3, fx = Math.max(0, snowAt(x + q, G)) - Math.max(0, snowAt(x - q, G)) + 1.6 * (heap(x + q, G) - heap(x - q, G)), fg = Math.max(0, snowAt(x, G + q)) - Math.max(0, snowAt(x, G - q)) + 0.5 * (heap(x, G + q) - heap(x, G - q));
      const e = G - bankOf(x), ridges = (fbm((x + y2 * 0.22) / 120, (y2 - x * 0.24) / 13, 88, 2) - 0.5) * step(0.45, 0.7, vn(x / 160, y2 / 120, 89));
      let t = 4.2 + clamp(fg * 0.75 - fx * 0.12, -1.9, 1.6) + 0.9 * ridges + 1.0 * (fbm(x / 360, y2 / 330, 90, 2) - 0.5) * 2 + 0.7 * Math.exp(-((x / 420) ** 2) - (((G + 120) / 200) ** 2)) - 1.9 * step(20, 170, e) - 0.9 * step(560, 900, Math.abs(x)) - 1.7 * shade;
      if (s < 1.1) t += 1.3 * (fg > -0.6 ? 1 : -0.4);
      out[y * w + i] = ink('snow', t) + 1;
    }
  }
  return { ink: out, bare, deep };
}

// ------------------------------------------------------------------------------------------------ WHAT STANDS ON IT
/** A picture of a thing: its inks, and where its foot is in it. */
export interface Thing { w: number; h: number; ax: number; ay: number; ink: Uint8Array }
/** A thing given by how high it is over each spot of the floor (NaN: nothing there), painted by `tone` (h, how it slopes to the right, how toward us). */
function relief(w: number, up: number, down: number, high: (x: number, g: number) => number, tone: (x: number, g: number, h: number, sx: number, sg: number, face: number) => number): Thing {
  const ax = w >> 1, h = up + down, out = new Uint8Array(w * h);
  for (let i = 0; i < w; i++) {
    const x = i - ax;
    for (let g = -up; g < down; g += 0.5) {
      const H = high(x, g); if (!(H > 0.2)) continue;
      const q = (a: number, b: number): number => { const v = high(a, b); return v > 0 ? v : 0; }, sx = (q(x + 1, g) - q(x - 1, g)) / 2, sg = (q(x, g + 1) - q(x, g - 1)) / 2;
      const y = Math.round(g - H) + up, y1 = Math.min(h - 1, Math.round(g) + up);
      for (let Y = Math.max(0, y); Y <= y1; Y++) out[Y * w + i] = tone(x, g, H, sx, sg, Y - y) + 1;
    }
  }
  return { w, h, ax, ay: up, ink: out };
}
/** A BOULDER, or a block of ice: flat faces cut round it, snow on what lies back. */
export function boulder(seed: number, wide: number, tall: number, ice = false): Thing {
  const F: { a: number; b: number; c: number; id: number }[] = [{ a: 0.26 * (hash(seed, 1, 3) - 0.5), b: 0.30 + 0.2 * hash(seed, 2, 3), c: tall, id: 0.5 }], n = 8;
  for (let i = 0; i < n; i++) { const w = (i + 0.7 * hash(seed, i, 4)) / n * Math.PI * 2, s = 3.4 + 5.0 * hash(seed, i, 5), R = wide / 2 * (0.80 + 0.24 * hash(seed, i, 6)); F.push({ a: -Math.cos(w) * s, b: -Math.sin(w) * s * 2, c: s * R, id: hash(seed, i, 7) }); }
  for (let i = 0; i < 6; i++) { const w = (i + 0.8 * hash(seed, i, 8)) / 6 * Math.PI * 2, s = (ice ? 0.8 : 1.0) + (ice ? 0.9 : 1.3) * hash(seed, i, 9); F.push({ a: -Math.cos(w) * s, b: -Math.sin(w) * s * 2, c: tall * 0.97 + s * wide * (0.10 + 0.26 * hash(seed, i, 10)), id: hash(seed, i, 11) }); }
  const who = (x: number, g: number): number => { let m = 1e9, k = 0; F.forEach((f, i) => { const v = f.a * x + f.b * g + f.c; if (v < m) { m = v; k = i; } }); return k; };
  const at = (x: number, g: number): number => { const f = F[who(x, g)]; return f.a * x + f.b * g + f.c; };
  const flat = (x: number, g: number): number => { const f = F[who(x, g)]; return Math.hypot(f.a, f.b / 2); };
  return relief(wide + 30, tall + 34, Math.round(wide * 0.36) + 12, (x, g) => { const v = at(x, g); if (v <= 0) return 0; return v + (flat(x, g) < (ice ? 0.9 : 1.9) ? (ice ? 3 : 7) * (0.6 + 0.7 * vn(x / 9, g / 5, seed)) * clamp(v / 14) : 0); }, (x, g, h, sx, sg, face) => {
    const k = who(x, g), f = F[k], s = flat(x, g);
    if (s < (ice ? 0.9 : 1.9)) return face < 1 && s < 0.5 ? ink('snow', 6) : face > 6 && h > 8 ? ink('snow', 2.6) : ink('snow', 4.7 - 0.5 * s + f.b * 0.35 + 0.7 * (vn(x / 13, g / 6, seed + 1) - 0.5) * 2);
    const lift = ice ? 0 : 1.5, edge = who(x + 1.4, g) !== k || who(x, g - 1) !== k, low = clamp(1 - h / 13);
    // (what looks away from us, at the fall, is bright; toward us it is dark)
    const t = 2.2 - Math.abs(f.b) * 0.22 * (f.b < 0 ? 1 : -1) + (f.id - 0.5) * 1.5 + (edge ? 1.3 : 0) + 0.6 * (crag(x / 9, (h + g) / 13, seed + 2) - 0.5) * 2;
    if (low > 0.35 + 0.4 * vn(x / 11, 1, seed + 3)) return ink('snow', 3.2 - 0.9 * low);
    return ice ? ink('fall', t * 1.25 + 1.4 + (edge ? 1.6 : 0) + 1.2 * clamp(h / tall)) : ink('rock', t + lift);
  });
}
/** THE BLOCK HE HOWLS ON, broken off the fall: broad and flat, its front face clear ice, snow on its back. */
export function slab(): Thing {
  const H = BLOCK.h, half = (g: number): number => 92 + 9 * (vn(g / 7, 1, 95) - 0.5) * 2 - (g > 12 ? (g - 12) * 1.5 : 0) - (g < -14 ? (-14 - g) * 2.3 + 8 * (crag(g / 5, 2, 94) - 0.5) : 0) - (g > -14 ? 7 * crag(g / 9, 3, 94) : 0);
  const front = (x: number): number => 25 - 0.0016 * (x - 14) ** 2 + 5 * (crag(x / 27, 1, 96) - 0.5) * 2, high = (x: number, g: number): number => {
    if (g < -36 || g > front(x) || Math.abs(x) > half(g)) return 0;
    return H; };
  return relief(230, 86, 40, high, (x, g, h, _sx, _sg, face) => {
    if (face <= 1) return g < 3 + 8 * vn(x / 19, 2, 99) ? ink('snow', 5.4 + 0.5 * (vn(x / 90, g / 20, 100) - 0.5) * 2) : ink('fall', 8.4);
    // (its face: great flat panes, light from the fall coming through, deep in the middle; its foot in the snow)
    const up = h - face, X = x + up * 0.24, c = crag(X / 25, up / 130, 101), edge = Math.floor(X / 25 + up / 130) !== Math.floor((X + 1) / 25 + up / 130) && vn(up / 8, X / 25, 104) > 0.3;
    if (up < 5 + 6 * vn(x / 14, 3, 102)) return ink('snow', 2.8 + 0.5 * vn(x / 9, up, 103));
    return ink('fall', 2.6 + 2.6 * c + 0.05 * up + 1.3 * step(H - 12, H, up) + (edge ? 1.2 : 0) + 1.3 * step(60, 92, Math.abs(x)));
  });
}
/** THE OLD ROWING BOAT, frozen in up to its rim, its oars still out. */
export function boat(): Thing {
  const c = Math.cos(-0.34), s = Math.sin(-0.34), L = 78, half = (u: number): number => (u > 0.96 || u < -1 ? -1 : 25 * (u < -0.55 ? 0.80 + 0.2 * (u + 1) / 0.45 : u < 0.1 ? 1 : Math.sqrt(Math.max(0, 1 - ((u - 0.1) / 0.9) ** 2.1))));
  const oar = (x: number, g: number, side: number): number => { // (from its lock out over the ice, down to its blade)
    const y = g * 2, a = x * c + y * s - (side > 0 ? 4 : -2), b = (-x * s + y * c) * side, o = side > 0 ? 0.42 : 0.18, u = a * Math.sin(o) + b * Math.cos(o), v = a * Math.cos(o) - b * Math.sin(o);
    if (u < -16 || u > 104) return 0; const w = u > 76 ? 5.5 - 0.02 * (u - 88) ** 2 : 1.9; return Math.abs(v) < w ? Math.max(1.6, 10 - 0.1 * (u + 4)) : 0; };
  const hull = (x: number, g: number): [number, number] => {
    const y = g * 2, a = x * c + y * s, b = -x * s + y * c, u = a / L, w = half(u); if (w < 0 || Math.abs(b) > w) return [0, 0];
    const rim = 6 + 6 * Math.max(0, u) ** 2 + 2 * Math.max(0, -u), in_ = w - Math.abs(b);
    if (in_ < 4.2 || u < -0.945) return [rim, 1];
    for (const k of [-0.62, -0.08, 0.42]) if (Math.abs(u - k) < 0.075) return [rim - 2.5, 2];
    // (the snow that blew in lies at its lee end)
    const snow = 6 * step(-0.1, 0.75, u + 0.25 * (vn(b / 9, a / 14, 7) - 0.5)) + 4 * vn(a / 13, b / 11, 8) - 1.5; return snow > 2 ? [Math.max(1, snow), 3] : [1, 4]; };
  return relief(300, 90, 86, (x, g) => { const q = hull(x, g); return Math.max(q[0], oar(x, g, 1), oar(x, g, -1)); }, (x, g, h, _sx, _sg, face) => {
    const q = hull(x, g), o = Math.max(oar(x, g, 1), oar(x, g, -1)), y = g * 2, a = x * c + y * s, b = -x * s + y * c;
    if (q[0] === 0 && o === 0) return ink('snow', 3);
    if (o > q[0]) return face < 1 ? ink('snow', 4.6) : ink('wood', face < 3 ? 3.4 : 1);
    if (q[1] === 1) return face < 1 && vn(a / 17, b / 20, 9) > 0.36 ? ink('snow', 5.4) : face < 2 ? ink('wood', 4) : ink('wood', (face % 5 === 4 ? 0.4 : 2.3) + 0.8 * (vn(a / 24, face / 5, 10) - 0.5));
    if (q[1] === 2) return face < 1 ? ink('snow', 4.4) : ink('wood', face < 4 ? 3.1 : 0.6);
    if (q[1] === 3) return ink('snow', 3.0 + 0.9 * vn(a / 11, b / 9, 12) - (h > 5 ? 0 : 0.5));
    return ink('wood', Math.abs(((b + 40) % 8) - 4) < 0.7 ? 0 : 0.9 + 0.5 * vn(a / 20, b / 6, 11));
  });
}
/** A FIR UNDER ITS LOAD, `tall`; `bow`: how far its top hangs over (to the right, or less than 0 to the left). Its light comes from behind: its snow is bright only along the top. */
export function fir(seed: number, tall: number, bow: number): Thing {
  const w = Math.round(tall * 0.86 + Math.abs(bow) * 2) | 1, up = tall + 14, h = up + 16, ax = w >> 1, out = new Uint8Array(w * h);
  const put = (x: number, y: number, v: number): void => { const X = Math.round(x) + ax, Y = Math.round(y) + up; if (X >= 0 && Y >= 0 && X < w && Y < h) out[Y * w + X] = v + 1; };
  const lean = (H: number): number => bow * (H / tall) ** 2.6, dip = (H: number): number => Math.abs(bow) * 0.55 * Math.max(0, H / tall - 0.62) ** 1.5 * 2.6;
  for (let H = 0; H < tall; H++) { const r = 1.2 + 4.2 * (1 - H / tall); for (let x = -r; x <= r; x++) put(lean(H) + x, -H + dip(H), ink('wood', x > r - 2 ? 2 : 0.6)); }
  // (whorl over whorl of boughs, each bent down by a thick load; the lower ones first, so that the upper hang over them)
  const tiers = Math.round(tall / 16);
  for (let i = 0; i < tiers; i++) {
    const H = tall * (0.15 + 0.83 * (i / tiers) ** 0.9), k = 1 - H / tall, W = (tall * 0.30 * k ** 0.8 + 6) * (0.84 + 0.34 * hash(seed, i, 21)), cx = lean(H), cy = -H + dip(H), n = 5 + Math.round(W / 14);
    const all = Array.from({ length: n }, (_, j) => { const a = ((j + 0.8 * hash(seed + i, j, 22)) / n) * Math.PI * 2; return { a, z: Math.sin(a), j }; }).sort((p, q) => p.z - q.z);
    for (const { a, z, j } of all) {
      const len = W * (0.76 + 0.4 * hash(seed + i, j, 23)), dx = Math.cos(a) * len, dg = z * len * 0.40, fall = len * (0.40 + 0.34 * hash(seed + i, j, 24)), load = 0.65 + 0.6 * hash(seed + i, j, 25), m = Math.max(4, Math.ceil(Math.abs(dx) + Math.abs(dg) + fall) + 2), blob = 0.35 + 0.4 * hash(seed + i, j, 27);
      const way = (u: number): [number, number] => [cx + dx * u, cy + dg * u + fall * u ** 1.6];
      for (let q = 0; q <= m; q++) { const u = q / m, [x, y] = way(u), need = 3.5 + (3.5 + 5 * hash(Math.round(x / 2), i + j, 26)) * Math.sin(Math.PI * Math.min(1, u * 0.8 + 0.2)) ** 0.6; for (let e = 0; e < need; e++) put(x, y + e, ink('fir', (z > 0 ? 1.7 : 0.8) + (e > need - 1.7 ? 1 : 0) - (e < 3 ? 1 : 0))); }
      // (the load: one long heap, thickest where the bough bends)
      for (let q = 0; q <= m; q++) { const u = q / m, [x, y] = way(u), s = Math.min(10, W * 0.3) * load * (Math.exp(-(((u - blob) / 0.34) ** 2)) + 0.2) * (u > 0.93 ? 0.4 : 1); for (let e = -1; e < s; e++) put(x, y - e + 1, ink('snow', e < s * 0.34 ? 2.2 + (z > 0 ? 0.5 : 0) : e > s - 1.4 ? 5.6 : 3.6 + (z > 0 ? 0.6 : 0))); }
    }
  }
  for (let q = 0; q < 9; q++) for (let e = -1 - q * 0.2; e <= 1 + q * 0.2; e++) put(lean(tall) + e, -tall * 0.985 + dip(tall * 0.985) - 3 + q, ink('snow', e > 0 ? 3.6 : 5));
  // (its foot in the snow)
  for (let x = -12; x <= 12; x++) for (let e = 0; e < 5 * (1 - (x / 13) ** 2); e++) put(x, 2 - e, ink('snow', 3 + e * 0.4));
  return { w, h, ax, ay: up, ink: out };
}

// ------------------------------------------------------------------------------------------------ THE HALL, LAID
export interface Put { k: string; x: number; g: number }
export const KINDS: Readonly<Record<string, () => Thing>> = {
  rock1: () => boulder(3, 84, 50), rock2: () => boulder(8, 76, 56), rock3: () => boulder(14, 92, 46), rock4: () => boulder(21, 80, 52), rock5: () => boulder(33, 88, 44), small1: () => boulder(41, 52, 26), small2: () => boulder(46, 66, 32),
  boat, fir1: () => fir(1, 172, 0), fir2: () => fir(2, 152, 26), fir3: () => fir(3, 190, -36), fir4: () => fir(4, 126, 8), fir5: () => fir(5, 94, -14), fir6: () => fir(6, 204, 12), fir7: () => fir(7, 138, -20), fir8: () => fir(8, 76, 5),
};
/** THE LEES: five boulders in a wide ring round the middle, each behind which the great wave runs past him. */
export const LEES: readonly Put[] = [{ k: 'rock1', x: -306, g: -72 }, { k: 'rock2', x: 296, g: -66 }, { k: 'rock3', x: -262, g: 92 }, { k: 'rock4', x: 262, g: 104 }, { k: 'rock5', x: -66, g: 162 }];
export const BOAT: Put = { k: 'boat', x: 452, g: 24 };
export const THINGS: readonly Put[] = ((): Put[] => {
  const out: Put[] = [...LEES, BOAT, { k: 'small1', x: -470, g: -118 }, { k: 'small2', x: 560, g: -96 }, { k: 'small2', x: -640, g: 40 }, { k: 'small1', x: 330, g: 236 }], pick = (i: number, s: number, of: readonly string[]): string => of[Math.floor(hash(i, s, 91) * of.length)];
  for (let i = 0, x = -1380; x < 1390; i++, x += 46 + 40 * hash(i, 1, 92)) {
    const far = Math.abs(x - FALL.x);
    // (at the rock's foot; not before the fall)
    if (far > FALL.half + 74) out.push({ k: pick(i, 1, far < 420 ? ['fir4', 'fir5', 'fir7'] : ['fir1', 'fir2', 'fir3', 'fir6', 'fir7']), x: Math.round(x), g: Math.round(footOf(x) + 16 + 22 * hash(i, 2, 92)) });
    if (far > 560) out.push({ k: pick(i, 2, ['fir1', 'fir4', 'fir7', 'fir2']), x: Math.round(x + 26), g: Math.round(footOf(x + 26) + 52 + 26 * hash(i, 3, 92)) });
    // (on the near bank: low in the middle, tall at both sides)
    const mid = Math.abs(x) < 430;
    if (hash(i, 4, 92) > (mid ? 0.3 : 0.08)) out.push({ k: pick(i, 3, mid ? ['fir5', 'fir8', 'fir8'] : ['fir1', 'fir2', 'fir4', 'fir7']), x: Math.round(x + 9), g: Math.round(bankOf(x + 9) + (mid ? 74 : 40) + 40 * hash(i, 5, 92)) });
    out.push({ k: pick(i, 4, ['fir4', 'fir5', 'fir7', 'fir1']), x: Math.round(x - 18), g: Math.round(bankOf(x - 18) + (mid ? 190 : 120) + 50 * hash(i, 6, 92)) });
  }
  return out;
})();
export const SHADES: readonly Shade[] = [...LEES.map((p) => [p.x, p.g + 4, 44, 58] as const), [BLOCK.x, BLOCK.g + 6, 62, 40]];
