// THE FOUR SIDE BOSSES' ARRIVALS, WHAT LIES AND FLIES IN THEM (art/side_arrivals_acts.ts has the bosses themselves): the keys that hang in the
// air, the turf and the clods the Troll Chieftain tears up. Laid out for Godot by tools/bake_side_arrivals.ts and
// tools/bake_side_arrivals_acts.ts; nothing of the game imports it.

import type { Ramp } from './kit';
import { ENEMY_RIM } from './mkit';
import type { PaintView } from './skin';
import { add, mul, norm, cross } from './skeleton';
import type { V3 } from './skeleton';
import { Sculpt, draw } from '../dev/sculpt';
import type { Drawn } from '../dev/sculpt';

const D = Math.PI / 180;
export const hash = (a: number, b: number, s: number): number => {
  const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
const shadeOf = (r: Ramp, k: number): string => r[Math.max(0, Math.min(4, k))];

// =============================================================================================
// THE KEYS THAT TURN IN THE AIR (the Keybearers')

const BRASS: Ramp = ['#2e1a0c', '#6a4420', '#a8742e', '#dcaa52', '#f6dc96'];
const HOT: Ramp = ['#7a3a1c', '#c8702a', '#f0a848', '#ffd98a', '#fff6d8'];

/** One great old key as it hangs in the air, its bit toward the screen's way `deg` (0 to the right, 90 up), its end leaning `lean` degrees at the eye, rolled `roll` degrees off showing its broad side; `kind` its bow and its teeth (0 to 3); `k` dots to a length (it is 40 long). */
export function flyingKey(deg: number, lean: number, roll: number, kind: number, k: number, hot: boolean, size: { w: number; h: number; ax: number; ay: number }): Drawn {
  const sc = new Sculpt();
  // (the screen's own ways on the floor's axes: right, up, and at the eye: the game looks down at 30 degrees)
  const right: V3 = norm([1, 1, 0]);
  const eyeW: V3 = norm([1, -1, Math.SQRT2 * Math.tan(30 * D)]);
  const up: V3 = norm([-eyeW[0] * 0.5, -eyeW[1] * 0.5, 0.75]);
  const flat = add(mul(right, Math.cos(deg * D)), mul(up, Math.sin(deg * D)));
  const A = add(mul(flat, Math.cos(lean * D)), mul(eyeW, Math.sin(lean * D)));
  const u0 = norm(cross(eyeW, A));
  const s0 = norm(cross(A, u0));
  const c = Math.cos(roll * D);
  const n = Math.sin(roll * D);
  const U = add(mul(u0, c), mul(s0, n));
  const S = add(mul(s0, c), mul(u0, -n));
  const P = (a: number, u: number, s = 0): V3 => mul(add(add(mul(A, a), mul(U, u)), mul(S, s)), k);
  const m = sc.mat({ ramp: hot ? HOT : BRASS, paint: (h) => (hash(Math.floor(h.x / 2), Math.floor(h.y / 2), 31) < 0.07 ? shadeOf(hot ? HOT : BRASS, h.tone - 1) : null) });
  const rod = (a: V3, b: V3, ra: number, rb: number, bl = 0.4): void => { sc.cone(m, 'key', a, b, ra * k, rb * k, bl * k); };
  const ring = (a: number, u: number, r: number, w: number, th: number): void => {
    for (let i = 0; i < 12; i++) {
      const g = (i / 12) * 2 * Math.PI;
      const e = ((i + 1) / 12) * 2 * Math.PI;
      rod(P(a + Math.cos(g) * r, u + Math.sin(g) * r * w), P(a + Math.cos(e) * r, u + Math.sin(e) * r * w), th, th);
    }
  };
  // (its shaft, its collars)
  rod(P(-9, 0), P(20, 0), 1.35, 1.15);
  rod(P(-8.4, 0), P(-6.6, 0), 2.3, 2.3);
  rod(P(-4.4, 0), P(-3.6, 0), 1.9, 1.9);
  rod(P(12, 0), P(12.6, 0), 1.8, 1.8);
  // (its bow: a ring, a trefoil, a heart, a barred ring)
  if (kind % 4 === 1) for (const [a, u] of [[-18, 0], [-12.6, 4.4], [-12.6, -4.4]] as const) ring(a, u, 3.7, 1, 1.15);
  else if (kind % 4 === 2) { ring(-14.6, 3.2, 4.4, 1, 1.15); ring(-14.6, -3.2, 4.4, 1, 1.15); }
  else ring(-15, 0, 6.3, 1.12, 1.35);
  if (kind % 4 === 3) { rod(P(-15, -6), P(-15, 6), 0.9, 0.9); rod(P(-21, 0), P(-9, 0), 0.9, 0.9); }
  // (its bit: a plate with teeth cut in it, all on one side)
  const T = [[17.6, 7.4], [15.4, 5], [19.7, 5.4]] as const;
  for (const [a, u] of T) sc.box(m, 'key', P(a, u / 2 + 0.4), [mul(A, 0.8 * k), mul(U, (u / 2) * k), mul(S, 0.75 * k)], 0.2 * k, 0.1 * k);
  sc.box(m, 'key', P(17.6, 2.4), [mul(A, 2.9 * k), mul(U, 1.6 * k), mul(S, 0.75 * k)], 0.2 * k, 0.1 * k);
  if (kind % 2) sc.box(m, 'key', P(17.6, 6.6), [mul(A, 2.9 * k), mul(U, 0.9 * k), mul(S, 0.75 * k)], 0.2 * k, 0.1 * k);
  return draw(sc, 'front' as PaintView, size.ax, size.ay, size, undefined, ENEMY_RIM);
}

// =============================================================================================
// THE GROUND THAT GOES UP WITH HIM: slabs of turf torn out, grass on them, earth and roots under them; clods

const GRASS: Ramp = ['#26331c', '#3d4c28', '#586838', '#77874a', '#9ba862'];
const EARTH: Ramp = ['#1c1310', '#33241a', '#4e3827', '#6e5139', '#927051'];
const ROOT: Ramp = ['#2c2018', '#4a3828', '#74593e', '#a08460', '#c8ac84'];
/** A slab `w` by `d` of it, `h` thick (dots), tipped `tip` degrees up on the side `way` (degrees round), its roots hanging. */
export function turfSlab(w: number, d: number, h: number, tip: number, way: number, seed: number, size: { w: number; h: number; ax: number; ay: number }): Drawn {
  const sc = new Sculpt();
  const a = way * D;
  const b = tip * D;
  const o: V3 = [Math.cos(a), Math.sin(a), 0];
  const U: V3 = [Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)];
  const V: V3 = [-Math.sin(a), Math.cos(a), 0];
  const N = norm(cross(U, V));
  void o;
  const P = (u: number, v: number, n: number): V3 => add(add(mul(U, u), mul(V, v)), mul(N, n));
  const grass = sc.mat({ ramp: GRASS, paint: (q) => (hash(Math.floor(q.x / 2), Math.floor(q.y / 3), seed) < 0.24 ? shadeOf(GRASS, q.tone - 1) : hash(q.x, Math.floor(q.y / 3), seed + 1) > 0.93 ? shadeOf(GRASS, q.tone + 1) : null) });
  const earth = sc.mat({ ramp: EARTH, paint: (q) => (hash(Math.floor(q.x / 3), Math.floor(q.y / 2), seed + 2) < 0.2 ? shadeOf(EARTH, q.tone - 1) : hash(Math.floor(q.x / 2), Math.floor(q.y / 2), seed + 3) > 0.94 ? '#8a8478' : null) });
  const root = sc.mat({ ramp: ROOT });
  // (broken, not cut: a slab of five or six lumps, none as thick or as far out as the next)
  for (let i = 0; i < 9; i++) {
    const u = ((i % 3) - 1) * w * 0.3 + (hash(i, 1, seed) - 0.5) * w * 0.14;
    const v = (Math.floor(i / 3) - 1) * d * 0.3 + (hash(i, 2, seed) - 0.5) * d * 0.14;
    const t = h * (0.55 + hash(i, 3, seed) * 0.6);
    const ru = w * (0.19 + hash(i, 4, seed) * 0.07);
    const rv = d * (0.19 + hash(i, 5, seed) * 0.07);
    sc.box(earth, 'earth', P(u, v, -t * 0.55), [mul(U, ru), mul(V, rv), mul(N, t * 0.6)], 3, 3);
    sc.box(grass, 'grass', P(u, v, 1.4), [mul(U, ru * 1.04), mul(V, rv * 1.04), mul(N, 2.2)], 1.6, 2);
  }
  for (let i = 0; i < 12; i++) {
    const u = (hash(i, 6, seed) - 0.5) * w * 0.8;
    const v = (hash(i, 7, seed) - 0.5) * d * 0.8;
    const p = P(u, v, -h * 0.8);
    const q = add(p, [(hash(i, 8, seed) - 0.5) * 10, (hash(i, 9, seed) - 0.5) * 10, -8 - hash(i, 10, seed) * 16]);
    sc.cone(root, 'root', p, q, 1.3, 0.5, 0.4);
  }
  for (let i = 0; i < 16; i++) {
    const p = P((hash(i, 11, seed) - 0.5) * w * 0.9, (hash(i, 12, seed) - 0.5) * d * 0.9, 2.5);
    sc.cone(grass, 'blade', p, add(p, add(mul(N, 5 + hash(i, 13, seed) * 5), [(hash(i, 14, seed) - 0.5) * 6, 0, 0])), 1.3, 0.3, 0.6);
  }
  return draw(sc, 'front' as PaintView, size.ax, size.ay, size, undefined, null);
}
/** A clod in the air, or a stone (`stone`), about `r` across. */
export function clod(r: number, seed: number, stone: boolean, size: { w: number; h: number; ax: number; ay: number }): Drawn {
  const sc = new Sculpt();
  const R: Ramp = stone ? ['#2e2c2a', '#4a4844', '#6a6862', '#8c8a82', '#aeaca2'] : EARTH;
  const m = sc.mat({ ramp: R, paint: (q) => (hash(Math.floor(q.x / 2), Math.floor(q.y / 2), seed) < 0.18 ? shadeOf(R, q.tone - 1) : null) });
  for (let i = 0; i < 4; i++) {
    const v: V3 = [(hash(i, 1, seed) - 0.5) * r, (hash(i, 2, seed) - 0.5) * r, (hash(i, 3, seed) - 0.5) * r];
    sc.box(m, 'clod', v, [mul(norm([1, hash(i, 4, seed), 0.3]), r * 0.4), mul(norm([-hash(i, 4, seed), 1, 0.1]), r * 0.34), [0, 0, r * 0.33]], stone ? 1 : 2, 1);
  }
  return draw(sc, 'front' as PaintView, size.ax, size.ay, size, undefined, null);
}

import { Px } from '../engine/px';

const smooth = (a: number, b: number, v: number): number => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const noise = (x: number, y: number, s: number): number => {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const u = smooth(0, 1, x - i);
  const v = smooth(0, 1, y - j);
  const g = (p: number, q: number): number => hash(i + p, j + q, s);
  return (g(0, 0) * (1 - u) + g(1, 0) * u) * (1 - v) + (g(0, 1) * (1 - u) + g(1, 1) * u) * v;
};
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dither = (x: number, y: number): number => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

/** WHERE HE SAT, TORN OPEN: raw earth on the floor under him, its rim broken turf (`w` across). */
export function tornGround(w: number, seed: number): { px: Px; ax: number; ay: number } {
  const h = Math.round(w * 0.56);
  const px = new Px(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const u = (x - w / 2) / (w / 2);
      const v = (y - h / 2) / (h / 2);
      const r = Math.hypot(u, v) + (noise(x / 26, y / 13, seed) - 0.5) * 0.7 + (noise(x / 8, y / 5, seed + 1) - 0.5) * 0.22;
      if (r > 0.92) continue;
      const n = noise(x / 7, y / 4, seed + 2) + (dither(x, y) - 0.5) * 0.25;
      // (its far rim a lip of earth in the light, its near one in its own shadow; stones in it)
      const up = r > 0.78 ? (v < 0 ? 0 : 2) : 0;
      let c = shadeOf(EARTH, Math.floor(n * 2.6) + up);
      if (r > 0.84) c = shadeOf(GRASS, v < 0 ? 0 : 2);
      else if (hash(Math.floor(x / 5), Math.floor(y / 3), seed + 3) > 0.965) c = '#8a8478';
      px.set(x, y, c);
    }
  }
  return { px, ax: w / 2, ay: h / 2 };
}
