// HOW THE CULT IS LIT (src/art/cult_anew.ts builds them): the same solids as every sculpted figure (dev/sculpt.ts, desert_kit.ts `Fig`),
// but painted as the salt worm is (art/salt_worm.ts): ONE light, from the upper left, and it is obeyed; everything throws a sharp shadow on
// what is behind it; seven tones a stuff, whose colour turns to indigo as it darkens; and a second light, small and warm: the flame he
// carries. No ink: a part ends in front of another by its own light edge and the shadow it throws.
import { Px } from '../engine/px';
import { edge } from './kit';
import { ENEMY_RIM } from './mkit';
import type { V3 } from './skeleton';
import type { Prim, Sculpt } from '../dev/sculpt';

export type RGB = readonly [number, number, number];
export const rgb = (s: string): RGB => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
/** A STUFF: its seven tones, dark to light; how hard it shines; how deep its hollows go; what it has of its own at a point (a tone more or
 *  less, or another stuff's number). `own`: gives its own light, no shadow falls on it. */
export interface Stuff {
  tones: readonly string[];
  shine?: number;
  hollow?: number;
  own?: boolean;
  /** The least light it is ever in (a thing that must be known at a glance, even turned from the light). */
  least?: number;
  at?: (p: V3, n: V3, tag: string | undefined) => { d?: number; as?: number } | null;
}
/** The flame: where, how strong (0: none), how far it reaches. */
/** (`soft`: no shadow asked of it: a ring of small fires.) */
export interface Lamp { p: V3; k: number; r: number; soft?: boolean }
export interface Lit { px: Px; z: Float32Array; at: (p: V3) => readonly [number, number, number] }

const S3 = Math.sqrt(3) / 2;
const R: V3 = [Math.SQRT1_2, Math.SQRT1_2, 0];
const E: V3 = [Math.SQRT1_2 * S3, -Math.SQRT1_2 * S3, 0.5];
const U: V3 = [-Math.SQRT1_2 * 0.5, Math.SQRT1_2 * 0.5, S3];
/** Dots of the picture to a length of his (each figure's own size: `light`'s `size`). */
let SC = 1 / S3;
const unit = (v: V3): V3 => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const mixv = (a: number, b: number, c: number): V3 => [R[0] * a + U[0] * b + E[0] * c, R[1] * a + U[1] * b + E[1] * c, R[2] * a + U[2] * b + E[2] * c];
/** The way to the light. */
export const LIGHT: V3 = unit(mixv(-0.66, 0.6, 0.42));
const LA = unit([-LIGHT[1], LIGHT[0], 0]);
const LB: V3 = [LIGHT[1] * LA[2] - LIGHT[2] * LA[1], LIGHT[2] * LA[0] - LIGHT[0] * LA[2], LIGHT[0] * LA[1] - LIGHT[1] * LA[0]];
const d3 = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

interface Q { d: (x: number, y: number, z: number) => number; c: V3; r: number; b: number; g: number; carve: boolean; p: Prim }
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

function far(p: Prim): { d: Q['d']; c: V3; r: number } {
  if (p.k === 'cone') {
    const [ax, ay, az] = p.a;
    const bx = p.b[0] - ax, by = p.b[1] - ay, bz = p.b[2] - az;
    const bb = bx * bx + by * by + bz * bz || 1e-9;
    const { ra } = p;
    const dr = p.rb - p.ra;
    return {
      c: [ax + bx / 2, ay + by / 2, az + bz / 2], r: Math.sqrt(bb) / 2 + Math.max(p.ra, p.rb),
      d: (x, y, z) => {
        const qx = x - ax, qy = y - ay, qz = z - az;
        let h = (qx * bx + qy * by + qz * bz) / bb;
        h = h < 0 ? 0 : h > 1 ? 1 : h;
        return Math.sqrt((qx - bx * h) ** 2 + (qy - by * h) ** 2 + (qz - bz * h) ** 2) - ra - dr * h;
      },
    };
  }
  if (p.k === 'tri') {
    const { a, b, c, thick } = p;
    const s = (u: V3, v: V3): V3 => [u[0] - v[0], u[1] - v[1], u[2] - v[2]];
    const cr = (u: V3, v: V3): V3 => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const ba = s(b, a), cb = s(c, b), ac = s(a, c), n = cr(ba, ac);
    const e1 = cr(ba, n), e2 = cr(cb, n), e3 = cr(ac, n);
    const l1 = d3(ba, ba) || 1e-9, l2 = d3(cb, cb) || 1e-9, l3 = d3(ac, ac) || 1e-9, ln = d3(n, n) || 1e-9;
    const m: V3 = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3];
    const seg = (x: number, y: number, z: number, o: V3, w: V3, l: number): number => {
      const qx = x - o[0], qy = y - o[1], qz = z - o[2];
      let h = (qx * w[0] + qy * w[1] + qz * w[2]) / l;
      h = h < 0 ? 0 : h > 1 ? 1 : h;
      return (qx - w[0] * h) ** 2 + (qy - w[1] * h) ** 2 + (qz - w[2] * h) ** 2;
    };
    return {
      c: m, r: Math.max(Math.hypot(...s(a, m)), Math.hypot(...s(b, m)), Math.hypot(...s(c, m))) + thick,
      d: (x, y, z) => {
        const ax = x - a[0], ay = y - a[1], az = z - a[2];
        const i1 = e1[0] * ax + e1[1] * ay + e1[2] * az;
        const i2 = e2[0] * (x - b[0]) + e2[1] * (y - b[1]) + e2[2] * (z - b[2]);
        const i3 = e3[0] * (x - c[0]) + e3[1] * (y - c[1]) + e3[2] * (z - c[2]);
        if ((i1 >= 0 && i2 >= 0 && i3 >= 0) || (i1 <= 0 && i2 <= 0 && i3 <= 0)) { const q = n[0] * ax + n[1] * ay + n[2] * az; return Math.sqrt((q * q) / ln) - thick; }
        return Math.sqrt(Math.min(seg(x, y, z, a, ba, l1), seg(x, y, z, b, cb, l2), seg(x, y, z, c, ac, l3))) - thick;
      },
    };
  }
  const l = p.axes.map((v) => Math.hypot(v[0], v[1], v[2]) || 1e-6);
  const u = p.axes.map((v, i) => [v[0] / l[i], v[1] / l[i], v[2] / l[i]] as V3);
  const c = p.c;
  if (p.k === 'ell') {
    const least = Math.min(l[0], l[1], l[2]);
    return {
      c, r: Math.max(l[0], l[1], l[2]),
      d: (x, y, z) => {
        const qx = x - c[0], qy = y - c[1], qz = z - c[2];
        const a = (qx * u[0][0] + qy * u[0][1] + qz * u[0][2]) / l[0];
        const b = (qx * u[1][0] + qy * u[1][1] + qz * u[1][2]) / l[1];
        const e = (qx * u[2][0] + qy * u[2][1] + qz * u[2][2]) / l[2];
        const k0 = Math.sqrt(a * a + b * b + e * e);
        const k1 = Math.sqrt((a / l[0]) ** 2 + (b / l[1]) ** 2 + (e / l[2]) ** 2);
        return k1 < 1e-6 ? -least : (k0 * (k0 - 1)) / k1;
      },
    };
  }
  const rr = Math.min(p.round, l[0], l[1], l[2]);
  return {
    c, r: Math.hypot(l[0], l[1], l[2]),
    d: (x, y, z) => {
      const qx = x - c[0], qy = y - c[1], qz = z - c[2];
      const a = Math.abs(qx * u[0][0] + qy * u[0][1] + qz * u[0][2]) - l[0] + rr;
      const b = Math.abs(qx * u[1][0] + qy * u[1][1] + qz * u[1][2]) - l[1] + rr;
      const e = Math.abs(qx * u[2][0] + qy * u[2][1] + qz * u[2][2]) - l[2] + rr;
      return Math.sqrt(Math.max(a, 0) ** 2 + Math.max(b, 0) ** 2 + Math.max(e, 0) ** 2) + Math.min(0, Math.max(a, b, e)) - rr;
    },
  };
}
const BIN = 6;
/** The solids by where they lie across a way of looking (`a`, `b` its two lines), so that a ray that way asks only those it can meet. */
class Beam {
  private bins = new Map<number, Q[]>();
  constructor(qs: readonly Q[], private a: V3, private b: V3, pad: number) {
    for (const q of qs) {
      const x = d3(q.c, a), y = d3(q.c, b), r = q.r + q.b + pad;
      for (let i = Math.floor((x - r) / BIN); i <= Math.floor((x + r) / BIN); i++) for (let j = Math.floor((y - r) / BIN); j <= Math.floor((y + r) / BIN); j++) {
        const k = (i + 500) * 1000 + j + 500;
        const l = this.bins.get(k);
        if (l) l.push(q); else this.bins.set(k, [q]);
      }
    }
  }
  of(p: V3): readonly Q[] { return this.bins.get((Math.floor(d3(p, this.a) / BIN) + 500) * 1000 + Math.floor(d3(p, this.b) / BIN) + 500) ?? NONE; }
}
const NONE: readonly Q[] = [];
let G = -1;
/** How far the nearest of them is; G: whose group. (They come sorted by group, a group's hollows last.) */
function field(qs: readonly Q[], x: number, y: number, z: number): number {
  let best = 1e9;
  let d = 1e9;
  let g = -1;
  G = -1;
  for (let i = 0; i < qs.length; i++) {
    const q = qs[i];
    if (q.g !== g) { if (d < best) { best = d; G = g; } d = 1e9; g = q.g; }
    const dx = x - q.c[0], dy = y - q.c[1], dz = z - q.c[2];
    const out = Math.sqrt(dx * dx + dy * dy + dz * dz) - q.r;
    if (q.carve) { if (d < 1e8 && out < 0.5) d = Math.max(d, -q.d(x, y, z)); continue; }
    if (out > d + q.b) continue;
    // (nor what could not be the nearest of all, whatever it melts into)
    if (out > best + q.b) continue;
    const e = q.d(x, y, z);
    if (q.b > 0 && d < 1e8) { const h = q.b - Math.abs(d - e); d = Math.min(d, e) - (h > 0 ? (h * h) / (4 * q.b) : 0); } else if (e < d) d = e;
  }
  if (d < best) { best = d; G = g; }
  // (nothing is under the floor)
  return best;
}

export function light(sc: Sculpt, stuff: readonly Stuff[], ax: number, ay: number, w: number, h: number, lamp: Lamp | readonly Lamp[] | null, o: { rim?: boolean; size?: number } = {}): Lit {
  SC = (o.size ?? 1) / S3;
  const sc1 = SC;
  const lamps: readonly Lamp[] = lamp === null ? [] : Array.isArray(lamp) ? (lamp as readonly Lamp[]) : [lamp as Lamp];
  const names = new Map<string, number>();
  const qs: Q[] = sc.prims.map((p) => {
    const key = `${p.mat}:${p.piece}`;
    if (!names.has(key)) names.set(key, names.size);
    return { ...far(p), b: p.blend, g: names.get(key) as number, carve: p.carve === true, p };
  });
  qs.sort((a, b) => a.g - b.g || Number(a.carve) - Number(b.carve));
  const byGroup: Q[][] = [];
  for (const q of qs) (byGroup[q.g] ??= []).push(q);
  const eye = new Beam(qs, R, U, 0.3);
  const sun = new Beam(qs, LA, LB, 0.6);
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, near = -1e9, back = 1e9;
  const at = (p: V3): readonly [number, number, number] => [ax + d3(p, R) * sc1, ay - d3(p, U) * sc1, d3(p, E)];
  for (const q of qs) {
    if (q.carve) continue;
    const [x, y, z] = at(q.c);
    const r = q.r * SC + 1;
    x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r);
    near = Math.max(near, z + q.r + 1); back = Math.min(back, z - q.r - 1);
  }
  x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(w - 1, Math.ceil(x1)); y1 = Math.min(h - 1, Math.ceil(y1));
  const N = w * h;
  const z = new Float32Array(N).fill(-Infinity);
  const val = new Float32Array(N);
  const hot = new Float32Array(N);
  const mat = new Int16Array(N).fill(-1);
  const grp = new Int16Array(N).fill(-1);
  const dark = new Uint8Array(N);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const sx = (x + 0.5 - ax) / SC, sy = -(y + 0.5 - ay) / SC;
    const b = mixv(sx, sy, 0);
    const list = eye.of(b);
    if (!list.length) continue;
    let t = near, g = -1;
    let px = 0, py = 0, pz = 0;
    // (the floor stops it: where the ray goes under it)
    const stop = Math.max(back, -b[2] / E[2]);
    for (let i = 0; i < 90 && t > stop; i++) {
      px = b[0] + E[0] * t; py = b[1] + E[1] * t; pz = b[2] + E[2] * t;
      const d = field(list, px, py, pz);
      if (d < 0.03) { g = G; break; }
      t -= Math.max(0.04, d * 0.85);
    }
    if (g < 0) continue;
    const own = byGroup[g];
    const e = 0.4;
    const n = unit([
      field(own, px + e, py, pz) - field(own, px - e, py, pz),
      field(own, px, py + e, pz) - field(own, px, py - e, pz),
      field(own, px, py, pz + e) - field(own, px, py, pz - e),
    ]);
    // whose solid
    let q0 = own[0], bd = 1e9;
    for (const q of own) { if (q.carve) continue; const d = q.d(px, py, pz); if (d < bd) { bd = d; q0 = q; } }
    let m = q0.p.mat;
    const p: V3 = [px, py, pz];
    const has = stuff[m].at?.(p, n, q0.p.tag);
    if (has?.as !== undefined) m = has.as;
    const S = stuff[m];
    const k = y * w + x;
    z[k] = t; mat[k] = m; grp[k] = g;
    if (S.own) { val[k] = 0.5 + (has?.d ?? 0) / 7; continue; }
    // how open it lies
    const o1 = field(list, px + n[0] * 1.4, py + n[1] * 1.4, pz + n[2] * 1.4) / 1.4;
    const o2 = field(list, px + n[0] * 3.4, py + n[1] * 3.4, pz + n[2] * 3.4) / 3.4;
    const open = Math.max(0, Math.min(1, (o1 + o2) / 2));
    let key = d3(n, LIGHT);
    let shut = key <= 0.02;
    if (!shut) {
      let sx1 = px + n[0] * 0.5, sy1 = py + n[1] * 0.5, sz1 = pz + n[2] * 0.5;
      const ls = sun.of([sx1, sy1, sz1]);
      for (let s = 0.35, i = 0; i < 40 && s < 70; i++) {
        const d = field(ls, sx1 + LIGHT[0] * s, sy1 + LIGHT[1] * s, sz1 + LIGHT[2] * s);
        if (d < 0.06) { shut = true; break; }
        s += Math.max(0.3, d * 0.9);
      }
    }
    if (shut) { key = 0; dark[k] = 1; }
    const sky = 0.5 + 0.5 * n[2];
    let v = shut ? 0.03 + 0.2 * sky * open + 0.07 * Math.max(0, d3(n, E)) * open : 0.2 + 0.68 * key ** 0.8 * (0.72 + 0.28 * open) + 0.05 * sky;
    v -= (1 - open) * (S.hollow ?? 0.12);
    if (S.shine && !shut) { const hv = unit([LIGHT[0] + E[0], LIGHT[1] + E[1], LIGHT[2] + E[2]]); v += S.shine * Math.max(0, d3(n, hv)) ** 18; }
    if (S.least && v < S.least) v = S.least + (v - S.least) * 0.35;
    v += (has?.d ?? 0) / 7;
    let warm = 0;
    for (const lamp of lamps) {
      if (lamp.k <= 0) continue;
      const l: V3 = [lamp.p[0] - px, lamp.p[1] - py, lamp.p[2] - pz];
      const dl = Math.hypot(l[0], l[1], l[2]) || 1;
      const u: V3 = [l[0] / dl, l[1] / dl, l[2] / dl];
      let a = Math.max(0, d3(n, u) * 0.9 + 0.12) * (lamp.k / (1 + (dl / lamp.r) ** 2));
      if (a > 0.06 && !lamp.soft) for (let s = 0.9, i = 0; i < 18 && s < dl - 2; i++) {
        const d = field(qs, px + n[0] * 0.5 + u[0] * s, py + n[1] * 0.5 + u[1] * s, pz + n[2] * 0.5 + u[2] * s);
        if (d < 0.08) { a = 0; break; }
        s += Math.max(0.5, d);
      }
      warm += a;
    }
    if (warm > 0) { warm = Math.min(1.3, warm); hot[k] = warm; v += warm * 0.62 * (1 - 0.5 * v); }
    val[k] = v;
  }
  // THE EDGES: what stands in front has a light edge where the light comes from; what is behind it, just there, is a step darker
  const tone = new Int16Array(N).fill(-1);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const k = y * w + x;
    if (mat[k] < 0) continue;
    const S = stuff[mat[k]];
    let v = val[k];
    if (!S.own) {
      const zz = z[k];
      const up = y > 0 ? z[k - w] : -Infinity, le = x > 0 ? z[k - 1] : -Infinity;
      const dn = y < h - 1 ? z[k + w] : -Infinity, ri = x < w - 1 ? z[k + 1] : -Infinity;
      if (!dark[k] && (zz - up > 2.4 || zz - le > 2.4)) v += 0.13;
      if (Math.max(up, le, dn, ri) - zz > 2.2) v = Math.min(v - 0.14, 0.4);
    }
    const f = Math.max(0, Math.min(0.999, v)) * S.tones.length;
    tone[k] = Math.max(0, Math.min(S.tones.length - 1, Math.floor(f + (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.22)));
  }
  // (a lone dot among four of one tone takes theirs)
  const was = tone.slice();
  for (let y = y0 + 1; y < y1; y++) for (let x = x0 + 1; x < x1; x++) {
    const k = y * w + x;
    if (mat[k] < 0 || stuff[mat[k]].own) continue;
    const n = [k - 1, k + 1, k - w, k + w].filter((j) => mat[j] === mat[k]);
    if (n.length >= 3 && n.every((j) => was[j] === was[n[0]]) && was[n[0]] !== was[k]) tone[k] = was[n[0]];
  }
  const px = new Px(w, h);
  const memo = new Map<number, RGB>();
  for (let k = 0; k < N; k++) {
    if (mat[k] < 0) continue;
    const q = hot[k] > 0.62 ? 3 : hot[k] > 0.34 ? 2 : hot[k] > 0.15 ? 1 : 0;
    const key = mat[k] * 64 + tone[k] * 4 + q;
    let c = memo.get(key);
    if (!c) { c = warmed(rgb(stuff[mat[k]].tones[tone[k]]), q); memo.set(key, c); shades(c, stuff[mat[k]].tones, tone[k], q); }
    px.d.set([c[0], c[1], c[2], 255], k * 4);
  }
  if (o.rim !== false) edge(px, ENEMY_RIM);
  return { px, z, at };
}
/** WHAT EACH COLOUR BECOMES: a body that has lain a moment (one tone down, then two, and colder: its planes stay), and one whose own fires
 *  burn low. Asked by the bake for the lists of colours a figure is shown in. */
export const SHADES = new Map<number, { d1: RGB; d2: RGB; low: RGB }>();
export const word3 = (c: RGB): number => (c[0] << 16) | (c[1] << 8) | c[2];
const COLD: RGB = [22, 18, 58];
const cold = (c: RGB, k: number): RGB => [0, 1, 2].map((i) => Math.round(c[i] * (1 - k) + COLD[i] * k)) as unknown as RGB;
function shades(c: RGB, tones: readonly string[], t: number, q: number): void {
  if (SHADES.has(word3(c))) return;
  const at = (i: number): RGB => rgb(tones[Math.max(0, i)]);
  SHADES.set(word3(c), { d1: cold(at(t - 1), 0.12), d2: cold(at(t - 2), 0.24), low: q ? warmed(at(t - (q > 1 ? 2 : 1)), q > 2 ? 1 : 0) : c });
}
/** (a colour laid on by itself, a flame's, an eye's) */
export const shadeOf3 = (c: RGB): { d1: RGB; d2: RGB; low: RGB } => SHADES.get(word3(c)) ?? { d1: cold([c[0] * 0.62, c[1] * 0.55, c[2] * 0.62], 0.12), d2: cold([c[0] * 0.4, c[1] * 0.36, c[2] * 0.42], 0.24), low: c };
const FIRE: RGB = [255, 150, 74];
function warmed(c: RGB, q: number): RGB {
  if (!q) return c;
  const k = [0, 0.16, 0.32, 0.5][q];
  const l = (c[0] * 0.4 + c[1] * 0.4 + c[2] * 0.2) / 255;
  const f = (i: number): number => Math.round(Math.min(255, c[i] * (1 - k) + k * (FIRE[i] * (0.32 + 0.9 * l))));
  return [f(0), f(1), f(2)];
}

/** A DOT, or a small picture of letters (a colour each; '.' none), laid at a point of him, where he is not hidden by himself. */
export function lay(L: Lit, p: V3, rows: readonly string[], col: Readonly<Record<string, string>>, through = 1.6): void {
  const [x, y, z] = L.at(p);
  const X = Math.round(x - rows[0].length / 2), Y = Math.round(y - rows.length / 2);
  rows.forEach((r, j) => [...r].forEach((c, i) => {
    if (c === '.') return;
    const k = (Y + j) * L.px.w + X + i;
    if (X + i < 0 || Y + j < 0 || X + i >= L.px.w || Y + j >= L.px.h || L.z[k] > z + through || L.z[k] === -Infinity) return;
    const v = rgb(col[c]);
    L.px.d.set([v[0], v[1], v[2], 255], k * 4);
  }));
}
