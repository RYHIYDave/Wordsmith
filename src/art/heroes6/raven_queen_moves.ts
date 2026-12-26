// THE NECROMANCER'S MOVES on the body she has now (raven_queen.ts): the same moves, their times, their blows and how far they reach to the dot (necromancer_moves.ts,
// necromancer_queen_moves.ts), and what is new in them: her FEET (a blow begins in the foot that strides out for it, the hips and the back go after it, the scythe
// comes last), her WINGS (they lift and open as she walks, strikes and rolls, and fold again), her braid. Thirty pictures a second.
import type { Canvas } from './necromancer';
import { HAFT, RCANVAS, RREST, paintRaven, ravenBladeLine, ravenBones, ravenEdge } from './raven_queen';
import type { RAround, RPainted, RPose } from './raven_queen';
import type { V3 } from '../skeleton';
import type { WuSide } from '../warrior_up';

export type RK = Partial<RPose>;
export interface RMove {
  keys: readonly (readonly [number, RK])[];
  /** How many pictures; of a loop, how many before it begins again. */
  n: number; loop?: boolean;
  /** The picture in which the blow lands; the moves that may follow from its picture `next` on. */
  hit?: number; next?: number;
  /** Its cloth is keyed (loops). */
  hung?: boolean;
  /** Where the blade cuts, from picture to picture. */
  cut?: readonly [number, number];
}
const D = Math.PI / 180, cos = (a: number): number => Math.cos(a * D), sin = (a: number): number => Math.sin(a * D);
/** The scythe in a level swing: the haft points round to `az`; the right hand is `r` from her middle and `off` degrees behind it; `side`: the point leads to her left (1) or right (-1). */
const swing = (az: number, off: number, r: number, z: number, el: number, side: number, more: RK = {}): RK => ({ az, el, roll: side > 0 ? 0 : 180, gx: r * cos(az - off), gy: r * sin(az - off), gz: z, pol: 1, gr: r, off, hr: 29, hl: 14, on: 1, ...more });
/** A foot: where its heel stands when it is flat (forward, left), how far turned out; `heel`: raised so many degrees on its ball; `z` off the floor. */
const L = (x: number, y: number, o = 18, heel = 0, z = 0): RK => ({ lfx: x + 7 * (1 - cos(heel)), lfy: y, lfo: o, lfp: -heel, lfz: z + 7 * sin(Math.max(0, heel)) });
const R = (x: number, y: number, o = 18, heel = 0, z = 0): RK => ({ rfx: x + 7 * (1 - cos(heel)), rfy: y, rfo: o, rfp: -heel, rfz: z + 7 * sin(Math.max(0, heel)) });

// --- HOW SHE GOES: upright, long steps from the hip, her head still between them; six dots of floor to a picture, so that a foot stays where it is set down
export const PACE = 6.01;
/** Her two feet at a moment of a round (0 to 1) that goes `far` dots: each stands `stand` of it. */
function steps(u: number, far: number, stand: number, high: number, y: number): RK {
  const foot = (q: number): [number, number, number] => {
    const v = ((q % 1) + 1) % 1, half = (far * stand) / 2;
    // (set down on the heel, rolled over, off from the toe; then through, the knee leading)
    if (v < stand) { const k = v / stand; return [half * 0.9 - 2 * half * k, 0, k < 0.14 ? -8 * (1 - k / 0.14) : k > 0.55 ? 46 * ((k - 0.55) / 0.45) ** 1.4 : 0]; }
    const k = (v - stand) / (1 - stand), e = k * k * (3 - 2 * k);
    return [-1.1 * half + 2 * half * e, Math.sin(Math.PI * k ** 0.85) * high, k < 0.55 ? 46 + 16 * Math.sin(k * 5.7) : 46 - 60 * ((k - 0.55) / 0.45)];
  };
  const [a, az, ap] = foot(u), [b, bz, bp] = foot(u + 0.5), l = L(a, y, 7, Math.max(0, ap), az), r = R(b, -y, 7, Math.max(0, bp), bz);
  return { ...l, ...r, ...(ap < 0 ? { lfp: -ap } : {}), ...(bp < 0 ? { rfp: -bp } : {}) };
}
const RUN = 20, WALK = 24;
const going = (n: number, m: number, f: (u: number) => RK): RMove['keys'] => Array.from({ length: m + 1 }, (_, i) => [(i * n) / m, f(i / m)] as const);
const wave = (u: number, k = 0): number => Math.sin((u + k) * Math.PI * 2), sway = (u: number, k = 0): number => Math.cos((u + k) * Math.PI * 2);
/** (in a town: her free hand on her breast, no soul in it) */
const TOWN: RK = { lx: 7, ly: 1.2, lz: 40 };
const GLIDE = (u: number): RK => ({ pitch: 7, bend: 1, hp: -3, px: 2, pz: -3.2 + 0.9 * sway(2 * u, -0.29), yaw: -5 * sway(u), twist: 6 * sway(u), side: 1.2 * wave(u, 0.1), gx: 18.5, gy: -7, gz: 38.5 + 0.4 * wave(2 * u), hr: 34, el: 88, lx: 11, ly: 10, lz: 35.5 - 0.5 * wave(2 * u),
  ...steps(u, RUN * PACE, 0.285, 6.5, 3.2), sx: -9 + 1.2 * wave(2 * u), sy: 1.6 * wave(u), sz: 2.2, flare: 1.1, wing: 0.34 + 0.07 * wave(2 * u, 0.12), wx: -7.5 + 1.2 * wave(2 * u, 0.2), wy: 1.2 * wave(u, 0.2), wz: 2.5 + 1.2 * wave(2 * u, 0.2), bx: -4.5 + 1.5 * wave(2 * u, 0.3), by: 1.5 * wave(u, 0.3) });

// --- THE GROUND SHE TAKES: where her feet are at the beginning of a blow, at the top of it, and where the blow has set them
const WIDE_L: RK = { ...L(27, 5.4, 10), ...R(-1, -5.6, 40, 24) }, WIDE_R: RK = { ...R(27, -5.4, 10), ...L(-1, 5.6, 40, 24) };
// (where the first reap ends, drawn through to her left; where the second ends, back at her right)
const LEFT: RK = { ...swing(70, 58, 12.5, 33, 8, 1), px: 13, pz: -6, yaw: 26, twist: 22, pitch: 4, bend: 2, hy: 6, wing: 0.3, ...WIDE_L };
const RIGHT: RK = { ...swing(-78, 24, 14, 33, 10, -1), px: 13, pz: -6, yaw: -26, twist: -20, pitch: 3, bend: 1, hy: -6, wing: 0.3, ...WIDE_R };

// --- THE HARVEST: wound up over her and behind her in the plane she faces, her feet wide; each step heavier; then thrown straight forward
const STEP = (g: number): RK => ({ az: 0, roll: 90, el: [171, 171, 168, 165][g], gx: 3.6, gy: -8.6, gz: [38, 38, 39, 40][g], hr: 26, hl: 12, on: 1, yaw: -17, twist: -13, hy: 0, px: [0, 1, 3, 5][g], pz: [-3, -5, -7, -9][g], pitch: [2, 5, 8, 11][g], bend: [0, 1, 2, 3][g], hp: [0, -1, -2, -5][g], grow: g, wing: [0.12, 0.2, 0.3, 0.42][g], ...L(11, 6.4, 20), ...R(-10, -6.4, 40) });
const FLUNG: RK = { thrown: 1, grow: 0, az: 0, el: 90, roll: 90, px: 20.5, pz: -8, yaw: 14, twist: 20, pitch: 17, bend: 7, hy: 0, hp: -14, side: -3, gx: 20.5, gy: -3, gz: 38, on: 0, lx: -5, ly: 14, lz: 30, hr: 26, hl: 12, wing: 0.95, ...L(28, 5.8, 8), ...R(0, -6, 30, 48) };
const AWAITS: RK = { ...FLUNG, px: 13, pz: -5, yaw: -4, twist: -6, pitch: 3, bend: 1, hp: -1, side: 0, gx: 16.5, gy: -7.5, gz: 38, lx: 10, ly: 9.5, lz: 35, wing: 0.3, ...L(28, 5.8, 10), ...R(0, -6, 34, 16) };
const lifts = (g: number, wob: number, n = 16): RMove => ({ n, loop: true, hung: true, keys: [0, 4, 8, 12, 16].map((f, i) => { const s = STEP(g); return [f, { ...s, sx: -2.5, wx: -1.5, flare: 1.06 + wob * 0.05, wing: (s.wing as number) + 0.05 * [0, 1, 0.3, -0.6, 0][i], pz: (s.pz as number) - [0, 0.6, 1.0, 0.6, 0][i] * (0.6 + wob), el: (s.el as number) + [0, 1.2, 0.2, -1.2, 0][i] * wob, side: [0, 1.2, 0, -1.2, 0][i] * wob, sy: [0, 1.4, 0, -1.4, 0][i], bx: [0, 0.8, 1.2, 0.8, 0][i] * wob }] as const; }) });
const throwing = (g: number): RMove => { const s = STEP(g); return { n: 18, hit: 8, keys: [
  [0, s],
  // (she sinks back under it, the front foot off the floor; then all of her goes after the front foot, and it leaves her hand)
  [4, { ...s, pz: (s.pz as number) - 1.5, px: (s.px as number) - 12, pitch: -8, bend: -8, yaw: -26, twist: -20, el: (s.el as number) + 5, gz: 38, wing: 0.55, ...L(6, 6, 16, 0, 2.5) }],
  [6, { ...s, pz: (s.pz as number) - 2, px: (s.px as number) - 14, pitch: -9, bend: -9, yaw: -27, twist: -21, el: (s.el as number) + 8, gz: 38, gx: 3.6, wing: 0.7, ...L(7, 6, 14, 0, 5) }],
  [7, { ...s, px: 3, pz: -4, pitch: 2, bend: -5, yaw: -16, twist: -18, el: 128, gx: 6, gz: 47, wing: 0.9, ...L(19, 6, 10, 0, 4), ...R(-10, -6.4, 36, 20) }],
  [7.9, { ...s, px: 11, pz: -5.8, pitch: 8, bend: 3, yaw: -3, twist: 0, el: 100, gx: 13, gy: -7, gz: 48, wing: 1, ...L(26, 5.8, 8, 0, 1), ...R(-6, -6.2, 32, 34) }],
  [8, { ...FLUNG, px: 11, pz: -5.8, pitch: 8, bend: 3, yaw: -2, twist: 2, gx: 14, gy: -6, gz: 47, wing: 1, ...L(27, 5.8, 8, 0, 0.5), ...R(-5, -6.2, 32, 36) }],
  [9, { ...FLUNG, px: 17, pz: -7, pitch: 13, bend: 6, yaw: 10, twist: 14, gx: 20, gz: 42, wing: 1, ...R(-1, -6, 30, 44) }],
  [11, FLUNG], [13, { ...FLUNG, pz: -8.6, px: 21 }], [18, AWAITS],
] }; };

/** The haft level across before her, the blade at her right, its point the way she goes; both hands on it. */
const BAR: RK = { az: -90, roll: 0 }, HELD: RK = { el: 0, gx: 13, gy: -11.5, gz: 41, hr: 48.5, hl: 25.5, on: 1 };

/** As on a throne, that nobody else sees. */
const SEAT: RK = { px: -5, pz: -12.2, pitch: -3, bend: -3, hp: -4, hy: 0, gx: 13, gy: -11, gz: 50, hr: 36, hl: 21, lx: 13, ly: 7, lz: 37.5, wing: 0.16, sx: 1, flare: 1.04, ...L(6.5, 5.6, 14), ...R(6, -5.6, 14) };
/** The scythe told from its foot. */
const FOOT: RK = { gx: 13, gy: -11, gz: 16.4, hr: 2 };

export const RAVEN_MOVES: Record<string, RMove> = {
  stand: { n: 60, loop: true, hung: true, keys: [[0, {}], [15, { pz: -1.1, lz: 34.4, wing: 0.02 }], [30, { pz: -1.4, lz: 34.8, bx: 0.6, wing: 0.04 }], [45, { pz: -1.1, lz: 34.3, wing: 0.02 }], [60, {}]] },
  // (now and then: she turns the blade a little in her hand and looks up along it)
  habit1: { n: 60, hung: true, keys: [[0, {}], [12, { hy: -10, hp: -8 }], [22, { hy: -12, hp: -10, roll: 72 }], [36, { hy: -12, hp: -10, roll: 112 }], [48, { hy: -4, roll: 94 }], [60, {}]] },
  // (or she lifts the soul before her and looks into it)
  habit2: { n: 60, hung: true, keys: [[0, {}], [14, { lx: 12.5, ly: 6, lz: 38, hy: 6, hp: 3 }], [26, { lx: 13, ly: 5.5, lz: 42, hy: 8, hp: -2, pz: -0.4 }], [42, { lx: 13, ly: 5.5, lz: 43, hy: 8, hp: -4, pz: -0.3 }], [52, { lx: 11, ly: 8, lz: 37, hy: 2 }], [60, {}]] },
  run: { n: RUN, loop: true, hung: true, keys: going(RUN, 20, GLIDE) },
  town_stand: { n: 60, loop: true, hung: true, keys: [[0, TOWN], [30, { ...TOWN, pz: -1.3, hy: 6 }], [60, TOWN]] },
  town_walk: { n: WALK, loop: true, hung: true, keys: going(WALK, 24, (u) => ({ ...TOWN, pitch: 2, px: 1, pz: -3 + 0.7 * sway(2 * u, -0.29), yaw: -4 * sway(u), twist: 5 * sway(u), side: 1.2 * wave(u, 0.1), ...steps(u, RUN * PACE, 0.285, 5.2, 3.2), sx: -5 + 0.8 * wave(2 * u), sy: 1.2 * wave(u), flare: 1.04, wing: 0.1 + 0.03 * wave(2 * u, 0.12), wx: -3.6 + 0.7 * wave(2 * u, 0.2), wy: 0.8 * wave(u, 0.2), bx: -1.5 + 0.8 * wave(2 * u, 0.3), by: wave(u, 0.3) })) },
  // REAP ONE: coiled back over her right shoulder on the right leg; the left strides out, and the blade goes round and through what stands before her, the point first
  tap1: { n: 30, hit: 8, next: 18, cut: [6.2, 11], keys: [
    [0, {}],
    [2, { ...swing(-56, 4, 18.5, 41, 60, 1, { roll: 40, hr: 22, hl: 9 }), px: -3, pz: -2.5, yaw: -26, twist: -20, hy: 0, on: 0.6, wing: 0.15, ...R(-7, -5, 30, 0, 1.6), ...L(3.8, 4.8, 16, 10) }],
    [4.5, { ...swing(-136, 24, 13.5, 37, 24, 1), px: -9, pz: -4.5, yaw: -48, twist: -38, pitch: -3, bend: -3, side: 6, hy: -6, wing: 0.4, ...R(-9, -5.6, 44), ...L(3.4, 4.8, 8, 26) }],
    [6, { ...swing(-148, 26, 13.5, 37, 24, 1), px: -11, pz: -5.5, yaw: -54, twist: -44, pitch: -5, bend: -5, side: 8, hy: -6, wing: 0.55, ...R(-9, -5.6, 46), ...L(4, 4.8, 6, 34, 0.6) }],
    [7, { ...swing(-112, 30, 15.5, 34, 12, 1), px: 3, pz: -6.5, yaw: -34, twist: -40, pitch: 5, bend: 1, side: 3, hy: -4, wing: 0.8, ...R(-7, -5.6, 44, 14), ...L(18, 5.2, 8, 0, 4) }],
    [8, { ...swing(-34, 32, 15.5, 27.5, -4, 1), px: 19, pz: -7.5, yaw: 4, twist: -4, pitch: 14, bend: 5, side: -3, hy: 0, hp: -4, wing: 1, edge: 1, ...R(-1, -5.6, 42, 32), ...L(27, 5.4, 10) }],
    [9, { ...swing(12, 40, 14.5, 27.5, -2, 1), px: 22, pz: -8, yaw: 20, twist: 12, pitch: 13, bend: 5, side: -4, hy: 2, wing: 1, edge: 1, ...R(-1, -5.6, 40, 44), ...L(27, 5.4, 10) }],
    [11, { ...swing(56, 52, 12.5, 29, 2, 1), px: 21, pz: -7.5, yaw: 32, twist: 24, pitch: 10, bend: 4, side: -4, hy: 5, wing: 0.9, edge: 0.6, ...R(-1, -5.6, 40, 40), ...L(27, 5.4, 10) }],
    [13.5, { ...LEFT, az: 76, px: 15, wing: 0.6 }], [18, LEFT],
    [24, { ...swing(24, 50, 13.5, 35, 58, 1, { roll: 60, hr: 26, hl: 12 }), px: 6, pz: -2, yaw: 8, twist: 4, on: 0.3, wing: 0.12, ...L(12, 5, 14, 0, 2.6), ...R(-3, -5, 30, 10) }], [30, {}],
  ] },
  // REAP TWO: the blade turned over in her hands; the left foot goes back under her, the right strides through, and it comes back the same way, the point first again
  tap2: { n: 32, hit: 9, next: 19, cut: [7.2, 12], keys: [
    [0, LEFT],
    [3, { ...LEFT, ...swing(92, 60, 12.5, 37, 26, 1, { roll: 90 }), px: 4, yaw: 40, twist: 30, pitch: -2, bend: -3, side: -6, hy: 5, wing: 0.35, ...L(10, 6, 26, 0, 3.4), ...R(-1, -5.6, 34, 6) }],
    [6, { ...swing(116, 60, 12.5, 38, 26, -1), px: -5, pz: -4.5, yaw: 50, twist: 38, pitch: -4, bend: -4, side: -9, hy: 6, wing: 0.55, ...L(-9, 6, 44), ...R(3, -5.2, 8, 24) }],
    [7, { ...swing(122, 60, 12.5, 37, 24, -1), px: -7, pz: -5.5, yaw: 52, twist: 40, pitch: -4, bend: -4, side: -9, hy: 6, wing: 0.65, ...L(-9, 6, 46), ...R(4, -5.2, 6, 34, 0.8) }],
    [8, { ...swing(94, 56, 13.5, 34, 12, -1), px: 6, pz: -6.5, yaw: 32, twist: 36, pitch: 5, bend: 1, side: -4, hy: 4, wing: 0.85, ...L(-7, 6, 44, 14), ...R(18, -5.4, 8, 0, 4) }],
    [9, { ...swing(34, 40, 15.5, 27.5, -3, -1), px: 19, pz: -7.5, yaw: -2, twist: 8, pitch: 14, bend: 5, side: 3, hy: 0, hp: -4, wing: 1, edge: 1, ...L(-1, 6, 42, 32), ...R(27, -5.4, 10) }],
    [10, { ...swing(-14, 32, 15.5, 27.5, -1, -1), px: 22, pz: -8, yaw: -20, twist: -10, pitch: 13, bend: 5, side: 4, hy: -2, wing: 1, edge: 1, ...L(-1, 6, 40, 44), ...R(27, -5.4, 10) }],
    [12, { ...swing(-60, 26, 14.5, 30, 4, -1), px: 20, pz: -7, yaw: -30, twist: -22, pitch: 9, bend: 3, side: 4, hy: -5, wing: 0.9, edge: 0.6, ...L(-1, 6, 40, 38), ...R(27, -5.4, 10) }],
    [14.5, { ...RIGHT, az: -86, px: 15, wing: 0.6, ...L(-1, 6, 42, 28) }], [19, { ...RIGHT, ...L(-1, 6, 42, 24) }],
    [26, { ...swing(-24, 12, 18.5, 37, 64, -1, { roll: 120, hr: 24, hl: 12 }), px: 4, pz: -2, yaw: -8, twist: -6, on: 0.3, wing: 0.12, ...R(10, -5, 16, 0, 2.6), ...L(0, 5.2, 26, 10) }], [32, {}],
  ] },
  // REAP THREE: up on her toes and back over her head; then all of her comes down behind it, the point first, and she hauls it home against her front foot
  tap3: { n: 32, hit: 9, next: 19, cut: [6.8, 9.8], keys: [
    [0, { ...RIGHT, yaw: -20 }],
    [1.5, { ...swing(-60, 12, 18, 38, 40, -1, { roll: 150, hr: 24, hl: 12 }), px: 4, pz: -3, yaw: -16, twist: -14, pitch: 0, hy: -3, wing: 0.35, ...R(16, -5.6, 14, 0, 2.6), ...L(-3, 5.6, 38, 12) }],
    [3, { az: -30, el: 80, roll: 110, gx: 13, gy: -11, gz: 44, hr: 23, hl: 11, on: 1, px: -1, pz: -1.4, yaw: -14, twist: -10, pitch: -3, bend: -3, wing: 0.5, ...R(2, -6, 20, 0, 3), ...L(-6, 5.6, 34, 4) }],
    [6, { az: 0, el: 150, roll: 90, gx: 4.5, gy: -5.5, gz: 51.5, hr: 28, hl: 17, on: 1, px: -8, pz: 1.4, yaw: -8, twist: -8, pitch: -12, bend: -12, hp: 2, wing: 0.9, ...R(-9, -6, 26, 26), ...L(-7, 5.6, 18, 34) }],
    [7, { az: 0, el: 146, roll: 90, gx: 5.5, gy: -5.5, gz: 52, hr: 28, hl: 17, on: 1, px: -7, pz: 1.8, yaw: -6, twist: -6, pitch: -11, bend: -11, hp: 1, wing: 1, ...R(-9, -6, 26, 32), ...L(-4, 5.6, 14, 38, 1.2) }],
    [8, { az: 0, el: 104, roll: 90, gx: 12, gy: -5.5, gz: 49.5, hr: 28, hl: 16, on: 1, px: 7, pz: -1.5, pitch: 6, bend: 2, wing: 1, ...R(-7, -6, 26, 28), ...L(18, 5.4, 10, 0, 5) }],
    [9, { az: 9, el: 27, roll: 90, gx: 16.5, gy: -8, gz: 31, hr: 28, hl: 17, on: 1, px: 21.5, pz: -8, yaw: 4, twist: 4, pitch: 17, bend: 7, hp: -8, wing: 0.9, edge: 1, ...R(0, -6, 26, 44), ...L(27, 5.4, 10) }],
    [10.5, { az: 10, el: 19, roll: 90, gx: 15.5, gy: -8, gz: 29, hr: 28, hl: 17, on: 1, px: 22.5, pz: -9, yaw: 5, twist: 5, pitch: 18, bend: 8, hp: -8, wing: 0.8, edge: 1, ...R(0, -6, 26, 48), ...L(27, 5.4, 10) }],
    [14, { az: 9, el: 26, roll: 90, gx: 9.5, gy: -8.5, gz: 33, hr: 30, hl: 20, on: 1, px: 8, pz: -7, yaw: -16, twist: -12, pitch: -8, bend: -5, hp: 0, wing: 0.5, ...R(0, -6, 34, 8), ...L(25, 5.4, 10) }],
    [19, { az: 7, el: 34, roll: 90, gx: 11, gy: -8.5, gz: 34, hr: 30, hl: 20, on: 1, px: 8, pz: -6, yaw: -12, twist: -8, pitch: -4, bend: -3, wing: 0.3, ...R(0, -6, 32), ...L(25, 5.4, 10) }],
    [24, { az: 2, el: 62, roll: 90, gx: 15, gy: -9, gz: 35, hr: 28, on: 0.3, pz: -2, px: 3, wing: 0.15, ...L(12, 5, 14, 0, 3), ...R(-2, -5, 26, 6) }], [28, { az: 0, el: 82, roll: 90, gx: 16.5, gy: -7.5, gz: 36.5, hr: 33, on: 0.2, pz: -1.2, wing: 0.05 }], [32, {}],
  ] },
  // SHE SENDS OUT HER DEAD: the hand with the soul drawn back to her shoulder, then flung forward, a step behind it, the arm straight, her wings thrown open
  hold: { n: 22, hit: 6, keys: [
    [0, {}], [3.5, { lx: 3, ly: 9.5, lz: 38.5, twist: 10, yaw: 4, pitch: -4, bend: -4, hp: -5, px: -3, pz: -1.2, wing: 0.3, ...L(3.8, 4.8, 16, 18) }], [5, { lx: 2, ly: 10, lz: 39.5, twist: 13, yaw: 5, pitch: -6, bend: -5, hp: -5, px: -4.5, pz: -1.4, wing: 0.45, ...L(5, 4.8, 14, 0, 3) }],
    [6, { lx: 20, ly: 9.5, lz: 41, twist: -14, yaw: -7, pitch: 6, bend: 1, hp: -3, px: 6, pz: -3, wing: 0.95, ...L(14, 4.6, 10), ...R(-4.2, -4.4, 20, 26) }], [8, { lx: 20.6, ly: 9.5, lz: 41.4, twist: -16, yaw: -8, pitch: 6, bend: 1, hp: -3, px: 7, pz: -3.4, wing: 1, ...L(14, 4.6, 10), ...R(-4.2, -4.4, 20, 32) }],
    [14, { lx: 19.6, ly: 9.5, lz: 40.6, twist: -11, yaw: -6, pitch: 3, bend: 0, hp: -3, px: 5, pz: -2.6, wing: 0.6, ...L(14, 4.6, 12), ...R(-4.2, -4.4, 20, 22) }], [18, { lx: 14, ly: 10, lz: 37, px: 2, pz: -1.4, wing: 0.2, ...L(8, 4.7, 16, 0, 2) }], [22, {}],
  ] },
  // THE ROLL, a raven that turns in the air: off both feet, crown first, round the haft she holds level, whose blade keeps its point the way she goes; her wings fly open and beat once
  // right round her; the boots come over after her and she stands on both of them, the wings still out
  roll: { n: 14, hung: true, keys: [
    [0, { ...BAR, el: 90 }],
    [1.2, { ...BAR, el: 26, gx: 16, gz: 37, hr: 40, hl: 26, on: 0.8, tumble: 10, roll: -10, shut: 0.3, pitch: 22, bend: 8, pz: -8, px: 1, hp: -14, wing: 0.6, beat: -0.7, wz: 3, sx: -5, ...L(11, 5, 8), ...R(-9, -4.6, 14, 42) }],
    [3, { ...BAR, ...HELD, tumble: 84, roll: -84, air: -10, shut: 0.8, pitch: -4, bend: -10, hp: -34, pz: 6, px: 0, wing: 1, beat: -0.1, bx: -4, lfx: -4, lfy: 3.4, lfz: 9, lfp: -66, lfo: 8, rfx: -8, rfy: -3.4, rfz: 11, rfp: -66, rfo: 8 }],
    [5, { ...BAR, ...HELD, tumble: 176, roll: -176, air: -5, shut: 1, pitch: 6, bend: 22, hp: 8, pz: 8, wing: 1, beat: 0.75, lfx: 12, lfy: 4.6, lfz: 19, lfp: -30, lfo: 12, rfx: 8, rfy: -4.6, rfz: 17, rfp: -34, rfo: 12 }],
    [7, { ...BAR, ...HELD, tumble: 262, roll: -262, air: -6, shut: 0.8, pitch: 4, bend: 16, hp: 6, pz: 6, wing: 0.8, beat: -0.2, lfx: 20, lfy: 4.8, lfz: 18, lfp: -6, lfo: 12, rfx: 15, rfy: -4.8, rfz: 14, rfp: -12, rfo: 12 }],
    [8.6, { ...BAR, ...HELD, tumble: 324, roll: -324, air: -4, shut: 0.4, pitch: 8, bend: 12, hp: -4, pz: 0, wing: 1, beat: -0.3, wz: 4, lfx: 13, lfy: 5.4, lfz: 5, lfp: 8, lfo: 14, rfx: 7, rfy: -5.4, rfz: 3, rfp: 0, rfo: 16 }],
    [10, { ...BAR, ...HELD, el: 14, tumble: 360, roll: -360, shut: 0.55, pitch: 20, bend: 12, hp: -14, pz: -11, px: 1, wing: 1, beat: -0.12, wz: 5, flare: 1.35, sz: 4, ...L(9, 6.4, 16), ...R(-5, -6.2, 26, 18) }],
    // (the scythe goes up again before her, not past her face)
    [12, { az: -62, roll: -332, el: 38, gx: 16, gz: 37, hr: 39, hl: 25, on: 0.7, tumble: 360, shut: 0.3, pitch: 8, bend: 2, hp: -6, pz: -4.5, wing: 0.7, beat: -0.05, wz: 2, flare: 1.14, sz: 1, ...L(7, 5.6, 17), ...R(-4.6, -5.4, 22, 8) }],
    [13, { az: -20, roll: -290, el: 68, gz: 37, hr: 37, hl: 23, on: 0.25, tumble: 360, shut: 0.12, pitch: 3, pz: -2.4, wing: 0.38, beat: -0.02, wz: 1, flare: 1.06, ...L(5.2, 5.2, 18), ...R(-4.4, -4.8, 20, 3) }],
    [14, { az: 0, roll: -270, el: 90, tumble: 360, wing: 0.1 }],
  ] },
  // HER END: thrown back a step, she catches herself, and sits down as on a throne: her back straight, her chin up, the scythe upright beside her; she sits a while; then she goes, from the hem
  // upward, in feathers. The scythe stands a moment longer than she does, and falls; her crown stays.
  fall: { n: 60, hung: true, keys: [
    [0, {}], [2, { px: -7, pz: -1.6, pitch: -13, bend: -10, hp: 13, yaw: 5, gx: 14, lx: 6, ly: 14, lz: 40, wing: 0.55, sx: 5, wx: 4, flare: 1.1, ...L(5, 5, 14, 0, 3.4), ...R(-7, -5, 26, 18) }],
    [6, { px: -7, pz: -5, pitch: -5, bend: -6, hp: 2, gx: 16, lx: 9, ly: 12, lz: 34, wing: 0.6, sx: 2, wz: 3, ...L(1, 5.2, 16), ...R(-12, -5.2, 28, 22) }],
    [15, SEAT], [18, { ...SEAT, pz: -11.2 }], [27, { ...SEAT, pz: -11.8, hp: -6 }], [31, { ...SEAT, hp: -5, gone: 0.06 }], [43, { ...SEAT, hp: 1, gone: 0.52 }],
    // (nobody holds it now: about its foot)
    [44, { ...SEAT, ...FOOT, hp: 2, el: 90, gone: 0.57 }], [48, { ...SEAT, ...FOOT, hp: 2, el: 84, az: -10, roll: 82, gone: 0.76 }], [52, { ...SEAT, ...FOOT, el: 52, az: -26, roll: 44, gone: 0.92 }], [55, { ...SEAT, ...FOOT, el: 3, az: -34, roll: 2, gone: 1 }],
    [56.5, { ...SEAT, ...FOOT, el: 9, az: -35, roll: 6, gone: 1 }], [58, { ...SEAT, ...FOOT, el: 3, az: -36, roll: 2, gone: 1 }], [60, { ...SEAT, ...FOOT, el: 3, az: -36, roll: 2, gone: 1 }],
  ] },
  big_in: { n: 12, keys: [[0, {}], [5, { az: -14, el: 124, roll: 92, gx: 5, gy: -10, gz: 42, hr: 26, hl: 12, on: 0.8, yaw: -13, twist: -10, pz: -0.5, pitch: -3, wing: 0.3, ...L(7, 5.6, 18, 0, 2.4) }], [10, { ...STEP(0), pz: -4 }], [12, STEP(0)]] },
  big_0: lifts(0, 0), big_1: lifts(1, 0.15), big_2: lifts(2, 0.45), big_3: lifts(3, 1),
  // (from one step to the next: her dead fall, their bones climb, and the weight comes on her)
  big_up1: { n: 6, keys: [[0, STEP(0)], [3, { ...STEP(1), grow: 0.7, pz: -7.5 }], [6, STEP(1)]] },
  big_up2: { n: 6, keys: [[0, STEP(1)], [3, { ...STEP(2), grow: 1.7, pz: -9.5 }], [6, STEP(2)]] },
  big_up3: { n: 6, keys: [[0, STEP(2)], [3, { ...STEP(3), grow: 2.7, pz: -11 }], [6, STEP(3)]] },
  big_go1: throwing(1), big_go2: throwing(2), big_go3: throwing(3),
  big_wait: { n: 16, loop: true, hung: true, keys: [[0, { ...AWAITS, sx: -1 }], [8, { ...AWAITS, pz: -4.8, gz: 38.8, lz: 35.8, sx: -1, wing: 0.36 }], [16, { ...AWAITS, sx: -1 }]] },
  // (it comes home to her hand and its weight turns her half round)
  big_end: { n: 20, hit: 1, keys: [
    [0, AWAITS], [0.9, AWAITS], [1, { ...AWAITS, thrown: 0, el: 84, hr: 30 }],
    [3, { gx: 10, gy: -9, gz: 39, el: 104, px: 6, pz: -5, yaw: -14, twist: -10, pitch: -8, bend: -4, lx: 8, ly: 9, lz: 34, wing: 0.5, ...L(24, 5.4, 10, 0, 1.5), ...R(0, -6, 34) }], [7, { gx: 13, gy: -8, gz: 37, el: 96, px: 3, pz: -3, yaw: -8, twist: -6, pitch: -4, bend: -2, wing: 0.3, ...L(12, 5.4, 12, 0, 2), ...R(0, -6, 32) }], [13, { px: 0, pz: -1.4, wing: 0.1, ...L(4.5, 4.8, 16), ...R(-2, -5, 24, 0, 1.6) }], [20, {}],
  ] },
  struck_f: { n: 11, keys: [[0, {}], [1.5, { px: -7, pz: -2, pitch: -12, bend: -10, hp: 10, yaw: 6, gx: 11.5, gz: 38, wing: 0.55, ...R(-13, -5, 24), ...L(2, 4.8, 14, 0, 2) }], [3, { px: -8, pz: -3, pitch: -9, bend: -6, hp: -8, yaw: 6, gx: 11.5, wing: 0.6, ...R(-13, -5, 24), ...L(1, 4.8, 14) }], [7, { px: -2, pz: -2, pitch: 4, bend: 2, yaw: -4, wing: 0.25, ...R(-9, -4.8, 22, 0, 1.4), ...L(3, 4.8, 16) }], [11, {}]] },
  struck_b: { n: 11, keys: [[0, {}], [1.5, { px: 7, pz: -2.5, pitch: 11, bend: 8, hp: -12, yaw: -6, gx: 15, gz: 33, wing: 0.55, ...L(14, 4.8, 12, 0, 1), ...R(-4.2, -4.4, 18, 24) }], [3, { px: 8, pz: -3.5, pitch: 9, bend: 5, hp: 6, yaw: -6, gx: 15, gz: 34, wing: 0.6, ...L(15, 4.8, 12), ...R(-4.2, -4.4, 18, 28) }], [7, { px: 2, pz: -1.5, pitch: -4, bend: -3, yaw: 4, wing: 0.25, ...L(9, 4.8, 16, 0, 1.4) }], [11, {}]] },
};
/** What a blow leaves of the ground under her: how far the game's floor goes by in one round of her steps, in tiles (39.19 dots to a tile). */
export const STRIDES = { run: (RUN * PACE) / 39.19, town_walk: (RUN * PACE) / 39.19 } as const;

// --- READ: a line through the keys that never goes past them; and her cloth, her feathers and her braid, which come after her on springs of their own
const FIELDS = Object.keys(RREST) as (keyof RPose)[];
type Curve = { t: number[]; v: number[]; d: number[] };
const curves = new Map<string, Record<string, Curve>>();
function curve(t: number[], v: number[], loop: boolean): Curve {
  const n = t.length, s = v.slice(1).map((x, i) => (x - v[i]) / Math.max(1e-6, t[i + 1] - t[i])), d = new Array<number>(n).fill(0);
  const lean = (a: number, b: number, ha: number, hb: number): number => (a * b <= 0 ? 0 : (3 * (ha + hb)) / ((2 * hb + ha) / a + (hb + 2 * ha) / b));
  for (let i = 1; i < n - 1; i++) d[i] = lean(s[i - 1], s[i], t[i] - t[i - 1], t[i + 1] - t[i]);
  if (loop && n > 2) d[0] = d[n - 1] = lean(s[n - 2], s[0], t[n - 1] - t[n - 2], t[1] - t[0]);
  return { t, v, d };
}
function keyed(name: string, f: number): RPose {
  const m = RAVEN_MOVES[name];
  let c = curves.get(name);
  if (!c) { c = {}; for (const k of FIELDS) c[k] = curve(m.keys.map((q) => q[0]), m.keys.map((q) => q[1][k] ?? RREST[k]), !!m.loop); curves.set(name, c); }
  const x = m.loop ? ((f % m.n) + m.n) % m.n : Math.max(0, Math.min(m.keys[m.keys.length - 1][0], f)), out = {} as RPose;
  for (const k of FIELDS) {
    const q = c[k];
    let i = 0;
    while (i < q.t.length - 2 && x >= q.t[i + 1]) i++;
    if (k === 'thrown') { out[k] = q.v[x >= q.t[q.t.length - 1] ? q.t.length - 1 : i]; continue; }
    const h = q.t[i + 1] - q.t[i], u = (x - q.t[i]) / h, a = u * u, e = a * u;
    out[k] = q.v[i] * (2 * e - 3 * a + 1) + q.d[i] * h * (e - 2 * a + u) + q.v[i + 1] * (3 * a - 2 * e) + q.d[i + 1] * h * (e - a);
  }
  return out;
}
type Trail = Pick<RPose, 'sx' | 'sy' | 'sz' | 'wind' | 'flare' | 'wx' | 'wy' | 'wz' | 'bx' | 'by'>;
const TRAIL = ['sx', 'sy', 'sz', 'wind', 'flare', 'wx', 'wy', 'wz', 'bx', 'by'] as const;
const trails = new Map<string, Trail[]>();
const lim = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
function trail(name: string): Trail[] {
  let c = trails.get(name);
  if (c) return c;
  const m = RAVEN_MOVES[name], at0 = keyed(name, 0), H = 1 / 120, spring = (k: number, d: number, x0: number): { x: number; v: number; go: (to: number) => void } => { const s = { x: x0, v: 0, go: (to: number): void => { s.v += (k * (to - s.x) - d * s.v) * H; s.x += s.v * H; } }; return s; };
  // (the velvet; the feathers, lighter and slower to settle; the braid)
  const X = spring(260, 15, at0.px), Y = spring(260, 15, at0.py), W = spring(210, 17, at0.yaw * 0.8), Z = spring(170, 13, at0.pz * 0.4), FX = spring(150, 15, at0.px), FY = spring(150, 15, at0.py), FZ = spring(120, 11, at0.pz), BX = spring(190, 9, at0.px), BY = spring(190, 9, at0.yaw);
  c = [];
  for (let f = 0; f < m.n; f++) {
    const p = keyed(name, f);
    c.push({ sx: lim(X.x - p.px, -11, 11), sy: lim(Y.x - p.py, -8, 8), sz: lim(Z.x - p.pz * 0.4, -3, 7) + Math.max(0, -p.pz) * 0.12, wind: lim(W.x - p.yaw, -80, 80), flare: Math.min(1.5, 1 + Math.abs(W.v) * 0.0003 + Math.max(0, Z.x - p.pz * 0.4) * 0.04 + Math.max(0, -p.pz) * 0.008),
      wx: lim(FX.x - p.px, -11, 7), wy: lim(FY.x - p.py - 0.05 * W.v * 0.2, -7, 7), wz: lim(FZ.x - p.pz, -3, 7), bx: lim((BX.x - p.px) * 0.8, -7, 6), by: lim((BY.x - p.yaw) * -0.09, -6, 6) });
    for (let i = 0; i < 4; i++) { const q = keyed(name, f + i / 4); X.go(q.px); Y.go(q.py); W.go(q.yaw); Z.go(q.pz * 0.4); FX.go(q.px); FY.go(q.py); FZ.go(q.pz); BX.go(q.px); BY.go(q.yaw); }
  }
  trails.set(name, c);
  return c;
}
/** HER WHOLE POSE in a picture of a move. (Where the haft's foot would go into the floor her hands slide down it: it stands on the floor.) */
export function ravenPose(name: string, f: number): RPose {
  let p = keyed(name, f);
  if (!RAVEN_MOVES[name].hung) {
    const c = trail(name), i = Math.max(0, Math.min(c.length - 1, f)), a = c[Math.floor(i)], b = c[Math.min(c.length - 1, Math.floor(i) + 1)], k = i - Math.floor(i);
    p = { ...p, ...(Object.fromEntries(TRAIL.map((q) => [q, a[q] + (b[q] - a[q]) * k])) as unknown as Trail) };
  }
  const up = Math.sin(p.el * D), foot = p.gz + p.pz - p.hr * up - 2.2;
  return foot < 0 && up > 0.35 && !p.thrown ? { ...p, hr: p.hr + foot / up, hl: p.hl + foot / up } : p;
}
/** The clock of what drifts on her: once round in a loop, half a turn a second else. */
export const ravenClock = (name: string, f: number): number => (RAVEN_MOVES[name].loop ? (f / RAVEN_MOVES[name].n) % 1 : (f / 60) % 1);
export function paintRavenMove(name: string, t: number, side: WuSide, a: RAround = {}, c: Canvas = RCANVAS, rim?: string | null): RPainted {
  const f = t * 30, still = RAVEN_MOVES[name].loop && name !== 'run' && name !== 'town_walk' ? { p: ravenPose(name, 0), a: { t: 0, ...a } } : undefined;
  // (as she sends for her dead the soul leaps up in her hand)
  const flame = name === 'hold' ? 1 + 0.75 * Math.max(0, Math.min(1, (f - 4) / 2)) * Math.max(0, Math.min(1, (20 - f) / 8)) : 1;
  return paintRaven(ravenPose(name, f), side, { t: ravenClock(name, f), flame, bare: name.startsWith('town'), ...a }, c, rim, still);
}
/** Where her blade's edge is at a moment of a move, root to tip (what it sweeps is made of it). */
export const ravenEdgeAt = (name: string, f: number): V3[] => ravenEdge(ravenPose(name, f));
export { HAFT, ravenBladeLine, ravenBones };
