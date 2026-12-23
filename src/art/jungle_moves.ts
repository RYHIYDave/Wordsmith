// HOW THE LOGGING CAMP'S PEOPLE MOVE: their poses as numbers, and every pose between two of them (herd_folk_kit.ts posed). tools/camp_folk.ts bakes
// them beside the walking herd's (assets/herdfolk/), godot/scripts/jungle/camp_*.gd play them. Eight true sides, one byte a dot.
import { ENEMY_RIM } from './mkit';
import { paint7 } from './anew_solid';
import type { Solid7 } from './anew_solid';
import { posed, stage } from './herd_folk_kit';
import type { Clip, Folk, Key, Pic } from './herd_folk_kit';
import { STANDS7, VINES, creeper, dog, felledOne, logger, vine } from './jungle_who';
import type { FelledPose, Look, VinePose } from './jungle_who';
import { TAU, mod } from './jungle_kit';
import type { V3 } from './skeleton';

const shot = (b: Solid7, side: number, W: number, H: number, ox: number, oy: number, rim: boolean): Pic => ({ w: W, h: H, ox, oy, d: paint7(b, stage(side, W, H, ox, oy), [], W, H, rim ? ENEMY_RIM : null).px.d });

// ------------------------------------------------------------------------------------------------ THE MEN
/** Every number a man's pose has (nothing left out, so that any two have all poses between them). */
export interface Act { hip: V3; hips: V3; chest: V3; head: V3; handR: V3; arm: V3; both: number; back: number; shaft: number; footR: V3; footL: V3; toeR: number; toeL: number; outR: number; outL: number; elbowR: V3; elbowL: V3; fall: readonly number[]; handL: V3 }
const man = (a: Act, o: { hook?: boolean; none?: boolean }): Look => ({ ...a, both: a.both || undefined, tool: o.none ? 'none' : o.hook ? 'hook' : 'axe', big: !!o.hook, hat: !o.hook, seed: o.hook ? 6 : 3 });
/** The axe over his right shoulder, its head out beside his own: from before and from behind it breaks his outline. */
const I: Act = { hip: [0, 0, -1], hips: [2, 0, -6], chest: [6, 0, -4], head: [-2, 0, 8], handR: [8, -13, 41], arm: [-0.34, -0.72, 0.6], both: -15, back: 20, shaft: 19, footR: [-7, -8, 3], footL: [8, 7, 3], toeR: 0, toeL: 0, outR: -26, outL: 18, elbowR: [-0.5, -0.9, -0.5], elbowL: [-0.2, 0.9, -0.6], fall: [0, 0], handL: [0, 0, 0] };
const A = (o: Partial<Act>, on: Act = I): Act => ({ ...on, ...o });
/** THE CHOP, from the heels: back and down behind him, the whole back bent; over; into the ground. */
export const CHOP: readonly Key<Act>[] = [
  [0, I],
  [2, A({ hip: [-5, -1, -5], hips: [-2, 0, -22], chest: [-6, 0, -34], head: [2, 0, 46], handR: [-3, -19, 46], arm: [-0.86, -0.42, -0.1], both: -12, back: 15, shaft: 23, footR: [-16, -8, 3], footL: [10, 6, 3], toeL: -8, elbowR: [-0.6, -0.9, 0.2] })],
  [4, A({ hip: [-10, 0, -7], hips: [-14, 0, -6], chest: [-28, 0, -8], head: [26, 0, 8], handR: [-9, -6, 67], arm: [-0.7, -0.02, -0.72], both: -10, back: 13, shaft: 24, footR: [-19, -8, 3], footL: [11, 6, 5], toeL: -20, elbowR: [0.5, -1, 0.2], elbowL: [0.6, 1, 0.2] }), 'out'],
  [5, A({ hip: [0, 0, -4], hips: [6, 0, 4], chest: [8, 0, 4], head: [0, 0, 0], handR: [14, -5, 69], arm: [0.5, 0.02, 0.86], both: -9, back: 12, shaft: 24, footR: [-18, -7, 3], footL: [18, 6, 3], toeR: 24, elbowR: [0.4, -1, 0], elbowL: [0.5, 1, 0] }), 'line'],
  [6, A({ hip: [9, 0, -8], hips: [22, 0, 8], chest: [36, 0, 14], head: [-32, 0, 0], handR: [37, -2, 23], arm: [0.84, 0.06, -0.46], both: -8, back: 10, shaft: 24, footR: [-18, -6, 3], footL: [20, 6, 3], toeR: 42, elbowR: [-0.2, -1, -0.2], elbowL: [-0.2, 1, -0.2] }), 'line'],
  [8, A({ hip: [10, 0, -11], hips: [24, 0, 8], chest: [40, 0, 12], head: [-34, 0, 0], handR: [37, -2, 21], arm: [0.84, 0.06, -0.46], both: -8, back: 10, shaft: 24, footR: [-18, -6, 3], footL: [20, 6, 3], toeR: 46, elbowR: [-0.2, -1, -0.2], elbowL: [-0.2, 1, -0.2] })],
  [11, A({ hip: [2, 0, -5], hips: [10, 0, 0], chest: [16, 0, 0], handR: [24, -7, 34], arm: [0.6, -0.4, 0.3], both: -11, back: 14, shaft: 22, footR: [-14, -7, 3], footL: [14, 6, 3], toeR: 14 })],
  [13, I],
];
const STUCKED = CHOP[5][1] as Act;
/** (the blade fast in the wood: he hangs back from it and heaves; the hands stay where the haft is) */
const heave = (k: number): Act => A({ hip: [8 - 9 * k, 0, -10 - 2 * k], hips: [18 - 24 * k, 0, 4], chest: [34 - 20 * k, 0, 6], head: [-24 + 16 * k, 0, 0], handR: [35, -2, 22], toeR: 10 - 10 * k, footR: [-14, -7, 3], footL: [20, 6, 3], toeL: -14 * k, elbowR: [-0.4, -1, -0.3], elbowL: [-0.4, 1, -0.3] }, STUCKED);
const step2 = (f: number, n: number, long: number, high: number, q: Act, bob = 2): Act => {
  const p = f / n, leg = (o: number): [V3, number] => { const h = mod(p + o, 1); return h < 0.5 ? [[long * (1 - 4 * h), 0, 3], h > 0.34 ? (h - 0.34) * 200 : h < 0.1 ? -14 + 140 * h : 0] : [[long * (-1 + 4 * (h - 0.5)), 0, 3 + high * Math.sin((h - 0.5) * TAU)], 30 - 88 * (h - 0.5)]; }, [r, tr] = leg(0), [l, tl] = leg(0.5), c = Math.cos(p * TAU);
  return { ...q, hip: [q.hip[0], q.hip[1] - c * 1.2, q.hip[2] - bob * Math.abs(Math.cos(p * TAU))], hips: [q.hips[0], q.hips[1], q.hips[2] - 10 * c], chest: [q.chest[0], q.chest[1], q.chest[2] + 14 * c], footR: [r[0] + q.hip[0] * 0.4, -5.5, r[2]], footL: [l[0] + q.hip[0] * 0.4, 5.5, l[2]], toeR: tr, toeL: tl, outR: -10, outL: 10 };
};
const RUN = A({ hip: [4, 0, -3], hips: [14, 0, 0], chest: [22, 0, 0], head: [-34, 0, 0], handR: [16, -14, 40], arm: [-0.2, -0.8, 0.56], both: -15, back: 20, shaft: 19 });
const REEL: readonly Key<Act>[] = [[0, I], [1, A({ hip: [-7, 0, -5], hips: [-14, 0, 6], chest: [-24, 0, 14], head: [20, 0, -10], handR: [9, -18, 47], arm: [-0.3, -0.7, 0.6], footR: [-15, -8, 3], footL: [13, 7, 5], toeL: -22 }), 'out'], [2, A({ hip: [-4, 0, -4], hips: [-6, 0, 3], chest: [-8, 0, 6], footR: [-14, -8, 3], footL: [10, 7, 3] })]];
/** He goes over backwards, the axe out of one hand, and lies. */
const DIE: readonly Key<Act>[] = [[0, REEL[1][1] as Act], [2, A({ hip: [-10, 0, -8], hips: [-20, 0, 0], chest: [-30, 0, 10], head: [28, 0, 0], handR: [2, -24, 44], arm: [-0.2, -0.9, 0.3], both: -13, footL: [18, 8, 9], toeL: -30, fall: [-28, 0] }), 'line'], [4, A({ hip: [-2, 0, -2], hips: [-4, 0, 0], chest: [-6, 0, 6], head: [14, 0, 10], handR: [4, -23, 40], arm: [-0.12, -0.72, 0.68], both: -12, footL: [9, 12, 6], footR: [2, -9, 3], fall: [-88, 0] }), 'in'], [6, A({ hip: [0, 0, 0], hips: [0, 0, 0], chest: [-4, 0, 4], head: [6, 0, 26], handR: [3, -22, 42], arm: [-0.1, -0.7, 0.7], both: -12, footL: [5, 14, 3], footR: [2, -8, 3], fall: [-90, 0] })]];
export const LOGGERS: Record<string, readonly Key<Act>[]> = { chop: CHOP, reel: REEL, die: DIE };
export const loggerPose = (c: string, f: number): Act => c === 'idle' ? A({ hip: [0, 0, -1 - 0.8 * Math.sin((f / 6) * TAU)], chest: [6 + 1.6 * Math.sin((f / 6) * TAU), 0, -4], head: [-2, 0, 8 + 16 * Math.sin((f / 6) * TAU)] }) : c === 'walk' ? step2(f, 8, 12, 6, A({ hip: [2, 0, -2], hips: [6, 0, 0], chest: [10, 0, 0], head: [-6, 0, 0] })) : c === 'run' ? step2(f, 8, 21, 13, RUN, 3) : c === 'stuck' ? heave([0, 0.7, 1, 0.35][f]) : posed(LOGGERS[c], f);

/** The pole upright at his right side, its claw over his shoulder. */
const HI: Act = { hip: [0, 0, -1], hips: [2, 0, -8], chest: [6, 0, -6], head: [0, 0, 8], handR: [20, -13, 50], arm: [-0.08, -0.46, 0.88], both: -14, back: 30, shaft: 40, footR: [-8, -9, 3], footL: [9, 8, 3], toeR: 0, toeL: 0, outR: -28, outL: 20, elbowR: [-0.5, -0.9, -0.5], elbowL: [-0.2, 0.9, -0.6], fall: [0, 0], handL: [0, 0, 0] };
const B = (o: Partial<Act>, on: Act = HI): Act => ({ ...on, ...o });
/** (drawn round behind him on his right, the whole back wound up against it) */
const WOUND = B({ hip: [-8, -1, -6], hips: [2, 0, -34], chest: [4, 0, -56], head: [-2, 0, 74], handR: [-14, -24, 44], arm: [-0.88, -0.46, 0.14], both: -18, back: 26, shaft: 52, footR: [-18, -9, 3], footL: [12, 7, 3], outR: -46, elbowR: [-0.4, -1, 0] });
/** THE CLAW THROWN ROUND AND OUT, and he hangs his whole weight back against whoever is on it: heels in, toes up. */
export const GRAB: readonly Key<Act>[] = [
  [0, HI], [4, WOUND, 'out'],
  [5, B({ hip: [0, -2, -5], hips: [8, 0, -8], chest: [14, 0, -14], head: [-8, 0, 20], handR: [10, -30, 42], arm: [0.36, -0.93, 0.02], both: -17, back: 24, shaft: 56, footR: [-18, -9, 3], footL: [18, 7, 3], toeR: 20 }), 'line'],
  [6, B({ hip: [10, 0, -8], hips: [20, 0, 14], chest: [28, 0, 22], head: [-26, 0, -24], handR: [33, -12, 36], arm: [0.97, 0.02, -0.24], both: -15, back: 20, shaft: 60, footR: [-19, -8, 3], footL: [22, 7, 3], toeR: 38, elbowR: [-0.2, -1, -0.2] }), 'line'],
  [7, B({ hip: [9, 0, -9], hips: [18, 0, 12], chest: [26, 0, 20], head: [-24, 0, -22], handR: [32, -12, 35], arm: [0.97, 0.02, -0.24], both: -15, back: 20, shaft: 60, footR: [-19, -8, 3], footL: [22, 7, 3], toeR: 30, elbowR: [-0.2, -1, -0.2] })],
  [9, B({ hip: [-13, 0, -13], hips: [-22, 0, -6], chest: [-22, 0, -14], head: [24, 0, 10], handR: [6, -17, 33], arm: [0.98, 0.04, -0.16], both: -14, back: 20, shaft: 60, footR: [2, -10, 3], footL: [17, 8, 3], toeR: -26, toeL: -30, elbowR: [-0.8, -0.7, -0.2], elbowL: [-0.7, 0.8, -0.2] }), 'out'],
  [10, B({ hip: [-14, 0, -14], hips: [-24, 0, -8], chest: [-26, 0, -16], head: [28, 0, 10], handR: [1, -18, 34], arm: [0.98, 0.04, -0.14], both: -14, back: 20, shaft: 60, footR: [2, -10, 3], footL: [17, 8, 3], toeR: -28, toeL: -32, elbowR: [-0.8, -0.7, -0.2], elbowL: [-0.7, 0.8, -0.2] })],
  [12, HI],
];
/** THE SAME, KEPT LOW AND ON ROUND: a scythe's cut at the shins, from behind him on his right to behind him on his left. */
export const SWEEP: readonly Key<Act>[] = [
  [0, HI], [4, B({ ...WOUND, hip: [-8, -1, -9], chest: [12, 0, -58], handR: [-12, -25, 36], arm: [-0.9, -0.42, -0.08] }), 'out'],
  [5, B({ hip: [0, 0, -9], hips: [12, 0, -8], chest: [20, 0, -12], head: [-14, 0, 20], handR: [12, -28, 30], arm: [0.42, -0.89, -0.16], both: -17, back: 24, shaft: 58, footR: [-18, -9, 3], footL: [18, 8, 3], toeR: 20 }), 'line'],
  [6, B({ hip: [6, 2, -10], hips: [18, 0, 16], chest: [24, 0, 26], head: [-20, 0, -20], handR: [30, -4, 28], arm: [0.93, 0.3, -0.24], both: -15, back: 22, shaft: 60, footR: [-18, -9, 3], footL: [20, 8, 3], toeR: 36 }), 'line'],
  [7, B({ hip: [5, 3, -9], hips: [14, 0, 26], chest: [16, 0, 44], head: [-12, 0, -40], handR: [22, 16, 31], arm: [0.34, 0.93, -0.12], both: -14, back: 22, shaft: 58, footR: [-16, -10, 3], footL: [18, 9, 3], toeR: 40, elbowL: [-0.6, 0.9, 0] }), 'line'],
  [9, B({ hip: [2, 3, -6], hips: [6, 0, 30], chest: [4, 0, 56], head: [0, 0, -50], handR: [8, 24, 38], arm: [-0.36, 0.92, 0.1], both: -14, back: 22, shaft: 56, footR: [-12, -10, 3], footL: [14, 9, 3], toeR: 34, elbowL: [-0.8, 0.7, 0] }), 'out'],
  [12, HI],
];
const HREEL: readonly Key<Act>[] = [[0, HI], [1, B({ hip: [-7, 0, -5], hips: [-14, 0, 4], chest: [-24, 0, 10], head: [22, 0, -10], handR: [12, -20, 48], footR: [-16, -9, 3], footL: [14, 8, 5], toeL: -22 }), 'out'], [2, B({ hip: [-4, 0, -4], hips: [-6, 0, 3], chest: [-8, 0, 6], handR: [15, -18, 44], footR: [-14, -9, 3] })]];
/** (down on his knees first; then his whole length, forward, over the pole) */
const HDIE: readonly Key<Act>[] = [[0, HREEL[1][1] as Act], [2, B({ hip: [4, 0, -15], hips: [16, 0, 0], chest: [26, 0, 6], head: [22, 0, 0], handR: [18, -18, 28], arm: [-0.05, -0.3, 0.95], both: -14, back: 24, footR: [-17, -8, 3], footL: [-8, 8, 3], toeR: 50, toeL: 46 })], [4, B({ hip: [0, 0, -2], hips: [2, 0, 0], chest: [4, 0, 6], head: [-10, 0, 10], handR: [6, -25, 48], arm: [0.02, -0.3, 0.95], both: 0, handL: [4, 22, 56], footR: [-3, -9, 3], footL: [-2, 9, 3], toeR: 40, toeL: 40, fall: [74, 0] }), 'in'], [5, B({ hip: [0, 0, 0], hips: [0, 0, 0], chest: [2, 0, 6], head: [-6, 0, 30], handR: [5, -25, 48], arm: [0, -0.34, 0.94], both: 0, handL: [3, 21, 58], footR: [-2, -9, 3], footL: [-1, 10, 3], toeR: 46, toeL: 46, fall: [87, 0] })]];
export const HOOKS: Record<string, readonly Key<Act>[]> = { grab: GRAB, sweep: SWEEP, reel: HREEL, die: HDIE };
export const hookPose = (c: string, f: number): Act => c === 'idle' ? B({ hip: [0, 0, -1 - 0.9 * Math.sin((f / 4) * TAU)], chest: [6 + 1.8 * Math.sin((f / 4) * TAU), 0, -6] }) : c === 'walk' ? step2(f, 8, 12, 5, B({ hip: [2, 0, -2], hips: [6, 0, 0], chest: [10, 0, 0], head: [-6, 0, 0] })) : c === 'run' ? step2(f, 8, 20, 12, B({ hip: [4, 0, -3], hips: [14, 0, 0], chest: [22, 0, 0], head: [-34, 0, 0], handR: [18, -19, 38] }), 3) : posed(HOOKS[c], f);
const C = (frames: number, fps: number, loop = false, rim = true): Clip => ({ frames, fps, loop, rim });

const LOGGER: Folk = {
  shade: [14, 10], clips: { idle: C(6, 6, true), walk: C(8, 13, true), run: C(8, 17, true), chop: C(14, 15), stuck: C(4, 9, true), reel: C(3, 12), die: C(7, 13, false, false) },
  paint: (c, f, side, rim) => shot(logger(0, man(loggerPose(c, f), {})), side, 260, 230, 130, 160, rim),
};
const HOOKMAN: Folk = {
  shade: [18, 12], clips: { idle: C(4, 5, true), walk: C(8, 11, true), run: C(8, 15, true), grab: C(13, 15), sweep: C(13, 15), reel: C(3, 12), die: C(6, 12, false, false) },
  paint: (c, f, side, rim) => shot(logger(0, man(hookPose(c, f), { hook: true })), side, 340, 300, 170, 200, rim),
};

// ------------------------------------------------------------------------------------------------ THE DOG
interface DogPose { gait: number; air: number; pitch: number; jaw: number; look: number; low: number; roll: number }
const D0: DogPose = { gait: 0.42, air: 0, pitch: 0, jaw: 0.25, look: 0, low: 9, roll: 0 };
export const LEAP: readonly Key<DogPose>[] = [[0, D0], [2, { ...D0, gait: 0.0, pitch: 9, jaw: 0.7, low: 26 }, 'out'], [3, { ...D0, gait: 0.8, air: 12, pitch: -16, jaw: 1, low: 2 }, 'line'], [4, { ...D0, gait: 1, air: 13, pitch: -6, jaw: 1.1, low: 0 }, 'line'], [5, { ...D0, gait: 0.35, air: 0, pitch: 8, jaw: 0.4, low: 24 }], [7, D0]];
export const dogPose = (c: string, f: number): DogPose => c === 'idle' ? { ...D0, low: 9 + 3 * Math.sin((f / 4) * TAU), jaw: 0.35 + 0.25 * Math.sin((f / 4) * TAU) } : c === 'run' ? { ...D0, gait: 0.5 - 0.5 * Math.cos((f / 6) * TAU), air: 5 * Math.max(0, Math.sin((f / 6) * TAU - 0.6)), pitch: 5 * Math.sin((f / 6) * TAU), low: 6, jaw: 0.8 } : c === 'hold' ? { ...D0, gait: 0.12, pitch: 7 + 3 * (f % 2), low: 4, look: [26, 8, -26, -8][f], jaw: 0.3 } : posed(c === 'leap' ? LEAP : c === 'reel' ? [[0, { ...D0, gait: 0.2, pitch: -10, look: 30, jaw: 1 }], [2, D0]] : [[0, { ...D0, gait: 0.6, air: 8, roll: 40, jaw: 1, look: 30 }], [2, { ...D0, gait: 0.55, air: 5, roll: 80, look: 20 }, 'in'], [4, { ...D0, gait: 0.62, roll: 88, look: 8, low: 0, jaw: 0.4 }]], f);
const HOUND: Folk = {
  shade: [21, 10], clips: { idle: C(4, 6, true), run: C(6, 16, true), leap: C(8, 15), hold: C(4, 15, true), reel: C(3, 12), die: C(5, 13, false, false) },
  paint: (c, f, side, rim) => { const q = dogPose(c, f); return shot(dog(q.gait, 0, q), side, 200, 170, 100, 105, rim); },
};

// ------------------------------------------------------------------------------------------------ THE VINE SPIRIT
type VQ = Required<Omit<VinePose, 'k'>>;
const V0: VQ = { ...VINES.rear, bow: 0.25, side: 0, right: [14, -30, 40], left: [20, 28, 34], hump: [16, 14], up: 4, turn: 0, stride: 0.5, seed: 11, rise: 1, apart: 0, burnt: 0 };
/** (lying as a bush: its lashes drawn in under the leaves) */
const BUSH: VQ = { ...V0, bow: 0, right: [12, -9, 2], left: [10, 10, 2], hump: [2, 2], rise: 0, stride: 0.2 };
/** HAND OVER HAND: a lash goes out along the ground, takes hold, the body is hauled up to it, the other goes. */
const haul = (f: number): VQ => { const p = f / 8, reach2 = (o: number): [number, number] => { const h = mod(p + o, 1); return h < 0.6 ? [46 - 70 * (h / 0.6), 4] : [-24 + 70 * ((h - 0.6) / 0.4), 4 + 40 * Math.sin(((h - 0.6) / 0.4) * Math.PI)]; }, [a, ha] = reach2(0), [b, hb] = reach2(0.5); return { ...V0, bow: 1 + 0.12 * Math.sin(p * 2 * TAU), side: 0.14 * Math.sin(p * TAU), rise: 0.8 + 0.06 * Math.cos(p * 2 * TAU), right: [a, -17, 1.5], left: [b, 17, 1.5], hump: [ha, hb], stride: 1 }; };
/** THE LASH: wound up high behind it, brought over and down along the ground at the leg; it closes there, and it pulls. */
export const LASH: readonly Key<VQ>[] = [
  [0, V0], [4, { ...V0, bow: -0.55, side: -0.2, right: [-46, -26, 92], left: [30, 22, 40], hump: [18, 14], up: 12, stride: 0.2 }, 'out'],
  [5, { ...V0, bow: 0.5, right: [34, -20, 96], left: [4, 28, 34], hump: [30, 12], stride: 0.8 }, 'line'], [6, { ...V0, bow: 1.15, side: 0.1, right: [84, -3, 5], left: [-22, 28, 26], hump: [24, 10], stride: 1.2 }, 'line'],
  [8, { ...V0, bow: 1.1, side: 0.1, right: [82, -3, 5], left: [-20, 28, 24], hump: [6, 10], stride: 1.2 }], [12, V0],
];
const VDIE: readonly Key<VQ>[] = [[0, { ...V0, bow: -0.6, right: [-10, -40, 60], left: [-4, 40, 58], apart: 0.02 }], [2, { ...V0, bow: -0.3, right: [16, -46, 30], left: [12, 46, 26], hump: [10, 10], apart: 0.35 }, 'line'], [5, { ...V0, bow: 0, right: [24, -46, 2], left: [20, 44, 2], hump: [2, 2], apart: 1 }]];
const VBURN: readonly Key<VQ>[] = [[0, { ...V0, bow: -0.7, right: [10, -34, 88], left: [6, 36, 82], burnt: 0.25, up: 30 }], [2, { ...V0, bow: 0.6, side: 0.3, right: [40, -36, 60], left: [-26, 38, 66], burnt: 0.5 }], [4, { ...V0, bow: 0.9, side: -0.2, right: [44, -20, 8], left: [30, 26, 6], hump: [10, 8], rise: 0.7, burnt: 0.8 }], [7, { ...V0, bow: 0.5, right: [34, -20, 2], left: [30, 24, 2], hump: [2, 2], rise: 0.12, burnt: 1.1 }]];
export const vinePose = (c: string, f: number): VQ => c === 'bush' ? { ...BUSH, rise: 0.012 * f } : c === 'idle' ? { ...V0, bow: 0.25 + 0.06 * Math.sin((f / 6) * TAU), side: 0.1 * Math.cos((f / 6) * TAU), right: [14 + 4 * Math.cos((f / 6) * TAU), -30, 40 + 6 * Math.sin((f / 6) * TAU)], left: [20, 28 + 3 * Math.sin((f / 6) * TAU), 34 + 6 * Math.cos((f / 6) * TAU)] } : c === 'crawl' ? haul(f) : c === 'hold' ? { ...V0, bow: -0.2 - 0.12 * Math.sin((f / 4) * TAU), right: [70 + 2 * Math.sin((f / 4) * TAU), -3, 6], left: [58, 6, 9], hump: [4 + 3 * Math.cos((f / 4) * TAU), 8], stride: 0.1, up: 6 } : posed(c === 'rise' ? [[0, BUSH], [3, { ...V0, bow: 0.3, right: [26, -26, 6], left: [22, 26, 6], hump: [22, 20], rise: 0.55 }], [5, { ...V0, bow: -0.35, right: [6, -36, 74], left: [4, 36, 70], hump: [16, 14], up: 16 }, 'out'], [7, V0]] : c === 'lash' ? LASH : c === 'reel' ? [[0, { ...V0, bow: -0.6, side: 0.2, right: [-18, -34, 56], left: [-10, 34, 50] }], [2, V0]] : c === 'cut' ? VDIE : VBURN, f);
const VINE: Folk = {
  shade: [20, 14], clips: { bush: C(2, 2, true, false), rise: C(8, 14), idle: C(6, 7, true), crawl: C(8, 11, true), lash: C(13, 15), hold: C(4, 10, true), reel: C(3, 12), cut: C(6, 14, false, false), burn: C(8, 10, false, false), creeper: C(6, 9, true, false) },
  paint: (c, f, side, rim) => (c === 'creeper' ? shot(creeper(f / 6), side, 100, 70, 50, 45, rim) : shot(vine(vinePose(c, f)), side, 320, 280, 160, 190, rim)),
};

// ------------------------------------------------------------------------------------------------ THE FELLED ONE
const F0 = STANDS7;
/** (how it lies: one more trunk among the others) */
const LIES: FelledPose = { ...F0, turn: 34, flat: 1, fold: 0.72 };
/** ITS STUMP OVER ITS OWN BACK and down before it: all its limbs let go at once and the whole trunk drops after. */
export const STAMP: readonly Key<FelledPose>[] = [
  [0, { ...F0, up: 0 }], [2, { ...F0, sway: [12, -6], flail: 176, up: 1 }], [5, { ...F0, sway: [-26, 20], slam: 0.35, flail: 112, up: 1 }, 'out'],
  [6, { ...F0, sway: [2, 8], slam: 0.2, flail: 46, up: 1 }, 'line'], [7, { ...F0, sway: [24, -18], flail: -17, up: 1 }, 'line'], [9, { ...F0, sway: [26, -22], flail: -17, up: 1 }],
  [11, { ...F0, sway: [2, 4], flail: 84, up: 1 }], [13, { ...F0, sway: [0, 0], flail: 184, up: 0.6 }],
];
/** IT THROWS ITSELF BROADSIDE: rears, turns its length across your way, falls on its side. Then it only rolls. */
export const HEAVE: readonly Key<FelledPose>[] = [[0, F0], [2, { ...F0, sway: [-24, 14], slam: 0.8, turn: -14 }, 'out'], [4, { ...F0, sway: [6, 6], slam: 0.3, turn: 52, flat: 0.55, fold: 0.6, spin: -14 }, 'in'], [5, { ...F0, turn: 90, flat: 1, fold: 1, spin: 0 }, 'line']];
export const felledPose = (c: string, f: number): FelledPose => c === 'idle' ? { ...F0, sway: [2 * Math.sin((f / 3) * TAU), 2 * Math.cos((f / 3) * TAU)] } : c === 'walk' ? { ...F0, walk: f / 8, gait: 1, sway: [0, 2 * Math.sin((f / 4) * TAU)] } : c === 'roll' ? { ...F0, turn: 90, flat: 1, fold: 1, spin: -f * 45 } : c === 'sprout' ? { ...LIES, shoot: [0.25, 0.5, 0.75, 1][f] } : posed(c === 'stamp' ? STAMP : c === 'heave' ? HEAVE : [[0, F0], [2, { ...F0, sway: [-6, -12], turn: 8, slam: 0.2 }], [5, LIES, 'in']], f);
const FELLED: Folk = {
  shade: [58, 40], clips: { idle: C(3, 3, true), walk: C(8, 7, true), stamp: C(14, 15), heave: C(6, 12), roll: C(8, 16, true), lie: C(6, 9), sprout: C(4, 3, false, false), dead: C(1, 1, false, false) },
  paint: (c, f, side, rim) => shot(felledOne(c === 'dead' ? LIES : felledPose(c, f)), side, 620, 520, 310, 330, rim),
};
export const CAMPFOLK: Record<string, Folk> = { logger: LOGGER, hookman: HOOKMAN, camphound: HOUND, vine: VINE, felled: FELLED };
/** WHEN each blow shows which picture: [seconds, picture] (the game goes by the same table: tools/camp_folk.ts writes it beside the pictures); `lands`: the blow
 * falls; `step`: how far (tiles) it goes with it in the last two pictures before. */
export const TIMES: Record<string, { keys: readonly (readonly [number, number])[]; lands: number; step: number }> = {
  chop: { keys: [[0, 0], [0.5, 4], [22 / 30, 4], [23 / 30, 5], [24 / 30, 6], [0.96, 8], [1.12, 8.4], [1.5, 13]], lands: 24 / 30, step: 0.35 },
  grab: { keys: [[0, 0], [0.5, 4], [24 / 30, 4], [25 / 30, 5], [26 / 30, 6], [1.04, 7], [1.16, 9], [1.55, 10], [1.9, 12]], lands: 26 / 30, step: 0.4 },
  sweep: { keys: [[0, 0], [0.5, 4], [24 / 30, 4], [25 / 30, 5], [26 / 30, 6], [27 / 30, 6.34], [28 / 30, 6.66], [29 / 30, 6.98], [1.1, 7.9], [1.3, 9], [1.4, 9.3], [1.9, 12]], lands: 26 / 30, step: 0.3 },
  lash: { keys: [[0, 0], [0.45, 4], [21 / 30, 4], [22 / 30, 5], [23 / 30, 6], [1.0, 8], [1.2, 8.3], [1.6, 12]], lands: 23 / 30, step: 0.2 },
  stamp: { keys: [[0, 0], [0.3, 2], [0.8, 5], [34 / 30, 5], [35 / 30, 6], [36 / 30, 7], [1.4, 9], [1.7, 9.2], [2.4, 13]], lands: 36 / 30, step: 0.3 },
};
