// HOW THE TROLL CHIEFTAIN PAINTED ANEW MOVES (art/chief_anew.ts paints him): his eight lists, each as long and each blow on the very frame as today's
// (art/f9_bosses_moves.ts, godot/scripts/act1/warchief.gd), what strikes landing where it strikes today, the whole body thrown into it.
// WEIGHT: he starts slowly and does not stop; his belly, his cheeks and the bear's hide arrive after him (`hangsOf`: springs, stepped 120 times a second).
//   THE SMASH: thrown as a hammer is: round, leaning back against the tree; on up into the air; down on both knees, flat behind it.
//   THE SLAM: a somersault, the tree going round with him, driven into the ground out of it like a stake.
//   THE WAR CRY: stamps, left, right; both fists into the ground; and lands on both feet, his face at yours, his arms flung back.
//   THE RUSH: on his knuckles, antlers first, at a gallop; and rears, tossing his head.
//   HIS DEATH as passed: down on one knee on his club, a last roar, turned to stone.
// Poses are in the world of the move (his own lengths from where it began); each picture is over the floor point the rules have carried him to (`chiefCarry`).
import { chiefCarry, turnToward } from './f9_bosses_kit';
import { STAND, STILL, clamp, clubAt, flipped, mixn, rigOf, sm, turned } from './chief_anew';
import type { CaFrame, Hang, Pose } from './chief_anew';
import { add, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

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
  /** Stretches shown at half the pictures. */
  slow?: readonly (readonly [number, number])[];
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
// (2.8 tiles a second, two steps in 0.8: godot/scripts/chief_anew.gd PACE)
const WALK = 0.8;
export const PACE = (2.8 * 39.191835884530846) / 1.5;
const walk: CaMove = {
  name: 'walk', long: WALK, fps: 15, n: 12, loop: true, carry: (t) => PACE * t,
  pose: (t) => {
    const u = t / WALK, a = u * Math.PI * 2, ST = 0.45;
    const foot = (u0: number, l: number): V3 => {
      const v = ((u0 % 1) + 1) % 1, far = PACE * WALK * ST;
      if (v < ST) return [5 + far * (0.5 - v / ST), l, 5];
      const k = (v - ST) / (1 - ST), e = sm(k / 0.94);
      return [5 + far * (-0.5 + e), l * (1 + 0.16 * Math.sin(Math.PI * k)), 5 + 17 * Math.sin(Math.PI * Math.min(1, k * 1.04)) ** 0.8];
    };
    // (he falls forward onto each foot and is caught by it; the shoulder of that side goes with it, his free arm thrown the other way)
    const roll = Math.cos(a - 0.35), dip = Math.cos(a * 2 - 0.5);
    return { ...STAND, footL: foot(u, 20), footR: foot(u + 0.5, -20), toeL: 8, toeR: -8, breath: 0.5 + 0.5 * Math.sin(a * 2),
      hip: [4, 6 * roll, -4.5 - 5 * dip], lean: 25 + 4 * Math.cos(a * 2 - 1.1), roll: -8 * roll, twist: -4 - 17 * Math.sin(a - 0.3), hu: 13 - 4 * dip, ht: 7 * Math.sin(a - 0.3), hf: 5, jaw: 0.25 + 0.12 * dip,
      fistR: add(STAND.fistR, [3 + 7 * Math.sin(a - 0.6), 0, 1 - 4 * Math.cos(a * 2 - 1.3)]), dir: norm(add(STAND.dir, [0.08 * Math.sin(a - 1.5), -0.05 * Math.cos(a - 0.9), 0.09 * Math.cos(a * 2 - 1.4)])), fistL: add(STAND.fistL, [5 - 21 * Math.sin(a - 0.6), 3, 5 - 4 * Math.cos(a * 2 - 1.2)]) };
  },
};

// --- THE SMASH: thrown as a hammer is thrown. The tree let fall behind him; round, leaning back against its weight, his feet leaving the ground; on round into
// the air, knees up, the tree gone over his back; and down on both knees with all of him behind it, flat ------------------------------------------------------
const smash: CaMove = {
  name: 'attack', long: 2.9, fps: 30, n: 88, carry: none, tears: [[0.42, 1.14], [1.25, 1.34]], slow: [[1.5, 2.9]],
  pose: beats(2.9, [
    [0.2, { two: 1, fistR: [4, -40, 48], dir: norm([-0.86, -0.42, -0.26]), lean: 34, twist: -30, turn: -58, hip: [-4, -2, -19], hu: 2, ht: 34, jaw: 0.4, elR: [-0.6, -1, 0.2], elL: [0.3, 0.7, -0.9], footL: [15, 24, 5], footR: [-14, -24, 5], toeL: 24, toeR: -40 }],
    [0.36, { lean: 40, turn: -66, hip: [-5, -3, -24] }],
    [0.53, { turn: 34, lean: -10, twist: 6, fistR: [35, -14, 60], dir: norm([0.9, -0.43, -0.04]), hip: [-8, 0, -13], hu: 14, ht: 14, jaw: 0.8, elR: [-0.2, -1, -0.4], elL: [0, 0.8, -0.8], footL: [10, 18, 5], footR: [-6, -26, 24] }, 'in'],
    [0.68, { turn: 146, lean: -24, hip: [-12, 0, -6], dir: norm([0.93, -0.34, 0.1]), footL: [4, 22, 16], footR: [-2, -24, 5] }, 'lin'],
    [0.83, { turn: 256, lean: -27, hip: [-11, 0, 2], fistR: [34, -14, 72], dir: norm([0.88, -0.38, 0.3]), footL: [8, 22, 5], footR: [4, -26, 30] }, 'lin'],
    [0.98, { turn: 334, lean: -22, twist: -12, hip: [-6, 0, 30], fistR: [22, -14, 104], dir: norm([0.2, -0.3, 0.93]), hu: 18, ht: 0, jaw: 1, footL: [18, 20, 38], footR: [0, -22, 44], elR: [0.6, -1, 0.5], elL: [0.8, 1, 0.5] }, 'lin'],
    // (at the top of it, both knees under his belly, the tree hung down over his back)
    [1.12, { turn: 360, lean: -40, twist: -6, hip: [-9, 0, 60], fistR: [-13, -8, 114], dir: norm([-0.82, 0.06, -0.4]), hu: 30, footL: [20, 21, 68], footR: [6, -21, 74] }, 'out'],
    [1.215, { lean: -48, hip: [-9, 0, 57], fistR: [-18, -8, 111], dir: norm([-0.68, 0.06, -0.7]), hu: 34, footL: [12, 21, 66], footR: [-2, -21, 72] }],
    [1.262, { fistR: [6, -5, 119], dir: norm([-0.42, 0.04, 0.9]), lean: -14, hip: [-1, 0, 42], hu: 10, footL: [-4, 20, 40], footR: [-14, -20, 42] }, 'in'],
    [1.29, { fistR: [39, -7, 92], dir: norm([0.74, 0, 0.67]), lean: 34, hip: [8, 0, 10], hu: 0, footL: [-14, 20, 14], footR: [-22, -20, 14] }, 'lin'],
    [1.32, { fistR: [46, -6, 36], dir: norm([0.955, 0, -0.295]), lean: 72, twist: 6, hip: [15, 0, -26], hu: 22, hf: 5, jaw: 1.1, footL: [-15, 20, 5], footR: [-20, -20, 5], elR: [-0.4, -1, 0.1], elL: [-0.4, 1, 0.1] }, 'lin'],
    // (he comes up off it a hand's breadth, and is down again)
    [1.4, { lean: 80, hip: [16, 0, -29], fistR: [46, -6, 38] }, 'out'], [1.49, { lean: 68, hip: [15, 0, -21], fistR: [46, -6, 31] }], [1.6, { lean: 74, hip: [15, 0, -28], jaw: 0.7, fistR: [46, -6, 38] }, 'in'],
    // (up off his free hand; the tree wrenched out by his back; thrown up, and caught on his shoulder)
    [1.82, { two: 0, fistL: [52, 32, 15], open: 0.7, elL: [-0.5, 1, 0.3], lean: 62, twist: 12, hip: [12, 0, -21], hu: 14, jaw: 0.4, footL: [26, 22, 5], elR: [-0.6, -1, 0.1] }],
    [2.04, { lean: 40, twist: -26, hip: [8, 0, -17], fistR: [22, -36, 50], dir: norm([0.72, -0.56, 0.4]), fistL: [46, 34, 30], hu: 6, ht: 10, footR: [-14, -22, 5] }, 'in'],
    [2.28, { lean: -6, twist: -14, hip: [1, 0, 3], fistR: [30, -40, 88], dir: norm([0.12, -0.3, 0.95]), fistL: [10, 54, 62], elL: STAND.elL, elR: [-0.3, -0.8, -0.6], hu: 16, ht: 0 }, 'out'],
    [2.5, { ...STAND, turn: 360, lean: 17, hip: [2, 0, -8], roll: 6, hu: 2, footR: [-10, -21, 5] }, 'in'], [2.62, { footR: [-4, -21, 5], hip: [1, 0, -4] }],
  ], (t, p) => {
    const q = shaken(p, shiver(t, 0.9 * held(t, 1.1, 1.22) + 0.6 * held(t, 0.24, 0.38)));
    if (t > 1.62 && t < 1.82) q.footL = [q.footL[0], q.footL[1], 5 + 8 * Math.sin(Math.PI * (t - 1.62) / 0.2)];
    return q;
  }, STAND, { ...STAND, turn: 360 }),
};

// --- THE SLAM: head over heels. A whole somersault of a hill, the tree going round with him, and driven upright into the ground out of it ---------------------
const slam: CaMove = {
  name: 'slam', long: 2.6, fps: 30, n: 79, carry: (t) => chiefCarry('slam', t), tears: [[0.42, 0.6], [0.72, 1.04]], slow: [[1.24, 2.6]],
  pose: beats(2.6, [
    // (down over his knees, the tree far back behind him in both hands)
    [0.24, { two: 1, fistR: [-6, -38, 44], dir: norm([-0.86, -0.34, -0.36]), lean: 50, twist: -22, hip: [-6, 0, -22], hu: 14, ht: 14, jaw: 0.4, footL: [10, 23, 5], footR: [-8, -23, 5], elL: [0.2, 0.9, -0.6], elR: [-0.5, -1, 0.2] }],
    [0.38, { lean: 56, hip: [-8, 0, -27] }],
    // (thrown up out of it, and up he goes after it)
    [0.5, { fistR: [35, -14, 84], dir: norm([0.66, -0.2, 0.72]), lean: 2, twist: 0, hip: [2, 0, 28], hu: 22, ht: 0, jaw: 1, footL: [4, 21, 12], footR: [-12, -21, 9], toeL: 6, toeR: -6 }, 'io'],
    [0.62, { fistR: [22, -8, 114], dir: norm([0.12, 0, 0.99]), lean: -14, hip: [6, 0, 86], flip: 38, footL: [2, 21, 74], footR: [-10, -21, 70], elR: [0.6, -1, 0.3], elL: [0.6, 1, 0.3] }, 'out'],
    // (over: a ball of him, his knees to his breast)
    [0.72, { flip: 130, lean: 34, hip: [7, 0, 101], fistR: [38, -7, 84], dir: norm([0.42, 0, 0.9]), hu: -10, footL: [24, 20, 112], footR: [18, -20, 110] }, 'lin'],
    [0.85, { flip: 240, lean: 38, hip: [7, 0, 98], footL: [26, 20, 110], footR: [20, -20, 108] }, 'lin'],
    [0.95, { flip: 318, lean: 8, hip: [7, 0, 72], fistR: [20, -7, 110], dir: norm([-0.1, 0, 0.99]), hu: 6, footL: [24, 22, 70], footR: [10, -22, 66] }, 'lin'],
    [0.985, { flip: 350, fistR: [32, -5, 114], dir: norm([0.68, 0, 0.73]), lean: 14, hip: [9, 0, 34], footL: [20, 24, 28], footR: [6, -24, 24], hu: 0 }, 'lin'],
    [1.02, { flip: 360, fistR: [21, -4, 70], dir: norm([0.59, 0, -0.807]), lean: 36, hip: [13, 0, -24], hu: 14, hf: 5, footL: [23, 28, 5], footR: [0, -27, 5], toeL: 26, toeR: -30, elR: [-0.4, -1, 0.3], elL: [-0.4, 1, 0.3] }, 'lin'],
    [1.1, { fistR: [20, -4, 73], lean: 46, hip: [14, 0, -29] }, 'out'], [1.3, { lean: 32, hip: [12, 0, -19], fistR: [21, -4, 70], jaw: 0.7 }],
    // (he sets his foot against it and kicks it loose; it turns over in the air onto his shoulder)
    [1.56, { lean: 12, hip: [2, -5, -8], hu: 4, footL: [38, 4, 30], toeL: 0, jaw: 0.4 }], [1.68, { lean: 18, hip: [2, -5, -12], footL: [35, 5, 33] }],
    [1.84, { two: 0, lean: -10, hip: [0, -4, -2], footL: [54, 14, 24], fistR: [34, -30, 84], dir: norm([0.72, -0.3, 0.62]), fistL: [16, 56, 70], open: 0.8, elR: STAND.elR, elL: STAND.elL, hu: 18, jaw: 0.8 }, 'out'],
    [2.04, { lean: 8, hip: [8, 0, -3], footL: [24, 22, 5], toeL: 14, fistR: [30, -38, 82], dir: norm([-0.1, -0.2, 0.97]), footR: [0, -22, 5] }],
    [2.24, { ...STAND, flip: 360, hip: [11, 0, -7], lean: 18, roll: 6, footL: [18, 20, 5], footR: [4, -22, 5] }, 'in'],
  ], (t, p) => shaken(p, shiver(t, 0.9 * held(t, 0.26, 0.42) + 0.7 * held(t, 1.58, 1.7))), STAND, { ...STAND, flip: 360, hip: [11, 0, 0], footL: [18, 20, 5], footR: [7, -21, 5] }),
};

// --- THE WAR CRY: he stamps, left, right, knees to his ribs; beats the ground with both fists; and lands on both feet with his face at yours, arms flung back ----
const ROAR: Partial<Pose> = { lean: 26, twist: 0, roll: 0, hu: 30, ht: 0, hf: 6, jaw: 1.15, hip: [5, 0, -17], fistL: [-20, 60, 66], open: 1, fistR: [-20, -58, 68], dir: norm([-0.66, -0.5, 0.56]), footL: [8, 31, 5], footR: [-4, -31, 5], toeL: 34, toeR: -34, elL: [-0.3, 1, 0.5], elR: [-0.3, -1, 0.5] };
const warcry: CaMove = {
  name: 'warcry', long: 3.3, fps: 30, n: 100, carry: (t) => chiefCarry('warcry', t), slow: [[1.1, 2.05], [2.76, 3.3]],
  pose: beats(3.3, [
    [0.15, { footL: [20, 28, 42], hip: [-2, -11, 1], roll: 15, lean: 6, twist: 14, hu: 10, ht: 0, jaw: 0.4, fistL: [8, 58, 92], open: 0, fistR: [22, -46, 60], dir: norm([-0.3, -0.3, 0.9]), elL: [-0.5, 0.8, -0.6], toeR: -30 }, 'out'],
    [0.25, { footL: [12, 27, 5], toeL: 30, hip: [2, 4, -16], roll: -5, lean: 30, twist: -8, jaw: 0.8, fistL: [30, 46, 52] }, 'in'],
    [0.41, { footR: [16, -29, 42], hip: [-2, 11, 1], roll: -15, lean: 6, twist: -14, jaw: 0.4, fistR: [12, -56, 92], dir: norm([-0.1, -0.5, 0.86]), fistL: [26, 44, 58] }, 'out'],
    [0.51, { footR: [2, -28, 5], hip: [2, -4, -16], roll: 5, lean: 30, twist: 8, jaw: 0.8, fistR: [32, -46, 56], dir: norm([-0.3, -0.4, 0.86]) }, 'in'],
    // (both fists into the ground before him, his face down between them)
    [0.62, { lean: 4, twist: 0, roll: 0, hip: [-2, 0, 4], fistL: [26, 34, 104], fistR: [26, -40, 100], dir: norm([-0.2, -0.3, 0.93]), hu: 20, elL: [0, 1, 0.2], elR: [0, -1, 0.2] }, 'out'],
    [0.7, { lean: 68, hip: [-3, 0, -21], fistL: [50, 18, 27], fistR: [48, -28, 30], dir: norm([-0.42, -0.5, 0.76]), hu: -16, jaw: 0, elL: [-0.4, 1, 0.3], elR: [-0.4, -1, 0.3] }, 'in'],
    [0.83, { lean: 74, hip: [-6, 0, -25], hu: -24 }],
    [0.92, { lean: 12, hip: [2, 0, 26], hu: 6, jaw: 0.5, fistL: [16, 52, 74], fistR: [14, -52, 74], dir: norm([-0.6, -0.4, 0.7]), footL: [10, 26, 26], footR: [-2, -26, 24], open: 0.6 }, 'lin'],
    [0.97, ROAR, 'lin'], [1.06, { lean: 34, hip: [7, 0, -24], hu: 36 }, 'out'], [1.3, { lean: 20, hip: [7, 0, -12], hu: 38 }], [1.85, { lean: 14, hip: [6, 0, -8], hu: 44 }],
    // (and at you, over his knuckles: three bounds)
    [2.12, { lean: 58, hu: 10, jaw: 0.7, open: 0, hip: [-2, 0, -16], fistL: [50, 26, 26], fistR: [-2, -48, 58], dir: norm([-0.82, -0.2, 0.42]), footL: [2, 22, 5], footR: [-10, -22, 5], elL: [-0.5, 1, 0.1], elR: [-0.6, -1, 0.1], toeL: 14, toeR: -20 }],
    [2.24, { hip: [12, 0, 0], lean: 40, footR: [24, -21, 20], footL: [18, 21, 20], fistL: [48, 30, 52] }, 'lin'], [2.33, { hip: [24, 0, -15], lean: 58, footR: [30, -22, 5], footL: [26, 22, 5], fistL: [52, 26, 24], twist: -8 }, 'lin'],
    [2.45, { hip: [40, 0, 1], lean: 40, footR: [52, -21, 20], footL: [50, 21, 20], fistL: [46, 30, 54], twist: 8 }, 'lin'], [2.55, { hip: [54, 0, -15], lean: 54, footR: [58, -22, 5], footL: [66, 22, 5], fistL: [52, 26, 26], twist: 0 }, 'lin'],
    [2.75, { hip: [62, 0, -5], lean: 14, hu: 14, fistL: STAND.fistL, fistR: [28, -38, 80], dir: norm([-0.2, -0.24, 0.95]), open: 0.6, elL: STAND.elL, elR: STAND.elR, footL: [69, 20, 5] }, 'out'],
    [2.95, { ...STAND, hip: [62, 0, -7], lean: 17, roll: 5, footL: [69, 20, 5], footR: [58, -21, 5] }, 'in'],
  ], (t, p) => {
    const h = held(t, 0.99, 1.85), q = shaken(p, shiver(t, 1.3 * h + 0.8 * held(t, 0.72, 0.85)));
    return { ...q, ht: q.ht + 15 * h * Math.sin((t - 0.97) * 10.5), hr: q.hr + 9 * h * Math.sin((t - 0.97) * 10.5 + 1), jaw: q.jaw - 0.14 * h * (Math.round(t * 15) % 2) };
  }, STAND, { ...STAND, hip: [62, 0, 0], footL: [69, 20, 5], footR: [58, -21, 5] }),
  say: (t) => ({ rage: clamp((t - 0.97) / 0.2), spit: t > 0.97 && t < 1.95 ? (t - 0.97) % 0.62 : undefined }),
};

// --- THE RUSH: down on his knuckles, antlers first. He beats the ground twice; gathers his haunches; gallops, all of him off the floor between one bound and the
// next; and tosses his head up under you, rearing ---------------------------------------------------------------------------------------------------------------
/** The tree behind him, its roots in the ground. */
const DRAGS: Partial<Pose> = { fistR: [-12, -50, 46], dir: norm([-0.86, -0.2, -0.46]), elR: [-0.6, -1, 0.3] };
const KNUCKLES: V3 = [54, 20, 23];
const rush: CaMove = {
  name: 'rush', long: 2.6, fps: 30, n: 79, carry: (t) => chiefCarry('rush', t), tears: [[1.46, 1.64]], slow: [[0.78, 1.1], [1.86, 2.6]],
  pose: beats(2.6, [
    [0.2, { ...DRAGS, lean: 62, twist: -4, roll: 0, hip: [-8, 0, -15], hu: 2, ht: 0, hr: 0, hf: 4, jaw: 0.4, fistL: KNUCKLES, open: 0, elL: [-0.4, 1, 0.2], footL: [-2, 23, 5], footR: [-20, -23, 5] }],
    [0.4, { lean: 38, twist: 22, roll: 6, hip: [-8, -4, -8], fistL: [26, 50, 100], elL: [-0.4, 1, 0.3], hu: 12, jaw: 0.8 }, 'out'], [0.52, { lean: 66, twist: -12, roll: 0, hip: [-6, 0, -19], fistL: KNUCKLES, hu: -4 }, 'in'],
    [0.64, { lean: 38, twist: 22, roll: 6, hip: [-9, -4, -8], fistL: [26, 50, 100], hu: 12 }, 'out'], [0.76, { lean: 68, twist: -12, roll: 0, hip: [-8, 0, -20], fistL: KNUCKLES, hu: -6 }, 'in'],
    // (back on his haunches, antlers down)
    [0.94, { lean: 72, twist: 0, hip: [-26, 0, -15], fistL: [46, 22, 24], hu: -14, hf: 0, jaw: 0.5, footL: [-22, 23, 5], footR: [-32, -23, 5] }], [1.13, { hip: [-29, 0, -19], lean: 76, hu: -18 }],
    [1.2, { hip: [4, 0, 2], lean: 60, hu: -8, hf: 6, jaw: 1 }, 'lin'], [1.45, { hip: [160, 0, 2], lean: 62 }, 'lin'],
    // (his feet dug in before him, his head under; and up)
    [1.49, { hip: [166, 0, -20], lean: 56, hu: -30, footL: [192, 22, 5], footR: [184, -22, 5], fistL: [40, 48, 40], fistR: [-14, -46, 52] }, 'lin'],
    [1.55, { hip: [174, 0, -2], lean: -8, hu: 40, hf: 3, jaw: 1.1, fistL: [22, 58, 80], open: 1, elL: [-0.4, 1, -0.2], fistR: [6, -54, 72], dir: norm([-0.2, -0.8, -0.5]) }, 'lin'],
    [1.64, { hip: [175, 0, 8], lean: -34, hu: 62, ht: -10, fistL: [0, 62, 108], fistR: [16, -50, 104], dir: norm([0.5, -0.5, 0.7]), footL: [194, 22, 20], footR: [172, -22, 5], elR: [-0.3, -1, 0] }, 'out'],
    [1.74, { lean: -32, hip: [174, 0, 7] }],
    // (and he drops, and the floor knows it)
    [1.88, { lean: 34, hip: [178, 0, -17], hu: 6, ht: 0, jaw: 0.6, fistL: [36, 44, 44], fistR: [30, -40, 76], dir: norm([0.1, -0.3, 0.95]), footL: [188, 22, 5], elR: STAND.elR, elL: STAND.elL }, 'in'],
    [2.1, { ...STAND, hip: [178, 0, -6], lean: 16, roll: 5, footL: [185, 20, 5], footR: [174, -21, 5] }],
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

// --- STRUCK; HIS DEATH ----------------------------------------------------------------------------------------------------------------------------------------
const reel: CaMove = {
  name: 'reel', long: 0.3, fps: 30, n: 10, carry: none,
  pose: beats(0.3, [[0.08, { lean: -10, twist: 12, hip: [-5, 0, 2], hu: 26, ht: -14, jaw: 0.85, fistL: [24, 42, 66], open: 0.7, fistR: [14, -53, 62], dir: norm([-0.3, -0.46, 0.84]) }, 'out']]),
};
const KNEELS: Partial<Pose> = { two: 1, fistR: [30, -7, 48], dir: norm([0.9, 0, -0.42]), lean: 26, twist: 0, hip: [6, 0, -17], hu: -18, ht: 0, jaw: 0.5, footL: [24, 19, 5], footR: [-22, -19, 5], fistL: [22, 10, 50], open: 0, elR: [-0.4, -1, -0.2], elL: [-0.4, 1, -0.2] };
export const STONE_AT = [0.95, 2.5] as const;
const die: CaMove = {
  name: 'die', long: 3.0, fps: 20, n: 61, carry: none, slow: [[2.55, 3.0]],
  pose: beats(3.0, [
    [0.2, { lean: -26, twist: 14, hip: [-8, 0, 3], hu: 38, jaw: 1.05, fistL: [-2, 60, 88], open: 1, fistR: [10, -50, 84], dir: norm([-0.5, -0.5, 0.7]), footR: [-12, -21, 5] }, 'out'],
    [0.62, KNEELS, 'in'], [0.72, { lean: 34, hip: [6, 0, -21] }, 'out'], [0.95, { lean: 30, hip: [6, 0, -19], hu: -14, jaw: 0.35 }],
    // (the last roar, up at the sky, as the stone climbs him)
    [1.35, { lean: 2, hip: [5, 0, -16], hu: 46, hf: 1, jaw: 1.1, fistR: [32, -7, 48], dir: norm([0.9, 0, -0.42]) }], [1.7, { lean: 0, hu: 50 }], [2.95, { lean: 0, hu: 50 }],
  ], (t, p) => { const k = clamp((t - STONE_AT[0]) / (STONE_AT[1] - STONE_AT[0])); return t > 1.2 && k < 0.9 ? shaken(p, shiver(t, 1.1 * (1 - k))) : p; }, STAND, {}),
  say: (t) => ({ stone: clamp((t - STONE_AT[0]) / (STONE_AT[1] - STONE_AT[0])), rimless: true, spit: t > 1.25 && t < 2.0 ? (t - 1.25) % 0.6 : undefined }),
};

export const CA_MOVES: Readonly<Record<string, CaMove>> = { idle, walk, attack: smash, die, reel, slam, warcry, rush };
export const CA_LISTS = ['idle', 'walk', 'attack', 'die', 'reel', 'slam', 'warcry', 'rush'] as const;

/** Frame `i` of a list is shown by the picture of this one. */
export function shownAs(m: CaMove, i: number): number {
  const t = i / m.fps;
  for (const [a, b] of m.slow ?? []) if (t > a && t < b - 1e-6 && i !== m.n - 1) { const from = Math.ceil(a * m.fps); return from + 2 * Math.floor((i - from) / 2); }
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

/** Picture `i` of a list. */
export function frameOf(m: CaMove, i: number): CaFrame {
  const t = i / m.fps, p = poseOf(m, t), hang = m.name === 'die' && t > 1.4 ? STILL : hangsOf(m)[i], fr: CaFrame = { p, hang, t, ...m.say?.(t) };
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
