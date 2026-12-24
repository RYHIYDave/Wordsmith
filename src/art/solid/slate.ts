// A MOUNTAIN OF SLATE (world.ts `Skin.land`), for a road on a cliff: no benches cut by men (land.ts) but the rock's own beds, all of them tilted the
// same way, split across into great plates; each plate is there or is gone, whole. So the mountain is planes: the broad tilted backs of the beds,
// and under each back the broken front of the bed that juts over the one below. Knows no place: it is told how high the mountain is where.
//   HOW: one leaning lattice through all of it. A bed is `thick` or so, a plate `long` along it and `deep` into the slope, none two alike. A plate is
//     there if its middle lies in the mountain (`inside`) and no part of it would stand on the floor or hide it (land.ts `sight`, `highest`).
//   THE FLOOR is under every spot one can walk on and goes a hand's breadth past it, as in land.ts.
import * as A from './world';
import * as G from './land';

const mx = Math.max, mn = Math.min, ab = Math.abs;
type V = [number, number, number];
/** The beds' own three ways: along the strike, down the dip (out of the mountain, toward the eye), up through the beds. */
export let ALONG: V = [1, 0, 0], DOWN: V = [0, 1, 0], UP: V = [0, 0, 1];
let thick = 0.8, long = 3.2, deep = 1.7;
/** (the plates split askew: how far along the bed a joint runs for each tile down it) */
const SKEW = 0.42;
const N = 65536, R = new Float32Array(N);
{ let s = 12345; for (let i = 0; i < N; i++) { s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff; R[i] = ((s >> 8) & 0xffff) / 65536; } }
const rnd = (a: number, b: number, c: number, s: number): number => R[(Math.imul(a, 7919) + Math.imul(b, 104729) + Math.imul(c, 15485863) + s * 31337) & (N - 1)];
const bed = (k: number): number => (k + (rnd(k, 0, 0, 1) - 0.5) * 0.55) * thick;
const joint = (k: number, i: number): number => (i + rnd(k, 0, 0, 2) + (rnd(k, i, 0, 3) - 0.5) * 0.7) * long;
const split = (k: number, i: number, j: number): number => (j + rnd(k, i, 0, 4) + (rnd(k, i, j, 5) - 0.5) * 0.6) * deep;
let inside: (x: number, y: number, z: number, r: number) => boolean = () => false;
let there = new Map<number, boolean>();
const at = (a: number, b: number, c: number): V => [ALONG[0] * a + DOWN[0] * b + UP[0] * c, ALONG[1] * a + DOWN[1] * b + UP[1] * c, ALONG[2] * a + DOWN[2] * b + UP[2] * c];

/** The mountain: `lean` how steep the beds fall toward the eye, `roll` how they climb across the screen, `yaw` how they are turned to it; the plates' sizes; what is in it. */
export function slate(o: { lean: number; roll: number; yaw: number; thick: number; long: number; deep: number; inside: typeof inside }): void {
  const h = Math.SQRT1_2, cy = Math.cos(o.yaw), sy = Math.sin(o.yaw), a0: V = [h * cy + h * sy, -h * cy + h * sy, 0], b0: V = [h * cy - h * sy, h * cy + h * sy, 0];
  ALONG = [a0[0] * Math.cos(o.roll), a0[1] * Math.cos(o.roll), Math.sin(o.roll)];
  const cr: V = [-a0[0] * Math.sin(o.roll), -a0[1] * Math.sin(o.roll), Math.cos(o.roll)];
  DOWN = [0, 1, 2].map((q) => b0[q] * Math.cos(o.lean) - cr[q] * Math.sin(o.lean)) as V;
  UP = [0, 1, 2].map((q) => cr[q] * Math.cos(o.lean) + b0[q] * Math.sin(o.lean)) as V;
  thick = o.thick; long = o.long; deep = o.deep; inside = o.inside;
  there = new Map();
  caps.clear();
}
const caps = new Map<number, number>();
/** How high anything may stand at a spot (0 on the floor). */
function cap(x: number, y: number): number {
  const i = Math.floor(x * 2), j = Math.floor(y * 2), key = j * 4096 + i;
  let c = caps.get(key);
  if (c === undefined) { const p = (i + 0.5) / 2, q = (j + 0.5) / 2; c = G.fromFloor(p, q) === 0 ? 99 : mn(99, G.highest(G.sight(p, q, -1, 18))); caps.set(key, c); }
  return c;
}
function solid(k: number, i: number, j: number): boolean {
  const key = ((k + 2048) * 1024 + (i + 512)) * 1024 + (j + 512), was = there.get(key);
  if (was !== undefined) return was;
  const c0 = bed(k), c1 = bed(k + 1), a0 = joint(k, i), a1 = joint(k, i + 1), b0 = split(k, i, j), b1 = split(k, i, j + 1), m = at((a0 + a1) / 2 - SKEW * (b0 + b1) / 2, (b0 + b1) / 2, (c0 + c1) / 2);
  let yes = m[0] > 1 && m[1] > 1 && m[0] < A.W - 2 && m[1] < A.H - 2 && inside(m[0], m[1], m[2], rnd(k, i, j, 6));
  for (let p = 0; yes && p <= 6; p++) for (let q = 0; yes && q <= 4; q++) for (const c of [c0, c1]) { const bb = b0 + ((b1 - b0) * q) / 4, P = at(a0 + ((a1 - a0) * p) / 6 - SKEW * bb, bb, c); if (P[2] > 0.02 && P[2] > cap(P[0], P[1])) { yes = false; break; } }
  there.set(key, yes);
  return yes;
}
/** THE ROAD IS CUT INTO IT: over the floor, and up to a block's side beyond, no plate goes on; the cut's sides stand on the same upright joints as the edge. How far into the cut a point is (above 0: in it). */
const airs = new Map<number, boolean>();
function cutAway(x: number, y: number): number {
  const l = Math.hypot(ALONG[0], ALONG[1]), ux = ALONG[0] / l, uy = ALONG[1] / l, u = cu(x, y) / BU, v = cv(x, y) / BV, j0 = Math.floor(v);
  let d = 9;
  for (let j = j0 - 1; j <= j0 + 1; j++) {
    const sh = rnd(j, 1, 0, 8), i0 = Math.floor(u - sh), cut = (i: number): number => i + sh + (rnd(i, j, 1, 13) - 0.5) * 0.66;
    for (let i = i0 - 1; i <= i0 + 1; i++) {
      const key = (j + 2048) * 4096 + i + 2048, c0 = cut(i), c1 = cut(i + 1);
      let air = airs.get(key);
      if (air === undefined) {
        air = false;
        for (const p of [0.02, 0.35, 0.65, 0.98]) for (const q of [0.02, 0.5, 0.98]) { const a = (c0 + (c1 - c0) * p) * BU, b = (j + q) * BV; if (G.floorLine(a * ux - b * uy, a * uy + b * ux) < 0.04) air = true; }
        airs.set(key, air);
      }
      if (air) d = mn(d, mx((c0 - u) * BU, (u - c1) * BU, ab(v - j - 0.5) * BV - BV / 2) - 0.03);
    }
  }
  return -d;
}
/** What of it a point is nearest to: 1 a plate, 0 the floor and the rock under it. And which plate (a number of its own, 0 to 1), how far to the plate's side. */
export const HIT = { plate: 0, r: 0, back: 0 };
let rim: ((x: number, y: number, i: number, j: number) => number) | null = null;
/** The road's edge over the drop, in upright blocks of the same rock (`f`: how high block (i, j) stands whose middle is there; -99: none). */
export const edged = (f: typeof rim): void => { rim = f; tall.clear(); airs.clear(); };
const tall = new Map<number, number>(), BU = 1.05, BV = 0.72;
const cu = (x: number, y: number): number => (x * ALONG[0] + y * ALONG[1]) / Math.hypot(ALONG[0], ALONG[1]), cv = (x: number, y: number): number => (-x * ALONG[1] + y * ALONG[0]) / Math.hypot(ALONG[0], ALONG[1]);
function blocks(x: number, y: number, z: number, d: number): number {
  const l = Math.hypot(ALONG[0], ALONG[1]), ux = ALONG[0] / l, uy = ALONG[1] / l, u = cu(x, y) / BU, v = cv(x, y) / BV, j0 = Math.floor(v);
  for (let j = j0 - 1; j <= j0 + 1; j++) {
    const sh = rnd(j, 1, 0, 8), i0 = Math.floor(u - sh), cut = (i: number): number => i + sh + (rnd(i, j, 1, 13) - 0.5) * 0.66;
    for (let i = i0 - 1; i <= i0 + 1; i++) {
      const key = (j + 2048) * 4096 + i + 2048;
      let h = tall.get(key);
      if (h === undefined) { const a = ((cut(i) + cut(i + 1)) / 2) * BU, b = (j + 0.5) * BV; h = rim!(a * ux - b * uy, a * uy + b * ux, i, j); tall.set(key, h); }
      if (h < -90) continue;
      const back = rnd(i, j, 0, 9) * 0.2, da = mx(cut(i) - u, u - cut(i + 1)) * BU, db = ab((v - j - 0.5) * BV) - BV / 2 + (h < 0 ? back : 0), dz = z - h, e = mx(da - 0.012, db - 0.012, dz), q = e > 0 ? Math.hypot(mx(0, da - 0.012), mx(0, db - 0.012), mx(0, dz)) : e;
      if (q < d) { d = q; HIT.plate = 2; HIT.r = rnd(i, j, 0, 10); }
    }
  }
  return d;
}
const APRON = 0.08;
export function near(x: number, y: number, z: number): number {
  const line = G.floorLine(x, y);
  let d = mx(line - APRON, z);
  HIT.plate = 0; HIT.r = 0;
  if (rim && z < 0.5 && line > -0.4 && line < 2.6) d = blocks(x, y, z, d);
  if (line < -0.9) return z > 0.02 ? mn(z, -line - 0.4) : mx(z, A.FOOT - z);
  const cut = z > -0.3 && line < 1.7 ? mn(z, cutAway(x, y)) : -9;
  const b = x * DOWN[0] + y * DOWN[1] + z * DOWN[2], a = x * ALONG[0] + y * ALONG[1] + z * ALONG[2] + SKEW * b, c = x * UP[0] + y * UP[1] + z * UP[2];
  let most = 0.42;
  const k0 = Math.floor(c / thick);
  for (let k = k0 - 2; k <= k0 + 1; k++) {
    const c0 = bed(k), c1 = bed(k + 1), dc = mx(c0 - c, c - c1);
    if (dc > mn(d, most)) continue;
    const i0 = Math.floor(a / long - rnd(k, 0, 0, 2));
    for (let i = i0 - 1; i <= i0 + 1; i++) {
      const a0 = joint(k, i), a1 = joint(k, i + 1), da = mx(a0 - a, a - a1) * 0.92;
      if (da > mn(d, most)) continue;
      const j0 = Math.floor(b / deep - rnd(k, i, 0, 4));
      for (let j = j0 - 1; j <= j0 + 1; j++) {
        const b0 = split(k, i, j), b1 = split(k, i, j + 1), db = mx(b0 - b, b - b1);
        if (db > mn(d, most) || !solid(k, i, j)) continue;
        // (each plate a hair larger than its place, so that nothing is seen between two that touch)
        // (its two front corners broken, each as it broke)
        const r5 = rnd(k, i, j, 11), r6 = rnd(k, i, j, 12), br = mx(r5 < 0.6 ? (a - a1 + 0.3 + r5 * 1.6) * 0.62 + (b - b1 + 0.1) * 0.62 : -9, r6 < 0.6 ? (a0 - a + 0.3 + r6 * 1.6) * 0.5 + (b - b1 + 0.1) * 0.7 : -9);
        const e = mx(da, db, dc, br) - 0.012, q = e > 0 ? mx(br, Math.hypot(mx(0, da), mx(0, db), mx(0, dc))) - 0.012 : e;
        const w = mx(q, cut);
        if (w < d) { d = w; HIT.plate = w > q ? 3 : 1; HIT.back = (b - b0) / (b1 - b0); HIT.r = rnd(k, i, j, 7); }
      }
    }
  }
  return mx(mn(d, most), A.FOOT - z);
}
/** How high the mountain is at a spot, from above (-99: nothing). */
const tops = new Map<number, number>();
export function heightAt(x: number, y: number): number {
  const key = Math.floor(y * 8) * 8192 + Math.floor(x * 8);
  let h = tops.get(key);
  if (h !== undefined) return h;
  h = -99;
  for (let z = A.TOP, n = 0; z > A.FOOT + 0.2 && n < 400; n++) { const d = near(x, y, z); if (d < 0.015) { h = z; break; } z -= mx(0.01, d); }
  tops.set(key, h);
  return h;
}
export const forget = (): void => { tops.clear(); };
/** Where in its beds a point lies: along them, down them, through them; and the bed's own number. */
export const inBeds = (x: number, y: number, z: number): [number, number, number, number] => {
  const c = x * UP[0] + y * UP[1] + z * UP[2]; let k = Math.floor(c / thick); if (c < bed(k)) k--; else if (c > bed(k + 1)) k++;
  return [x * ALONG[0] + y * ALONG[1] + z * ALONG[2], x * DOWN[0] + y * DOWN[1] + z * DOWN[2], c - bed(k), k];
};
export const landAt = (i: number, j: number): boolean => { for (const [a, b] of [[0.2, 0.2], [0.7, 0.2], [0.2, 0.7], [0.7, 0.7]]) if (heightAt(i + a, j + b) > -90) return true; return false; };
void ab;
