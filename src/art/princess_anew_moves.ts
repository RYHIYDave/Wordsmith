// HOW THE PRINCESS PAINTED ANEW MOVES (art/princess_anew.ts paints her; floor 16). Her eleven lists, each as long and each blow on the very frame as
// today's (art/princess_moves.ts, princess_ride.ts, godot/scripts/act3/princess.gd): the same moves on a body a quarter taller, thrown further.
// WHAT HANGS ON HER (`clothOf`) is stepped 120 times a second in the world she glides through: her gown's skirt, one net round her, torn from the knee
// down into long feathers; her sleeves, a swan's wing each; her hair; the vine in her hand. The gown goes round her legs and round her steed, never
// through them; it hangs down past her toes, and where she sinks to the floor it lies on it.
import { footOn, kneelHips } from './bosses3';
import type { Plant } from './bosses3';
import { TILE3 } from './new_mobs3';
import { track } from './princess_ride';
import { STEED_READY, bodyOf, seatOf, steedAt } from './princess_anew_steed';
import type { SteedAt } from './princess_anew_steed';
import { add, buildOf, cross, dot, len, lerp3, mul, norm, solve, standing, sub } from './skeleton';
import type { Bones, Build, Posed, Skeleton, V3 } from './skeleton';

const D = Math.PI / 180;
export const clamp = (v: number): number => Math.max(0, Math.min(1, v));
export const smooth = (a: number, b: number, t: number): number => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
export type P = Partial<Bones>;

/** Her body: a grown young woman, a head and more over the knight; long in the leg and the neck, small in the head. */
export const PW_BODY: Build = { ...buildOf(69, 1.26, { shoulders: 0.86, chest: 0.86, depth: 0.9, waist: 0.58, hips: 0.94, legs: 1.1, arms: 1.05, trunk: 1.0, limbs: 0.7 }), neck: 8.6 };
const B = PW_BODY;
/** Each hand from its own shoulder, along her own forward, left and up. */
const hands = (l: V3, r: V3, le = -30, re = 30): P => ({ lhIn: 1, lhx: l[0], lhy: l[1], lhz: l[2], le, rhIn: 1, rhx: r[0], rhy: r[1], rhz: r[2], re });
/** Her ankles, moved from where she would stand: forward, left, up; her toes pointed down. */
const feet = (l: V3, r: V3, lp = 60, rp = 66): P => ({ lfx: l[0], lfy: l[1], lfz: l[2], lfp: lp, lft: 4, rfx: r[0], rfy: r[1], rfz: r[2], rfp: rp, rft: -4 });
/** How high she floats. */
export const HOVER = 9;
export const REST: Bones = {
  ...standing(B), px: 0, pz: HOVER, pitch: -3, bend: -6, roll: 0, side: 1, yaw: 4, twist: -4, hunch: 0, faceUp: 0, faceTilt: 7, faceTurn: -4, lk: 6, rk: -4, lkUp: 0, rkUp: 0,
  ...feet([0, -1.6, 6.2], [-5.5, 1.6, 8.5]), ...hands([12, 16, -6], [8, -21, -3], -60, 60), out: 0,
} as Bones;
const R = REST;

// --- a move: every field smooth through its keys, straight through its strike ------------------------------------------------------------------------
const FIELDS = ['px', 'py', 'pz', 'yaw', 'pitch', 'roll', 'twist', 'bend', 'side', 'hunch', 'faceTurn', 'faceUp', 'faceTilt', 'lhx', 'lhy', 'lhz', 'rhx', 'rhy', 'rhz', 'le', 're', 'lfx', 'lfy', 'lfz', 'lfp', 'lft', 'rfx', 'rfy', 'rfz', 'rfp', 'rft', 'lk', 'rk', 'lkUp', 'rkUp'] as const;
/** What the bones do not say. */
export interface Extra {
  /** The warning: her nettles stand up off her and their hairs burn (0 to 1). */
  warn: number;
  /** Her nettles gone grey (0 to 1), and dropped from her (0 to 1). */
  grey: number;
  drop: number;
  /** Her gown thrown out round her. */
  flare: number;
  /** Her right hand's first finger laid straight. */
  finger: number;
  /** Her steed, and how much of it is there. */
  steed: SteedAt | null;
  /** What else her gown goes round (a seat): from, to, how thick. */
  round?: readonly [V3, V3, number][];
}
const LIVE: Extra = { warn: 0, grey: 0, drop: 0, flare: 0, finger: 0, steed: null };
export interface PwMove {
  name: string; fps: number; n: number; long: number; loop?: boolean;
  pose: (t: number) => P;
  /** Before its first moment (the cloth's lead): what she was doing; else she stands as it begins. */
  before?: (t: number) => P;
  xBefore?: (t: number) => Partial<Extra>;
  x?: (t: number) => Partial<Extra>;
  /** The game carries her so: her own lengths a second, forward. */
  go?: (t: number) => number;
  strike?: readonly [number, number];
  /** Her vine where the move says it is, and how much of it (0: it hangs as it hangs). */
  whip?: (s: Skeleton, t: number) => { v: V3[]; k: number };
}
function through(keys: readonly (readonly [number, P])[], strike?: readonly [number, number]): (t: number) => P {
  const full = keys.map(([t, p]) => [t, { ...R, ...p } as unknown as Record<string, number>] as const);
  const tr = new Map(FIELDS.map((k) => [k, track(full.map(([t, p]) => [t, p[k] ?? 0] as const))]));
  const a0 = strike && full.find(([t]) => Math.abs(t - strike[0]) < 1e-6)?.[1], a1 = strike && full.find(([t]) => Math.abs(t - strike[1]) < 1e-6)?.[1];
  return (t) => {
    const out: Record<string, number> = { lhIn: 1, rhIn: 1 };
    if (strike && a0 && a1 && t > strike[0] && t < strike[1]) { const k = (t - strike[0]) / (strike[1] - strike[0]); for (const f of FIELDS) out[f] = (a0[f] ?? 0) + ((a1[f] ?? 0) - (a0[f] ?? 0)) * k; }
    else for (const f of FIELDS) out[f] = (tr.get(f) as (t: number) => number)(t);
    return out as P;
  };
}
const f30 = (n: number): number => n / 30;
const shake = (p: P, k: number, by = 0.4): P => ({ ...p, rhz: (p.rhz as number) + (k % 2 ? by : -by), lhz: (p.lhz as number) + (k % 2 ? -by : by), bend: ((p.bend as number) ?? 0) + (k % 2 ? 0.6 : -0.6) });
const TAU = Math.PI * 2;

// --- SHE HANGS IN THE AIR: a slow breath up and down, her head going round as a swan's does; the vine alive in her hand ----------------------------------
const STAND: PwMove = {
  name: 'idle', fps: 10, n: 28, long: 2.8, loop: true,
  pose: (t) => {
    const a = (t / 2.8) * TAU, u = Math.sin(a), q = Math.cos(a);
    return {
      ...R, pz: HOVER + 1.9 * u, py: 0.9 * q, bend: -6 - 1.4 * u, side: 1 + 1.6 * q, yaw: 4 + 3 * q, faceTurn: -4 + 9 * Math.sin(a + 0.8), faceTilt: 7 + 3 * q, faceUp: 0.5 + 2 * u,
      ...hands([12 + 0.8 * q, 16 + 0.8 * u, -6 + 1.8 * Math.sin(a - 0.7)], [8 + 1.2 * Math.sin(a - 0.9), -21 - 0.8 * q, -3 + 2.0 * Math.sin(a - 0.6)], -60, 60),
      ...feet([0 - 1.0 * q, -1.6, 6.2 + 1.9 * Math.sin(a - 0.3)], [-5.5 - 1.4 * q, 1.6, 8.5 + 1.9 * Math.sin(a - 0.5)], 60 + 3 * u, 66 + 3 * u),
    };
  },
};

// --- THE GLIDE: she flies low, as a swan does: her breast first, her legs and all her gown streaming after -------------------------------------------------
const PACE = 4.0 * TILE3;
const WALK: PwMove = {
  name: 'walk', fps: 20, n: 12, long: 0.6, loop: true, go: () => PACE * 1.15,
  pose: (t) => {
    const a = (t / 0.6) * TAU, u = Math.sin(a);
    return {
      ...R, px: 7, pz: HOVER + 1.5 + 1.1 * u, pitch: 27, bend: -9 + 1.5 * Math.sin(a + 0.6), roll: 1.6 * u, side: 0, yaw: 0, twist: 0, faceUp: 6, faceTurn: 0, faceTilt: 3,
      ...hands([-12 - 1.0 * u, 19, -8 + 1.8 * Math.sin(a + 0.5)], [-10 + 1.0 * u, -21, -6 + 1.8 * Math.sin(a + 1.2)], -50, 50), ...feet([-21, -1.4, 10.5 + 1.4 * Math.sin(a - 0.8)], [-29, 1.2, 15 + 1.6 * Math.sin(a - 1.1)], 78, 84), lk: 4, rk: -4,
    };
  },
};

// --- THE LASH: her whole body the whip's handle -----------------------------------------------------------------------------------------------------------
/** Seven tiles and a half, as today. */
export const LASH_REACH = 7.5 * TILE3;
const NV = 26;
const LS: [number, number] = [f30(22), f30(24)];
const COCK: P = { px: -13, py: 3, pz: 14, yaw: -64, twist: -44, pitch: -8, bend: -17, side: 10, faceTurn: 4, faceUp: -4, faceTilt: 8, ...hands([24, 7, 5], [-21, -10, 13], -20, 70), ...feet([10, 0, 9], [-3, -3, 17], 52, 74), lk: 4, rk: -50 };
const HIPS_FIRST: P = { ...COCK, px: -10, pz: 11, yaw: -14, twist: -92, bend: -20 };
const SWEPT: P = { px: 21, py: -2, pz: -1, yaw: 40, twist: 34, pitch: 20, bend: 18, side: -9, faceTurn: 4, faceUp: 2, faceTilt: -8, ...hands([-13, 20, 9], [15, 24, -5], -50, 10), ...feet([0, -2, 6], [-21, -5, 11], 66, 82), lk: 30, rk: 20 };
const SWEPT2: P = { ...SWEPT, px: 24, pz: -2.5, yaw: 60, twist: 44, bend: 21, side: -12, ...hands([-18, 15, 13], [0, 28, -6], -50, 10) };
/** The vine as a long whip in the air from her right hand: `long` out along the way `deg` round from her front, its far end `trail` degrees behind; a ripple running down it. */
function whipLine(s: Skeleton, deg: number, long: number, trail: number, sway: number, t: number, high: number, wave: { at: number; big: number } | null): V3[] {
  const h = s.handR, out: V3[] = [];
  for (let i = 0; i <= NV; i++) {
    const u = i / NV, w = sway * Math.sin(u * 4.2 - t * 5) * u, c = wave ? wave.big * Math.exp(-(((u - wave.at) / 0.11) ** 2)) : 0;
    const a = (deg - trail * u ** 1.6 + 5 * w + c * 10 * u) * D, f: V3 = [s.pelvis[0] + Math.cos(a) * long, s.pelvis[1] + Math.sin(a) * long, 0];
    const z = high + 5 * w - 10 * sway * Math.sin(Math.PI * u) + c * 9 + high * 0.4 * u * sway;
    out.push([h[0] + (f[0] - h[0]) * u, h[1] + (f[1] - h[1]) * u, h[2] + (Math.max(4, z) - h[2]) * smooth(0, 0.3, u)]);
  }
  return out;
}
const lDeg = track([[0, -112], [0.4, -72], [0.7, -66], [LS[0], -60]]), lLong = track([[0.08, 40], [0.42, LASH_REACH * 0.96], [0.7, LASH_REACH], [LS[1], LASH_REACH], [0.93, LASH_REACH], [1.3, 60], [1.6, 34]]);
const LASH: PwMove = {
  name: 'attack', fps: 30, n: 49, long: 1.6, strike: LS,
  x: (t) => ({ warn: smooth(0.2, 0.42, t) * (t < LS[0] + 0.02 ? 1 : 0) }),
  pose: through([
    [0, {}], [0.18, { px: -4, pz: 5, yaw: -26, twist: -16, pitch: 4, bend: 4, side: 4, faceTurn: 2, ...hands([18, 8, -4], [0, -23, -6], -30, 50), ...feet([5, 0, 5], [-4, 0, 8], 50, 60) }],
    [0.42, COCK], [0.55, shake({ ...COCK, px: -14, bend: -18 }, 1)], [0.7, shake({ ...COCK, px: -16, pz: 15.5, bend: -20, twist: -48 }, 2)], [LS[0], HIPS_FIRST], [LS[1], SWEPT], [0.93, SWEPT2], [1.06, { ...SWEPT2, px: 23 }],
    [1.32, { px: 8, pz: 6, yaw: 26, twist: 12, pitch: 4, bend: 0, side: -2, ...hands([4, 19, -8], [15, 0, -10], -40, 20), ...feet([-3, -1, 7], [-13, 0, 12], 62, 72) }], [1.6, {}],
  ], LS),
  whip: (s, t) => {
    if (t <= LS[0]) return { v: whipLine(s, lDeg(t), lLong(t), 0, 1 - 0.55 * smooth(0.5, LS[0], t), t, 26 + 16 * smooth(0.2, 0.5, t), null), k: smooth(0, 0.24, t) };
    if (t <= LS[1]) { const u = (t - LS[0]) / (LS[1] - LS[0]); return { v: whipLine(s, -60 + 105 * u, LASH_REACH, 30 * Math.sin(Math.PI * u), 0, t, 42 - 20 * u, null), k: 1 }; }
    if (t <= 0.95) { const u = (t - LS[1]) / 0.15; return { v: whipLine(s, 45 + 20 * u, LASH_REACH, -4 * u, 0, t, 22, { at: 0.08 + 0.95 * u, big: (1 - 0.3 * u) * (1 - smooth(0.7, 1, u)) }), k: 1 }; }
    // (pulled in along its own line, coiling as it comes, and round to her side)
    const k = clamp((t - 0.95) / 0.6);
    return { v: whipLine(s, 65 - 160 * smooth(0.35, 1, k), lLong(t), 40 * smooth(0, 0.4, k), smooth(0, 0.3, k), t, 22, null), k: 1 - smooth(0.45, 0.95, k) };
  },
};

// --- THE SNARE: she pulls it up out of the ground with both hands and dashes it down ---------------------------------------------------------------------
const SS: [number, number] = [f30(23), f30(25)];
const RAISED: P = { px: -13, pz: 26, yaw: 0, twist: 0, pitch: -9, bend: -20, side: 0, faceTurn: 0, faceUp: 26, faceTilt: 0, ...hands([-10, 7, 25], [-10, -7, 25], -60, 60), ...feet([-3, -1.4, 27], [-9, 1.4, 31], 66, 74) };
const DASHED: P = { px: 31, pz: -12, yaw: 0, twist: 0, pitch: 14, bend: 17, side: 0, faceTurn: 0, faceUp: 20, faceTilt: 0, ...hands([19, 9, -20], [19, -9, -20], -40, 40), ...feet([13, 0, 2.5], [0, 0, 4], 44, 58), lk: 16, rk: -16 };
const SNARE: PwMove = {
  name: 'snare', fps: 30, n: 49, long: 1.6, strike: SS, x: (t) => ({ warn: smooth(0.2, 0.42, t) * (t < SS[0] ? 1 : 0) }),
  pose: through([
    [0, {}], [0.2, { px: 4, pz: 0, pitch: 14, bend: 17, faceUp: -8, faceTurn: 0, ...hands([13, 6, -23], [13, -6, -23], -40, 40), ...feet([-1, -1, 3], [-9, 1, 5], 50, 60) }],
    [0.44, RAISED], [0.57, shake({ ...RAISED, pz: 27.5 }, 1)], [0.72, shake({ ...RAISED, pz: 29.5, bend: -23, px: -15 }, 2)], [SS[0], { ...RAISED, pz: 29, bend: -30, pitch: -6, px: -14 }], [SS[1], DASHED], [0.96, { ...DASHED, pz: -13, bend: 21 }], [1.06, { ...DASHED, pz: -12.5 }],
    [1.34, { px: 4, pz: 3, pitch: 7, bend: 8, faceUp: 4, ...hands([15, 7, -17], [12, -12, -17], -30, 34), ...feet([-3, -1, 5], [-11, 1, 8], 56, 66) }], [1.6, {}],
  ], SS),
};

// --- THE ELEVEN: her arms two wings, her face to the sky; she flings them at you ----------------------------------------------------------------------------
const ES: [number, number] = [f30(27), f30(29)];
const WINGS: P = { px: -5, pz: 21, yaw: 0, twist: 0, pitch: -11, bend: -21, side: 0, faceTurn: 0, faceUp: 36, faceTilt: 0, ...hands([-8, 26, 13], [-8, -26, 13], -80, 80), ...feet([-6, -1.4, 22], [-12, 1.4, 26], 72, 80) };
const FLUNG: P = { px: 27, pz: 2, yaw: 0, twist: 0, pitch: 34, bend: 27, side: 0, faceTurn: 0, faceUp: 26, faceTilt: 0, ...hands([25, 7, -9], [25, -7, -9], -40, 40), ...feet([-9, -1.4, 8], [-17, 1.4, 13], 74, 82) };
const ELEVEN: PwMove = {
  name: 'eleven', fps: 30, n: 55, long: 1.8, strike: ES, x: (t) => ({ warn: smooth(0.3, 0.5, t) * (t < ES[0] ? 1 : 0) }),
  pose: through([
    [0, {}], [0.24, { px: 2, pz: 2, pitch: 8, bend: 14, faceUp: -22, faceTurn: 0, ...hands([12, -7, -8], [12, 7, -11], -20, 20), ...feet([-1, -1, 4], [-7, 1, 6], 54, 62) }],
    [0.5, WINGS], [0.68, shake({ ...WINGS, pz: 23, ...hands([-11, 25, 16], [-11, -25, 16], -80, 80) }, 1)], [0.85, shake({ ...WINGS, pz: 24.5, bend: -24, ...hands([-13, 24, 17.5], [-13, -24, 17.5], -80, 80) }, 2)],
    [ES[0], { ...WINGS, px: -17, pitch: -22, pz: 28, bend: -31, ...hands([-13, 19, 22], [-13, -19, 22], -80, 80) }], [ES[1], FLUNG], [1.05, { ...FLUNG, px: 28.5, pz: 1 }], [1.15, { ...FLUNG, px: 29, pz: 1.5, pitch: 33 }], [1.23, { ...FLUNG, px: 27, pz: 3, pitch: 30 }],
    [1.5, { px: 5, pz: 7, pitch: 4, bend: 2, faceUp: 2, ...hands([16, 9, -11], [11, -16, -11], -36, 36), ...feet([-3, -1, 7], [-10, 1, 10], 60, 68) }], [1.8, {}],
  ], ES),
};

// --- THE VOW: a finger on her lips, all of her drawn in small; then thrown open ------------------------------------------------------------------------------
const VS: [number, number] = [f30(28), f30(30)];
const HUSHED: P = { px: 1, pz: 2, yaw: 0, twist: 10, pitch: 5, bend: 15, side: 3, faceTurn: 0, faceUp: -5, faceTilt: 12, ...hands([8, -9, -9], [12.5, 8.5, 7.5], -14, 46), ...feet([1, -2, 4], [-4, 2, 6], 48, 56) };
const OPEN: P = { px: 2, pz: 22, yaw: 0, twist: 0, pitch: -6, bend: -25, side: 0, faceTurn: 0, faceUp: 24, faceTilt: 0, ...hands([1, 29, 5], [1, -29, 5], -60, 60), ...feet([-6, -1.4, 21], [-12, 1.4, 26], 74, 82) };
const VOW: PwMove = {
  name: 'vow', fps: 30, n: 58, long: 1.9, strike: VS, x: (t) => ({ warn: smooth(0.35, 0.55, t) * (t < VS[0] ? 1 : 0), finger: smooth(0.24, 0.42, t) * (t < VS[0] + 0.02 ? 1 : 0), flare: smooth(VS[0], VS[1], t) * (1 - smooth(1.1, 1.3, t)) }),
  pose: through([
    [0, {}], [0.3, { pz: 5, bend: 5, twist: 6, faceUp: -4, faceTurn: 0, faceTilt: 9, ...hands([11, -3, -10], [15, 0, 2], -26, 44), ...feet([1, -2, 5], [-4, 2, 8], 52, 60) }],
    [0.55, HUSHED], [0.72, { ...HUSHED, pz: 1, bend: 17 }], [0.9, { ...HUSHED, pz: -0.5, bend: 20 }], [VS[0], { ...HUSHED, pz: -1, bend: 22 }], [VS[1], OPEN], [1.14, { ...OPEN, pz: 24, bend: -27, ...hands([-5, 28, 8], [-5, -28, 8], -60, 60) }], [1.28, { ...OPEN, pz: 22, ...hands([-4, 28, 3], [-4, -28, 3], -60, 60) }],
    [1.6, { pz: 11, bend: -8, faceUp: 6, faceTurn: 0, ...hands([10, 16, -9], [8, -19, -9], -44, 44), ...feet([-1, -1.6, 10], [-7, 1.6, 13], 62, 70) }], [1.9, {}],
  ], VS),
};

// --- STRUCK -----------------------------------------------------------------------------------------------------------------------------------------------
const JOLT: P = { px: -10, pz: 11, yaw: -10, twist: -16, pitch: -15, bend: -18, side: -6, faceTurn: 10, faceUp: 26, faceTilt: -12, ...hands([8, 22, 4], [4, -24, 2], -50, 50), ...feet([7, -1, 12], [1, 1, 15], 44, 56) };
const REEL: PwMove = { name: 'reel', fps: 30, n: 13, long: 0.4, pose: through([[0, {}], [0.07, JOLT], [0.14, { ...JOLT, px: -11 }], [0.4, {}]]) };

// --- HER DEATH: she clutches her breast; she sinks out of the air to her knees; her nettles go grey and drop from her; she sits back, her head bowed ---------
const TUCK = 56, KZ = B.legR[1] * 1.35;
const KFEET: Record<'L' | 'R', Plant> = { L: { at: [-13, 5.4], turn: 4, pitch: TUCK }, R: { at: [-13, -5.4], turn: -4, pitch: TUCK } };
const kneel = (lean: number, up: number, p: P): P => ({ ...kneelHips(B, R, KFEET, TUCK, KZ, lean), ...footOn(B, 'L', KFEET.L, up), ...footOn(B, 'R', KFEET.R, up), yaw: 0, twist: 0, ...p });
export const DIES = { grey: [0.35, 1.5] as const, drop: [0.95, 2.7] as const };
const DIE: PwMove = {
  name: 'die', fps: 20, n: 65, long: 3.2, x: (t) => ({ grey: smooth(DIES.grey[0], DIES.grey[1], t), drop: clamp((t - DIES.drop[0]) / (DIES.drop[1] - DIES.drop[0])) }),
  pose: through([
    [0, {}], [0.1, JOLT], [0.45, { px: -3, pz: 9, yaw: 0, twist: 0, pitch: 3, bend: 12, faceTurn: 0, faceUp: -14, faceTilt: 8, ...hands([9, -8, -8], [9, 8, -6], -24, 24) }],
    [0.85, { px: -2, pz: 5, yaw: 0, twist: 0, pitch: -4, bend: -10, faceTurn: 0, faceUp: 26, faceTilt: 4, ...hands([10, -6, -7], [10, 6, -5], -24, 24), ...feet([-4, 0, 6], [-8, 0, 8], 54, 60) }],
    [1.35, { ...kneel(4, 3, { pitch: 3, bend: 4, faceTurn: 0, faceUp: 4, faceTilt: 6, ...hands([12, 4, -14], [12, -4, -14], -30, 30) }), pz: -11 }],
    [1.7, kneel(2, 0, { pitch: 5, bend: 14, faceTurn: 0, faceUp: -16, faceTilt: 8, ...hands([13, 6, -21], [13, -6, -21], -30, 30) })],
    [2.1, kneel(-6, 0, { pitch: 3, bend: 10, faceTurn: -4, faceUp: -6, faceTilt: 6, ...hands([12, 4, -20], [12, -4, -20], -30, 30) })],
    [2.6, kneel(-44, 0, { pitch: 3, bend: 17, faceTurn: 2, faceUp: -26, faceTilt: 9, ...hands([13, 0, -21], [13, 0, -20], -26, 26) })], [3.2, kneel(-46, 0, { pitch: 3, bend: 19, faceTurn: 3, faceUp: -28, faceTilt: 10, ...hands([13, 0, -21.5], [13, 0, -20.5], -26, 26) })],
  ]),
};

// --- HER STEED: it forms under her; it leaps; it fades ---------------------------------------------------------------------------------------------------
const PELVIS0 = solve(B, { ...standing(B) } as never).pelvis[2];
const cl = (r: readonly number[]): readonly [number, number, number] => [r[0], r[1], r[2]];
const legs = (keys: readonly (readonly [number, readonly number[]])[]): ((t: number) => readonly [number, number, number]) => { const a = [0, 1, 2].map((j) => track(keys.map(([t, l]) => [t, l[j]] as const))); return (t) => cl(a.map((f) => f(t))); };
const FORE = STEED_READY.legs[0], HIND = STEED_READY.legs[2];
const LP: [number, number] = [f30(24), f30(26)];
const pZ = track([[0, 0], [0.08, -4], [0.17, -9], [0.27, -10], [0.36, 12], [0.46, 38], [0.57, 49], [0.68, 57], [LP[0], 88], [LP[1], 13], [0.93, 1], [1, 0]]);
const pPitch = track([[0, 0], [0.17, 25], [0.27, 31], [0.36, 27], [0.48, 13], [0.58, 2], [0.7, 1], [LP[0], 38], [LP[1], -31], [0.93, -19], [1, 0]]);
const pX = track([[0, 0], [0.17, -9], [0.27, -12], [0.42, 4], [LP[1], 5], [1, 0]]);
const pArch = track([[0, 1], [0.17, 0.95], [0.27, 0.9], [0.42, 0.25], [0.6, 0], [LP[0], 0.12], [LP[1], 0.05], [0.93, 0.3], [1, 1]]);
const pTail = track([[0, 14], [0.2, 6], [0.4, 60], [0.6, 82], [LP[1], 104], [0.93, 70], [1, 14]]);
const pFore = legs([[0, FORE], [0.04, FORE], [0.17, [58, -104, -30]], [0.27, [66, -118, -34]], [0.38, [74, -92, -14]], [0.48, [78, -18, 14]], [0.62, [82, -2, 14]], [0.7, [86, -4, 10]], [LP[0], [118, -26, -10]], [LP[1], FORE], [1, FORE]]);
const pHind = legs([[0, HIND], [0.27, HIND], [0.38, [-54, 26, 30]], [0.48, [-80, 12, 20]], [0.64, [-92, 4, 12]], [LP[0], [-86, 10, 18]], [LP[1], [-104, -14, -16]], [0.93, [-62, 22, 24]], [0.985, HIND], [1, HIND]]);
const gFore = track([[0, 1], [0.04, 1], [0.13, 0], [LP[0], 0], [LP[1], 1], [1, 1]]), gHind = track([[0, 1], [0.3, 1], [0.4, 0], [0.82, 0], [0.98, 1], [1, 1]]);
const fZ = track([[0, -56], [0.3, -56], [0.5, -50], [0.82, -14], [1.08, 3], [1.2, 0], [1.4, 0]]), fThere = track([[0, 0], [0.3, 0.08], [0.55, 0.4], [0.9, 0.9], [1.1, 1], [1.4, 1]]), fPitch = track([[0, 0], [0.55, 12], [0.95, 16], [1.15, -3], [1.4, 0]]), fArch = track([[0, 1], [0.9, 0.7], [1.15, 0.5], [1.4, 1]]);
const eZ = track([[0, 0], [0.25, 0], [0.7, -12], [1.15, -52], [1.4, -56]]), eThere = track([[0, 1], [0.2, 1], [0.7, 0.55], [1.12, 0], [1.4, 0]]), eArch = track([[0, 1], [0.3, 0.55], [1.4, 0.4]]);
export const RIDE = { form: { long: 1.4 }, leap: { long: 1.0, strike: LP, air: [0.36, f30(26)] as const, carry: 4.5 }, end: { long: 1.4 } };
export type RideMove = 'rideForm' | 'rideLeap' | 'rideEnd';
export function steedOf(m: RideMove, t: number): SteedAt {
  if (m === 'rideForm') { const z = fZ(t), g = clamp((z + 7) / 7); return { ...STEED_READY, z, pitch: fPitch(t), arch: fArch(t), there: fThere(t), churn: t, grip: [g, g, g, g] }; }
  if (m === 'rideEnd') { const g = 1 - smooth(0.25, 0.45, t); return { ...STEED_READY, z: eZ(t), arch: eArch(t), there: eThere(t), churn: t, grip: [g, g, g, g] }; }
  const f = pFore(t), h = pHind(t), gf = gFore(t), gh = gHind(t), off = 0.16 * Math.sin(Math.PI * clamp((t - 0.36) / 0.5));
  return { ...STEED_READY, x: pX(t), z: pZ(t), pitch: pPitch(t), arch: pArch(t), tail: pTail(t), churn: t, legs: [f, [f[0] * (1 - off), f[1] - 40 * off, f[2]], h, [h[0] * (1 - off * 0.7), h[1] + 30 * off, h[2]]], grip: [gf, gf, gh, gh] };
}
/** Her seat: side-saddle, both her legs down its right flank, her left hand in its mane; her right with the vine over her head. */
function seated(S: SteedAt, lean: P, ph: number, up = 1): P {
  const q = seatOf(S), at = add(q.at, mul(q.u, 4.6)), foot = (f: number, o: number, d: number): V3 => add(add(add(q.at, mul(q.f, f)), mul(q.l, o)), [0, 0, -d]);
  const l = foot(15, -18.5, 26), r = foot(9, -17.5, 31), a = ph * TAU;
  return {
    ...R, px: at[0], py: at[1], pz: at[2] - PELVIS0, yaw: -12, pitch: -S.pitch * 0.55 - 4, roll: 0, twist: -8, bend: -3, side: 2, faceTurn: -6, faceUp: 3, faceTilt: 4,
    lfx: l[0], lfy: l[1] - B.stance, lfz: l[2] - B.ankle, lfp: 34, lft: -18, lk: -34, lkUp: 12, rfx: r[0], rfy: r[1] + B.stance, rfz: r[2] - B.ankle, rfp: 40, rft: -14, rk: -44, rkUp: 4,
    ...hands([17, 3, -15], [3 + 5 * Math.cos(a) * up, -9 + 5 * Math.sin(a) * up, 25 * up], -30, 60), ...lean,
  };
}
const lKeys: readonly (readonly [number, P])[] = [[0, {}], [0.17, { bend: 8, side: 0 }], [0.27, { bend: 14, faceUp: 8 }], [0.4, { bend: 4, faceUp: 10 }], [0.58, { bend: -16, faceUp: 8 }], [LP[0], { bend: -26, faceUp: -12 }], [LP[1], { bend: 10, faceUp: -8 }], [0.92, { bend: 15, faceUp: -4 }], [1, {}]];
const lBend = track(lKeys.map(([t, p]) => [t, (p.bend as number) ?? -3])), lUp = track(lKeys.map(([t, p]) => [t, (p.faceUp as number) ?? 3]));
const mixP = (a: P, b: P, k: number): P => { const o: Record<string, number> = { lhIn: 1, rhIn: 1 }, A = { ...R, ...a } as never as Record<string, number>, Z = { ...R, ...b } as never as Record<string, number>; for (const f of FIELDS) o[f] = (A[f] ?? 0) + ((Z[f] ?? 0) - (A[f] ?? 0)) * k; return o as P; };
const SPREAD: P = { pz: 13, bend: -16, pitch: -8, faceUp: 28, faceTurn: 0, ...hands([2, 26, 6], [2, -26, 6], -70, 70), ...feet([-5, -1.6, 13], [-11, 1.6, 17], 70, 78) };
const leapPose = (t: number): P => { const u = ((t % 1) + 1) % 1; return seated(steedOf('rideLeap', u), { bend: lBend(u), faceUp: lUp(u) }, u); };
/** The vine whirled over her head as she rides. */
function whirled(s: Skeleton, ph: number): V3[] {
  const a = ph * TAU, out: V3[] = [];
  for (let i = 0; i <= NV; i++) { const u = i / NV, b = a - u * 3.6, r = 10 + 34 * u ** 0.8; out.push([s.handR[0] * (1 - u * 0.6) + s.head[0] * 0.6 * u + Math.cos(b) * r * u ** 0.4 - 6 * u, s.handR[1] * (1 - u * 0.6) + s.head[1] * 0.6 * u + Math.sin(b) * r * u ** 0.4, s.handR[2] + 5 * Math.sin(u * 3) - 2 * u]); }
  return out;
}
const FORM: PwMove = {
  name: 'rideForm', fps: 30, n: 43, long: 1.4, x: (t) => ({ warn: smooth(0.1, 0.3, t) * (1 - smooth(0.9, 1.2, t)), steed: steedOf('rideForm', t) }),
  pose: (t) => { const up = mixP(R, SPREAD, smooth(0.03, 0.32, t)), S = steedOf('rideForm', t), k = smooth(0.62, 1.08, t), p = mixP(up, seated(S, {}, 0), k); return { ...p, pz: Math.max(p.pz as number, (up.pz as number) * (1 - k)) }; },
  whip: (s, t) => ({ v: whirled(s, 0), k: smooth(0.85, 1.35, t) }),
};
const LEAP: PwMove = {
  name: 'rideLeap', fps: 30, n: 31, long: 1.0, loop: true, strike: LP, x: (t) => ({ warn: smooth(0.05, 0.17, t) * (t < 0.34 ? 1 : 0), steed: steedOf('rideLeap', t >= 1 ? 0 : t) }), pose: leapPose,
  go: (t) => { const u = ((t % 1) + 1) % 1; return u > 0.36 && u < LP[1] ? (4.5 * TILE3) / (LP[1] - 0.36) : 0; }, whip: (s, t) => ({ v: whirled(s, ((t % 1) + 1) % 1), k: 1 }),
};
const FADE: PwMove = {
  name: 'rideEnd', fps: 30, n: 43, long: 1.4, x: (t) => ({ steed: steedOf('rideEnd', t) }), before: () => leapPose(0), xBefore: () => ({ steed: steedOf('rideLeap', 0) }),
  pose: (t) => { const S = steedOf('rideEnd', t), p = mixP(seated(S, {}, 0), R, smooth(0.35, 1.2, t)); return { ...p, pz: Math.max(p.pz as number, HOVER) }; },
  whip: (s, t) => ({ v: whirled(s, 0), k: 1 - smooth(0.1, 0.7, t) }),
};

export const PW_LISTS = ['idle', 'walk', 'attack', 'die', 'reel', 'snare', 'eleven', 'vow', 'rideForm', 'rideLeap', 'rideEnd'] as const;
export const PW_MOVES: Record<string, PwMove> = { idle: STAND, walk: WALK, attack: LASH, die: DIE, reel: REEL, snare: SNARE, eleven: ELEVEN, vow: VOW, rideForm: FORM, rideLeap: LEAP, rideEnd: FADE };
const inside = (m: PwMove, t: number): number => (m.loop ? ((t % m.long) + m.long) % m.long : Math.max(0, Math.min(m.long, t)));
export const bonesAt = (m: PwMove, t: number): Skeleton => solve(B, { ...R, ...(t < 0 && m.before ? m.before(t) : m.pose(inside(m, t))) } as Posed);
export const extraAt = (m: PwMove, t: number): Extra => ({ ...LIVE, ...(t < 0 && m.xBefore ? m.xBefore(t) : (m.x?.(inside(m, t)) ?? {})) });

// --- WHAT HANGS ON HER -----------------------------------------------------------------------------------------------------------------------------------
export const COLS = 20, ROWS = 11, FEATHERS = 6, FL = 5, LOCKS = 9, HL = 9;
/** How long her gown is from the waist, by where round her (0 before her): past her feet all round, a train behind. */
export const longAt = (j: number): number => { const c = 0.5 - 0.5 * Math.cos((j / COLS) * TAU); return 58 + 14 * c ** 1.5; };
/** Her sleeve's feathers: where along her arm each hangs (0 shoulder, 1 elbow, 2 wrist), how long. */
export const WING: readonly (readonly [number, number])[] = [[0.45, 13], [0.8, 18], [1.15, 23], [1.45, 27], [1.75, 28], [1.97, 23]];
export interface Cloth { skirt: V3[][]; wings: [V3[][], V3[][]]; hair: V3[][]; vine: V3[] }
export const waistOf = (s: Skeleton): { c: V3; f: V3; l: V3; u: V3; rx: number; ry: number } => ({ c: add(s.pelvis, mul(s.hips[2], 5.2)), f: s.hips[0], l: s.hips[1], u: s.hips[2], rx: B.waistDeep + 1.5, ry: B.waistHalf + 1.5 });
export const armAt = (s: Skeleton, L: boolean, k: number): V3 => { const [a, b, c] = L ? [s.shoulderL, s.elbowL, s.handL] : [s.shoulderR, s.elbowR, s.handR]; return k < 1 ? lerp3(a, b, k) : lerp3(b, c, k - 1); };
const lockRoot = (s: Skeleton, i: number): { at: V3; way: V3 } => {
  const a = (84 + (i / (LOCKS - 1)) * 192) * D, [f, l, u] = s.face, r = B.headR, o = add(mul(f, Math.cos(a) * r[0]), mul(l, Math.sin(a) * r[1] * 0.85));
  return { at: add(add(s.head, mul(o, 0.96)), mul(u, r[2] * (0.1 - 0.35 * Math.abs(Math.cos(a))))), way: norm(add(o, [0, 0, -2.6])) };
};
const KEPT = new Map<PwMove, Cloth[]>();
interface Chain { p: V3[]; v: V3[]; link: number }
export function clothOf(m: PwMove): Cloth[] {
  const have = KEPT.get(m);
  if (have) return have;
  const dt = 1 / 120, lead = m.loop ? m.long * Math.max(3, Math.ceil(2 / m.long)) : 1.3, out: Cloth[] = [];
  const ang = (j: number): number => (j / COLS) * TAU, s0 = bonesAt(m, m.loop || m.before ? -lead : 0);
  const top = (s: Skeleton, j: number): V3 => { const w = waistOf(s), a = ang(j); return add(w.c, add(mul(w.f, Math.cos(a) * w.rx), mul(w.l, Math.sin(a) * w.ry))); };
  const home = (s: Skeleton, i: number, j: number): V3 => { const w = waistOf(s), a = ang(j), k = i / (ROWS - 1), b = 0.5 - 0.5 * Math.cos(a), o = add(mul(w.f, Math.cos(a)), mul(w.l, Math.sin(a) * 0.95)), L = longAt(j); return add(top(s, j), add(mul(norm([o[0], o[1], 0]), L * (0.11 * k ** 0.8 + 0.07 * k ** 3 + 0.3 * b * k ** 1.6)), [0, 0, -L * k * (0.975 - 0.13 * b)])); };
  const g: V3[][] = Array.from({ length: ROWS }, (_, i) => Array.from({ length: COLS }, (_, j) => home(s0, i, j))), gv: V3[][] = g.map((r) => r.map(() => [0, 0, 0] as V3));
  const wide = (i: number): number => { const k = i / (ROWS - 1); return (TAU * (9 + 21 * k ** 0.85)) / COLS; };
  const mk = (at: V3, way: V3, n: number, link: number): Chain => ({ p: Array.from({ length: n }, (_, i) => add(at, mul(way, i * link))), v: Array.from({ length: n }, () => [0, 0, 0] as V3), link });
  const wings = [true, false].map((L) => WING.map(([k, long]) => mk(armAt(s0, L, k), [-0.25, 0, -0.97], FL, long / (FL - 1))));
  const hair = Array.from({ length: LOCKS }, (_, i) => { const r = lockRoot(s0, i); return mk(r.at, r.way, HL, 2.75 + 0.95 * Math.sin((i / (LOCKS - 1)) * Math.PI) + 0.12 * ((i * 5) % 3)); });
  const VN = 14, vine = mk(s0.handR, [-0.3, -0.4, -0.85], VN, 5.0);
  const vHome = (s: Skeleton, i: number, t: number): V3 => { const u = i / (VN - 1), a = -118 * D, w = Math.sin(t * TAU / 2.8 - u * 3); return add(s.handR, [Math.cos(a) * 30 * u + 5 * Math.sin(u * 5) * w * 0.4, Math.sin(a) * 34 * u + 2.5 * w * u, -30 * Math.sin(Math.PI * Math.min(1, u * 0.98)) + 9 * u * u + 2 * w * u]); };
  let hz0 = 0, first0 = true, X = 0, wz = 0, next = 0, yaw0 = 0, om = 0, first = true;
  const cap = (v: V3, most: number): V3 => { const L = len(v); return L > most ? mul(v, most / L) : v; };
  const yawAt = (s: Skeleton): number => Math.atan2(s.hips[0][1], s.hips[0][0]);
  const steps = Math.round((lead + m.long) / dt) + 4;
  for (let n = 0; n <= steps && out.length < m.n; n++) {
    const t = -lead + n * dt, s = m.loop || m.before || t >= 0 ? bonesAt(m, t) : s0, x = m.loop || m.xBefore || t >= 0 ? extraAt(m, t) : extraAt(m, 0);
    X += (m.go && (t >= 0 || m.loop) ? m.go(t) : 0) * dt;
    const W = (p: V3): V3 => [p[0] + X, p[1], p[2]], w = waistOf(s), cw = W(w.c);
    const air = Math.min(34, (m.go && (t >= 0 || m.loop) ? m.go(t) : 0) * 0.17);
    const horse = x.steed && x.steed.there > 0.35 ? x.steed : null;
    const caps: [V3, V3, number][] = ([[s.hipL, s.kneeL, 5.0], [s.kneeL, s.ankleL, 3.6], [s.hipR, s.kneeR, 5.0], [s.kneeR, s.ankleR, 3.6]] as [V3, V3, number][]).map(([a, b, r]) => [W(a), W(b), r]);
    const own = caps.length;
    if (horse) for (const [a, b, r] of bodyOf(horse)) caps.push([W(a), W(b), r]);
    for (const [a, b, r] of x.round ?? []) caps.push([W(a), W(b), r]);
    const y1 = yawAt(s);
    if (!first) { let d = y1 - yaw0; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; om += (d / dt - om) * 0.1; }
    first = false; yaw0 = y1;
    const fling = Math.min(190, om * om * 1.3), low = horse ? -200 : 1.4;
    const out3 = (q: V3, way: V3 | null, from = 0): V3 => {
      for (let c = from; c < caps.length; c++) { const [a, b, r] = caps[c], ab = sub(b, a), u = clamp(dot(sub(q, a), ab) / (dot(ab, ab) || 1)), e = add(a, mul(ab, u)), d = sub(q, e), L = len(d); if (L < r) { const h = way && c < own ? norm(add(mul(d, 1 / (L || 1)), mul(way, 0.9))) : L > 0.01 ? mul(d, 1 / L) : [0, 0, 1] as V3; q = add(e, mul(h, r)); } }
      return q[2] < low ? [q[0], q[1], low] : q;
    };
    // (dropped faster than cloth falls, it is dragged down with her, not left standing in the air over her)
    const dz = n ? w.c[2] - wz : 0;
    wz = w.c[2];
    const drag0 = dz / dt < -260 ? dz * 0.86 : 0;
    if (drag0) { const dn = (p: V3): V3 => [p[0], p[1], p[2] + drag0]; for (let i = 1; i < ROWS; i++) for (let j = 0; j < COLS; j++) g[i][j] = dn(g[i][j]); for (const c of [...wings[0], ...wings[1], vine]) c.p = c.p.map(dn); }
    // (her hair is heavy and wet: it goes down with her head, and only trails a little)
    const hd = first0 ? 0 : s.head[2] - hz0;
    hz0 = s.head[2]; first0 = false;
    if (hd < 0) for (const c of hair) c.p = c.p.map((p): V3 => [p[0], p[1], p[2] + hd * 0.94]);
    // ---- the skirt
    const old = g.map((r) => r.slice());
    for (let i = 1; i < ROWS; i++) for (let j = 0; j < COLS; j++) {
      const q = gv[i][j], drag = 2.0 + len(q) * 0.006, dx = g[i][j][0] - cw[0], dy = g[i][j][1] - cw[1], r = Math.hypot(dx, dy) || 1;
      gv[i][j] = [q[0] * (1 - drag * dt) + (dx * fling + (dx / r) * 2600 * x.flare) * dt, q[1] * (1 - drag * dt) + (dy * fling + (dy / r) * 2600 * x.flare) * dt, q[2] * (1 - (drag + (q[2] < 0 ? 3 : 0)) * dt) - (430 - 330 * x.flare) * dt];
      g[i][j] = add(g[i][j], mul(gv[i][j], dt));
    }
    for (let j = 0; j < COLS; j++) g[0][j] = W(top(s, j));
    for (let it = 0; it < 5; it++) {
      for (let j = 0; j < COLS; j++) { const link = longAt(j) / (ROWS - 1); for (let i = 1; i < ROWS; i++) { const a = g[i - 1][j], b = g[i][j], d = sub(b, a), L = len(d) || 1, want = L > link ? link : L < link * 0.8 ? link * 0.8 : L; if (want === L) continue; const e = mul(d, (want - L) / L); if (i === 1) g[i][j] = add(b, e); else { g[i - 1][j] = sub(a, mul(e, 0.35)); g[i][j] = add(b, mul(e, 0.65)); } } }
      for (let i = 1; i < ROWS; i++) {
        const mx = wide(i);
        for (let j = 0; j < COLS; j++) { const j2 = (j + 1) % COLS, d = sub(g[i][j2], g[i][j]), L = len(d) || 1, want = L > mx ? mx : L < mx * 0.34 ? mx * 0.34 : L; if (want !== L) { const e = mul(d, (0.5 * (want - L)) / L); g[i][j2] = add(g[i][j2], e); g[i][j] = sub(g[i][j], e); } }
        for (let j = 0; j < COLS; j++) {
          const a = ang(j), way = norm(add(mul(w.f, Math.cos(a)), mul(w.l, Math.sin(a)))), k = i / (ROWS - 1);
          if (it === 0 && !horse) g[i][j] = lerp3(g[i][j], W(add(home(s, i, j), [-air * k * k, 0, air * 0.25 * k * k])), 0.022 - 0.012 * k);
          g[i][j] = out3(g[i][j], way);
        }
      }
    }
    for (let i = 1; i < ROWS; i++) for (let j = 0; j < COLS; j++) { const q = cap(mul(sub(g[i][j], old[i][j]), 1 / dt), 900); gv[i][j] = q[2] > 120 ? [q[0], q[1], 120] : q; }
    // ---- the chains: her sleeves, her hair, her vine
    const chain = (c: Chain, root: V3, grav: number, drag: number, pull: (i: number) => [V3, number] | null, keep: (q: V3) => V3, up = 420): void => {
      const o = c.p.slice();
      for (let i = 1; i < c.p.length; i++) { const q = c.v[i], d = drag + len(q) * 0.004; c.v[i] = [q[0] * (1 - d * dt), q[1] * (1 - d * dt), q[2] * (1 - d * dt) - grav * dt]; c.p[i] = add(c.p[i], mul(c.v[i], dt)); }
      c.p[0] = root;
      for (let it = 0; it < 3; it++) for (let i = 1; i < c.p.length; i++) { const h = pull(i); let q = h ? lerp3(c.p[i], h[0], h[1]) : c.p[i]; const d = sub(q, c.p[i - 1]); q = add(c.p[i - 1], mul(d, c.link / (len(d) || 1))); c.p[i] = keep(q); }
      c.v = c.p.map((p, i) => { const q = cap(mul(sub(p, o[i]), 1 / dt), 420); return q[2] > up ? [q[0], q[1], up] : q; });
    };
    const trunk: [V3, V3, number][] = [[W(s.head), W(s.neck), 6.6], [W(s.neck), W(s.waist), 7.6], [W(s.waist), W(s.pelvis), 8.6]];
    const offBody = (q: V3): V3 => { for (const [a, b, r] of trunk) { const ab = sub(b, a), u = clamp(dot(sub(q, a), ab) / (dot(ab, ab) || 1)), e = add(a, mul(ab, u)), d = sub(q, e), L = len(d); if (L < r) q = add(e, mul(d, r / (L || 1))); } return q[2] < 1 ? [q[0], q[1], 1] : q; };
    [true, false].forEach((L, wi) => WING.forEach(([k], f) => {
      const root = W(armAt(s, L, k)), sd = L ? 1 : -1, c = wings[wi][f], lay = norm(add(mul(s.chest[0], -0.55), add(mul(s.chest[1], sd * (0.12 + 0.16 * f)), [0, 0, -1])));
      chain(c, root, 400, 3.2, (i) => [add(root, mul(lay, i * c.link)), 0.02], (q) => out3(offBody(q), null, own));
    }));
    // (however fast she drops, it streams out behind and beside her: never up over her crown)
    const H0 = W(s.head), fu = s.face[2], under = (q0: V3): V3 => { const q = offBody(q0), h = dot(sub(q, H0), fu); return h > 0.5 ? sub(q, mul(fu, h - 0.5)) : q; };
    hair.forEach((c, i) => { const r = lockRoot(s, i), root = W(r.at); chain(c, root, 640, 4.2, (k) => (k < 2 ? [add(root, mul(r.way, k * c.link)), 0.2] : null), under, 0); });
    chain(vine, W(s.handR), 60, 3.2, (i) => [W(vHome(s, i, t)), 0.035], (q) => (q[2] < 3 ? [q[0], q[1], 3] : q));
    if (t >= next / m.fps - 1e-9 && t >= -1e-9) {
      const bk = (p: V3): V3 => [p[0] - X, p[1], p[2]], line = vine.p.map(bk), at = (u: number): V3 => { const a = u * (VN - 1), i = Math.min(VN - 2, Math.floor(a)); return lerp3(line[i], line[i + 1], a - i); };
      const wh = m.whip?.(s, t);
      out.push({
        skirt: g.map((r) => r.map(bk)), wings: [wings[0].map((c) => c.p.map(bk)), wings[1].map((c) => c.p.map(bk))], hair: hair.map((c) => c.p.map(bk)),
        vine: Array.from({ length: NV + 1 }, (_, i) => (wh && wh.k > 0 ? lerp3(at(i / NV), wh.v[i], wh.k) : at(i / NV))),
      });
      next++;
    }
  }
  while (out.length < m.n) out.push(out[out.length - 1]);
  KEPT.set(m, out);
  return out;
}
export interface PwFrame { m: PwMove; i: number; t: number; s: Skeleton; x: Extra; cloth: Cloth }
export function frameOf(m: PwMove, i: number): PwFrame { const t = i / m.fps; return { m, i, t, s: bonesAt(m, t), x: extraAt(m, t), cloth: clothOf(m)[i] }; }
void cross; void steedAt;
