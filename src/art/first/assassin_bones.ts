// THE ASSASSIN'S BONES, drawn large (docs/audit/2026-12-26/heroes-first): a killer, cold; low as a cat, still and then sudden. Nothing of today's figure is in
// them (art/heroes6/assassin.ts). 79 dots from sole to crown when he stands up straight, and he never does: long shins, long arms, long hands, a narrow waist.
// Joints, axes and poses are art/skeleton.ts's: x the way he faces, y to his left, z up; an upright length of 1 is one dot of the picture.
//   HIS DAGGERS lie blade DOWN out of the bottom of the fist and back along the forearm. `wAz`, `wEl` say which way the RIGHT one's point looks, `pAz`, `pEl` the
//   left one's (degrees, in his own space). `flush` finds those numbers for a blade that lies along the forearm, `off` degrees away from it.
import { add, buildOf, cross, dot, heading, mul, norm, solve, standing, sub } from '../skeleton';
import type { Bones, Build, Posed, Skeleton, V3 } from '../skeleton';

export const AF_BODY: Build = {
  ...buildOf(75, 1.3, { shoulders: 1.02, chest: 0.94, waist: 0.8, hips: 0.92, depth: 0.96, legs: 1.05, arms: 1.12, limbs: 0.96, trunk: 0.96, pad: 1.0 }),
  neck: 6.4,
};
/** The picture he is painted on, and the floor point under him. */
export const AF_CANVAS = { w: 300, h: 260, ax: 150, ay: 176 };
/** His eight sides, and how far he is turned to his left for each (every hero's: art/warrior_up.ts WU_SPIN). */
export const AF_SIDES = ['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side'] as const;
export type AfSide = (typeof AF_SIDES)[number];
export const AF_SPIN: Readonly<Record<AfSide, number>> = { front: 0, toward: -45, frontL: -90, sideL: -135, backL: 180, away: 135, back: 90, side: 45 };

/** A DAGGER, from the middle of the fist toward its point: where its guard is, where its point is, half how broad it is; how far its grip runs the other way. */
export const AF_DAGGER = { guard: 3.4, tip: 33.5, wide: 2.9, grip: 5.4 } as const;
export interface Held { at: V3; way: V3; tip: V3; /** the way its edge looks */ edge: V3 }
/** Where his two daggers are. The edge looks away from the forearm. */
export function daggersOf(s: Skeleton, q: Pick<Bones, 'wAz' | 'wEl' | 'pAz' | 'pEl'>): { r: Held; l: Held } {
  const one = (hand: V3, elbow: V3, way: V3, side: number): Held => {
    // (away from the forearm; where the two lie nearly on one line, down and to his own side of it: so it never turns over between two pictures, and the flat of the blade is seen from the side, not its back)
    const arm = norm(sub(elbow, hand)), e = add(sub(mul(way, dot(way, arm)), arm), [s.chest[1][0] * side * 0.22, s.chest[1][1] * side * 0.22, s.chest[1][2] * side * 0.22 - 0.4]), edge = norm(sub(e, mul(way, dot(e, way))), norm(cross(way, [0, 0, 1]), [0, 1, 0]));
    return { at: hand, way, tip: add(hand, mul(way, AF_DAGGER.tip)), edge };
  };
  return { r: one(s.handR, s.elbowR, heading(q.wAz, q.wEl), -1), l: one(s.handL, s.elbowL, heading(q.pAz, q.pEl), 1) };
}
const DEG = 180 / Math.PI;
/** The numbers of a blade that lies along the forearm, `off` degrees away from it toward `to` (a way in his own space; if not given, away from his body and down). */
export function flush(q: Posed, left: boolean, off = 16, to?: V3): { az: number; el: number } {
  const s = solve(AF_BODY, q), el = left ? s.elbowL : s.elbowR, ha = left ? s.handL : s.handR, arm = norm(sub(el, ha));
  const want = to ?? add(mul(s.chest[1], left ? 1 : -1), [0, 0, -0.5]), side = norm(sub(want, mul(arm, dot(want, arm))), [0, 0, 1]), a = off / DEG;
  const w = add(mul(arm, Math.cos(a)), mul(side, Math.sin(a)));
  return { az: Math.atan2(w[1], w[0]) * DEG, el: Math.asin(Math.max(-1, Math.min(1, w[2]))) * DEG };
}
/** A pose with both blades along the forearms. */
export function drawn(q: Bones, offR = 16, offL = 16, toR?: V3, toL?: V3): Bones {
  const r = flush(q, false, offR, toR), l = flush(q, true, offL, toL);
  return { ...q, wAz: r.az, wEl: r.el, pAz: l.az, pEl: l.el };
}

const UP = standing(AF_BODY);
/** A FOOT THAT STANDS ON THE FLOOR while it is tipped (`deg`: onto its toes; below 0, onto its heel): how far its ankle is then before where it is when the foot is flat, and how far up, so that what
 *  stands on the floor stays where it was and nothing of it goes under. */
export function tipped(deg: number): { x: number; z: number } {
  const a = deg / DEG, c = Math.cos(a), n = Math.sin(a), { ball, heel, ankle } = AF_BODY;
  return deg >= 0 ? { x: ball - ball * c + ankle * n, z: ball * n + ankle * c - ankle } : { x: heel * c - heel + ankle * n, z: ankle * c - heel * n - ankle };
}
/**
 * HE STANDS LIKE A CAT BEFORE THE LEAP (chosen of eight as flat black shapes): right foot before, the left leg long behind on its toes; the left hand by the
 * floor, its blade rising back past the elbow; the right fist before his breast, its blade across under the mask; the mask looks straight ahead.
 */
const restOf = (q: Bones): Bones => drawn(q, 10, 20, [0, -1, -0.6]);
export const AF_REST: Bones = restOf({ ...UP, px: -1, py: 1, pz: -16.5, yaw: 6, pitch: 22, roll: 0, twist: -8, bend: 18, side: 0, hunch: 16, shrug: 0.5, faceTurn: 0, faceUp: 0,
  lhIn: 2, lhx: 26.5, lhy: 13.5, lhz: 9.5, le: -18, rhIn: 2, rhx: 28.5, rhy: -3, rhz: 36, re: -20,
  rfx: 22.5, rfy: -7.5, rft: -8, rk: -14, lfx: -27, lfy: 10.5, lfz: tipped(34).z, lfp: 34, lft: 26, lk: 26 });
/** The same stand with something of it changed: the blades stay on the forearms as he holds them there. */
export const rested = (more: Partial<Bones>): Bones => restOf({ ...AF_REST, ...more });
/** By name, for looking at them (tools/first/assassin_look.ts). */
export const STANDS: Record<string, Bones> = { rest: AF_REST };
