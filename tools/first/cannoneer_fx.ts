// WHAT THE CANNONEER'S POWDER DOES, drawn large and new: the fire at the gun's mouth and the ring that rolls out of it, the ball and what it leaves in the air, where it strikes.
// Everything stands in his own space (x the way he faces) and is seen by the game's one camera, so that the ring is a ring round the gun from each of his eight sides.
// Heaps in it are no puffs: a field of them, torn by a slow noise, given a height, and that height lit from the upper left in clear steps.
//   npx tsx tools/first/cannoneer_fx.ts look <out.png> <what> [times]
import fs from 'node:fs';
import { stage } from '../../src/art/skin';
import { turnedStage } from '../../src/art/warrior_up';
import { CF_SPIN } from '../../src/art/first/cannoneer_dummy';
import type { V3 } from '../../src/art/skeleton';
import type { CfSide } from '../../src/art/first/cannoneer_dummy';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';

type C3 = readonly [number, number, number];
const hex = (h: string): C3 => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as unknown as C3;
/** HIS OWN POWER, hottest first: bare it is raw cyan light, the friend's (a word laid on the shot gives it that word's colours: godot/scripts/first/cannoneer.gd); smoke of black powder, lightest first; dust of
 * the floor; broken stone. */
export const POWER = ['#fdfffe', '#d9fffb', '#8bf4f3', '#3ddce9', '#1d86a5', '#105f7d'];
export const FIRE = POWER.map(hex);
export const SMOKE = ['#e6dcd6', '#b9adb6', '#83778f', '#544867', '#352b4a'].map(hex);
/** The smoke of Broadside's blast, burnt: three clear tones of grey violet, the lightest where the light falls on it; never black. */
export const BURNT = ['#8a7c98', '#5d4f70', '#3d3253'].map(hex);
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
export function camOf(side: CfSide): Cam { const st = turnedStage(stage('front', 0, 0), CF_SPIN[side]); return (p) => { const [x, y] = st.at(p); return [x, y, st.near(p)]; }; }

/** One lump: where on the picture (from the anchor) and how near, how large, how hot (1 white to 0 cold), how torn (0 whole to 1 gone); `flat`: drawn low over the floor. */
export interface Lump { x: number; y: number; z: number; r: number; hot: number; torn: number; flat?: number; dust?: boolean; burnt?: boolean; /** drawn out along a way of the picture */ ux?: number; uy?: number; long?: number }
export interface Air { /** no scrap smaller than so many dots */ least?: number; cell?: number; seed: number; /** how far the tearing has crept */ run: number; warp?: number; /** the light of a fire near by: where, how far, how strong */ by?: readonly [number, number, number, number] }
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
      if (z > H[i]) { H[i] = z; IN[i] = k; K[i] = l.burnt ? 2 : l.dust ? 1 : 0; }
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
    if (K[i] === 2) { T[i] = 30 + (lit > 0.56 ? 0 : lit > 0.06 ? 1 : 2); continue; }
    const t = lit > 0.7 ? 0 : lit > 0.42 ? 1 : lit > 0.06 ? 2 : lit > -0.34 ? 3 : 4;
    T[i] = (K[i] ? 20 : 10) + (K[i] ? Math.min(3, t) : t);
  }
  // (crumbs: a scrap of one tone smaller than five dots takes what is beside it; twice)
  for (let r = 0; r < 2; r++) for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, a = [T[i - 1], T[i + 1], T[i - w], T[i + w]], same = a.filter((v) => v === T[i]).length; if (same === 0) T[i] = a[0] === a[1] ? a[0] : a[2] === a[3] ? a[2] : a[0]; }
  whole(T, w, h, o.least ?? 7);
  for (let i = 0; i < w * h; i++) { const t = T[i]; if (t < 0) continue; const c = t >= 30 ? BURNT[t - 30] : t >= 20 ? DUST[t - 20] : t >= 10 ? SMOKE[t - 10] : FIRE[t]; d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255; }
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
export function muzzle(side: CfSide, i: number, k: number, seed: number): Pic {
  const cam = camOf(side), S = Math.ceil(210 * k), P = pic(S * 2, Math.ceil(S * 1.7), S, Math.ceil(S * 0.95)), L: Lump[] = [], r = rnd(seed), put = (p: V3, rad: number, hot: number, torn: number, more: Partial<Lump> = {}): void => { const [x, y, z] = cam(p); L.push({ x, y, z, r: rad, hot, torn, ...more }); };
  const t = i / 14, [fx, fy] = cam([1, 0, 0]), fl = Math.hypot(fx, fy) || 1, ux = fx / fl, uy = fy / fl;
  // THE TONGUE: out along the gun, longest in the second picture, torn off its foot after that and going out at its point
  const reach = [62, 98, 104, 92][i] ?? 0, foot = [0, 0, 12, 46][i] ?? 0;
  if (reach) for (const [n, len, off, wide, slow] of [[0, 1, 0, 1, 1], [1, 0.84, 0.16, 0.62, 0.86], [2, 0.76, -0.15, 0.56, 0.8], [3, 0.6, 0.3, 0.46, 0.7], [4, 0.52, -0.31, 0.42, 0.62]] as const) {
    // (five lances out of one root, each to a point of its own)
    const q = n * 2.4 + 0.7, from = foot * slow, to = reach * len, N = 15;
    for (let j = 0; j < N; j++) {
      const a = j / (N - 1), d = from + (to - from) * a; if (to <= from) continue;
      const thick = [14, 15, 11.5, 8.5, 5.5][i] * wide * Math.pow(1 - a, 0.75) * (0.7 + 0.5 * Math.exp(-(((a - 0.25) / 0.25) ** 2))) + 1.3, [x, y, z] = cam([d * k, (Math.sin(off) * d + Math.sin(q) * 3) * k, (Math.cos(q) * Math.abs(Math.sin(off)) * d * 0.9 + a * a * 5) * k]);
      L.push({ x, y, z, r: thick * k, hot: [1.3, 1.22, 1.02, 0.82, 0.6][i] * (1.04 - a * 0.52), torn: [0, 0.04, 0.2, 0.36, 0.5][i] * (0.4 + a * 0.7), ux, uy, long: 1 + 0.9 * a * Math.min(1, fl / 0.7) });
    }
  }
  // JETS out to every side at the mouth (the gun's lip throws them), six, no two alike
  if (i < 4) for (let j = 0; j < 7; j++) { const q = j * 0.9 + 0.3 + r() * 0.35, len = (20 + 22 * r()) * [0.8, 1.15, 1.2, 1.1][i], from = [2, 5, 14, 22][i]; for (let m = 0; m < 7; m++) { const a = m / 6, d = from + (len - from) * a; if (d < 0) continue; put([(4 + d * 0.7) * k, Math.cos(q) * d * k, Math.sin(q) * d * (Math.sin(q) > 0 ? 0.5 : 0.9) * k], ([7, 7, 5, 3.4][i] * (1 - a * 0.75) + 1.2) * k, [1.05, 0.9, 0.66, 0.45][i] * (1.05 - a * 0.45), [0, 0.1, 0.3, 0.5][i]); } }
  // THE RING: a thin ragged hoop of the smoke the ball trails, square across the line of fire: it widens fast, tears, and has frayed away by its sixth picture. Scraps drawn out along the hoop, no two as thick, gaps between them.
  const O: Lump[] = [];
  if (i >= 1 && i <= 6) {
    const age = (i - 1) / 5, R = (13 + 33 * ease(age, 1.7)) * k, out = (13 + 42 * ease(age, 1.8)) * k, N = 64;
    // (from the very side it would be a line: there it leans a little to the eye)
    const tilt = side === 'side' ? 0.34 : side === 'sideL' ? -0.34 : 0;
    for (let j = 0; j < N; j++) {
      const q = (j / N) * Math.PI * 2, n1 = two(Math.cos(q) * 2.2 + 11, Math.sin(q) * 2.2 + 11, seed + 21), n2 = two(Math.cos(q) * 4 + 31, Math.sin(q) * 4 + 31, seed + 23), at = (e: number): V3 => { const rr = R * (0.93 + 0.16 * n1 + 0.05 * age * Math.sin(q * 5 + seed)), a = Math.cos(q + e) * rr; return [out + a * Math.sin(tilt) + (n2 - 0.5) * 9 * age * k, a * Math.cos(tilt), Math.sin(q + e) * rr * 0.96 + 4 * age * k]; };
      const rad = ((3.1 + 3.4 * n2) * (1 - 0.18 * age) - 7.5 * clamp(n1 * 1.3 - 1 + age * 0.8)) * Math.sqrt(k);
      if (rad < 1.2) continue;
      const [x, y, z] = cam(at(0)), [x2, y2] = cam(at(0.1)), l = Math.hypot(x2 - x, y2 - y) || 1;
      O.push({ x, y, z, r: rad, hot: i === 1 ? 0.72 : i === 2 ? 0.34 * n2 : 0, torn: clamp(0.04 + age * 0.3), ux: (x2 - x) / l, uy: (y2 - y) / l, long: 1.7 });
    }
  }
  const ring = pic(P.w, P.h, P.ax, P.ay); puffs(ring, O, { seed: seed + 1, run: i * 0.22, least: 8, cell: 7, warp: 0.55 + 0.35 * i / 6 });
  puffs(P, L.filter((l) => l.r > 0.8), { seed, run: i * 0.16, least: 12, cell: 9 * Math.sqrt(k), warp: 0.6 + 0.9 * t, by: i < 7 ? [ux * (40 + 40 * t) * k, uy * (40 + 40 * t) * k, 90 * k, 1.15 - i * 0.14] : undefined });
  for (let q = 0; q < P.d.length; q += 4) if (!P.d[q + 3] && ring.d[q + 3]) P.d.set(ring.d.subarray(q, q + 4), q);
  return P;
}

// ---------------------------------------------------------------------------------------------
/** THE BALL: iron, as large as his fist and a half, cast in two halves (the seam shows how it turns over); its back still red from the powder in the first pictures. */
export function ball(side: CfSide, i: number, hot: number, R = 9.5): Pic {
  const [fx, fy] = camOf(side)([1, 0, 0]), fl = Math.hypot(fx, fy) || 1, ux = fx / fl, uy = fy / fl;
  const M = Math.ceil(R) + 4, D = M * 2, P = pic(D, D, M, M), T = [[214, 218, 226], [142, 150, 172], [88, 92, 122], [54, 54, 86], [32, 28, 56]] as C3[], a = (i / 8) * Math.PI * 2;
  for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) {
    const dx = (x + 0.5 - M) / R, dy = (y + 0.5 - M) / R, q = dx * dx + dy * dy; if (q >= 1) continue;
    const nz = Math.sqrt(1 - q), l = -dx * 0.5 - dy * 0.68 + nz * 0.5;
    // (turning over a level axis: the seam and two casting scars go round with it)
    const al = dx * ux + dy * uy, ac = -dx * uy + dy * ux, v = al * Math.cos(a) + nz * Math.sin(a), w = -al * Math.sin(a) + nz * Math.cos(a), seam = Math.abs(v) < 0.1, scar = Math.hypot(ac * 0.9 - 0.3, v - 0.45) < 0.24 && w > 0 || Math.hypot(ac + 0.35, v + 0.5) < 0.2 && w > 0;
    let t = l > 0.8 ? 0 : l > 0.52 ? 1 : l > 0.16 ? 2 : l > -0.22 ? 3 : 4; if (seam || scar) t = Math.min(4, t + 1);
    let c = T[t]; const g = hot * (0.86 - nz * 0.5 - al * 0.85);
    if (g > 0.62) c = FIRE[1]; else if (g > 0.46) c = FIRE[3]; else if (g > 0.3) c = FIRE[4]; else if (g > 0.2) c = FIRE[5];
    const j = (y * D + x) * 4; P.d[j] = c[0]; P.d[j + 1] = c[1]; P.d[j + 2] = c[2]; P.d[j + 3] = 255;
  }
  return P;
}
/** WHAT IT LEAVES IN THE AIR: a scrap of its smoke, drawn out along its way, burning for a blink, hanging, torn. One of three. */
export function wake(side: CfSide, n: number, i: number): Pic {
  const cam = camOf(side), [fx, fy] = cam([1, 0, 0]), fl = Math.hypot(fx, fy) || 1, P = pic(90, 80, 45, 40), L: Lump[] = [], r = rnd(n * 31 + 7), t = i / 8;
  for (let j = 0; j < 7; j++) { const a = j / 6 - 0.5, [x, y, z] = cam([a * 30, (r() - 0.5) * (4 + 8 * t), (r() - 0.5) * (4 + 6 * t) + t * 9]); L.push({ x, y, z, r: Math.max(0, (6.2 - Math.abs(a) * 5) * (1 + 0.7 * ease(t)) - 7.5 * clamp((t - 0.35) / 0.65)), hot: i === 0 ? 0.62 - Math.abs(a) * 0.5 : i === 1 ? 0.26 : 0, torn: clamp(0.12 + t * 0.4), ux: fx / fl, uy: fy / fl, long: 1.5 }); }
  puffs(P, L.filter((l) => l.r > 1), { seed: 40 + n * 5, run: i * 0.2, cell: 7, warp: 0.8 });
  return P;
}
/** A slab or a splinter of the floor thrown up: flat stone, its top lit, its side dark. (`p`: where, `tip`, `spin`: how it lies) */
function slab(P: Pic, x: number, y: number, s: number, thick: number, spin: number, tip: number, kind: number): void {
  const n = 5 + (kind % 2), pts: [number, number][] = [];
  for (let j = 0; j < n; j++) { const q = (j / n) * 6.28 + spin, R = s * (0.72 + 0.4 * h2(j, kind, 3)); pts.push([Math.cos(q) * R, Math.sin(q) * R * (0.25 + 0.75 * Math.abs(Math.sin(tip)))]); }
  const up = Math.cos(tip) >= 0, dy = thick * (0.35 + 0.65 * Math.abs(Math.cos(tip)));
  poly(P, pts.map(([a, b]) => [x + a, y + b + dy]), STONE[4]); poly(P, pts.map(([a, b]) => [x + a, y + b + dy * 0.55]), STONE[3]);
  poly(P, pts.map(([a, b]) => [x + a, y + b]), STONE[up ? 0 : 2]);
  poly(P, pts.map(([a, b]) => [x + a * 0.72 + s * 0.14, y + b * 0.72 + s * 0.08]), STONE[up ? 1 : 3]);
}
/** The picture's times: how long each stands, seconds. */
export const STRIKE_T = [0.034, 0.034, 0.034, 0.034, 0.04, 0.045, 0.05, 0.05, 0.055, 0.06, 0.06, 0.07, 0.07, 0.08];
/** WHERE IT STRIKES (1.6 tiles round: 102 dots to a side on the picture, 51 down): the powder's flower opens low and wide and goes up; a ring of dust and fire runs out over the floor to where the harm
 * ends; the floor's own slabs are thrown out of it and come down. `over`: among the figures; `under`: on the floor under them. */
export function strike(i: number, seed: number, over: boolean): Pic {
  const R = 102, P = pic(320, 330, 160, 236), L: Lump[] = [], r = rnd(seed), t = i / 13;
  if (over) {
    // the flower: tongues out and up from the middle, no two alike
    if (i < 8) for (let j = 0; j < 15; j++) {
      const q = (j / 15) * 6.283 + r() * 0.3, rise = 0.25 + 0.75 * r(), len = (44 + 40 * r()) * [0.42, 0.85, 1.06, 1.16, 1.2, 1.22, 1.24, 1.26][i], foot = [0, 4, 14, 30, 46, 58, 66, 74][i], fat = [11, 13, 12, 10.5, 9, 7, 5, 3][i] * (0.7 + 0.6 * r());
      for (let m = 0; m < 8; m++) { const a = m / 7, d = foot + (len - foot) * a, x = Math.cos(q) * d, y = Math.sin(q) * d * 0.5 - d * rise * (0.95 - 0.35 * a) - i * 2.2 * a; if (len < foot) continue; L.push({ x, y: y - 4, z: Math.sin(q) * 40 + (1 - a) * 12, r: fat * (1.15 - a * 0.85) + 1.6, hot: [1.25, 1.15, 1.0, 0.84, 0.66, 0.46, 0.28, 0.1][i] * (1.04 - a * 0.36), torn: [0, 0.04, 0.12, 0.24, 0.34, 0.44, 0.5, 0.6][i] + a * 0.1 }); }
    }
    // its smoke: heaped over the middle, rolling up and thinning
    if (i >= 3) { const a = (i - 3) / 10; for (let j = 0; j < 17; j++) { const q = r() * 6.28, d = (12 + 44 * r()) * (0.55 + 0.7 * ease(a)), hh = (10 + 62 * r()) * (0.5 + 0.75 * ease(a)); L.push({ x: Math.cos(q) * d, y: Math.sin(q) * d * 0.45 - hh - 10 * a, z: Math.sin(q) * 30 - 6, r: Math.max(0, (15 + 9 * r()) * (0.7 + 0.5 * ease(a)) - 25 * clamp((a - 0.45) / 0.55)), hot: clamp(0.42 - a * 1.7) * (hh < 40 ? 1 : 0.6), torn: clamp(0.02 + a * 0.4) }); } }
    // the ring over the floor
    { const a = i / 12, D = R * (0.3 + 0.72 * ease(a * 1.25, 2.1)), N = 54, tube = (9 + 3 * ease(a * 2) - 12 * clamp((a - 0.36) / 0.64)); for (let j = 0; j < N; j++) { const q = (j / N) * 6.283, b = 0.5 + 0.95 * two(Math.cos(q) * 2 + 9, Math.sin(q) * 2 + 9, seed + 3), o = D * (0.93 + 0.13 * two(Math.cos(q) * 1.7 + 20, Math.sin(q) * 1.7 + 20, seed + 5)); if (tube * b < 1) continue; L.push({ x: Math.cos(q) * o, y: Math.sin(q) * o * 0.5 - tube * b * 0.55, z: Math.sin(q) * o * 0.8, r: tube * b, hot: clamp(0.92 - a * 4.4) * b, torn: clamp((a - 0.1) * 0.6), dust: true, flat: 0.8 }); } }
    puffs(P, L.filter((l) => l.r > 1), { seed, run: i * 0.17, least: i > 8 ? 26 : 9, cell: 10, warp: 0.7 + 0.7 * t, by: i < 8 ? [0, -14, 96, 1.2 - i * 0.12] : undefined });
    // the stones
    for (let j = 0; j < 15; j++) { const q = r() * 6.283, far = 34 + 74 * r(), hi = 34 + 58 * r(), s = 4.6 + 8.4 * r() * r(), life = 0.56 + 0.4 * r(), spin = r() * 6, sp = (r() - 0.5) * 9, a = (i + 0.6) / 13 / life; if (a > 1.0) continue; slab(P, Math.cos(q) * far * (0.12 + 0.88 * ease(a, 1.5)), Math.sin(q) * far * 0.5 * (0.12 + 0.88 * ease(a, 1.5)) - hi * 4 * a * (1 - a) - 2, s, s * 0.6, spin + sp * a, 0.5 + a * 7 + spin, j); }
  }
  return P;
}
/** A stave of his barrel thrown up: a short broad board, a little bent, its upper face lit, its edge dark. */
const OAK = ['#d9a868', '#a87244', '#744a34', '#472e30'].map(hex);
function stave(P: Pic, x: number, y: number, len: number, wide: number, turn: number, tip: number): void {
  const c = Math.cos(turn), s = Math.sin(turn) * 0.8, w = wide * (0.45 + 0.55 * Math.abs(Math.cos(tip))), nx = -Math.sin(turn), ny = Math.cos(turn) * 0.8, bow = len * 0.1;
  const face = (k: number, dy: number): [number, number][] => [[-1, -1], [0, -1], [1, -1], [1, 1], [0, 1], [-1, 1]].map(([a, b]) => [x + c * len * a * 0.5 + nx * (b * w * 0.5 * k + (a === 0 ? bow : 0)), y + s * len * a * 0.5 + ny * (b * w * 0.5 * k + (a === 0 ? bow : 0)) + dy]);
  const up = Math.cos(tip) >= 0; poly(P, face(1, 2), OAK[3]); poly(P, face(1, 0), OAK[up ? 1 : 2]); poly(P, face(0.5, -0.6), OAK[up ? 0 : 1]);
}
/** BROADSIDE'S BLAST, `R` dots to where its harm ends: the powder's flower low and wide, white to cyan; out of it burnt smoke in rolling billows, lit from the upper left, the fire inside them going out first; they rise, tear at their edges
 * and thin to nothing. A ring of dust runs out over the floor, its slabs fly. */
export const BLAST_T = [0.034, 0.034, 0.034, 0.04, 0.045, 0.05, 0.055, 0.06, 0.065, 0.07, 0.075, 0.08, 0.09];
/** `keg`: one of his barrels': its staves fly out of it. */
export function blast(i: number, R: number, seed: number, keg = false): Pic {
  const k = R / 102, W = Math.ceil(R * 1.28) + 16, U = Math.ceil(150 * Math.pow(k, 0.8) + 78), P = pic(W * 2, U + Math.ceil(R * 0.62) + 24, W, U), L: Lump[] = [], B: Lump[] = [], r = rnd(seed), N = BLAST_T.length, t = i / (N - 1), s = Math.pow(k, 0.8);
  // the flower
  const J = Math.round(17 * Math.sqrt(k)); for (let j = 0; j < J; j++) {
    const q = (j / J) * 6.283 + r() * 0.3, rise = 0.2 + 0.7 * r(), ln = r(), ft = r(); if (i > 6) continue;
    const len = (46 + 42 * ln) * k * [0.46, 0.9, 1.1, 1.18, 1.2, 1.22, 1.24][i], foot = [0, 5, 18, 36, 54, 66, 78][i] * k, fat = [13, 15, 13, 11, 8.5, 6, 3.6][i] * (0.7 + 0.6 * ft) * s;
    for (let m = 0; m < 9; m++) { const a = m / 8, d = foot + (len - foot) * a; if (len < foot) continue; L.push({ x: Math.cos(q) * d, y: Math.sin(q) * d * 0.5 - d * rise * (0.9 - 0.35 * a) - 4, z: Math.sin(q) * 40 * k + (1 - a) * 12, r: fat * (1.15 - a * 0.85) + 1.6, hot: [1.25, 1.15, 0.98, 0.8, 0.6, 0.42, 0.24][i] * (1.04 - a * 0.36), torn: [0, 0.04, 0.12, 0.24, 0.36, 0.46, 0.56][i] + a * 0.1 }); }
  }
  // the billows: round heaps, the great ones low, smaller ones carried up off them; each goes in its own time
  const M = Math.round(34 * k); for (let j = 0; j < M; j++) {
    const q = j * 2.39996 + r() * 0.5, far = Math.sqrt((j + 0.5) / M), up = clamp(1.05 - far + (r() - 0.5) * 0.7), big = 0.45 * r() + 0.55 * (1 - far), late = 0.75 * (1 - far) + 0.25 * r(); if (i < 2) continue;
    const a = (i - 2) / (N - 3), d = far * 62 * k * (0.5 + 0.6 * ease(a, 2.6)), hh = (8 + 52 * up) * s * (0.45 + 0.7 * ease(a, 2)) + 66 * s * a * a, die = clamp((a - 0.3 - 0.34 * late) / 0.5);
    B.push({ x: Math.cos(q) * d + 5 * a * s, y: Math.sin(q) * d * 0.46 - hh, z: Math.sin(q) * 46 * k + (r() - 0.5) * 22 * s, r: (9 + 11 * big) * s * (0.62 + 0.55 * ease(a, 2.4)) * (1 - 0.8 * die), hot: clamp(0.62 - a * 2.9) * (up < 0.6 ? 1 : 0.6), torn: clamp(0.03 + a * 0.24 + die * 0.55), burnt: true });
  }
  // the ring over the floor
  { const a = i / (N - 2), D = R * (0.3 + 0.7 * ease(a * 1.3, 2.1)), n = Math.round(54 * k), tube = (9 + 3 * ease(a * 2) - 13 * clamp((a - 0.3) / 0.5)) * Math.sqrt(k); for (let j = 0; j < n; j++) { const q = (j / n) * 6.283, b = 0.45 + two(Math.cos(q) * 2.6 + 9, Math.sin(q) * 2.6 + 9, seed + 3), o = D * (0.93 + 0.12 * two(Math.cos(q) * 2 + 20, Math.sin(q) * 2 + 20, seed + 5)); if (tube * b < 1.8) continue; (Math.sin(q) < 0 ? B : L).push({ x: Math.cos(q) * o, y: Math.sin(q) * o * 0.5 - tube * b * 0.55, z: Math.sin(q) * o * 0.8, r: tube * b, hot: clamp(0.92 - a * 4.8) * b, torn: clamp((a - 0.06) * 0.95), dust: true }); } }
  // (the smoke by itself, in rounder heaps than the fire is torn in; what burns and the near side of the ring before it)
  puffs(P, B.filter((l) => l.r > 1.4), { seed, run: i * 0.1, least: 40, cell: 13 * Math.pow(k, 0.35), warp: 0.42 + 0.3 * t, by: i < 6 ? [0, -10 * k, 84 * k, 1 - i * 0.16] : undefined });
  const F = pic(P.w, P.h, P.ax, P.ay); puffs(F, L.filter((l) => l.r > 1), { seed: seed + 2, run: i * 0.15, least: 14, cell: 10 * Math.pow(k, 0.35), warp: 0.8 + 0.5 * t, by: i < 6 ? [0, -14 * k, 92 * k, 1.1 - i * 0.14] : undefined });
  for (let q = 0; q < P.d.length; q += 4) if (F.d[q + 3]) P.d.set(F.d.subarray(q, q + 4), q);
  // the stones
  for (let j = 0; j < Math.round(15 * k); j++) { const q = r() * 6.283, far = (34 + 70 * r()) * k, hi = (34 + 50 * r()) * s, z = 4.6 + 8 * r() * r(), life = 0.42 + 0.3 * r(), spin = r() * 6, sp = (r() - 0.5) * 9, a = (i + 0.6) / N / life; if (a > 1) continue; slab(P, Math.cos(q) * far * (0.12 + 0.88 * ease(a, 1.5)), Math.sin(q) * far * 0.5 * (0.12 + 0.88 * ease(a, 1.5)) - hi * 4 * a * (1 - a) - 2, z, z * 0.6, spin + sp * a, 0.5 + a * 7 + spin, j); }
  if (keg) for (let j = 0; j < 11; j++) { const q = (j / 11) * 6.283 + r() * 0.4, far = (40 + 62 * r()) * Math.pow(k, 0.8), hi = (40 + 46 * r()) * s, len = 13 + 8 * r(), life = 0.46 + 0.3 * r(), spin = r() * 6, sp = (r() - 0.5) * 11, a = (i + 0.6) / N / life; if (a > 1) continue; stave(P, Math.cos(q) * far * (0.1 + 0.9 * ease(a, 1.5)), Math.sin(q) * far * 0.5 * (0.1 + 0.9 * ease(a, 1.5)) - hi * 4 * a * (1 - a) - 4, len, 6.5, spin + sp * a, spin + a * 8); }
  return P;
}
/** THE FLOOR BROKEN THERE (`paving` false: only burnt, where it is no paving): soot; the paving broken along its own joints round a dark middle; short broad cracks that run out from between the stones and fork once. */
export function broken(seed: number, big = 1, high = 1, paving = true): Pic {
  const P = pic(240, 130, 120, 64), r = rnd(seed), D: C3 = [18, 13, 32], S2: C3 = [36, 28, 48], put = (j: number, c: C3, a: number): void => { P.d[j] = c[0]; P.d[j + 1] = c[1]; P.d[j + 2] = c[2]; P.d[j + 3] = a; };
  // (soot, thrown out in tongues as the fire went)
  const ray = Array.from({ length: 24 }, () => 0.72 + 0.6 * r());
  for (let y = 0; y < P.h; y++) for (let x = 0; x < P.w; x++) { const dx = (x + 0.5 - P.ax) / big, dy = (y + 0.5 - P.ay) * 2 / big, q = ((Math.atan2(dy, dx) / 6.2832) * 24 + 24) % 24, a = Math.floor(q), f = q - a, k = ray[a] * (1 - f) + ray[(a + 1) % 24] * f, d = Math.hypot(dx, dy) / (70 * k) + (two(x / 11, y / 6, seed) - 0.5) * 0.34; if (d < 1) put((y * P.w + x) * 4, d < 0.58 ? D : S2, d < 0.58 ? 160 : d < 0.8 ? 112 : 62); }
  if (!paving) { for (let y = 0; y < P.h; y++) for (let x = 0; x < P.w; x++) { const d = Math.hypot((x + 0.5 - P.ax) / big, (y + 0.5 - P.ay) * 2 / big) / 25 + (two(x / 7, y / 4, seed + 4) - 0.5) * 0.8; if (d < 1) put((y * P.w + x) * 4, D, d < 0.62 ? 235 : 200); } return P; }
  const E = (q: number, d: number, z = 0): [number, number] => [Math.cos(q) * d * big, Math.sin(q) * d * 0.5 * big + z];
  // CRACKS: a dark slit as broad as his thumb at its root, straight pieces, a sharp bend or two, one fork; under its lower lip a thin pale edge
  const slit = (pts: [number, number][], w0: number): void => { for (const [oy, c, a] of [[1.5, [150, 138, 150], 170], [0, D, 255]] as [number, C3, number][]) for (let i = 0; i + 1 < pts.length; i++) { const [x, y] = pts[i], [x2, y2] = pts[i + 1], l = Math.hypot(x2 - x, y2 - y) || 1, nx = -(y2 - y) / l, ny = (x2 - x) / l, w = w0 * (1 - i / (pts.length - 1)) + 0.5, v = w0 * (1 - (i + 1) / (pts.length - 1)) + 0.4; poly(P, [[x + nx * w, y + ny * w * 0.7 + oy], [x2 + nx * v, y2 + ny * v * 0.7 + oy], [x2 - nx * v, y2 - ny * v * 0.7 + oy], [x - nx * w, y - ny * w * 0.7 + oy]], c, a); } };
  for (let j = 0; j < 8; j++) {
    const q = (j / 8) * 6.2832 + (r() - 0.5) * 0.7, len = 24 + 26 * r(), b1 = (r() - 0.5) * 0.34, b2 = b1 + (r() < 0.5 ? -1 : 1) * (0.12 + 0.2 * r());
    slit([E(q, 26), E(q + b1 * 0.5, 26 + len * 0.36), E(q + b1, 26 + len * 0.62), E(q + b2, 26 + len)], 2.8 * big);
    if (r() < 0.6) { const s = r() < 0.5 ? 1 : -1; slit([E(q + b1 * 0.5, 26 + len * 0.36), E(q + b1 * 0.5 + s * 0.2, 26 + len * 0.6), E(q + b1 * 0.5 + s * 0.26, 26 + len * 0.86)], 1.6 * big); }
  }
  // THE SLABS: the floor's own paving, broken along its joints: each stone sunk toward the middle or heaved up at the rim, no two alike; between them the dark; in the middle only splinters
  const C = 17 * big, cells: { u: number; v: number; d: number }[] = [];
  for (let u = -4; u <= 3; u++) for (let v = -4; v <= 3; v++) { const d = Math.hypot(u + 0.5, v + 0.5) + (h2(u + 9, v + 9, seed) - 0.5) * 0.9; if (d < 2.75) cells.push({ u, v, d }); }
  cells.sort((a, b) => a.u + a.v - b.u - b.v);
  const jit = (u: number, v: number, s0: number): number => (h2(u + 20, v + 20, seed + s0) - 0.5) * 0.34;
  for (const { u, v, d } of cells) {
    const k = h2(u + 5, v + 5, seed + 9), lost = d < 0.95 && k < 0.75; if (lost) continue;
    const cu = u + 0.5, cv = v + 0.5, dl = Math.hypot(cu, cv) || 1, heave = d < 1.3 ? -3.5 : (3.4 - d) * 2.1 * (0.4 + k), tilt = (d < 1.3 ? 2.4 : 3.2) * (0.6 + 0.7 * k), gap = 0.07 + 0.06 * k;
    const cor = ([[0, 0], [1, 0], [1, 1], [0, 1]] as const).map(([i, j]) => { const U = u + i + jit(u + i, v + j, 1) + (i ? -gap : gap), V = v + j + jit(u + i, v + j, 2) + (j ? -gap : gap), out = ((U - cu) * cu + (V - cv) * cv) / dl, z = (heave + out * tilt * 2) * big * high; return { x: (U - V) * C, y: (U + V) * C * 0.5, z }; });
    if (k > 0.62) { const m = { x: (cor[1].x + cor[2].x) / 2, y: (cor[1].y + cor[2].y) / 2, z: (cor[1].z + cor[2].z) / 2 }; cor[k > 0.8 ? 1 : 2] = m; }
    const deep = d < 1.3 ? 1 : 0, face = -(cu + cv) / dl, t = Math.min(3, Math.max(1, Math.round(2 - face * 0.9 + deep * 0.8 + (k - 0.5) * 0.7)));
    const up = cor.map((c) => [c.x, c.y - c.z] as [number, number]), foot = cor.map((c) => [c.x, c.y + 2.5 * big] as [number, number]);
    // (its two sides toward us, dark; its top; the rim nearest the light)
    poly(P, [up[1], up[2], foot[2], foot[1]], STONE[3]); poly(P, [up[2], up[3], foot[3], foot[2]], STONE[4]);
    poly(P, up, STONE[t]);
    for (const [i, j] of [[3, 0], [0, 1]] as const) { const [x, y] = up[i], [x2, y2] = up[j]; poly(P, [[x, y], [x2, y2], [x2 * 0.96 + up[2][0] * 0.04, y2 + 1.5], [x * 0.96 + up[2][0] * 0.04, y + 1.5]], STONE[Math.max(0, t - 1)]); }
  }
  // (splinters in the middle)
  for (let j = 0; j < 10; j++) { const q = r() * 6.28, d = 15 * r() * big, x = Math.cos(q) * d, y = Math.sin(q) * d * 0.5 + 1, w = (2 + 3.2 * r()) * big, t = r() * 6; const p3 = [0, 2.2, 4.1].map((o) => [x + Math.cos(t + o) * w, y + Math.sin(t + o) * w * 0.6] as [number, number]); poly(P, p3.map(([a, c]) => [a, c + 1.6]), STONE[4]); poly(P, p3, STONE[j % 3 === 0 ? 1 : 2]); }
  return P;
}

/** HIS HEEL PLOUGHS THE FLOOR as the kick throws him back: chips and low dust thrown out ahead of it the way he slides from, two short furrows are left (heel's own list is only what flies). Anchor: his front heel. */
export function heel(side: CfSide, i: number): Pic {
  const cam = camOf(side), P = pic(150, 110, 75, 66), L: Lump[] = [], r = rnd(77), t = i / 9;
  for (let j = 0; j < 13; j++) { const q = (r() - 0.5) * 1.9, d = (10 + 26 * r()) * ease(t * 1.5), h = (3 + 9 * r()) * Math.sin(Math.min(1, t * 1.6) * Math.PI * 0.6), [x, y, z] = cam([-Math.cos(q) * d * 0.4 + 6 + d * 0.5, Math.sin(q) * d, h]); L.push({ x, y, z, r: Math.max(0, (5 + 4 * r()) * (0.6 + 0.7 * ease(t * 1.4)) - 9.5 * clamp((t - 0.4) / 0.6)), hot: 0, torn: clamp(0.05 + t * 0.45), dust: true, flat: 0.8 }); }
  puffs(P, L.filter((l) => l.r > 1), { seed: 71, run: i * 0.2, cell: 7, warp: 0.8 });
  for (let j = 0; j < 8; j++) { const q = (r() - 0.5) * 2.2, far = 12 + 30 * r(), hi = 8 + 20 * r(), s = 2.2 + 2.6 * r(), a = (i + 0.7) / 9 / (0.6 + 0.4 * r()), sp = r() * 6; if (a > 1) continue; const [x, y] = cam([Math.cos(q) * far * a + 4, Math.sin(q) * far * a, hi * 4 * a * (1 - a) + 1]); slab(P, x, y, s, s * 0.6, sp + a * 4, sp + a * 6, j); }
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
if (process.argv[1]?.endsWith('first/cannoneer_fx.ts') && process.argv[2] === 'look') {
  const [, , , out, what, times = '1'] = process.argv; const [n, s = '', kk = '1'] = what.split(':');
  let rows: Pic[][] = [];
  if (n === 'muzzle') rows = s.split('+').map((sd) => (process.env.PICS ?? '0,1,2,3,4,6,8,10,12,14').split(',').map(Number).map((i) => muzzle(sd as CfSide, i, Number(kk), 5)));
  if (n === 'blast') rows = [[0, 1, 2, 3, 4], [5, 6, 7, 8, 9], [10, 11, 12]].map((q) => q.map((i) => blast(i, Number(s || 128), 21, kk === 'keg')));
  if (n === 'strike') rows = [[0, 1, 2, 3, 4, 5, 6], [7, 8, 9, 10, 11, 12, 13]].map((q) => q.map((i) => strike(i, Number(s || 3), true)));
  if (n === 'ball') rows = [[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ball((s || 'frontL') as CfSide, i, i < 3 ? 0.9 - i * 0.3 : 0)), ...[0, 1, 2].map((m) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => wake((s || 'frontL') as CfSide, m, i)))];
  if (n === 'heel') rows = s.split('+').map((sd) => [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => heel(sd as CfSide, i)));
  if (n === 'broken') rows = [[1, 2, 3].map((q) => broken(q)), [4, 5, 6].map((q) => broken(q, 0.72, 0.6))];
  const p = sheet(rows, Number(times), [[58, 52, 74]]);
  fs.writeFileSync(out, encodePng(p.w, p.h, Buffer.from(p.buf))); console.log(p.w, p.h);
}
