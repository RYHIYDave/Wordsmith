// SHE WHO RAISES THE DEAD, DESIGNED NEW (letter A): a true solid of flat pieces under one hard light (art/anew_solid.ts), standing.
// Nothing of the game reads this file yet. Looked at with tools/necro_new_a_look.ts.
//   WHO SHE IS TO THE EYE: tall, and very upright; a long neck, a small pale proud face; on it ONE CROWN: the breast of a great beast turned upside down,
//   its spine up the back of her head, its broad ribs closed round to the front, where they stand apart, and in that gap a cold fire burns.
//   Her cloak falls straight and heavy, black, in few great folds, and is thrown open over a lining of its own; before it her slender figure in black satin.
//   Her scythe stands on its foot before her left shoulder, its blade the way she looks.
// Lengths are the heroes' (art/skeleton.ts): x the way she faces, y to her left, z up; 1 is a picture dot.
import { Px } from '../engine/px';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import type { Drawn7, RGB } from './anew_solid';
import { edge } from './kit';
import { stage } from './skin';
import type { Stage } from './skin';
import { add, buildOf, cross, dot, len, lerp3, mul, norm, solve, standing, sub } from './skeleton';
import type { Bones, Build, Skeleton, V3 } from './skeleton';
import { WU_RIM, turnedStage } from './warrior_up';

const D = Math.PI / 180;
export const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
export const mixn = (a: number, b: number, k: number): number => a + (b - a) * k;
export const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => {
  let p = add(c, mul(x, a));
  if (y) p = add(p, mul(y, b));
  if (z) p = add(p, mul(z, d));
  return p;
};
/** `a` made square to `to`. */
export const sq = (a: V3, to: V3): V3 => norm(sub(a, mul(to, dot(a, to))), norm(cross(to, Math.abs(to[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])));
export const turnV = (v: V3, k: V3, deg: number): V3 => {
  const c = Math.cos(deg * D), s = Math.sin(deg * D);
  return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c)));
};

/** Her body: long in the leg, narrow in the shoulder, a very long neck, a small head. */
const TALL = buildOf(75, 1.3, { shoulders: 0.88, chest: 0.8, depth: 0.84, waist: 0.56, hips: 0.86, legs: 1.0, arms: 1.0, trunk: 0.92, limbs: 0.62, pad: 1.4 });
export const NA_BODY: Build = { ...TALL, neck: TALL.neck * 1.95 };
export const NA_CANVAS = { w: 240, h: 220, ax: 116, ay: 172 };
/** Her size in the picture over her own lengths. */
export const NA_SCALE = 0.905;
export const NA_SPIN: Readonly<Record<string, number>> = { front: 0, toward: -45, frontL: -90, sideL: -135, backL: 180, away: 135, back: 90, side: 45 };

/** HOW SHE STANDS: her weight on her right leg, her chin raised; the scythe upright before her left shoulder, her fist round it at the height of her breast; her
 * right hand holds the edge of her cloak aside. */
export const NA_STAND: Partial<Bones> = {
  py: -1.2, yaw: -4, roll: 2.5, pitch: -1, twist: 5, bend: -4, side: -3, faceTurn: -3, faceUp: 4, faceTilt: 0,
  lhIn: 2, lhx: 15.6, lhy: 11.6, lhz: 49, le: 14, rhIn: 2, rhx: 6.4, rhy: -15.4, rhz: 41, re: 24, lfx: 5, lfz: 0,
};
export const standNa = (more: Partial<Bones> = {}): Skeleton => solve(NA_BODY, { ...standing(NA_BODY), ...NA_STAND, ...more });

// --- WHAT SHE IS MADE OF: seven tones each, darkest first ---------------------------------------------------------------------------------
export interface Inks { bone: string[]; velvet: string[]; lining: string[]; satin: string[]; skin: string[]; steel: string[]; wood: string[] }
export const INKS: Inks = {
  bone: ['#1c1436', '#3a2c56', '#6a5878', '#a08c98', '#d2c2b2', '#f4ead2', '#fffdf2'],
  velvet: ['#05040f', '#0a0820', '#140f34', '#261b54', '#473880', '#9486cc', '#e2daf8'],
  lining: ['#200c2c', '#3c1838', '#643048', '#96505a', '#c07e72', '#e4b094', '#fae2c4'],
  satin: ['#05040f', '#0a0a1e', '#141634', '#262c56', '#4c5686', '#a2b0d8', '#f2f6ff'],
  skin: ['#2c2450', '#5a4a7a', '#9482a6', '#c8b8ca', '#e8dce2', '#fbf4f2', '#ffffff'],
  steel: ['#0e1230', '#222a52', '#3e4a78', '#6a7aa6', '#a6b6d6', '#e2ebf8', '#ffffff'],
  wood: ['#07050f', '#100a1e', '#1e1430', '#33233f', '#574054', '#947882', '#d8c4c0'],
};
const FIRE = ramp7('#0a4a66', '#0f7f9c', '#1ca6c4', '#3cdce8', '#8af4f4', '#d8fffa', '#ffffff');
const INK7 = ramp7('#0a0818', '#0a0818', '#0e0a20', '#140e2a', '#1a1234', '#22183e', '#2a1e48');
const LIPS = ramp7('#1c0c30', '#2e1244', '#441a58', '#5c2668', '#783878', '#9a5490', '#c084ac');

/** Where the scythe stands: its foot, its line (bent a little, as a snath is), its head. */
export const HAFT: readonly V3[] = [[17.6, 13.6, 0], [18.4, 13.2, 14], [18.2, 12.6, 30], [16.4, 11.8, 46], [15.0, 11.6, 60], [14.6, 11.8, 78], [15.6, 12.4, 96], [17.4, 13.2, 108], [18.6, 13.8, 114]];
/** How far the blade is turned out from the way she looks (degrees, to her left). */
export const BLADE_OUT = 16;

/** A smooth line through points, at `u` 0 to 1 along them. */
function spline(ps: readonly V3[], u: number): V3 {
  const n = ps.length - 1, q = clamp(u) * n, i = Math.min(n - 1, Math.floor(q)), t = q - i;
  const a = ps[Math.max(0, i - 1)], b = ps[i], c = ps[i + 1], d = ps[Math.min(n, i + 2)];
  return [0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)) as unknown as V3;
}

/** A fist closed round a shaft at `g` along `ax`, come to it from `from`. */
function grip(b: Solid7, name: string, m: number, g: V3, ax: V3, from: V3, r: number, big: number): void {
  const o = sq(from, ax), t = cross(ax, o), P = (deg: number, k: number, h: number): V3 => at3(g, o, Math.cos(deg * D) * k, t, Math.sin(deg * D) * k, ax, h);
  const pal = (deg: number, wd: number): V3[] => [P(deg, r + 0.1, -wd), P(deg, r + 0.1, wd), P(deg, r + 1.9 * big, wd * 0.9), P(deg, r + 1.9 * big, -wd * 0.9)];
  b.loft(`${name}palm`, m, [pal(-56, 2.0 * big), pal(0, 2.7 * big), pal(56, 2.7 * big)], { cap: [true, true] });
  for (let i = 0; i < 4; i++) {
    const h = (i - 1.5) * 1.45 * big, last = [208, 226, 220, 200][i], pts = [46, 100, 152, last].map((deg, j) => P(deg, r + [1.7, 1.5, 1.2, 0.8][j] * big ** 0.6, h));
    b.loft(`${name}f${i}`, m, along(pts.map((p, j) => ({ p, x: (0.95 - j * 0.08) * big ** 0.7, y: (0.95 - j * 0.08) * big ** 0.7 })), ax, 4, 45), { cap: [true, true], dk: (k) => (k % 2 ? -0.05 : 0.05) });
  }
  const th = [P(-46, r + 1.6 * big, 1.5 * big), P(-104, r + 1.4, 2.7 * big), P(-160, r + 0.9, 3.0 * big)];
  b.loft(`${name}th`, m, along(th.map((p, j) => ({ p, x: 1.25 - j * 0.22, y: 1.25 - j * 0.22 })), ax, 4, 45), { cap: [true, true] });
}

interface CrownM { bone: number; black: number; velvet: number; lining: number; hollow: number; fl: V3; ff: V3 }
/** A row of knuckles along a line of points, each standing `tall` off it toward `out`. */
function spineAlong(b: Solid7, m: number, ps: readonly V3[], outs: readonly V3[], l: V3, wide: (i: number) => number, tall = 3.4): void {
  for (let i = 0; i < ps.length; i++) {
    const p = ps[i], a = ps[Math.max(0, i - 1)], c = ps[Math.min(ps.length - 1, i + 1)], up = norm(sub(c, a)), n = sq(outs[i], up), hh = (len(sub(c, a)) / (i && i < ps.length - 1 ? 2 : 1)) / 2, w = wide(i);
    const sec = (d: number, ww: number, h: number, dz: number): V3[] => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => at3(p, n, d, l, x * ww, up, z * h + dz));
    b.loft(`vert${i}`, m, [sec(-1, w, hh * 0.96, 0), sec(tall * 0.45, w * 0.92, hh * 0.86, 0), sec(tall, w * 0.45, hh * 0.5, -hh * 0.25)], { cap: [true, true] });
  }
}
/** One of the crown's great ribs: where it springs from the band round her head and where its top is (forward, up: from the middle of her head); how far it stands
 * out at its foot and at its broadest; how broad it is and how thick. */
export interface Arch { foot: readonly [number, number]; top: readonly [number, number]; at: number; out: number; wide: number; thick: number }
/** How far out a rib stands at `h` of its height (0 at its foot, 1 its broadest): it swells, and comes together over her in a blunt point. */
const BELLY = { at: 0.56, p: 2, q: 0.72 };
const bow = (h: number, g: Arch): number => (h < BELLY.at ? mixn(g.at / g.out, 1, Math.sin((h / BELLY.at) * Math.PI * 0.5) ** 1.1) : (1 - ((h - BELLY.at) / (1 - BELLY.at)) ** BELLY.p) ** BELLY.q);
/** A rib's half as evenly spaced heights. */
function heights(g: Arch, n: number): number[] {
  const H = Math.hypot(g.top[0] - g.foot[0], g.top[1] - g.foot[1]), M = 80, cum = [0];
  for (let i = 1; i <= M; i++) cum.push(cum[i - 1] + Math.hypot(H / M, g.out * (bow(i / M, g) - bow((i - 1) / M, g))));
  return Array.from({ length: n + 1 }, (_, j) => { const w = (j / n) * cum[M]; let i = 1; while (i < M && cum[i] < w) i++; return (i - 1 + (w - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1])) / M; });
}
/** THE CROWN: the breast of a great beast, stood on her head: its ribs go up from the band at her temples, over, and down to the other side, each one higher and
 * further back than the one before it; its spine lies along their tops and comes down to her nape; under them black cloth; in the first arch, over her brow, a cold flame. */
export function crownSolid(b: Solid7, s: Skeleton, look: Look, M: CrownM): void {
  const [f, l, u] = s.face, c = s.head, A = look.arches;
  /** Along rib `i` (between two of them for the cloth): `t` -1 her right foot, 0 its top, 1 her left; `n` further out. */
  const mixA = (i: number): Arch => { const n = Math.max(0, Math.min(A.length - 2, Math.floor(i))), q = i - n, p = A[n], r = A[n + 1], m = (x: number, y: number): number => mixn(x, y, q); return { foot: [m(p.foot[0], r.foot[0]), m(p.foot[1], r.foot[1])], top: [m(p.top[0], r.top[0]), m(p.top[1], r.top[1])], at: m(p.at, r.at), out: m(p.out, r.out), wide: m(p.wide, r.wide), thick: m(p.thick, r.thick) }; };
  const HS = new Map<Arch, number[]>(), line = (g: Arch, t: number): V3 => {
    let hs = HS.get(g);
    if (!hs) HS.set(g, (hs = heights(g, 24)));
    const q = (1 - Math.abs(t)) * 24, i = Math.min(23, Math.floor(q)), h = mixn(hs[i], hs[i + 1], q - i);
    return at3(at3(c, f, mixn(g.foot[0], g.top[0], h ** look.sweep)), l, g.out * bow(h, g) * Math.sign(t || 1), u, mixn(g.foot[1], g.top[1], h));
  };
  const frameA = (g: Arch, t: number): { p: V3; n: V3; w: V3 } => { const p = line(g, t), w = norm(cross(l, norm(at3(mul(f, g.top[0] - g.foot[0]), u, g.top[1] - g.foot[1])))), d = norm(sub(line(g, Math.min(1, t + 0.04)), line(g, Math.max(-1, t - 0.04)))); return { p, n: norm(cross(d, w)), w }; };
  A.forEach((g, i) => {
    const rings: V3[][] = [], N = 14;
    for (let j = 0; j <= N; j++) {
      const t = -1 + (2 * j) / N, { p, n, w } = frameA(g, t), k = 1 - Math.abs(t), bw = g.wide * mixn(0.55, 1, Math.min(1, k * 1.5)) / 2, th = g.thick * mixn(0.7, 1, Math.min(1, k * 2)) / 2, q = Math.abs(t) < 0.02 ? norm(sub(p, at3(c, f, -4, u, 6))) : dot(n, sub(p, at3(c, u, 6))) < 0 ? mul(n, -1) : n;
      rings.push([at3(p, w, -bw, q, -th), at3(p, w, -bw, q, th * 0.7), at3(p, w, 0, q, th), at3(p, w, bw, q, th * 0.7), at3(p, w, bw, q, -th)]);
    }
    b.loft(`rib${i}`, M.bone, rings, { cap: [true, true] });
  });
  // (black cloth stretched under them, and set back in the first arch: a niche)
  const L = A.length - 1, S: V3[][] = [], row = (i: number, k: number, q = i): V3[] => { const g = mixA(q), g2 = mixA(i), m = at3(c, f, g2.foot[0] * 0.5 + g2.top[0] * 0.5, u, 2); return Array.from({ length: 13 }, (_, j) => { const { p, n } = frameA(g, -1 + (2 * j) / 12), o = dot(n, sub(p, at3(c, u, 6))) < 0 ? 1 : -1; return lerp3(m, at3(p, n, o * 1.5), k); }); };
  S.push(row(0.75, 0.02), row(0.75, 0.96));
  for (let i = 0.95; i <= L + 0.01; i += 0.5) S.push(row(i, 1));
  S.push(row(L + 0.35, 1), row(L + 0.7, 1));
  b.loft('silk', M.black, S, { open: true });
  // (the spine: along their tops, and down to her nape)
  const P: V3[] = [], O: V3[] = [], path = [...A.slice(1).map((g) => at3(at3(c, f, g.top[0]), u, g.top[1])), ...look.nape.map(([x, z]) => at3(at3(c, f, x), u, z))], V = look.verts, mid = at3(c, f, -5, u, 6);
  for (let i = 0; i < V; i++) { const p = spline(path, i / (V - 1)); P.push(p); O.push(sub(p, mid)); }
  spineAlong(b, M.bone, P.map((p, i) => at3(p, norm(O[i]), look.ridge[2])), O, l, (i) => mixn(look.ridge[0], look.ridge[1], i / V), look.knob);
  if (look.flame > 0) {
    // (it stands on the first rib, under the second)
    const m = at3(c, f, look.lamp[0], u, look.lamp[1]), H = look.flame, T = [[0, 0.9], [0.16, 2.3], [0.42, 2.2], [0.7, 1.2], [1, 0.1]] as const, sway = [0, 0.1, -0.35, 0.2, 0.7];
    const core = b.stuff({ ramp: FIRE, takes: 0, glows: true, bold: 1.7, paint: (q, v, tn) => { const k = Math.abs(v - 0.5) * 2; return (k > 0.6 ? 3 : q < 0.3 ? 4 : 5) - tn; } });
    for (const way of [l, norm(add(f, l)), norm(sub(f, l)), f]) b.loft('fire', core, T.map(([h, w], i) => [at3(at3(m, u, h * H, l, sway[i]), way, -w), at3(at3(m, u, h * H, l, sway[i]), way, w)]), { open: true });
    b.glows.push({ a: at3(m, u, 1), b: at3(m, u, H * 0.8), r: look.shine, k: 1.2 });
  }
}

export interface Look { inks: Inks; arches: readonly Arch[]; belly: Partial<typeof BELLY>; nape: readonly (readonly [number, number])[]; sweep: number; verts: number; knob: number; ridge: readonly [number, number, number]; flame: number; lamp: readonly [number, number]; shine: number; cloak: [number, number]; satin: [number, number, number]; border: boolean; boneHaft: boolean; only?: 'head'; bareFace?: boolean }
export const ARCHES: readonly Arch[] = [
  { foot: [5.4, 3.4], top: [4.6, 10], at: 5.9, out: 6.5, wide: 3.5, thick: 2.6 }, { foot: [2.0, 3.0], top: [-2.2, 20.8], at: 6.2, out: 8.9, wide: 3.9, thick: 2.8 },
  { foot: [-2.0, 1.8], top: [-10.2, 28.2], at: 6.4, out: 10.7, wide: 4.2, thick: 3.0 }, { foot: [-5.8, -1.0], top: [-15, 17], at: 5.7, out: 8.9, wide: 4.1, thick: 2.8 },
];
export const LOOK: Look = { inks: INKS, arches: ARCHES, belly: { at: 0.53, p: 1.9, q: 0.75 }, nape: [[-11, 5], [-7.6, -4]], sweep: 1, verts: 11, knob: 1.2, ridge: [1.6, 2.3, 0.8], flame: 10, lamp: [1.5, 9.6], shine: 5.4, cloak: [2.3, -0.27], satin: [1.9, -0.07, 0.86], border: false, boneHaft: false };

export function solidNa(s: Skeleton, look: Look, L: V3): Solid7 {
  Object.assign(BELLY, { at: 0.56, p: 2, q: 0.72 }, look.belly);
  const b = new Solid7(), R7 = (c: string[]): readonly RGB[] => ramp7(...c), I = look.inks;
  const velvet = b.stuff({ ramp: R7(I.velvet), gain: look.cloak[0], lift: look.cloak[1], whole: 6 });
  const velvet2 = b.stuff({ ramp: R7(I.velvet), gain: look.cloak[0], lift: look.cloak[1], whole: 6, glows: true });
  const lining = b.stuff({ ramp: R7(I.lining), gain: 1.5, lift: 0.04, least: 2, whole: 6 }), silk = R7(I.lining);
  const black = b.stuff({ ramp: R7(I.velvet), gain: 1.2, lift: -0.16, steps: [0, 0, 1, 1, 2, 2, 3], whole: 4, takes: 1 });
  const satin = b.stuff({ ramp: R7(I.satin), gain: look.satin[0], lift: look.satin[1], gloss: look.satin[2], shine: 1, whole: 5 });
  const bone = b.stuff({ ramp: R7(I.bone), gain: 1.55, lift: 0.08, whole: 4 });
  const hollow = b.stuff({ ramp: R7(I.bone), gain: 0.6, lift: -0.3 });
  const skin = b.stuff({ ramp: R7(I.skin), gain: 1.2, lift: 0.18, least: 2, whole: 3, takes: 0.5 });
  const face = b.stuff({ ramp: R7(I.skin), gain: 0.95, lift: 0.25, least: 2, whole: 3, takes: 0.25 });
  const throat = b.stuff({ ramp: R7(I.skin), gain: 1.2, lift: 0.0, least: 1, whole: 3, takes: 0.3 });
  const steel = b.stuff({ ramp: R7(I.steel), gain: 1.6, lift: 0.08, whole: 4 });
  const iron = b.stuff({ ramp: R7(I.steel), gain: 1.5, lift: -0.1, whole: 3 });
  const wood = b.stuff({ ramp: R7(look.boneHaft ? I.bone : I.wood), gain: 1.5, lift: 0.0, whole: 4 });
  const flat = (r: readonly RGB[], tone: number, glows = false, bold = 1.8): number => b.stuff({ ramp: r, takes: 0, glows, bold, paint: (_u, _v, tn) => tone - tn });
  const keen = flat(FIRE, 3, true, 1.6);
  const [cf, cl, cu] = s.chest, [ff, fl, fu] = s.face;

  // --- THE GOWN: black satin, close to her knees, then a long fall ------------------------------------------------------------------------------
  {
    const N = 18, F = [0.4, -0.8, 0.5, 0.9, -0.9, 0.2, 0.9, -0.7, 0.3, 0.8, -0.8, 0.4, 0.9, -0.9, 0.3, 0.9, -0.5, 0.8];
    const knee = (deg: number, k: number): number => { const e = ((deg - 24 + 540) % 360) - 180; return k * Math.max(0, 1 - Math.abs(e) / 50); };
    const rows: [V3, V3, V3, number, number, number, number][] = [
      [at3(s.neck, cu, -0.8), cf, cl, 3.2, 4.8, 0, 0], [at3(s.neck, cu, -3.8, cf, 0.6), cf, cl, 4.4, 7.2, 0, 0], [at3(s.ribs, cu, 1.6, cf, 0.9), cf, cl, 5.2, 6.2, 0, 0], [at3(s.ribs, cu, -3, cf, 0.4), cf, cl, 4.2, 5.0, 0, 0],
      [s.waist, s.belly[0], s.belly[1], 3.3, 4.0, 0, 0], [at3(s.pelvis, s.hips[2], 1.6), s.hips[0], s.hips[1], 4.5, 5.6, 0.01, 0], [at3(s.pelvis, s.hips[2], -3), s.hips[0], s.hips[1], 5.2, 6.6, 0.015, 0],
      [[0.8, -1.2, 27], [1, 0, 0], [0, 1, 0], 5.6, 6.6, 0.03, 0.12], [[1.8, -0.8, 19], [1, 0, 0], [0, 1, 0], 5.9, 6.6, 0.07, 0.16], [[2.4, -0.6, 10.5], [1, 0, 0], [0, 1, 0], 7.4, 7.8, 0.12, 0.06], [[2.2, -0.6, 3.6], [1, 0, 0], [0, 1, 0], 10.4, 10.6, 0.15, 0], [[2.0, -0.6, 0.6], [1, 0, 0], [0, 1, 0], 13.4, 13.6, 0.16, 0],
    ];
    b.loft('gown', satin, rows.map(([c, x, y, rx, ry, f, kn]) => ring(c, mul(x, rx), mul(y, ry), N, (d, j) => 1 + f * F[j] + knee(d, kn), 0)));
  }
  // --- HER NECK AND THROAT ---------------------------------------------------------------------------------------------------------------------
  b.loft('neck', throat, [ring(at3(s.neck, cu, 0.0, cf, 0.2), mul(cf, 3.0), mul(cl, 3.6), 8), ring(lerp3(s.neck, s.skull, 0.35), mul(cf, 2.1), mul(cl, 2.3), 8), ring(lerp3(s.neck, s.skull, 0.8), mul(cf, 1.9), mul(cl, 2.1), 8), ring(at3(s.skull, fu, 1.2), mul(ff, 2.1), mul(fl, 2.2), 8)]);

  // --- HER HEAD --------------------------------------------------------------------------------------------------------------------------------
  {
    const K = 0.93, c = s.head, P = (px: number, py: number, pz: number): V3 => at3(c, ff, px * K, fl, py * K, fu, pz * K);
    // (chin, jaw, mouth, cheekbone, eye, brow, hairline: how far forward and how wide its front, its cheek, its ear)
    const Z = [[-8.6, 5.6, 1.0, 4.2, 1.7, 1.6, 2.0], [-6.5, 6.1, 1.6, 3.8, 3.3, 0.3, 4.1], [-3.7, 6.4, 2.1, 3.5, 4.3, -0.5, 5.1], [-0.7, 6.2, 2.8, 4.0, 5.7, -0.8, 5.8], [2.2, 5.9, 3.0, 3.5, 5.4, -0.8, 5.8], [5.2, 6.0, 2.8, 3.3, 4.8, -0.8, 5.4], [7.2, 4.8, 2.2, 2.6, 3.8, -0.8, 4.6]];
    b.loft('face', face, Z.map(([z, xf, wf, xc, wc, xe, we]) => [P(xe, we, z), P(xc, wc, z), P(xf, wf, z), P(xf, -wf, z), P(xc, -wc, z), P(xe, -we, z)]), { open: true, dk: (i, j) => (i === 2 && (j === 1 || j === 3) ? -0.12 : 0) - (i < 1 ? 0.1 : 0) });
    b.tri('face', face, P(1.5, 2.0, -8.6), P(5.6, 0, -8.8), P(1.5, -2.0, -8.6), -0.3);
    b.tri('nose', face, P(6.3, 0.6, 2.6), P(8.2, 0, -2.0), P(6.3, 1.2, -2.5), 0.05); b.tri('nose', face, P(6.3, -0.6, 2.6), P(8.2, 0, -2.0), P(6.3, -1.2, -2.5)); b.tri('nose', face, P(6.3, 1.2, -2.5), P(8.2, 0, -2.0), P(6.3, -1.2, -2.5));
    // (a close black cap under the crown, down to her nape: her hair, bound away)
    const Hr = (z: number, fr: number, bk: number, w: number, o2 = 0): V3[] => Array.from({ length: 12 }, (_, j) => { const a = ((j + 0.5) / 12) * Math.PI * 2, cx = Math.cos(a); return P(o2 + (cx > 0 ? cx * fr : cx * bk), Math.sin(a) * w, z); });
    b.loft('cap', black, [Hr(8.2, 4.8, 6.4, 5.2), Hr(6.4, 7.4, 7.6, 6.2), Hr(5.4, 7.4, 7.6, 6.4), Hr(1.5, 0.9, 7.6, 6.5, -0.6), Hr(-2.6, 0.5, 6.2, 5.6, -1.0), Hr(-5.2, 0.3, 4.2, 3.8, -1.6)], { cap: [true, true] });
  }

  // --- THE CROWN: a beast's breast, its spine up the back of her head, its ribs swept back from her brow -----------------------------------------
  crownSolid(b, s, look, { bone, black, velvet, lining, hollow, fl, ff });

  // --- HER ARMS --------------------------------------------------------------------------------------------------------------------------------
  const hold = spline(HAFT, 0.44), hax = norm(sub(spline(HAFT, 0.5), spline(HAFT, 0.38)));
  for (const S of ['L', 'R'] as const) {
    const sh = S === 'L' ? s.shoulderL : s.shoulderR, el = S === 'L' ? s.elbowL : s.elbowR, h = S === 'L' ? hold : s.handR, fd = norm(sub(h, el));
    b.loft(`arm${S}`, satin, along([{ p: sh, x: 2.9, y: 2.9 }, { p: lerp3(sh, el, 0.5), x: 2.6, y: 2.6 }, { p: el, x: 2.4, y: 2.4 }, { p: lerp3(el, h, 0.45), x: 2.4, y: 2.2 }, { p: at3(h, fd, -3.4), x: 1.7, y: 1.6 }], cf, 7), { cap: [true, true] });
  }
  grip(b, 'handL', skin, hold, hax, sub(s.elbowL, hold), 1.9, 1.0);

  // --- THE SCYTHE ------------------------------------------------------------------------------------------------------------------------------
  {
    const pts = Array.from({ length: 13 }, (_, i) => spline(HAFT, i / 12));
    b.loft('haft', wood, along(pts.map((p) => ({ p, x: 1.95, y: 1.95 })), [1, 0, 0], 6), { cap: [true, true] });
    for (const u of [0.015, 0.9]) { const p = spline(HAFT, u), q = spline(HAFT, u + 0.03), d = norm(sub(q, p)); b.loft(`ferrule${u}`, iron, along([{ p: at3(p, d, -1.6), x: 2.6, y: 2.6 }, { p: at3(p, d, 2.2), x: 2.6, y: 2.6 }], [1, 0, 0], 6), { cap: [true, true] }); }
    const top = spline(HAFT, 0.965), F: V3 = [Math.cos(BLADE_OUT * D), Math.sin(BLADE_OUT * D), 0], side: V3 = [-F[1], F[0], 0], LEAN = 0.2; // (its flat leans a little, so that it has a breadth from in front too)
    /** On the blade: `u` along it, `v` across: 0 its back, 1 its edge. */
    const at = (u: number, v: number, t: number): V3 => {
      const x = -7 + 54 * u, z = 2.6 + 8.5 * Math.sin(Math.min(1, u * 1.2) * 1.75) - 27 * u ** 2.0, w = 11.5 * (1 - u ** 1.9) ** 0.85 * (u < 0.13 ? 0.5 + 3.85 * u : 1);
      return at3(at3(top, F, x, [0, 0, 1], z - w * v), side, t + LEAN * w * v);
    };
    const us = [0, 0.06, 0.13, 0.22, 0.32, 0.43, 0.54, 0.65, 0.75, 0.84, 0.92, 1];
    for (const q of [1, -1]) {
      b.loft('scythe', steel, us.map((u) => [at(u, 0, q * 0.2), at(u, 0.16, q * 1.2 * (1 - u * 0.8)), at(u, 0.72, q * 0.7 * (1 - u))]), { open: true, dk: (_i, j) => (j ? 0 : 0.1) });
      b.loft('bevel', keen, us.map((u) => [at(u, 0.72, q * 0.7 * (1 - u)), at(u, 1, 0)]), { open: true });
    }
  }

  // --- THE CLOAK -------------------------------------------------------------------------------------------------------------------------------
  {
    const zn = s.neck[2], ny = s.neck[1];
    // (the smooth form: seven places round it at each height, from its left edge round her back to its right edge)
    const G: V3[][] = [
      [[3.0, ny + 4.0, zn + 0.2], [-0.8, ny + 5.4, zn + 1.0], [-4.6, ny + 4.0, zn + 1.8], [-6.2, ny, zn + 2.2], [-4.6, ny - 4.0, zn + 1.8], [-0.8, ny - 5.4, zn + 1.0], [3.0, ny - 4.0, zn + 0.2]],
      [[3.6, 8.4, zn + 0.6], [-1.0, 10.4, zn + 1.4], [-6.6, 6.0, zn - 0.2], [-8.2, -1.5, zn - 0.6], [-6.6, -9.0, zn - 0.2], [-1.0, -13.0, zn + 1.4], [3.6, -11.2, zn + 0.6]],
      [[2.0, 12.2, zn - 3.6], [-2.4, 12.8, zn - 3.2], [-7.8, 7.0, zn - 4.4], [-9.2, -1.5, zn - 4.8], [-7.8, -10.2, zn - 4.4], [-2.2, -15.6, zn - 3.2], [4.2, -14.0, zn - 3.6]],
      [[0.8, 13.8, 50], [-3.6, 14.0, 50], [-8.6, 7.4, 50], [-10.0, -1.5, 50], [-8.6, -10.6, 50], [-2.8, -16.4, 50], [4.8, -15.2, 50]],
      [[1.8, 16.0, 41], [-3.8, 15.8, 41], [-9.2, 8.6, 41], [-10.6, -1.5, 41], [-9.2, -11.6, 41], [-2.8, -17.4, 41], [5.6, -16.0, 41]],
      [[4.4, 18.6, 31], [-3.4, 18.2, 31], [-10.4, 10.2, 31], [-12.0, -1.4, 31], [-10.4, -13.0, 31], [-2.4, -18.6, 31], [6.4, -16.8, 31]],
      [[7.6, 21.2, 20], [-2.8, 21.0, 20], [-12.4, 12.4, 20], [-14.8, -1.0, 20], [-12.4, -14.8, 20], [-1.8, -20.0, 20], [7.6, -17.8, 20]],
      [[10.8, 23.8, 9], [-2.0, 24.0, 9], [-15.2, 15.0, 9], [-19.0, -0.4, 9], [-15.2, -16.6, 9], [-1.0, -21.4, 9], [9.2, -18.8, 9]],
      [[12.6, 25.2, 2.4], [-1.6, 26.0, 2.4], [-18.0, 17.2, 2.4], [-23.4, 0.2, 2.4], [-18.0, -18.0, 2.4], [-0.6, -22.4, 2.4], [10.4, -19.4, 2.4]],
      [[13.4, 26.6, 0.7], [-1.6, 28.0, 0.7], [-21.4, 19.4, 0.7], [-29.6, 1.0, 0.7], [-21.4, -19.4, 0.7], [-0.4, -23.4, 0.7], [11.0, -20.0, 0.7]],
    ];
    // (the folds: how far round, how far out or in: a hard narrow back, a long flank, a deep black throat; no two alike)
    const C: [number, number][] = [[0, 0.3], [0.03, 0.9], [0.075, 1], [0.12, -0.5], [0.15, -1], [0.18, 0.4], [0.205, 1], [0.24, 1], [0.29, -0.6], [0.32, -1], [0.35, 0.7], [0.38, 1.1], [0.42, 1], [0.475, -0.7], [0.505, -1.1], [0.535, 0.8], [0.56, 1.2], [0.605, 1], [0.65, -0.8], [0.68, -1.1], [0.705, 0.6], [0.73, 1.1], [0.775, 0.9], [0.82, -0.6], [0.85, -1], [0.88, 0.7], [0.905, 1.1], [0.95, 0.7], [0.98, 0.2], [1, 0]];
    const DEEP = [0, 0.1, 0.4, 0.9, 1.4, 2.0, 2.6, 3.1, 3.3, 3.4];
    const mid = (i: number): V3 => { const g = G[i]; return [(g[1][0] + g[5][0] + g[3][0]) / 3, (g[1][1] + g[5][1]) / 2, g[3][2]]; };
    const at = (i: number, u: number, off: number): V3 => {
      const p = spline(G[i], u), q0 = spline(G[i], u - 0.02), q1 = spline(G[i], u + 0.02), t = sub(q1, q0), n = norm([t[1], -t[0], 0], norm(sub(p, mid(i))));
      return at3(p, n, off);
    };
    // (the near part of it, by her right side, throws no shadow: or no light would ever come to the gown)
    const cut = C.findIndex(([u]) => u >= 0.73), all = G.map((_g, i) => C.map(([u, o]) => at(i, u, o * DEEP[i]))), nR = all.length - 1, nC = C.length - 1;
    b.loft('cloak', velvet, all.map((r) => r.slice(0, cut + 1)), { open: true });
    b.loft('cloak', velvet2, all.map((r) => r.slice(cut)), { open: true });
    // (its lining, laid just inside: lit by the way each fold of it faces, whatever stands before it, a tone less toward the floor)
    {
      const face2 = (i: number, j: number): number => { const n = norm(cross(sub(all[i + 1][j + 1], all[i][j]), sub(all[i][j + 1], all[i + 1][j]))), k = -dot(n, L); return k > 0.62 ? 4 : k > 0.3 ? 3 : 2; };
      const inner = b.stuff({ ramp: silk, takes: 0.7, whole: 6, glows: true, paint: (u, v, tn) => { const i = Math.min(nR - 1, Math.floor(u * nR)), j = Math.min(nC - 1, Math.floor(v * nC)); return Math.max(1, face2(i, j) - (i > nR - 4 ? 1 : 0)) - tn; } });
      b.loft('inside', inner, G.map((_g, i) => C.map(([u, o]) => at(i, u, o * DEEP[i] - 0.5))), { open: true });
    }
    // (its border: the lining turned out over the hem and up both edges)
    if (look.border) {
      const H = C.map(([u, o], j) => [lerp3(all[nR - 2][j], all[nR - 1][j], 0.35), all[nR - 1][j], all[nR][j]].map((p, q) => { const c = mid(nR - 1), d = norm([p[0] - c[0], p[1] - c[1], 0.3]); void u; void o; return at3(p, d, 0.45 + 0.1 * q); }));
      b.loft('border', lining, [0, 1, 2].map((q) => H.map((r) => r[q])), { open: true });
    }
    // (its clasp: a broad crescent of bone on her breast)
    const cc = at3(s.neck, cf, 4.2, cu, -2.6);
    b.loft('clasp', bone, [-1, -0.55, 0, 0.55, 1].map((u) => { const p = at3(cc, cl, u * 6.4, cu, 3.0 * u * u, cf, -1.9 * u * u), w = 1.9 * (1 - 0.45 * u * u); return [at3(p, cu, w), at3(p, cf, 1.1), at3(p, cu, -w), at3(p, cf, -0.6)]; }), { cap: [true, true] });
    // (her right hand on its edge)
    const e0 = at(4, 0.99, 0.6), e1 = at(3, 0.99, 0.6);
    grip(b, 'handR', skin, lerp3(e0, e1, 0.05), norm(sub(e1, e0)), sub(s.elbowR, e0), 1.2, 0.95);
  }
  if (look.only === 'head') { const keep = /^(rib|vert|silk|lid|hollow|fire|face|nose|eye|iris|brow|lips|cap|neck|collar|clasp)/, nm = b.parts(); b.tris.splice(0, b.tris.length, ...b.tris.filter((t) => keep.test(nm[t.g]))); }
  return b;
}

export interface NaDrawn { px: Px; st: Stage; drawn: Drawn7 }
/** Her stage, turned to one of her eight sides. */
export function naStage(side: string): Stage {
  const { ax, ay } = NA_CANVAS, st = turnedStage(stage('front', ax, ay, NA_CANVAS), NA_SPIN[side]), K = NA_SCALE;
  return { ...st, at: (p) => { const [x, y] = st.at(p); return [ax + (x - ax) * K, ay + (y - ay) * K]; }, near: (p) => st.near(p) * K, seen: (v) => mul(st.seen(v) as V3, K) };
}
/** Where the light comes from, in her own space, seen from this side (as art/anew_solid.ts has it). */
export function lightOf(st: Stage): V3 {
  const [x0, y0] = st.at([0, 0, 0]), rx = norm([st.at([1, 0, 0])[0] - x0, st.at([0, 1, 0])[0] - x0, 0]), tw = norm([st.at([1, 0, 0])[1] - y0, st.at([0, 1, 0])[1] - y0, 0]), l = norm([-0.6, 0.42, 0.68]);
  return norm(add(mul(rx, l[0]), add(mul(tw, l[1]), [0, 0, l[2]])));
}
/**
 * HER FACE, DRAWN: at this size it is a hundred dots, and no light on flat pieces finds a face in them. So what lies on the solid's planes is drawn dot by dot for
 * each side she is seen from, and laid where her head is. `1` to `6` her skin from dark to light, `k` ink, `h` her black cap, `c` the cold light in her eyes,
 * `p`, `q` her lips; the first number pair: where its corner lies from the middle of her head.
 */
const FACES: Record<string, readonly [number, number, readonly string[]]> = {
  front: [-4, -3, [
    '.....hhhhhh',
    '....h444332',
    '....kk44kk.',
    '....54k5k3.',
    '55.kkk45kk.',
    '555kck45ck.',
    '5555444523.',
    '4444434523.',
    '4344444552.',
    '4334444322.',
    '.33444ppp2.',
    '.233444q32.',
    '..2344443..',
    '...22211...',
  ]],
  toward: [-4, -4, [
    'hhhhhhhhh',
    '5hhhhhhh2',
    '555554432',
    'kk55544kk',
    '5kkk5kkk2',
    '5kkk5kkk2',
    '4kck5kck2',
    '444452332',
    '444452332',
    '344452322',
    '.3443222.',
    '.34ppp22.',
    '..44q32..',
    '..34432..',
    '...222...',
  ]],
  side: [-1, -4, [
    'hhhhhh...',
    'hhh4443..',
    'hh44444..',
    'h344kkk..',
    '3444443..',
    '3444kkk..',
    '34444kc3.',
    '344444433',
    '334444433',
    '233444332',
    '223444pp.',
    '122344q..',
    '.1223433.',
    '..12233..',
  ]],
};
const FACE_ON = /^(face|nose|cap|neck)$/;
function drawFace(d: Drawn7, st: Stage, s: Skeleton, side: string, look: Look): void {
  const g = FACES[side];
  if (!g || look.bareFace) return;
  const [hx, hy] = st.at(s.head).map(Math.floor), W = d.px.w, skin = ramp7(...look.inks.skin), black = ramp7(...look.inks.velvet);
  g[2].forEach((row, y) => [...row].forEach((c, x) => {
    if (c === '.') return;
    const k = (hy + g[1] + y) * W + hx + g[0] + x, on = d.piece[k];
    if (d.stuff[k] >= 0 && !FACE_ON.test(d.names[on] ?? '')) return;
    d.px.d.set([...(c >= '1' && c <= '6' ? skin[Number(c)] : c === 'k' ? INK7[0] : c === 'h' ? black[1] : c === 'c' ? FIRE[4] : c === 'p' ? LIPS[3] : LIPS[5]), 255], k * 4);
    d.stuff[k] = Math.max(0, d.stuff[k]);
    if (!d.px.d[k * 4 + 7]) d.px.d.set([18, 15, 44, 255], k * 4 + 4);
  }));
}
export function paintNa(s: Skeleton, side: string, look: Look = LOOK, rim: string | null = WU_RIM): NaDrawn {
  const { w, h } = NA_CANVAS, st = naStage(side), drawn = paint7(solidNa(s, look, lightOf(st)), st, [], w, h, null);
  drawFace(drawn, st, s, side, look);
  if (rim) edge(drawn.px, rim);
  return { px: drawn.px, st, drawn };
}
export { len };
