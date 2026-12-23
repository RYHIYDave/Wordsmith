// THE PYRAMID, the desert's fourth floor: its rooms, its one beam of the sun, its painted walls. Numbers in, colours out: nothing here
// touches a page or a file (tools/godot_pyramid.ts bakes it). A mock-up: three rooms of it, for stills.
//
// Painted as the open dunes are (one line of sight to a picture dot, what it meets first found by its numbers), but of cut stone: every
// thing is a CONVEX BLOCK, a list of planes, so that a wall, a step, a jar and a slanted wall are all one kind of thing, met exactly and
// shaded truly. Measures: a tile 64 x 32 picture dots; +x right and down, +y left and down; heights in tiles, ZPX dots to a tile.
//   - THE FAR WALLS stand high with their paintings; THE NEAR ONES are cut off at a hand's height, and what is beyond them is the
//     pyramid's own mass, seen in its cut: he is never behind a wall.
//   - ONE LIGHT: the beam, a line from mirror to mirror; a place is lit by the nearest of it that it can see.
//   - THE PROCESSION is not in the walls' picture: each figure is a picture of its own (`FIGURES`), its head another, so that heads can
//     turn and a figure can leave (its white shape is a third).

import type { V3 } from './skeleton';
import { rnd } from './endless_splash';

export const ZPX = 39.2;
export const SIGHT = ZPX / 32;
export type RGB = readonly [number, number, number];
export const hex = (s: string): RGB => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
export const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const smooth = (t: number): number => t * t * (3 - 2 * t);
export const step = (a: number, b: number, v: number): number => smooth(clamp((v - a) / (b - a)));
const mixc = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export function vn(x: number, y: number, seed: number): number {
  const xi = Math.floor(x), yi = Math.floor(y);
  const u = smooth(x - xi), v = smooth(y - yi);
  const a = rnd(xi, yi, seed), b = rnd(xi + 1, yi, seed), c = rnd(xi, yi + 1, seed), d = rnd(xi + 1, yi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** Nine tones of a colour: [0] the dark of the place, [5] the colour itself in full light, [8] burnt pale by the sun. */
const DARK = hex('#0f0b1d');
const DUSK = hex('#4a3050');
const PALE = hex('#fff3cf');
const made = new Map<string, RGB[]>();
export function tones(c: string): RGB[] {
  let t = made.get(c);
  if (!t) {
    const b = hex(c);
    // (the dark side of a colour goes through violet, as the dunes' shade does)
    const low = (k: number): RGB => mixc(mixc(DARK, mixc(DUSK, b, 0.5), Math.min(1, k * 1.7)), b, Math.max(0, k * 1.5 - 0.5));
    t = [low(0.04), low(0.2), low(0.38), low(0.58), low(0.79), b, mixc(b, PALE, 0.26), mixc(b, PALE, 0.55), mixc(b, PALE, 0.85)].map((q) => q.map(Math.round) as unknown as RGB);
    made.set(c, t);
  }
  return t;
}
const tone = (c: string, v: number, px: number, py: number): RGB => {
  const r = tones(c);
  const q = clamp(v, 0, 8);
  const i = Math.floor(q);
  const th = 0.5 + (((px & 1) ^ (py & 1)) - 0.5) * 0.18;
  return r[Math.min(8, i + (q - i > th ? 1 : 0))];
};

/** The paint: few colours, strong. */
export const PAINT = { plaster: '#ead2a0', white: '#fff3d6', line: '#5a2c22', lapis: '#3558bc', ochre: '#c04a2c', green: '#2f8a64', gold: '#eeb03c', skin: '#c8703e', fair: '#e2a852', dark: '#6e2f22', hair: '#231a2c' } as const;

// ---------------------------------------------------------------------------------------------------------------------------
// BLOCKS

export type Mat = 'stone' | 'wall' | 'goldwall' | 'gold' | 'mass' | 'jar' | 'bronze' | 'glass' | 'step' | 'frame';
export interface Block {
  mat: Mat;
  planes: { n: V3; o: number }[];
  c: V3;
  r: number;
  /** What stands free on the floor: painted in a picture of its own, with its place among the figures. */
  free?: string;
  hue?: string;
  id: number;
  /** its own way across, for what is painted on it */
  u?: V3;
  /** The one face of it that is painted; its other ones are its cut. */
  face?: 0 | 1;
}
let ids = 0;
const block = (mat: Mat, planes: { n: V3; o: number }[], c: V3, r: number, more: Partial<Block> = {}): Block => ({ mat, planes, c, r, id: ids++, ...more });
export const box = (mat: Mat, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, more: Partial<Block> = {}): Block =>
  block(mat, [
    { n: [1, 0, 0], o: x1 }, { n: [-1, 0, 0], o: -x0 }, { n: [0, 1, 0], o: y1 }, { n: [0, -1, 0], o: -y0 }, { n: [0, 0, 1], o: z1 }, { n: [0, 0, -1], o: -z0 },
  ], [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, more);
const H = Math.SQRT1_2;
/** A block turned to face the eye: `f` toward it, `l` to the picture's right, from (x, y). */
export const facing = (mat: Mat, x: number, y: number, f0: number, f1: number, l0: number, l1: number, z0: number, z1: number, more: Partial<Block> = {}): Block => {
  const F: V3 = [H, H, 0], L: V3 = [H, -H, 0];
  const a = (x + y) * H, b = (x - y) * H;
  const m = (n: V3): V3 => [-n[0], -n[1], -n[2]];
  const cf = (f0 + f1) / 2, cl = (l0 + l1) / 2;
  return block(mat, [{ n: F, o: a + f1 }, { n: m(F), o: -a - f0 }, { n: L, o: b + l1 }, { n: m(L), o: -b - l0 }, { n: [0, 0, 1], o: z1 }, { n: [0, 0, -1], o: -z0 }],
    [x + (cf + cl) * H, y + (cf - cl) * H, (z0 + z1) / 2], Math.hypot(f1 - f0, l1 - l0, z1 - z0) / 2, { u: L, ...more });
};
/** A round thing standing: its radius `r0` at `z0`, `r1` at `z1`. */
export const round = (mat: Mat, x: number, y: number, r0: number, r1: number, z0: number, z1: number, more: Partial<Block> = {}, n = 14): Block => {
  const planes: { n: V3; o: number }[] = [{ n: [0, 0, 1], o: z1 }, { n: [0, 0, -1], o: -z0 }];
  const lean = (r1 - r0) / (z1 - z0);
  const k = Math.hypot(1, lean);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const c = Math.cos(a), s = Math.sin(a);
    planes.push({ n: [c / k, s / k, -lean / k], o: (x * c + y * s + r0 - lean * z0) / k });
  }
  return block(mat, planes, [x, y, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), more);
};
/** A disc `r` wide and thin, its middle at `c`, facing `n`: a mirror. */
export const disc = (mat: Mat, c: V3, n: V3, r: number, half: number, more: Partial<Block> = {}): Block => {
  const l = Math.hypot(...n);
  const N: V3 = [n[0] / l, n[1] / l, n[2] / l];
  const h = Math.hypot(N[0], N[1]);
  const A: V3 = [-N[1] / h, N[0] / h, 0];
  const B: V3 = [N[1] * A[2] - N[2] * A[1], N[2] * A[0] - N[0] * A[2], N[0] * A[1] - N[1] * A[0]];
  const d = (q: V3): number => q[0] * c[0] + q[1] * c[1] + q[2] * c[2];
  const planes = [{ n: N, o: d(N) + half }, { n: [-N[0], -N[1], -N[2]] as V3, o: -d(N) + half }];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const q: V3 = [A[0] * Math.cos(a) + B[0] * Math.sin(a), A[1] * Math.cos(a) + B[1] * Math.sin(a), A[2] * Math.cos(a) + B[2] * Math.sin(a)];
    planes.push({ n: q, o: d(q) + r });
  }
  return block(mat, planes, c, Math.hypot(r, half), more);
};
export const jar = (x: number, y: number, k: number, hue: string): Block[] => {
  const free = `jar${x.toFixed(1)}_${y.toFixed(1)}`;
  return [round('jar', x, y, 0.16 * k, 0.34 * k, 0, 0.42 * k, { free, hue }), round('jar', x, y, 0.34 * k, 0.17 * k, 0.42 * k, 0.72 * k, { free, hue }), round('jar', x, y, 0.13 * k, 0.2 * k, 0.72 * k, 0.86 * k, { free, hue })];
};
/** A mirror on its stand: bronze, tilted to face `n`; `both`: polished on both its sides. */
export const mirror = (name: string, x: number, y: number, z: number, n: V3, r: number, both = false): Block[] => {
  const l = Math.hypot(...n);
  const behind = (d: number): V3 => [x - (n[0] / l) * d, y - (n[1] / l) * d, z - (n[2] / l) * d];
  const back = behind(0.07);
  return [
    round('bronze', x, y, 0.5, 0.42, 0, 0.12, { free: name }), round('bronze', x, y, 0.3, 0.09, 0.12, 0.34, { free: name }), round('bronze', x, y, 0.08, 0.07, 0.34, z - r * 0.9, { free: name }, 8),
    disc('bronze', back, n, r + 0.1, 0.05, { free: name }), disc('glass', [x, y, z], n, r, 0.05, { free: name }),
    ...(both ? [disc('glass', behind(0.14), [-n[0], -n[1], -n[2]], r, 0.05, { free: name })] : []),
  ];
};

// ---------------------------------------------------------------------------------------------------------------------------
// THE ROOMS

export interface Room {
  name: string;
  /** Where in the floor its own (0, 0) is. */
  at: readonly [number, number];
  blocks: Block[];
  /** The beam's pieces, room's own tiles: [from, to]. */
  beam: [V3, V3][];
  /** Places that shine of themselves: [where, how far, how strongly]. */
  glow: [V3, number, number][];
  dim: number;
  gold?: boolean;
  /** Whether (x, y) is floor. */
  floor: (x: number, y: number) => boolean;
  /** The painted figures along its walls: which, the wall ('y': its face looks down and left, 'x': down and right), where along it. */
  walls: { k: FigureKind; wall: 'x' | 'y'; along: number; at: number; gone?: boolean; up?: number }[];
  view: { x: number; y: number; w: number; h: number };
}
export const TALL = 4.5;
const GTALL = 7.3;
const LOW = 0.42;
export const FIG_UP = 0.62;
/** The upper row's ground, in the gold room. */
export const ROW2 = 3.36;
const file = (wall: 'x' | 'y', at: number, from: number, by: number, list: (FigureKind | '-' | '*')[]): Room['walls'] => {
  const out: Room['walls'] = [];
  let a = from;
  for (const k of list) {
    if (k === '-') a += by;
    else if (k === '*') (out.push({ k: 'spear', wall, along: a, at, gone: true }), (a += by));
    else {
      const wide = k === 'ox' ? 1.75 : 1;
      out.push({ k, wall, along: a + ((wide - 1) * by) / 2, at });
      a += by * wide;
    }
  }
  return out;
};

export const CORRIDOR: Room = {
  name: 'corridor',
  at: [40, 40],
  blocks: [
    box('wall', -40, 40, -40, -2.3, 0, TALL, { face: 1 }),
    box('mass', -5.6, 40, 2.8, 8.4, 0, LOW), box('mass', -40, -8.6, 2.8, 8.4, 0, LOW), box('mass', -40, 40, 14.2, 40, 0, LOW),
    // (the next stretch of it, doubling back below: its wall no thicker than leaves this one in sight)
    box('mass', -5.6, 0.1, 8.3, 9.6, 0, LOW), box('wall', 0.1, 40, 8.4, 9.6, 0, TALL, { face: 1 }), box('wall', -40, -8.6, 8.4, 9.6, 0, TALL, { face: 1 }),
    box('frame', 0.1, 1.0, 9.6, 10.1, 0, TALL), box('frame', -9.5, -8.6, 9.6, 10.1, 0, TALL),
    // (two piers standing out from the wall: the corridor's old doorways)
    box('frame', 11.4, 12.6, -2.3, -1.75, 0, TALL), box('frame', -11.6, -10.4, -2.3, -1.75, 0, TALL),
    box('frame', 11.4, 12.6, 2.3, 2.8, 0, LOW + 0.18), box('frame', -11.6, -10.4, 2.3, 2.8, 0, LOW + 0.18),
    ...mirror('mirror', -7.1, -0.9, 1.5, [1, 1, 0.12], 0.62),
    ...jar(6.4, 2.2, 1.1, '#b8623c'), ...jar(7.2, 2.35, 0.85, '#8a4a34'), ...jar(-3.6, 2.3, 0.95, '#b8623c'),
    box('stone', 3.1, 3.7, 1.9, 2.4, 0, 0.32, { free: 'rubble1' }), box('stone', 2.6, 2.95, 2.2, 2.55, 0, 0.2, { free: 'rubble2' }),
  ],
  beam: [[[30, -0.9, 1.5], [-7.1, -0.9, 1.5]], [[-7.1, -0.9, 1.5], [-7.1, 16, 1.5]]],
  glow: [[[-6.6, -0.4, 1.5], 1.7, 3]],
  dim: 1.45,
  floor: (x, y) => (y > -2.3 && y < 2.8) || (y > 9.6 && y < 14.2) || (x > -8.6 && x < -5.6 && y > 0 && y < 12),
  walls: [
    ...file('y', -2.3, -9.7, 1.24, ['bearer', 'dancer', 'dancer', 'bearer', 'ox', 'bearer', 'spear', '*', 'spear', 'spear', '*', 'spear', 'dancer', 'ox', 'bearer', 'bearer']),
    ...file('y', -2.3, 13.3, 1.24, ['dancer', 'bearer', 'spear', 'spear', 'spear', 'ox']), ...file('y', -2.3, -16.6, 1.24, ['spear', 'spear', 'bearer', 'dancer']),
    ...file('y', 9.6, 1.8, 1.24, ['ox', 'bearer', 'dancer', 'dancer', 'bearer', 'spear', 'spear', 'spear']), ...file('y', 9.6, -15.2, 1.24, ['bearer', 'spear', 'spear', 'ox']),
  ],
  view: { x: -832, y: -512, w: 1664, h: 1024 },
};

export const MIRRORS: Room = {
  name: 'mirror',
  at: [90, 40],
  blocks: [
    box('wall', -30, 6.4, -30, -5.4, 0, TALL, { face: 1 }), box('wall', -30, -6.2, -30, 5.6, 0, TALL, { face: 0 }),
    box('mass', -30, 1.6, 5.6, 30, 0, LOW), box('mass', 4.4, 30, 5.6, 30, 0, LOW), box('mass', 6.4, 30, -30, 30, 0, LOW),
    box('frame', -6.2, -5.7, -5.4, -4.9, 0, TALL), box('frame', 5.4, 6.4, -5.4, -4.9, 0, TALL), box('frame', -6.2, -5.7, 4.6, 5.6, 0, TALL),
    // (the way on: a dark door in the far wall)
    ...mirror('mirror', 3.0, -2.4, 1.75, [-0.1, 0.82, 0.74], 0.95),
    ...jar(-5.2, -3.6, 1.2, '#2f8a64'), ...jar(-5.1, -2.5, 0.95, '#b8623c'), ...jar(-4.3, -4.3, 0.9, '#b8623c'), ...jar(5.4, 4.6, 1.1, '#b8623c'), ...jar(4.9, 3.9, 0.8, '#3558bc'),
  ],
  beam: [[[2.7, -2.7, 12], [3.0, -2.4, 1.75]], [[3.0, -2.4, 1.75], [3.0, 27, 1.4]]],
  glow: [[[3.0, -1.9, 1.95], 2.6, 4.6], [[2.7, -2.7, 5], 2.4, 2]],
  dim: 1.4,
  floor: (x, y) => x > -6.2 && x < 6.4 && y > -5.4 && y < 5.6,
  walls: [
    ...file('y', -5.4, -4.6, 1.24, ['dancer', 'bearer', 'spear', 'spear', 'ox', 'bearer', 'dancer']),
    ...file('x', -6.2, -4.0, 1.24, ['bearer', 'dancer', 'ox', 'spear', 'spear', 'bearer']),
  ],
  view: { x: -832, y: -512, w: 1664, h: 1024 },
};

/** Where his throne stands in the gold room (its own 0, 0), and how high. */
export const DAIS = 0.765;
export const APSE = -5.2;
export const GOLDROOM: Room = {
  name: 'gold',
  at: [140, 40],
  gold: true,
  blocks: [
    block('goldwall', [{ n: [H, H, 0], o: APSE * H }, { n: [H, -H, 0], o: 8 * H }, { n: [-H, H, 0], o: 8 * H }, { n: [0, 0, 1], o: GTALL }, { n: [0, 0, -1], o: 0 }], [0, 0, 0], 99, { u: [H, -H, 0] }),
    box('goldwall', -30, -6.2, -30, 9.2, 0, GTALL, { face: 0 }), box('goldwall', -30, 9.2, -30, -6.2, 0, GTALL, { face: 1 }),
    box('mass', 9.2, 30, -30, 30, 0, LOW), box('mass', -30, 30, 9.2, 30, 0, LOW),
    facing('step', 0, 0, -5, 1.86, -2.5, 2.5, 0, 0.255), facing('step', 0, 0, -4, 1.52, -2.1, 2.1, 0.255, 0.51), facing('step', 0, 0, -4, 1.18, -1.7, 1.7, 0.51, DAIS),
    // (the throne: his seat, its back and arms; he sits in it, so it is behind him)
    facing('gold', 0, 0, -0.62, 0.3, -0.62, 0.62, DAIS, DAIS + 0.86), facing('gold', 0, 0, -0.85, -0.5, -0.8, 0.8, DAIS, DAIS + 2.5),
    facing('gold', 0, 0, -0.5, 0.42, -0.92, -0.62, DAIS, DAIS + 1.22), facing('gold', 0, 0, -0.5, 0.42, 0.62, 0.92, DAIS, DAIS + 1.22),
    // (columns where the walls turn)
    round('gold', -5.7, 0.6, 0.52, 0.44, 0.3, GTALL), round('gold', 0.6, -5.7, 0.52, 0.44, 0.3, GTALL), round('gold', -5.7, 0.6, 0.72, 0.6, 0, 0.3), round('gold', 0.6, -5.7, 0.72, 0.6, 0, 0.3),
    ...jar(-5.0, 4.2, 1.2, '#eeb03c'), ...jar(-4.9, 5.3, 0.9, '#3558bc'), ...jar(4.2, -5.0, 1.2, '#eeb03c'), ...jar(5.3, -4.9, 0.9, '#3558bc'), ...jar(-5.2, 8.2, 1.1, '#eeb03c'), ...jar(8.2, -5.2, 1.1, '#eeb03c'),
  ],
  // (from the way in, over the near wall, straight to the disc on his head)
  beam: [[[2.2, 16.5, 7.4], [0.25, 0.25, 5.36]]],
  glow: [[[0.7, 0.7, 5.3], 3.6, 4.2], [[2.2, 2.2, 2.8], 2.8, 2.2]],
  dim: 1.45,
  floor: (x, y) => x > -6.2 && y > -6.2 && x < 9.2 && y < 9.2 && x + y > APSE && !((x + y) * H < 1.86 && Math.abs(x - y) * H < 2.5),
  // (nor behind his throne: it would hide whoever stood there)
  walls: (['x', 'y'] as const).flatMap((w) => [
    ...file(w, -6.2, 2.4, 1.24, ['bearer', 'dancer', 'bearer', 'spear', 'spear']),
    ...file(w, -6.2, 2.4, 1.24, ['dancer', 'ox', 'bearer', 'dancer']).map((f) => ({ ...f, up: ROW2 })),
  ]),
  view: { x: -880, y: -400, w: 1760, h: 1024 },
};
export const ROOMS = [CORRIDOR, MIRRORS, GOLDROOM] as const;

// ---------------------------------------------------------------------------------------------------------------------------
// SIGHT AND LIGHT

export interface Met { b: Block | null; x: number; y: number; z: number; n: V3; pl: number }
/** What the line of sight whose floor point is (X, Y) meets first. */
export function meet(X: number, Y: number, list: readonly Block[]): Met {
  let best = 0;
  let who: Block | null = null;
  let pl = -1;
  for (const b of list) {
    let hi = 9, lo = best;
    let at = -1;
    for (let i = 0; i < b.planes.length; i++) {
      const { n, o } = b.planes[i];
      const k = (n[0] + n[1]) * SIGHT + n[2];
      const c = o - n[0] * X - n[1] * Y;
      if (k > 1e-9) { const z = c / k; if (z < hi) (hi = z), (at = i); }
      else if (k < -1e-9) { const z = c / k; if (z > lo) lo = z; }
      else if (c < 0) { hi = -1; break; }
      if (hi <= lo) break;
    }
    if (hi > lo && hi > best && at >= 0) (best = hi), (who = b), (pl = at);
  }
  return { b: who, x: X + best * SIGHT, y: Y + best * SIGHT, z: best, n: who ? who.planes[pl].n : [0, 0, 1], pl };
}
/** Whether anything stands between `p` and `q`. */
function hid(p: V3, q: V3, list: readonly Block[]): boolean {
  const d: V3 = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
  for (const b of list) {
    if (b.mat === 'glass' || b.mat === 'mass') continue;
    let t0 = 0.004, t1 = 0.985;
    for (const { n, o } of b.planes) {
      const k = n[0] * d[0] + n[1] * d[1] + n[2] * d[2];
      const c = o - n[0] * p[0] - n[1] * p[1] - n[2] * p[2];
      if (k > 1e-9) t1 = Math.min(t1, c / k);
      else if (k < -1e-9) t0 = Math.max(t0, c / k);
      else if (c < 0) { t1 = -1; }
      if (t1 <= t0) break;
    }
    if (t1 > t0) return true;
  }
  return false;
}
/** How much light falls on `p`, whose skin faces `n`: tones over the dark. */
export function lightAt(R: Room, p: V3, n: V3): number {
  let v = R.dim + 0.55 * Math.max(0, n[1]) - 0.35 * Math.max(0, n[0]) + 0.35 * Math.max(0, n[2]);
  const q: V3 = [p[0] + n[0] * 0.02, p[1] + n[1] * 0.02, p[2] + n[2] * 0.02];
  for (const [a, b] of R.beam) {
    const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const L2 = d[0] ** 2 + d[1] ** 2 + d[2] ** 2;
    let sum = 0;
    const t0 = clamp(((q[0] - a[0]) * d[0] + (q[1] - a[1]) * d[1] + (q[2] - a[2]) * d[2]) / L2, 0.004, 0.996);
    for (const off of [0, -1.3, 1.3]) {
      const t = clamp(t0 + off / Math.sqrt(L2), 0.004, 0.996);
      const s: V3 = [a[0] + d[0] * t, a[1] + d[1] * t, a[2] + d[2] * t];
      const w: V3 = [s[0] - q[0], s[1] - q[1], s[2] - q[2]];
      const l = Math.hypot(...w) || 1;
      const face = Math.max(0, (w[0] * n[0] + w[1] * n[1] + w[2] * n[2]) / l);
      const g = (0.25 + 0.75 * face) / (1 + (l / 1.35) ** 2);
      if (face > 0 && g > 0.02 && !hid(q, s, R.blocks)) sum += g;
    }
    v += Math.min(4.6, sum * 1.55);
  }
  for (const [s, far, k] of R.glow) {
    const w: V3 = [s[0] - q[0], s[1] - q[1], s[2] - q[2]];
    const l = Math.hypot(...w) || 1;
    const face = (w[0] * n[0] + w[1] * n[1] + w[2] * n[2]) / l;
    const g = (k * Math.max(0, 0.2 + 0.8 * face)) / (1 + (l / far) ** 2);
    if (face > 0 && g > 0.05 && !hid(q, s, R.blocks)) v += g;
  }
  return v;
}

// ---------------------------------------------------------------------------------------------------------------------------
// WHAT IT IS MADE OF

export type Paint = readonly [string, number];
/** Stone laid in courses: which stone, and whether (a, z) is a joint. */
export function courses(a: number, z: number, high: number, long: number, seed: number): { joint: boolean; edge: boolean; k: number } {
  const row = Math.floor(z / high);
  const off = rnd(row, 1, seed);
  const q = a / long + off;
  const i = Math.floor(q);
  const ja = (q - i) * long * 32, jz = (z / high - row) * high * ZPX;
  return { joint: jz < 1.1 || ja < 1.1, edge: jz > high * ZPX - 1.6 || (ja >= 1.1 && ja < 2.2), k: rnd(row, i, seed + 1) - 0.5 };
}
/** The painted wall behind the procession, `a` along it and `z` up it. */
export function mural(a: number, z: number, high: number): Paint {
  const P = PAINT;
  const px = a * 32;
  const zp = z * ZPX;
  const cr = Math.abs(vn(a * 1.1, z * 1.1, 61) + 0.25 * vn(a * 6, z * 6, 62) - 0.62) < 0.012 && vn(a * 0.6, z * 0.6, 63) > 0.5;
  // (a flake of the plaster gone, the stone under it)
  const flake = vn(a * 0.9 + 9, z * 1.3, 64) + 0.3 * vn(a * 5, z * 5, 65);
  if (flake > 1.12) { const c = courses(a, z, 0.62, 1.5, 66); return ['#a88358', (c.joint ? -1.6 : c.k * 0.5) - 0.2]; }
  if (flake > 1.09) return [P.line, -0.6];
  const wear = 0.22 * (vn(a * 2.2, z * 2.2, 67) - 0.5) - (cr ? 1.4 : 0);
  // the foot: tall panels, red and blue by turns, between white lines
  if (z < 0.5) {
    if (zp > 17.4) return [P.white, wear];
    if (zp > 15.8) return [P.line, wear];
    const q = ((px % 24) + 24) % 24;
    if (q < 2) return [P.white, wear];
    return [Math.floor(px / 24) % 2 ? P.ochre : P.lapis, wear - 0.3];
  }
  if (z < 0.56) return [P.line, wear];
  // the ground they walk on
  if (z < FIG_UP) return [P.gold, wear];
  const top = high - 1.02;
  if (z > top) {
    const t = (z - top) * ZPX;
    if (t < 1.6) return [P.line, wear];
    if (t < 4.6) return [P.gold, wear];
    if (t < 6) return [P.line, wear];
    // (a row of red suns on blue, held in open hands of green)
    if (t < 25) {
      const q = ((px % 26) + 26) % 26 - 13;
      const r = Math.hypot(q, (t - 16) * 0.86);
      if (r < 5.2) return [P.ochre, wear + 0.3];
      if (r < 6.7) return [P.gold, wear];
      if (t < 12 && Math.abs(Math.abs(q) - 7.5) < 2 + (12 - t) * 0.3) return [P.green, wear];
      return [P.lapis, wear - 0.3];
    }
    if (t < 26.6) return [P.line, wear];
    if (t < 30) return [P.white, wear];
    const c = courses(a, z, 0.4, 1.6, 68);
    return ['#b08a5c', c.joint ? -1.5 : c.k * 0.5];
  }
  return [P.plaster, wear + 0.1];
}
export function goldwall(a: number, z: number, throne: boolean): Paint {
  const zp = z * ZPX;
  const m = mural(a, z, 7.2);
  if (z < 0.62) return m;
  if (z > 6.18) return m;
  // HIS OWN PANEL, over the throne: plaster, and the sun behind his head
  if (throne && Math.abs(a) < 3.5) {
    const e = (3.5 - Math.abs(a)) * 32;
    if (e < 2) return [PAINT.line, 0];
    if (e < 6) return [PAINT.lapis, 0];
    if (e < 8) return [PAINT.white, 0];
    if (e < 9.4) return [PAINT.line, 0];
    const r = Math.hypot(a * 32, (z - 4.35) * ZPX);
    const ray = Math.abs(((Math.atan2(a * 32, (z - 4.35) * ZPX) / Math.PI) * 16 + 64) % 2 - 1);
    if (r < 62) return [PAINT.ochre, 0.1];
    if (r < 64) return [PAINT.line, 0];
    if (r < 69) return [PAINT.gold, 0.2];
    if (r < 70.4) return [PAINT.line, 0];
    if (r > 76 && ray > 0.62) return ['#d9a860', 0];
    return [PAINT.plaster, 0.1];
  }
  if (!throne && z > ROW2 - 0.1 && z < ROW2) return [z > ROW2 - 0.045 ? PAINT.white : PAINT.lapis, 0];
  // sheets of beaten gold, pinned at their corners, each dented its own way
  const w = 1.6, h = 1.25;
  const i = Math.floor(a / w), j = Math.floor(z / h);
  const u = (a / w - i) * w * 32, v = (z / h - j) * h * ZPX;
  if (u < 1.1 || v < 1.1) return ['#8a4a22', -0.8];
  if (u < 2.2 || v > h * ZPX - 1.4) return ['#f4bc4a', 0.8];
  const pin = Math.min(Math.hypot(u - 5, v - 5), Math.hypot(u - w * 32 + 4, v - 5), Math.hypot(u - 5, v - h * ZPX + 5), Math.hypot(u - w * 32 + 4, v - h * ZPX + 5));
  if (pin < 1.5) return ['#8a4a22', -0.3];
  const dent = vn(a * 3.1 + zp * 0.01, z * 2.2, 71) - 0.5 + 0.5 * (vn(a * 8, z * 6, 72) - 0.5);
  return ['#dc9a34', dent * 0.8 + (rnd(i, j, 73) - 0.5) * 0.7];
}
function mass(R: Room, x: number, y: number, z: number): Paint {
  // THE PYRAMID ITSELF, in its cut: great blocks, falling into the dark away from the room
  let far = 0;
  for (; far < 8 && !near(R, x, y, far + 0.25); far += 0.25);
  const w = 1.9, d = 1.25;
  const row = Math.floor(y / d);
  const q = x / w + rnd(row, 2, 81);
  const i = Math.floor(q);
  const j = Math.min((q - i) * w, (y / d - row) * d) * 32;
  const k = rnd(row, i, 82) - 0.5;
  const edge = z < 1 && far < 0.26 ? 0.9 : 0;
  return ['#7c6058', 1.75 - far * 0.2 + edge + (j < 1.3 ? -0.8 : k * 0.4) + 0.4 * (vn(x * 2, y * 2, 83) - 0.5)];
}
function near(R: Room, x: number, y: number, r: number): boolean {
  for (let a = 0; a < 8; a++) if (R.floor(x + Math.cos((a * Math.PI) / 4) * r, y + Math.sin((a * Math.PI) / 4) * r)) return true;
  return false;
}

export interface Seen { c: RGB; free?: string; d: number; z: number }
/** The colour at picture dot (px, py) of room R (from its own (0, 0)); `free`: with what stands free on its floor, else the room without it. */
export function roomAt(R: Room, px: number, py: number, free: boolean, only?: string): Seen | null {
  const a = (px + 0.5) / 32, b = (py + 0.5) / 16;
  const X = (a + b) / 2, Y = (b - a) / 2;
  const list = free ? R.blocks.filter((q) => q.free && (!only || q.free === only)) : fixed(R);
  const m = meet(X, Y, list);
  if (free && !m.b) return null;
  const c = colour(R, m, px, py);
  // (a line of ink where one thing's edge stands before another, as every figure has)
  return { c, free: m.b?.free, d: m.x + m.y, z: m.z };
}
const kept = new Map<string, Block[]>();
function fixed(R: Room): Block[] {
  let l = kept.get(R.name);
  if (!l) kept.set(R.name, (l = R.blocks.filter((q) => !q.free)));
  return l;
}
function colour(R: Room, m: Met, px: number, py: number, deep = 0): RGB {
  const { x, y, z, n } = m;
  const p: V3 = [x, y, z];
  if (m.b && (m.b.mat === 'mass' || ((m.b.mat === 'wall' || m.b.mat === 'goldwall') && n[2] > 0.9))) {
    if (m.b.mat === 'mass' && n[2] < 0.5) return tone('#8a6a58', 1.6 + 0.3 * n[1], px, py);
    const [c, v] = mass(R, x, y, z);
    return tone(c, v - (z > 1 ? 0.5 : 0), px, py);
  }
  if (!m.b) return floorAt(R, x, y, px, py, deep);
  if (m.b.mat === 'glass') {
    // the mirror, the sun in it: white in the middle, its rim gold
    const r = Math.hypot(x - m.b.c[0], y - m.b.c[1], z - m.b.c[2]) / m.b.r;
    return n[2] < 0 || m.pl > 1 ? tone('#eeb03c', 6, px, py) : r < 0.62 ? [255, 253, 240] : r < 0.8 ? [255, 243, 200] : [255, 218, 128];
  }
  if (m.b.face !== undefined && Math.abs(n[m.b.face]) < 0.5) return tone('#7c6058', 1.5 - z * 0.2 + (courses(x + y, z, 0.6, 1.4, 94).joint ? -0.7 : 0), px, py);
  const v = lightAt(R, p, n);
  const along = m.b.u ? (x * m.b.u[0] + y * m.b.u[1]) * Math.SQRT2 : Math.abs(n[1]) > 0.5 ? x : -y;
  // (the shade in a corner and at a foot)
  const foot = -0.9 * step(0.35, 0, z) * (n[2] < 0.5 ? 1 : 0);
  // (the wall goes up into the dark)
  const up = R.gold ? step(4.6, 7.3, z) * 1.3 : step(3.2, 4.6, z) * 1.6;
  switch (m.b.mat) {
    case 'wall': { const [c, k] = mural(along, z, TALL); return tone(c, v + k + foot - up, px, py); }
    case 'goldwall': { const [c, k] = goldwall(along, z, !!m.b.u); return tone(c, v + k + foot - up, px, py); }
    case 'frame': {
      if (n[2] > 0.5) return tone('#a88358', 2.4, px, py);
      const e = Math.abs(n[1]) > 0.5 ? x : y;
      const c = courses(e, z, 0.75, 9, 91);
      const bars = Math.floor((z + 0.1) / 0.75) % 3;
      if (c.joint) return tone(PAINT.line, v - 1, px, py);
      return tone(bars === 0 ? PAINT.ochre : bars === 1 ? '#c8a26a' : PAINT.lapis, v + c.k * 0.4 + foot - up, px, py);
    }
    case 'step': {
      if (n[2] > 0.5) { const c = courses(along, (x + y) * H, 0.5, 1.1, 92); return tone('#dc9a34', v + 0.3 + (c.joint ? -1.3 : c.k * 0.5), px, py); }
      const q = ((along * 32) % 22 + 22) % 22;
      return tone(q < 2 ? '#f4bc4a' : Math.floor((along * 32) / 22) % 2 ? PAINT.lapis : PAINT.ochre, v - 0.2, px, py);
    }
    case 'gold': {
      const st = m.b.u ? 0 : Math.sin(Math.atan2(y - m.b.c[1], x - m.b.c[0]) * 9);
      const band = Math.floor(z / 0.34);
      const paint = !m.b.u && band % 4 === 1 ? PAINT.lapis : !m.b.u && band % 8 === 3 ? PAINT.ochre : '#eeb03c';
      const e = m.b.u && n[2] < 0.5 ? (Math.abs(((along * 32) % 13 + 13) % 13 - 6.5) < 1 || (z * ZPX) % 11 < 1.4 ? -1.2 : 0) : 0;
      return tone(paint, v + st * 0.8 + e - up, px, py);
    }
    case 'jar': {
      const zz = z / (m.b.r * 2.2);
      const lit = 0.9 * (n[1] - n[0] * 0.8);
      const k = Math.floor(z * 11);
      return tone(k % 5 === 1 ? PAINT.white : k % 5 === 3 ? PAINT.line : m.b.hue!, v + 0.7 + lit + 0.2 * zz, px, py);
    }
    case 'bronze': return tone('#c88034', v + 0.6 + 1.4 * (n[1] - n[0]) * 0.6 + (n[2] > 0.6 ? 0.8 : 0), px, py);
    default: { const c = courses(along, z, 0.5, 0.8, 93); return tone('#b08a5c', v + (n[2] > 0.5 ? 0.6 : 0) + c.k * 0.4, px, py); }
  }
}
/** WHAT A BLOCK IS MADE OF where it was met, as numbers: its colour, and how much lighter or darker than its light says. (art/pyramid_floor.ts) */
export function stuff(m: Met): Paint {
  const { x, y, z, n } = m;
  const b = m.b!;
  const along = b.u ? (x * b.u[0] + y * b.u[1]) * Math.SQRT2 : Math.abs(n[1]) > 0.5 ? x : -y;
  switch (b.mat) {
    case 'goldwall': return goldwall(along, z, !!b.u);
    case 'wall': return mural(along, z, TALL);
    case 'frame': {
      const c = courses(Math.abs(n[1]) > 0.5 ? x : y, z, 0.75, 9, 91);
      if (n[2] > 0.5) return ['#a88358', -0.4];
      const k = Math.floor((z + 0.1) / 0.75) % 3;
      return c.joint ? [PAINT.line, -1] : [k === 0 ? PAINT.ochre : k === 1 ? '#c8a26a' : PAINT.lapis, c.k * 0.4];
    }
    case 'step': {
      if (n[2] > 0.5) { const c = courses(along, (x + y) * H, 0.5, 1.1, 92); return ['#dc9a34', 0.3 + (c.joint ? -1.3 : c.k * 0.5)]; }
      const q = ((along * 32) % 22 + 22) % 22;
      return [q < 2 ? '#f4bc4a' : Math.floor((along * 32) / 22) % 2 ? PAINT.lapis : PAINT.ochre, -0.2];
    }
    case 'gold': {
      const st = b.u ? 0 : Math.sin(Math.atan2(y - b.c[1], x - b.c[0]) * 9);
      const band = Math.floor(z / 0.34);
      const e = b.u && n[2] < 0.5 ? (Math.abs(((along * 32) % 13 + 13) % 13 - 6.5) < 1 || (z * ZPX) % 11 < 1.4 ? -1.2 : 0) : 0;
      return [!b.u && band % 4 === 1 ? PAINT.lapis : !b.u && band % 8 === 3 ? PAINT.ochre : PAINT.gold, st * 0.8 + e];
    }
    default: { const c = courses(along, z, 0.5, 0.8, 93); return ['#b08a5c', (n[2] > 0.5 ? 0.6 : 0) + (c.joint ? -1.2 : c.k * 0.4)]; }
  }
}
function floorAt(R: Room, x: number, y: number, px: number, py: number, deep: number): RGB {
  const v = lightAt(R, [x, y, 0], [0, 0, 1]);
  // (what stands on it keeps the light off its foot)
  let near_ = 0;
  for (const b of R.blocks) if (b.free) near_ = Math.max(near_, step(b.r * 0.9 + 0.15, 0.1, Math.hypot(x - b.c[0], y - b.c[1])) * (b.c[2] < 0.6 ? 1 : 0));
  if (R.gold) {
    // POLISHED: dark blue stone, a net of gold laid in it, a sun of gold rings before his throne; the walls stand in it upside down
    const w = 1.55;
    const fx = Math.abs(x / w - Math.round(x / w)) * w * 32, fy = Math.abs(y / w - Math.round(y / w)) * w * 32;
    const r = Math.hypot(x - 3.1, y - 3.1);
    const ray = Math.abs(((Math.atan2(y - 3.1, x - 3.1) / Math.PI) * 12 + 48) % 2 - 1);
    const ring = Math.abs(r - 2.5) < 0.07 || Math.abs(r - 2.3) < 0.03 || Math.abs(r - 1.1) < 0.06;
    const inlay = r < 2.6 ? ring || r < 0.75 || (r > 1.2 && r < 1.2 + 1.0 * ray && ray > 0.35) : Math.min(fx, fy) < 1.15;
    if (inlay) return tone('#eeb03c', v + 0.2 - near_ + 0.5 * (vn(x * 5, y * 5, 95) - 0.5), px, py);
    const base = tone((Math.floor(x / w + 0.5) + Math.floor(y / w + 0.5)) & 1 ? '#3a3f8c' : '#2e2f70', v - 0.5 - near_ + 0.3 * (vn(x * 3, y * 3, 96) - 0.5), px, py);
    if (deep) return base;
    const q = mirrored(R, x, y);
    if (!q) return base;
    const c = colour(R, q, px, py, 1);
    return mixc(base, c, 0.3 * step(5, 0, q.z) + 0.05).map(Math.round) as unknown as RGB;
  }
  const wall = R.floor(x, y - 0.9) ? (R.floor(x - 0.9, y) ? 0 : 1) : 1;
  // SLABS, worn; sand blown in, thick along the walls, thin where feet go
  const w = 1.5, d = 1.1;
  const row = Math.floor(y / d);
  const q = x / w + rnd(row, 4, 101);
  const i = Math.floor(q);
  const jx = (q - i) * w * 32, jy = (y / d - row) * d * 32;
  const sand = vn(x * 0.7, y * 0.9, 102) + 0.35 * vn(x * 2.6, y * 2.6, 103) + 0.3 * wall;
  const crack = Math.abs(vn(x * 1.4, y * 1.4, 104) + 0.2 * vn(x * 6, y * 6, 105) - 0.6) < 0.012;
  if (sand > 1.0) return tone('#d6a765', v + 0.35 - near_ + (rnd(px, py, 106) > 0.96 ? 0.8 : 0) + 0.5 * (vn(x * 2 + y, y * 5, 107) - 0.5), px, py);
  if (sand > 0.97) return tone('#d6a765', v - 0.5 - near_, px, py);
  if (jx < 1.3 || jy < 1.3) return tone('#7a5a48', v - 1.2, px, py);
  if (jx < 2.6 || jy < 2.6) return tone('#b8906a', v + 0.5 - near_, px, py);
  return tone('#a27c5c', v - near_ + (rnd(row, i, 108) - 0.5) * 0.9 - (crack ? 1.2 : 0) + 0.35 * (vn(x * 4, y * 4, 109) - 0.5) + (rnd(px, py, 110) > 0.985 ? 0.7 : 0), px, py);
}
/** What the polished floor shows at (x, y): the wall met going up and away from the eye. */
function mirrored(R: Room, x: number, y: number): Met | null {
  let best = 9;
  let out: Met | null = null;
  for (const b of fixed(R)) {
    let t0 = 0.001, t1 = 9, at = -1;
    for (let i = 0; i < b.planes.length; i++) {
      const { n, o } = b.planes[i];
      const k = -(n[0] + n[1]) * SIGHT + n[2];
      const c = o - n[0] * x - n[1] * y;
      if (k > 1e-9) t1 = Math.min(t1, c / k);
      else if (k < -1e-9) { if (c / k > t0) (t0 = c / k), (at = i); }
      else if (c < 0) t1 = -1;
      if (t1 <= t0) break;
    }
    if (t1 > t0 && at >= 0 && t0 < best) (best = t0), (out = { b, x: x - t0 * SIGHT, y: y - t0 * SIGHT, z: t0, n: b.planes[at].n, pl: at });
  }
  return out;
}
/** How a painted figure on a wall is lit: what its colours are multiplied by. */
export function figureLight(R: Room, wall: 'x' | 'y', along: number, at: number, up = FIG_UP): RGB {
  let v = 0;
  for (const z of [up + 0.3, up + 1.1, up + 1.9]) v += lightAt(R, wall === 'y' ? [along, at + 0.01, z] : [at + 0.01, along, z], wall === 'y' ? [0, 1, 0] : [1, 0, 0]) / 3;
  const r = tones(PAINT.plaster);
  const q = clamp(v, 0, 7.99);
  const c = mixc(r[Math.floor(q)], r[Math.floor(q) + 1], q % 1);
  return [c[0] / r[5][0], c[1] / r[5][1], c[2] / r[5][2]];
}

// ---------------------------------------------------------------------------------------------------------------------------
// THE PROCESSION: flat, bright, a red-brown line round every colour. All walk to the picture's left.

export type FigureKind = 'bearer' | 'dancer' | 'spear' | 'ox' | 'bow' | 'bow2' | 'harp' | 'boat' | 'hunter' | 'fowler';
export const FIGURES: readonly FigureKind[] = ['bearer', 'dancer', 'spear', 'ox'];
/** Its canvas: the ground at `foot`, its middle at `mid`. */
export const FIG = { w: 84, h: 128, mid: 42, foot: 120 } as const;
export type Flat = Map<number, string>;
type P2 = readonly [number, number];
const PAINT_W = FIG.w, PAINT_FOOT = FIG.foot, PAINT_MID = FIG.mid;
class Brush {
  readonly d: Flat = new Map();
  /** What is drawn is grown about this point of it, by so much. */
  about: readonly [number, number, number] = [0, 0, 1];
  private g(p: P2): P2 {
    const [x, y, k] = this.about;
    return [x + (p[0] - x) * k, y + (p[1] - y) * k];
  }
  private lay(inside: (x: number, y: number) => boolean, c: string, x0: number, y0: number, x1: number, y1: number, line: string | null): void {
    const on = new Set<number>();
    for (let y = Math.floor(y0) - 1; y <= y1 + 1; y++) for (let x = Math.floor(x0) - 1; x <= x1 + 1; x++) if (x >= 0 && y >= 0 && x < FIG.w && y < FIG.h && inside(x + 0.5, y + 0.5)) on.add(y * FIG.w + x);
    for (const q of on) {
      const e = line && (!on.has(q - 1) || !on.has(q + 1) || !on.has(q - FIG.w) || !on.has(q + FIG.w));
      this.d.set(q, e ? line : c);
    }
  }
  poly(pts: readonly P2[], c: string, line: string | null = PAINT.line): void {
    const p = pts.map((q) => this.g(q)).map(([x, y]) => [FIG.mid + x, FIG.foot - y] as const);
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    this.lay((x, y) => {
      let k = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) k = !k;
      return k;
    }, c, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), line);
  }
  limb(pts: readonly P2[], w0: number, w1: number, c: string, line: string | null = PAINT.line): void {
    const p = pts.map((q) => this.g(q)).map(([x, y]) => [FIG.mid + x, FIG.foot - y] as const);
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    this.lay((x, y) => {
      for (let i = 0; i + 1 < p.length; i++) {
        const [ax, ay] = p[i], [bx, by] = p[i + 1];
        const t = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1));
        if (Math.hypot(x - ax - (bx - ax) * t, y - ay - (by - ay) * t) < (w0 + ((w1 - w0) * (i + t)) / (p.length - 1)) / 2) return true;
      }
      return false;
    }, c, Math.min(...xs) - w0, Math.min(...ys) - w0, Math.max(...xs) + w0, Math.max(...ys) + w0, line);
  }
  oval(x: number, y: number, rx: number, ry: number, c: string, line: string | null = PAINT.line): void {
    [x, y] = this.g([x, y]);
    rx *= this.about[2];
    ry *= this.about[2];
    const cx = FIG.mid + x, cy = FIG.foot - y;
    this.lay((a, b) => ((a - cx) / rx) ** 2 + ((b - cy) / ry) ** 2 < 1, c, cx - rx, cy - ry, cx + rx, cy + ry, line);
  }
  /** A face laid down dot for dot, its lower left at (x, y); a dark line round what of it is skin or hair. */
  map(x: number, y: number, rows: readonly string[], skin: string, band: string, iris: string): void {
    const shade = skin === PAINT.fair ? '#b97a34' : '#96482a';
    const lip = skin === PAINT.fair ? '#b4502f' : '#8a3324';
    const of: Record<string, string> = { H: PAINT.hair, B: band, S: skin, D: shade, E: shade, K: '#21121c', W: '#fbeecb', I: iris, R: lip };
    const at = (i: number, j: number): string => rows[j]?.[i] ?? '.';
    const put = (i: number, j: number, c: string): void => void this.d.set((PAINT_FOOT - Math.round(y) - rows.length + 1 + j) * PAINT_W + PAINT_MID + Math.round(x) + i, c);
    const wide = Math.max(...rows.map((q) => q.length));
    for (let j = -1; j < rows.length; j++) for (let i = -1; i <= wide; i++) {
      const c = at(i, j);
      if (c !== '.') put(i, j, of[c]);
      else if ([at(i - 1, j), at(i + 1, j), at(i, j - 1), at(i, j + 1)].some((q) => q !== '.')) put(i, j, PAINT.line);
    }
  }
  dot(x: number, y: number, c: string, w = 1, h = 1): void {
    [x, y] = this.g([x, y]).map(Math.round) as unknown as [number, number];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.d.set((FIG.foot - y + j) * FIG.w + FIG.mid + x + i, c);
  }
}
const C = PAINT;
const legs = (b: Brush, skin: string, wide = 8): void => {
  b.limb([[2, 42], [7, 22], [wide + 3, 4]], 7, 4, skin);
  b.poly([[wide + 6, 5], [wide + 6, 0], [wide - 6, 0], [wide - 1, 5]], skin);
  b.limb([[-1, 42], [-6, 23], [-wide, 4]], 8, 4.6, skin);
  b.poly([[-wide + 3, 6], [-wide + 3, 0], [-wide - 11, 0], [-wide - 4, 5]], skin);
};
const chest = (b: Brush, skin: string): void => b.poly([[-12, 68], [12, 68], [6, 47], [-5, 47]], skin);
const collar = (b: Brush, c1: string, c2: string): void => {
  b.poly([[-9, 69], [9, 69], [5, 60], [-4, 60]], c1);
  b.poly([[-6, 69], [6, 69], [3, 64], [-3, 64]], c2, null);
};
/** A FIGURE without its head (`headAt` says where that goes). */
export function figure(kind: FigureKind): Flat {
  const b = new Brush();
  if (kind === 'spear') {
    b.limb([[17, 14], [17, 98]], 2.6, 2.6, '#8a5a2c');
    b.poly([[13, 96], [17, 112], [21, 96]], C.gold);
    legs(b, C.skin, 9);
    b.limb([[10, 65], [19, 55], [15, 66]], 5.4, 4, C.skin);
    chest(b, C.skin);
    b.poly([[-7, 50], [8, 50], [12, 27], [-9, 30]], C.white);
    b.poly([[-7, 51], [8, 51], [8, 46], [-6, 46]], C.ochre);
    b.poly([[-3, 46], [3, 46], [1, 25], [-5, 27]], C.lapis);
    collar(b, C.lapis, C.gold);
    b.limb([[-10, 64], [-15, 52], [-19, 50]], 5.4, 4, C.skin);
    // his shield: tall, round at the top, an ox's hide on it
    b.poly([[-29, 22], [-12, 22], [-12, 58], [-14, 65], [-18, 69], [-23, 69], [-27, 65], [-29, 58]], C.ochre);
    b.poly([[-26, 25], [-15, 25], [-15, 57], [-18, 64], [-23, 64], [-26, 57]], C.white);
    // (one round boss and no other mark: two of them read as a figure 2)
    b.oval(-20.5, 45, 5, 6.5, C.ochre);
  } else if (kind === 'bearer') {
    legs(b, C.skin, 8);
    chest(b, C.skin);
    b.poly([[-7, 50], [8, 50], [10, 22], [-8, 24]], C.white);
    b.poly([[-7, 51], [8, 51], [8, 46], [-6, 46]], C.lapis);
    collar(b, C.green, C.gold);
    // a great jar on the shoulder behind, an arm up round it; birds hung from the other hand
    b.poly([[8, 66], [22, 66], [27, 78], [24, 90], [19, 94], [19, 99], [11, 99], [11, 94], [6, 90], [4, 78]], C.gold);
    b.poly([[5, 80], [26, 80], [25, 86], [6, 86]], C.lapis);
    b.limb([[11, 65], [24, 60], [25, 74]], 5.4, 4, C.skin);
    b.limb([[-10, 65], [-16, 54], [-22, 48]], 5.4, 4, C.skin);
    b.poly([[-24, 50], [-19, 50], [-17, 34], [-21, 28], [-26, 36]], C.lapis);
    b.poly([[-26, 48], [-22, 50], [-25, 37], [-31, 33]], C.green);
  } else if (kind === 'bow' || kind === 'bow2') {
    const up = kind === 'bow2';
    legs(b, C.skin, 9);
    if (up) b.limb([[10, 65], [21, 70], [7, 70]], 5.4, 4, C.skin);
    else b.limb([[10, 65], [18, 54], [12, 46]], 5.4, 4, C.skin);
    chest(b, C.skin);
    b.poly([[-7, 50], [8, 50], [12, 27], [-9, 30]], C.white);
    b.poly([[-7, 51], [8, 51], [8, 46], [-6, 46]], C.green);
    collar(b, C.ochre, C.gold);
    // (the bow: hanging low; or up and drawn to the cheek, its arrow level)
    if (up) {
      b.limb([[-10, 65], [-18, 69], [-29, 70]], 5.4, 4, C.skin);
      b.limb([[-20, 98], [-30, 86], [-33, 70], [-30, 54], [-20, 42]], 3, 3, C.gold);
      b.limb([[-20, 97], [6, 70], [-20, 43]], 1.2, 1.2, C.line, null);
      b.limb([[6, 71], [-36, 71]], 2.2, 2.2, C.dark, null);
      b.poly([[-35, 75], [-42, 71], [-35, 67]], '#ff4f8a');
    } else {
      b.limb([[-10, 64], [-16, 50], [-19, 40]], 5.4, 4, C.skin);
      b.limb([[-13, 64], [-22, 54], [-25, 40], [-23, 26], [-14, 14]], 3, 3, C.gold);
      b.limb([[-13, 63], [-14, 15]], 1.2, 1.2, C.line, null);
    }
  } else if (kind === 'harp') {
    // THE HARPIST, down on one knee, the great bowed harp against the shoulder
    b.poly([[-24, 4], [-12, 0], [-6, 10], [-10, 60], [-16, 84], [-21, 84], [-17, 58], [-17, 16]], C.gold);
    b.poly([[-21, 84], [-14, 84], [-12, 92], [-18, 95], [-23, 90]], C.lapis);
    for (let i = 0; i < 5; i++) b.limb([[-15, 74 - i * 12], [4 + (i % 2), 34 - i * 5]], 1, 1, C.line, null);
    b.limb([[10, 26], [-4, 24], [-6, 3]], 8, 5, C.fair);
    b.poly([[-3, 5], [-3, 0], [-14, 0], [-7, 5]], C.fair);
    b.limb([[14, 24], [22, 8], [6, 3]], 9, 5, C.fair);
    b.poly([[2, 32], [20, 32], [25, 12], [-2, 18]], C.white);
    b.poly([[-1, 48], [20, 48], [16, 28], [4, 28]], C.fair);
    b.poly([[2, 32], [18, 32], [18, 27], [3, 27]], C.ochre);
    b.poly([[1, 49], [17, 49], [13, 40], [5, 40]], C.green);
    b.limb([[0, 45], [-8, 34], [-14, 44]], 5, 3.6, C.fair);
    b.limb([[17, 45], [10, 32], [-9, 28]], 5, 3.6, C.fair);
  } else if (kind === 'boat') {
    // A BOAT ON BLUE WATER, its ends curled up, two at the oars and one who steers (his is the head that turns)
    b.poly([[-40, 10], [40, 10], [40, 0], [-40, 0]], C.lapis);
    for (let i = 0; i < 6; i++) b.limb([[-38 + i * 14, 5], [-33 + i * 14, 7], [-28 + i * 14, 5]], 1.4, 1.4, C.white, null);
    for (const x of [-20, 18]) {
      b.poly([[x - 6, 42], [x + 6, 42], [x + 4, 22], [x - 4, 22]], C.skin);
      b.poly([[x - 5, 28], [x + 6, 28], [x + 7, 20], [x - 6, 20]], C.white);
      b.limb([[x - 4, 39], [x - 12, 31], [x + 9, 3]], 2.6, 2.6, '#8a5a2c');
      b.limb([[x - 5, 40], [x - 9, 34]], 4, 3.6, C.skin);
    }
    for (const x of [-20, 18]) b.map(x - 6, 41, ROWER, C.skin, C.ochre, INKED);
    b.poly([[-7, 57], [5, 57], [3, 38], [-5, 38]], C.skin);
    b.poly([[-6, 40], [5, 40], [7, 20], [-7, 20]], C.white);
    b.poly([[-5, 58], [4, 58], [2, 50], [-3, 50]], C.gold);
    b.limb([[-6, 55], [-14, 48], [-13, 60]], 4.4, 3.4, C.skin);
    b.limb([[-13, 72], [-13, 22]], 2, 2, '#8a5a2c');
    b.poly([[-38, 44], [-40, 36], [-33, 21], [-22, 13], [22, 13], [33, 20], [40, 36], [38, 46], [34, 42], [35, 35], [28, 25], [-28, 25], [-35, 35], [-33, 42]], C.green);
    b.limb([[-28, 20], [28, 20]], 2.4, 2.4, C.gold, null);
  } else if (kind === 'hunter') {
    // THE HUNTER IN THE REEDS: striding, his throwing stick back over his head; tall reeds, two birds going up
    for (const [x, h] of [[-38, 64], [-32, 82], [-26, 58], [-35, 48], [30, 52], [36, 66]] as const) (b.limb([[x, 0], [x + 1, h]], 2.4, 1.6, C.green), b.poly([[x - 3, h - 2], [x + 5, h - 2], [x + 6, h + 9], [x + 1, h + 5], [x - 4, h + 9]], C.green));
    legs(b, C.skin, 11);
    b.limb([[10, 66], [22, 74], [18, 90]], 5.4, 4, C.skin);
    b.poly([[15, 92], [20, 89], [31, 97], [26, 104], [22, 98]], '#8a5a2c');
    chest(b, C.skin);
    b.poly([[-7, 50], [8, 50], [12, 27], [-9, 30]], C.white);
    b.poly([[-7, 51], [8, 51], [8, 46], [-6, 46]], C.gold);
    collar(b, C.lapis, C.ochre);
    b.limb([[-10, 64], [-19, 60], [-25, 64]], 5.4, 4, C.skin);
    for (const [x, y] of [[-33, 101], [-19, 107]] as const) (b.poly([[x - 7, y], [x, y - 3], [x + 7, y - 1], [x + 2, y + 1]], C.lapis), b.poly([[x - 1, y], [x + 4, y + 9], [x + 5, y - 1]], C.ochre));
  } else if (kind === 'fowler') {
    // THE BIRD CATCHER: leaning back on his rope, the net before him full of wings
    b.limb([[5, 40], [12, 22], [19, 4]], 7, 4, C.skin);
    b.poly([[23, 5], [23, 0], [10, 0], [16, 5]], C.skin);
    b.limb([[3, 40], [-6, 24], [-6, 4]], 8, 4.6, C.skin);
    b.poly([[-3, 6], [-3, 0], [-16, 0], [-10, 5]], C.skin);
    b.poly([[-10, 68], [12, 69], [10, 46], [-1, 46]], C.skin);
    b.poly([[-3, 50], [12, 50], [17, 27], [-3, 28]], C.white);
    b.poly([[-3, 51], [12, 51], [12, 46], [-2, 46]], C.green);
    collar(b, C.gold, C.ochre);
    b.poly([[-40, 4], [-24, 0], [-12, 6], [-13, 24], [-25, 32], [-38, 24]], C.plaster);
    for (let i = 0; i < 4; i++) (b.limb([[-38 + i * 7, 3], [-34 + i * 6, 28]], 1, 1, C.line, null), b.limb([[-39, 7 + i * 6], [-13, 8 + i * 5]], 1, 1, C.line, null));
    b.poly([[-33, 12], [-25, 9], [-20, 14], [-26, 18]], C.lapis);
    b.poly([[-30, 21], [-22, 18], [-18, 23], [-25, 27]], C.ochre);
    b.limb([[-16, 28], [-2, 52], [14, 58]], 1.6, 1.6, '#8a5a2c', null);
    b.limb([[-8, 65], [-12, 54], [-3, 50]], 5.2, 4, C.skin);
    b.limb([[11, 66], [20, 60], [11, 56]], 5.2, 4, C.skin);
  } else if (kind === 'dancer') {
    // one knee drawn up, her back bent, both arms over her head
    b.limb([[2, 42], [9, 24], [10, 4]], 7, 4, C.fair);
    b.poly([[13, 5], [13, 0], [1, 0], [7, 5]], C.fair);
    b.limb([[0, 42], [-15, 36], [-11, 17]], 8, 4.4, C.fair);
    b.poly([[-9, 18], [-12, 11], [-22, 13], [-15, 19]], C.fair);
    b.poly([[-10, 67], [11, 69], [7, 47], [-4, 46]], C.fair);
    b.poly([[-5, 52], [9, 52], [22, 26], [15, 17], [4, 27], [-13, 27]], C.green);
    b.poly([[-5, 53], [9, 53], [9, 48], [-5, 47]], C.gold);
    collar(b, C.ochre, C.gold);
    b.limb([[-9, 66], [-21, 74], [-20, 92]], 5, 3.6, C.fair);
    b.limb([[10, 67], [22, 80], [12, 96]], 5, 3.6, C.fair);
    b.oval(-20, 97, 5.5, 5.5, C.gold);
    b.oval(-20, 97, 3, 3, C.ochre, null);
    b.limb([[14, 97], [24, 88], [29, 70], [25, 56]], 3.4, 2.4, C.ochre);
  } else {
    // THE OX, a red sun between its horns (its head is a head, and turns)
    b.limb([[24, 30], [28, 14], [24, 2]], 9, 5, C.dark);
    b.limb([[-12, 30], [-9, 14], [-13, 2]], 8, 5, C.dark);
    b.limb([[33, 52], [38, 36], [36, 20]], 3, 3, C.dark);
    b.poly([[-20, 60], [-8, 66], [14, 61], [30, 62], [35, 52], [32, 34], [18, 28], [-4, 27], [-18, 34], [-24, 48]], C.white);
    b.poly([[2, 63], [14, 61], [17, 44], [8, 38], [0, 46]], C.dark, null);
    b.poly([[24, 62], [30, 61], [34, 52], [30, 46], [24, 52]], C.dark, null);
    b.limb([[30, 34], [33, 16], [30, 2]], 9, 5, C.white);
    b.limb([[-17, 36], [-21, 18], [-17, 2]], 8, 5, C.white);
    b.poly([[-8, 67], [8, 63], [10, 50], [-6, 48]], C.ochre);
    b.poly([[-6, 62], [8, 59], [9, 54], [-6, 53]], C.gold, null);
  }
  return b.d;
}
/** The dark of an iris, of kohl, of a line round a face. */
const INKED = '#21121c';
/** THE FACES, drawn dot for dot, as the painters of such walls drew them: H hair, B its band, S skin, D the skin's own shade (a nose, a
 * nostril, under a lip), E an ear, K kohl (the brow, the lids, the long line drawn out from the eye), W the white, I the iris, R a lip.
 * From the side the eye is still the whole eye. (No white rings, no dark faces: a face with a nose, a closed mouth and an ear.) */
const SIDE_FACE = [
  '.......HHHHHHHHH......',
  '.....HHHHHHHHHHHHH....',
  '....HHHHHHHHHHHHHHH...',
  '...HHHHHHHHHHHHHHHHH..',
  '...BBBBBBBBBBBBBBBBB..',
  '...BBBBBBBBBBBBBBBBBB.',
  '...SSSSSSSHHHHHHHHHHH.',
  '...SSSSSSSSHHHHHHHHHH.',
  '...SSSSSSSSSHHHHHHHHH.',
  '...SKKKKKKSSHHHHHHHHH.',
  '...SSSSSSSKSHHHHHHHHH.',
  '...SSKKKKKSSSHHHHHHHH.',
  '..SSKWIIWWKKKSHHHHHHH.',
  '..SSKWIIWKKSSSEEHHHHH.',
  '.SSSSKKKKSSSSSEEHHHHH.',
  '.SSSSSSSSSSSSSEHHHHHH.',
  'SSSSSSSSSSSSSSSHHHHHH.',
  '.DDSSSSSSSSSSSHHHHHHH.',
  '..SSSSSSSSSSSSHHHHHHH.',
  '..RRRRSSSSSSSSHHHHHHH.',
  '..DDDDSSSSSSSSHHHHHHH.',
  '..RRRSSSSSSSSHHHHHHHH.',
  '..SSSSSSSSSSSHHHHHHHH.',
  '...SSSSSSSSSSHHHHHHHH.',
  '....SSSSSSDDHHHHHHHH..',
  '.......DDSSSSHHHHHHH..',
  '........SSSSSSHHHHHH..',
  '........SSSSSSHHHHHH..',
  '........SSSSSSHHHHHH..',
  '........SSSSSSHHHHH...',
];
/** From the front: its left half and its middle column; the other half is the same. */
const FRONT_FACE = [
  '.....HHHHHHH',
  '...HHHHHHHHH',
  '..HHHHHHHHHH',
  '.HHHHHHHHHHH',
  '.BBBBBBBBBBB',
  'HBBBBBBBBBBB',
  'HHHHSSSSSSSS',
  'HHHSSSSSSSSS',
  'HHHSSSSSSSSS',
  'HHHSKKKKKSSS',
  'HHHKSSSSSSSS',
  'HHHSSKKKKSSS',
  'HHKKKWIIWKSS',
  'HEESKWIIWKSD',
  'HEESSKKKKSSD',
  'HHESSSSSSSSD',
  'HHHSSSSSSSSD',
  'HHHSSSSSSSDD',
  'HHHSSSSSSSDD',
  'HHHSSSSSSSSS',
  'HHHHSSSSRRRR',
  'HHHHSSSSSDDD',
  'HHHHSSSSSRRR',
  'HHHH.SSSSSSS',
  'HHHH..SSSSSS',
  'HHHH...DDSSS',
  'HHHH....DDDD',
  'HHHH...SSSSS',
  'HHHH...SSSSS',
  'HHHH...SSSSS',
];
/** One at the oars, far smaller, the same face. */
const ROWER = ['...HHHHHH..', '..HHHHHHHH.', '..BBBBBBBB.', '..SSSSSHHHH', '..SKKKSHHHH', '..SWIKKHHHH', '.SSSSSSSHHH', '.SSSSSSEHHH', '..RRSSSHHHH', '..SSSSSHHH.', '...SSSSHHH.', '....SSSS...', '....SSSS...'];
/** Where a head sits on each. */
const headAt: Record<FigureKind, P2> = { harp: [9, 58], boat: [-2, 66], hunter: [-1, 78], fowler: [-1, 78], bow: [-1, 78], bow2: [-1, 78], spear: [-1, 78], bearer: [-3, 78], dancer: [-1, 79], ox: [-27, 63] };
export type Look = 'on' | 'out' | 'back';
/** ITS HEAD: going on its way, turned out of the wall, or turned back over its shoulder; its eye always wide. `burn`: the eye of one about to come. */
export function head(kind: FigureKind, look: Look): Flat {
  const b = new Brush();
  b.about = [headAt[kind][0], headAt[kind][1] - 9, kind === 'ox' ? 1.1 : 1.32];
  const [hx, hy] = headAt[kind];
  const s = look === 'back' ? -1 : 1;
  const at = (l: readonly P2[]): P2[] => l.map(([x, y]) => [hx + x * s, hy + y]);
  const pupil = kind === 'spear' || kind === 'bow' || kind === 'bow2' ? '#ff4f8a' : '#1a0c18';
  if (kind === 'ox') {
    b.poly([[-22, 57], [-16, 66], [-20, 48]], C.white, null);
    if (look === 'out') {
      b.limb([[hx - 4, hy + 8], [hx - 13, hy + 12], [hx - 12, hy + 23]], 3.4, 2.4, '#d8c090');
      b.limb([[hx + 4, hy + 8], [hx + 13, hy + 12], [hx + 12, hy + 23]], 3.4, 2.4, '#d8c090');
      b.oval(hx, hy + 18, 7, 7, C.ochre);
      b.poly([[hx - 9, hy + 8], [hx + 9, hy + 8], [hx + 6, hy - 8], [hx + 4, hy - 13], [hx - 4, hy - 13], [hx - 6, hy - 8]], C.white);
      b.poly([[hx - 5, hy - 7], [hx + 5, hy - 7], [hx + 4, hy - 12], [hx - 4, hy - 12]], C.dark, null);
      for (const q of [-1, 1]) (b.oval(hx + q * 5, hy + 2, 2.6, 2.2, '#fffdf0'), b.dot(hx + q * 5 - 1, hy + 3, pupil, 2, 2));
      return b.d;
    }
    b.limb(at([[2, 9], [-5, 14], [-3, 25]]), 3.4, 2.4, '#d8c090');
    b.limb(at([[4, 9], [13, 13], [12, 24]]), 3.4, 2.4, '#d8c090');
    b.oval(hx + 4 * s, hy + 19, 7, 7, C.ochre);
    b.poly(at([[8, 10], [-3, 10], [-15, -4], [-14, -10], [-7, -10], [2, -5], [9, -4]]), C.white);
    b.poly(at([[-9, -1], [-15, -4], [-14, -10], [-8, -9]]), C.dark, null);
    b.oval(hx - 2 * s, hy + 3, 3, 2.4, '#fffdf0');
    b.dot(hx - 2 * s - (s > 0 ? 2 : 0), hy + 4, pupil, 2, 2);
    return b.d;
  }
  // (men in warm red ochre, women in yellow ochre: as the painters of such walls had it)
  const woman = kind === 'dancer' || kind === 'harp';
  const band = kind === 'spear' ? C.ochre : kind === 'bow' || kind === 'bow2' ? C.green : C.gold;
  const wakes = kind === 'spear' || kind === 'bow' || kind === 'bow2';
  const rows = look === 'out' ? FRONT_FACE.map((q) => q + [...q.slice(0, -1)].reverse().join('')) : look === 'back' ? SIDE_FACE.map((q) => [...q].reverse().join('')) : SIDE_FACE;
  b.map(hx - (look === 'out' ? 11 : look === 'back' ? 11 : 12), hy - 14, woman ? rows : rows.slice(0, -5).concat(rows.slice(-5).map((q) => q.replace(/H/g, '.'))), woman ? C.fair : C.skin, band, wakes ? '#ff4f8a' : INKED);
  return b.d;
}
/** THE WHITE SHAPE one leaves behind it: bare plaster, its edge broken, cracks going out from it. */
export function ghost(kind: FigureKind): Flat {
  const on = new Set([...figure(kind).keys(), ...head(kind, 'on').keys()]);
  const d: Flat = new Map();
  for (const q of on) {
    const x = q % FIG.w, y = Math.floor(q / FIG.w);
    const edge = !on.has(q - 1) || !on.has(q - FIG.w);
    const lit = !on.has(q + 1) || !on.has(q + FIG.w);
    d.set(q, edge ? '#7a5048' : lit ? '#ffffff' : vn(x / 6, y / 6, 121) > 0.74 ? '#efe4d2' : '#fffdf4');
    for (const o of [-1, 1, -FIG.w, FIG.w, -FIG.w - 1, FIG.w + 1]) if (!on.has(q + o)) d.set(q + o, '#43283a');
    if (rnd(x >> 1, y >> 1, 124) > 0.6) for (const o of [-2, 2, -FIG.w * 2]) if (!on.has(q + o)) d.set(q + o, '#43283a');
  }
  for (let i = 0; i < 9; i++) {
    let a = rnd(i, 1, 122) * 6.28;
    let x = FIG.mid + Math.cos(a) * 14, y = FIG.foot - 50 + Math.sin(a) * 34;
    for (let n = 0; n < 26; n++) {
      a += (rnd(i, n, 123) - 0.5) * 0.9;
      x += Math.cos(a); y += Math.sin(a);
      const q = Math.floor(y) * FIG.w + Math.floor(x);
      if (x > 0 && y > 0 && x < FIG.w && y < FIG.h && !on.has(q)) d.set(q, '#6b4640');
    }
  }
  return d;
}
