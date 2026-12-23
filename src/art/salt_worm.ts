// THE WORM OF THE SALT FLAT, the desert's last boss: how he is built and how he is painted. Numbers in, colours out (tools/godot_salt.ts
// bakes him). Nothing of the game reads this file.
//   HIS HIDE is broken porcelain: rings of white glazed plates, each lapping the one behind it, chipped, crazed, some gone and dark
//   flesh there. ON HIS BACK whole reefs of crystal, rose and violet. NO EYES. HIS HEAD is five great plates that shut to a point, wound
//   round like a drill, and open like a hand, finger by finger; dark red within; far down his throat the enemy's pink burning to gold.
// HOW HE IS PAINTED: a true solid of flat pieces, seen as the game's camera sees (from above at 30 degrees), one dot of it to a picture
// pixel, lit from the upper left with his own shadow on him, in a few tones a material, no smoothing. HIS REFLECTION is the same solid
// turned over at the water (`mirror`): what the water sees of him is his underside, which no flipped picture has.
// Measures: tiles. a: across the screen to the right; b: along the ground toward the eye; z: up. A tile across is 45.25 picture pixels,
// toward the eye 22.63, up 39.19.
import { rnd } from './endless_splash';
import { band, clamp, hex, plateAt, ramp, step, vn } from './salt_flat';
import type { RGB } from './salt_flat';

export type V3 = readonly [number, number, number];
export const PXA = 45.255, PXB = 22.627, PXZ = 39.192;
const add = (p: V3, q: V3, k = 1): V3 => [p[0] + q[0] * k, p[1] + q[1] * k, p[2] + q[2] * k];
const sub = (p: V3, q: V3): V3 => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
const mul = (p: V3, k: number): V3 => [p[0] * k, p[1] * k, p[2] * k];
const dot = (p: V3, q: V3): number => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
const cross = (p: V3, q: V3): V3 => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
const norm = (p: V3): V3 => mul(p, 1 / (Math.hypot(...p) || 1));
const mixv = (p: V3, q: V3, k: number): V3 => add(mul(p, 1 - k), q, k);

const LIGHT = norm([-0.62, 0.3, 0.74]);
const EYE: V3 = [0, Math.sqrt(3) / 2, 0.5];

export const enum Mat { Plate, Flesh, Rose, Violet, Inner, Fire, Salt, Sky, Drop, Horn }
const PLATE = ramp('#2a2140', '#453860', '#6f6085', '#a090ac', '#cdbfc8', '#ebe2de', '#fffaf2');
const FLESH = ramp('#170b18', '#2a1022', '#43182c', '#642637', '#8a3a44');
const INNER = ramp('#1d0a18', '#360f22', '#58162c', '#7e2234', '#a83a42', '#cc6456');
const ROSE = ramp('#3a2146', '#663a62', '#96587a', '#c48794', '#e8bcb4', '#fff0e4');
const VIOLET = ramp('#271e4a', '#43357a', '#6c55a2', '#9c84c6', '#cdbce4', '#f8f2ff');
const SALTY = ramp('#4c4169', '#6b5c85', '#93819f', '#bba8b4', '#dccdc9', '#f2e8da', '#fffaf0');
const SKYFACE = ramp('#4e3f71', '#7a5680', '#a8687e', '#cf8a7c', '#ecb888', '#fdeec4');
const DROPS = ramp('#b093b4', '#dcc3cc', '#f6e6dc', '#fffdf6');
/** The enemy's fire (art/mkit.ts FLAME), its deepest gold white-hot. */
const FIRE = ramp('#3a0d2c', '#7a1058', '#c0206a', '#ff4f8a', '#ffb070', '#fff0a0', '#fffbe0');
const INK = hex('#0e0c24');
const RIM = hex('#ff4f8a');
export const RIM_A = 110;
/** Every colour he can be painted in, in one list (tools/godot_salt.ts: a picture of him is one byte a dot, its place in this list). */
export const INKS: readonly (readonly RGB[])[] = [PLATE, FLESH, INNER, FIRE, ROSE, VIOLET, SALTY, SKYFACE, DROPS, [INK]];

type Tri = { p: [V3, V3, V3]; n: [V3, V3, V3]; uv: [number, number][]; m: Mat; s: number };
/** A heap of flat pieces, built up and then painted once. */
export class Solid {
  tris: Tri[] = [];
  dots: { p: V3; r: number; k: number }[] = [];
  tri(a: V3, b: V3, c: V3, m: Mat, s = 0, uv: [number, number][] = [[0, 0], [1, 0], [0, 1]], n?: [V3, V3, V3]): void {
    if (!n) {
      const f = norm(cross(sub(b, a), sub(c, a)));
      n = [f, f, f];
    }
    this.tris.push({ p: [a, b, c], n, uv, m, s });
  }
  quad(a: V3, b: V3, c: V3, d: V3, m: Mat, s = 0): void {
    this.tri(a, b, c, m, s, [[0, 0], [1, 0], [1, 1]]);
    this.tri(a, c, d, m, s, [[0, 0], [1, 1], [0, 1]]);
  }
  /** A skin over (u, v), each 0 to 1. */
  skin(nu: number, nv: number, f: (u: number, v: number) => V3, m: Mat, s = 0, flat = false): V3[][] {
    const P: V3[][] = [];
    for (let i = 0; i <= nu; i++) P.push(Array.from({ length: nv + 1 }, (_, j) => f(i / nu, j / nv)));
    const N = P.map((row, i) => row.map((_, j) => norm(cross(sub(P[Math.min(nu, i + 1)][j], P[Math.max(0, i - 1)][j]), sub(P[i][Math.min(nv, j + 1)], P[i][Math.max(0, j - 1)])))));
    for (let i = 0; i < nu; i++)
      for (let j = 0; j < nv; j++) {
        const q: [number, number][] = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
        for (const t of [[0, 1, 2], [0, 2, 3]]) {
          const c = t.map((k) => q[k]);
          this.tri(P[c[0][0]][c[0][1]], P[c[1][0]][c[1][1]], P[c[2][0]][c[2][1]], m, s, c.map(([a, b]) => [a / nu, b / nv]), flat ? undefined : (c.map(([a, b]) => N[a][b]) as [V3, V3, V3]));
        }
      }
    return P;
  }
  /** The same with a thickness: `inner` gives the skin's other side, walled in all round. */
  thick(nu: number, nv: number, f: (u: number, v: number) => V3, inner: (u: number, v: number) => V3, m: Mat, wall: Mat, s = 0): void {
    const P = this.skin(nu, nv, f, m, s);
    const e: [number, number][] = [];
    for (let j = 0; j < nv; j++) e.push([0, j]);
    for (let i = 0; i < nu; i++) e.push([i, nv]);
    for (let j = nv; j > 0; j--) e.push([nu, j]);
    for (let i = nu; i > 0; i--) e.push([i, 0]);
    for (let k = 0; k < e.length; k++) {
      const [i, j] = e[k], [i2, j2] = e[(k + 1) % e.length];
      this.quad(P[i][j], P[i2][j2], inner(i2 / nu, j2 / nv), inner(i / nu, j / nv), wall, s);
    }
  }
  /** A six-sided crystal from `p` along `d`, `l` long, `r` thick. */
  crystal(p: V3, d: V3, l: number, r: number, m: Mat, seed: number): void {
    const t = norm(d);
    const x = norm(cross(t, Math.abs(t[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])), y = cross(t, x);
    const turn = rnd(seed, 1, 7) * 6;
    const ring = (h: number, k: number): V3[] => Array.from({ length: 6 }, (_, i) => {
      const a = turn + (i * Math.PI) / 3;
      const w = r * k * (0.85 + 0.3 * rnd(seed, i, 8));
      return add(add(add(p, t, h), x, Math.cos(a) * w), y, Math.sin(a) * w);
    });
    const a = ring(-0.15, 0.8), b = ring(l * (0.7 + 0.12 * rnd(seed, 2, 7)), 1), tip = add(add(p, t, l), x, r * 0.3);
    for (let i = 0; i < 6; i++) {
      const j = (i + 1) % 6;
      this.quad(a[i], a[j], b[j], b[i], m, seed + i);
      this.tri(b[i], b[j], tip, m, seed + i + 6);
    }
  }
  /** A slab of salt, `r` across, `th` thick, its wet face up along `up`: the sky still on it. */
  slab(c: V3, up: V3, turn: number, r: number, th: number, seed: number): void {
    const t = norm(up);
    const x0 = norm(cross(t, Math.abs(t[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])), y0 = cross(t, x0);
    const n = 5 + Math.floor(rnd(seed, 0, 21) * 2);
    const at = (i: number, h: number, k: number): V3 => {
      const a = turn + ((i + 0.5 * (rnd(seed, i % n, 22) - 0.5)) / n) * Math.PI * 2, w = r * k * (0.72 + 0.42 * rnd(seed, i % n, 23));
      return add(add(add(c, x0, Math.cos(a) * w * 1.25), y0, Math.sin(a) * w * 0.85), t, h);
    };
    for (let i = 0; i < n; i++) {
      const j = i + 1;
      // (its raised edge, white, round the wet face)
      this.quad(at(i, th / 2 + 0.05, 1), at(j, th / 2 + 0.05, 1), at(j, th / 2, 0.86), at(i, th / 2, 0.86), Mat.Salt, seed);
      this.tri(at(i, th / 2, 0.86), at(j, th / 2, 0.86), add(c, t, th / 2), Mat.Sky, seed);
      this.quad(at(i, th / 2 + 0.05, 1), at(j, th / 2 + 0.05, 1), at(j, -th / 2, 0.94), at(i, -th / 2, 0.94), Mat.Salt, seed + i);
      this.tri(at(i, -th / 2, 0.94), at(j, -th / 2, 0.94), add(c, t, -th / 2), Mat.Salt, seed + 40);
    }
  }
}

// --- HIS BODY --------------------------------------------------------------------------------------------------------------

/** A way through the air: its places `STEP` apart, its forward and his back's side at each. */
export type Way = { p: V3[]; t: V3[]; n: V3[]; len: number };
const STEP = 0.05;
export function way(pts: V3[], back: V3 | ((k: number) => V3)): Way {
  const dense: V3[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < 60; k++) {
      const u = k / 60, u2 = u * u, u3 = u2 * u;
      dense.push([0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u3)) as unknown as V3);
    }
  }
  dense.push(pts[pts.length - 1]);
  const p: V3[] = [dense[0]];
  let left = STEP;
  for (let i = 1; i < dense.length; i++) {
    let a = dense[i - 1];
    let l = Math.hypot(...sub(dense[i], a));
    while (l >= left && l > 0) (a = mixv(a, dense[i], left / l)), p.push(a), (l = Math.hypot(...sub(dense[i], a))), (left = STEP);
    left -= l;
  }
  const t = p.map((_, i) => norm(sub(p[Math.min(p.length - 1, i + 2)], p[Math.max(0, i - 2)])));
  const n = t.map((f, i) => {
    const u = typeof back === 'function' ? back(i / (t.length - 1)) : back;
    return norm(add(u, f, -dot(u, f)));
  });
  return { p, t, n, len: (p.length - 1) * STEP };
}
/** One ring of his plates (tiles). */
export const RING = 0.92;
/** A place on a way, `s` tiles along it; past either end it goes on straight. */
export function onWay(w: Way, s: number): { p: V3; t: V3; n: V3 } {
  const q = s / STEP, i = clamp(Math.round(q), 0, w.p.length - 1);
  return { p: add(w.p[i], w.t[i], (q - i) * STEP), t: w.t[i], n: w.n[i] };
}
/** What of him there is: measured back from his head's root (`m`, tiles), so that he keeps his plates and his reefs however he lies. */
export type Hide = {
  R: (m: number) => number;
  /** his first ring's free edge, in rings behind the root; which plates ring n has (the same number, the same plates) */
  first: number;
  id: (n: number) => number;
  /** each reef: how far back, round from his spine, how big, its own number */
  reefs: readonly (readonly [number, number, number, number])[];
  /** where his tail ends */
  end: number;
  seed: number;
};
/** His hide along `w`, his head's root at `S` on it. */
export function hide(o: Solid, w: Way, S: number, H: Hide): void {
  const at = (s: number, th: number, r: number): V3 => {
    const f = onWay(w, s), b = cross(f.t, f.n);
    return add(add(f.p, f.n, Math.cos(th) * r), b, Math.sin(th) * r);
  };
  const { seed } = H;
  const rad = (s: number): number => H.R(Math.max(0, S - s));
  // (only what is over the water, and a little under it)
  const over = (s: number): boolean => onWay(w, s).p[2] > -3.2;
  const L = Math.min(H.end, S + 1);
  const cuts = Math.ceil(L / 1.5);
  for (let c = 0; c < cuts; c++) {
    const m0 = (c * L) / cuts, m1 = ((c + 1) * L) / cuts;
    if (!over(S - m0) && !over(S - m1)) continue;
    o.skin(9, 28, (u, v) => {
      const m = m1 + (m0 - m1) * u;
      return at(S - m, v * Math.PI * 2, rad(S - m) * (0.86 + 0.02 * Math.sin(m * 22)));
    }, Mat.Flesh, seed);
  }
  const N = 9;
  for (let n = 0; (H.first + n - 1.5) * RING < H.end; n++) {
    const i = H.id(n), s0 = S - (H.first + n) * RING;
    if (!over(s0) && !over(s0 + RING)) continue;
    for (let j = 0; j < N; j++) {
      const id = seed * 131 + i * 17 + j;
      const h = (k: number): number => rnd(id, k, 61);
      if (h(0) < 0.055) continue;
      const c = ((j + 0.5 * (i & 1)) / N) * Math.PI * 2, half = (Math.PI / N) * (0.93 + 0.16 * h(1));
      const long = RING * (1.32 + 0.22 * h(2)), lift = 0.05 + 0.1 * h(3), lean = 0.09 * (h(4) - 0.5);
      // (u: 0 at his plate's free edge, toward his tail; 1 tucked under the next. Its free edge broken, a corner gone here and there)
      const f = (u: number, v: number, deep: number): V3 => {
        const chip = (0.2 * rnd(id, 10 + Math.round(v * 7), 62) + (Math.abs(v - (h(5) < 0.5 ? 0 : 1)) < 0.2 && h(6) < 0.45 ? 0.3 : 0)) * (1 - u);
        const side = (1 - 0.09 * rnd(id, 20 + Math.round(u * 5), 63)) * (1 - 0.16 * u);
        const s = Math.min(S, Math.max(S - H.end, s0 + (u + chip * 0.75) * long));
        const R = rad(s), r = R * (0.93 + (lift + 0.055) * (1 - u) + lean * (v - 0.5) + 0.035 * Math.sin(v * Math.PI)) - Math.min(deep, R * 0.2);
        return at(s, c + (v * 2 - 1) * half * side, r);
      };
      if (s0 > S || s0 + long < S - H.end) continue;
      o.thick(5, 7, (u, v) => f(u, v, 0), (u, v) => f(u, v, 0.13), Mat.Plate, Mat.Salt, id);
    }
  }
  // (his tail's end: a flail of crystal)
  if (over(S - H.end)) {
    const F = onWay(w, S - H.end + 0.55), B = cross(F.t, F.n);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4, k = i ? 0.42 + 0.3 * rnd(i, 1, 72) : 0;
      o.crystal(F.p, add(add(mul(F.t, -1), F.n, Math.cos(a) * k), B, Math.sin(a) * k), 1.75 - 0.85 * k - 0.3 * rnd(i, 2, 72), 0.2 - 0.07 * k, i % 3 ? Mat.Violet : Mat.Rose, 900 + i * 13);
    }
  }
  for (const [back, th, size, q] of H.reefs) {
    if (!over(S - back)) continue;
    const n = Math.round(9 + size * 9);
    for (let i = 0; i < n; i++) {
      const h = (j: number): number => rnd(q * 40 + i, j, seed + 71);
      const da = (h(0) + h(1) - 1) * 1.25 * size, dt = (h(2) + h(3) - 1) * 0.85 * size;
      const s = S - back + da, far = Math.hypot(da / 1.1, dt / 0.8) / size;
      if (s > S || s < S - H.end) continue;
      const F = onWay(w, s);
      const p = at(s, th + dt, rad(s) * 0.92), out = norm(sub(p, F.p));
      const d = add(add(out, F.t, -0.35 + 0.55 * da), cross(F.t, F.n), 0.5 * dt);
      const l = size * (0.55 + 1.15 * Math.max(0, 1 - far) + 0.35 * h(4));
      o.crystal(p, d, l, 0.075 + 0.1 * l * (0.7 + 0.6 * h(5)), (q + (h(6) < 0.18 ? 1 : 0)) % 2 ? Mat.Violet : Mat.Rose, seed * 77 + q * 50 + i * 13);
    }
  }
}

// --- HIS HEAD --------------------------------------------------------------------------------------------------------------

export const HEAD = { long: 5.5, fingers: 5 } as const;
/** His head, its root at `S` on `w`, `R` thick there; `open`: 0 shut like a drill, 1 open like a hand (each finger its own); `alike`:
 * every finger the same, for when he winds round. It bends with the way it goes. */
export function head(o: Solid, w: Way, S: number, R: number, open: readonly number[], turn: number, seed: number, alike = false): void {
  const rootF = onWay(w, S);
  const root = rootF.p, T = rootF.t, X = rootF.n, Y = cross(T, X);
  const F = (x: number): { p: V3; t: V3; x: V3; y: V3 } => { const f = x > 0 ? onWay(w, S + x) : { p: add(root, T, x), t: T, n: X }; return { p: f.p, t: f.t, x: f.n, y: cross(f.t, f.n) }; };
  const L = HEAD.long, NN = 40;
  const prof = (t: number): number => R * Math.pow(Math.max(0, 1 - t), 0.92) * (1 + 0.72 * t);
  const rdir = (a: number): V3 => add(mul(X, Math.cos(a)), Y, Math.sin(a));
  const most = Math.max(...open);
  for (let j = 0; j < HEAD.fingers; j++) {
    const op = open[j], base = turn + (j / HEAD.fingers) * Math.PI * 2;
    const twist = 2.3 * (1 - op) + 0.22 * op;
    // (the middle line of the finger: shut, it lies along the point; open, it is thrown out at the root and hooks in again at its tip)
    const line: { x: number; r: number; a: number }[] = [];
    let x = 0, r = R;
    for (let i = 0; i <= NN; i++) {
      const t = i / NN;
      const dx = L / NN, dr = prof(Math.min(1, t + 1 / NN)) - prof(t);
      const a0 = Math.atan2(dr, dx), l = Math.min(Math.hypot(dx, dr), 0.2);
      const a = a0 + op * (1.5 - 1.05 * t + 0.16 * Math.sin(t * Math.PI * 3));
      line.push({ x, r, a });
      x += Math.cos(a) * l;
      r += Math.sin(a) * l;
    }
    const at = (t: number, v: number, off: number): V3 => {
      const q = clamp(t) * NN, i = Math.min(NN - 1, Math.floor(q)), k = q - i;
      const A = line[i], B = line[i + 1];
      const lx = A.x + (B.x - A.x) * k, lr = A.r + (B.r - A.r) * k, la = A.a + (B.a - A.a) * k;
      const ang = base + twist * t;
      const G = F(lx), dir = (a: number): V3 => add(mul(G.x, Math.cos(a)), G.y, Math.sin(a));
      const out = dir(ang), side = dir(ang + Math.PI / 2);
      const nn = add(mul(out, Math.cos(la)), G.t, -Math.sin(la));
      const w0 = prof(t), be = (v * 2 - 1) * (Math.PI / HEAD.fingers) * (0.985 + 0.02 * op);
      const c = add(G.p, out, lr);
      return add(add(c, nn, w0 * (Math.cos(be) - 1) * (1 - 0.35 * op) + off), side, w0 * Math.sin(be));
    };
    // (its outside: five lapped shells of glaze, each with a keel, their edges broken; its point one long horn of salt)
    const thick = (t: number): number => 0.3 * (1 - t) + 0.05;
    const shells = 6;
    for (let q = shells - 1; q >= 0; q--) {
      const t0 = q / shells, long = q === shells - 1 ? 1 / shells : 1.35 / shells;
      const id = seed + (alike ? 0 : j * 31) + q * 7;
      const f = (u: number, v: number, deep: number): V3 => {
        const chip = 0.2 * rnd(id, 10 + Math.round(v * 8), 64) * (1 - u) + 0.5 * Math.abs(v - 0.5) * (1 - u);
        const t = Math.min(1, t0 + (u + chip) * long * 0.98);
        const keel = 0.17 * Math.max(0, 1 - Math.abs(v - 0.5) * 3.2) * (1 - 0.7 * t);
        return at(t, v, (0.17 * (1 - u) * (1 - 0.6 * t) + keel * op + 0.03 + (1 - op) * 0.42 * v * v * (1 - 0.75 * t)) - deep);
      };
      o.thick(7, 10, (u, v) => f(u, v, 0), (u, v) => f(u, v, 0.16), Mat.Plate, Mat.Salt, id);
    }
    // (its inside: dark red, ribbed across, a deep line down its middle)
    o.skin(46, 12, (u, v) => at(u, v, -thick(u) - 0.05 * Math.sin(u * 60) * (1 - u) + 0.1 * Math.max(0, 1 - Math.abs(v - 0.5) * 7) * (1 - u) * -1), Mat.Inner, j);
    for (const v of [0, 1]) o.skin(30, 1, (u, k) => at(u, v, -thick(u) * k), Mat.Horn, j);
    // (salt barbs down both its sides, laid in: shut, they lock like the teeth of a comb)
    for (let i = 1; i < 11; i++)
      for (const v of [0.05, 0.95]) {
        const t = i / 12, p = at(t, v, -thick(t)), q = at(t + 0.05, 0.5 + (v - 0.5) * 0.72, -thick(t) - 0.5 * (1 - 0.65 * t));
        o.crystal(p, sub(q, p), Math.hypot(...sub(q, p)), 0.085 * (1 - 0.5 * t), Mat.Horn, i + j * 20);
      }
  }
  // (THE FIRE seen in the seams while he is shut)
  if (most < 0.06) o.skin(30, 30, (u, v): V3 => { const G = F(u * L * 0.96), a = v * Math.PI * 2; return add(add(G.p, G.x, Math.cos(a) * prof(u) * 0.9), G.y, Math.sin(a) * prof(u) * 0.9); }, Mat.Fire, 1);
  // (HIS THROAT, going down and back into him in rings, burning at its end)
  const deep = 3.1;
  if (most > 0.05) o.skin(60, 40, (u, v) => {
    const a = v * Math.PI * 2;
    const rr = (R * (0.97 - 0.62 * Math.pow(u, 0.75))) * (1 + 0.075 * Math.sin(u * 52)) * (1 + 0.05 * Math.sin(a * 5));
    // (straight back along his own point, not round his neck's bend: it is looked into)
    // (and sinking as it goes back, down into his neck: so what burns at its end is seen from above)
    return add(add(add(root, T, -u * deep), rdir(a), rr), [0, 0, -0.85 * u ** 1.3]);
  }, Mat.Fire, 2);
  // (the flesh the fingers are rooted in, a thick lip round his throat)
  if (most > 0.2) o.skin(36, 10, (u, v) => {
    const a = u * Math.PI * 2, b = v * Math.PI * 2;
    return add(add(root, rdir(a), R * 1.02 + 0.27 * Math.cos(b)), T, 0.02 + 0.27 * Math.sin(b));
  }, Mat.Inner, 9);
  if (most > 0.05) o.skin(6, 24, (u, v) => add(add(add(root, T, -deep), rdir(v * Math.PI * 2), R * 0.4 * u), [0, 0, -0.85]), Mat.Fire, 3);
}

// --- THE BURST ------------------------------------------------------------------------------------------------------------

/** Slabs of the crust stood on edge round a hole at (0, 0), `r` across, `up` of the way up; `near`: only those before him, or behind. */
export function broken(o: Solid, r: number, n: number, seed: number, tall: number, up: number, near: boolean): void {
  for (let i = 0; i < n; i++) {
    const h = (k: number): number => rnd(i, k, seed);
    const t = ((i + 0.6 * (h(0) - 0.5)) / n) * Math.PI * 2;
    const d: V3 = [Math.cos(t), Math.sin(t), 0];
    if (d[1] > -0.12 !== near) continue;
    const size = (0.62 + 0.5 * h(1)) * tall;
    // (hinged up at the hole's edge: its wet face away from him, its white broken underside toward him)
    const tilt = (0.95 + 0.6 * h(2)) * Math.min(1, up * (0.8 + 0.5 * h(5)));
    const c = add([0, 0, 0], d, r + 0.28 + 0.35 * h(3));
    o.slab([c[0], c[1], size * 0.5 * Math.sin(tilt)], [d[0] * Math.sin(tilt), d[1] * Math.sin(tilt), Math.cos(tilt)], h(4) * 6, size, 0.2, seed * 10 + i);
  }
}
/** The water flung up in a crown round (0, 0), `t` of its time gone (0 to 1): torn blades of it leaping up and out, `high` at the most,
 * and the drops off their points; it comes apart as it falls. */
export function crown(o: Solid, r: number, high: number, n: number, seed: number, t01: number): void {
  const rise = Math.sin(Math.min(1, t01 * 1.12) * Math.PI) ** 0.6, spread = 0.35 + 1.15 * t01, torn = Math.round(100 * step(0.3, 0.95, t01));
  for (let i = 0; i < n; i++) {
    const h = (k: number): number => rnd(i, k, seed);
    const t = ((i + 0.7 * (h(0) - 0.5)) / n) * Math.PI * 2, tall = high * rise * (0.3 + 0.7 * h(1) ** 1.3), out = spread * (0.5 + 0.9 * h(2)), wide = 0.16 + 0.2 * h(3);
    const at = (u: number, v: number): V3 => {
      const w = wide * (1 - u) ** 0.7 * (v * 2 - 1), far = r + out * u ** 1.7;
      return [Math.cos(t) * far - Math.sin(t) * w, Math.sin(t) * far + Math.cos(t) * w, tall * (1 - (1 - u) ** 1.8)];
    };
    if (torn < 90) o.skin(14, 4, at, Mat.Drop, i + torn * 1000);
    for (let j = 0; j < 26; j++) {
      const q = (k: number): number => rnd(i * 50 + j, k, seed + 1);
      const p = at(0.55 + 0.45 * q(0), 0.5), l = q(1) * (0.3 + 1.5 * t01);
      o.dots.push({ p: [p[0] + Math.cos(t) * l + (q(2) - 0.5) * 0.5, p[1] + Math.sin(t) * l + (q(3) - 0.5) * 0.5, Math.max(0, p[2] + 0.5 * l * q(4) + 0.2 - 1.2 * t01 * t01 * q(5))], r: q(5) < 0.2 ? 4 : q(5) < 0.6 ? 3 : 2, k: q(4) });
    }
  }
}

// --- THE PAINTING --------------------------------------------------------------------------------------------------------

export type Picture = { w: number; h: number; x: number; y: number; d: Uint8Array };
type Buf = { w: number; h: number; z: Float32Array; t: Int32Array; u: Float32Array; v: Float32Array };

function raster(o: Solid, W: number, H: number, pr: (p: V3) => V3, keep: (z: number) => boolean): Buf {
  const B: Buf = { w: W, h: H, z: new Float32Array(W * H).fill(-1e9), t: new Int32Array(W * H).fill(-1), u: new Float32Array(W * H), v: new Float32Array(W * H) };
  o.tris.forEach((t, n) => {
    if (t.p[0][2] < 0 && t.p[1][2] < 0 && t.p[2][2] < 0) return;
    const [a, b, c] = t.p.map(pr);
    const den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
    if (Math.abs(den) < 1e-9) return;
    const x0 = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]) - 0.5)), x1 = Math.min(W - 1, Math.floor(Math.max(a[0], b[0], c[0]) - 0.5));
    const y0 = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]) - 0.5)), y1 = Math.min(H - 1, Math.floor(Math.max(a[1], b[1], c[1]) - 0.5));
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5 - c[0], py = y + 0.5 - c[1];
        const u = ((b[1] - c[1]) * px + (c[0] - b[0]) * py) / den, v = ((c[1] - a[1]) * px + (a[0] - c[0]) * py) / den;
        if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue;
        const z = u * a[2] + v * b[2] + (1 - u - v) * c[2], q = y * W + x;
        if (z <= B.z[q]) continue;
        if (!keep(u * t.p[0][2] + v * t.p[1][2] + (1 - u - v) * t.p[2][2])) continue;
        B.z[q] = z; B.t[q] = n; B.u[q] = u; B.v[q] = v;
      }
  });
  return B;
}

/** `o` as the game's camera sees it, or (`mirror`) as the still water shows it; cut to its own size, its middle (0, 0) at a = b = z = 0. */
/** `g`: its grain, 1 a dot to a picture pixel. */
export function paint(o: Solid, mirror = false, rim = true, g = 1): Picture {
  const s = mirror ? -1 : 1;
  const pr = (p: V3): V3 => [p[0] * PXA * g, (p[1] * PXB - s * p[2] * PXZ) * g, p[1] * EYE[1] + s * p[2] * EYE[2]];
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const grow = (p: V3): void => {
    if (p[2] < 0) return;
    const q = pr(p);
    x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
  };
  for (const t of o.tris) t.p.forEach(grow);
  for (const d of o.dots) grow(d.p);
  const ox = Math.floor(x0) - 4, oy = Math.floor(y0) - 4, W = Math.ceil(x1) + 4 - ox, H = Math.ceil(y1) + 6 - oy;
  const B = raster(o, W, H, (p) => { const q = pr(p); return [q[0] - ox, q[1] - oy, q[2]]; }, (z) => z >= 0);
  // (the light's own view of him, for his shadow on himself)
  const lx = norm(cross([0, 0, 1], LIGHT)), ly = cross(LIGHT, lx), LS = 26 * Math.max(0.6, g);
  let u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
  for (const t of o.tris) for (const p of t.p) { const u = dot(p, lx), v = dot(p, ly); u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
  if (u1 < u0) u0 = u1 = v0 = v1 = 0;
  const SW = Math.ceil((u1 - u0) * LS) + 4, SH = Math.ceil((v1 - v0) * LS) + 4;
  const S = raster(o, SW, SH, (p) => [(dot(p, lx) - u0) * LS + 2, (dot(p, ly) - v0) * LS + 2, dot(p, LIGHT)], () => true);
  const eye: V3 = [0, EYE[1], s * EYE[2]], halfway = norm(add(LIGHT, eye));
  const d = new Uint8Array(W * H * 4);
  const put = (q: number, c: RGB, a = 255): void => { d[q * 4] = c[0]; d[q * 4 + 1] = c[1]; d[q * 4 + 2] = c[2]; d[q * 4 + 3] = a; };
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const q = y * W + x;
      const n = B.t[q];
      if (n < 0) continue;
      const t = o.tris[n], u = B.u[q], v = B.v[q], k3 = 1 - u - v;
      const lerp3 = (a: readonly V3[]): V3 => [0, 1, 2].map((j) => a[0][j] * u + a[1][j] * v + a[2][j] * k3) as unknown as V3;
      const P = lerp3(t.p);
      let N = norm(lerp3(t.n));
      if (dot(N, eye) < 0) N = mul(N, -1);
      const uv = [0, 1].map((j) => t.uv[0][j] * u + t.uv[1][j] * v + t.uv[2][j] * k3);
      let shade = 1;
      {
        const X = Math.floor((dot(P, lx) - u0) * LS + 2), Y = Math.floor((dot(P, ly) - v0) * LS + 2), D = dot(P, LIGHT);
        if (S.z[Y * SW + X] > D + 0.13) shade = 0;
      }
      // (the dark of every fold: how much of him stands before it, close by)
      let occ = 0;
      for (let i = 0; i < 12; i++) {
        const an = i * 0.5236, rr = (i % 2 ? 5 : 11) * g;
        const X = x + Math.round(Math.cos(an) * rr), Y = y + Math.round(Math.sin(an) * rr);
        if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
        const dz = B.z[Y * W + X] - B.z[q];
        if (dz > 0.12 && dz < 2.2) occ += 1 / 12;
      }
      const diff = Math.max(0, dot(N, LIGHT)) * (shade ? 1 : 0.3);
      let k = 0.2 + 0.7 * diff + 0.17 * (N[2] * 0.5 + 0.5) - 0.34 * occ;
      let c: RGB;
      const spec = shade ? Math.max(0, dot(N, halfway)) : 0;
      switch (t.m) {
        case Mat.Plate: {
          // (glaze: a hard glint; fine crazing; its free edge worn to the raw white clay)
          const cz = plateAt(uv[0] * 3.1 + t.s * 3.7, uv[1] * 3.6 + t.s * 1.3, 90);
          if (cz.edge < 0.05 && cz.id % 3 !== 0) k -= 0.16;
          if (uv[0] < 0.07) k += 0.14;
          k += 0.1 + 0.04 * ((t.s * 7) % 3) - 0.04;
          c = band(PLATE, k, x, y, 0.22);
          if (spec > 0.972 && cz.edge > 0.05) c = PLATE[6];
          break;
        }
        case Mat.Flesh: c = band(FLESH, k, x, y); break;
        case Mat.Inner: {
          const root = t.s === 9 ? 0.6 : 1 - step(0.02, 0.5, uv[0]);
          k = 0.12 + 0.95 * (k - 0.1) + 0.12 * Math.sin(uv[0] * 60) + 0.22 * root;
          if (Math.abs(uv[1] - 0.5) < 0.03) k -= 0.2;
          c = band(INNER, k, x, y, 0.25);
          if (spec > 0.95) c = INNER[5];
          // (lit from below by what burns in his throat)
          if (t.s !== 9 && uv[0] < 0.17 && Math.sin(uv[0] * 60 + Math.abs(uv[1] - 0.5) * 3) > 0.62) c = FIRE[uv[0] < 0.06 ? 3 : 2];
          break;
        }
        case Mat.Fire: {
          if (t.s === 1) c = FIRE[3];
          else if (t.s === 3) c = FIRE[uv[0] < 0.75 ? 6 : 5];
          else {
            const rib = Math.sin(uv[0] * 52);
            // (his gullet's own dark flesh, ribbed; the fire far down it, its tongues running up between the folds)
            const lick = 0.3 * (vn(uv[1] * 11, 1.5, 86, 11) - 0.5) + 0.16 * (vn(uv[1] * 29, uv[0] * 6, 87, 29) - 0.5);
            const f = uv[0] + lick;
            if (f < 0.3) c = band(INNER, 0.1 + 0.3 * k + (rib > 0.2 ? 0.2 : rib < -0.4 ? -0.12 : 0) + 0.45 * uv[0], x, y, 0.2);
            else c = band(FIRE, 0.14 + 1.3 * (f - 0.3) + (rib > 0.2 ? 0.08 : rib < -0.5 ? -0.12 : 0), x, y, 0.2);
          }
          break;
        }
        case Mat.Rose: case Mat.Violet: {
          // (a facet of it is one tone, a paler line where two meet, lighter toward its point)
          k = 0.1 + 0.95 * diff + 0.16 * uv[1] + 0.22 * rnd(t.s, 3, 81) - 0.25 * occ;
          c = band(t.m === Mat.Rose ? ROSE : VIOLET, k + (uv[0] < 0.1 ? 0.2 : 0), x, y, 0.15);
          if (spec > 0.94) c = (t.m === Mat.Rose ? ROSE : VIOLET)[5];
          break;
        }
        case Mat.Sky: {
          const g = 0.42 + 0.3 * N[0] - 0.3 * N[2] + 0.24 * (P[1] * 0.5 - P[2]) * 0.6 % 0.5 + 0.7 * (vn(P[0] * 1.6 + t.s, (P[1] * 0.6 - P[2]) * 3.4, 83) - 0.5);
          c = band(SKYFACE, g, x, y, 0.3);
          break;
        }
        case Mat.Drop: {
          // (torn along its length, brightest at its edge and its point)
          const g = vn(uv[1] * 7 + (t.s % 1000) * 5, uv[0] * 2.2, 85);
          if (g < 0.16 + 0.5 * uv[0] + 0.006 * Math.floor(t.s / 1000)) continue;
          c = band(DROPS, 0.12 + 0.75 * uv[0] + 0.55 * (g - 0.45) + (Math.abs(uv[1] - 0.5) > 0.4 ? 0.3 : 0), x, y, 0.3);
          break;
        }
        case Mat.Horn: c = band(PLATE, k + 0.12, x, y, 0.2); break;
        default: c = band(SALTY, k + 0.1 + 0.14 * (vn(P[0] * 6, P[1] * 6 + P[2] * 6, 84) - 0.5), x, y, 0.3);
      }
      // (the thin seam of ink where one part of him ends in front of another)
      const r = B.z[q + 1], l = B.z[q - 1], up = B.z[q - W], dn = B.z[q + W];
      if (t.m !== Mat.Fire && t.m !== Mat.Drop && (r > B.z[q] + 0.42 || l > B.z[q] + 0.42 || up > B.z[q] + 0.42 || dn > B.z[q] + 0.42)) c = INK;
      put(q, c);
    }
  // (an enemy's edge of light, one pixel)
  if (rim) {
    const worm = (q: number): boolean => B.t[q] >= 0 && ![Mat.Salt, Mat.Sky, Mat.Drop].includes(o.tris[B.t[q]].m);
    for (let y = 1; y < H - 1; y++)
      for (let x = 1; x < W - 1; x++) {
        const q = y * W + x;
        if (B.t[q] < 0 && (worm(q - 1) || worm(q + 1) || worm(q - W) || worm(q + W))) put(q, RIM, RIM_A);
      }
  }
  for (const e of o.dots) {
    const p = pr(e.p), X = Math.round(p[0] - ox), Y = Math.round(p[1] - oy);
    for (let j = 0; j < e.r; j++)
      for (let i = 0; i < (e.r > 2 && (j === 0 || j === e.r - 1) ? e.r - 1 : e.r); i++) {
        const q = (Y + j) * W + X + i;
        if (X + i < 0 || X + i >= W || Y + j < 0 || Y + j >= H || p[2] < B.z[q]) continue;
        put(q, DROPS[1 + Math.min(2, Math.floor(e.k * 3))]);
      }
  }
  return { w: W, h: H, x: ox, y: oy, d };
}
