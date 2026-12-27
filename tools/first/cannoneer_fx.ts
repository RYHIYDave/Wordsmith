// WHAT THE CANNONEER'S POWDER DOES, drawn large and new: the fire at the gun's mouth and the ring that rolls out of it, the ball and what it leaves in the air, where it strikes.
// Everything stands in his own space (x the way he faces) and is seen by the game's one camera, so that the ring is a ring round the gun from each of his eight sides.
// Heaps in it are no puffs: a field of them, torn by a slow noise, given a height, and that height lit from the upper left in clear steps.
//   npx tsx tools/first/cannoneer_fx.ts look <out.png> <what> [times]
import fs from 'node:fs';
import { stage } from '../../src/art/skin';
import { turnedStage } from '../../src/art/warrior_up';
import { CN_SPIN } from '../../src/art/heroes6/cannoneer';
import type { V3 } from '../../src/art/skeleton';
import type { CnSide } from '../../src/art/heroes6/cannoneer';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';

type C3 = readonly [number, number, number];
const hex = (h: string): C3 => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as unknown as C3;
/** Fire, hottest first; smoke of black powder, lightest first; dust of the floor; broken stone. */
export const FIRE = ['#fffbe6', '#ffe98a', '#ffc23a', '#ff8a1e', '#e84a14', '#96221a'].map(hex);
export const SMOKE = ['#e6dcd6', '#b9adb6', '#83778f', '#544867', '#352b4a'].map(hex);
export const DUST = ['#d8c8b4', '#a8968e', '#776878', '#4c415c'].map(hex);
export const STONE = ['#d2ccd6', '#9a93a6', '#625b74', '#3a3350', '#221c38'].map(hex);

export interface Pic { w: number; h: number; ax: number; ay: number; d: Uint8ClampedArray }
export const pic = (w: number, h: number, ax: number, ay: number): Pic => ({ w, h, ax, ay, d: new Uint8ClampedArray(w * h * 4) });
const h2 = (x: number, y: number, s: number): number => { let v = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 974711)) | 0; v = Math.imul(v ^ (v >>> 13), 1274126177); return ((v ^ (v >>> 16)) & 0xffff) / 65535; };
export function noise(x: number, y: number, s: number): number {
  const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const a = h2(xi, yi, s), b = h2(xi + 1, yi, s), c = h2(xi, yi + 1, s), d = h2(xi + 1, yi + 1, s);
  return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
}
export const two = (x: number, y: number, s: number): number => { const v = (noise(x, y, s) * 2 + noise(x * 2.1, y * 2.1, s + 7)) / 3; return Math.max(0, Math.min(1, (v - 0.5) * 1.7 + 0.5)); };
export const rnd = (s: number): (() => number) => { let v = s * 7919 + 13; return () => { v = (Math.imul(v, 1103515245) + 12345) & 0x7fffffff; return v / 0x7fffffff; }; };
export const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
export const ease = (k: number, p = 2.2): number => 1 - Math.pow(1 - clamp(k), p);

/** The camera of one of his sides: a point of his space to the picture (right, down, near). */
export type Cam = (p: V3) => V3;
export function camOf(side: CnSide): Cam { const st = turnedStage(stage('front', 0, 0), CN_SPIN[side]); return (p) => { const [x, y] = st.at(p); return [x, y, st.near(p)]; }; }

/** One lump: where on the picture (from the anchor) and how near, how large, how hot (1 white to 0 cold), how torn (0 whole to 1 gone); `flat`: drawn low over the floor. */
export interface Lump { x: number; y: number; z: number; r: number; hot: number; torn: number; flat?: number; dust?: boolean; /** drawn out along a way of the picture */ ux?: number; uy?: number; long?: number }
export interface Air { cell?: number; seed: number; /** how far the tearing has crept */ run: number; warp?: number; /** the light of a fire near by: where, how far, how strong */ by?: readonly [number, number, number, number] }
/** THE FIELD OF LUMPS, painted. */
export function puffs(P: Pic, L: readonly Lump[], o: Air): void {
  const { w, h, ax, ay, d } = P, cell = o.cell ?? 9, H = new Float32Array(w * h).fill(-1e9), HOT = new Float32Array(w * h), IN = new Float32Array(w * h), K = new Uint8Array(w * h), wp = o.warp ?? 1;
  const wx = new Float32Array(w * h), wy = new Float32Array(w * h), tear = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, a = (x - ax) / cell, b = (y - ay) / cell; wx[i] = (two(a + 40, b + 40 + o.run, o.seed) - 0.5) * cell * 1.5 * wp + (noise(a * 3 + 9, b * 3 + o.run * 2, o.seed + 5) - 0.5) * cell * 0.5 * wp; wy[i] = (two(a + 70, b + 20 + o.run, o.seed + 1) - 0.5) * cell * 1.5 * wp + (noise(a * 3 + 31, b * 3 + o.run * 2, o.seed + 6) - 0.5) * cell * 0.5 * wp; tear[i] = two(a * 0.9 + 20 - o.run * 0.4, b * 1.3 + 90 + o.run * 0.7, o.seed + 2); }
  for (const l of L) {
    const sq = l.flat ?? 1, R = l.r * (l.long ?? 1) + cell * 1.4, x0 = Math.max(0, Math.floor(ax + l.x - R)), x1 = Math.min(w - 1, Math.ceil(ax + l.x + R)), y0 = Math.max(0, Math.floor(ay + l.y - R)), y1 = Math.min(h - 1, Math.ceil(ay + l.y + R));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * w + x; let dx = x + 0.5 - ax - l.x + wx[i], dy = (y + 0.5 - ay - l.y + wy[i] * sq) / sq;
      if (l.long) { const u = l.ux as number, v = l.uy as number, a = (dx * u + dy * v) / l.long, b = -dx * v + dy * u; dx = a; dy = b; }
      const q = (dx * dx + dy * dy) / (l.r * l.r);
      if (q >= 1) continue;
      const k = 1 - q;
      if (l.torn > 0 && tear[i] < l.torn * (1.25 - 0.55 * k)) continue;
      const z = l.z + Math.sqrt(k) * l.r;
      if (z > H[i]) { H[i] = z; IN[i] = k; K[i] = l.dust ? 1 : 0; }
      // (fire adds up: the hottest of what lies there)
      HOT[i] = Math.max(HOT[i], l.hot * (0.3 + 0.8 * Math.pow(k, 0.7)) * (0.78 + 0.44 * tear[i]));
    }
  }
  // (the light falls on large calm heaps, not on every crumb of their edge: the height is smoothed among what is there)
  const G = H.slice();
  for (let pass = 0; pass < 2; pass++) for (const [sx, sy] of [[1, 0], [0, 1]]) { const F = G.slice(), n = Math.max(2, Math.round(cell * 0.33)); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (H[i] < -1e8) continue; let a = 0, c = 0; for (let j = -n; j <= n; j++) { const X = x + j * sx, Y = y + j * sy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const v = F[Y * w + X]; if (H[Y * w + X] < -1e8) continue; a += v; c++; } G[i] = a / c; } }
  const on = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < w && y < h && H[y * w + x] > -1e8;
  const T = new Int8Array(w * h).fill(-1);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!on(x, y)) continue;
    const i = y * w + x, at = (a: number, b: number): number => (on(a, b) ? G[b * w + a] : G[i] - 3.2);
    const gx = (at(x + 2, y) - at(x - 2, y)) / 4, gy = (at(x, y + 2) - at(x, y - 2)) / 4, n = Math.hypot(gx, gy, 1), nx = -gx / n, ny = -gy / n, nz = 1 / n;
    let lit = -nx * 0.46 - ny * 0.7 + nz * 0.42;
    const hot = HOT[i];
    if (hot > 0.16) { const t = hot > 0.93 ? 0 : hot > 0.76 ? 1 : hot > 0.58 ? 2 : hot > 0.42 ? 3 : hot > 0.27 ? 4 : 5; T[i] = t; continue; }
    // (the fire near by lights what faces it)
    if (o.by) { const bx = o.by[0] - (x - ax), bY = o.by[1] - (y - ay), l = Math.hypot(bx, bY) || 1, f = (1 - l / o.by[2]) * o.by[3] * clamp((nx * bx + ny * bY) / l + 0.35); if (f > 0.42) { T[i] = f > 0.75 ? 3 : 4; continue; } if (f > 0.2) { T[i] = 5; continue; } }
    lit += (tear[i] - 0.5) * 0.1;
    const t = lit > 0.7 ? 0 : lit > 0.42 ? 1 : lit > 0.06 ? 2 : lit > -0.34 ? 3 : 4;
    T[i] = (K[i] ? 20 : 10) + (K[i] ? Math.min(3, t) : t);
  }
  // (crumbs: a scrap of one tone smaller than five dots takes what is beside it; twice)
  for (let r = 0; r < 2; r++) for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, a = [T[i - 1], T[i + 1], T[i - w], T[i + w]], same = a.filter((v) => v === T[i]).length; if (same === 0) T[i] = a[0] === a[1] ? a[0] : a[2] === a[3] ? a[2] : a[0]; }
  whole(T, w, h, 7);
  for (let i = 0; i < w * h; i++) { const t = T[i]; if (t < 0) continue; const c = t >= 20 ? DUST[t - 20] : t >= 10 ? SMOKE[t - 10] : FIRE[t]; d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255; }
}
/** No island of what is painted smaller than so many dots. */
export function whole(T: Int8Array, w: number, h: number, least: number): void {
  const seen = new Uint8Array(w * h), st: number[] = [];
  for (let s = 0; s < w * h; s++) { if (T[s] < 0 || seen[s]) continue; const o = [s]; seen[s] = 1; st.push(s); while (st.length) { const i = st.pop() as number, x = i % w; for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < w * h && !seen[j] && T[j] >= 0) { seen[j] = 1; st.push(j); o.push(j); } } if (o.length < least) for (const i of o) T[i] = -1; }
}
/** A flat shape of one colour. */
export function poly(P: Pic, pts: readonly (readonly [number, number])[], c: C3, a = 255): void {
  const ys = pts.map((p) => p[1] + P.ay), y0 = Math.max(0, Math.floor(Math.min(...ys))), y1 = Math.min(P.h - 1, Math.ceil(Math.max(...ys)));
  for (let y = y0; y <= y1; y++) { const X: number[] = [], yy = y + 0.5; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length], ay = p[1] + P.ay, by = q[1] + P.ay; if (ay <= yy !== by <= yy) X.push(p[0] + P.ax + ((yy - ay) / (by - ay)) * (q[0] - p[0])); } X.sort((m, n) => m - n); for (let i = 0; i + 1 < X.length; i += 2) for (let x = Math.max(0, Math.round(X[i])); x < Math.min(P.w, Math.round(X[i + 1])); x++) { const j = (y * P.w + x) * 4; P.d[j] = c[0]; P.d[j + 1] = c[1]; P.d[j + 2] = c[2]; P.d[j + 3] = a; } }
}

// ---------------------------------------------------------------------------------------------
/** THE SHOT: picture 0 the powder goes off; the long tongue, the jets to every side, then the ring: it leaves the mouth burning, rolls on ahead growing, goes to smoke, tears.
 * `k`: how great (1 the first two, 1.45 the third). The anchor is the middle of the gun's mouth. */
export function muzzle(side: CnSide, i: number, k: number, seed: number): Pic {
  const cam = camOf(side), S = Math.ceil(210 * k), P = pic(S * 2, Math.ceil(S * 1.7), S, Math.ceil(S * 0.95)), L: Lump[] = [], r = rnd(seed), put = (p: V3, rad: number, hot: number, torn: number, more: Partial<Lump> = {}): void => { const [x, y, z] = cam(p); L.push({ x, y, z, r: rad, hot, torn, ...more }); };
  const t = i / 14, [fx, fy] = cam([1, 0, 0]), fl = Math.hypot(fx, fy) || 1, ux = fx / fl, uy = fy / fl;
  // THE TONGUE: out along the gun, longest in the second picture, torn off its foot after that and going out at its point
  const reach = [62, 98, 104, 96, 84][i] ?? 0, foot = [0, 0, 10, 34, 58][i] ?? 0;
  if (reach) for (let j = 0; j < 26; j++) {
    const a = j / 25, at = foot + (reach - foot) * a, fat = Math.sin(Math.PI * Math.min(1, 0.16 + a * 0.84)) ** 0.8, w = [15, 16, 13, 10, 7][i] * fat + 2, q = r() * 6.28, off = w * 0.55 * r();
    put([at * k, Math.cos(q) * off * k, Math.sin(q) * off * k + a * a * 6 * k], w * k, [1.2, 1.12, 0.98, 0.8, 0.6][i] * (1.04 - a * 0.4), [0, 0.08, 0.26, 0.42, 0.55][i] + a * 0.1);
  }
  // JETS out to every side at the mouth (the gun's lip throws them), six, no two alike
  if (i < 4) for (let j = 0; j < 7; j++) { const q = j * 0.9 + 0.3 + r() * 0.35, len = (20 + 22 * r()) * [0.8, 1.15, 1.2, 1.1][i], from = [2, 5, 14, 22][i]; for (let m = 0; m < 7; m++) { const a = m / 6, d = from + (len - from) * a; if (d < 0) continue; put([(4 + d * 0.45) * k, Math.cos(q) * d * k, Math.sin(q) * d * k], ([7, 7, 5, 3.4][i] * (1 - a * 0.75) + 1.2) * k, [1.05, 0.9, 0.66, 0.45][i] * (1.05 - a * 0.45), [0, 0.1, 0.3, 0.5][i]); } }
  // THE RING
  if (i >= 1) {
    const age = (i - 1) / 14, R = (13 + 33 * ease(age * 1.25, 2)) * k, out = (12 + 62 * ease(age * 1.1, 1.9)) * k, tube = (6.5 + 6 * ease(age * 1.6) - 11.5 * clamp((age - 0.42) / 0.58)) * k, hot = clamp(1.08 - age * 2.7, 0, 1.08), up = 10 * age * age * k;
    const N = 46;
    for (let j = 0; j < N; j++) {
      const q = (j / N) * Math.PI * 2, big = 0.62 + 0.75 * two(Math.cos(q) * 1.7 + 9, Math.sin(q) * 1.7 + 9, seed + 3), Rj = R * (0.9 + 0.24 * two(Math.cos(q) * 1.2 + 30, Math.sin(q) * 1.2 + 30, seed + 4)), ahead = (two(Math.cos(q) * 1.4 + 50, Math.sin(q) * 1.4 + 50, seed + 8) - 0.5) * 15 * k * (0.4 + age);
      put([out + ahead, Math.cos(q) * Rj, Math.sin(q) * Rj * 0.96 + up], Math.max(1, tube * big), hot * (0.75 + 0.45 * big), clamp((age - 0.14) * 0.62) * (0.8 + 0.5 * (1 - big)));
    }
  }
  // what is left at the mouth: smoke that goes up out of the bore
  if (i >= 3) { const a = (i - 3) / 12; for (let j = 0; j < 9; j++) { const b = j / 8, s = (8 + 34 * b) * (0.4 + 0.9 * ease(a)) * k; put([(6 + s * 0.9) * (1 - a * 0.35), (r() - 0.5) * 12 * k, (2 + 26 * a * (0.4 + b)) * k + (r() - 0.3) * 8 * k], (5.5 + 6 * ease(a) * (0.6 + 0.6 * r()) - 7 * clamp((a - 0.6) / 0.4)) * k, clamp(0.45 - a * 2.4, 0, 1), clamp(0.05 + a * 0.5)); } }
  puffs(P, L.filter((l) => l.r > 0.8), { seed, run: i * 0.16, cell: 9 * Math.sqrt(k), warp: 0.6 + 0.9 * t, by: i < 7 ? [ux * (40 + 40 * t) * k, uy * (40 + 40 * t) * k, 90 * k, 1.15 - i * 0.14] : undefined });
  return P;
}

export function sheet(pics: Pic[][], k: number, floor: readonly C3[]): { w: number; h: number; buf: Uint8Array } {
  const cols = Math.max(...pics.map((r) => r.length)), all = pics.flat(); let l = 0, u = 0, rr = 0, dn = 0;
  for (const p of all) for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[(y * p.w + x) * 4 + 3]) { l = Math.max(l, p.ax - x); rr = Math.max(rr, x - p.ax + 1); u = Math.max(u, p.ay - y); dn = Math.max(dn, y - p.ay + 1); }
  l += 3; rr += 3; u += 3; dn += 3; const w = l + rr, h = u + dn, W = w * k * cols, H = h * k * pics.length, b = new Uint8Array(W * H * 4);
  for (let i = 0; i < W * H; i++) { const f = floor[(Math.floor(i / W / (h * k)) % floor.length)]; b[i * 4] = f[0]; b[i * 4 + 1] = f[1]; b[i * 4 + 2] = f[2]; b[i * 4 + 3] = 255; }
  pics.forEach((row, r) => row.forEach((p, c) => { for (let y = 0; y < h * k; y++) for (let x = 0; x < w * k; x++) { const px = p.ax - l + ((x / k) | 0), py = p.ay - u + ((y / k) | 0); if (px < 0 || py < 0 || px >= p.w || py >= p.h) continue; const i = (py * p.w + px) * 4, a = p.d[i + 3] / 255; if (!a) continue; const o = ((r * h * k + y) * W + c * w * k + x) * 4; for (let q = 0; q < 3; q++) b[o + q] = p.d[i + q] * a + b[o + q] * (1 - a); } }));
  return { w: W, h: H, buf: b };
}
if (process.argv[1]?.endsWith('cannoneer_fx.ts') && process.argv[2] === 'look') {
  const [, , , out, what, times = '1'] = process.argv; const [n, s = '', kk = '1'] = what.split(':');
  let rows: Pic[][] = [];
  if (n === 'muzzle') rows = s.split('+').map((sd) => (process.env.PICS ?? '0,1,2,3,4,6,8,10,12,14').split(',').map(Number).map((i) => muzzle(sd as CnSide, i, Number(kk), 5)));
  const p = sheet(rows, Number(times), [[58, 52, 74]]);
  fs.writeFileSync(out, encodePng(p.w, p.h, Buffer.from(p.buf))); console.log(p.w, p.h);
}
