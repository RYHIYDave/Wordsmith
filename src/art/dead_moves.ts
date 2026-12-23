// THE PRISON'S DEAD, HOW THEY MOVE (dead_bones.ts builds them): plodding and brittle. A leg falls long and locks, the frame drops on to it,
// the skull lolls a beat late, the jaw knocks; the other leg is dragged. In a blow the whole of him goes: the spine, a foot off the
// floor, all his weight after the sword. The game's own moments stand (monster.gd): the skeleton's blow lands 0.4 s in, the arrow leaves
// at 0.55 s, the rain at 0.9 s, the risen are 1.4 s coming. Frames: 30 a second.
import { ASTAND, HOW, LONG, PARTS, STAND, build, figure, solve } from './dead_bones';
import type { How, Look, Part, Places, Pose, Who } from './dead_bones';
import { M, Solid, WORLD, add, along, at, clamp, cross, dot, eyeOf, hash, len, mul, norm, sub, turned, way } from './dead_solid';
import type { Fr, V3 } from './dead_solid';

type Ease = (k: number) => number;
const smooth: Ease = (k) => clamp(k) ** 2 * (3 - 2 * clamp(k));
const out3: Ease = (k) => 1 - (1 - clamp(k)) ** 3;
const in2: Ease = (k) => clamp(k) ** 2;
const lin: Ease = (k) => clamp(k);
function mix<T>(a: T, b: T, k: number): T {
  if (typeof a === 'number') return (a + ((b as number) - a) * k) as T;
  if (Array.isArray(a)) return a.map((v, i) => mix(v, (b as unknown[])[i], k)) as T;
  return k >= 0.5 ? b : a;
}
const blend = (a: Pose, b: Pose, k: number): Pose => Object.fromEntries(Object.keys(a).map((n) => [n, n === 'arrow' ? (k >= 1 ? b.arrow : a.arrow) : mix(a[n as keyof Pose], b[n as keyof Pose], k)])) as unknown as Pose;
type Key = readonly [number, Partial<Pose>, Ease?];
/** Key poses, each said by what is new in it. */
function keyed(base: Pose, keys: readonly Key[]): (f: number) => Pose {
  let q = base;
  const K = keys.map(([t, p, e]) => ({ t, q: (q = { ...q, ...p }), e: e ?? smooth }));
  return (f) => {
    if (f <= K[0].t) return K[0].q;
    for (let i = 1; i < K.length; i++) if (f <= K[i].t) return blend(K[i - 1].q, K[i].q, K[i].e((f - K[i - 1].t) / (K[i].t - K[i - 1].t)));
    return K[K.length - 1].q;
  };
}
const A = LONG.ankle;
const mod1 = (v: number): number => ((v % 1) + 1) % 1;
const wave = (p: number): number => Math.sin(p * Math.PI * 2);
/** What he comes back to, a pose said whole. */
const whole = (P: Pose): Partial<Pose> => ({ ...P });

export interface Clip {
  frames: number;
  fps: number;
  loop?: boolean;
  hit?: number;
  pose?: (f: number) => Pose;
  /** (one that is no pose of a standing man: his parts where they lie) */
  solid?: (f: number, K: Look, v: number) => Solid;
  /** How many frames each picture is held. */
  hold?: (f: number) => number;
  /** Drawn from these sides only (the rest are the front's: baked_figure.gd). */
  sides?: number;
}

// --- standing: the ribs creak, the skull settles, on one frame the jaw knocks ---
const idle = (S: Pose): Clip => ({
  frames: 12, fps: 10, loop: true,
  pose: (f) => {
    const p = f / 12, b = wave(p), late = wave(p - 0.14);
    return { ...S, hip: add(S.hip, [0.3 * b, 0.6 * b, -0.5 - 0.5 * b]), chest: add(S.chest, [1.8 * b, 1.4 * b, 0]), head: add(S.head, [3 * late, 4 * late, 0]), jaw: S.jaw + (f === 7 ? 14 : f === 8 ? -10 : 3 * b),
      handL: add(S.handL, [0.5 * late, 0, 0.5 * b]), handR: add(S.handR, [-0.3 * b, 0, 0.5 * b]), wind: [0.05 * b, 0.12 * b, 0], glow: f % 6 === 5 ? 0.8 : 1 };
  },
});

// --- his walk: sixteen drawings; the left leg falls long and locks, the right is dragged after ---
const GO = { skeleton: 62, archer: 58 } as const;
function walk(S: Pose, who: Who): Clip {
  const N = 16;
  return {
    frames: N, fps: 30, loop: true,
    pose: (f) => {
      const p = f / N, go = GO[who];
      // (left: down from 0 to 0.44 of the round; right: from 0.5 to 0.88, a short dead step, its toes scraping as it comes)
      const leg = (q0: number, s: number, ahead: number, high: number): { x: number; z: number; k: number } => {
        const q = mod1(q0);
        if (q < s) return { x: ahead - go * q, z: 0, k: q / s };
        const k = (q - s) / (1 - s);
        return { x: ahead - go * s + go * s * smooth(k), z: Math.sin(k * Math.PI) * high, k: -k };
      };
      const L = leg(p, 0.44, 15, 9), R = leg(p - 0.5, 0.38, 9, 1.6);
      // (the frame drops on to the long leg just after it lands, and is hauled up over it)
      const drop = Math.exp(-(((mod1(p + 0.4) - 0.5) / 0.1) ** 2)), up = Math.exp(-(((p - 0.34) / 0.13) ** 2));
      const late = Math.exp(-(((mod1(p + 0.28) - 0.5) / 0.1) ** 2));
      const side = wave(p + 0.02);
      return { ...S,
        hip: [1 + 2 * side, 2.6 * side, -1.8 - 3.8 * drop + 1.7 * up], hips: [9 + 7 * drop, -7 * side, -14 * wave(p + 0.2)], chest: [15 + 12 * drop - 5 * up, 8 * side, 16 * wave(p + 0.2)],
        head: [-34 + 22 * late - 8 * drop, 5 - 13 * wave(p - 0.12), 8 * wave(p - 0.1)], jaw: 10 + 24 * late,
        footL: [L.x, 4.6, A + L.z + (L.k < 0 && L.k > -0.5 ? 2 * -L.k : 0)], footR: [R.x, -5, A + R.z + (R.k < 0 ? 1.6 : 0)],
        toeL: L.k < 0 ? (L.k > -0.55 ? 52 : -22) : L.k < 0.12 ? -14 : L.k > 0.8 ? 26 : 0, toeR: R.k < 0 ? 58 * (1 + 0.55 * R.k) : R.k > 0.6 ? 32 : 0, outR: -34, outL: 10,
        ...(who === 'skeleton'
          ? { handR: [-3 + 5 * wave(p + 0.4), -13, 20 - 3 * drop] as V3, handL: [2 + 11 * wave(p + 0.55), 11, 21 + 4 * wave(p + 0.3) - 3 * drop] as V3, sword: norm([-0.5 + 0.18 * wave(p + 0.35), -0.42, -0.72]), edge: norm([0.8, 0.5, 0]) }
          : { handL: [14 + 2 * wave(p + 0.5), 5, 27 - 3 * drop] as V3, handR: [1 + 11 * wave(p + 0.05), -12, 21 - 3 * drop] as V3, sword: norm([0.5 + 0.1 * side, -0.2, 0.84]), edge: norm([0.9, 0.3, -0.5]) }),
        wind: [-0.55 - 0.2 * wave(p * 2), 0.2 * side, 0.12 + 0.12 * drop], glow: 1 };
    },
  };
}
// --- his run when he first sees one: head down, thrown forward off his own feet, arms trailing ---
function run(S: Pose, who: Who): Clip {
  const N = 14, go = who === 'skeleton' ? 54.9 : 51.2;
  return {
    frames: N, fps: 30, loop: true,
    pose: (f) => {
      const p = f / N;
      const leg = (q0: number): { x: number; z: number; toe: number } => {
        const q = mod1(q0), s = 0.4;
        if (q < s) return { x: 9 - go * q, z: 0, toe: q > 0.24 ? 40 * ((q - 0.24) / 0.16) : 0 };
        const k = (q - s) / (1 - s);
        return { x: 9 - go * s + go * s * smooth(k) + 5 * Math.sin(k * Math.PI), z: Math.sin(k * Math.PI) ** 0.8 * 13, toe: k < 0.6 ? 70 : 70 * (1 - k) - 14 };
      };
      const L = leg(p), R = leg(p - 0.5), b = wave(p * 2 + 0.1), side = wave(p + 0.08);
      return { ...S, hip: [5, 1.5 * side, -3 + 2.2 * b], hips: [26, -4 * side, -16 * side], chest: [36 + 4 * b, 5 * side, 20 * side], head: [-46 + 9 * wave(p * 2 - 0.12), 8 * wave(p - 0.1), 0], jaw: 30 + 10 * b,
        footL: [L.x, 4, A + L.z], footR: [R.x, -4, A + R.z], toeL: L.toe, toeR: R.toe, outR: -10, outL: 10,
        ...(who === 'skeleton'
          ? { handR: [-15 + 3 * side, -12, 32 + 3 * b] as V3, handL: [-14 - 3 * side, 12, 33 - 3 * b] as V3, sword: norm([-0.9, -0.24, -0.12 + 0.12 * b]), edge: norm([0.2, 0.5, -0.8]) }
          : { handL: [12, 8, 27 + 2 * b] as V3, handR: [-14, -12, 32 + 3 * b] as V3, sword: norm([0.85, -0.2, 0.42 + 0.08 * b]), edge: norm([0.45, 0.2, -0.85]) }),
        elbowR: [-0.4, -0.5, 0.8], elbowL: [-0.4, 0.5, 0.8], wind: [-1.05, 0.12 * side, 0.34 + 0.16 * b], glow: 1.5 };
    },
  };
}

// --- THE HEAVE: up and back over the shoulder with all of his spine, a foot off the floor; he falls into it; the blade bites the floor ---
const HEAVE: readonly Key[] = [
  [0, {}],
  [3, { hip: [2, -1, -4.5], hips: [16, 0, -22], chest: [26, 2, -22], head: [-34, 0, 34], handR: [-9, -14, 19], handL: [12, 8, 24], sword: norm([-0.7, -0.35, -0.5]), edge: norm([0.4, 0.3, -0.8]), jaw: 6 }],
  [8, { hip: [-6, -2, 0.4], hips: [-18, -4, -30], chest: [-30, -6, -26], head: [4, 6, 50], handR: [-13, -9, 51], handL: [15, 9, 43], elbowR: [0.3, -1, 0.2], elbowL: [-0.1, 0.8, -0.5], footL: [12, 6, 14], toeL: -26, footR: [-7, -5.4, A], outR: -40, sword: norm([-0.62, -0.34, 0.74]), edge: norm([0.74, 0, 0.62]), jaw: 42, wind: [0.5, 0, 0.1], glow: 1.6 }, out3],
  [10, { hip: [-6.6, -2, 0.8], chest: [-36, -7, -30], head: [2, 8, 54], handR: [-15, -10, 51], footL: [15, 6, 16], sword: norm([-0.86, -0.32, 0.42]) }, lin],
  [11, { hip: [5, 0, -4], hips: [16, 0, 0], chest: [14, 0, 6], head: [-22, 0, 4], handR: [10, -11, 57], handL: [-3, 15, 42], footL: [18, 5.4, A + 5], toeL: -8, footR: [-8, -5.2, A + 0.6], toeR: 30, sword: norm([0.36, 0, 0.92]), edge: norm([0.92, 0, -0.36]), wind: [-0.6, 0, 0.4] }, lin],
  [12, { hip: [13, 0, -10], hips: [38, 0, 14], chest: [44, 2, 20], head: [-50, 0, -20], handR: [27, -8, 14], handL: [-17, 15, 41], elbowL: [0, 0.6, 1], footL: [21, 5, A], toeL: 0, footR: [-10, -5, A + 2.4], toeR: 56, sword: norm([0.8, 0.06, -0.6]), edge: norm([-0.6, 0, -0.8]), jaw: 4, loose: 1.5, wind: [-1.1, 0, 0.6], glow: 2 }, lin],
  [13, { hip: [14.4, 0, -11], chest: [50, 4, 22], head: [-30, 8, -22], handR: [28.4, -8, 13], loose: 4.4, jaw: 40, footR: [-9, -5, A + 7], wind: [-0.6, 0, 0.9] }, lin],
  [15, { hip: [12.6, 0, -10.2], chest: [44, 3, 20], head: [-44, -8, -20], loose: 3.4, jaw: 14, footR: [-9, -5, A + 3], wind: [-0.2, 0, 0.1] }],
  [17, { hip: [7, 0, -8.4], hips: [22, 0, 4], chest: [30, -6, -6], head: [-34, -4, 4], handR: [26, -8, 15.4], handL: [8, 14, 30], loose: 2.6, footR: [-8, -5.4, A], toeR: 0, wind: [0.3, 0, 0], glow: 1 }],
  [18.4, { hip: [1, -1, -4], hips: [6, 0, -12], chest: [2, -4, -22], head: [-20, 8, 22], handR: [15, -10, 25], loose: 0, footL: [12, 5.4, A + 3], sword: norm([0.74, -0.2, 0.1]), edge: norm([0.1, 0.3, -0.9]), jaw: 26 }, in2],
  [21, whole(STAND), smooth],
];
// --- THE BACKHAND: he winds himself up to his left like a door, and swings round after the blade, wide, right through ---
const SWEEP: readonly Key[] = [
  [0, {}],
  [4, { hip: [-1, 2, -4], hips: [12, 4, 26], chest: [16, 6, 34], head: [-30, 0, -40], handR: [15, 5, 25], handL: [-6, 13, 27], sword: norm([0.2, 0.9, -0.15]), edge: norm([0.9, -0.2, 0]), footL: [-2, 8, A], jaw: 8 }],
  [9, { hip: [-5, 4, -2.6], hips: [2, 8, 46], chest: [0, 10, 62], head: [-22, -4, -86], handR: [2, 15, 38], handL: [-15, 5, 34], elbowR: [0.9, 0, 0.3], sword: norm([-0.78, 0.6, 0.26]), edge: norm([-0.3, -0.2, 0.9]), footR: [3, -5, A + 8], toeR: 40, outR: 10, jaw: 36, wind: [0.2, -0.5, 0.1], glow: 1.6 }, smooth],
  [10, { hip: [-5.6, 4.4, -2.4], chest: [-4, 10, 68], handR: [1, 16, 38], footR: [6, -6, A + 9] }, lin],
  [11, { hip: [2, 1, -5], hips: [12, 0, 22], chest: [12, 0, 38], head: [-28, 0, -46], handR: [16, 14, 33], handL: [-14, 12, 38], sword: norm([0.06, 0.98, 0.1]), edge: norm([0.98, -0.06, 0]), footR: [14, -7, A + 3], toeR: -10, wind: [-0.6, 0.6, 0.3] }, lin],
  [12, { hip: [9, -1, -8], hips: [24, -4, -22], chest: [22, -8, -30], head: [-36, 0, 38], handR: [25, -8, 27], handL: [-12, 17, 42], elbowL: [0, 0.4, 1], elbowR: [-0.2, -0.8, 0.5], footR: [18, -7, A], toeR: 0, outR: -20, footL: [-5, 7, A + 2], toeL: 50, sword: norm([0.95, -0.28, -0.12]), edge: norm([-0.28, -0.95, 0]), jaw: 4, loose: 1.4, wind: [-0.7, 0.9, 0.4], glow: 2 }, lin],
  [13, { hip: [10.4, -2, -8.6], hips: [24, -6, -36], chest: [20, -11, -46], head: [-34, 4, 60], handR: [21.5, -14.5, 26.4], loose: 3.2, sword: norm([0.80, -0.60, -0.08]), edge: norm([-0.60, -0.80, 0]), wind: [-0.4, 1.1, 0.5], jaw: 34 }, lin],
  [14, { hips: [23, -7, -46], chest: [19, -13, -56], head: [-32, 6, 70], handR: [16, -20, 27], loose: 3.8, sword: norm([0.54, -0.84, -0.03]), edge: norm([-0.84, -0.54, 0]), footL: [-4, 7.6, A + 4] }, lin],
  [15, { hips: [22, -8, -54], chest: [18, -14, -64], handR: [10, -23.5, 28], loose: 4, sword: norm([0.24, -0.97, 0.04]), edge: norm([-0.97, -0.24, 0]), footL: [-3, 8, A + 5], jaw: 12 }, lin],
  [16.6, { hip: [8.4, -2.4, -9], head: [-20, 12, 70], handR: [3, -25, 28.5], loose: 2.6, sword: norm([-0.17, -0.98, 0.06]), footL: [-1, 8, A + 2], wind: [0, 0.2, 0] }],
  [18.6, { hip: [4, -2, -5], hips: [12, -4, -30], chest: [14, -6, -30], head: [-28, 6, 36], handR: [0, -20, 24], loose: 0, footR: [6, -7, A + 3], footL: [2, 6.4, A], toeL: 0, sword: norm([-0.1, -0.86, -0.4]) }],
  [21, whole(STAND), smooth],
];
// --- THE SHOT: the arrow ripped off his back; drawn till the bow and his ribs bend, a heel up; loosed, the frame rattles, the hood falls back ---
const aimR: Partial<Pose> = { footL: [9, 4.6, A], footR: [-8, -4.6, A], outL: 10, outR: -62 };
const SHOT: readonly Key[] = [
  [0, {}],
  [3.4, { ...aimR, hip: [0, 0, -3.4], hips: [14, 0, -30], chest: [24, -8, -20], head: [-40, 0, 46], handR: [-11, -8, 48], elbowR: [-0.2, -1, 0.7], handL: [15, 3, 27], sword: norm([0.5, -0.2, 0.85]), jaw: 6 }, out3],
  [4.4, { arrow: 2 }, lin],
  [7, { hip: [0, 0, -2], hips: [2, 0, -40], chest: [4, 0, -22], head: [-20, 0, 60], handR: [12, -1, 40], handL: [19, 2, 40], sword: norm([0.02, -0.05, 1]), edge: norm([1, 0, 0]), jaw: 14, arrow: 2 }],
  [7.6, { arrow: 1, draw: 0.06, handR: [13.4, 1, 41] }, lin],
  [14, { hip: [-2.6, 0, -4.6], hips: [-6, 0, -48], chest: [-14, -4, -36], head: [-2, 10, 82], handR: [-8.6, -4, 43], elbowR: [-0.8, -0.6, 0.9], handL: [21.5, 2.4, 42], draw: 1, open: 0.12, footR: [-9, -4.8, A + 3], toeR: 46, jaw: 30, glow: 1.7 }, out3],
  [16.8, { hip: [-3.2, 0, -5], chest: [-18, -5, -40], handR: [-10.4, -4.4, 43.6], open: 0.2, jaw: 38, glow: 2 }, lin],
  [17, { hip: [-1.4, 0, -4.2], chest: [-4, 4, -52], head: [-14, -8, 92], handR: [-20, -12, 46], handL: [23, 3, 38], sword: norm([0.34, 0, 0.94]), draw: 0, arrow: 0, open: 0.5, jaw: 50, hood: 0.25, wind: [-0.8, 0, 0.5] }, lin],
  [18, { hip: [-3.4, 0, -4.4], chest: [-20, -6, -50], head: [16, 10, 80], handR: [-22, -13, 40], open: 0.14, hood: 0.6, sword: norm([0.5, 0, 0.86]) }, lin],
  [19.4, { chest: [-6, 6, -44], head: [-10, -10, 80], handR: [-19, -13, 34], open: 0.36, hood: 1, jaw: 12 }, lin],
  [21.4, { hip: [-1, 0, -5], hips: [4, 0, -36], chest: [10, -2, -26], head: [-24, 4, 54], open: 0, handR: [-8, -13, 26], handL: [18, 4, 32], hood: 0.9, footR: [-6, -5, A], toeR: 0, glow: 1, wind: [0, 0, 0] }],
  [26, whole(ASTAND), smooth],
];
// --- THE RAIN: the same, at the roof: bent back till he all but falls, the bow straight up, the arrow gone over the hero's head ---
const RAIN: readonly Key[] = [
  [0, {}],
  [5, { ...aimR, hip: [0, 0, -4.6], hips: [16, 0, -30], chest: [28, -8, -20], head: [-40, 0, 44], handR: [-11, -8, 47], elbowR: [-0.2, -1, 0.7], handL: [15, 3, 24], sword: norm([0.6, -0.2, 0.8]), jaw: 6 }, out3],
  [6, { arrow: 2 }, lin],
  [10, { hip: [0, 0, -2], hips: [0, 0, -40], chest: [0, 0, -20], head: [-24, 0, 58], handR: [10, -1, 42], handL: [15, 2, 47], sword: norm([-0.5, -0.05, 0.86]), edge: norm([0.86, 0, 0.5]), jaw: 14 }],
  [10.8, { arrow: 1, draw: 0.06 }, lin],
  [21, { hip: [-5, 0, -7], hips: [-20, 0, -46], chest: [-34, -4, -32], head: [-6, 10, 74], handR: [-11, -7, 36], elbowR: [-0.7, -0.8, -0.2], handL: [9.6, 2.4, 57], sword: norm([-0.86, 0, 0.5]), edge: norm([0.5, 0, 0.86]), draw: 1, open: 0.14, footL: [11, 4.6, A + 1.4], toeL: -16, footR: [-10, -4.8, A + 2.4], toeR: 40, jaw: 34, glow: 1.7 }],
  [26.8, { hip: [-6.4, 0, -8], chest: [-40, -5, -34], handR: [-13, -8, 34], open: 0.24, jaw: 42, glow: 2 }, lin],
  [27, { hip: [-4, 0, -5], hips: [-10, 0, -44], chest: [-18, 4, -44], head: [-14, -8, 84], handR: [-18, -14, 26], handL: [12, 3, 56], sword: norm([-0.7, 0, 0.72]), draw: 0, arrow: 0, open: 0.55, jaw: 50, hood: 0.3, wind: [0, 0, -0.4] }, lin],
  [28.4, { hip: [-6, 0, -7], chest: [-36, -6, -42], head: [14, 10, 70], open: 0.16, hood: 0.8 }, lin],
  [30, { chest: [-14, 6, -36], head: [-12, -10, 74], open: 0.4, hood: 1, jaw: 14, handR: [-14, -14, 24], wind: [0, 0, 0.3] }, lin],
  [35, { hip: [2, 0, -7], hips: [16, 0, -30], chest: [26, -4, -14], head: [-34, 6, 44], handR: [2, -12, 18], handL: [18, 5, 27], sword: norm([0.45, 0, 0.88]), edge: norm([0.88, 0, -0.45]), open: 0, footL: [9, 4.6, A], toeL: 0, footR: [-8, -4.6, A], toeR: 0, hood: 0.85, glow: 1, wind: [-0.2, 0, 0] }],
  [42, { hip: [0, 0, -3], hips: [8, 0, -28], chest: [16, 0, -12], head: [-20, -4, 40], jaw: 22, hood: 0.5 }],
  [51, whole(ASTAND), smooth],
];
// --- STRUCK: three quick pictures, the skull half round, the ribs flung open; then he catches himself ---
const struck = (S: Pose): readonly Key[] => [
  [0, { hip: [-5, 1, -3], hips: [-14, 6, 10], chest: [-24, 10, 26], head: [10, 24, 96], jaw: 46, open: 0.7, handR: add(S.handR, [-2, -9, 14]), handL: add(S.handL, [6, 9, 20]), footL: [7, 5.4, A + 6], toeL: -20, wind: [0.9, 0, 0.4], glow: 2, loose: 2 }],
  [1, { hip: [-8, 1, -4], chest: [-32, 12, 34], head: [16, 30, 168], open: 1, handR: add(S.handR, [-1, -12, 22]), handL: add(S.handL, [10, 10, 26]), loose: 3.4 }, lin],
  [2, { hip: [-9.4, 0, -5], chest: [-28, 6, 26], head: [4, -16, 130], open: 0.6, jaw: 20 }, lin],
  [4, { hip: [-9, 0, -7], hips: [8, -4, 0], chest: [22, -10, -8], head: [-20, -20, 40], open: 0.12, jaw: 34, handR: add(S.handR, [-6, -3, 2]), handL: add(S.handL, [4, 6, 6]), footL: [0, 5.4, A], footR: [-13, -6, A], toeL: 0, wind: [-0.3, 0, 0], loose: 0, glow: 1 }, out3],
  [6, { hip: [-6, 0, -5], hips: [12, 3, -4], chest: [20, 8, -4], head: [-40, 14, 0], open: 0, jaw: 8 }],
  [10, whole(S)],
];
// --- PUT DOWN: on one knee (till he is let go, then up); or on his back ---
const kneeOf = (S: Pose): readonly Key[] => [
  [0, { hip: [-4, 0, -5], hips: [-8, 6, 16], chest: [-22, 8, 30], head: [8, 20, 90], jaw: 44, open: 0.8, handR: add(S.handR, [0, -9, 14]), handL: add(S.handL, [4, 9, 18]), wind: [0.7, 0, 0.5], glow: 2 }],
  [2, { hip: [-4, 0, -12], hips: [12, 0, 4], chest: [30, -4, 6], head: [-14, -14, 60], open: 0.3, handL: [11, 9, 12], handR: [2, -14, 14], sword: S === STAND ? norm([0.5, -0.7, -0.32]) : S.sword }, lin],
  [4, { hip: [-2, 0, -13.6], hips: [22, 0, -4], chest: [42, 3, 0], head: [-10, 6, 6], open: 0, jaw: 30, footL: [9, 6, A], footR: [-14, -5, A], toeR: 62, kneeR: [0.6, -0.2, -1], handL: [14, 9, 5], handR: [6, -13, 11], sword: S === STAND ? norm([0.7, -0.68, -0.2]) : norm([0.75, 0.1, 0.6]), wind: [0, 0, 0], glow: 1 }, out3],
  [8, { chest: [38, -2, 0], head: [-26, -6, 0], jaw: 12 }],
  [11, { hip: [2, 0, -8], hips: [26, 0, -6], chest: [30, 0, -4], head: [-44, 4, 0], handL: [11, 8, 17], footR: [-9, -5.6, A], toeR: 40, kneeR: [1, -0.3, 0] }],
  [15, whole(S)],
];
const backOf = (S: Pose): readonly Key[] => [
  [0, { hip: [-6, 0, -3], hips: [-22, 5, 10], chest: [-26, 6, 20], head: [12, 20, 80], jaw: 48, open: 0.9, handR: add(S.handR, [6, -8, 24]), handL: add(S.handL, [12, 8, 26]), footL: [12, 5, A + 9], toeL: -30, footR: [2, -5, A + 2], wind: [1, 0, 0.3], glow: 2 }],
  [2, { hip: [-13, 0, -11], hips: [-46, 0, 4], chest: [-34, 0, 8], head: [20, 4, 30], footL: [17, 6, 21], footR: [13, -6, 16], handR: [8, -17, 40], handL: [6, 17, 42], open: 0.4 }, lin],
  [4, { hip: [-14, 0, -21], hips: [-78, 0, 0], chest: [-12, 0, 0], head: [-6, 0, 0], footL: [10, 7, 15], footR: [7, -7, 9], kneeL: [0, 0.2, 1], kneeR: [0, -0.2, 1], handR: [-20, -20, 3], handL: [-21, 19, 3], sword: S === STAND ? norm([0.4, -0.9, 0.02]) : norm([0.9, 0.4, 0.05]), edge: [0, 0, 1], open: 0.7, jaw: 50, wind: [0.4, 0, 0.3] }, lin],
  [6, { hip: [-14, 0, -20], open: 0, jaw: 20, head: [-22, 14, 10], footL: [8, 7, A], footR: [3, -7, A], wind: [0, 0, 0], glow: 1 }],
  [12, { head: [-34, -8, 0] }],
  [16, { hip: [-10, 0, -19.6], hips: [-26, 0, -10], chest: [18, 0, -10], head: [-30, 6, 6], handL: [-19, 11, 5], handR: [-2, -17, 9], footL: [9, 6, A], footR: [-1, -6, A] }],
  [20, { hip: [0, 0, -11], hips: [30, 0, -8], chest: [34, 0, 0], head: [-48, 0, 0], handL: [14, 10, 12], handR: [4, -14, 15], footL: [6, 6, A], footR: [-6, -6, A], kneeR: [1, -0.3, 0], kneeL: [1, 0.3, 0], sword: S === STAND ? norm([0.5, -0.8, -0.3]) : S.sword }],
  [25, whole(S)],
];

// --- OUT OF THE FLOOR: a hand first, then the skull, his elbows on the edge, hauled up; the flags and the earth thrown off him ---
const G = 420;
function rubble(o: Solid, t: number, seed: number, n: number, from: V3, wide: number, m: readonly M[]): void {
  for (let i = 0; i < n; i++) {
    const t0 = hash(i, 1, seed) * 0.45, q = t - t0;
    if (q < 0) continue;
    const a = hash(i, 2, seed) * 6.283, sp = wide * (0.4 + 0.8 * hash(i, 3, seed)), vz = 60 + 80 * hash(i, 4, seed), r = 0.9 + 1.9 * hash(i, 5, seed) ** 2;
    const tl = (vz + Math.sqrt(vz * vz + 2 * G * from[2])) / G, u = Math.min(q, tl);
    const p: V3 = [from[0] + Math.cos(a) * (3 + sp * u), from[1] + Math.sin(a) * (3 + sp * u), Math.max(r * 0.5, from[2] + vz * u - (G * u * u) / 2)];
    o.s = 400 + i; o.k = -0.05 + 0.2 * hash(i, 6, seed);
    o.box(turned({ ...WORLD, o: p }, [0, 0, 0], u * 500 * hash(i, 7, seed), u * 300, a * 57), [0, 0, 0], [r * 1.3, r, r * 0.7], m[i % m.length]);
  }
}
const riseOf = (S: Pose): readonly Key[] => [
  [0, { sunk: 62, hip: [0, 0, 0], hips: [0, 0, 0], chest: [6, 0, 0], head: [-10, 0, 0], handL: [6, 7, 59], handR: [4, -8, 40], elbowL: [0, 1, -0.2], sword: norm([0.2, -0.4, -0.9]), glow: 2, jaw: 10 }],
  [3, { sunk: 52, chest: [10, -30, 0], head: [0, -14, 0], handL: [2, 5, 70] }, out3],
  [5, { handL: [6, 7, 69] }],
  [7, { sunk: 50, handL: [15, 10, 52] }, in2],
  [10, { sunk: 40, hip: [0, 0, 0], chest: [20, 0, 10], head: [-34, 10, 0], handL: [14, 10, 45], jaw: 44, handR: [6, -12, 46], sword: norm([0.5, -0.5, 0.7]) }, out3],
  [14, { sunk: 29, hips: [16, 0, 0], chest: [34, 4, 10], head: [-60, -6, 0], handL: [14, 10, 31], handR: [15, -10, 32], elbowL: [-0.6, 0.8, 0.8], elbowR: [-0.6, -0.8, 0.8], sword: norm([0.5, -0.86, 0.02]), jaw: 20 }],
  [18, { sunk: 15, hip: [0, 0, -4], hips: [30, 0, 0], chest: [36, -4, -6], head: [-60, 6, 0], handL: [13, 10, 17], handR: [13, -11, 18], footL: [9, 6, A + 16], kneeL: [1, 0.5, 0.8], jaw: 40 }],
  [22, { sunk: 5, hip: [2, 0, -10], hips: [30, 0, -6], chest: [30, 0, 0], head: [-52, 0, 0], handL: [14, 9, 14], handR: [8, -13, 17], footL: [8, 6, A + 5], footR: [-6, -6, A], jaw: 12 }],
  [25, { sunk: 0, hip: [2, 0, -6], hips: [18, 0, -8], chest: [24, 6, -4], head: [-44, -10, 0], footL: [5, 6, A], glow: 1.4 }],
  [28, whole(S)],
];
const rise = (S: Pose, who: Who): Clip => {
  const P = keyed(S, riseOf(S));
  return { frames: 29, fps: 20, solid: (f, K) => {
    const o = figure(P(f), K);
    o.floorCut = true;
    // (the hole he comes out of: earth heaved up round it, closing behind him)
    const k = f < 4 ? 0.4 + 0.15 * f : f < 20 ? 1 : Math.max(0, 1 - (f - 20) / 7);
    if (k > 0) for (let i = 0; i < 13; i++) {
      const a = (i / 13) * 6.283, r = 9 * k + 1.5 * hash(i, 1, 3), h = (1.4 + 2.6 * hash(i, 2, 3)) * k;
      o.s = 380 + i; o.k = 0.02;
      const c: V3 = [Math.cos(a) * r, Math.sin(a) * r, 0];
      o.box(turned({ ...WORLD, o: c }, [0, 0, 0], 26, 0, a * 57.3), [0, 0, h * 0.4], [1.8 * k + 0.4, 2.2 * k + 0.4, h * 0.8], i % 3 ? M.Mail : M.Wood, 0.6);
    }
    rubble(o, f / 20, 5 + (who === 'archer' ? 9 : 0), 16, [0, 0, 1], 34, [M.Mail, M.Wood]);
    return o;
  } };
};
// --- OUT OF A NICHE: his fist through the wall behind him, the stones falling out, then he, stooping, and down on to the floor ---
/** How far behind him the wall's face is: he comes to stand in the middle of the tile before it. */
const FACE = -19.6;
const nicheOf = (S: Pose): readonly Key[] => [
  [0, { hip: [-38, 0, 2], hips: [10, 0, 0], chest: [10, 0, 0], head: [-20, 0, 0], handL: [-24, 5, 44], handR: [-38, -8, 28], footL: [-40, 5, A + 8], footR: [-42, -5, A + 7], glow: 0, jaw: 6 }],
  [3, { hip: [-33, 0, 2], handL: [-9, 5, 45], glow: 2 }, out3],
  [6, { handL: [-15, 9, 40] }],
  [11, { hip: [-28, 0, -1], hips: [26, 0, -8], chest: [30, 0, -12], head: [-50, 0, 10], handL: [-15, 11, 34], handR: [-12, -10, 38], footL: [-27, 5, A + 7], footR: [-33, -5, A + 6], sword: norm([0.6, -0.5, 0.6]), jaw: 44 }],
  [16, { hip: [-18, 0, -3], footL: [-5, 5, A + 9], handL: [-13, 12, 33], head: [-46, 12, 0], jaw: 20 }],
  [19, { hip: [-6, 0, -7], hips: [22, 0, 0], chest: [30, 6, 0], head: [-26, -12, 0], footL: [1, 5, A], footR: [-24, -5, A + 6], handL: [5, 13, 28], handR: [-2, -14, 24], sword: norm([0.2, -0.75, -0.5]) }, in2],
  [23, { hip: [-1, 0, -4], footR: [-6, -5.6, A + 3], chest: [20, -4, -6], jaw: 34, glow: 1.4 }],
  [28, whole(S)],
];
const niche = (S: Pose): Clip => {
  const P = keyed(S, nicheOf(S));
  return { frames: 29, fps: 20, sides: 0b101, solid: (f, K) => {
    const o = figure(P(f), K);
    // (nothing of him seen that is still behind the wall's face)
    o.cutBack = FACE;
    const t = f / 20;
    for (let i = 0; i < 12; i++) {
      const t0 = 0.1 + 0.42 * hash(i, 1, 41) * (i % 2 ? 1 : 0.4), q = t - t0;
      if (q < 0) continue;
      const y = (hash(i, 2, 41) - 0.5) * 18, z = 10 + 34 * hash(i, 3, 41), vx = 10 + 60 * hash(i, 4, 41), tl = Math.sqrt((2 * z) / G), r = 1 + 1.7 * hash(i, 5, 41), u = Math.min(q, tl + 0.08);
      const p: V3 = [FACE + 3 + vx * u, y * (1 + 1.6 * u), Math.max(r * 0.6, z - (G * Math.min(q, tl) ** 2) / 2)];
      o.s = 420 + i; o.k = 0.05 * (i % 3);
      o.box(turned({ ...WORLD, o: p }, [0, 0, 0], u * 420 * hash(i, 6, 41), 0, 40 * hash(i, 7, 41)), [0, 0, 0], [r, r * 1.5, r * 0.8], i % 3 ? M.Wood : M.Mail);
    }
    return o;
  } };
};
/** THE NICHE ITSELF, left open in the wall behind him: a broken mouth, the inside of the stone lit on the side away from the light, dark within. */
export function hole(): Solid {
  const o = new Solid(), n = 22;
  // (masonry breaks square: a mouth taller than wide, its edge going in and out by whole stones)
  const ring = (f: number, k: number, rag: number): V3[] => Array.from({ length: n + 1 }, (_, i) => {
    const a = ((i % n) / n) * 6.283, c = Math.cos(a), s = Math.sin(a), sq = 1 / Math.max(Math.abs(c), Math.abs(s)) ** 0.62, r = k * sq * (1 + rag * (hash((i % n) >> 1, 2, 77) - 0.5));
    return [f, c * 9 * r, Math.max(0.5, 23 + s * 21 * r)];
  });
  const a = ring(FACE + 0.2, 0.9, 0.42), b = ring(FACE - 7, 0.8, 0.3);
  for (let i = 0; i < n; i++) {
    o.s = 10; o.k = -0.02;
    o.quad(a[i], a[i + 1], b[i + 1], b[i], M.Wood);
    o.s = 20; o.k = -0.9;
    o.tri(b[i], b[i + 1], [FACE - 7, 0, 23], M.Void);
    // (the stones left standing round it, some pushed out, one or two gone)
    if (hash(i, 5, 77) < 0.25) continue;
    const p = a[i], h = hash(i, 6, 77);
    o.s = 30 + i; o.k = -0.06 + 0.12 * h;
    o.box(turned({ ...WORLD, o: [FACE + 0.6, p[1] * 1.12, p[2] < 2 ? 1.2 : 23 + (p[2] - 23) * 1.05] }, [0, 0, 0], 0, 14 * (h - 0.5), 10 * (h - 0.5)), [0, 0, 0], [0.9 + h, 2.2 + h, 1.7 + 0.8 * hash(i, 8, 77)], M.Wood);
  }
  return o;
}

// --- DEATH: every bone thrown for itself, falling, knocking, lying still; the skull last, turned to look at you ---
const BONE_LONG: Partial<Record<Part, number>> = { armR: 10, foreR: 12, armL: 10, foreL: 12, thighR: 11.6, shinR: 11.6, thighL: 11.6, shinL: 11.6 };
/** What a part's middle is, of its own, and how high it lies. */
const heart = (p: Part, who: Who): readonly [V3, number] => p === 'skull' ? [[0, 0, 6.4], 5.6] : p === 'jaw' ? [[2, 0, -2], 1.6] : p === 'chest' ? [[0, 0, 7], 4.4] : p === 'pelvis' ? [[0, 0, 1], 2.8]
  : p === 'arms' ? [[0, 0, who === 'archer' ? 0 : 9], 0.8] : p.startsWith('foot') ? [[2, 0, -0.8], 1.4] : [[0, 0, (BONE_LONG[p] ?? 10) / 2], 1.4];
type R3 = readonly [V3, V3, V3];
const rows = (F: Fr): R3 => [F.x, F.y, F.z];
/** `a` turned about `w` by `r` radians. */
const spun = (a: V3, w: V3, r: number): V3 => add(add(mul(a, Math.cos(r)), cross(w, a), Math.sin(r)), w, dot(w, a) * (1 - Math.cos(r)));
/** The one turn that brings place `a` to place `b`: its axis, its angle. */
function between(a: R3, b: R3): readonly [V3, number] {
  // (R = sum over ways of b_i a_i^T)
  const m = (i: number, j: number): number => b[0][i] * a[0][j] + b[1][i] * a[1][j] + b[2][i] * a[2][j];
  const c = clamp((m(0, 0) + m(1, 1) + m(2, 2) - 1) / 2, -1, 1), an = Math.acos(c);
  const w: V3 = [m(2, 1) - m(1, 2), m(0, 2) - m(2, 0), m(1, 0) - m(0, 1)];
  if (len(w) > 1e-4) return [norm(w), an];
  if (c > 0) return [[0, 0, 1], 0];
  const d: V3 = [Math.sqrt(Math.max(0, (m(0, 0) + 1) / 2)), Math.sqrt(Math.max(0, (m(1, 1) + 1) / 2)), Math.sqrt(Math.max(0, (m(2, 2) + 1) / 2))];
  return [norm([d[0], m(0, 1) < 0 ? -d[1] : d[1], m(0, 2) < 0 ? -d[2] : d[2]]), Math.PI];
}
function dying(S: Pose, who: Who, kind: 'burst' | 'fall', f: number, K: Look, v: number): Solid {
  const seed = (kind === 'burst' ? 3 : 60) + K.n * 7 + (who === 'archer' ? 31 : 0);
  // (the blow itself: two pictures of him flung back and open, before he is no longer one thing)
  const lead = kind === 'burst' ? 2 : 4;
  const S0 = keyed(S, kind === 'burst' ? struck(S) : [[0, {}], [4, { hip: [1, 0, -3], chest: [20, 8, 4], head: [6, 24, -20], jaw: 50, open: 0.1, glow: 2 }, in2]]);
  if (f < lead) return figure(S0(f), K);
  const t = (f - lead) / 30;
  const P = S0(lead - 0.01), F0 = solve(P, who), F = {} as Places;
  const eye = eyeOf(v);
  const land: number[] = [];
  PARTS.forEach((p, i) => {
    const h = (n: number): number => hash(i, n, seed);
    const [mid, low] = heart(p, who), A0 = F0[p], c0 = at(A0, mid), skull = p === 'skull', jaw = p === 'jaw';
    // (from the top down: the higher it is, the sooner it lets go)
    const wait = kind === 'burst' ? 0 : p === 'skull' || p === 'jaw' ? 0 : p === 'chest' ? 0.2 : p.startsWith('arm') ? 0.09 : p.startsWith('fore') ? 0.05 : p === 'pelvis' ? 0.3 : p.startsWith('thigh') ? 0.34 : p.startsWith('shin') ? 0.38 : 0.44;
    const q = Math.max(0, t - wait), hot = kind === 'burst' ? 1 : 0.22;
    const from = norm([-1, (h(1) - 0.5) * 2.4, 0]);
    let vx: V3 = kind === 'burst' ? add(mul(from, 12 + 28 * h(2)), [c0[0] * 1.2, c0[1] * 2.4, 0]) : [(h(1) - 0.45) * 26, c0[1] * 1.6 + (h(2) - 0.5) * 22, 0];
    let vz = hot * (40 + 105 * h(3)) * (c0[2] > 24 ? 1.1 : 0.5);
    // (the skull: thrown highest, out to where it can be seen, before the rest of him)
    if (skull) { vx = add(mul(eye, kind === 'burst' ? 30 : 26), [kind === 'burst' ? -14 : 4, 0, 0]); vz = kind === 'burst' ? 150 : 46; }
    if (jaw) { vx = add(mul(eye, 12), [10, 22, 0]); vz = hot * 90; }
    if (p === 'chest') vz *= 0.5;
    const drop = Math.max(0.1, c0[2] - low), tl = (vz + Math.sqrt(vz * vz + 2 * G * drop)) / G, imp = Math.sqrt(vz * vz + 2 * G * drop);
    land.push(wait + tl);
    // (down, then two knocks, each a third of the last)
    const v2 = imp * (skull ? 0.34 : 0.26), t2 = (2 * v2) / G, v3 = v2 * 0.35, t3 = (2 * v3) / G, end = tl + t2 + t3, roll = skull ? 0.34 : 0.05;
    let z = low;
    if (q < tl) z = c0[2] + vz * q - (G * q * q) / 2;
    else if (q < tl + t2) z = low + v2 * (q - tl) - (G * (q - tl) ** 2) / 2;
    else if (q < end) z = low + v3 * (q - tl - t2) - (G * (q - tl - t2) ** 2) / 2;
    const slide = q < tl ? q : tl + (q - tl < end - tl + roll ? out3((q - tl) / (end - tl + roll)) : 1) * (end - tl + roll) * 0.36;
    const c: V3 = [c0[0] + vx[0] * slide, c0[1] + vx[1] * slide, Math.max(low, z)];
    // (how it comes to lie: long bones flat, the ribs on their back or side, the skull on its cheek looking at you)
    const a = h(4) * 6.283, flat: V3 = [Math.cos(a), Math.sin(a), 0];
    const rest: Fr = skull ? turned({ ...WORLD, x: norm(eye), y: cross([0, 0, 1], norm(eye)), z: [0, 0, 1] }, [0, 0, 0], -16, h(5) > 0.5 ? 34 : -34, h(5) > 0.5 ? 10 : -10)
      : jaw ? turned(WORLD, [0, 0, 0], -20, 0, a * 57) : p === 'pelvis' ? turned(WORLD, [0, 0, 0], -52, 10, a * 57)
        : p === 'chest' ? along([0, 0, 0], norm([flat[0], flat[1], 0.12]), h(6) > 0.5 ? [0, 0, 1] : norm([flat[1], -flat[0], 0.5])) : p.startsWith('foot') ? turned(WORLD, [0, 0, 0], 0, 50, a * 57)
          : p === 'arms' ? along([0, 0, 0], who === 'archer' ? flat : flat, [-flat[1], flat[0], 0]) : along([0, 0, 0], flat, [0, 0, 1]);
    const R0 = rows(A0), [w, an] = between(R0, rows(rest));
    const turns = kind === 'burst' ? (skull ? 1 : p === 'chest' || p === 'pelvis' ? 0 : h(7) > 0.35 ? 1 : 0) : 0;
    const e = end > 0 ? clamp(q / (skull ? end + roll : tl + t2)) : 1, ang = (an + turns * 6.2832) * (skull ? out3(e) * 0.5 + e * 0.5 : e);
    const X = spun(R0[0], w, ang), Y = spun(R0[1], w, ang), Z = spun(R0[2], w, ang);
    F[p] = { x: X, y: Y, z: Z, o: sub(c, add(add(mul(X, mid[0]), Y, mid[1]), Z, mid[2])) };
  });
  const T = t, dim = kind === 'burst' ? 1.62 : 1.3;
  const H: How = HOW(P, { dead: true, glow: T < dim ? 1.2 : T < dim + 0.13 ? 0.75 : T < dim + 0.3 ? 0.4 : 0, flat: clamp(T / 0.45), open: kind === 'burst' ? 0.8 * Math.max(0, 1 - T * 2) + 0.12 : 0.1, wind: T < 0.42 ? [-0.3 * (1 - T), 0, 0.7 * (1 - T / 0.42)] : [0, 0, 0], arrow: 0, draw: 0, hood: 0 });
  const o = build(F, K, H);
  o.dead = t > 0.2;
  if (kind === 'burst') for (let i = 0; i < 9; i++) {
    // (chips of him)
    const a = hash(i, 1, seed) * 6.283, sp = 18 + 28 * hash(i, 2, seed), vz = 60 + 110 * hash(i, 3, seed), z0 = 34, tl = (vz + Math.sqrt(vz * vz + 2 * G * z0)) / G, u = Math.min(T, tl);
    const p: V3 = [-4 + Math.cos(a) * sp * u * 0.8 - 14 * u, Math.sin(a) * sp * u, Math.max(0.5, z0 + vz * u - (G * u * u) / 2)];
    o.s = 440 + i; o.k = 0.05;
    o.box(turned({ ...WORLD, o: p }, [0, 0, 0], u * 700, u * 300, a * 57), [0, 0, 0], [1.5, 0.6, 0.6], M.Bone);
  }
  return o;
}
const death = (S: Pose, who: Who, kind: 'burst' | 'fall'): Clip => ({ frames: kind === 'burst' ? 63 : 54, fps: 30, hold: (f) => (f < 14 ? 1 : f < 32 ? 2 : 3), solid: (f, K, v) => dying(S, who, kind, f, K, v) });

const SK: Record<string, Clip> = {
  idle: idle(STAND), walk: walk(STAND, 'skeleton'), run: run(STAND, 'skeleton'),
  attack: { frames: 22, fps: 30, hit: 12, pose: keyed(STAND, HEAVE) }, sweep: { frames: 22, fps: 30, hit: 12, pose: keyed(STAND, SWEEP) },
  die: death(STAND, 'skeleton', 'burst'), die2: death(STAND, 'skeleton', 'fall'), crawl: rise(STAND, 'skeleton'), niche: niche(STAND),
  reel: { frames: 11, fps: 30, pose: keyed(STAND, struck(STAND)) }, down: { frames: 16, fps: 30, pose: keyed(STAND, kneeOf(STAND)) }, back: { frames: 26, fps: 30, pose: keyed(STAND, backOf(STAND)) },
};
const AR: Record<string, Clip> = {
  idle: idle(ASTAND), walk: walk(ASTAND, 'archer'), run: run(ASTAND, 'archer'),
  attack: { frames: 27, fps: 30, hit: 17, pose: keyed(ASTAND, SHOT) }, rain: { frames: 53, fps: 30, hit: 27, pose: keyed(ASTAND, RAIN), hold: (f) => (f > 11 && f < 25 ? 2 : f > 36 ? 2 : 1) },
  die: death(ASTAND, 'archer', 'burst'), die2: death(ASTAND, 'archer', 'fall'), crawl: rise(ASTAND, 'archer'), niche: niche(ASTAND),
  reel: { frames: 11, fps: 30, pose: keyed(ASTAND, struck(ASTAND)) }, down: { frames: 16, fps: 30, pose: keyed(ASTAND, kneeOf(ASTAND)) }, back: { frames: 26, fps: 30, pose: keyed(ASTAND, backOf(ASTAND)) },
};
export const CLIPS: Record<Who, Record<string, Clip>> = { skeleton: SK, archer: AR };

/** He, in a move, at a frame, seen from side `v` (his death looks at whoever sees it). */
export function frame(K: Look, move: string, f: number, v: number): Solid {
  const c = CLIPS[K.who][move];
  if (c.hold) { const h = c.hold(f); f -= f % h; }
  if (c.solid) return c.solid(f, K, v);
  const P = c.pose!(f), F = solve(P, K.who);
  let swept: Fr[] | undefined;
  if (K.who === 'skeleton' && c.hit && f >= c.hit - 1 && f <= c.hit + 2) {
    // (the blade's way over the last frame and a half)
    const a = Math.max(c.hit - 1.7, f - 1.6), b = Math.min(f, move === 'sweep' ? c.hit + 1.6 : c.hit);
    if (b > a + 0.2) swept = Array.from({ length: 13 }, (_, i) => solve(c.pose!(a + ((b - a) * i) / 12), K.who).arms);
  }
  return build(F, K, HOW(P, { pull: at(F.foreR, [0.9, 0, 12.8]), swept }));
}
void way; void sub;
