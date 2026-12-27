// THE TINKERER DRAWN LARGE: HER BONES. A body of her own (nothing of dev/sculpt_tinkerer.ts is in it): a grown woman, small and quick, 67 dots from sole
// to crown where the Warrior has 72: long legs, a narrow waist, square working shoulders, big boots, big gloves. The joints are named as in
// art/skeleton.ts: a pose is its `Bones`, `solve(TF_BODY, pose)` says where every joint is, a move is keys for `bonesAt(keys, TF_REST, t)`.
// Lengths are the skeleton's: x the way she faces, y to her left, z up; an upright length of 1 is one dot of the picture.
//   THE WRENCH IS ALWAYS IN HER RIGHT HAND (or in both): `point` runs from its ring to its jaws, `across` over the width of its jaws (`wRoll`).
//   THE LEFT HAND IS FREE: it takes bombs from her belt, throws, points.
import { standing } from '../skeleton';
import type { Bones, Build, Skeleton, V3 } from '../skeleton';
import { add, along, mul } from '../skeleton';

export const TF_BODY: Build = {
  tall: 67,
  ankle: 3.2, shank: 16, thigh: 16.6,
  hipHalf: 3.9, stance: 4.6,
  waist: 4.9, ribs: 5.4, chest: 8,
  shoulderHalf: 7.7, shoulderDrop: 0.9,
  neck: 4.2, headUp: 3.9, headFwd: 0.8, headR: [5.6, 5, 6],
  upperArm: 11.8, foreArm: 12.8,
  heel: 2.6, ball: 7.2,
  ribHalf: 5.5, ribDeep: 4.3, waistHalf: 4, waistDeep: 3.4, pelvisHalf: 5.6, pelvisDeep: 4.4,
  armR: [2.4, 2, 1.8], legR: [4, 3, 2.4],
  pad: 1.5,
};

/**
 * HER WRENCH, along its own line from the middle of her right hand: the middle of its small closed ring behind the hand; where the head grows out of the shaft, and the tips of its two blunt jaws, before it; half the head's
 * breadth, half the shaft's. About 46 from end to end (the owner: “The wrench is a little big and looks more like tuning fork”; it was 62): the head as broad as it is long, as on her wrench in the bag.
 */
export const TF_WRENCH = { butt: -7.8, neck: 19.4, jaws: 34.8, half: 8.2, thick: 3.2, shaft: 2.7 } as const;
/** THE PACK, in the chest's own forward, left and up from the root of her neck: its middle; half as deep, wide and high; the flywheel's hub on its left, its radius. */
export const TF_PACK = { c: [-9.6, 0, -9.2] as V3, h: [4.8, 6.2, 8] as V3, hub: [-12.6, 8.8, -8.2] as V3, wheel: 10.4 } as const;
/** The pack thrown about on its straps: `up` and `back` so many dots from where it hangs; `lid`: its mouth's lid, 0 shut to 1 flung open. */
export interface Thrown { up?: number; back?: number; lid?: number }
/** A point given in the chest's own ways from the root of her neck (the pack, its pipes, the wheel), the pack where it now is. */
export const onPack = (s: Skeleton, v: V3, k: Thrown = {}): V3 => add(s.neck, along(s.upper, [v[0] - (k.back ?? 0), v[1], v[2] + (k.up ?? 0)]));
/** THE MACHINE'S MOUTH, on top of the boiler, 8 by 11 dots: its middle, and the way it looks (a folded turret comes out of it). */
export const mouthOf = (s: Skeleton, k: Thrown = {}): { p: V3; d: V3 } => ({ p: onPack(s, [TF_PACK.c[0], 0, TF_PACK.c[2] + TF_PACK.h[2] + 0.8], k), d: s.upper[2] });
/** Where her left fist has the shaft in her stand and her run: so far before the right one, toward the jaws. */
export const TF_GRIP2 = 8;
/** The two ends of the wrench, and its jaws' middle; `slide`: her right hand holds it this much nearer the jaws than where it is wrapped. */
export const wrenchAt = (s: Skeleton, slide = 0): { butt: V3; neck: V3; jaws: V3 } => { const at = (x: number): V3 => add(s.handR, mul(s.point, x - slide)); return { butt: at(TF_WRENCH.butt), neck: at(TF_WRENCH.neck), jaws: at(TF_WRENCH.jaws) }; };

const S0 = standing(TF_BODY);
/** THREE WAYS SHE MIGHT STAND (as flat black shapes first; one is kept). Both feet wide, side by side, so that both are seen from every corner. */
export const TF_STANDS: Record<'vee' | 'shoulder' | 'low', Bones> = {
  // the wrench lifted out from her right hip, its jaws high beside her; her left hand low and open, ready to snatch
  vee: {
    ...S0, px: 0, py: 1, pz: -4.2, yaw: 12, pitch: 5, twist: -30, bend: 7, side: 4, faceTurn: 4, faceUp: 12, faceTilt: -5,
    rhIn: 2, rhx: 0.5, rhy: -23, rhz: 36.5, re: -10, lhIn: 2, lhx: 5, lhy: 21, lhz: 34, le: -24,
    lfx: -4, lfy: 10, lft: 34, lk: 30, rfx: 5, rfy: -9, rft: -18, rk: -12, wAz: -80, wEl: 58, wRoll: -5,
  },
  // over her right shoulder, the jaws behind her head; her left fist on her hip
  shoulder: {
    ...S0, px: 0, py: -1.5, pz: -3.6, yaw: 14, pitch: 4, twist: -18, bend: 2, side: 7, roll: -5, faceTurn: 6, faceUp: 3, faceTilt: 6,
    rhIn: 0, rhx: 10, rhy: -3, rhz: -7, re: -30, lhIn: 0, lhx: 1, lhy: 1.5, lhz: -15.5, le: -70,
    lfx: -3, lfy: 9, lft: 34, lk: 24, rfx: 4, rfy: -7, rft: -16, rk: -14, wAz: 196, wEl: 34, wRoll: 0,
  },
  // low before her in her right hand, the jaws forward over the floor; her left arm thrown out behind for the balance
  low: {
    ...S0, px: 1, py: -1, pz: -8, yaw: -10, pitch: 16, twist: 26, bend: 14, side: 2, faceTurn: 4, faceUp: 2, faceTilt: 4,
    rhIn: 0, rhx: 8, rhy: -6, rhz: -16, re: -16, lhIn: 0, lhx: -9, lhy: 15, lhz: -8, le: -20,
    lfx: 8, lfy: 10, lft: 20, lk: 20, rfx: -9, rfy: -10, rft: -44, rk: -34, wAz: -28, wEl: -14, wRoll: 90,
  },
};
/**
 * HER STAND (the owner, two times: “Why are their weapons always straight up in the air?”, “Things stick out for no reason. Follow the plane on the body so they’re facing and interaction forward”):
 * the wrench LOW AND FORWARD in both gloves, the right by the ring at her right hip, the left half way down the shaft; it runs across her hips, its jaws before her front knee, a hand above the floor. Low and leaning in,
 * her left shoulder first: from here it comes up at any moment.
 */
export const TF_REST: Bones = {
  ...S0, px: -1, py: 0.5, pz: -5, yaw: -10, pitch: 6, twist: -24, bend: 8, side: 3, faceTurn: 0, faceUp: 9, faceTilt: -4,
  rhIn: 2, rhx: 7, rhy: -10, rhz: 33.6, re: 0, lhIn: 3, lhx: TF_GRIP2, lhy: 0, lhz: 0, le: 0,
  lfx: 5, lfy: 8.5, lft: 14, lk: 16, rfx: -5, rfy: -8.5, rft: -34, rk: -26, wAz: 12, wEl: -34, wRoll: 11,
};
