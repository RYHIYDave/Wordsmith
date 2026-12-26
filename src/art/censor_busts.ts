// THE BUSTS IN THE CENSOR'S HALL AS THINGS (floor 15; godot/scripts/act2/censor_busts.gd): old marble heads, men and women, each somebody, each worn in its own way; what
// they stand on; and what is left of them. Behind `--censorbusts=1`, off. The hall's own small ones (art/face_hall.ts) stay as they are where nobody fights.
//   ONE SOLID EACH (`head`, `gear`, `chest`), told by how far a place is from it, lit once from the window's side; every head can be turned any way (it flies, it rolls, it lies on
//   its cheek) and is still the same head under the same light.
//   PAINTED IN CLEAN PATCHES (`paint`): a picture dot is looked at in sixteen places and takes the tone of the middle one; along an edge turned to the light one light dot, one dark
//   one under everything that lies over something else. Then what is DRAWN: lids, the line of the lips, cracks, the bright rough faces where it broke.
//   THREE NUMBERS A DOT, no colour: its stuff and tone; WHEN THE INK COMES TO IT (it runs down from the brow, over the breast, down the column: godot asks how far it has run); how near
//   the eyes it lies (they open, and light their own face).
//   Lengths: a head from chin to crown is 1. x to its left as we see it from before, y the way it looks, z up; the chin at z 0.
import { h2, noise } from './solid/shapes';

export type F3 = (x: number, y: number, z: number) => number;
export type M3 = readonly [number, number, number, number, number, number, number, number, number];
const mx = Math.max, mn = Math.min, ab = Math.abs, sq = Math.sqrt;
const hy = (a: number, b: number): number => sq(a * a + b * b);
const h3 = (a: number, b: number, c: number): number => sq(a * a + b * b + c * c);
export const cl = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const st = (a: number, b: number, v: number): number => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Two shapes grown into each other over a breadth of k; one cut out of the other, its edge as soft. */
const un = (a: number, b: number, k: number): number => { const h = mx(k - ab(a - b), 0) / k; return mn(a, b) - h * h * k * 0.25; };
const cut = (a: number, b: number, k: number): number => { const h = mx(k - ab(a + b), 0) / k; return mx(a, -b) + h * h * k * 0.25; };
const egg = (x: number, y: number, z: number, a: number, b: number, c: number): number => {
  const p = x / a, q = y / b, r = z / c, k0 = sq(p * p + q * q + r * r), k1 = sq((p / a) ** 2 + (q / b) ** 2 + (r / c) ** 2);
  return k1 < 1e-6 ? -mn(a, b, c) : (k0 * (k0 - 1)) / k1;
};
/** A limb from a to b, `ra` thick here and `rb` there. */
const limb = (x: number, y: number, z: number, ax: number, ay: number, az: number, bx: number, by: number, bz: number, ra: number, rb: number): number => {
  const ux = bx - ax, uy = by - ay, uz = bz - az, t = cl(((x - ax) * ux + (y - ay) * uy + (z - az) * uz) / (ux * ux + uy * uy + uz * uz));
  return h3(x - ax - ux * t, y - ay - uy * t, z - az - uz * t) - (ra + (rb - ra) * t);
};

/** THE SAME SHAPE, ASKED QUICKLY: how far off it is, known beforehand at the middle of each of n x n x n cells round (cx, cy, cz); near it, the shape itself is asked. `slack`: how much
 *  less than the truth its own numbers may be (they are no exact distances). */
export function quick(f: F3, c: readonly number[], r: number, n = 40): F3 {
  const s = (2 * r) / n, x0 = c[0] - r, y0 = c[1] - r, z0 = c[2] - r, g = new Float32Array(n * n * n), half = s * 0.8661;
  for (let k = 0; k < n; k++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) g[(k * n + j) * n + i] = f(x0 + (i + 0.5) * s, y0 + (j + 0.5) * s, z0 + (k + 0.5) * s);
  return (x, y, z) => {
    const i = ((x - x0) / s) | 0, j = ((y - y0) / s) | 0, k = ((z - z0) / s) | 0;
    if (x < x0 || y < y0 || z < z0 || i >= n || j >= n || k >= n) { const a = mx(ab(x - c[0]) - r, ab(y - c[1]) - r, ab(z - c[2]) - r); return a > 0.03 ? a : f(x, y, z); }
    const q = g[(k * n + j) * n + i];
    return q > half + 0.05 ? q - half : q < -half - 0.05 ? q + half : f(x, y, z);
  };
}

/** THE SAME SHAPE KNOWN BEFOREHAND, finely: its distance at the corners of n x n x n cells, between them as the corners say (a colossal head is painted three hundred times: asked anew for each ray, its
 *  curls took four seconds a picture). `had`: the corners from the last time. */
export function known(f: F3, c: readonly number[], r: number, n: number, had?: Float32Array): { f: F3; g: Float32Array } {
  const s = (2 * r) / (n - 1), x0 = c[0] - r, y0 = c[1] - r, z0 = c[2] - r;
  let g = had;
  if (!g) {
    g = new Float32Array(n * n * n);
    const rough = quick(f, c, r, 40);
    for (let k = 0; k < n; k++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) g[(k * n + j) * n + i] = rough(x0 + i * s, y0 + j * s, z0 + k * s);
  }
  const G = g;
  return { g: G, f: (x, y, z) => {
    const a = (x - x0) / s, b = (y - y0) / s, d = (z - z0) / s, i = a | 0, j = b | 0, k = d | 0;
    if (a < 0 || b < 0 || d < 0 || i >= n - 1 || j >= n - 1 || k >= n - 1) return mx(0.03, ab(x - c[0]) - r, ab(y - c[1]) - r, ab(z - c[2]) - r);
    const u = a - i, v = b - j, w = d - k, o = (k * n + j) * n + i, q = n * n;
    const p0 = G[o] + (G[o + 1] - G[o]) * u, p1 = G[o + n] + (G[o + n + 1] - G[o + n]) * u, p2 = G[o + q] + (G[o + q + 1] - G[o + q]) * u, p3 = G[o + q + n] + (G[o + q + n + 1] - G[o + q + n]) * u;
    const l = p0 + (p1 - p0) * v, h = p2 + (p3 - p2) * v;
    return l + (h - l) * w;
  } };
}

/** How much of what is finer than a dot of the game is cut (1: seen from near; a half: at the game's own size, where it would only be noise). */
let FINE = 1;
export const finely = (k: number): void => { FINE = k; };

// --- WHO THEY ARE --------------------------------------------------------------------------------------------------------------------------------------------
export type Who = {
  name: string;
  /** A woman's bones; how old (0 to 1); how heavy the jaw; how full the lips; how strong the brow; how long the nose. */
  her: number; age: number; jaw: number; lips: number; brow: number; nose: number;
  hair: 'none' | 'crop' | 'locks' | 'fringe' | 'knot' | 'long' | 'wreath' | 'swept' | 'mane' | 'plaits';
  beard: 'none' | 'short' | 'long' | 'lip' | 'great' | 'full';
  on: 'none' | 'laurel' | 'crown' | 'veil' | 'walls' | 'helm' | 'band';
  chest: 'toga' | 'bare' | 'mail' | 'herm' | 'gown';
  /** What time has done: the nose, an ear, the chin gone; a whole piece of the head sheared off by a plane (nx, ny, nz, how far out); cracks: each a plane it runs along, and which part of it. */
  lost?: { nose?: number; ear?: number; chin?: number; shear?: [number, number, number, number]; tip?: number };
  cracks?: [number, number, number, number, number, number][];
  /** How it holds its head: turned, bowed, tilted (degrees). */
  hold?: [number, number, number];
  /** A head that stands by itself: cut flat so far under its chin. */
  base?: number;
};
export const WHO: Who[] = [
  /* 0 */ { name: 'the emperor', her: 0, age: 0.35, jaw: 1.1, lips: 0.9, brow: 1.05, nose: 1, hair: 'crop', beard: 'none', on: 'laurel', chest: 'toga', cracks: [[0.62, 0.2, 0.75, 0.42, 0.18, 0.75]], hold: [0, 0, 0] },
  /* 1 */ { name: 'the thinker', her: 0, age: 1, jaw: 0.95, lips: 0.7, brow: 1.3, nose: 1.1, hair: 'none', beard: 'long', on: 'none', chest: 'bare', lost: { tip: 1 }, cracks: [[0.85, 0.1, -0.5, -0.12, 0.45, 1.1]], hold: [0, 8, 0] },
  /* 2 */ { name: 'the veiled', her: 1, age: 0, jaw: 0.84, lips: 1.1, brow: 0.5, nose: 0.9, hair: 'knot', beard: 'none', on: 'veil', chest: 'gown', hold: [10, 0, 0] },
  /* 3 */ { name: 'the king', her: 0, age: 0.5, jaw: 1.08, lips: 0.8, brow: 1.2, nose: 1.05, hair: 'crop', beard: 'short', on: 'crown', chest: 'mail', cracks: [[0.3, 0.1, 0.95, 0.6, 0.5, 1.1]], hold: [0, -2, 0] },
  /* 4 */ { name: 'the youth', her: 0, age: 0, jaw: 0.98, lips: 1.25, brow: 0.8, nose: 0.95, hair: 'locks', beard: 'none', on: 'none', chest: 'bare', lost: { ear: 1 }, cracks: [[0.95, 0, 0.3, 0.16, 0.0, 0.55]], hold: [0, 10, -8] },
  /* 5 */ { name: 'the lady', her: 1, age: 0.1, jaw: 0.86, lips: 1.15, brow: 0.55, nose: 0.92, hair: 'knot', beard: 'none', on: 'band', chest: 'gown', cracks: [[0.8, 0.3, 0.5, 0.36, 0.1, 0.6]], hold: [0, 0, 6] },
  /* 6 */ { name: 'the old man', her: 0, age: 1, jaw: 1, lips: 0.6, brow: 1.25, nose: 1, hair: 'fringe', beard: 'none', on: 'none', chest: 'toga', lost: { nose: 1 }, cracks: [[0.7, 0.1, 0.7, 0.5, 0.55, 1.1], [0.2, 0.1, 0.97, 0.18, 0.0, 0.4]], hold: [0, 4, 0] },
  /* 7 */ { name: 'the queen', her: 1, age: 0.3, jaw: 0.9, lips: 1, brow: 0.7, nose: 1, hair: 'plaits', beard: 'none', on: 'walls', chest: 'gown', hold: [0, -3, 0] },
  /* 8 */ { name: 'the soldier', her: 0, age: 0.2, jaw: 1.12, lips: 0.85, brow: 1.1, nose: 1, hair: 'crop', beard: 'none', on: 'helm', chest: 'mail', cracks: [[0.5, 0.1, 0.85, 0.72, 0.55, 1.2]], hold: [0, 0, 0] },
  /* 9 */ { name: 'the matron', her: 1, age: 0.6, jaw: 0.98, lips: 0.85, brow: 0.8, nose: 1.02, hair: 'wreath', beard: 'none', on: 'none', chest: 'gown', lost: { tip: 1 }, hold: [0, 2, 0] },
  /* 10 */ { name: 'the smith', her: 0, age: 0.7, jaw: 1.1, lips: 0.75, brow: 1.3, nose: 1.1, hair: 'crop', beard: 'short', on: 'none', chest: 'herm', lost: { ear: 1 }, cracks: [[0.55, 0.1, 0.8, 0.46, 0.1, 0.95]], hold: [0, 3, 0] },
  /* 11 */ { name: 'the singer', her: 0, age: 0.3, jaw: 0.95, lips: 1, brow: 0.9, nose: 1, hair: 'long', beard: 'lip', on: 'band', chest: 'bare', lost: { chin: 1 }, hold: [0, -8, 6] },
  /* 12 */ { name: 'the half', her: 1, age: 0, jaw: 0.9, lips: 1.1, brow: 0.6, nose: 0.95, hair: 'knot', beard: 'none', on: 'none', chest: 'herm', lost: { shear: [-0.74, 0.1, 0.66, 0.5] }, hold: [0, 4, 0] },
  /* 13 */ { name: 'the northman', her: 0, age: 0.4, jaw: 1.05, lips: 0.85, brow: 1.2, nose: 1, hair: 'swept', beard: 'lip', on: 'none', chest: 'bare', lost: { ear: -1 }, cracks: [[0.8, 0.2, -0.55, -0.02, 0.35, 0.9]], hold: [0, 0, -5] },
  // THE FOUR COLOSSAL HEADS: heads alone, as from statues five men high, cut flat under the neck (`base`), on low square blocks; he rolls them (godot/scripts/act2/censor_busts.gd `tip`)
  /* 14 */ { name: 'the strong man', her: 0, age: 0.7, jaw: 1.2, lips: 0.85, brow: 1.55, nose: 1.1, hair: 'crop', beard: 'full', on: 'none', chest: 'toga', lost: { tip: 1 }, cracks: [[0.7, 0.2, 0.68, 0.5, 0.5, 1.2]], hold: [0, 2, 0], base: -0.3 },
  /* 15 */ { name: 'the sleeper', her: 0.4, age: 0, jaw: 0.94, lips: 1.35, brow: 0.55, nose: 0.96, hair: 'locks', beard: 'none', on: 'none', chest: 'bare', cracks: [[0.9, 0.2, -0.36, 0.05, 0.1, 0.72]], hold: [0, 5, 0], base: -0.22 },
  /* 16 */ { name: 'the half-veiled', her: 1, age: 0, jaw: 0.9, lips: 1.15, brow: 0.55, nose: 0.95, hair: 'knot', beard: 'none', on: 'veil', chest: 'gown', lost: { shear: [-0.86, 0.5, 0.1, 0.235] }, hold: [0, 2, 0], base: -0.26 },
  /* 17 */ { name: 'the first', her: 0, age: 0.8, jaw: 1.12, lips: 0.85, brow: 1.2, nose: 1.1, hair: 'crop', beard: 'none', on: 'laurel', chest: 'toga', lost: { ear: 1 }, cracks: [[0.4, 0.1, 0.9, 0.55, 0.4, 1.1], [0.9, 0.1, -0.4, 0.05, 0.1, 0.8]], hold: [0, 2, 0], base: -0.24 },
];
export const GREAT = [14, 15, 16, 17];

// --- THE SCULPTOR ----------------------------------------------------------------------------------------------------------------------------------------------
/** What a place on it is of. */
export const SKIN = 0, HAIR = 1, GEAR = 2, CLOTH = 3, ROUGH = 4, POST = 5, BLOCK = 6;
export const OUT = { m: SKIN, v: 0, eye: 0 };

/** The bare head: skull, face, neck, cut in planes that meet softly. */
function skull(w: Who): F3 {
  const f = w.her, age = w.age, J = w.jaw, wide = 0.318 - 0.02 * f, neck = 0.2 - 0.045 * f, L = w.lips, B = w.brow;
  const jx = 0.226 * J, chinY = 0.352 - 0.014 * f, chinW = 0.075 * J - 0.014 * f;
  const lost = w.lost ?? {};
  return (x0, y, z) => {
    const x = ab(x0);
    let d = un(egg(x, y + 0.075, z - 0.605, 0.338, 0.43, 0.396), egg(x, y - 0.1, z - 0.37, 0.27, 0.315, 0.37), 0.13);
    d = -un(-d, -(x - wide), 0.07);
    // jaw and chin
    d = un(d, limb(x, y, z, jx, 0.0, 0.215, chinW, chinY - 0.03, 0.062, 0.07, 0.066), 0.085);
    d = un(d, egg(x, y - chinY, z - 0.055, 0.078 * J, 0.062, 0.058), 0.05);
    // the cheek's bone; the hollow under it as he grows old
    d = un(d, egg(x - 0.2, y - 0.262, z - 0.405, 0.088, 0.078, 0.052), 0.07);
    if (age > 0.4) d = cut(d, egg(x - 0.205, y - 0.32, z - 0.265, 0.05, 0.075, 0.085) + 0.02 * (1 - age), 0.07);
    // the mouth's own swell
    d = un(d, egg(x, y - 0.335, z - 0.205, 0.128, 0.094, 0.1), 0.07);
    // the brow: a shelf from the root of the nose out over each eye, falling at its end
    const bz = 0.578 + 0.018 * st(0.03, 0.14, x) - 0.05 * st(0.15, 0.26, x);
    d = un(d, h3((x - cl(x, 0.045, 0.21)) * 1, y - 0.372 + 0.32 * mx(0, x - 0.05) * 0.62, (z - bz) * 1.15) - (0.034 + 0.012 * B), 0.045);
    // the eyes lie deep, shut: a ball under one lid, the lid's edge a line
    d = cut(d, egg(x - 0.137, y - 0.43, z - 0.498, 0.098, 0.082, 0.058 + 0.008 * B), 0.045);
    d = un(d, h3(x - 0.135, y - 0.292, z - 0.492) - 0.088, 0.012);
    // (the bag under an old eye)
    if (age > 0.5) d = un(d, limb(x, y, z, 0.085, 0.37, 0.432, 0.18, 0.345, 0.437, 0.012, 0.01), 0.02);
    // the nose: its ridge, its tip, the wings
    if (!(lost.nose && lost.nose > 0.5)) {
      const N = w.nose, ty = 0.503 + 0.03 * (N - 1) - (lost.tip ? 0.05 : 0);
      let n = limb(x, y, z, 0, 0.375, 0.565, 0, ty, 0.352, 0.026, 0.04);
      n = un(n, egg(x, y - ty, z - 0.342, 0.043, 0.04, 0.036), 0.03);
      n = un(n, egg(x - 0.05, y - 0.432, z - 0.326, 0.031, 0.046, 0.03), 0.022);
      // (flat below, two holes)
      n = cut(n, egg(x - 0.027, y - 0.462, z - 0.304, 0.014, 0.026, 0.016), 0.012);
      d = un(d, n, 0.032);
      if (lost.tip) d = mx(d, mx(y - 0.462 - 0.02 * noise(x0 * 40, z * 40, 7), ab(z - 0.35) - 0.1, x - 0.1) > 0 && ab(z - 0.35) < 0.1 && x < 0.1 && y > 0.4 ? y - 0.462 - 0.024 * noise(x0 * 30, z * 30, 7) : -9);
    } else {
      // (gone: a rough flat scar as long as it was)
      d = un(d, mx(x - 0.05 - (0.56 - z) * 0.09, ab(z - 0.44) - 0.12, y - 0.412 - 0.02 * noise(x0 * 26, z * 26, 7), 0.2 - y), 0.02);
    }
    // the folds from the nose to the mouth's corners
    if (age > 0.25) d = cut(d, limb(x, y, z, 0.075, 0.44, 0.34, 0.125, 0.4, 0.2, 0.008 + 0.01 * age, 0.006), 0.025);
    // the lips: the upper a bow, the lower fuller; between them a line; the dip under the nose, that under the lip
    const bow = 0.012 * Math.cos(x * 26) * st(0.1, 0.03, x);
    d = un(d, egg(x, y - 0.41, z - 0.226 - bow, 0.092, 0.04, 0.02 + 0.006 * L), 0.018);
    d = un(d, egg(x, y - 0.404, z - 0.181, 0.074, 0.043, 0.022 + 0.008 * L), 0.018);
    d = cut(d, limb(x, y, z, 0, 0.462, 0.2055, 0.098, 0.4, 0.2035, 0.012, 0.007), 0.012);
    d = cut(d, egg(x, y - 0.455, z - 0.272, 0.013, 0.03, 0.03), 0.02);
    d = cut(d, egg(x, y - 0.43, z - 0.128, 0.06, 0.035, 0.018), 0.03);
    if (lost.chin) d = mx(d, y - 0.29 + 0.5 * (0.13 - z) * lost.chin - 0.05 * noise(x0 * 14, z * 14, 11) > 0 && z < 0.15 ? (y - 0.29 + 0.5 * (0.13 - z) * lost.chin - 0.05 * noise(x0 * 14, z * 14, 11)) * 0.7 : -9);
    // the ears: a rim round a hollow
    const side = x0 < 0 ? -1 : 1;
    if (!(lost.ear && lost.ear === side)) {
      const eu = y + 0.03 - (z - 0.44) * 0.18, ez = z - 0.44, e = hy(eu / 0.075, ez / 0.112);
      d = un(d, mx((ab(e - 0.8) - 0.26) * 0.08, ab(x - 0.325 - 0.12 * mx(0, -eu + 0.02)) - 0.022), 0.02);
    } else d = un(d, mx(hy((y + 0.03) / 0.06, (z - 0.44) / 0.09) * 0.07 - 0.07, ab(x - 0.31) - 0.016 - 0.01 * noise(y * 30, z * 30, 5)), 0.02);
    // the neck, forward; its two cords
    d = un(d, limb(x, y, z, 0, -0.085, 0.16, 0, -0.14, -0.42, neck, neck + 0.045), 0.06);
    d = un(d, limb(x, y, z, 0.235, -0.07, 0.24, 0.06, 0.06, -0.36, 0.03, 0.04), 0.07);
    return d;
  };
}

const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
/** A place on the skull `a` degrees round from the brow (to its left) and `e` up. */
const onSkull = (a: number, e: number, k = 1): [number, number, number] => { const A = (a * Math.PI) / 180, E = (e * Math.PI) / 180, c = Math.cos(E); return [Math.sin(A) * c * 0.33 * k, -0.06 + Math.cos(A) * c * 0.42 * k, 0.6 + Math.sin(E) * 0.39 * k]; };

function hairOf(w: Who, seed: number): F3 | null {
  const cover = (x: number, y: number, z: number, t: number): number => {
    // (a cap that follows the skull, its edge from the brow over the ear to the nape)
    const line = z - (0.765 - 0.36 * st(0.18, -0.12, y) - 0.12 * st(-0.1, -0.4, y) - 0.03 * Math.sin(ab(x) * 15));
    return mx(egg(x, y + 0.075, z - 0.6, 0.345 + t, 0.435 + t, 0.4 + t), -line * 0.7);
  };
  switch (w.hair) {
    case 'none': return null;
    case 'crop': return (x, y, z) => {
      // short locks that lie over each other like tiles, from the whorl at the crown forward and down, each a comma
      const d = cover(x, y, z, 0.012);
      if (d > 0.07) return d - 0.03;
      const px = x / 0.34, py = (y + 0.17) / 0.43, pz = (z - 0.6) / 0.4, rr = Math.acos(cl(pz / (h3(px, py, pz) || 1), -1, 1)), th = Math.atan2(px, py), row = rr / 0.25;
      let up = 0;
      for (const o of [0, 1]) { const R = Math.floor(row) - o, e = row - R, m = mx(5, Math.round(6.2832 * Math.sin(mn(1.5, (R + 0.6) * 0.25)) / 0.3)), q = (th / 6.2832) * m + (R & 1) * 0.5 + 0.22 * e * e * (R % 3 === 0 ? -1 : 1), c = q - Math.floor(q) - 0.5, w = 0.5 * (1 - 0.62 * mx(0, e - 0.55) / 0.9); const p = mx(0, 1 - (c / w) ** 2) * st(1.62, 1.25, e) * (0.5 + 0.5 * e); up = mx(up, p * (0.88 + FINE * 0.12 * Math.cos((c / w) * 9.5))); }
      return d + 0.022 - 0.046 * up;
    };
    case 'locks': {
      // a youth's: loose waving locks from the crown, each a tongue bent twice and drawn out to a point, that fall over brow, ears and nape. (They were round curls, ball beside ball: over a still
      // face with shut eyes that is the statue of a faith too)
      const L: number[][] = [], ends = (a: number): number => { const f = ab((((a + 180) % 360) + 360) % 360 - 180); return f < 50 ? 21 : f < 110 ? mix(21, -16, (f - 50) / 60) : mix(-16, -40, (f - 110) / 70); };
      [[7, 88, 0.5], [12, 62, 0.62], [17, 38, 1]].forEach(([n, from, to], row) => {
        for (let k = 0; k < n; k++) {
          const i = row * 20 + k, a = ((k + 0.5 * (row & 1)) * 360) / n + 16 * (h2(i, seed, 1) - 0.5), s = k & 1 ? 1 : -1, e1 = mix(from, ends(a), to), bend = s * (13 + 9 * h2(i, seed, 2)), out = 1.07 + 0.05 * row * h2(i, seed, 3);
          const p = onSkull(a, from, 1.0), q = onSkull(a + bend, mix(from, e1, 0.55), out + 0.05), r = onSkull(a + bend * 0.1, e1, out + 0.02), t = onSkull(a - bend * 0.9, e1 - 7, out - 0.02);
          L.push([...p, ...q, 0.05, 0.075], [...q, ...r, 0.075, 0.052], [...r, ...t, 0.052, 0.014]);
        }
      });
      return (x, y, z) => { let d = cover(x, y, z, 0.012); for (const q of L) d = un(d, limb(x, y, z, q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7]), 0.01); return d + FINE * 0.006 * Math.sin(Math.atan2(x, y + 0.1) * 40 + z * 22); };
    }
    case 'fringe': return (x, y, z) => {
      // bald on top; what is left of it lies short and flat over the ears and round behind
      const a = ab(x), g = Math.atan2(x, y + 0.1), top = z - (0.66 + 0.06 * st(0.0, -0.4, y) + 0.02 * Math.sin(g * 19)), d = cover(x, y, z, 0.026) + 0.011 * Math.sin(g * 34 + z * 13);
      return mx(d, top * 0.7, y - 0.12 - 0.12 * (0.6 - z) + 0.02 * Math.sin(z * 30)) - 0.006 * (a > 0.2 ? 1 : 0);
    };
    case 'knot': return (x, y, z) => {
      // parted over the brow, two waves drawn back over the ears to a knot low behind
      const a = ab(x), wave = 0.02 * Math.sin((z * 1.2 + y * 0.9 - a * 0.4) * 34), roll = mx(0, 1 - ab(z - 0.72 + a * 0.55 + (0.3 - y) * 0.1) / 0.2);
      const line = z - (0.86 - a * 0.95 + mx(0, a - 0.2) * 0.2 - 0.62 * st(0.12, -0.22, y));
      let d = mx(egg(a, y + 0.075, z - 0.602, 0.36 + 0.03 * roll, 0.452 + 0.012 * roll, 0.408), -line * 0.75) + wave * 0.8;
      d = cut(d, mx(a - 0.008, 0.5 - z, -y - 0.1), 0.02);
      const u = y + 0.56, v = z - 0.56, r = h3(x * 0.95, u, v), an = Math.atan2(v, x);
      return un(d, r - 0.155 + 0.016 * Math.sin(an * 5 + r * 30), 0.05);
    };
    case 'long': return (x, y, z) => {
      // straight and heavy, drawn back behind the ears and down to the shoulders: cheek and jaw stay free
      const a = ab(x), g = Math.atan2(x, y + 0.1), s = FINE * 0.013 * Math.sin(g * 26 + Math.sin(z * 9) * 1.2) + 0.014 * Math.sin(g * 11 + 2);
      const d = cover(x, y, z, 0.03) + s;
      const out = 0.315 + 0.085 * st(0.45, -0.05, z), body = mx(hy(a / 1.0, (y + 0.2) / 1.05) - out, -(z + 0.22 + 0.03 * Math.sin(g * 9)), z - 0.6, y + 0.02 - 0.05 * st(0.3, -0.1, z), -(hy(a, y + 0.14) - 0.235)) + s;
      return un(d, body, 0.05);
    };
    case 'wreath': {
      // drawn back plain from a parting; and ONE THICK PLAIT laid round the head from nape to brow and back: strands that lie over each other like an ear of corn. (It was a tower of round curls
      // in rows: over a still face with shut eyes that is the statue of a faith, and none of those stands in this game)
      const L: number[][] = [], C = [0, -0.055, 0.8], N = 21, T = 0.34, on = (a: number, off: number, out: number): [number, number, number] => {
        const A = (a * Math.PI) / 180, x = Math.sin(A) * (0.335 + out), y = Math.cos(A) * (0.425 + out);
        return [C[0] + x, C[1] + y * Math.cos(T) - off * Math.sin(T), C[2] + y * Math.sin(T) * 0.62 + off * Math.cos(T)];
      };
      for (let i = 0; i < N; i++) for (const sd of [-1, 1]) { const a = (i + (sd > 0 ? 0.5 : 0)) * (360 / N); L.push([...on(a, sd * 0.012, 0.028), ...on(a + 15, sd * 0.082, -0.004), 0.062, 0.04]); }
      return (x, y, z) => {
        const a = ab(x), line = z - (0.86 - a * 0.95 + mx(0, a - 0.2) * 0.2 - 0.62 * st(0.12, -0.22, y));
        let d = mx(egg(a, y + 0.075, z - 0.602, 0.36, 0.45, 0.405), -line * 0.75) + 0.011 * Math.sin((z * 1.1 + y * 0.8 - a * 0.5) * 42);
        d = cut(d, mx(a - 0.008, 0.5 - z, -y - 0.1), 0.02);
        for (const q of L) d = mn(d, limb(x, y, z, q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7]));
        return d;
      };
    }
    case 'swept': {
      // thick stiff locks thrown back off the brow
      const L: number[][] = [];
      for (let i = 0; i < 26; i++) { const a = (i % 13 - 6) * 21, e = i < 13 ? 44 : 66, p = onSkull(a, e, 1.02), q = onSkull(a * 1.08, e - 10, 1.2 + 0.1 * h2(i, seed, 3)); L.push([...p, q[0], q[1] - 0.26, q[2] + 0.0, 0.085, 0.024]); }
      return (x, y, z) => { let d = cover(x, y, z, 0.022) + 0.01 * Math.sin(Math.atan2(x, y + 0.1) * 26); for (const q of L) d = un(d, limb(x, y, z, q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7]), 0.03); return un(d, mx(egg(x, y + 0.28, z - 0.32, 0.25, 0.22, 0.34), y - 0.0), 0.06); };
    }
    case 'mane': {
      // a god's: great locks that stand up off the brow and fall beside the face to the beard
      const L: number[][] = [];
      for (let i = 0; i < 30; i++) {
        const s = i & 1 ? 1 : -1, r = Math.floor(i / 2), a = s * (6 + r * 13), e = 46 - r * 3.4, p = onSkull(a, e, 1.02), k = 0.1 + 0.02 * h2(i, seed, 4);
        const drop = 0.1 + 0.034 * r; L.push([...p, p[0] * 1.32 + s * 0.05, p[1] * 1.05 - 0.02, p[2] + 0.1 - drop * 0.6, k, 0.055], [p[0] * 1.32 + s * 0.05, p[1] * 1.05 - 0.02, p[2] + 0.1 - drop * 0.6, p[0] * 1.3 + s * 0.06, p[1] - 0.03, p[2] - drop * 1.7, 0.062, 0.03]);
      }
      return (x, y, z) => { let d = cover(x, y, z, 0.05) + 0.014 * Math.sin(Math.atan2(x, y + 0.1) * 24 + z * 9); for (const q of L) d = un(d, limb(x, y, z, q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7]) + 0.008 * Math.sin((z * 0.8 + ab(x)) * 60), 0.022); return d; };
    }
    case 'plaits': return (x, y, z) => {
      const a = ab(x), line = z - (0.84 - a * 0.85 - 0.6 * st(0.12, -0.22, y)), d = mx(egg(a, y + 0.075, z - 0.602, 0.362, 0.452, 0.408), -line * 0.75) + 0.012 * Math.sin((z + y * 0.6 - a) * 40);
      // (two plaits before the shoulders)
      const t = cl((0.5 - z) / 0.95), px = 0.33 - 0.06 * t, py = 0.02 + 0.22 * t, k = 0.066 - 0.018 * t, tw = Math.sin((z * 24) + (x > 0 ? 0 : 1.2));
      return mn(d, mx(hy(a - px - 0.014 * tw, y - py) - k - 0.012 * ab(tw), z - 0.5, -0.45 - z) * 0.8);
    };
  }
}
function beardOf(w: Who, seed: number): F3 | null {
  if (w.beard === 'none') return null;
  const lip: F3 = (x, y, z) => { const a = ab(x); return un(limb(a, y, z, 0.02, 0.452, 0.268, 0.115, 0.405, 0.215, 0.03, 0.022), limb(a, y, z, 0.115, 0.405, 0.215, 0.15, 0.37, 0.12, 0.022, 0.01), 0.02) + FINE * 0.006 * Math.sin(a * 70); };
  if (w.beard === 'lip') return (x, y, z) => { const a = ab(x); return un(lip(x, y, z), limb(a, y, z, 0.13, 0.4, 0.2, 0.185, 0.345, 0.06, 0.028, 0.012), 0.02); };
  if (w.beard === 'full') {
    // a wrestler's: broad and short from ear to ear, in thick curled tufts, row under row, each a comma that turns out at its end
    const T: number[][] = [];
    [[0.215, 11, 0.335, 0.2], [0.09, 12, 0.32, 0.225], [-0.035, 11, 0.285, 0.215], [-0.15, 8, 0.22, 0.17]].forEach(([z, m, deep, wide], row) => {
      for (let k = 0; k < m; k++) {
        const u = ((k + 0.5 * (row & 1)) / (m - 1 + 0.5 * (row & 1))) * 2 - 1, a = u * 1.32, x = Math.sin(a) * (wide + 0.075), y = 0.04 + Math.cos(a) * deep, s = u < 0 ? -1 : 1;
        T.push([x, y, z + 0.055, x * 1.08, y * 1.1 + 0.012, z - 0.03, 0.05, 0.062], [x * 1.08, y * 1.1 + 0.012, z - 0.03, x * 1.08 + s * 0.05, y * 1.12 + 0.02, z - 0.088, 0.055, 0.024]);
      }
    });
    return (x, y, z) => {
      const a = ab(x), top = 0.3 - 0.13 * st(0.27, 0.15, a);
      let d = mx(un(egg(a, y - 0.07, z - 0.08, 0.27, 0.285, 0.25), limb(a, y, z, 0.3, 0.02, 0.36, 0.22, 0.16, 0.1, 0.03, 0.08), 0.06), z - top, -(y + 0.03 + mx(0, 0.2 - z) * 0.3));
      for (const q of T) d = un(d, limb(x, y, z, q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7]) + FINE * 0.006 * Math.sin((z * 1.1 + x) * 70), 0.008);
      d = cut(d, egg(a, y - 0.45, z - 0.195, 0.08, 0.13, 0.036), 0.02);
      return un(d, limb(a, y, z, 0.015, 0.462, 0.272, 0.15, 0.4, 0.215, 0.042, 0.03) + FINE * 0.006 * Math.sin(a * 70), 0.012);
    };
  }
  // (over jaw and chin, from ear to ear, the mouth free; in locks)
  const long = w.beard === 'long' ? 0.36 : w.beard === 'great' ? 0.3 : 0.08, fat = w.beard === 'great' ? 0.075 : w.beard === 'long' ? 0.05 : 0.03;
  const L: number[][] = [];
  const n = w.beard === 'short' ? 0 : w.beard === 'long' ? 15 : 22;
  for (let i = 0; i < n; i++) { const row = i % 2, u = n > 1 ? (i / (n - 1)) * 2 - 1 : 0, x = u * (0.25 + 0.03 * row), y = 0.36 - 0.42 * u * u - 0.03 * row, z = 0.06 + 0.2 * u * u; L.push([x, y, z, x * 0.62 + 0.03 * Math.sin(i * 2.1), y + 0.03 - 0.02 * row, z - 0.2 - long * (1 - 0.75 * u * u) * (0.8 + 0.3 * h2(i, seed, 6)), 0.066, 0.018]); }
  return (x, y, z) => {
    const a = ab(x), top = 0.335 - 0.16 * st(0.27, 0.16, a) + 0.0 * y;
    const comb = FINE * 0.009 * Math.sin(a * 64 + z * 18) + (0.4 + 0.6 * FINE) * 0.009 * Math.sin(x * 33 - z * 26);
    let d = un(egg(a, y - 0.09, z - 0.13, 0.268 + fat * 0.7, 0.31 + fat, 0.21 + fat * 0.8), limb(a, y, z, 0.3, 0.02, 0.36, 0.2, 0.18, 0.1, 0.03, 0.09), 0.06);
    d = mx(d, z - top, -(y + 0.02 + mx(0, 0.2 - z) * 0.4)) + comb;
    // (the mouth lies free in it)
    d = cut(d, egg(a, y - 0.45, z - 0.2, 0.084, 0.12, 0.042), 0.02);
    for (const q of L) d = un(d, limb(x, y, z, q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7]) + comb * 0.8, 0.03);
    return un(d, lip(x, y, z), 0.015);
  };
}
/** The veiled one's: a crescent of gold that stands up over her brow, before the veil. (A veil alone, over a still face, is a holy woman's; with this she is an emperor's wife.) */
const diadem: F3 = (x, y, z) => {
  const an = Math.atan2(x, y + 0.07), c = mx(0, Math.cos(mn(1.5708, ab(an) * 1.12))), r = hy(x / 0.405, (y + 0.07) / 0.465), base = 0.805 - 0.12 * (1 - c), top = base + 0.225 * c ** 0.8;
  const body = mx(ab(r - 1 + 0.16 * (z - base)) * 0.42 - 0.017, base - z, z - top, 0.12 - c), k = Math.round(an / 0.42), q = an - k * 0.42;
  // (a rim along its foot; five round stones on it)
  return mn(body, mx(hy((r - 1.01) * 0.42, z - base - 0.012) - 0.026, 0.1 - c), ab(k) < 3 ? h3(q * 0.42, (r - 1.02) * 0.42, z - base - 0.1 * c) - 0.034 : 9);
};
/** What it wears on its head. */
function gearOf(w: Who, seed: number): F3 | null {
  switch (w.on) {
    case 'none': return null;
    case 'laurel': {
      // TWO SPRAYS OF BROAD BLUNT LEAVES that come forward from the nape and meet over the brow, two and two on their stalk, one up and one down, each laid on the hair: gold. (They were thin and stood
      // out from a ring; black with ink that was a crown of thorns.)
      const L: number[][] = [], at = (deg: number, k: number): [number, number] => { const q = (deg * Math.PI) / 180; return [Math.sin(q) * 0.35 * k, -0.065 + Math.cos(q) * 0.45 * k]; };
      for (const s of [-1, 1]) for (let r = 0; r < 6; r++) for (const up of [1, -1]) {
        const a = s * (30 + r * 27 + (up > 0 ? 0 : 11)), z = 0.8 - 0.028 * r, [x0, y0] = at(a, 1.0), [x1, y1] = at(a - s * 22, up > 0 ? 1.03 : 1.07);
        L.push([x0, y0, z + 0.01 * up, x1, y1, z + (up > 0 ? 0.15 : -0.1), 0.047]);
      }
      return (x, y, z) => {
        let d = mx(ab(hy(x / 0.352, (y + 0.065) / 0.452) - 1) * 0.36 - 0.016, ab(z - 0.8 + 0.18 * (0.4 - y) * 0.38) - 0.016, y - 0.36);
        for (const q of L) {
          // (a leaf: a flat lens along its rib, broadest in its middle; the rib a groove)
          const ux = q[3] - q[0], uy = q[4] - q[1], uz = q[5] - q[2], ll = ux * ux + uy * uy + uz * uz, t = cl(((x - q[0]) * ux + (y - q[1]) * uy + (z - q[2]) * uz) / ll), cx = q[0] + ux * t, cy = q[1] + uy * t, cz = q[2] + uz * t;
          const r = hy(cx, cy + 0.065) || 1, nx = cx / r, ny = (cy + 0.065) / r, out = (x - cx) * nx + (y - cy) * ny, w = q[6] * (0.2 + 0.8 * sq(mx(0, 1 - ((t - 0.55) / 0.6) ** 2))), s = h3(x - cx - out * nx, y - cy - out * ny, z - cz);
          d = mn(d, mx(s - w, ab(out - 0.018 + 3.2 * s * s - 0.5 * mn(0.014, s)) - 0.014));
        }
        return d;
      };
    }
    case 'band': return (x, y, z) => mx(ab(hy(x / 0.372, (y + 0.07) / 0.468) - 1) * 0.37 - 0.022, ab(z - 0.79 + (0.35 - y) * 0.06) - 0.035) - (ab(x) < 0.05 && y > 0.3 ? 0.012 : 0);
    case 'crown': return (x, y, z) => {
      // a heavy ring, five broad points, one broken off
      const r = hy(x / 0.385, (y + 0.06) / 0.475), an = Math.atan2(x, y + 0.06), n = 7, q = ((an / 6.2832) * n + n + 0.0) % n, k = Math.floor(q + 0.5) % n, f = ab(q - Math.floor(q + 0.5)), whole = k !== 1;
      const top = 0.875 + (whole ? 0.27 : 0.07 + 0.05 * noise(an * 9, 1, 3)) * mx(0, 1 - f * 2.35), t = z - (0.35 - y) * 0.03;
      const ring = mx(ab(r - 1 - mx(0, z - 0.85) * 0.12) * 0.4 - 0.026, 0.735 - t, t - top);
      return mn(ring, mx(ab(r - 1.02) * 0.4 - 0.04, ab(t - 0.755) - 0.024), mx(h3(((an / 6.2832) * n - Math.round((an / 6.2832) * n)) * 0.36, (r - 1.05) * 0.4, t - 0.815) - 0.034, -9));
    };
    case 'walls': return (x, y, z) => {
      // a little city's walls worn as a crown: round towers and the wall between, a gate over the brow
      const r = hy(x / 0.365, (y + 0.07) / 0.455), an = Math.atan2(x, y + 0.07) / 6.2832, n = 7, q = an * n, f = (q - Math.round(q)) / n * 6.2832 * 0.4, t = z - 0.06 * (0.3 - y);
      const wall = mx(ab(r - 1) * 0.4 - 0.03, 0.8 - t, t - 1.0 - (ab((an * 42 + 40) % 1 - 0.5) < 0.24 ? 0.03 : 0)), tower = mx(hy(f, (r - 1.03) * 0.4) - 0.07, 0.8 - t, t - 1.1 + (ab(ab(f) - 0.03) < 0.014 && t > 1.06 ? 0.05 : 0));
      return cut(mn(wall, tower), mx(ab(x) - 0.03, ab(z - 0.86) - 0.05, 0.3 - y), 0.01);
    };
    case 'veil': {
      return (x, y, z) => {
        // one cloth over the hair, down behind the ears on the shoulders; three great folds a side
        const a = ab(x), low = st(0.62, -0.1, z), g = Math.atan2(a, y + 0.12), fold = (0.018 + 0.024 * low) * Math.sin(g * 11 + 1.2 * Math.sin(z * 5 + (x > 0 ? 0.8 : 0))) + 0.01 * low * Math.sin(g * 23);
        const rx = 0.4 + 0.13 * low, ry = 0.5 + 0.02 * low;
        let o = z > 0.62 ? egg(a, y + 0.085, z - 0.62, 0.4, 0.5, 0.445) : (hy(a / rx, (y + 0.085) / ry) - 1) * mn(rx, ry);
        o += fold;
        let d = mx(o, -(o + 0.045));
        // (drawn back off the brow and the cheeks: an arch that begins over the hair, so that the light has all of the face)
        const edge = 0.13 - 0.3 * st(0.74, 0.98, z) * 0 - 0.17 * st(0.12, 0.3, a) * st(0.95, 0.7, z) + 0.1 * st(0.16, -0.2, z) - 0.42 * mx(0, 0.86 - z) * st(0.3, 0.1, a) * 0, arch = mx(hy(a / 0.36, (z - 0.44) / 0.46) - 1, 0) * 0.34;
        d = mx(d, y > edge ? (z > 0.02 ? 0.03 - arch : 0.05 - mx(0, a - 0.24) * 0.6) : -9, -0.42 - z);
        // (its turned edge)
        d = mn(d, mx(ab(arch - 0.045) - 0.022, ab(o + 0.005) - 0.034, edge - 0.03 - y, 0.0 - z));
        return mn(d * 0.75, diadem(x, y, z) * 0.8);
      };
    }
    case 'helm': return (x, y, z) => {
      // pushed back off the face: a bowl, its brow edge turned up, a low thick crest along it from the brow to the nape, cheek plates hanging open
      const a = ab(x), o = egg(a, y + 0.1, z - 0.66, 0.385, 0.49, 0.42), line = z - (0.74 - 0.42 * st(0.2, -0.2, y));
      let d = mx(o, -(o + 0.045), -line);
      d = mn(d, mx(ab(line) - 0.02, ab(o - 0.005) - 0.035));
      const s = hy(y + 0.1, z - 0.62), an = Math.atan2(z - 0.62, y + 0.1), crest = mx(a - 0.055 - 0.01 * Math.sin(an * 34), s - 0.62 - 0.02 * Math.sin(an * 34), 0.4 - s, an < -0.45 && an > -2.5 ? 0.1 : -9, y - 0.42);
      d = mn(d, crest * 0.8);
      // (two holes for eyes in the pushed-up mask over the brow)
      d = cut(d, egg(a - 0.12, y - 0.3, z - 0.86, 0.06, 0.12, 0.035), 0.01);
      const p = mx(ab(a - 0.335 - 0.05 * (0.5 - z)) - 0.022, hy((y - 0.06) / 0.13, (z - 0.32) / 0.26) * 0.13 - 0.13, z - 0.56);
      return mn(d, p) * 0.85;
    };
  }
  void seed;
}
/** Its breast, cut off as busts are: from the pit of the throat down; the foot it stands on. z 0 is still the chin; the foot ends at FOOT. */
export const FOOT = -0.86;
function chestOf(w: Who, seed: number): F3 {
  const foot: F3 = (x, y, z) => { const r = hy(x, y + 0.1); return mn(mx(r - 0.135 - 0.05 * mx(0, ab(z + 0.755) - 0.02) * 3, z + 0.62, FOOT - z), mx(r - 0.22, ab(z + 0.835) - 0.03), mx(r - 0.18, ab(z + 0.7) - 0.018)); };
  const trunk = (x: number, y: number, z: number, wide: number, deep: number): number => {
    // shoulders that fall away, cut in a round below
    const a = ab(x), sl = -0.23 - 0.5 * mx(0, a - 0.16) - 0.5 * a * a, low = -0.66 + 0.5 * mx(0, a - 0.12) ** 1.4 + 0.12 * mx(0, -y);
    let d = mx(hy(a / wide, (y + 0.1) / deep) * mn(wide, deep) - mn(wide, deep), z - sl, low - z);
    d = un(d, egg(a - 0.2, y - 0.07, z + 0.42, 0.18, 0.13, 0.14), 0.09);
    return mx(d, low - z);
  };
  const w0 = 0.52 - 0.06 * w.her;
  switch (w.chest) {
    case 'bare': return (x, y, z) => { const a = ab(x); let d = trunk(x, y, z, w0, 0.27); d = un(d, limb(a, y, z, 0.05, 0.1, -0.29, 0.36, -0.04, -0.27, 0.028, 0.03), 0.04); d = cut(d, limb(x, y, z, 0, 0.19, -0.33, 0, 0.2, -0.6, 0.014, 0.02), 0.05); return mn(d, foot(x, y, z)); };
    case 'herm': return (x, y, z) => {
      // squared off: a block with a head on it, its edges broken
      const a = ab(x), n = 0.03 * noise(x * 8 + 3, z * 8 + y * 5, seed);
      const d = mx(a - 0.4, ab(y + 0.08) - 0.24, z + 0.26 + 0.35 * mx(0, a - 0.2), FOOT - z), e = mx(0, a - 0.36) + mx(0, ab(y + 0.08) - 0.2);
      return mx(d, e > 0.03 ? e - 0.055 + n : -9);
    };
    case 'mail': return (x, y, z) => {
      const a = ab(x); let d = trunk(x, y, z, w0 + 0.02, 0.29);
      // (a breastplate, its edge at the throat; straps over the shoulders)
      d = mn(d, mx(trunk(x, y, z, w0 + 0.05, 0.32), hy(a / 0.24, (z + 0.2) / 0.16) < 1 ? 0.03 : -9) + 0.0);
      d = mn(d, mx(ab(hy(a / 0.24, (z + 0.2) / 0.16) - 1.06) * 0.17 - 0.016, 0.02 - y, ab(d) - 0.03));
      d = mn(d, mx(ab(a - 0.3) - 0.05, trunk(x, y, z, w0 + 0.1, 0.35), -0.46 - z));
      return mn(d, foot(x, y, z)) * 0.9;
    };
    case 'toga': case 'gown': {
      const T = w.chest === 'toga', dir = T ? 1.25 : 0;
      return (x, y, z) => {
        const a = ab(x), t = trunk(x, y, z, w0, 0.27);
        // cloth in heavy folds: from one shoulder across the breast (his), or hanging in bows from both (hers)
        const u = T ? z + x * 0.85 : z + 1.7 * a * a - 0.02, ph = u * (T ? 25 : 27), f = 0.5 + 0.5 * Math.sin(ph + 0.7 * Math.sin(x * 6 + dir));
        const cloth = trunk(x, y, z, w0 + 0.035, 0.3) - 0.036 * f * f;
        const free = T ? mx(0, 1) && x * 0.8 - z - 0.36 + 0.1 * a : z + 0.36 - 0.75 * a;
        let d = un(t, mx(cloth, free), 0.012);
        // (the roll of it along its edge)
        d = un(d, mx(ab(free) - 0.03, trunk(x, y, z, w0 + 0.075, 0.345)), 0.02);
        return mn(d, foot(x, y, z)) * 0.85;
      };
    }
  }
}

/** ONE OF THEM as a solid: how far a place is from it. `chest`: the breast under it too; `neck`: where the neck ends if it is alone (broken off there). */
export type Bust = { w: Who; f: F3; tell: (x: number, y: number, z: number) => void; low: number };
const NECK = -0.17;
/** (the eye is above them: they hold their faces up to it, all of them, by so many degrees) */
const LOOK_UP = 13;
/** A break across a colossal head: marble goes in shells, one ledge behind the other, their edges sharp. */
const ledges = (u: number, v: number, k: number, seed: number): number => { const q = 5.5 * noise(u * 2.6 + k * 2.2 + 3, k * 3.1 - v * 2.4, seed + 41), a = Math.floor(q), e = q - a; return 0.052 * (a + st(0.72, 1, e)) - 0.13 + 0.016 * (noise(u * 17, k * 17 + v * 13, seed + 43) - 0.5); };
/** WHOSE CROWN COMES OFF BY ITSELF when the head goes (the king's, the queen's of the city walls), and that crown alone. */
export const CROWNS = [3, 7];
export const crownOf = (i: number): { f: F3; tell: () => void } => ({ f: gearOf(WHO[i], i * 7 + 1)!, tell: () => { OUT.m = GEAR; OUT.v = 0; OUT.eye = 0; } });
/** `bare`: without what it wears on its head. */
export function sculpt(i: number, chest: boolean, gone = false, piece = -1, bare = false): Bust {
  const w = WHO[i], S = skull(w), H = hairOf(w, i * 7 + 3), B = beardOf(w, i * 7 + 5), G = bare ? null : gearOf(w, i * 7 + 1), C = chestOf(w, i * 7 + 9), lost = w.lost ?? {}, [ht, hb, hl] = (w.hold ?? [0, 0, 0]).map((v, n) => ((v - (n === 1 ? LOOK_UP : 0)) * Math.PI) / 180);
  const ct = Math.cos(ht), sT = Math.sin(ht), cb = Math.cos(hb), sb = Math.sin(hb), cL = Math.cos(hl), sl = Math.sin(hl);
  // (the head turned, bowed and tilted on its neck: about a place in the throat)
  const own = (x: number, y: number, z: number): [number, number, number] => { let u = x, v = y + 0.09, k = z - 0.02; [u, v] = [u * ct + v * sT, -u * sT + v * ct]; [v, k] = [v * cb - k * sb, v * sb + k * cb]; [u, k] = [u * cL - k * sl, u * sl + k * cL]; return [u, v - 0.09, k + 0.02]; };
  const shear = lost.shear, veiled = w.on === 'veil';
  const crackAt = (x: number, y: number, z: number): number => {
    let q = 9;
    for (const [nx, ny, nz, off, z0, z1] of w.cracks ?? []) { if (z < z0 || z > z1) continue; const s = nx * x + ny * y + nz * z - off + 0.05 * (noise(x * 7 + z * 5, y * 7, i + 31) - 0.5) + 0.03 * (noise(z * 19 + x * 11, y * 13, i + 37) - 0.5); q = mn(q, ab(s)); }
    return q;
  };
  // IT BREAKS IN TWO, large: the face off the skull, no straight cut. Above 0: inside piece `n` (0 the face, 1 all that was behind it). (It broke in three: a group that burst was a heap of crumbs.)
  const inPiece = (n: number, x: number, y: number, z: number): number => {
    const a = y - 0.05 - 0.2 * x + 0.13 * (noise(x * 4.3 + 2, z * 4.1, i + 71) - 0.5) + 0.05 * (noise(x * 13, z * 13, i + 72) - 0.5);
    return n === 0 ? a : -a;
  };
  const face: F3 = (x, y, z) => { let d = S(x, y, z); if (H) d = mn(d, H(x, y, z)); if (B) d = un(d, B(x, y, z), 0.012); if (G) d = mn(d, G(x, y, z)); return d; };
  const chip = (x: number, y: number, z: number): number => 0.055 * mx(0, noise(x * 5.3 + i, y * 5.3 + z * 4.1, i + 11) - 0.8);
  const f: F3 = (x, y, z) => {
    const [u, v, k] = own(x, y, z);
    if (gone && z > 0.2) return z - 0.02;
    let d = 9;
    if (h3(u, v + 0.05, k - 0.5) < 0.95 || (veiled && k < 0.4)) d = face(u, v, k); else d = h3(u, v + 0.05, k - 0.5) - 0.86;
    if (gone && z > 0.12) d = z - 0.06; else if (chest) {
      const c = C(x, y, z);
      // (the neck runs down into it)
      d = un(d, c, 0.03);
    } else {
      // (alone: broken off through the neck, no clean cut; a colossal one's is as good as flat: it stands on it)
      if (w.base !== undefined) d = mx(d, w.base + 0.02 * noise(x * 9, y * 9, i + 21) - z);
      else { const n = 0.07 * (noise(x * 6 + 1, y * 6, i + 21) - 0.5) + 0.03 * noise(x * 15, y * 15, i + 22); d = mx(d, (NECK - 0.1 * y + n - z) * 0.9); }
    }
    // (its head struck off: what is left is broken off slantwise through the neck)
    if (gone) d = mx(d, (z + 0.13 - 0.16 * x + 0.1 * y + 0.08 * (noise(x * 7 + 3, y * 7, i + 23) - 0.5) + 0.04 * (noise(x * 17, y * 17, i + 24) - 0.5)) * 0.85);
    if (piece >= 0) d = mx(d, -inPiece(piece, u, v, k) * 0.85);
    if (shear && (k > 0.1 || w.base !== undefined)) d = mx(d, (shear[0] * u + shear[1] * v + shear[2] * k - shear[3] + (w.base === undefined ? 0.05 * (noise(u * 6, k * 6 + v * 5, i + 41) - 0.5) : ledges(u, v, k, i))) * (w.base === undefined ? 0.85 : 0.6));
    // (and no tatters of her veil beside the break)
    if (shear && w.base !== undefined) d = mx(d, (-0.97 * u + 0.24 * v - 0.255 + 0.5 * ledges(u, v, k, i)) * 0.8);
    d += chip(x, y, z);
    const c = crackAt(u, v, k);
    if (c < 0.02) d += 0.018 * (1 - c / 0.02);
    return d;
  };
  const tell = (x: number, y: number, z: number): void => {
    const [u, v, k] = own(x, y, z);
    OUT.v = 0; OUT.eye = 0;
    const s = S(u, v, k), h = H ? H(u, v, k) : 9, b = B ? B(u, v, k) : 9, g = G ? G(u, v, k) : 9, c = chest ? C(x, y, z) : 9, m = mn(s, h, b, g, c);
    OUT.m = m === c ? (w.chest === 'bare' || w.chest === 'herm' ? SKIN : CLOTH) : m === g ? (veiled && diadem(u, v, k) > 0.012 ? CLOTH : GEAR) : m === h || m === b ? HAIR : SKIN;
    // (the gold leaf: most of it has gone where hands and rain came to it; on a helm there was only ever a band of it along the edge)
    if (OUT.m === GEAR) {
      if (w.on === 'helm') { if (ab(k - (0.74 - 0.42 * st(0.2, -0.2, v))) > 0.034) OUT.m = CLOTH; }
      if (OUT.m === GEAR && noise(u * 6.5 + i, v * 6.5 + k * 5, i + 91) > (w.on === 'laurel' || w.base !== undefined ? 0.86 : 0.56)) OUT.m = CLOTH;
    }
    if (!chest && (w.base !== undefined ? z < w.base + 0.05 : z < NECK - 0.1 * y + 0.075 && z < 0.05)) { OUT.m = ROUGH; }
    if (shear && (k > 0.1 || w.base !== undefined) && shear[0] * u + shear[1] * v + shear[2] * k - shear[3] + (w.base === undefined ? 0 : ledges(u, v, k, i)) > (w.base === undefined ? -0.055 : -0.03)) { OUT.m = ROUGH; if (w.base !== undefined) OUT.v = -1.5; }
    if (gone && z > -0.2 && z + 0.13 - 0.16 * x + 0.1 * y > -0.075) { OUT.m = ROUGH; OUT.eye = 255; } // (told by itself: this break is clean, whatever ink has run over the rest)
    if (piece >= 0 && inPiece(piece, u, v, k) < 0.03) { OUT.m = ROUGH; return; }
    if (crackAt(u, v, k) < 0.013) OUT.v = -2.6;
    // the lids: shut: a dark line bowed down, a lash's breadth, and the crease over the lid
    if (OUT.m === SKIN && v > 0.18) {
      const a = ab(u), e = (a - 0.137) / 0.08, line = 0.47 + 0.016 * e * e - 0.004;
      if (ab(e) < 1.02 && ab(k - line) < 0.0085) OUT.v = -2.4;
      else if (ab(e) < 0.95 && k > line && k < line + 0.05) OUT.v = 0.5;
      const q = hy((a - 0.139) / 0.07, (k - 0.489 + 0.012 * mx(0, a - 0.139) / 0.07) / (0.04 * (1 - 0.35 * ab(a - 0.139) / 0.07)));
      // (a colossal head's light half its face)
      OUT.eye = q < 1 ? 255 : mx(0, Math.round((w.base === undefined ? 200 : 165) * (1 - (q - 1) / (w.base === undefined ? 2.6 : 6.5)) * (w.base === undefined ? st(0.015, 0.075, a) : 1)));
      if (ab(k - 0.2045 + 0.02 * a) < 0.0075 && a < 0.1) OUT.v = -1.7; // (between the lips)
      if (lost.nose && a < 0.06 && k > 0.31 && k < 0.57) OUT.m = ROUGH;
      if (lost.tip && a < 0.05 && k > 0.3 && k < 0.41 && v > 0.42) OUT.m = ROUGH;
      if (lost.chin && k < 0.15 && v > 0.2 && y > 0) OUT.m = ROUGH;
    }
    // (veins in the stone: thin, long, few)
    const ve = ab(noise(x * 2.1 + z * 1.7 + i * 3, y * 2.1 - z * 1.3, i + 51) - 0.5);
    if (OUT.v === 0 && OUT.m !== ROUGH && ve < 0.013) OUT.v = -0.55;
    // (and where water ran down it for a hundred years)
    if (OUT.m !== ROUGH) OUT.v -= 0.5 * mx(0, noise(x * 9 + i, 3 + z * 0.8, i + 61) - 0.62) * 2;
  };
  return { w, f, tell, low: chest ? FOOT : (w.base ?? NECK - 0.08) };
}

// --- WHAT IT STANDS ON ------------------------------------------------------------------------------------------------------------------------------------------------
/** A column of dark red stone, `h` high (in heads), its foot at z -h: three sorts, round, eight-sided, fluted; `cutAt`: broken off so high over its foot (0: whole), a rough slanting face. */
export const POST_R = 0.285;
export function post(sort: number, h: number, seed: number, cutAt = 0): F3 {
  const top = cutAt > 0 ? -h + cutAt : 0;
  return (x, y, z) => {
    if (z > top + 0.4 || z < -h - 0.1) return mx(z - top - 0.3, -h - z);
    const r = hy(x, y), an = Math.atan2(y, x), e = z + h, u = -z;
    const o8 = mx(ab(x), ab(y), (ab(x) + ab(y)) * 0.7071);
    let d = (sort === 1 ? o8 : r) - (POST_R - 0.03 * (1 - u / h)) + (sort === 2 ? 0.026 * (0.5 + 0.5 * Math.cos(an * 14)) * st(0.12, 0.2, u) * st(0.16, 0.24, e) : 0);
    // (its foot: a square slab, a roll, a hollow; its head: a roll and a slab)
    d = mn(d, mx(r - 0.345, ab(e - 0.15) - 0.036) - 0.012, mx(mx(ab(x), ab(y)) - 0.345, e - 0.11));
    if (cutAt <= 0) d = mn(d, mx(r - 0.315, ab(u - 0.15) - 0.028) - 0.01, mx((sort === 1 ? o8 : r) - 0.37, u - 0.09));
    d = mx(d, -e);
    if (cutAt > 0) d = mx(d, (z - top - 0.32 * x * (seed & 1 ? 1 : -1) - 0.18 * y + 0.13 * (noise(x * 7, y * 7, seed) - 0.5) + 0.05 * noise(x * 19, y * 19, seed + 1)) * 0.85); else d = mx(d, z);
    return d + 0.06 * mx(0, noise(x * 5 + seed, y * 5 + z * 3.3, seed + 3) - 0.79);
  };
}
/** The square block of a great one, `b` half as broad, `h` high: dressed stone, a sunk field on each side, a step under it. */
export function block(b: number, h: number, seed: number): F3 {
  return (x, y, z) => {
    const q = mx(ab(x), ab(y)), s = mn(ab(x), ab(y)), e = z + h, u = -z;
    let d = mx(q - b, u - h, z);
    d = mn(d, mx(q - b - 0.07, u - 0.13), mx(q - b - 0.035, ab(u - 0.17) - 0.03), mx(q - b - 0.1, e - 0.18), mx(q - b - 0.05, ab(e - 0.22) - 0.04));
    d = mx(d, z, -e);
    // (the field: a hand's breadth in from its edges)
    d = mx(d, -mx(s - b + 0.2, 0.42 - u, u - h + 0.42, b - 0.035 - q));
    const edge = mx(0, s - b + 0.12);
    return d + (edge > 0 ? 0.08 * mx(0, noise(x * 6 + seed, y * 6 + z * 4, seed + 5) - 0.62) : 0.05 * mx(0, noise(x * 5 + seed, y * 5 + z * 3.3, seed + 3) - 0.8));
  };
}

/** The low square block of a colossal head, `b` half as broad, `h` high: one slab on a broader one, their edges worn, a corner gone. */
export function plinth(b: number, h: number, seed: number): F3 {
  return (x, y, z) => {
    const q = mx(ab(x), ab(y)), s = mn(ab(x), ab(y)), e = z + h, m = h * 0.52;
    let d = mx(q - b, z, -e);
    d = mn(d, mx(q - b - 0.085, e - m), mx(q - b - 0.03, ab(e - m - 0.022) - 0.022));
    d = mx(d, -e, z);
    const edge = mx(0, s - b + 0.16);
    d = mx(d, (x * (seed & 1 ? 1 : -1) + y - 2 * b + 0.13 + 0.1 * (noise(x * 9, z * 9, seed) - 0.5)) * 0.7);
    return d + (edge > 0 ? 0.09 * mx(0, noise(x * 7 + seed, y * 7 + z * 5, seed + 5) - 0.58) : 0.05 * mx(0, noise(x * 5 + seed, y * 5 + z * 3.3, seed + 3) - 0.8));
  };
}

// --- THE PAINTER ---------------------------------------------------------------------------------------------------------------------------------------------------------
/** The eye's own ways in the hall: to its right, down the picture, toward it. One tile is 45.2548 dots along them. */
export const PER = 45.2548;
const Q2 = Math.SQRT1_2, RX = Q2, RY = -Q2, DX = 16 / PER, DY = 16 / PER, DZ = -39.2 / PER, EX = 0.61237, EY = 0.61237, EZ = 0.5;
/** Toward the light: the window's side, a little before them, so that a face has a lit cheek and a dark one. */
const LL = ((): [number, number, number] => { const a = -0.76, b = 0.27, c = 0.6, l = h3(a, b, c); return [(a * RX + b * Q2) / l, (a * RY + b * Q2) / l, c / l]; })();
/** (how long the way half between the light and the eye is, for the lights in what is wet) */
const HALF = h3(LL[0] + EX, LL[1] + EY, LL[2] + EZ);
/** Nine tones a stuff; a dot's number is 1 + 9 x its row + its tone. */
export const ROW = { marble: 0, gilt: 1, stone: 2, ink: 3 };
/** (how light each tone of each is by day, 0 to 255: tools/censor_busts_bake.ts DAY) */
const LUM = [[27, 51, 84, 117, 152, 187, 216, 235, 252], [22, 41, 61, 88, 118, 153, 195, 228, 247], [18, 30, 43, 58, 73, 92, 117, 148, 188], [11, 18, 29, 44, 71, 116, 164, 198, 240]];
/** (what a tone becomes under ink: black, its light where the light was strongest) */
export const INKED = [0, 0, 1, 1, 2, 3, 4, 5, 7];
export type Part = { f: F3; /** its own frame: how it is turned (rows: x, y, z of the solid in the hall), how large, where its 0 is (tiles). */ R: M3; k: number; at: [number, number, number]; r: number; c: [number, number, number]; tell?: (x: number, y: number, z: number) => void; row: number; /** when the ink comes to it: from, to (its own z, high to low), 0 to 1 */ run?: [number, number, number, number]; /** (a mark of ink of its own instead: 0 none there) */ daub?: (x: number, y: number, z: number) => number; seed?: number; ghost?: boolean };
export type Shot = { w: number; h: number; ax: number; ay: number; n: Uint8Array; run: Uint8Array; eye: Uint8Array };
export const turnZ = (deg: number): M3 => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [c, s, 0, -s, c, 0, 0, 0, 1]; };
export const mul3 = (a: M3, b: M3): M3 => [0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j])) as unknown as M3;
/** Turned about the axis (x, y, z; of length 1) by `deg`. */
export const about = (x: number, y: number, z: number, deg: number): M3 => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), t = 1 - c; return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c]; };

/** PARTS UNDER ONE LIGHT, seen as the hall is. `dens`: dots to a dot of the game (1; more for what the picture comes near to). */
/** (`wet`: it is all of it ink: hardly any light in it, and that in small hard ones where the window stands in it: src/art/censor_bodies.ts) */
export function paint(parts: Part[], dens: number, opt: { sub?: number; inked?: number; wet?: boolean } = {}): Shot {
  const S = PER * dens, sub = opt.sub ?? (dens > 1.5 ? 3 : 4), eps = dens > 1.5 ? 0.004 : 0.013;
  // where they are in the picture
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  const P = parts.map((p) => {
    const w = (v: readonly number[]): [number, number, number] => [0, 1, 2].map((i) => p.at[i] + p.k * (p.R[i] * v[0] + p.R[3 + i] * v[1] + p.R[6 + i] * v[2])) as [number, number, number];
    const c = w(p.c), r = p.r * p.k, sx = (c[0] * RX + c[1] * RY) * S, sy = (c[0] * DX + c[1] * DY + c[2] * DZ) * S;
    if (!p.ghost) { x0 = mn(x0, sx - r * S); x1 = mx(x1, sx + r * S); y0 = mn(y0, sy - r * S); y1 = mx(y1, sy + r * S); }
    return { ...p, wc: c, wr: r, lit: [0, 1, 2].map((j) => p.R[j * 3] * LL[0] + p.R[j * 3 + 1] * LL[1] + p.R[j * 3 + 2] * LL[2]), up: [p.R[2], p.R[5], p.R[8]], eye: [0, 1, 2].map((j) => p.R[j * 3] * EX + p.R[j * 3 + 1] * EY + p.R[j * 3 + 2] * EZ), right: [0, 1, 2].map((j) => p.R[j * 3] * RX + p.R[j * 3 + 1] * RY) };
  });
  const ax = -Math.floor(x0) + 2, ay = -Math.floor(y0) + 2, W = Math.ceil(x1) + ax + 2, H = Math.ceil(y1) + ay + 2, N = W * H;
  const toOwn = (p: (typeof P)[0], x: number, y: number, z: number): [number, number, number] => { const a = (x - p.at[0]) / p.k, b = (y - p.at[1]) / p.k, c = (z - p.at[2]) / p.k; return [p.R[0] * a + p.R[1] * b + p.R[2] * c, p.R[3] * a + p.R[4] * b + p.R[5] * c, p.R[6] * a + p.R[7] * b + p.R[8] * c]; };
  /** Whether anything of it all lies between a place and the light. */
  const dark = (x: number, y: number, z: number): number => {
    let least = 1;
    for (const p of P) {
      // (past its ball?)
      const cx = p.wc[0] - x, cy = p.wc[1] - y, cz = p.wc[2] - z, al = cx * LL[0] + cy * LL[1] + cz * LL[2], d2 = cx * cx + cy * cy + cz * cz - al * al;
      if (d2 > p.wr * p.wr || al < -p.wr) continue;
      const half = sq(p.wr * p.wr - d2), to = (al + half) / p.k;
      let t = mx(0.03, (al - half) / p.k);
      const [ox, oy, oz] = toOwn(p, x, y, z);
      for (let i = 0; i < 60 && t < to; i++) {
        const d = p.f(ox + p.lit[0] * t, oy + p.lit[1] * t, oz + p.lit[2] * t);
        if (d < 0.0025) return 0;
        least = mn(least, (d * 14) / t);
        t += mx(0.012, d * 0.9);
      }
    }
    return cl(least);
  };
  const n = new Uint8Array(N), run = new Uint8Array(N), eye = new Uint8Array(N), depth = new Float32Array(N).fill(-1e9), whose = new Int16Array(N).fill(-1), val = new Float32Array(N), up = new Float32Array(N), sunny = new Uint8Array(N);
  const ks = new Float32Array(sub * sub), ps = new Int16Array(sub * sub), zs = new Float32Array(sub * sub), rs = new Float32Array(sub * sub), es = new Float32Array(sub * sub), us = new Float32Array(sub * sub), ls = new Uint8Array(sub * sub);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    let m = 0;
    for (let q = 0; q < sub * sub; q++) {
      const sx = i - ax + ((q % sub) + 0.5) / sub, sy = j - ay + (Math.floor(q / sub) + 0.5) / sub, bx = (RX * sx + DX * sy) / S, by = (RY * sx + DY * sy) / S, bz = (DZ * sy) / S;
      let best = -1e9, who = -1, hx = 0, hyy = 0, hz = 0;
      for (let a = 0; a < P.length; a++) {
        const p = P[a];
        if (p.ghost) continue;
        const cx = p.wc[0] - bx, cy = p.wc[1] - by, cz = p.wc[2] - bz, al = cx * EX + cy * EY + cz * EZ, d2 = cx * cx + cy * cy + cz * cz - al * al;
        if (d2 > p.wr * p.wr) continue;
        const half = sq(p.wr * p.wr - d2);
        if (al + half < best) continue;
        // (from the eye's side in)
        let t = (al + half) / p.k;
        const end = mx((al - half) / p.k, best > -1e8 ? best / p.k : -1e9), [ox, oy, oz] = toOwn(p, bx, by, bz);
        for (let s = 0; s < 110 && t > end; s++) {
          const d = p.f(ox + p.eye[0] * t, oy + p.eye[1] * t, oz + p.eye[2] * t);
          if (d < 0.0016) { if (t * p.k > best) { best = t * p.k; who = a; hx = ox + p.eye[0] * t; hyy = oy + p.eye[1] * t; hz = oz + p.eye[2] * t; } break; }
          t -= mx(0.0022, d * 0.82);
        }
      }
      if (who < 0) continue;
      const p = P[who], f = p.f, d0 = f(hx, hyy, hz);
      let nx = f(hx + eps, hyy, hz) - d0, ny = f(hx, hyy + eps, hz) - d0, nz = f(hx, hyy, hz + eps) - d0;
      const l = h3(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      const nl = nx * p.lit[0] + ny * p.lit[1] + nz * p.lit[2], high = nx * p.up[0] + ny * p.up[1] + nz * p.up[2], rt = nx * p.right[0] + ny * p.right[1] + nz * p.right[2], fr = nx * p.eye[0] + ny * p.eye[1] + nz * p.eye[2];
      // how much of the sky it sees
      let oc = 0;
      for (const [g, w] of [[0.035, 0.34], [0.09, 0.3], [0.2, 0.22], [0.42, 0.14]]) oc += w * cl((g - f(hx + nx * g, hyy + ny * g, hz + nz * g)) / g);
      const ao = 1 - oc;
      const wx = bx + EX * best, wy = by + EY * best, wz = bz + EZ * best;
      const o = 0.02 * p.k, sun = nl > 0.015 ? nl * dark(wx + LL[0] * o + (nx * p.R[0] + ny * p.R[3] + nz * p.R[6]) * o * 0.7, wy + LL[1] * o + (nx * p.R[1] + ny * p.R[4] + nz * p.R[7]) * o * 0.7, wz + LL[2] * o + (nx * p.R[2] + ny * p.R[5] + nz * p.R[8]) * o * 0.7) : 0;
      OUT.m = SKIN; OUT.v = 0; OUT.eye = 0;
      p.tell?.(hx, hyy, hz);
      // THE LIGHT ON IT: the window's, hard; the sky's from above, a little; what the floor throws back from below; a cold edge from the other side
      let v = 0.22 + 1.25 * ao * (0.55 + 0.45 * high) + 0.45 * ao * mx(0, fr) + 0.55 * mx(0, -high) * ao + 0.8 * ao * mx(0, rt - 0.55) + (sun > 0 ? 1.1 + 6.6 * sun ** 1.02 : 0);
      if (OUT.m === ROUGH) v = v * 0.94 + 0.55 + 1.5 * (noise(hx * 26, hyy * 26 + hz * 21, 71) - 0.5);
      if (opt.wet) {
        const gl = (nl + fr) / HALF;
        v = 0.35 + 0.75 * ao * mx(0, high) + (sun > 0 ? 0.5 + 1.2 * sun + 6.4 * mx(0, gl) ** 26 : 0) + 2.4 * ao * mx(0, rt - 0.6);
      }
      v += OUT.v * (sun > 0 ? 1 : 0.6);
      ks[m] = v; ps[m] = who * 8 + OUT.m; zs[m] = best; us[m] = high; ls[m] = sun > 0.02 ? 1 : 0;
      es[m] = OUT.eye;
      let T = p.daub ? p.daub(hx, hyy, hz) : 0;
      if (p.run && !p.daub) {
        // IT RUNS: one splash over the brow, and out of it four or five runs down the face, none as broad or as long as the next; most end on the cheek or the breast, one or two go on
        // down the column to the floor
        const [z0, z1, t0, t1] = p.run, sd = p.seed ?? 0, u = cl((z0 - hz) / (z0 - z1)), an = Math.atan2(hx, hyy) * 2.15 + sd * 0.37 + 0.5 * (noise(hz * 2.1 + sd, Math.atan2(hx, hyy) * 1.4, sd + 81) - 0.5), lane = Math.floor(an), e = ab(an - lane - 0.5) * 2, r = h2(lane, sd, 83);
        const from = 0.1 * h2(lane, sd, 87) + 0.1 * (noise(an * 2.3, sd, 89) - 0.5), long = t0 < 0.3 ? (r < 0.34 ? 1.1 : 0.24 + 0.5 * h2(lane, sd, 84)) : r < 0.5 ? 1.1 : 0.1 + 0.4 * h2(lane, sd, 84);
        // (broad at first, drawn out, and at its end the drop)
        const s = u / long, wide = (t0 < 0.3 ? mx(0, 1.25 - 5.2 * u) : 0) + (0.3 + 0.34 * h2(lane, sd, 88)) * (1 - 0.45 * mn(1, s)) + 0.12 * st(0.86, 0.96, s) + 0.14 * (noise(hz * 5, lane * 3.1, sd + 85) - 0.5);
        if (u >= from && s < 1 - 0.05 * e * e && e < wide) T = cl(t0 + (t1 - t0) * cl(u * (0.78 + 0.5 * h2(lane, sd, 86)) + 0.07 * e * e), 0.02, 1);
      }
      rs[m] = T;
      m++;
    }
    if (m * 2 < sub * sub) continue;
    // whose dot it is: what most of its places see
    let best = -1, most = 0;
    for (let a = 0; a < m; a++) { let c = 0; for (let b = 0; b < m; b++) if (ps[b] === ps[a]) c++; if (c > most) { most = c; best = ps[a]; } }
    const own: number[] = [];
    for (let a = 0; a < m; a++) if (ps[a] === best) own.push(a);
    own.sort((a, b) => ks[a] - ks[b]);
    const q = own[own.length >> 1], k = j * W + i;
    whose[k] = best; val[k] = ks[q]; depth[k] = zs[q]; up[k] = us[q]; sunny[k] = ls[q];
    const wet = own.filter((a) => rs[a] > 0);
    run[k] = wet.length * 2 >= own.length ? Math.round(255 * wet.map((a) => rs[a]).sort((a, b) => a - b)[wet.length >> 1]) : 0;
    eye[k] = Math.round(es[own.reduce((a, b) => (es[b] > es[a] ? b : a), own[0])]);
  }
  // THE TONES: then the light along an edge that is turned to it, the dark line under what lies over something else
  const tone = new Int8Array(N).fill(-1), kk = parts[0].k, far = 0.055 * kk;
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
    const k = j * W + i;
    if (whose[k] < 0) continue;
    let t = Math.floor(val[k]);
    let under = 0, top = false;
    for (const d of [-1, -W, 1, W]) {
      const o = k + d;
      if (whose[o] < 0) { if (d < 0) top = true; continue; }
      const dz = depth[o] - depth[k];
      if (dz > far) under = mx(under, dz > far * 3 ? 2 : 1);
      if (dz < -far * 1.3 && d < 0) top = true;
    }
    if (under) t = mn(t - under, sunny[k] ? 4 : 2); else if (top && sunny[k] && t >= 4) t += 1; else if (top && !sunny[k] && t < 3) t += 1;
    tone[k] = cl(t, 0, 8);
  }
  // (no lone dots, no crumbs)
  for (let pass = 0; pass < 2; pass++) {
    const was = tone.slice();
    for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
      const k = j * W + i;
      if (was[k] < 0) continue;
      const near = [was[k - 1], was[k + 1], was[k - W], was[k + W]].filter((v) => v >= 0);
      if (near.length < 3 || near.some((v) => v === was[k])) continue;
      near.sort((a, b) => a - b);
      const mid = near[near.length >> 1];
      if (ab(mid - was[k]) < (dens > 1.5 ? 9 : 3)) tone[k] = mid;
    }
  }
  for (let k = 0; k < N; k++) if (tone[k] >= 0) {
    const w = whose[k], p = P[w >> 3], m = w & 7;
    n[k] = 1 + 9 * (m === GEAR ? ROW.gilt : p.row) + tone[k];
  } else { run[k] = 0; eye[k] = 0; }
  // (ink runs off gold: it is darker for it, and gold)
  if (opt.inked) for (let k = 0; k < N; k++) if (n[k] && run[k] && run[k] <= opt.inked * 255) n[k] = n[k] >= 1 + 9 * ROW.gilt && n[k] < 1 + 9 * (ROW.gilt + 1) ? 1 + 9 * ROW.gilt + mx(0, tone[k] - 1) : 1 + 9 * ROW.ink + INKED[tone[k]];
  // (NO BLACK LINES IN IT: where a black dot lies in a line one or two dots wide between what is clearly lighter to both sides, it is that part's own deep tone instead)
  if (dens <= 1.5) {
    const was = n.slice(), lum = (v: number): number => LUM[(v - 1) / 9 | 0][(v - 1) % 9];
    for (let j = 2; j < H - 2; j++) for (let i = 2; i < W - 2; i++) {
      const k = j * W + i;
      if (!was[k] || lum(was[k]) >= 34) continue;
      const m = lum(was[k]) + 38, least = [1, 1, 2, 3][((was[k] - 1) / 9) | 0];
      for (const d of [1, W, W + 1, W - 1]) for (const [e, f] of [[1, 1], [1, 2], [2, 1]]) if (was[k - d * e] && was[k + d * f] && lum(was[k - d * e]) > m && lum(was[k + d * f]) > m) n[k] = was[k] - ((was[k] - 1) % 9) + least;
    }
  }
  void up;
  return { w: W, h: H, ax, ay, n, run, eye };
}
const an0 = (x: number, y: number): number => Math.atan2(x, y);
