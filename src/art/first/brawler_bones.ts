// THE BRAWLER DRAWN ANEW: HIS BONES (begun 27 Dec 2026). The old Veteran on a body of his own, a quarter larger than the one he had: 72 dots from sole to crown as he
// crouches in his guard, 81 if he ever stood up straight. A bull: shoulders half as broad again as a man's on a short neck, arms long and heavy at the fist, a small hard
// waist, legs that are set wide. Not one length here is taken from the body he had before.
//   `BR_BODY`      every length of him (the joints named as in art/skeleton.ts).
//   `BrPose`       a pose: art/skeleton.ts `Bones`, and what a man who fights with his hands needs besides: how each fist is rolled and bent, how far it is open.
//   `BR_STANCE`    his guard, which every other pose is said from: `{ ...BR_STANCE, rhx: 24 }`.
//   `posed(pose)`  his joints; `fistOf(joints, pose, left)`: where a fist is and how it is turned.
//   `BrKey[]`, `poseAt(keys, t)`: a move, key by key, as `bonesAt` has it, the fists with it.
//   `jointed(...)` a bare jointed figure of him, to try a move on before he is painted.
// AXES: x the way he faces, y to his LEFT, z up; an upright length of 1 is one dot of the picture.
import { add, bonesAt, cross, dot, elbowFor, lerp3, mul, norm, solve, standing, sub } from '../skeleton';
import type { Bones, Build, Key3, Posed, Skeleton, V3 } from '../skeleton';
import { trued } from './brawler_feet';

export const BR_BODY: Build = {
  tall: 81,
  // his legs: strong and not long; set wide (`stance` is half the way between his ankles when he stands)
  ankle: 3.6, shank: 18.4, thigh: 19.0, hipHalf: 5.0, stance: 8.0,
  // his trunk: short in the belly, long in the ribs
  waist: 6.4, ribs: 7.4, chest: 12.0,
  shoulderHalf: 14.2, shoulderDrop: 0.6,
  // a bull's neck: the head sits low between the shoulders and before them
  neck: 4.4, headUp: 4.6, headFwd: 1.8, headR: [6.6, 5.5, 7.4],
  upperArm: 15.6, foreArm: 16.4,
  heel: 3.2, ball: 8.6,
  ribHalf: 11.4, ribDeep: 7.8, waistHalf: 7.4, waistDeep: 5.6, pelvisHalf: 8.0, pelvisDeep: 6.0,
  armR: [5.6, 4.0, 3.2], legR: [6.8, 4.8, 3.4], pad: 0.6,
};
/** Half the size of a clenched fist in its wraps: along the forearm, across the knuckles, back to palm. */
export const BR_FIST: V3 = [5.2, 5.0, 4.4];

export interface BrPose extends Bones {
  /** Each fist rolled about its forearm: 0 thumb up (as it is in his guard), 90 palm down (a straight blow lands so), -90 palm toward him (an uppercut). */
  lRoll: number; rRoll: number;
  /** Each wrist bent: + knuckles back, - knuckles down toward the forearm's inside. A wrist gives 35 or so either way; a blow lands with it straight (0). */
  lCock: number; rCock: number;
  /** Each hand open: 0 a fist, 1 quite open. */
  lOpen: number; rOpen: number;
  /** How large each fist is drawn: 1 as he stands, up to 1.5 in the picture in which it lands. */
  lBig: number; rBig: number;
}
export type BrSkeleton = Skeleton;
const EXTRA = ['lRoll', 'rRoll', 'lCock', 'rCock', 'lOpen', 'rOpen', 'lBig', 'rBig'] as const;
export const BR_EASY: BrPose = { ...standing(BR_BODY), lRoll: 0, rRoll: 0, lCock: 0, rCock: 0, lOpen: 0, rOpen: 0, lBig: 1, rBig: 1 };
/** His joints, of a pose, as it is written; and with his feet made true (brawler_feet.ts), which is how he is drawn. */
export const loose = (q: BrPose | Posed): Skeleton => solve(BR_BODY, q as Posed);
export const posed = (q: BrPose | Posed): Skeleton => trued(loose(q));

/** A fist: `c` its middle, `out` the way its knuckles point, `thumb` the side the thumb is on, `palm` the way its palm looks; `wrist` where the forearm ends. */
export interface FistAt { wrist: V3; c: V3; out: V3; thumb: V3; palm: V3 }
const D = Math.PI / 180;
export function fistOf(s: Skeleton, q: Partial<BrPose>, left: boolean): FistAt {
  const sh = left ? s.shoulderL : s.shoulderR, el = left ? s.elbowL : s.elbowR, ha = left ? s.handL : s.handR;
  const f = norm(sub(ha, el)), up0 = sub(sh, el);
  // (thumb up: the thumb lies on the side the arm folds to)
  let th = sub(up0, mul(f, dot(up0, f)));
  th = Math.hypot(...th) < 0.6 ? norm(sub(s.chest[2], mul(f, dot(s.chest[2], f)))) : norm(th);
  const pa = left ? cross(f, th) : cross(th, f);
  const r = (left ? q.lRoll ?? 0 : q.rRoll ?? 0) * D, th2 = add(mul(th, Math.cos(r)), mul(pa, Math.sin(r))), pa2 = add(mul(pa, Math.cos(r)), mul(th, -Math.sin(r)));
  const c = (left ? q.lCock ?? 0 : q.rCock ?? 0) * D, out = add(mul(f, Math.cos(c)), mul(pa2, -Math.sin(c))), pa3 = add(mul(pa2, Math.cos(c)), mul(f, Math.sin(c)));
  const wrist = add(ha, mul(f, -BR_FIST[0] * 0.9));
  return { wrist, c: add(wrist, mul(out, BR_FIST[0] * 0.9)), out, thumb: th2, palm: pa3 };
}

export interface BrKey extends Omit<Key3, 'pose' | 'as'> { pose: Partial<BrPose>; as?: Partial<BrPose> }
/** A move at a time: every number from key to key, each key's pose said from `rest`. */
export function poseAt(keys: readonly BrKey[], t: number, rest: BrPose = BR_STANCE): BrPose & Posed {
  const out = bonesAt(keys as unknown as readonly Key3[], rest, t) as BrPose & Posed;
  const n = keys.length;
  let i = 0;
  while (i < n - 2 && t >= keys[i + 1].at) i++;
  const a = keys[i], b = keys[Math.min(n - 1, i + 1)], had = (k: BrKey, f: (typeof EXTRA)[number]): number => k.pose[f] ?? rest[f];
  // (as far along as the bones are)
  const k = n < 2 || t <= keys[0].at ? 0 : t >= keys[n - 1].at ? 1 : out.mixK ?? 0;
  for (const f of EXTRA) out[f] = had(a, f) + (had(b, f) - had(a, f)) * k;
  return out;
}

/** A foot up on its ball, tipped so many degrees: how high its ankle is lifted for the ball to stay on the floor. */
export const onBall = (tip: number): number => BR_BODY.ankle * Math.cos(tip * D) + BR_BODY.ball * Math.sin(tip * D) - BR_BODY.ankle;
/**
 * A FOOT WHERE IT IS WANTED, by the ball of it: where the ball is on the floor (`x` ahead, `y` to his left, from the point under him), how high over it (`z`), how far the
 * foot is tipped on it (heel up), how far it is turned to his left. A foot whose ball does not move does not slide, however his heel rises.
 */
export function foot(left: boolean, x: number, y: number, tip: number, turn: number, z = 0): Partial<BrPose> {
  const B = BR_BODY, p = tip * D, t = turn * D, far = B.ball * Math.cos(p) - B.ankle * Math.sin(p), fx = x - far * Math.cos(t), fy = y - far * Math.sin(t) - (left ? 1 : -1) * B.stance, fz = onBall(tip) + z;
  return left ? { lfx: fx, lfy: fy, lfz: fz, lfp: tip, lft: turn } : { rfx: fx, rfy: fy, rfz: fz, rfp: tip, rft: turn };
}
/**
 * HIS GUARD. He leads with his RIGHT: his left eye is blind, and he keeps that side back. His feet are set wide apart sideways, hardly one before the other, so that both
 * are seen from every side; sunk into his knees, up on the balls of his feet; his back a bull's, chin low between his shoulders; the lead fist out before his chin, the
 * other by his jaw, both elbows in.
 */
/** A pose with its elbows where they are wanted: each as nearly toward `l`, `r` (ways of the figure's own; [0, 0, -1] straight down) as its arm allows. */
export function elbows<T extends BrPose>(q: T, l: V3 | null, r: V3 | null): T {
  return { ...q, le: l ? elbowFor(BR_BODY, q as Posed, true, l, q.le) : q.le, re: r ? elbowFor(BR_BODY, q as Posed, false, r, q.re) : q.re };
}
export const BR_STANCE: BrPose = elbows({ ...BR_EASY,
  px: 1, py: -0.5, pz: -8, yaw: 20, pitch: 9, twist: 12, bend: 9, side: 2, hunch: 20, shrug: 0.5, faceTurn: -4, faceUp: 13, faceTilt: -4,
  rhIn: 1, rhx: 19, rhy: 1, rhz: 4, rRoll: 40, lhIn: 1, lhx: 10, lhy: 7, lhz: 5, lRoll: 14,
  ...foot(false, 9.5, -19, 12, -14), rk: -16, ...foot(true, 3.5, 22.5, 22, 38), lk: 28,
}, [0.1, 0.4, -1], [0, -0.5, -1]);

/** A bare jointed figure, as balls and rods: `rod(name, a, b, ra, rb)` is told each piece of him. For trying a move before he is painted. */
export function jointed(s: Skeleton, q: Partial<BrPose>, rod: (name: string, a: V3, b: V3, ra: number, rb: number) => void): void {
  const B = BR_BODY;
  rod('hips', add(s.pelvis, mul(s.hips[1], -4)), add(s.pelvis, mul(s.hips[1], 4)), 6.4, 6.4);
  rod('belly', s.pelvis, s.ribs, 7, 7.4);
  rod('chest', add(s.back, mul(s.chest[1], -5)), add(s.back, mul(s.chest[1], 5)), 8.6, 8.6);
  rod('yoke', lerp3(s.neck, s.shoulderL, 0.8), lerp3(s.neck, s.shoulderR, 0.8), 5.4, 5.4);
  rod('neck', s.neck, s.skull, 5, 4.6);
  rod('head', add(s.head, mul(s.face[2], -2)), add(s.head, mul(s.face[2], 2)), 5.6, 5.8);
  rod('nose', s.head, add(s.head, mul(s.face[0], 7.4)), 1.6, 1.2);
  for (const L of [true, false]) {
    const n = L ? 'L' : 'R', sh = L ? s.shoulderL : s.shoulderR, el = L ? s.elbowL : s.elbowR, hip = L ? s.hipL : s.hipR, kn = L ? s.kneeL : s.kneeR, an = L ? s.ankleL : s.ankleR, f = fistOf(s, q, L);
    rod(`delt${n}`, sh, lerp3(sh, el, 0.3), 6.6, 5.6);
    rod(`arm${n}`, sh, el, 5.4, 4.2);
    rod(`fore${n}`, el, f.wrist, 5, 3.6);
    rod(`fist${n}`, add(f.c, mul(f.thumb, -1.4)), add(f.c, mul(f.thumb, 1.4)), BR_FIST[2], BR_FIST[2]);
    rod(`thumb${n}`, add(f.c, mul(f.thumb, 3.4)), add(f.c, add(mul(f.thumb, 4.2), mul(f.out, 2.4))), 1.7, 1.5);
    rod(`thigh${n}`, hip, kn, B.legR[0], B.legR[1]);
    rod(`shin${n}`, kn, an, B.legR[1], B.legR[2]);
    rod(`foot${n}`, L ? s.heelL : s.heelR, L ? s.toeL : s.toeR, 2.6, 2.6);
  }
}
