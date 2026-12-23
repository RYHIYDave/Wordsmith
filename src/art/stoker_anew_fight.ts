// THE STOKER'S MOVES (23 Dec 2026, the owner's pick: “Fewer moves, but wilder”; then: “He needs just a shovel slam. That fire spin happens too often.”), painted by art/stoker_anew.ts, played by godot/scripts/stoker_anew_rules.gd:
//   THE SLAM (`slam`; `slamB`, between two of his ways), his everyday blow: up over his head in both fists, on his toes; and its flat straight down with all of him.
//   THE SHOVEL, in two: THE TWO SWIPES (`attack` to its second swing, `settle`), now and then; THE GREAT TURN (`coil`, then `attack` from its second swing), rare (`attack`): into his own belly, out heaped; LEFT with a step, RIGHT with another, and once ALL THE WAY ROUND on one foot, leaning out against it
//     like a man who throws the hammer; the shovel sticks in the floor and he hangs on it.
//   THE RUNAWAY ENGINE: his doors slam, a foot scrapes, he lies down on the air (`start`); runs (`run`); round on his heel at a wall and back (`wheel`); into it,
//     thrown back, down on his backside (`crash`); or sideways on his iron soles to a halt (`brake`), the shovel cocked for the first of them.
//   THE BLOWOUT: the shovel into the floor, his own doors in his fists, he swells (`swell`); tears them open and is turned by his own fire (`jet`: a quarter of
//     the turn, the feet the same each quarter); a cough, and he looks into himself (`cough`).
// He TURNS in his pictures (`spin`, degrees to his left) and GOES over the floor (`root`, his lengths before him and to his left): the game carries him so far, his
// feet are planted on the floor he goes over. Times are seconds.
import { clamp, mixn, sm } from './gking_anew';
import type { StokeSay } from './stoker_anew';
import { ST_KEY0, track } from './stoker_moves';
import type { Plan, StKey } from './stoker_moves';
import { ST_REST } from './stoker';
import type { Bones, Skeleton } from './skeleton';

const R = ST_REST as unknown as Record<string, number>, D = Math.PI / 180, TAU = Math.PI * 2;
/** His lengths to a tile (art/new_mobs3.ts TILE3). */
export const TILE = 39.191835884530846;
type P = Partial<Bones>;
type Fn = (t: number) => number;
const ramp = (t: number, a: number, b: number): number => sm((t - a) / (b - a));
const tr = (keys: readonly (readonly [number, number])[]): Fn => track(keys);
const zero: Fn = () => 0;
export interface Fight {
  long: number; loop?: boolean; plan: Plan; slow?: readonly (readonly [number, number, number?])[];
  spin?: Fn; root?: (t: number) => [number, number]; feet: (t: number) => P;
  say: (t: number, s: Skeleton) => Partial<StokeSay>;
  /** While the blade's way is torn into the air behind it. */
  smear?: readonly (readonly [number, number])[];
  /** Whether the shovel may stand in the floor; and it stands where he drove it from `[let go, taken]`. */
  dig?: (t: number) => boolean; stuck?: readonly [number, number];
  /** The air he runs through, lengths a second (what hangs streams behind). */
  air?: Fn; fps?: number;
}

// --- FEET: each planted on the floor, or carried with him; from the one to the next with a lift ------------------------------------------------------------------
interface Step { at: readonly [number, number]; to: readonly [number, number, number]; up?: number; pitch?: number; local?: boolean; z?: number; /** how long after it lands he stands squarest over it */ over?: number }
const HOME = { L: [R.lfx, R.lfy, R.lft], R: [R.rfx, R.rfy, R.rft] } as const;
/** The bones' own feet stand at their hips: this is where those are, so that a foot can turn round the middle of him. */
const STANCE = { L: 14.3, R: -14.3 } as const;
function feetOf(spin: Fn, root: (t: number) => [number, number], L: readonly Step[], Rr: readonly Step[], first?: { L?: readonly [number, number, number]; R?: readonly [number, number, number] }): (t: number) => P {
  type Spot = { local: boolean; x: number; y: number; w: number; p: number; z: number };
  const out = (q: readonly [number, number, number], S: number, T: number): Spot => { const a = spin(T) * D, [rx, ry] = root(T), x = q[0], y = q[1] + S; return { local: false, x: rx + x * Math.cos(a) - y * Math.sin(a), y: ry + x * Math.sin(a) + y * Math.cos(a), w: q[2] + spin(T), p: 0, z: 0 }; };
  const near = (s: Spot, t: number): { x: number; y: number; w: number; p: number; z: number } => {
    if (s.local) return s;
    const a = -spin(t) * D, [rx, ry] = root(t), x = s.x - rx, y = s.y - ry;
    return { x: x * Math.cos(a) - y * Math.sin(a), y: x * Math.sin(a) + y * Math.cos(a), w: s.w - spin(t), p: s.p, z: s.z };
  };
  const one = (f: 'L' | 'R', steps: readonly Step[]): ((t: number) => [number, number, number, number, number]) => {
    const S = STANCE[f], spots: { t0: number; t1: number; up: number; pitch: number; s: Spot }[] = [{ t0: -1, t1: -1, up: 0, pitch: 0, s: out(first?.[f] ?? HOME[f], S, 0) }];
    for (const q of steps) spots.push({ t0: q.at[0], t1: q.at[1], up: q.up ?? 5, pitch: q.pitch ?? 0, s: q.local ? { local: true, x: q.to[0], y: q.to[1] + S, w: q.to[2], p: q.pitch ?? 0, z: q.z ?? 0 } : out(q.to, S, q.at[1] + (q.over ?? 0.05)) });
    return (t) => {
      let i = 0;
      while (i + 1 < spots.length && t >= spots[i + 1].t0) i++;
      const b = spots[i], q = near(b.s, t);
      if (t >= b.t1 || i === 0) return [q.x, q.y - S, q.w, q.z, q.p];
      const a = near(spots[i - 1].s, t), u = clamp((t - b.t0) / (b.t1 - b.t0)), k = sm(u), h = b.up * Math.sin(Math.PI * u) ** 0.8;
      return [mixn(a.x, q.x, k), mixn(a.y, q.y, k) - S, mixn(a.w, q.w, k), mixn(a.z, q.z, k) + h, mixn(a.p, q.p, k) + (b.s.local ? 0 : (18 * (1 - u) - 10 * u) * Math.sin(Math.PI * u))];
    };
  };
  const l = one('L', L), r = one('R', Rr);
  return (t) => { const a = l(t), b = r(t); return { lfx: a[0], lfy: a[1], lft: a[2], lfz: a[3], lfp: a[4], rfx: b[0], rfy: b[1], rft: b[2], rfz: b[3], rfp: b[4] } as P; };
}
const since = (t: number, t0: number, k: number): { k: number; since: number } | null => (t >= t0 && t < t0 + 0.6 ? { k, since: t - t0 } : null);
const first = (...q: ({ k: number; since: number } | null)[]): { k: number; since: number } | null => q.reduce((a, b) => (b && (!a || b.since < a.since) ? b : a), null);

// === THE SHOVEL ===================================================================================================================================================
/** Struck into his belly at `in`; out at `out`; cocked at `cock`; left, right, round, each from the picture it begins to the one it is done; stuck; up again. */
export const SHOVEL_T = { in: 0.16, out: 0.38, cock: 0.66, left: [0.74, 0.9], right: [1.12, 1.27], round: [1.36, 2.17], stuck: 2.2, up: 3.0, long: 3.4 } as const;
const spinS = tr([[0, 0], [0.4, 0], [0.62, -50], [0.72, -54], [0.76, -44], [0.88, 54], [1.0, 76], [1.1, 79], [1.14, 66], [1.26, -46], [1.4, -128], [1.6, -262], [1.8, -400], [2.0, -522], [2.14, -578], [2.2, -585], [3.4, -585]]);
const rootS = (t: number): [number, number] => [24 * ramp(t, 0.68, 0.88) + 26 * ramp(t, 1.06, 1.26) + 22 * ramp(t, 1.4, 2.15), 0];
const SHOVEL = ((): Fight => {
  const T = SHOVEL_T;
  const IN: StKey = { body: { pz: R.pz - 13, px: 1, pitch: 9, bend: 17, yaw: 6, twist: 6, hunch: 24, faceUp: -20, faceTurn: -8 }, grip: [56, -19, 62], az: 141, el: -4, hold: 52, face: [0.15, 0.2, 1], left: [23, -9, -24], wl: [-0.2, 1, 0.35], wr: [-0.4, -1, 0.1] };
  const ON: Partial<StKey> = { on: 1, al: 4, wl: [-0.2, 1, 0.1], wr: [-0.3, -0.9, -0.2] };
  const COCK: StKey = { body: { pz: R.pz - 15, px: -9, pitch: 6, bend: 8, yaw: -10, twist: -34, side: -6, roll: -4, hunch: 14, faceUp: 4, faceTurn: 54 }, grip: [8, -45, 58], az: -74, el: -10, hold: 32, face: [0, 0, 1], ...ON };
  const plan: Plan = { long: T.long, keys: [
    [0, {}],
    [0.08, { body: { pz: R.pz - 2, px: -3, pitch: -4, bend: -6, yaw: 10, twist: 10, side: 3, hunch: 6, faceUp: 2 }, grip: [42, -36, 74], az: 92, el: 2, hold: 38, left: [18, 2, -30], wl: [-0.2, 1, 0.2], wr: [-0.4, -0.9, 0] }],
    [T.in, IN], [0.23, { ...IN, body: { ...IN.body, pz: R.pz - 15, bend: 19 } }],
    [0.3, { ...IN, body: { ...IN.body, pz: R.pz - 12, yaw: -3, roll: -5, side: -4 }, grip: [56, -21, 62], el: -7 }],
    // (ripped out, heaped, rearing; and round behind him in the same haul)
    [T.out, { body: { pz: R.pz + 1, px: -7, pitch: -10, bend: -14, yaw: -8, twist: -12, hunch: 4, faceUp: 8, faceTurn: 14 }, grip: [48, -36, 86], az: 152, el: 6, hold: 40, face: [0.2, 0, 1], left: [22, 10, -20], wl: [-0.2, 1, 0.1], wr: [-0.4, -0.9, 0] }],
    [0.52, { body: { pz: R.pz - 5, px: -8, pitch: -2, bend: -2, yaw: -12, twist: -26, side: -3, hunch: 9, faceUp: 6, faceTurn: 34 }, grip: [30, -52, 74], az: 200, el: 2, hold: 36, face: [0, 0, 1], left: [24, -10, -16], on: 0.4, al: 4, wl: [-0.2, 1, 0.1], wr: [-0.3, -0.9, -0.1] }],
    [T.cock, { ...COCK, az: 286 }], [0.72, { ...COCK, az: 284, body: { ...COCK.body, pz: R.pz - 16.5, twist: -38 } }],
    // LEFT: flat, at a man's chest
    [0.78, { body: { pz: R.pz - 9, px: 4, pitch: 4, bend: 4, yaw: 4, twist: -26, side: -4, roll: -4, hunch: 10, faceUp: 4, faceTurn: 30 }, grip: [36, -36, 50], az: 312, el: -12, hold: 32, face: [0, 0, 1], ...ON }],
    [0.84, { body: { pz: R.pz - 5, px: 12, pitch: 2, bend: 0, yaw: 8, twist: 14, side: 3, hunch: 6, faceUp: 6, faceTurn: 2 }, grip: [48, -8, 50], az: 366, el: -13, hold: 30, face: [0, 0, 1], ...ON }],
    [0.9, { body: { pz: R.pz - 6, px: 13, pitch: 0, bend: -4, yaw: 10, twist: 34, side: 6, roll: 4, hunch: 6, faceUp: 8, faceTurn: -20 }, grip: [36, 22, 52], az: 414, el: -9, hold: 28, face: [0, 0.1, 1], ...ON }],
    // (it carries him on; he sinks, and is already on his way back)
    [1.0, { body: { pz: R.pz - 12, px: 5, pitch: 4, bend: 6, yaw: 12, twist: 42, side: 8, roll: 7, hunch: 14, faceUp: 0, faceTurn: -50 }, grip: [24, 34, 58], az: 432, el: -10, hold: 28, face: [0, -0.2, 1], ...ON }],
    [1.1, { body: { pz: R.pz - 18, px: 2, pitch: 9, bend: 12, yaw: 6, twist: 40, side: 7, roll: 6, hunch: 20, faceUp: -2, faceTurn: -52 }, grip: [24, 34, 47], az: 434, el: -18, hold: 28, face: [0, -0.35, 1], ...ON }],
    // RIGHT: lower, the edge along the floor
    [1.16, { body: { pz: R.pz - 18, px: 10, pitch: 12, bend: 14, yaw: -4, twist: 22, side: 4, hunch: 20, faceUp: 0, faceTurn: -26 }, grip: [42, 20, 42], az: 398, el: -22, hold: 26, face: [0, -0.4, 1], ...ON }],
    [1.21, { body: { pz: R.pz - 16, px: 14, pitch: 11, bend: 12, yaw: -8, twist: -10, side: -3, hunch: 16, faceUp: 4, faceTurn: 0 }, grip: [50, -8, 42], az: 354, el: -22, hold: 24, face: [0, -0.4, 1], ...ON }],
    [1.27, { body: { pz: R.pz - 10, px: 11, pitch: 4, bend: 2, yaw: -10, twist: -34, side: -6, roll: -5, hunch: 8, faceUp: 8, faceTurn: 24 }, grip: [32, -38, 46], az: 306, el: -14, hold: 20, face: [0, -0.2, 1], ...ON, al: 8 }],
    // ROUND: the weight has him: his arms go out to their whole length, his fists run to the end of the haft, he lies back against it on one leg
    [1.42, { body: { pz: R.pz - 5, px: -2, pitch: -10, bend: -8, yaw: -8, twist: -22, side: 4, roll: 6, hunch: 0, shrug: 0, faceUp: 8, faceTurn: 20 }, grip: [43, -26, 58], az: 322, el: -13, hold: 10, face: [0, 0, 1], on: 1, al: 16, wl: [-0.2, 1, 0], wr: [-0.2, -0.9, -0.2] }],
    [1.6, { body: { pz: R.pz - 4, px: -16, pitch: -30, bend: -14, yaw: 0, twist: -10, side: 7, roll: 12, hunch: -6, shrug: 0, faceUp: 6, faceTurn: 10 }, grip: [38, -12, 66], az: 343, el: -13, hold: 5, face: [0, 0, 1], on: 1, al: 15, wl: [-0.2, 1, 0], wr: [-0.2, -0.9, -0.2] }],
    [1.86, { body: { pz: R.pz - 5, px: -21, pitch: -37, bend: -16, yaw: 0, twist: -4, side: 6, roll: 14, hunch: -8, shrug: 0, faceUp: 4, faceTurn: 6 }, grip: [36, -9, 66], az: 351, el: -14, hold: 4, face: [0, 0, 1], on: 1, al: 15, wl: [-0.2, 1, 0], wr: [-0.2, -0.9, -0.2] }],
    [2.04, { body: { pz: R.pz + 1, px: -7, pitch: -16, bend: -14, yaw: 0, twist: -4, side: 0, roll: 2, hunch: -4, shrug: 0.4, faceUp: 14, faceTurn: 4 }, grip: [28, -11, 104], az: 356, el: 42, hold: 4, face: [-0.4, 0, 0.8], on: 1, al: 15, wl: [-0.2, 1, 0], wr: [-0.2, -0.9, -0.2] }],
    // (down into the floor with all of him behind it)
    [T.stuck, { body: { pz: R.pz - 15, px: 10, pitch: 20, bend: 26, yaw: 0, twist: 0, hunch: 22, shrug: 0.6, faceUp: -14, faceTurn: 0 }, grip: [50, -9, 58], az: 359, el: -56, hold: 4, face: [0.8, 0, 0.6], on: 1, al: 13, wl: [-0.1, 1, 0.2], wr: [-0.1, -1, 0.2] }],
    [2.3, { body: { pz: R.pz - 18, px: 8, pitch: 23, bend: 30, yaw: 0, twist: 0, hunch: 28, shrug: 0.9, faceUp: -26, faceTurn: 0 }, grip: [50, -9, 57], az: 359, el: -56, hold: 4, face: [0.8, 0, 0.6], on: 1, al: 11, wl: [-0.1, 1, 0.2], wr: [-0.1, -1, 0.2] }],
    // (hanging on it, puffing)
    ...([[2.45, 1], [2.6, 0], [2.75, 1], [2.9, 0]] as const).map(([t, up]) => [t, { body: { pz: R.pz - 18 + 3.5 * up, px: 8 - up, pitch: 23 - 5 * up, bend: 30 - 8 * up, hunch: 30 - 12 * up, shrug: 1 - 0.7 * up, faceUp: -24 + 12 * up, faceTurn: up ? 7 : -5 }, grip: [50, -9, 57], az: 359, el: -56, hold: 4, face: [0.8, 0, 0.6], on: 1, al: 11, wl: [-0.1, 1, 0.2], wr: [-0.1, -1, 0.2] }] as [number, StKey]),
    [T.up, { body: { pz: R.pz - 15, px: 2, pitch: 14, bend: 18, hunch: 20, shrug: 0.4, faceUp: -10 }, grip: [46, -12, 58], az: 358, el: -55, hold: 4, face: [0.8, 0, 0.6], on: 0.8, al: 11, wl: [-0.1, 1, 0.2], wr: [-0.3, -1, 0] }],
    [3.14, { body: { pz: R.pz - 3, px: -5, pitch: -3, bend: -4, yaw: -4, hunch: 8, faceUp: 4 }, grip: [32, -28, 66], az: 352, el: -30, hold: 4, face: [0.4, 0, 0.9], on: 0, left: [24, 6, -22], wr: [-0.7, -0.8, 0] }],
    [T.long, { az: (ST_KEY0.az as number) + 360 }],
  ] };
  const feet = feetOf(spinS, rootS, [
    { at: [0.06, 0.16], to: [6, 6, 14], up: 5 },
    // (a step into the first; then it is the one he goes round on)
    { at: [0.68, 0.84], to: [16, 3, 10], up: 8, over: 0.06 },
    { at: [1.24, 1.36], to: [0, -12, 0], up: 4, local: true },
    { at: [2.1, 2.2], to: [-12, 6, 22], up: 5 },
    { at: [3.12, 3.28], to: HOME.L, up: 5 },
  ], [
    { at: [0.4, 0.58], to: [-14, -4, -30], up: 6, over: 0.1 },
    { at: [0.88, 1.02], to: [-10, -4, -20], up: 5, over: 0.06 },
    // (another into the second)
    { at: [1.06, 1.2], to: [16, -2, -10], up: 8, over: 0.05 },
    { at: [1.27, 1.48], to: [2, -30, -30], up: 5, local: true, z: 34, pitch: 20 },
    { at: [2.04, 2.18], to: [14, -4, -12], up: 9 },
    { at: [2.98, 3.14], to: HOME.R, up: 5 },
  ]);
  return {
    long: T.long, plan, spin: spinS, root: rootS, feet, slow: [[0.17, 0.7], [2.27, 3.0, 5], [3.0, 3.4, 3]], smear: [[0.74, 0.93], [1.12, 2.2]],
    dig: (t) => (t < 0.4) || (t > 2.12 && t < 3.1),
    say: (t) => {
      const door = ramp(t, 0.1, T.in + 0.02) * (1 - ramp(t, 0.5, 0.62)) + 0.3 * ramp(t, 1.4, 1.7) * (1 - ramp(t, 2.0, 2.2)) + 0.25 * ramp(t, 2.2, 2.24) * (1 - ramp(t, 2.9, 3.1));
      return { heat: 0.55 + 0.75 * ramp(t, 0.08, 0.2) * (1 - 0.55 * ramp(t, 0.5, 0.7)) + 0.25 * ramp(t, 1.3, 1.6) * (1 - ramp(t, 2.1, 2.3)) - 0.42 * ramp(t, 2.25, 2.6) * (1 - ramp(t, 3, 3.3)), doorL: door, doorR: door, load: ramp(t, 0.24, 0.36) * (1 - 0.4 * ramp(t, 0.78, 0.9) - 0.3 * ramp(t, 1.15, 1.27) - 0.3 * ramp(t, 1.5, 2.0)), hot: 0.7 + 0.3 * ramp(t, 0.36, 0.5),
        gold: ramp(t, 0.4, 0.55) * (1 - ramp(t, 2.1, 2.2)), left: 0.2, burst: first(since(t, 0.12, 1.4), since(t, T.out - 0.04, 1)), scrape: t > 1.13 && t < 1.27 ? 1 : 0, up: 0.35 * ramp(t, 0.78, 0.86) * (1 - ramp(t, 0.95, 1.1)) + 0.4 * ramp(t, 1.14, 1.24) + 0.45 * ramp(t, 1.4, 1.65) - 0.85 * ramp(t, 2.12, 2.34), smoke: t > 2.2 ? 1.1 : 0.8 };
    },
  };
})();

// === THE SWIPES' END, AND THE COIL BEFORE THE GREAT TURN ===========================================================================================================
const keyAt = (t: number): StKey => SHOVEL.plan.keys.find(([k]) => Math.abs(k - t) < 1e-6)![1];
const mixFeet = (a: Record<string, number>, b: Record<string, number>, k: number): Record<string, number> => Object.fromEntries(Object.keys(a).map((n) => [n, mixn(a[n], b[n], k)]));
/** THE TWO SWIPES by themselves: THE SHOVEL to its second swing (`from`), and out of it here: the blade carries him on a little, he sinks, stands. */
export const SETTLE_T = { from: 1.27, long: 0.5, turned: -45 } as const;
const SETTLE = ((): Fight => {
  const T = SETTLE_T, k0 = keyAt(1.27), f0 = SHOVEL.feet(T.from) as Record<string, number>, home = { lfx: R.lfx, lfy: R.lfy, lft: R.lft, lfz: 0, lfp: 0, rfx: R.rfx, rfy: R.rfy, rft: R.rft, rfz: 0, rfp: 0 };
  return {
    long: T.long, spin: tr([[0, -47], [0.14, -66], [0.34, -54], [T.long, T.turned]]), root: (t) => [6 * ramp(t, 0, 0.3), 0], slow: [[0.12, 0.5]], smear: [],
    plan: { long: T.long, keys: [[0, k0],
      [0.12, { ...k0, body: { ...k0.body, pz: R.pz - 13, px: 6, pitch: 11, bend: 13, twist: -44, roll: -8, hunch: 18 }, grip: [24, -44, 48], az: 288, el: -16 }],
      [0.3, { body: { pz: R.pz - 8, px: 2, pitch: 8, bend: 10, yaw: -4, twist: -18, side: -2, hunch: 17, faceUp: -2 }, grip: [16, -40, 50], az: 318, el: -28, hold: 10, face: [0, 0, 1], left: [26, 8, -30], wr: [-0.8, -0.8, -0.1] }],
      [T.long, { az: (ST_KEY0.az as number) + 360 }]] },
    feet: (t) => { const a = mixFeet(f0, home, ramp(t, 0.1, 0.42)); a.rfz += 5 * Math.sin(Math.PI * clamp((t - 0.06) / 0.18)); a.lfz += 4 * Math.sin(Math.PI * clamp((t - 0.26) / 0.18)); return a as P; },
    say: (t) => ({ heat: 0.6, load: 0.25 * (1 - ramp(t, 0, 0.3)), hot: 0.8, gold: 1 - ramp(t, 0, 0.2), left: 0.2, up: 0.3 * (1 - ramp(t, 0, 0.3)), smoke: 0.8 }),
  };
})();
/** THE GREAT TURN's own beginning: heaped as THE SHOVEL is; then he turns his back on you, winds himself up to his left, and holds it, shaking; its end is where
 * THE SHOVEL's second swing begins (`into`), and that goes on into the whole turn. */
export const COIL_T = { long: 1.4, into: 1.1, wound: 0.86 } as const;
const COIL = ((): Fight => {
  const T = COIL_T, end = keyAt(1.1), az = (end.az as number) - 360, spin = tr([[0, 0], [0.4, 0], [0.62, 34], [T.wound, 74], [1.1, 78], [T.long, 79]]), root = (t: number): [number, number] => [-9 * ramp(t, 0.5, 0.9), 0];
  const WOUND = (k: number, i: number): StKey => { const q = i % 2 ? 1 : -1; return { ...end, az: az + 5 * k, body: { ...end.body, pz: R.pz - 18 - 3 * k + 0.45 * q * k, twist: 40 + 5 * k, bend: 12 + 3 * k, px: 2 - 2 * k }, el: -18 + 1.1 * q * k }; };
  const F = feetOf(spin, root, [{ at: [0.06, 0.16], to: [6, 6, 14], up: 5 }, { at: [0.6, 0.76], to: [-8, 6, 26], up: 6, over: 0.3 }], [{ at: [0.42, 0.6], to: [10, -8, -4], up: 7, over: 0.3 }]), to = SHOVEL.feet(T.into) as Record<string, number>;
  return {
    long: T.long, spin, root, slow: [[0.17, 1.3]], smear: [], dig: (t) => t < 0.4,
    plan: { long: T.long, keys: [...SHOVEL.plan.keys.filter(([t]) => t <= SHOVEL_T.out + 1e-6),
      [0.54, { body: { pz: R.pz - 4, px: -7, pitch: -4, bend: -5, yaw: 4, twist: 12, side: 3, hunch: 8, faceUp: 6, faceTurn: -14 }, grip: [36, -14, 78], az: 118, el: 6, hold: 36, face: [0, 0, 1], left: [22, 6, -16], on: 0.4, al: 4, wl: [-0.2, 1, 0.1], wr: [-0.3, -0.9, -0.1] }],
      [0.7, { body: { pz: R.pz - 12, px: 0, pitch: 4, bend: 6, yaw: 6, twist: 32, side: 6, roll: 4, hunch: 14, faceUp: 0, faceTurn: -40 }, grip: [30, 20, 60], az: 88, el: -8, hold: 30, face: [0, -0.2, 1], on: 1, al: 4, wl: [-0.2, 1, 0.1], wr: [-0.3, -0.9, -0.2] }],
      [T.wound, WOUND(0.4, 0)], [0.94, WOUND(0.6, 1)], [1.02, WOUND(0.8, 0)], [1.1, WOUND(0.9, 1)], [1.18, WOUND(1, 0)], [1.26, WOUND(1, 1)], [1.33, WOUND(0.8, 0)], [T.long, { ...end, az }]] as [number, StKey][] },
    feet: (t) => mixFeet(F(t) as Record<string, number>, to, ramp(t, 1.24, T.long)) as P,
    say: (t) => { const door = ramp(t, 0.1, SHOVEL_T.in + 0.02) * (1 - ramp(t, 0.5, 0.62)); return { heat: 0.55 + 0.75 * ramp(t, 0.08, 0.2) * (1 - 0.5 * ramp(t, 0.5, 0.7)), doorL: door, doorR: door, load: ramp(t, 0.24, 0.36), hot: 0.7 + 0.3 * ramp(t, 0.36, 0.5), gold: ramp(t, 0.6, 0.8), left: 0.2, burst: first(since(t, 0.12, 1.4), since(t, SHOVEL_T.out - 0.04, 1)), smoke: 0.9 }; },
  };
})();

// === THE SLAM: HIS EVERYDAY BLOW ===================================================================================================================================
/** Heaved up over his head in both fists by `top`, on his toes; hung there to `go`; the flat of it on the floor at `hit`; two pictures of nothing; torn at; free. */
export const SLAM_T = { top: 0.47, go: 0.6, hit: 0.7, free: 1.2, long: 1.5 } as const;
/** `turned`: the same blow struck between two of his eight ways (so that it comes down on whom he strikes at). */
const slamOf = (turned: number): Fight => {
  const T = SLAM_T, spin = turned ? tr([[0, 0], [0.12, 0], [0.4, turned], [T.free, turned], [T.long, 0]]) : undefined, root = (t: number): [number, number] => [20 * ramp(t, 0.56, 0.7), 0];
  // (both fists on the haft all the way: the right half way down it, the left at its end. The scoop's hollow goes to the floor, its back up)
  const chop = (el: number, body: P, grip: readonly [number, number, number], more: Partial<StKey> = {}): StKey => ({ body, grip: [...grip], az: 0, el, hold: 24, face: [Math.sin(el * D), 0, -Math.cos(el * D)], on: 1, al: 5, wl: [0.1, 1, 0.1], wr: [0.1, -1, 0.1], ...more });
  const HIT: P = { pz: R.pz - 25, px: 17, pitch: 36, bend: 41, yaw: 0, twist: 0, hunch: 24, shrug: 0.8, faceUp: -14, faceTurn: 0 }, DOWN = [60, -5, 17] as const;
  const tug = (k: number): P => ({ ...HIT, pz: R.pz - 24 + 3 * k, px: 15 - 12 * k, pitch: 31 - 13 * k, bend: 36 - 12 * k, faceUp: -12 + 6 * k, hunch: 24 - 4 * k });
  return {
    long: T.long, spin, root, slow: [[0, 0.44], [0.78, 1.5, 3]], smear: [[T.go, T.hit + 0.05]], dig: (t) => t > T.hit - 0.02 && t < T.free - 0.02,
    plan: { long: T.long, keys: [
      [0, {}],
      // (down under it first, the haft turned over in his fists as he takes it up)
      [0.13, { body: { pz: R.pz - 13, px: 2, pitch: 14, bend: 16, twist: -8, hunch: 20, faceUp: -2 }, grip: [30, -24, 42], az: -6, el: -22, hold: 24, face: [0, 0.8, 0.6], on: 0.5, al: 5, left: [26, 2, -24], wl: [0, 1, 0.1], wr: [-0.2, -1, 0] }],
      [0.24, { body: { pz: R.pz - 6, px: -1, pitch: 2, bend: 2, twist: -4, hunch: 10, faceUp: 6 }, grip: [40, -14, 78], az: -2, el: 26, hold: 24, face: [0.3, 0.95, -0.3], on: 1, al: 5, wl: [0, 1, 0], wr: [-0.1, -1, 0] }],
      [0.36, chop(74, { pz: R.pz + 1, px: -5, pitch: -9, bend: -10, hunch: -2, shrug: 0.9, faceUp: 10 }, [30, -9, 122])],
      // (up on his toes, bent back like a bow; the shovel hangs behind his head)
      [T.top, chop(112, { pz: R.pz + 7, px: -5, pitch: -13, bend: -17, hunch: -10, shrug: 1, faceUp: 6 }, [8, -7, 141])],
      [0.54, chop(119, { pz: R.pz + 8.5, px: -4, pitch: -14, bend: -19, hunch: -11, shrug: 1, faceUp: 4 }, [5, -7, 142])],
      [T.go, chop(121, { pz: R.pz + 7, px: 0, pitch: -9, bend: -20, hunch: -10, shrug: 1, faceUp: 0 }, [8, -7, 142])],
      [0.6334, chop(84, { pz: R.pz + 1, px: 8, pitch: 6, bend: -2, hunch: 2, shrug: 0.9, faceUp: -4 }, [38, -6, 130])],
      [0.6667, chop(30, { pz: R.pz - 10, px: 14, pitch: 21, bend: 20, hunch: 16, shrug: 0.8, faceUp: -10 }, [64, -5, 82])],
      [T.hit, chop(-7, HIT, DOWN)], [0.768, chop(-7, HIT, DOWN)],
      // (it is in the stones: he hauls at it, twice)
      [0.86, chop(-7, tug(0.1), DOWN)], [0.95, chop(-7, tug(0.8), DOWN)], [1.03, chop(-7, tug(0.25), DOWN)], [1.13, chop(-7, tug(1), DOWN)], [T.free - 0.02, chop(-6, tug(1.05), DOWN)],
      [1.28, chop(6, { pz: R.pz - 4, px: -9, pitch: -5, bend: -6, twist: -6, hunch: 6, faceUp: 4 }, [36, -16, 62], { face: [0.2, 0.9, -0.3], on: 0.5, left: [22, 8, -20] })],
      [T.long, {}],
    ] },
    feet: ((): ((t: number) => P) => {
      const F = feetOf(spin ?? zero, root, [{ at: [0.04, 0.16], to: [5, 5, 14], up: 5 }, { at: [0.52, 0.68], to: [17, 5, 12], up: 9, over: 0.04 }, { at: [1.24, 1.38], to: HOME.L, up: 5 }], [{ at: [0.12, 0.26], to: [-3, -5, -16], up: 5 }, { at: [0.68, 0.76], to: [-15, -4, -18], up: 1, over: 0.1 }, { at: [1.34, 1.47], to: HOME.R, up: 5 }]);
      // (his heels: up as he hangs; the hind one stays up while he lies over the blow)
      return (t) => { const a = F(t) as Record<string, number>, toes = ramp(t, 0.32, 0.46) * (1 - ramp(t, 0.6, 0.69)), hind = ramp(t, 0.64, 0.7) * (1 - ramp(t, 0.86, 1.0)); a.lfp += 27 * toes; a.rfp += 27 * toes + 34 * hind; a.lfz += 5.5 * toes; a.rfz += 5.5 * toes + 6.5 * hind; return a as P; };
    })(),
    say: (t) => ({ cold: 1, heat: 0.55 + 0.35 * ramp(t, 0.2, 0.5) - 0.3 * ramp(t, 0.72, 1), gold: ramp(t, 0.2, 0.36) * (1 - ramp(t, 0.72, 0.85)), left: 0.2, up: 0.75 * ramp(t, 0.62, 0.7) * (1 - ramp(t, 0.8, 1.0)), burst: since(t, T.hit, 0.8), doorL: 0.22 * ramp(t, 0.69, 0.72) * (1 - ramp(t, 0.8, 1.05)), doorR: 0.3 * ramp(t, 0.69, 0.72) * (1 - ramp(t, 0.82, 1.1)), smoke: 0.9 }),
  };
};
/** How far between two of his ways `slamB` is struck, degrees to his left. */
export const SLAM_B = 22.5;

// === THE RUNAWAY ENGINE ============================================================================================================================================
/** A round of his run, seconds; how fast it is painted for, tiles a second. */
export const RUN_T = { round: 8 / 30, pace: 9.6 } as const;
/** A foot of it at `u` of its round (0: it comes down before him). */
const runFoot = (u0: number): [number, number, number] => {
  const u = ((u0 % 1) + 1) % 1, down = 0.42, reach = (RUN_T.pace * TILE * RUN_T.round * down) / 2;
  if (u < down) return [8 + reach - 2 * reach * (u / down), u < 0.1 ? 0 : 7.5 * ((u - 0.1) / (down - 0.1)) ** 2, u < 0.1 ? 0 : 30 * ((u - 0.1) / (down - 0.1)) ** 2];
  const v = (u - down) / (1 - down), g = sm(v);
  return [8 - reach + 2 * reach * g, 36 * Math.sin(Math.PI * Math.min(1, v * 1.02)) ** 0.8, 52 * Math.sin(Math.PI * Math.min(1, v * 1.5)) * (v < 0.67 ? 1 : 0) - 12 * v];
};
const runFeet = (u: number): P => { const l = runFoot(u), r = runFoot(u + 0.5); return { lfx: l[0], lfy: 3, lfz: l[1], lfp: l[2], lft: 4, rfx: r[0], rfy: -3, rfz: r[1], rfp: r[2], rft: -4 } as P; };
/** Nearly lying on the air, the shovel before him like a plough. */
const runKey = (u: number): StKey => {
  const a = u * TAU, c = Math.cos(a), s = Math.sin(a), hop = Math.cos(2 * a + 0.5);
  return { body: { pz: R.pz - 3 - 5.5 * hop, px: -8, py: 5 * c, pitch: 44 + 4 * hop, bend: 13, roll: 11 * c, side: 6 * c, yaw: 15 * s, twist: -22 * s, hunch: 6, shrug: 0.6, faceUp: 8 - 3 * hop, faceTurn: -2 * s, faceTilt: 3 * c }, grip: [36, -17 + 2 * s, 42 - 2 * hop], az: 2 + 2 * s, el: -22, hold: 18, face: [0, 0, 1], on: 1, al: 3, wl: [-0.5, 1, 0.3], wr: [-0.6, -1, 0.1] };
};
const RUN: Fight = {
  long: RUN_T.round, loop: true, plan: { long: RUN_T.round, keys: Array.from({ length: 25 }, (_, i) => [(i / 24) * RUN_T.round, runKey(i / 24)] as const) }, feet: (t) => runFeet(t / RUN_T.round), air: () => 330,
  root: (t) => [RUN_T.pace * TILE * t, 0],
  say: () => ({ heat: 0.95, doorL: 0.03, doorR: 0.03, gold: 1, left: 0.2, scrape: 0, bow: 1, up: 0.72, smoke: 1 }),
};
export const START_T = { slam: 0.1, go: 0.7, long: 0.8 } as const;
const START = ((): Fight => {
  const low = (k: number, b: P = {}): StKey => ({ body: { pz: R.pz - 13 - 2 * k, px: -13 + 2 * k, pitch: 16 + 13 * k, bend: 12 + 6 * k, yaw: -6, twist: -8, hunch: 18 - 6 * k, shrug: 0.8, faceUp: 10, faceTurn: 6, ...b }, grip: [22 + 6 * k, -24, 44], az: 6, el: -26, hold: 18, face: [0, 0, 1], on: 1, al: 3, wl: [-0.4, 1, 0.3], wr: [-0.6, -1, 0.1] });
  const spin = zero, root = (t: number): [number, number] => [10 * ramp(t, 0.66, 0.8), 0], F = feetOf(spin, root, [{ at: [0.04, 0.14], to: [12, 0, 6], up: 6 }], [
    // (a hoof, twice)
    { at: [0.1, 0.24], to: [6, -2, -14], up: 9 }, { at: [0.24, 0.4], to: [-24, -2, -14], up: 1.2 }, { at: [0.4, 0.5], to: [8, -2, -14], up: 11 }, { at: [0.5, 0.64], to: [-26, -2, -12], up: 1.2 }]);
  return {
    long: START_T.long, spin, root, slow: [[0, 0.7]], smear: [],
    plan: { long: START_T.long, keys: [
      [0, {}],
      // (his doors: he hits them shut with his own forearm, thrown back by it)
      [START_T.slam, { body: { pz: R.pz + 1, px: -9, pitch: -12, bend: -13, yaw: 8, twist: 10, hunch: 2, shrug: 0.6, faceUp: 20 }, grip: [28, -32, 64], az: -4, el: -8, hold: 14, left: [28, -22, -16], wl: [0, 1, 0.3], wr: [-0.6, -1, 0.1] }],
      [0.26, low(0)], [0.36, low(0.2, { roll: 4, side: 3, px: -11 })], [0.46, low(0.45, { roll: -2, px: -12 })], [0.58, low(0.8, { roll: 4, side: 3, px: -12 })], [START_T.go - 0.04, low(1, { px: -16, pz: R.pz - 18 })],
      [START_T.long, runKey(0)],
    ] },
    feet: (t) => { const a = F(t) as Record<string, number>, b = runFeet(0) as Record<string, number>, k = ramp(t, 0.68, 0.8); return k <= 0 ? (a as P) : (Object.fromEntries(Object.keys(a).map((n) => [n, mixn(a[n], b[n], k)])) as P); },
    say: (t) => ({ heat: 0.5 + 0.45 * ramp(t, 0.1, 0.7), doorL: 0.3 * ramp(t, 0, 0.06) * (1 - ramp(t, 0.07, START_T.slam)), doorR: 0.3 * ramp(t, 0, 0.06) * (1 - ramp(t, 0.07, START_T.slam)), gold: ramp(t, 0.12, 0.3), left: 0.4, burst: since(t, 0.08, 0.7), scrape: 0, smoke: 1, bow: ramp(t, 0.74, 0.8), up: 0.72 * ramp(t, 0.68, 0.8) }),
  };
})();
/** Round on his heel at the wall: turned (his back to where he came to) at 0; off again at its end. */
export const WHEEL_T = { long: 0.5 } as const;
const spinW = tr([[0, -180], [0.07, -180], [0.16, -150], [0.3, -40], [0.4, -4], [0.5, 0]]);
const WHEEL = ((): Fight => {
  const root = zero, r2 = (t: number): [number, number] => [root(t), 0], F = feetOf(spinW, r2, [{ at: [0, 0.07], to: [18, 0, 20], up: 4 }, { at: [0.09, 0.2], to: [0, -12, 0], up: 2, local: true }], [{ at: [0, 0.05], to: [22, 4, -6], up: 4 }, { at: [0.09, 0.22], to: [-20, -14, -30], up: 4, local: true, z: 20, pitch: 40 }, { at: [0.3, 0.42], to: [4, 0, -6], up: 5 }], { L: [10, -5, 4], R: [-10, 5, -4] });
  return {
    long: WHEEL_T.long, spin: spinW, root: r2, smear: [[0.12, 0.34]],
    plan: { long: WHEEL_T.long, keys: [
      [0, { ...runKey(0), body: { ...runKey(0).body, pitch: 22, px: -8, pz: R.pz - 12 } }],
      [0.07, { body: { pz: R.pz - 20, px: -12, pitch: -4, bend: 4, hunch: 16, shrug: 1, faceUp: -6 }, grip: [34, -18, 48], az: 4, el: -8, hold: 18, on: 1, al: 3, wl: [-0.4, 1, 0.3], wr: [-0.6, -1, 0.1] }],
      [0.2, { body: { pz: R.pz - 8, px: -11, pitch: -16, bend: -12, twist: 24, side: 5, roll: 8, hunch: 0, faceUp: 6, faceTurn: 30 }, grip: [40, -10, 62], az: -24, el: -6, hold: 10, on: 1, al: 14, wl: [-0.3, 1, 0], wr: [-0.3, -1, 0] }],
      [0.32, { body: { pz: R.pz - 9, px: -10, pitch: 4, bend: 2, twist: 14, hunch: 10, shrug: 0.4, faceUp: 8, faceTurn: 8 }, grip: [38, -12, 52], az: -14, el: -16, hold: 14, on: 1, al: 6, wl: [-0.4, 1, 0.2], wr: [-0.5, -1, 0] }],
      [WHEEL_T.long, runKey(0)],
    ] },
    feet: (t) => { const a = F(t) as Record<string, number>, b = runFeet(0) as Record<string, number>, k = ramp(t, 0.42, 0.5); return k <= 0 ? (a as P) : (Object.fromEntries(Object.keys(a).map((n) => [n, mixn(a[n], b[n], k)])) as P); },
    say: (t) => ({ heat: 0.9, doorL: 0.12 * Math.sin(Math.PI * clamp(t / 0.2)), doorR: 0.16 * Math.sin(Math.PI * clamp(t / 0.24)), gold: 1, left: 0.2, burst: since(t, 0.02, 1.2), smoke: 1, up: 0.72, bow: ramp(t, 0.44, 0.5) }),
  };
})();
/** Into the wall at 0; two steps back; down at `sat`; up from `rise`. */
export const CRASH_T = { hold: 0.07, sat: 0.66, rise: 2.06, long: 2.6, back: -1.35 } as const;
const CRASH = ((): Fight => {
  const T = CRASH_T, B2 = T.back * TILE, root = (t: number): [number, number] => [B2 * (0.5 * ramp(t, 0.06, 0.32) + 0.5 * ramp(t, 0.3, 0.6)), 0];
  const SAT = (tn: number, b: P = {}): StKey => ({ body: { pz: -43, px: -17, pitch: -12, bend: 12, hunch: 20, shrug: 0.3, faceUp: -8, faceTurn: tn, faceTilt: tn * 0.3, roll: tn * 0.08, ...b }, grip: [6, -46, 21], az: -24, el: -8, hold: 10, face: [0, 0, 1], left: [-14, 14, -37], wl: [-0.8, 0.8, 0.2], wr: [-0.6, -0.9, 0.3] });
  return {
    long: T.long, root, slow: [[0.27, 0.6], [0.8, 2.0, 4], [2.0, 2.6, 3]],
    plan: { long: T.long, keys: [
      [0, { ...runKey(0), body: { ...runKey(0).body, pitch: 30, px: 2 } }],
      // (all of him folded into it; two pictures of nothing)
      [0.02, { body: { pz: R.pz - 13, px: 9, pitch: 22, bend: 12, hunch: 26, shrug: 1.2, faceUp: -10 }, grip: [34, -26, 52], az: 34, el: 28, hold: 26, face: [0, 0, 1], left: [26, 6, 8], wl: [0, 1, 0.3], wr: [-0.4, -1, 0] }],
      [T.hold, { body: { pz: R.pz - 13, px: 10, pitch: 22, bend: 12, hunch: 26, shrug: 1.2, faceUp: -10 }, grip: [34, -26, 52], az: 34, el: 28, hold: 26, face: [0, 0, 1], left: [26, 6, 8], wl: [0, 1, 0.3], wr: [-0.4, -1, 0] }],
      // (thrown back off it, his arms flying)
      [0.2, { body: { pz: R.pz - 1, px: -10, pitch: -22, bend: -20, hunch: -8, shrug: 0.4, faceUp: 26, faceTurn: 6, roll: -5 }, grip: [22, -58, 92], az: -30, el: 34, hold: 8, face: [0, 0, 1], left: [18, 34, 14], wl: [-0.3, 1, 0.1], wr: [-0.3, -1, 0] }],
      [0.36, { body: { pz: R.pz - 8, px: -8, pitch: -8, bend: -4, hunch: 6, shrug: 0.4, faceUp: 10, faceTurn: -12, roll: 8, side: 6 }, grip: [30, -52, 72], az: -34, el: 6, hold: 8, face: [0, 0, 1], left: [28, 26, -4], wl: [-0.3, 1, 0], wr: [-0.3, -1, 0] }],
      [0.52, { body: { pz: R.pz - 16, px: -16, pitch: -14, bend: -6, hunch: 6, faceUp: 12, faceTurn: 8, roll: -4 }, grip: [26, -50, 56], az: -30, el: 0, hold: 8, face: [0, 0, 1], left: [30, 24, 2], wl: [-0.3, 1, 0], wr: [-0.3, -1, 0] }],
      [T.sat, SAT(4, { pz: -45, pitch: -16, bend: 18, hunch: 28, shrug: 1, faceUp: -22 })], [0.76, SAT(0, { pz: -41.5, bend: 6, hunch: 12, faceUp: 4 })], [0.9, SAT(0, { hunch: 24, faceUp: -20 })],
      // (he shakes his head)
      [1.08, SAT(-30)], [1.22, SAT(32)], [1.36, SAT(-28)], [1.5, SAT(22)], [1.64, SAT(-8, { faceUp: 2 })], [1.86, SAT(0, { hunch: 26, faceUp: -18 })],
      [T.rise, SAT(0, { pitch: 12, bend: 24, hunch: 26, px: -12, faceUp: 4 })],
      [2.28, { body: { pz: R.pz - 24, px: 2, pitch: 24, bend: 22, hunch: 20, faceUp: -2 }, grip: [30, -40, 40], az: -24, el: -26, hold: 8, face: [0, 0, 1], left: [30, 4, -34], wl: [-0.3, 1, 0], wr: [-0.5, -1, 0] }],
      [2.46, { body: { pz: R.pz - 5, px: 0, pitch: 7, bend: 8, hunch: 15 }, grip: [18, -38, 50], az: -20, el: -32, wr: [-0.9, -0.7, -0.1] }],
      [T.long, {}],
    ] },
    feet: feetOf(zero, root, [{ at: [0.0, 0.06], to: [10, 2, 10], up: 2 }, { at: [0.1, 0.26], to: [-8, 5, 14], up: 8, over: 0.1 }, { at: [0.46, 0.66], to: [40, 12, 20], up: 15, pitch: -62, local: true, z: 3 }, { at: [2.04, 2.2], to: [4, 5, 14], up: 5 }, { at: [2.42, 2.54], to: HOME.L, up: 3 }],
      [{ at: [0.0, 0.05], to: [-10, -2, -10], up: 2 }, { at: [0.27, 0.42], to: [-12, -6, -16], up: 8, over: 0.12 }, { at: [0.52, 0.7], to: [38, -12, -22], up: 11, pitch: -58, local: true, z: 3 }, { at: [2.1, 2.26], to: [-6, -5, -14], up: 5 }, { at: [2.34, 2.46], to: HOME.R, up: 3 }], { L: [8, -5, 4], R: [-12, 5, -4] }),
    say: (t) => { const d = ramp(t, 0.0, 0.05) * (1 - ramp(t, 2.1, 2.4)), sw = 0.12 * Math.sin(t * 9) * Math.exp(-t * 1.6); return { heat: 0.95 + 0.55 * ramp(t, 0, 0.05) - 1.0 * ramp(t, 0.4, 1.0) + 0.05 * ramp(t, 2.1, 2.6), doorL: clamp(d * (0.85 + sw)), doorR: clamp(d * (0.9 - sw)), left: t < 0.12 ? 1 : t < 0.6 ? 0.9 : 0.6, burst: first(since(t, 0, 2), since(t, T.sat, 1)), smoke: 1.1 }; },
  };
})();
/** Sideways on his iron soles, coming to rest with the shovel where the first swing of THE SHOVEL takes it up (`SHOVEL_T.cock`), turned right about. */
export const BRAKE_T = { long: 0.6, turn: -180, far: 2.6 } as const;
const COCKED = 0.67, spinB = tr([[0, 0], [0.1, -40], [0.24, -96], [0.42, -190], [0.6, BRAKE_T.turn + spinS(COCKED)]]);
const BRAKE = ((): Fight => {
  const T = BRAKE_T, root = (t: number): [number, number] => { const u = clamp(t / T.long); return [T.far * TILE * (1 - (1 - u) ** 2.4), 0]; };
  const end = SHOVEL.plan.keys.find(([t]) => t === SHOVEL_T.cock)![1], to = SHOVEL.feet(COCKED) as Record<string, number>, from = runFeet(0) as Record<string, number>;
  const wide: Record<string, number> = { lfx: 20, lfy: 4, lfz: 0, lfp: -4, lft: 40, rfx: -14, rfy: -10, rfz: 0, rfp: 6, rft: 10 };
  return {
    long: T.long, spin: spinB, root, smear: [[0.3, 0.6]],
    plan: { long: T.long, keys: [
      [0, runKey(0)],
      // (his weight thrown back against the way he goes)
      [0.14, { body: { pz: R.pz - 17, px: -6, py: -11, pitch: 2, bend: 4, roll: 20, side: 13, twist: 18, hunch: 12, faceUp: 4, faceTurn: 24 }, grip: [36, -22, 50], az: 10, el: -16, hold: 18, on: 1, al: 3, face: [0, 0, 1], wl: [-0.4, 1, 0.2], wr: [-0.5, -1, 0.1] }],
      [0.36, { body: { pz: R.pz - 19, px: -8, py: -9, pitch: 2, bend: 6, roll: 13, side: 9, twist: -6, hunch: 14, faceUp: 4, faceTurn: 40 }, grip: [28, -36, 50], az: -30, el: -14, hold: 24, on: 1, al: 4, face: [0, 0, 1], wl: [-0.3, 1, 0.1], wr: [-0.4, -1, 0] }],
      [T.long, { ...end, az: (end.az as number) - 360 }],
    ] },
    feet: (t) => { const k = ramp(t, 0, 0.12), q = ramp(t, 0.42, 0.6); return Object.fromEntries(Object.keys(from).map((n) => [n, mixn(mixn(from[n], wide[n], k), to[n], q) + (n === 'rfz' ? 5 * Math.sin(Math.PI * clamp((t - 0.42) / 0.18)) : 0)])) as P; },
    say: (t) => ({ heat: 0.95, doorL: 0.1 * ramp(t, 0.1, 0.2), doorR: 0.1 * ramp(t, 0.1, 0.2), gold: 1, left: 0.2, load: ramp(t, 0.1, 0.5), hot: 1, burst: since(t, 0.04, 0.9), smoke: 1, up: 0.72 * (1 - ramp(t, 0.3, 0.55)), soles: 1 - ramp(t, 0.45, 0.6) }),
  };
})();

// === THE BLOWOUT ==================================================================================================================================================
/** The shovel driven in at `plant`, let go of; his hands on his doors from `grab`; swelling to `rip`; torn open at the end. */
export const SWELL_T = { plant: 0.18, off: 0.21, grab: 0.36, rip: 1.22, long: 1.32 } as const;
const STUCK: StKey = { body: { pz: R.pz - 8, px: 2, pitch: 10, bend: 12, yaw: -10, twist: -10, side: -5, hunch: 18, faceUp: -8, faceTurn: -14 }, grip: [15, -52, 55], az: -20, el: -86, hold: 18, face: [1, 0, 0], left: [12, 14, -30] };
const TORN: StKey = { body: { pz: R.pz + 1, px: -7, pitch: -16, bend: -21, hunch: -5, shrug: 0, faceUp: 26, faceTurn: 0 }, grip: [15, -63, 86], az: -20, el: -86, hold: 18, face: [1, 0, 0], left: [14, 37, -4], wl: [-0.6, 0.7, -0.5], wr: [-0.6, -0.7, -0.5] };
const SWELL = ((): Fight => {
  const T = SWELL_T;
  // (both fists on his own bars, leant back, his head in his neck; `k` how full he is)
  const pull = (k: number, i = 0): StKey => { const q = i % 2 ? 1 : -1, a = 1.3 * k * q; return { body: { pz: R.pz - 7 + 4 * k + 0.5 * a, px: -3 - 6 * k + a, py: 0.9 * a, pitch: 2 - 13 * k, bend: 4 - 13 * k, hunch: 12 - 10 * k, shrug: 0.7 + 0.5 * k, faceUp: -4 + 34 * k, faceTurn: 3 * a }, grip: [34 - 4 * k, -6 - 4 * k, 59 + 3 * k], az: -20, el: -86, hold: 18, face: [1, 0, 0], left: [27 + 5 * k, -20 + 4 * k, -26], wl: [-0.1, 1, 0.3], wr: [-0.1, -1, 0.3] }; };
  return {
    long: T.long, dig: (t) => t > 0.08, stuck: [T.off, 9], slow: [[0.03, 0.4], [0.4, 1.12, 2]],
    plan: { long: T.long, keys: [
      [0, {}],
      [0.1, { body: { pz: R.pz + 3, px: -4, pitch: -8, bend: -10, side: 4, twist: -10, hunch: 0, faceUp: 4, faceTurn: -16 }, grip: [12, -46, 88], az: -30, el: -74, hold: 20, face: [1, 0, 0], left: [18, 22, -16] }],
      [T.plant, STUCK], [T.off, STUCK], [T.grab, pull(0.05)], [0.46, pull(0.2)],
      ...[0.56, 0.66, 0.74, 0.82, 0.9, 0.97, 1.04, 1.11].map((t, i) => [t, pull(0.3 + 0.7 * ((t - 0.56) / 0.55), i)] as [number, StKey]),
      [T.rip - 0.02, pull(1.05)], [T.long, TORN],
    ] },
    feet: feetOf(zero, () => [0, 0], [{ at: [0.24, 0.38], to: [2, 9, 20], up: 5 }], [{ at: [0.02, 0.16], to: [3, -9, -20], up: 5 }]),
    say: (t) => { const k = ramp(t, T.grab, T.rip) ** 1.3, on = t > T.grab - 0.05 && t < T.rip + 0.03, d = Math.max(0.05 * k * (1 + 0.8 * Math.sin(t * 70)), ramp(t, T.rip, T.long) ** 0.7); return { heat: 0.6 + 1.0 * k, over: 0.6 * k ** 1.7, doorL: d, doorR: d, gold: ramp(t, 0.2, 0.4), right: t < T.off ? undefined : on ? 1 : 0.9, gripR: on ? [0, 0, 1] : undefined, left: on ? 2 : t < 0.3 ? 0.4 : 0.9, gripL: [0, 0, 1], burst: first(since(t, 0.62, 0.6), since(t, 0.84, 0.9), since(t, 1.02, 1.2), since(t, T.rip, 2)), smoke: 1 + 0.4 * k}; },
  };
})();
/** THE JET: a quarter of the turn, `n` pictures of 7.5 degrees, to his right; the game plays them by how far he is turned. A step of each foot to a quarter. */
export const JET_T = { n: 12, deg: -7.5, round: 0.5 } as const;
const jetFoot = (u0: number, S: 1 | -1): [number, number, number, number, number] => {
  // (the floor goes round under him the other way, and on the way his fire does: he is driven back round a ring half a tile wide)
  const u = ((u0 % 1) + 1) % 1, down = 0.62, X = S > 0 ? 7 : -9, Y = 14.3 * S + 9 * S, at = (deg: number): [number, number, number] => { const a = deg * D; return [X * Math.cos(a) - Y * Math.sin(a) + JET_T.round * TILE * a, X * Math.sin(a) + Y * Math.cos(a), 20 * S + deg]; }, half = 45 * down;
  if (u < down) { const q = at(-half + (2 * half * u) / down); return [q[0], q[1] - 14.3 * S, q[2], 0, 0]; }
  const v = (u - down) / (1 - down), a = at(half), b = at(-half), k = sm(v);
  return [mixn(a[0], b[0], k), mixn(a[1], b[1], k) - 14.3 * S, mixn(a[2], b[2], k), 8 * Math.sin(Math.PI * v), 14 * Math.sin(Math.PI * v) * (1 - 2 * v)];
};
const JET: Fight = {
  long: JET_T.n / 30, loop: true, spin: (t) => t * 30 * JET_T.deg, root: () => [0, 0],
  plan: { long: JET_T.n / 30, keys: Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * TAU, c = Math.cos(a), s = Math.sin(a), h = Math.sin(2 * a + 0.4);
    return [(i / 24) * (JET_T.n / 30), { body: { pz: R.pz - 13 + 2.5 * h, px: -3 + 2 * s, py: 4 * c, pitch: 13 + 3 * h, bend: -15 - 3 * h, roll: 6 * c, side: 5 * c, yaw: 5 * s, twist: -9 * s, hunch: 2 + 3 * h, shrug: 0.5, faceUp: 18 - 7 * h, faceTurn: 12 * s }, grip: [2 + 5 * s, -60 - 2 * c, 78 + 10 * h], az: -20, el: -86, hold: 18, face: [1, 0, 0], left: [-6 - 5 * s, 38, -6 - 11 * h], wl: [-0.7, 0.7, -0.3], wr: [-0.7, -0.7, -0.3] }] as [number, StKey]; }) },
  feet: (t) => { const u = t / (JET_T.n / 30), l = jetFoot(u, 1), r = jetFoot(u + 0.5, -1); return { lfx: l[0], lfy: l[1], lft: l[2], lfz: l[3], lfp: l[4], rfx: r[0], rfy: r[1], rft: r[2], rfz: r[3], rfp: r[4] } as P; },
  stuck: [-1, 9],
  say: (t) => ({ heat: 1.5, over: 0.42, doorL: 0.96 + 0.04 * Math.sin(t * 31), doorR: 0.94 + 0.05 * Math.sin(t * 27 + 1), gold: 1, right: 1, left: 1, up: 0.3, gout: 1, reach: 74, smoke: 0, gone: 1 }),
};
export const COUGH_T = { ring: 0.12, spent: 1.02, take: 1.22, long: 1.62 } as const;
const COUGH = ((): Fight => {
  const T = COUGH_T;
  const look = (k: number, tn: number): StKey => ({ body: { pz: R.pz - 13 - 2 * k, px: 0, pitch: 15 + 3 * k, bend: 20 + 4 * k, hunch: 28 + 5 * k, shrug: 0.8, faceUp: -40, faceTurn: tn, faceTilt: tn * 0.4 }, grip: [31, -33, 41], az: -20, el: -86, hold: 18, face: [1, 0, 0], left: [25, 2, -40], wl: [-0.2, 1, 0], wr: [-0.3, -1, 0] });
  return {
    long: T.long, dig: () => true, stuck: [-1, T.take], slow: [[0.27, 1.0, 5], [1.0, 1.62, 3]],
    plan: { long: T.long, keys: [
      [0, { ...TORN, body: { ...TORN.body, pz: R.pz - 10, pitch: 6, bend: -12, px: -2 }, grip: [6, -61, 76], left: [-2, 38, -8] }],
      // (the cough: it doubles him up)
      [0.1, { body: { pz: R.pz - 3, px: -8, pitch: -12, bend: -14, hunch: -2, shrug: 1, faceUp: 10 }, grip: [24, -52, 66], az: -20, el: -86, hold: 18, face: [1, 0, 0], left: [18, 24, -20], wl: [-0.4, 1, 0], wr: [-0.4, -1, 0] }],
      [0.2, { body: { pz: R.pz - 12, px: 7, pitch: 19, bend: 24, hunch: 30, shrug: 1, faceUp: -10 }, grip: [33, -40, 42], az: -20, el: -86, hold: 18, face: [1, 0, 0], left: [28, 8, -36], wl: [-0.3, 1, 0], wr: [-0.3, -1, 0] }],
      [0.42, look(0, 0)], [0.62, look(1, 9)], [0.82, look(1, -10)], [T.spent, look(0.4, 0)],
      [T.take, STUCK], [1.32, { ...STUCK, body: { ...STUCK.body, pz: R.pz - 3 }, grip: [12, -46, 72], el: -66 }],
      [T.long, {}],
    ] },
    feet: feetOf(zero, () => [0, 0], [{ at: [0.08, 0.2], to: [8, 7, 18], up: 5 }, { at: [1.36, 1.5], to: HOME.L, up: 4 }], [{ at: [1.08, 1.22], to: [3, -9, -20], up: 5 }, { at: [1.46, 1.58], to: HOME.R, up: 4 }], { L: [2, 9, 20], R: [-6, -9, -20] }),
    say: (t) => { const sw = 0.1 * Math.sin(t * 8.5) * Math.exp(-t * 1.5), d = 0.9 * (1 - ramp(t, 1.2, 1.5)); return { heat: 0.12 + 1.2 * (1 - ramp(t, 0, 0.12)) + 0.5 * ramp(t, 1.0, 1.5), over: 0.4 * (1 - ramp(t, 0, 0.3)), doorL: clamp(d + sw), doorR: clamp(d - sw), right: t < T.take ? 0.4 : undefined, left: 0.4, burst: since(t, 0.1, 0.6), smoke: 1.2, gout: 0.5 * (1 - ramp(t, 0, 0.1)), reach: 40 }; },
  };
})();

export const FIGHT: Record<string, Fight> = { attack: SHOVEL, start: START, run: RUN, wheel: WHEEL, crash: CRASH, brake: BRAKE, swell: SWELL, jet: JET, cough: COUGH, slam: slamOf(0), slamB: slamOf(SLAM_B), settle: SETTLE, coil: COIL };
export const FIGHT_LISTS = ['attack', 'start', 'run', 'wheel', 'crash', 'brake', 'swell', 'jet', 'cough', 'slam', 'slamB', 'settle', 'coil'] as const;
export const COCKED_AT = COCKED;
