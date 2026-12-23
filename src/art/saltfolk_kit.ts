// THE SALT FLAT'S OWN MONSTERS (the desert's fifth floor): WHAT THE THREE ARE BUILT WITH. Behind the desert's switch, off; nothing of the
// game imports this but their pictures (tools/saltfolk_look.ts). They are sculpted as the dunes' are (desert_kit.ts), in their own
// lengths: `f` forward, `l` to the left, `u` up from the floor under them.
//
// THE GROUND THEY STAND ON is evening sky lying in water, a mauve middle tone, with pale patches of dry salt. So every one of them has
// white of its own AND something nearly black of its own: on the water the white is seen, on the salt the dark.
import { Px } from '../engine/px';
import type { Ramp } from './kit';
import { add, cross, mul, norm, project, sub } from './skeleton';
import type { V3 } from './skeleton';
import type { Box, Hit } from '../dev/sculpt';
import { D, Fig, TAU, clamp01, dot3, hash, lerp, shadeOf } from './desert_kit';
import { dot } from './desert_show';

export const SALT: Ramp = ['#33264e', '#6b5988', '#a894ac', '#e6d6d4', '#fffdf6'];
export const ROSE: Ramp = ['#4a2648', '#8a4a70', '#c98a98', '#f0c4bc', '#fff4ea'];
export const VIOLET: Ramp = ['#2b2150', '#54428c', '#8f76ba', '#cdbce4', '#fbf6ff'];
/** The red of the mother's throat, and of whatever is inside a shell. */
export const INNER: Ramp = ['#2a0818', '#5a1428', '#a02c3c', '#dc5a4e', '#ffa47c'];
export const TOOTH: Ramp = ['#7a6078', '#c8b0b4', '#f2e4d4', '#fffaf0', '#ffffff'];
export const DROPS = ['#b093b4', '#dcc3cc', '#f6e6dc', '#fffdf6', '#ecb888'] as const;

/** A block of salt painted as salt grows: its edges bright, a step in the middle of each face (a hopper crystal). */
export function cubePaint(r: Ramp) {
  return (h: Hit): string | null => {
    if (h.prim.k !== 'box') return null;
    const b = h.prim as Box;
    const v = sub(h.p, b.c);
    const e = b.axes.map((a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [Math.abs(dot3(v, a)) / (l * l), l] as const; }).sort((p, q) => q[0] - p[0]);
    // (one dot of bright edge, whatever its size)
    if (e[1][0] > 1 - 1.1 / e[1][1]) return shadeOf(r, h.tone + 1.3);
    if (Math.min(e[1][1], e[2][1]) > 4.4 && e[1][0] < 0.56 && e[1][0] > 0.56 - 1 / e[1][1]) return shadeOf(r, h.tone - 1);
    return null;
  };
}
/** A CUBE OF SALT at `c`, turned its own way by its number. */
export function cube(g: Fig, m: number, piece: string, c: V3, r: number, seed: number, on: (v: V3) => V3 = (v) => v, tall = 1): void {
  const a = hash(seed, 1, 4) * TAU;
  const t = (hash(seed, 2, 4) - 0.5) * 0.7;
  const t2 = (hash(seed, 3, 4) - 0.5) * 0.6;
  const x = norm([Math.cos(a), Math.sin(a), t]);
  const z = norm(sub([t2, -t, 1], mul(x, dot3([t2, -t, 1], x))));
  const y = cross(z, x);
  const k = (n: number): number => r * (0.8 + 0.4 * hash(seed, n, 5));
  g.boxOn(m, piece, c, on(mul(x, k(1))), on(mul(y, k(2))), on(mul(z, k(3) * tall)), 0.25, 0);
}
/** A splinter of crystal standing out of a hide. */
export function shard(g: Fig, m: number, piece: string, p: V3, d: V3, long: number, r: number): void {
  const w = norm(d);
  const s = norm(cross(w, Math.abs(w[2]) < 0.8 ? [0, 0, 1] : [0, 1, 0]));
  const t = cross(w, s);
  g.boxOn(m, piece, add(p, mul(w, long * 0.36)), mul(w, long * 0.42), mul(s, r), mul(t, r), 0.1, 0);
  g.cone(m, piece, add(p, mul(w, long * 0.7)), add(p, mul(w, long)), r * 0.85, 0.15, 0.4);
}

/** THE WAY TO THE EYE, on the figures' stage. */
export const EYE: V3 = norm([1, -1, Math.SQRT2 * Math.tan(30 * D)]);
/** The same in a figure's own lengths. */
export const eyeOf = (g: Fig): V3 => [dot3(EYE, g.F), dot3(EYE, g.L), EYE[2]];

/** THE WORM'S MOUTH: A THROAT with leaves round it, never a flat star with a bright dot. Its leaves are of unlike length, curled outward and
 *  back, the one nearest the eye short and coming at it; between them a hole one looks DOWN, rows of teeth going into the dark, black at the
 *  bottom, and there, small and off the middle, what is left of a red glow. (The mother's is so: art/salt_worm.ts head.) */
export interface Flower { at: V3; F: V3; U: V3; r: number; long: number; open: number; turn?: number; teeth?: number; dead?: number; angles?: readonly number[] }
interface Hole { at: V3; F: V3; U: V3; A: V3; r: number }
interface Leaf { c: V3; n: V3; d: V3; sl: number; i: number }
export interface FlowerMats { skin: number; tooth: number; throat: number; leaf: Map<string, Leaf>; hole: Map<string, Hole>; dead: { k: number } }
export function flowerMats(g: Fig, skin: Ramp, inner: Ramp): FlowerMats {
  const leaf: FlowerMats['leaf'] = new Map();
  const hole: FlowerMats['hole'] = new Map();
  const dead = { k: 0 };
  return {
    leaf, hole, dead,
    skin: g.sc.mat({ ramp: skin, crease: 0.4, paint: (h) => {
      const l = leaf.get(h.prim.tag ?? '');
      if (!l || dot3(h.n, l.n) < 0.12) return null;
      // (within: wet red, ribbed across, darker toward the throat)
      const t = dot3(sub(h.p, l.c), l.d) / l.sl;
      return shadeOf(inner, Math.max(l.i < 2 ? 1 : 1.5, h.tone + 0.4 - (l.i === 0 ? 1 : 0) - (Math.abs(t) > 0.34 ? 1 : 0)));
    } }),
    tooth: g.sc.mat({ ramp: TOOTH, crease: 0 }),
    throat: g.sc.mat({ ramp: inner, crease: 0, paint: (h) => {
      const o = hole.get(h.prim.tag ?? '');
      if (!o) return null;
      // (the eye's own way on into the hole, to where it meets the wall: a tube that narrows and bends down)
      const L = o.r * 3.4;
      const v = sub(h.p, o.at);
      const p = [dot3(v, o.U), dot3(v, o.A)];
      const e = [dot3(EYE, o.U), dot3(EYE, o.A), Math.max(0.2, dot3(EYE, o.F))];
      if (Math.hypot(p[0], p[1]) > o.r * 0.86) return shadeOf(inner, h.tone >= 2 ? 3 : 2);
      const st = o.r * 0.06;
      for (let z = 0; z < L; z += st) {
        const x = p[0] - (e[0] / e[2]) * z + 0.05 * z * (z / o.r);
        const y = p[1] - (e[1] / e[2]) * z;
        const R = o.r * (0.88 - 0.13 * (z / o.r));
        if (Math.hypot(x, y) < R) continue;
        const k = z / o.r;
        const a = ((Math.atan2(y, x) / TAU + 1) * 9) % 1;
        // (two rows of teeth, leaning in, each paler than the one below it)
        if (k > 0.12 && k < 0.62 && a < 0.62 - (k - 0.12) * 0.8) return TOOTH[k < 0.36 ? 2 : 1];
        if (k > 0.95 && k < 1.4 && (a + 0.5) % 1 < 0.6 - (k - 0.95) * 0.8) return '#8c6470';
        return k < 0.95 ? inner[1] : k < 1.5 ? inner[0] : '#12040e';
      }
      const g0 = Math.hypot(p[0] - (e[0] / e[2]) * L * 0.3 + o.r * 0.1, p[1] - (e[1] / e[2]) * L * 0.3 - o.r * 0.12);
      return dead.k < 0.5 && g0 < o.r * 0.24 ? '#c0206a' : dead.k < 0.5 && g0 < o.r * 0.42 ? '#5a0c3c' : '#0c0410';
    } }),
  };
}
const UNLIKE = [1.22, 0.78, 1.08, 0.7, 1.14] as const;
export function flower(g: Fig, M: FlowerMats, o: Flower, piece = 'fl'): V3[] {
  const { at, r, long, open } = o;
  M.dead.k = o.dead ?? 0;
  const F = norm(o.F);
  const U = norm(sub(o.U, mul(F, dot3(o.U, F))));
  const A = cross(U, F);
  const N = 8;
  const W = (v: V3): V3 => { const q = g.whole.way(v); return add(mul(g.F, q[0]), add(mul(g.L, q[1]), [0, 0, q[2]])); };
  const eye = eyeOf(g);
  const tips: V3[] = [];
  for (let j = 0; j < (o.angles?.length ?? 5); j++) {
    const a = o.angles ? o.angles[j] * D : ((j + (o.turn ?? 0)) / 5) * TAU;
    const rad = add(mul(U, Math.cos(a)), mul(A, Math.sin(a)));
    const lat = cross(F, rad);
    // (how much this one comes toward the eye rather than across it)
    const near = o.angles ? 0 : clamp01((dot3(rad, eye) - 0.25) / 0.5);
    const op = open * (0.9 + 0.2 * hash(j, 1, 31)) * (1 - 0.3 * near);
    const L = long * (o.angles ? 1 : lerp(1, UNLIKE[j] * (1 - 0.18 * near), open));
    let p = add(at, mul(rad, r * 0.86));
    const shut = -Math.asin(Math.min(0.95, (r * 0.82) / long)) / D;
    for (let i = 0; i < N; i++) {
      const k = (i + 0.5) / N;
      // (out from the lip, over, and back on itself: 40 degrees off its forward at the root, past square half way, curled behind at its tip)
      const wide = o.angles ? 88 - 40 * Math.max(0, k - 0.5) : 34 + 112 * k ** 0.8 + 14 * hash(j, 2, 31);
      const th = lerp(shut * (0.35 + 1.3 * k), wide, op) * D;
      const d = add(mul(F, Math.cos(th)), mul(rad, Math.sin(th)));
      const n = sub(mul(F, Math.sin(th)), mul(rad, Math.cos(th)));
      const sl = L / N;
      const c = add(p, mul(d, sl / 2));
      const w = r * 0.8 * Math.sin(Math.PI * (0.32 + 0.66 * k)) ** 0.8 * (1 + 0.2 * op);
      const tag = `${piece}${j}.${i}`;
      M.leaf.set(tag, { c: g.W(c), n: W(n), d: W(d), sl, i });
      g.ellOn(M.skin, piece + j, c, mul(d, sl * 0.95), mul(lat, Math.max(0.7, w)), mul(n, 0.95), 0.5, tag);
      if ((o.teeth ?? 1) > 0 && op > 0.12 && i > 0 && i < N - 1) for (const s of [1, -1]) {
        const e = add(c, mul(lat, s * w * 0.92));
        const tl = (o.teeth ?? 1) * (2.6 + 1.2 * hash(j * 7 + i, s, 32)) * (r / 7);
        if ((i + (s > 0 ? 1 : 0)) % 2) g.cone(M.tooth, piece + 't' + j, e, add(e, add(mul(n, tl), add(mul(lat, -s * tl * 0.1), mul(d, tl * 0.35)))), 0.95, 0.25, 0);
      }
      p = add(p, mul(d, sl));
    }
    tips.push(p);
  }
  if (open > 0.1 && !o.angles) {
    const tag = piece + 'throat';
    M.hole.set(tag, { at: g.W(add(at, mul(F, r * 0.3))), F: W(F), U: W(U), A: W(A), r });
    g.ellOn(M.throat, piece + 'th', add(at, mul(F, r * 0.12)), mul(F, r * 0.2), mul(U, r), mul(A, r), 0, tag);
  }
  return tips;
}

/** WATER THROWN UP: broken dots of it, in the sky's own colours, never a white line round it. From (x, y) on the picture, `age` seconds
 *  ago; `size` its reach; `lean` which way it is thrown (-1 to 1). Big near its root, fine at its ends. */
export function splash(px: Px, x: number, y: number, age: number, size: number, lean = 0, seed = 1, under = false): void {
  const n = Math.round(size * 9);
  for (let i = 0; i < n; i++) {
    // (it goes up in tongues, some long, some short, not in an even ring)
    const tongue = Math.floor(hash(i, 1, seed) * 9);
    const a = (tongue / 9 + (hash(i, 2, seed) - 0.5) * 0.06) * TAU;
    const far = 0.35 + 0.65 * hash(tongue, 3, seed);
    const v = hash(i, 4, seed) ** 0.7;
    const r = size * far * (0.35 + v * 0.65) * Math.min(1, 0.35 + age * 3);
    const up = size * far * v * 5.6 * age * (1.3 - 0.3 * v) - 210 * age * age * (0.4 + v);
    if (up < 0) continue;
    const big = v < 0.35 ? 3 : v < 0.75 ? 2 : 1;
    const c = DROPS[Math.floor(hash(i, 5, seed) ** 0.8 * 5)];
    dot(px, x + Math.cos(a) * r + lean * up * 0.6, y + Math.sin(a) * r * 0.5 - up, c, big, 255, under);
  }
  // (and the low torn skirt of it, close to the water)
  for (let i = 0; i < size * 6; i++) {
    const a = hash(i, 6, seed) * TAU;
    const r = size * (0.45 + 0.45 * hash(Math.floor(a * 2.6), 7, seed)) * (0.7 + 0.35 * hash(i, 8, seed));
    dot(px, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.45 - hash(i, 9, seed) * 6 * clamp01(age * 5), DROPS[i % 3], i % 4 ? 1 : 2, 255, under);
  }
}
/** SPLINTERS OF SALT flung along the floor in a fan: from (x, y), about the way (dx, dy) on the picture. */
export function splinters(px: Px, x: number, y: number, dx: number, dy: number, age: number, size: number, seed = 1): void {
  const mid = Math.atan2(dy * 2, dx);
  for (let i = 0; i < 36; i++) {
    const a = mid + (hash(i, 1, seed) + hash(i, 2, seed) - 1) * 1.15;
    const v = 0.3 + 0.7 * hash(i, 3, seed);
    const r = size * v * (1 - (1 - Math.min(1, age / 0.25)) ** 2);
    const up = 9 + size * 1.6 * hash(i, 4, seed) * age * 2.2 - 90 * age * age;
    const long = 3 + 9 * hash(i, 5, seed) ** 2;
    const X = x + Math.cos(a) * r;
    const Y = y + Math.sin(a) * r * 0.5 - Math.max(0, up) * (0.3 + 0.7 * v);
    const sl = Math.atan2(Math.sin(a) * 0.5 - 0.35 * (1 - v), Math.cos(a));
    for (let t = 0; t < long; t++) {
      const w = t > long * 0.75 ? 1 : long > 7 ? 3 : 2;
      dot(px, X + Math.cos(sl) * t, Y + Math.sin(sl) * t, t > long * 0.7 ? '#fffdf6' : SALT[2 + (i % 3)], w);
      if (w > 1) dot(px, X + Math.cos(sl) * t, Y + Math.sin(sl) * t + w, SALT[1], 1);
    }
  }
}
export function shadeAll(r: Ramp, k: number): Ramp { return r.map((_, i) => shadeOf(r, i + k)) as unknown as Ramp; }
/** A place on the floor, `f` before it and `l` to its left, on the picture (from the floor point under it). */
export function floorAt(yaw: number, f: number, l: number): readonly [number, number] {
  const g = new Fig(yaw);
  const q = project(g.W([f, l, 0]), 'front');
  return [q[0], q[1]];
}
/** WATER RUNNING OFF IT: drops falling from its underside, thinning as they go. */
export function drip(px: Px, seed = 1): void {
  const low: number[] = [];
  for (let x = 0; x < px.w; x++) { low[x] = -1; for (let y = px.h - 1; y >= 0; y--) if (px.d[(y * px.w + x) * 4 + 3] === 255) { low[x] = y; break; } }
  for (let x = 0; x < px.w; x++) {
    if (low[x] < 0) continue;
    const n = hash(Math.floor(x / 5), 1, seed) < 0.55 ? 1 : 3;
    for (let i = 0; i < n; i++) if (hash(x, i + 2, seed) < 0.4) dot(px, x, low[x] + 2 + hash(x, i + 9, seed) ** 1.6 * 34, DROPS[Math.floor(hash(x, i, seed) * 4)], hash(x, i + 20, seed) < 0.35 ? 2 : 1, 255, true);
  }
}
/** WHERE A THING GOES INTO THE WATER: whatever of it is under the floor is not drawn (`Fig.floor` cuts it), and its edge there is broken up
 *  by the water's own dots. `f0` to `f1`, the stretch of its own forward where it breaks the water. */
export function waterline(px: Px, x: number, y: number, yaw: number, f0: number, f1: number, wide: number, seed = 1): void {
  for (let i = 0; i < (f1 - f0) * (wide < 5 ? 1.2 : 2.4); i++) {
    const f = lerp(f0, f1, hash(i, 1, seed));
    const q = floorAt(yaw, f, (hash(i, 2, seed) - 0.5) * 2 * wide);
    dot(px, x + q[0], y + q[1] - hash(i, 3, seed) ** 3 * 5, DROPS[Math.floor(hash(i, 4, seed) * 4)], hash(i, 5, seed) < 0.3 ? 2 : 1);
  }
}
/** A thing's points on a curve through `S` (Catmull-Rom), 0 to 1. */
export function curve(S: readonly V3[]): (t: number) => V3 {
  const n = S.length - 1;
  return (t) => {
    const x = Math.max(0, Math.min(n - 1e-4, t * n));
    const i = Math.floor(x);
    const k = x - i;
    const p = (j: number): V3 => S[Math.max(0, Math.min(n, j))];
    return [0, 1, 2].map((c) => {
      const [a, b, d, e] = [p(i - 1)[c], p(i)[c], p(i + 1)[c], p(i + 2)[c]];
      return 0.5 * (2 * b + (d - a) * k + (2 * a - 5 * b + 4 * d - e) * k * k + (3 * b - a - 3 * d + e) * k ** 3);
    }) as unknown as V3;
  };
}
