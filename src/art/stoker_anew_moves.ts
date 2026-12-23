// HOW THE STOKER PAINTED ANEW MOVES (art/stoker_anew.ts paints him): his seven lists, each as long, and each blow on the very frame and spot, as today's
// (art/stoker_moves.ts, godot/scripts/stoker.gd); on the same bones, through keys as those are.
// EVERY ATTACK HAS KEYS OF ITS OWN for the whole body, wind-up to recovery (the owner asked for new ones, 23 Dec 2026): none is today's pose with new paint.
// HE IS HEAVY: his belly and his skirt come after him (`hangsOf`, stepped 120 times a second). THE COALS: thrown
// like a hammer, from low behind him. THE RAKE: a stamp, a knee, and the trunk round on it. THE BURST: he drives the shovel into the floor, takes his own two doors by the bars,
// tugs, and tears them open; then hurls himself after the fire. His death: art/stoker_anew_fall.ts.
import { at3, clamp, mixn, sm } from './gking_anew';
import { SPADE, spadeOf } from './stoker_anew';
import type { SaFrame, Spade, StokeSay } from './stoker_anew';
import { L0, R0, ST_BURST, ST_COALS, ST_DIES, ST_KEY0, ST_LONG, ST_RAKE, ST_REEL, ST_STAND, ST_WALK, RAKE_ARC, diesPlan, heatAt, numbersFn, poseOfNumbers, reelPlan, shaken, standKey, walkKey } from './stoker_moves';
import type { Plan, StKey } from './stoker_moves';
import { footwork, plantBy } from './bosses3';
import { ST_BODY, ST_REST } from './stoker';
import { add, dot, heading, len, mul, norm, solve, sub } from './skeleton';
import type { Bones, Posed, Skeleton, V3 } from './skeleton';

const B = ST_BODY, R = ST_REST;
type P = Partial<Bones>;
export const f = (n: number): number => n / 30;
export const ramp = (t: number, a: number, b: number): number => sm((t - a) / (b - a));
/** Stretches [from, to, of how many pictures one is painted (2)]. */
export type Slow = readonly (readonly [number, number, number?])[];
export interface SaMove { long: number; fps: number; n: number; loop?: boolean; slow?: Slow; num: (t: number) => Record<string, number>; feet?: (t: number) => P; say: (t: number, s: Skeleton) => Partial<StokeSay>; spade?: (t: number, held: Spade) => Spade | null }

const more = (k: StKey, b: P, m: Partial<StKey> = {}): StKey => ({ ...k, ...m, body: { ...(k.body ?? {}), ...b } });
const STEPS = 48;
const round = (long: number, key: (t: number) => StKey): Plan => ({ long, keys: Array.from({ length: STEPS + 1 }, (_, i) => [(i / STEPS) * long, key((i / STEPS) * long)] as const) });

/** HOW HE STANDS NOW: his left fist carried forward, his right elbow back, so that from the side both his arms stand clear of his bulk. */
const LEFT0: V3 = [25, 11, -33];
/** Keys that do not say where his left fist is have it there. */
export const based = (p: Plan): Plan => ({ ...p, keys: p.keys.map(([t, k]) => [t, { ...k, left: k.left ?? LEFT0, wl: k.wl ?? (k.left ? undefined : [-0.7, 0.8, -0.1]), wr: k.wr ?? (k.grip || k.az ? undefined : [-1, -0.6, -0.1]) }] as const) });
/** Today's keys whose left fist hangs, with it where he carries it now (to `until` seconds). */
const carried = (p: Plan, until = 9): Plan => ({ ...p, keys: p.keys.map(([t, k]) => [t, k.left && t < until ? { ...k, left: add(k.left, sub(LEFT0, ST_KEY0.left as V3)) } : k] as const) });
/** Feet through keys of their own (what a key does not say is as the one before has it; from his rest): eased between. */
type Foot = Partial<Record<'lfx' | 'lfy' | 'lfz' | 'lfp' | 'lft' | 'rfx' | 'rfy' | 'rfz' | 'rfp' | 'rft', number>>;
const feetBy = (keys: readonly (readonly [number, Foot])[]): ((t: number) => P) => {
  const N = ['lfx', 'lfy', 'lfz', 'lfp', 'lft', 'rfx', 'rfy', 'rfz', 'rfp', 'rft'] as const, full: [number, Record<string, number>][] = [];
  let v = Object.fromEntries(N.map((n) => [n, 0])) as Record<string, number>;
  for (const [t, k] of keys) { v = { ...v, ...k } as Record<string, number>; full.push([t, v]); }
  return (t) => {
    let a = full[0], b = full[0];
    for (const q of full) { if (q[0] <= t) a = q; else { b = q; break; } b = q; }
    const u = b[0] > a[0] ? sm((t - a[0]) / (b[0] - a[0])) : 0, o: Record<string, number> = {};
    for (const n of N) o[n] = (R as unknown as Record<string, number>)[n] + mixn(a[1][n], b[1][n], u);
    return o as P;
  };
};

// --- THE SHOVEL OF COALS, ALL NEW: he folds round the shovel as he drives it into himself, one fist on his own rim, and grinds it round with his hips; rips it
// out rearing; turns his back on you and sinks, the load low behind him; then uncoils from the heels like a man who throws the hammer: the shovel sweeps round
// his right side and up, he comes off his heels, and the coals leave it at the top; it carries him round, and he sags. ------------------------------------------
const COALS = ((): Plan => {
  const C = ST_COALS, [s0, s1] = C.strike;
  const IN: StKey = { body: { pz: R.pz - 13, px: 1, pitch: 9, bend: 17, yaw: 6, twist: 6, hunch: 24, faceUp: -20, faceTurn: -8, lk: 24, rk: -24 }, grip: [56, -19, 62], az: 141, el: -4, hold: 52, face: [0.15, 0.2, 1], left: [23, -9, -24], wl: [-0.2, 1, 0.35], wr: [-0.4, -1, 0.1] };
  const COIL: StKey = { body: { pz: R.pz - 21, px: -19, pitch: 5, bend: 11, yaw: -48, twist: -28, side: -7, roll: -5, hunch: 12, faceUp: 6, faceTurn: 46, lk: 20, rk: -26 }, grip: [-37, -45, 40], az: 196, el: -19, hold: 4, face: [0, 0, 1], left: [20, -30, -26], wl: [0.2, 0.9, 0.1], wr: [-0.7, -0.6, 0.2] };
  return { long: C.long, strike: C.strike, hit: C.hit, keys: [
    [0, {}],
    [0.18, { body: { pz: R.pz + 2, px: -3, pitch: -5, bend: -7, yaw: 10, twist: 10, side: 3, hunch: 4, faceUp: 4 }, grip: [36, -38, 76], az: 72, el: -2, hold: 30, left: [18, 2, -30], wl: [-0.2, 1, 0.2], wr: [-0.4, -0.9, 0] }],
    [0.3, { ...IN, body: { ...IN.body, pz: R.pz - 8, bend: 12 }, grip: [52, -26, 68], az: 128, el: -7, hold: 46 }],
    [C.plunge, IN],
    [0.5, { ...IN, body: { ...IN.body, yaw: 14, roll: 6, side: 5, pz: R.pz - 11 }, grip: [54, -15, 64], el: 0 }],
    [0.62, { ...IN, body: { ...IN.body, yaw: -4, roll: -6, side: -5, pz: R.pz - 15 }, grip: [57, -22, 60], el: -7 }],
    [0.7, { ...IN, body: { ...IN.body, yaw: 12, roll: 4, side: 4, pz: R.pz - 12 }, grip: [54, -16, 63], el: -1 }],
    [C.out, { body: { pz: R.pz + 1, px: -5, pitch: -9, bend: -13, yaw: -4, twist: -8, hunch: 4, faceUp: 6 }, grip: [50, -35, 88], az: 152, el: 6, hold: 42, face: [0.2, 0, 1], left: [16, 10, -30], wl: [-0.2, 1, 0.1], wr: [-0.4, -0.9, 0] }],
    [1.02, { body: { pz: R.pz - 1, px: -5, pitch: -3, bend: -4, yaw: -22, twist: -16, side: -2, hunch: 7, faceUp: 6, faceTurn: 20 }, grip: [26, -58, 78], az: 172, el: 8, hold: 26, face: [0, 0, 1], left: [20, -10, -30], wr: [-0.4, -0.9, 0.1] }],
    [C.warn[0], COIL], [1.42, shaken(COIL, 1)], [1.52, { ...COIL, body: { ...COIL.body, pz: R.pz - 22, twist: -31 } }], [1.62, shaken(COIL, 3)], [C.warn[1], { ...COIL, body: { ...COIL.body, pz: R.pz - 22, twist: -32 } }],
    // (his hips go first: they are round before his shoulders have begun)
    [s0, { ...COIL, body: { ...COIL.body, pz: R.pz - 16, px: -1, yaw: -14, twist: -54, faceTurn: 60 }, az: 204, el: -16, left: [21, -20, -26] }],
    [s1, { body: { pz: R.pz + 6, px: 16, pitch: -4, bend: -13, yaw: 16, twist: 20, side: 4, hunch: 2, faceUp: 14, faceTurn: -12 }, grip: [47, -33, 100], az: 370, el: 48, hold: 4, face: [-0.74, 0, 0.67], left: [-26, 22, -20], wl: [-0.8, 0.6, 0.1], wr: [-0.2, -0.9, 0.2] }],
    [1.98, { body: { pz: R.pz + 2, px: 18, pitch: -2, bend: -8, yaw: 38, twist: 30, side: 8, roll: 5, hunch: 6, faceUp: 12, faceTurn: -30 }, grip: [38, -4, 116], az: 432, el: 50, hold: 4, face: [-0.5, -0.5, 0.6], left: [-30, 16, -28], wl: [-0.8, 0.6, 0], wr: [0.2, -0.9, 0.3] }],
    [2.24, { body: { pz: R.pz - 11, px: 11, pitch: 11, bend: 18, yaw: 30, twist: 14, hunch: 24, faceUp: -10, faceTurn: -12 }, grip: [70, -9, 60], az: 404, el: -14, hold: 4, face: [0, 0, 1], left: [4, 10, -46], wr: [-0.5, -0.9, -0.1] }],
    [2.6, { body: { pz: R.pz - 6, px: 5, pitch: 6, bend: 9, yaw: 10, twist: 4, hunch: 18, faceUp: -4 }, grip: [38, -28, 52], az: 366, el: -28, hold: 4, face: [0, 0, 1], wr: [-0.8, -0.8, -0.1] }],
    [C.long, { az: (ST_KEY0.az as number) + 360, wr: [-1, -0.6, -0.1] }],
  ] };
})();
const coalsStep = feetBy([[0, {}], [0.1, {}], [0.22, { lfx: 3, lfy: 5, lfz: 5 }], [0.32, { lfx: 5, lfy: 6, lfz: 0, lft: 10 }], [0.92, {}], [1.08, { rfx: -12, rfy: -5, rfz: 8, rft: -24 }], [1.24, { rfx: -21, rfy: -6, rfz: 0, rft: -44 }],
  [1.6, {}], [1.72, { lfx: 16, lfy: 2, lfz: 9, lft: 0 }], [1.8, { lfx: 21, lfy: 1, lfz: 0 }], [f(55), { rfp: 34, rft: -20, rfz: 3 }], [2.02, { rfx: -16, rfp: 46, rft: 4, rfz: 7 }], [2.24, { rfx: -14, rfp: 30, rfz: 5 }],
  [2.42, { rfx: -6, rfy: -2, rfz: 6, rfp: 8, rft: 0 }], [2.58, { rfx: 0, rfy: 0, rfz: 0, rfp: 0 }], [2.66, {}], [2.82, { lfx: 9, lfy: 0, lfz: 5 }], [2.98, { lfx: 0, lfy: 0, lfz: 0, lft: 0 }]]);

// --- THE RAKE, ALL NEW: he hauls the shovel straight up over his head in both fists and one boot with it, hangs there leant back on the other leg; then the boot
// stamps, he comes down on his knee behind it, and the blade's edge goes into the floor; he drags it round on that knee with his whole trunk, low, and hurls
// himself up out of the end of it. -----------------------------------------------------------------------------------------------------------------------------------
export const RAKE = ((): Plan => {
  const K = ST_RAKE, [s0, s1] = K.strike;
  const HIGH: StKey = { body: { pz: R.pz + 1, px: -12, py: 7, pitch: -14, bend: -13, yaw: -16, twist: -10, side: 8, roll: 8, hunch: -6, shrug: 1, faceUp: 0, faceTurn: 20 }, grip: [-17, -13, 141], az: -84, el: 84, hold: 24, face: [0, -1, 0.2], on: 1, al: 5, left: [-4, -14, 34], wl: [0.3, 1, 0.1], wr: [0.2, -1, 0.1] };
  /** Knelt, the blade `deg` off his forward on the floor. */
  const low = (deg: number, b: P): StKey => { const y = deg * 0.72 * Math.PI / 180, bx = deg < -60 ? 26 : 30, by = -19; return { body: { pz: R.pz - 25, px: 6, pitch: 9, bend: 14, hunch: 18, faceUp: 0, yaw: deg * 0.55, twist: deg * 0.2, ...b }, grip: [bx * Math.cos(y) - by * Math.sin(y), bx * Math.sin(y) + by * Math.cos(y), 28], az: deg - 4, el: -26.5, hold: 4, face: [0, 0, 1], on: 1, al: 25, left: [16, -4, -36], wl: [-0.1, 1, 0.2], wr: [-0.3, -1, 0.1] }; };
  return { long: K.long, strike: K.strike, hit: K.hit, keys: [
    [0, {}],
    // (sunk first, to get under it)
    [0.16, { body: { pz: R.pz - 8, px: 2, pitch: 9, bend: 13, yaw: -6, twist: -4, hunch: 20, faceUp: -10 }, grip: [18, -32, 54], az: -34, el: -34, hold: 14, on: 0.2, al: 24, left: [30, -6, -22], wl: [0, 1, 0.4], wr: [-0.5, -1, -0.1] }],
    [0.32, { body: { pz: R.pz - 2, px: -4, py: 3, pitch: -2, bend: -2, yaw: -14, twist: -10, side: 2, hunch: 6, faceTurn: 14 }, grip: [12, -34, 104], az: -64, el: 46, hold: 24, face: [0, -0.6, 0.8], on: 0.5, al: 5, left: [34, -12, 14], wl: [0.5, 1, 0.4], wr: [0, -0.5, 0.4] }],
    [K.warn[0] + 0.1, HIGH], [0.59, shaken(HIGH, 1, 0.8)], [0.66, { ...HIGH, body: { ...HIGH.body, bend: -16, px: -13.5 }, el: 88 }], [0.76, shaken(HIGH, 2, 0.8)], [K.warn[1], { ...HIGH, body: { ...HIGH.body, bend: -17, px: -14 }, el: 90 }],
    [s0, { ...HIGH, body: { ...HIGH.body, pz: R.pz - 5, px: -1, py: 1, yaw: -40, twist: 6, bend: -16, pitch: -8 }, el: 82 }],
    [s1, low(RAKE_ARC[0], { hunch: 24, bend: 18, pz: R.pz - 27, side: -6, faceTurn: 8 })],
    [f(34), low(-46, { side: -3 })], [f(38), low(-8, { side: -1 })],
    [K.drag[1], low(RAKE_ARC[1], { side: 5, pz: R.pz - 21, twist: 18 })],
    // (up out of it: the shovel flung on, and up)
    [1.72, { body: { pz: R.pz - 3, px: 2, py: 3, pitch: -4, bend: -8, yaw: 50, twist: 24, side: 6, hunch: 4, faceTurn: -30, faceUp: 8 }, grip: [42, 16, 108], az: 96, el: 38, hold: 4, face: [0.2, -0.6, 0.7], on: 0.35, al: 25, left: [12, 14, -12], wr: [-0.5, -0.5, -0.6] }],
    [2.02, { body: { pz: R.pz - 6, px: 3, pitch: 6, bend: 9, yaw: 34, twist: 8, hunch: 18, faceUp: -4, faceTurn: -14 }, grip: [47, 0, 74], az: 58, el: -8, face: [0, 0, 1], on: 0, al: 25, wr: [-1, -1, -0.1] }],
    [2.5, { body: { pz: R.pz - 3, px: 1, pitch: 4, bend: 5, yaw: 8, hunch: 15 }, grip: [24, -28, 54], az: 6, el: -33, wr: [-0.9, -0.7, -0.1] }],
    [K.long, {}],
  ] };
})();
const rakeStep = feetBy([[0, {}], [0.2, {}], [0.44, { rfx: 20, rfy: -5, rfz: 33, rfp: 26, rft: -20 }], [0.9, { rfz: 36, rfx: 21 }], [f(29), { rfx: 18, rfy: -9, rfz: 20, rfp: 4, rft: -28 }], [f(31), { rfx: 13, rfy: -12, rfz: 0, rfp: 0, rft: -34, lfx: -13, lfp: 48, lfz: 7 }],
  [f(45), { lfx: -15, lfp: 58, lfz: 9, rft: -10 }], [1.72, { lfx: -14, lfp: 30, lfz: 5 }], [1.98, { lfx: -14, lfp: 8, lfz: 0 }], [2.12, { lfx: -7, lfz: 6 }], [2.28, { lfx: 0, lfz: 0, lfp: 0 }], [2.36, {}], [2.54, { rfx: 6, rfy: -6, rfz: 6, rft: -4 }], [2.72, { rfx: 0, rfy: 0, rfz: 0, rft: 0 }]]);
// --- THE FURNACE BURSTS: he tears himself open ------------------------------------------------------------------------------------------------------------
/** The shovel driven in at `PLANT`, let go of; his hands on the bars from `grab`; tugged; torn open by `torn`; the doors pushed to, the shovel taken up again. */
export const TEAR = { plant: 0.26, off: 0.3, grab: 0.56, tug: 0.7, rip: 0.92, torn: 1.04, shut: [2.5, 2.74], back: 3.02 } as const;
const BURST = ((): Plan => {
  const K = ST_BURST, [s0, s1] = K.strike;
  const STUCK: StKey = { body: { pz: R.pz - 4, px: 0, pitch: 6, bend: 8, yaw: -8, twist: -6, side: -4, hunch: 14, faceUp: -6, faceTurn: -14 }, grip: [15, -50, 60], az: -20, el: -86, hold: 18, face: [1, 0, 0], left: [8, 14, -34] };
  // (both fists on his own bars, his elbows out like wings, his head down over them)
  const GRAB: StKey = { body: { pz: R.pz - 5, px: -1, pitch: 5, bend: 10, yaw: 0, twist: 0, hunch: 20, shrug: 0.5, faceUp: -14, faceTurn: 0 }, grip: [34, -5, 59], az: -20, el: -86, hold: 18, face: [1, 0, 0], left: [26, -20, -26], wl: [-0.1, 1, 0.3], wr: [-0.1, -1, 0.3] };
  const TUG: StKey = { ...GRAB, body: { ...GRAB.body, pz: R.pz - 6.5, pitch: 1, bend: 5, px: -3, hunch: 16, faceUp: -6, shrug: 0.9 }, grip: [32, -9, 60], left: [24, -16, -25] };
  const TORN: StKey = { body: { pz: R.pz + 2, px: -6, pitch: -14, bend: -19, yaw: 0, twist: 0, hunch: -4, shrug: 0, faceUp: 24, faceTurn: 0 }, grip: [17, -62, 84], az: -20, el: -86, hold: 18, face: [1, 0, 0], left: [16, 37, -7], wl: [-0.6, 0.7, -0.5], wr: [-0.6, -0.7, -0.5] };
  const OUT: StKey = { body: { pz: R.pz - 8, px: 14, pitch: 9, bend: 11, hunch: 14, shrug: 0.3, faceUp: 10, lk: 22, rk: -22 }, grip: [12, -62, 62], az: -20, el: -86, hold: 18, face: [1, 0, 0], left: [4, 40, -24], wl: [-0.7, 0.6, 0.2], wr: [-0.7, -0.6, 0.2] };
  const SPENT: StKey = { body: { pz: R.pz - 10, px: 7, pitch: 14, bend: 17, hunch: 24, shrug: 0.6, faceUp: -8, lk: 20, rk: -20 }, grip: [26, -30, 38], az: -20, el: -86, hold: 18, face: [1, 0, 0], left: [18, 2, -46], wl: [-0.4, 0.9, 0], wr: [-0.4, -0.9, 0] };
  return { long: K.long, strike: K.strike, hit: K.hit, keys: [
    [0, {}],
    [0.14, { body: { pz: R.pz + 1, px: -1, pitch: 0, bend: -2, side: 3, twist: -8, hunch: 8, faceTurn: -14 }, grip: [12, -48, 78], az: -30, el: -72, hold: 22, face: [1, 0, 0], left: [4, 12, -38] }],
    [TEAR.plant, STUCK], [TEAR.off, STUCK],
    [TEAR.grab, GRAB], [TEAR.tug, TUG], [0.78, shaken(TUG, 1, 1.2)], [0.86, shaken(TUG, 2, 1.2)], [TEAR.rip, TUG],
    [TEAR.torn, TORN], [1.14, shaken(TORN, 1)], [1.24, shaken(TORN, 2)], [K.warn[1], TORN],
    [s0, { ...TORN, body: { ...TORN.body, px: 0, pitch: -7, bend: -26 } }],
    [s1, OUT], [1.62, { ...OUT, body: { ...OUT.body, px: 16, pitch: 11, bend: 13, pz: R.pz - 10 } }],
    [K.spent, SPENT], [2.36, { ...SPENT, body: { ...SPENT.body, pz: R.pz - 9 } }],
    // (he pushes his doors to, one hand to each; and takes the shovel out of the floor)
    [2.52, { body: { pz: R.pz - 5, px: 2, pitch: 6, bend: 8, hunch: 18, faceUp: -12 }, grip: [39, -24, 60], az: -20, el: -86, hold: 18, face: [1, 0, 0], left: [32, 2, -26], wl: [-0.1, 1, 0], wr: [-0.1, -1, 0] }],
    [2.72, { body: { pz: R.pz - 3.5, px: 0, pitch: 3, bend: 4, hunch: 16, faceUp: -10 }, grip: [33, -7, 60], az: -20, el: -86, hold: 18, face: [1, 0, 0], left: [26, -20, -26], wl: [-0.1, 1, 0], wr: [-0.1, -1, 0] }],
    [TEAR.back, { ...STUCK, body: { ...STUCK.body, pz: R.pz - 3, side: -2 } }],
    [K.long, {}],
  ] };
})();
const burstFeet = footwork(B, {
  L: { start: L0, moves: [{ t0: 0.34, t1: 0.54, to: plantBy(L0, -1, 5, 6), lift: 3.5 }, { t0: ST_BURST.hit - 0.13, t1: ST_BURST.hit, to: plantBy(L0, 15, 4, -4), lift: 5 }, { t0: 2.62, t1: 2.98, to: L0, lift: 3 }] },
  R: { start: R0, moves: [{ t0: 0.02, t1: 0.22, to: plantBy(R0, 1, -5, -8), lift: 4 }, { t0: 3.05, t1: 3.32, to: R0, lift: 3 }] },
});
// --- STANDING AND WALKING ------------------------------------------------------------------------------------------------------------------------------------
const WALK = ST_WALK.frames / ST_WALK.fps, TAU = Math.PI * 2;
/** Today's breath, his fists where he carries them now. */
export const standNow = (t: number): StKey => { const k = standKey(t), l = k.left as V3, l0 = ST_KEY0.left as V3; return { ...k, left: add(LEFT0, sub(l, l0)), wl: [-0.7, 0.8, -0.1], wr: [-1, -0.6, -0.1] }; };
/** Every step a decision: he leans out over the foot that is coming down, drops on it with all of him, and hauls the other after. */
const walkMore = (t: number): StKey => {
  const k = walkKey(t), a = (t / WALK) * TAU, c = Math.cos(a), drop = Math.cos(2 * a), b = k.body as Record<string, number>;
  k.left = add(LEFT0, sub(k.left as V3, ST_KEY0.left as V3)); k.wl = [-0.7, 0.8, -0.1]; k.wr = [-1, -0.6, -0.1];
  return more(k, { py: 4.4 * c, roll: 6.2 * c, side: 3.2 * c, pz: b.pz - 1.6 * Math.max(0, drop) ** 2, yaw: 8 * Math.sin(a), twist: -9 * Math.sin(a), hunch: b.hunch + 3 * Math.max(0, drop), faceTilt: 1.0 * c, faceTurn: 1.5 * Math.sin(a) } as P);
};
const LONG = { idle: 2.4, walk: WALK, attack: ST_LONG.attack, rake: ST_LONG.rake, burst: ST_LONG.burst, reel: ST_REEL, die: ST_DIES.long } as const;
const heatOf = (list: string, t: number): number => {
  const h = heatAt(list === 'idle' ? 'stand' : list === 'die' ? 'dying' : list, t) + (list === 'idle' || list === 'walk' ? 0.08 : -0.02);
  if (list !== 'burst') return h;
  return 0.5 + 0.35 * ramp(t, 0.3, TEAR.tug) + 0.4 * ramp(t, TEAR.tug, TEAR.torn) + 0.35 * ramp(t, TEAR.torn, ST_BURST.warn[1]) - 1.4 * ramp(t, ST_BURST.hit + 0.1, ST_BURST.spent) + 0.3 * ramp(t, 2.5, 3.4);
};
const since = (t: number, t0: number, k: number): { k: number; since: number } | null => (t >= t0 && t < t0 + 0.6 ? { k, since: t - t0 } : null);
/** His eyes going gold: the warning (today's). */
const gold = (t: number, w0: number, hit: number): number => ramp(t, w0 - 0.2, w0) * (1 - ramp(t, hit + 0.02, hit + 0.2));

const M0 = (long: number, fps: number, plan: Plan, o: Omit<SaMove, 'long' | 'fps' | 'n' | 'num'>): SaMove => ({ long, fps, n: Math.round(long * fps) + (o.loop ? 0 : 1), num: numbersFn(based(plan)), ...o });
export const SA_MOVES: Record<string, SaMove> = {
  idle: M0(LONG.idle, ST_STAND.fps, round(LONG.idle, standNow), { loop: true, say: (t) => ({ heat: heatOf('idle', t), smoke: 0.55 + 0.35 * Math.max(0, -Math.sin((t / LONG.idle) * TAU)) }) }),
  walk: M0(LONG.walk, ST_WALK.fps, round(LONG.walk, walkMore), { loop: true, say: (t) => ({ heat: heatOf('walk', t), smoke: 0.7, scrape: 0.35 }) }),
  attack: M0(LONG.attack, 30, COALS, {
    feet: coalsStep, slow: [[1.32, 1.64], [2.2, 3.1]],
    say: (t) => { const C = ST_COALS, d = ramp(t, C.open[0], C.open[1]) * (1 - ramp(t, C.shut[0], C.shut[1])); return { heat: heatOf('attack', t), doorL: d, doorR: d, load: t >= C.hit - 1e-6 ? 0 : ramp(t, C.plunge + 0.04, 0.7), hot: 0.55 + 0.45 * ramp(t, C.out, C.warn[0]), gold: gold(t, C.warn[0], C.hit), left: ramp(t, 1.0, 1.3) * (1 - ramp(t, C.hit, 2.1)), burst: since(t, C.shut[1], 0.9) ?? since(t, C.open[0] + 0.06, 1), smoke: 0.8 }; },
  }),
  die: M0(LONG.die, 20, carried(diesPlan(), 0.2), {
    slow: [[2.95, 4.2, 4]],
    say: (t) => { const k = ramp(t, ST_DIES.build[0], ST_DIES.strike[0]); return { heat: 0.55 + 0.4 * ramp(t, 0, 0.25) + 0.75 * k, over: 0.82 * k ** 2.6, doorL: 0.1 * k, doorR: 0.16 * k, left: 0.2, right: t > ST_DIES.drop ? 0.2 : undefined, dropped: t > ST_DIES.drop ? ramp(t, ST_DIES.drop, 0.4 + ST_DIES.drop) ** 0.7 : undefined, burst: since(t, 0.02, 0.9) ?? (t > 0.9 ? since(t, 0.9, 1.2) : null), smoke: 0.7 + 0.5 * k }; },
  }),
  reel: M0(LONG.reel, 30, carried(reelPlan()), { say: (t) => ({ heat: 0.5 + 0.5 * Math.sin(Math.PI * clamp(t / ST_REEL)), doorL: 0.22 * Math.sin(Math.PI * clamp(t / 0.3)), doorR: 0.3 * Math.sin(Math.PI * clamp(t / 0.3)), burst: since(t, 0.02, 0.9), smoke: 0.7 }) }),
  rake: M0(LONG.rake, 30, RAKE, {
    feet: rakeStep, slow: [[0.42, 0.86], [1.9, 3.0]],
    say: (t) => ({ heat: heatOf('rake', t), gold: gold(t, ST_RAKE.warn[0], ST_RAKE.hit), left: ramp(t, 0.2, 0.42) * (1 - ramp(t, ST_RAKE.hit, 1.6)), scrape: t >= ST_RAKE.hit - 1e-6 && t <= ST_RAKE.drag[1] + 0.05 ? 1 : 0, smoke: 0.8 }),
  }),
  burst: M0(LONG.burst, 30, BURST, {
    feet: burstFeet, slow: [[1.9, 3.4], [1.08, 1.32]],
    say: (t) => {
      const K = ST_BURST, tug = 0.05 * ramp(t, TEAR.grab + 0.04, TEAR.tug), d = Math.max(tug * (1 + 0.5 * Math.sin(t * 60)), ramp(t, TEAR.rip, TEAR.torn + 0.02) ** 0.7) * (1 - ramp(t, TEAR.shut[0], TEAR.shut[1])), on = t > TEAR.grab - 0.05 && t < TEAR.torn - 0.05;
      return { heat: heatOf('burst', t), doorL: d, doorR: d, gold: gold(t, K.warn[0], K.hit), right: t < TEAR.off || t > TEAR.back ? undefined : on ? 1 : 0.25 + 0.75 * ramp(t, TEAR.torn, 1.2) * (1 - ramp(t, 1.5, 2)), gripR: on ? [0, 0, 1] : undefined, left: on ? 2 : 0.25 + 0.75 * ramp(t, TEAR.torn, 1.2) * (1 - ramp(t, 1.5, 2)), gripL: [0, 0, 1],
        gout: ramp(t, K.strike[0], K.hit) * (1 - ramp(t, K.hit + 0.2, 1.95)), reach: 42 + 48 * ramp(t, K.hit - 0.04, K.hit + 0.16), burst: since(t, TEAR.torn - 0.06, 1.6) ?? since(t, TEAR.shut[1], 0.7), smoke: 0.9 + 0.4 * ramp(t, K.hit, K.spent) };
    },
    // (standing in the floor where he drove it)
    spade: (t, held) => (t <= TEAR.off || t >= TEAR.back ? held : planted()),
  }),
};
export const SA_LISTS = ['idle', 'walk', 'attack', 'die', 'reel', 'rake', 'burst'] as const;
let _pl: Spade | null = null;
const planted = (): Spade => (_pl ??= spadeAt(SA_MOVES.burst, TEAR.off, bonesAt(SA_MOVES.burst, TEAR.off)));

const wrap = (m: SaMove, t: number): number => (m.loop ? ((t % m.long) + m.long) % m.long : clamp(t, 0, m.long));
export function bonesAt(m: SaMove, t0: number): Skeleton {
  const t = wrap(m, t0), q = { ...R, ...poseOfNumbers(m.num(t)), ...(m.feet ? m.feet(t) : {}) } as Posed;
  // (his feet further apart than today's, and he a little lower between them)
  return solve(B, { ...q, lfy: q.lfy + 3.5, rfy: q.rfy - 3.5, pz: q.pz - 0.6 } as Posed);
}
function spadeAt(m: SaMove, t: number, s: Skeleton): Spade {
  const v = m.num(wrap(m, t)), way = norm(heading(v.az, v.el)), q = spadeOf(s.handR, way, [v.fx, v.fy, v.fz], v.hold);
  // (never through the floor: lifted out of it, but where he drives it in)
  const low = Math.min(q.lip[2], q.heel[2]) - SPADE.half * Math.abs(q.across[2]);
  if (low > 0.4 || (m === SA_MOVES.burst && t > 0.12 && t < 3.2)) return q;
  const up = 0.5 - low, tip = at3(q.lip, [0, 0, 1], up), w2 = norm(sub(tip, s.handR)), w1 = norm(sub(q.lip, s.handR)), turnBy = add(way, sub(w2, w1));
  return spadeOf(s.handR, norm(turnBy), [v.fx, v.fy, v.fz], v.hold);
}
export function spadeOn(m: SaMove, t: number, s: Skeleton): Spade | null {
  const held = spadeAt(m, t, s);
  return m.spade ? m.spade(wrap(m, t), held) : held;
}

// --- WHAT HANGS: the skirt's hem and his belly on springs behind his hips, 120 steps a second ------------------------------------------------------------------
interface Hang { drag: V3; sway: V3 }
const HANGS = new Map<SaMove, Hang[]>();
function hangsOf(m: SaMove): Hang[] {
  let out = HANGS.get(m);
  if (out) return out;
  const dt = 1 / 120, lead = m.loop ? m.long * 2 : 0.4, memo = new Map<number, V3>(), at = (t: number): V3 => {
    // (his hips at the pictures' own times, straight between: the bones are dear)
    const q = Math.max(m.loop ? -1e9 : 0, t) * 30, i = Math.floor(q), g = (n: number): V3 => { const key = m.loop ? ((n % Math.round(m.long * 30)) + Math.round(m.long * 30)) % Math.round(m.long * 30) : n; let v = memo.get(key); if (!v) { const s = bonesAt(m, key / 30); memo.set(key, (v = add(mul(s.pelvis, 0.5), mul(s.ribs, 0.5)))); } return v; }, a = g(i), b = g(i + 1);
    return add(mul(a, 1 - (q - i)), mul(b, q - i));
  };
  let h = at(-lead), hv: V3 = [0, 0, 0], c = h, cv: V3 = [0, 0, 0];
  out = [];
  let next = 0;
  for (let i = 0, t = -lead; next < m.n; i++, t = -lead + i * dt) {
    const p = at(t);
    hv = add(hv, mul(add(mul(sub(p, h), 95), mul(hv, -7)), dt)); h = add(h, mul(hv, dt));
    cv = add(cv, mul(add(mul(sub(p, c), 420), mul(cv, -15)), dt)); c = add(c, mul(cv, dt));
    if (t >= next / m.fps - 1e-6) {
      const cap = (v: V3, k: number): V3 => (len(v) > k ? mul(v, k / len(v)) : v), d = sub(h, p), e = sub(c, p);
      out.push({ drag: cap([d[0] * 1.5, d[1] * 1.5, 0], 13), sway: cap(mul(e, 0.9), 2.6) });
      next++;
    }
  }
  HANGS.set(m, out);
  return out;
}

/** What strikes, these last moments: from where its wind-up ended. */
function smearOf(m: SaMove, list: string, t: number): [V3, V3][] {
  const st = list === 'attack' ? ST_COALS.strike : list === 'rake' ? ST_RAKE.strike : null;
  if (!st || t <= st[0] + 1e-6 || t > (list === 'rake' ? ST_RAKE.drag[1] : st[1] + f(1)) + 1e-6) return [];
  const from = Math.max(t > st[1] + f(0.5) ? st[1] : st[0] - f(0.3), t - f(list === 'rake' && t > st[1] + f(1) ? 2.6 : 2.3)), n = 9;
  return Array.from({ length: n + 1 }, (_, i) => { const u = mixn(from, t, i / n), s = bonesAt(m, u), w = spadeAt(m, u, s); return [at3(w.heel, w.way, -10), at3(w.lip, w.blade, 3)] as [V3, V3]; });
}
const NONE: Omit<StokeSay, 'spade' | 'drag' | 'sway' | 'smear'> = { heat: 0.5, doorL: 0, doorR: 0, left: 0, load: 0, hot: 0, gold: 0, gout: 0, reach: 0, scrape: 0, burst: null, smoke: 0.6, over: 0 };
export function frameAt(list: string, t: number): SaFrame {
  const m = SA_MOVES[list], i = clamp(Math.round(t * m.fps), 0, m.n - 1), hang = hangsOf(m)[i];
  // (from his bursting on he is what he was in that moment: art/stoker_anew_fall.ts)
  const fall = list === 'die' && t >= ST_DIES.hit - 1e-6 ? t - ST_DIES.hit : undefined, tt = fall === undefined ? t : ST_DIES.hit;
  let s = bonesAt(m, tt);
  if (list === 'die' && tt > ST_DIES.stiff) { const k = ramp(tt, ST_DIES.build[0], ST_DIES.strike[0]), q = Math.round(tt * 20) % 2 ? 1 : -1, d: V3 = [0.4 * q * k, 1.1 * q * k, 0]; s = Object.fromEntries(Object.entries(s).map(([key, v]) => [key, Array.isArray(v) && typeof v[0] === 'number' && !/^(pole|point|across|ankle|heel|toe)/.test(key) ? add(v as unknown as V3, d) : v])) as unknown as Skeleton; }
  const spade = list === 'die' && t > ST_DIES.drop ? null : spadeOn(m, t, s), said = m.say(tt, s);
  // (his left fist closes on the haft wherever it is on it)
  if (spade && said.left !== 2 && !m.spade) { const q = sub(s.handL, spade.top), k = dot(q, spade.way); if (k > -4 && k < 60 && len(sub(q, mul(spade.way, k))) < 3.4) { said.left = 2; said.gripL = spade.way; } }
  return { s, t, fall, x: { ...NONE, ...said, spade, smear: smearOf(m, list, t), ...hang } };
}
/** One moment of a move that is no list of his (his arrival). */
export function moveFrame(m: SaMove, t: number): SaFrame {
  const s = bonesAt(m, t);
  return { s, t, x: { ...NONE, ...m.say(t, s), spade: spadeOn(m, t, s), smear: [], ...hangsOf(m)[clamp(Math.round(t * m.fps), 0, m.n - 1)] } };
}
/** Whose picture is shown for picture `i` (its own, or one some before it: slow stretches are painted at half pace). */
export function shownAs(m: { fps: number; n: number; slow?: Slow }, i: number): number {
  if (i === m.n - 1) return i;
  for (const [a, b, every] of m.slow ?? []) {
    const i0 = Math.ceil(a * m.fps - 1e-6), i1 = Math.floor(b * m.fps + 1e-6), k = every ?? 2;
    if (i >= i0 && i <= i1) { const j = i0 + Math.floor((i - i0) / k) * k; return j === i ? i : shownAs(m, j); }
  }
  return i;
}
