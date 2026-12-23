// HOW THE TROLL CHIEFTAIN PAINTED ANEW MOVES (art/chief_anew.ts paints him): his eight lists, each as long and each blow on the very frame as today's
// (art/f9_bosses_moves.ts, godot/scripts/act1/warchief.gd), what strikes landing where it strikes today, the whole body thrown into it.
// WEIGHT: he starts slowly and does not stop; his belly, his cheeks and the bear's hide arrive after him (`hangsOf`: springs, stepped 120 times a second).
//   THE SMASH: round once on the spot, as the owner has it; the tree hung down behind his back; both feet off the ground; and over the top.
//   THE SLAM: a jump of all of him, his knees drawn up; the tree driven upright into the ground before him like a stake.
//   THE WAR CRY: his left fist hammering his breast; gathered; thrown open: head back, breast out, spit.
//   THE RUSH: shoulder first, the tree dragged behind him through the ground; and up from under.
//   HIS DEATH as passed: down on one knee on his club, a last roar, turned to stone.
// Poses are in the world of the move (his own lengths from where it began); each picture is over the floor point the rules have carried him to (`chiefCarry`).
import { chiefCarry, turnToward } from './f9_bosses_kit';
import { STAND, STILL, clamp, clubAt, mixn, rigOf, sm } from './chief_anew';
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
const WALK = 1.0;
export const PACE = (1.3 * 39.191835884530846) / 1.5;
const walk: CaMove = {
  name: 'walk', long: WALK, fps: 12, n: 12, loop: true, carry: (t) => PACE * t,
  pose: (t) => {
    const u = t / WALK, a = u * Math.PI * 2, ST = 0.58;
    const foot = (u0: number, l: number): V3 => {
      const v = ((u0 % 1) + 1) % 1, far = PACE * WALK * ST;
      if (v < ST) return [3 + far * (0.5 - v / ST), l, 5];
      const k = (v - ST) / (1 - ST), e = sm(k / 0.9);
      return [3 + far * (-0.5 + e), l * (1 + 0.12 * Math.sin(Math.PI * k)), 5 + 13 * Math.sin(Math.PI * Math.min(1, k * 1.04)) ** 0.8];
    };
    const roll = Math.cos(a - 0.35), dip = Math.cos(a * 2 - 0.5);
    return { ...STAND, footL: foot(u, 20), footR: foot(u + 0.5, -20), toeL: 10, toeR: -10, breath: 0.5 + 0.5 * Math.sin(a * 2),
      hip: [3, 4.6 * roll, -3.4 - 3.4 * dip], lean: 19 + 2.5 * Math.cos(a * 2 - 1.1), roll: -5 * roll, twist: -4 - 11 * Math.sin(a - 0.3), hu: 9 - 2 * dip, ht: 3 * Math.sin(a - 0.3), hf: 3, jaw: 0.2 + 0.08 * dip,
      fistR: add(STAND.fistR, [3 + 5 * Math.sin(a - 0.6), 0, 1 - 3 * Math.cos(a * 2 - 1.3)]), dir: norm(add(STAND.dir, [0.05 * Math.sin(a - 1.5), -0.03 * Math.cos(a - 0.9), 0.05 * Math.cos(a * 2 - 1.4)])), fistL: add(STAND.fistL, [3 - 12 * Math.sin(a - 0.6), 1, 2.5 - 2.2 * Math.cos(a * 2 - 1.2)]) };
  },
};

// --- THE SMASH ------------------------------------------------------------------------------------------------------------------------------------------
const OUT_LOW: Partial<Pose> = { fistR: [35, -25, 58], dir: norm([0.72, -0.68, -0.04]), lean: 24, twist: -22, elR: [-0.2, -1, -0.4], elL: [0, 0.8, -0.8] };
const BEHIND: Partial<Pose> = {
  turn: 360, two: 1, fistR: [-12, -8, 114], dir: norm([-0.8, 0.06, -0.5]), lean: -37, twist: -12, roll: 0, hu: 26, ht: 4, hf: 1, jaw: 0.9, hip: [-15, 0, 6],
  footL: [22, 18, 5], footR: [-15, -20, 9], elR: [0.7, -1, 0.5], elL: [0.8, 1, 0.5],
};
const STRUCK: Partial<Pose> = { fistR: [41, -6, 45], dir: norm([0.93, 0, -0.37]), lean: 57, twist: 10, hu: 14, hf: 4, jaw: 1, hip: [21, 0, -21], footL: [36, 19, 5], footR: [-6, -20, 5], elR: [-0.4, -1, 0.1], elL: [-0.4, 1, 0.1] };
const smash: CaMove = {
  name: 'attack', long: 2.9, fps: 30, n: 88, carry: none, tears: [[0.42, 1.0], [1.25, 1.34]], slow: [[1.42, 2.9]],
  pose: beats(2.9, [
    [0.3, { two: 1, fistR: [12, -34, 50], dir: norm([-0.62, -0.75, 0.05]), lean: 27, twist: -40, turn: -42, hip: [-3, -3, -13], hu: -4, ht: 26, jaw: 0.5, elR: [-0.6, -1, 0], elL: [0.2, 0.6, -0.9], footL: [12, 18, 5] }],
    [0.55, { ...OUT_LOW, turn: 80, hip: [0, 0, -11], ht: 8, jaw: 0.7 }, 'in'],
    [0.8, { ...OUT_LOW, turn: 222, lean: 20, footL: [9, 20, 9] }, 'lin'],
    [0.98, { turn: 334, fistR: [22, -24, 92], dir: norm([0.15, -0.55, 0.82]), lean: 4, twist: -14, hip: [0, 0, -3] }, 'lin'],
    [1.12, BEHIND, 'out'], [1.21, { fistR: [-18, -8, 112], dir: norm([-0.74, 0.06, -0.62]), lean: -43, hu: 30, jaw: 1, hip: [-17, 0, 3] }],
    // (off the ground, all of him; over the top)
    [1.265, { fistR: [8, -5, 118], dir: norm([-0.5, 0.05, 0.86]), lean: -24, hip: [-2, 0, 40], footL: [16, 18, 45], footR: [-14, -20, 43], hu: 12 }, 'in'],
    [1.29, { fistR: [38, -7, 94], dir: norm([0.72, 0, 0.69]), lean: 20, hip: [9, 0, 18], footL: [28, 19, 24], footR: [-14, -20, 26], hu: 0 }, 'lin'],
    [1.32, STRUCK, 'lin'], [1.4, { lean: 62, hip: [22, 0, -24], fistR: [40, -6, 46] }, 'out'], [1.52, { lean: 54, hip: [20, 0, -20], fistR: [42, -6, 47], dir: norm([0.95, 0, -0.32]) }],
    [1.9, { lean: 52, hip: [19, 0, -20], fistR: [42, -6, 45], jaw: 0.55, hu: 12 }],
    // (hauled out of the ground: his back does it)
    [2.12, { lean: 44, fistR: [36, -16, 56], dir: norm([0.9, -0.25, 0.2]), hip: [14, 0, -13], jaw: 0.4 }], [2.36, { two: 0, fistR: [28, -44, 62], dir: norm([0.42, -0.5, 0.76]), lean: 20, twist: -8, hip: [10, 0, -5], hu: 2, footR: [-6, -20, 5], elR: STAND.elR, fistL: [36, 26, 46], elL: STAND.elL }],
    [2.6, { footR: [-4, -21, 5] }], [2.62, { turn: 360 }],
  ], (t, p) => {
    const q = shaken(p, shiver(t, 0.9 * held(t, 1.12, 1.22)));
    // (his feet stepped back under him, each lifted as it goes)
    if (t > 2.3 && t < 2.6) q.footR = [q.footR[0], q.footR[1], 5 + 9 * Math.sin(Math.PI * (t - 2.36 + 0.06) / 0.3) ** 2];
    if (t > 2.62 && t < 2.9) q.footL = [q.footL[0], q.footL[1], 5 + 9 * Math.sin(Math.PI * (t - 2.62) / 0.28)];
    return q;
  }, STAND, { ...STAND, turn: 360 }),
};

// --- THE SLAM: a jump of all of him ------------------------------------------------------------------------------------------------------------------------
const slam: CaMove = {
  name: 'slam', long: 2.6, fps: 30, n: 79, carry: (t) => chiefCarry('slam', t), tears: [[0.93, 1.04]], slow: [[1.2, 2.6]],
  pose: beats(2.6, [
    [0.32, { two: 1, fistR: [30, -20, 44], dir: norm([0.1, -0.98, 0.12]), lean: 46, twist: 0, hip: [-2, 0, -24], hu: 4, jaw: 0.5, footL: [6, 23, 5], footR: [4, -23, 5], elL: [-0.4, 1, -0.2], elR: [-0.4, -1, -0.2] }],
    [0.4, { lean: 48, hip: [-2, 0, -26] }],
    // (up off both feet: knees under his belly, the tree over his head)
    [0.64, { fistR: [-6, -8, 117], dir: norm([-0.72, 0, 0.69]), lean: -28, hip: [6, 0, 82], hu: 14, hf: 1, jaw: 1, footL: [20, 21, 82], footR: [0, -21, 74], toeL: 6, toeR: -6, elR: [0.7, -1, 0.4], elL: [0.7, 1, 0.4] }, 'out'],
    [0.95, { fistR: [-14, -8, 117], dir: norm([-0.86, 0, 0.5]), lean: -36, hip: [4, 0, 94], hu: 18, footL: [22, 21, 92], footR: [2, -21, 84] }],
    [0.985, { fistR: [32, -5, 116], dir: norm([0.7, 0, 0.71]), lean: 10, hip: [9, 0, 40], footL: [20, 22, 34], footR: [6, -22, 30], hu: 0 }, 'in'],
    [1.02, { fistR: [21, -4, 70], dir: norm([0.59, 0, -0.807]), lean: 33, hip: [13, 0, -21], hu: 8, hf: 4, footL: [21, 25, 5], footR: [4, -25, 5], toeL: 20, toeR: -20, elR: [-0.4, -1, 0.3], elL: [-0.4, 1, 0.3] }, 'lin'],
    [1.12, { fistR: [20, -4, 73], lean: 40, hip: [14, 0, -25] }, 'out'], [1.5, { lean: 34, hip: [13, 0, -21], fistR: [21, -4, 70], jaw: 0.6 }],
    [1.8, { lean: 30, fistR: [26, -14, 64], dir: norm([0.74, -0.2, -0.64]), hip: [10, 0, -13] }],
    [2.05, { two: 0, fistR: [34, -42, 64], dir: norm([0.8, -0.58, 0.1]), lean: 20, hip: [10, 0, -5], hu: 2, jaw: 0.3, elR: STAND.elR, elL: STAND.elL, fistL: [36, 26, 48] }],
  ], (t, p) => shaken(p, shiver(t, 0.9 * held(t, 0.66, 0.93))), STAND, { ...STAND, hip: [11, 0, 0], footL: [18, 20, 5], footR: [7, -21, 5] }),
};

// --- THE WAR CRY --------------------------------------------------------------------------------------------------------------------------------------------
const BEAT_IN: Partial<Pose> = { fistL: [27, 5, 65], fistR: [16, -54, 80], twist: -16, lean: 24, hip: [0, 1, -8], hu: 8, jaw: 0.8, dir: norm([-0.1, -0.32, 0.94]) };
const BEAT_OUT: Partial<Pose> = { fistL: [30, 48, 84], fistR: [20, -52, 68], twist: 12, lean: 14, hip: [0, -1, -4], hu: 0, jaw: 0.3, dir: norm([-0.2, -0.42, 0.88]) };
const ROAR: Partial<Pose> = { lean: -30, twist: 0, hu: 50, ht: 0, hf: 1, jaw: 1.1, hip: [-2, 0, 9], fistL: [2, 66, 108], open: 1, fistR: [4, -62, 108], dir: norm([-0.12, -0.52, 0.84]), footL: [5, 24, 9], footR: [-5, -24, 9], elL: [-0.6, 0.5, -1], elR: [-0.6, -0.5, -1], roll: 0 };
const warcry: CaMove = {
  name: 'warcry', long: 3.3, fps: 30, n: 100, carry: (t) => chiefCarry('warcry', t), slow: [[1.1, 2.15], [2.7, 3.3]],
  pose: beats(3.3, [
    [0.14, BEAT_OUT], [0.23, BEAT_IN, 'in'], [0.34, BEAT_OUT], [0.42, BEAT_IN, 'in'], [0.52, BEAT_OUT], [0.59, BEAT_IN, 'in'], [0.67, BEAT_OUT], [0.73, BEAT_IN, 'in'],
    // (gathered into himself; and thrown open)
    [0.9, { lean: 46, twist: 0, hu: -26, jaw: 0, hip: [2, 0, -17], fistL: [36, 14, 48], fistR: [36, -34, 52], dir: norm([-0.45, -0.5, 0.74]), footL: [8, 23, 5], footR: [-5, -24, 5] }, 'out'],
    [0.97, ROAR, 'lin'], [1.1, { lean: -35, hu: 56, hip: [-3, 0, 10] }, 'out'], [1.85, { lean: -33, hu: 58, hip: [-3, 0, 9] }],
    [2.18, { lean: 26, hu: 0, jaw: 0.7, open: 0, hip: [0, 0, -9], fistL: [38, 27, 52], fistR: [22, -50, 62], dir: norm([-0.3, -0.42, 0.86]), footL: [6, 20, 5], footR: [-6, -21, 5], elL: STAND.elL, elR: STAND.elR }],
    // (and at you: three strides)
    [2.3, { hip: [16, 1, -7], footR: [28, -19, 14], lean: 30, twist: 10 }, 'lin'], [2.4, { hip: [32, -4, -11], footR: [44, -19, 5], footL: [26, 20, 15], twist: 4 }, 'lin'],
    [2.5, { hip: [48, 3, -8], footL: [60, 20, 5], footR: [50, -20, 14], twist: -12 }, 'lin'], [2.6, { hip: [62, 0, -11], footR: [70, -20, 5], footL: [62, 20, 5], lean: 27, twist: 2 }, 'lin'], [2.8, { hip: [62, 0, -7], lean: 20 }, 'out'],
  ], (t, p) => {
    const h = held(t, 0.99, 1.85), q = shaken(p, shiver(t, 1.4 * h + 0.8 * held(t, 0.8, 0.9)));
    return { ...q, ht: q.ht + 9 * h * Math.sin(t * 8.5), jaw: q.jaw - 0.14 * h * (Math.round(t * 15) % 2) };
  }, STAND, { ...STAND, hip: [62, 0, 0], footL: [69, 20, 5], footR: [58, -21, 5] }),
  say: (t) => ({ rage: clamp((t - 0.97) / 0.2), spit: t > 0.97 && t < 1.95 ? (t - 0.97) % 0.62 : undefined }),
};

// --- THE RUSH ------------------------------------------------------------------------------------------------------------------------------------------------
/** The tree behind him, its roots in the ground. */
const DRAGS: Partial<Pose> = { fistR: [-10, -52, 48], dir: norm([-0.8, -0.24, -0.5]), elR: [-0.6, -1, 0.3] };
const rush: CaMove = {
  name: 'rush', long: 2.6, fps: 30, n: 79, carry: (t) => chiefCarry('rush', t), tears: [[1.44, 1.58]], slow: [[0.78, 1.12], [1.8, 2.6]],
  pose: beats(2.6, [
    // (his left shoulder brought round before him, his chin behind it, the tree let down behind)
    [0.3, { ...DRAGS, lean: 27, twist: -36, hip: [-6, 0, -8], hu: 4, ht: 24, hf: 2, jaw: 0.4, fistL: [35, 4, 50], elL: [0.7, 1, 0], footL: [14, 17, 5] }],
    [0.42, { footR: [-14, -20, 17], hip: [-5, 2, -6] }], [0.52, { footR: [-3, -20, 5], hip: [-4, 0, -10] }, 'in'], [0.66, { footR: [-16, -20, 19], hip: [-5, 2, -6] }], [0.76, { footR: [-3, -20, 5], hip: [-4, 0, -11] }, 'in'],
    [0.95, { footR: [-26, -20, 5], hip: [-17, 0, -15], lean: 32, hu: 6, jaw: 0.7 }], [1.15, { hip: [-19, 0, -16], lean: 34 }],
    [1.21, { hip: [6, 0, -5], lean: 36, jaw: 1 }, 'lin'], [1.45, { hip: [160, 0, -3], lean: 37 }, 'lin'],
    // (up from under, out of the ground, his whole back behind it)
    [1.485, { hip: [168, 0, -8], lean: 26, twist: 0, fistR: [24, -40, 52], dir: norm([0.6, -0.2, -0.77]), elR: [-1, -0.5, 0.2], fistL: [18, 50, 60], ht: 0, footL: [196, 18, 5], footR: [166, -20, 5] }, 'lin'],
    [1.52, { hip: [173, 0, 1], lean: -14, twist: 26, hu: 20, jaw: 1, fistR: [38, -20, 102], dir: norm([0.5, 0.05, 0.86]), elR: [-0.2, -1, -0.3], elL: [-0.6, 1, -0.2] }, 'lin'],
    [1.62, { hip: [176, 0, 3], lean: -20, twist: 34, fistR: [26, -12, 118], dir: norm([-0.28, 0.2, 0.94]), footR: [178, -20, 9] }, 'out'],
    [1.95, { hip: [178, 0, -9], lean: 14, twist: 0, hu: 0, jaw: 0.6, fistR: [26, -44, 72], dir: norm([-0.1, -0.36, 0.93]), fistL: [36, 28, 48], elL: STAND.elL, elR: STAND.elR, footL: [196, 20, 5], footR: [172, -21, 5] }],
  ], (t, p) => {
    let q = shaken(p, shiver(t, 1.0 * held(t, 0.95, 1.14)));
    // (his run: each foot down twice, four strides like falling trees)
    if (t > 1.15 && t < 1.485) {
      const u = (t - 1.15) / 0.168, at = q.hip[0], foot = (u0: number, l: number): V3 => { const v = ((u0 % 1) + 1) % 1; return v < 0.5 ? [at + 34 - 68 * (v / 0.5), l, 5] : [at - 34 + 68 * ((v - 0.5) / 0.5), l, 5 + 17 * Math.sin(Math.PI * (v - 0.5) / 0.5)]; };
      const k = sm((t - 1.15) / 0.05) * (1 - sm((t - 1.455) / 0.03));
      const fl = foot(u + 0.62, 19), fr = foot(u + 0.12, -20), mix = (a: V3, b: V3): V3 => a.map((v, i) => mixn(v, b[i], k)) as unknown as V3;
      q = { ...q, footL: mix(q.footL, fl), footR: mix(q.footR, fr), hip: [q.hip[0], q.hip[1], q.hip[2] + 5 * k * Math.abs(Math.sin(u * Math.PI * 2))], roll: 7 * k * Math.sin(u * Math.PI * 2) };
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
  const where = (t: number): V3[] => { const p = poseOf(m, t), r = rigOf(p), d = m.carry(m.loop ? t : clamp(t, 0, m.long)); return [r.T([24, 0, 47]), add(r.head.c, mul(r.head.f, 5)), r.T([-22, 8, 44]), add([0, 0, 36], p.hip)].map((q) => [q[0] + d, q[1], q[2]] as V3); };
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
    const back = w[1] - w[0] > 0.2 ? 0.13 : 0.075, d = m.carry(t), s: [V3, V3][] = [];
    for (let k = 0; k <= 14; k++) {
      const q = Math.max(w[0] - 0.02, t - back + (back * k) / 14), pq = onHisFeet(m.pose(clamp(q, 0, m.long))), a = ((pq.turn - p.turn) * Math.PI) / 180, R = (v: V3): V3 => { const x = v[0] - d; return [x * Math.cos(a) - v[1] * Math.sin(a), x * Math.sin(a) + v[1] * Math.cos(a), Math.max(1, v[2])]; };
      s.push([R(clubAt(pq, 24)), R(clubAt(pq, 64))]);
    }
    fr.smear = s;
  }
  return fr;
}
