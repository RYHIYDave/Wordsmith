// THE NECROMANCER, DESIGNED NEW (letter D): A QUEEN IN A COWL OF RIBS. She wears the rib cage of a great dead beast: its spine climbs from the small of her back,
// swings up behind her and breaks forward over her brow, and from it three pairs of broad ribs close round her head and shoulders like an open hood. Between them
// hangs black cloth, sunk; before that dark stands her pale face under a plain circlet of bone, lit from below by one cyan flame. From the last pair the same
// cloth falls to the floor: headdress and cloak are one. Painted as the bosses are: a solid of flat pieces under one light (art/anew_solid.ts). She stands; she
// has no moves yet.
// HOW SHE WILL MOVE: the cowl is one hard thing and goes with her chest, her head turns free inside it; the cloak hangs from the last pair of ribs by rows
// (`CLOTH`), so that a cloth like the Assassin's can be hung there; its two front edges are free: they fly open when she strikes.
// Lengths are the heroes' (art/skeleton.ts): x the way she faces, y to her left, z up; 1 is a picture dot.
import type { Px } from '../engine/px';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import type { Drawn7, RGB } from './anew_solid';
import { edge } from './kit';
import { stage } from './skin';
import type { Stage } from './skin';
import { add, buildOf, cross, dot, len, lerp3, mul, norm, solve, standing, sub } from './skeleton';
import type { Bones, Build, V3 } from './skeleton';
import { turnedStage } from './warrior_up';

const D = Math.PI / 180;
const mixn = (a: number, b: number, k: number): number => a + (b - a) * k;
const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => {
  let p = add(c, mul(x, a));
  if (y) p = add(p, mul(y, b));
  if (z) p = add(p, mul(z, d));
  return p;
};
const sq = (a: V3, to: V3): V3 => norm(sub(a, mul(to, dot(a, to))), norm(cross(to, Math.abs(to[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])));
const turn = (v: V3, k: V3, deg: number): V3 => {
  const c = Math.cos(deg * D), s = Math.sin(deg * D);
  return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c)));
};

const TALL = buildOf(67.5, 1.26, { shoulders: 0.86, chest: 0.8, depth: 0.84, waist: 0.56, hips: 0.8, legs: 1.04, arms: 0.98, trunk: 1.0, limbs: 0.62, pad: 1.2 });
/** Her body: tall and narrow, a long neck, a small head. */
export const ND_BODY: Build = { ...TALL, neck: TALL.neck * 1.36 };
export const ND_CANVAS = { w: 240, h: 200, ax: 100, ay: 158 };
/** Her sides, by the way she is turned from the first (as every hero's: art/warrior_up.ts WU_SPIN). */
export const ND_SPIN = { front: 0, back: 90, toward: -45, side: 45, frontL: -90, sideL: -135, backL: 180, away: 135 } as const;
export type NdSide = keyof typeof ND_SPIN;
export const ND_RIM = '#22d0e0';

/** HER BONES as she stands: very upright, her chin a little up; her left hand round the scythe at her breast, her right before her with the flame over it. */
export const REST: Bones = { ...standing(ND_BODY), px: 0.4, pitch: -1, bend: -2, faceTurn: 0, faceUp: 3, lhIn: 2, lhx: 12, lhy: 13.5, lhz: 52, rhIn: 2, rhx: 11.5, rhy: -6, rhz: 47.5, le: 6, re: 4, wAz: 0, wEl: 90, wRoll: 0 } as Bones;

// --- WHAT SHE IS MADE OF: seven tones each, darkest first ---------------------------------------------------------------------------------------
/** Old clean bone: ivory in the light, violet where it turns away. */
const BONE = ramp7('#1b1230', '#3d2e52', '#6f5c74', '#a8947f', '#d9c7a0', '#f6ecd0', '#ffffff');
/** The cloak: black velvet; the light lies on it hard, along the backs of its folds. */
const VELVET = ramp7('#05030e', '#0c0820', '#1a1138', '#35275e', '#6c5a9c', '#b5a6da', '#f3eeff');
/** Its lining: cloth of gold that has lain in the grave and gone green. */
const LINING = ramp7('#0a0a1e', '#13223a', '#1f4440', '#4c7030', '#93a636', '#d6da6c', '#fafac8');
/** Her gown: black satin. */
const GOWN = ramp7('#04040e', '#0a0a1e', '#141632', '#272c58', '#4e5c90', '#a6b6de', '#ffffff');
const SKIN = ramp7('#241c48', '#4a3f74', '#857ba8', '#c0b7d0', '#e6dfe6', '#fbf7f3', '#ffffff');
const HAIR = ramp7('#04040f', '#070818', '#0c1026', '#151e40', '#24345e', '#3e5686', '#6c8ab6');
const LIP = ramp7('#1c0826', '#380e36', '#5a1644', '#7e2452', '#a03c62', '#c06478', '#e0a0a8');
/** Forged steel. */
const STEEL = ramp7('#0b0d22', '#191f3c', '#303c60', '#58698e', '#92a8c4', '#d4e4ee', '#ffffff');
/** What glows: her edge, her eyes, her flame. */
const CYAN = ramp7('#0a3c60', '#0c6a8e', '#14a2ba', '#28dcf0', '#84f4f2', '#d2fffa', '#ffffff');
const WOOD = ramp7('#0b0614', '#170d20', '#2a1a30', '#442c3e', '#694650', '#9a7068', '#d2aa94');

/** What of her can be left out or changed for a look (nothing: she as she is). */
export interface Look { lining?: readonly RGB[]; gown?: readonly RGB[]; velvet?: readonly RGB[]; noScythe?: boolean; noFlame?: boolean }

// --- THE COWL AND THE CLOAK ------------------------------------------------------------------------------------------------------------------------------------
/** ONE ROW of the great sheet, from the rim over her brow back and down to the hem: `top`, its middle (on the spine, or down her back); `foot`: how far forward and
 * how high its two ends are; `e`: how far each end is from her middle line; `th`: how far round from the middle the ends lie (degrees); `cut`: how much of the way the cloth goes. */
interface Row { top: readonly [number, number]; foot: readonly [number, number]; e: number; th: number; cut: number }
const R = (tx: number, tz: number, fx: number, fz: number, e: number, th = 114, cut = 1): Row => ({ top: [tx, tz], foot: [fx, fz], e, th, cut });
/** A point of a row: `k` from -1 (her right end) by 0 (its middle) to 1 (her left end); `out`: so much further off. */
function rowAt(q: Row, k: number, out = 0): V3 {
  const [tx, tz] = q.top, [fx, fz] = q.foot, T = Math.hypot(tx - fx, tz - fz) || 1e-6, d: V3 = [(tx - fx) / T, 0, (tz - fz) / T];
  const c1 = Math.cos(q.th * D), s1 = Math.sin(q.th * D), r = T / (1 - c1), w = q.e / s1, a = k * q.th * D, c = Math.cos(a), s = Math.sin(a);
  return add(at3([tx - d[0] * r, 0, tz - d[2] * r], d, (r + out) * c), [0, (w + out) * s, 0]);
}
/** The cowl's rows: a pair of ribs lies on every second (`BROAD`: how broad each pair is). */
export const HOOD: readonly Row[] = [
  R(6, 86.6, 5, 75, 8.2, 112, 0.8), R(0, 87.8, 3, 68.4, 10.2, 114, 0.76), R(-7, 84.8, 1.4, 63.4, 12.2, 114, 0.76), R(-12.8, 78, 0.8, 58.2, 14, 114, 0.76), R(-15.6, 69.2, 0.6, 52.6, 14.8, 114, 0.76), R(-15.6, 60, 0.4, 46.4, 14.2, 114, 0.8),
];
const BROAD = [7.2, 7.6, 7] as const;
/** The cloak's rows, from the last pair of ribs to the hem; how deep its folds are there. */
export const CLOTH: readonly { row: Row; deep: number }[] = [
  { row: HOOD[5], deep: 0 }, { row: R(-13.4, 49, -0.6, 39.6, 11, 114), deep: 0.8 }, { row: R(-12.2, 38.6, -1.6, 33, 9.8, 114), deep: 1.6 }, { row: R(-12.8, 28.6, -1.4, 25.4, 10.4, 113), deep: 2.5 },
  { row: R(-16.4, 17.6, -0.4, 15.6, 13, 111), deep: 3.4 }, { row: R(-22.6, 7.8, 0.6, 7, 16.8, 110), deep: 4.2 }, { row: R(-30, 0.8, 1.2, 0.8, 20, 108), deep: 4.8 },
];
/** The spine: the middles of its bones, from over her brow to the small of her back. */
const SPINE: readonly (readonly [number, number])[] = [[6, 88], [0.6, 89], [-4.8, 87.4], [-9.2, 84], [-12.6, 79.4], [-14.8, 74.2], [-16, 68.6], [-16.2, 63], [-15.6, 57.6], [-14.4, 52.2], [-13.2, 47.2], [-12.4, 42.6], [-12, 38.4], [-12, 34.8]];
/** The folds round her, her left edge first: how wide each is, how proud. */
const FOLDS = [[0.9, 0.8], [1.1, 1.1], [0.9, 0.9], [1.15, 1.1], [0.95, 0.95], [1.1, 1.1], [0.9, 0.8]] as const;

/** A bone of the spine at `p`: its body, and the blunt blade that stands on it. `t`: the way of the spine there (down her back), `o`: out. */
function vertebra(b: Solid7, m: number, n: number, p: V3, t: V3, o: V3, big: number): void {
  const Y: V3 = [0, 1, 0], sec = (h: number, d: number, l: number, w: number): V3[] => [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, c]) => at3(at3(p, o, h * big), t, (d + a * l) * big, Y, c * w * big));
  b.loft(`vert${n}`, m, [sec(-1.4, 0, 2.4, 3.6), sec(1.2, 0, 2.7, 4.0), sec(3.0, 0, 2.2, 2.6)], { cap: [true, true] });
  b.loft(`spin${n}`, m, [sec(2.4, 0, 2.0, 1.5), sec(6.2, 1.6, 1.5, 1.2)], { cap: [true, true] });
}

/** A fist closed round a shaft at `g` along `ax`, the hand come to it from `from`; `r`: the shaft's half. */
function fist(b: Solid7, name: string, m: number, g: V3, ax: V3, from: V3, r: number, big: number): void {
  const o = sq(from, ax), t = cross(ax, o), P = (deg: number, k: number, h: number): V3 => at3(g, o, Math.cos(deg * D) * k, t, Math.sin(deg * D) * k, ax, h);
  const pal = (deg: number, wd: number): V3[] => [P(deg, r + 0.1, -wd), P(deg, r + 0.1, wd), P(deg, r + 2.0 * big, wd * 0.9), P(deg, r + 2.0 * big, -wd * 0.9)];
  b.loft(`${name}palm`, m, [pal(-60, 2.0 * big), pal(0, 2.7 * big), pal(60, 2.7 * big)], { cap: [true, true] });
  for (let i = 0; i < 4; i++) {
    const h = (i - 1.5) * 1.42 * big, last = [206, 224, 218, 198][i], pts = [50, 104, 154, last].map((deg, j) => P(deg, r + [1.7, 1.5, 1.2, 0.9][j] * big ** 0.6, h));
    b.loft(`${name}f${i}`, m, along(pts.map((p, j) => ({ p, x: 0.92 - j * 0.08, y: 0.92 - j * 0.08 })), ax, 4, 45), { cap: [true, true], dk: () => (i % 2 ? -0.07 : 0.05) });
  }
  b.loft(`${name}th`, m, along([P(-50, r + 1.6 * big, 1.2 * big), P(-106, r + 1.4, 2.5 * big), P(-158, r + 1.0, 2.8 * big)].map((p, j) => ({ p, x: 1.2 - j * 0.2, y: 1.2 - j * 0.2 })), ax, 4, 45), { cap: [true, true] });
}
/** An open hand: from the wrist `w` along `d`, its back toward `n`. */
function palm(b: Solid7, name: string, m: number, w: V3, d: V3, n: V3, side: number, curl: number, big: number): void {
  const a = norm(cross(n, d)), pal = (h: number, wd: number, th: number): V3[] => [[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([u, v]) => at3(w, d, h * big, a, u * wd * big, n, v * th * big));
  b.loft(`${name}palm`, m, [pal(-0.8, 1.2, 0.9), pal(2.2, 2.2, 1.0), pal(4.4, 2.3, 0.8)], { cap: [true, true] });
  const finger = (nm: string, base: V3, dir: V3, L: number, bend: number): void => {
    const ax = norm(cross(n, dir)), pts: V3[] = [base];
    let p = base, v = dir;
    for (const f of [0.5, 0.5]) { v = turn(v, ax, bend); p = at3(p, v, L * f); pts.push(p); }
    b.loft(nm, m, along(pts.map((q, i) => ({ p: q, x: 0.95 - i * 0.16, y: 0.95 - i * 0.16 })), n, 4, 45), { cap: [true, true] });
  };
  for (let i = 0; i < 4; i++) { const k = (i - 1.5) / 1.5; finger(`${name}f${i}`, at3(w, d, 4.2 * big, a, k * 1.75 * big), norm(at3(d, a, k * 0.34)), [4.6, 5.4, 5.2, 4.2][i] * big, mixn(4, 40, curl)); }
  finger(`${name}th`, at3(w, d, 1.4 * big, a, side * 1.9 * big), norm(at3(mul(d, 0.6), a, side * 0.9, n, -0.4)), 4.4 * big, mixn(4, 30, curl));
}

/** THE SCYTHE, by where its foot and its head are: a bent haft of dark wood shod with iron, and the blade: a thick back, a hammered flank in two planes, the edge. */
export const BLADE = { long: 48 } as const;
function scythe(b: Solid7, m: { wood: number; steel: number; dark: number; edge: number; iron: number }, foot: V3, head: V3, way: V3): { at: (z: number) => V3; ax: V3 } {
  const up = norm(sub(head, foot)), L = len(sub(head, foot)), fw = sq(way, up), sd = cross(up, fw);
  // (bent as a real one is: forward at the hand, back above it, forward again to the blade)
  const bow = (k: number): number => 1.9 * Math.sin(k * Math.PI * 1.9 + 0.2) * (0.5 + 0.6 * k) - 0.2, P = (k: number): V3 => at3(foot, up, L * k, fw, bow(k) - bow(0));
  b.loft('haft', m.wood, along([0.03, 0.15, 0.28, 0.4, 0.52, 0.64, 0.76, 0.88, 0.97].map((k) => ({ p: P(k), x: 2.0, y: 2.0 })), fw, 6, 30), { cap: [true, true] });
  b.loft('shoe', m.iron, along([0, 0.045].map((k, i) => ({ p: P(k), x: 1.5 + i * 0.9, y: 1.5 + i * 0.9 })), fw, 6, 30), { cap: [true, true] });
  // (the blade's middle line and how broad it is there, from the haft on)
  const B = [[-2.4, 1.0, 8.6], [5, 4.0, 11.4], [14, 5.6, 12], [24, 4.4, 11], [34, 0.2, 8.6], [42, -7, 5.6], [47, -15, 2.6], [49, -21, 0.1]] as const, top = P(1), n = B.length;
  const Q = (i: number, w: number, o: number): V3 => {
    const [x, z, wd] = B[i], a = B[Math.max(0, i - 1)], c = B[Math.min(n - 1, i + 1)], g = Math.atan2(c[1] - a[1], c[0] - a[0]);
    return at3(top, fw, x - Math.sin(g) * w * wd, up, z + Math.cos(g) * w * wd - 5, sd, o * (i === n - 1 ? 0.15 : i === n - 2 ? 0.6 : 1));
  };
  const strip = (a: number, c: number, oa: number, oc: number): V3[][] => B.map((_, i) => [Q(i, a, oa), Q(i, c, oc), Q(i, c, -oc), Q(i, a, -oa)]);
  b.loft('back', m.steel, strip(0.52, 0.3, 1.1, 1.7), { cap: [true, true], dk: () => 0.05 });
  b.loft('flank', m.dark, strip(0.3, 0.0, 0.8, 1.35), { cap: [true, true] });
  b.loft('bevel', m.steel, strip(0.0, -0.36, 1.35, 0.55), { cap: [true, true] });
  b.loft('edge', m.edge, strip(-0.36, -0.52, 0.55, 0.05), { cap: [true, true] });
  // (what holds it: an iron socket over the haft's end, its tang driven through)
  b.block('socket', m.iron, at3(P(0.965), fw, 0.2), mul(fw, 3.0), mul(sd, 2.6), mul(up, 4.6), 0.02);
  return { at: (z) => P((z - foot[2]) / Math.max(1, head[2] - foot[2])), ax: up };
}

/** HER as a solid, and where her flame stands. */
export function solidOf(o: Look = {}): { b: Solid7; flame: V3 } {
  const b = new Solid7(), s = solve(ND_BODY, REST), B = ND_BODY;
  b.sun = 0.54;
  const bone = b.stuff({ ramp: BONE, gain: 1.5, lift: 0.02, edge: true, whole: 3, takes: 0.55 });
  const velvet = b.stuff({ ramp: o.velvet ?? VELVET, gain: 1.65, lift: -0.1, whole: 5, takes: 0.6 });
  const hollow = b.stuff({ ramp: o.velvet ?? VELVET, gain: 0.9, lift: -0.22, steps: [0, 0, 1, 1, 1, 2, 2], whole: 6, takes: 0.4 });
  const lining = b.stuff({ ramp: o.lining ?? LINING, gain: 1.5, lift: 0.0, steps: [1, 1, 2, 3, 4, 5, 6], least: 1, whole: 6, takes: 0.6 });
  const gown = b.stuff({ ramp: o.gown ?? GOWN, gain: 1.7, lift: -0.08, steps: [0, 1, 1, 2, 3, 5, 6], gloss: 0.93, shine: 1, whole: 5 });
  const skin = b.stuff({ ramp: SKIN, gain: 1.1, lift: 0.2, steps: [2, 2, 3, 4, 5, 5, 6], least: 2, whole: 3, takes: 0.5 });
  const throat = b.stuff({ ramp: SKIN, gain: 0.9, lift: -0.02, steps: [2, 2, 2, 3, 4, 4, 5], least: 2, whole: 3, takes: 0.5 });
  const face = b.stuff({ ramp: SKIN, gain: 0.9, lift: 0.27, steps: [3, 3, 3, 3, 4, 5, 5], least: 3, whole: 3, takes: 0.25 });
  const hair = b.stuff({ ramp: HAIR, gain: 1.4, lift: -0.02, steps: [0, 0, 0, 1, 1, 2, 3], whole: 4, takes: 0.3 });
  const steel = b.stuff({ ramp: STEEL, gain: 1.7, lift: 0.08, steps: [1, 1, 2, 3, 4, 5, 6], whole: 5, takes: 0.4 });
  const dark = b.stuff({ ramp: STEEL, gain: 1.6, lift: -0.12, steps: [1, 1, 1, 2, 3, 4, 5], whole: 6, takes: 0.4 });
  const iron = b.stuff({ ramp: STEEL, gain: 1.4, lift: -0.12, steps: [1, 1, 2, 2, 3, 4, 5], whole: 3, takes: 0.4 });
  const blue = b.stuff({ ramp: CYAN, gain: 0.8, lift: 0.18, steps: [3, 3, 3, 4, 4, 5, 5], takes: 0, bold: 1.3 });
  const wood = b.stuff({ ramp: WOOD, gain: 1.5, lift: 0.02, steps: [1, 1, 2, 3, 4, 5, 5], whole: 5, takes: 0.7 });

  // --- THE HOLLOW: black cloth under the ribs, sunk between them
  {
    const N = 25, at = (q: Row, j: number, out: number): V3 => rowAt(q, (1 - (j / (N - 1)) * 2) * q.cut, out);
    b.loft('hollow', hollow, HOOD.map((q, i) => Array.from({ length: N }, (_, j) => at(q, j, i % 2 ? -2.8 : -4.8))), { open: true, back: hollow });
  }
  // --- THE CLOAK: from the last pair of ribs to the floor, in seven great folds; its two front edges turned back, so that the lining is seen
  {
    const all = FOLDS.reduce((t, f) => t + f[0], 0), cols: { k: number; h: number }[] = [];
    let u = 0;
    for (const [w, proud] of FOLDS) { for (const [t, h] of [[0, -1], [0.2, 0.62], [0.5, 1], [0.8, 0.62]] as const) cols.push({ k: 1 - 2 * ((u + t * w) / all), h: h < 0 ? h : h * proud }); u += w; }
    cols.push({ k: -1, h: -1 });
    cols[0].h = cols[cols.length - 1].h = 0.2;
    const P = (i: number, k: number, h: number): V3 => { const { row, deep } = CLOTH[i], p = rowAt(row, k * row.cut, deep * h); return [p[0], p[1], Math.max(0.5, p[2] + (i === CLOTH.length - 1 && h < 0 ? 0.8 : 0))]; };
    b.loft('cloak', velvet, CLOTH.map((_, i) => cols.map((c) => P(i, c.k, c.h))), { open: true, back: lining });
    for (const S of [1, -1]) {
      b.loft(`turned${S}`, lining, CLOTH.map((_, i): V3[] => { const wide = mixn(0.05, 0.15, i / (CLOTH.length - 1)); return [P(i, S, 0.2), P(i, S * (1 - wide * 0.6), 0.9), P(i, S * (1 - wide), 1.25)]; }), { open: true, back: lining });
    }
  }
  // --- THE RIBS: a neck at the spine, broad at the turn, thinner on their way, and a blunt end; a ridge along each parts a light side from a dark one
  BROAD.forEach((broad, n) => {
    for (const S of [1, -1]) {
      const q = HOOD[n * 2 + 1], C = 12, rows: V3[][] = [];
      for (let i = 0; i <= C; i++) {
        const k = 0.05 + (i / C) * 0.95, p = rowAt(q, S * k), out = norm(sub(rowAt(q, S * k, 1), p)), t = norm(sub(rowAt(q, S * (k + 0.02)), rowAt(q, S * (k - 0.02)))), w = mul(cross(t, out), S);
        const wd = broad * [0.6, 0.8, 1.0, 1.1, 1.08, 1.02, 0.96, 0.92, 0.88, 0.86, 0.9, 0.98, 0.66][i], hi = [1.4, 2.4, 3.2, 3.4, 3.2, 3, 2.8, 2.6, 2.4, 2.3, 2.3, 2.3, 1.2][i], f = (a: number, h: number): V3 => at3(p, w, a * wd * 0.5, out, h);
        rows.push([f(-1, 0.1), f(-0.72, hi * 0.8), f(0.05, hi), f(0.78, hi * 0.66), f(1, 0), f(0, -1.4)]);
      }
      b.loft(`rib${n}${S}`, bone, rows, { cap: [true, true] });
    }
  });
  // --- THE SPINE over it all, bone after bone
  SPINE.forEach(([x, z], n) => {
    const a = SPINE[Math.max(0, n - 1)], c = SPINE[Math.min(SPINE.length - 1, n + 1)], t = norm([c[0] - a[0], 0, c[1] - a[1]]);
    vertebra(b, bone, n, [x, 0, z], t, [t[2], 0, -t[0]], n < 2 ? 0.84 + n * 0.08 : n > 9 ? 0.96 - 0.12 * (n - 9) : 0.96);
  });

  // --- HER GOWN: black satin, close to the hip, then straight to the floor; one knee a little forward under it
  const [cf, cl, cu] = s.chest;
  {
    const N = 16, F = [1, 0.3, -0.9, 0.3], row = (x: number, z: number, rx: number, ry: number, f: number, y = 0): V3[] => ring([x, y, z], [rx, 0, 0], [0, ry, 0], N, (_d, j) => 1 + f * F[j % 4]);
    b.loft('gown', gown, [
      row(-0.4, 55, 3.0, 6.9, 0), row(0.5, 52.2, 4.3, 5.8, 0), row(0.9, 50, 4.5, 5.1, 0), row(0.2, 46.6, 3.3, 4.2, 0), row(0.2, 42.6, 2.8, 3.5, 0), row(0.3, 37.4, 4.0, 5.2, 0), row(0.9, 30, 4.6, 5.5, 0.02), row(1.9, 19.4, 5.0, 5.7, 0.07), row(2.5, 8.8, 6.8, 7.4, 0.13), row(3.2, 0.6, 9.4, 9.8, 0.17),
    ]);
    // (her shoulders, and the sleeves that begin there)
    for (const S of [1, -1]) b.loft(`shoulder${S}`, gown, along([{ p: at3(s.neck, cl, S * 3.4, cu, -1.6), x: 1.6, y: 2.0 }, { p: at3(S > 0 ? s.shoulderL : s.shoulderR, cu, -0.9), x: 2.0, y: 2.1 }], cu, 6, 30), { cap: [true, true] });
  }
  // --- HER NECK, long, and what the low neckline leaves bare of her collarbones
  b.loft('neck', throat, [ring(at3(s.neck, cu, -2.4, cf, 0.9), mul(cf, 2.9), mul(cl, 5.6), 10), ring(at3(s.neck, cu, -0.9, cf, 0.3), mul(cf, 2.5), mul(cl, 3.6), 10), ring(at3(s.neck, cu, 1.2, cf, 0.1), mul(cf, 1.95), mul(cl, 2.0), 10), ring(at3(s.skull, s.face[2], 1.2, s.face[0], 0.2), mul(s.face[0], 1.9), mul(s.face[1], 1.85), 10)]);

  // --- HER ARMS in close sleeves; long pale hands
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L', a = left ? s.shoulderL : s.shoulderR, e = left ? s.elbowL : s.elbowR, h = left ? s.handL : s.handR, w = at3(h, norm(sub(h, e)), left ? -2.6 : -1.2);
    b.loft(`arm${S}`, gown, along([{ p: at3(a, cu, -0.6), x: 2.1, y: 2.1 }, { p: lerp3(a, e, 0.5), x: 1.9, y: 1.9 }, { p: e, x: 1.8, y: 1.8 }, { p: lerp3(e, w, 0.4), x: 1.75, y: 1.75 }, { p: w, x: 1.5, y: 1.5 }], cf, 6), { cap: [true, true] });
  }
  // --- THE SCYTHE in her left hand, its foot on the floor, its point the way she looks
  if (!o.noScythe) {
    const sc = scythe(b, { wood, steel, dark, edge: blue, iron }, [11.6, 14.4, 0.2], [11.6, 13.6, 109], [1, 0, 0]);
    fist(b, 'handL', skin, sc.at(52), sc.ax, sub(s.elbowL, s.handL), 1.9, 1.0);
  }
  // --- THE FLAME over her right hand
  const pd = norm([1, 0.25, 0.1]);
  palm(b, 'handR', skin, at3(s.handR, pd, -1.4), pd, norm([0.1, 0, -1]), 1, 0.55, 0.92);
  const flame: V3 = at3(s.handR, pd, 2.0, [0, 0, 1], 2.0);
  if (!o.noFlame) b.glows.push({ a: at3(flame, [0, 0, 1], 2), b: at3(flame, [0, 0, 1], 8), r: 6.6, k: 1.2 });

  // --- HER HEAD
  const [ff, fl, fu] = s.face, HR: V3 = [B.headR[0], B.headR[1], B.headR[2]];
  const h3 = (f: number, l: number, u: number): V3 => at3(s.head, ff, f * HR[0], fl, l * HR[1], fu, u * HR[2]);
  {
    const H: readonly [number, readonly (readonly [number, number])[]][] = [
      [0.62, [[0.86, 0], [0.8, 0.36], [0.58, 0.7], [0.1, 0.9], [-0.5, 0.7], [-0.9, 0]]], [0.28, [[1.0, 0], [0.96, 0.4], [0.74, 0.78], [0.15, 0.96], [-0.5, 0.7], [-0.9, 0]]], [0.08, [[0.9, 0], [0.82, 0.42], [0.68, 0.78], [0.15, 0.96], [-0.5, 0.7], [-0.9, 0]]],
      [-0.2, [[0.96, 0], [0.93, 0.44], [0.72, 0.82], [0.1, 0.88], [-0.5, 0.66], [-0.9, 0]]], [-0.6, [[0.95, 0], [0.86, 0.32], [0.56, 0.56], [0.0, 0.66], [-0.4, 0.5], [-0.7, 0]]], [-1.02, [[0.92, 0], [0.78, 0.22], [0.42, 0.34], [0.0, 0.36], [-0.2, 0.26], [-0.4, 0]]],
    ];
    b.loft('face', face, H.map(([u, r]) => [...r.map(([f, l]) => h3(f, l, u)), ...r.slice(1, 5).reverse().map(([f, l]) => h3(f, -l, u))]), { cap: [true, true] });
    const br = h3(0.92, 0, 0.16), tip = h3(1.26, 0, -0.28), wl = h3(0.92, 0.24, -0.34), wr = h3(0.92, -0.24, -0.34);
    b.tri('face', face, br, wl, tip, 0.05); b.tri('face', face, br, tip, wr, 0); b.tri('face', face, tip, wl, wr, -0.2);
    // her hair, black, drawn back from her brow into the dark of the cowl; a lock of it down before each shoulder
    const cap = (u: number, r: number, cut: number, wide = 1.06): V3[] => Array.from({ length: 13 }, (_, j) => { const a = (cut + (j * (360 - 2 * cut)) / 12) * D; return h3(Math.cos(a) * r - 0.04, Math.sin(a) * r * wide, u); });
    b.loft('hair', hair, [cap(1.1, 0.42, 0), cap(0.98, 0.84, 0), cap(0.66, 1.1, 0), cap(0.5, 1.14, 34), cap(0.16, 1.18, 62, 1.1), cap(-0.4, 1.2, 74, 1.14), cap(-1.0, 1.18, 82, 1.16)], { cap: [true, false] });
    for (const S of [1, -1]) b.loft(`lock${S}`, hair, along([{ p: h3(0.24, S * 1.1, 0.2), x: 0.9, y: 0.7 }, { p: h3(0.1, S * 1.24, -0.8), x: 1.3, y: 0.9 }, { p: at3(s.neck, cf, 1.9, cl, S * 4.9, cu, 1.2), x: 1.5, y: 1.0 }, { p: at3(s.neck, cf, 4.4, cl, S * 4.8, cu, -4.4), x: 1.4, y: 0.9 }, { p: at3(s.neck, cf, 5.4, cl, S * 4.2, cu, -10), x: 0.4, y: 0.4 }], cf, 5), { cap: [true, true] });
    // the circlet: one plain band of bone
    const band = (u: number, r: number): V3[] => Array.from({ length: 12 }, (_, j) => { const a = j * 30 * D; return h3(Math.cos(a) * r - 0.02, Math.sin(a) * r * 1.06, u + 0.05 * Math.cos(a)); });
    b.loft('circlet', bone, [band(0.44, 1.06), band(0.46, 1.17), band(0.82, 1.15), band(0.84, 1.0)], { dk: () => 0.1 });
  }
  void LIP;
  return { b, flame };
}

export interface NdPicture { px: Px; ax: number; ay: number; dr: Drawn7; b: Solid7; st: Stage }
const FLAME_AT = '.123456';
/** The flame as it is drawn, whichever side it is seen from (its own dots: `1` its outer edge to `6` its white heart). */
const FLAME: readonly string[] = [
  '....2....',
  '....3....',
  '...23....',
  '...34..2.',
  '..2452.3.',
  '..35532..',
  '.2456532.',
  '.3566643.',
  '.3566653.',
  '..45664..',
  '...343...',
];
export function paintNd(side: NdSide, o: Look = {}, rim: string | null = ND_RIM): NdPicture {
  const { w, h, ax, ay } = ND_CANVAS, st = turnedStage(stage('front', ax, ay, ND_CANVAS), ND_SPIN[side]);
  const { b, flame } = solidOf(o), dr = paint7(b, st, [], w, h, null), d = dr.px.d;
  if (!o.noFlame) {
    const [fx, fy] = st.at(flame), z = st.near(flame) + 2, X = Math.round(fx) - 4, Y = Math.round(fy) - FLAME.length + 1;
    FLAME.forEach((r, j) => [...r].forEach((c, i) => {
      const t = FLAME_AT.indexOf(c), k = (Y + j) * w + X + i;
      if (t < 1 || dr.z[k] > z) return;
      d.set([...CYAN[t], 255], k * 4);
    }));
  }
  if (rim) edge(dr.px, rim);
  return { px: dr.px, ax, ay, dr, b, st };
}
