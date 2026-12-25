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
export const FALL = { x: 24, half: 236, lip: 268, back: 74 } as const;
export const MOON = { x: 62, h: 334, r: 43 } as const;
export const BLOCK = { x: 0, g: -190, h: 44 } as const;
/** THE LEES, in a wide ring round the middle: behind each the great wave runs past him (src/art/wolf_lake_things.ts paints them). */
export const LEES = [{ k: 'prow', x: -306, g: -72 }, { k: 'split', x: 296, g: -66 }, { k: 'rootplate', x: -262, g: 92 }, { k: 'ridge', x: 262, g: 104 }, { k: 'stage', x: -66, g: 162 }] as const;
/** The rock's foot: how far up the picture the bowl stands, at `x`. */
export const footOf = (x: number): number => { const u = Math.abs(x - 10) / 1000; return -262 + 250 * u ** 3.1 + 16 * (fbm(x / 170, 3, 5, 2) - 0.5) * step(200, 420, Math.abs(x - 24)) * 2; };
/** The lake's near bank. */
export const bankOf = (x: number): number => 312 - 250 * (Math.abs(x) / 1050) ** 2.2 + 26 * (fbm(x / 190, 9, 6, 2) - 0.5) * 2;
/** Is this place on the lake, `r` dots in from its edges (of the picture)? */
export const onLake = (x: number, g: number, r = 0): boolean => g > footOf(x) + 26 + r && g < bankOf(x) - 6 - r && Math.abs(x) < 880 - r * 2;

// ------------------------------------------------------------------------------------------------ THE FALL
/** IT IS A STAIR: over a broken lip, onto a ledge, spread, over that, and onto the next. Each step: how high its ledge is, how far it stands out, its middle, half its width. */
const STEPS = [{ h: FALL.lip, f: -FALL.back, x: 34, w: 112 }, { h: 204, f: -46, x: 6, w: 150 }, { h: 138, f: -18, x: 40, w: 184 }, { h: 74, f: 12, x: 16, w: 228 }] as const;
/** The ledge of step `k` over `x`: lumps of ice, never level, sinking away at both its ends; the lip has a notch in it, and there the moon stands. */
const ledge = (k: number, x: number): number => {
  if (k > 3) return -40;
  const q = STEPS[k], d = x - FALL.x + 24 - q.x, u = Math.abs(d) / q.w;
  return q.h + [6, 15, -19, 8][k] * (d / q.w) + 13 * (vn(x / 41, k * 3, 12) - 0.5) * 2 + 7 * (vn(x / 15, k * 5, 13) - 0.5) * 2 - 74 * step(0.62, 1.12, u) ** 1.5 - (k ? 0 : 52 * Math.exp(-(((x - MOON.x) / 44) ** 4)) - 16 * Math.exp(-(((x - MOON.x - 62) / 20) ** 2)) - 9 * Math.exp(-(((x - MOON.x + 66) / 26) ** 2)));
};
/** How deep the lump of ice hangs down over that ledge's edge. */
const lump = (k: number, x: number): number => 18 + 12 * vn(x / 29, k * 7, 14) + 7 * vn(x / 9, k * 9, 14);
/** A COLUMN grown down from a ledge to the next one: thick where it leaves it, a waist, a foot that spreads; or an icicle, which ends before it gets there. */
interface Col { x: number; r: number; k: number; s: number; to: number; out: number }
const COLS: Col[] = [];
STEPS.forEach((q, k) => {
  const L = FALL.x - 24 + q.x;
  // (thin ones far back in the hollows)
  for (let x = L - q.w * 0.86, i = 0; x < L + q.w * 0.86; i++) { const s = 1000 * k + i, r = 4 + 6 * hash(s, 1, 13); COLS.push({ x, r, k, s, to: 0, out: -9 }); x += r * 2 + 14 + 26 * hash(s, 2, 13); }
  // (the towers: some alone, some grown into one another, between them deep hollows)
  for (let x = L - q.w * 0.98, i = 0; x < L + q.w * 0.96; i++) {
    const s = 1000 * k + 300 + i, r = 9 + (19 + 5 * k) * hash(s, 1, 11) ** 1.1, gap = hash(s, 4, 11) < 0.34 ? -r * 0.35 : 12 + 24 * hash(s, 5, 11);
    COLS.push({ x: x + r, r, k, s, to: 0, out: 6 * (hash(s, 3, 11) - 0.5) });
    // (over a hollow points hang down from the edge)
    if (gap > 9) for (let j = 0, n = Math.round(gap / 8); j < n; j++) COLS.push({ x: x + r * 2 + gap * ((j + 0.3 + 0.4 * hash(s, 12 + j, 11)) / n), r: 3.4 + 3.6 * hash(s, 16 + j, 11), k, s: s + 100 + j * 100, to: 18 + 54 * hash(s, 8 + j, 11) ** 1.5, out: 2 });
    x += r * 2 + gap;
  }
});
/** TONGUES of it hang over the rock's ledges on both sides, fringed with points: [middle, how high, half as wide, how long at most]. */
const TONGUES = [[-142, 196, 30, 66], [-196, 128, 40, 84], [-318, 150, 24, 44], [156, 190, 24, 70], [214, 150, 36, 92], [282, 84, 42, 70], [338, 176, 22, 40]] as const;
const HANGS: { x: number; r: number; top: number; len: number; s: number }[] = [];
TONGUES.forEach(([m, top, w, long], q) => { for (let x = m - w, i = 0; x < m + w; i++) { const s = 7000 + q * 100 + i, r = 3.5 + 7 * hash(s, 1, 18) ** 1.5, u = (x + r - m) / w; HANGS.push({ x: FALL.x + x + r, r, top: top - 14 * u * u + 5 * (hash(s, 2, 18) - 0.5) + 0.16 * (x - m) * (m < 0 ? 1 : -1), len: 10 + long * Math.max(0, 1 - Math.abs(u) ** 1.7) * (0.3 + 0.75 * hash(s, 3, 18)), s }); x += r * 1.7; } });
interface Ice { f: number; t: number; snow: number; hit: boolean }
const ICE_AT: Ice = { f: 0, t: 0, snow: 0, hit: false };
/** The rock comes through it here: [x, h, half as wide, half as high]. */
const THROUGH = [[-84, 152, 38, 40, -40], [106, 92, 50, 34, -6]] as const;
const knob = (x: number, h: number, q: number): number => { const [a, b, c, d] = THROUGH[q], u = x - FALL.x - a, v = h - b; return 1 - Math.abs(u * 0.94 + v * 0.34) / (c * (0.74 + 0.5 * crag((v + u) / 27, a, 14))) - Math.abs(v * 0.94 - u * 0.34) / (d * (0.74 + 0.5 * crag((u - v) / 23, b, 14))); };
const comes = (x: number, h: number): boolean => knob(x, h, x < FALL.x ? 0 : 1) > 0;
/** The fall's face at `x`, `h` over the ice: how far it stands out toward us, how light it is, how much of it is snow. */
function fallAt(x: number, h: number): Ice {
  const X = x - FALL.x + 24, back = Math.exp(-(((x - MOON.x) / 150) ** 2) - ((h - 226) / 205) ** 2);
  ICE_AT.hit = false; ICE_AT.snow = 0;
  let k = 3; while (k > 0 && h > ledge(k, x)) k--;
  const q = STEPS[k], top = ledge(k, x), low = ledge(k + 1, x), nf = k < 3 ? STEPS[k + 1].f : q.f + 16, up = top - h, side = X < q.x ? 0 : 9, u0 = Math.abs(X - q.x) / q.w / (mix(0.84, 1.10, clamp(up / Math.max(30, top - Math.max(low, 0)))) - 0.13 * vn(h / 19, k + side, 15) - 0.05 * vn(h / 6, k + side, 17));
  let f = -1e9, t = 0;
  if (up >= 0 && u0 < 0.97) { f = q.f - 13; t = 0.2 + 1.5 * back + 0.9 * vn(x / 8, h / 50, 16) - 0.8 * step(30, 0, up); ICE_AT.hit = true; }
  for (const p of COLS) {
    if (p.k !== k || Math.abs(x - p.x) > 74 || up < 0 || u0 >= 1) continue;
    const sway = p.to ? 0 : 7 * (vn(h / 52, p.s, 21) - 0.5), d = x - p.x - sway, end = p.to ? lump(k, p.x) + p.to : 1e9; if (up > end) continue;
    const over = Math.max(0, h - low), spread = k < 3 ? Math.exp(-over / 13) : 0.6 * Math.exp(-Math.max(0, h) / 16);
    const R = p.to ? p.r * clamp((end - up) / p.to) ** 0.75 : p.r * (0.80 + 0.30 * Math.exp(-up / 26) + 0.75 * spread + 0.16 * (vn(h / 23, p.s, 22) - 0.5) * 2);
    if (Math.abs(d) >= R) continue;
    const u = d / R, thick = Math.sqrt(1 - u * u), z = q.f - 5 + p.out + Math.min(20, p.r) * 0.62 * thick + (nf - q.f - 4) * spread * thick;
    if (z <= f) continue;
    f = z; ICE_AT.hit = true;
    // (light from behind it: bright along both its edges, deeper where it is thick; the water's threads run down it, and a long glint)
    t = 3.1 + 3.9 * back - 1.7 * thick * Math.min(1, p.r / 15) + 1.3 * step(0.70, 0.98, Math.abs(u)) + 1.0 * (vn(u * 3.4 + p.s, h / 75, 23) - 0.5) * 2 + 0.5 * (vn(x / 17, h / 13, 24) - 0.5) * 2 + 1.5 * spread;
    if (u > -0.60 && u < -0.60 + 3.4 / R && vn(h / 24, p.s, 25) > 0.42) t += 2.2;
    if (p.r > 15 && u > 0.26 && u < 0.26 + 2.2 / R && vn(h / 31, p.s + 3, 25) > 0.6) t += 1.4;
    if (p.to) t += 0.9 + (end - up < 12 ? 1.4 : 0); else if (p.out < -8) t -= 2.9;
    // (under the edge it hangs from it lies in shade)
    t -= 1.3 * step(26, 4, up - lump(k, x));
  }
  // (the lump on the ledge's edge, over all of them)
  const deep = lump(k, x);
  if (up >= 0 && up < deep && u0 < 1) {
    const v = up / deep, z = q.f + 2 + 13 * Math.sqrt(Math.max(0, 1 - (1.7 * v - 1) ** 2));
    { f = Math.max(f, z); ICE_AT.hit = true; t = 5.4 + 3.2 * back - 3.6 * v ** 1.4 + 0.8 * (vn(x / 7, h / 9, 26) - 0.5) * 2; if (v > 0.86) t += 1.1; ICE_AT.snow = up < 3 + 9 * (fbm(x / 34, k * 4, 27, 2) - 0.32) * (k ? 1.5 : 1) ? 1 - 0.7 * v : 0; }
  }
  if (Math.abs(x - FALL.x) > 100) for (const p of HANGS) {
    if (Math.abs(x - p.x) > p.r || h > p.top || h < p.top - p.len) continue;
    const v = (p.top - h) / p.len, u = (x - p.x) / Math.max(0.6, p.r * (1 - v) ** 0.55 * Math.min(1, 0.45 + (p.top - h) / 6)), z = rockAt(x, h) + 5 + p.r * 0.8 * (1 - u * u) * Math.min(1, (p.top - h) / 9); if (Math.abs(u) >= 1 || z <= f) continue;
    f = z; ICE_AT.hit = true; ICE_AT.snow = p.top - h < 3 + 3 * hash(p.s, 5, 18) ? 0.8 : 0;
    t = 2.5 + 3.2 * back - 1.0 * (1 - u * u) + 1.5 * step(0.5, 0.95, Math.abs(u)) + 1.6 * step(0.7, 1, v) + 0.7 * (vn(x / 3, h / 30, 23) - 0.5) * 2;
  }
  ICE_AT.f = f; ICE_AT.t = t;
  return ICE_AT;
}
const inFall = (x: number, h: number): boolean => Math.abs(x - FALL.x) < 370 && h < FALL.lip + 34 && !comes(x, h) && fallAt(x, h).hit;
export const fallTone = (x: number, h: number): number => (inFall(x, h) ? ICE_AT.t : -1);

// ------------------------------------------------------------------------------------------------ THE ROCK
const topOf = (x: number): number => 278 + 120 * (fbm(x / 210, 1, 31, 3) - 0.4) + 14 * (vn(x / 23, 2, 31) - 0.5) + 70 * Math.exp(-(((Math.abs(x - FALL.x) - 330) / 80) ** 2));
/** How high the rock reaches beside the lip, as one sees it (dots up the picture from its foot): it comes down to the notch in broken shoulders. */
const shoulder = (x: number): number => { const n = Math.abs(x - FALL.x - 10) - 96; return FALL.lip + FALL.back - 34 + 210 * step(-10, 250, n + 60 * (crag(x / 44, 7, 26) - 0.5)) + 34 * (crag(x / 27, 8, 26) - 0.5) + 9 * (crag(x / 9, 9, 26) - 0.5); };
/** (noise of flat faces: three corners to a face) */
export function crag(x: number, y: number, s: number): number {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, b = rnd(i + 1, j, s), c = rnd(i, j + 1, s);
  if (u + v < 1) { const a = rnd(i, j, s); return a + (b - a) * u + (c - a) * v; }
  const d = rnd(i + 1, j + 1, s); return d + (c - d) * (1 - u) + (b - d) * (1 - v);
}
/** How far the rock stands out toward us at `x`, `h` up: great faces, broken into smaller ones; it leans back as it goes up, and has steps. */
function rockAt(x: number, h: number): number {
  const sk = x + h * 0.32 * (crag(x / 420, 1, 30) - 0.5) * 2 + 30 * (vn(h / 47, x / 300, 40) - 0.5) + 5 * (crag(h / 17, x / 90, 40) - 0.5), st = h + 54 * (crag(sk / 118, h / 260, 36) - 0.5);
  // (its steps: each runs only so far, and no two are as deep)
  let back = 0; for (let k = 0; k < 6; k++) back += (8 + 26 * rnd(k, 3, 29)) * step(0, 9, st - 34 - k * 57 - 40 * rnd(k, 1, 29)) * step(0.40, 0.62, fbm(x / 150, k * 5.3, 37, 2));
  const by = 1 - step(0, 120, Math.abs(x - FALL.x) - 180);
  return by * (-24 - 0.27 * h + 34 * (crag(sk / 42, h / 60, 28) - 0.5) + 14 * (crag(sk / 17, h / 24, 27) - 0.5) - back * 0.35) + (1 - by) * (104 * (crag(sk / 158, h / 210, 32) - 0.5) + 54 * (crag(sk / 61, h / 88, 33) - 0.5) + 17 * (crag(sk / 23, h / 36, 34) - 0.5) - 0.16 * h - back + 22);
}

export interface Painted { ink: Uint8Array; /** the ice alone, as if no snow lay on it */ bare: Uint8Array; /** how deep the snow lies, dots times 8 */ deep: Uint8Array; /** the long cracks in the ice: 3 the line itself */ seam: Uint8Array }

// ------------------------------------------------------------------------------------------------ THE GROUND
/** What throws a shade on it, toward us: [x, g, half its width, how long]. */
export type Shade = readonly [number, number, number, number];
/** The TAILS the wind drew behind the five: snow in the lee of each, long and pointed, all the same way (0 none, 1 its ridge). */
export function tail(x: number, g: number): number {
  let m = 0;
  for (const p of LEES) {
    const d = x - p.x, u = d / 165; if (u < -0.5 || u > 1) continue;
    const v = (g - p.g - 1 - 0.13 * d - 5 * (vn(d / 40, p.x, 46) - 0.5)) / (19 * (u < 0 ? 1 : (1 - u) ** 0.7) + 1);
    if (u >= -0.12 && v * v < 1) m = Math.max(m, (1 - v * v) * (1 - Math.max(0, u)) ** 0.8 * step(-0.12, 0.1, u));
  }
  return m;
}
/** What has drifted up against the fall's foot, in a few broad heaps, and in the lee of the five. */
const heap = (x: number, g: number): number => { const f = footOf(x) + 34 - g, near = Math.abs(x - FALL.x); return f <= 0 ? 6 * tail(x, g) : (6 + 22 * step(200, 300, near) * sm(vn(x / 74, 8, 76)) + 9 * vn(x / 40, 9, 76)) * (clamp(f / 34) ** 1.4) * (0.7 + 0.5 * vn(x / 60, 5, 76)); };
/** How deep the snow lies: along the wind, which goes to the right and a little down the picture. */
export function snowAt(x: number, g: number): number {
  const y = g * 2, a = x + y * 0.22, b = y - x * 0.24, wa = 70 * (fbm(a / 330, b / 170, 41, 2) - 0.5), wb = 60 * (fbm(a / 260, b / 210, 42, 2) - 0.5);
  const n = 0.72 * fbm((a + wa) / 620, (b + wb) / 250, 43, 2) + 0.20 * fbm((a + wa) / 240, (b + wb) / 96, 44, 2) + 0.08 * fbm(a / 120, b / 34, 45, 2);
  // (more where they fight, less before the fall and in one long swath; all of it toward the banks)
  const r = Math.hypot((x - 20) / 470, (g - 6) / 158), rim = step(footOf(x) + 74, footOf(x) + 8, g) + step(bankOf(x) - 60, bankOf(x) + 6, g) + step(700, 860, Math.abs(x));
  const less = 0.16 * Math.exp(-(((x - 20) / 250) ** 2) - ((g + 170) / 74) ** 2) + 0.10 * Math.exp(-(((b - 90 - 60 * Math.sin(a / 300)) / 62) ** 2));
  const pool = Math.hypot((x - 120) / 230, (g - 176) / 46), s = n - 0.47 + 0.19 * Math.exp(-r * r * r) - less - 0.24 * Math.exp(-(pool ** 3)) + rim * 0.45 + 0.17 * tail(x, g);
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
  const front = new Float32Array(h), surf = new Float32Array(h), nor = new Float32Array(h), nox = new Float32Array(h), dep = new Float32Array(h);
  for (let i = 0; i < w; i++) {
    const x = i - PIC.x, foot = footOf(x), top = topOf(x), near = Math.abs(x - FALL.x);
    // THE SKY, the moon, the wood on the brow
    const end = Math.min(h, Math.ceil(foot + PIC.y) + 2);
    for (let y = 0; y < end; y++) {
      const Y = y - PIC.y, H = -262 - Y, d = Math.hypot(x - MOON.x, H - MOON.h), t = 0.4 + 1.7 * step(640, 260, H) + 0.7 * (fbm(x / 330 + H / 90, H / 60, 61, 2) - 0.5) * 2;
      let v = ink('sky', t);
      if (d < MOON.r) v = ink('moon', d > MOON.r - 2 ? 1 : fbm(x / 17, H / 17, 62, 2) > 0.6 ? 1 : 2);
      else if (t < 1.8 && rnd(x, H, 63) > 0.9988) v = ink('moon', 1);
      // (thin clouds beside it, their edges lit where they are near it)
      for (const [cx, ch, rx, ry, s] of [[150, 26, 170, 11, 1], [238, 44, 120, 7, 2], [-150, 4, 120, 8, 3], [-420, 62, 210, 10, 4], [560, 70, 240, 11, 5]] as const) {
        const a = (x - MOON.x - cx) / rx, b = (H - MOON.h - ch - 9 * Math.sin(x / 90 + s)) / ry, c = 1 - a * a - b * b + 1.5 * (fbm(x / 60, H / 7, 64 + s, 3) - 0.5);
        if (c > 0.35) v = ink('sky', c < 0.62 && b < 0.3 ? 3.2 + 2.4 * Math.exp(-((d / 190) ** 2)) + (d < 110 ? 1 : 0) : 2.6 + 0.8 * Math.exp(-((d / 260) ** 2)));
      }
      lay(i, y, v);
    }
    // THE WALL, from its foot to its brow
    let y0 = Math.round(foot + PIC.y) + 1, last = y0, brow = true;
    const fell = near < 370, side = x < FALL.x ? 0 : 1, shine = step(640, 200, near), way = side ? -1 : 1, most = fell ? Math.max(top, FALL.lip + 34) : top, cap = foot + PIC.y - (near < 700 ? shoulder(x) : 9999);
    front.fill(-1e9);
    // (each spot of it by how far it stands out: what overhangs hides what is behind it)
    const put = (y: number, f: number, c: number, step_: number): void => {
      if (y < last) for (let Y = last - 1; Y >= y; Y--) { if (Y >= 0 && f > front[Y]) { front[Y] = f; lay(i, Y, Y > y + 4 ? step_ : c); } }
      else if (y >= 0 && y < h && f > front[y]) { front[y] = f; lay(i, y, c); }
      last = y; if (y < y0) y0 = y;
    };
    for (let H = 0; H < most; H += 0.5) {
      if (fell && inFall(x, H)) {
        const q = ICE_AT, y = Math.round(foot + q.f - H + PIC.y), c = q.snow ? ink('snow', 3.6 + 2.2 * q.snow + 0.7 * (vn(x / 8, H / 4, 71) - 0.5) * 2 + 0.9 * Math.exp(-(((x - MOON.x) / 120) ** 2))) : ink('fall', q.t);
        put(y, q.f, c, c);
        if (y <= y0) brow = false;
        continue;
      }
      const kn = fell && comes(x, H);
      if (!kn && (H >= top || (fell && H > 150 && Math.abs(x - FALL.x - 10) < 92 + 0.62 * (H - 190) + 44 * (vn(H / 21, side * 4, 39) - 0.5)))) continue;
      const at = kn ? (a: number, b: number): number => THROUGH[side][4] + 25 * Math.max(0, knob(a, b, side)) + 9 * (crag((a - b * 0.4) / 14, (b + a * 0.3) / 17, 38) - 0.5) : rockAt, f = at(x, H) * (kn ? 1 : step(0, 40, H)), y = Math.round(foot + f - H + PIC.y);
      if (y < cap && !kn) break;
      if (y >= last && !(y < h && y >= 0 && f > front[y])) { last = Math.min(last, y); continue; }
      if (y <= y0) brow = !kn;
      const nx = (at(x + 1.5, H) - at(x - 1.5, H)) / 3, nh = (at(x, H + 1.5) - at(x, H - 1.5)) / 3;
      // (where it lies back snow stays; where it is steep there is rock, its faces that look at the fall in the fall's light)
      const lies = (kn ? (H > THROUGH[side][1] - 4 && knob(x, H, side) < 0.34 + 0.2 * vn(x / 7, 1, 38) ? 0.8 : 0) : -nh) + 0.16 * (fbm(x / 17, H / 13, 72, 2) - 0.5) * 2, dark = ink('rock', 0.9 + 1.3 * shine + 0.9 * (crag(x / 9, H / 30, 35) - 0.5) * 2);
      let c: number;
      if (lies > 0.62) c = ink('snow', 3.3 + 1.0 * shine + clamp(-nh - 0.6, 0, 1.4) * 0.9 + nx * way * 0.7 - 0.6 * step(600, 1000, near) + (lies < 0.70 ? -1 : 0));
      else c = ink('rock', 1.7 + nx * way * (1.1 + 1.3 * shine) - nh * 0.7 + 0.5 * step(110, 0, H) - 0.5 * step(700, 1200, near) + 0.5 * (crag(x / 11, H / 17, 35) - 0.5));
      // (where the wall jumps back the step between is rock, never a post of snow)
      put(y, f, c, c >= AT.snow && c < AT.snow + 8 ? dark : c);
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
      const q = 3, fx = Math.max(0, snowAt(x + q, G)) - Math.max(0, snowAt(x - q, G)) + 1.6 * (heap(x + q, G) - heap(x - q, G)) * (G > foot + 34 ? 0.35 : 1), fg = Math.max(0, snowAt(x, G + q)) - Math.max(0, snowAt(x, G - q)) + 0.5 * (heap(x, G + q) - heap(x, G - q));
      const e = G - bankOf(x), ridges = (fbm((x + y2 * 0.22) / 120, (y2 - x * 0.24) / 13, 88, 2) - 0.5) * step(0.45, 0.7, vn(x / 160, y2 / 120, 89));
      let t = 4.2 + clamp(fg * 0.75 - fx * 0.12, -1.9, 1.6) + 0.9 * ridges + 1.0 * (fbm(x / 360, y2 / 330, 90, 2) - 0.5) * 2 + 0.7 * Math.exp(-((x / 420) ** 2) - (((G + 120) / 200) ** 2)) - 1.9 * step(20, 170, e) - 0.9 * step(560, 900, Math.abs(x)) - 1.7 * shade;
      if (s < 1.1) t += 1.3 * (fg > -0.6 ? 1 : -0.4);
      out[y * w + i] = ink('snow', t) + 1;
    }
  }
  return { ink: out, bare, deep, seam };
}

/** What throws its shade on the ice: the five of them, and the block. */
export const SHADES: readonly Shade[] = [...LEES.map((p) => [p.x, p.g + 5, 34, 46] as const), [BLOCK.x, BLOCK.g + 10, 78, 44]];
