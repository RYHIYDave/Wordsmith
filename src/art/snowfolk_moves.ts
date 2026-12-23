// THE SNOW'S FIVE OTHER MONSTERS, in motion: what tools/godot_bake_snowfolk.ts bakes (30 frames a second). `p0` each frozen in the blow it was
// struck still in; `w0` its waking: one breath, the eyes light, and on into that very blow, at the frame WAKES says.
import { add, mul, norm } from './skeleton';
import type { V3 } from './skeleton';
import { TAU, clamp01, easeIn, easeOut, keyed, linear, mix, smooth, stride } from './snow_kit';
import type { Key } from './snow_kit';
import type { ManLook, Shot } from './snow_army';
import { crossbowman, halfThawed } from './snowfolk_men';
import type { BowPose, HalfPose } from './snowfolk_men';
import { shieldWall } from './snowfolk_wall';
import type { WallPose } from './snowfolk_wall';
import { highHorse } from './snowfolk_horse';
import type { HighPose } from './snowfolk_horse';
import { catapult } from './snowfolk_engine';
import type { EnginePose } from './snowfolk_engine';

export interface FolkMove<P> { frames: number; hold: number; sharp?: readonly [number, number]; hit?: number; pose: (f: number) => P }
export interface Folk<P = unknown> { draw: (yaw: number, p: P) => Shot; moves: Record<string, FolkMove<P>>; tall: number; four?: boolean; wake: readonly [string, number] }
type M = Partial<ManLook>;
/** (keys that say only what is new in a man) */
const men = <P extends { man: M }>(base: P, keys: readonly (readonly [number, Partial<Omit<P, 'man'>> & { man?: M }, ((k: number) => number)?])[]): ((f: number) => P) => {
  let m = base.man;
  return keyed<P>(base, keys.map(([f, p, e]) => { m = { ...m, ...(p.man ?? {}) }; return [f, { ...p, man: m } as unknown as Partial<P>, e] as Key<P>; }));
};
/** HE WAKES: from the pose he stands frozen in, one breath, the eyes; then into `into` (drawn at its frame). */
const WAKE = 14;
const wakes = <P>(from: P, to: P, breathe: (p: P, breath: number, open: boolean) => P): FolkMove<P> => ({ frames: WAKE, hold: 2, pose: (f) => breathe(mix(from, to, smooth((f - 5) / 8)), Math.sin(clamp01(f / 7) * Math.PI), f >= 6) });

// ------------------------------------------------------------------------------------------------ THE HALF-THAWED
const HU: HalfPose = {
  turn: 0, tilt: [0, 0], lift: 0, stick: [17, 25, 0.6],
  man: { hips: [4, 0, 0], chest: [8, 0, -6], head: [-10, 0, 6], handR: [3, -20, 46], arm: norm([0.1, -0.5, 0.86]), handL: [12, 14, 42], shout: 0.3, wind: [-0.4, 0.1, 0.1] },
};
/** (round by one side, an eighth, at a stroke of the pole: the game turns him by it as the stroke ends, and it begins again) */
const punt = (s: 1 | -1): FolkMove<HalfPose> => {
  const b = men<HalfPose>(HU, [
    [0, {}],
    [4, { stick: [20, 25 - s * 4, 0.6], tilt: [3, s * 3], man: { chest: [16, 0, s * 26], head: [-14, 0, s * 10], handL: [15, 13 + s * 2, 44], shout: 0.7 } }],
    [11, { stick: [15 - s * 9, 28, 0.6], tilt: [4, -s * 5], man: { chest: [20, s * 4, -s * 30], head: [-16, 0, s * 24], handL: [10 - s * 5, 17, 36], handR: [2, -21, 50] } }],
    [16, { ...HU }],
  ]);
  return { frames: 16, hold: 2, pose: (f) => ({ ...b(f), turn: s * 45 * smooth((f - 2) / 9), lift: 0 }) };
};
/** THE SLIDE: he lies out over his ice as far as his back goes, the sword at the end of his arm, the pole trailing on the other side. */
const OUT: HalfPose = { turn: 0, tilt: [4, -5], lift: 0.6, pole: norm([-0.3, 0.94, 0.12]), man: { hips: [10, -14, -8], chest: [14, -18, -22], head: [-20, 12, 12], handR: [6, -32, 40], arm: norm([0.12, -0.98, 0.14]), handL: [-4, 24, 38], elbowL: [-0.5, 0.6, -0.6], shout: 1, wind: [-0.9, 0.5, 0.2] } };
const poled = (p: HalfPose): HalfPose => ({ ...p, stick: undefined, pole: p.pole ?? norm([(p.man.handL as V3)[0] - p.stick![0], (p.man.handL as V3)[1] - p.stick![1], (p.man.handL as V3)[2] - p.stick![2]]) });
const HICE: HalfPose = { ...OUT, turn: 0, tilt: [0, 0], lift: 0, drips: true, pole: norm([0.42, 0.24, 0.88]), man: { ...OUT.man, hips: [8, 0, 6], chest: [12, 0, 16], head: [-18, 0, -14], handR: [4, -17, 60], arm: norm([0.5, -0.35, 0.8]), handL: [13, 13, 40], shout: 1, eyes: 'shut' } };
const SHOVE: FolkMove<HalfPose> = { frames: 26, hold: 2, sharp: [20, 25], pose: (() => {
  const b = men<HalfPose>(HU, [
    [0, {}],
    [8, { stick: [-14, 24, 0.6], tilt: [-5, 3], man: { hips: [0, 0, 0], chest: [-10, 0, 36], head: [4, 0, -34], handR: [12, -16, 58], arm: norm([0.3, 0.1, 0.95]), handL: [-3, 15, 46], shout: 0.5 } }],
    [15, { stick: [-20, 22, 0.6], tilt: [-9, 4], man: { chest: [-16, 0, 48], head: [8, 0, -46], handR: [15, -8, 62], arm: norm([0.1, 0.75, 0.66]), handL: [-6, 15, 48] } }],
    [22, { tilt: [-12, 5], man: { chest: [-20, 0, 54] } }],
    [24, { stick: [-30, 18, 0.6], tilt: [14, -5], man: { hips: [16, 0, 0], chest: [30, 0, -10], head: [-24, 0, 6], handR: [12, -29, 43], arm: norm([0.56, -0.82, 0.12]), handL: [-9, 14, 36], shout: 1 } }, linear],
    [26, { stick: [-36, 20, 0.6], tilt: [6, -5], man: { chest: [18, -12, -20], handR: [8, -31, 41], arm: norm([0.3, -0.94, 0.14]) } }, easeOut],
  ]);
  return (f) => b(f);
})() };
const half: Folk<HalfPose> = {
  tall: 88, draw: (y, p) => halfThawed(y, p), wake: ['shove', 16],
  moves: {
    p0: { frames: 1, hold: 1, pose: () => HICE },
    w0: wakes<HalfPose>(HICE, poled(SHOVE.pose(16)), (p, b, o) => ({ ...p, tilt: [p.tilt[0] - b * 3, p.tilt[1]], pole: norm(p.pole!), drips: false, man: { ...p.man, chest: add(p.man.chest as V3, [-13 * b, 0, 0]), head: add(p.man.head as V3, [-9 * b, 0, 0]), eyes: o ? 'awake' : 'shut' } })),
    idle: { frames: 40, hold: 5, pose: (f) => { const s = Math.sin((f / 40) * TAU); return { ...HU, tilt: [s * 1.2, 0], man: { ...HU.man, chest: [8 + s * 2, 0, -6 + s * 4], handR: [3, -20, 46 + s * 1.5] } }; } },
    puntL: punt(1), puntR: punt(-1),
    shove: SHOVE,
    slide: { frames: 48, hold: 3, pose: (f) => ({ ...OUT, turn: f * 7.5 }) },
    stop: { frames: 22, hold: 2, pose: men<HalfPose>(OUT, [[0, {}], [5, { tilt: [-12, 0], man: { chest: [-18, 0, 0], hips: [0, 0, 0], head: [6, 0, 0], handR: [6, -24, 56], arm: norm([-0.2, -0.6, 0.78]), handL: [6, 22, 44] }, pole: norm([-0.2, -0.5, 0.84]) }, easeOut], [11, { tilt: [7, 0], man: { chest: [22, 0, 0], head: [-18, 0, 0] }, pole: norm([-0.3, -0.5, 0.86]) }], [16, { tilt: [-3, 0], man: { chest: [4, 0, 0] } }], [22, { ...poled(HU), tilt: [0, 0], man: HU.man }]]) },
    reel: { frames: 12, hold: 2, pose: men<HalfPose>(poled(HU), [[0, {}], [2, { tilt: [-9, 4], man: { chest: [-22, 6, -10], head: [-24, 0, 10], handR: [-4, -22, 54], arm: norm([-0.4, -0.5, 0.76]), shout: 1 } }, easeOut], [7, { tilt: [4, -2], man: { chest: [16, 0, -8] } }], [12, { ...poled(HU), man: HU.man }]]) },
  },
};

// ------------------------------------------------------------------------------------------------ THE CROSSBOWMAN
const bow = (R: V3, nose: V3, more: Partial<BowPose> & { man: M }): BowPose => { const n = norm(nose); return { up: [0, 0, 1], span: 1, bolt: true, ...more, nose: n, man: { ...more.man, handR: R, handL: add(add(R, mul(n, 16)), [0, 1, -0.6]), gripL: [0.2, 1, 0] } }; };
const LOW = bow([1, -9, 31], [0.93, 0.3, -0.2], { man: { hip: [0, 0, -4], hips: [8, 0, -16], chest: [14, 0, -10], head: [-14, 0, 22], footR: [-11, -6, 2.6], footL: [11, 5, 2.6], outR: -30, outL: 6, shout: 0.2, elbowR: [-0.8, -0.8, 0], elbowL: [0, 0.5, -1] } });
const AIM = bow([5, -7, 45], [1, 0.02, 0.0], { man: { ...LOW.man, hip: [0, 0, -5], hips: [4, 0, -30], chest: [6, 0, -22], head: [2, 14, 44], footR: [-15, -7, 2.6], footL: [14, 5, 2.6], outR: -56, shout: 0.2, elbowR: [-0.5, -0.9, -0.1], elbowL: [0, 0.2, -1] } });
const FOOT: BowPose = { nose: norm([0.12, 0, -1]), up: [-1, 0, 0], off: [3.5, 7, 9], span: 0, bolt: false, man: { ...LOW.man, hip: [-3, 0, -9], hips: [34, 0, 0], chest: [44, 0, 0], head: [-50, 0, 0], handR: [11, -7, 22], handL: [11, 7, 22], gripL: [0, 1, 0], arm: [0, 1, 0], footR: [-14, -6, 2.6], footL: [13, 2, 4], outR: -20, outL: 0, elbowR: [-0.7, -0.8, 0.2], elbowL: [-0.7, 0.8, 0.2], shout: 0.3 } };
const HEAVE: BowPose = { ...FOOT, span: 0.62, man: { ...FOOT.man, hip: [-5, 0, -5], hips: [26, 0, 0], chest: [30, 0, 0], head: [-42, 0, 0], handR: [9, -7, 27], handL: [9, 7, 27], shout: 0.9 } };
const DRAWN: BowPose = { ...FOOT, span: 1, man: { ...FOOT.man, hip: [-8, 0, -2], hips: [2, 0, 0], chest: [-4, 0, 0], head: [-14, 0, 0], handR: [5, -7, 34], handL: [5, 7, 34], shout: 1 } };
const bowed = (p: BowPose): BowPose => ({ ...p, nose: norm(p.nose), up: norm(p.up) });
const LOAD: FolkMove<BowPose> = { frames: 44, hold: 3, pose: (() => {
  const b = men<BowPose>({ off: [0, 0, 0], ...LOW, span: 0, bolt: false }, [
    [0, {}], [8, { ...FOOT, man: FOOT.man }], [13, {}], [20, { ...HEAVE, man: HEAVE.man }], [27, { ...DRAWN, man: DRAWN.man }, easeOut], [31, {}],
    [36, { off: [0, 0, 0], nose: norm([0.8, 0.4, -0.45]), up: [0, 0, 1], man: { ...LOW.man, handL: [-3, 12, 50], gripL: [0, 0, 1], chest: [6, 0, 10], head: [4, 0, -4] } }], [44, { ...LOW, man: LOW.man }],
  ]);
  return (f) => { const p = bowed(b(f)); return { ...p, span: f >= 27 ? 1 : p.span, bolt: f >= 40 }; };
})() };
export const SHOT_HIT = 30;
const SHOOT: FolkMove<BowPose> = { frames: 52, hold: 3, sharp: [30, 34], hit: SHOT_HIT, pose: (() => {
  const b = men<BowPose>(LOW, [
    [0, {}], [6, { nose: norm([0.9, 0.35, -0.35]), man: { hip: [-2, 0, -7], chest: [20, 0, -16] } }], [13, { ...AIM, man: AIM.man }], [20, { man: { hip: [0.6, 0, -5.4] } }], [29, { man: { hip: [1, 0, -6], chest: [9, 0, -23] } }],
    // (it kicks like a horse: he is thrown back on his heel, the bow up over him)
    [31, { nose: norm([0.86, 0.02, 0.5]), man: { hip: [-7, 0, -5], hips: [-14, 0, -26], chest: [-22, 0, -20], head: [10, 8, 40], handR: [-6, -10, 49], handL: [8, -8, 57], footR: [-19, -7, 2.6], footL: [15, 6, 9], toeL: -26, shout: 1 } }, easeOut],
    [34, { nose: norm([0.72, 0.02, 0.7]), man: { hip: [-9, 0, -6], chest: [-26, 0, -18], handR: [-8, -10, 49], handL: [3, -8, 60], footL: [16, 6, 10] } }],
    [42, { nose: norm([0.96, 0.2, -0.1]), man: { hip: [-3, 0, -5], hips: [4, 0, -20], chest: [8, 0, -14], head: [-8, 0, 26], handR: [0, -9, 36], handL: [15, -4, 34], footL: [14, 5, 2.6], toeL: 0 } }], [52, { ...LOW, man: LOW.man }],
  ]);
  return (f) => { const p = bowed(b(f)), off = f >= SHOT_HIT; return { ...p, span: off ? 0 : 1, bolt: !off }; };
})() };
const xbow: Folk<BowPose> = {
  tall: 80, draw: (y, p) => crossbowman(y, p), wake: ['load', 20],
  moves: {
    p0: { frames: 1, hold: 1, pose: () => ({ ...HEAVE, drips: true, man: { ...HEAVE.man, eyes: 'shut' } }) },
    w0: wakes<BowPose>(HEAVE, LOAD.pose(20), (p, b, o) => ({ ...p, man: { ...p.man, chest: add(p.man.chest as V3, [-9 * b, 0, 0]), head: add(p.man.head as V3, [-8 * b, 0, 0]), eyes: o ? 'awake' : 'shut' } })),
    idle: { frames: 40, hold: 10, pose: (f) => { const s = Math.sin((f / 40) * TAU); return { ...LOW, man: { ...LOW.man, hip: [0, 0, -4 + s * 0.7] } }; } },
    walk: { frames: 16, hold: 2, pose: (f) => {
      const p = f / 16, go = (3.2 * 39.19 * 16) / 30, [r, ru, rd] = stride(p, 0.34, go, 9, 4), [l, lu, ld] = stride(p + 0.5, 0.34, go, 9, 4), s = Math.sin((p - 0.1) * TAU), b = Math.cos((p - 0.15) * TAU * 2);
      return { ...LOW, man: { ...LOW.man, hip: [0, 0, -5 - b * 1.4], hips: [12, 0, s * 8], chest: [20, 0, -s * 6 - 6], head: [-22, 0, 8], footR: [r - 1, -4, 2.6 + ru], footL: [l - 1, 4, 2.6 + lu], toeR: rd ? 0 : 44, toeL: ld ? 0 : 44, outR: -4, outL: 4, wind: [-1, 0, 0.3], shout: 0.6 } };
    } },
    shoot: SHOOT, load: LOAD,
    reel: { frames: 12, hold: 2, pose: men<BowPose>(LOW, [[0, {}], [2, { man: { hip: [-8, 1, -4], hips: [-6, 0, -20], chest: [-22, 8, -20], head: [-26, 8, 30], handR: [-3, -10, 38], handL: [12, -4, 36], shout: 1, footR: [-18, -7, 2.6] } }, easeOut], [6, {}], [12, { ...LOW, man: LOW.man }]]) },
    die: { frames: 32, hold: 2, pose: (() => { const b = men<BowPose>({ ...LOW, fall: [0, 0], lift: 0 }, [
      [0, {}], [3, { nose: norm([0.7, 0, 0.7]), man: { hip: [-6, 0, -2], chest: [-26, 0, -10], head: [-34, 0, 10], handR: [2, -10, 48], handL: [12, -6, 57], shout: 1 } }, easeOut],
      [10, { nose: norm([0.8, 0.2, -0.5]), man: { hip: [-2, 0, -17], hips: [4, 0, 0], chest: [16, 4, 0], head: [30, 0, 0], handR: [6, -9, 22], handL: [17, -2, 16], footR: [-15, -6, 3], footL: [-8, 6, 3], toeR: 60, toeL: 60 } }, easeIn], [14, {}],
      [22, { fall: [82, 16], lift: 5, nose: norm([-0.25, 0.2, 0.95]), up: [1, 0, 0], man: { hip: [0, 0, -4], hips: [0, 0, 0], chest: [2, 4, 0], head: [-4, 0, 40], footR: [-2, -6, 2.6], footL: [3, 6, 2.6], handR: [12, -13, 38], handL: [16, -6, 52] } }, easeIn], [24, { fall: [78, 16] }, easeOut], [27, { fall: [82, 16] }], [32, {}],
    ]); return (f) => bowed(b(f)); })() },
  },
};

// ------------------------------------------------------------------------------------------------ THE SHIELD WALL
const WU: WallPose = { lean: 1, roll: 0, lift: 0, step: 0, go: 0, part: 0, shout: 0.3, head: 6, eyes: 1 };
const WICE: WallPose = { ...WU, lean: 0, shout: 0.9, eyes: 0, drips: true };
export const SLAM_HIT = 38;
const SLAM: FolkMove<WallPose> = { frames: 88, hold: 3, sharp: [36, 43], hit: SLAM_HIT, pose: keyed<WallPose>(WU, [
  [0, {}], [6, { lean: 5, shout: 0.5 }], [16, { lean: -16, shout: 0.8, head: -4, roll: 2 }], [24, { lean: -25, roll: -1, head: -14, shout: 1 }], [36, { lean: -29, roll: 0 }],
  [37, { lean: 44, head: 22 }, linear], [38, { lean: 87, head: 26 }, linear], [40, { lean: 85, lift: 0.6 }, easeOut], [43, { lean: 86, lift: 0 }, easeIn], [56, { shout: 0.4 }],
  [62, { lean: 72, roll: 3, shout: 0.9 }], [66, { lean: 64, roll: 1 }], [73, { lean: 34, roll: -3 }], [77, { lean: 29, roll: 0 }], [84, { lean: -5, roll: 0, shout: 0.4, head: 6 }], [88, { ...WU }],
]) };
const wall: Folk<WallPose> = {
  tall: 100, draw: (y, p) => shieldWall(y, p), wake: ['slam', 22],
  moves: {
    p0: { frames: 1, hold: 1, pose: () => WICE },
    w0: wakes<WallPose>({ ...WICE, drips: undefined }, SLAM.pose(22), (p, b) => ({ ...p, lean: p.lean - 5 * b, lift: 0, shout: Math.max(p.shout, b) })),
    idle: { frames: 40, hold: 10, pose: (f) => { const s = Math.sin((f / 40) * TAU); return { ...WU, lean: 1 + s * 1.6, roll: Math.cos((f / 40) * TAU) * 0.8 }; } },
    // (it stamps: one great foot of a thing, over from side to side, all its legs in step)
    walk: { frames: 24, hold: 3, pose: (f) => { const p = f / 24, s = Math.sin(p * TAU); return { ...WU, lean: 4 + Math.cos(p * TAU * 2) * 2, roll: s * 4.5, lift: Math.abs(Math.cos(p * TAU)) * 2.2, step: p, go: 7, shout: 0.6 }; } },
    slam: SLAM,
    reel: { frames: 8, hold: 2, pose: keyed<WallPose>(WU, [[0, {}], [2, { lean: -9, roll: 5, shout: 1 }, easeOut], [5, { lean: 4, roll: -3 }], [8, { ...WU }]]) },
    burst: { frames: 14, hold: 2, pose: keyed<WallPose>(WU, [[0, { roll: 4, lean: -5, shout: 1 }], [3, { part: 0.05, roll: -5, lean: 5 }], [6, { part: 0.4, roll: 0, lean: 0 }, easeOut], [14, { part: 1.05 }, easeOut]]) },
  },
};

// ------------------------------------------------------------------------------------------------ THE HIGH HORSE
const RIDE: M = { hips: [16, 0, 0], chest: [28, 0, -6], head: [-22, 0, -8], handR: [4, -20, 60], arm: norm([-0.3, -0.35, 0.9]), handL: [16, 5, 50], shout: 0.8 };
const HR: HighPose = { rear: 68, neck: 30, hoof: [[30, -7, 78], [19, 7, 94], [-4, -14, 3], [-25, 14, 4]], lift: 0, roll: 0, seat: -2, rider: RIDE, awake: true };
const HRICE: HighPose = { ...HR, rear: 64, neck: 40, hoof: [[21, -7, 88], [27, 7, 66], [-24, -14, 3], [-7, 14, 3]], seat: -4, rider: { ...RIDE, handR: [-3, -21, 56], arm: norm([-0.5, -0.35, 0.8]), shout: 1 }, awake: false, drips: true };
export const DROP_HIT = 33;
const DROP: FolkMove<HighPose> = { frames: 82, hold: 3, sharp: [31, 37], hit: DROP_HIT, pose: keyed<HighPose>(HR, [
  [0, {}],
  [8, { rear: 60, neck: 14, hoof: [[31, -7, 66], [24, 7, 80], [-4, -14, 3], [-25, 14, 4]], lift: 0 }],
  // (up, as high as it goes, its fore legs flung over everything)
  [19, { rear: 84, neck: 48, hoof: [[14, -9, 112], [22, 8, 104], [-6, -15, 3], [-22, 15, 3]], rider: { ...RIDE, handR: [-6, -14, 66], arm: norm([-0.8, -0.1, 0.6]), chest: [34, 0, -10], shout: 1 } }],
  [31, { rear: 90, neck: 58, lift: 8, hoof: [[6, -9, 118], [15, 8, 112], [-6, -15, 3], [-22, 15, 3]] }],
  [32, { rear: 20, neck: -20, lift: 5, hoof: [[47, -11, 30], [44, 11, 24], [-20, -14, 3], [-34, 14, 3]], rider: { ...RIDE, handR: [14, -17, 62], arm: norm([0.4, -0.3, 0.86]), chest: [22, 0, 6] } }, linear],
  [33, { rear: -20, neck: -56, lift: 0, hoof: [[42, -13, 3], [33, 14, 3], [-34, -12, 6], [-40, 12, 4]], rider: { ...RIDE, hips: [16, 0, 0], chest: [30, 0, 10], head: [-34, 0, -6], handR: [26, -15, 50], arm: norm([0.85, -0.3, -0.1]), handL: [16, 5, 40], shout: 1 } }, linear],
  [36, { rear: -27, neck: -60, hoof: [[42, -13, 3], [33, 14, 3], [-48, -11, 22], [-40, 11, 12]] }, easeOut],
  [44, { rear: -12, neck: -44, hoof: [[42, -13, 3], [33, 14, 3], [-36, -13, 3], [-28, 13, 3]] }, easeIn], [52, {}],
  // (and heaves itself up again, a haunch at a time)
  [60, { rear: 6, neck: -10, hoof: [[36, -10, 10], [31, 11, 3], [-18, -14, 3], [-26, 14, 3]], rider: { ...RIDE, handR: [8, -20, 56] } }], [64, { rear: 4 }],
  [74, { rear: 60, neck: 24, hoof: [[32, -8, 66], [26, 8, 62], [-6, -14, 3], [-25, 14, 4]] }], [82, { ...HR }],
]) };
const high: Folk<HighPose> = {
  tall: 150, draw: (y, p) => highHorse(y, p), wake: ['drop', 18],
  moves: {
    p0: { frames: 1, hold: 1, pose: () => HRICE },
    w0: wakes<HighPose>({ ...HRICE, awake: true, drips: undefined }, DROP.pose(18), (p, b, o) => ({ ...p, neck: p.neck + 9 * b, rear: p.rear + 3 * b, awake: o })),
    idle: { frames: 40, hold: 8, pose: (f) => { const p = (f / 40) * TAU, s = Math.sin(p); return { ...HR, rear: 68 + s * 2, roll: Math.cos(p) * 1.5, neck: 30 + s * 4, hoof: [[30, -7, 78 + Math.sin(p * 2) * 5], [19, 7, 94 - Math.sin(p * 2) * 5], HR.hoof[2], HR.hoof[3]] }; } },
    walk: { frames: 32, hold: 3, pose: (f) => {
      const p = f / 32, go = (1.9 * 39.19 * 32) / 30 / 1.12, [r, ru] = stride(p, 0.62, go, 9), [l, lu] = stride(p + 0.5, 0.62, go, 9), s = Math.sin((p + 0.05) * TAU), b = Math.cos(p * TAU * 2);
      return { ...HR, rear: 67 + b * 3, roll: -s * 6, neck: 28 + b * 7, hoof: [[30 + s * 4, -7, 80 + s * 9], [21 - s * 4, 7, 88 - s * 9], [-14 + r, -13, 3 + ru], [-14 + l, 13, 3 + lu]], rider: { ...RIDE, chest: [28 + b * 4, s * 5, -6], handR: [4, -20, 60 + b * 2] } };
    } },
    drop: DROP,
    reel: { frames: 12, hold: 2, pose: keyed<HighPose>(HR, [[0, {}], [3, { rear: 80, neck: 50, roll: 7, hoof: [[20, -8, 100], [26, 8, 88], [-4, -14, 3], [-25, 14, 4]] }, easeOut], [8, { rear: 62, roll: -3, neck: 20 }], [12, { ...HR }]]) },
    // (its hind legs go from under it and it comes over on its side like a tree)
    die: { frames: 44, hold: 4, sharp: [18, 24], pose: keyed<HighPose>(HR, [[0, {}], [5, { rear: 82, neck: 56, roll: -6, hoof: [[12, -9, 110], [20, 8, 104], [-4, -14, 3], [-25, 14, 4]], rider: { ...RIDE, handR: [-8, -18, 62], shout: 1 } }, easeOut], [13, { rear: 78, roll: -12, neck: 40 }], [24, { rear: 40, roll: -84, neck: 20, lift: 9, hoof: [[36, -10, 44], [26, 6, 40], [-18, -10, 10], [-30, 8, 8]] }, easeIn], [27, { roll: -79, lift: 11 }, easeOut], [31, { roll: -84, lift: 9, rear: 30, neck: 6, awake: true }, easeIn], [44, { hoof: [[34, -10, 30], [22, 4, 26], [-26, -9, 12], [-34, 8, 8]] }]]) },
  },
};

// ------------------------------------------------------------------------------------------------ THE CATAPULT
const EU: EnginePose = { arm: -44, kneel: 0, pitch: 0, roll: 0, ball: false, step: 0, go: 0, pull: 0, slack: 0, fall: 0, turn: 0, shout: 0.3, eyes: 1 };
const EICE: EnginePose = { ...EU, arm: -34, ball: true, pitch: 2, shout: 0.9, eyes: 0, drips: true };
/** (the frame its shot leaves the ladle) */
export const THROW_HIT = 72;
const THROW: FolkMove<EnginePose> = { frames: 116, hold: 4, sharp: [70, 77], hit: THROW_HIT, pose: (() => {
  const b = keyed<EnginePose>(EU, [
    [0, {}], [12, { kneel: 1, arm: -50, shout: 0.6 }, easeIn], [16, { pitch: -1 }],
    // (wound back by their own weight, a pull at a time)
    [24, { arm: -70, pull: 0.7, pitch: -2, shout: 1 }], [28, { arm: -68, pull: 0.45 }], [36, { arm: -92, pull: 0.85, pitch: -3 }], [40, { arm: -90, pull: 0.6 }], [48, { arm: -112, pull: 1, pitch: -4 }], [52, { arm: -110, pull: 0.8 }], [60, { arm: -126, pull: 1, pitch: -6 }], [70, { arm: -128 }],
    [71, { arm: -42, pull: 0, slack: 0.4, pitch: 0, shout: 0.6 }, linear], [72, { arm: 24, slack: 0.9, pitch: 6 }, linear], [73, { arm: 44, slack: 1, pitch: 8 }, linear], [75, { arm: 58, pitch: 9 }, easeOut], [80, { arm: 38, slack: 0.5, pitch: -3 }], [86, { arm: 46, slack: 0.1, pitch: 1 }], [92, { arm: 40, slack: 0, pitch: 0 }],
    [106, { kneel: 0, arm: -10, shout: 0.3 }], [116, { ...EU }],
  ]);
  // (its shot lies in the ladle from the moment that is down at the snow: a man has rolled himself into it)
  return (f) => ({ ...b(f), ball: f >= 54 && f < THROW_HIT, slack: Math.max(0, b(f).slack) });
})() };
/** THE SWEEP: the arm is thrown over forward and low; all eight run it back round, a step at a time, till the thing is coiled; and let go: once
 *  about, the arm's end first (`WHIRL`: frame, degrees to its left; the game strikes by the same: folk.gd). */
export const WHIRL: readonly (readonly [number, number])[] = [[14, 0], [30, -135], [34, -135], [35, -22.5], [36, 67.5], [43, 225], [52, 360]];
export const SWEEP_HIT = 36;
const WHEEL: FolkMove<EnginePose> = { frames: 66, hold: 4, sharp: [34, 43], hit: SWEEP_HIT, pose: (() => {
  const LOW: EnginePose = { ...EU, arm: 118, kneel: 0.45, pitch: 12, slack: 0.15, shout: 1, go: 9 };
  const b = keyed<EnginePose>(EU, [[0, {}], [6, { arm: -62, kneel: 0.2, pitch: -4, shout: 0.7 }], [14, { ...LOW, go: 0 }, easeIn], [52, {}], [58, { arm: 60, pitch: 2, kneel: 0.5, slack: 0 }], [66, { ...EU }]]);
  return (f) => {
    if (f < 14 || f >= 52) return b(f);
    let i = 0;
    while (f >= WHIRL[i + 1][0]) i++;
    const [f0, t0] = WHIRL[i], [f1, t1] = WHIRL[i + 1], n = Math.round((t0 + ((t1 - t0) * (f - f0)) / (f1 - f0)) / 22.5);
    return { ...LOW, turn: n * 22.5, step: (((n * 0.25) % 1) + 1) % 1 };
  };
})() };
const engine: Folk<EnginePose> = {
  tall: 230, four: true, draw: (y, p) => catapult(y, p), wake: ['throw', 71],
  moves: {
    p0: { frames: 1, hold: 1, pose: () => EICE },
    w0: wakes<EnginePose>({ ...EICE, drips: undefined }, { ...EICE, drips: undefined, arm: -52, pitch: -4, pull: 0.3, eyes: 1 }, (p, b) => ({ ...p, pitch: p.pitch - 1.5 * b, eyes: clamp01(p.eyes * 1.4), shout: Math.max(0.6, b) })),
    idle: { frames: 40, hold: 10, pose: (f) => { const s = Math.sin((f / 40) * TAU); return { ...EU, arm: -44 + s * 2, roll: s * 0.7 }; } },
    walk: { frames: 32, hold: 4, pose: (f) => { const p = f / 32; return { ...EU, step: p, go: 9, roll: Math.sin(p * TAU) * 1.8, pitch: Math.cos(p * TAU * 2) * 1.2, arm: -44 + Math.cos(p * TAU * 2 - 1) * 3.5, shout: 0.6 }; } },
    throw: THROW, sweep: WHEEL,
    die: { frames: 48, hold: 6, sharp: [16, 24], pose: keyed<EnginePose>(EU, [[0, {}], [6, { roll: 6, arm: -20, shout: 1, kneel: 0.3 }], [14, { roll: -7, arm: -60, kneel: 0.6, pitch: 4 }], [22, { fall: 1, roll: 8, pitch: -5, arm: -112, slack: 0.4 }, easeIn], [25, { arm: -100, fall: 0.96 }, easeOut], [29, { arm: -110, fall: 1, slack: 0 }, easeIn], [48, { shout: 0.2 }]]) },
  },
};
export const FOLK: Readonly<Record<string, Folk<never>>> = { half, xbow, wall, high, engine } as unknown as Record<string, Folk<never>>;
