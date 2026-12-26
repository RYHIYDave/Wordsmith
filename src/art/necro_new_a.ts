// SHE WHO RAISES THE DEAD, DESIGNED NEW (letter A): a true solid of flat pieces under one hard light (art/anew_solid.ts), standing.
// Nothing of the game reads this file yet. Looked at with tools/necro_new_a_look.ts.
//   WHO SHE IS TO THE EYE: tall and very upright, long black hair, a small pale proud face; on it ONE CROWN, the breast of a great beast: from in front its ribs
//   are arches, one within the other, from temple to temple, each higher and further back; behind, its spine comes down from the tip to her nape and its ribs
//   stand on either side of it as staves of a basket. In the crown burns a cold flame: it stands over her brow, and its light is seen between the ribs from every side.
//   Her cloak is black velvet with a hard light on five great folds, lined with a dead rose, and pinned across her breast by ONE LONG BONE; under it black satin.
//   Her left hand holds her scythe upright before her; over the hand the haft bends forward, so that it leaves her face and her crown free from almost every side.
//   TRIED AND TURNED DOWN: a standing collar (leaves; it hid her neck), a yoke of bones and a pale crown without her hair (a bishop), a plait of bones down her
//   back (a braid), ribs lying across the back of the crown (with the haft over them: a fist that holds a scythe), thin dark lines between the ribs (scribble).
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
const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
const mixn = (a: number, b: number, k: number): number => a + (b - a) * k;
const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => {
  let p = add(c, mul(x, a));
  if (y) p = add(p, mul(y, b));
  if (z) p = add(p, mul(z, d));
  return p;
};
/** `a` made square to `to`. */
const sq = (a: V3, to: V3): V3 => norm(sub(a, mul(to, dot(a, to))), norm(cross(to, Math.abs(to[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])));

/** Her body: long in the leg, narrow in the shoulder, a very long neck, a small head. */
const TALL = buildOf(75, 1.3, { shoulders: 0.88, chest: 0.8, depth: 0.84, waist: 0.56, hips: 0.86, legs: 1.0, arms: 1.0, trunk: 0.92, limbs: 0.62, pad: 1.4 });
export const NA_BODY: Build = { ...TALL, neck: TALL.neck * 1.95 };
export const NA_CANVAS = { w: 240, h: 220, ax: 116, ay: 172 };
/** Her size in the picture over her own lengths. */
export const NA_SCALE = 0.885;
export const NA_SPIN: Readonly<Record<string, number>> = { front: 0, toward: -45, frontL: -90, sideL: -135, backL: 180, away: 135, back: 90, side: 45 };

/** HOW SHE STANDS: her weight on her right leg, her chin raised; the scythe upright before her left shoulder, her fist round it at the height of her breast; her
 * right hand holds the edge of her cloak aside. */
export const NA_STAND: Partial<Bones> = {
  py: -1.2, yaw: -4, roll: 2.5, pitch: -1, twist: 5, bend: -4, side: -3, faceTurn: -3, faceUp: 4, faceTilt: 0,
  lhIn: 2, lhx: 13.8, lhy: 16.0, lhz: 48.5, le: 14, rhIn: 2, rhx: 6.4, rhy: -15.4, rhz: 41, re: 24, lfx: 5, lfz: 0,
};
export const standNa = (more: Partial<Bones> = {}): Skeleton => solve(NA_BODY, { ...standing(NA_BODY), ...NA_STAND, ...more });

// --- WHAT SHE IS MADE OF: seven tones each, darkest first ---------------------------------------------------------------------------------
export interface Inks { bone: string[]; velvet: string[]; lining: string[]; satin: string[]; skin: string[]; steel: string[]; wood: string[]; hair: string[] }
export const INKS: Inks = {
  bone: ['#17112e', '#33294e', '#625674', '#988c9c', '#c8bebc', '#e9e2d6', '#fdfbf4'],
  velvet: ['#05040f', '#0d0926', '#1a1240', '#2c205e', '#4c3d88', '#9486cc', '#e2daf8'],
  lining: ['#200a2e', '#42133e', '#702850', '#a24462', '#cc7480', '#eeaeb0', '#fce4dc'],
  satin: ['#05050f', '#0b0c22', '#171a3c', '#2a315e', '#4e598a', '#a2b0d8', '#f2f6ff'],
  skin: ['#2c2450', '#5a4a7a', '#9482a6', '#c8b8ca', '#e8dce2', '#fbf4f2', '#ffffff'],
  steel: ['#0e1230', '#222a52', '#3e4a78', '#6a7aa6', '#a6b6d6', '#e2ebf8', '#ffffff'],
  hair: ['#04040e', '#060714', '#0a0c20', '#10142f', '#1a2148', '#33417a', '#7488c4'],
  wood: ['#07050f', '#100a1e', '#1e1430', '#33233f', '#574054', '#947882', '#d8c4c0'],
};
const FIRE = ramp7('#0a4a66', '#0f7f9c', '#1ca6c4', '#3cdce8', '#8af4f4', '#d8fffa', '#ffffff');
const INK7 = ramp7('#0a0818', '#0a0818', '#0e0a20', '#140e2a', '#1a1234', '#22183e', '#2a1e48');
const LIPS = ramp7('#1c0c30', '#2e1244', '#441a58', '#5c2668', '#783878', '#9a5490', '#c084ac');

/** Where the scythe stands: its foot, its line (bent a little, as a snath is), its head. */
export const HAFT: readonly V3[] = [[12.6, 17.2, 0], [13.2, 17.0, 16], [13.2, 16.5, 34], [13.8, 16.0, 48], [17.2, 15.8, 62], [23.4, 15.7, 78], [28.2, 15.7, 92], [32.4, 15.8, 106], [36.0, 15.9, 120]];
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

/** One of the crown's great ribs: where it springs from the band round her head and where its top is (forward, up: from the middle of her head); how far it stands
 * out at its foot and at its broadest; how broad it is and how thick. */
export interface Arch { foot: readonly [number, number]; top: readonly [number, number]; at: number; out: number; wide: number; thick: number; sweep?: number }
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
export function crownSolid(b: Solid7, s: Skeleton, look: Look, M: { bone: number; black: number }): void {
  const [f, l, u] = s.face, c = s.head, A = look.arches;
  /** Along rib `i` (between two of them for the cloth): `t` -1 her right foot, 0 its top, 1 her left; `n` further out. */
  const mixA = (i: number): Arch => { const n = Math.max(0, Math.min(A.length - 2, Math.floor(i))), q = i - n, p = A[n], r = A[n + 1], m = (x: number, y: number): number => mixn(x, y, q); return { foot: [m(p.foot[0], r.foot[0]), m(p.foot[1], r.foot[1])], top: [m(p.top[0], r.top[0]), m(p.top[1], r.top[1])], at: m(p.at, r.at), out: m(p.out, r.out), wide: m(p.wide, r.wide), thick: m(p.thick, r.thick), sweep: m(p.sweep ?? 1, r.sweep ?? 1) }; };
  const HS = new Map<Arch, number[]>(), line = (g: Arch, t: number): V3 => {
    let hs = HS.get(g);
    if (!hs) HS.set(g, (hs = heights(g, 24)));
    const q = (1 - Math.abs(t)) * 24, i = Math.min(23, Math.floor(q)), h = mixn(hs[i], hs[i + 1], q - i);
    return at3(at3(c, f, mixn(g.foot[0], g.top[0], h ** (g.sweep ?? 1))), l, g.out * bow(h, g) * Math.sign(t || 1), u, mixn(g.foot[1], g.top[1], h));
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
  b.loft('silk', M.black, S, { open: true });
  // (AT THE BACK THE RIBS STAND UP: from a band of bone at her nape to the crown's tip, on either side of the spine, as staves of a basket; cloth within)
  if (look.staves.length) {
    const own = ([x, y, z]: V3): V3 => at3(at3(c, f, x), l, y, u, z), heart = (p: V3): V3 => at3(c, f, -5, u, mixn(2, dot(sub(p, c), u), 0.8));
    const strip = (name: string, path: V3[], n: number, wide: (q: number) => number, thick: number, tilt = 0, dk = 0): void => b.loft(name, M.bone, Array.from({ length: n + 1 }, (_, j) => {
      const q = j / n, p = spline(path, q), d = norm(sub(spline(path, q + 0.03), spline(path, q - 0.03))), o = sq(at3(sub(p, heart(p)), u, tilt), d), w = cross(d, o), k = wide(q) / 2, th = thick / 2;
      return [at3(p, w, -k, o, -th), at3(p, w, -k * 0.9, o, th * 0.6), at3(p, w, 0, o, th), at3(p, w, k * 0.9, o, th * 0.6), at3(p, w, k, o, -th)];
    }), { cap: [true, true], dk: () => dk });
    const sides = [1, -1].map((q) => look.staves.map((ps) => ps.map(([x, y, z]) => own([x, y * q, z])))), G = A[L];
    sides.forEach((r, q) => r.forEach((path, i) => strip(`rib${L + 1 + i + q * look.staves.length}`, path, 12, (v) => look.stave[0] * mixn(0.85, 1, clamp(v * 3)) * mixn(look.stave[3], 1, clamp((1 - v) * 2.4)), look.stave[1])));
    const lap = look.band.map(([x, y, z]) => own([x, y, z])), round = [...lap, ...look.band.slice(0, -1).reverse().map(([x, y, z]) => own([x, -y, z]))];
    strip('ribband', round, 16, () => look.stave[2], look.stave[1], look.stave[4], -0.2);
    const back = [at3(at3(c, f, G.top[0]), u, G.top[1]), ...look.nape.map(([x, z]) => at3(at3(c, f, x), u, z))].reverse();
    b.loft('silk', M.black, Array.from({ length: 11 }, (_, i) => {
      const h = i / 10, cols = [line(G, 1 - h || 0.001), ...sides[0].map((p) => spline(p, h)), spline(back, h), ...sides[1].map((p) => spline(p, h)).reverse(), line(G, h - 1 || -0.001)];
      return Array.from({ length: 13 }, (_v, j) => { const p = spline(cols, j / 12), m = heart(p); return at3(p, norm(sub(m, p)), Math.min(1.5, len(sub(m, p)))); });
    }), { open: true });
  }
  // (the spine: one long bone with low knuckles, along their tops from the second one back, and down to her nape)
  {
    const path = [...A.slice(1).map((g) => at3(at3(c, f, g.top[0]), u, g.top[1])), ...look.nape.map(([x, z]) => at3(at3(c, f, x), u, z))], V = look.verts * 2, mid = at3(c, f, -4.5, u, 6), [w0, w1, u0, u1] = look.ridge;
    b.loft('spine', M.bone, Array.from({ length: V + 1 }, (_, i) => {
      const q = i / V, p = spline(path, q), t = norm(sub(spline(path, Math.min(1, q + 0.03)), spline(path, Math.max(0, q - 0.03)))), o = sq(sub(p, mid), t), k = mixn(look.crest[0], look.crest[1], clamp(q * 1.6)) * (i % 2 ? 1 : look.crest[2]), w = mixn(w0, w1, clamp(q * 2.2)) * (i % 2 ? 1 : mixn(1, look.crest[3], clamp(q * 2.2))), up1 = mixn(u0, u1, clamp(q * 2.2));
      return [at3(p, l, -w, o, up1 - 1.6), at3(p, l, -w * 0.9, o, up1), at3(p, l, 0, o, up1 + look.knob * k), at3(p, l, w * 0.9, o, up1), at3(p, l, w, o, up1 - 1.6)];
    }), { cap: [true, true] });
  }
  if (look.flame > 0) {
    // (it stands on the first rib, under the second: drawn dot by dot, `drawFlame`; this is its light)
    const m = at3(c, f, look.lamp[0], u, look.lamp[1]), H = look.flame;
    b.glows.push({ a: at3(m, u, 1), b: at3(m, u, H * 0.8), r: look.shine, k: 1.2 });
  }
}

export interface Look { inks: Inks; arches: readonly Arch[]; belly: Partial<typeof BELLY>; nape: readonly (readonly [number, number])[]; verts: number; knob: number; crest: readonly [number, number, number, number]; shade: number; staves: readonly (readonly V3[])[]; stave: readonly [number, number, number, number, number]; band: readonly V3[]; within: readonly number[]; glow: readonly number[]; mane: readonly [number, number]; ridge: readonly [number, number, number, number]; lean: number; steel: readonly [number, number]; flame: number; lamp: readonly [number, number]; shine: number; cloak: [number, number]; folds: readonly (readonly [number, number, number, number])[]; satin: [number, number, number]; bodice: number; bareFace?: boolean }
export const ARCHES: readonly Arch[] = [
  { foot: [5.4, 3.4], top: [4.6, 10], at: 5.9, out: 6.5, wide: 3.5, thick: 2.6 }, { foot: [2.8, 3.2], top: [-1.4, 20.4], at: 6.1, out: 8.2, wide: 3.6, thick: 2.4 },
  { foot: [-3.0, 1.4], top: [-10.8, 26.4], at: 6.4, out: 10.8, wide: 3.3, thick: 2.0 },
];
export const LOOK: Look = { inks: INKS, arches: ARCHES, belly: { at: 0.53, p: 1.9, q: 0.75 }, nape: [[-16.8, 14.6], [-14.9, 3.6], [-9.0, -5.8]], verts: 7, knob: 1.6, crest: [0.2, 1.1, 0.35, 0.72], shade: 2, staves: [[[-7.6, 4.0, -5.0], [-12.6, 6.1, 3.0], [-14.8, 6.2, 12.6], [-14.0, 4.8, 20.4], [-11.6, 1.6, 25.4]]], stave: [3.0, 1.8, 3.4, 0.5, 0], band: [[-1.8, 6.6, 1.4], [-5.2, 6.5, -2.0], [-8.0, 3.9, -5.0], [-9.2, 0, -6.2]], within: [0, 0, 5.5, 11], glow: [0, 4, 7.5, 13], mane: [1.15, 1.2], ridge: [1.8, 2.2, 0, 1], lean: -0.25, steel: [1.5, -0.12], flame: 10, lamp: [1.5, 9.6], shine: 5.4, cloak: [2.6, -0.215], folds: [[0.095, 0.085, 0.9, 0], [0.285, 0.098, 1, 0.1], [0.487, 0.1, 1.1, -0.04], [0.687, 0.096, 1, 0.08], [0.885, 0.095, 1.05, -0.08]], satin: [1.9, 0, 0.86], bodice: -0.1 };

export function solidNa(s: Skeleton, look: Look, L: V3, rx: V3): Solid7 {
  Object.assign(BELLY, { at: 0.56, p: 2, q: 0.72 }, look.belly);
  const b = new Solid7(), R7 = (c: string[]): readonly RGB[] => ramp7(...c), I = look.inks;
  const velvet = b.stuff({ ramp: R7(I.velvet), gain: look.cloak[0], lift: look.cloak[1], whole: 11 });
  const velvet2 = b.stuff({ ramp: R7(I.velvet), gain: look.cloak[0], lift: look.cloak[1], whole: 11, glows: true });
  const lining = b.stuff({ ramp: R7(I.lining), gain: 1.5, lift: 0.04, least: 2, whole: 6 }), silk = R7(I.lining);
  const sleeve = b.stuff({ ramp: R7(I.satin), gain: 1.5, lift: -0.17, whole: 5 });
  const black = b.stuff({ ramp: R7(I.velvet), gain: 1.2, lift: -0.16, steps: [0, 0, 1, 1, 2, 2, 3], whole: 4, takes: 1 });
  const satin = b.stuff({ ramp: R7(I.satin), gain: look.satin[0], lift: look.satin[1], gloss: look.satin[2], shine: 1, whole: 5 });
  const bone = b.stuff({ ramp: R7(I.bone), gain: 1.55, lift: 0.08, least: look.shade, whole: 4 });
  const pale = b.stuff({ ramp: R7(I.bone), gain: 1.5, lift: 0.1, least: 3 });
  const skin = b.stuff({ ramp: R7(I.skin), gain: 1.2, lift: 0.18, least: 2, whole: 3, takes: 0.5 });
  const face = b.stuff({ ramp: R7(I.skin), gain: 0.95, lift: 0.25, least: 2, whole: 3, takes: 0.25 });
  const throat = b.stuff({ ramp: R7(I.skin), gain: 1.2, lift: 0.0, least: 1, whole: 3, takes: 0.3 });
  const steel = b.stuff({ ramp: R7(I.steel), gain: look.steel[0], lift: look.steel[1], least: 2, whole: 4 }), ridge = b.stuff({ ramp: R7(I.steel), gain: 1.4, lift: 0.22, least: 4, bold: 1.5 });
  const iron = b.stuff({ ramp: R7(I.steel), gain: 1.5, lift: -0.1, whole: 3 });
  const wood = b.stuff({ ramp: R7(I.wood), gain: 1.5, lift: 0.0, whole: 8, steps: [0, 1, 2, 3, 4, 4, 4] });
  const flat = (r: readonly RGB[], tone: number, glows = false, bold = 1.8): number => b.stuff({ ramp: r, takes: 0, glows, bold, paint: (_u, _v, tn) => tone - tn });
  const keen = flat(FIRE, 3, true, 1.6);
  const hair = b.stuff({ ramp: R7(I.hair), gain: 2.4, lift: -0.37, whole: 6, takes: 0.6, glows: true });
  const [cf, cl, cu] = s.chest, [ff, fl, fu] = s.face;

  // --- THE GOWN: black satin, close to her knees, then a long fall ------------------------------------------------------------------------------
  {
    const N = 18, F = [0.9, 0.5, -0.9, 0.3, 1, 0.6, -0.9, 0.2, 0.9, 0.6, -0.8, 0.4, 0.8, -0.9, 0.2, 0.8, 1, 0.8];
    const knee = (deg: number, k: number): number => { const e = ((deg - 24 + 540) % 360) - 180; return k * Math.max(0, 1 - Math.abs(e) / 50); };
    const rows: [V3, V3, V3, number, number, number, number][] = [
      [at3(s.neck, cu, -5.6, cf, 0.9), cf, cl, 5.0, 7.0, 0, 0], [at3(s.ribs, cu, 1.6, cf, 0.9), cf, cl, 5.2, 6.2, 0, 0], [at3(s.ribs, cu, -3, cf, 0.4), cf, cl, 4.2, 5.0, 0, 0],
      [s.waist, s.belly[0], s.belly[1], 3.3, 4.0, 0, 0], [at3(s.pelvis, s.hips[2], 1.6), s.hips[0], s.hips[1], 4.5, 5.6, 0.01, 0], [at3(s.pelvis, s.hips[2], -3), s.hips[0], s.hips[1], 5.2, 6.6, 0.015, 0],
      [[0.8, -1.2, 27], [1, 0, 0], [0, 1, 0], 5.6, 6.6, 0.03, 0.12], [[1.8, -0.8, 19], [1, 0, 0], [0, 1, 0], 5.9, 6.6, 0.07, 0.16], [[2.4, -0.6, 10.5], [1, 0, 0], [0, 1, 0], 7.4, 7.8, 0.12, 0.06], [[2.2, -0.6, 3.6], [1, 0, 0], [0, 1, 0], 10.4, 10.6, 0.15, 0], [[2.0, -0.6, 0.6], [1, 0, 0], [0, 1, 0], 13.4, 13.6, 0.16, 0],
    ];
    b.loft('gown', satin, rows.map(([c, x, y, rx, ry, f, kn]) => ring(c, mul(x, rx), mul(y, ry), N, (d, j) => 1 + f * F[j] + knee(d, kn), 0)), { dk: (i) => (i < 3 ? look.bodice : i < 6 ? -0.18 : i > 7 ? -0.05 * (i - 7) : 0) });
  }
  // --- HER NECK AND THROAT ---------------------------------------------------------------------------------------------------------------------
  b.loft('neck', throat, [ring(at3(s.neck, cu, 0.0, cf, 0.2), mul(cf, 3.0), mul(cl, 3.6), 8), ring(lerp3(s.neck, s.skull, 0.35), mul(cf, 2.1), mul(cl, 2.3), 8), ring(lerp3(s.neck, s.skull, 0.8), mul(cf, 1.9), mul(cl, 2.1), 8), ring(at3(s.skull, fu, 1.2), mul(ff, 2.1), mul(fl, 2.2), 8)]);

  b.loft('bust', skin, [ring(at3(s.neck, cu, -0.2, cf, 0.1), mul(cf, 3.0), mul(cl, 3.7), 12), ring(at3(s.neck, cu, -1.5, cf, 0.1), mul(cf, 3.5), mul(cl, 6.4), 12), ring(at3(s.neck, cu, -3.0, cf, 0.4), mul(cf, 4.2), mul(cl, 8.6), 12), ring(at3(s.neck, cu, -5.9, cf, 0.8), mul(cf, 4.8), mul(cl, 7.2), 12)], { dk: (i) => [0, -0.07, -0.05][i] });

  // --- HER HEAD --------------------------------------------------------------------------------------------------------------------------------
  {
    const K = 0.95, c = s.head, P = (px: number, py: number, pz: number): V3 => at3(c, ff, px * K, fl, py * K, fu, pz * K);
    // (chin, jaw, mouth, cheekbone, eye, brow, hairline: how far forward and how wide its front, its cheek, its ear)
    const Z = [[-8.6, 5.6, 1.0, 4.2, 1.7, 1.6, 2.0], [-6.5, 6.1, 1.6, 3.8, 3.3, 0.3, 4.1], [-3.7, 6.4, 2.1, 3.5, 4.3, -0.5, 5.1], [-0.7, 6.2, 2.8, 4.0, 5.7, -0.8, 5.8], [2.2, 5.9, 3.0, 3.5, 5.4, -0.8, 5.8], [5.2, 6.0, 2.8, 3.3, 4.8, -0.8, 5.4], [7.2, 4.8, 2.2, 2.6, 3.8, -0.8, 4.6]];
    b.loft('face', face, Z.map(([z, xf, wf, xc, wc, xe, we]) => [P(xe, we, z), P(xc, wc, z), P(xf, wf, z), P(xf, -wf, z), P(xc, -wc, z), P(xe, -we, z)]), { open: true, dk: (i, j) => (i === 2 && (j === 1 || j === 3) ? -0.12 : 0) - (i < 1 ? 0.1 : 0) });
    b.tri('face', face, P(1.5, 2.0, -8.6), P(5.6, 0, -8.8), P(1.5, -2.0, -8.6), -0.3);
    b.tri('nose', face, P(6.3, 0.6, 2.6), P(8.2, 0, -2.0), P(6.3, 1.2, -2.5), 0.05); b.tri('nose', face, P(6.3, -0.6, 2.6), P(8.2, 0, -2.0), P(6.3, -1.2, -2.5)); b.tri('nose', face, P(6.3, 1.2, -2.5), P(8.2, 0, -2.0), P(6.3, -1.2, -2.5));
    // (a close black cap under the crown, down to her nape: her hair where it comes out of it)
    const Hr = (z: number, fr: number, bk: number, w: number, o2 = 0): V3[] => Array.from({ length: 12 }, (_, j) => { const a = ((j + 0.5) / 12) * Math.PI * 2, cx = Math.cos(a); return P(o2 + (cx > 0 ? cx * fr : cx * bk), Math.sin(a) * w, z); });
    b.loft('cap', black, [Hr(8.2, 4.8, 6.4, 5.2), Hr(6.4, 7.4, 7.6, 6.2), Hr(5.4, 7.4, 7.6, 6.4), Hr(1.5, 0.9, 7.6, 6.5, -0.6), Hr(-2.6, 0.5, 6.2, 5.6, -1.0), Hr(-5.2, 0.3, 4.2, 3.8, -1.6)], { cap: [true, true] });
  }

  // --- THE CROWN: a beast's breast, its spine up the back of her head, its ribs swept back from her brow -----------------------------------------
  crownSolid(b, s, look, { bone, black });

  // --- HER HAIR: long, straight, black, one mass down her back and a lock before each shoulder ---------------------------------------------------
  {
    const [nx, ny, nz] = s.neck, [hx, , hz] = s.head, [mw, mb] = look.mane, R = (x: number, z: number, rx: number, ry: number): V3[] => ring([x - rx * (mb - 1), ny, z], [rx * mb, 0, 0], [0, ry * mw, 0], 12, (_d, j) => (j % 2 ? 0.93 : 1.04));
    b.loft('hair', hair, [R(hx - 3.6, hz - 0.5, 4.4, 5.5), R(nx - 2.8, hz - 6, 3.6, 5.8), R(nx - 4.2, nz + 2.6, 3.2, 6.6), R(nx - 7.4, nz - 3, 2.8, 7.4), R(nx - 9.6, nz - 9.5, 2.5, 7.4), R(nx - 10.8, nz - 17, 2.2, 6.6), R(nx - 11.6, nz - 24, 1.8, 5.2), R(nx - 12.2, nz - 29, 1.2, 3.6)], { cap: [true, true] });
    for (const S of [1, -1]) {
      const P = (x: number, y: number, z: number): V3 => [x, ny + S * y, z];
      b.loft(`lock${S}`, hair, along([{ p: P(hx - 0.6, 5.4, hz + 1), x: 1.6, y: 1.5 }, { p: P(hx + 0.4, 5.9, hz - 5), x: 2.0, y: 1.8 }, { p: P(nx + 2.8, 7.0, nz + 1.6), x: 2.4, y: 2.0 }, { p: P(nx + 4.0, 8.0, nz - 2.6), x: 2.3, y: 1.9 }, { p: P(nx + 4.2, 8.6, nz - 6.5), x: 1.6, y: 1.4 }], [0, 1, 0], 6), { cap: [true, true] });
    }
  }

  // --- HER ARMS --------------------------------------------------------------------------------------------------------------------------------
  const hold = spline(HAFT, 0.44), hax = norm(sub(spline(HAFT, 0.5), spline(HAFT, 0.38)));
  for (const S of ['L', 'R'] as const) {
    const sh = S === 'L' ? s.shoulderL : s.shoulderR, el = S === 'L' ? s.elbowL : s.elbowR, h = S === 'L' ? hold : s.handR, fd = norm(sub(h, el));
    b.loft(`arm${S}`, sleeve, along([{ p: sh, x: 2.9, y: 2.9 }, { p: lerp3(sh, el, 0.5), x: 2.6, y: 2.6 }, { p: el, x: 2.4, y: 2.4 }, { p: lerp3(el, h, 0.45), x: 2.4, y: 2.2 }, { p: at3(h, fd, -3.4), x: 1.7, y: 1.6 }], cf, 7), { cap: [true, true] });
  }
  grip(b, 'handL', skin, hold, hax, sub(s.elbowL, hold), 1.9, 1.0);

  // --- THE SCYTHE ------------------------------------------------------------------------------------------------------------------------------
  {
    const pts = Array.from({ length: 13 }, (_, i) => spline(HAFT, (i / 12) * 0.945)); // (it ends within the blade's heel)
    b.loft('haft', wood, along(pts.map((p) => ({ p, x: 1.95, y: 1.95 })), [1, 0, 0], 6), { cap: [true, true] });
    for (const u of [0.015, 0.9]) { const p = spline(HAFT, u), q = spline(HAFT, u + 0.03), d = norm(sub(q, p)); b.loft(`ferrule${u}`, iron, along([{ p: at3(p, d, -1.6), x: 2.6, y: 2.6 }, { p: at3(p, d, 2.2), x: 2.6, y: 2.6 }], [1, 0, 0], 6), { cap: [true, true] }); }
    const top = spline(HAFT, 0.965), F: V3 = [Math.cos(BLADE_OUT * D), Math.sin(BLADE_OUT * D), 0], side: V3 = [-F[1], F[0], 0], LEAN = look.lean; // (its flat leans a little, so that it has a breadth from in front too)
    /** On the blade: `u` along it, `d` across it in dots from its back (its breadth there: `broad`), `t` off its middle. */
    const broad = (u: number): number => 12 * (1 - u ** 2.1) ** 0.9 * (u < 0.13 ? 0.5 + 3.85 * u : 1);
    const at = (u: number, d: number, t: number): V3 => at3(at3(top, F, -7 + 54 * u, [0, 0, 1], 2.6 + 8.5 * Math.sin(Math.min(1, u * 1.2) * 1.75) - 27 * u ** 2.0 - d), side, t + LEAN * d);
    const us = [0, 0.06, 0.13, ...Array.from({ length: 17 }, (_, i) => 0.18 + i * 0.05), 1];
    for (const q of [1, -1]) {
      const B = us.map((u) => { const w = broad(u), r = Math.min(1.9, w * 0.42), e = Math.max(w - 2.9, w * 0.42), th = 1.25 * (1 - u * 0.8); return [at(u, 0, 0), at(u, r, q * th), at(u, e, q * th * 0.55), at(u, w, 0)]; });
      b.loft('scythe', ridge, B.map((r) => [r[0], r[1]]), { open: true });
      b.loft('scythe', steel, B.map((r) => [r[1], r[2]]), { open: true });
      b.loft('bevel', keen, B.map((r) => [r[2], r[3]]), { open: true });
    }
  }

  // --- THE CLOAK -------------------------------------------------------------------------------------------------------------------------------
  {
    const zn = s.neck[2], ny = s.neck[1];
    // (the smooth form: seven places round it at each height, from its left edge round her back to its right edge)
    const G: V3[][] = [
      [[4.4, ny + 8.6, zn - 3.0], [-0.4, ny + 9.4, zn - 0.6], [-5.0, ny + 6.0, zn - 1.8], [-6.8, ny, zn - 2.8], [-5.0, ny - 6.0, zn - 1.8], [-0.4, ny - 9.4, zn - 0.6], [4.4, ny - 8.6, zn - 3.0]],
      [[4.4, 9.6, zn - 3.8], [-0.8, 11.0, zn - 1.0], [-6.8, 6.4, zn - 2.8], [-8.4, -1.5, zn - 3.6], [-6.8, -9.4, zn - 2.8], [-0.8, -13.8, zn - 1.0], [4.4, -12.4, zn - 3.8]],
      [[3.0, 12.2, zn - 6.0], [-2.2, 12.8, zn - 4.8], [-7.9, 7.0, zn - 6.0], [-9.3, -1.5, zn - 6.6], [-7.9, -10.2, zn - 6.0], [-2.0, -15.6, zn - 4.8], [4.6, -14.0, zn - 6.0]],
      [[0.8, 13.8, 50], [-3.6, 14.0, 50], [-8.6, 7.4, 50], [-10.0, -1.5, 50], [-8.6, -10.6, 50], [-2.8, -16.4, 50], [4.8, -15.2, 50]],
      [[1.8, 16.0, 41], [-3.8, 15.8, 41], [-9.2, 8.6, 41], [-10.6, -1.5, 41], [-9.2, -11.6, 41], [-2.8, -17.4, 41], [5.6, -16.0, 41]],
      [[4.0, 17.8, 31], [-3.4, 17.6, 31], [-10.4, 10.0, 31], [-12.0, -1.4, 31], [-10.4, -12.8, 31], [-2.4, -18.0, 31], [6.4, -16.2, 31]],
      [[6.4, 19.2, 20], [-2.8, 19.6, 20], [-12.2, 11.8, 20], [-14.6, -1.0, 20], [-12.2, -14.2, 20], [-1.8, -18.8, 20], [7.4, -16.6, 20]],
      [[8.6, 20.0, 9], [-2.0, 21.8, 9], [-14.8, 13.8, 9], [-18.4, -0.4, 9], [-14.8, -15.4, 9], [-1.0, -19.6, 9], [8.6, -17.2, 9]],
      [[9.8, 20.4, 2.4], [-1.6, 23.2, 2.4], [-17.4, 15.4, 2.4], [-22.6, 0.2, 2.4], [-17.4, -16.4, 2.4], [-0.6, -20.2, 2.4], [9.6, -17.6, 2.4]],
      [[10.4, 20.8, 0.7], [-1.6, 24.8, 0.7], [-20.6, 17.4, 0.7], [-28.4, 1.0, 0.7], [-20.6, -17.6, 0.7], [-0.4, -21.0, 0.7], [10.0, -18.0, 0.7]],
    ];
    // (five great folds, no two alike: where the middle of each is, half its breadth, how high it stands, how far its back leans over to the one side; each turns from
    //  its steep flank over a hard shoulder and a broad back to a side that falls away into a black throat)
    const FOLDS: readonly (readonly [number, number, number, number])[] = look.folds, C: [number, number][] = [[0, 0.3]];
    for (const [m, w, h, q] of FOLDS) for (const [x, o] of [[-0.98, -1], [-0.66, 0.45], [-0.26, 1.15], [0.24, 1.0], [0.64, 0.05], [0.94, -1]] as const) C.push([m + w * (x + q * (1 - x * x)), o * h]);
    C.push([1, 0.2]);
    const DEEP = [0, 0.15, 0.8, 1.6, 2.2, 2.8, 3.4, 3.9, 4.2, 4.3];
    const mid = (i: number): V3 => { const g = G[i]; return [(g[1][0] + g[5][0] + g[3][0]) / 3, (g[1][1] + g[5][1]) / 2, g[3][2]]; };
    const at = (i: number, u: number, off: number): V3 => {
      const p = spline(G[i], u), q0 = spline(G[i], u - 0.02), q1 = spline(G[i], u + 0.02), t = sub(q1, q0), n = norm([t[1], -t[0], 0], norm(sub(p, mid(i))));
      return at3(p, n, off);
    };
    // (the near part of it, by her right side, throws no shadow: or no light would ever come to the gown)
    const cut = C.findIndex(([u]) => u >= 0.73), all = G.map((_g, i) => C.map(([u, o]) => at(i, u, o * DEEP[i]))), nR = all.length - 1, nC = C.length - 1;
    const quiet = (i: number): number => [-0.12, -0.08, -0.03, 0, 0, 0, 0, -0.03, -0.08][i] ?? 0;
    b.loft('cloak', velvet, all.map((r) => r.slice(0, cut + 1)), { open: true, dk: quiet });
    b.loft('cloak', velvet2, all.map((r) => r.slice(cut)), { open: true, dk: quiet });
    // (its lining, laid just inside: lit by the way each fold of it faces, whatever stands before it, a tone less toward the floor)
    {
      const face2 = (i: number, j: number): number => { const n = norm(cross(sub(all[i + 1][j + 1], all[i][j]), sub(all[i][j + 1], all[i + 1][j]))), k = -dot(n, L); return k > 0.62 ? 4 : k > 0.3 ? 3 : 2; };
      const inner = b.stuff({ ramp: silk, takes: 0.7, whole: 6, glows: true, paint: (u, v, tn) => { const i = Math.min(nR - 1, Math.floor(u * nR)), j = Math.min(nC - 1, Math.floor(v * nC)); return Math.max(1, face2(i, j) - (i > nR - 4 ? 1 : 0)) - tn; } });
      b.loft('inside', inner, G.map((_g, i) => C.map(([u, o]) => at(i, clamp(u, 0.012, 0.95), o * DEEP[i] - (u > 0.88 ? 1.8 : 0.5)))), { open: true });
    }
    // (IT IS PINNED BY ONE LONG BONE across her breast, an end of it through each edge of the cloak: thin in the shaft, two knuckles at either end)
    {
      const y0 = ny, z = zn - 4.4, Q = [-7.8, -5.4, -2.7, 0, 2.7, 5.4, 7.8].map((y, i) => ({ p: [5.8 + 1.1 * (1 - (y / 7.8) ** 2), y0 + y, z + [0.1, -0.2, -0.5, -0.6, -0.5, -0.2, 0.1][i]] as V3, x: [2.0, 1.65, 1.55, 1.5, 1.55, 1.65, 2.0][i], y: [2.0, 1.6, 1.5, 1.45, 1.5, 1.6, 2.0][i] }));
      b.loft('pin', pale, along(Q, [0, 0, 1], 6, 30), { cap: [true, true] });
      for (const S of [1, -1]) for (const q of [1, -1]) b.ball('pin', pale, [5.8, y0 + S * (8.8 + (q > 0 ? 0 : 0.4)), z + 0.2 + q * 2.05], [1.9, 0, 0], [0, 1.95, 0], [0, 0, 1.75], 4, 7);
    }
    // (her right hand on its edge)
    const e0 = at(4, 0.99, 0.6), e1 = at(3, 0.99, 0.6);
    grip(b, 'handR', skin, lerp3(e0, e1, 0.05), norm(sub(e1, e0)), sub(s.elbowR, e0), 1.2, 0.95);
  }
  return b;
}

export interface NaDrawn { px: Px; st: Stage; drawn: Drawn7 }
/** Her stage, turned to one of her eight sides. */
export function naStage(side: string): Stage {
  const { ax, ay } = NA_CANVAS, st = turnedStage(stage('front', ax, ay, NA_CANVAS), NA_SPIN[side]), K = NA_SCALE;
  return { ...st, at: (p) => { const [x, y] = st.at(p); return [ax + (x - ax) * K, ay + (y - ay) * K]; }, near: (p) => st.near(p) * K, seen: (v) => mul(st.seen(v) as V3, K) };
}
/** Where the light comes from and what is to the right of the picture, in her own space, seen from this side (as art/anew_solid.ts has it). */
export function lightOf(st: Stage): [V3, V3] {
  const [x0, y0] = st.at([0, 0, 0]), rx = norm([st.at([1, 0, 0])[0] - x0, st.at([0, 1, 0])[0] - x0, 0]), tw = norm([st.at([1, 0, 0])[1] - y0, st.at([0, 1, 0])[1] - y0, 0]), l = norm([-0.6, 0.42, 0.68]);
  return [norm(add(mul(rx, l[0]), add(mul(tw, l[1]), [0, 0, l[2]]))), rx];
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
  toward: [-5, -4, [
    'hhhhhhhhhhh',
    'hhh55544hhh',
    'hh5555443hh',
    'hkk55544kkh',
    'h5kkk5kkk2h',
    'h5kkk5kkk2h',
    'h4kck5kck2h',
    'h444452332h',
    '.444452332.',
    '.344452322.',
    '..3443222..',
    '..34ppp22..',
    '...44q32...',
    '...34432...',
    '....222....',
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
  frontL: [-6, -3, [
    'hhhhhh.....',
    '555544h....',
    '.kk55kk....',
    '.5k5k54....',
    '.kk56kkk.33',
    '.kc56kck333',
    '.5556444332',
    '.5565443332',
    '.4565443322',
    '.5555443322',
    '.5ppp44332.',
    '.54q443322.',
    '..5544332..',
    '...44322...',
  ]],
  sideL: [-7, -4, [
    '...hhhhhh',
    '..6555hhh',
    '..65554hh',
    '..kkk544h',
    '..5655443',
    '..kkk5443',
    '.5ck55443',
    '565555443',
    '555555433',
    '445554332',
    '.pp554322',
    '..q544321',
    '.5554321.',
    '..44321..',
  ]],
};
const FACE_ON = /^(face|nose|cap|neck|hair|lock.*)$/;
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
/** THE COLD FLAME, DRAWN, as her face is: `3` to `6` its light. It is seen where nothing but the black of the crown's hollow is. */
const FLAME: readonly string[] = ['....3..', '...33..', '...43..', '..344..', '..3543.', '.34554.', '.345543', '3455543', '3456543', '.356543', '.34554.', '..3443.'];
function drawFlame(d: Drawn7, st: Stage, s: Skeleton, look: Look): void {
  const from = dot(s.face[0], st.eye), W0 = d.px.w, within = from < -0.2 ? look.glow : look.within, [mx, my] = st.at(at3(at3(s.head, s.face[0], look.lamp[0] - 3), s.face[2], look.lamp[1] + look.flame * 0.5));
  d.stuff.forEach((v, k) => {
    if (v < 0 || d.names[d.piece[k]] !== 'silk') return;
    const r = Math.hypot((k % W0) - mx, (Math.floor(k / W0) - my) * 0.9), i = within.findIndex((q) => r < q);
    if (i >= 0) d.px.d.set([...FIRE[within.length - 1 - i], 255], k * 4);
  });
  if (look.flame <= 0 || from < -0.2) return; // (from behind only its light is seen, between the ribs)
  const p = at3(at3(s.head, s.face[0], look.lamp[0]), s.face[2], look.lamp[1]), [x0, y0] = st.at(p).map(Math.floor), z = st.near(p), W = d.px.w;
  FLAME.forEach((row, y) => [...row].forEach((c, x) => {
    const k = (y0 - FLAME.length + 1 + y) * W + x0 - 3 + x, n = d.names[d.piece[k]] ?? '';
    if (c === '.' || (d.stuff[k] >= 0 && n !== 'silk' && n !== 'cap' && d.z[k] > z - 1)) return;
    d.px.d.set([...FIRE[Number(c)], 255], k * 4);
    d.stuff[k] = Math.max(0, d.stuff[k]);
  }));
}
/** No ground is seen through a pinhole in her, nor, low by the floor, through a crevice under three dots wide between her hem, the lining and the haft: it is dark in there. */
function closeHem(d: Drawn7, st: Stage, look: Look): void {
  const W = d.px.w, H = d.px.h, low = st.at([0, 0, 17])[1], dark = ramp7(...look.inks.velvet)[0], bare = (k: number): boolean => d.px.d[k * 4 + 3] === 0, free = (x: number, y: number): boolean => x < 0 || y < 0 || x >= W || y >= H || bare(y * W + x);
  /** The ground a brush of `n` by `n` dots reaches from the picture's corner. */
  const reach = (n: number): Uint8Array => {
    const seen = new Uint8Array(W * H), out = new Uint8Array(W * H), go: [number, number][] = [[0, 0]], fits = (x: number, y: number): boolean => { for (let q = 0; q < n * n; q++) if (!free(x + (q % n), y + Math.floor(q / n))) return false; return true; };
    seen[0] = 1;
    while (go.length) {
      const [x, y] = go.pop() as [number, number];
      for (let q = 0; q < n * n; q++) { const X = x + (q % n), Y = y + Math.floor(q / n); if (X < W && Y < H) out[Y * W + X] = 1; }
      for (const [X, Y] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) if (X >= 0 && Y >= 0 && X < W && Y < H && !seen[Y * W + X] && fits(X, Y)) { seen[Y * W + X] = 1; go.push([X, Y]); }
    }
    return out;
  };
  const wide = reach(3), any = reach(1), hole = new Uint8Array(W * H);
  for (let k = 0; k < W * H; k++) if (bare(k) && !wide[k] && k / W > low) hole[k] = 1;
  // (a pinhole: ground shut in on all sides, four dots of it or fewer)
  for (let k0 = 0; k0 < W * H; k0++) if (bare(k0) && !any[k0] && !hole[k0]) {
    const own = [k0], on = new Set(own);
    for (let i = 0; i < own.length && own.length < 6; i++) for (const q of [own[i] - 1, own[i] + 1, own[i] - W, own[i] + W]) if (bare(q) && !on.has(q)) { on.add(q); own.push(q); }
    if (own.length <= 4) for (const k of own) hole[k] = 1;
  }
  for (let k = 0; k < W * H; k++) if (hole[k]) { d.px.d.set([...dark, 255], k * 4); d.stuff[k] = 0; }
}
export function paintNa(s: Skeleton, side: string, look: Look = LOOK, rim: string | null = WU_RIM): NaDrawn {
  const { w, h } = NA_CANVAS, st = naStage(side), b = solidNa(s, look, ...lightOf(st)), front = ['pin', 'bust', 'neck', 'inside'].map((n) => b.named(n));
  // (from behind an end of the pin, a bit of her neck, her shoulder or the lining would peep out like a crumb)
  if (dot(s.face[0], st.eye) < -0.2) b.tris.splice(0, b.tris.length, ...b.tris.filter((t) => !front.includes(t.g)));
  const drawn = paint7(b, st, [], w, h, null);
  closeHem(drawn, st, look);
  drawFlame(drawn, st, s, look);
  drawFace(drawn, st, s, side, look);
  if (rim) edge(drawn.px, rim);
  return { px: drawn.px, st, drawn };
}
export { len };
