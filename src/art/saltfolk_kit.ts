// THE SALT FLAT'S OWN MONSTERS (the desert's fifth floor): WHAT THE THREE ARE BUILT WITH. Behind the desert's switch, off; nothing of the
// game imports this but their pictures (tools/saltfolk_look.ts). They are sculpted as the dunes' are (desert_kit.ts), in their own
// lengths: `f` forward, `l` to the left, `u` up from the floor under them.
//
// THE GROUND THEY STAND ON is evening sky lying in water, a mauve middle tone, with pale patches of dry salt. So every one of them has
// white of its own AND something nearly black of its own: on the water the white is seen, on the salt the dark.
import { Px } from '../engine/px';
import type { Ramp } from './kit';
import { FLAME } from './mkit';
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

/** THE WORM'S MOUTH, a flower of five leaves with teeth down their edges: the young have it, and the cultists wear it and hide it. */
export interface Flower { at: V3; F: V3; U: V3; r: number; long: number; open: number; turn?: number; teeth?: number; fire?: number; angles?: readonly number[] }
export interface FlowerMats { skin: number; tooth: number; throat: number; leaf: Map<string, { c: V3; n: V3 }> }
export function flowerMats(g: Fig, skin: Ramp, inner: Ramp, fire = 1): FlowerMats {
  const leaf: FlowerMats['leaf'] = new Map();
  const eyes = new Map<string, { at: V3; F: V3; r: number }>();
  const M = {
    leaf,
    skin: g.sc.mat({ ramp: skin, crease: 0.4, paint: (h) => {
      const l = leaf.get(h.prim.tag ?? '');
      if (!l) return null;
      if (dot3(h.n, l.n) < 0.12) return null;
      // (within: wet red, ribbed across, a dark line down its middle)
      return shadeOf(inner, Math.max(1.6, h.tone + 0.5) + (hash(h.x, h.y, 6) < 0.08 ? 1 : 0));
    } }),
    tooth: g.sc.mat({ ramp: TOOTH, crease: 0 }),
    throat: g.sc.mat({ ramp: inner, crease: 0, paint: (h) => {
      const e = eyes.get(h.prim.tag ?? '');
      if (!e) return null;
      const v = sub(h.p, e.at);
      const k = Math.hypot(...sub(v, mul(e.F, dot3(v, e.F)))) / e.r;
      return k < 0.3 * fire ? FLAME[4] : k < 0.46 * fire ? FLAME[2] : k < 0.62 ? inner[0] : k < 0.76 ? inner[2] : inner[1];
    } }),
  };
  (M as unknown as { eyes: typeof eyes }).eyes = eyes;
  return M;
}
export function flower(g: Fig, M: FlowerMats, o: Flower, piece = 'fl'): V3[] {
  const { at, r, long, open } = o;
  const F = norm(o.F);
  const U = norm(sub(o.U, mul(F, dot3(o.U, F))));
  const A = cross(U, F);
  const N = 7;
  const tips: V3[] = [];
  for (let j = 0; j < (o.angles?.length ?? 5); j++) {
    const a = o.angles ? o.angles[j] * D : ((j + (o.turn ?? 0)) / 5) * TAU;
    const rad = add(mul(U, Math.cos(a)), mul(A, Math.sin(a)));
    const lat = cross(F, rad);
    // (each leaf a little its own: none opens quite as far as the next)
    const op = open * (0.9 + 0.2 * hash(j, 1, 31));
    let p = add(at, mul(rad, r * 0.82));
    const shut = -Math.asin(Math.min(0.95, (r * 0.82) / long)) / D;
    for (let i = 0; i < N; i++) {
      const k = (i + 0.5) / N;
      const wideOpen = lerp(62, 100, Math.sin(Math.min(1, k * 1.5) * Math.PI * 0.5)) - 78 * Math.max(0, k - 0.5) * 2;
      const th = lerp(shut * (0.35 + 1.3 * k), wideOpen, op) * D;
      const d = add(mul(F, Math.cos(th)), mul(rad, Math.sin(th)));
      const n = sub(mul(F, Math.sin(th)), mul(rad, Math.cos(th)));
      const sl = long / N;
      const c = add(p, mul(d, sl / 2));
      const w = r * 0.8 * Math.sin(Math.PI * (0.3 + 0.68 * k)) * (1 + 0.25 * op);
      const tag = `${piece}${j}.${i}`;
      const W = (v: V3): V3 => add(mul(g.F, v[0]), add(mul(g.L, v[1]), [0, 0, v[2]]));
      M.leaf.set(tag, { c, n: W(g.whole.way(n)) });
      g.ellOn(M.skin, piece + j, c, mul(d, sl * 0.95), mul(lat, Math.max(0.7, w)), mul(n, 0.95), 0.5, tag);
      if ((o.teeth ?? 1) > 0 && op > 0.12 && i % 2 === 1) for (const s of [1, -1]) {
        const e = add(c, mul(lat, s * w * 0.95));
        const tl = (o.teeth ?? 1) * (3.6 + 1.4 * hash(j * 7 + i, s, 32));
        g.cone(M.tooth, piece + 't' + j, e, add(e, add(mul(n, tl * 0.85), add(mul(lat, s * tl * 0.5), mul(d, tl * 0.3)))), 1.15, 0.25, 0);
      }
      p = add(p, mul(d, sl));
    }
    tips.push(p);
  }
  if (open > 0.1 && !o.angles) {
    const tag = piece + 'throat';
    const W = g.W(add(at, mul(F, r * 0.4)));
    const w = add(mul(g.F, g.whole.way(F)[0]), add(mul(g.L, g.whole.way(F)[1]), [0, 0, g.whole.way(F)[2]]));
    (M as unknown as { eyes: Map<string, { at: V3; F: V3; r: number }> }).eyes.set(tag, { at: W, F: w, r: r * 0.95 });
    g.ellOn(M.throat, piece + 'th', add(at, mul(F, r * 0.12)), mul(F, r * 0.4), mul(U, r * 0.98), mul(A, r * 0.98), 0, tag);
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
/** THE V OF RIPPLES a thing leaves that swims just under: two arms of short broken dashes in the sky's colours, dark beside light, and the
 *  thin crust cracked along its way. Lies on the floor (never mirrored). `yaw` the way it goes. */
export function ripples(px: Px, x: number, y: number, yaw: number, long: number, seed = 1): void {
  const at = (f: number, l: number): readonly [number, number] => { const q = floorAt(yaw, f, l); return [x + q[0], y + q[1]]; };
  for (const s of [1, -1]) for (let k = 0; k < 4; k++) for (let t = 0; t < long; t += 1.2) {
    const q = t / long;
    if (hash(Math.floor(t / 7), k * 3 + s, seed) < 0.1 + q * 0.4 + k * 0.1) continue;
    const l = s * (4 + t * (0.5 - k * 0.1));
    const [X, Y] = at(18 - t - k * 7, l + Math.sin(t * 0.3 + k) * 0.8);
    const a = Math.round(235 * (1 - q) ** 0.5);
    dot(px, X, Y, k % 2 ? '#ecb888' : '#f6e6dc', q < 0.75 ? 2 : 1, a);
    if (k < 2) dot(px, X, Y + 2, '#2f2147', q < 0.5 ? 2 : 1, a);
  }
  // (the crack: it runs before it, forked)
  for (let b = 0; b < 2; b++) {
    let l = 0;
    for (let f = 14; f < 14 + 24 - b * 6; f += 0.6) {
      l += (b - 0.5) * 0.3 + (hash(Math.floor(f / 3), b, seed + 5) > 0.5 ? 0.42 : -0.42);
      if (hash(Math.floor(f / 2), b, seed + 8) < 0.2) continue;
      const [X, Y] = at(f, l);
      dot(px, X, Y, '#f1e4dd', f < 24 ? 2 : 1, 190);
      dot(px, X, Y + 1, '#33264e', 1);
    }
  }
}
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
/** WHERE IT GOES INTO THE WATER: its lowest dots broken up by the water's own, so that it lies in it and not on it. */
export function waterline(px: Px, deep: number, seed = 1): void {
  for (let x = 0; x < px.w; x++) {
    let y = px.h - 1;
    while (y >= 0 && !px.d[(y * px.w + x) * 4 + 3]) y--;
    if (y < 0) continue;
    const cut = Math.round(deep * (0.5 + 0.5 * Math.sin(x * 0.55 + seed)) + 2);
    for (let i = 0; i < cut; i++) px.d[((y - i) * px.w + x) * 4 + 3] = 0;
    if (hash(Math.floor(x / 3), 1, seed) < 0.7) dot(px, x, y - cut + 1, DROPS[1 + Math.floor(hash(x, 2, seed) * 3)], hash(x, 3, seed) < 0.3 ? 2 : 1);
    if (hash(x, 4, seed) < 0.16) dot(px, x, y - cut - 3 - hash(x, 5, seed) * 9, DROPS[Math.floor(hash(x, 6, seed) * 4)], 2);
  }
}
