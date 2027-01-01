// THE GUNSLINGER'S BONES, drawn large (docs/audit/2026-12-26/heroes-first): a drawling outlaw sage who fights as one dances. Nothing of today's figure is in
// them (art/heroes6/spellslinger*.ts). Lean and long: high legs, long arms, a narrow waist; 76 dots from sole to crown when he stands up straight, 69 as he stands ready.
// Joints, axes and poses are art/skeleton.ts's: x the way he faces, y to his left, z up; an upright length of 1 is one dot of the picture. A pose is `Bones`,
// `solve(GF_BODY, pose)` says where every joint is, a move is keys for `bonesAt(keys, GF_REST, t)`.
//   HIS TWO WANDS are held as pistols are: the grip stands in the fist, the barrel lies over it and looks where he looks. `wAz`, `wEl` say which way the RIGHT
//   barrel looks, `pAz`, `pEl` the LEFT one's (degrees; 0, 0 straight ahead and level). THE GRIP HANGS DOWN: `wRoll` (right) and `draw` (left) roll a wand
//   about its barrel, in degrees; in a stand they are 0: a wand is never held on its side.
//   `stow` 1: both wands are in their holsters on his belt (in town).
import { about, add, buildOf, cross, dot, heading, mul, norm, sub, standing } from '../skeleton';
import type { Bones, Build, Skeleton, V3 } from '../skeleton';

export const GF_BODY: Build = {
  ...buildOf(72, 1.24, { shoulders: 1.05, chest: 0.94, waist: 0.82, hips: 0.88, depth: 0.96, legs: 1.07, arms: 1.06, limbs: 0.94, trunk: 0.97, pad: 1.2 }),
  neck: 5.4,
};
/** The picture he is painted on, and the floor point under him. */
export const GF_CANVAS = { w: 320, h: 270, ax: 160, ay: 186 };
/** His eight sides, and how far he is turned to his left for each (every hero's: art/warrior_up.ts WU_SPIN): `frontL` looks down the screen and to the left. */
export const GF_SIDES = ['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side'] as const;
export type GfSide = (typeof GF_SIDES)[number];
export const GF_SPIN: Readonly<Record<GfSide, number>> = { front: 0, toward: -45, frontL: -90, sideL: -135, backL: 180, away: 135, back: 90, side: 45 };

/** A WAND (1 January 2027; the owner: “his wands are a little too close to guns”): one grown piece of bone that lies THROUGH his fist, its knobbed joint behind the hand, in one gentle curve of
 * 20 degrees from there to its point, which looks where his arm looks. `wandAt(x)`: how high it lies over the line of his arm, and how steeply it goes (degrees), `x` dots ahead of the middle of his fist. */
export const GF_WAND = { back: -11, point: 32, bend: 13, lift: 4, /** the front half curves on, from `from` dots ahead of the fist: so many degrees more at the point */ more: 22, from: 6 } as const;
export function wandAt(x: number): { z: number; tilt: number } {
  const G = GF_WAND, D = Math.PI / 180, at = Math.max(G.back, Math.min(G.point + 4, x)), L = G.point - G.back, u = (at - G.back) / L, b = Math.tan(G.lift * D), rise = (v: number): number => G.bend * D * L * (v - (v * v) / 2) + b * L * v;
  const M = G.point - G.from, v = Math.max(0, (at - G.from) / M);
  return { z: rise(u) - rise(-G.back / L) - 0.2 - (G.more * D * M * v * v) / 2, tilt: G.lift + G.bend * (1 - u) - G.more * v };
}
export interface Wand { /** the middle of the fist */ hand: V3; /** the way it looks, its upper side, its left */ way: V3; up: V3; left: V3; /** the line of it in the fist, and its point: where the light comes out */ over: V3; mouth: V3 }
type Aim = Pick<Bones, 'wAz' | 'wEl' | 'wRoll' | 'pAz' | 'pEl' | 'draw'>;
/** Where his two wands are, and their mouths. */
export function wandsOf(s: Skeleton, q: Aim): { r: Wand; l: Wand } {
  const one = (hand: V3, az: number, el: number, roll: number): Wand => {
    const way = heading(az, el), flat = sub([0, 0, 1], mul(way, way[2]));
    const up = about(norm(flat, heading(az, el - 90)), way, roll), left = cross(up, way), over = hand;
    return { hand, way, up, left, over, mouth: add(add(hand, mul(way, GF_WAND.point)), mul(up, wandAt(GF_WAND.point).z)) };
  };
  return { r: one(s.handR, q.wAz, q.wEl, q.wRoll), l: one(s.handL, q.pAz, q.pEl, q.draw) };
}
void dot;

const S0 = standing(GF_BODY);
/**
 * THREE WAYS HE MIGHT STAND (as flat black shapes first; one is kept): side on, both feet seen, both barrels ahead.
 */
export const GF_STANDS: Record<'dancer' | 'low' | 'long', Bones> = {
  // the dancer: hips pushed ahead, his back a bow, the front foot light; one arm straight out, the other wand low at his hip
  dancer: {
    ...S0, px: 1, py: 0, pz: -3.4, yaw: 34, pitch: -7, roll: 0, twist: 20, bend: -5, side: 0, faceTurn: 4, faceUp: -9, faceTilt: 4,
    rhIn: 1, rhx: 27, rhy: 1.5, rhz: -7, re: -16, lhIn: 1, lhx: 9, lhy: 5, lhz: -21, le: -20,
    rfx: 15, rfy: -1, rfz: 0, rft: -4, rk: -2, lfx: -13, lfy: 5, lft: 58, lk: 46, wAz: 0, wEl: 0, pAz: 0, pEl: -4,
  },
  // low: knees deep, the chest over them, both wands ahead one above the other
  low: {
    ...S0, px: 0, py: 0, pz: -10, yaw: 30, pitch: 10, roll: 0, twist: 22, bend: 12, side: 0, hunch: 8, faceTurn: 2, faceUp: 0, faceTilt: 5,
    rhIn: 1, rhx: 25, rhy: 2, rhz: -10, re: -24, lhIn: 1, lhx: 15, lhy: 8, lhz: -17, le: -34,
    rfx: 17, rfy: -5, rft: -6, rk: -6, lfx: -16, lfy: 7, lft: 52, lk: 40, wAz: 0, wEl: 2, pAz: 0, pEl: 0,
  },
  // the long line: leaned far back over a bent leg, the front leg long; the arm out at the height of his eye
  long: {
    ...S0, px: -7, py: 1, pz: -7, yaw: 40, pitch: -10, roll: 0, twist: 18, bend: -8, side: 0, faceTurn: 2, faceUp: -4, faceTilt: 6,
    rhIn: 1, rhx: 28, rhy: 0, rhz: 0, re: -12, lhIn: 1, lhx: 6, lhy: 7, lhz: -19, le: -30,
    rfx: 21, rfy: -2, rft: -4, rk: -4, lfx: -13, lfy: 5, lft: 62, lk: 56, wAz: 0, wEl: 0, pAz: 0, pEl: 0,
  },
};
/** HOW HE STANDS (chosen of the three, the long line, a little easier): the weight on the bent left leg behind, the right leg long before him, the hips ahead and the back leaned away; the right arm
 * straight out, the left wand low at his hip, his coat thrown back from there. Both barrels look where he looks. */
export const GF_REST: Bones = {
  ...S0, px: -4.4, py: 0.5, pz: -7, yaw: 38, pitch: -8, roll: 0, twist: 18, bend: -6, side: 0, faceTurn: 1, faceUp: 1, faceTilt: 1,
  rhIn: 1, rhx: 24.5, rhy: -6.5, rhz: 3, re: -20, lhIn: 1, lhx: 8.5, lhy: 6, lhz: -22.5, le: -24,
  rfx: 17, rfy: -1.2, rft: -5, rk: -4, lfx: -15.5, lfy: 3.8, lft: 60, lk: 52, wAz: 0, wEl: 0, pAz: 0, pEl: -2,
};
