// WHAT THE LOBSTER AND THE CRANE SHARE (floor 13's double boss: art/lobster.ts, art/crane.ts): what they are made of, seven tones a stuff, and the small tools
// their painters and their moves are built with. They are ANIMALS: shell, horn, feather, skin; nothing of the yard's trade is on them.
// Lengths are the figures' own (39.19 a tile, the knight 58 high): x the way it faces, y to its left, z up. Angles in degrees.
import { ramp7 } from './anew_solid';
import type { Solid7 } from './anew_solid';
import { add, cross, dot, len, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

export const D = Math.PI / 180;
export const T3 = 39.191835884530846;
export const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
export const mixn = (a: number, b: number, k: number): number => a + (b - a) * k;
export const sm = (v: number): number => { const c = clamp(v); return c * c * (3 - 2 * c); };
export const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => {
  let p = add(c, mul(x, a));
  if (y) p = add(p, mul(y, b));
  if (z) p = add(p, mul(z, d));
  return p;
};
/** `a` made square to `to`. */
export const sq = (a: V3, to: V3): V3 => norm(sub(a, mul(to, dot(a, to))), norm(cross(to, Math.abs(to[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])));
/** Turned about `k` by `deg`. */
export const turn = (v: V3, k: V3, deg: number): V3 => {
  const c = Math.cos(deg * D), s = Math.sin(deg * D);
  return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c)));
};

// --- WHAT THEY ARE MADE OF: darkest first --------------------------------------------------------------------------------------------------------------
/** His shell: blue black, and the hard light on it. */
// (its darkest a deep blue, never near black: no plate has a black line round it)
export const SHELL = ramp7('#161c42', '#1a244c', '#202d5a', '#293b6b', '#3c5686', '#7c9cbc', '#eaf4f0');
/** The skin of his joints, under his tail, the roots of his limbs: rust. */
export const RUST = ramp7('#401628', '#4c1a28', '#662027', '#8a2a24', '#ae4428', '#d67a42', '#ffd29a');
/** His underside: pale, its shade violet and rose. */
export const PALE = ramp7('#3e2c4e', '#694a66', '#9c7074', '#c99c86', '#e8c8a0', '#f8e8c8', '#fffbee');
/** Teeth, thorns, knobs, the worn edge of a plate. */
export const HORN = ramp7('#33253c', '#594450', '#8c6e62', '#c09c74', '#e4c898', '#f8ecca', '#fffdf0');
/** Barnacles and lime. */
export const LIME = ramp7('#2c2a48', '#4a4866', '#747088', '#a09ca4', '#c8c4be', '#e8e6d8', '#fdfdf4');

/** Her feathers: white, their shade blue violet. */
export const WHITE = ramp7('#3a3a6c', '#5e6294', '#8f96bc', '#bcc2d6', '#e0e2e4', '#f7f5ea', '#fffef8');
/** The same with the low sun come through them, seen from under. */
export const GOLD = ramp7('#6a3444', '#985038', '#c47c34', '#e8ac44', '#f8d070', '#fdeaa8', '#fffbe0');
/** Her neck, her wings' ends, the plumes over her tail: black, blue where the light is. */
export const BLACK = ramp7('#14162e', '#191c38', '#212644', '#2d3554', '#435272', '#7088a6', '#d6e4ea');
/** Her crown. */
export const CROWN = ramp7('#4c0e22', '#681022', '#8a1224', '#b61a28', '#d92e2e', '#ee5a3c', '#ffb48a');
/** Her beak: horn, olive at its root. */
export const BEAK = ramp7('#4a4338', '#5a513c', '#6f6446', '#94865a', '#c4b47c', '#ecdfae', '#fffbe4');
/** Her legs: slate. */
export const LEG = ramp7('#1e233c', '#262c48', '#313a58', '#424c6c', '#5a6684', '#8696a8', '#dce8ea');

/** The enemy's own light, in an eye. */
export const BURN = ramp7('#5a0c4a', '#8a1058', '#c8206c', '#ff4f8a', '#ff8a8c', '#ffc890', '#fff6d0');
export const PINKED = ramp7('#4a0c48', '#7c1458', '#b82668', '#ee4c80', '#ff8290', '#ffbe9c', '#fff0cc');

/** A smooth line through `ps`, `n` places a stretch. */
export function through(ps: readonly V3[], n: number): V3[] {
  const out: V3[] = [];
  for (let i = 0; i + 1 < ps.length; i++) {
    const a = ps[Math.max(0, i - 1)], b = ps[i], c = ps[i + 1], d = ps[Math.min(ps.length - 1, i + 2)];
    for (let j = 0; j < n; j++) {
      const t = j / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)) as unknown as V3);
    }
  }
  out.push(ps[ps.length - 1]);
  return out;
}
/** A spike of `n` flat sides, its foot round `c`; `bent`: its point moved by. */
export function spike(b: Solid7, name: string, m: number, c: V3, way: V3, r: number, long: number, n = 5, bent?: V3, dk = 0): void {
  const w = norm(way), x = sq([0.3, 0.2, 1], w), y = cross(w, x), tip = bent ? add(at3(c, w, long), bent) : at3(c, w, long);
  const foot = Array.from({ length: n }, (_, j) => { const a = (j / n) * Math.PI * 2; return at3(c, x, Math.cos(a) * r, y, Math.sin(a) * r); });
  for (let j = 0; j < n; j++) b.tri(name, m, foot[j], foot[(j + 1) % n], tip, dk);
}
/** A figure's place: its middle over its floor point, and how it is turned (degrees: to its left, nose down, rolled to its right). */
export interface Place { x: number; y: number; z: number; yaw: number; pitch: number; roll: number }
/** A point of its own frame, over the floor. */
export function worldOf(P: Place, p: V3): V3 {
  const cy = Math.cos(P.yaw * D), sy = Math.sin(P.yaw * D), cp = Math.cos(P.pitch * D), sp = Math.sin(P.pitch * D), cr = Math.cos(P.roll * D), sr = Math.sin(P.roll * D);
  const r1: V3 = [p[0], p[1] * cr - p[2] * sr, p[1] * sr + p[2] * cr];
  const r2: V3 = [r1[0] * cp + r1[2] * sp, r1[1], -r1[0] * sp + r1[2] * cp];
  return [P.x + r2[0] * cy - r2[1] * sy, P.y + r2[0] * sy + r2[1] * cy, P.z + r2[2]];
}
/** And back: a point over the floor in its own frame. */
export function ownOf(P: Place, w: V3): V3 {
  const cy = Math.cos(P.yaw * D), sy = Math.sin(P.yaw * D), cp = Math.cos(P.pitch * D), sp = Math.sin(P.pitch * D), cr = Math.cos(P.roll * D), sr = Math.sin(P.roll * D);
  const a = w[0] - P.x, b = w[1] - P.y, c = w[2] - P.z, x = a * cy + b * sy, y = -a * sy + b * cy;
  const r1: V3 = [x * cp - c * sp, y, x * sp + c * cp];
  return [r1[0], r1[1] * cr + r1[2] * sr, -r1[1] * sr + r1[2] * cr];
}
/** Two bones from `a` to `b`, `la` and `lb` long, bent toward `pole`: where they meet, and where they end (no farther off than they reach). */
export function bones(a: V3, b: V3, la: number, lb: number, pole: V3): { mid: V3; end: V3 } {
  const way = sub(b, a), far = len(way) || 1, d = mul(way, 1 / far), L = clamp(far, Math.abs(la - lb) + 0.5, la + lb - 0.05), end = at3(a, d, L);
  const u = (la * la - lb * lb + L * L) / (2 * L);
  return { mid: at3(at3(a, d, u), sq(pole, d), Math.sqrt(Math.max(0, la * la - u * u))), end };
}

// --- KEYS ----------------------------------------------------------------------------------------------------------------------------------------------
/** How one gets from a key to the next: `in`: slow, then quick; `out`: quick, then slow; `lin`: even; `whip`: very slow, then very quick; `back`: a little past it and back; else soft at both ends. */
export type Ease = 'in' | 'out' | 'lin' | 'whip' | 'back';
const eased = (u: number, e?: Ease): number => (e === 'in' ? u * u : e === 'out' ? 1 - (1 - u) ** 2.4 : e === 'lin' ? u : e === 'whip' ? u ** 3.4 : e === 'back' ? 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2 : u * u * (3 - 2 * u));
function keyed<T>(t: number, keys: ReadonlyArray<readonly [number, T, Ease?]>, mix: (a: T, b: T, k: number) => T): T {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return mix(keys[i - 1][1], keys[i][1], eased((t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]), keys[i][2]));
  return keys[keys.length - 1][1];
}
/** A number, a point, a row of numbers at `t`, by its keys: [when, what, how it gets there]. */
export const KN = (t: number, keys: ReadonlyArray<readonly [number, number, Ease?]>): number => keyed(t, keys, mixn);
export const KV = (t: number, keys: ReadonlyArray<readonly [number, V3, Ease?]>): V3 => keyed(t, keys, (a, b, k): V3 => [mixn(a[0], b[0], k), mixn(a[1], b[1], k), mixn(a[2], b[2], k)]);
export const KA = (t: number, keys: ReadonlyArray<readonly [number, readonly number[], Ease?]>): number[] => keyed(t, keys, (a, b, k) => a.map((v, i) => mixn(v, b[i], k))) as number[];
/** He strains: a tremble from `a` to `b`. */
export const shake = (t: number, a: number, b: number, amp: number, k: number): number => (t > a && t < b ? amp * Math.sin(t * 150 + k * 2.1) : 0);

/** A way over the floor, in his own frame. */
export const ownWay = (P: Place, w: V3): V3 => ownOf({ ...P, x: 0, y: 0, z: 0 }, w);

/** WHAT IS IN THE FLOOR IS NOT SEEN: every piece cut off where it goes under `z0`; `only`: the parts whose names say so (all, if not given). */
export function cutFloor(b: Solid7, z0 = 0, only?: RegExp): void {
  const names = b.parts(), had = b.tris.splice(0), keep = only ? names.map((n) => !only.test(n)) : names.map(() => false);
  for (const t of had) {
    if (keep[t.g] || t.p.every((p) => p[2] >= z0)) { b.tris.push(t); continue; }
    if (t.p.every((p) => p[2] < z0)) continue;
    const out: { p: V3; u: number; v: number }[] = [], at = [0, 1, 2].map((i) => ({ p: t.p[i], u: t.uv[i * 2], v: t.uv[i * 2 + 1] }));
    for (let i = 0; i < 3; i++) {
      const a = at[i], c = at[(i + 1) % 3], ia = a.p[2] >= z0, ic = c.p[2] >= z0;
      if (ia) out.push(a);
      if (ia !== ic) { const k = (z0 - a.p[2]) / (c.p[2] - a.p[2]); out.push({ p: [mixn(a.p[0], c.p[0], k), mixn(a.p[1], c.p[1], k), z0], u: mixn(a.u, c.u, k), v: mixn(a.v, c.v, k) }); }
    }
    for (let i = 1; i + 1 < out.length; i++) b.tris.push({ ...t, p: [out[0].p, out[i].p, out[i + 1].p], uv: [out[0].u, out[0].v, out[i].u, out[i].v, out[i + 1].u, out[i + 1].v] });
  }
}
