// THE NECROMANCER, DESIGNED NEW (letter D): A QUEEN IN THE RIBS OF A GREAT DEAD BEAST. Its spine runs down her back, from over her head to the small of it. Its first
// two ribs, broad as blades, rise from there behind her shoulders and close over her like a pointed arch; between them hangs a hood of black velvet: a cowl of bone
// with darkness in it. In that darkness stands her pale face, framed in black hair, under a plain circlet of bone, lit from below by one cyan flame. The next pair of
// ribs lies round her shoulders and holds her cloak, so that headdress, collar and cloak are one: wide at the head, narrow at the waist, wide again at the floor.
// Painted as the bosses are: a solid of flat pieces under one light (art/anew_solid.ts). She stands; she has no moves yet.
// HOW SHE WILL MOVE: the cowl is hard and goes with her chest, her head turns free in it; the cloak hangs from the second pair of ribs by rows (`CLOTH`), so that a
// cloth like the Assassin's can be hung there; its two front edges are free: they fly open when she strikes, and the lining is seen.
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

const TALL = buildOf(67, 1.27, { shoulders: 0.86, chest: 0.8, depth: 0.84, waist: 0.56, hips: 0.8, legs: 1.04, arms: 0.98, trunk: 1.0, limbs: 0.62, pad: 1.2 });
/** Her body: tall and narrow, a long neck, a small head. */
export const ND_BODY: Build = { ...TALL, neck: TALL.neck * 1.66 };
const TALLER = 1.045;
export const ND_CANVAS = { w: 240, h: 200, ax: 100, ay: 164 };
/** Her sides, by the way she is turned from the first (as every hero's: art/warrior_up.ts WU_SPIN). */
export const ND_SPIN = { front: 0, back: 90, toward: -45, side: 45, frontL: -90, sideL: -135, backL: 180, away: 135 } as const;
export type NdSide = keyof typeof ND_SPIN;
export const ND_RIM = '#22d0e0';

/** HER BONES as she stands: very upright, her chin a little up; her left hand round the scythe at her breast, her right before her with the flame over it. */
export const REST: Bones = { ...standing(ND_BODY), px: 0.4, pitch: -1, bend: -2, faceTurn: 0, faceUp: 3, lhIn: 2, lhx: 12, lhy: 13.5, lhz: 52, rhIn: 2, rhx: 11.5, rhy: -6, rhz: 47.5, le: 6, re: 4, wAz: 0, wEl: 90, wRoll: 0 } as Bones;

// --- WHAT SHE IS MADE OF: seven tones each, darkest first ---------------------------------------------------------------------------------------
/** Old clean bone: ivory in the light, violet where it turns away. */
const BONE = ramp7('#1a1130', '#3a2b52', '#665476', '#9a8682', '#cbb896', '#eee2c4', '#fffaee');
/** The cloak: black velvet; the light lies on it hard, along the backs of its folds. */
const VELVET = ramp7('#05030e', '#0e0922', '#1f143a', '#38285e', '#66548f', '#b6a7dc', '#f1ebff');
/** Its lining: cloth of gold that has lain in the grave and gone green. */
const LINING = ramp7('#0a0c1c', '#1a2230', '#33402a', '#5e662a', '#a49a3a', '#e0d272', '#fbf6c8');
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
export interface Look { lining?: readonly RGB[]; gown?: readonly RGB[]; velvet?: readonly RGB[]; noScythe?: boolean; noFlame?: boolean; noFace?: boolean }

// --- THE RIBS AND THE CLOAK ------------------------------------------------------------------------------------------------------------------------------------
/** A RIB, the left one of a pair, along its middle from the spine on: x, y, z, how broad it is there, how proud its ridge is before and behind. `heart`: what it bends
 * round; `lean`: how far its outer edge lies back; `lies`: it lies on her and does not stand. */
interface Rib { name: string; line: readonly (readonly [number, number, number, number, number, number])[]; heart: V3; lean: number; lies?: boolean }
/** The first pair: broad as blades, they rise behind her shoulders and close over her head: the rim of the cowl. */
const MOON: Rib = { name: 'moon', heart: [-3, 0, 75], lean: 0.5, line: [[-11.6, 2.2, 51.6, 4.8, 1.6, 2.0], [-11.4, 6.8, 55.6, 7.2, 2.6, 3.0], [-9.8, 10.3, 61.8, 9.0, 3.8, 4.0], [-7.4, 11.8, 69.4, 9.6, 4.2, 4.4], [-4.4, 11.2, 77.4, 9.0, 4.0, 4.2], [-0.6, 8.6, 84.4, 7.6, 3.4, 3.6], [3.8, 5.0, 90.2, 5.8, 2.8, 2.8], [7.2, 2.2, 93.6, 4.2, 2.0, 2.0]] };
/** The second lies round her shoulders and holds the cloak. */
const MANTLE: Rib = { name: 'mantle', heart: [-3, 0, 49], lean: 0, lies: true, line: [[-9.8, 2.4, 52.6, 4.4, 1.2, 1], [-8.2, 6.2, 54.4, 5.2, 1.6, 1], [-4.8, 9.2, 55.4, 5.8, 2.4, 1], [-0.2, 9.8, 54.2, 5.6, 2.4, 1], [3.6, 7.6, 51.4, 5, 2.2, 1], [5.6, 4.2, 48.2, 3.6, 1.6, 1]] };
/** A place along a rib: 0 at the spine, 1 its end. */
function ribAt(r: Rib, S: number, u: number): { p: V3; broad: number; fore: number; aft: number } {
  const n = r.line.length - 1, q = Math.max(0, Math.min(1, u)) * n, i = Math.min(n - 1, Math.floor(q)), k = q - i, g = (j: number, a: number): number => { const v = r.line[Math.max(0, Math.min(n, j))][a]; return a === 1 ? v * S : v; };
  const c = (a: number): number => 0.5 * (2 * g(i, a) + (g(i + 1, a) - g(i - 1, a)) * k + (2 * g(i - 1, a) - 5 * g(i, a) + 4 * g(i + 1, a) - g(i + 2, a)) * k * k + (3 * g(i, a) - g(i - 1, a) - 3 * g(i + 1, a) + g(i + 2, a)) * k * k * k);
  return { p: [c(0), c(1), c(2)], broad: c(3), fore: c(4), aft: c(5) };
}
/** The hood that hangs between the first pair, dark within: how deep it is behind them, from their foot to their ends. */
const DEEP: readonly number[] = [1.6, 3.4, 5.8, 7.8, 8.8, 8.6, 7.2, 4.8, 2.6];
/** A point of it: `u` along the first pair, `k` from 1 (the left rib) by 0 (its back) to -1 (the right one). */
const hoodOf = (r: Rib, deep: readonly number[]) => (u: number, k: number, out = 0): V3 => {
  const { p } = ribAt(r, 1, u), a = (1 - k) * Math.PI * 0.5, q = Math.max(0, Math.min(1, (u - 0.12) / 0.87)) * (deep.length - 1), i = Math.min(deep.length - 2, Math.floor(q));
  return [p[0] - 0.6 - (Math.max(0.6, mixn(deep[i], deep[i + 1], q - i) + out)) * Math.sin(a), Math.cos(a) * (p[1] + out * 0.6), p[2]];
};
/** The bones of the spine on the hood (along the first pair), and those below it, to the small of her back: x, z, how large. */
const BACKS: readonly number[] = [0.79, 0.69, 0.59, 0.495, 0.4, 0.3, 0.2];
const SPINE: readonly (readonly [number, number, number])[] = [[-12.0, 51.4, 1.04], [-12.0, 45.8, 1.0], [-11.6, 40.4, 0.92], [-11.2, 35.2, 0.8]];
/** ONE ROW of the cloak: `top`, its middle (down her back); `foot`: how far forward and how high its two ends are; `e`: how far each end is from her middle line;
 * `th`: how far round from the middle the ends lie (degrees). */
interface Row { top: readonly [number, number]; foot: readonly [number, number]; e: number; th: number }
const R = (tx: number, tz: number, fx: number, fz: number, e: number, th = 114): Row => ({ top: [tx, tz], foot: [fx, fz], e, th });
/** A point of a row: `k` from -1 (her right end) by 0 (its middle) to 1 (her left end); `out`: so much further off. */
function rowAt(q: Row, k: number, out = 0): V3 {
  const [tx, tz] = q.top, [fx, fz] = q.foot, T = Math.hypot(tx - fx, tz - fz) || 1e-6, d: V3 = [(tx - fx) / T, 0, (tz - fz) / T];
  const c1 = Math.cos(q.th * D), s1 = Math.sin(q.th * D), r = T / (1 - c1), w = q.e / s1, a = k * q.th * D, c = Math.cos(a), s = Math.sin(a);
  return add(at3([tx - d[0] * r, 0, tz - d[2] * r], d, (r + out) * c), [0, (w + out) * s, 0]);
}
/** The cloak's rows, from under the second pair to the hem; how deep its folds are there. */
export const CLOTH: readonly { row: Row; deep: number }[] = [
  { row: R(-9.2, 54, -3.4, 52.8, 8.8, 100), deep: 0 }, { row: R(-10, 47.6, -3.6, 45.4, 9.0, 98), deep: 0.7 }, { row: R(-9.4, 39, -2.6, 35.6, 8.4, 106), deep: 1.3 }, { row: R(-10.6, 29.6, -0.8, 26.6, 9.4, 113), deep: 2.1 },
  { row: R(-14, 19.6, 1.8, 17.4, 11.4, 119), deep: 3.0 }, { row: R(-19, 9.4, 6, 8.2, 13.4, 130), deep: 4.0 }, { row: R(-26, 0.8, 10.2, 0.8, 15.6, 139), deep: 5.0 },
];
/** The folds round her, her left edge first: how wide each is, how proud. */
const FOLDS = [[1, 0.8], [1.15, 1.05], [1.2, 1.15], [1.15, 1.05], [1, 0.8]] as const;

/** A bone of the spine at `p`: a proud body with a ridge down it, its lower end broader and standing out over the next. `t`: the way of the spine there (down her
 * back), `o`: out. */
function vertebra(b: Solid7, m: number, n: number, p: V3, t: V3, o: V3, big: number, half: number): void {
  const Y: V3 = [0, 1, 0], sec = (d: number, w: number, h: number, r: number): V3[] => { const c = at3(p, t, d); return [at3(c, Y, w, o, -1), at3(c, Y, w * 0.94, o, h * 0.5), at3(c, Y, r, o, h), at3(c, Y, -r, o, h), at3(c, Y, -w * 0.94, o, h * 0.5), at3(c, Y, -w, o, -1)]; };
  b.loft(`vert${n}`, m, [sec(-half, 2.4 * big, 2.0 * big, 0.8 * big), sec(half * 0.45, 3.5 * big, 4.0 * big, 1.0 * big), sec(half, 3.0 * big, 5.2 * big, 0.9 * big)], { cap: [true, true] });
}

/** A fist closed round a shaft at `g` along `ax`, the hand come to it from `from`; `r`: the shaft's half. */
function fist(b: Solid7, name: string, m: number, g: V3, ax: V3, from: V3, r: number, big: number): void {
  const o = sq(from, ax), t = cross(ax, o), P = (deg: number, k: number, h: number): V3 => at3(g, o, Math.cos(deg * D) * k, t, Math.sin(deg * D) * k, ax, h);
  const pal = (deg: number, wd: number): V3[] => [P(deg, r + 0.1, -wd), P(deg, r + 0.1, wd), P(deg, r + 2.0 * big, wd * 0.9), P(deg, r + 2.0 * big, -wd * 0.9)];
  b.loft(`${name}palm`, m, [pal(-60, 2.0 * big), pal(0, 2.7 * big), pal(60, 2.7 * big)], { cap: [true, true] });
  for (let i = 0; i < 4; i++) {
    const h = (i - 1.5) * 1.42 * big, last = [206, 224, 218, 198][i], pts = [50, 104, 154, last].map((deg, j) => P(deg, r + [1.7, 1.5, 1.2, 0.9][j] * big ** 0.6, h));
    b.loft(`${name}f${i}`, m, along(pts.map((p, j) => ({ p, x: 0.92 - j * 0.08, y: 0.92 - j * 0.08 })), ax, 4, 45), { cap: [true, true], dk: () => (i % 2 ? -0.2 : 0.05) });
  }
  b.loft(`${name}th`, m, along([P(-50, r + 1.6 * big, 1.2 * big), P(-106, r + 1.4, 2.5 * big), P(-158, r + 1.0, 2.8 * big)].map((p, j) => ({ p, x: 1.2 - j * 0.2, y: 1.2 - j * 0.2 })), ax, 4, 45), { cap: [true, true] });
}
/** An open hand: from the wrist `w` along `d`, its back toward `n`. */
function palm(b: Solid7, name: string, m: number, w: V3, d: V3, n: V3, side: number, curl: number, big: number): void {
  const a = norm(cross(n, d)), pal = (h: number, wd: number, th: number): V3[] => [[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([u, v]) => at3(w, d, h * big, a, u * wd * big, n, v * th * big));
  b.loft(`${name}palm`, m, [pal(-0.8, 1.2, 0.9), pal(2.2, 2.2, 1.0), pal(4.4, 2.3, 0.8)], { cap: [true, true] });
  const finger = (nm: string, base: V3, dir: V3, L: number, bend: number, dk = 0): void => {
    const ax = norm(cross(n, dir)), pts: V3[] = [base];
    let p = base, v = dir;
    for (const f of [0.5, 0.5]) { v = turn(v, ax, bend); p = at3(p, v, L * f); pts.push(p); }
    b.loft(nm, m, along(pts.map((q, i) => ({ p: q, x: 0.95 - i * 0.16, y: 0.95 - i * 0.16 })), n, 4, 45), { cap: [true, true], dk: () => dk });
  };
  for (let i = 0; i < 4; i++) { const k = (i - 1.5) / 1.5; finger(`${name}f${i}`, at3(w, d, 4.2 * big, a, k * 1.75 * big), norm(at3(d, a, k * 0.34)), [4.6, 5.4, 5.2, 4.2][i] * big, mixn(4, 50, curl), i % 2 ? -0.16 : 0.04); }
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
  b.loft('blade', m.steel, strip(0.52, 0.3, 1.1, 1.7), { cap: [true, true], dk: () => 0.05 });
  b.loft('blade', m.dark, strip(0.3, 0.0, 0.8, 1.35), { cap: [true, true] });
  b.loft('blade', m.steel, strip(0.0, -0.36, 1.35, 0.55), { cap: [true, true] });
  b.loft('edge', m.edge, strip(-0.36, -0.52, 0.55, 0.05), { cap: [true, true] });
  // (what holds it: an iron socket over the haft's end, its tang driven through)
  b.block('socket', m.iron, at3(P(0.965), fw, 0.2), mul(fw, 3.0), mul(sd, 2.6), mul(up, 4.6), 0.02);
  return { at: (z) => P((z - foot[2]) / Math.max(1, head[2] - foot[2])), ax: up };
}

/** HER as a solid, where her flame stands, and her face. */
export function solidOf(o: Look = {}): { b: Solid7; flame: V3; face: { c: V3; f: V3; l: V3; u: V3; r: V3 } } {
  const b = new Solid7(), s = solve(ND_BODY, REST), B = ND_BODY;
  b.sun = 0.54;
  const bone = b.stuff({ ramp: BONE, gain: 1.6, lift: 0.0, steps: [2, 2, 2, 3, 4, 5, 5], least: 1, edge: true, seam: 1.2, whole: 7, takes: 0.55 });
  const blades = b.stuff({ ramp: BONE, gain: 1.7, lift: 0.02, steps: [2, 2, 2, 4, 4, 5, 6], least: 1, edge: true, seam: 1.2, whole: 14, takes: 0.55 });
  const black = { ramp: o.velvet ?? VELVET, gain: 1.55, lift: -0.13, steps: [0, 0, 1, 2, 3, 5, 6], whole: 8, takes: 0.6 } as const, velvet = b.stuff(black);
  const N5 = FOLDS.length * 5, folds = b.stuff({ ...black, paint: (u, v, t) => {
    if (t < 3) return 0;
    const q = v * N5, k = Math.abs(q - Math.floor(q / 5) * 5 - 2.5), w = 1.15 * Math.max(0, (u - 0.36) / 0.64);
    return k > w ? 3 - t : k < w * 0.5 ? Math.max(t, 5) - t : 5 - t;
  } });
  const lining = b.stuff({ ramp: o.lining ?? LINING, gain: 1.4, lift: 0.13, steps: [1, 1, 2, 3, 3, 4, 4], least: 1, whole: 8, takes: 0.4 });
  const gown = b.stuff({ ramp: o.gown ?? GOWN, gain: 1.5, lift: -0.02, steps: [0, 1, 1, 2, 3, 4, 5], whole: 8, takes: 0.55, paint: (u, v, t) => {
    if (t < 3) return 0;
    const w = 0.03 * Math.sin(Math.PI * 0.5 * Math.max(0, Math.min(1, (u - 0.42) / 0.3))) * (u > 0.8 ? Math.max(0, 1 - (u - 0.8) / 0.17) : 1), k = Math.abs(v - 0.842);
    return (k < w ? 5 : k < 0.036 * Math.min(1, Math.max(0, (u - 0.4) / 0.3)) ? 4 : Math.min(t, 3)) - t;
  } });
  const sleeve = b.stuff({ ramp: o.gown ?? GOWN, gain: 1.4, lift: -0.06, steps: [0, 0, 1, 1, 2, 3, 3], whole: 5, takes: 0.6 });
  const dusk = b.stuff({ ramp: VELVET, gain: 0.6, lift: -0.1, steps: [0, 0, 1, 1, 1, 2, 2], whole: 10, takes: 0.5 });
  const skin = b.stuff({ ramp: SKIN, gain: 1.3, lift: 0.12, steps: [2, 2, 2, 3, 4, 5, 5], least: 1, whole: 2, takes: 0.4 });
  const throat = b.stuff({ ramp: SKIN, gain: 1.0, lift: 0.22, steps: [2, 2, 2, 3, 3, 4, 4], least: 2, whole: 5, takes: 0.45 });
  const circlet = b.stuff({ ramp: BONE, gain: 0.7, lift: 0.3, steps: [3, 3, 3, 4, 5, 5, 6], takes: 0 });
  const face = b.stuff({ ramp: SKIN, gain: 0.9, lift: 0.27, steps: [3, 3, 3, 3, 4, 5, 5], least: 3, whole: 3, takes: 0.2 });
  const hair = b.stuff({ ramp: HAIR, gain: 1.5, lift: -0.12, steps: [0, 0, 0, 1, 2, 4, 5], whole: 5, takes: 0.4 });
  const steel = b.stuff({ ramp: STEEL, gain: 1.7, lift: 0.08, steps: [1, 2, 2, 3, 4, 5, 6], whole: 5, takes: 0.4 });
  const dark = b.stuff({ ramp: STEEL, gain: 1.6, lift: -0.12, steps: [1, 1, 1, 2, 3, 4, 5], whole: 6, takes: 0.4 });
  const iron = b.stuff({ ramp: STEEL, gain: 1.4, lift: -0.12, steps: [1, 1, 2, 2, 3, 4, 5], whole: 3, takes: 0.4 });
  const blue = b.stuff({ ramp: CYAN, gain: 0.8, lift: 0.18, steps: [3, 3, 3, 4, 4, 5, 5], takes: 0, bold: 1.3 });
  const wood = b.stuff({ ramp: WOOD, gain: 1.4, lift: 0.1, steps: [1, 2, 2, 4, 4, 5, 5], whole: 14, takes: 0.7 });

  // --- THE CLOAK: from her shoulders to the floor, in five great folds; its two front edges turned back, so that the lining is seen
  {
    const all = FOLDS.reduce((t, f) => t + f[0], 0), cols: { k: number; h: number }[] = [];
    let u = 0;
    for (const [w, proud] of FOLDS) { for (const [t, h] of [[0, -1], [0.2, 0.42], [0.42, 1], [0.62, 0.94], [0.84, 0.26]] as const) cols.push({ k: 1 - 2 * ((u + t * w) / all), h: h < 0 ? h : h * proud }); u += w; }
    cols.push({ k: -1, h: -1 });
    cols[0].h = cols[cols.length - 1].h = 0.2;
    const last = CLOTH.length - 1, P = (i: number, k: number, h: number): V3 => { const { row, deep } = CLOTH[i], p = rowAt(row, k, deep * h); return [p[0], p[1], Math.max(0.5, p[2] + (i === last && h < 0 ? 0.8 : 0))]; };
    b.loft('inner', lining, CLOTH.map((_, i) => cols.map((c) => { const p = P(i, c.k, c.h), q = rowAt(CLOTH[i].row, c.k, CLOTH[i].deep * c.h - 0.7); return [q[0], q[1], p[2]] as V3; })), { open: true, back: lining, dk: (_i, j) => [0.05, 0.02, -0.14, -0.1, 0.05][j % 5] });
    b.loft('cloak', folds, CLOTH.map((_, i) => cols.map((c) => P(i, c.k, c.h))), { open: true, back: lining, dk: (_i, j) => [-0.3, -0.1, 0.03, -0.14, -0.34][j % 5] });
    const proudAt = (k: number): number => { let c = 0; while (c < cols.length - 2 && cols[c + 1].k > k) c++; const e = cols[c], f = cols[c + 1]; return mixn(e.h, f.h, (e.k - k) / (e.k - f.k)); };
    for (const S of [1, -1]) b.loft(`turned${S}`, lining, CLOTH.slice(1).map((_, n): V3[] => { const i = n + 1, wide = mixn(0.03, 0.13, i / last), { row, deep } = CLOTH[i]; return [0, 0.35, 0.7, 1].map((q): V3 => { const k = 1 - wide * q, p = rowAt(row, S * k, deep * proudAt(k) + (q ? 0.8 : 0.1)); return [p[0], p[1], Math.max(0.5, p[2])]; }); }), { open: true, back: lining });
  }
  // --- THE RIBS: each a blade of bone with a ridge along both its sides, so that a light half and a dark half always meet on it; a blunt end
  for (const r of [MOON, MANTLE]) for (const S of [1, -1]) {
    const C = r.line.length + 6, rows: V3[][] = [];
    for (let i = 0; i <= C; i++) {
      const u = i / C, { p, broad, fore, aft } = ribAt(r, S, u), t = norm(sub(ribAt(r, S, u + 0.02).p, ribAt(r, S, u - 0.02).p)), away = norm(at3(norm(sub(p, r.heart)), [-1, 0, 0], r.lean));
      // (`w`: across the blade to its outer edge; `f`: the way its front looks)
      const w = r.lies ? sq([away[0] * 0.75, away[1] * 0.75, -0.75], t) : sq(away, t), f0 = cross(t, w), f = (r.lies ? dot(f0, away) + f0[2] : f0[0]) < 0 ? mul(f0, -1) : f0, h = broad / 2;
      rows.push([at3(p, w, h), at3(p, w, h * 0.42, f, fore * 0.78), at3(p, w, -h * 0.2, f, fore), at3(p, w, -h * 0.48, f, fore * 0.65), at3(p, w, -h), at3(p, w, h * (r.lies ? 0.1 : -0.06), f, -aft)]);
    }
    b.loft(`${r.name}${S}`, blades, rows, { cap: [true, true], dk: (i, j) => (j === 0 ? 0.04 : j > 3 ? (i > C * 0.62 ? -0.04 : -0.12) : r.lies ? 0 : j === 2 ? (i > C * 0.4 ? 0.42 : 0) : j === 3 ? -0.06 : 0) });
  }
  // --- THE HOOD between the first pair: velvet, and darkness within; the spine runs down its back to the small of hers
  {
    const n = 12, hood = hoodOf(MOON, DEEP);
    const sheet = (out: number): V3[][] => Array.from({ length: n + 1 }, (_, i) => Array.from({ length: 13 }, (_v, j) => hood(0.12 + (0.86 * i) / n, 1 - j / 6, out)));
    b.loft('hood', velvet, sheet(0), { open: true, back: velvet, dk: (_i, j) => (j === 3 || j === 8 ? -0.1 : -0.24) });
    b.loft('dark', dusk, sheet(-2.4), { open: true, back: dusk });
    const back = [...BACKS.map((u): readonly [number, number, number] => { const p = hood(u, 0); return [p[0], p[2], mixn(1.0, 0.62, (u - 0.2) / 0.75)]; }), ...SPINE];
    back.forEach(([x, z, big], i) => {
      const a = back[Math.max(0, i - 1)], c = back[Math.min(back.length - 1, i + 1)], t = norm([c[0] - a[0], 0, c[1] - a[1]]), far = Math.hypot(c[0] - a[0], c[1] - a[1]) / (i === 0 || i === back.length - 1 ? 1 : 2);
      vertebra(b, bone, i, [x, 0, z], t, [t[2], 0, -t[0]], big, far * 0.42);
    });
  }

  // --- HER GOWN: black satin, close to the hip, then straight to the floor; one knee a little forward under it
  const [cf, cl, cu] = s.chest;
  {
    const N = 16, F = [1, 0.3, -0.9, 0.3], row = (x: number, z: number, rx: number, ry: number, f: number, y = 0): V3[] => ring([x, y, z], [rx, 0, 0], [0, ry, 0], N, (_d, j) => 1 + f * F[j % 4]);
    b.loft('gown', gown, [
      row(-0.4, 54.4, 3.0, 6.8, 0), row(0.5, 52, 4.2, 5.7, 0), row(0.9, 50.4, 4.5, 5.1, 0), row(0.2, 47, 3.3, 4.2, 0), row(0.2, 43, 2.8, 3.5, 0), row(0.3, 37.8, 4.0, 5.2, 0), row(0.9, 30.2, 4.6, 5.5, 0.02), row(1.8, 19.6, 5.3, 6.1, 0.06), row(2.4, 8.8, 7.6, 8.8, 0.1), row(3.2, 0.6, 11.2, 13.0, 0.12),
    ], { dk: (i, j) => (j === 13 ? 0 : j === 14 || j === 12 ? -0.08 : -0.16) - (i > 7 ? 0.06 : 0) });
    // (her shoulders, and the sleeves that begin there)
    for (const S of [1, -1]) b.loft(`shoulder${S}`, sleeve, along([{ p: at3(s.neck, cl, S * 3.4, cu, -1.6), x: 1.6, y: 2.0 }, { p: at3(S > 0 ? s.shoulderL : s.shoulderR, cu, -0.9), x: 2.0, y: 2.1 }], cu, 6, 30), { cap: [true, true] });
  }
  // --- HER NECK, long, and what the low neckline leaves bare of her collarbones
  b.loft('neck', throat, [ring(at3(s.neck, cu, -7.4, cf, 3.4), mul(cf, 1.4), mul(cl, 0.7), 10), ring(at3(s.neck, cu, -5.0, cf, 2.4), mul(cf, 2.5), mul(cl, 2.5), 10), ring(at3(s.neck, cu, -2.7, cf, 1.2), mul(cf, 3.0), mul(cl, 5.0), 10), ring(at3(s.neck, cu, -1.4, cf, 0.4), mul(cf, 2.6), mul(cl, 4.6), 10), ring(at3(s.neck, cu, 0.4, cf, 0.1), mul(cf, 1.9), mul(cl, 2.0), 10), ring(at3(s.skull, s.face[2], 1.0, s.face[0], 0.1), mul(s.face[0], 1.75), mul(s.face[1], 1.7), 10)], { dk: (i) => (i > 2 ? -0.24 : 0) });

  // --- HER ARMS in close sleeves; long pale hands
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L', a = left ? s.shoulderL : s.shoulderR, e = left ? s.elbowL : s.elbowR, h = left ? s.handL : s.handR, w = at3(h, norm(sub(h, e)), left ? -2.6 : -1.2);
    b.loft(`arm${S}`, sleeve, along([{ p: at3(a, cu, -0.6), x: 2.1, y: 2.1 }, { p: lerp3(a, e, 0.5), x: 1.9, y: 1.9 }, { p: e, x: 1.8, y: 1.8 }, { p: lerp3(e, w, 0.4), x: 1.75, y: 1.75 }, { p: w, x: 1.5, y: 1.5 }], cf, 6), { cap: [true, true] });
  }
  // --- THE SCYTHE in her left hand, its foot on the floor, its point the way she looks
  if (!o.noScythe) {
    const sc = scythe(b, { wood, steel, dark, edge: blue, iron }, [12.6, 16.8, 0.2], [11, 11.8, 109], [Math.cos(18 * D), Math.sin(18 * D), 0]);
    fist(b, 'handL', skin, sc.at(52), sc.ax, sub(s.elbowL, s.handL), 1.9, 1.0);
  }
  // --- THE FLAME over her right hand
  const pd = norm([1, 0.25, 0.1]);
  palm(b, 'handR', skin, at3(s.handR, pd, -1.4), pd, norm([0.1, 0, -1]), 1, 0.9, 0.8);
  const flame: V3 = at3(s.handR, pd, 2.0, [0, 0, 1], 2.0);
  if (!o.noFlame) b.glows.push({ a: at3(flame, [0, 0, 1], 2), b: at3(flame, [0, 0, 1], 8), r: 6.6, k: 1.2 });

  // --- HER HEAD: high cheekbones, a narrow chin
  const [ff, fl, fu] = s.face, HR: V3 = [B.headR[0], B.headR[1], B.headR[2]];
  const h3 = (f: number, l: number, u: number): V3 => at3(s.head, ff, f * HR[0], fl, l * HR[1], fu, u * HR[2]);
  {
    const H: readonly [number, readonly (readonly [number, number])[]][] = [
      [0.62, [[0.86, 0], [0.8, 0.36], [0.58, 0.7], [0.1, 0.9], [-0.5, 0.7], [-0.9, 0]]], [0.28, [[1.0, 0], [0.96, 0.4], [0.74, 0.78], [0.15, 0.96], [-0.5, 0.7], [-0.9, 0]]], [0.08, [[0.9, 0], [0.82, 0.42], [0.68, 0.78], [0.15, 0.96], [-0.5, 0.7], [-0.9, 0]]],
      [-0.2, [[0.96, 0], [0.93, 0.46], [0.74, 0.9], [0.1, 0.94], [-0.5, 0.66], [-0.9, 0]]], [-0.62, [[0.96, 0], [0.88, 0.36], [0.6, 0.66], [0.0, 0.72], [-0.4, 0.5], [-0.7, 0]]], [-1.06, [[0.94, 0], [0.8, 0.24], [0.44, 0.38], [0.0, 0.38], [-0.2, 0.26], [-0.4, 0]]],
    ];
    b.loft('face', face, H.map(([u, r]) => [...r.map(([f, l]) => h3(f, l, u)), ...r.slice(1, 5).reverse().map(([f, l]) => h3(f, -l, u))]), { cap: [true, true] });
    const br = h3(0.92, 0, 0.16), tip = h3(1.36, 0, -0.26), wl = h3(0.92, 0.24, -0.34), wr = h3(0.92, -0.24, -0.34);
    b.tri('face', face, br, wl, tip, 0.05); b.tri('face', face, br, tip, wr, 0); b.tri('face', face, tip, wl, wr, -0.2);
    // her hair, black and heavy, parted over her brow; it falls behind her shoulders, and one lock before each
    const cap = (u: number, r: number, cut: number, wide = 1.06): V3[] => Array.from({ length: 13 }, (_, j) => { const a = (cut + (j * (360 - 2 * cut)) / 12) * D; return h3(Math.cos(a) * r - 0.04, Math.sin(a) * r * wide, u); });
    const fall = (f: number, r: number, wide: number, down: number): V3[] => Array.from({ length: 13 }, (_, j) => { const a = (74 + (j * 212) / 12) * D; return at3(s.neck, cf, Math.cos(a) * r + f, cl, Math.sin(a) * wide, cu, down); });
    b.loft('hair', hair, [cap(1.3, 0.3, 0), cap(1.2, 0.64, 0), cap(0.98, 0.94, 0), cap(0.7, 1.12, 0), cap(0.56, 1.16, 46), cap(0.16, 1.2, 80, 1.12), cap(-0.4, 1.24, 88, 1.2), cap(-1.0, 1.24, 92, 1.26), fall(-1, 5.4, 6, 2.4), fall(-1.6, 6, 6.2, -4.4)], { cap: [true, false] });
    for (const S of [1, -1]) b.loft(`lock${S}`, hair, along([{ p: h3(-0.1, S * 1.16, 0.2), x: 0.9, y: 0.8 }, { p: h3(-0.1, S * 1.3, -0.8), x: 1.3, y: 1.0 }, { p: at3(s.neck, cf, 1.9, cl, S * 4.9, cu, 1.2), x: 1.6, y: 1.0 }, { p: at3(s.neck, cf, 3.9, cl, S * 4.0, cu, -3.2), x: 1.3, y: 0.9 }, { p: at3(s.neck, cf, 5.0, cl, S * 2.9, cu, -7), x: 0.4, y: 0.4 }], cf, 5), { cap: [true, true] });
    // the circlet: one plain band of bone that rises to a point over her brow
    const band = (u: number, r: number, point = 0): V3[] => Array.from({ length: 11 }, (_, j) => { const a = [-76, -57, -38, -24, -11, 0, 11, 24, 38, 57, 76][j] * D; return h3(Math.cos(a) * r - 0.02, Math.sin(a) * r * 1.08, u - 0.07 * Math.cos(a) - 0.3 * (1 - Math.cos(a)) + point * [0, 0, 0, 0.12, 0.55, 1, 0.55, 0.12, 0, 0, 0][j]); });
    b.loft('circlet', circlet, [band(0.74, 1.06), band(0.76, 1.18), band(0.95, 1.16, 0.62), band(0.99, 1.02, 0.6)], { open: true, dk: () => 0.16 });
  }
  // (and all of it so much taller than it is broad)
  const high = (p: V3): V3 => [p[0], p[1], p[2] * TALLER];
  for (const t of b.tris) { t.p = [high(t.p[0]), high(t.p[1]), high(t.p[2])]; t.n = norm([t.n[0], t.n[1], t.n[2] / TALLER]); }
  for (const g of b.glows) { g.a = high(g.a); g.b = high(g.b); }
  return { b, flame: high(flame), face: { c: high(s.head), f: ff, l: fl, u: fu, r: HR } };
}

/** NO CRUMBS, NO PINHOLES: a scrap of four dots or less that stands out from all that is round it takes the colour it touches most (her face, her hands and the
 * edge of the blade are left alone); a hole that is closed all round and smaller than her hand is the shadow under her cloak. */
function tidy(dr: Drawn7): void {
  const { w, h, d } = dr.px, N = w * h, col = (k: number): number => (d[k * 4 + 3] ? (d[k * 4] << 16) | (d[k * 4 + 1] << 8) | d[k * 4 + 2] : -1), light = (c: number): number => (c >> 16) * 0.3 + ((c >> 8) & 255) * 0.59 + (c & 255) * 0.11;
  const of = (r: RegExp): Set<number> => new Set(dr.names.flatMap((n, i) => (r.test(n) ? [i] : []))), keep = of(/^(face|circlet|hand|edge|blade)/), bones = of(/^(vert|moon|mantle)/), seen = new Uint8Array(N), put: [number, number][] = [];
  for (let k0 = 0; k0 < N; k0++) {
    if (seen[k0]) continue;
    const c = col(k0), mine = [k0], round = new Map<number, number>();
    let rim = false;
    seen[k0] = 1;
    for (let q = 0; q < mine.length; q++) {
      const k = mine[q], x = k % w;
      if (x === 0 || x === w - 1 || k < w || k >= N - w) { rim = true; continue; }
      // (a line that runs aslant hangs together by its corners; a hole does not)
      [k - 1, k + 1, k - w, k + w, k - w - 1, k - w + 1, k + w - 1, k + w + 1].forEach((j, i) => { const e = col(j); if (e === c) { if (!seen[j] && (i < 4 || c >= 0)) { seen[j] = 1; mine.push(j); } } else if (i < 4) round.set(e, (round.get(e) ?? 0) + 1); });
    }
    if (c < 0) { if (!rim && mine.length <= 60) for (const k of mine) put.push([k, (VELVET[0][0] << 16) | (VELVET[0][1] << 8) | VELVET[0][2]]); continue; }
    if (mine.length > 4 || keep.has(dr.piece[k0])) continue;
    const near = [...round].filter(([e]) => e >= 0);
    if (bones.has(dr.piece[k0]) && near.reduce((t, [e, q]) => t + (light(e) > light(c) ? q : -q), 0) > 0) continue; // (the seam between two bones)
    if (near.length && near.every(([e]) => Math.abs(light(e) - light(c)) > 24)) for (const k of mine) put.push([k, near.sort((a, b) => b[1] - a[1])[0][0]]);
  }
  for (const [k, c] of put) d.set([c >> 16, (c >> 8) & 255, c & 255, 255], k * 4);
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
/** HER FACE AS IT IS DRAWN, dot by dot, on the planes of her head (three sides; from behind there is none). `eye`: which dot of it lies on the point between her
 * eyes. Skin in the light `w`, `l`, in the shade `m`, `d`, lit by the flame `t`, `T`; brow `b`, lash `k`, the light in her eyes `c`, `C`; lips `p`, `r`; `.`: as it is. */
const FACE_INKS: Readonly<Record<string, RGB>> = { w: SKIN[5], l: SKIN[4], m: SKIN[3], d: SKIN[2], t: ramp7('#c4ecee')[0], T: ramp7('#86c6d6')[0], h: HAIR[1], b: ramp7('#43335e')[0], k: ramp7('#171030')[0], c: CYAN[3], C: CYAN[4], p: ramp7('#6e2450')[0], r: ramp7('#bc8aa4')[0] };
const FACES: Partial<Record<NdSide, { eye: readonly [number, number]; rows: readonly string[] }>> = {
  toward: { eye: [4, 2], rows: [
    '.lwwllm.',
    'bbbllbbb',
    'kckwlkck',
    'wwlwmllm',
    'mwlwmlmd',
    '.mlddmd.',
    '.dlppmd.',
    '..lrmd..',
    '..lwlm..',
    '...tT...',
  ] },
  front: { eye: [6, 2], rows: [
    '....mllmd',
    '..wbbblbb',
    '.lwkckwck',
    'hwwllwwm.',
    'hlwwllww.',
    'hmlllmdm.',
    '.dmllmp..',
    '..dmlrm..',
    '...mllm..',
    '....tT...',
  ] },
  side: { eye: [4, 1], rows: [
    '........',
    '...lwl..',
    '..lbbw..',
    '.llkcw..',
    'mlllwww.',
    'mllmp...',
    'dmllr...',
    'dmmlt...',
    'dTT.....',
  ] },
};
export function paintNd(side: NdSide, o: Look = {}, rim: string | null = ND_RIM): NdPicture {
  const { w, h, ax, ay } = ND_CANVAS, st = turnedStage(stage('front', ax, ay, ND_CANVAS), ND_SPIN[side]);
  const { b, flame, face } = solidOf(o), dr = paint7(b, st, [], w, h, null), d = dr.px.d;
  tidy(dr);
  const F = o.noFace ? undefined : FACES[side];
  if (F) {
    const [ex, ey] = st.at(at3(at3(face.c, face.f, 0.95 * face.r[0]), face.u, 0.08 * face.r[2])), X = Math.floor(ex) - F.eye[0], Y = Math.floor(ey) - F.eye[1], hers = new Set(['face', 'hair', 'neck', 'lock1', 'lock-1'].map((n) => b.named(n)));
    F.rows.forEach((r, j) => [...r].forEach((c, i) => { const k = (Y + j) * w + X + i; if (FACE_INKS[c] && hers.has(dr.piece[k])) d.set([...FACE_INKS[c], 255], k * 4); }));
  }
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
