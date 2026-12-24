// THE DROWNED EYE, "HE EATS THE FLOOR" (floor 10): the solids his drawn fight is painted from (tools/eye_fight_drawn.ts). NOT IN THE GAME: only that tool
// asks for this file. His own creature (his drawing, docs/ref/eye_drawing_from_owner_2026-11-07.jpg; his paints, eye_anew.ts R7): a head that splits down
// the middle, teeth down both edges, the eye on the end of the tongue. New: the head goes on into a worm's neck without an end; small eyes in his folds;
// what he has swallowed grown into his back; the stone he bites pieces out of; the water that sinks. No trunk, no shoulders, no arms at his sides.
//
// The space: X across the picture, Y up from the top of the stone, Z toward the camera; a length across is a dot at the hall's own distance. The camera
// looks down at 30 degrees, as the game's.
import { R7, type RGB3 } from './eye_anew';

export type V = [number, number, number];
type RGB = RGB3;
type M3 = [V, V, V];
export const C30 = Math.cos(Math.PI / 6);
const cl = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const sm = (a: number, b: number, v: number): number => { const u = cl((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const seven = (s: string): readonly RGB[] => s.split(' ').map(hex);
const mix = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const h3 = (x: number, y: number, z: number): number => {
  let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1274126177);
  n = Math.imul(n ^ (n >>> 13), 1103515245);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};
export function vn(x: number, y: number, z: number): number {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  let u = x - xi, v = y - yi, w = z - zi;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const a = lerp(lerp(h3(xi, yi, zi), h3(xi + 1, yi, zi), u), lerp(h3(xi, yi + 1, zi), h3(xi + 1, yi + 1, zi), u), v);
  const b = lerp(lerp(h3(xi, yi, zi + 1), h3(xi + 1, yi, zi + 1), u), lerp(h3(xi, yi + 1, zi + 1), h3(xi + 1, yi + 1, zi + 1), u), v);
  return lerp(a, b, w);
}
const dot = (a: V, b: V): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const add3 = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const norm = (a: V): V => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const smin = (a: number, b: number, k: number): number => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const smax = (a: number, b: number, k: number): number => -smin(-a, -b, k);
/** Rows are the thing's own axes in the world: its across, its up, its toward. */
const inn = (m: M3, p: V): V => [dot(m[0], p), dot(m[1], p), dot(m[2], p)];
export const out = (m: M3, q: V): V => [m[0][0] * q[0] + m[1][0] * q[1] + m[2][0] * q[2], m[0][1] * q[0] + m[1][1] * q[1] + m[2][1] * q[2], m[0][2] * q[0] + m[1][2] * q[1] + m[2][2] * q[2]];
/** Axes from a way up and a way toward. */
export const axes = (up: V, to: V): M3 => { const u = norm(up), x = norm(cross(u, to)); return [x, u, cross(x, u)]; };

const WOOD = seven('#0a0810 #18131b #2b2127 #453233 #64483c #8f6c4c #c9a672');
const IRON = seven('#07080e #10131f #1f2432 #343742 #54494a #865c44 #c69468');
const RAG = seven('#0b0b14 #1a1824 #2f2a36 #4a4247 #6d6159 #978974 #c8ba98');
const STONE = seven('#0c0a16 #1a1728 #2b273c #403b53 #5a5570 #7d778c #aca5b4');
const MOSS = seven('#0a0f14 #14201f #20352c #2f4c38 #476444 #6b8453 #a0ae74');
const MUD = seven('#08070e #14101a #251c24 #3a2b2c #544035 #7b6044 #b8955f');
const DEAD = seven('#0a1014 #15221f #24382f #3a5442 #587455 #86986c #c2c796');
const GOLD: readonly RGB[] = [[0, 0, 0], hex('#2c1a1c'), hex('#6a3a18'), hex('#b26a1a'), hex('#efa02c'), hex('#ffdc74')];
const THROUGH: readonly RGB[] = [hex('#4a0d1c'), hex('#8e2119'), hex('#d8501c'), hex('#ff8f30'), hex('#ffcb6c')];
export const IRIS = seven('#2a0614 #6e1022 #c02a20 #f0601c #ffa02a #ffd650 #fff8c8');
export const WATERS = seven('#0c0b1e #1b1836 #2f2b52 #474370 #6a6b98 #a3abc4 #eef2ec');

/** What each dot of the picture is. */
const M = { goo: 18, flow: 19, hide: 0, lip: 1, tooth: 2, throat: 3, tongue: 4, arm: 5, lid: 6, eye: 7, small: 8, wood: 9, iron: 10, rag: 11, stone: 12, dead: 13, mud: 14, melt: 15, raw: 16, wave: 17 } as const;
const RAMP = [R7.hide, R7.raw, R7.tooth, R7.maw, R7.tongue, R7.back, R7.lid, R7.sclera, R7.sclera, WOOD, IRON, RAG, STONE, DEAD, MUD, R7.melt, R7.raw, WATERS, R7.spit, WATERS];

interface Hit { m: number; q: V; s: number; phi: number; tag: number; o?: Solid }
interface Solid { c: V; R: number; d: (x: number, y: number, z: number) => number; at: (x: number, y: number, z: number, h: Hit) => void; soft?: boolean; id: number }

// --- his body ----------------------------------------------------------------------------------------------------------------------------------------
export function spline(pts: V[], n: number): V[] {
  const o: V[] = [], P = (i: number): V => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let k = 0; k <= n; k++) {
    const f = (k / n) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), t = f - i, [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
    o.push([0, 1, 2].map((m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t)) as V);
  }
  return o;
}
export interface TubeAt { pts: V[]; r: number[]; m: number; under?: V; n?: number; seed?: number; eyes?: number; torn?: boolean }
interface Tube extends Solid { P: V[]; rad: number[]; near: (x: number, y: number, z: number) => [number, number, number]; len: number[]; }
let ids = 1;
function tube(T: TubeAt): Tube {
  const n = T.n ?? Math.max(10, T.pts.length * 6), P = spline(T.pts, n), rad = P.map((_, i) => { const f = (i / n) * (T.r.length - 1), k = Math.min(T.r.length - 2, Math.floor(f)); return lerp(T.r[k], T.r[k + 1], f - k); });
  const len = [0];
  for (let i = 1; i <= n; i++) len.push(len[i - 1] + Math.hypot(...sub(P[i], P[i - 1])));
  // (four links to a ball, so that a far one costs one look)
  const G: { c: V; R: number; a: number; b: number }[] = [];
  for (let a = 0; a < n; a += 4) { const b = Math.min(n, a + 4), c = [0, 1, 2].map((m) => (P[a][m] + P[b][m]) / 2) as V; let R = 0; for (let i = a; i <= b; i++) R = Math.max(R, Math.hypot(...sub(P[i], c)) + rad[i]); G.push({ c, R, a, b }); }
  const near = (x: number, y: number, z: number): [number, number, number] => {
    let d = 1e9, bi = 0, bt = 0;
    for (const g of G) {
      if (Math.hypot(x - g.c[0], y - g.c[1], z - g.c[2]) - g.R > d) continue;
      for (let i = g.a; i < g.b; i++) {
        const a = P[i], b = P[i + 1], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], t = cl(((x - a[0]) * ux + (y - a[1]) * uy + (z - a[2]) * uz) / (ux * ux + uy * uy + uz * uz + 1e-6));
        const e = Math.hypot(x - a[0] - ux * t, y - a[1] - uy * t, z - a[2] - uz * t) - lerp(rad[i], rad[i + 1], t);
        if (e < d) { d = e; bi = i; bt = t; }
      }
    }
    return [d, bi, bt];
  };
  const c: V = [0, 0, 0]; for (const p of P) for (let m = 0; m < 3; m++) c[m] += p[m] / P.length;
  let R = 0; P.forEach((p, i) => { R = Math.max(R, Math.hypot(...sub(p, c)) + rad[i]); });
  const sd = T.seed ?? 1, under = T.under ? norm(T.under) : ([0, -1, 0] as V);
  const polar = (x: number, y: number, z: number): [number, number, number, number] => {
    const [d, i, t] = near(x, y, z), a = P[i], b = P[i + 1], w = norm(sub(b, a)), p: V = [x - lerp(a[0], b[0], t), y - lerp(a[1], b[1], t), z - lerp(a[2], b[2], t)];
    const e1 = norm(add3(under, w, -dot(under, w))), e2 = cross(w, e1);
    return [d, lerp(len[i], len[i + 1], t), Math.atan2(dot(p, e2), dot(p, e1)), lerp(rad[i], rad[i + 1], t)];
  };
  const big = T.m === M.hide;
  // (small eyes along him, on the sides one sees)
  const eyes: { p: V; r: number; lid: number }[][] = P.map(() => []);
  for (let k = 0; k < (T.eyes ?? 0); k++) { const i = Math.floor(h3(k, 31, sd) * (n - 1)), a = P[i], w = norm(sub(P[i + 1], a)), e1 = norm(add3([0, 0.72, 0.7], w, -dot([0, 0.72, 0.7], w))), e2 = cross(w, e1), an = (h3(k, 32, sd) - 0.5) * 2.7, f = h3(k, 33, sd), r = 3.6 + 9 * h3(k, 34, sd) ** 2.4; eyes[i].push({ r, lid: h3(k, 35, sd), p: [0, 1, 2].map((m) => a[m] + (P[i + 1][m] - a[m]) * f + (e1[m] * Math.cos(an) + e2[m] * Math.sin(an)) * (rad[i] + 1)) as V }); }
  const eyeNear = (x: number, y: number, z: number, i: number): [number, { p: V; r: number; lid: number } | null] => { let d = 1e9, b = null; for (let k = Math.max(0, i - 1); k <= Math.min(n - 1, i + 1); k++) for (const q of eyes[k]) { const e = Math.hypot(x - q.p[0], y - q.p[1], z - q.p[2]) - q.r; if (e < d) { d = e; b = q; } } return [d, b]; };
  const d = (x: number, y: number, z: number): number => {
    let [e, i, t] = near(x, y, z);
    if (e < 14) {
      const s = lerp(len[i], len[i + 1], t);
      if (big) e -= (Math.abs(vn(s * 0.028 + sd, x * 0.012, z * 0.02 + y * 0.012) - 0.5) * 22 - 5) * 0.8 + (vn(x * 0.09, y * 0.05, z * 0.09) - 0.5) * 5;
      else if (T.m === M.goo) { const q = lerp(rad[i], rad[i + 1], t); e += (vn(s * 0.045 + sd * 5, sd, 1) - 0.42) * q * 1.3 + (vn(x * 0.07, y * 0.07, z * 0.07 + sd) - 0.5) * q * 0.45; }
      else if (T.m === M.arm || T.m === M.tongue) e -= (vn(s * 0.05 + sd * 7, 1, 1) - 0.5) * 3.4 * Math.min(1, lerp(rad[i], rad[i + 1], t) / 16);
      if (T.eyes && e < 14) e = Math.min(e, eyeNear(x, y, z, i)[0]);
      if (T.torn && s < 26) e += (vn(x * 0.16, y * 0.16, z * 0.16) - 0.35) * (26 - s) * 0.9;
    }
    if (T.m === M.flow && e < 14) e += (vn(x * 0.06, y * 0.06, z * 0.06 + sd) - 0.5) * 16;
    return e * (T.m === M.flow ? 0.6 : 0.86);
  };
  return { c, R: R + 10, d, id: ids++, soft: T.m !== M.wood && T.m !== M.iron, P, rad, near, len, at: (x, y, z, h) => {
    const [, s, phi, r] = polar(x, y, z); h.m = T.m; h.s = s; h.phi = phi; h.tag = sd; h.q = [s, phi * r, r];
    if (T.torn && s < 13) h.m = M.raw;
    if (T.eyes) { const [e, i] = near(x, y, z), [k, b] = eyeNear(x, y, z, i); if (b && k < 1.2 && e > -9) { h.m = M.small; h.s = b.lid; h.phi = b.r; h.q = sub([x, y, z], b.p); } }
  } };
}

/** His head: where its root is, its own axes, how far each half is laid open (degrees), how far they turn their insides to the camera. */
export interface HeadAt { p: V; ax: M3; open: [number, number]; face?: number; k?: number; fire?: number; wrecks?: boolean; eyes?: number; seed?: number; mound?: number; melt?: number; /** how broad his root is (else by how far he is open) */ base?: number; /** the neck: from his root on down */ neck?: V[]; neckR?: number[]; twist?: number }
export const HEAD = { high: 288, out: 128, deep: 118 } as const;
interface Fang { r: V; t: V; w: number }
interface Head { S: Solid; fire: V; root: V; half: (side: number, q: V) => V; ax: M3 }
const D2R = Math.PI / 180;
function head(A: HeadAt): Head {
  const K = A.k ?? 1, H = HEAD.high, T = HEAD.out, W = HEAD.deep, face = (A.face ?? 34) * D2R, sd = A.seed ?? 3, melt = A.melt ?? 0;
  // each half: turned about the root, laid out by its own angle, its inside turned to the camera; [across from the seam, up, toward]
  const ways = [-1, 1].map((s, i) => {
    const a = A.open[i] * D2R, f = face * sm(0, 34, A.open[i]);
    // (its own axes in the head's space: u away from the seam, v up along it, w toward)
    const u0: V = [s * Math.cos(f), 0, -Math.sin(f)], w0: V = [s * Math.sin(f), 0, Math.cos(f)], v0: V = [0, 1, 0];
    const u: V = add3([u0[0] * Math.cos(a), u0[1] * Math.cos(a), u0[2] * Math.cos(a)], v0, -Math.sin(a)), v: V = add3([u0[0] * Math.sin(a), 0, u0[2] * Math.sin(a)], v0, Math.cos(a));
    return [u, v, w0] as M3;
  });
  const tall = [0.94, 1.05];
  // (a petal: narrow at the root, widest a third of the way up, drawn to a point)
  const hill = 1 - sm(4, 40, (A.open[0] + A.open[1]) / 2), root0 = A.base ?? lerp(0.62, 1.12, hill);
  const prof = (v: number, h: number): number => (v < 0 ? root0 : lerp(root0, 1.04, sm(0, 0.42, v / h)) * (1 - Math.pow(Math.min(1.4, v / h), 2.3)));
  const HALF = -36;
  const shell = (i: number, u: number, v: number, w: number): [number, number] => {
    const h = H * tall[i], bend = 16 * (Math.max(0, v) / h) ** 2; u += bend;
    const pr = Math.max(-0.4, prof(v, h)), r = Math.hypot(u / T, w / W), rc = Math.hypot(u / (T * 0.76), w / (W * 0.72)), pc = Math.max(-0.4, prof(v + 14, h * 0.93));
    let o = (r - pr) * 96; const skinOut = o; o = smax(o, bend - u, 12); o = smax(o, HALF * 2.2 - v, 30);
    const cav = Math.max((rc - pc) * 74, HALF - 10 - v);
    return [smax(o, -cav, 9), u < -6 || (skinOut > -5 && u > 16) || (hill > 0.7 && (u > 7 || skinOut > -9)) ? 60 : cav];
  };
  // HIS TEETH: down both edges of either half, two rows, crooked, no two alike; they lean over the seam and a little out
  const fangs: Fang[][][] = [0, 1].map((i) => [1, -1].map((e) => {
    const L: Fang[] = [], h = H * tall[i];
    const gape = 0.62 + 0.38 * sm(0, 26, A.open[i]);
    for (let v = 8, n = 0; v < h * 0.88; n++) {
      const g = h3(n, i * 2 + e, sd), pr = Math.max(0.05, prof(v, h)), big = (n + i) % 3 === 0 ? 1.45 : 0.85, l = (18 + 24 * g) * big * gape * (0.55 + 0.6 * Math.min(1, pr * 1.3)), b = 16 * (v / h) ** 2;
      const w0 = e * W * (pr * 0.9), r: V = [-b + 5, v, w0], t: V = [-b - l, v + (h3(n, 5, sd + i) - 0.35) * l * 0.7, w0 + e * l * (0.26 + 0.3 * h3(n, 6, sd + e))];
      if (h3(n, 8, sd + i * 3 + e) > 0.07) L.push({ r, t, w: 5.2 + l * 0.115 });
      if (n % 2 === 0) { const l2 = l * 0.55; L.push({ r: [-b + 4, v + 7, w0 * 0.83], t: [-b - l2, v + 10, w0 * 0.78], w: 4 + l2 * 0.1 }); }
      v += 13 + 9 * h3(n, 7, sd);
    }
    return L;
  }));
  const teeth = (i: number, u: number, v: number, w: number): number => {
    if (u > 34 || u < -92) return 60;
    const L = fangs[i][w > 0 ? 0 : 1]; let d = 60;
    for (const f of L) {
      if (Math.abs(f.r[1] - v) > 58) continue;
      const a = f.r, x = f.t[0] - a[0], y = f.t[1] - a[1], z = f.t[2] - a[2], k = cl(((u - a[0]) * x + (v - a[1]) * y + (w - a[2]) * z) / (x * x + y * y + z * z));
      // (hooked: its middle hangs back)
      const s = Math.sin(k * Math.PI) * 3.4, e = Math.hypot(u - a[0] - x * k, v - a[1] - y * k + s, w - a[2] - z * k) - f.w * (1 - k) ** 0.8 - 0.35;
      if (e < d) d = e;
    }
    return d;
  };
  const nk = A.neck ? tube({ pts: A.neck.map((p) => [p[0], p[1], p[2]] as V), r: A.neckR ?? [104, 92, 88], m: M.hide, seed: sd, n: 30 }) : null;
  const local = (x: number, y: number, z: number): V => { const q = inn(A.ax, [x - A.p[0], y - A.p[1], z - A.p[2]]); return [q[0] / K, q[1] / K, q[2] / K]; };
  // WHAT HE HAS SWALLOWED, grown into his back: spears, a ladder, a banner's pole, a ship's ribs
  const junk: { a: V; b: V; r: number; m: number; i: number }[] = [];
  if (A.wrecks !== false) {
    const J = (i: number, a: V, b: V, r: number, m: number = M.wood): void => { junk.push({ a, b, r, m, i }); };
    J(0, [88, 150, 40], [214, 236, 66], 2.6); J(0, [96, 120, 10], [196, 176, 58], 2.4); J(0, [70, 190, 0], [150, 296, 10], 2.6); J(0, [214, 236, 66], [232, 249, 70], 4.4, M.iron);
    for (const e of [0, 1]) J(1, [70 + e * 4, 190 - e * 3, 40 - e * 26], [196 + e * 4, 262 - e * 3, 54 - e * 26], 2.6); for (let n = 0; n < 6; n++) { const k = 0.2 + n * 0.15; J(1, [70 + 126 * k, 190 + 72 * k, 41 + 14 * k], [74 + 126 * k, 187 + 72 * k, 13 + 14 * k], 1.9); }
    J(1, [92, 70, 66], [228, 128, 92], 5); J(1, [92, 96, 40], [180, 176, 96], 2.4); J(1, [180, 176, 96], [190, 186, 103], 4, M.iron);
  }
  // HIS SMALL EYES in the folds
  const small: { p: V; r: number; i: number; n: V; lid: number }[] = [];
  for (let n = 0; n < (A.eyes ?? 46); n++) { const i = n & 1, v = 20 + 220 * h3(n, 21, sd) ** 0.8, a = (h3(n, 22, sd) * 1.5 - 0.35), pr = prof(v, H * tall[i]), b = 16 * (v / (H * tall[i])) ** 2, r = 3.2 + 6.5 * h3(n, 23, sd) ** 2; if (pr < 0.12) continue; const u = Math.cos(a) * T * pr - b, w = Math.sin(a) * W * pr; if (u < 12) continue; small.push({ p: [u, v, w], r, i, n: norm([Math.cos(a), 0.25, Math.sin(a)]), lid: h3(n, 24, sd) }); }
  const cap = (q: V, a: V, b: V): number => { const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], k = cl(((q[0] - a[0]) * x + (q[1] - a[1]) * y + (q[2] - a[2]) * z) / (x * x + y * y + z * z)); return Math.hypot(q[0] - a[0] - x * k, q[1] - a[1] - y * k, q[2] - a[2] - z * k); };
  const rootAt = (q: V): number => (Math.hypot(q[0] / 1.25, (q[1] + 40) / 0.6, q[2]) - 92 * (A.base ? 0.86 : 1)) * 0.6;
  let what = 0, qi = 0, ql: V = [0, 0, 0], tg = 0;
  const D = (x: number, y: number, z: number, tell: boolean): number => {
    const p = local(x, y, z); let d = 1e9;
    // (melting: he runs down and out)
    if (melt) { p[1] = p[1] / (1 - 0.62 * melt); p[0] = p[0] / (1 + 0.28 * melt); }
    let skin = rootAt(p), cavs = 1e9, wh = 0;
    for (let i = 0; i < 2; i++) {
      const q = inn(ways[i], p);
      if (tell) q[0] += 0;
      const [s, cav] = shell(i, q[0], q[1], q[2]); cavs = Math.min(cavs, cav);
      if (s < skin + 40) {
        skin = smin(skin, s, 34);
        if (tell && s < 12) { wh = 1 + i; }
      }
      const t = teeth(i, q[0], q[1], q[2]);
      if (t < d) { d = t; if (tell) { what = M.tooth; qi = i; ql = q; } }
      for (const j of junk) if (j.i === i) { const e = cap(q, j.a, j.b) - j.r; if (e < d) { d = e; if (tell) { what = j.m; qi = i; ql = q; } } }
      for (const s2 of small) if (s2.i === i) { const e = Math.hypot(q[0] - s2.p[0], q[1] - s2.p[1], q[2] - s2.p[2]) - s2.r; if (e < d) { d = e; if (tell) { what = M.small; qi = i; ql = q; tg = small.indexOf(s2); } } }
    }
    // (the root is hollow too: his gullet)
    const gul = Math.max(Math.hypot(p[0] / 1.05, p[2]) - 46, -44 - p[1], hill > 0.7 ? p[1] - 40 : -99);
    skin = smax(skin, -gul, 12);
    if (nk) { const e = nk.d(x, y, z) / K; const blk = smax(e, -Math.max(Math.hypot(p[0], p[2]) - 44, -44 - p[1]), 10); skin = smin(skin, blk, 40); }
    if (skin < 16) {
      // HIS SKIN hangs in running folds, thick at their lower ends; lumps
      const f = Math.abs(vn(p[0] * 0.055 + sd, p[1] * 0.012, p[2] * 0.055) - 0.5) * 2, g = vn(p[0] * 0.026, p[1] * 0.03, p[2] * 0.026 + 9);
      const inside = Math.max(0, 1 - Math.max(0, Math.min(cavs, gul)) / 14);
      skin -= (Math.min(1, f * 2.4) * 8 - 6 + (g - 0.5) * 12) * (1 - inside) + inside * (Math.abs(vn(p[0] * 0.02, p[1] * 0.075, p[2] * 0.02 + 5) - 0.5) * 9 - 2);
    }
    if (skin < d) { d = skin; if (tell) { const q = wh ? inn(ways[wh - 1], p) : p; ql = q; qi = wh; const c = Math.min(cavs, gul); what = c < 7 ? M.throat : c < 27 && wh && q[0] < 26 ? M.lip : M.hide; } }
    return d * K * 0.62;
  };
  let R = 330 * K; const c = add3(A.p, A.ax[1], 90 * K);
  if (nk) { const far = Math.hypot(...sub(nk.c, c)) + nk.R; if (far > R) R = far; }
  const S: Solid = { c, R, soft: true, id: ids++, d: (x, y, z) => D(x, y, z, false), at: (x, y, z, h) => {
    what = 0; D(x, y, z, true); h.m = what; h.q = ql; h.tag = tg; h.s = ql[1]; h.phi = Math.atan2(ql[2], ql[0]);
    if (what === M.small) { const s = small[tg], a = inn(A.ax, [0, 0, 1]); void a; const w: V = sub(ql, s.p); h.s = s.lid; h.q = w; h.phi = s.r; h.tag = qi; }
  } };
  const half = (i: number, q: V): V => { const m = ways[i], p: V = [m[0][0] * q[0] + m[1][0] * q[1] + m[2][0] * q[2], m[0][1] * q[0] + m[1][1] * q[1] + m[2][1] * q[2], m[0][2] * q[0] + m[1][2] * q[1] + m[2][2] * q[2]]; return add3(A.p, out(A.ax, [p[0] * K, p[1] * K, p[2] * K])); };
  return { S, fire: add3(A.p, A.ax[1], 8 * K), root: A.p, half, ax: A.ax };
}

/** His eye: its middle, where it looks, how wide its lids are (0 shut), how thin its pupil; its size. */
export interface EyeAt { p: V; look: V; lids?: number; slit?: number; k?: number; roll?: number; burst?: number }
function eyeball(E: EyeAt): Solid {
  const K = E.k ?? 1, w = norm(E.look), side0 = norm(cross([0, 1, 0], w)), r = E.roll ?? 0, up0 = cross(w, side0), side = norm(add3([side0[0] * Math.cos(r), side0[1] * Math.cos(r), side0[2] * Math.cos(r)], up0, Math.sin(r))), up = cross(w, side), ax: M3 = [side, up, w], open = E.lids ?? 1;
  const RX = 56, RY = 31, RZ = 34;
  const lens = (q: V, g: number): number => { const k0 = Math.hypot(q[0] / (RX + g), q[1] / (RY + g), q[2] / (RZ + g)), k1 = Math.hypot(q[0] / (RX + g) ** 2, q[1] / (RY + g) ** 2, q[2] / (RZ + g) ** 2); return k1 > 1e-6 ? (k0 * (k0 - 1)) / k1 : -RY; };
  // (the lids: an almond cut out of a thick skin; the corners drawn to points)
  const gap = (q: V): number => { const a = Math.max(0, 1 - (q[0] / 49) ** 2); return Math.abs(q[1] + 1.5) - (q[1] > -1.5 ? 23 : 19) * a * open; };
  const D = (x: number, y: number, z: number): [number, number] => {
    const q = inn(ax, [x - E.p[0], y - E.p[1], z - E.p[2]]); for (let i = 0; i < 3; i++) q[i] /= K;
    const ball = lens(q, 0) ; let lid = lens(q, 7 + 2.2 * Math.sin(q[1] * 0.42)); const g = q[2] > 0 ? gap(q) : 9;
    lid = smax(lid, -g * 0.8, 6);
    const horn = Math.hypot(Math.max(0, Math.abs(q[0]) - 58), q[1], q[2] * 0.8) - 8 + Math.max(0, Math.abs(q[0]) - 58) * 0.3; lid = smin(lid, horn, 12);
    return [ball, lid];
  };
  return { c: E.p, R: 82 * K, soft: true, id: ids++, d: (x, y, z) => { const [a, b] = D(x, y, z); return Math.min(a, b) * K * 0.72; }, at: (x, y, z, h) => {
    const [a, b] = D(x, y, z), q = inn(ax, [x - E.p[0], y - E.p[1], z - E.p[2]]); h.q = [q[0] / K, q[1] / K, q[2] / K]; h.m = a < b ? M.eye : M.lid; h.s = E.slit ?? 5; h.phi = E.burst ?? 0; h.tag = 1;
  } };
}

// --- what he spits out ---------------------------------------------------------------------------------------------------------------------------------
type Bit = { k: 'box'; c: V; h: V; m: number } | { k: 'cap'; a: V; b: V; r: number; m: number } | { k: 'wheel'; c: V; r: number; ax: number };
export interface ThingAt { kind: 'wagon' | 'ram' | 'mast' | 'plank' | 'chunk'; p: V; ax: M3; k?: number; seed?: number; r?: number; /** where on the stone it was */ from?: [number, number] }
const BITS: Record<string, Bit[]> = {
  wagon: (() => { const b: Bit[] = [{ k: 'box', c: [0, 0, 0], h: [52, 2.6, 26], m: M.wood }];
    for (const s of [-1, 1]) { b.push({ k: 'box', c: [0, 14, s * 26], h: [52, 3.2, 1.8], m: M.wood }, { k: 'box', c: [-4, 23, s * 26], h: [47, 2.8, 1.8], m: M.wood }, { k: 'box', c: [s * 51, 11, 0], h: [1.8, 12, 26], m: M.wood }); for (const x of [-44, -15, 15, 44]) b.push({ k: 'box', c: [x, 12, s * 27.5], h: [2.4, 14, 1.8], m: M.iron }); for (const x of [-30, 30]) if (!(s > 0 && x > 0)) b.push({ k: 'wheel', c: [x, -6, s * 34], r: 22, ax: 2 }); }
    b.push({ k: 'cap', a: [52, 0, 10], b: [118, -10, 6], r: 2.6, m: M.wood }, { k: 'cap', a: [52, 0, -10], b: [104, -14, -8], r: 2.6, m: M.wood }); return b; })(),
  ram: (() => { const b: Bit[] = [{ k: 'cap', a: [-86, 0, 0], b: [78, 0, 0], r: 12, m: M.wood }, { k: 'cap', a: [80, 0, 0], b: [96, 0, 0], r: 15, m: M.iron }, { k: 'cap', a: [96, 0, 0], b: [110, -3, 0], r: 9, m: M.iron }]; for (const x of [-64, -22, 22, 58]) b.push({ k: 'box', c: [x, 0, 0], h: [3.6, 13.6, 13.6], m: M.iron }); for (const x of [-46, 40]) b.push({ k: 'cap', a: [x, 0, -30], b: [x, 0, 30], r: 3, m: M.wood }); return b; })(),
  mast: [{ k: 'cap', a: [-120, 0, 0], b: [120, 0, 0], r: 8.5, m: M.wood }, { k: 'cap', a: [48, 0, -62], b: [54, 0, 66], r: 4.6, m: M.wood }, { k: 'cap', a: [51, -5, 40], b: [-30, -9, 8], r: 1.5, m: M.rag }, { k: 'cap', a: [48, 5, -50], b: [-44, 9, 4], r: 1.4, m: M.rag }, { k: 'box', c: [-70, 0, 0], h: [4, 10, 10], m: M.iron }, { k: 'box', c: [84, 0, 0], h: [4, 9.6, 9.6], m: M.iron }],
  plank: [{ k: 'box', c: [0, 0, 0], h: [34, 1.8, 6], m: M.wood }],
};
function thing(T: ThingAt): Solid {
  const K = T.k ?? 1, sd = T.seed ?? 1;
  if (T.kind === 'chunk') {
    // (a piece of the stone, bitten off: its paving on top, its broken underside)
    const r = T.r ?? 96, pl = (q: V): number => { const a = Math.atan2(q[2], q[0]), e = Math.hypot(q[0], q[2]) - r * (0.86 + 0.26 * vn(Math.cos(a) * 2.2 + 5, Math.sin(a) * 2.2 + 5, sd)); return smax(smax(e, q[1], 2), -q[1] - 40 + 14 * vn(q[0] * 0.05, 3, q[2] * 0.05) + Math.max(0, e + 40) * 0.5, 6); };
    return { c: T.p, R: r * 1.35 * K, id: ids++, d: (x, y, z) => { const q = inn(T.ax, [x - T.p[0], y - T.p[1], z - T.p[2]]); return pl([q[0] / K, q[1] / K, q[2] / K]) * K * 0.75; }, at: (x, y, z, h) => { const q = inn(T.ax, [x - T.p[0], y - T.p[1], z - T.p[2]]); h.m = M.stone; h.q = [q[0] / K + (T.from?.[0] ?? 0), q[1], q[2] / K + (T.from?.[1] ?? 0)]; h.tag = q[1] > -1.5 ? 2 : 3; } };
  }
  const B = BITS[T.kind];
  const D = (q: V): [number, number] => {
    let d = 1e9, n = 0;
    B.forEach((b, i) => {
      let e: number;
      if (b.k === 'box') { const x = Math.abs(q[0] - b.c[0]) - b.h[0] - (h3(Math.floor(q[2] / 7), i, sd) - 0.5) * 6 * (b.h[0] > 30 ? 1 : 0), y = Math.abs(q[1] - b.c[1]) - b.h[1], z = Math.abs(q[2] - b.c[2]) - b.h[2]; e = Math.hypot(Math.max(x, 0), Math.max(y, 0), Math.max(z, 0)) + Math.min(Math.max(x, y, z), 0); }
      else if (b.k === 'cap') { const x = b.b[0] - b.a[0], y = b.b[1] - b.a[1], z = b.b[2] - b.a[2], k = cl(((q[0] - b.a[0]) * x + (q[1] - b.a[1]) * y + (q[2] - b.a[2]) * z) / (x * x + y * y + z * z)); e = Math.hypot(q[0] - b.a[0] - x * k, q[1] - b.a[1] - y * k, q[2] - b.a[2] - z * k) - b.r; if (b.r > 7 && b.m === M.wood) e += (vn(q[0] * 0.05, Math.atan2(q[1], q[2]) * 2, i) - 0.5) * 3; }
      else { const x = q[0] - b.c[0], y = q[1] - b.c[1], z = Math.abs(q[2] - b.c[2]), r = Math.hypot(x, y), a = Math.atan2(y, x), rim = Math.max(Math.abs(r - b.r + 2.4) - 2.8, z - 2.6), sp = Math.max(Math.abs(Math.sin(a * 4)) * r * 0.25 - 1.7, r - b.r, z - 1.6); e = Math.min(rim, sp * 0.8, Math.max(r - 5, z - 4.5)); }
      if (e < d) { d = e; n = i; }
    });
    return [d, n];
  };
  const loc = (x: number, y: number, z: number): V => { const q = inn(T.ax, [x - T.p[0], y - T.p[1], z - T.p[2]]); return [q[0] / K, q[1] / K, q[2] / K]; };
  return { c: T.p, R: 135 * K, id: ids++, d: (x, y, z) => D(loc(x, y, z))[0] * K * 0.85, at: (x, y, z, h) => { const q = loc(x, y, z), [, n] = D(q), b = B[n]; h.m = b.k === 'wheel' ? M.wood : b.m; h.q = q; h.tag = n + sd * 20; h.s = q[0]; } };
}
/** One of the drowned: his feet, the way he faces, how far he leans, his arms, how far he is out of the mud. */
export interface ManAt { p: V; face?: number; lean?: number; arms?: [number, number]; k?: number; seed: number; ax?: M3; legs?: number }
function man(m: ManAt): Solid {
  const k = m.k ?? 1.28, cf = Math.cos(m.face ?? 0), sf = Math.sin(m.face ?? 0), g1 = h3(m.seed, 1, 7), g2 = h3(m.seed, 2, 7), [a1, a2] = m.arms ?? [g1, g2], ln = m.lean ?? 0.3;
  const cap = (x: number, y: number, z: number, a: V, b: V, r: number): number => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], t = cl(((x - a[0]) * ux + (y - a[1]) * uy + (z - a[2]) * uz) / (ux * ux + uy * uy + uz * uz)); return Math.hypot(x - a[0] - ux * t, y - a[1] - uy * t, z - a[2] - uz * t) - r; };
  const D = (x: number, y: number, z: number): [number, number] => {
    let q: V = [x - m.p[0], y - m.p[1], z - m.p[2]]; if (m.ax) q = inn(m.ax, q);
    let X = (q[0] * cf - q[2] * sf) / k; const Y = q[1] / k, Z = (q[0] * sf + q[2] * cf) / k - Math.max(0, Y - 14) * ln; X -= Math.max(0, Y - 12) * (g1 - 0.5) * 0.4;
    let e = Math.min(cap(X, Y, Z, [0, 19, 0], [0, 28, 0], 5.4), cap(X, Y, Z, [-3, 17, 0], [-4 - g1 * 2, 8, 3], 2.7), cap(X, Y, Z, [-4 - g1 * 2, 8, 3], [-4, 0, -1], 2.3), cap(X, Y, Z, [3, 17, 0], [4 + g2 * 2, 8, 4], 2.7), cap(X, Y, Z, [4 + g2 * 2, 8, 4], [5, 0, 1], 2.3)), p: number = Math.abs(X) < 7 && Y > 10 && Y < 19 ? M.rag : M.dead;
    e = Math.min(e, cap(X, Y, Z, [-6.5, 29, 0], [-11, 24 + a1 * 10, 5], 2.3), cap(X, Y, Z, [-11, 24 + a1 * 10, 5], [-9, 20 + a1 * 24, 15], 1.9), cap(X, Y, Z, [6.5, 29, 0], [11, 23 + a2 * 9, 5], 2.3), cap(X, Y, Z, [11, 23 + a2 * 9, 5], [9, 18 + a2 * 22, 16], 1.9));
    if (m.seed % 3) { const s = m.seed % 3 === 1 ? cap(X, Y, Z, [9, 18 + a2 * 22, 16], [13, 40 + a2 * 20, 27], 1.1) : cap(X, Y, Z, [9, 2 + a2 * 22, 14], [9, 52 + a2 * 18, 20], 0.9); if (s < e) { e = s; p = M.iron; } }
    const hd = Math.hypot(X, (Y - 37) * 0.86, Z - 3) - 4.8; if (hd < e) { e = hd; p = M.dead; }
    const hl = Math.min(Math.max(Math.hypot(X, Y - 39, Z - 2) - 6, 38 - Y), cap(X, Y, Z, [-6.5, 38.6, 3], [6.5, 38.6, 3], 1.1)); if (hl < e) { e = hl; p = M.iron; }
    return [e * k * 0.8, p];
  };
  return { c: add3(m.p, m.ax ? m.ax[1] : [0, 1, 0], 26 * k), R: 46 * k, id: ids++, d: (x, y, z) => D(x, y, z)[0], at: (x, y, z, h) => { h.m = D(x, y, z)[1]; h.tag = m.seed; h.q = [x - m.p[0], y - m.p[1], z - m.p[2]]; } };
}

// --- the stone he eats -----------------------------------------------------------------------------------------------------------------------------------
/** His stone's half width and half depth; how thick; the water under its edge. */
export const FIELD = { x: 320, z: 206, thick: 58, water: -24 } as const;
/** What is bitten out: where, how wide, how deep (toward). `left`: the only part that is left (an island) instead. */
export interface Bite { x: number; z: number; rx: number; rz: number }
export interface StoneAt { bites?: Bite[]; isle?: Bite; hop?: { x: number; z: number; r: number; up: number; seed: number }; pillars?: boolean; cracks?: { x: number; z: number; r: number }[] }
/** Which sett a place lies on: they lie corner to the camera, 32 across, 32 deep. */
const P0 = 32.46, PA = 0.11, PB = 0.43;
const settMid = (i: number, j: number): [number, number] => { const a = i + 0.5 + PA, b = j + 0.5 + PB; return [((a - b) * P0) / 2, ((a + b) * P0) / 2]; };
const sett = (x: number, z: number): [number, number, number] => { const a = (x + z) / P0 - PA, b = (z - x) / P0 - PB, i = Math.floor(a), j = Math.floor(b), fa = a - i, fb = b - j; return [i, j, Math.min(fa, 1 - fa, fb, 1 - fb) * 22]; };
/** How far a place is outside a bite (below 0: in it): scalloped as his teeth went in, one deeper, one less. */
export function biteAt(b: Bite, x: number, z: number, sd = 0): number {
  const u = (x - b.x) / b.rx, w = (z - b.z) / b.rz, a = Math.atan2(w, u), n = Math.round((b.rx + b.rz) / 15), f = (a / (Math.PI * 2)) * n + 50.5, i = Math.floor(f), t = f - i - 0.5, deep = (12 + 24 * h3(i, Math.round(b.x), 31 + sd)) * (0.75 + 0.75 * Math.abs(Math.sin(a)));
  return (Math.hypot(u, w) - 1) * Math.min(b.rx, b.rz) - deep * (1 - Math.min(1, Math.abs(t) * 2.05)) ** 0.8 + (vn(x * 0.09, z * 0.09, 4) - 0.5) * 6;
}
function stone(S: StoneAt): Solid {
  const hop = S.hop;
  const plan = (x: number, z: number): number => {
    let e = Math.max(Math.abs(x) - FIELD.x, Math.abs(z) - FIELD.z) + (vn(x * 0.05, z * 0.05, 2) - 0.5) * 4;
    if (S.isle) e = Math.max(e, -biteAt2(S.isle, x, z));
    for (const b of S.bites ?? []) if (Math.abs(x - b.x) < b.rx + 60 && Math.abs(z - b.z) < b.rz + 60) e = smax(e, -biteAt(b, x, z), 3);
    return e;
  };
  // (an island: the same marks, but bitten from outside)
  const biteAt2 = (b: Bite, x: number, z: number): number => { const u = (x - b.x) / b.rx, w = (z - b.z) / b.rz, a = Math.atan2(w, u), n = 17, f = (a / (Math.PI * 2)) * n + 50.5, i = Math.floor(f), t = f - i - 0.5; return (1 - Math.hypot(u, w)) * Math.min(b.rx, b.rz) - (6 + 20 * h3(i, 3, 77)) * (1 - Math.min(1, Math.abs(t) * 2.2)) + 10 * Math.sin(a * 3 + 1) + (vn(x * 0.09, z * 0.09, 4) - 0.5) * 6; };
  const hops = (i: number, j: number): number => { if (!hop) return 0; const [x, z] = settMid(i, j), r = Math.hypot(x - hop.x, z - hop.z) / hop.r; if (r > 1 || h3(i, j, hop.seed) < 0.12 + r * 0.5) return 0; return hop.up * (1.15 - r) * (0.35 + 0.9 * h3(i, j, hop.seed + 1)); };
  const PIL: V[] = [[-230, 0, -120], [-20, 0, -140], [210, 0, -110], [-250, 0, 130], [-70, 0, 120], [120, 0, 135], [262, 0, 120]];
  let tag = 0;
  const D = (x: number, y: number, z: number): number => {
    if (y > 60 + (hop?.up ?? 0) * 1.6) return Math.max(y - 40 - (hop?.up ?? 0) * 1.6, Math.abs(x) - 340, Math.abs(z) - 226) * 0.8;
    let d = 1e9;
    {
      const e = plan(x, z); tag = 0;
      const [i, j] = sett(x, z); let top = y;
      if (e > -9 && ((S.bites?.length ?? 0) || S.isle)) top += Math.max(0, e + 9) * 0.55 * h3(i, j, 12); // (broken down toward the edge)
      if (hop) { const u = hops(i, j); if (u > 2) top = Math.max(top, y + 20); }
      const row = Math.floor(y / 13), cut = (h3(Math.floor((x + z) / 30 + (row & 1) * 0.5), row, 5) - 0.5) * 5;
      d = smax(Math.max(e + cut * sm(0, -6, y), -y - FIELD.thick), top, 1.5) * 0.7;
      if (S.pillars) for (const p of PIL) { const r = Math.hypot(x - p[0], z - p[2]) - 34 - 12 * sm(-90, -58, y) - (Math.floor(y / 19) & 1) * 2 - (h3(Math.floor(y / 19), Math.floor(Math.atan2(z - p[2], x - p[0]) * 3), 9) - 0.5) * 5; const e2 = Math.max(r, y + 50) * 0.75; if (e2 < d) { d = e2; tag = 1; } }
    }
    if (hop && Math.hypot(x - hop.x, z - hop.z) < hop.r + 40 && y < hop.up * 1.6 + 40) {
      const [a0, b0] = sett(x, z);
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
        const i = a0 + a, j = b0 + b, u = hops(i, j); if (u <= 2) continue;
        const [cx, cz] = settMid(i, j), tx = (h3(i, j, 41) - 0.5) * 0.9, tz = (h3(i, j, 42) - 0.5) * 0.9, X = x - cx, Z = z - cz, Y = y - u + X * tx + Z * tz, A = (X + Z) * 0.7071, B = (Z - X) * 0.7071;
        const e = Math.max(Math.abs(A) - 10.6, Math.abs(B) - 10.6, Math.abs(Y + 5) - 5) * 0.72; if (e < d) { d = e; tag = 5; }
      }
    }
    return d;
  };
  return { c: [0, -120, 0], R: 560, id: ids++, d: D, at: (x, y, z, h) => { D(x, y, z); h.m = M.stone; h.q = [x, y, z]; h.tag = tag === 5 ? 5 : tag === 1 ? 1 : hop && y < -6 && y > -24 && hops(...(sett(x, z).slice(0, 2) as [number, number])) > 2 ? 6 : y > -4.6 && !(hop && hops(...(sett(x, z).slice(0, 2) as [number, number])) > 2) ? 0 : y > -19 ? 3 : 1; h.s = plan(x, z); } };
}

/** The water coming back: one long front, across the picture, its face to the camera; `z` its foot, going toward the camera. */
export interface WaveAt { z: number; high: number; x0: number; x1: number }
function wave(w: WaveAt): Solid {
  const B0 = FIELD.water, top = (x: number): number => w.high * (0.84 + 0.22 * vn(x * 0.005, 3, 1) + 0.05 * vn(x * 0.03, 5, 1)) * sm(w.x0 - 40, w.x0 + 160, x) * sm(w.x1 + 40, w.x1 - 160, x);
  const D = (x: number, y: number, z: number): number => { const h = Math.max(4, top(x)), k = (y - B0) / h, Z = z - w.z - (vn(x * 0.012, 1, 7) - 0.5) * 90, curl = 92 * Math.max(0, k) ** 3 - 40 * Math.sin(Math.min(1, Math.max(0, k)) * 3.1) + 30 * (1 - Math.min(1, Math.max(0, k))) ** 3, front = Z - curl - (vn(x * 0.035, y * 0.012, 3) - 0.5) * 16; return Math.max(smax(front, y - B0 - h + 9 * vn(x * 0.07, 1, z * 0.07) + h * 0.62 * (Math.max(0, 40 - Z) / 150) ** 1.7, 26), -Z - 150, B0 - 8 - y) * 0.5; };
  return { c: [(w.x0 + w.x1) / 2, 40, w.z - 20], R: (w.x1 - w.x0) / 2 + 190, id: ids++, d: D, at: (x, y, z, h) => { h.m = M.wave; h.q = [x, y, z]; h.s = (y - B0) / Math.max(20, top(x)); h.tag = 0; const k = cl(h.s); h.phi = z - w.z - (vn(x * 0.012, 1, 7) - 0.5) * 90 - 92 * k ** 3 + 40 * Math.sin(k * 3.1) - 30 * (1 - k) ** 3; } };
}

// --- the whole picture ---------------------------------------------------------------------------------------------------------------------------------------
export interface Lamp { p: V; r: number; k: number; /** how wide its glow lies on the water */ sea?: number }
export interface Plate { w: number; h: number; dark: Uint8Array; lit: Uint8Array; /** where the stone's middle is on it, and dots to a length */ x: number; y: number; k: number }
export interface Sprite { w: number; h: number; d: Uint8Array; ax: number; ay: number }
export interface SceneAt {
  w: number; h: number;
  /** Dots to a length; the place of the world that is the picture's middle. */
  k: number; mid: V;
  stone?: StoneAt | null; heads?: HeadAt[]; eyes?: EyeAt[]; tubes?: TubeAt[]; things?: ThingAt[]; men?: ManAt[];
  lamps?: Lamp[];
  /** The water: how high; how black; whether there is any. */
  water?: number | null; dark?: number; mud?: number; dusk?: number;
  heroes?: { s: Sprite; p: V; tint?: number }[];
  /** Water thrown up: a ring (or a line) it goes up from. */
  spray?: SprayAt[]; strings?: [V, V, number][]; drops?: { p: V; r: number; n: number; seed: number; c?: 'water' | 'slime' | 'stone' | 'raw'; up?: number }[];
  drips?: number; seed?: number; shape?: boolean; waves?: { x: number; z: number; r: number; k: number }[];
  /** Black closing round it, and how small the ring of light is. */
  shut?: number;
  wave?: WaveAt; back?: BackAt; cut?: number;
  /** A shade on the stone before the thing itself: from, to, how wide. */
  shades?: [V, V, number][];
  /** Him in pieces (eye_bog.ts), painted already: how far he is, his colours; the same as the water sees him; his shade. */
  him?: (v: { w: number; h: number; k: number; mid: V; sea: number | null }) => { t: Float32Array; c: Float32Array; m: { t: Float32Array; c: Float32Array } | null; dark: (p: V) => boolean };
  /** What stands there of the place (the obelisks): a picture, its foot, over the stone or in the water. */
  stand?: { s: Sprite; p: V }[];
  /** Where his eye has burst: what flies from it, how far. */
  burst?: [V, number][];
  /** Slime lying on the stone: where, how far it ran. */
  splats?: [number, number, number][];
  /** Slime (or water) along a way through the air. */
  streams?: { pts: V[]; r: number; n: number; seed: number; water?: boolean }[];
}
/** What lies under it all where nothing of the scene is: a picture of the same size; and how deep the scene's things stand in it. */
export interface BackAt { d: Uint8ClampedArray; w: number; h: number }
export interface SprayAt { p: V; rx: number; rz: number; up: number; n: number; seed: number; out?: number; a0?: number; a1?: number; slime?: boolean }
const VIEW: V = [0, -0.5, -C30], TOCAM: V = [0, 0.5, C30], UP: V = [0, C30, -0.5];
export const tubeM = M;

export function paint(sc: SceneAt, plate: Plate | null, step = 1): { w: number; h: number; d: Uint8ClampedArray } {
  const W = Math.ceil(sc.w / step), H = Math.ceil(sc.h / step), K = sc.k / step, L0 = W * H;
  const col = new Float32Array(L0 * 3), dep = new Float32Array(L0).fill(1e9), obj = new Uint8Array(L0), mt = new Uint8Array(L0).fill(255), gl = new Float32Array(L0);
  const S: Solid[] = [], heads = (sc.heads ?? []).map(head);
  if (sc.stone !== null) S.push(stone(sc.stone ?? {}));
  for (const h of heads) S.push(h.S);
  for (const t of sc.tubes ?? []) S.push(tube(t));
  for (const e of sc.eyes ?? []) S.push(eyeball(e));
  for (const t of sc.things ?? []) S.push(thing(t));
  for (const m of sc.men ?? []) S.push(man(m));
  if (sc.wave) S.push(wave(sc.wave));
  const sea = sc.water === undefined ? FIELD.water : sc.water, mudY = sc.mud ?? -1e9, dusk0 = sc.dusk ?? 1, night = sc.dark ?? 0.84;
  const lamps: Lamp[] = [...(sc.lamps ?? [])];
  heads.forEach((h, i) => { const f = sc.heads![i].fire ?? 1; if (f > 0) lamps.push({ p: h.fire, r: 120 * (sc.heads![i].k ?? 1), k: f, sea: 0 }); });
  const mudAt = (x: number, z: number): number => mudY + (vn(x * 0.013, 1, z * 0.018) - 0.5) * 44 + (vn(x * 0.05, 2, z * 0.07) - 0.5) * 9;
  const hit: Hit = { m: 0, q: [0, 0, 0], s: 0, phi: 0, tag: 0 };
  let last: Solid | null = null, prev: Solid | null = null;
  const field = (list: Solid[], x: number, y: number, z: number): number => {
    let d = 1e9; last = null; const p0 = prev;
    // (what was nearest a moment ago is asked first: most of the others then need no asking)
    if (p0 && Math.hypot(x - p0.c[0], y - p0.c[1], z - p0.c[2]) - p0.R < 30 && list.includes(p0)) { d = p0.d(x, y, z); last = p0; }
    for (const s of list) { if (s === last && s === p0) continue; const b = Math.hypot(x - s.c[0], y - s.c[1], z - s.c[2]) - s.R; if (b > d) continue; if (b > 30) { if (b < d) { d = b; last = null; } continue; } const e = s.d(x, y, z); if (e < d) { d = e; last = s; } }
    if (last) prev = last; return d;
  };
  const whole = (x: number, y: number, z: number): number => { let d = field(S, x, y, z); if (mudY > -1e8) { const e = (y - mudAt(x, z)) * 0.7; if (e < d) { d = e; last = null; } } return d; };
  const onPic = (p: V): [number, number, number] => { const q = sub(p, sc.mid); return [W / 2 + q[0] * K, H / 2 - dot(q, UP) * K, -dot(p, TOCAM)]; };
  // --- light
  const Ld = norm([-0.6, 0.72, 0.36]);
  const net = (x: number, y: number, z: number): number => { const a = vn(x * 0.027, z * 0.018 + y * 0.024, 3.1), b = vn(x * 0.062, z * 0.04 + y * 0.05, 8.3); return Math.max(1 - Math.abs(a - 0.5) * 7, (1 - Math.abs(b - 0.5) * 8) * 0.7, 0); };
  const seaGold = (x: number, z: number): number => { let k = 0; for (const l of lamps) if (l.sea) { const d = Math.hypot(x - l.p[0], (z - l.p[2]) * 0.9) / l.sea; k += l.k * sm(1, 0.1, d + 0.16 * (vn(x * 0.02, z * 0.03, 5) - 0.5)); } return k; };
  const stoneTex = (x: number, z: number, into: number[]): boolean => {
    if (!plate) return false;
    const px = Math.floor(plate.x + x * plate.k), py = Math.floor(plate.y + z * 0.5 * plate.k); if (px < 0 || py < 0 || px >= plate.w || py >= plate.h) return false;
    const o = (py * plate.w + px) * 3; into[0] = plate.dark[o]; into[1] = plate.dark[o + 1]; into[2] = plate.dark[o + 2]; return true;
  };
  /** The place's own water: dark, and as it is with his light under it. */
  const seaTex = (x: number, z: number, k: number): RGB => {
    const g = cl(k, 0, 1.4);
    if (plate) {
      // (never his stone in it: a place under the stone takes the open water behind it)
      let sx = plate.x + x * plate.k, sy = plate.y + (z * 0.5 - (sea ?? 0) * C30) * plate.k; const top = plate.y - FIELD.z * 0.5 * plate.k - 14, span = (top - 1) * 2;
      sy = ((sy % span) + span) % span; if (sy > top - 1) sy = span - sy; if (sx < 0) sx = -sx; if (sx >= plate.w) sx = 2 * plate.w - 2 - sx;
      const o = (cl(Math.floor(sy), 0, plate.h - 1) * plate.w + cl(Math.floor(sx), 0, plate.w - 1)) * 3, L = (plate.lit[o] + plate.lit[o + 1]) / 510, u = cl(k * 1.12), m = u <= 0.02 ? 0 : cl((L - (1.02 - u * 0.86)) * 7);
      // (far out only the bright cords of the net; near him all of it: never a brown between the two)
      return [0, 1, 2].map((i) => plate.dark[o + i] * (1 - m) + plate.lit[o + i] * m * (0.8 + 0.3 * u)) as unknown as RGB;
    }
    const n = net(x, 0, z), t = Math.floor(cl(n * 2 + 1 + g * 2, 0, 6)); return mix(WATERS[t], GOLD[4], g * n * 0.8);
  };
  const march = (list: Solid[], ox: number, oy: number, t0: number, t1: number): number => {
    // (a ray of the camera: from t0 on; t runs away from the camera)
    let t = t0;
    for (let i = 0; i < 170 && t < t1; i++) {
      const x = ox, y = oy * C30 + t * -0.5, z = -oy * 0.5 + t * -C30; let d = field(list, x, y, z);
      if (mudY > -1e8) { const e = (y - mudAt(x, z)) * 0.7; if (e < d) { d = e; last = null; } }
      if (d < 0.32) return t; t += Math.max(0.3, d);
    }
    return 1e9;
  };
  const shadow = (p: V, n: V, L: V, far: number, soft: number, from = 4): number => {
    let k = 1, t = from;
    for (let i = 0; i < 26 && t < far; i++) { const d = whole(p[0] + n[0] * 2.5 + L[0] * t, p[1] + n[1] * 2.5 + L[1] * t, p[2] + n[2] * 2.5 + L[2] * t); if (d < 0.6) return 0; k = Math.min(k, (soft * d) / t); t += Math.max(4, d); }
    return cl(k);
  };
  const tone = (v: number): number => (v > 0.86 ? 6 : v > 0.66 ? 5 : v > 0.45 ? 4 : v > 0.25 ? 3 : v > 0.07 ? 2 : v > -0.14 ? 1 : 0);
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const tx: number[] = [0, 0, 0];
  const shade = (o: number, p: V, own: Solid | null, X: number, Y: number): void => {
    // the way it faces
    const e = 1.1, f = (a: number, b: number, c: number): number => whole(p[0] + a * e, p[1] + b * e, p[2] + c * e), a1 = f(1, -1, -1), a2 = f(-1, -1, 1), a3 = f(-1, 1, -1), a4 = f(1, 1, 1);
    let n = norm([a1 - a2 - a3 + a4, -a1 - a2 + a3 + a4, -a1 + a2 - a3 + a4]);
    if (own) own.at(p[0], p[1], p[2], hit); else { hit.m = M.mud; hit.q = p; hit.tag = 0; hit.s = 0; }
    const m = hit.m, q = hit.q, tube = m === M.arm || m === M.tongue, flesh = own?.soft ?? false;
    mt[o] = m; const near0 = 0; void near0;
    const dith = (BAY[(Y & 3) * 4 + (X & 3)] / 15 - 0.5) * 0.045;
    // its own surface
    let furrow = 0;
    if (m === M.hide || m === M.throat || m === M.lip) { const r1 = Math.abs(vn(q[0] * 0.09, q[1] * 0.022, q[2] * 0.09) - 0.5) * 2, r2 = vn(q[0] * 0.19, q[1] * 0.07, q[2] * 0.19); furrow = r1 < 0.09 ? 1 : 0; n = norm([n[0] + (r2 - 0.5) * 0.7, n[1] + (vn(q[0] * 0.17, q[1] * 0.06 + 7, q[2] * 0.17) - 0.5) * 0.6, n[2] + (r1 - 0.4) * 0.35]); }
    else if (tube) { const c0 = vn(Math.cos(hit.phi) * 2.2, Math.sin(hit.phi) * 2.2, hit.s * 0.02 + hit.tag * 7), f0 = vn(hit.phi * 0.7, 0, hit.s * 0.11 + hit.tag * 3); furrow = Math.abs(f0 - 0.5) < 0.03 ? 1 : 0; n = norm([n[0] + (c0 - 0.5) * 0.6, n[1] + (f0 - 0.5) * 0.5, n[2]]); }
    const lit = dot(n, Ld), sh = lit > 0 && dusk0 > 0 ? (him?.dark(p) ? 0 : shadow(p, n, Ld, 420, 9)) : 0;
    const dusk = (lit > 0 ? lit * (0.1 + 0.9 * sh) : lit * 0.5) * dusk0;
    let occ = 0; for (const s of [4, 10, 22]) occ += Math.max(0, s - whole(p[0] + n[0] * s, p[1] + n[1] * s, p[2] + n[2] * s) / 0.62) / s; occ = cl(occ / 3);
    // HIS LIGHT: every lamp from where it is; the strongest throws shadows
    let gold = 0, best = 0, bl: Lamp | null = null;
    for (const l of lamps) { const v = sub(l.p, p), d = Math.hypot(...v), g = (l.k * Math.max(0, dot(n, v) / d * 0.85 + (flesh ? 0.22 : 0.1))) / (1 + (d / l.r) ** 2); if (g > best) { best = g; bl = l; } gold += g; }
    let gs = 1; if (bl && best > 0.1 && m !== M.throat) { const v = sub(bl.p, p), d = Math.hypot(...v); gs = shadow(p, n, [v[0] / d, v[1] / d, v[2] / d], Math.min(d - 30, 260), 7); }
    gold = Math.max(0, gold - best * (1 - gs) * 0.85) * (0.72 + 0.6 * net(p[0], p[1], p[2])) * (1 - occ * 0.45);
    let thin = 0; if (flesh && m !== M.tooth && m !== M.eye && m !== M.throat && own) { const i1 = -own.d(p[0] - n[0] * 7, p[1] - n[1] * 7, p[2] - n[2] * 7), i2 = -own.d(p[0] - n[0] * 16, p[1] - n[1] * 16, p[2] - n[2] * 16); thin = cl(1 - (Math.max(0, i1) / 5) * 0.5 - (Math.max(0, i2) / 11) * 0.7); }
    let near = 0; for (const l of lamps) near = Math.max(near, l.k / (1 + (Math.hypot(...sub(l.p, p)) / (l.r * 1.1)) ** 2));
    const through = Math.pow(thin, 1.3) * near * (m === M.hide ? 0.55 : 0.95);
    let R = RAMP[m], lift = 0, glow = 0, wet = flesh ? 1 : 0;
    // --- by what it is
    if (m === M.stone) {
      if ((hit.tag === 2 || (hit.tag === 0 && n[1] > 0.6)) && stoneTex(q[0], q[2], tx)) {
        // THE HALL'S OWN PAVING, in his light and his shade
        const near2 = hit.tag === 2 ? 0 : cl(1 + hit.s / 16), v = (0.5 + 0.34 * Math.max(0.0, sh) * (dusk0)) * (1 - occ * 0.5) * (night + 0.3) * (1 - 0.35 * near2 * h3(Math.floor(p[0] / 5), Math.floor(p[2] / 9), 6)), [, , ed] = sett(p[0], p[2]);
        const g = gold * 1.3, gb = g > 0.9 ? 5 : g > 0.64 ? 4 : g > 0.42 ? 3 : g > 0.22 ? 2 : g > 0.1 ? 1 : 0, G = GOLD[gb]; void ed;
        for (let i = 0; i < 3; i++) col[o * 3 + i] = Math.min(255, tx[i] * v * (i === 2 ? 1.06 : 1) + G[i] * (0.25 + (tx[i] / 255) * 0.75));
        if (hit.tag === 0) for (const b of sc.stone?.bites ?? []) { const u = (p[0] - b.x) / b.rx, w = (p[2] - b.z) / b.rz, rr = (Math.hypot(u, w) - 1) * Math.min(b.rx, b.rz); if (rr > 62 || rr < 0) continue; const nn = Math.round((b.rx + b.rz) / 15), f = (Math.atan2(w, u) / 6.28319) * nn + 50.5, i2 = Math.floor(f), t = (f - i2 - 0.5) * (Math.hypot(u, w) * 6.28 * b.rx) / nn, dp = h3(i2, Math.round(b.x), 31), l = 22 + 38 * dp, wd = 2.6 * (1 - rr / l); if (rr < l && Math.abs(t + 1) < wd) for (let i = 0; i < 3; i++) col[o * 3 + i] *= 0.36; else if (rr < l && t > 0 && t < wd + 1.2) for (let i = 0; i < 3; i++) col[o * 3 + i] = Math.min(255, col[o * 3 + i] * 1.22 + 6); }
        // (wet where the water has gone over it: his light lies in it)
        if (sc.stone?.hop && hit.tag === 0) { const H0 = sc.stone.hop, rr2 = Math.hypot(p[0] - H0.x, p[2] - H0.z) / H0.r, [, , e3] = sett(p[0], p[2]); const br3 = vn(p[0] * 0.045, 4, p[2] * 0.045); if (rr2 < 1.3 && br3 > 0.36 + rr2 * 0.2 && e3 < 0.5 + 5 * (br3 - 0.4) * (1.5 - rr2)) { const f = 1.45 - rr2 + (vn(p[0] * 0.05, 1, p[2] * 0.05) - 0.5) * 0.7; if (f > 0.3) { const c = IRIS[f > 0.85 ? 5 : f > 0.55 ? 4 : 3]; for (let i = 0; i < 3; i++) col[o * 3 + i] = c[i]; gl[o] = 1; return; } } }
        const pool = vn(p[0] * 0.03, p[2] * 0.05, 17); if (pool > 0.62 && near > 0.16) for (let i = 0; i < 3; i++) col[o * 3 + i] = lerp(col[o * 3 + i], GOLD[4][i], cl(near * 0.7) * (vn(p[0] * 0.05, p[2] * 0.4, 5) > 0.55 ? 0.42 : 0.1));
        return;
      }
      if (hit.tag === 6) { const f = near * 1.5 + (vn(p[0] * 0.07, 2, p[2] * 0.1) - 0.5) * 0.5 + (n[1] > 0.6 ? 0.2 : -0.1), c = IRIS[cl(Math.floor(f * 4.4), 0, 6)]; for (let i = 0; i < 3; i++) col[o * 3 + i] = c[i]; gl[o] = 1; return; }
      const y = q[1], top = n[1] > 0.6; const row = Math.floor(y / 13), br = h3(Math.floor((q[0] + q[2]) / 30 + (row & 1) * 0.5), row, 5);
      lift = (br - 0.5) * 0.16 + (hit.tag === 3 ? 0.08 : 0) - ((((y / 13) % 1) + 1) % 1 < 0.13 && hit.tag === 1 && !top ? 0.22 : 0);
      if (hit.tag === 2 || (hit.tag === 0 && top)) { const [i, j, ed] = sett(q[0], q[2]); lift = (h3(i, j, 21) - 0.5) * 0.22 + 0.08 - (ed < 1.3 ? 0.35 : 0); if (vn(q[0] * 0.03, q[2] * 0.04, 23) > 0.62) R = MOSS; }
      if (hit.tag === 5) lift = 0.14; if (hit.tag === 1 && y < -24 && vn(q[0] * 0.05, y * 0.03, q[2] * 0.05) > 0.52) R = MOSS; wet = 0.35;
    } else if (m === M.mud) { lift = -0.05 + (vn(p[0] * 0.05, 3, p[2] * 0.12) - 0.5) * 0.3; wet = 0.8; }
    else if (m === M.wood) { const g = vn(q[0] * 0.03, q[1] * 0.7, q[2] * 0.7 + hit.tag); lift = (g - 0.5) * 0.5 + 0.12; wet = 0.35; if (vn(q[0] * 0.07, q[1] * 0.1, q[2] * 0.1 + 3) > 0.7) R = MOSS; }
    else if (m === M.iron) { lift = 0.06 + (vn(q[0] * 0.2, q[1] * 0.2, q[2] * 0.2) - 0.5) * 0.3; wet = 0.5; } else if (m === M.rag) lift = (vn(q[0] * 0.2, q[1] * 0.05, q[2] * 0.2) - 0.5) * 0.4;
    else if (m === M.dead) { lift = 0.3; wet = 0.4; }
    else if (m === M.flow) { const st = vn(Math.cos(hit.phi) * 9, Math.sin(hit.phi) * 9 + hit.tag, hit.s * 0.011); lift = (st - 0.5) * 1.5 - 0.1 + (st > 0.66 && vn(hit.phi * 6, hit.s * 0.05, 3) > 0.55 ? 0.6 : 0); wet = 0.3; }
    else if (m === M.goo) { lift = (vn(hit.s * 0.05, hit.phi * 1.3, hit.tag) - 0.5) * 0.7 + 0.22; wet = 1; }
    else if (m === M.wave) {
      // (black glass, his light through its middle, water drawn up it in long lines; its crest torn over forward)
      const k = hit.s, up = q[1] * 0.012, line = vn(q[0] * 0.055 + up, q[1] * 0.012, 2), fine = vn(q[0] * 0.16 + up * 2, q[1] * 0.022, 9), th = net(q[0], q[1], q[2]);
      let c = WATERS[cl(Math.floor(0.9 + line * 1.7 + k * 1.2 + (fine > 0.68 ? 1 : 0)), 0, 4)];
      const g = (0.5 + th * 0.9 + (line - 0.5) * 0.9) * Math.exp(-((k - 0.4) ** 2) / 0.07) * cl(near * 1.5 + 0.12); if (g > 0.24) c = mix(c, GOLD[g > 0.86 ? 5 : g > 0.55 ? 4 : g > 0.36 ? 3 : 2], cl(0.45 + g * 0.4, 0, 0.9));
      const f = vn(q[0] * 0.05, q[2] * 0.05, 3) * 0.55 + vn(q[0] * 0.17, q[1] * 0.05, 7) * 0.45, torn = vn(q[0] * 0.022, 1, 5) * 0.5 + vn(q[0] * 0.11 + q[1] * 0.02, q[1] * 0.03, 7) * 0.5, lip = n[1] < 0.55 && n[2] > 0.2; void f;
      // (its crest: broken foam, never a white band; long rags of it drawn down the face)
const back = hit.phi, pat = vn(q[0] * 0.03, q[2] * 0.05, 5) * 0.5 + vn(q[0] * 0.1, q[1] * 0.05 + q[2] * 0.13, 7) * 0.5; void torn; void lip;
      if (back < -14 && n[1] > 0.4) { c = WATERS[cl(Math.floor(1.2 + line * 1.6 + (fine > 0.62 ? 1 : 0)), 0, 3)]; if (pat > 0.6 + (-14 - back) * 0.0022) c = WATERS[pat > 0.68 ? 5 : 4]; }
      else if (k > Math.max(0.74, 0.92 - Math.max(0, pat - 0.5) * 1.2) && pat > 0.4) c = WATERS[pat > 0.56 ? 6 : pat > 0.47 ? 5 : 4]; else if (k > 0.5 && fine > 0.86) c = WATERS[5];
      for (let i = 0; i < 3; i++) col[o * 3 + i] = c[i]; return;
    } else if (m === M.arm) {
      const u = (Math.cos(hit.phi) + 1) / 2 + (vn(hit.s * 0.045, hit.phi, hit.tag) - 0.5) * 0.3; R = u > 0.62 ? R7.belly : u > 0.52 ? R7.drowned : R7.back; if (u > 0.52) lift = -0.08;
      const r = q[2], gap = Math.max(5, r * 0.62); for (const e2 of [-1, 1]) { const off = hit.phi - e2 * 0.42, k = Math.round(hit.s / gap - (e2 > 0 ? 0.5 : 0)) + (e2 > 0 ? 0.5 : 0), dd = Math.hypot(off * r, hit.s - k * gap) / (gap * 0.42); if (dd < 1) { R = dd < 0.52 ? R7.raw : R7.belly; lift = dd < 0.52 ? -0.42 : 0.22; if (dd < 0.52) gold *= 0.4; } }
      if (R === R7.back) { const sp = vn(hit.s * 0.06 + hit.tag * 9, hit.phi * 1.6, 3); if (sp > 0.7) R = R7.slime; else if (sp < 0.22) R = R7.rot; }
    } else if (m === M.tongue) { if (Math.abs(vn(hit.s * 0.05, hit.phi * 1.1, 5) - 0.5) < 0.03) lift = -0.24; lift += 0.06; }
    else if (m === M.tooth) { lift = 0.36 - 0.2 * vn(q[0] * 0.3, q[1] * 0.3, q[2] * 0.2) - (q[0] > -4 ? 0.3 : 0); wet = 0.8; }
    else if (m === M.lid) { const f1 = Math.abs(vn(q[0] * 0.045, q[2] * 0.045, q[1] * 0.21) - 0.5); lift = f1 < 0.045 ? -0.36 : f1 < 0.085 ? 0.1 : -0.04; }
    else if (m === M.hide) {
      const own2 = own!.R > 0 && hit.s === hit.s ? q : p, pat = vn(own2[0] * 0.017, own2[1] * 0.012, own2[2] * 0.017), run = vn(own2[0] * 0.085, own2[1] * 0.01, own2[2] * 0.085);
      R = run > 0.7 ? R7.slime : pat > 0.62 ? R7.rot : pat < 0.3 ? R7.back : R7.hide; if (run < 0.2) { R = R7.melt; lift -= 0.12; }
    } else if (m === M.eye || m === M.small) {
      let c: RGB;
      if (m === M.eye) {
        const [x, y, z] = q, r = Math.hypot(x, y * 1.02), ir = hit.phi ? 0 : 21, sl = hit.s * Math.sqrt(Math.max(0, 1 - (y / 21) ** 2)); glow = 1;
        if (z > 0 && r < ir) { const k = r / ir, a = Math.atan2(y, x), fib = vn(a * 5.2, r * 0.12, 0), fine = vn(a * 13, r * 0.05, 4); let b = k > 0.93 ? 0 : k > 0.8 ? 1 : k > 0.6 ? 2 : k > 0.42 ? 3 : k > 0.25 ? 4 : 5; if (fib > 0.62) b++; else if (fib < 0.34) b--; if (fine > 0.74) b++; if (y < 0) b++; b = cl(b, 1, 6); c = Math.abs(x) < sl ? hex('#08030c') : IRIS[b]; if (x < -sl - 2 && x > -sl - 8 && y > 6 && y < 12) c = hex('#fffdf0'); }
        else { const v = 0.8 + dusk * 0.3 - Math.max(0, r / 56 - 0.45) * 0.9 - occ * 0.6, vein = Math.abs(vn(x * 0.12, y * 0.3, 1) - 0.5) < 0.012 + 0.05 * Math.max(0, r / 50 - 0.4); c = vein ? R7.raw[3] : R7.sclera[tone(v)]; if (hit.phi && z > 0) { const a = Math.atan2(y, x), e4 = 13 + 22 * vn(a * 2.4 + 9, 1, 3); if (r < e4) c = r < e4 * 0.42 ? IRIS[6] : r < e4 * 0.62 ? IRIS[5] : r < e4 * 0.8 ? IRIS[3] : R7.raw[1]; else if (r < e4 + 4) c = R7.raw[4]; } if (r < ir + 7) c = mix(c, IRIS[3], 0.25); }
      } else {
        // (a small one: a lid over it, a coal in it, a slit; some shut)
        const w = q, r = hit.phi, open = hit.s, fr = dot(norm(w), norm([0.5, 0.1, 0.85])); void fr; const vx = dot(n, [1, 0, 0]), vy = dot(n, UP), k = Math.hypot(vx * 0.9, vy);
        if (open < 0.22 || Math.abs(vy - 0.05) > 0.62) c = R7.lid[cl(tone(dusk * 0.62 + 0.25), 1, 5)]; else if (k < 0.52) { c = Math.abs(vx) < 0.13 ? hex('#0a0410') : IRIS[r > 6 ? (k < 0.3 ? 5 : 4) : 4]; glow = 1; } else c = R7.sclera[cl(tone(dusk * 0.6 + 0.35), 2, 5)];
      }
      for (let i = 0; i < 3; i++) col[o * 3 + i] = c[i]; gl[o] = glow; return;
    }
    if (furrow) lift -= 0.2;
    // over the dark: his flanks keep a cold edge from the sky behind him
    const face = dot(n, TOCAM), rim = face < 0.34 && n[1] > 0.1 ? 0.16 * dusk0 : 0;
    const v = dusk * 0.64 + 0.07 - occ * 0.6 + lift + dith + rim, tn = tone(v); let c = R[tn];
    const alb = R[5], KK: RGB = [0.45 + (alb[0] / 255) * 0.55, Math.min(0.62, 0.2 + (alb[1] / 255) * 0.6), 0.2 + (alb[2] / 255) * 0.5];
    if (gold > 0.23 && alb[1] > alb[0]) c = mix(c, R7.melt[Math.max(0, tn - 1)], Math.min(0.5, gold * 0.6));
    const g = gold + lift * 0.4 * (gold > 0.1 ? 1 : 0) + dith, gb = g > 0.84 ? 5 : g > 0.6 ? 4 : g > 0.4 ? 3 : g > 0.23 ? 2 : g > 0.11 ? 1 : 0;
    if (gb) c = [Math.min(255, c[0] + GOLD[gb][0] * KK[0]), Math.min(255, c[1] + GOLD[gb][1] * KK[1]), Math.min(255, c[2] + GOLD[gb][2] * KK[2])];
    if (m === M.throat || (m === M.lip && near > 0.35)) { const rib = Math.abs(vn(q[0] * 0.03, q[1] * 0.1, q[2] * 0.03 + 13) - 0.5) < 0.09 ? -0.4 : 0, fr = near * (m === M.throat ? 1.5 : 0.75) + rib * 0.7 + (vn(q[0] * 0.05, q[1] * 0.05, q[2] * 0.05) - 0.5) * 0.4 - occ * 0.3 + dith, fb = fr > 1.42 ? 6 : fr > 1.18 ? 5 : fr > 0.92 ? 4 : fr > 0.66 ? 3 : fr > 0.42 ? 2 : fr > 0.24 ? 1 : -1; if (fb >= 0) { c = mix(c, IRIS[fb], fb > 3 ? 0.9 : 0.42 + fb * 0.12); if (fb >= 2) glow = 0.6; } }
    const tb = through + dith, t5 = tb > 0.8 ? 4 : tb > 0.6 ? 3 : tb > 0.43 ? 2 : tb > 0.29 ? 1 : tb > 0.18 ? 0 : -1; if (t5 >= 0) c = mix(c, THROUGH[t5], 0.4 + 0.11 * t5);
    if (wet > 0.3) {
      const k1 = 2 * lit, s1 = (k1 * n[0] - Ld[0]) * TOCAM[0] + (k1 * n[1] - Ld[1]) * TOCAM[1] + (k1 * n[2] - Ld[2]) * TOCAM[2], br = tube ? vn(hit.s * 0.16, hit.phi * 2.6, 14) : vn(q[0] * 0.14, q[1] * 0.06, q[2] * 0.14), hh = s1 * (0.9 + 0.2 * br) * (0.86 + 0.14 * wet);
      if (lit > 0.1 && sh > 0.4 && occ < 0.4) { if (hh > 0.99 && br > 0.6 && flesh) c = hex('#dfeadb'); else if (hh > 0.92) c = mix(c, hex('#8fa79a'), (br > 0.42 ? 0.5 : 0.2) * wet); }
      if (bl && gold > 0.3 && br > 0.5) { const w = norm(sub(bl.p, p)), k2 = 2 * dot(n, w), s2 = (k2 * n[0] - w[0]) * TOCAM[0] + (k2 * n[1] - w[1]) * TOCAM[1] + (k2 * n[2] - w[2]) * TOCAM[2]; if (s2 > 0.95 && flesh) c = hex('#ffeeb8'); else if (s2 > 0.86) c = mix(c, GOLD[4], 0.45 * wet); }
    }
    for (let i = 0; i < 3; i++) col[o * 3 + i] = c[i]; gl[o] = glow;
  };
  const him = sc.him?.({ w: W, h: H, k: K, mid: sc.mid, sea }) ?? null;
  // --- ray by ray, in blocks of the picture: what a block cannot see is not asked
  const B = 24, tmp = new Float32Array(3);
  for (let by = 0; by < H; by += B) for (let bx = 0; bx < W; bx += B) {
    const cx = (bx + B / 2 - W / 2) / K, cy = -(by + B / 2 - H / 2) / K, rr = (B * 0.75) / K, list = S.filter((s) => { const q = sub(s.c, sc.mid); return Math.hypot(q[0] - cx, dot(q, UP) - cy) < s.R + rr; });
    const base = dot(sc.mid, UP), t0 = -900, t1 = 1500;
    for (let Y = by; Y < Math.min(H, by + B); Y++) for (let X = bx; X < Math.min(W, bx + B); X++) {
      const o = Y * W + X, ox = sc.mid[0] + (X + 0.5 - W / 2) / K, oy = base - (Y + 0.5 - H / 2) / K;
      // (where the ray goes through the water)
      const tw = sea === null ? 1e9 : (oy * C30 - sea) / 0.5;
      const t = march(list, ox, oy, t0, Math.min(t1, tw + 0.01)), P = (tt: number): V => [ox, oy * C30 - tt * 0.5, -oy * 0.5 - tt * C30];
      if (him && him.t[o] < Math.min(t, tw)) { dep[o] = him.t[o]; mt[o] = 203; for (let i = 0; i < 3; i++) col[o * 3 + i] = him.c[o * 3 + i]; continue; }
      if (t < tw && t < 1e8 && !(sc.cut !== undefined && P(t)[1] < sc.cut + (vn(ox * 0.09, 1, t * 0.09) - 0.5) * 3)) { dep[o] = t; const own = last as Solid | null; obj[o] = own ? own.id % 250 + 1 : 1; shade(o, P(t), own, X, Y); continue; }
      if (sea === null) { obj[o] = 0; continue; }
      // THE WATER
      const p = P(tw); dep[o] = tw; mt[o] = 200;
      let k = seaGold(p[0], p[2]);
      const rp = vn(p[0] * 0.05, p[2] * 0.16, 2) - 0.5; let c = seaTex(p[0] + rp * 7, p[2], k); const nt = Math.min(1, night + 0.12 + k * 0.5); c = [c[0] * nt, c[1] * nt, c[2] * nt];
      // (what of him lies under it: dark against his light, paler the nearer)
      const du = field(S, p[0], p[1] - 1, p[2]); let bodyNear = du;
      const tb = march(list, ox, oy, tw + 2, tw + 230);
      if (tb < 1e8 && last) { const own: Solid = last, dd = (tb - tw) * 0.5; if (own.soft) { const pb = P(tb); shade(o, pb, own, X, Y); mt[o] = 200; tmp[0] = col[o * 3]; tmp[1] = col[o * 3 + 1]; tmp[2] = col[o * 3 + 2]; const a = Math.pow(1 - sm(0, 105, dd), 1.3) * 0.85; c = mix(c, [tmp[0] * 0.42 + 4, tmp[1] * 0.52 + 10, tmp[2] * 0.55 + 14], a); gl[o] *= a; } else { const a = (1 - sm(0, 60, dd)) * 0.75; c = mix(c, k > 0.3 ? [46, 26, 22] : [9, 12, 24], a); } }
      // (his likeness in it, broken)
      const sx = rp * 0.5; let tr = 3, hitR = false; const rd: V = norm([sx, 0.5, -C30]);
      for (let i = 0; i < 22 && tr < 300; i++) { const d = field(S, p[0] + rd[0] * tr, p[1] + rd[1] * tr, p[2] + rd[2] * tr); if (d < 1.5) { hitR = true; break; } tr += Math.max(3, d); }
      if (hitR && last) { const own: Solid = last; own.at(p[0] + rd[0] * tr, p[1] + rd[1] * tr, p[2] + rd[2] * tr, hit); const r = RAMP[hit.m]; let g = 0; for (const l of lamps) g += l.k / (1 + (Math.hypot(p[0] + rd[0] * tr - l.p[0], p[1] + rd[1] * tr - l.p[1], p[2] + rd[2] * tr - l.p[2]) / l.r) ** 2); const rc = mix(r[2], GOLD[3], cl(g * 0.6)); if (vn(p[0] * 0.02, p[2] * 0.3, 6) > 0.36) c = mix(c, rc, 0.5 * (1 - k * 0.5)); }
      else { const sky = vn(p[0] * 0.012, p[2] * 0.22, 12); if (sky > 0.7) c = mix(c, [70, 74, 104], 0.3 * dusk0); }
      if (him) {
        // (he in the water: under it dark and going; his likeness on it, broken; his shade; a broken line where it closes round him)
        const du2 = him.t[o] - tw, sx2 = Math.round(rp * 9), oo = Math.max(0, Math.min(L0 - 1, o + sx2)), q = him.m;
        if (him.dark(p)) c = [c[0] * 0.62, c[1] * 0.62, c[2] * 0.7];
        if (q && q.t[oo] < 1e8 && vn(p[0] * 0.02, p[2] * 0.3, 6) > 0.4) c = mix(c, [q.c[oo * 3] * 0.7 + 8, q.c[oo * 3 + 1] * 0.7 + 8, q.c[oo * 3 + 2] * 0.75 + 16], 0.32 * (1 - Math.min(1, k) * 0.7));
        if (du2 < 90) c = mix(c, [him.c[o * 3] * 0.4 + 8, him.c[o * 3 + 1] * 0.4 + 10, him.c[o * 3 + 2] * 0.45 + 20], (1 - sm(0, 90, du2)) * 0.75);
        if (du2 < 9 && vn(p[0] * 0.13, p[2] * 0.26, 21) > (du2 < 4 ? 0.42 : 0.62)) c = k > 0.3 ? (du2 < 4 ? hex('#e8c070') : hex('#a8742c')) : WATERS[du2 < 4 ? 5 : 4];
      }
      // (his shadow on it, and the ripples he makes)
      for (const w of sc.waves ?? []) { const d = Math.hypot(p[0] - w.x, p[2] - w.z), u = (d - w.r * (0.96 + 0.1 * vn(Math.atan2(p[2] - w.z, p[0] - w.x) * 3, 1, w.r))) / 9; if (Math.abs(u) < 1.6 && vn(p[0] * 0.05, p[2] * 0.12, 9) > 0.52) c = u > 0.2 ? mix(c, WATERS[1], 0.6 * w.k) : u > -0.5 ? mix(c, WATERS[6], 0.75 * w.k) : mix(c, WATERS[4], 0.5 * w.k); }
      if (bodyNear < 9) { const f = vn(p[0] * 0.13, p[2] * 0.26, 21); if (bodyNear < 2.6 ? f > 0.3 : f > 0.55 + bodyNear * 0.02) c = k > 0.35 || lamps.some((l) => Math.hypot(...sub(l.p, p)) < 170) ? (bodyNear < 2.6 ? hex('#ffe9a0') : hex('#c98a34')) : bodyNear < 2.6 ? WATERS[5] : WATERS[4]; }
      for (let i = 0; i < 3; i++) col[o * 3 + i] = c[i];
    }
  }
  for (const [sx, sz, sr] of sc.splats ?? []) for (let o = 0; o < L0; o++) {
    if (mt[o] !== M.stone) continue; const X = o % W, Y = Math.floor(o / W), ox = sc.mid[0] + (X + 0.5 - W / 2) / K, oy = dot(sc.mid, UP) - (Y + 0.5 - H / 2) / K, z = -oy * 0.5 - dep[o] * C30, x1 = ox - sx, z1 = z - sz, a = Math.atan2(z1, x1), e = Math.hypot(x1, z1) / sr, lim = 0.42 + 0.62 * vn(Math.cos(a) * 2.6 + sx, Math.sin(a) * 2.6 + 9, 4) + 0.25 * (vn(Math.cos(a) * 7 + 3, Math.sin(a) * 7, sx) - 0.4);
    if (e > lim) continue; const q = lim - e, g = vn(ox * 0.05, z * 0.1, 8), c = q < 0.05 ? R7.slime[2] : q < 0.12 && z1 < 0 ? R7.spit[5] : g > 0.7 ? R7.slime[5] : g > 0.42 ? R7.slime[4] : R7.slime[3]; for (let i = 0; i < 3; i++) col[o * 3 + i] = g > 0.77 ? R7.spit[6][i] : c[i];
  }
  for (const [a, b, w] of sc.shades ?? []) for (let o = 0; o < L0; o++) {
    if (mt[o] !== M.stone) continue; const X = o % W, Y = Math.floor(o / W), ox = sc.mid[0] + (X + 0.5 - W / 2) / K, oy = dot(sc.mid, UP) - (Y + 0.5 - H / 2) / K, z = -oy * 0.5 - dep[o] * C30, ux = b[0] - a[0], uz = b[2] - a[2], t = cl(((ox - a[0]) * ux + (z - a[2]) * uz) / (ux * ux + uz * uz)), d = Math.hypot(ox - a[0] - ux * t, z - a[2] - uz * t) + (vn(ox * 0.06, z * 0.09, 2) - 0.5) * 9;
    if (d < w * (1 - 0.35 * t)) for (let i = 0; i < 3; i++) col[o * 3 + i] *= i === 2 ? 0.42 : 0.3;
  }
  for (const h of sc.stand ?? []) {
    const [hx, hy, ht] = onPic(h.p), s = h.s; for (let y = 0; y < s.h * K; y++) for (let x = 0; x < s.w * K; x++) { const q = (Math.floor(y / K) * s.w + Math.floor(x / K)) * 4; if (s.d[q + 3] < 100) continue; const X1 = Math.floor(hx + x - s.ax * K), Y1 = Math.floor(hy + y - s.ay * K); if (X1 < 0 || Y1 < 0 || X1 >= W || Y1 >= H) continue; const o = Y1 * W + X1, t = ht - ((s.ay * K - y) / K / C30) * 0.5; if (dep[o] < t - 9) continue; for (let i = 0; i < 3; i++) col[o * 3 + i] = s.d[q + i]; dep[o] = t; mt[o] = 204; gl[o] = 0; }
  }
  // --- the hero, standing in it
  const plot = (x: number, y: number, t: number, c: RGB, a = 1): void => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const o = y * W + x; if (dep[o] < t - 3) return; for (let i = 0; i < 3; i++) col[o * 3 + i] = lerp(col[o * 3 + i], c[i], a); if (a > 0.8) mt[o] = 201; };
  const heroDot = new Uint8Array(L0);
  for (const h of sc.heroes ?? []) {
    const [hx, hy, ht] = onPic(h.p), z = K; const s = h.s;
    // (his shade on the stone, his own cold light round him)
    if (h.p[1] < 60) for (let y = -26 * z; y < 26 * z; y++) for (let x = -56 * z; x < 56 * z; x++) { const r = Math.hypot(x / (52 * z), y / (24 * z)); const X = Math.floor(hx + x), Y = Math.floor(hy + h.p[1] * C30 * K + y); if (r < 1 && X >= 0 && Y >= 0 && X < W && Y < H && mt[Y * W + X] === M.stone) { const o = Y * W + X, k = Math.floor((1 - r) * 4) / 4 * 0.42; col[o * 3] *= 1 - k * 0.3; col[o * 3 + 1] += 34 * k; col[o * 3 + 2] += 46 * k; } }
    const f = 0.82 * z;
    if (h.p[1] < 90) for (let v = 0; v < s.ay * f; v++) for (let x = 0; x < s.w * f; x++) { const px = Math.floor(x / f), py = Math.floor(s.ay - v / f); if (py < 0 || py >= s.h || s.d[(py * s.w + px) * 4 + 3] < 128) continue; const X = Math.floor(hx + (x - s.ax * f) + v * 0.72), Y = Math.floor(hy + h.p[1] * C30 * K + v * 0.16); if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const o = Y * W + X; if (mt[o] === M.stone && !heroDot[o] && Math.abs(dep[o] - ht) < 90) { heroDot[o] = 1; for (let i = 0; i < 3; i++) col[o * 3 + i] *= i === 2 ? 0.55 : 0.45; } }
    for (let y = 0; y < s.h * f; y++) for (let x = 0; x < s.w * f; x++) { const px = Math.floor(x / f), py = Math.floor(y / f), q = (py * s.w + px) * 4; if (s.d[q + 3] < 100) continue; const X = Math.floor(hx + x - s.ax * f), Y = Math.floor(hy + y - s.ay * f); const up = (s.ay * f - y) / K / C30, t = ht - up * 0.5; const X1 = X, Y1 = Y; if (X1 < 0 || Y1 < 0 || X1 >= W || Y1 >= H) continue; const o = Y1 * W + X1; if (dep[o] < t - 9) continue; const k = h.tint ?? 1; for (let i = 0; i < 3; i++) col[o * 3 + i] = s.d[q + i] * k; mt[o] = 202; dep[o] = t; gl[o] = 0; }
  }
  // --- what flies: water in torn sheets and threads, slime, stone
  const rnd = (sd: number): (() => number) => { let a = sd * 7919 + 13; return () => { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return a / 4294967296; }; };
  const isGold = (p: V): number => { let k = 0; for (const l of lamps) k = Math.max(k, l.k / (1 + (Math.hypot(...sub(l.p, p)) / (l.r * 1.3)) ** 2)); return k; };
  for (const s of sc.spray ?? []) {
    const r = rnd(s.seed), A0 = s.a0 ?? 0, A1 = s.a1 ?? Math.PI * 2;
    const js: { a: number; h: number; o: number; w: number }[] = [];
    // (few great tongues of it, each of many threads: never a fence)
    for (let i = 0; i < s.n; i++) { const g = Math.floor(r() * (s.n / 9)), ga = A0 + (A1 - A0) * h3(g, s.seed, 1), gh = 0.35 + 0.75 * h3(g, s.seed, 2) ** 1.4; js.push({ a: ga + (r() - 0.5) * 0.3, h: s.up * gh * (0.45 + 0.65 * r()), o: (s.out ?? 0.5) * (0.5 + r()), w: 1 + 2.6 * r() }); }
    js.sort((a, b) => Math.sin(a.a) - Math.sin(b.a));
    for (const j of js) {
      const p0: V = [s.p[0] + Math.cos(j.a) * s.rx, s.p[1], s.p[2] + Math.sin(j.a) * s.rz], n = Math.ceil(j.h * K * 2.2), top = 0.62 + 0.42 * r(), ph = r() * 9, W0 = (2.5 + 7 * r() ** 2) * K;
      for (let e = 0; e < n; e++) {
        const u = (e / n) * top, y = j.h * 4 * u * (1 - u), f = u * j.o * j.h * 1.5 + u * u * j.h * 0.4, p: V = [p0[0] + Math.cos(j.a) * f, p0[1] + y, p0[2] + Math.sin(j.a) * f], [X, Y, t] = onPic(p);
        const th = W0 * (0.35 + 0.8 * vn(u * 6 + ph, ph, 2)) * (1 - 0.72 * (e / n)), hole = vn(u * 11 + ph, ph, 1); if (hole < 0.12 + (e / n) * 0.36) continue;
        const g = isGold(p), b = vn(u * 7 + ph, 4, 4);
        for (let q = -th; q <= th; q++) { const e2 = q / (th + 0.5), rag = vn(X * 0.21 + q * 0.3, Y * 0.17, 6); if (rag < Math.abs(e2) * 0.55) continue; const tn = cl(Math.floor(1.7 + b * 2 + (e / n) * 1.6 - e2 * 1.5 + (rag > 0.72 ? 1.3 : 0)), 1, 6); let c: RGB = s.slime ? R7.spit[tn] : WATERS[tn]; if (g > 0.25 && !s.slime && u < 0.32) c = mix(c, GOLD[tn > 3 ? 5 : 3], cl(g * 0.5, 0, 0.5)); plot(X + q, Y, t, c, 0.95); }
      }
      // (and what tears off its end)
      const f = top * j.o * j.h * 1.5, [X, Y, t] = onPic([p0[0] + Math.cos(j.a) * f * 1.12, p0[1] + j.h * 4 * top * (1 - top) - 4, p0[2] + Math.sin(j.a) * f * 1.12]), z = (1 + 1.8 * r()) * K; for (let y = -z; y <= z * 1.4; y++) for (let x = -z; x <= z; x++) if (Math.abs(x) + Math.abs(y) * 0.7 < z) plot(X + x, Y + y, t, s.slime ? R7.spit[5] : WATERS[y < 0 ? 6 : 5]);
    }
  }
  for (const s of sc.streams ?? []) {
    const r = rnd(s.seed), P = spline(s.pts, 60);
    if (!s.water) {
      // (slime: a torn flood of gobs, thick where it leaves him, broken into rags and drops toward its end; darker where it is deep)
      for (let i = 0; i < s.n; i++) {
        const u = Math.min(0.995, (i / s.n) * 0.8 + 0.2 * r()), f = u * 60, k = Math.floor(f), a = P[k], b = P[Math.min(60, k + 1)], [X0, Y0, t0] = onPic(a), [X1, Y1] = onPic(b), w = Math.atan2(Y1 - Y0, X1 - X0), wide = s.r * K * (0.75 + 0.35 * Math.sin(u * 9) + 0.5 * u), off = (r() + r() - 1) * wide * 1.15, z = (2 + 11 * r() ** 2.2) * K * (1.2 - 0.75 * u), l = z * (1.3 + 2.4 * r()), cx = X0 - Math.sin(w) * off, cy = Y0 + Math.cos(w) * off + (r() < 0.25 ? r() * 26 * K : 0), ca = Math.cos(w), sa = Math.sin(w), deep = 1 - Math.abs(off) / (wide * 1.2), g = isGold(a);
        for (let y = -l; y <= l; y++) for (let x = -l; x <= l; x++) { const q = x * ca + y * sa, v = -x * sa + y * ca, h = z * Math.sqrt(Math.max(0, 1 - (q / l) ** 2)) * (0.6 + 0.8 * vn(q * 0.16 + i * 3, i, 2)); if (Math.abs(v) > h) continue; const n = v / (h + 0.4); let c = (i % 5 < 2 ? R7.slime : i % 5 < 4 ? R7.spit : R7.melt)[cl(Math.floor(3.7 - n * 1.6 - deep * 1.1 + (h3(i, 1, 2) - 0.5) * 1.6), 1, 6)]; if (n < -0.55 && q > -l * 0.3 && q < l * 0.25) c = R7.spit[6]; if (g > 0.3) c = mix(c, GOLD[4], cl(g * 0.35)); plot(cx + x, cy + y, t0 - 8, c); }
      }
      continue;
    }
    for (let i = 0; i < s.n; i++) {
      const u0 = r() * 0.86, l = 0.04 + 0.13 * r(), a = r() * 6.283, q = r() ** 0.8 * s.r * 1.25, w = (0.7 + 3.4 * r() ** 2.4) * K, n = Math.ceil(l * 60 * 14);
      for (let e = 0; e < n; e++) { const u = Math.min(1, u0 + (l * e) / n), f = u * 60, k = Math.min(59, Math.floor(f)), t = f - k, g0 = 0.35 + 0.95 * vn(u * 7, s.seed, 3) + 0.35 * u, p: V = [lerp(P[k][0], P[k + 1][0], t) + Math.cos(a) * q * g0, lerp(P[k][1], P[k + 1][1], t) + Math.sin(a) * q * g0, lerp(P[k][2], P[k + 1][2], t)], [X, Y, tt] = onPic(p), th = w * Math.sin(Math.PI * Math.min(1, (e / n) * 0.9 + 0.1)), g = isGold(p); for (let y = -th; y <= th; y++) { const c = (s.water ? WATERS : R7.spit)[cl(Math.floor(3.4 - (y / (th + 0.4)) * 1.6 + (i % 3) * 0.7), 1, 6)]; if (vn(u * 26 + i, i, 3) > 0.3 + u * 0.2) plot(X, Y + y, tt - 4, mix(c, GOLD[4], cl(g * 0.4)), 0.92); } }
    }
  }
  for (const [b, far] of sc.burst ?? []) {
    // (it goes in gobs, no two alike, torn out long; hot near the wound, raw and dark further off; never a ring of rays)
    const r = rnd(77), [X, Y, t] = onPic(b);
    for (let i = 0; i < 210; i++) {
      const lump = Math.floor(r() * 9), a = lump * 0.71 + 0.4 + (r() - 0.5) * 1.1, q = r() ** 1.5, d = far * K * (0.12 + q * (0.5 + 0.6 * h3(lump, 5, 9))), z = (2.2 + 9 * r() ** 2.6) * K * (1.15 - q * 0.7), l = z * (1.2 + 2.2 * r()), cx = X + Math.cos(a) * d, cy = Y - Math.sin(a) * d * 0.86 + q * q * far * K * 0.34, ca = Math.cos(a), sa = -Math.sin(a) * 0.86 + q * 0.6, R = q < 0.24 ? IRIS : i % 5 < 2 ? R7.sclera : i % 5 < 4 ? R7.raw : R7.lid;
      for (let y = -l; y <= l; y++) for (let x = -l; x <= l; x++) { const u = x * ca + y * sa, v = -x * sa + y * ca, w = z * (1 - Math.max(0, u / l) * 0.2) * Math.sqrt(Math.max(0, 1 - (u / l) ** 2)) * (0.7 + 0.6 * vn(u * 0.2 + i, i, 2)); if (Math.abs(v) > w) continue; plot(cx + x, cy + y, t - 60, R[cl(Math.floor(4.6 - (x * 0.5 + y) / z * 1.1 - q * 1.1), 1, 6)]); }
    }
  }
  for (const s of sc.drops ?? []) {
    const r = rnd(s.seed);
    for (let i = 0; i < s.n; i++) {
      const a = r() * 6.283, d = Math.sqrt(r()) * s.r, p: V = [s.p[0] + Math.cos(a) * d, s.p[1] + (r() - 0.3) * s.r * (s.up ?? 0.9), s.p[2] + Math.sin(a) * d * 0.5], [X, Y, t] = onPic(p), z = (0.7 + 2.6 * r() ** 3) * K, g = isGold(p), long = s.c === 'stone' ? 1 : 1 + 2.4 * r();
      const ramp = s.c === 'slime' ? R7.spit : s.c === 'stone' ? STONE : s.c === 'raw' ? R7.raw : WATERS; const sl = (r() - 0.5) * 0.8, z2 = s.c === 'stone' ? z * 2.1 : z;
      for (let y = -z2 * long; y <= z2 * long; y++) for (let x = -z2; x <= z2; x++) { const xx = x + y * sl; if (Math.abs(x) / z2 + Math.abs(y) / (z2 * long) > (s.c === 'stone' ? 1.45 : 1.05)) continue; let c = ramp[cl(Math.floor(4 - y / z2 * 0.9 - x / z2 * 0.8), 1, 6)]; if (g > 0.2) c = mix(c, GOLD[4], cl(g * 0.5)); plot(X + xx, Y + y, t, c); }
    }
  }
  // STRINGS OF SLIME between the teeth: they sag, thin in the middle; a bead hangs where one is about to tear
  for (const [a, b, sag] of sc.strings ?? []) {
    const n = Math.ceil(Math.hypot(...sub(a, b)) * K * 1.4);
    for (let i = 0; i <= n; i++) { const u = i / n, p: V = [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag * 4 * u * (1 - u), lerp(a[2], b[2], u)], [X, Y, t] = onPic(p), th = (0.6 + 2.0 * Math.abs(u - 0.5) ** 1.5 * 2.4) * K * 0.8, g = isGold(p); for (let q = -th; q <= th; q++) plot(X, Y + q, t - 6, mix(R7.spit[q < 0 ? 6 : 4], GOLD[4], cl(g * 0.6)), 0.92); if (Math.abs(u - 0.5) < 0.012) for (let y = 0; y < 13 * K; y++) for (let x = -1.5 * K; x < 1.5 * K; x++) if (Math.abs(x) < (y > 8 * K ? 1.5 : 0.7) * K) plot(X + x, Y + y, t - 6, mix(R7.spit[x < 0 ? 6 : 4], GOLD[4], cl(g * 0.6)), 0.92); }
  }
  // HE DRIPS: off every lower edge of him
  const dr = sc.drips ?? 1;
  if (dr > 0) for (let Y = 1; Y < H - 2; Y++) for (let X = 1; X < W - 1; X++) {
    const o = Y * W + X, m = mt[o]; if (!(m === M.hide || m === M.lip || m === M.arm || m === M.tongue || m === M.lid || m === M.tooth)) continue;
    const u = o + W; if (mt[u] === m || dep[u] - dep[o] < 14 || h3(X, Y >> 2, 88) > 0.1 * dr * (K > 0.9 ? 1 : 1.6)) continue;
    const l = (5 + 34 * h3(X, 3, 89) ** 2.2) * K, th = h3(X, 4, 90) > 0.72 ? 1 : 0, g = isGold([sc.mid[0] + (X - W / 2) / K, 0, 0]) * 0; void g; const ramp = m === M.tongue || m === M.lid || m === M.lip || m === M.tooth ? R7.spit : R7.melt;
    for (let y = 0; y < l; y++) for (let x = 0; x <= th; x++) plot(X + x, Y + 1 + y, dep[o], ramp[y > l - 3 * K ? 6 : x ? 3 : 4 + (y & 4 ? 1 : 0)], y > l * 0.7 && y < l - 4 * K ? 0.4 : 0.9);
  }
  // --- one black dot of line only where one part of him ends well before another; the enemy's pink on his outer edge, thin
  const c2 = new Float32Array(col), PINK = hex('#a8285c');
  for (let Y = 1; Y < H - 1; Y++) for (let X = 1; X < W - 1; X++) {
    const o = Y * W + X, m = mt[o]; if (m >= 200) { continue; }
    let e = 0, sil = false; for (const u of [o - 1, o + 1, o - W, o + W]) { const g = dep[u] - dep[o]; if (g > 26 && mt[u] !== 202) { e = 1; if (mt[u] === 200 || mt[u] === M.stone || mt[u] === M.mud || mt[u] === 255) sil = true; } }
    if (!e) continue; const fl = m <= 8 || m === M.melt || m === M.raw;
    if (fl && sil && gl[o] < 0.5) for (let i = 0; i < 3; i++) c2[o * 3 + i] = col[o * 3 + i] * 0.55 + PINK[i] * 0.32; else if (gl[o] < 0.5) for (let i = 0; i < 3; i++) c2[o * 3 + i] = col[o * 3 + i] * 0.5;
  }
  const d = new Uint8ClampedArray(L0 * 4);
  for (let o = 0; o < L0; o++) {
    const X = o % W, Y = Math.floor(o / W); let k = 1;
    // (dark comes in from the sides, in steps)
    const r = Math.hypot((X - W / 2) / (W * 0.62), (Y - H / 2) / (H * 0.74)); k = 1 - 0.42 * Math.floor(sm(0.62, 1.12, r + 0.03 * (h3(X >> 1, Y >> 1, 1) - 0.5)) * 6) / 6 * (gl[o] > 0.4 ? 0.3 : 1);
    if (sc.shape) { const m = mt[o], him = m <= 8 || m === M.melt || m === M.raw || m === 203, st = m === M.stone, he = m === 202; const c = him ? [16, 14, 24] : he ? [200, 40, 50] : st ? [176, 172, 188] : m >= 9 && m <= 13 ? [110, 104, 120] : m === M.mud ? [186, 182, 196] : [204, 201, 214]; d.set([c[0], c[1], c[2], 255], o * 4); continue; }
    if (mt[o] === 255) { if (sc.back) { const u = (Math.floor(Y * sc.back.h / H) * sc.back.w + Math.floor(X * sc.back.w / W)) * 4; d.set([sc.back.d[u], sc.back.d[u + 1], sc.back.d[u + 2], 255], o * 4); } else d.set([6, 4, 10, 255], o * 4); continue; }
    d[o * 4] = c2[o * 3] * k; d[o * 4 + 1] = c2[o * 3 + 1] * k; d[o * 4 + 2] = c2[o * 3 + 2] * k; d[o * 4 + 3] = 255;
  }
  return { w: W, h: H, d };
}
export { head as headOf };
