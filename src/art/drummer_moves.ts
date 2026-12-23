// THE DRUMMER'S MOVES, 30 pictures a second, in his own lengths (src/art/drummer_beast.ts): he weighs as much as a house, so he is slow to
// begin and cannot be stopped. `picks`: the pictures of a move that are painted (every one of a blow, every second or third of the rest).
import { POSE } from './drummer_beast';
import type { BeastPose, Foot } from './drummer_beast';
import { easeIn, easeOut, keyed, linear, mod, planted, smooth, stride } from './snow_kit';
import type { Key, Step } from './snow_kit';
import type { V3 } from './skeleton';

export interface Move {
  frames: number; loop?: boolean; hit?: number;
  /** Which of his looks it is painted in: 1 the tower and the ice on him, 2 those gone, 3 the drum broken too. */
  looks: readonly (1 | 2 | 3)[];
  picks: readonly number[];
  pose: (f: number) => BeastPose;
  /** How far he has gone by then, forward. */
  carry?: (f: number) => number;
}
const HOME: readonly [V3, V3, V3, V3] = [[32, 18, 0], [22, -18, 0], [-38, 17, 0], [-50, -16, 0]];
/** As he stands: the trunk hung out before the drum and curled, the club just off the snow. */
export const STAND: BeastPose = {
  lean: 1, roll: 0, twist: 0, by: [0, 0, 0], feet: HOME as unknown as BeastPose['feet'], head: [2, 0, 0], ears: [0.36, 0.36], drag: 14, wave: [0.22, 0],
  trunk: [[0, 2, 0], [0.2, -34, 0], [0.5, -86, 0], [0.8, -34, 0], [1, 14, 0]], onto: 0, mouth: 0, swing: 0, beat: 0, sway: 0, ice: 0.5, awake: true,
};
type Feet = readonly [(f: number) => V3, (f: number) => V3, (f: number) => V3, (f: number) => V3];
const step = (i: number, ...s: Step[]): ((f: number) => V3) => planted(HOME[i], s);
const T = (...a: readonly (readonly [number, number])[]): BeastPose['trunk'] => a.map(([up, left], i) => [[0, 0.2, 0.5, 0.8, 1][i], up, left] as const);
/** A move by its keys and its feet; what always goes on (ears, breath) laid over it. */
function move(frames: number, keys: readonly Key<BeastPose>[], feet: Feet, toes: readonly (readonly [foot: number, a: number, b: number, deg: number])[] = []): (f: number) => BeastPose {
  const k = keyed<BeastPose>(STAND, keys);
  return (f) => {
    const p = k(f);
    return { ...p, wave: [p.wave?.[0] ?? 0.22, (f / 30) * 5.2], feet: feet.map((q, i) => { const v = q(f); let toe = 0; for (const [n, a, b, d] of toes) if (n === i && f > a && f < b) toe += Math.sin(((f - a) / (b - a)) * Math.PI) * d; return [v[0], v[1], v[2], toe] as Foot; }) as unknown as BeastPose['feet'] };
  };
}
const every = (from: number, till: number, by: number): number[] => { const o: number[] = []; for (let i = from; i <= till; i += by) o.push(i); return o; };
const { high, beat, sweep, rear } = POSE;
const TAU = Math.PI * 2;

export const MOVES: Readonly<Record<string, Move>> = {
  // HE KEEPS TIME: the club swings like a clock's weight, all his weight goes over with it, and a foot taps
  idle: {
    frames: 48, loop: true, looks: [1, 2, 3], picks: every(0, 42, 6),
    pose: (f) => {
      const a = (f / 48) * TAU, s = Math.sin(a), c = Math.cos(a), tap = Math.max(0, Math.sin(((f - 30) / 12) * Math.PI)) * (f > 30 && f < 42 ? 1 : 0);
      return { ...STAND, by: [0, s * 3, -0.8 + c * 0.8], roll: s * 2.6, head: [2 - tap * 4, s * 3, -s * 7], ears: [0.36 + c * 0.16, 0.36 + c * 0.16], drag: 14 + s * 10, wave: [0.25, a], swing: s * 1.5, sway: -s * 3,
        trunk: T([2, s * 4], [-34, s * 9], [-86, s * 18], [-34, s * 34 + c * 8], [14, s * 52 + c * 20]), feet: [[32, 18, tap * 6, tap * 22], [22, -18, 0], [-38, 17, 0], [-50, -16, 0]] };
    },
  },
  // HE WALKS: one foot after another, hind then fore of a side; the shoulders roll over each, the head nods into it
  walk: {
    frames: 48, loop: true, looks: [1, 2, 3], picks: every(0, 42, 6), carry: (f) => (f / 48) * 78,
    pose: (f) => {
      const p = f / 48, a = p * TAU, at = (i: number, ph: number): Foot => { const [x, z, on] = stride(p + ph, 0.66, 78, 13); return [HOME[i][0] - 2 + x, HOME[i][1], z, on ? 0 : 26 * Math.sin((mod(p + ph, 1) - 0.66) / 0.34 * Math.PI)]; };
      const s = Math.sin(a), d = Math.cos(2 * a);
      return { ...STAND, by: [0, s * 3.4, d * 1.6 - 1.5], roll: s * 3.4, twist: Math.cos(a) * 2.4, lean: 2 + d * 1.2, head: [5 + d * 3.4, s * 2, -Math.cos(a) * 5], ears: [0.36 + d * 0.12, 0.36 + d * 0.12], drag: 16 + d * 9, wave: [0.3, 2 * a], swing: 3 + d * 4, sway: s * 5,
        trunk: T([4, s * 3], [-34, s * 7], [-82, s * 15], [-30, s * 27], [16, s * 40]), feet: [at(0, 0.75), at(1, 0.25), at(2, 0), at(3, 0.5)] };
    },
  },
  // THE BEAT. A second to see it: down first, then up and back with all of him; held, straining; and three pictures to the drum
  beat: {
    frames: 72, hit: 37, looks: [1, 2], picks: [3, 5, 8, 10, 13, 15, 18, 20, 23, 25, 28, 30, 33, 35, 36, 37, 40, 46, 60],
    pose: move(72, [
      [0, {}],
      [7, { lean: 6, by: [5, 0, -5], head: [16, 0, 0], ears: [0.15, 0.15], trunk: T([-14, 0], [-56, 0], [-80, 0], [-20, 0], [30, 0]) }],
      [18, { lean: -9, by: [-4, 0, -5], roll: -2, head: [-16, 0, 0], ears: [0.6, 0.6], drag: 34, mouth: 0.5, swing: 8, trunk: T([40, 0], [66, 0], [52, 0], [38, 0], [20, 0]) }],
      [28, { ...high, feet: undefined as never, ice: 0.5, lean: -20, trunk: T([40, 0], [84, 0], [116, 0], [166, 0], [214, 0]) }, easeOut],
      [34, { lean: -23, by: [-11, 0, -11], head: [-37, 0, 0], drag: 14, trunk: T([44, 0], [90, 0], [124, 0], [178, 0], [230, 0]) }],
      [35, { lean: -12, by: [-4, 0, -9], head: [-30, 0, 0], ears: [0.7, 0.7], drag: 40, swing: 12, trunk: T([46, 0], [74, 0], [92, 0], [118, 0], [140, 0]) }, linear],
      [36, { lean: 1, by: [4, 0, -9], ears: [0.7, 0.7], drag: 46, swing: 16, mouth: 0.6, trunk: T([44, 0], [52, 0], [26, 0], [10, 0], [6, 0]), onto: 0 }, linear],
      [37, { ...beat, feet: undefined as never, ice: 0.5, mouth: 0.3, drag: 10 }, linear],
      [38, { lean: 12, by: [10, 0, -12], drag: -30, ears: [1.1, 1.1] }, linear],
      [43, { lean: 11, by: [10, 0, -11], ears: [0.8, 0.8], drag: 20, beat: 0.8 }],
      [47, { ears: [0.4, 0.4], drag: 20, beat: 0.7, swing: 18, mouth: 0 }],
      [57, { lean: 4, by: [2, 0, -3], head: [-6, 0, 0], onto: 0, beat: 0, swing: -4, trunk: T([20, 0], [16, 0], [-60, 0], [-80, 0], [-50, 0]) }],
      [71, { ...STAND, feet: undefined as never }],
    ], [step(0, [17, 35, [30, 19, 15], 6], [35, 37, [47, 25, 0], 0], [58, 70, HOME[0], 6]), step(1, [48, 60, HOME[1], 4]), step(2, [8, 18, [-34, 18, 0], 5], [60, 70, HOME[2], 4]), step(3, [3, 13, [-60, -17, 0], 6], [50, 62, HOME[3], 5])], [[0, 17, 37, 34]]),
  },
  // THE SWEEP. The club dragged round behind his left shoulder, neck and head after it; then the whole front of him thrown across
  sweep: {
    frames: 70, hit: 32, looks: [1, 2, 3], picks: [3, 5, 8, 10, 13, 15, 18, 20, 23, 25, 28, 30, 31, 32, 35, 41, 48, 57],
    pose: move(70, [
      [0, {}],
      [9, { roll: -4, twist: 5, head: [10, 0, 16], trunk: T([-10, 26], [-46, 40], [-60, 62], [-14, 90], [4, 116]) }],
      [22, { lean: 6, roll: -11, twist: 13, by: [-7, 7, -8], head: [10, -10, 42], ears: [0.8, 0.15], drag: 30, mouth: 0.3, trunk: T([4, 58], [-14, 92], [-32, 122], [-8, 150], [6, 172]) }, easeOut],
      [29, { roll: -13, twist: 15, by: [-10, 8, -10], head: [10, -12, 47], trunk: T([6, 64], [-12, 100], [-32, 132], [-8, 160], [6, 184]) }],
      [30, { lean: 9, roll: -4, twist: 8, by: [-2, 3, -10], head: [16, -4, 28], ears: [0.6, 0.4], trunk: T([-4, 46], [-20, 78], [-30, 108], [-6, 136], [4, 160]) }, linear],
      [31, { lean: 12, roll: 3, twist: 0, by: [8, -2, -10], head: [20, 2, 6], mouth: 0.8, trunk: T([-14, 14], [-30, 34], [-24, 62], [-2, 88], [2, 108]) }, linear],
      [32, { lean: 14, roll: 9, twist: -8, by: [15, -7, -11], head: [22, 8, -16], ears: [0.3, 0.8], trunk: T([-20, -20], [-34, -8], [-18, 16], [0, 38], [2, 54]) }, linear],
      [43, { roll: 13, twist: -17, by: [16, -12, -10], head: [20, 12, -42], drag: 36, trunk: T([-18, -60], [-34, -74], [-18, -78], [0, -76], [4, -72]) }, (k) => 1 - (1 - k) ** 1.7],
      [49, { roll: 10, twist: -14, mouth: 0.2, trunk: T([-14, -58], [-40, -76], [-26, -86], [-4, -90], [6, -92]) }],
      [69, { ...STAND, feet: undefined as never }],
    ], [step(0, [6, 18, [24, 30, 0], 6], [52, 64, HOME[0], 5]), step(1, [16, 26, [10, -24, 0], 6], [29, 32, [46, -30, 0], 6], [44, 56, HOME[1], 6]), step(2, [10, 20, [-36, 23, 0], 4], [56, 66, HOME[2], 3]), step(3, [36, 45, [-46, -22, 0], 4], [60, 69, HOME[3], 3])]),
  },
  // THE CLUB STRAIGHT DOWN: over his own head and into the ice before him; it sticks, he hauls at it, and that is the hero's chance
  slam: {
    frames: 84, hit: 34, looks: [1, 2], picks: [3, 5, 8, 10, 13, 15, 18, 20, 23, 25, 28, 30, 31, 32, 33, 34, 46, 63],
    pose: move(84, [
      [0, {}],
      [8, { lean: 5, by: [3, 0, -4], head: [12, 0, 0], trunk: T([-10, 0], [-50, 0], [-84, 0], [-24, 0], [24, 0]) }],
      [24, { lean: -14, by: [-8, 0, -9], head: [-28, 0, 0], ears: [0.8, 0.8], drag: 30, mouth: 0.9, swing: 10, trunk: T([40, 0], [82, 0], [112, 0], [156, 0], [196, 0]) }, easeOut],
      [30, { lean: -17, by: [-11, 0, -10], head: [-32, 0, 0], trunk: T([44, 0], [88, 0], [120, 0], [170, 0], [216, 0]) }],
      [31, { lean: -8, by: [-3, 0, -9], head: [-22, 0, 0], drag: 44, trunk: T([44, 0], [70, 0], [90, 0], [116, 0], [138, 0]) }, linear],
      [32, { lean: 2, by: [6, 0, -9], head: [-6, 0, 0], trunk: T([40, 0], [56, 0], [62, 0], [70, 0], [84, 0]) }, linear],
      [33, { lean: 10, by: [13, 0, -11], head: [12, 0, 0], mouth: 0.6, trunk: T([22, 0], [30, 0], [22, 0], [12, 0], [10, 0]) }, linear],
      [34, { lean: 17, by: [18, 0, -14], head: [8, 0, 0], ears: [0.6, 0.6], drag: 0, trunk: T([-14, 0], [-14, 0], [-26, 0], [-50, 0], [-66, 0]) }, linear],
      [37, { lean: 18, by: [18, 0, -15], ears: [0.9, 0.9], drag: -24 }],
      [46, { lean: 15, by: [15, 0, -13], ears: [0.4, 0.4], drag: 16, head: [7, 3, 3], mouth: 0 }],
      [52, { lean: 11, by: [9, 0, -12], head: [1, -4, -4], mouth: 0.4, trunk: T([-10, 0], [-10, 0], [-22, 0], [-52, 0], [-70, 0]) }],
      [55, { lean: 14, by: [13, 0, -13], head: [6, 3, 2] }],
      [61, { lean: 6, by: [1, 0, -11], head: [2, 0, 0], mouth: 0.7, trunk: T([-2, 0], [-8, 0], [-24, 0], [-54, 0], [-72, 0]) }],
      [68, { lean: -3, by: [-3, 0, -5], head: [-8, 0, 0], mouth: 0, trunk: T([16, 0], [6, 0], [-40, 0], [-50, 0], [-30, 0]) }],
      [83, { ...STAND, feet: undefined as never }],
    ], [step(0, [30, 34, [50, 23, 0], 8], [66, 78, HOME[0], 6]), step(1, [10, 20, [16, -21, 0], 5], [70, 82, HOME[1], 5]), step(2, [8, 18, [-34, 19, 0], 4], [60, 72, HOME[2], 4]), step(3, [4, 14, [-60, -18, 0], 5], [56, 66, HOME[3], 5])]),
  },
  // THE LIFT: he rams the club into the snow beside him and lets it go; the bare trunk goes out low, round whoever stands there, up over his
  // brow with him, and flings him; and then he takes his club again
  lift: {
    frames: 98, hit: 52, looks: [1, 2], picks: [3, 6, 9, 10, 11, 14, 17, 19, 22, 24, 27, 29, 32, 35, 38, 41, 45, 49, 50, 51, 52, 55, 63, 71, 79, 83, 90],
    pose: (() => {
      const m = move(98, [
        [0, {}],
        [7, { lean: -7, by: [-5, 0, -4], roll: 3, head: [-12, 0, 10], ears: [0.6, 0.6], trunk: T([20, 14], [24, 26], [-34, 34], [-62, 34], [-80, 30]) }, easeOut],
        [11, { lean: 9, by: [8, 0, -9], roll: 5, head: [14, 0, 14], drag: 0, trunk: T([-6, 24], [-20, 30], [-40, 34], [-70, 34], [-80, 30]) }, easeIn],
        [17, { lean: 7, by: [7, 0, -8], roll: 2, head: [12, 0, 8], ears: [0.8, 0.8], drag: 20, trunk: T([2, 20], [-24, 26], [-50, 20], [-30, 6], [20, -10]) }],
        [23, { lean: 9, by: [9, 0, -8], roll: 0, head: [16, 0, -2], trunk: T([-16, -4], [-40, -10], [-26, 0], [2, 20], [6, 40]) }],
        [29, { lean: 9, by: [10, 0, -8], head: [15, 0, -2], trunk: T([-16, -4], [-36, -8], [-6, 20], [6, 190], [6, 420]) }],
        [42, { lean: -13, by: [-6, 0, -9], head: [-26, 0, 0], ears: [0.8, 0.8], mouth: 0.8, swing: 8, trunk: T([44, 0], [86, 0], [60, 20], [0, 190], [0, 420]) }, smooth],
        [50, { lean: -17, by: [-10, 0, -10], head: [-31, 0, 0], trunk: T([50, 0], [102, 0], [84, 20], [8, 190], [4, 420]) }],
        [51, { lean: -6, by: [-1, 0, -10], head: [-18, 0, 0], drag: 44, trunk: T([44, 0], [66, 0], [62, 10], [36, 90], [24, 200]) }, linear],
        [52, { lean: 11, by: [13, 0, -10], head: [6, 0, 0], drag: 46, trunk: T([20, 0], [24, 0], [16, 0], [12, 10], [16, 24]) }, linear],
        [60, { lean: 12, by: [12, 0, -9], head: [12, 0, 2], ears: [0.8, 0.8], drag: -14, mouth: 0.2, trunk: T([0, 0], [-16, 2], [-30, 6], [-14, 10], [10, 14]) }],
        [71, { lean: 8, by: [8, 0, -8], roll: 3, head: [12, 0, 12], ears: [0.4, 0.4], mouth: 0, trunk: T([-2, 22], [-24, 28], [-50, 26], [-40, 0], [10, -30]) }],
        [80, { lean: 5, by: [3, 0, -8], roll: 3, head: [8, 0, 10], drag: 20, trunk: T([4, 20], [-22, 26], [-60, 30], [-76, 30], [-80, 30]) }],
        [97, { ...STAND, feet: undefined as never }],
      ], [step(0, [3, 10, [40, 24, 0], 7], [78, 92, HOME[0], 5]), step(1, [30, 40, [16, -20, 0], 5], [49, 52, [36, -22, 0], 5], [68, 80, HOME[1], 5]), step(2, [26, 36, [-34, 18, 0], 4], [82, 92, HOME[2], 3]), step(3, [20, 32, [-58, -17, 0], 5], [84, 95, HOME[3], 4])]);
      const kept = keyed({ stuck: 0, grip: 1 }, [[0, {}], [5, {}], [11, { stuck: 1 }, easeIn], [12, {}], [19, { grip: 0 }], [68, {}], [79, { grip: 1 }], [80, {}], [88, { stuck: 0 }]]);
      return (f: number): BeastPose => ({ ...m(f), stuck: [[100, 38, 9], [0.12, 0.16, -1], kept(f).stuck], grip: kept(f).grip });
    })(),
  },
  // THE CHARGE: he gathers (head drawn down and back, a foot raking the ice) ...
  gather: {
    frames: 36, looks: [1, 2, 3], picks: [8, 16, 22, 30],
    pose: move(36, [
      [0, {}],
      [12, { lean: -5, by: [-9, 0, -7], head: [26, 0, 0], ears: [0.9, 0.9], drag: 24, swing: -6, trunk: T([-20, 0], [-50, 0], [-90, 0], [-120, 0], [-150, 0]) }],
      [28, { lean: -3, by: [-15, 0, -11], head: [31, 0, 0], ears: [0.95, 0.95], mouth: 0.3, trunk: T([-10, 0], [-30, 0], [-80, 0], [-140, 0], [-180, 0]) }],
      [35, { lean: 9, by: [4, 0, -9], roll: 1, head: [15, 0, 3], ears: [0.4, 0.4], drag: 26, mouth: 0.9, sway: 30, trunk: T([8, 2], [34, 4], [70, 5], [110, 4], [140, 0]) }, easeIn],
    ], [step(0, [11, 17, [44, 19, 5], 7], [17, 21, [20, 19, 1], 0], [21, 26, [44, 19, 5], 6], [26, 30, [22, 19, 0], 0], [31, 36, [58, 20, 10], 6]), step(1), step(2, [3, 11, [-32, 18, 0], 5]), step(3, [7, 14, [-60, -17, 0], 5])], [[0, 11, 31, 30]]),
  },
  // ... and runs: all that weight falling forward from foot to foot ...
  charge: {
    frames: 16, loop: true, looks: [1, 2, 3], picks: every(0, 14, 2), carry: (f) => (f / 16) * 156,
    pose: (f) => {
      const p = f / 16, a = p * TAU, at = (i: number, ph: number): Foot => { const [x, z, on] = stride(p + ph, 0.42, 156, i < 2 ? 24 : 19, 8); return [HOME[i][0] + x * 0.92, HOME[i][1] + (HOME[i][1] > 0 ? 2 : -2), z, on ? 0 : (x > 10 ? -20 : 44) * Math.sin(((mod(p + ph, 1) - 0.42) / 0.58) * Math.PI)]; };
      const s = Math.sin(a), d = Math.sin(a + 0.8);
      return { ...STAND, lean: 6 + d * 6, by: [8, s * 2.5, 3 + Math.cos(a) * 5.5], roll: 2 + s * 4.5, twist: s * 3, head: [12 - d * 10, s * 4, 4 + s * 5], ears: [0.16 + d * 0.1, 0.16 + d * 0.1], drag: 8 + d * 14, wave: [0.85, a], mouth: 0.8 + d * 0.2, sway: 60 + s * 12, swing: 8 + d * 8,
        trunk: T([14 + d * 6, 4], [54 + d * 8, 8 + s * 5], [102 - d * 8, 10 + s * 8], [158 - d * 16, 8 + s * 14], [200 - d * 26, s * 18]), feet: [at(0, 0.62), at(1, 0.12), at(2, 0.0), at(3, 0.5)] };
    },
  },
  // ... and cannot stop: the forelegs braced before him, the haunches down, sliding on the ice, his head dragged round
  slide: {
    frames: 54, looks: [1, 2, 3], picks: [0, 3, 7, 21, 41], carry: (f) => 128 * (1 - (1 - Math.min(1, f / 30)) ** 2.4),
    pose: move(54, [
      [0, { lean: 8, by: [8, 0, 2], roll: 2, head: [10, 0, 4], ears: [0.2, 0.2], mouth: 0.9, sway: 60, swing: 8, trunk: T([14, 4], [54, 8], [102, 10], [158, 8], [200, 0]) }],
      [6, { lean: -8, by: [-14, 0, -12], roll: 6, head: [-10, 0, -4], ears: [1, 1], drag: -20, sway: 20, swing: 34, trunk: T([30, 0], [50, 0], [44, 0], [20, 0], [0, 0]) }, easeOut],
      [16, { lean: -10, by: [-18, 0, -17], roll: 8, twist: 7, head: [-12, 6, 14], ears: [0.8, 0.8], drag: 24, sway: -10, swing: 18, trunk: T([20, 14], [16, 24], [-10, 40], [-30, 56], [-20, 70]) }],
      [28, { lean: -6, by: [-12, 0, -13], roll: 3, twist: 9, head: [-2, 2, 20], mouth: 0.3, swing: -8, trunk: T([6, 18], [-26, 30], [-66, 44], [-20, 58], [10, 70]) }],
      [53, { ...STAND, feet: undefined as never }],
    ], [planted([60, 21, 4], [[0, 4, [64, 23, 0], 6], [30, 40, HOME[0], 6]]), planted([22, -18, 6], [[0, 6, [54, -24, 0], 10], [36, 46, HOME[1], 6]]), planted([-14, 18, 0], [[4, 10, [-20, 22, 0], 4], [28, 38, HOME[2], 4]]), planted([-70, -17, 8], [[0, 8, [-34, -20, 0], 8], [42, 52, HOME[3], 4]])]),
  },
  // THE STAMP, on whoever is under his belly: first the belly comes down; then up off both forefeet, and down on them
  stamp: {
    frames: 62, hit: 34, looks: [1, 2], picks: [4, 8, 12, 16, 19, 22, 25, 28, 32, 33, 34, 44, 53],
    pose: move(62, [
      [0, {}],
      [13, { lean: 7, by: [0, 0, -21], head: [8, 0, 0], ears: [0.7, 0.7], drag: 26, trunk: T([-4, 0], [-10, 0], [-40, 0], [-20, 0], [10, 0]) }],
      [26, { lean: -43, by: [1, 0, -9], head: [2, 0, 0], ears: [0.9, 0.9], drag: 34, mouth: 0.8, swing: 4, trunk: T([26, 0], [62, 0], [96, 0], [130, 0], [166, 0]) }, smooth],
      [31, { lean: -47, by: [0, 0, -10], head: [-3, 0, 0], trunk: T([28, 0], [66, 0], [102, 0], [140, 0], [180, 0]) }],
      [32, { lean: -36, by: [3, 0, -10], drag: 44, trunk: T([28, 0], [66, 0], [104, 0], [146, 0], [188, 0]) }, linear],
      [33, { lean: -13, by: [5, 0, -11], trunk: T([26, 0], [58, 0], [96, 0], [140, 0], [180, 0]) }, linear],
      [34, { lean: 13, by: [6, 0, -15], head: [-4, 0, 0], drag: 10, trunk: T([10, 0], [34, 0], [70, 0], [110, 0], [140, 0]) }, linear],
      [36, { lean: 14, by: [6, 0, -18], head: [2, 0, 0], ears: [1, 1], drag: -24, trunk: T([-4, 0], [2, 0], [10, 0], [10, 0], [10, 0]) }, linear],
      [44, { lean: 9, by: [4, 0, -14], ears: [0.5, 0.5], drag: 18, mouth: 0, trunk: T([-10, 0], [-40, 0], [-60, 0], [-20, 0], [10, 0]) }],
      [61, { ...STAND, feet: undefined as never }],
    ], [(f) => foreUp(f, 0, 1.95), (f) => foreUp(f, 1, 1.95), step(2, [14, 22, [-28, 19, 0], 4], [48, 58, HOME[2], 3]), step(3, [10, 18, [-50, -19, 0], 2])], [[0, 16, 34, 34], [1, 16, 34, 46]]),
  },
  // AT TWO THIRDS: he shakes himself like a wet dog as big as a house; the ice goes, and the tower with it
  shake: {
    frames: 60, looks: [1], picks: [0, 8, 14, 17, 20, 23, 26, 29, 32, 35, 50],
    pose: (f) => {
      const k = Math.min(1, f / 14) * Math.min(1, Math.max(0, (48 - f) / 14)), w = Math.sin((f / 30) * TAU * 3.75), v = Math.sin((f / 30) * TAU * 3.75 - 1.1), u = smooth(Math.min(1, f / 14)) * smooth(Math.min(1, Math.max(0, (56 - f) / 12)));
      return { ...STAND, lean: 1 + u * 3, by: [0, w * 4 * k, -9 * u], roll: w * 13 * k, twist: v * 7 * k, head: [2 + u * 14, v * 20 * k, v * 24 * k], ears: [0.4 + 0.6 * k * (0.5 + 0.5 * v), 0.4 + 0.6 * k * (0.5 - 0.5 * v)], drag: 14 + v * 44 * k, wave: [0.22 + k * 0.7, f * 0.9], mouth: u * 0.7, sway: -w * 22 * k, swing: 6 * u,
        trunk: T([2 - u * 10, v * 20 * k], [-34, v * 40 * k], [-80 + u * 20, v * 62 * k], [-34 + u * 26, w * -70 * k], [14, w * -96 * k]), feet: [[34, 23 * u + 18 * (1 - u), 0], [24, -23 * u - 18 * (1 - u), 0], [-38, 21 * u + 17 * (1 - u), 0], [-50, -20 * u - 16 * (1 - u), 0]] };
    },
  },
  // AT ONE THIRD: he breaks it. Reared higher than for any beat, and through it
  smash: {
    frames: 72, hit: 38, looks: [2], picks: [4, 8, 12, 15, 18, 21, 24, 28, 32, 36, 37, 38, 39, 47, 55, 64],
    pose: move(72, [
      [0, {}],
      [10, { lean: 7, by: [2, 0, -10], head: [24, 0, 0], ears: [0.9, 0.9], mouth: 0.6, trunk: T([-14, 0], [-60, 0], [-100, 0], [-60, 0], [0, 0]) }],
      [26, { lean: -33, by: [-4, 0, -9], head: [-24, 0, 0], drag: 30, mouth: 1, swing: 22, trunk: T([40, 0], [84, 0], [118, 0], [168, 0], [216, 0]) }, smooth],
      [35, { lean: -37, by: [-7, 0, -10], head: [-28, 0, 0], trunk: T([44, 0], [90, 0], [128, 0], [184, 0], [238, 0]) }],
      [36, { lean: -22, by: [0, 0, -10], drag: 46, trunk: T([46, 0], [76, 0], [94, 0], [122, 0], [146, 0]) }, linear],
      [37, { lean: -4, by: [6, 0, -10], trunk: T([42, 0], [48, 0], [22, 0], [4, 0], [0, 0]) }, linear],
      [38, { ...beat, feet: undefined as never, ice: 0.5, lean: 13, by: [11, 0, -14], head: [-20, 0, 0], beat: 1.4, mouth: 1 }, linear],
      [40, { lean: 16, by: [12, 0, -17], head: [4, 0, 0], onto: 0, beat: 0, swing: -10, trunk: T([-10, 0], [-30, 0], [-70, 0], [-70, 0], [-30, 0]) }, linear],
      [47, { lean: 13, by: [11, 0, -15], head: [12, 8, 12], ears: [0.6, 0.6], drag: 20, swing: 14, trunk: T([-14, 14], [-40, 22], [-60, 30], [-20, 40], [6, 50]) }],
      [55, { lean: 2, by: [0, 0, -6], head: [-22, 0, 0], ears: [0.95, 0.95], mouth: 1, swing: -4, trunk: T([36, 0], [70, 0], [64, 0], [40, 0], [16, 0]) }],
      [71, { ...STAND, feet: undefined as never, mouth: 0 }],
    ], [(f) => foreUp(f - 4, 0), (f) => foreUp(f - 4, 1), step(2, [14, 22, [-32, 19, 0], 4], [56, 66, HOME[2], 3]), step(3, [10, 18, [-52, -19, 0], 3])], [[0, 20, 38, 34], [1, 20, 38, 46]]),
  },
  // FROM THEN ON he beats the ground itself: up on his hind legs, both forefeet and the club, and all of it at once
  pound: {
    frames: 82, hit: 40, looks: [3], picks: [4, 8, 12, 15, 18, 21, 24, 28, 32, 37, 38, 39, 40, 50, 60, 70],
    pose: move(82, [
      [0, {}],
      [10, { lean: 9, by: [2, 0, -15], head: [22, 0, 0], ears: [0.6, 0.6], drag: 26, trunk: T([-14, 0], [-56, 0], [-90, 0], [-40, 0], [10, 0]) }],
      [28, { ...rear, feet: undefined as never, tower: undefined, slabs: undefined, drum: undefined, trunk: T([30, 0], [66, 0], [104, 0], [146, 0], [196, 0]) }, smooth],
      [36, { lean: -52, by: [1, 0, -10], head: [14, 0, 0], drag: 10, trunk: T([34, 0], [72, 0], [112, 0], [158, 0], [212, 0]) }],
      [37, { lean: -40, by: [6, 0, -10], drag: 40, trunk: T([36, 0], [66, 0], [94, 0], [126, 0], [160, 0]) }, linear],
      [38, { lean: -22, by: [12, 0, -11], drag: 48, trunk: T([36, 0], [56, 0], [68, 0], [80, 0], [96, 0]) }, linear],
      [39, { lean: 0, by: [17, 0, -12], head: [2, 0, 0], trunk: T([20, 0], [24, 0], [18, 0], [6, 0], [4, 0]) }, linear],
      [40, { lean: 18, by: [20, 0, -17], head: [3, 0, 0], ears: [0.7, 0.7], drag: 6, swing: -10, trunk: T([-12, 0], [-14, 0], [-28, 0], [-50, 0], [-64, 0]) }, linear],
      [43, { lean: 20, by: [20, 0, -20], ears: [1, 1], drag: -26, swing: 26 }],
      [52, { lean: 16, by: [18, 0, -17], ears: [0.4, 0.4], drag: 18, mouth: 0.2, swing: 0 }],
      [64, { lean: 5, by: [6, 0, -9], head: [6, 0, 0], trunk: T([4, 0], [-16, 0], [-50, 0], [-56, 0], [-30, 0]) }],
      [81, { ...STAND, feet: undefined as never }],
    ], [(f) => foreUp(f - 6, 0, 1.75, 16), (f) => foreUp(f - 6, 1, 1.95, 16), step(2, [12, 22, [-24, 20, 0], 4], [66, 76, HOME[2], 4]), step(3, [8, 16, [-50, -20, 0], 3], [72, 81, HOME[3], 3])], [[0, 20, 40, 32], [1, 20, 40, 46]]),
  },
  // HE WAKES (his entrance, drummer_fight.gd `_entering`): out of the very pose he froze in, the club over the drum since that day; the ice falls
  // off him while he only shivers; then he gathers all his weight behind that one blow, slowly, and it comes down
  wake: {
    frames: 116, hit: 71, looks: [1], picks: [0, 10, 20, 30, 35, 40, 45, 50, 55, 60, 65, 69, 70, 71, 74, 82, 92, 104],
    pose: move(116, [
      [0, { ...POSE.frozen, feet: undefined as never, ice: 0.5, swing: 0 }],
      [14, { head: [-3, 0, 2], ears: [0.42, 0.5], roll: 1.6 }],
      [26, { head: [-8, 0, -2], ears: [0.6, 0.7], roll: -1.6, mouth: 0.25 }],
      [40, { lean: 7, by: [5, 0, -6], roll: 0, head: [12, 0, 0], ears: [0.2, 0.2], drag: 20, mouth: 0.1, trunk: T([10, 0], [40, 0], [26, 0], [-66, 0], [-92, 0]) }],
      [62, { ...high, feet: undefined as never, ice: 0.5, lean: -21, trunk: T([40, 0], [84, 0], [112, 0], [158, 0], [206, 0]) }, smooth],
      [68, { lean: -24, by: [-11, 0, -11], head: [-37, 0, 0], drag: 14, trunk: T([44, 0], [90, 0], [124, 0], [178, 0], [230, 0]) }],
      [69, { lean: -12, by: [-4, 0, -9], head: [-30, 0, 0], ears: [0.7, 0.7], drag: 40, swing: 12, trunk: T([46, 0], [74, 0], [92, 0], [118, 0], [140, 0]) }, linear],
      [70, { lean: 1, by: [4, 0, -9], ears: [0.7, 0.7], drag: 46, swing: 16, mouth: 0.6, trunk: T([44, 0], [52, 0], [26, 0], [10, 0], [6, 0]), onto: 0 }, linear],
      [71, { ...beat, feet: undefined as never, ice: 0.5, mouth: 0.3, drag: 10 }, linear],
      [72, { lean: 12, by: [10, 0, -12], drag: -30, ears: [1.1, 1.1] }, linear],
      [80, { lean: 11, by: [10, 0, -11], ears: [0.8, 0.8], drag: 20, beat: 0.8 }],
      [88, { ears: [0.4, 0.4], drag: 20, beat: 0.7, swing: 18, mouth: 0 }],
      [100, { lean: 4, by: [2, 0, -3], head: [-6, 0, 0], onto: 0, beat: 0, swing: -4, trunk: T([20, 0], [16, 0], [-60, 0], [-80, 0], [-50, 0]) }],
      [115, { ...STAND, feet: undefined as never }],
    ], [planted([33, 18, 0], [[46, 69, [30, 19, 15], 6], [69, 71, [47, 25, 0], 0], [100, 113, HOME[0], 6]]), planted([20, -18, 0], [[90, 102, HOME[1], 4]]), planted([-38, 17, 0], [[36, 48, [-34, 18, 0], 5], [103, 114, HOME[2], 4]]), planted([-52, -16, 0], [[30, 42, [-60, -17, 0], 6], [92, 106, HOME[3], 5]])], [[0, 46, 71, 34]]),
  },
  // HIS FALL: the hind legs first, slowly; then the fore; the trunk comes up once more over the drum's place, and does not come down
  fall: {
    frames: 126, looks: [3], picks: [0, 6, 12, 19, 26, 32, 38, 47, 56, 71, 84, 92, 100, 112],
    pose: move(126, [
      [0, { mouth: 0.5 }],
      [12, { lean: -4, by: [-7, 5, -8], roll: 7, head: [-14, 8, 8], ears: [0.8, 0.8], mouth: 0.9, trunk: T([26, 10], [30, 18], [-20, 26], [-60, 34], [-40, 40]) }],
      [26, { lean: 5, by: [4, -5, -9], roll: -7, head: [20, -8, -10], ears: [0.3, 0.3], mouth: 0.3, trunk: T([-10, -8], [-52, -12], [-80, -18], [-14, -26], [8, -34]) }],
      [46, { lean: -16, by: [-7, 0, -36], roll: -2, head: [10, 0, 0], ears: [0.4, 0.4], trunk: T([4, 0], [-26, 0], [-60, 0], [-20, 0], [8, 0]) }, easeIn],
      [50, { lean: -14, by: [-7, 0, -40], ears: [0.7, 0.7], drag: -10 }],
      [70, { lean: 1, by: [-5, 0, -42], roll: 2, head: [4, 0, 4], ears: [0.2, 0.2], drag: 10, mouth: 0, swing: 10, trunk: T([-10, 0], [-24, 0], [-30, 0], [0, 6], [4, 14]) }, easeIn],
      [74, { lean: 2, by: [-5, 0, -44], ears: [0.5, 0.5], drag: -8 }],
      [82, { ears: [0.25, 0.25], drag: 12 }],
      [112, { lean: 0, head: [-20, 0, 0], ears: [0.42, 0.42], trunk: T([40, 0], [80, -4], [44, -6], [-78, -4], [-100, 0]) }],
      [125, {}],
    ], [step(0, [8, 18, [40, 23, 0], 5], [58, 70, [16, 22, 5], 2]), step(1, [22, 32, [28, -23, 0], 5], [54, 67, [10, -22, 5], 2]), step(2, [14, 24, [-46, 22, 0], 4], [34, 46, [-74, 22, 4], 1]), step(3, [28, 36, [-58, -21, 0], 4], [36, 47, [-82, -21, 4], 1])], [[0, 58, 200, 50], [1, 54, 200, 50]]),
  },
};
/** Both forefeet off the ground and down again together (told by the move's own second: they leave at 16, are highest at 28, are down at 34). */
function foreUp(f: number, i: 0 | 1, high = 1, out = 0): V3 {
  const h = HOME[i], y = h[1] * 1.12, top = (i ? 52 : 44) * high, d: V3 = [40 + out + (i ? -4 : 3), h[1] * 1.3, 0];
  if (f <= 14 + i * 2) return [h[0], h[1], 0];
  if (f < 27) { const k = smooth((f - 14 - i * 2) / (13 - i * 2)); return [h[0] + (40 - h[0] + out * 0.4) * k, h[1] + (y - h[1]) * k, top * k]; }
  if (f < 31) return [40 + out * 0.4, y, top * (1 + 0.04 * (f - 27))];
  if (f < 34) { const k = (f - 31) / 3; return [40 + out * 0.4 + (d[0] - 40 - out * 0.4) * k, y + (d[1] - y) * k, top * 1.12 * (1 - k ** 2.4)]; }
  const b = 50 + i * 6;
  if (f < b) return d;
  const k = Math.min(1, (f - b) / 9);
  const q = smooth(k);
  return [d[0] + (h[0] - d[0]) * q, d[1] + (h[1] - d[1]) * q, Math.sin(k * Math.PI) * 5];
}
/** What he wears in each look. */
export const LOOK = { 1: { tower: true, slabs: true, drum: 'hung' }, 2: { tower: false, slabs: false, drum: 'hung' }, 3: { tower: false, slabs: false, drum: 'broken' } } as const satisfies Record<number, Partial<BeastPose>>;
/** (the ice and the tower leave him as he shakes, the drum as he goes through it: one move, two looks) */
export const CHANGES: Readonly<Record<string, readonly [at: number, to: 2 | 3]>> = { shake: [26, 2], smash: [39, 3] };
export const posed = (m: string, f: number, look: 1 | 2 | 3): BeastPose => { const c = CHANGES[m], l = c && f >= c[0] ? c[1] : look; return { ...MOVES[m].pose(f), ...LOOK[l], awake: true, ice: 0.42 }; };
void linear;
