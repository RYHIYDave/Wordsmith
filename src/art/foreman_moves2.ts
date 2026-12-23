// THE FOREMAN'S FIGHT, AS NUMBERS (src/art/foreman_body2.ts paints them; tools/foreman_fight2.ts bakes them; godot/scripts/jungle/foreman.gd plays them): each move a row of
// poses at times, thirty to the second, and between two of them every one between. With each goes HIS SAW: from the hand, which way (`yaw` degrees to his left, `up`), how it
// bends on its way (`by`, `bu`: so many degrees more at its far end), how it is turned about itself (`roll`: 0 the teeth to his left, -90 down) and how it rings.
// The blade is never longer or shorter: it is laid out piece by piece from the hand (blade()). `pics`: when he is painted anew.
import { posed } from './herd_folk_kit';
import type { Key } from './herd_folk_kit';
import type { Body } from './foreman_body2';
import { ARC } from './foreman_body2';
import { add, cross, mul } from './skeleton';
import type { V3 } from './skeleton';

export interface Saw { yaw: number; up: number; by: number; bu: number; roll: number; tw: number; ring: number }
export type Pose2 = Body & Saw;
export interface Move { keys: readonly Key<Pose2>[]; long: number; pics: readonly number[]; loop?: boolean; sides?: readonly number[] }

const D = Math.PI / 180;
/** The blade at t (0 the hand, 1 the far grip): where it is, which way it runs, which way its teeth look. */
export function blade(q: Saw, from: V3, n = 24): { p: V3; d: V3; up: V3 }[] {
  const o: { p: V3; d: V3; up: V3 }[] = []; let p = from;
  for (let i = 0; i <= n; i++) {
    const s = i / n, a = (q.yaw + q.by * s + q.ring * Math.sin(s * Math.PI * 3) * s) * D, e = (q.up + q.bu * s) * D, r = (q.roll + q.tw * s) * D;
    const d: V3 = [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)], l: V3 = [-Math.sin(a), Math.cos(a), 0], v = cross(d, l);
    if (i) p = add(p, mul(d, ARC / n));
    o.push({ p, d, up: add(mul(l, Math.cos(r)), mul(v, Math.sin(r))) });
  }
  return o;
}

const S0: Pose2 = { hip: [0, 0, 8], hips: [-2, 0, -6], chest: [2, -3, -6], head: [4, 0, 34], handR: [21, -18, 45], handL: [6, 21, 33], footR: [-6, -10, 3], footL: [8, 10, 3], toeR: 0, toeL: 0, outR: -28, outL: 24, elbowR: [0, -0.9, -0.6], elbowL: [-0.8, 0.8, 0], left: 0, peg: [0.35, -0.5, 0.8], held: 1, bareR: 0, bareL: 0, yaw: 181, up: 44, by: 0, bu: -86, roll: -22, tw: 0, ring: 0 };
const P = (o: Partial<Pose2>, on: Pose2 = S0): Pose2 => ({ ...on, ...o });
/** The same stand told the other two ways about, for a blade that goes on over his head to the front, or round by his right. */
const SF = P({ yaw: 1, up: 136, bu: 86, roll: 158 }), SM = P({ yaw: -179 });
const TWO = { left: 1, elbowR: [-0.5, -0.8, -0.2] as V3, elbowL: [-0.4, 0.8, -0.3] as V3 };

const stand2 = P({ hip: [0, 0, 7], chest: [4, -3, -8], head: [3, 0, 30], handR: [21, -18, 44], handL: [7, 21, 32], up: 42, bu: -80 });
const W0 = P({ hip: [3, 0, 5], hips: [6, 0, 8], chest: [10, -3, -10], footR: [-17, -8, 7], toeR: 34, footL: [18, 8, 3], toeL: -10 });
const W1 = P({ hip: [2, 0, 8], hips: [4, 0, 0], chest: [9, -3, -6], footR: [2, -8, 9], toeR: 6, footL: [2, 8, 3], up: 47, bu: -92 });
const W2 = P({ hip: [3, 0, 5], hips: [6, 0, -8], chest: [10, -3, -2], footR: [18, -8, 3], toeR: -10, footL: [-17, 8, 7], toeL: 34 });
const W3 = P({ hip: [2, 0, 8], hips: [4, 0, 0], chest: [9, -3, -6], footR: [2, -8, 3], footL: [2, 8, 9], toeL: 6, up: 47, bu: -92 });

// ---- THE SWING: wound so far round that the blade bends the wrong way
const wound = P({ ...TWO, hip: [-10, -2, -2], hips: [0, 0, -40], chest: [4, -5, -64], head: [0, 0, 92], handR: [-14, -24, 43], footR: [-22, -11, 3], footL: [16, 10, 3], outR: -60, peg: [0.15, 0.3, 0.94], elbowR: [-0.3, -1, 0.2], elbowL: [0.4, 0.4, -0.8], yaw: -176, up: 14, by: 58, bu: -16, roll: -34 });
const strain = P({ hip: [-13, -2, -4], chest: [0, -6, -70], head: [2, 0, 98], handR: [-17, -23, 44], by: 74, yaw: -186, ring: 3 }, wound);
const mid = P({ ...TWO, hip: [2, -2, -4], hips: [10, 0, -8], chest: [18, 0, -14], head: [-14, 0, 6], handR: [16, -27, 34], footR: [-24, -11, 3], footL: [24, 10, 3], toeR: 24, peg: [0.1, 0.1, 1], elbowR: [-0.5, -0.8, -0.2], yaw: -56, up: -6, by: -54, bu: 0, roll: -6 });
const lands = P({ ...TWO, hip: [13, 0, -7], hips: [20, 0, 14], chest: [28, 0, 20], head: [-34, 0, -22], handR: [36, -14, 31], footR: [-27, -10, 3], footL: [30, 9, 3], toeR: 42, peg: [0.1, 0.36, 0.93], elbowR: [-0.1, -1, -0.5], elbowL: [0, 1, -0.4], yaw: 14, up: -8, by: -40, bu: 0, roll: -4, ring: 4 });
// (once right round: he leans back from it, his heels under him, and it hauls him about; two steps of it)
const R0 = P({ ...TWO, hip: [-6, 0, -5], hips: [-14, 0, 4], chest: [-16, 0, 8], head: [16, 0, 16], handR: [27, -6, 33], footR: [9, -9, 3], footL: [2, 10, 5.5], toeR: -14, toeL: 12, peg: [0, 0.2, 1], elbowR: [-0.7, -0.8, -0.2], elbowL: [-0.7, 0.8, -0.2], yaw: 8, up: -7, by: -30, bu: 0, roll: -4, ring: 4 });
const R1 = P({ hips: [-14, 0, -6], chest: [-18, 0, 2], footR: [2, -10, 5.5], footL: [10, 9, 3], toeR: 12, toeL: -14 }, R0);
const on = P({ ...TWO, hip: [8, 5, -2], hips: [10, 0, 34], chest: [12, 4, 54], head: [-4, 0, -52], handR: [18, 24, 42], footR: [-17, -13, 3], footL: [24, 12, 3], toeR: 46, outL: 40, peg: [0, 0, 1], elbowR: [0.5, 0, -0.6], elbowL: [-0.8, 0.5, 0], yaw: 108, up: 10, by: 30, bu: -6, roll: -20, ring: 6 });
// (a log stops it dead: his arms run on into it, his head thrown forward, his teeth ringing)
const clang = P({ hip: [6, 0, -4], hips: [8, 0, 8], chest: [16, 0, 10], head: [-12, 0, -8], handR: [30, -10, 32], footR: [-20, -11, 3], footL: [22, 11, 3], toeR: 26, yaw: 10, by: 34, ring: 9 }, lands);
const clang2 = P({ hip: [-3, 0, -6], hips: [-4, 0, 6], chest: [2, 0, 8], head: [22, 0, 4], handR: [24, -9, 30], ring: -9, by: 6 }, clang);

// ---- THE WHIP: both grips over his head, the blade a hoop; one let go
const hoop = P({ hip: [-3, 0, 2], hips: [-6, 0, 0], chest: [-12, 0, 0], head: [14, 0, 0], handR: [10, -22, 64], handL: [10, 22, 64], footR: [-8, -15, 3], footL: [8, 15, 3], outR: -44, outL: 44, left: 2, peg: [0.9, -0.1, 0.4], elbowR: [-0.2, -1, -0.5], elbowL: [-0.2, 1, -0.5], yaw: 90, up: 160, by: 0, bu: -320, roll: 0 });
const hoop2 = P({ hip: [-7, 0, -4], hips: [-12, 0, 0], chest: [-20, 0, -4], head: [24, 0, 4], handR: [0, -21, 66], handL: [0, 21, 66], ring: 5 }, hoop);
const loose = P({ hip: [4, 0, -2], hips: [10, 0, -12], chest: [16, 0, -20], head: [-8, 0, 20], handR: [24, -22, 58], handL: [10, 26, 56], footR: [-16, -14, 3], footL: [20, 13, 3], toeR: 24, left: 0, yaw: 6, up: 96, by: -10, bu: -60, roll: -78, peg: [0.8, 0, 0.6], elbowR: [-0.2, -1, -0.4], elbowL: [-0.3, 1, 0.1] });
const lash = P({ hip: [14, 0, -9], hips: [24, 0, 10], chest: [38, 4, 18], head: [-38, 0, -16], handR: [42, -10, 24], handL: [-12, 27, 48], footR: [-28, -12, 3], footL: [30, 12, 3], toeR: 46, left: 0, yaw: 0, up: -3, by: 0, bu: -6, roll: 4, ring: 6, peg: [0.2, 0.1, 0.97], elbowR: [0, -1, -0.3], elbowL: [-0.8, 0.7, 0.2] });

// ---- PUSH AND DRAW: the blade flat on the ground
const FLAT = { up: 0, by: 0, bu: 0, roll: 180 };
// (drawn back past his hip, his whole back round with it, the blade arched between its ends; then flung out along the floor, he after it, down on his front thigh)
const flat0 = P({ ...TWO, ...FLAT, hip: [-15, 0, -13], hips: [0, 0, -34], chest: [8, 0, -50], head: [-6, 0, 66], handR: [-22, -20, 15], footR: [-24, -13, 3], footL: [16, 12, 3], toeR: 14, outR: -46, outL: 26, peg: [0, 0.96, 0.28], elbowR: [-0.7, -0.8, 0.3], elbowL: [0.2, 0.5, -0.6], yaw: -2, up: 34, bu: -66 });
const flat1 = P({ hip: [18, 0, -16], hips: [32, 0, 6], chest: [46, 0, 10], head: [-50, 0, -10], handR: [52, -6, 6.5], footR: [-32, -11, 3], footL: [24, 12, 3], toeR: 48, outR: -30, elbowR: [-0.6, -0.9, 0.3], elbowL: [-0.6, 0.9, 0.3], yaw: 0, up: -3, bu: 3, ring: 1 }, flat0);
const flat2 = P({ hip: [-20, 0, -14], hips: [-18, 0, -30], chest: [-16, 0, -46], head: [14, 0, 60], handR: [-26, -20, 17], footR: [-14, -13, 3], footL: [18, 13, 3], toeL: -18, toeR: 0, up: 42, bu: -80, ring: 3 }, flat0);
const flatB = P({ hip: [-22, 0, -14], chest: [4, 0, -56], handR: [-26, -20, 16], up: 38, bu: -74 }, flat0);

// ---- THE CUT: the trunk stands TRUNK before him
export const TRUNK = 76;
const LEVEL = { yaw: 1, up: 0, by: 0, bu: 0, roll: 200, ring: 0 };
const saw0 = P({ ...TWO, ...LEVEL, hip: [-2, 0, -8], hips: [6, 0, 0], chest: [14, 0, 0], head: [-8, 0, 4], handR: [22, -2, 24], footR: [-20, -13, 3], footL: [18, 12, 3], toeR: 20, peg: [0.05, 0.1, 1], elbowR: [-0.5, -0.9, 0.1], elbowL: [-0.5, 0.9, 0.1] });
const pull = P({ hip: [-16, 0, -11], hips: [-16, 0, -10], chest: [-22, 0, -14], head: [24, 0, 12], handR: [9, -2, 24], footR: [-18, -13, 3], footL: [18, 12, 3], toeR: 0, toeL: -16, bu: -3, ring: 1 }, saw0);
const push = P({ hip: [12, 0, -12], hips: [28, 0, 8], chest: [40, 0, 12], head: [-40, 0, -4], handR: [40, -2, 23], footR: [-26, -13, 3], footL: [20, 12, 3], toeR: 44, bu: 4 }, saw0);
const tear = P({ hip: [-14, 0, -4], hips: [-10, 0, -34], chest: [-12, 0, -48], head: [4, 0, 50], handR: [-12, -22, 40], footR: [-24, -13, 3], footL: [14, 11, 3], outR: -50, toeL: -10, yaw: -62, up: 16, by: 10, bu: -14, roll: 210, ring: 7 }, saw0);
const back = P({ hip: [0, 0, 7], hips: [-2, 0, -20], chest: [2, -3, -30], head: [4, 0, 40], handR: [18, -20, 45], handL: [10, 20, 40], footR: [-10, -11, 3], footL: [10, 10, 3], ring: 3 }, S0);
// (it binds: he hangs back from it with all his weight, a boot against the trunk; it does not come)
const bind0 = P({ hip: [-20, 0, -9], hips: [-26, 0, 0], chest: [-34, 0, 0], head: [34, 0, 0], handR: [6, -2, 25], footR: [-10, -13, 3], footL: [34, 11, 22], toeL: -58, toeR: -6, ring: 3, elbowR: [-0.6, -0.9, 0], elbowL: [-0.6, 0.9, 0] }, saw0);
const bind1 = P({ hip: [-9, 0, -8], hips: [-4, 0, 6], chest: [-2, 0, 10], head: [8, 0, -26], handR: [12, -2, 25], footL: [30, 11, 20], toeL: -50, ring: -3 }, bind0);

// ---- TWO PULL
const dragged = P({ ...TWO, hip: [-12, 0, -13], hips: [-24, 0, 0], chest: [-24, 0, 0], head: [30, 0, 0], handR: [17, -6, 34], footR: [15, -10, 3], footL: [24, 10, 3], toeR: -32, toeL: -28, peg: [0, 0.2, 0.98], elbowR: [-0.7, -0.8, -0.2], elbowL: [-0.7, 0.8, -0.2], yaw: 0, up: 0, by: 0, bu: 0, roll: -50 });
const dragged2 = P({ hip: [-7, 0, -11], hips: [-16, 0, 4], chest: [-12, 0, 8], head: [18, 0, -6], handR: [22, -6, 33], footR: [18, -10, 3], footL: [20, 10, 3] }, dragged);
const drags = P({ ...TWO, hip: [11, 0, -7], hips: [24, 0, 0], chest: [24, 0, 8], head: [-32, 0, 14], handR: [22, -20, 42], footR: [-26, -10, 3], footL: [18, 10, 3], toeR: 46, peg: [0.2, 0.7, 0.6], elbowR: [0.1, -1, -0.5], elbowL: [0.2, 1, -0.5], yaw: 180, up: 0, by: 0, bu: 0, roll: -50 });
const drags2 = P({ hip: [14, 0, -9], chest: [30, 0, 0], footR: [-14, -10, 7], toeR: 20, footL: [22, 10, 3], head: [-38, 0, 6] }, drags);

// ---- it lets go: over he goes; he lies; he gets up
const hit = P({ hip: [-12, 0, 0], hips: [-28, 0, 0], chest: [-34, 0, 0], head: [-6, 0, 0], handR: [16, -22, 58], handL: [16, 24, 60], footR: [8, -10, 5], footL: [16, 10, 8], toeR: -24, toeL: -30, yaw: 150, up: 60, by: 0, bu: -80, roll: 0, ring: 14 });
const down = P({ hip: [-14, 0, -23], hips: [-52, 0, 0], chest: [-58, 0, 0], head: [22, 0, 0], handR: [-18, -30, 9], handL: [-22, 29, 9], footR: [16, -12, 3], footL: [18, 12, 3], toeR: -34, toeL: -30, outR: -40, outL: 38, elbowR: [-0.8, -0.8, 0.5], elbowL: [-0.8, 0.8, 0.5], peg: [0.96, -0.2, 0.1], yaw: -58, up: -4, by: 26, bu: 5, roll: 20, ring: 0 });
const down2 = P({ hip: [-14, 0, -22], chest: [-54, 0, 0], head: [32, 0, 8], hips: [-50, 0, 0] }, down);
const knee = P({ hip: [-4, 0, -14], hips: [14, 0, 0], chest: [26, 0, -6], head: [-8, 0, 10], handR: [18, -22, 22], handL: [16, 16, 26], footR: [-18, -11, 5], footL: [14, 11, 3], toeR: 48, yaw: -120, up: 6, by: 20, bu: -8, roll: 20 });

// ---- THE LAST FIFTH: he tears it out of their hold
const rip = P({ hip: [-18, 0, -14], hips: [-30, 0, -14], chest: [-34, 0, -26], head: [36, 0, 26], handR: [4, -16, 36], footR: [6, -12, 3], footL: [24, 11, 3], toeL: -34, toeR: -20, ring: 5 }, dragged);
const freed = P({ hip: [-6, 0, 2], hips: [-10, 0, -30], chest: [-14, 0, -46], head: [6, 0, 50], handR: [-6, -26, 54], footR: [-22, -12, 3], footL: [12, 11, 3], yaw: -150, up: 40, by: 40, bu: -60, ring: 10, roll: -30 }, wound);
// ---- he whistles them up, two fingers in his beard
const whistle = P({ hip: [-2, 0, 9], hips: [-6, 0, 0], chest: [-8, 0, -2], head: [10, 0, 6], handL: [14, 2, 57], elbowL: [0.2, 1, -0.5] });

// ---- HIS END. The blade is fast in the stump TRUNK before him; he hauls; the gloves pull; he looks up; it takes him
const e_pull = P({ hip: [-18, 0, -11], hips: [-22, 0, 0], chest: [-28, 0, 0], head: [28, 0, 0], handR: [8, -2, 24], footR: [-14, -13, 3], footL: [18, 12, 3], toeL: -20 }, saw0);
const e_jerk = P({ hip: [6, 0, -8], hips: [20, 0, 0], chest: [32, 0, 0], head: [-26, 0, 0], handR: [34, -2, 24], footR: [-24, -13, 3], footL: [20, 12, 3], toeR: 36 }, saw0);
const e_look = P({ hip: [0, 0, -4], hips: [2, 0, 0], chest: [2, 0, 0], head: [26, 0, 0], handR: [28, -2, 25], footR: [-18, -13, 3], footL: [16, 12, 3], toeR: 6 }, saw0);
const e_taken = P({ hip: [-16, 0, -14], hips: [-26, 0, 0], chest: [-16, 0, 0], head: [26, 0, 0], handR: [20, -2, 27], footR: [12, -11, 3], footL: [20, 11, 3], toeR: -30, toeL: -34 }, saw0);
const e_one = P({ left: 0, bareL: 1, hip: [-30, 0, -15], hips: [-34, 0, 0], chest: [-26, 0, -20], head: [30, 0, 16], handR: [6, -6, 30], handL: [-14, 30, 52], footR: [0, -11, 3], footL: [10, 11, 3], elbowL: [-0.4, 0.8, 0.4] }, e_taken);
const e_gone = P({ left: 0, held: 0, bareL: 1, bareR: 1, hip: [-34, 0, -16], hips: [-40, 0, 0], chest: [-34, 0, 0], head: [38, 0, 0], handR: [4, -24, 52], handL: [2, 26, 50], footR: [-4, -11, 3], footL: [6, 11, 3], elbowL: [-0.4, 0.8, 0.4], elbowR: [-0.4, -0.8, 0.4] }, e_taken);
const e_gone2 = P({ chest: [-28, 0, 6], head: [34, 0, -14], handR: [8, -20, 56], handL: [-4, 28, 44] }, e_gone);

// ---- he arrives
const a_far = P({ hip: [0, 0, 7], hips: [0, 0, 0], chest: [4, 0, 0], head: [-24, 0, 0], handR: [20, -2, 30], footR: [-8, -11, 3], footL: [8, 11, 3], toeR: 0 }, saw0);
const a_hero = P({ hip: [0, 0, 9], chest: [-2, 0, -6], head: [14, 0, 0], hips: [-2, 0, -4] }, a_far);
const a_up = P({ hip: [-2, 0, 8], chest: [-6, 0, -20], hips: [-4, 0, -10], head: [10, 0, 0], handR: [16, -20, 52], handL: [14, 18, 46], left: 0, yaw: 1, up: 76, bu: 10, roll: 176, ring: 6, footR: [-8, -11, 3], footL: [8, 10, 3] }, S0);

const every = (long: number, n: number, from = 0): number[] => Array.from({ length: n }, (_, i) => Math.round((from + (i * (long - from)) / n) * 100) / 100);
/** HIS MOVES. Times in thirtieths. */
export const MOVES: Readonly<Record<string, Move>> = {
  stand: { keys: [[0, S0], [38, stand2], [76, S0]], long: 76, pics: every(76, 6), loop: true },
  walk: { keys: [[0, W0, 'line'], [9, W1, 'line'], [18, W2, 'line'], [27, W3, 'line'], [36, W0, 'line']], long: 36, pics: every(36, 8), loop: true },
  wind: { keys: [[0, SM], [9, P({ handR: [6, -27, 50], up: 50, bu: -66 }, SM)], [22, wound], [40, strain]], long: 40, pics: [0, 4, 8, 12, 16, 20, 26, 32, 37] },
  swing: { keys: [[0, strain], [1, P({ yaw: -172, chest: [6, -5, -60] }, strain), 'line'], [2.2, mid, 'line'], [3.4, lands, 'line'], [6, R0, 'out']], long: 6, pics: [0, 1, 2, 3, 4, 5] },
  round: { keys: [[0, R0, 'line'], [4, R1, 'line'], [8, R0, 'line']], long: 8, pics: [0, 2, 4, 6], loop: true },
  after: { keys: [[0, R0, 'line'], [11, on, 'out'], [17, P({ hip: [6, 4, 0], by: 14, ring: -5 }, on)], [26, P({ handR: [24, -2, 55], yaw: 152, up: 90, by: 0, bu: -46, roll: -22 })], [31, P({ handR: [23, -14, 50], yaw: 174, up: 66, bu: -84 })], [36, S0]], long: 36, pics: [0, 3, 6, 9, 14, 18, 21, 24, 28, 32] },
  clang: { keys: [[0, clang], [3, clang2, 'out'], [6, P({ hip: [2, 0, -5], ring: 7 }, clang)], [9, clang2], [12, P({ hip: [0, 0, -5], ring: 5 }, clang)], [15, clang2]], long: 15, pics: [0, 3, 6, 9, 12] , loop: true },
  unclang: { keys: [[0, clang2], [16, SF]], long: 16, pics: [0, 4, 8, 12] },
  hoop: { keys: [[0, S0], [10, P({ handR: [18, -30, 60], handL: [10, 22, 48], yaw: 140, up: 100, bu: -200, roll: -10 })], [15, P({ yaw: 100, up: 140, bu: -262, roll: -4, handR: [14, -34, 68], handL: [10, 23, 58] }, hoop)], [20, hoop], [38, hoop2], [40, hoop2]], long: 40, pics: [0, 4, 8, 12, 16, 20, 26, 32, 37] },
  lash: { keys: [[0, hoop2], [2.6, loose, 'line'], [5, lash, 'line'], [8, P({ hip: [16, 0, -11], chest: [42, 4, 20], ring: -4 }, lash), 'out'], [15, lash]], long: 15, pics: [0, 1, 2, 3, 4, 5, 8, 12] },
  curl: { keys: [[0, lash], [6, P({ by: 120, yaw: 30, up: 4, roll: -30 }, R1), 'in'], [7, P({ by: 120, yaw: 30, up: 4, roll: -30 }, R0)]], long: 7, pics: [0, 2, 4, 6] },
  flat: { keys: [[0, SF], [17, flat0], [30, flatB]], long: 30, pics: [0, 4, 7, 10, 13, 17, 23, 28] },
  out: { keys: [[0, flatB], [1, P({ hip: [-14, 0, -14] }, flatB), 'line'], [2.5, P({ hip: [2, 0, -15], chest: [26, 0, -22], hips: [18, 0, -14], handR: [16, -19, 11], up: 14, bu: -28, head: [-28, 0, 26] }, flat1), 'line'], [4, flat1, 'line'], [8, P({ hip: [19, 0, -17] }, flat1), 'out'], [18, P({ hip: [16, 0, -15], head: [-46, 0, -4], ring: 2 }, flat1)]], long: 18, pics: [0, 1, 2, 3, 4, 8, 14] },
  home: { keys: [[0, P({ hip: [16, 0, -15], head: [-46, 0, -4] }, flat1)], [3, flat2, 'line'], [9, P({ hip: [-22, 0, -14] }, flat2), 'out'], [17, flatB]], long: 17, pics: [0, 1, 2, 3, 6, 9, 13, 16] },
  unflat: { keys: [[0, flatB], [18, SF]], long: 18, pics: [0, 4, 8, 12, 15] },
  set: { keys: [[0, SF], [18, saw0]], long: 18, pics: [0, 4, 8, 12, 16], sides: [0, 4] },
  saw: { keys: [[0, push], [20, pull], [24, pull], [44, push], [48, push]], long: 48, pics: [0, 4, 7, 10, 13, 17, 21, 27, 30, 33, 36, 40], loop: true, sides: [0, 4] },
  tear: { keys: [[0, pull], [5, tear, 'in'], [14, tear], [26, back]], long: 26, pics: [0, 2, 4, 6, 12, 16, 20, 24], sides: [0, 4] },
  bind: { keys: [[0, bind1], [7, bind0, 'in'], [12, P({ hip: [-22, 0, -9], ring: -3 }, bind0)], [22, bind1]], long: 22, pics: [0, 3, 5, 7, 10, 14, 18], loop: true, sides: [0, 4] },
  dragged: { keys: [[0, dragged], [13, dragged2], [26, dragged]], long: 26, pics: every(26, 5), loop: true },
  drags: { keys: [[0, drags], [12, drags2], [24, drags]], long: 24, pics: every(24, 5), loop: true },
  over: { keys: [[0, dragged], [2, hit, 'line'], [9, down, 'in'], [12, down2], [16, down]], long: 16, pics: [0, 1, 2, 4, 6, 8, 10, 13] },
  lies: { keys: [[0, down], [18, down2], [36, down]], long: 36, pics: every(36, 4), loop: true },
  up: { keys: [[0, down], [13, knee], [21, P({ handR: [12, -25, 48], up: 40, bu: -60 }, SM)], [28, SM]], long: 28, pics: [0, 3, 6, 9, 12, 16, 20, 24] },
  rip: { keys: [[0, dragged], [12, rip], [20, P({ hip: [-20, 0, -15], ring: -5 }, rip)], [26, rip], [30, freed, 'in'], [40, freed], [47, P({ handR: [10, -26, 52], up: 52, bu: -70 }, SM)], [54, SM]], long: 54, pics: [0, 4, 8, 12, 17, 22, 27, 29, 31, 36, 42, 46, 50] },
  whistle: { keys: [[0, S0], [9, whistle], [20, whistle], [30, S0]], long: 30, pics: [0, 3, 6, 9, 21, 25] },
  haul: { keys: [[0, push], [14, e_pull], [20, e_pull], [26, saw0], [36, e_pull, 'in'], [44, e_pull]], long: 44, pics: [0, 4, 7, 10, 14, 23, 28, 32, 36], sides: [0] },
  jerked: { keys: [[0, e_pull], [3, e_jerk, 'line'], [16, e_jerk], [34, e_look], [50, e_look]], long: 50, pics: [0, 1, 2, 3, 9, 20, 24, 28, 33], sides: [0] },
  taken: { keys: [[0, e_look], [6, e_taken, 'in'], [18, e_taken], [22, e_one, 'in'], [70, P({ hip: [-33, 0, -15], chest: [-32, 0, -24], head: [36, 0, 22] }, e_one)]], long: 70, pics: [0, 2, 4, 6, 12, 18, 20, 22, 34, 46, 58, 68], sides: [0] },
  gone: { keys: [[0, e_gone], [12, e_gone2], [24, e_gone]], long: 24, pics: every(24, 5), loop: true, sides: [0] },
  behind: { keys: [[0, a_far], [30, P({ hip: [0, 0, 6] }, a_far)], [44, P({ head: [-6, 0, 4] }, a_far)], [58, a_hero], [110, P({ hip: [0, 0, 8] }, a_hero)]], long: 110, pics: [0, 30, 46, 50, 54, 58, 84], sides: [2] },
  shoulder: { keys: [[0, a_hero], [12, a_up], [26, SF]], long: 26, pics: [0, 3, 6, 9, 12, 16, 20, 24], sides: [2] },
};
export const at = (m: string, f: number): Pose2 => posed(MOVES[m].keys, f);
