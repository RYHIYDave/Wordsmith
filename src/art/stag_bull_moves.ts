// THE HOLLOW STAG, HOW HE MOVES (art/stag_bull.ts paints him). The lists, their lengths and the pictures his blows land on are today's (art/stag_action.ts), and so is
// where the game carries him; every pose is new, the whole body in each: the haunches first, then the back, the neck, the crown last. He never stands: he paws,
// stamps, snorts. What hangs from him, and the eye in its net, are reckoned 120 times a second from how he moves.
import { CHARGE9, CHARGE9_STRIKE, CLOSE_STRIKE, GORE9_STRIKE, STOT9, charge9Carry, stareCarry } from './stag_action';
import { STAG_DIE } from './hollow_stag';
import { BULL, BULL_CANVAS, EARTHY, HANGS, LEFT, RIGHT, ROOT, STAND, VAPOUR, bullBones, cat, clamp, hangs, mixn, paintBull, sm } from './stag_bull';
import type { Bones, Bull, BullDrawn } from './stag_bull';
import { Solid7, along, paint7 } from './anew_solid';
import { hash } from './kit';
import { TILE3 } from './new_mobs3';
import type { PaintView } from './skin';
import { stage } from './skin';
import { viewOf } from './hollow_stag';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const T = TILE3, FR = 1 / 30;
/** His lists, in the game's order: how many pictures, how many a second. */
export const SB_LISTS = ['idle', 'walk', 'attack', 'die', 'reel', 'charge', 'bellow', 'close', 'stare'] as const;
export type SbList = (typeof SB_LISTS)[number];
export const SB_MOVES: Record<SbList, { n: number; fps: number }> = {
  idle: { n: 36, fps: 15 }, walk: { n: 36, fps: 30 }, attack: { n: 61, fps: 30 }, die: { n: 97, fps: 30 }, reel: { n: 19, fps: 30 }, charge: { n: 85, fps: 30 }, bellow: { n: 79, fps: 30 }, close: { n: 91, fps: 30 }, stare: { n: 55, fps: 30 },
};
/** Where a move is slow, two to four of its numbers show one picture: [from, to, how many]. (What is quick, his blows and his landings, is painted for itself.) */
const SLOW: Partial<Record<SbList, readonly (readonly [number, number, number])[]>> = {
  idle: [[14, 36, 2]], walk: [[4, 16, 2], [22, 34, 2]], attack: [[2, 24, 2], [30, 48, 2], [48, 61, 4]], charge: [[2, 28, 3], [50, 68, 2], [68, 85, 4]], bellow: [[0, 20, 2], [26, 32, 2], [32, 79, 4]], close: [[0, 26, 3], [26, 38, 3], [46, 52, 2], [52, 91, 4]], stare: [[6, 14, 2], [14, 27, 3], [27, 37, 2], [37, 55, 4]], die: [[0, 40, 2], [40, 70, 4], [70, 84, 2]], reel: [[5, 19, 2]],
};
/** Which picture number `i` of a list shows. (His second stride in the charge is his first again.) */
export const shownAs = (l: SbList, i0: number): number => { const i = l === 'die' ? Math.min(i0, 84) : l === 'charge' && i0 > 40 && i0 < 46 ? i0 - 6 : i0; for (const [a, b, n] of SLOW[l] ?? []) if (i >= a && i < b) return i - ((i - a) % n); return i; };

// --- KEYS: a whole pose at a moment, and how he goes to it (s: gently; i: gathering speed; o: checked; l: straight) ---
type Ease = 's' | 'l' | 'i' | 'o';
type Key = readonly [number, Partial<Bull>, Ease?];
const EASE = { s: sm, l: (v: number) => clamp(v), i: (v: number) => clamp(v) ** 2.2, o: (v: number) => 1 - (1 - clamp(v)) ** 2.4 };
const full = (k: Partial<Bull>): Bull => ({ ...STAND, spread: 0, white: 0, steam: 0, ...k, torn: undefined });
const v3 = (a: V3, b: V3, k: number): V3 => lerp3(a, b, k);
export function mixBull(a: Bull, b: Bull, k: number): Bull {
  const m = (f: 'x' | 'z' | 'pitch' | 'yaw' | 'roll' | 'bend' | 'twist' | 'reach' | 'jaw' | 'lid' | 'glow'): number => mixn(a[f], b[f], k);
  return {
    x: m('x'), z: m('z'), pitch: m('pitch'), yaw: m('yaw'), roll: m('roll'), bend: m('bend'), twist: m('twist'), reach: m('reach'), jaw: m('jaw'), lid: m('lid'), glow: m('glow'), neck: [mixn(a.neck[0], b.neck[0], k), mixn(a.neck[1], b.neck[1], k)], head: v3(a.head, b.head, k),
    // (a hoof that goes from one spot to another is lifted there)
    feet: a.feet.map((f, i) => { const g = b.feet[i], far = Math.hypot(g[0] - f[0], g[1] - f[1]), p = v3(f, g, k); return far > 3 && f[2] < 3 && g[2] < 3 && k > 0 && k < 1 ? [p[0], p[1], p[2] + 4 * k * (1 - k) * Math.min(15, far * 0.45)] : p; }),
    fold: a.fold.map((f, i) => { const far = Math.hypot(b.feet[i][0] - a.feet[i][0], b.feet[i][1] - a.feet[i][1]), low = a.feet[i][2] < 3 && b.feet[i][2] < 3; return mixn(f, b.fold[i], k) + (far > 3 && low ? 4 * k * (1 - k) * 26 : 0); }),
    swing: [0, 0, 0], wind: [0, 0, 0], spread: mixn(a.spread ?? 0, b.spread ?? 0, k), white: mixn(a.white ?? 0, b.white ?? 0, k), steam: 0,
  };
}
function keyed(keys: readonly Key[], t: number): Bull {
  let i = 1;
  while (i < keys.length - 1 && t > keys[i][0]) i++;
  const [t0, a] = keys[i - 1], [t1, b, e] = keys[i];
  return mixBull(full(a), full(b), EASE[e ?? 's']((t - t0) / (t1 - t0)));
}
/** HE STANDS ON HIS HIND LEGS: his hips are held where they are (`hx`, `hz`), whatever his body does about them. */
const onHaunches = (k: Partial<Bull>, hx: number, hz: number): Partial<Bull> => { const P = full({ ...k, x: 0, z: 0 }), h = bullBones(P).W([-58, 0, 60]); return { ...k, x: hx - h[0], z: hz - h[2] }; };

const [g0, g1] = GORE9_STRIKE, [c0, c1] = CHARGE9_STRIKE, [w0, w1] = CLOSE_STRIKE, E = CHARGE9.crash;
const F0 = STAND.feet, feet = (rf: V3 | 0, lf: V3 | 0, rh: V3 | 0 = 0, lh: V3 | 0 = 0): V3[] => [rf || F0[0], lf || F0[1], rh || F0[2], lh || F0[3]];
const bare = (P: Bull): Partial<Bull> => { const { torn: _t, steam: _s, swing: _w, wind: _i, ...q } = P; return q; };

// NEVER A STAND: he rakes the ground twice, shifts his weight and stamps, throws his crown up, snorts into the dirt and shakes himself
const IDLE: Key[] = [
  [0, {}], [0.2, { x: -5, z: -4, pitch: 6, bend: 8, twist: -5, roll: -3, neck: [8, -8], head: [-6, 2, -8], feet: feet([40, -17, 13], 0), fold: [20, 0, 0, 0] }], [0.34, { x: -4, z: -6, pitch: 8, bend: 11, twist: -8, roll: -4, neck: [12, -10], head: [-8, 6, -10], feet: feet([4, -16, 2], 0), fold: [46, 0, 0, 0] }, 'i'],
  [0.5, { x: -5, z: -4, pitch: 6, bend: 8, twist: -5, roll: -3, neck: [10, -6], head: [-4, 2, -6], feet: feet([42, -17, 13], 0), fold: [20, 0, 0, 0] }], [0.64, { x: -3, z: -7, pitch: 9, bend: 12, twist: -8, roll: -5, neck: [14, -12], head: [-10, 8, -12], feet: feet([2, -16, 2], 0), fold: [50, 0, 0, 0] }, 'i'],
  [0.9, { x: 0, z: 2, pitch: -5, bend: -6, twist: 8, roll: 4, neck: [-14, 18], head: [14, -14, 18], jaw: 0.4, feet: feet(0, [18, 16, 14]), fold: [0, 40, 0, 0] }], [1.0, { x: 1, z: -5, pitch: 6, bend: 9, twist: 5, roll: 3, neck: [2, 12], head: [10, -2, 10], jaw: 0.2 }, 'i'],
  [1.3, { x: -6, z: 1, pitch: -6, bend: -9, twist: -8, neck: [-20, -20], head: [-12, -10, -18], jaw: 0.3, feet: feet(0, 0, [-62, -12, 9]), fold: [0, 0, 24, 0] }], [1.44, { x: -5, z: -3, pitch: 1, bend: 2, twist: -8, neck: [-12, -16], head: [-10, -4, -12] }, 'i'],
  [1.84, { x: 3, z: -7, pitch: 9, bend: 13, neck: [17, 4], head: [0, 12, 4], jaw: 0.35, lid: 0.45 }, 'i'], [2.04, { x: 1, z: -4, pitch: 6, bend: 8, twist: 7, roll: 4, neck: [6, 14], head: [16, 0, 22], lid: 0.9 }], [2.2, { x: 0, z: -2, pitch: 4, bend: 5, twist: -5, roll: -3, neck: [3, -8], head: [-14, 0, -16], lid: 0.3 }], [2.4, {}],
];
// HIS WAY: he does not walk, he throws himself. The forefeet take the ground and give; the roots behind swing under, grip, and tear out of it
const BOUND: Key[] = [
  [0, { x: -1, z: -13, pitch: 6, bend: 19, twist: 5, neck: [-2, 6], head: [4, 6, 8], feet: [[15, -15, 0], [4, 15, 0], [-37, -13, 0], [-46, 12, 0]], fold: [0, 0, 0, 0], lid: 0.3 }],
  [0.108, { x: 5, z: -4, pitch: -7, bend: -4, twist: 2, neck: [-14, 2], head: [0, -2, 0], feet: [[14, -15, 15], [2, 15, 12], [-51, -13, 0], [-60, 12, 0]], fold: [56, 60, 10, 14], lid: 0.2 }, 'l'],
  [0.3, { x: 8, z: 22, pitch: -13, bend: -19, twist: -4, roll: 3, neck: [-16, -6], reach: 1.12, head: [-4, 10, -6], feet: [[52, -15, 44], [38, 15, 38], [-108, -13, 28], [-98, 12, 20]], fold: [50, 64, 44, 50], lid: 0.1 }, 'o'],
  [0.58, { x: 4, z: 26, pitch: 1, bend: -10, twist: -4, roll: 2, neck: [-10, -4], reach: 1.06, head: [0, 10, -4], feet: [[56, -15, 30], [46, 15, 34], [-92, -13, 36], [-84, 12, 42]], fold: [16, 30, 52, 60], lid: 0.15 }],
  [0.892, { x: 0, z: 1, pitch: 10, bend: 9, twist: 2, neck: [-6, 4], head: [2, 2, 4], feet: [[29, -15, 0], [18, 15, 0], [-46, -13, 22], [-54, 12, 26]], fold: [0, 0, 40, 44], lid: 0.25 }, 'i'],
  [1, { x: -1, z: -13, pitch: 6, bend: 19, twist: 5, neck: [-2, 6], head: [4, 6, 8], feet: [[15, -15, 0], [4, 15, 0], [-37, -13, 0], [-46, 12, 0]], lid: 0.3 }, 'l'],
];
const mirrored = (P: Bull): Bull => { const m = (v: V3): V3 => [v[0], -v[1], v[2]], [a, b, c, d] = P.feet; return { ...P, yaw: -P.yaw, roll: -P.roll, twist: -P.twist, neck: [P.neck[0], -P.neck[1]], head: [-P.head[0], P.head[1], -P.head[2]], feet: [b, a, d, c].map(m), fold: [P.fold[1], P.fold[0], P.fold[3], P.fold[2]] }; };

// THE GORE: down on his haunches, the crown laid back along the ground past his own shoulder; the haunches throw him, and it comes up through whoever is there; his
// forefeet leave the earth, his whole back whips over; then all of him falls back on them
const WOUND: Partial<Bull> = { ...bare(BULL.wound), spread: -0.15 };
const GORE: Key[] = [
  [0, {}], [0.17, { x: -8, z: 3, pitch: -6, bend: -6, twist: 9, neck: [-15, 18], head: [14, -10, 14], feet: feet([34, -17, 16], 0), fold: [40, 0, 0, 0], jaw: 0.3 }],
  [0.4, { ...WOUND, x: -12, z: -9, bend: 14, twist: -17, neck: [16, -26], head: [-12, 22, -20], feet: feet([10, -18, 0], [20, 16, 0], [-58, -13, 0], [-78, 13, 0]), fold: [16, 0, 0, 0] }, 'i'], [0.52, WOUND, 'o'], [g0, { ...WOUND, x: -22, z: -17, pitch: 9, bend: 22, twist: -29, neck: [24, -39], head: [-18, 32, -30], lid: 0.45 }],
  [g0 + FR, { ...WOUND, x: 0, z: -11, pitch: 1, bend: 8, twist: -6, roll: -3, neck: [14, -12], reach: 1.1, head: [-2, 18, -10], lid: 0.1, jaw: 0.4, feet: feet([34, -20, 3], [24, 17, 5], [-60, -14, 0], [-77, 13, 0]) }, 'l'],
  [g1, { x: 13, z: -3, pitch: -11, bend: -8, twist: 14, roll: 4, neck: [-4, 12], reach: 1.2, head: [12, 2, 10], feet: feet([48, -18, 15], [36, 18, 20], [-63, -13, 0], [-78, 13, 0]), fold: [44, 58, 6, 10], jaw: 0.6, lid: 0, glow: 2 }, 'l'],
  [g1 + 0.1, { ...bare(BULL.gore) }, 'o'], [g1 + 0.24, onHaunches({ ...bare(BULL.gore), pitch: -33, bend: -23, twist: 28, neck: [-38, 30], head: [30, -28, 32], feet: feet([48, -18, 48], [40, 19, 62], [-66, -13, 0], [-79, 13, 0]), fold: [74, 84, 10, 16] }, -45, 66), 'o'],
  [1.36, { x: 6, z: -13, pitch: 10, bend: 20, twist: -8, neck: [10, -12], head: [-10, 8, -10], jaw: 0.3, feet: feet([38, -17, 0], [26, 16, 0], [-64, -13, 0], [-77, 13, 0]) }, 'i'], [1.56, { x: 0, z: -2, pitch: 0, bend: 2, twist: 9, neck: [-9, 14], head: [16, -5, 20], feet: feet([38, -17, 0], [26, 16, 0], [-64, -13, 0], [-77, 13, 0]) }],
  [1.8, { x: -4, z: -4, pitch: 6, bend: 8, twist: -5, neck: [8, -8], head: [-8, 4, -8], feet: feet([26, -16, 12], 0), fold: [44, 0, 0, 0] }], [2, {}],
];
// THE CHARGE: he rakes, drops, and becomes the longest thing in the wood; he runs under his own horns; and where he is stopped, he is stopped at the head: all
// that is behind it comes over the top of him
const LOW: Partial<Bull> = { x: -18, z: -17, pitch: 10, bend: 22, neck: [12, 0], head: [0, 40, 0], feet: feet([26, -17, 0], [16, 16, 0], [-56, -14, 0], [-74, 13, 0]), lid: 0.4, glow: 1.9, spread: -0.15 };
const FAR: Partial<Bull> = { ...bare(BULL.charge) };
const UNDER: Partial<Bull> = { x: 0, z: -19, pitch: 7, bend: 15, neck: [-4, 0], reach: 1.32, head: [0, 58, 0], feet: [[-6, -14, 8], [18, 14, 0], [-20, -14, 0], [-36, 12, 5]], fold: [66, 20, 8, 20], jaw: 0.3, lid: 0.12, glow: 2 };
const CHARGE: Key[] = [
  [0, {}], [0.2, { x: -6, z: -4, pitch: 5, bend: 8, twist: -6, neck: [6, -8], head: [-6, 14, -6], feet: feet([42, -17, 13], 0), fold: [20, 0, 0, 0] }], [0.36, { x: -7, z: -8, pitch: 8, bend: 13, twist: -8, neck: [10, -10], head: [-8, 26, -8], feet: feet([2, -16, 2], 0), fold: [50, 0, 0, 0] }, 'i'],
  [0.46, { x: -8, z: -8, pitch: 7, bend: 12, twist: 4, neck: [10, 6], head: [4, 26, 6], feet: feet(0, [30, 16, 12]), fold: [0, 22, 0, 0] }], [0.62, { x: -10, z: -11, pitch: 9, bend: 15, twist: 8, neck: [12, 8], head: [6, 34, 8], feet: feet(0, [-8, 15, 2]), fold: [0, 50, 0, 0] }, 'i'],
  [0.76, LOW, 'o'], [c0, { ...LOW, x: -24, z: -20, bend: 26, neck: [15, 0], head: [0, 46, 0], lid: 0.55 }], [c0 + FR, { ...FAR, x: 8, z: -8, reach: 1.25, feet: [[34, -14, 16], [20, 14, 18], [-78, -13, 0], [-90, 12, 0]], fold: [50, 60, 20, 24] }, 'l'], [c1, { ...FAR, x: 14, z: -5, pitch: -3, bend: -13 }, 'l'], [E, FAR],
];
const CRASH: Key[] = [
  [E, { x: 22, z: -9, pitch: 9, bend: 20, neck: [10, 0], reach: 0.95, head: [0, 52, 6], feet: [[52, -17, 0], [42, 16, 0], [-66, -13, 14], [-74, 12, 20]], fold: [0, 0, 26, 34], jaw: 0.5, lid: 1, glow: 1.2 }],
  // (his haunches go up over his head)
  [E + 0.13, { x: 26, z: 9, pitch: 28, bend: 27, roll: 6, twist: 9, neck: [-4, 8], reach: 0.86, head: [4, 42, 14], feet: [[52, -17, 0], [42, 16, 0], [-66, -13, 64], [-80, 12, 78]], fold: [0, 0, 52, 66], jaw: 0.6, lid: 0.7 }, 'o'],
  [E + 0.33, { x: 8, z: -15, pitch: -4, bend: 6, twist: -10, roll: -5, neck: [16, -10], reach: 1.05, head: [-10, 40, -14], feet: [[52, -17, 0], [42, 16, 0], [-58, -14, 0], [-70, 13, 0]], jaw: 0.2, lid: 0.3 }, 'i'],
  // (and he wrenches his crown out of it)
  [E + 0.55, { x: -8, z: -7, pitch: -14, bend: -14, twist: 20, roll: 7, neck: [-20, 26], head: [22, 0, 28], feet: [[40, -17, 7], [36, 16, 0], [-62, -14, 0], [-74, 13, 0]], fold: [30, 0, 0, 0], jaw: 0.7, lid: 0, glow: 1.8 }, 'o'],
  [E + 0.74, { x: -6, z: -3, pitch: 4, bend: 8, twist: -16, roll: -6, neck: [2, -22], head: [-24, 6, -28], lid: 0.5 }], [E + 0.92, { x: -2, z: -2, pitch: 2, bend: 2, twist: 9, neck: [-3, 14], head: [16, -2, 18] }], [2.68, {}],
];
// THE BELLOW: he draws the whole wood's air in, his ribs shut on the eye; then he stamps himself into the ground, his crown thrown back along his spine, his ribs
// spread like two hands, the eye turned up white
const OUTCRY: Partial<Bull> = { x: 4, z: 4, pitch: -17, bend: -17, neck: [-44, 0], reach: 1.12, head: [0, -32, 0], feet: [[36, -21, 0], [28, 21, 0], [-56, -15, 0], [-72, 14, 0]], jaw: 1.15, lid: 0, glow: 2.2, spread: 1, white: 1 };
const BELLOW: Key[] = [
  [0, {}], [0.2, { x: -7, z: -5, pitch: 7, bend: 11, twist: -8, neck: [12, -12], head: [-10, 8, -14], spread: 0.1 }], [0.5, { x: -17, z: -16, pitch: 11, bend: 24, neck: [26, 0], head: [0, 26, 0], spread: -0.4, lid: 0.75, glow: 0.8, feet: feet([34, -19, 0], [22, 19, 0], [-58, -14, 0], [-74, 13, 0]) }],
  [0.62, { x: -17, z: -17, pitch: 11, bend: 25, neck: [27, 0], head: [0, 28, 0], spread: -0.45, lid: 0.85, glow: 0.7, feet: feet([34, -19, 0], [22, 19, 0], [-58, -14, 0], [-74, 13, 0]) }],
  [0.75, onHaunches({ ...OUTCRY, pitch: -27, bend: -21, neck: [-36, 0], jaw: 0.9, spread: 0.7, white: 0.4, feet: [[42, -20, 34], [36, 21, 42], [-56, -15, 0], [-72, 14, 0]], fold: [58, 66, 0, 0] }, -50, 60), 'i'],
  [0.92, { ...OUTCRY, z: -6, pitch: -10, bend: -10 }, 'i'], [1.06, OUTCRY, 'o'], [1.3, { ...OUTCRY, x: 6, neck: [-47, 15], head: [6, -30, 10], twist: 8, roll: 3 }], [1.56, { ...OUTCRY, x: 5, neck: [-46, -15], head: [-6, -30, -10], twist: -8, roll: -3 }], [1.76, { ...OUTCRY, jaw: 0.9 }],
  [2.02, { x: 0, z: -12, pitch: 9, bend: 18, neck: [22, 6], head: [4, 14, 10], jaw: 0.6, spread: -0.15, lid: 0.5, feet: feet([36, -21, 0], [28, 21, 0], [-56, -15, 0], [-72, 14, 0]) }, 'i'], [2.24, { x: -2, z: -4, pitch: 3, bend: 4, twist: 10, neck: [2, 16], head: [16, 0, 20], spread: 0.25, jaw: 0.4, feet: feet([36, -21, 0], [28, 21, 0], [-60, -14, 0], [-74, 13, 0]) }], [2.6, {}],
];
// THE WOOD CLOSES IN: up on the roots behind him, taller than the trees; and down with everything he is, his crown driven into the ground; there he pulls the wood
// in; then he tears it out again
const TALL = (p: number, o: Partial<Bull> = {}): Partial<Bull> => onHaunches({ pitch: p, bend: -18, neck: [-2, 0], head: [0, 0, 0], jaw: 0.8, spread: 0.5, lid: 0, glow: 2.2, feet: [[20, -18, 92], [28, 18, 108], [-58, -15, 0], [-70, 15, 0]], fold: [70, 84, 0, 0], ...o }, -50, 66);
const DRIVEN: Partial<Bull> = { x: 14, z: -23, pitch: 17, bend: 26, neck: [30, 0], reach: 1.06, head: [0, 46, 0], jaw: 0.4, lid: 0.2, glow: 2, spread: -0.2, feet: [[48, -20, 0], [40, 20, 0], [-62, -15, 0], [-74, 15, 0]] };
/** (his crown stays where it was driven in, whatever the rest of him does behind it) */
const held = (k: Partial<Bull>): Partial<Bull> => { const at = (q: Partial<Bull>): V3 => { const H = bullBones(full(q)).H; return lerp3(H.q(LEFT[0].p[5]), H.q(RIGHT[0].p[5]), 0.5); }, a = at(DRIVEN), b = at({ ...k, x: 0, z: 0 }); return { ...k, x: a[0] - b[0], z: a[2] - b[2] }; };
const CLOSE: Key[] = [
  [0, {}], [0.36, { x: -19, z: -19, pitch: 12, bend: 25, neck: [22, -8], head: [-6, 22, -10], lid: 0.6, glow: 0.9, spread: -0.3, feet: feet([28, -18, 0], [18, 17, 0], [-56, -14, 0], [-72, 14, 0]) }],
  [0.6, TALL(-36, { neck: [-14, 0], head: [0, -10, 0], feet: [[26, -18, 70], [34, 18, 58], [-58, -15, 0], [-70, 15, 0]] }), 'i'], [0.78, TALL(-50), 'o'], [0.98, TALL(-52, { neck: [0, 9], head: [8, 4, 12], twist: 8, feet: [[34, -18, 116], [18, 18, 92], [-58, -15, 0], [-70, 15, 0]] })], [1.18, TALL(-54, { neck: [-4, -9], head: [-8, 0, -12], twist: -8, feet: [[14, -18, 96], [34, 18, 122], [-58, -15, 0], [-70, 15, 0]] })], [w0, TALL(-56, { bend: -24, neck: [-14, 0], head: [0, -10, 0], jaw: 1.1 })],
  [w0 + FR, onHaunches({ pitch: -18, bend: 2, neck: [6, 0], reach: 1.2, head: [0, 22, 0], jaw: 0.8, spread: 0.4, lid: 0, glow: 2.2, feet: [[52, -19, 36], [44, 19, 42], [-60, -15, 0], [-72, 15, 0]], fold: [40, 50, 10, 10] }, -46, 62), 'l'],
  [w1, DRIVEN, 'l'], [w1 + 0.14, held({ ...DRIVEN, pitch: 23, bend: 28, lid: 0.3, spread: -0.3, feet: [[48, -20, 0], [40, 20, 0], [-64, -15, 22], [-78, 15, 28]], fold: [0, 0, 34, 42] }), 'o'],
  [w1 + 0.3, held({ ...DRIVEN, pitch: 13, lid: 0.4, glow: 1.6, feet: [[48, -20, 0], [40, 20, 0], [-60, -15, 0], [-72, 15, 0]] }), 'i'],
  [w1 + 0.55, { x: -8, z: -24, pitch: 8, bend: 27, roll: -5, twist: -12, neck: [30, -8], reach: 1.1, head: [-6, 45, -10], lid: 0.2, glow: 1.8, spread: 0.2, feet: [[48, -20, 0], [40, 20, 0], [-60, -15, 0], [-72, 15, 0]] }], [w1 + 0.8, { x: -14, z: -23, pitch: 6, bend: 27, roll: 5, twist: 12, neck: [30, 8], reach: 1.12, head: [6, 44, 10], lid: 0.1, glow: 2, spread: 0.3, jaw: 0.5, feet: [[48, -20, 0], [40, 20, 0], [-60, -15, 0], [-72, 15, 0]] }],
  [w1 + 0.98, { x: -8, z: 0, pitch: -14, bend: -16, twist: 18, roll: 6, neck: [-24, 22], head: [22, -14, 26], jaw: 0.7, lid: 0, feet: [[44, -19, 16], [40, 20, 0], [-60, -15, 0], [-72, 15, 0]], fold: [40, 0, 0, 0] }, 'o'], [w1 + 1.2, { x: 0, z: -4, pitch: 5, bend: 8, twist: -12, neck: [6, -14], head: [-14, 4, -18], feet: feet([34, -17, 0], [28, 17, 0], [-60, -14, 0], [-72, 13, 0]) }], [3, {}],
];
// THE STARE: he lands heavy and his body runs on over his hoofs; then all of him is one thing that looks at you; he comes down behind his crown, stamps, snorts
const STARE: Key[] = [
  [0, { x: 0, z: 2, pitch: 12, bend: 8, neck: [-8, 0], head: [0, 0, 0], feet: [[50, -17, 0], [40, 17, 0], [-44, -14, 16], [-54, 13, 20]], fold: [0, 0, 34, 40], lid: 0.2 }], [0.1, { x: 12, z: -20, pitch: 15, bend: 25, neck: [6, 0], head: [0, 16, 0], feet: [[50, -17, 0], [40, 17, 0], [-44, -15, 0], [-56, 14, 0]], lid: 0.5, spread: 0.3 }, 'o'],
  [0.3, { x: -4, z: 5, pitch: -9, bend: -15, twist: 9, neck: [-24, 16], head: [12, -8, 16], jaw: 0.3, feet: feet([44, -17, 0], [34, 17, 0], [-52, -14, 0], [-64, 13, 0]), lid: 0, glow: 2 }], [0.48, { x: -6, z: 0, pitch: -3, bend: -6, twist: 14, neck: [-10, 22], head: [16, 0, 24], feet: feet([40, -17, 0], [28, 16, 0], [-58, -13, 0], [-70, 13, 0]), lid: 0, glow: 2.2, spread: 0.35 }],
  [0.9, { x: -12, z: -13, pitch: 8, bend: 18, twist: 10, neck: [16, 12], head: [8, 22, 20], feet: feet([36, -17, 14], 0, [-58, -13, 0], 0), fold: [34, 0, 0, 0], lid: 0, glow: 2.2, spread: 0.45 }], [0.95, { x: -11, z: -15, pitch: 10, bend: 20, twist: 8, neck: [16, 10], head: [6, 22, 16], feet: feet([36, -17, 0], 0, [-58, -13, 0], 0), lid: 0, glow: 2.2, spread: 0.45 }, 'l'],
  [1.01, { x: -12, z: -13, pitch: 8, bend: 18, twist: 10, neck: [16, 8], head: [6, 24, 14], feet: feet([36, -17, 12], 0, [-58, -13, 0], 0), fold: [34, 0, 0, 0], lid: 0, glow: 2.2, spread: 0.45 }, 'l'], [1.05, { x: -11, z: -15, pitch: 10, bend: 20, twist: 8, neck: [17, 6], head: [4, 24, 10], feet: feet([36, -17, 0], 0, [-58, -13, 0], 0), lid: 0, glow: 2.2, spread: 0.45 }, 'l'],
  [1.11, { x: -13, z: -13, pitch: 7, bend: 18, twist: 10, neck: [16, 6], head: [4, 24, 10], feet: feet([36, -17, 16], 0, [-58, -13, 0], 0), fold: [40, 0, 0, 0], lid: 0, glow: 2.2, spread: 0.45 }, 'l'], [1.16, { x: -9, z: -17, pitch: 12, bend: 22, twist: 6, neck: [20, 4], head: [2, 26, 6], feet: feet([36, -17, 0], 0, [-58, -13, 0], 0), lid: 0.1, glow: 2.2, spread: 0.3 }, 'l'],
  [1.26, { x: 2, z: -10, pitch: 6, bend: 8, neck: [8, 0], reach: 1.15, head: [0, 18, 0], feet: feet([36, -17, 0], 0, [-58, -13, 0], 0), jaw: 0.5, lid: 0.35, glow: 1.8 }, 'o'], [1.5, { x: -5, z: -3, pitch: 1, bend: 2, twist: -9, neck: [-6, -14], head: [-14, -4, -18], lid: 0.2 }], [1.8, {}],
];
const REEL: Key[] = [[0, {}], [0.05, { x: -2, z: -2, twist: 4 }, 'l'], [0.15, { x: -12, z: 3, pitch: -10, bend: -16, twist: 18, roll: 8, neck: [-18, 24], head: [20, -10, 26], jaw: 0.6, lid: 0.7, feet: feet([28, -16, 14], 0, 0, [-84, 14, 0]), fold: [36, 0, 0, 0] }, 'o'], [0.33, { x: -9, z: -9, pitch: 7, bend: 14, twist: -10, roll: -4, neck: [10, -14], head: [-14, 8, -16], lid: 0.3, feet: feet(0, 0, 0, [-84, 14, 0]) }], [0.6, {}]];
const KEYS: Partial<Record<SbList, readonly Key[]>> = { idle: IDLE, attack: GORE, bellow: BELLOW, close: CLOSE, stare: STARE, reel: REEL };

// --- HIS END: the roots take his legs one by one, he tears one of them out and is taken again; they haul his crown into the ground; the ribs go last, and the eye looks out of them till they shut ---
/** When each leg is taken (right fore, left fore, right hind, left hind), and what follows. */
export const FALL = { legs: [0.62, 0.2, 0.36, 0.84] as const, back: 1.0, crown: 1.2, held: 1.85, down: 1.95, last: 2.3, under: 2.76, shut: [2.4, 2.54] as const };
const SUNK = 30;
function fallPose(t0: number): Bull {
  const t = Math.min(t0, STAG_DIE.still + 0.04);
  const took = FALL.legs.map((a) => { const s = t - a - 0.06; return s <= 0 ? 0 : 1 - Math.exp(-s * 5.5) * Math.cos(s * 10); });
  // (his right forefoot is out again once, and goes under for good)
  const free = sm((t - 0.86) / 0.12) * (1 - sm((t - 1.12) / 0.1));
  const low = sm((t - FALL.down) / (FALL.last - FALL.down));
  const sunk = took.map((k, i) => SUNK * clamp(k, 0, 1.15) * (i ? 1 : 1 - 1.5 * free)), deep = 24 * sm((t - FALL.down) / (FALL.last - FALL.down)) + 104 * clamp((t - FALL.shut[1]) / (FALL.under - FALL.shut[1])) ** 1.6;
  const F = F0.map((f, i): V3 => [f[0] + (i ? 0 : 14 * free), f[1], -sunk[i] - deep]), [rf, lf, rh, lh] = sunk, front = (Math.max(0, rf) + lf) / 2, hind = (rh + lh) / 2;
  const cry = sm((t - 0.1) / 0.16) * (1 - sm((t - 1.1) / 0.3)), drag = sm((t - FALL.crown) / (FALL.held - FALL.crown)), thrash = Math.sin(t * 9.5) * sm((t - 0.2) / 0.2) * (1 - sm((t - 1.35) / 0.4)), strain = t > 0.2 && t < 2.4 ? Math.sin(t * 53) * 0.6 : 0, shut = sm((t - FALL.shut[0]) / (FALL.shut[1] - FALL.shut[0]));
  const heave = Math.sin(clamp((t - 0.84) / 0.36) * Math.PI);
  return full({
    x: 3 * Math.sin(t * 7) * cry - 8 * heave, z: -(front + hind) / 2 - deep + strain + 8 * heave, pitch: Math.atan2(front - hind, 80) * 57.3 + 3 - 14 * heave + 5 * drag + 9 * low, roll: Math.atan2((rf + rh) / 2 - (lf + lh) / 2, 28) * 57.3 * 0.42, yaw: 6 * thrash, bend: -16 * cry * (1 - drag) - 8 * heave + 14 * drag, twist: 20 * thrash,
    neck: [-26 * cry - 8 * heave + 34 * drag + 14 * low, 24 * thrash + 8 * drag], reach: 1 + 0.12 * cry, head: [16 * thrash, -22 * cry + 34 * drag + 44 * low, 22 * thrash + 16 * drag], feet: F, fold: took.map((k, i) => (i < 2 ? 34 : 16) * clamp(k) + (i ? 0 : 30 * free)),
    lid: shut, glow: 1.6 + 0.6 * sm((t - 1.6) / 0.5) - 2.2 * shut, jaw: 1.0 * cry + 0.3 * drag, spread: 0.5 * cry + 0.35 * drag - 0.9 * shut,
  });
}
const crashed = (t: number): number => (t < E ? t : t < E + CHARGE9.freeze ? E : t - CHARGE9.freeze);
const wrap = (l: SbList, t: number): number => (l === 'idle' ? ((t % 2.4) + 2.4) % 2.4 : l === 'walk' ? ((t % 1.2) + 1.2) % 1.2 : Math.max(0, Math.min(t, (SB_MOVES[l].n - 1) / 30)));
/** THE POSE, all of him at once. */
function posed(l: SbList, t0: number): Bull {
  const t = wrap(l, t0);
  if (l === 'die') return fallPose(t);
  if (l === 'walk') { const p = t / STOT9.bound + 1e-9, P = keyed(BOUND, p % 1); return p >= 1 ? mirrored(P) : P; }
  if (l === 'charge') {
    const q = crashed(t);
    if (q >= E) return keyed(CRASH, q);
    if (q <= c1) return keyed(CHARGE, q);
    // (two strides, and all of the third that he has room for)
    const k = 0.5 - 0.5 * Math.cos(((q - c1) / 0.2) * Math.PI * 2);
    return mixBull(full({ ...FAR, x: 14, z: -5 - 8 * clamp((q - c1) / 0.1), pitch: -3, bend: -13 }), full(UNDER), k);
  }
  const P = keyed(KEYS[l]!, t);
  if (l === 'stare') { const c = stareCarry(t) * T; return { ...P, feet: P.feet.map((f) => [f[0] - (t < 0.3 ? c * 0 : 0), f[1], f[2]]) }; }
  // (a voice that shakes all of him; a wood held in his crown)
  if (l === 'bellow' && t > 0.92 && t < 1.8) return { ...P, z: P.z + 0.8 * Math.sin(t * 70), neck: [P.neck[0] + 1.6 * Math.sin(t * 61), P.neck[1]], jaw: P.jaw + 0.12 * Math.sin(t * 47) };
  if (l === 'close' && t > w1 + 0.4 && t < w1 + 0.85) return { ...P, x: P.x + 1.2 * Math.sin(t * 66), roll: P.roll + 1.6 * Math.sin(t * 58) };
  if (l === 'attack' && t > 0.6 && t < g0) return { ...P, x: P.x + 0.9 * Math.sin(t * 74), roll: P.roll + 1.1 * Math.sin(t * 61) };
  return P;
}
/** HIS POSE at `t` seconds of a list: his haunches and back a moment before his neck, his neck before his crown. (Where a blow lands all of him is there.) */
export function poseAt(l: SbList, t: number): Bull {
  const P = posed(l, t);
  if (l === 'die' || l === 'walk') return P;
  const S = l === 'attack' ? GORE9_STRIKE : l === 'charge' ? CHARGE9_STRIKE : l === 'close' ? CLOSE_STRIKE : null, loop = l === 'idle';
  if (S && t > S[0] - 0.03 && t < S[1] + 0.04) return P;
  const late = (s: number): Bull => posed(l, loop ? t - s : Math.max(S && t > S[1] ? S[1] : l === 'charge' && t > E ? E : 0, t - s)), N = late(0.02), H = late(0.045);
  return { ...P, neck: N.neck, reach: N.reach, head: H.head, jaw: H.jaw };
}
/** How far the game has carried him, dots. */
export const carried = (l: SbList, t: number): number => T * (l === 'walk' ? STOT9.pace * t : l === 'charge' ? charge9Carry(crashed(t)) : l === 'stare' ? stareCarry(t) : 0);

// --- WHAT HANGS FROM HIM AND THE EYE IN ITS NET: weights on threads, stepped 120 times a second; how far each is flung from hanging straight ---
interface Loose { hang: V3[]; swing: V3 }
const G = 420, DT = 1 / 120;
export function runLoose(at: (t: number) => Bones, carry: (t: number) => number, from: number, times: readonly number[]): Loose[] {
  const on = (t: number): { h: V3[]; long: number[]; e: V3 } => { const B = at(t), c: V3 = [carry(t), 0, 0], H = hangs(B); return { h: H.map((q) => add(q.at, c)), long: H.map((q) => q.long * 0.8), e: add(B.W([-31, 0, 70]), c) }; };
  let A = on(from), t = from, q = 0;
  const p = A.h.map((r, i): V3 => [r[0], r[1], r[2] - A.long[i]]), was = p.map((v) => v), out: Loose[] = [], order = times.map((x, i) => [x, i] as const).sort((a, b) => a[0] - b[0]);
  let e: V3 = [0, 0, 0], ev: V3 = [0, 0, 0], e1 = A.e, e2 = A.e;
  const keep = (): void => { while (q < order.length && order[q][0] <= t + 1e-6) { const L = len(e); out[order[q][1]] = { hang: p.map((v, i) => { const d = norm(sub(v, A.h[i]), [0, 0, -1]); return [d[0], d[1], d[2] + 1] as V3; }), swing: mul(e, L > 5 ? 5 / L : 1) }; q++; } };
  keep();
  while (q < order.length) {
    const B = on(t + 2 * DT);
    for (let s = 1; s <= 2; s++) {
      const k = s / 2;
      for (let i = 0; i < p.length; i++) {
        const r = lerp3(A.h[i], B.h[i], k), v = mul(sub(p[i], was[i]), 1 - 3.2 * DT);
        was[i] = p[i];
        const n = add(p[i], [v[0], v[1], v[2] - G * DT * DT]), d = norm(sub(n, r), [0, 0, -1]);
        p[i] = add(r, mul(d, B.long[i]));
        if (len(sub(p[i], was[i])) > 14) was[i] = add(p[i], mul(norm(sub(was[i], p[i])), 14));
      }
      const e0 = lerp3(A.e, B.e, k), a = mul(add(sub(e0, mul(e1, 2)), e2), 1 / (DT * DT)), al = len(a), ac = mul(a, al > 2600 ? 2600 / al : 1), w = 2 * Math.PI * 2.7;
      ev = add(ev, mul(sub(sub(mul(e, -w * w), mul(ev, 2 * 0.24 * w)), mul(ac, 0.55)), DT)); e = add(e, mul(ev, DT)); e2 = e1; e1 = e0;
    }
    A = B; t += 2 * DT;
    keep();
  }
  return out;
}
const RUNS = new Map<SbList, Loose[]>();
export function looseOf(l: SbList): Loose[] {
  const had = RUNS.get(l);
  if (had) return had;
  const m = SB_MOVES[l], loop = l === 'idle' || l === 'walk', times = Array.from({ length: m.n }, (_, i) => i / m.fps);
  const at = (t: number): Bones => bullBones(loop || t >= 0 ? poseAt(l, t) : l === 'stare' ? poseAt('walk', t) : poseAt('idle', t)), go = (t: number): number => (loop || t >= 0 ? carried(l, t) : l === 'stare' ? carried('walk', t) : 0);
  const got = runLoose(at, go, l === 'walk' ? -3.6 : -2.4, times);
  RUNS.set(l, got);
  return got;
}

// --- WHAT HE THROWS UP: pieces of the ground, solid, few, gone at once ---
interface Throw { at: V3; t0: number; n: number; seed: number; of: 'earth' | 'wood' | 'leaf'; speed: number; up: number; ahead?: V3; life?: number; size?: number }
function thrown(b: Solid7, w: Throw, t: number, m: Record<string, number>, slip: number): void {
  const s = t - w.t0, L = w.life ?? 0.42;
  if (s < 0) return;
  for (let i = 0; i < w.n; i++) {
    const h = (k: number): number => hash(i, k, w.seed), life = L * (0.7 + 0.45 * h(1));
    if (s >= life) continue;
    const a = h(2) * Math.PI * 2, v = w.speed * (0.35 + 0.8 * h(3)), up = w.up * (0.35 + 0.8 * h(4)), o = w.ahead ?? [0, 0, 0], fall = w.of === 'leaf' ? 90 : 300;
    const p: [number, number, number] = [w.at[0] + (Math.cos(a) + o[0]) * v * s - slip, w.at[1] + (Math.sin(a) + o[1]) * v * s, w.at[2] + up * s - (fall / 2) * s * s];
    if (p[2] < 0.4) { if (s > 0.16) continue; p[2] = 0.4; }
    const z = (w.size ?? 2.4) * (0.5 + 1.0 * h(5) ** 2) * (1 - 0.4 * (s / life)), q = a + s * (6 + 9 * h(6)), x: V3 = norm([Math.cos(q), Math.sin(q) * 0.6, Math.sin(q * 1.3)]), y = norm(cross(x, [0.2, 0.4, 0.9])), n = cross(x, y);
    const mt = w.of === 'earth' ? (h(7) > 0.68 ? m.turf : m.earth) : w.of === 'wood' ? (h(7) > 0.75 ? m.rootw : m.split) : h(7) > 0.4 ? m.leaf : m.needle;
    if (w.of === 'leaf') b.quad(`f${w.seed}_${i}`, mt, add(p, mul(x, -z * 1.3)), add(p, mul(y, z * 0.8)), add(p, mul(x, z * 1.3)), add(p, mul(y, -z * 0.8)));
    else b.block(`f${w.seed}_${i}`, mt, p, mul(x, w.of === 'wood' ? z * 2.6 : z * 1.1), mul(y, z * (w.of === 'wood' ? 0.55 : 0.9)), mul(n, z * 0.6));
  }
}
const ground = (v: V3): V3 => [v[0], v[1], 0.6];
function throwsOf(l: SbList): Throw[] {
  const clod = (at: V3, t0: number, n: number, seed: number, speed = 34, up = 66, more: Partial<Throw> = {}): Throw => ({ at: ground(at), t0, n, seed, of: 'earth', speed, up, ...more }), back = { ahead: [-1.2, 0, 0] as V3 };
  // (the last leaves of his crown, shaken off it at a blow)
  const leaves = (t0: number, seed: number, n = 5): Throw => ({ at: bullBones(poseAt(l, t0)).H.q([4, 0, 84]), t0, n, seed, of: 'leaf', speed: 58, up: 10, life: 0.8, size: 2.2 });
  if (l === 'idle') return [clod([8, -16, 0], 0.3, 7, 11, 26, 50, back), clod([6, -16, 0], 0.6, 7, 12, 26, 50, back), clod(F0[1], 1.0, 7, 13, 26, 40)];
  if (l === 'attack') return [clod(F0[0], 0.36, 6, 14, 24, 44, back), clod([-60, -14, 0], g0, 8, 15, 40, 60, { ...back, size: 2.8 }), clod([-78, 13, 0], g0, 8, 16, 40, 60, { ...back, size: 2.8 }), { ...clod([56, 0, 0], g1 - FR, 12, 17, 46, 120, { ahead: [0.5, 0.5, 0], size: 3, life: 0.5 }) }, clod([38, -17, 0], 1.34, 7, 18, 34, 60, { size: 2.6 }), clod([26, 16, 0], 1.34, 7, 19, 34, 60, { size: 2.6 }), leaves(g1 + 0.05, 20)];
  if (l === 'charge') return [clod(F0[0], 0.3, 7, 21, 26, 48, back), clod(F0[1], 0.56, 7, 22, 26, 48, back), clod([-58, -14, 0], c0, 12, 23, 52, 80, { ahead: [-1.3, 0, 0], size: 3.2 }), clod([-76, 13, 0], c0, 12, 24, 52, 80, { ahead: [-1.3, 0, 0], size: 3.2 }), ...[0, 1, 2, 3].map((k) => clod([-44, k % 2 ? 12 : -13, 0], c1 + 0.05 + k * 0.1, 7, 25 + k, 40, 70, { ahead: [-1.1, 0, 0], life: 0.32, size: 2.8 })),
    { at: [96, 0, 34], t0: E, n: 22, seed: 31, of: 'wood', speed: 84, up: 96, ahead: [0.1, 0, 0], life: 0.62, size: 3.2 }, { at: [90, 0, 16], t0: E, n: 10, seed: 32, of: 'wood', speed: 60, up: 60, ahead: [0.1, 0, 0], life: 0.5, size: 4 }, leaves(E, 33, 7), clod([-62, -13, 0], E + 0.31, 8, 34, 32, 60), clod([-72, 13, 0], E + 0.31, 8, 35, 32, 60), { at: [84, 0, 30], t0: E + 0.4, n: 9, seed: 36, of: 'wood', speed: 50, up: 90, life: 0.5, size: 2.8 }];
  if (l === 'bellow') return [clod([36, -21, 0], 0.9, 8, 37, 36, 56, { size: 2.6 }), clod([28, 21, 0], 0.9, 8, 38, 36, 56, { size: 2.6 }), leaves(0.96, 39)];
  if (l === 'close') return [clod([48, -20, 0], w1, 11, 41, 54, 100, { size: 3.2, life: 0.52 }), clod([40, 20, 0], w1, 11, 42, 54, 100, { size: 3.2, life: 0.52 }), clod([92, 0, 0], w1, 14, 43, 58, 120, { size: 3.4, life: 0.55 }), leaves(w1, 44, 7), clod([88, 0, 0], w1 + 0.84, 12, 45, 50, 110, { size: 3, life: 0.5 }), clod([-62, 0, 0], w1 + 0.27, 9, 46, 40, 50)];
  if (l === 'stare') return [0, 1, 2, 3].map((i) => clod([[50, -17, 0], [40, 17, 0], [-44, -15, 0], [-56, 14, 0]][i] as unknown as V3, i < 2 ? 0 : 0.07, 6, 51 + i, 42, 60)).concat([leaves(0.06, 55), ...[0.95, 1.05, 1.16].map((a, i) => clod([36, -17, 0], a, 4 + i, 56 + i, 24, 42))]);
  if (l === 'die') return [...FALL.legs.map((a, i) => clod(F0[i], a, 8, 61 + i, 34, 80, { size: 2.8 })), clod([28, -16, 0], 0.88, 8, 65, 36, 90, { size: 2.8 }), clod([-20, 22, 0], FALL.back, 7, 66, 34, 72, { size: 2.8 }), clod([-20, -22, 0], FALL.back, 7, 67, 34, 72, { size: 2.8 }), leaves(0.9, 70), leaves(FALL.held, 71, 7), clod([84, 4, 0], FALL.held - 0.05, 12, 68, 40, 80, { size: 3 }), clod([-28, 0, 0], FALL.under - 0.08, 14, 69, 44, 84, { size: 3.2 })];
  return [];
}
const THROWS = new Map<SbList, Throw[]>();
/** What flies at `t`, as pieces of its own. */
function flying(l: SbList, t: number): Solid7 | null {
  let W = THROWS.get(l);
  if (!W) THROWS.set(l, (W = throwsOf(l)));
  const b = new Solid7(), S = EARTHY, m = { earth: b.stuff({ ramp: S.earth, gain: 1.2, lift: 0.06, bold: 1.5 }), turf: b.stuff({ ramp: S.turf, gain: 1.2, lift: 0.06, bold: 1.5 }), split: b.stuff({ ramp: S.split, gain: 1.2, lift: 0.1, bold: 1.8 }), rootw: b.stuff({ ramp: ROOT, bold: 1.8 }), needle: b.stuff({ ramp: S.needle, gain: 1.2, lift: 0.1, bold: 1.6 }), leaf: b.stuff({ ramp: S.leaf, gain: 1.15, bold: 1.6 }) };
  const tc = l === 'charge' ? crashed(t) : t, now = carried(l, t);
  if (l === 'walk') {
    // (where his forefeet come down; and where the roots tear out: that stays where it was, he goes on)
    for (let q = Math.floor(t / STOT9.bound) - 1; q <= Math.floor(t / STOT9.bound) + 1; q++) {
      const s = ((q % 2) + 2) % 2 ? -1 : 1, seed = 71 + (((q % 2) + 2) % 2) * 9;
      for (const [f, a, n, sp, up, i] of [[[29, -15 * s, 0], -0.065, 3, 34, 44, 0], [[18, 15 * s, 0], -0.065, 3, 34, 44, 1], [[-51, -13 * s, 0], 0.065, 7, 38, 88, 2], [[-60, 12 * s, 0], 0.065, 7, 38, 88, 3]] as const) { const t0 = q * STOT9.bound + a; thrown(b, { at: ground(f as unknown as V3), t0, n, seed: seed + i, of: 'earth', speed: sp, up, life: 0.4, ahead: i > 1 ? [0.5, 0, 0] : [0, 0, 0], size: i > 1 ? 3 : 2.2 }, t, m, now - carried('walk', t0)); }
    }
  } else for (const w of W) thrown(b, w, tc, m, now - carried(l, l === 'charge' && w.t0 >= E ? E : w.t0));
  return b.tris.length ? b : null;
}

// --- HIS BREATH: like smoke, torn, thinning as it goes ---
interface Puff { p: V3; r: number; k: number; s: number; w?: number }
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function breathOf(l: SbList, t: number): Puff[] {
  const out: Puff[] = [], snort = (at: number, life = 0.5): void => {
    const s = t - at;
    if (s < 0 || s > life) return;
    const H = bullBones(poseAt(l, at)).H, k = s / life, e = 1 - (1 - k) ** 2, slip = carried(l, t) - carried(l, at);
    for (const q of [1, -1]) for (let i = 0; i < 4; i++) { const d = norm(add(add(H.f, [0, 0, -0.35]), add(mul(H.l, q * 0.4), [0, 0, 0.12 * i]))), p = add(H.p([35, q * 2.4, -1]), mul(d, e * (14 + 9 * i))); out.push({ p: [p[0] - slip, p[1], Math.max(2, p[2])], r: 2.4 + 6 * e + i * 0.8, k: 1 - k, s: i + q * 9 }); }
  };
  const roar = (a: number, b: number, reach: number): void => {
    for (let i = 0; a + i * 0.022 < b; i++) {
      const at = a + i * 0.022, s = t - at, life = 0.42 + 0.24 * hash(i, 4, 95);
      if (s < 0 || s > life) continue;
      const H = bullBones(poseAt(l, at)).H, k = s / life, e = 1 - (1 - k) ** 1.8, sd = i * 7, d = norm(add(H.f, add(mul(H.l, (hash(sd, 1, 95) - 0.5) * 0.36), mul(H.u, (hash(sd, 2, 95) - 0.5) * 0.3)))), p = add(H.p([28, 0, -5]), mul(d, 4 + reach * e));
      out.push({ p: [p[0], p[1], p[2] + 26 * k * k], r: 2.6 + 11 * e * (0.7 + 0.6 * hash(sd, 3, 95)), k: 1 - k, s: sd });
    }
  };
  // (and out of his open ribs, both ways, rising like smoke)
  const ribs = (a: number, b: number): void => {
    for (let i = 0; a + i * 0.024 < b; i++) {
      const at = a + i * 0.024, s = t - at, life = 0.5 + 0.25 * hash(i, 5, 96);
      if (s < 0 || s > life) continue;
      const B = bullBones(poseAt(l, at)), k = s / life, sd = i * 5 + 3, y = i % 2 ? 1 : -1, x = -14 - 34 * hash(sd, 1, 96), e = 1 - (1 - k) ** 1.7;
      out.push({ p: add(B.W([x, y * 15, 82]), [-10 * e + 8 * (hash(sd, 2, 96) - 0.5), y * 26 * e, 34 * e]), r: 2.6 + 8 * e * (0.6 + 0.7 * hash(sd, 3, 96)), k: (1 - k) * 0.7, s: sd });
    }
  };
  const pour = (a: number, b: number): void => {
    const s = t - a;
    if (s < 0 || t > b) return;
    const all = clamp(s / 0.2) * (1 - sm((t - a) / (b - a)));
    for (let i = 0; i < 26; i++) { const an = (i * 2.4) % (Math.PI * 2), g = 1 - Math.exp(-3 * s * (0.5 + 0.9 * hash(i, 2, 96))); out.push({ p: [64 + Math.cos(an) * (8 + 54 * g), Math.sin(an) * (6 + 50 * g), 1.5 + 2 * hash(i, 3, 96)], r: 4 + 5 * g * (0.6 + 0.8 * hash(i, 4, 96)), k: all * 0.4, s: 40 + i, w: 2.6 }); }
  };
  if (l === 'idle') snort(1.84);
  if (l === 'attack') { snort(0.5, 0.42); }
  if (l === 'charge') { snort(0.7, 0.36); snort(2.1, 0.45); }
  if (l === 'stare') snort(1.24);
  if (l === 'bellow') { roar(0.78, 1.8, 62); ribs(0.8, 1.75); snort(2.02, 0.45); }
  if (l === 'close') { if (t < w1 + 0.05) roar(0.62, w0 - 0.05, 44); pour(w1, w1 + 0.5); }
  if (l === 'die') roar(0.2, 1.1, 40);
  return out;
}
type Can = { w: number; h: number };
function vapour(d: BullDrawn, puffs: readonly Puff[], C: Can): void {
  if (!puffs.length) return;
  const { px, st, z } = d, at = puffs.map((p) => ({ ...p, at: st.at(p.p), n: st.near(p.p) }));
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const p of at) { x0 = Math.min(x0, p.at[0] - p.r * (p.w ?? 1.6)); x1 = Math.max(x1, p.at[0] + p.r * (p.w ?? 1.6)); y0 = Math.min(y0, p.at[1] - p.r * 1.2); y1 = Math.max(y1, p.at[1] + p.r * 1.2); }
  for (let y = Math.max(1, Math.floor(y0)); y < Math.min(C.h - 1, y1); y++) for (let x = Math.max(1, Math.floor(x0)); x < Math.min(C.w - 1, x1); x++) {
    let a = 0, top = 0, near = -1e9;
    for (const p of at) { const dx = (x - p.at[0]) / (p.w ?? 1.35), dy = y - p.at[1], v = (1 - Math.hypot(dx, dy) / p.r) * (0.5 + 1.1 * p.k); if (v > a) { a = v; top = -dy / p.r; near = p.n; } }
    if (a <= 0) continue;
    a = Math.min(0.95, a * 1.5) - (0.55 * hash(x >> 2, y >> 1, 97) + 0.3 * hash(x >> 1, y, 93)) * (1.25 - a);
    const k = y * C.w + x, i = k * 4, b = BAY[((y >> 1) & 3) * 4 + ((x >> 1) & 3)] / 16;
    if (a <= b * 0.85 + 0.06 || (px.d[i + 3] > 200 && z[k] > near + 2)) continue;
    const c = VAPOUR[Math.max(0, Math.min(2, Math.floor(1.3 + 1.2 * top + (b - 0.5) * 0.8)))];
    px.d[i] = c[0]; px.d[i + 1] = c[1]; px.d[i + 2] = c[2]; px.d[i + 3] = 255;
  }
}

// --- THE BLOW'S OWN WAY THROUGH THE AIR: his crown where it was a moment ago; it hangs on the horns, runs with them, is gone in frames ---
const TRAIL: readonly (readonly [number, number, number])[] = [[150, 146, 146], [104, 96, 108], [66, 56, 78], [40, 30, 52]];
function trail(d: BullDrawn, l: SbList, t: number, C: Can, turned: (P: Bull) => Bull): void {
  const S = l === 'attack' ? GORE9_STRIKE : l === 'close' ? CLOSE_STRIKE : l === 'charge' ? CHARGE9_STRIKE : null, run = l === 'charge' && t > c1 + 1e-6 && t < E;
  if (!S || !(run || (t > S[0] + 1e-6 && t < S[1] + 3.5 * FR))) return;
  const late = run ? 0.25 : Math.max(0, t - S[1]) / (3.5 * FR), back = run ? 0.02 : 0.026, n = 72, now = carried(l, t), { px, st } = d;
  for (let j = 1; j <= n; j++) {
    const age = j / n, u = t - back * age, B = bullBones(turned(poseAt(l, Math.max(S[0], u)))), dx = carried(l, u) - now, thin = 0.46 - 0.34 * age - 0.2 * late, c = TRAIL[Math.min(3, Math.floor(age * 3.4 + late))];
    for (const L of [LEFT, RIGHT]) L.forEach((g, q) => {
      if (q > 3) return;
      const m = g.p.length * 2, at = (k: number): readonly [number, number] => st.at(add(B.H.q(cat(g.p, Math.min(0.9999, k / m))), [dx, 0, 0]));
      let a = at(1);
      for (let k = 2; k <= m; k++) {
        const b = at(k), L1 = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))), w = Math.max(1, Math.round(mixn(g.r0, g.r1, k / m) * 1.5));
        for (let i = 0; i < L1; i++) for (let o = 0; o < w; o++) {
          const X = Math.round(a[0] + ((b[0] - a[0]) * i) / L1), Y = Math.round(a[1] + ((b[1] - a[1]) * i) / L1) + o - (w >> 1), f = (Y * C.w + X) * 4;
          if (X < 1 || Y < 1 || X >= C.w - 1 || Y >= C.h - 1 || px.d[f + 3] > 90) continue;
          if (0.3 * hash(X >> 3, Y >> 2, 98) + 0.34 * hash(X >> 1, Y, 99) + 0.36 * (BAY[(Y & 3) * 4 + (X & 3)] / 16) > thin) continue;
          px.d[f] = c[0]; px.d[f + 1] = c[1]; px.d[f + 2] = c[2]; px.d[f + 3] = 255;
        }
        a = b;
      }
    });
  }
}

// --- THE ROOTS THAT TAKE HIM ---
function takers(b: Solid7, m: Record<string, number>, B: Bones, t: number): void {
  const vine = (name: string, ps0: readonly V3[], grown: number, r: number): void => {
    // (and with him they go back under)
    grown = Math.min(grown, 1 - sm((t - FALL.shut[1]) / 0.22));
    const N = ps0.length * 3, ps = Array.from({ length: N + 1 }, (_, i): V3 => add(cat(ps0, Math.min(0.9999, i / N)), [0.9 * Math.sin(i * 1.9), 0.9 * Math.cos(i * 2.3), 0])), k = clamp(grown) * N;
    if (k < 0.3) return;
    const q: { p: V3; x: number; y: number }[] = [];
    for (let i = 0; i <= Math.floor(k); i++) q.push({ p: ps[i], x: r * (1.1 - 0.75 * (i / Math.max(1, k))), y: r * (1 - 0.7 * (i / Math.max(1, k))) });
    if (k < N) { const f = Math.floor(k); q.push({ p: lerp3(ps[f], ps[f + 1], k - f), x: 0.35, y: 0.35 }); }
    if (q.length < 2) return;
    b.loft(name, m.root, along(q, [1, 0, 0.2], 6), { cap: [true, true], dk: (i) => -0.06 - 0.12 * hash(i, name.length, 94) });
    for (let i = 2; i < q.length - 1; i += 3) { const d = norm(sub(q[i + 1].p, q[i - 1].p)), o = norm(cross(d, [hash(i, 1, 99) - 0.5, 0.7, hash(i, 2, 99) - 0.3])); b.tri(name, m.root, add(q[i].p, mul(d, -1.3)), add(q[i].p, mul(d, 1.3)), add(q[i].p, mul(o, r * 2.2)), 0.1); }
  };
  // each leg: two of them up round it, out of the ground beside it
  B.legs.forEach((L, i) => {
    let g = sm((t - FALL.legs[i]) / 0.22);
    // (one is torn off his right forefoot, and has it again)
    if (!i) g *= 1 - 0.8 * sm((t - 0.86) / 0.1) * (1 - sm((t - 1.08) / 0.12));
    for (const k of [0, 1]) {
      const F = F0[i], base: V3 = [F[0] + (k ? 13 : -11), F[1] * 1.7, -2], ps: V3[] = [base, [base[0] * 0.6 + F[0] * 0.4, F[1] * 1.5, 11]];
      for (let j = 1; j <= 8; j++) { const u = (j / 8) * 0.86, c = u < 0.4 ? lerp3(L[4], L[2], u / 0.4) : lerp3(L[2], L[1], (u - 0.4) / 0.46), a = j * 1.25 * (k ? 1 : -1) + i, r = 5.4 + 2.4 * u; ps.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, c[2]]); }
      vine(`take${i}_${k}`, ps, g * (k ? 1 : 0.8), k ? 3.3 : 2.6);
    }
  });
  // over his shoulders and his hips, from both sides (not across the eye); and into his crown: it is hauled down
  for (const [x, a, s, z, w] of [[18, 0, 1, 110, 22], [-58, 0.08, -1, 82, 13], [8, 0.2, -1, 112, 21], [-50, 0.28, 1, 80, 12]] as const) {
    const g = sm((t - FALL.back - a) / 0.3), top = B.W([x, 0, z + 2]), sd = B.W([x, s * w, z - 24]), sf = B.W([x - 2, -s * w, z - 26]), G0: V3 = [x + 6 * s, s * (w + 26), -2];
    vine(`over${x}`, [G0, [G0[0], s * (w + 24), 15], lerp3([G0[0], s * (w + 16), 30], sd, 0.55), sd, add(top, [0, s * 6, 0]), add(top, [0, -s * 6, 0]), sf, add(sf, [0, 0, -12])], g, 3.8);
  }
  const hook = (s: 1 | -1, i: number, at: number, G0: V3, a: number): void => { const p = B.H.q((s > 0 ? LEFT : RIGHT)[i].p[at]), g = sm((t - FALL.crown + 0.12 - a) / 0.24), up: V3 = [G0[0], G0[1], 20]; vine(`crown${s}_${i}`, [G0, lerp3(G0, up, 0.6), lerp3(up, p, 0.45), add(p, [2, 0, -3]), add(p, [-3, 3, 2]), add(p, [0, -4, 0])], g, 3.1); };
  hook(1, 0, 4, [84, 52, -2], 0); hook(-1, 0, 4, [90, -40, -2], 0.1); hook(1, 3, 2, [48, 60, -2], 0.2); hook(-1, 5, 2, [52, -66, -2], 0.05);
}
/** The ground he goes into: torn up in slabs that tilt, the dark between them. */
function torn(b: Solid7, t: number): void {
  const S = EARTHY, m = { earth: b.stuff({ ramp: S.earth, gain: 1.15, edge: true, seam: 1 }), turf: b.stuff({ ramp: S.turf, gain: 1.1, edge: true }), pit: b.stuff({ ramp: S.earth, lift: -0.5 }) }, X = -20, RX = 64, RY = 30;
  const open = sm((t - 0.25) / 0.5), wide = open * (0.72 + 0.28 * sm((t - 1.0) / 0.8)), shut = sm((t - FALL.under + 0.08) / 0.12);
  if (wide < 0.05) return;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 + 0.2 * (hash(i, 1, 101) - 0.5), rr = (0.86 + 0.2 * hash(i, 2, 101)) * wide * (1 - 0.32 * shut), c: V3 = [X + Math.cos(a) * RX * rr, Math.sin(a) * RY * rr, 1.2], o: V3 = [Math.cos(a), Math.sin(a), 0], sd: V3 = [-o[1], o[0], 0];
    const tilt = (0.5 + 0.5 * hash(i, 3, 101)) * open * (1 - 0.5 * shut), x = norm(add(o, [0, 0, -tilt])), n = norm(cross(sd, x)), L = 5 + 5 * hash(i, 4, 101), w = 5 + 4 * hash(i, 5, 101);
    b.block(`slab${i}`, m.earth, add(c, [0, 0, 1.5 * tilt]), mul(x, L), mul(sd, w), mul(n, -1.7));
    if (hash(i, 6, 101) > 0.35) b.block(`sod${i}`, m.turf, add(add(c, [0, 0, 1.5 * tilt]), mul(n[2] > 0 ? n : mul(n, -1), 1.8)), mul(x, L * 0.86), mul(sd, w * 0.86), mul(n, 0.5));
  }
  for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2, c = ((i + 1) / 20) * Math.PI * 2, R = (q: number): V3 => [X + Math.cos(q) * (RX - 2) * wide, Math.sin(q) * (RY - 1.5) * wide, 0.15]; b.tri('pit', m.pit, [X, 0, 0.1], R(a), R(c)); }
  if (shut > 0.05) for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.82 * Math.sqrt((i + 0.4) / 26), h = (k: number): number => hash(i, k, 103), q = h(1) * 3, u = 6 + 6 * h(2), x: V3 = [Math.cos(q) * u, Math.sin(q) * u, 1.6 * (h(3) - 0.5)], y: V3 = [-Math.sin(q) * u * 0.7, Math.cos(q) * u * 0.7, 2 * (h(4) - 0.5)]; b.block(`heap${i}`, h(5) > 0.7 ? m.turf : m.earth, [X + Math.cos(a) * (RX - 8) * r, Math.sin(a) * (RY - 4) * r, (0.4 + 5 * (1 - r)) * shut], x, y, [0.5, 0.4, 2.2 + 1.6 * h(6)]); }
}
/** (seen from before him or behind him, the roots wrench him half round as they take him: his flank, and the eye in it, toward whoever looks) */
const fallsTo = (view: PaintView, t: number): PaintView => { const k = Math.round(45 * sm((t - 0.24) / 0.75)); return view === 'turn-45' ? (`turn${-45 + k}` as PaintView) : view === 'turn135' ? (`turn${135 - k}` as PaintView) : view; };
/** In his run his face is a little toward whoever looks, out of his own tines. */
export const faceOut = (l: SbList, t: number, view: PaintView): ((P: Bull) => Bull) => {
  if (l !== 'charge') return (P) => P;
  const e = viewOf(view).eye, s = Math.abs(e[1]) < 0.12 ? 0 : Math.sign(e[1]), k = s * sm((t - 0.7) / 0.25) * (1 - sm((crashed(t) - E - 0.1) / 0.2)) * (e[0] > 0.1 ? 1 : 0.5);
  return (P) => ({ ...P, neck: [P.neck[0], P.neck[1] + 16 * k], head: [P.head[0] + 22 * k, P.head[1] - 14 * Math.abs(k), P.head[2] - 26 * k] });
};
/** ONE PICTURE OF HIM: list `l`, `t` seconds in, from one side. `look`: his iris painted (a still); null: the game's. */
export function stagBull(l: SbList, t: number, seen: PaintView, look: readonly [number, number] | null = null, flat = false): BullDrawn {
  const die = l === 'die', view = die ? fallsTo(seen, t) : seen, C = BULL_CANVAS, i = Math.min(SB_MOVES[l].n - 1, Math.round(t * SB_MOVES[l].fps)), L = looseOf(l)[i], turned = faceOut(l, t, view), P: Bull = { ...turned(poseAt(l, t)), hang: L.hang, swing: L.swing };
  const d = paintBull(P, view, look, flat, { rim: !die, swallow: die, floor: !(die && t > FALL.shut[0]), more: die ? (b, m, B) => takers(b, m, B, t) : undefined });
  if (die) { const g = new Solid7(); torn(g, t); lay(d, g, view, C); if (t > 1.9) crumbs(d, C); }
  if (flat) return d;
  trail(d, l, t, C, turned);
  const f = flying(l, t);
  if (f) lay(d, f, view, C);
  vapour(d, breathOf(l, t), C);
  return d;
}
/** (as he goes under, the ends of tines that stand out of the floor alone are nothing one can read: taken away) */
function crumbs(d: BullDrawn, C: Can): void {
  const seen = new Uint8Array(C.w * C.h);
  for (let k0 = 0; k0 < seen.length; k0++) {
    if (seen[k0] || !d.px.d[k0 * 4 + 3]) continue;
    const own = [k0];
    seen[k0] = 1;
    for (let i = 0; i < own.length; i++) for (const e of [-1, 1, -C.w, C.w, C.w + 1, C.w - 1, -C.w + 1, -C.w - 1]) { const j = own[i] + e; if (j >= 0 && j < seen.length && !seen[j] && d.px.d[j * 4 + 3]) { seen[j] = 1; own.push(j); } }
    if (own.length < 40) for (const k of own) d.px.d[k * 4 + 3] = 0;
  }
}
/** Another solid laid into his picture, by what is nearer; it has no pink round it and no line. */
function lay(d: BullDrawn, b: Solid7, view: PaintView, C: Can & { ax: number; ay: number }): void {
  if (!b.tris.length) return;
  const g = paint7(b, stage(view, C.ax, C.ay, C), [], C.w, C.h, null), z = d.z as Float32Array;
  for (let k = 0; k < C.w * C.h; k++) if (g.stuff[k] >= 0 && (d.px.d[k * 4 + 3] < 250 || g.z[k] > z[k])) { for (let c = 0; c < 4; c++) d.px.d[k * 4 + c] = g.px.d[k * 4 + c]; z[k] = g.z[k]; }
}
void dot; void HANGS;
