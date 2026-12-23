// THE OASIS TOWN'S PAINTER: solids met by lines of sight, lit by the evening's blue sky and by lamps and fire, and put down in flat
// steps of light: numbers in, colours out. Nothing here touches a page or a file (tools/godot_oasis.ts bakes it).
//
// Measures as the dunes' (art/dunes.ts on art/desert-dunes): a tile 64 x 32 picture pixels, +x right and down, +y left and down; heights
// in tiles, a tile's height ZPX picture pixels (the camera of a 2:1 tile looks down at 30 degrees).
//   - EVERY DOT KNOWS HOW FAR FORWARD IT STANDS (`d`, its x + y): what stands is cut into slices by it, so that a body goes behind,
//     under and before each thing truly (godot/scripts/oasis.gd).
//   - TWO LIGHTS: the sky, blue, from above and the upper left, in five steps; the lamps and the fire, amber, in five; the djinn's own,
//     pink to gold, in four. A dot's colour is its stuff's colour under a step of each: flat bands, no gradient.

export const ZPX = 39.2;
export type RGB = readonly [number, number, number];
export const hex = (s: string): RGB => [parseInt(s.slice(1, 3), 16) / 255, parseInt(s.slice(3, 5), 16) / 255, parseInt(s.slice(5, 7), 16) / 255];
export const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
export const smooth = (t: number): number => t * t * (3 - 2 * t);
export const step = (a: number, b: number, v: number): number => smooth(clamp((v - a) / (b - a)));

export function rnd(x: number, y: number, s = 0): number {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
export function vn(x: number, y: number, s = 0): number {
  const xi = Math.floor(x), yi = Math.floor(y);
  const u = smooth(x - xi), v = smooth(y - yi);
  const a = rnd(xi, yi, s), b = rnd(xi + 1, yi, s), c = rnd(xi, yi + 1, s), d = rnd(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function vn3(x: number, y: number, z: number, s = 0): number {
  const zi = Math.floor(z);
  const w = smooth(z - zi);
  return vn(x, y, s + zi * 57) * (1 - w) + vn(x, y, s + zi * 57 + 57) * w;
}

/** What a dot is made of: its own colour, or (`e`) the light it gives, already a colour; `fire` 1 honest, 2 the djinn's: flames grow from it. */
export interface Stuff { c: RGB; e: RGB | null; fire: number; metal: boolean; two: boolean; water: boolean; lift: number }
export type Shape = (x: number, y: number, z: number) => number;
export type Paint = (o: Stuff, x: number, y: number, z: number, nx: number, ny: number, nz: number) => void;
export interface Solid { f: Shape; m: Paint; bb: readonly [number, number, number, number, number, number]; id: number; roof: boolean }
/** `hue` 0 amber, 1 the djinn's. */
export interface Lamp { x: number; y: number; z: number; r: number; k: number; hue: 0 | 1; casts: boolean }

export class World {
  solids: Solid[] = [];
  lamps: Lamp[] = [];
  /** the small round lights whose glow the game lays over them: x, y, z, how wide (picture pixels), hue */
  glows: number[][] = [];
  ground: Paint = (o) => void (o.c = [0.6, 0.5, 0.4]);
  /** how bright the sky is over it (1 the blue evening) */
  sky = 1;
  /** the moon's place in the water: x - y, and -(x + y) */
  moon: [number, number] = [-99, 0];
  /** what x - y and -(x + y) are counted from, in the water */
  pond: [number, number] = [0, 0];
  id = 0;
  private cells = new Map<number, Solid[]>();
  private roofs = new Map<number, Solid[]>();
  private lampCells = new Map<number, Lamp[]>();
  add(bb: Solid['bb'], f: Shape, m: Paint, roof = false, id = this.id): this {
    this.solids.push({ f, m, bb, id, roof });
    return this;
  }
  next(): this { this.id++; return this; }
  lamp(x: number, y: number, z: number, r: number, k: number, hue: 0 | 1 = 0, casts = false): this {
    this.lamps.push({ x, y, z, r, k, hue, casts });
    return this;
  }
  seal(): this {
    for (const s of this.solids) for (let i = Math.floor(s.bb[0] - REACH); i <= Math.floor(s.bb[3] + REACH); i++) for (let j = Math.floor(s.bb[1] - REACH); j <= Math.floor(s.bb[4] + REACH); j++) {
      const g = s.roof ? this.roofs : this.cells, k = i * 4096 + j;
      const l = g.get(k);
      if (l) l.push(s); else g.set(k, [s]);
    }
    for (const s of this.lamps) for (let i = Math.floor(s.x - s.r); i <= Math.floor(s.x + s.r); i++) for (let j = Math.floor(s.y - s.r); j <= Math.floor(s.y + s.r); j++) {
      const k = i * 4096 + j, l = this.lampCells.get(k);
      if (l) l.push(s); else this.lampCells.set(k, [s]);
    }
    return this;
  }
  hit: Solid | null = null;
  /** The way to the nearest solid from a point (never more than REACH); `hit` it. which: 1 what stands, 2 the cloth roofs, 3 both. */
  dist(x: number, y: number, z: number, which: number): number {
    let best = REACH;
    this.hit = null;
    const k = Math.floor(x) * 4096 + Math.floor(y);
    for (let w = 1; w < 3; w++) {
      if (!(which & w)) continue;
      const l = (w === 1 ? this.cells : this.roofs).get(k);
      if (!l) continue;
      for (const s of l) {
        const b = s.bb;
        const dx = x < b[0] ? b[0] - x : x > b[3] ? x - b[3] : 0;
        const dy = y < b[1] ? b[1] - y : y > b[4] ? y - b[4] : 0;
        const dz = z < b[2] ? b[2] - z : z > b[5] ? z - b[5] : 0;
        if (dx * dx + dy * dy + dz * dz >= best * best) continue;
        const d = s.f(x, y, z);
        if (d < best) (best = d), (this.hit = s);
      }
    }
    return best;
  }
  lampsAt(x: number, y: number): readonly Lamp[] { return this.lampCells.get(Math.floor(x) * 4096 + Math.floor(y)) ?? NONE; }
}
const NONE: readonly Lamp[] = [];
const REACH = 0.9;
/** A line of sight, going away from the eye. */
const SX = -0.61237, SZ = -0.5;
/** Toward the sky's own light: above, and from the upper left of the picture. */
const KEY: RGB = [-0.36, 0.44, 0.823];

const SKY: readonly RGB[] = [[0.1, 0.09, 0.27], [0.16, 0.17, 0.45], [0.24, 0.29, 0.66], [0.35, 0.45, 0.88], [0.5, 0.63, 1.05]];
const WARM: readonly RGB[] = [[0, 0, 0], [0.17, 0.07, 0.02], [0.38, 0.18, 0.05], [0.64, 0.34, 0.11], [0.9, 0.54, 0.2], [1.1, 0.78, 0.36]];
const PINK: readonly RGB[] = [[0, 0, 0], [0.2, 0.03, 0.12], [0.46, 0.09, 0.23], [0.78, 0.24, 0.3], [1.05, 0.55, 0.34]];
const BRASS: readonly RGB[] = ['#241226', '#4a2430', '#7c4426', '#b5762c', '#e0a83c', '#ffd870', '#fff8d0'].map(hex);
const warmAt = (v: number): number => (v < 0.05 ? 0 : v < 0.14 ? 1 : v < 0.29 ? 2 : v < 0.52 ? 3 : v < 0.9 ? 4 : 5);

export interface Dot { r: number; g: number; b: number; d: number; t: number; id: number; fire: number }
const stuff: Stuff = { c: [1, 1, 1], e: null, fire: 0, metal: false, two: false, water: false, lift: 0 };
const fresh = (): Stuff => { stuff.e = null; stuff.fire = 0; stuff.metal = false; stuff.two = false; stuff.water = false; stuff.lift = 0; return stuff; };

function clear(W: World, x: number, y: number, z: number, l: Lamp): boolean {
  let dx = l.x - x, dy = l.y - y, dz = l.z - z;
  const far = Math.hypot(dx, dy, dz);
  dx /= far; dy /= far; dz /= far;
  let t = 0.12;
  for (let i = 0; i < 26 && t < far - 0.42; i++) {
    const q = W.dist(x + dx * t, y + dy * t, z + dz * t, 1);
    if (q < 0.012) return false;
    t += Math.max(0.05, q);
  }
  return true;
}
const HIGH = 11.2;
const V: { x: number; y: number; z: number; t: number; s: Solid | null } = { x: 0, y: 0, z: 0, t: 0, s: null };
function march(W: World, x: number, y: number, z: number, dx: number, dy: number, dz: number, which: number, far: number): boolean {
  let t = 0;
  for (let i = 0; i < 150 && t < far; i++) {
    const X = x + dx * t, Y = y + dy * t, Z = z + dz * t;
    if (Z < 0 || (dz > 0 && Z > HIGH)) return false;
    const q = W.dist(X, Y, Z, which);
    if (q < 0.004) { V.x = X; V.y = Y; V.z = Z; V.t = t; V.s = W.hit; return true; }
    t += Math.max(0.006, q * 0.9);
  }
  return false;
}

/** The colour of the solid `s` (null: the ground) at a point, by what light falls on it. */
function lit(W: World, s: Solid | null, x: number, y: number, z: number, out: Dot, deep: number): void {
  let nx = 0, ny = 0, nz = 1;
  if (s) {
    const e = 0.012, f = s.f;
    const a = f(x + e, y - e, z - e), b = f(x - e, y - e, z + e), c = f(x - e, y + e, z - e), d = f(x + e, y + e, z + e);
    nx = a - b - c + d; ny = -a - b + c + d; nz = -a + b - c + d;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l; ny /= l; nz /= l;
  }
  const o = fresh();
  (s ? s.m : W.ground)(o, x, y, z, nx, ny, nz);
  out.fire = o.fire;
  if (o.e) { out.r = o.e[0]; out.g = o.e[1]; out.b = o.e[2]; return; }
  if (o.water && deep < 1) {
    // (THE WATER: what stands behind it upside down in it, broken by its ripples; the sky where nothing does)
    const rip = 0.05 * Math.sin((x + y) * 17 + 2.4 * vn(x * 1.3, y * 1.3, 5)) * vn(x * 0.8, y * 2.2, 6);
    const q: Dot = { r: 0, g: 0, b: 0, d: 0, t: 0, id: 0, fire: 0 };
    const c = o.c;
    if (march(W, x + rip * 3, y - rip * 3, 0.03, SX + rip, SX - rip, -SZ, 3, 16)) {
      lit(W, V.s, V.x, V.y, V.z, q, deep + 1);
      out.r = q.r * 0.62 + c[0] * 0.3; out.g = q.g * 0.66 + c[1] * 0.3; out.b = q.b * 0.72 + c[2] * 0.34;
    } else {
      const D = -(x + y) - W.pond[1], A = x - y - W.pond[0];
      const up = Math.floor(clamp(D * 0.052 + 0.1 + rip * 1.6 + 0.12 * (vn(A * 0.5, D * 1.6, 8) - 0.5), 0, 0.99) * 6);
      let k = ['#101c50', '#16286a', '#203c86', '#3056a0', '#5078b8', '#a08cb4'].map(hex)[up];
      // (the young moon lying in it, and the first stars)
      const mx = A - W.moon[0] + rip * 9, my = (D - W.moon[1]) * 0.5;
      if (Math.hypot(mx, my) < 0.78 && Math.hypot(mx - 0.34, my - 0.2) > 0.66) k = hex('#fff0c8');
      else if (Math.hypot(mx, my) < 1.25 && up < 5) k = [k[0] * 1.25, k[1] * 1.22, k[2] * 1.18];
      else if (rnd(Math.floor(A * 7), Math.floor(D * 7), 77) > 0.9945) k = hex('#dce8ff');
      out.r = k[0]; out.g = k[1]; out.b = k[2];
    }
    out.fire = 0;
    return;
  }
  const px = x + nx * 0.03, py = y + ny * 0.03, pz = z + nz * 0.03;
  const rough = (vn((x - y) * 4, (x + y) * 2.4 - z * 6, 3) - 0.5) * 0.07;
  // the sky: how much of it is seen from here, and whether its light comes straight
  const near = Math.min(1, W.dist(x + nx * 0.22, y + ny * 0.22, z + nz * 0.22, 1) / 0.2), wide = Math.min(1, W.dist(x + nx * 0.7, y + ny * 0.7, z + nz * 0.7, 1) / 0.62);
  let open = 0.4 + 0.6 * (0.45 * near + 0.55 * wide);
  let straight = 1;
  if (deep < 1) {
    let t = 0.1;
    for (let i = 0; i < 22 && t < 6.5; i++) {
      const q = W.dist(px + KEY[0] * t, py + KEY[1] * t, pz + KEY[2] * t, 3);
      if (q < 0.01) { straight = 0; break; }
      t += Math.max(0.09, q);
    }
  }
  const key = Math.max(0, nx * KEY[0] + ny * KEY[1] + nz * KEY[2]);
  if (o.two) open = 1;
  let sky = (0.16 + 0.24 * Math.max(0, nz) + 0.05 * ny + 0.62 * key * (straight ? 1 : 0.32)) * open * W.sky + o.lift + rough;
  // the lamps and the fire
  let warm = 0, pink = 0;
  for (const l of W.lampsAt(x, y)) {
    const dx = l.x - x, dy = l.y - y, dz = l.z - z;
    const q = Math.hypot(dx, dy, dz);
    if (q >= l.r) continue;
    const c = (dx * nx + dy * ny + dz * nz) / q;
    const g = (o.two ? Math.abs(c) * 0.5 + 0.5 : Math.max(0, c * 0.75 + 0.25)) * (1 - q / l.r) ** 1.6 * l.k;
    if (g < 0.02) continue;
    if (l.casts && deep < 1 && !clear(W, px, py, pz, l)) continue;
    if (l.hue) pink += g; else warm += g;
  }
  const drift = 0.74 + 0.52 * vn(x * 1.1 + z, y * 1.1 - z, 12);
  warm *= (0.55 + 0.45 * near) * drift;
  pink *= (0.55 + 0.45 * near) * (0.35 + 1.3 * vn(x * 0.75 + z, y * 0.75 - z, 13));
  if (o.metal) {
    // brass: a dark thing that shows the light round it in hard bands
    const rx = SX - 2 * (SX * nx + SX * ny + SZ * nz) * nx, ry = SX - 2 * (SX * nx + SX * ny + SZ * nz) * ny, rz = SZ - 2 * (SX * nx + SX * ny + SZ * nz) * nz;
    const g = rx * KEY[0] + ry * KEY[1] + rz * KEY[2];
    const v = 0.2 + 0.34 * sky + (g > 0.9 ? 0.55 : g > 0.62 ? 0.3 : g > 0.2 ? 0.12 : g < -0.45 ? -0.1 : 0) + Math.min(0.45, (warm + pink) * 0.5) + rough;
    const k = Math.max(0, Math.min(6, Math.floor(v * 7)));
    const b = BRASS[k], p = pink > warm + 0.1 ? Math.min(0.35, pink * 0.4) : 0, cool = warm + pink < 0.07 ? 0.72 : 1;
    out.r = Math.min(1, b[0] * cool * o.c[0]); out.g = b[1] * (1 - p * 0.7) * cool * o.c[1]; out.b = Math.min(1, (b[2] + p * 0.25) * o.c[2] + (1 - cool) * 0.2);
    return;
  }
  warm += warm > 0.03 ? rough * 1.2 : 0;
  const S = SKY[Math.max(0, Math.min(4, Math.floor(sky * 5)))], A = WARM[warmAt(warm)], P = PINK[Math.min(4, warmAt(pink))];
  out.r = Math.min(1, o.c[0] * (S[0] + A[0] + P[0])); out.g = Math.min(1, o.c[1] * (S[1] + A[1] + P[1])); out.b = Math.min(1, o.c[2] * (S[2] + A[2] + P[2]));
}

/** What the eye meets at the picture's dot (sx, sy), from the world's (0, 0). which: 1 the ground and what stands, 2 the cloth roofs alone, 5 what stands alone. */
export function look(W: World, sx: number, sy: number, which: number, out: Dot): boolean {
  const d0 = (sy + 0.5 + HIGH * ZPX) / 16, e = (sx + 0.5) / 32;
  const x = (d0 + e) / 2, y = (d0 - e) / 2;
  if (march(W, x, y, HIGH, SX, SX, SZ, which & 3, 40)) {
    const s = V.s!;
    out.d = V.x + V.y; out.t = V.t; out.id = s.id + 1;
    lit(W, s, V.x, V.y, V.z, out, 0);
    return true;
  }
  if (which !== 1) return false;
  const g = (sy + 0.5) / 16;
  out.d = g; out.t = HIGH * 2; out.id = 0;
  lit(W, null, (g + e) / 2, (g - e) / 2, 0, out, 0);
  return true;
}

/** The bare ground at the picture's dot, whatever stands before it; false where `on` says there is none to see. */
export function under(W: World, sx: number, sy: number, on: (x: number, y: number) => boolean, out: Dot): boolean {
  const g = (sy + 0.5) / 16, e = (sx + 0.5) / 32, x = (g + e) / 2, y = (g - e) / 2;
  if (!on(x, y)) return false;
  lit(W, null, x, y, 0, out, 0);
  return true;
}

// ---------------------------------------------------------------------------------------------------------------------------
// SHAPES (each the way from a point to it)

export const box = (x: number, y: number, z: number, a: number, b: number, c: number, r = 0): number => {
  const p = Math.abs(x) - a + r, q = Math.abs(y) - b + r, s = Math.abs(z) - c + r;
  return Math.hypot(Math.max(p, 0), Math.max(q, 0), Math.max(s, 0)) + Math.min(Math.max(p, q, s), 0) - r;
};
export const rod = (x: number, y: number, z: number, ax: number, ay: number, az: number, bx: number, by: number, bz: number, ra: number, rb = ra): number => {
  const ux = bx - ax, uy = by - ay, uz = bz - az;
  const h = clamp(((x - ax) * ux + (y - ay) * uy + (z - az) * uz) / (ux * ux + uy * uy + uz * uz || 1));
  return Math.hypot(x - ax - ux * h, y - ay - uy * h, z - az - uz * h) - ra - (rb - ra) * h;
};
/** A round thing turned about its upright: `prof` how wide it is at each height. */
export const turned = (x: number, y: number, z: number, h: number, prof: (z: number) => number, k = 0.7): number => {
  const r = Math.hypot(x, y);
  return Math.max((r - prof(clamp(z, 0, h))) * k, z - h, -z);
};
export const egg = (x: number, y: number, z: number, a: number, b: number, c: number): number => {
  const k = Math.hypot(x / a, y / b, z / c);
  return k < 1e-6 ? -Math.min(a, b, c) : ((k - 1) * k) / Math.max(1e-6, Math.hypot(x / (a * a), y / (b * b), z / (c * c)));
};
export const melt = (a: number, b: number, k: number): number => { const h = clamp(0.5 + (0.5 * (b - a)) / k); return b + (a - b) * h - k * h * (1 - h); };
