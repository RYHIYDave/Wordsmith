// THE NECROMANCER, DESIGNED NEW (letter D): A QUEEN IN A COWL OF RIBS. She wears the rib cage of a great dead beast: its spine climbs from the small of her
// back, swings up behind her and breaks forward over her brow, and three pairs of broad ribs close from it round her head and shoulders like an open hood. Under
// the ribs is black cloth, sunk between them, and before that dark stands her pale face. From the last pair the same cloth falls to the floor as her cloak:
// headdress and cloak are one. Painted as the bosses are: a solid of flat pieces under one light (art/anew_solid.ts). She stands; she has no moves yet.
// HOW SHE WILL MOVE: the cowl is one hard thing on her back and shoulders and goes with her chest; the cloak hangs from its last rib by rows (`CLOTH`), so that
// a cloth like the Assassin's can be hung there; the two front edges are free: they fly open when she strikes.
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
const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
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

const TALL = buildOf(69, 1.24, { shoulders: 0.86, chest: 0.8, depth: 0.84, waist: 0.56, hips: 0.8, legs: 1.04, arms: 0.98, trunk: 1.0, limbs: 0.62, pad: 1.2 });
/** Her body: tall and narrow, a long neck, a small head. */
export const ND_BODY: Build = { ...TALL, neck: TALL.neck * 1.36 };
export const ND_CANVAS = { w: 240, h: 200, ax: 100, ay: 158 };
/** Her sides, by the way she is turned from the first (as every hero's: art/warrior_up.ts WU_SPIN). */
export const ND_SPIN = { front: 0, back: 90, toward: -45, side: 45, frontL: -90, sideL: -135, backL: 180, away: 135 } as const;
export type NdSide = keyof typeof ND_SPIN;
export const ND_RIM = '#22d0e0';

/** HER BONES as she stands: very upright, her chin a little up; her left hand round the scythe at her breast, her right before her with the flame over it. */
export const REST: Bones = { ...standing(ND_BODY), px: 0.4, pitch: -1, bend: -2, faceTurn: 0, faceUp: 3, lhIn: 2, lhx: 12, lhy: 13.5, lhz: 53, rhIn: 2, rhx: 11.5, rhy: -6, rhz: 48.5, le: 6, re: 4, wAz: 0, wEl: 90, wRoll: 0 } as Bones;

// --- WHAT SHE IS MADE OF: seven tones each, darkest first ---------------------------------------------------------------------------------------
/** Old clean bone: ivory in the light, violet where it turns away. */
const BONE = ramp7('#110a22', '#33274c', '#62527a', '#907f8e', '#bfae98', '#e4d8bc', '#fdf8ea');
/** The cloak: black velvet; the light lies on it only along the backs of its folds. */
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
export interface Look { cowl?: string; lining?: readonly RGB[]; gown?: readonly RGB[]; velvet?: readonly RGB[]; noScythe?: boolean; noFlame?: boolean }

// --- THE COWL ---------------------------------------------------------------------------------------------------------------------------------------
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
/** The hood's rows (a rib lies on every second), how broad each pair is, and the spine: the middles of its bones, from over her brow to the small of her back. */
export interface Cowl { hood: readonly Row[]; broad: readonly number[]; spine: readonly (readonly [number, number])[]; bones: number; big: number; waist?: readonly Row[]; plates?: boolean }
const HOOD: readonly Row[] = [
  R(6.4, 84, 3.4, 75, 8, 112, 0.8), R(0, 86.4, 1.2, 69.4, 10.2, 114, 0.76), R(-7.6, 84.8, -0.4, 65, 12, 114, 0.76), R(-13, 79, -1.4, 60.4, 13.6, 114, 0.76), R(-15.6, 70.6, -2, 55.4, 14.2, 114, 0.76), R(-15.4, 61.4, -2.4, 49.6, 13.4, 114, 0.8),
];
/** The cloak's rows, from under the last pair to the hem; how deep its folds are there. */
export const CLOTH: readonly { row: Row; deep: number }[] = [
  { row: HOOD[5], deep: 0 }, { row: R(-13.2, 50.4, -2, 41.4, 11, 114), deep: 0.9 }, { row: R(-12.4, 39.6, -1.6, 33.4, 10.6, 114), deep: 1.8 }, { row: R(-15, 27, -0.6, 23, 13, 112), deep: 3.0 }, { row: R(-20.6, 12.4, 0.6, 11, 16.8, 110), deep: 4.2 }, { row: R(-30, 0.8, 1.4, 0.8, 20.4, 108), deep: 5.2 },
];
export const COWLS: Record<string, Cowl> = {
  now: { hood: HOOD, broad: [6.4, 7, 6.6], bones: 10, big: 1, spine: [[6.6, 84.2], [0.2, 86.6], [-6.4, 85.4], [-11.6, 81], [-14.6, 74.8], [-15.6, 68], [-15.4, 61.2], [-14.4, 54.8], [-13.4, 48.8], [-12.9, 43.4]] },
  // the ribs lie flatter and come further forward; her face stands in the gap between the first pair and the second
  hoops: { hood: [R(8, 83, 9, 79, 6.5, 116, 0.8), R(-1, 87, 5.4, 75.6, 9.4, 122, 0.72), R(-8.6, 84, 3, 67, 12, 118, 0.72), R(-13.6, 76, 4.6, 59.4, 13.6, 122, 0.74), R(-15.4, 66.4, 2.6, 52.4, 13.8, 118, 0.78), R(-14.8, 57, 3.6, 45.4, 13, 122, 0.8)], broad: [5.6, 6, 5.8], bones: 13, big: 0.8, spine: [[7.6, 83.6], [1.4, 87], [-5, 86.6], [-10.6, 82.4], [-14, 76], [-15.6, 68.6], [-15.4, 61], [-14.4, 53.8], [-13.4, 47], [-12.9, 41.4]] },
  // taller, drawn up to an arch, the ribs narrower than the dark between them
  arch: { hood: [R(5.6, 86.6, 3.4, 77, 7, 112, 0.8), R(0.4, 89.4, 1.6, 71, 9, 114, 0.76), R(-7, 87.4, 0, 65.4, 11, 114, 0.76), R(-12.6, 80.6, -1, 60, 12.6, 114, 0.76), R(-15, 71, -1.4, 54.4, 13.2, 114, 0.76), R(-14.8, 60.6, -1.6, 48, 12.8, 114, 0.8)], broad: [5.2, 5.6, 5.4], bones: 14, big: 0.74, spine: [[6.4, 86.6], [0.6, 89.6], [-5.6, 88.4], [-10.8, 84], [-14, 77.4], [-15.4, 70], [-15.2, 62], [-14.2, 54.4], [-13.2, 47.4], [-12.8, 41.4]] },
  // a long narrow shell from over her brow to her waist
  long4: { hood: [R(5, 86.4, 3, 77, 6.4, 112, 0.8), R(0, 88.6, 1.6, 71.6, 8.4, 114, 0.76), R(-6.6, 86.4, 0.4, 66, 9.8, 114, 0.76), R(-11.6, 80, -0.6, 61, 10.8, 114, 0.76), R(-13.6, 72.6, -1.2, 56, 11.2, 114, 0.76), R(-14, 65, -1.6, 51, 11.2, 114, 0.76), R(-13.4, 57.4, -1.8, 46, 10.6, 114, 0.78), R(-12.4, 50, -2, 40.6, 9.6, 114, 0.8)], broad: [4.8, 5.2, 5.2, 4.8], bones: 14, big: 0.72, spine: [[5.6, 86.4], [0.2, 88.8], [-5.6, 87.4], [-10.4, 82.8], [-13, 76], [-14, 68.6], [-13.8, 61], [-13, 53.6], [-12, 46.6], [-11.4, 40]],
    waist: [R(-11, 42, -2, 35.6, 8.8, 114), R(-11.4, 32, -1.6, 28, 9.2, 114), R(-14, 21, -0.6, 18.6, 11.4, 112), R(-19.4, 9.6, 0.4, 8.6, 15.2, 110), R(-29, 0.8, 1.2, 0.8, 19.4, 108)] },
  long3: { hood: [R(5, 86.4, 3, 77, 6.4, 112, 0.8), R(-0.6, 88.6, 1.4, 70.6, 8.8, 114, 0.76), R(-8.4, 85, 0, 63.6, 10.8, 114, 0.76), R(-13, 76.8, -1, 57, 11.8, 114, 0.76), R(-14, 66.4, -1.6, 50.4, 11.6, 114, 0.76), R(-13, 55.6, -2, 43.6, 10.4, 114, 0.8)], broad: [6, 6.4, 6], bones: 14, big: 0.72, spine: [[5.6, 86.4], [0.2, 88.8], [-5.6, 87.4], [-10.4, 82.8], [-13, 76], [-14, 68.6], [-13.8, 61], [-13, 53.6], [-12, 46.6], [-11.4, 40]],
    waist: [R(-11.4, 44, -2, 37, 9.2, 114), R(-11.4, 33, -1.6, 29, 9.2, 114), R(-14, 21, -0.6, 18.6, 11.4, 112), R(-19.4, 9.6, 0.4, 8.6, 15.2, 110), R(-29, 0.8, 1.2, 0.8, 19.4, 108)] },
  // the ribs lie nearly level: a snake's hood
  level: { hood: [R(3, 87, 3.6, 80, 6.6, 108, 0.8), R(-4, 88.4, 2.8, 75.6, 9.2, 116, 0.74), R(-9.4, 82.4, 1.6, 70.4, 11, 114, 0.74), R(-12, 75, 1.8, 64.4, 12.4, 116, 0.74), R(-13, 67.6, 1, 59, 12.7, 114, 0.74), R(-13, 60.4, 1.4, 52.8, 12.6, 116, 0.74), R(-12.6, 53.6, 0, 47.8, 11.4, 114, 0.76), R(-12, 47.2, 0.2, 41.4, 10.4, 116, 0.8)], broad: [5.2, 5.4, 5.4, 5], bones: 10, big: 0.94, spine: [[4.4, 87], [-1, 88.8], [-6.4, 87], [-10.2, 81.6], [-12.4, 74.6], [-13.4, 67], [-13.2, 59.4], [-12.6, 52], [-11.8, 45], [-11.2, 38.4]],
    waist: [R(-11, 41, -2, 35.6, 8.8, 114), R(-11.4, 32, -1.6, 28, 9.2, 114), R(-14, 21, -0.6, 18.6, 11.4, 112), R(-19.4, 9.6, 0.4, 8.6, 15.2, 110), R(-29, 0.8, 1.2, 0.8, 19.4, 108)] },
  // two pairs, very broad: an arch over her head, a mantle on her shoulders, a notch at the neck between them
  two: { hood: [R(4, 86, 3.4, 78, 7, 110, 0.84), R(-3, 88.4, 2.4, 71, 9.4, 116, 0.8), R(-10, 80, -1.4, 64, 9, 114, 0.8), R(-12.6, 63.6, 0.6, 50.4, 13.4, 116, 0.84)], broad: [8.6, 9.2], bones: 9, big: 1, spine: [[4.8, 86.4], [-1, 88.8], [-6.4, 87], [-10.2, 81.6], [-12.4, 74.6], [-13.4, 67], [-13.2, 59.4], [-12.6, 52], [-11.8, 45], [-11.2, 38.4]],
    waist: [R(-11, 41, -2, 35.6, 8.8, 114), R(-11.4, 32, -1.6, 28, 9.2, 114), R(-14, 21, -0.6, 18.6, 11.4, 112), R(-19.4, 9.6, 0.4, 8.6, 15.2, 110), R(-29, 0.8, 1.2, 0.8, 19.4, 108)] },
  // the same, and a short pair at the waist
  twothree: { hood: [R(4, 86, 3.4, 78, 7, 110, 0.84), R(-3, 88.4, 2.4, 71, 9.4, 116, 0.8), R(-9.6, 80.6, -1.4, 65, 9, 114, 0.8), R(-13, 66, 0.6, 53.4, 13.4, 116, 0.8), R(-12.8, 57, -1.6, 47.6, 10.4, 114, 0.84), R(-12, 49.6, -1, 42.4, 10.4, 116, 0.84)], broad: [8, 8.4, 6], bones: 10, big: 0.94, spine: [[4.8, 86.4], [-1, 88.8], [-6.4, 87], [-10.2, 81.6], [-12.4, 74.6], [-13.4, 67], [-13.2, 59.4], [-12.6, 52], [-11.8, 45], [-11.2, 38.4]],
    waist: [R(-11, 41, -2, 35.6, 8.8, 114), R(-11.4, 32, -1.6, 28, 9.2, 114), R(-14, 21, -0.6, 18.6, 11.4, 112), R(-19.4, 9.6, 0.4, 8.6, 15.2, 110), R(-29, 0.8, 1.2, 0.8, 19.4, 108)] },
  // two shoulder blades of a giant beast
  blades: { hood: [R(-7, 66, -2, 58, 8, 114, 0.9), R(-10, 60, -2, 52, 10, 114, 0.9), R(-11, 54, -2, 46, 10, 114, 0.9), R(-11.4, 49, -2, 42, 9.4, 114, 0.9)], broad: [0, 0], bones: 7, big: 1, spine: [[-9.6, 72], [-11.4, 66], [-12.2, 59.4], [-12.2, 52], [-11.8, 45], [-11.2, 38.4]], plates: true,
    waist: [R(-11, 41, -2, 35.6, 8.8, 114), R(-11.4, 32, -1.6, 28, 9.2, 114), R(-14, 21, -0.6, 18.6, 11.4, 112), R(-19.4, 9.6, 0.4, 8.6, 15.2, 110), R(-29, 0.8, 1.2, 0.8, 19.4, 108)] },
  // four pairs
  four: { hood: [R(5.6, 86.6, 3.4, 78, 7, 112, 0.8), R(1.4, 89, 2, 73.4, 8.6, 114, 0.76), R(-4.8, 88.4, 1, 69, 10.2, 114, 0.76), R(-9.8, 84.8, 0, 65, 11.6, 114, 0.76), R(-13, 78.4, -0.6, 60.6, 12.6, 114, 0.76), R(-14.8, 71.4, -1, 56.4, 13.2, 114, 0.76), R(-15, 64, -1, 51.6, 13.2, 114, 0.78), R(-14.4, 56.6, -1, 46.6, 12.4, 114, 0.8)], broad: [4.6, 5, 5, 4.8], bones: 14, big: 0.74, spine: [[6.4, 86.6], [0.6, 89.6], [-5.6, 88.4], [-10.8, 84], [-14, 77.4], [-15.4, 70], [-15.2, 62], [-14.2, 54.4], [-13.2, 47.4], [-12.8, 41.4]] },
};
/** The spine as its line goes: so far along it (0 its end over her brow, 1 the small of her back), and the way it goes there. */
function onSpine(line: Cowl['spine'], u: number): { p: V3; t: V3 } {
  const n = line.length, at = (x: number): V3 => {
    const q = clamp(x, 0, 1) * (n - 1), i = Math.min(n - 2, Math.floor(q)), k = q - i, g = (j: number): readonly [number, number] => line[Math.max(0, Math.min(n - 1, j))];
    const c = (a: number): number => 0.5 * (2 * g(i)[a] + (g(i + 1)[a] - g(i - 1)[a]) * k + (2 * g(i - 1)[a] - 5 * g(i)[a] + 4 * g(i + 1)[a] - g(i + 2)[a]) * k * k + (3 * g(i)[a] - g(i - 1)[a] - 3 * g(i + 1)[a] + g(i + 2)[a]) * k * k * k);
    return [c(0), 0, c(1)];
  };
  return { p: at(u), t: norm(sub(at(u + 0.01), at(u - 0.01))) };
}
/** The folds round her, her left edge first: how wide each is, how proud. */
const FOLDS = [[0.9, 0.8], [1.1, 1.1], [0.85, 0.85], [1.2, 1.15], [0.95, 0.9], [1.1, 1.1], [0.9, 0.8]] as const;

/** A bone of the spine at `p`: a plate with a ridge, its lower end standing out over the next. `t`: the way of the spine there (down her back), `o`: out. */
function vertebra(b: Solid7, m: number, n: number, p: V3, t: V3, o: V3, big: number, half: number): void {
  const Y: V3 = [0, 1, 0], sec = (d: number, w: number, h: number, r: number): V3[] => [at3(at3(p, t, d), Y, w, o, -1.2), at3(at3(p, t, d), Y, w * 0.92, o, h * 0.55), at3(at3(p, t, d), Y, r * 0.5, o, h), at3(at3(p, t, d), Y, -r * 0.5, o, h), at3(at3(p, t, d), Y, -w * 0.92, o, h * 0.55), at3(at3(p, t, d), Y, -w, o, -1.2)];
  b.loft(`vert${n}`, m, [sec(-half, 2.6 * big, 2.4 * big, 1.4), sec(half * 0.5, 3.5 * big, 4.0 * big, 1.7), sec(half * 0.98, 3.0 * big, 4.7 * big, 1.5)], { cap: [true, true] });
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
export function solidOf(o: Look = {}): { b: Solid7; flame: V3; eyes: V3 } {
  const b = new Solid7(), s = solve(ND_BODY, REST), B = ND_BODY;
  b.sun = 0.54;
  const cowl = COWLS[o.cowl ?? 'level'], cloth = CLOTH.map((c, i) => (i ? { row: cowl.waist?.[i - 1] ?? c.row, deep: c.deep } : { row: cowl.hood[cowl.hood.length - 1], deep: 0 }));
  const bone = b.stuff({ ramp: BONE, gain: 1.7, lift: -0.05, steps: [2, 2, 2, 3, 4, 5, 6], least: 1, seam: 0.9, whole: 5, takes: 0.55 });
  const velvet = b.stuff({ ramp: o.velvet ?? VELVET, gain: 1.7, lift: -0.2, steps: [0, 0, 1, 2, 3, 4, 5], whole: 6, takes: 0.6 });
  const lining = b.stuff({ ramp: o.lining ?? LINING, gain: 1.5, lift: 0.0, steps: [1, 1, 2, 3, 4, 5, 6], least: 1, whole: 6, takes: 0.6 });
  const hollow = b.stuff({ ramp: o.velvet ?? VELVET, gain: 0.8, lift: -0.24, steps: [0, 0, 0, 1, 1, 1, 2], whole: 8, takes: 0.5 });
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
  const ink = b.stuff({ ramp: HAIR, takes: 0 }), glow = b.stuff({ ramp: CYAN, takes: 0 }), lips = b.stuff({ ramp: LIP, takes: 0 }), mark = b.stuff({ ramp: SKIN, takes: 0 });

  // --- THE HOLLOW: black cloth under the ribs, sunk between them
  {
    const N = 25, at = (q: Row, j: number, out: number): V3 => rowAt(q, (1 - (j / (N - 1)) * 2) * q.cut, out);
    b.loft('hollow', hollow, cowl.hood.map((q, i) => Array.from({ length: N }, (_, j) => at(q, j, i % 2 ? -2.6 : -4.8))), { open: true, back: hollow });
  }
  // --- THE CLOAK: from the last pair of ribs to the floor, in seven great folds; its two front edges turned back, so that the lining is seen
  {
    const all = FOLDS.reduce((t, f) => t + f[0], 0), cols: { k: number; h: number }[] = [];
    let u = 0;
    for (const [w, proud] of FOLDS) { for (const [t, h] of [[0, -1], [0.2, 0.62], [0.5, 1], [0.8, 0.62]] as const) cols.push({ k: 1 - 2 * ((u + t * w) / all), h: h < 0 ? h : h * proud }); u += w; }
    cols.push({ k: -1, h: -1 });
    cols[0].h = cols[cols.length - 1].h = 0.2;
    const P = (i: number, k: number, h: number): V3 => { const { row, deep } = cloth[i], p = rowAt(row, k * row.cut, deep * h); return [p[0], p[1], Math.max(0.5, p[2] + (i === CLOTH.length - 1 && h < 0 ? 0.8 : 0))]; };
    const sheet = CLOTH.map((_, i) => cols.map((c) => P(i, c.k, c.h)));
    b.loft('cloak', velvet, sheet, { open: true, back: lining });
    for (const S of [1, -1]) {
      const turned = CLOTH.map((_, i): V3[] => {
        const n = CLOTH.length - 1, wide = mixn(0.05, 0.15, i / n), e = P(i, S, 0.2), a = P(i, S * (1 - wide * 0.6), 0.9), c = P(i, S * (1 - wide), 1.25);
        return [e, a, c];
      });
      b.loft(`turned${S}`, lining, turned, { open: true, back: lining });
    }
  }
  // --- THE RIBS: a neck at the spine, broad at the turn, thinner on their way, and a blunt end; a ridge along each parts a light side from a dark one
  if (cowl.plates) for (const S of [1, -1]) {
    // (a blade: narrow where it sits on her shoulder, widening upward like a fan, hollow toward her head; a ridge on its outer side from the top to the joint)
    const J: V3 = [-3, S * 8.6, 52], I: V3 = [-9.4, S * 1.6, 91], O: V3 = [4.6, S * 14.6, 82], out = norm([-0.62, S * 0.78, 0.1]), rows: V3[][] = [], C = 6;
    for (let i = 0; i <= C; i++) {
      const u = i / C, q: V3[] = [];
      for (let j = 0; j <= 6; j++) {
        const v = j / 6, top = at3(lerp3(I, O, v), out, 2.4 * Math.sin(v * Math.PI)), p0 = lerp3(at3(J, norm(sub(O, I)), (v - 0.5) * 6), [top[0], top[1], top[2] + 3.4 * Math.sin(v * Math.PI)], u ** 0.92);
        q.push(at3(p0, out, 3.6 * Math.sin(u * Math.PI) * 0.9 + 1.2 * Math.sin(v * Math.PI) + (j === 3 ? 2.6 * Math.sin(Math.min(1, u * 1.2) * Math.PI) ** 0.7 : 0)));
      }
      rows.push(q);
    }
    b.loft(`blade${S}`, bone, rows, { open: true, back: bone });
    b.loft(`rim${S}`, bone, along(rows[C].map((p) => ({ p, x: 1.7, y: 1.9 })), out, 5), { cap: [true, true] });
    b.loft(`rimo${S}`, bone, along(rows.map((r) => ({ p: r[6], x: 1.5, y: 1.4 })), out, 5), { cap: [true, true] });
    b.ball(`joint${S}`, bone, J, [3.4, 0, 0], [0, 3.6, 0], [0, 0, 3.4], 4, 7);
  }
  cowl.broad.forEach((broad, n) => {
    if (broad) for (const S of [1, -1]) {
      const q = cowl.hood[n * 2 + 1], C = 12, rows: V3[][] = [];
      for (let i = 0; i <= C; i++) {
        const k = 0.05 + (i / C) * 0.95, p = rowAt(q, S * k), out = norm(sub(rowAt(q, S * k, 1), p)), t = norm(sub(rowAt(q, S * (k + 0.02)), rowAt(q, S * (k - 0.02)))), w = mul(cross(t, out), S);
        const wd = broad * [0.62, 0.8, 0.98, 1.08, 1.06, 1.0, 0.95, 0.92, 0.9, 0.88, 0.92, 1.0, 0.6][i], hi = [1.4, 2.2, 2.9, 3.2, 3.1, 3, 2.9, 2.8, 2.7, 2.6, 2.6, 2.5, 1.0][i], f = (a: number, h: number): V3 => at3(p, w, a * wd * 0.5, out, h);
        rows.push([f(-1, -0.5), f(-0.82, hi * 0.86), f(0.16, hi), f(1, -0.1), f(0, -1.5)]);
      }
      b.loft(`rib${n}${S}`, bone, rows, { cap: [true, true] });
    }
  });
  // --- THE SPINE over it all, bone after bone
  for (let n = 0; n < cowl.bones; n++) {
    const u = (n + 0.5) / cowl.bones, { p, t } = onSpine(cowl.spine, u), half = len(sub(onSpine(cowl.spine, (n + 1) / cowl.bones).p, onSpine(cowl.spine, n / cowl.bones).p)) / 2;
    vertebra(b, bone, n, p, t, [t[2], 0, -t[0]], cowl.big * (u > 0.72 ? 1 - (u - 0.72) * 1.3 : 1), half);
  }

  // --- HER GOWN: black satin, close to the hip, then straight to the floor; one knee a little forward under it
  const [cf, cl, cu] = s.chest;
  {
    const N = 16, F = [1, 0.3, -0.9, 0.3], row = (x: number, z: number, rx: number, ry: number, f: number, y = 0): V3[] => ring([x, y, z], [rx, 0, 0], [0, ry, 0], N, (_d, j) => 1 + f * F[j % 4]);
    b.loft('gown', gown, [
      row(-0.4, 56.2, 3.0, 7.0, 0), row(0.5, 53.4, 4.3, 5.9, 0), row(0.9, 51.2, 4.5, 5.2, 0), row(0.2, 47.6, 3.3, 4.2, 0), row(0.2, 43.6, 2.8, 3.5, 0), row(0.3, 38.4, 4.0, 5.2, 0), row(0.9, 31, 4.6, 5.5, 0.02), row(1.9, 20, 5.0, 5.7, 0.07), row(2.5, 9, 6.8, 7.4, 0.13), row(3.2, 0.6, 9.4, 9.8, 0.17),
    ]);
    // (her shoulders, and the sleeves that begin there)
    for (const S of [1, -1]) b.loft(`shoulder${S}`, gown, along([{ p: at3(s.neck, cl, S * 3.4, cu, -1.6), x: 1.6, y: 2.0 }, { p: at3(S > 0 ? s.shoulderL : s.shoulderR, cu, -0.9), x: 2.0, y: 2.1 }], cu, 6, 30), { cap: [true, true] });
  }
  // --- HER NECK, long, and what the low neckline leaves bare of her collarbones
  b.loft('neck', throat, [ring(at3(s.neck, cu, -2.4, cf, 0.9), mul(cf, 2.9), mul(cl, 5.6), 10), ring(at3(s.neck, cu, -0.9, cf, 0.3), mul(cf, 2.5), mul(cl, 3.6), 10), ring(at3(s.neck, cu, 1.2, cf, 0.1), mul(cf, 1.95), mul(cl, 2.0), 10), ring(at3(s.skull, s.face[2], 1.2, s.face[0], 0.2), mul(s.face[0], 1.9), mul(s.face[1], 1.85), 10)]);

  // --- HER ARMS in close sleeves; long pale hands
  const hands: Record<'L' | 'R', V3> = { L: s.handL, R: s.handR };
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L', a = left ? s.shoulderL : s.shoulderR, e = left ? s.elbowL : s.elbowR, h = hands[S], fd = norm(sub(h, e)), w = at3(h, fd, left ? -2.6 : -1.2);
    b.loft(`arm${S}`, gown, along([{ p: at3(a, cu, -0.6), x: 2.1, y: 2.1 }, { p: lerp3(a, e, 0.5), x: 1.9, y: 1.9 }, { p: e, x: 1.8, y: 1.8 }, { p: lerp3(e, w, 0.4), x: 1.75, y: 1.75 }, { p: w, x: 1.5, y: 1.5 }], cf, 6), { cap: [true, true] });
  }
  // --- THE SCYTHE in her left hand, its foot on the floor, its point the way she looks
  const foot: V3 = [11.6, 14.4, 0.2], head: V3 = [11.6, 13.6, 109];
  if (!o.noScythe) {
    const sc = scythe(b, { wood, steel, dark, edge: blue, iron }, foot, head, [1, 0, 0]);
    fist(b, 'handL', skin, sc.at(53), sc.ax, sub(s.elbowL, s.handL), 1.9, 1.0);
  }
  // --- THE FLAME over her right hand
  const pd = norm([1, 0.25, 0.1]), pn: V3 = norm([0.1, 0, -1]);
  palm(b, 'handR', skin, at3(s.handR, pd, -1.4), pd, pn, 1, 0.55, 0.92);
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
    // her hair, black, drawn back from her brow; two long locks of it before her shoulders
    const cap = (u: number, r: number, cut: number): V3[] => Array.from({ length: 11 }, (_, j) => { const a = (cut + (j * (360 - 2 * cut)) / 10) * D; return h3(Math.cos(a) * r - 0.04, Math.sin(a) * r * 1.06, u); });
    b.loft('hair', hair, [cap(1.06, 0.5, 0), cap(0.9, 0.86, 0), cap(0.62, 1.04, 0), cap(0.5, 1.08, 40), cap(0.1, 1.12, 74), cap(-0.5, 1.12, 88), cap(-1.0, 1.1, 96)], { cap: [true, false] });
    // the circlet: one plain band of bone
    const band = (u: number, r: number): V3[] => Array.from({ length: 12 }, (_, j) => { const a = j * 30 * D; return h3(Math.cos(a) * r - 0.02, Math.sin(a) * r * 1.06, u + 0.05 * Math.cos(a)); });
    b.loft('circlet', bone, [band(0.44, 1.06), band(0.46, 1.17), band(0.82, 1.15), band(0.84, 1.0)], { dk: () => 0.1 });
  }
  return { b, flame, eyes: h3(0.9, 0, 0.1) };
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
void clamp;
