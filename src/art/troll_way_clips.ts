// HOW THE FOUR BEASTS OF THE BROKEN TUSK MOVE (troll_way_beasts.ts are their bodies): every list of theirs, thirty frames a second, each frame a pose. tools/troll_way_beasts_bake.ts bakes them,
// tools/troll_way_clips_look.ts lays them out to look at.
//   THE FINBACK goes as a lizard does, its back bent from side to side, and the sail with it; on bare ground it waddles. It folds, springs, bites, and comes down badly.
//   THE THIEF sits up there, laughs and points; it leaps down, squats, laughs as it aims, throws with its whole back, and gallops off; one hop, and it is out of breath; struck, it comes off its
//     seat arms and legs in the air, sits there and holds its head.
//   THE HUNTER is quiet: long steps, his head level. The net goes round over his head three times, each quicker; the spear is one long lunge from the back foot.
//   THE OLD TURTLE stands up a leg at a time. Her neck draws back, and the beak shuts like a gate; or all of her goes in, and the stone turns. What stands on her back goes with her as one
//     picture (`top`: how far it is moved, which of its four), all else of her is painted under it.
import * as B from './troll_way_beasts';
import * as J from './jungle_centipede';
import type { FinPose, HunterPose, MonkeyPose, Part, TurtlePose, V } from './troll_way_beasts';
import { ZPX } from './solid/world';

const sin = Math.sin, cos = Math.cos, PI = Math.PI, mx = Math.max, mn = Math.min;
/** `hold`: how many frames a picture stands; `sharp`: the frames between which each is a picture of its own; `one`: the same from all four sides turned (its pictures go round). */
export type Clip = { n: number; hold: number; sharp?: [number, number]; loop?: boolean; at: (f: number, side: number) => Part[]; hand?: (f: number, side: number) => V; top?: (f: number) => [V, number]; turn?: (f: number) => number };
type Keys<T> = readonly (readonly [number, T])[];
const ease = (k: number): number => k * k * (3 - 2 * k), clamp = (v: number): number => mn(1, mx(0, v));
/** Between its keys: [frame, value] ...; smooth, or as `how` says: 'in' slow then quick (what falls), 'whip' slower still and then all at once (a blow), 'out' quick then slow (what comes to rest). */
type How = '' | 'in' | 'out' | 'line' | 'whip';
const bend = (k: number, how: How): number => (how === 'line' ? k : how === 'whip' ? k * k * k : how === 'in' ? k * k : how === 'out' ? 1 - (1 - k) * (1 - k) : ease(k));
export function key(K: Keys<number>, f: number, how: How = ''): number {
  if (f <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (f <= K[i][0]) return K[i - 1][1] + (K[i][1] - K[i - 1][1]) * bend((f - K[i - 1][0]) / (K[i][0] - K[i - 1][0]), how);
  return K[K.length - 1][1];
}
const mixed = (a: unknown, b: unknown, k: number): unknown => (typeof b === 'number' ? ((a as number) ?? 0) + (b - ((a as number) ?? 0)) * k : Array.isArray(b) ? b.map((q, n) => mixed((a as unknown[])[n], q, k)) : k < 1 ? a : b);
/** The same for whole poses: [frame, pose, how it is come to]. */
export function between<T extends object>(K: readonly (readonly [number, T] | readonly [number, T, How])[], f: number): T {
  if (f <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (f <= K[i][0]) {
    const k = bend((f - K[i - 1][0]) / (K[i][0] - K[i - 1][0]), (K[i][2] as How) ?? ''), a = K[i - 1][1] as Record<string, unknown>, b = K[i][1] as Record<string, unknown>;
    return Object.fromEntries(Object.keys({ ...a, ...b }).map((q) => [q, mixed(a[q], b[q] ?? a[q], k)])) as T;
  }
  return K[K.length - 1][1];
}
const wave = (P: V[], f: number, by: V, lag = 0.7): V[] => P.map((v, i) => { const k = i / (P.length - 1), a = sin(f - i * lag) * k; return [v[0] + by[0] * a, v[1] + by[1] * a, v[2] + by[2] * a]; });

// ------------------------------------------------------------------------------------------------------------------------------------------ THE FINBACK
type Fin = FinPose & { roll?: number; tip?: number; up?: number };
const F0 = B.FIN_STANDS, fin = (p: Fin): Part[] => B.tipped(B.finback(p), p.roll ?? 0, p.tip ?? 0, [0, 0, 0.3], [0, 0, p.up ?? 0]);
/** Its four feet at a trot: `long` how far each goes from its middle place, `high` how far it is lifted. */
const trots = (f: number, n: number, long: number, high: number, wide: number): FinPose['feet'] => ([[0.42, 1, 0], [0.42, -1, 0.5], [-0.44, 1, 0.5], [-0.44, -1, 0]] as const).map(([s, q, at]) => {
  const u = (f / n + at) % 1, k = u < 0.55 ? 1 - 2 * (u / 0.55) : -1 + 2 * ease((u - 0.55) / 0.45); return [s + long * k, q * wide, u < 0.55 ? 0 : high * sin(((u - 0.55) / 0.45) * PI)] as V; }) as FinPose['feet'];
const runs = (f: number, n: number): Fin => { const a = (f / n) * 2 * PI, s = sin(a); return { hip: [-0.4, -0.075 * s, 0.46 + 0.03 * sin(2 * a)], chest: [0.24, 0.09 * s, 0.44 + 0.03 * sin(2 * a + 1)], head: [0.77, -0.07 * s, 0.5], look: [1, -0.16 * s, -0.06], tail: wave([[-0.5, 0, 0.47], [-0.86, 0, 0.46], [-1.22, 0, 0.42], [-1.55, 0, 0.42], [-1.84, 0, 0.5]], -a, [0, 0.42, 0]), feet: trots(f, n, 0.36, 0.2, 0.42), jaw: 0.55, sail: 1 }; };
const waddles = (f: number, n: number): Fin => { const a = (f / n) * 2 * PI, s = sin(a); return { hip: [-0.38, 0.05 * s, 0.4 + 0.035 * Math.abs(s)], chest: [0.22, -0.05 * s, 0.36 + 0.035 * Math.abs(cos(a))], head: [0.72, 0.1 * s, 0.5 + 0.04 * cos(2 * a)], look: [1, 0.2 * s, 0.05], tail: wave([[-0.5, 0, 0.4], [-0.84, 0, 0.26], [-1.18, 0, 0.12], [-1.5, 0, 0.07], [-1.78, 0, 0.1]], -a, [0, 0.3, 0]), feet: trots(f, n, 0.24, 0.17, 0.5), jaw: 0.95 + 0.2 * sin(2 * a), sail: 1, roll: 0.17 * s }; };
const FN: Record<string, Fin> = {
  // (its rump goes up, its chest to the ground, its tail straight up: a cat before it jumps)
  low: { hip: [-0.5, 0, 0.54], chest: [0.02, 0, 0.26], head: [0.48, 0, 0.34], look: [1, 0, 0.1], tail: [[-0.6, 0, 0.66], [-0.86, 0, 0.92], [-1.0, 0, 1.22], [-1.04, 0, 1.52], [-0.98, 0, 1.82]], feet: [[0.36, 0.5, 0], [0.32, -0.5, 0], [-0.42, 0.4, 0], [-0.52, -0.4, 0]], jaw: 1.2, sail: 1.04 },
  coil: { hip: [-0.64, 0, 0.6], chest: [-0.12, 0, 0.21], head: [0.32, 0, 0.32], look: [1, 0, 0.24], tail: [[-0.72, 0, 0.74], [-0.94, 0, 1.04], [-1.0, 0, 1.36], [-0.92, 0, 1.68], [-0.72, 0, 1.94]], feet: [[0.3, 0.56, 0], [0.24, -0.56, 0], [-0.5, 0.42, 0], [-0.62, -0.42, 0]], jaw: 1.8, sail: 1.1 },
  spring: { hip: [-0.42, 0, 0.66], chest: [0.14, 0, 1.02], head: [0.52, 0, 1.44], look: [1, 0, 0.36], tail: [[-0.54, 0, 0.56], [-0.84, 0, 0.36], [-1.14, 0, 0.2], [-1.44, 0, 0.12], [-1.72, 0, 0.12]], feet: [[0.62, 0.34, 0.92], [0.56, -0.34, 0.84], [-0.78, 0.34, 0.04], [-0.86, -0.34, 0.04]], jaw: 1.9, sail: 1.12 },
  over: { hip: [-0.38, 0, 0.94], chest: [0.16, 0, 1.12], head: [0.5, 0, 1.56], look: [1, 0, 0.3], tail: [[-0.48, 0, 1.02], [-0.8, 0, 1.0], [-1.12, 0, 0.9], [-1.44, 0, 0.84], [-1.74, 0, 0.9]], feet: [[0.7, 0.36, 0.6], [0.62, -0.36, 0.52], [-0.78, 0.36, 0.6], [-0.84, -0.36, 0.56]], jaw: 1.9, sail: 1.1 },
  bite: { hip: [-0.34, 0, 1.0], chest: [0.28, 0, 0.7], head: [0.82, 0, 0.5], look: [1, 0, -0.5], tail: [[-0.48, 0, 1.06], [-0.76, 0, 1.2], [-1.04, 0, 1.3], [-1.32, 0, 1.36], [-1.6, 0, 1.34]], feet: [[0.62, 0.42, 0.26], [0.54, -0.42, 0.2], [-0.62, 0.4, 0.66], [-0.7, -0.4, 0.6]], jaw: 0.0, sail: 1 },
  lands: { hip: [-0.36, 0, 0.8], chest: [0.24, 0, 0.36], head: [0.8, 0, 0.36], look: [1, 0, -0.18], tail: [[-0.5, 0, 0.84], [-0.76, 0, 1.06], [-1.0, 0, 1.26], [-1.22, 0, 1.42], [-1.46, 0, 1.48]], feet: [[0.62, 0.56, 0], [0.5, -0.56, 0], [-0.5, 0.46, 0.26], [-0.6, -0.46, 0.22]], jaw: 0.2, sail: 0.96 },
  chin: { hip: [-0.42, 0, 0.42], chest: [0.12, 0, 0.21], head: [0.62, 0, 0.18], look: [1, 0, 0.06], tail: [[-0.52, 0, 0.46], [-0.84, 0, 0.5], [-1.14, 0, 0.44], [-1.42, 0, 0.3], [-1.68, 0, 0.16]], feet: [[0.44, 0.62, 0], [0.3, -0.62, 0], [-0.36, 0.56, 0], [-0.52, -0.56, 0]], jaw: 0.5, sail: 0.98, roll: 0.1 },
  flung: { hip: [-0.36, 0, 0.56], chest: [0.2, 0, 0.5], head: [0.62, 0.2, 0.72], look: [0.8, 0.6, 0.5], tail: [[-0.46, 0, 0.6], [-0.76, -0.14, 0.78], [-1.04, -0.34, 0.9], [-1.26, -0.6, 0.9], [-1.38, -0.88, 0.8]], feet: [[0.5, 0.44, 0.34], [0.36, -0.5, 0.2], [-0.2, 0.52, 0.36], [-0.56, -0.5, 0.2]], jaw: 1.7, sail: 1 },
};
const F_SIDE: Fin = { ...FN.flung, head: [0.68, 0.06, 0.42], look: [1, 0.1, 0.1], tail: [[-0.48, 0, 0.5], [-0.82, 0.05, 0.42], [-1.16, 0.16, 0.36], [-1.48, 0.3, 0.34], [-1.76, 0.5, 0.34]], feet: [[0.62, 0.34, 0.18], [0.3, -0.12, 0.02], [-0.12, 0.36, 0.14], [-0.66, -0.1, 0.02]], jaw: 1.0, roll: -1.42, up: -0.06 };
const FIN_BLOW = (f: number): Fin => between<Fin>([[0, { ...F0, roll: 0, tip: 0, up: 0 }], [6, FN.low, 'out'], [11, FN.coil], [13, FN.coil], [15, FN.spring, 'line'], [19, FN.over, 'line'], [21, FN.bite, 'whip'], [25, FN.lands, 'line'], [29, FN.chin, 'out'], [32, FN.chin], [38, { ...F0, roll: 0 }]], f);
const finback: Record<string, Clip> = {
  idle: { n: 40, hold: 4, loop: true, at: (f) => { const a = (f / 40) * 2 * PI; return fin({ ...F0, hip: [-0.4, 0, 0.47 + 0.012 * sin(a)], chest: [0.24, 0.02 * sin(a), 0.43 + 0.016 * sin(a + 0.6)], head: [0.74, 0.06 * sin(a), 0.5 + 0.02 * sin(2 * a)], look: [1, 0.3 * sin(a), -0.08], tail: wave(F0.tail, a, [0, 0.3, 0.05]), jaw: 0.6 + 0.35 * mx(0, sin(3 * a)) }); } },
  walk: { n: 12, hold: 1, loop: true, at: (f) => fin(runs(f, 12)) },
  waddle: { n: 16, hold: 1, loop: true, at: (f) => fin(waddles(f, 16)) },
  // (it folds, and holds; off the ground at 13, the bite at 21)
  attack: { n: 38, hold: 2, sharp: [10, 28], at: (f) => fin(FIN_BLOW(f)) },
  die: { n: 20, hold: 1, at: (f) => fin(between<Fin>([[0, { ...F0, roll: 0, up: 0 }], [2, { ...FN.flung, roll: -0.25, up: 0.1 }, 'out'], [7, { ...FN.flung, roll: -1.1, up: 0.06 }], [10, { ...F_SIDE, up: -0.1 }, 'in'], [12, { ...F_SIDE, up: 0.02, feet: FN.flung.feet }, 'out'], [15, F_SIDE, 'in'], [19, { ...F_SIDE, jaw: 0.4 }]], f)) },
};

// ------------------------------------------------------------------------------------------------------------------------------------------ THE THIEF
type Mon = MonkeyPose & { roll?: number; tip?: number; up?: number };
const SEAT = 0.5;
/** (which way its head is turned, half toward whoever looks: by the side it is seen from, the bake's order: front, back, front left, back left) */
const TURN = [0.5, 0.3, -0.5, -0.3];
const ape = (p: Mon, side = 0, seat = 0): Part[] => { const up = (v: V): V => [v[0], v[1], v[2] + seat]; return B.tipped(B.monkey({ ...p, hip: up(p.hip), chest: up(p.chest), head: up(p.head), hands: p.hands.map(up) as [V, V], feet: p.feet.map(up) as [V, V], tail: p.tail.map(up), look: [p.look[0], p.look[1] + TURN[side], p.look[2]], seat }, false), p.roll ?? 0, p.tip ?? 0, [0, 0, 0.42 + seat], [0, 0, p.up ?? 0]); };
/** (its tail: hanging from its seat, streaming behind, on the ground) */
const HANGS: V[] = [[-0.26, 0, 0.1], [-0.5, 0.02, -0.1], [-0.82, 0.03, -0.08], [-1.06, 0.02, 0.16], [-1.08, 0, 0.48], [-0.9, -0.02, 0.68], [-0.72, -0.02, 0.6], [-0.72, -0.01, 0.42]];
const BEHIND: V[] = [[-0.46, 0, 0.5], [-0.7, 0, 0.66], [-0.96, 0, 0.8], [-1.22, 0, 0.9], [-1.44, 0, 1.0], [-1.6, 0, 1.14], [-1.6, 0, 1.3], [-1.46, 0, 1.34]];
const DOWN: V[] = [[-0.28, 0, 0.08], [-0.5, 0.06, 0.06], [-0.74, 0.18, 0.05], [-0.92, 0.36, 0.05], [-0.96, 0.6, 0.05], [-0.8, 0.76, 0.05], [-0.6, 0.72, 0.05], [-0.56, 0.58, 0.06]];
const m0 = (q: Partial<Mon>): Mon => ({ hip: [-0.16, 0, 0.17], chest: [0, 0, 0.5], head: [0.13, 0.02, 0.9], look: [1, 0, 0.12], hands: [[0.08, 0.44, -0.34], [0.34, -0.3, 0.22]], elbow: [[-0.5, 0.9, 0], [-0.4, -0.9, 0.2]], feet: [[0.17, 0.2, 0.02], [0.15, -0.2, 0.02]], tail: HANGS, holds: '', jaw: 0.25, seat: 0, ...q });
/** As it sits: one long arm hangs, on the other hand what it has found. THE HAND THAT THROWS is its right one, whatever side it is seen from. */
const SIT = m0({ hands: [[0.06, 0.46, -0.36], [0.36, -0.52, 0.46]], elbow: [[-0.5, 0.9, 0], [0.2, -0.9, -0.9]] });
/** The same with what it has held up beside its chest: down on the ground, and as it points (from its left it would lie in its lap). */
const HOLDS_UP: Mon = { ...SIT, hands: [SIT.hands[0], [0.26, -0.6, 0.78]], elbow: [[-0.5, 0.9, 0], [0, -0.9, -0.8]] };
const AIM = m0({ chest: [-0.02, 0, 0.52], head: [0.1, 0.04, 0.92], hands: [[0.3, 0.42, 0.3], [0.2, -0.5, 0.74]], elbow: [[-0.4, 0.9, -0.2], [-0.1, -0.9, -0.8]], jaw: 0.7 });
const HIGH = m0({ chest: [-0.03, 0, 0.54], head: [0.08, 0.05, 0.96], look: [1, 0, 0.3], hands: [[0.24, 0.5, 0.44], [0.12, -0.5, 0.92]], elbow: [[-0.3, 0.9, -0.3], [-0.1, -0.9, -0.6]], jaw: 1.15 });
const BACK = m0({ hip: [-0.14, 0, 0.17], chest: [-0.2, -0.06, 0.5], head: [-0.1, 0.06, 0.92], look: [1, 0.06, 0.24], hands: [[0.5, 0.36, 0.62], [-0.66, -0.4, 0.86]], elbow: [[-0.3, 0.9, -0.3], [-0.5, -0.8, 0.7]], jaw: 0.1 });
const LETS = m0({ hip: [-0.06, 0, 0.24], chest: [0.2, 0.05, 0.54], head: [0.4, 0.06, 0.84], look: [1, 0, -0.02], hands: [[-0.3, 0.44, 0.34], [0.84, -0.16, 1.0]], elbow: [[-0.7, 0.8, 0], [0.2, -0.9, 0.5]], jaw: 1.0 });
const PAST = m0({ hip: [-0.04, 0, 0.22], chest: [0.26, 0.09, 0.4], head: [0.5, 0.1, 0.62], look: [1, 0.06, -0.12], hands: [[-0.44, 0.4, 0.5], [0.66, 0.36, 0.02]], elbow: [[-0.7, 0.8, 0.2], [0.3, -0.7, 0.3]], jaw: 1.1 });
const laughs = (f: number, p: Mon, k: number): Mon => { const a = Math.abs(sin(f * 0.72)) * k; return { ...p, chest: [p.chest[0], p.chest[1], p.chest[2] + 0.045 * a], head: [p.head[0] - 0.03 * a, p.head[1], p.head[2] + 0.075 * a], hands: p.hands.map((h, i) => [h[0], h[1], h[2] + (i ? 0.12 : 0.05) * a]) as [V, V], jaw: p.jaw * (1 - 0.0 * k) + (Math.abs(sin(f * 0.72)) - 0.35) * 1.0 * k }; };
const FLAIL = (f: number): Mon => m0({ hip: [-0.1, 0, 0.36], chest: [0.02, 0, 0.66], head: [0.1, 0, 1.04], look: [1, 0, 0.5], hands: [[0.2 + 0.2 * sin(f * 1.1), 0.72, 1.0 + 0.24 * cos(f * 1.1)], [0.2 - 0.2 * sin(f * 1.1), -0.72, 1.0 - 0.24 * cos(f * 1.1)]], elbow: [[-0.4, 0.7, 0.3], [-0.4, -0.7, 0.3]], feet: [[0.36 + 0.1 * cos(f), 0.34, 0.12 + 0.14 * sin(f)], [0.3 - 0.1 * cos(f), -0.34, 0.12 - 0.14 * sin(f)]], tail: wave(BEHIND, f * 0.8, [0, 0.4, 0.2]), jaw: 1.2 });
const SAT = (f: number): Mon => { const a = f * 0.42; return m0({ hip: [-0.18, 0, 0.16], chest: [-0.1, 0.03 * sin(a), 0.48], head: [-0.02 + 0.06 * cos(a), 0.09 * sin(a), 0.84], look: [1, 0.35 * sin(a), 0.05 + 0.2 * cos(a)], hands: [[0.02 + 0.05 * cos(a), 0.2 + 0.08 * sin(a), 1.16], [-0.1, -0.5, 0.05]], elbow: [[0.3, 0.95, 0.0], [-0.6, -0.8, 0.3]], feet: [[0.46, 0.34, 0.02], [0.44, -0.34, 0.02]], tail: DOWN, jaw: 0.6 + 0.2 * sin(a * 2) }); };
/** On all fours, arms before legs: it reaches, both hands down, the hind feet come past them, and it is off the ground. */
const gallops = (f: number, n: number): Mon => {
  const u = f / n, a = u * 2 * PI, reach = cos(a), hop = mx(0, sin(a - 1.9)) * 0.2;
  return m0({ hip: [-0.3 + 0.06 * reach, 0, 0.46 - 0.07 * reach + hop], chest: [0.16 + 0.05 * reach, 0, 0.5 + 0.05 * reach + hop], head: [0.44 + 0.05 * reach, 0, 0.78 + 0.04 * reach + hop], look: [1, 0, 0.02], hands: [[0.42 + 0.4 * reach, 0.17, mx(0.03, 0.2 * -sin(a)) + hop], [0.42 + 0.4 * cos(a - 0.35), -0.17, mx(0.03, 0.2 * -sin(a - 0.35)) + hop]], elbow: [[-0.6, 0.7, 0.2], [-0.6, -0.7, 0.2]], feet: [[-0.22 - 0.42 * reach, 0.2, mx(0, 0.18 * sin(a)) + hop], [-0.22 - 0.42 * cos(a - 0.35), -0.2, mx(0, 0.18 * sin(a - 0.35)) + hop]], tail: wave(BEHIND, -a, [0, 0.12, 0.18]), jaw: 0.5 });
};
/** FLAT ON ITS BACK, told as it lies in the world, and turned back into its own upright frame (`tipped` lays it down again). */
const FLAT = 1.38, laid = (v: V, o = 0.42): V => { const c = cos(FLAT), n = sin(FLAT), z = v[2] - o; return [v[0] * c + z * n, v[1], -v[0] * n + z * c + o]; }, turned = (v: V): V => { const c = cos(FLAT), n = sin(FLAT); return [v[0] * c + v[2] * n, v[1], -v[0] * n + v[2] * c]; };
const OUT_: Mon = { ...m0({ hip: laid([0.14, 0, 0.15]), chest: laid([-0.2, 0.02, 0.17]), head: laid([-0.62, 0.08, 0.27]), look: turned([-0.12, 0.2, 1]), hands: [laid([-0.36, 0.66, 0.05]), laid([0.04, -0.62, 0.05])], elbow: [turned([-0.4, 0.4, 0.6]), turned([0.4, -0.5, 0.6])], feet: [laid([0.62, 0.36, 0.12]), laid([0.56, -0.3, 0.1])], tail: ([[0.2, 0.02, 0.07], [0.42, 0.06, 0.05], [0.64, 0.02, 0.05], [0.84, -0.14, 0.05], [0.94, -0.38, 0.05], [0.84, -0.6, 0.05], [0.64, -0.62, 0.05], [0.56, -0.5, 0.06]] as V[]).map((v) => laid(v)), jaw: 1.0 }), tip: FLAT };
const AIRED: Mon = { ...FLAIL(3), tip: 0.7, up: 0.34 };
const BEHIND_IT = m0({ hip: [-0.14, 0, 0.18], chest: [0.02, -0.06, 0.48], head: [0.16, -0.1, 0.86], look: [1, -0.4, -0.1], hands: [[0.1, 0.44, -0.1], [-0.42, -0.4, 0.16]], elbow: [[-0.5, 0.9, 0], [-0.5, -0.9, 0.3]], jaw: 0.3 });
const ANEW = 41;
const throws = (f: number): Mon => (f < 15 ? laughs(f, between<Mon>([[0, HOLDS_UP], [5, AIM], [10, HIGH], [15, AIM]], f), clamp((f - 2) / 4)) : between<Mon>([[15, AIM], [21, BACK], [24, { ...BACK, hands: [[0.54, 0.34, 0.66], [-0.72, -0.4, 0.8]] as [V, V] }], [26, LETS, 'whip'], [31, PAST, 'out'], [34, PAST], [ANEW, BEHIND_IT], [49, HOLDS_UP]], f));
/** What it has: a skull, a coal, a fruit; in the lists that show it one of each. */
const HAS = { skull: '', coal: '_coal', fruit: '_fruit' } as const;
const sits = (holds: MonkeyPose['holds']): Clip => ({ n: 72, hold: 6, loop: true, at: (f, side) => { const a = (f / 72) * 2 * PI; return ape({ ...SIT, holds, by: 1, chest: [0, 0, 0.5 + 0.012 * sin(2 * a)], head: [0.13, 0.02, 0.9 + 0.016 * sin(2 * a)], look: [1, key([[0, 0], [14, 0], [18, 0.7], [32, 0.7], [37, -0.7], [54, -0.7], [60, 0], [72, 0]], f), 0.12], tail: wave(HANGS, a, [0.05, 0.22, 0.06], 0.4), hands: [SIT.hands[0], [0.36, -0.52, 0.46 + 0.02 * sin(2 * a)]] }, side, SEAT); } });
// (UP THERE IT THROWS NOTHING, the owner's word of 26 December: it laughs down at him and points, one long arm out at him, what it has on its other hand)
const JEER = (f: number, n: number): Mon => { const a = (f / n) * 2 * PI, bark = Math.abs(sin(a * 1.5)), jab = 0.5 + 0.5 * sin(a * 3); return m0({ chest: [0.03, 0.02, 0.5 + 0.05 * bark], head: [0.1 - 0.05 * bark, 0.03, 0.9 + 0.08 * bark], look: [1, 0, 0.1 + 0.22 * bark], hands: [[0.78 + 0.13 * jab, 0.34, 0.42 + 0.05 * jab], [0.24, -0.6, 0.76 + 0.09 * bark]], elbow: [[-0.2, 0.7, -0.6], [0.2, -0.9, -0.9]], tail: wave(HANGS, a, [0.05, 0.3, 0.1], 0.4), jaw: 0.35 + 0.95 * bark }); };
/** (out of its sitting and back into it) */
const jeers = (holds: MonkeyPose['holds']): Clip => ({ n: 54, hold: 2, at: (f, side) => ape({ ...(mixed(SIT, JEER(f, 48), ease(clamp(mn(f, 52 - f) / 6))) as Mon), holds, by: 1 }, side, SEAT) });
/** DOWN ON THE GROUND IT SQUATS as it sat, its long arm on the ground before it, its tail along it. `k`: how far it comes up onto its legs, and forward over them. */
const low = (p: Mon, k = 0): Mon => { const f = mx(0, k), up = (v: V, on = 0.14): V => [v[0] + on * f, v[1], v[2] + 0.2 * k]; return { ...p, hip: up([p.hip[0], p.hip[1], p.hip[2] + 0.04], 0.07), chest: up(p.chest), head: up(p.head), hands: p.hands.map((h) => (h[2] < 0.05 ? [h[0] + 0.24 * mn(1, (0.05 - h[2]) / 0.4), h[1], 0.05] : up(h))) as [V, V], tail: DOWN }; };
const squats = (holds: MonkeyPose['holds']): Clip => ({ n: 32, hold: 4, loop: true, at: (f, side) => { const a = (f / 32) * 2 * PI, b = 0.5 - 0.5 * cos(a); return ape({ ...low({ ...HOLDS_UP, chest: [0, 0, 0.5 + 0.022 * b], head: [0.13, 0.02, 0.9 + 0.03 * b], look: [1, 0.12 * sin(a), 0.12], hands: [SIT.hands[0], [0.26, -0.6, 0.78 + 0.03 * b]] }), holds, by: 1 }, side); } });
// (it laughs, five barks; its arm goes back behind it; it comes up off its haunches into the throw at 26, thirty to a second; then it finds another behind its back)
const flung = (f: number): Mon => low(throws(f), key([[0, 0], [15, 0], [22, -0.12], [26, 1], [31, 0.35], [38, 0]], f));
const flings = (holds: MonkeyPose['holds']): Clip => ({ n: 50, hold: 2, sharp: [15, 34], at: (f, side) => ape({ ...flung(f), holds: f < 26 || f >= ANEW ? holds : '', by: 1 }, side), hand: (f) => { const h = flung(f).hands[1]; return [h[0], h[1], h[2] + 0.2]; } });
/** THE LEAP, down off a wall or one hop over the ground: it gathers itself (0 to 3), is out at its whole length in the air (4 to 9), its hands come down first (10, 11), and it is on all fours (13). */
/** (its tail in the leap: a hook over its back as it gathers itself; streaming, its end swung aside; thrown up as it comes down) */
const T_UP: V[] = [[-0.42, 0, 0.4], [-0.62, 0.06, 0.56], [-0.78, 0.2, 0.78], [-0.8, 0.38, 1.0], [-0.66, 0.52, 1.18], [-0.46, 0.54, 1.26], [-0.32, 0.44, 1.2], [-0.32, 0.32, 1.1]], T_OUT: V[] = [[-0.5, 0, 0.76], [-0.74, 0.1, 0.84], [-0.96, 0.28, 0.86], [-1.14, 0.5, 0.82], [-1.34, 0.6, 0.82], [-1.54, 0.52, 0.9], [-1.62, 0.34, 1.02], [-1.52, 0.2, 1.1]], T_OVER: V[] = [[-0.46, 0, 0.9], [-0.6, 0.06, 1.12], [-0.66, 0.2, 1.36], [-0.6, 0.4, 1.54], [-0.44, 0.56, 1.64], [-0.24, 0.58, 1.62], [-0.14, 0.46, 1.52], [-0.18, 0.34, 1.44]];
const GATHERS = m0({ hip: [-0.24, 0, 0.27], chest: [0.06, 0, 0.42], head: [0.32, 0, 0.7], look: [1, 0, 0.06], hands: [[0.38, 0.24, 0.05], [0.34, -0.24, 0.05]], elbow: [[-0.6, 0.8, 0.2], [-0.6, -0.8, 0.2]], feet: [[0.04, 0.24, 0.02], [-0.02, -0.24, 0.02]], tail: T_UP, jaw: 0.5 });
const DEEP: Mon = { ...GATHERS, hip: [-0.34, 0, 0.23], chest: [-0.08, 0, 0.32], head: [0.2, 0, 0.6], look: [1, 0, 0.16] };
const TAKES_OFF = m0({ hip: [-0.02, 0, 0.6], chest: [0.24, 0, 0.92], head: [0.5, 0, 1.24], look: [1, 0, 0.3], hands: [[0.74, 0.5, 1.06], [0.78, -0.5, 0.98]], elbow: [[-0.2, 0.9, 0], [-0.2, -0.9, 0]], feet: [[-0.5, 0.17, 0.12], [-0.6, -0.17, 0.2]], tail: T_OUT.map((v) => [v[0] + 0.1, v[1], v[2] - 0.2 - 0.18 * -v[0]]) as V[], jaw: 1.0 });
const AT_LENGTH = m0({ hip: [-0.24, 0, 0.72], chest: [0.16, 0, 0.8], head: [0.48, 0, 1.08], look: [1, 0, 0.1], hands: [[0.86, 0.56, 0.74], [0.88, -0.54, 0.66]], elbow: [[-0.1, 0.9, 0.3], [-0.1, -0.9, 0.3]], feet: [[-0.84, 0.26, 0.66], [-0.88, -0.2, 0.5]], tail: T_OUT, jaw: 1.1 });
const REACHES = m0({ hip: [-0.26, 0, 0.84], chest: [0.1, 0, 0.66], head: [0.42, 0, 0.74], look: [1, 0, -0.24], hands: [[0.66, 0.4, 0.14], [0.62, -0.38, 0.1]], elbow: [[-0.4, 0.8, 0.4], [-0.4, -0.8, 0.4]], feet: [[-0.42, 0.24, 0.5], [-0.5, -0.22, 0.44]], tail: T_OVER, jaw: 0.6 });
const HANDS_DOWN = m0({ hip: [-0.24, 0, 0.66], chest: [0.12, 0, 0.42], head: [0.44, 0, 0.56], look: [1, 0, 0.0], hands: [[0.48, 0.28, 0.05], [0.44, -0.26, 0.05]], elbow: [[-0.6, 0.8, 0.3], [-0.6, -0.8, 0.3]], feet: [[-0.14, 0.26, 0.26], [-0.22, -0.24, 0.2]], tail: T_OVER.map((v) => [v[0], v[1], v[2] - 0.18]) as V[], jaw: 0.2 });
const leaps = (f: number): Mon => between<Mon>([[0, GATHERS], [2, DEEP, 'out'], [3, DEEP], [4, TAKES_OFF, 'line'], [6, AT_LENGTH, 'out'], [8, AT_LENGTH], [10, REACHES], [11, HANDS_DOWN, 'line'], [12, { ...DEEP, hip: [-0.24, 0, 0.23], chest: [0.06, 0, 0.32], head: [0.34, 0, 0.5] } as Mon, 'line'], [13, GATHERS]], f);
/** OUT OF BREATH after its hop, and there he has it: on its haunches, both hands on the ground, its whole back going up and down, its mouth open. */
const PANTS = (f: number, n: number): Mon => { const a = (f / n) * 2 * PI, b = 0.5 - 0.5 * cos(a * 2); return m0({ hip: [-0.24, 0, 0.21], chest: [0.02 - 0.03 * b, 0, 0.38 + 0.17 * b], head: [0.27 - 0.06 * b, 0.02 * sin(a), 0.59 + 0.24 * b], look: [1, 0.06 * sin(a), -0.3 + 0.28 * b], hands: [[0.38, 0.26, 0.05], [0.34, -0.26, 0.05]], elbow: [[-0.6, 0.8 + 0.2 * b, 0.1], [-0.6, -0.8 - 0.2 * b, 0.1]], feet: [[0.1, 0.25, 0.02], [0.06, -0.25, 0.02]], tail: DOWN, jaw: 1.25 - 0.6 * b }); };
const monkey: Record<string, Clip> = {
  ...Object.fromEntries(Object.entries(HAS).flatMap(([k, n]) => [[`idle${n}`, sits(k as 'skull')], [`jeer${n}`, jeers(k as 'skull')], [`squat${n}`, squats(k as 'skull')], [`attack${n}`, flings(k as 'skull')]])),
  leap: { n: 14, hold: 1, at: (f, side) => ape(leaps(f), side) },
  pant: { n: 28, hold: 2, loop: true, at: (f, side) => ape(PANTS(f, 28), side) },
  fall: { n: 12, hold: 1, at: (f) => ape({ ...FLAIL(f), roll: 0.55 * f, tip: -0.5 + 0.1 * f, up: 0.1 }) },
  dazed: { n: 30, hold: 2, loop: true, at: (f) => ape(SAT(f)) },
  walk: { n: 12, hold: 1, loop: true, at: (f) => ape(gallops(f, 12)) },
  reel: { n: 9, hold: 1, at: (f) => ape(between<Mon>([[0, SAT(0)], [2, { ...FLAIL(2), hip: [-0.24, 0, 0.18], chest: [-0.24, 0.05, 0.5], head: [-0.3, 0.12, 0.84], look: [0.8, 0.5, 0.6] } as Mon, 'out'], [8, SAT(0)]], f)) },
  die: { n: 24, hold: 1, at: (f) => ape(between<Mon>([[0, { ...SAT(0), tip: 0, up: 0 }], [3, AIRED, 'out'], [6, { ...FLAIL(6), tip: 1.05, up: 0.26 }], [10, { ...OUT_, up: 0 }, 'in'], [13, { ...OUT_, up: 0.09, tip: FLAT - 0.12 }, 'out'], [16, { ...OUT_, up: 0 }, 'in'], [23, { ...OUT_, up: 0, jaw: 0.5 }]], f)) },
};

// ------------------------------------------------------------------------------------------------------------------------------------------ THE TROLL HUNTER
/** (the spear by the hand that holds it, which way its point goes, how much of it is behind the hand: so it is always as long) */
type Hun = Omit<HunterPose, 'spear'> & { dir: V; grip: number; roll?: number; tip?: number; up?: number };
const LONG = 2.67;
const hunts = (p: Hun): Part[] => { const l = Math.hypot(...p.dir), d = p.dir.map((v) => v / l) as V, h = p.hands[1]; return B.tipped(B.hunter({ ...p, spear: [h.map((v, i) => v - d[i] * p.grip) as V, h.map((v, i) => v + d[i] * (LONG - p.grip)) as V] }), p.roll ?? 0, p.tip ?? 0, [0, 0, 0.9], [0, 0, p.up ?? 0]); };
const H0: Hun = { hip: [-0.14, 0, 1.0], chest: [0.0, 0.0, 1.6], head: [0.45, 0.02, 1.87], look: [1, 0.06, -0.14], hands: [[0.04, 0.6, 0.8], [0.16, -0.7, 1.28]], elbow: [[-1, 0.5, -0.1], [-0.8, -0.7, -0.4]], feet: [[0.2, 0.22, 0], [-0.24, -0.24, 0]], dir: [0.052, 0.03, 1], grip: 1.25, net: 'held', lean: 0 };
/** Going: the spear low at his side, its iron before him. */
const H1: Hun = { ...H0, hip: [-0.1, 0, 0.94], chest: [0.14, 0, 1.5], head: [0.66, 0.01, 1.66], look: [1, 0, -0.06], hands: [[0.06, 0.62, 0.84], [0.1, -0.62, 0.98]], elbow: [[-1, 0.5, 0.1], [-1, -0.5, 0.2]], dir: [1, 0.05, 0.16], grip: 1.15 };
const strides = (f: number, n: number): Hun => {
  const a = (f / n) * 2 * PI, s = sin(a), foot = (at: number, q: number): V => { const u = (((f / n + at) % 1) + 1) % 1, k = u < 0.56 ? 1 - 2 * (u / 0.56) : -1 + 2 * ease((u - 0.56) / 0.44); return [0.02 + 0.45 * k, q * 0.2, u < 0.56 ? 0 : 0.24 * sin(((u - 0.56) / 0.44) * PI)]; };
  const low = 0.05 * cos(2 * a); return { ...H1, hip: [-0.1, 0.05 * s, 0.93 - low], chest: [0.15, 0.03 * s, 1.49 - 0.7 * low], head: [0.68, 0.01, 1.66 - 0.25 * low], hands: [[0.06 + 0.12 * s, 0.62, 0.84 - low], [0.1 - 0.09 * s, -0.62, 0.98 - 0.8 * low]], dir: [1, 0.05, 0.16 + 0.03 * sin(2 * a)], feet: [foot(0.02, 1), foot(0.52, -1)] };
};
const HU: Record<string, Hun> = {
  // (the lunge: all of him behind the back foot, then all of him out along the shaft)
  winds: { ...H0, hip: [-0.36, 0.02, 0.84], chest: [-0.24, -0.08, 1.36], head: [0.24, 0.02, 1.56], look: [1, 0.05, -0.12], hands: [[0.42, 0.52, 1.3], [-0.7, -0.6, 1.12]], elbow: [[-0.4, 0.9, -0.5], [-0.7, -0.6, 0.7]], feet: [[0.34, 0.24, 0], [-0.56, -0.26, 0]], dir: [1, 0.1, 0.02], grip: 1.0, net: 'held' },
  bent: { ...H0, hip: [-0.46, 0.02, 0.76], chest: [-0.38, -0.1, 1.24], head: [0.08, 0.02, 1.4], look: [1, 0.05, -0.04], hands: [[0.4, 0.54, 1.36], [-0.92, -0.58, 1.04]], elbow: [[-0.4, 0.9, -0.5], [-0.7, -0.6, 0.7]], feet: [[0.3, 0.24, 0], [-0.6, -0.26, 0]], dir: [1, 0.12, 0.0], grip: 1.0, net: 'held' },
  home: { ...H0, hip: [0.3, 0, 0.72], chest: [0.68, 0.02, 1.08], head: [1.14, 0.04, 1.22], look: [1, 0.0, -0.1], hands: [[-0.2, 0.66, 1.12], [1.22, -0.2, 0.98]], elbow: [[-1, 0.5, 0.3], [0, -0.9, 0.4]], feet: [[0.82, 0.2, 0], [-0.62, -0.26, 0]], dir: [1, 0.03, -0.17], grip: 1.0, net: 'held' },
  pulls: { ...H0, hip: [-0.2, 0, 0.86], chest: [-0.1, -0.04, 1.42], head: [0.36, 0.02, 1.64], look: [1, 0.0, -0.16], hands: [[0.16, 0.6, 0.94], [-0.24, -0.62, 1.12]], elbow: [[-1, 0.5, 0], [-0.8, -0.7, 0.3]], feet: [[0.3, 0.22, 0], [-0.44, -0.24, 0]], dir: [1, 0.06, 0.05], grip: 1.05, net: 'held' },
  // (the net: up, round, and out of his hand)
  lifts: { ...H0, hip: [-0.18, 0, 0.96], chest: [-0.06, 0.02, 1.58], head: [0.36, -0.02, 1.86], look: [1, 0.0, -0.1], hands: [[0.0, 0.52, 1.5], [0.12, -0.72, 1.2]], feet: [[0.3, 0.24, 0], [-0.36, -0.26, 0]], net: 'whirl' },
  over: { ...H0, hip: [-0.24, 0, 0.86], chest: [-0.14, 0.02, 1.42], head: [0.32, -0.03, 1.6], look: [1, 0.0, -0.06], hands: [[-0.12, 0.34, 2.46], [0.14, -0.74, 1.12]], elbow: [[-0.3, 0.9, 0.2], [-0.8, -0.7, -0.4]], feet: [[0.34, 0.26, 0], [-0.42, -0.28, 0]], net: 'whirl' },
  far: { ...H0, hip: [-0.4, 0.02, 0.84], chest: [-0.4, 0.08, 1.4], head: [0.06, -0.02, 1.62], look: [1, -0.04, 0.02], hands: [[-0.66, 0.5, 2.0], [0.24, -0.72, 1.16]], elbow: [[-0.5, 0.9, 0.2], [-0.8, -0.7, -0.4]], feet: [[0.36, 0.26, 0], [-0.6, -0.28, 0]], net: 'whirl' },
  goes: { ...H0, hip: [0.18, 0, 0.8], chest: [0.48, -0.08, 1.24], head: [0.94, -0.02, 1.42], look: [1, 0.0, -0.08], hands: [[1.28, 0.24, 1.42], [0.06, -0.76, 1.06]], elbow: [[0, 0.9, 0.3], [-0.8, -0.7, 0.1]], feet: [[0.7, 0.24, 0], [-0.56, -0.28, 0]], net: 'gone' },
  after: { ...H0, hip: [0.2, 0, 0.8], chest: [0.5, -0.12, 1.16], head: [0.94, -0.04, 1.3], look: [1, 0.0, -0.1], hands: [[0.86, -0.42, 0.5], [0.02, -0.76, 1.06]], elbow: [[0, 0.9, 0.3], [-0.8, -0.7, 0.1]], feet: [[0.68, 0.24, 0], [-0.52, -0.28, 0]], net: 'gone' },
  behind: { ...H0, hip: [-0.1, 0, 0.98], chest: [0.02, 0.04, 1.56], head: [0.44, 0.1, 1.8], look: [1, 0.25, -0.2], hands: [[-0.42, 0.34, 1.0], [0.16, -0.7, 1.26]], elbow: [[-0.6, 0.9, 0.1], [-0.8, -0.7, -0.4]], net: 'gone' },
  struck: { ...H0, hip: [-0.22, 0.02, 0.96], chest: [-0.26, 0.08, 1.54], head: [0.02, 0.14, 1.88], look: [0.9, 0.4, 0.3], hands: [[0.18, 0.72, 1.1], [0.02, -0.76, 1.24]], feet: [[0.26, 0.24, 0], [-0.44, -0.26, 0]], net: 'held' },
  knees: { ...H0, hip: [-0.12, 0, 0.52], chest: [0.02, 0.02, 1.04], head: [0.42, 0.06, 1.16], look: [1, 0.1, -0.6], hands: [[0.3, 0.52, 0.42], [0.2, -0.62, 0.9]], elbow: [[-1, 0.5, 0], [-0.8, -0.7, -0.2]], feet: [[0.3, 0.26, 0], [-0.46, -0.24, 0.02]], dir: [0.3, -0.1, 0.95], grip: 0.8, net: 'gone' },
};
const LIES_: Hun = { ...H0, hip: [-0.2, 0, 0.9], chest: [0.18, 0.02, 1.4], head: [0.64, 0.06, 1.5], look: [1, 0.05, -0.3], hands: [[0.7, 0.4, 1.0], [0.7, -0.26, 1.06]], elbow: [[-0.3, 0.8, -0.3], [-0.2, -0.8, -0.2]], feet: [[0.3, 0.2, 0.34], [-0.1, -0.12, 0.02]], dir: [0.86, 0.1, -0.5], grip: 1.3, net: 'gone', roll: -1.42, up: -0.62 };
/** (which way round the bundle is at frame `f`: three rounds, each quicker; forward as it goes) */
const round = (f: number): number => { const k = clamp((f - 5) / 26); return -(0.55 * k + 0.45 * k * k) * 3.25 * 2 * PI + PI * 0.75; };
const casts = (f: number): Hun => {
  const p = between<Hun>([[0, H0], [5, HU.lifts], [10, HU.over], [24, HU.over], [29, HU.far], [31, HU.goes, 'whip'], [33, HU.after, 'line'], [39, HU.after], [47, HU.behind], [55, H0]], f);
  const hand = f > 7 && f < 27 ? 0.07 : 0; return { ...p, hands: [[p.hands[0][0] + hand * cos(round(f)), p.hands[0][1] + hand * sin(round(f)), p.hands[0][2]], p.hands[1]], hip: [p.hip[0] + 0.4 * hand * cos(round(f)), p.hip[1] - 0.6 * hand * sin(round(f)), p.hip[2]], net: f < 4 ? 'held' : f < 30 ? 'whirl' : f < 47 ? 'gone' : 'held', whirl: round(f) } as Hun;
};
const HUN_BLOW = (f: number): Hun => between<Hun>([[0, H0], [9, HU.winds], [15, HU.bent], [19, HU.bent], [21, HU.home, 'whip'], [26, { ...HU.home, chest: [0.7, 0.02, 1.04], hands: [HU.home.hands[0], [1.25, -0.2, 0.94]] }], [31, HU.pulls], [42, H0]], f);
const hunter: Record<string, Clip> = {
  idle: { n: 72, hold: 6, loop: true, at: (f) => { const a = (f / 72) * 2 * PI; return hunts({ ...H0, hip: [-0.14, 0.02 * sin(a), 1.0], chest: [0.0, 0.02 * sin(a), 1.6 + 0.012 * sin(2 * a)], head: [0.45 + 0.02 * sin(2 * a), 0.02 + 0.05 * sin(a), 1.87 + 0.018 * sin(2 * a)], look: [1, 0.06 + key([[0, 0], [12, 0.4], [26, 0.4], [34, -0.45], [54, -0.45], [64, 0], [72, 0]], f), -0.14], hands: [[0.04, 0.6, 0.8 + 0.01 * sin(2 * a)], H0.hands[1]] }); } },
  walk: { n: 34, hold: 1, loop: true, at: (f) => hunts(strides(f, 34)) },
  // (the stab: home at 21)
  attack: { n: 42, hold: 2, sharp: [15, 28], at: (f) => hunts(HUN_BLOW(f)) },
  // (the spear comes down as he sets off, and stands again as he halts)
  setOff: { n: 9, hold: 1, at: (f) => hunts(between<Hun>([[0, H0], [9, strides(0, 34)]], f)) },
  halt: { n: 9, hold: 1, at: (f) => hunts(between<Hun>([[0, strides(0, 34)], [9, H0]], f)) },
  // (the net leaves his hand at 31)
  cast: { n: 56, hold: 1, at: (f) => hunts(casts(f)) },
  reel: { n: 10, hold: 1, at: (f) => hunts(between<Hun>([[0, H0], [2, HU.struck, 'out'], [9, H0]], f)) },
  die: { n: 40, hold: 2, sharp: [8, 20], at: (f) => hunts(between<Hun>([[0, { ...H0, net: 'gone', roll: 0, up: 0 }], [3, { ...HU.struck, net: 'gone', roll: 0, up: 0 }, 'out'], [9, { ...HU.knees, roll: 0, up: 0 }, 'in'], [11, { ...HU.knees, roll: -0.12, up: 0 }], [17, { ...LIES_, up: -0.66 }, 'in'], [20, { ...LIES_, roll: -1.34, up: -0.58 }, 'out'], [23, LIES_, 'in'], [39, LIES_]], f)) },
};

// ------------------------------------------------------------------------------------------------------------------------------------------ THE OLD TURTLE
type Tur = { up: number; on: number; neck: V[]; look: V; legs: [V, V, V, V]; in: number; jaw: number; eyes: number; tail: V[] };
const T0 = B.TURTLE_STANDS;
/** (`up`: her shell's middle; `in`: how far her legs are drawn under it, 0 to 1; `on`: how far she is moved forward) */
const TS: Tur = { up: 0.98, on: 0, neck: T0.neck, look: T0.look, legs: T0.feet, in: 0, jaw: 0.35, eyes: 1, tail: T0.tail };
const LAIN = 0.3;
const HID: V[] = [[0.84, 0, 0.0], [0.94, 0, 0.02], [1.02, 0.02, 0.05]];
const old = (p: Tur, only: 'low' | 'top', broken = false): Part[] => {
  const legs = p.legs.map((f, i) => { const q = i & 1 ? -1 : 1, fore = i < 2; return [f[0] + ((fore ? 0.72 : -0.74) - f[0]) * p.in + p.on, f[1] + (0.6 * q - f[1]) * p.in, f[2]] as V; }) as TurtlePose['feet'], by = (v: V): V => [v[0] + p.on, v[1], v[2]];
  return B.turtle({ body: [p.on, 0, p.up], neck: p.neck.map(by), look: p.look, feet: legs, jaw: p.jaw, tail: p.tail.map(by), eyes: p.eyes, broken, plain: only === 'low' }).filter((q) => only === 'low' || B.TOP.test(q.n));
};
/** Her neck: `out` how far (0 in her shell, 1 as she stands, 2 as far as it goes), `high` its head over its place. */
const neckAt = (out: number, high: number, up: number, side = 0): V[] => { const x = out < 1 ? [0.84 + 0.28 * out, 0.94 + 0.58 * out, 1.02 + 0.84 * out] : [1.12 + 0.1 * (out - 1), 1.52 + 0.36 * (out - 1), 1.86 + 0.84 * (out - 1)], z = up - 0.98; return [[x[0], 0, 0.92 + z], [x[1], 0.05 + 0.4 * side, 0.95 + z + 0.45 * high * mn(1, out)], [x[2], 0.1 + side, 0.96 + z + high * mn(1, out)]]; };
const REST: Tur = { ...TS, up: LAIN, neck: [[0.84, 0, 0.14], [1.0, 0, 0.12], [1.18, 0.02, 0.12]], look: [1, 0.02, 0.05], in: 1, jaw: 0, eyes: 1, tail: [[-1.0, 0, 0.1], [-1.1, 0, 0.08], [-1.2, 0, 0.06]] };
const SHUT: Tur = { ...REST, neck: HID, look: [1, 0, -0.1], eyes: 0, up: 0.34 };
const WINDS: Tur = { ...TS, up: 0.96, on: -0.12, neck: [[0.96, 0, 1.0], [1.02, 0.02, 1.42], [1.22, 0.04, 1.66]], look: [1, 0.02, -0.26], jaw: 1.35 };
const BENT: Tur = { ...WINDS, up: 0.92, on: -0.2, neck: [[0.9, 0, 1.02], [0.86, 0.02, 1.5], [1.0, 0.04, 1.8]], jaw: 1.75 };
const SNAPS: Tur = { ...TS, up: 0.94, on: 0.16, neck: [[1.2, 0, 0.88], [1.86, 0.02, 0.7], [2.56, 0.04, 0.6]], look: [1, 0.02, -0.16], jaw: 0, tail: [[-1.42, 0, 0.8], [-1.78, 0, 0.86], [-2.08, 0.05, 0.9]] };
const trudges = (f: number, n: number): Tur => {
  const a = (f / n) * 2 * PI, leg = (i: number, at: number): V => { const u = (((f / n + at) % 1) + 1) % 1, k = u < 0.68 ? 1 - 2 * (u / 0.68) : -1 + 2 * ease((u - 0.68) / 0.32), b = T0.feet[i]; return [(i < 2 ? 0.92 : -1.02) + 0.28 * k, b[1], u < 0.68 ? 0 : 0.2 * sin(((u - 0.68) / 0.32) * PI)]; };
  return { ...TS, up: 0.96 + 0.035 * cos(2 * a), neck: [[1.12, 0, 0.9], [1.52, 0.04 * sin(a), 0.94], [1.88 + 0.07 * cos(2 * a), 0.08 * sin(a), 1.1 + 0.04 * cos(2 * a + 1)]], look: [1, 0.1 * sin(a), -0.14], legs: [leg(0, 0), leg(1, 0.5), leg(2, 0.75), leg(3, 0.25)], tail: [[-1.45, 0, 0.72], [-1.82, 0.1 * sin(a), 0.48], [-2.1, 0.24 * sin(a - 0.6), 0.22]] };
};
const rises = (f: number): Tur => {
  // (the front legs first, one, the other; the stone tips; then the hind ones; last her head, and a breath)
  const up = key([[0, LAIN], [6, LAIN], [16, 0.62], [20, 0.66], [32, 1.04], [38, 0.96], [44, 0.98], [64, 0.98]], f), out = key([[0, 0.12], [22, 0.12], [40, 1.16], [48, 1], [64, 1]], f), leg = key([[4, 1], [16, 0.1], [22, 0]], f);
  const n = neckAt(out, key([[0, 0], [30, -0.1], [42, 0.5], [54, 0.22], [64, 0.22]], f), up); if (f < 30) n.forEach((v) => (v[2] = mx(0.12, v[2])));
  return { ...TS, up: up + (f < 34 ? 0.014 * sin(f * 2.1) : 0), neck: n, look: [1, 0.04, key([[0, 0.05], [36, 0.3], [50, -0.12], [64, -0.12]], f)], in: leg, jaw: key([[0, 0], [34, 0], [41, 1.3], [54, 1.1], [62, 0.35]], f), eyes: 1, tail: T0.tail.map((v) => [v[0], v[1], mx(0.06, v[2] + (up - 0.98) * 0.9)] as V) };
};
const T_DEAD: Tur = { ...TS, up: 0.42, neck: [[1.14, 0, 0.36], [1.56, 0.06, 0.26], [2.02, 0.16, 0.24]], look: [1, 0.2, -0.06], in: 0.0, legs: [[1.16, 1.24, 0], [0.98, -1.26, 0], [-1.2, 1.2, 0], [-1.34, -1.16, 0]], jaw: 0.3, eyes: 0, tail: [[-1.45, 0, 0.3], [-1.82, 0.1, 0.12], [-2.12, 0.24, 0.07]] };
const poseOf: Record<string, (f: number) => Tur> = {
  rest: (f) => ({ ...REST, eyes: f === 1 ? 0 : 1 }),
  idle: (f) => { const a = (f / 72) * 2 * PI; return { ...TS, up: 0.98 + 0.018 * sin(a), neck: [[1.12, 0, 0.92 + 0.018 * sin(a)], [1.52, 0.05, 0.98 + 0.03 * sin(a - 0.5)], [1.86, 0.1 + 0.16 * sin(a), 1.18 + 0.05 * sin(a - 0.8)]], look: [1, 0.1 + 0.28 * sin(a), -0.12], jaw: 0.35 + 0.2 * sin(a), eyes: f >= 60 && f < 66 ? 0 : 1 }; },
  walk: (f) => trudges(f, 48),
  rise: rises,
  attack: (f) => between<Tur>([[0, TS], [10, WINDS], [18, BENT], [20, SNAPS, 'whip'], [27, { ...SNAPS, on: 0.14 }], [37, { ...TS, on: 0.04, neck: neckAt(1.2, 0.05, 0.96), jaw: 0.2 }], [48, TS]], f),
  shut: (f) => between<Tur>([[0, TS], [3, { ...TS, up: 1.02, neck: neckAt(0.9, 0.4, 1.02), jaw: 0.8 }], [7, { ...SHUT, up: 0.6, in: 0.8, neck: neckAt(0.1, 0, 0.6), eyes: 1 }, 'in'], [9, { ...SHUT, up: 0.27 }, 'in'], [12, { ...SHUT, up: 0.42 }, 'out'], [15, SHUT, 'in'], [24, SHUT]], f),
  open: (f) => between<Tur>([[0, SHUT], [4, SHUT], [12, { ...TS, up: 0.62, in: 0.25, neck: neckAt(0.35, 0.1, 0.62), jaw: 0.4 }], [22, { ...TS, up: 1.02, neck: neckAt(1.1, 0.3, 1.02, 0.2), look: [1, 0.4, -0.05], jaw: 1.0 }], [29, { ...TS, neck: neckAt(1, 0.15, 0.98, -0.16), look: [1, -0.35, -0.2], jaw: 0.7 }], [36, TS]], f),
  die: (f) => between<Tur>([[0, TS], [5, { ...TS, up: 1.0, neck: neckAt(1, 0.8, 1.0), look: [1, 0.05, 0.6], jaw: 1.7 }], [10, { ...TS, up: 0.86, neck: neckAt(1, 0.5, 0.86, 0.1), look: [1, 0.1, 0.2], jaw: 1.2, legs: [[1.08, 1.12, 0], T0.feet[1], T0.feet[2], T0.feet[3]] }], [16, { ...T_DEAD, up: 0.36, neck: neckAt(1, 0.3, 0.42, 0.15), look: [1, 0.2, 0], jaw: 0.9, eyes: 0.6 }, 'in'], [18, { ...T_DEAD, up: 0.48, eyes: 0.6 }, 'out'], [22, T_DEAD, 'in'], [60, { ...T_DEAD, jaw: 0.1 }]], f),
};
/** HER BACK is painted at three heights, each cut off at the ground: as she stands; lying, a stone; dead, its wall down, its chest open. Which of them a frame shows. */
const STANDS_AT = [0.98, 0.32, 0.42];
const backOf = (l: string, f: number, up: number): number => (l === 'die' && f >= 31 ? 2 : up < 0.6 ? 1 : 0);
const turtle: Record<string, Clip> = Object.fromEntries((([['rest', 2, 1], ['idle', 72, 6], ['walk', 48, 2], ['rise', 64, 2], ['attack', 48, 2, [15, 30]], ['shut', 24, 1], ['open', 36, 2], ['die', 61, 2, [12, 24]]]) as [string, number, number, [number, number]?][]).map(([l, n, hold, sharp]) => [l, { n, hold, sharp, loop: l === 'idle' || l === 'walk', at: (f: number) => old(poseOf[l](f), 'low'), top: (f: number): [V, number] => { const p = poseOf[l](f), b = backOf(l, f, p.up); return [[p.on, 0, p.up - STANDS_AT[b]], b]; } } satisfies Clip]));
/** HER BACK, one picture a side: as it is, and broken; and turning: sixteen, a quarter round every four. */
export const BACKS: Record<string, Clip> = { still: { n: 3, hold: 1, at: (f) => old({ ...TS, up: STANDS_AT[f], in: 1 }, 'top', f === 2) }, spin: { n: 4, hold: 1, at: () => old({ ...TS, up: 0.34 }, 'top'), turn: (f) => (f * PI) / 8 } };

/** WHAT THEY THROW, from one side (the game turns nothing: a thing in the air shows one picture after another): eight ways round; the net turning; over somebody; torn. */
const spun = (what: 'skull' | 'coal' | 'fruit'): Clip => ({ n: 8, hold: 1, at: (f) => B.tipped(B.thrown(what), 0.5 * sin((f * PI) / 4), (-f * PI) / 4, [0, 0, 0], [0, 0, 0.4]) });
export const THINGS: Record<string, Clip> = { skull: spun('skull'), coal: spun('coal'), fruit: spun('fruit'), net: { n: 8, hold: 1, at: (f) => B.tipped(B.netFlies((f * PI) / 4), 0, 0, [0, 0, 0], [0, 0, 0.3]), turn: (f) => (f * PI) / 40 }, over: { n: 1, hold: 1, at: () => B.netOver() }, torn: { n: 1, hold: 1, at: () => B.netTorn() } };
// ------------------------------------------------------------------------------------------------------------------------------------------ THE GIANT CENTIPEDE
//   IT STANDS UP like a cobra, always, and sways. IT RUNS on its low rear, the legs in a wave from tail to head. ITS BITE: up, higher, a moment's stillness, then all of it down, its pincers into the
//     ground; there they stick, and it tears them out. THE HOLD (`leap`): it springs on him, its legs shut round him, and goes backward with him. IT IS CUT DOWN where it stands: its front falls,
//     it curls up on its side, its legs drawn in (`die` with its middle to its left, `die2` to its right).
export const CENT_BITES = 16, CENT_LANDS = 22;
const { STANDS: CS, BITE: CB } = J, set = (p: J.CentPose, feet = J.REAR): Part[] => J.centipede(p, J.SHAPE, J.SIZE, feet);
type CKeys = readonly (readonly [number, J.CentPose] | readonly [number, J.CentPose, How])[];
export const CBITE = (f: number): J.CentPose => between<J.CentPose>([[0, CS], [4, J.GATHERS, 'out'], [10, J.TOPS, 'out'], [14, { ...J.TOPS, fangs: 1.15, spine: J.TOPS.spine.map((v, i): V => [v[0] - 0.01 * i, v[1], v[2] + 0.008 * i]) }], [15, J.FALLS, 'line'], [16, J.STUCK, 'line'], [18, J.WHIPS, 'out'], [20, J.STUCK], [22, J.STUCK], [25, J.STRAINS, 'out'], [26, { ...J.STRAINS, spine: J.STRAINS.spine.map((v, i): V => [v[0] - (i < 6 ? 0.03 : 0), v[1] + 0.03, v[2] + (i < 6 ? 0.03 : 0)]) }], [28, J.STRAINS], [35, J.LOOSE], [39, CS]] as CKeys, f);
/** (its legs going backward as it drags him: as far round as the game drags him, 1.6 tiles from 0.82 to 1.26 s) */
const CHOLD = (f: number): J.CentPose => { const back = clamp((f - 24.6) / 13.2), p = between<J.CentPose>([[0, CS], [6, J.CROUCH, 'out'], [11, { ...J.CROUCH, fangs: 1 }], [15, J.SPRINGS, 'in'], [19, J.OVER, 'out'], [20, J.OVER], [22, J.HOLDS, 'in'], [24, { ...J.HOLDS, spine: J.HOLDS.spine.map((v, i): V => [v[0], v[1], v[2] - (i > 3 ? 0.07 : 0)]) }, 'out'], [34, { ...J.HOLDS, look: [1, 0, -0.7] }], [39, CS]] as CKeys, f); const s = 0.05 * sin(back * 1.6 * 2 * PI); return { ...p, at: 0.5 - (ease(back) * 1.6) / J.ROUND, loose: f < 23 || f > 38 ? 0 : 1, spine: p.spine.map((v, i): V => [v[0], v[1] + (back > 0 && back < 1 && i < 5 ? s * (5 - i) * 0.6 : 0), v[2]]) }; };
const CCLIMB = (f: number): J.CentPose => between<J.CentPose>([[0, J.CROUCH], [9, { ...J.CROUCH, fold: 0.55 }], [15, J.REACHES, 'in'], [22, { ...J.HOLDS, fold: 0, fangs: 0.7, far: 0.05 }, 'in'], [27, { ...J.HOLDS, fold: 0, fangs: 0.7, far: 0.05 }], [33, J.LOOSE, 'out'], [39, CS]] as CKeys, f);
const CREEL = (f: number): J.CentPose => between<J.CentPose>([[0, { ...CS, spine: CS.spine.map((v, i): V => [v[0] - 0.05 * mx(0, i - 4), v[1], v[2]]) }], [2, J.BACKWARD, 'out'], [4, J.BACKWARD], [8, { ...CB[0], look: [1, -0.2, -0.3] }], [12, CS]] as CKeys, f);
const CREEL2 = (f: number): J.CentPose => between<J.CentPose>([[0, { ...CS, spine: CS.spine.map((v, i): V => [v[0] + 0.05 * mx(0, i - 4), v[1], v[2]]) }], [2, J.FORWARD, 'out'], [4, J.FORWARD], [8, J.LOOSE], [12, CS]] as CKeys, f);
const CDIE = (f: number, lies: number): J.CentPose => between<J.CentPose>([[0, CS], [2, { ...J.BACKWARD, limp: 0, roll: 0, drawn: 0, fold: 0 }, 'out'], [4, { ...J.BACKWARD, limp: 0, roll: 0.1 * lies, drawn: 0, fold: 0 }], [8, { ...J.TOPPLES(lies), fold: 0.3 }, 'in'], [11, { ...J.curled(0, lies), fold: 0.6 }, 'in'], [13, { ...J.curled(0.12, lies), spine: J.curled(0.12, lies).spine.map((v): V => [v[0], v[1], v[2] + 0.05]) }, 'out'], [21, J.curled(0.92, lies)], [23, J.curled(0.8, lies)], [27, J.curled(1, lies)]] as CKeys, f);
const CSPAWN = (f: number): Part[] => { const p = between<J.CentPose>([[0, J.DEEP], [3, J.DEEP], [11, J.COMES, 'out'], [18, J.CLEAR], [25, J.DRAGS], [32, CS]] as CKeys, f), up = key([[0, 0], [5, 1], [17, 1], [27, 0]], f); return [...set({ ...p, loose: 1 - ease(clamp((f - 20) / 8)) }), ...(up > 0.02 ? J.stonesUp(up) : [])]; };
/** (over its head, for its little red bar: the crown of it, tiles from its foot) */
const crown = (p: J.CentPose): V => { const n = p.spine[p.spine.length - 1], l = Math.hypot(...p.look); return [0, 1, 2].map((k) => (n[k] + (p.look[k] / l) * 0.2 + (k === 2 ? 0.14 : 0)) * J.SIZE) as V; };
const centipede: Record<string, Clip> = {
  idle: { n: 64, hold: 4, loop: true, at: (f) => set(J.sways(f / 64)), hand: (f) => crown(J.sways(f / 64)) },
  walk: { n: 16, hold: 1, loop: true, at: (f) => J.centipede(J.runs(f / 16)), hand: (f) => crown(J.runs(f / 16)) },
  attack: { n: 40, hold: 2, sharp: [12, 20], at: (f) => set(CBITE(f), J.SET), hand: (f) => crown(CBITE(f)) },
  leap: { n: 40, hold: 2, sharp: [12, 24], at: (f) => set(CHOLD(f)), hand: (f) => crown(CHOLD(f)) },
  leapStay: { n: 40, hold: 2, sharp: [12, 24], at: (f) => set({ ...CHOLD(f), at: 0.5, loose: 0 }), hand: (f) => crown(CHOLD(f)) },
  climb: { n: 40, hold: 2, sharp: [10, 22], at: (f) => set(CCLIMB(f)), hand: (f) => crown(CCLIMB(f)) },
  reel: { n: 13, hold: 1, at: (f) => set(CREEL(f)), hand: (f) => crown(CREEL(f)) },
  reel2: { n: 13, hold: 1, at: (f) => set(CREEL2(f)), hand: (f) => crown(CREEL2(f)) },
  spawn: { n: 33, hold: 2, at: CSPAWN },
  die: { n: 28, hold: 2, sharp: [0, 13], at: (f) => set(CDIE(f, 1)) },
  die2: { n: 28, hold: 2, sharp: [0, 13], at: (f) => set(CDIE(f, -1)) },
};
export const CLIPS: Record<string, Record<string, Clip>> = { centipede, finback, monkey, hunter, turtle, turtle_top: BACKS, things: THINGS };
/** (from how many sides each is painted: four, but what is thrown) */
export const sidesOf = (m: string): number => (m === 'things' ? 1 : 4);
/** The four sides a beast is painted from, as the game has them (baked_figure.gd): front, back, front turned left, back turned left; how it is turned for each. */
export const YAWS = [0, -PI / 2, PI / 2, PI];
/** How high a seat's edge is in the pictures of one that sits on it. */
export const SAT_ON: Record<string, number> = Object.fromEntries(Object.values(HAS).flatMap((n) => [[`idle${n}`, SEAT], [`jeer${n}`, SEAT]]));
/** Where a place of its own (forward, left, up) is on the screen from its foot, picture dots, seen from side `v`. */
export const dots = (p: V, v: number): [number, number] => { const c = cos(YAWS[v]), n = sin(YAWS[v]), x = p[0] * c - p[1] * n, y = p[0] * n + p[1] * c; return [(x - y) * 32, (x + y) * 16 - p[2] * ZPX]; };
const sizedTo = (v: V): V => [v[0] * J.SIZE, v[1] * J.SIZE, v[2] * J.SIZE], fangs = (p: J.CentPose): V => { const n = Math.hypot(...p.look); return sizedTo(p.spine[p.spine.length - 1].map((v, i) => v + (p.look[i] / n) * 0.5) as V); };
/** THE JOINTS OF EACH BLOW, for the force card (tools/troll_way_force.ts): what strikes, and the chest, frame by frame. */
export const STRIKES: Record<string, { list: string; hit: number; from: number; to: number; ends: 'through' | 'buried'; H: number; what: string; weapon: (f: number) => V; chest: (f: number) => V }> = (() => {
  const finAt = (f: number): Fin => FIN_BLOW(f), hun = (f: number): Hun => HUN_BLOW(f), tip = (p: Hun): V => { const l = Math.hypot(...p.dir); return p.hands[1].map((v, i) => v + (p.dir[i] / l) * (LONG + 0.4 - p.grip)) as V; }, jaws = (p: { head: V; look: V }, l: number): V => { const n = Math.hypot(...p.look); return p.head.map((v, i) => v + (p.look[i] / n) * l) as V; }, tur = (f: number): Tur => poseOf.attack(f);
  return {
    finback_leap: { list: 'attack', hit: 21, from: 0, to: 37, ends: 'buried', H: 0.95, what: 'the leap out of the grass; its weapon its jaws', weapon: (f) => jaws(finAt(f), 0.44), chest: (f) => finAt(f).chest },
    monkey_throw: { list: 'attack', hit: 26, from: 14, to: 49, ends: 'through', H: 1.25, what: 'the throw; its weapon the hand that lets go', weapon: (f) => flung(f).hands[1], chest: (f) => flung(f).chest },
    hunter_stab: { list: 'attack', hit: 21, from: 0, to: 41, ends: 'buried', H: 2.1, what: "the stab; its weapon the spear's point", weapon: (f) => tip(hun(f)), chest: (f) => hun(f).chest },
    hunter_net: { list: 'cast', hit: 31, from: 0, to: 55, ends: 'through', H: 2.1, what: 'the net let go; its weapon the hand that throws', weapon: (f) => casts(f).hands[0], chest: (f) => casts(f).chest },
    turtle_beak: { list: 'attack', hit: 20, from: 0, to: 47, ends: 'buried', H: 1.95, what: 'the beak; its weapon the hook of it', weapon: (f) => { const p = tur(f), q = jaws({ head: p.neck[2], look: p.look }, 0.74); return [q[0] + p.on, q[1], q[2]]; }, chest: (f) => { const p = tur(f), q = p.neck[1]; return [q[0] + p.on, q[1], q[2]]; } },
    centipede_bite: { list: 'attack', hit: CENT_BITES, from: 0, to: 39, ends: 'buried', H: 1.6, what: 'the giant centipede comes down on him; its weapon its pincers', weapon: (f) => fangs(CBITE(f)), chest: (f) => sizedTo(CBITE(f).spine[6]) },
    centipede_hold: { list: 'leap', hit: CENT_LANDS, from: 0, to: 39, ends: 'buried', H: 1.6, what: 'the giant centipede springs on him with all its length; its weapon its pincers', weapon: (f) => fangs(CHOLD(f)), chest: (f) => sizedTo(CHOLD(f).spine[6]) },
  };
})();
