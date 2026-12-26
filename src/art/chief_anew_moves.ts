// HOW THE TROLL CHIEFTAIN PAINTED ANEW MOVES (art/chief_anew.ts paints him): his eight lists, each as long and each blow on the very frame as today's
// (art/f9_bosses_moves.ts, godot/scripts/act1/warchief.gd), what strikes landing where it strikes today, the whole body thrown into it.
// WEIGHT: he starts slowly and does not stop; his belly, his cheeks and the bear's hide arrive after him (`hangsOf`: springs, stepped 120 times a second).
//   THE SWIPE, his plain blow: flat across from the shoulder, one hand, right to left or left to right; nothing hits the ground.
//   THE SLAM: a somersault, the tree going round with him, driven into the ground out of it like a stake.
//   THE RUSH: on his knuckles, antlers first, at a gallop, the tree along his back; and rears, tossing his head.
//   THE HILL: drawn in under his mantle, he rolls; dazed, if he strikes what does not give.
//   THE UPROOTING: a tree of the wood's edge torn out and thrown. THE MEAL by his fire; and the blind fury after it.
//   HIS END: he lies down again and is a hill (`end`, by a pine; `endown`, by his own tree; `endhill`, felled as he rolls; `lain`, as he stays: END).
// Poses are in the world of the move (his own lengths from where it began); each picture is over the floor point the rules have carried him to (`chiefCarry`).
import { chiefCarry, turnToward } from './f9_bosses_kit';
import { STAND, STILL, at3, clamp, clubAt, flipped, mixn, rigOf, sm, turned } from './chief_anew';
import type { CaFrame, Hang, Pose } from './chief_anew';
import { add, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { pineInto } from './chief_anew_things';
import { inHisFist } from './chief_jungle_meat';
import { treeInto } from './chief_jungle_tree';

type Ease = 'io' | 'lin' | 'out' | 'in';
export type Beat = readonly [number, Partial<Pose>, Ease?];
const EASE: Record<Ease, (u: number) => number> = { io: (u) => u * u * (3 - 2 * u), lin: (u) => u, out: (u) => 1 - (1 - u) ** 2.6, in: (u) => u ** 2.3 };
const KEYS = Object.keys(STAND) as (keyof Pose)[];

/** A pose between two: numbers and places slid, the club's way turned round the great circle, never through his fist. */
function between(a: Pose, b: Pose, k: number): Pose {
  const o = {} as Record<string, unknown>;
  for (const q of KEYS) {
    const x = a[q], y = b[q];
    o[q] = q === 'dir' ? turnToward(norm(x as V3), norm(y as V3), k) : typeof x === 'number' ? mixn(x, y as number, k) : (x as V3).map((v, i) => mixn(v, (y as V3)[i], k));
  }
  return o as unknown as Pose;
}
type More = (t: number, p: Pose) => Pose;
export function beats(long: number, list: readonly Beat[], more?: More, start: Pose = STAND, end: Partial<Pose> = STAND): (t: number) => Pose {
  const at: [number, Pose, Ease][] = [[0, start, 'io']];
  let was = start;
  for (const [t, p, e] of list) { was = { ...was, ...p }; at.push([t, was, e ?? 'io']); }
  if (list[list.length - 1][0] < long) at.push([long, { ...was, ...end }, 'io']);
  return (t) => {
    let p = at[at.length - 1][1];
    if (t <= 0) p = start;
    else for (let i = 1; i < at.length; i++) if (t <= at[i][0]) { p = between(at[i - 1][1], at[i][1], EASE[at[i][2]]((t - at[i - 1][0]) / (at[i][0] - at[i - 1][0]))); break; }
    return more ? more(t, p) : p;
  };
}
const held = (t: number, a: number, b: number): number => sm((t - a) / 0.07) * (1 - sm((t - b + 0.03) / 0.03));
const shiver = (t: number, a: number): V3 => [Math.sin(t * 97) * a, Math.sin(t * 131) * a * 0.6, Math.sin(t * 113) * a * 0.5];
const shaken = (p: Pose, s: V3): Pose => ({ ...p, hip: add(p.hip, s), fistR: add(p.fistR, mul(s, 0.8)), fistL: add(p.fistL, mul(s, -0.6)) });

export interface CaMove {
  name: string; long: number; fps: number; n: number; loop?: boolean;
  /** How far the rules have carried him, his own lengths. */
  carry: (t: number) => number;
  pose: (t: number) => Pose;
  /** When what strikes tears the air, from and to. */
  tears?: readonly (readonly [number, number])[];
  /** Stretches shown at half the pictures; or at a third, a quarter. */
  slow?: readonly (readonly [number, number, number?])[];
  say?: (t: number) => Partial<CaFrame>;
}
const none = (): number => 0;

// --- STANDING: a great slow breath; he looks from one side to the other, slowly ----------------------------------------------------------------------
const IDLE = 2.0;
const idle: CaMove = {
  name: 'idle', long: IDLE, fps: 6, n: 12, loop: true, carry: none,
  pose: (t) => {
    const a = (t / IDLE) * Math.PI * 2, s = Math.sin(a), s2 = Math.sin(a - 0.7);
    return { ...STAND, breath: 0.5 + 0.5 * s, hip: [0, 0.8 * Math.cos(a), -1.2 + 0.7 * s], lean: STAND.lean - 2.2 * s, roll: STAND.roll + 1.2 * Math.cos(a), twist: STAND.twist + 1.5 * s2, hu: STAND.hu + 3 * s2, ht: STAND.ht + 7 * Math.cos(a), jaw: 0.14 + 0.12 * Math.max(0, s2),
      fistR: add(STAND.fistR, [0, -0.6 * s, 1.6 * s]), dir: norm(add(STAND.dir, [0.02 * s2, 0.01 * s, 0.03 * s])), fistL: add(STAND.fistL, [1.2 * s2, 0.4 * s, 0.9 * s]) };
  },
};

// --- HIS WALK: each foot a decision; his weight goes over onto it, and all that hangs on him after ---------------------------------------------------------
// CALM: two things move, his long legs from the hip and his weight going over onto each; the tree lies still on his shoulder, his head stands still, his arm hangs.
// (2.6 tiles a second, two steps in a second: godot/scripts/act1/warchief.gd GAIT_ANEW)
const WALK = 1.0;
export const PACE = (2.6 * 39.191835884530846) / 1.5;
const walk: CaMove = {
  name: 'walk', long: WALK, fps: 14, n: 14, loop: true, carry: (t) => PACE * t,
  pose: (t) => {
    const u = t / WALK, a = u * Math.PI * 2, ST = 0.44;
    const foot = (u0: number, l: number): V3 => {
      const v = ((u0 % 1) + 1) % 1, far = PACE * WALK * ST;
      if (v < ST) return [4 + far * (0.5 - v / ST), l, 5];
      const k = (v - ST) / (1 - ST), e = sm(k / 0.96);
      return [4 + far * (-0.5 + e), l * (1 + 0.1 * Math.sin(Math.PI * k)), 5 + 12 * Math.sin(Math.PI * Math.min(1, k * 1.04)) ** 0.8];
    };
    const roll = Math.cos(a - 0.35), dip = Math.cos(a * 2 - 0.5);
    return { ...STAND, footL: foot(u, 20), footR: foot(u + 0.5, -20), toeL: 8, toeR: -8, breath: 0.5,
      hip: [3, 5 * roll, -4 - 2.6 * dip], lean: 17, roll: -3.6 * roll, twist: -4 - 6 * Math.sin(a - 0.3), hu: 11, ht: 4 + 5 * Math.sin(a - 0.3), hf: 3, jaw: 0.14,
      fistR: add(STAND.fistR, [3, 0, 0]), dir: STAND.dir, fistL: add(STAND.fistL, [3 - 8 * Math.sin(a - 0.6), 1, 1]) };
  },
};

// --- THE SWIPE, his plain blow: off his shoulder and back; flat across at the height of a man's breast, one hand, his whole trunk behind it; nothing hits the
// ground. From his right to his left; and back the other way -----------------------------------------------------------------------------------------------
/** When the tree is square before him, from the start. */
export const SWIPE_HIT = 0.5;
const WIDE: Partial<Pose> = { footL: [20, 23, 5], footR: [-13, -24, 5], toeL: 20, toeR: -34 };
const swipe: CaMove = {
  name: 'attack', long: 1.0, fps: 30, n: 31, carry: none, tears: [[0.4, 0.68]], slow: [[0, 0.36], [0.76, 1.0, 3]],
  pose: beats(1.0, [
    [0.24, { ...WIDE, lean: 10, twist: -46, roll: 5, hip: [-6, -6, -10], fistR: [-6, -56, 68], dir: norm([-0.6, -0.76, 0.24]), hu: 10, ht: 36, jaw: 0.4, fistL: [40, 28, 62], open: 0.8, elR: [-0.3, -0.8, -0.6] }],
    [0.37, { twist: -52, lean: 8, hip: [-8, -7, -12], fistR: [-9, -56, 68] }],
    [0.44, { twist: -26, lean: 18, roll: 2, hip: [2, -3, -13], fistR: [26, -50, 52], dir: norm([0.34, -0.94, 0.02]), ht: 18, jaw: 0.9, fistL: [16, 46, 62], elR: [-0.2, -1, -0.3] }, 'in'],
    [SWIPE_HIT, { twist: 4, lean: 26, roll: 0, hip: [10, 0, -14], fistR: [45, -20, 44], dir: norm([0.95, -0.31, 0]), hu: 6, ht: 2, jaw: 1, fistL: [-10, 52, 62], footL: [28, 23, 5] }, 'lin'],
    [0.65, { twist: 44, lean: 20, roll: -5, hip: [12, 6, -11], fistR: [40, 20, 52], dir: norm([0.2, 0.97, 0.1]), ht: -26, jaw: 0.8, fistL: [-24, 50, 68], footR: [-4, -23, 11], elR: [0.2, -0.7, -0.7] }, 'lin'],
    [0.77, { twist: 58, hip: [12, 8, -9], fistR: [28, 32, 62], dir: norm([-0.5, 0.82, 0.28]), ht: -34, hu: 10 }, 'out'],
    // (its own weight carries it on up and over, back onto his shoulder)
    [0.9, { twist: 8, lean: 12, roll: 2, hip: [5, 2, -5], fistR: [34, -22, 84], dir: norm([-0.5, 0.2, 0.84]), ht: 0, jaw: 0.3, footR: [-4, -21, 9], fistL: [10, 50, 54], elR: STAND.elR }],
  ], (t, p) => shaken(p, shiver(t, 0.7 * held(t, 0.26, 0.38)))),
};
const swipe2: CaMove = {
  name: 'swipe2', long: 1.0, fps: 30, n: 31, carry: none, tears: [[0.4, 0.68]], slow: [[0, 0.36], [0.86, 1.0, 3]],
  pose: beats(1.0, [
    // (across himself: the tree over his left shoulder, his back half turned)
    [0.24, { footL: [-8, 24, 5], footR: [20, -23, 5], toeL: 34, toeR: -20, lean: 14, twist: 48, roll: -5, hip: [-4, 6, -10], fistR: [30, 26, 74], dir: norm([-0.55, 0.78, 0.3]), hu: 12, ht: -34, jaw: 0.4, fistL: [-14, 48, 62], open: 0.7, elR: [0.3, -0.6, -0.7] }],
    [0.37, { twist: 56, lean: 12, hip: [-6, 7, -12], fistR: [26, 28, 74] }],
    [0.44, { twist: 26, lean: 18, roll: -2, hip: [4, 3, -13], fistR: [44, 14, 54], dir: norm([0.4, 0.91, 0.04]), ht: -14, jaw: 0.9 }, 'in'],
    [SWIPE_HIT, { twist: -6, lean: 24, roll: 0, hip: [11, 0, -14], fistR: [46, -18, 45], dir: norm([0.96, 0.27, 0]), hu: 6, ht: 2, jaw: 1, fistL: [20, 50, 60], footR: [28, -23, 5], elR: [-0.2, -1, -0.2] }, 'lin'],
    [0.67, { twist: -46, lean: 16, roll: 5, hip: [10, -7, -11], fistR: [14, -56, 58], dir: norm([-0.1, -0.99, 0.08]), ht: 26, jaw: 0.8, fistL: [38, 34, 62], footL: [-12, 23, 11], elR: [-0.3, -1, -0.2] }, 'lin'],
    [0.86, { twist: -56, hip: [8, -8, -9], fistR: [-6, -56, 70], dir: norm([-0.7, -0.66, 0.28]), ht: 32, hu: 10 }, 'out'],
    [1.0, STAND],
  ], (t, p) => shaken(p, shiver(t, 0.7 * held(t, 0.26, 0.38)))),
};

// --- THE SLAM: head over heels. A whole somersault of a hill, the tree going round with him, and driven upright into the ground out of it ---------------------
const slam: CaMove = {
  name: 'slam', long: 2.2, fps: 30, n: 67, carry: (t) => chiefCarry('slam', t), tears: [[0.42, 0.6], [0.72, 1.04]], slow: [[0, 0.4], [1.24, 2.2, 3]],
  pose: beats(2.2, [
    // (down over his knees, the tree far back behind him in both hands)
    [0.24, { two: 1, fistR: [-6, -38, 44], dir: norm([-0.86, -0.34, -0.36]), lean: 50, twist: -22, hip: [-6, 0, -22], hu: 14, ht: 14, jaw: 0.4, footL: [10, 23, 5], footR: [-8, -23, 5], elL: [0.2, 0.9, -0.6], elR: [-0.5, -1, 0.2] }],
    [0.38, { lean: 56, hip: [-8, 0, -27] }],
    // (thrown up out of it, and up he goes after it)
    [0.5, { fistR: [35, -14, 84], dir: norm([0.66, -0.2, 0.72]), lean: 2, twist: 0, hip: [2, 0, 28], hu: 22, ht: 0, jaw: 1, footL: [4, 21, 12], footR: [-12, -21, 9], toeL: 6, toeR: -6 }, 'io'],
    [0.62, { fistR: [22, -8, 114], dir: norm([0.12, 0, 0.99]), lean: -14, hip: [6, 0, 86], flip: 38, footL: [2, 21, 74], footR: [-10, -21, 70], elR: [0.6, -1, 0.3], elL: [0.6, 1, 0.3] }, 'out'],
    // (over: a ball of him, his knees to his breast)
    [0.72, { flip: 130, lean: 34, hip: [7, 0, 101], fistR: [38, -7, 84], dir: norm([0.42, 0, 0.9]), hu: -10, footL: [24, 20, 112], footR: [18, -20, 110] }, 'lin'],
    [0.85, { flip: 240, lean: 38, hip: [7, 0, 98], footL: [26, 20, 110], footR: [20, -20, 108] }, 'lin'],
    [1.0, { flip: 318, lean: 8, hip: [7, 0, 72], fistR: [20, -7, 110], dir: norm([-0.1, 0, 0.99]), hu: 6, footL: [24, 22, 70], footR: [10, -22, 66] }, 'lin'],
    [0.985, { flip: 350, fistR: [32, -5, 114], dir: norm([0.68, 0, 0.73]), lean: 14, hip: [9, 0, 34], footL: [20, 24, 28], footR: [6, -24, 24], hu: 0 }, 'lin'],
    [1.02, { flip: 360, fistR: [21, -4, 70], dir: norm([0.59, 0, -0.807]), lean: 36, hip: [13, 0, -24], hu: 14, hf: 5, footL: [23, 28, 5], footR: [0, -27, 5], toeL: 26, toeR: -30, elR: [-0.4, -1, 0.3], elL: [-0.4, 1, 0.3] }, 'lin'],
    [1.1, { fistR: [20, -4, 73], lean: 46, hip: [14, 0, -29] }, 'out'], [1.3, { lean: 32, hip: [12, 0, -19], fistR: [21, -4, 70], jaw: 0.7 }],
    // (he sets his foot against it and kicks it loose; it turns over in the air onto his shoulder)
    [1.5, { lean: 12, hip: [2, -5, -8], hu: 4, footL: [38, 4, 30], toeL: 0, jaw: 0.4 }], [1.58, { lean: 18, hip: [2, -5, -12], footL: [35, 5, 33] }],
    [1.7, { two: 0, lean: -10, hip: [0, -4, -2], footL: [54, 14, 24], fistR: [34, -30, 84], dir: norm([0.72, -0.3, 0.62]), fistL: [16, 56, 70], open: 0.8, elR: STAND.elR, elL: STAND.elL, hu: 18, jaw: 0.8 }, 'out'],
    [1.84, { lean: 8, hip: [8, 0, -3], footL: [24, 22, 5], toeL: 14, fistR: [30, -38, 82], dir: norm([-0.1, -0.2, 0.97]), footR: [0, -22, 5] }],
    [2.0, { ...STAND, flip: 360, hip: [11, 0, -7], lean: 18, roll: 6, footL: [18, 20, 5], footR: [4, -22, 5] }, 'in'],
  ], (t, p) => shaken(p, shiver(t, 0.9 * held(t, 0.26, 0.42) + 0.7 * held(t, 1.5, 1.6))), STAND, { ...STAND, flip: 360, hip: [11, 0, 0], footL: [18, 20, 5], footR: [7, -21, 5] }),
};

// --- THE RUSH: down on his knuckles, antlers first. He beats the ground twice; gathers his haunches; gallops, all of him off the floor between one bound and the
// next; and tosses his head up under you, rearing ---------------------------------------------------------------------------------------------------------------
/** The tree along his back, over his right shoulder: nobody drags a weapon. */
const DRAGS: Partial<Pose> = { fistR: [40, -32, 56], dir: norm([-0.93, 0.12, 0.34]), elR: [-0.5, -1, 0.1] };
const KNUCKLES: V3 = [54, 20, 23];
const rush: CaMove = {
  name: 'rush', long: 2.3, fps: 30, n: 70, carry: (t) => chiefCarry('rush', t), tears: [[1.46, 1.64]], slow: [[0, 0.76], [0.78, 1.1, 3], [1.86, 2.3, 3]],
  pose: beats(2.3, [
    [0.2, { ...DRAGS, lean: 62, twist: -4, roll: 0, hip: [-8, 0, -15], hu: 2, ht: 0, hr: 0, hf: 4, jaw: 0.4, fistL: KNUCKLES, open: 0, elL: [-0.4, 1, 0.2], footL: [-2, 23, 5], footR: [-20, -23, 5] }],
    [0.4, { lean: 38, twist: 22, roll: 6, hip: [-8, -4, -8], fistL: [26, 50, 100], elL: [-0.4, 1, 0.3], hu: 12, jaw: 0.8 }, 'out'], [0.52, { lean: 66, twist: -12, roll: 0, hip: [-6, 0, -19], fistL: KNUCKLES, hu: -4 }, 'in'],
    [0.64, { lean: 38, twist: 22, roll: 6, hip: [-9, -4, -8], fistL: [26, 50, 100], hu: 12 }, 'out'], [0.76, { lean: 68, twist: -12, roll: 0, hip: [-8, 0, -20], fistL: KNUCKLES, hu: -6 }, 'in'],
    // (back on his haunches, antlers down)
    [0.94, { lean: 72, twist: 0, hip: [-26, 0, -15], fistL: [46, 22, 24], hu: -14, hf: 0, jaw: 0.5, footL: [-22, 23, 5], footR: [-32, -23, 5] }], [1.13, { hip: [-29, 0, -19], lean: 76, hu: -18 }],
    [1.2, { hip: [4, 0, 2], lean: 60, hu: -8, hf: 6, jaw: 1 }, 'lin'], [1.45, { hip: [160, 0, 2], lean: 62 }, 'lin'],
    // (his feet dug in before him, his head under; and up)
    [1.49, { hip: [166, 0, -20], lean: 56, hu: -30, footL: [192, 22, 5], footR: [184, -22, 5], fistL: [40, 48, 40], fistR: [34, -36, 60] }, 'lin'],
    [1.55, { hip: [174, 0, -2], lean: -8, hu: 40, hf: 3, jaw: 1.1, fistL: [22, 58, 80], open: 1, elL: [-0.4, 1, -0.2], fistR: [24, -46, 92], dir: norm([-0.5, -0.3, 0.8]) }, 'lin'],
    [1.64, { hip: [175, 0, 8], lean: -34, hu: 62, ht: -10, fistL: [0, 62, 108], fistR: [16, -50, 104], dir: norm([0.5, -0.5, 0.7]), footL: [194, 22, 20], footR: [172, -22, 5], elR: [-0.3, -1, 0] }, 'out'],
    [1.74, { lean: -32, hip: [174, 0, 7] }],
    // (and he drops, and the floor knows it)
    [1.88, { lean: 34, hip: [178, 0, -17], hu: 6, ht: 0, jaw: 0.6, fistL: [36, 44, 44], fistR: [30, -40, 76], dir: norm([0.1, -0.3, 0.95]), footL: [188, 22, 5], elR: STAND.elR, elL: STAND.elL }, 'in'],
    [2.04, { ...STAND, hip: [178, 0, -6], lean: 16, roll: 5, footL: [185, 20, 5], footR: [174, -21, 5] }],
  ], (t, p) => {
    let q = shaken(p, shiver(t, 1.0 * held(t, 0.92, 1.13)));
    if (t > 1.15 && t < 1.49) {
      // (THE GALLOP: his hand and the haunches by turns, and between them nothing of him on the floor)
      const u = (t - 1.15) / 0.165, at = q.hip[0], k = sm((t - 1.15) / 0.04) * (1 - sm((t - 1.455) / 0.03));
      const beat = (u0: number, far: number): readonly [number, number] => { const v = ((u0 % 1) + 1) % 1; return v < 0.45 ? [far * (0.5 - v / 0.45), 0] : [far * (-0.5 + (v - 0.45) / 0.55), Math.sin(Math.PI * (v - 0.45) / 0.55)]; };
      const [bx, bz] = beat(u + 0.25, 62), [cx, cz] = beat(u + 0.12, 60), [hx, hz] = beat(u + 0.72, 44), mix = (a: V3, b: V3): V3 => a.map((v, i) => mixn(v, b[i], k)) as unknown as V3;
      const s = Math.sin(u * Math.PI * 2);
      q = { ...q, footL: mix(q.footL, [at + 6 + bx, 20, 5 + 24 * bz]), footR: mix(q.footR, [at + cx, -21, 5 + 24 * cz]), fistL: mix(q.fistL, [44 + hx, 24, 25 + 26 * hz]), hip: [q.hip[0], q.hip[1], q.hip[2] + 9 * k * (0.5 + 0.5 * s)], lean: q.lean + 11 * k * Math.cos(u * Math.PI * 2) };
    }
    return q;
  }, STAND, { ...STAND, hip: [178, 0, 0], footL: [185, 20, 5], footR: [174, -21, 5] }),
};

// --- THE HILL: head, arms and legs drawn in under his mantle, and he is a hill of dry grass; and rolls ------------------------------------------------------
const CURLS: Partial<Pose> = { lean: 72, twist: 0, roll: 0, hip: [-12, 0, -26], fistL: [42, 22, 28], fistR: [26, -30, 42], dir: norm([-0.93, 0.1, 0.36]), hu: -40, ht: 0, hr: 0, jaw: 0, open: 0, footL: [10, 19, 5], footR: [6, -19, 5], elL: [-0.2, 1, 0], elR: [-0.3, -1, 0.2] };
/** From this moment on he is the hill. */
const CURLED = 0.44;
const hill: CaMove = {
  name: 'hill', long: 0.72, fps: 30, n: 22, carry: none, slow: [[0, 0.3]],
  pose: beats(0.72, [
    [0.17, { lean: -12, hip: [-3, 0, 5], hu: 24, ht: 0, jaw: 0.7, fistL: [20, 56, 92], open: 1, fistR: [24, -46, 88], dir: norm([-0.6, -0.4, 0.7]), footL: [9, 22, 5], footR: [-6, -23, 5], elL: [-0.4, 1, -0.2] }],
    [0.36, { ...CURLS, lean: 60, hip: [-8, 0, -18] }, 'in'], [0.44, CURLS, 'lin'],
  ], undefined, STAND, {}),
  say: (t) => (t < CURLED ? {} : { ball: { roll: -14 + 30 * sm((t - CURLED) / 0.28) - 16 * sm((t - 0.6) / 0.12), squash: t < 0.5 ? 1 - 0.5 * (t - CURLED) / 0.06 : 0.5 - 0.6 * sm((t - 0.5) / 0.14) + 0.1 * sm((t - 0.64) / 0.08) } }),
};
const roll: CaMove = { name: 'roll', long: 14 / 24, fps: 24, n: 14, loop: true, carry: none, pose: () => STAND, say: (t) => ({ ball: { roll: (t / (14 / 24)) * 360, squash: 0 } }) };
/** Out of it on his feet, nothing struck: hands, head, legs, and up. */
const unroll: CaMove = {
  name: 'unroll', long: 0.6, fps: 20, n: 13, carry: none,
  pose: beats(0.6, [[0.14, CURLS], [0.34, { lean: 34, hip: [-3, 0, -14], hu: 8, jaw: 0.6, fistL: [34, 40, 40], fistR: [30, -40, 60], dir: norm([-0.7, -0.1, 0.7]) }]], undefined, { ...STAND, ...CURLS }),
  say: (t) => (t < 0.14 ? { ball: { roll: 330 + 200 * t, squash: 3 * t } } : {}),
};
/** SPENT (the trolls' city): all he had, and nobody struck: his feet wide, his tree let down beside him, his other arm hanging, his mantle fallen open off his breast; he heaves for breath, mouth
 *  open, his head going up and down with it; three breaths, and he has himself in hand again. */
const SPENT = 1.8, SAGS: Partial<Pose> = { lean: -3, twist: 0, roll: 0, hip: [-4, 0, -9], hu: 10, ht: 0, hr: 0, jaw: 0.9, fistL: [8, 66, 46], open: 1, fistR: [6, -64, 42], dir: norm([0.3, -0.8, -0.5]), footL: [14, 27, 5], footR: [4, -28, 5], toeL: 20, toeR: -20, elL: [-0.4, 1, 0], elR: [-0.4, -1, 0] };
const winded: CaMove = {
  name: 'winded', long: SPENT, fps: 14, n: 26, carry: none,
  pose: beats(SPENT, [[0.22, SAGS, 'in'], [SPENT - 0.34, SAGS], [SPENT - 0.18, { ...SAGS, jaw: 0.1, hu: -4, ht: 16, lean: 10 }]], (t, p) => {
    const k = sm((t - 0.06) / 0.14) * (1 - sm((t - SPENT + 0.26) / 0.14)), a = ((t - 0.22) / 0.59) * Math.PI * 2, up = Math.cos(a);
    return { ...p, breath: 0.5 + 0.5 * k * up, lean: p.lean - 9 * k * up, hu: p.hu + 14 * k * up, jaw: p.jaw + 0.25 * k * up, hip: [p.hip[0], p.hip[1], p.hip[2] + 2.6 * k * up], fistL: add(p.fistL, [2 * k * up, 1.5 * k * up, 3 * k * up]), fistR: add(p.fistR, [2 * k * up, -1.5 * k * up, 2 * k * up]) };
  }, STAND, {}),
};
/** Into what does not give: flat against it, open, sitting, his head going round; shakes it; and up. */
export const DAZED = 2.0;
const SITS: Partial<Pose> = { lean: -8, twist: 8, roll: -8, hip: [-10, 0, -27], hu: 26, ht: -14, hr: -20, hf: 0, jaw: 0.5, fistL: [2, 52, 34], open: 1, fistR: [8, -46, 36], dir: norm([0.5, -0.86, 0.1]), footL: [28, 26, 5], footR: [26, -25, 5], toeL: 30, toeR: -30, elL: [-0.6, 0.8, 0], elR: [-0.6, -0.8, 0] };
const dazed: CaMove = {
  name: 'dazed', long: DAZED + 0.6, fps: 14, n: 37, carry: none, slow: [[0.6, 1.7]],
  pose: beats(DAZED + 0.6, [[0.16, { ...SITS, lean: 20, hu: -10 }], [0.34, { ...SITS, lean: -20, hu: 40, hr: 10 }, 'out'], [0.6, SITS], [DAZED - 0.3, SITS],
    [DAZED - 0.14, { ht: 28, hu: 8, jaw: 0.1 }, 'lin'], [DAZED, { ht: -26 }, 'lin'], [DAZED + 0.12, { ht: 14, lean: 24, hip: [2, 0, -24], fistL: [36, 40, 26] }], [DAZED + 0.36, { lean: 28, twist: 0, roll: 0, hr: 0, ht: 0, hip: [2, 0, -10], footL: [12, 21, 5], footR: [0, -22, 5], fistR: [30, -40, 66], dir: norm([-0.4, -0.3, 0.86]) }]], (t, p) => {
    // (his head goes round slowly, and he after it)
    const k = sm((t - 0.5) / 0.2) * (1 - sm((t - DAZED + 0.35) / 0.1)), a = (t - 0.5) * Math.PI * 2 * 0.9;
    return { ...p, ht: p.ht + 20 * k * Math.sin(a), hu: p.hu + 10 * k * Math.cos(a), hr: p.hr + 14 * k * Math.sin(a + 0.8), roll: p.roll + 4 * k * Math.sin(a - 0.5), lean: p.lean + 3 * k * Math.cos(a - 0.5) };
  }, { ...STAND, ...CURLS }),
  say: (t) => (t < 0.1 ? { ball: { roll: 0, squash: 0.9 } } : {}),
};

// --- THE UPROOTING: his own tree driven into the ground beside him; both arms round another; out with it, his back does it; round with it over his head; and thrown --
/** (its moments: godot/scripts/act1/chief_anew_fight.gd UP) */
export const UP = { plant: 0.4, out: 1.3, thrown: 2.16, takes: 2.92, long: 3.3 } as const;
const HOLDS: V3 = norm([0.5, 0, 0.87]);
const uproot: CaMove = {
  name: 'uproot', long: UP.long, fps: 30, n: 100, carry: none, slow: [[0, 0.36], [0.44, 0.9, 3], [0.93, 1.26], [1.54, 2.0], [2.3, 3.3, 3]],
  pose: beats(UP.long, [
    [0.24, { lean: -6, twist: -10, hip: [0, 0, 4], fistR: [20, -46, 108], dir: norm([-0.05, -0.05, 1]), hu: 20, jaw: 0.5 }], [UP.plant, { lean: 26, twist: -6, hip: [2, -2, -12], fistR: [22, -46, 46], dir: norm([0.06, -0.06, 1]), hu: 0 }, 'in'], [0.5, { fistR: [22, -46, 48] }],
    [0.78, { lean: 32, twist: 0, hip: [0, 0, -14], fistR: [50, -14, 52], fistL: [48, 14, 40], dir: HOLDS, open: 0.4, elL: [-0.3, 1, 0], elR: [-0.3, -1, 0], footL: [16, 24, 5], footR: [14, -25, 5], toeL: 24, toeR: -24 }],
    [0.92, { two: 1, lean: 46, hip: [-4, 0, -22], fistR: [47, -4, 42], hu: 14, jaw: 0.9 }], [1.22, { lean: 34, hip: [-9, 0, -22], fistR: [45, -4, 48], hu: 26, jaw: 1.1 }],
    // (it comes)
    [UP.out + 0.04, { lean: -6, hip: [-14, 0, -4], fistR: [36, -6, 84], dir: norm([0.2, 0, 0.98]), hu: 30, footL: [10, 24, 5], footR: [2, -25, 5] }, 'in'],
    [1.52, { lean: -20, turn: 30, hip: [-8, 0, 1], fistR: [4, -8, 116], dir: norm([-0.5, 0.05, 0.86]), hu: 20, jaw: 0.6, elL: [0.8, 1, 0.3], elR: [0.7, -1, 0.3] }],
    [1.82, { turn: 180, footL: [20, 21, 5], footR: [-14, -22, 5], fistR: [-2, -10, 118], dir: norm([-0.93, 0.05, 0.3]) }], [2.04, { lean: -34, hip: [-14, 0, -4], fistR: [-10, -10, 114], dir: norm([-0.96, 0.05, 0.02]), hu: 30, jaw: 1 }],
    [UP.thrown, { two: 0, lean: 38, twist: 14, hip: [16, 0, -12], fistR: [56, -14, 62], fistL: [50, 22, 56], open: 1, hu: 4, footL: [34, 20, 5], footR: [-18, -22, 9] }, 'in'], [2.32, { lean: 46, hip: [18, 0, -15], fistR: [54, -16, 46], fistL: [48, 26, 42] }, 'out'],
    [2.7, { turn: 360, lean: 14, twist: -6, hip: [2, 0, -4], footL: [8, 21, 5], footR: [-4, -22, 5], fistR: [18, -46, 56], fistL: [22, 46, 54], open: 0.6, jaw: 0.2, elL: STAND.elL, elR: STAND.elR }],
    // (and takes his own again)
    [UP.takes, { lean: 24, twist: -10, hip: [2, -2, -12], fistR: [22, -46, 48], dir: norm([0.06, -0.06, 1]), hu: 0 }], [3.08, { lean: -4, hip: [0, 0, 2], fistR: [24, -44, 92], dir: norm([-0.2, -0.1, 0.97]), hu: 14 }, 'out'],
  ], (t, p) => shaken(p, shiver(t, 1.5 * held(t, 0.94, 1.28))), STAND, { ...STAND, turn: 360 }),
  say: (t) => ({ bare: t > UP.plant + 0.04 && t < UP.takes, more: t > UP.out && t < UP.thrown ? (b, M, r) => { const d = norm(r.dir), b0 = at3(r.fistR, d, t < 1.5 ? -30 : -30 + 0 * t); pineInto(b, M, b0, d); } : undefined }),
};
/** The same in the trolls' city: a tree of the jungle in his hands (troll_city.ts). */
const uproot2: CaMove = { ...uproot, name: 'uproot2', say: (t) => ({ ...uproot.say!(t), more: t > UP.out && t < UP.thrown ? (b, M, r) => { const d = norm(r.dir); treeInto(b, M, at3(r.fistR, d, -30), d); } : undefined }) };

// --- THE MEAL: he sits down to it, facing us over his fire, the tree across his knees; a bite is his whole back; struck out of his hand, he looks after it ---------
export const MEAL = { sits: 0.5, bite: 1.2, flung: 1.5 } as const;
const EATS: Partial<Pose> = { hip: [-4, 0, -27], lean: 20, twist: 4, roll: 0, hu: 4, ht: 6, hr: 0, jaw: 0.3, footL: [27, 22, 5], footR: [27, -22, 5], toeL: 26, toeR: -26, fistR: [30, -34, 34], dir: norm([0.1, 0.95, 0.3]), fistL: [38, 62, 24], elL: [-0.2, 1, -0.2], elR: [-0.5, -1, 0] };
const meal: CaMove = {
  name: 'meal', long: MEAL.sits + MEAL.bite + MEAL.flung, fps: 16, n: 52, carry: none, slow: [[2.2, 2.9, 3]],
  pose: beats(MEAL.sits + MEAL.bite + MEAL.flung, [
    [MEAL.sits, EATS], [0.72, { jaw: 1, fistL: [40, 56, 24], hu: 2 }], [0.86, { jaw: 0.1, lean: 24 }, 'in'], [1.1, { lean: 8, twist: 14, hu: 20, ht: -16, fistL: [38, 70, 18], jaw: 0 }, 'out'], [1.25, { jaw: 0.4, lean: 14, twist: 6, ht: 0 }], [1.4, { jaw: 0.05 }], [1.55, { jaw: 0.35 }], [MEAL.sits + MEAL.bite, EATS],
    // (out of his hand; his head goes after it as it flies and bounces; the hand still up, the mouth open; he looks at it; and then at you)
    [1.82, { lean: 6, twist: 24, hu: 26, ht: 40, jaw: 0.9, fistL: [16, 62, 84], open: 1, elL: [-0.2, 1, -0.4] }, 'out'], [2.12, { lean: 16, twist: 26, hu: 14, ht: 54, hr: 10, fistL: [28, 58, 62], jaw: 0.7 }], [2.3, { hu: 2, lean: 20, jaw: 0.5, fistL: [32, 52, 44] }], [2.76, { hu: -2, lean: 22 }],
    [3.0, { twist: 0, ht: 0, hr: 0, hu: -6, lean: 28, jaw: 0.15, fistL: [36, 36, 36], open: 0.3 }], [3.2, { hu: -8, lean: 30, jaw: 0.3 }],
  ], undefined, STAND, {}),
  say: (t) => ({ meat: t > 0.3 && t <= MEAL.sits + MEAL.bite + 0.01 ? 'up' : false }),
};
/** The same in the trolls' city: the roast off his own spit in his fist (chief_jungle_meat.ts). */
const meal2: CaMove = { ...meal, name: 'meal2', say: (t) => ({ ...meal.say!(t), haunch: inHisFist }) };
/** THE FURY after it: up, a roar with his whole breast; and blind, straight, the tree over his head. */
export const FURY = { up: 0.55, run: 0.5 } as const;
const fury: CaMove = {
  name: 'fury', long: FURY.up + FURY.run, fps: 20, n: 21, carry: none,
  pose: (t) => {
    const up = beats(FURY.up, [[0.16, { lean: 40, hip: [-2, 0, -20], hu: -10, jaw: 0.3, fistL: [40, 28, 40], fistR: [20, -46, 66], dir: norm([-0.5, -0.4, 0.76]) }], [0.34, { lean: -26, hip: [-4, 0, 6], hu: 46, jaw: 1.15, fistL: [6, 62, 104], open: 1, fistR: [4, -56, 104], dir: norm([-0.3, -0.5, 0.8]), footL: [8, 24, 5], footR: [-8, -24, 5], elL: [-0.5, 0.6, -1], elR: [-0.5, -0.6, -1] }, 'out']], undefined, STAND, { lean: 30 });
    if (t <= FURY.up) return up(t);
    const u = (t - FURY.up) / FURY.run, a = u * Math.PI * 2, foot = (u0: number, l: number): V3 => { const v = ((u0 % 1) + 1) % 1; return v < 0.4 ? [6 + 52 * (0.5 - v / 0.4), l, 5] : [6 + 52 * (-0.5 + sm((v - 0.4) / 0.6)), l, 5 + 20 * Math.sin(Math.PI * (v - 0.4) / 0.6)]; };
    return { ...STAND, lean: 34, twist: 8 * Math.sin(a), roll: -4 * Math.cos(a), hip: [6, 3 * Math.cos(a), -7 + 5 * Math.abs(Math.sin(a))], hu: 14, hf: 6, ht: 0, jaw: 1.1, footL: foot(u, 20), footR: foot(u + 0.5, -21), toeL: 8, toeR: -8,
      fistR: [-2, -46, 100 + 4 * Math.sin(a * 2)], dir: norm([-0.7, -0.4, 0.6]), fistL: [54, 28 + 5 * Math.sin(a), 70 + 5 * Math.cos(a)], open: 1, elL: [-0.3, 1, 0], elR: [0.2, -1, 0.3] };
  },
  say: () => ({ rage: 1 }),
};

// --- STRUCK; HIS DEATH ----------------------------------------------------------------------------------------------------------------------------------------
const reel: CaMove = {
  name: 'reel', long: 0.3, fps: 30, n: 10, carry: none,
  pose: beats(0.3, [[0.08, { lean: -10, twist: 12, hip: [-5, 0, 2], hu: 26, ht: -14, jaw: 0.85, fistL: [24, 42, 66], open: 0.7, fistR: [14, -53, 62], dir: norm([-0.3, -0.46, 0.84]) }, 'out']]),
};

// --- HIS END: A HILL LIES DOWN AGAIN ----------------------------------------------------------------------------------------------------------------------------
/** Its moments (godot/scripts/act1/chief_anew_end.gd has the same): two heavy steps back; his left hand on a pine; it gives; it lies; he sits; his breath; he settles; he is still. */
export const END = { step1: 0.15, step2: 0.65, pine: 0.9, gives: 1.52, lies: 2.2, sits: 2.3, breath: 3.1, settles: 4.1, still: 6.0 } as const;
/** How far his two steps carry him back, his own lengths; where the pine he holds by stands from him then: before him (behind him, less than 0) and to his left. */
export const END_BACK = 48, END_PINE = [-4, 72] as const;
const endCarry = (t: number): number => -END_BACK * (0.42 * sm(t / 0.2) + 0.58 * sm((t - 0.28) / 0.4));
const B = -END_BACK;
/** Down on his fists: his back the hill, his brow and his antlers in the ground. */
const LAIN: Partial<Pose> = { hip: [B - 4, 0, -27], lean: 82, twist: 0, roll: -3, hu: -42, ht: 8, hr: 26, hf: 5, jaw: 0, fistL: [44, 36, 33], open: 0, fistR: [40, -40, 33], dir: norm([0.52, -0.85, -0.06]), footL: [B + 22, 27, 5], footR: [B + 20, -27, 5], toeL: 34, toeR: -34, elL: [-0.5, 1, 0.1], elR: [-0.5, -1, 0.1] };
const end: CaMove = {
  name: 'end', long: END.still, fps: 30, n: 181, carry: endCarry, slow: [[0, 2.4, 2], [2.4, 3.2, 3], [3.2, 4.6, 5], [4.6, 6.0, 6]],
  pose: beats(END.still, [
    // (the last blow: his head thrown back, his foot goes back under him, and the ground feels it; the other after it)
    [0.09, { lean: -20, twist: 14, roll: 3, hip: [-11, 0, 0], hu: 40, ht: -10, jaw: 1, fistL: [6, 58, 84], open: 1, footR: [-24, -23, 13], elL: [-0.4, 1, -0.2], fistR: [16, -48, 70], dir: norm([-0.62, -0.34, 0.7]) }, 'out'],
    [END.step1, { hip: [-19, -3, -9], lean: -10, footR: [-33, -24, 5] }, 'in'],
    [0.34, { hip: [-26, -5, -7], lean: -14, roll: 7, hu: 30, jaw: 0.7, footL: [-14, 24, 17], fistL: [10, 62, 74] }],
    [0.56, { hip: [B + 9, 2, -4], roll: 0, footL: [B - 10, 26, 13], lean: -8, fistL: [4, 64, 82], ht: 26, hu: 20 }, 'lin'],
    [END.step2, { hip: [B + 2, 4, -12], roll: -4, lean: 6, footL: [B - 12, 25, 5], footR: [B + 14, -24, 5], hu: 10 }, 'in'],
    // (his hand flat to the pine's trunk; his whole weight goes over onto it; he breathes)
    [END.pine, { hip: [B - 1, 8, -10], twist: 16, roll: -10, lean: 10, fistL: [-1, 52, 84], open: 0.85, ht: 34, hu: 4, jaw: 0.5, elL: [-0.6, 0.5, -0.9], fistR: [28, -36, 62], dir: norm([-0.7, -0.2, 0.68]) }],
    [1.3, { hip: [B - 1, 11, -12], roll: -15, lean: 17, hu: -14, ht: 14, jaw: 0.35 }], [END.gives, { hip: [B - 1, 12, -13], roll: -16, lean: 18 }],
    // (it gives: his arm goes after it into nothing, his knees go; and down he sits)
    [1.74, { hip: [B - 2, 15, -13], roll: -24, lean: 6, twist: 22, fistL: [-10, 72, 66], open: 1, ht: 40, hu: 16, jaw: 0.9, elL: [-0.4, 0.8, -0.5] }, 'in'],
    [2.02, { hip: [B - 3, 8, -10], roll: -6, lean: -12, twist: 8, hu: 30, ht: 6, fistL: [10, 62, 82], fistR: [26, -48, 66], dir: norm([0.1, -0.62, 0.78]), footL: [B + 8, 26, 8] }, 'out'],
    [END.sits, { hip: [B - 5, 0, -28], roll: 0, lean: 12, twist: 0, hu: -6, ht: 0, jaw: 0.6, fistL: [16, 54, 40], open: 0.8, fistR: [26, -46, 35], dir: norm([0.5, -0.86, 0.02]), footL: [B + 24, 27, 5], footR: [B + 22, -27, 5], toeL: 34, toeR: -34 }, 'in'],
    [2.42, { hip: [B - 5, 0, -30], lean: 28, hu: -26, jaw: 0.1 }, 'out'], [2.6, { hip: [B - 5, 0, -27], lean: 10, hu: 8, jaw: 0.5 }],
    // (he looks up once, at the light; and lets his breath go, all of it, and sinks forward with it)
    [END.breath, { lean: 6, hu: 16, ht: -6, jaw: 0.35, fistL: [22, 46, 40] }],
    [3.55, { lean: 34, hu: -8, ht: 0, fistL: [40, 38, 34], fistR: [36, -40, 34], open: 0.2, dir: LAIN.dir, elL: LAIN.elL, elR: LAIN.elR }],
    [4.7, { ...LAIN }], [END.still, { ...LAIN, lean: 84 }],
  ], (t, p) => shaken(p, shiver(t, 1.2 * held(t, 0.95, END.gives) + 0.5 * held(t, 3.2, 4.3))), STAND, {}),
  say: (t) => ({
    rimless: true, sunk: sm((t - 3.7) / 0.8), shut: 0.35 * sm((t - 1.0) / 0.4) * (1 - sm((t - 1.5) / 0.1)) + sm((t - 3.1) / 0.5),
    // (his back goes up on the last breath he takes, higher than ever; and down, slowly, a little under what it was)
    swell: t < 2.5 ? 0 : t < 3.3 ? sm((t - 2.5) / 0.8) : 1 - sm((t - 3.3) / 2.4),
  }),
};
// (WHERE NO PINE STANDS NEAR HIM it is his own tree he holds himself by: he stands it on its roots at his right hand and hangs on it with all his weight; it breaks under him, the
// lower half goes over beside him and lies, the stub stays in his fist)
const SNAP = 20, STOOD: V3 = [B + 33, -38, 0], AWAY: V3 = norm([0.3, -0.95, 0]);
const endown: CaMove = {
  ...end, name: 'endown',
  pose: beats(END.still, [
    [0.09, { lean: -20, twist: 14, roll: 3, hip: [-11, 0, 0], hu: 40, ht: -10, jaw: 1, fistL: [6, 58, 84], open: 1, footR: [-24, -23, 13], elL: [-0.4, 1, -0.2], fistR: [16, -48, 70], dir: norm([-0.62, -0.34, 0.7]) }, 'out'],
    [END.step1, { hip: [-19, -3, -9], lean: -10, footR: [-33, -24, 5] }, 'in'],
    [0.34, { hip: [-26, -5, -7], lean: -14, roll: 7, hu: 30, jaw: 0.7, footL: [-14, 24, 17], fistL: [10, 62, 74], fistR: [30, -48, 92], dir: norm([0.3, -0.62, 0.7]) }],
    [0.56, { hip: [B + 9, 2, -4], roll: 0, footL: [B - 10, 26, 13], lean: -6, fistL: [16, 54, 84], ht: 10, hu: 16, fistR: [44, -34, 88], dir: norm([0.72, -0.4, -0.5]) }, 'lin'],
    [END.step2, { hip: [B + 2, 0, -12], lean: 6, footL: [B - 12, 25, 5], footR: [B + 14, -24, 5], hu: 6, fistR: [33, -40, 80], dir: norm([0.06, 0.02, -1]), fistL: [26, 46, 56], open: 0.6 }, 'in'],
    // (down on its roots; and he on it, his head hanging, his other hand on his knee)
    [END.pine, { hip: [B - 1, -4, -11], lean: 16, roll: 6, twist: -8, fistR: [34, -34, 79], dir: norm([0, 0, -1]), hu: -10, ht: -16, jaw: 0.5, fistL: [25, 33, 42], open: 0.3, elL: [-0.1, 1, 0.2], elR: [-0.5, -1, -0.4] }],
    [1.3, { hip: [B, -8, -15], lean: 24, roll: 11, hu: -24, jaw: 0.35, fistR: [33, -30, 83] }], [END.gives, { hip: [B + 1, -9, -16], lean: 26, roll: 13, fistR: [32, -29, 84] }],
    // (it breaks: he goes after his hands, catches himself, and goes over backward onto his haunches)
    [1.7, { hip: [B + 2, -10, -15], lean: 24, roll: 22, hu: 14, ht: -30, jaw: 0.95, fistR: [34, -58, 50], dir: norm([0.35, -0.75, -0.55]), fistL: [20, 58, 76], open: 1 }, 'in'],
    [2.02, { hip: [B, -2, -11], lean: -10, roll: 0, twist: 0, hu: 30, ht: 0, fistL: [14, 60, 80], fistR: [24, -52, 72], dir: norm([0.4, -0.6, 0.7]), footL: [B + 8, 26, 8], elL: [-0.5, 1, 0.1], elR: [-0.5, -1, 0.1] }, 'out'],
    [END.sits, { hip: [B - 5, 0, -28], roll: 0, lean: 12, twist: 0, hu: -6, ht: 0, jaw: 0.6, fistL: [16, 54, 40], open: 0.8, fistR: [18, -52, 36], dir: norm([0.5, -0.8, 0.3]), footL: [B + 24, 27, 5], footR: [B + 22, -27, 5], toeL: 34, toeR: -34 }, 'in'],
    [2.42, { hip: [B - 5, 0, -30], lean: 28, hu: -26, jaw: 0.1 }, 'out'], [2.6, { hip: [B - 5, 0, -27], lean: 10, hu: 8, jaw: 0.5 }],
    [END.breath, { lean: 6, hu: 16, ht: -6, jaw: 0.35, fistL: [22, 46, 40] }],
    [3.55, { lean: 34, hu: -8, ht: 0, fistL: [40, 38, 34], fistR: [36, -40, 34], open: 0.2, dir: LAIN.dir, elL: LAIN.elL, elR: LAIN.elR }],
    [4.7, { ...LAIN }], [END.still, { ...LAIN, lean: 84 }],
  ], (t, p) => shaken(p, shiver(t, 1.0 * held(t, 0.95, END.gives) + 0.5 * held(t, 3.2, 4.3))), STAND, {}),
  say: (t) => {
    const o = end.say!(t);
    if (t < END.gives) return o;
    // (over, about its roots: slowly, then all at once; a last roll as it lies)
    const k = clamp((t - END.gives) / 0.5) ** 1.9, a = k * 1.52 - 0.09 * Math.sin(clamp((t - END.gives - 0.5) / 0.22) * Math.PI), d: V3 = [-AWAY[0] * Math.sin(a), -AWAY[1] * Math.sin(a), -Math.cos(a)], root: V3 = [STOOD[0] - endCarry(t), STOOD[1], 2 + 8 * k];
    return { ...o, broke: { at: SNAP, d, h: add(root, mul(d, -68)) } };
  },
};
// (FELLED WHILE HE ROLLS: he rolls out and lies still, a hill already (chief_anew_end.gd); an arm comes out of it, and his head, for his last breath; and he sinks as ever.
// Its beginning is END's 2.2: from there on their moments are the same)
export const HILL_FROM = 2.2;
const here = (p: Pose): Pose => ({ ...p, hip: [p.hip[0] - B, p.hip[1], p.hip[2]], footL: [p.footL[0] - B, p.footL[1], p.footL[2]], footR: [p.footR[0] - B, p.footR[1], p.footR[2]] });
const LAIN0: Partial<Pose> = { ...LAIN, hip: [-4, 0, -27], footL: [22, 27, 5], footR: [20, -27, 5] };
const endhill: CaMove = {
  name: 'endhill', long: END.still - HILL_FROM, fps: 30, n: 115, carry: none, slow: [[0, 1.0, 2], [1.0, 2.4, 5], [2.4, 3.8, 6]],
  pose: beats(END.still - HILL_FROM, [
    [0.12, { ...CURLS, lean: 76, hip: [-12, 0, -28] }, 'out'], [0.3, CURLS],
    [0.62, { lean: 56, hu: -8, ht: 16, jaw: 0.5, hip: [-9, 0, -26], fistL: [34, 56, 52], open: 1, elL: [-0.2, 1, -0.3], fistR: [36, -40, 34], dir: LAIN.dir, footL: [16, 24, 5], footR: [14, -24, 5], toeL: 30, toeR: -30 }, 'out'],
    [0.95, { lean: 40, hu: 10, ht: 4, jaw: 0.35, hip: [-6, 0, -26], fistL: [36, 48, 38], open: 0.7 }],
    [1.5, { ...LAIN0, lean: 48, hu: -14, open: 0.2 }], [2.5, LAIN0], [3.8, { ...LAIN0, lean: 84 }],
  ], (t, p) => shaken(p, shiver(t, 0.5 * held(t, 1.0, 2.1))), { ...STAND, ...CURLS }, {}),
  // (the ball goes flat under its own weight first)
  say: (t) => ({ rimless: true, ball: t < 0.12 ? { roll: 0, squash: 0.5 + 6 * t } : undefined, sunk: sm((t - 1.5) / 0.8), shut: sm((t - 0.95) / 0.5), swell: t < 0.35 ? 0 : t < 1.1 ? sm((t - 0.35) / 0.75) : 1 - sm((t - 1.1) / 2.4) }),
};
/** As he lies: one picture, for as long as he is there. */
const still = (name: string, m: CaMove): CaMove => ({ name, long: 1 / 30, fps: 30, n: 1, carry: () => 0, pose: () => here(m.pose(END.still)), say: () => m.say!(END.still) });
const lain = still('lain', end), lainown = still('lainown', endown);

export const CA_MOVES: Readonly<Record<string, CaMove>> = { idle, walk, attack: swipe, reel, slam, rush, swipe2, hill, roll, unroll, dazed, uproot, meal, fury, end, lain, endown, lainown, endhill, uproot2, winded, meal2 };
export const CA_LISTS = ['idle', 'walk', 'attack', 'reel', 'slam', 'rush', 'swipe2', 'hill', 'roll', 'unroll', 'dazed', 'uproot', 'meal', 'fury', 'end', 'lain', 'endown', 'lainown', 'endhill', 'uproot2', 'winded', 'meal2'] as const;

/** Frame `i` of a list is shown by the picture of this one. */
export function shownAs(m: CaMove, i: number): number {
  const t = i / m.fps;
  for (const [a, b, z = 2] of m.slow ?? []) if (t >= a && t < b - 1e-6 && i !== m.n - 1) { const from = Math.ceil(a * m.fps - 1e-6); return from + z * Math.floor((i - from) / z); }
  return i;
}
/** HIS LEGS ARE AS LONG AS THEY ARE: over a foot that stands he comes down as far as it asks; a foot in the air is drawn up after him. */
const LEG = 32.2;
export function onHisFeet(p0: Pose): Pose {
  let p = p0;
  const far = (f: V3, s: number, z: number): number => { const h = Math.hypot(f[0] - p.hip[0] + 2, f[1] - p.hip[1] - s * 15); return h < LEG - 4 ? 36 + p.hip[2] - z - f[2] - Math.sqrt(LEG * LEG - h * h) : 0; };
  const down = Math.max(0, p.footL[2] < 5.6 ? far(p.footL, 1, 0) : 0, p.footR[2] < 5.6 ? far(p.footR, -1, 0) : 0);
  if (down > 0) p = { ...p, hip: [p.hip[0], p.hip[1], p.hip[2] - down], fistR: [p.fistR[0], p.fistR[1], p.fistR[2] + down], fistL: [p.fistL[0], p.fistL[1], p.fistL[2] + down * 0.5] };
  const near = (f: V3, s: number): V3 => { const j: V3 = [p.hip[0] - 2, p.hip[1] + s * 15, p.hip[2] + 36], d = sub(f, j), L = Math.hypot(...d); return L > LEG ? add(j, mul(d, LEG / L)) : f; };
  return { ...p, footL: near(p.footL, 1), footR: near(p.footR, -1) };
}
/** His pose over the floor point under him. */
export function poseOf(m: CaMove, t: number): Pose {
  const p = m.pose(m.loop ? ((t % m.long) + m.long) % m.long : clamp(t, 0, m.long)), d = m.loop ? 0 : m.carry(t);
  return onHisFeet(d ? { ...p, hip: [p.hip[0] - d, p.hip[1], p.hip[2]], footL: [p.footL[0] - d, p.footL[1], p.footL[2]], footR: [p.footR[0] - d, p.footR[1], p.footR[2]] } : p);
}

/** WHAT HANGS, for every picture of a move: weights on springs, dragged by where they are fixed; stepped 120 times a second. */
const HUNG = new Map<string, Hang[]>();
export function hangsOf(m: CaMove, key = m.name): Hang[] {
  const got = HUNG.get(key);
  if (got) return got;
  const dt = 1 / 120, lead = m.loop ? m.long * 3 : 0.4, out: Hang[] = [], cl = (v: number, a: number): number => Math.max(-a, Math.min(a, v));
  const where = (t: number): V3[] => { const p = poseOf(m, t), r = rigOf(p), d = m.carry(m.loop ? t : clamp(t, 0, m.long)); return [r.T([24, 0, 47]), add(r.head.c, mul(r.head.f, 5)), r.T([-22, 8, 44]), add([0, 0, 36], p.hip)].map(flipped(p)).map((q) => [q[0] + d, q[1], q[2]] as V3); };
  // [how fast it swings (a second), how it dies down, how far at most, how much of its fixing's pull it feels]
  const SP = [[2.7, 0.24, 5.5, 0.95], [4.4, 0.2, 2.8, 0.75], [1.7, 0.28, 13, 0.9], [2.4, 0.4, 11, 1]] as const;
  const x: number[][] = SP.map(() => [0, 0, 0]), v: number[][] = SP.map(() => [0, 0, 0]);
  let p0 = where(-lead - 2 * dt), p1 = where(-lead - dt), next = 0;
  for (let k = 0; next < m.n; k++) {
    const t = -lead + k * dt, p2 = where(t);
    SP.forEach(([hz, zeta, most, feels], i) => {
      const w = hz * Math.PI * 2, acc = mul(sub(add(p2[i], p0[i]), mul(p1[i], 2)), 1 / (dt * dt));
      for (let c = 0; c < 3; c++) { v[i][c] += (-w * w * x[i][c] - 2 * zeta * w * v[i][c] - feels * cl(acc[c], 5200)) * dt; x[i][c] += v[i][c] * dt; if (Math.abs(x[i][c]) > most) { x[i][c] = cl(x[i][c], most); v[i][c] *= 0.3; } }
    });
    p0 = p1; p1 = p2;
    if (t >= next / m.fps - 1e-6) {
      const a = m.pose(clamp(t, 0, m.long)).turn, b = m.pose(clamp(t - 0.07, 0, m.long)).turn, go = m.loop ? mul([PACE, 0, 0] as V3, m.name === 'walk' ? -0.06 : 0) : ([0, 0, 0] as V3);
      out.push({ belly: [...x[0]] as unknown as V3, cheek: [...x[1]] as unknown as V3, hide: add(x[2] as unknown as V3, mul(go, 1.6)), kilt: add(x[3] as unknown as V3, go), fling: cl((a - b) / 0.07 / 600, 1) });
      // (and as he is then, head over heels or not)
      const over = poseOf(m, clamp(t, 0, m.long)).flip;
      if (over % 360) { const h = out[out.length - 1]; for (const q of ['belly', 'cheek', 'hide', 'kilt'] as const) h[q] = turned(h[q], [0, 1, 0], -over); }
      next++;
    }
  }
  HUNG.set(key, out);
  return out;
}

const eased = (h: Hang, k: number): Hang => ({ belly: mul(h.belly, k), cheek: mul(h.cheek, k), hide: mul(h.hide, k), kilt: mul(h.kilt, k), fling: h.fling * k });
/** Picture `i` of a list. */
export function frameOf(m: CaMove, i: number): CaFrame {
  const t = i / m.fps, p = poseOf(m, t), hang = m.name.startsWith('lain') ? STILL : m.name === 'endhill' && t > 2.2 ? eased(hangsOf(m)[i], 1 - sm((t - 2.2) / 1.4)) : m.name.startsWith('end') && t > 4.4 ? eased(hangsOf(m)[i], 1 - sm((t - 4.4) / 1.4)) : hangsOf(m)[i], fr: CaFrame = { p, hang, t, ...m.say?.(t) };
  const w = m.tears?.find(([a, b]) => t > a && t <= b + 0.05);
  if (w) {
    // (where the club was in the last hundredths, over the floor as it is now, turned as he was then)
    const back = w[1] - w[0] > 0.2 ? 0.13 : 0.075, d = m.carry(t), s: [V3, V3][] = [], un = flipped(p, -1);
    for (let k = 0; k <= 14; k++) {
      const q = Math.max(w[0] - 0.02, t - back + (back * k) / 14), pq = onHisFeet(m.pose(clamp(q, 0, m.long))), a = ((pq.turn - p.turn) * Math.PI) / 180, R = (v: V3): V3 => { const x = v[0] - d; return [x * Math.cos(a) - v[1] * Math.sin(a), x * Math.sin(a) + v[1] * Math.cos(a), Math.max(1, v[2])]; };
      const o = flipped(pq);
      s.push([un(R(o(clubAt(pq, 24)))), un(R(o(clubAt(pq, 64))))]);
    }
    fr.smear = s;
  }
  return fr;
}
