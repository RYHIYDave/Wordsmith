// HOW THE TURNKEY OF THE GREAT KEY STANDS, WALKS AND STRIKES (art/turnkey_key.ts paints him). Poses at moments, each
// reached by its own ease; his key is told by its grip from the root of his neck, the way it lies and the way its bit stands; both hands go to it.
// THE KEY, BOTH WAYS: swung flat from behind his right side to his left, landing at 0.8 s as the cosh does, and at once back again.
// THE IRONS: thrown from his left hand at 1.05 s as today's; they close on the hero's foot, and he hauls him in by the chain, a foot against his key.
// THE LOCK: he leaps, drives the key into the floor to the ring, and turns it with his whole weight.
// HIS CLOTH AND HIS MANTLE are stepped 240 times a second against his own bones: the coat strings from his belt, the mantle keys on pins.
import { KEY, LAMP, TK_BODY, TK_K, coatTop } from './turnkey_key';
import type { GreatKey, MantleKey, TkFrame } from './turnkey_key';
import { at3, clamp, sm, sq } from './turnkey_anew';
import { hash } from './kit';
import { TILE3 as TILE } from './new_mobs3';
import { add, cross, dot, elbowFor, heading, len, lerp3, mul, norm, orient, solve, standing, sub } from './skeleton';
import type { Posed, Rot, Skeleton, V3 } from './skeleton';
const D = Math.PI / 180, B = TK_BODY;
/** A tile in his own lengths. */
export const TILE3 = TILE / TK_K;

export interface Pose {
  px: number; py: number; pz: number; yaw: number; pitch: number; roll: number; twist: number; bend: number; side: number; hunch: number; shrug: number;
  nx: number; ny: number; nz: number; ft: number; fu: number; fr: number;
  lfx: number; lfy: number; lfz: number; lfp: number; lft: number; rfx: number; rfy: number; rfz: number; rfp: number; rft: number; lk: number; rk: number;
  /** The key's grip from the root of his neck; its way (az, el), its bit's (az, el); how far along it his right and his left hand are; whether the left is on it. */
  gx: number; gy: number; gz: number; ka: number; ke: number; ba: number; be: number; hr: number; hl: number; two: number;
  /** The left hand where it is not: from its shoulder. */
  lhx: number; lhy: number; lhz: number;
  jaw: number; eyes: number; sunk: number;
  /** (his entrance, art/turnkey_comes.ts) The key planted by him: how much it stands where kx, ky, kz say and not by his neck; the right hand off it, from its shoulder. */
  fix: number; kx: number; ky: number; kz: number; off: number; rhx: number; rhy: number; rhz: number;
}
type K = keyof Pose;
type Ease = 'io' | 'lin' | 'out' | 'in';
type Beat = readonly [number, Partial<Pose>, Ease?];
const EASE: Record<Ease, (u: number) => number> = { io: (u) => u * u * (3 - 2 * u), lin: (u) => u, out: (u) => 1 - (1 - u) ** 2.4, in: (u) => u ** 2.2 };

/** LEANING ON IT: the key stood on its bit before his right shoulder, both hands high on it, all his weight hung from them. */
export const LEAN: Pose = {
  px: -6, py: 2, pz: -3, yaw: -14, pitch: 12, roll: 4, twist: -16, bend: 16, side: 0, hunch: 26, shrug: 0.5, nx: 9, ny: 3, nz: 11, ft: -8, fu: 10, fr: 5,
  lfx: 3, lfy: 3, lfz: 0, lfp: 0, lft: 18, rfx: -9, rfy: -3, rfz: 0, rfp: 0, rft: -24, lk: 8, rk: -14,
  gx: 27, gy: -17, gz: -20, ka: -30, ke: -82, ba: -34, be: 0, hr: -9, hl: -17, two: 1, lhx: 10, lhy: 4, lhz: -20, jaw: 0.1, eyes: 1, sunk: 0,
  fix: 0, kx: 4, ky: -22, kz: 45, off: 0, rhx: 10, rhy: -4, rhz: -20,
};
/** OVER HIS SHOULDER: the ring before his breast, the bit high behind his head; bent under it. */
export const CARRY: Partial<Pose> = { px: -1, py: 0, pitch: 16, bend: 18, hunch: 28, yaw: -4, twist: 6, nx: 12, ny: 3, nz: 9, ft: 0, fr: 4, fu: 12, gx: -5, gy: -10.5, gz: 7.5, ka: 168, ke: 54, ba: 112, be: 24, hr: -16, hl: -29, two: 1, lhx: 8, lhy: 5, lhz: -22 };
const KEYS = Object.keys(LEAN) as K[];
export function beats(long: number, list: readonly Beat[], start: Partial<Pose> = {}): (t: number) => Pose {
  const all: Beat[] = [[0, { ...LEAN, ...start }], ...list], tr = KEYS.map((k) => {
    const pts: [number, number, Ease][] = [];
    let v = LEAN[k];
    for (const [t, p, e] of all) { if (p[k] !== undefined) v = p[k] as number; pts.push([t, v, e ?? 'io']); }
    return pts;
  });
  void long;
  return (t) => Object.fromEntries(KEYS.map((k, n) => {
    const pts = tr[n];
    for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [t0, v0] = pts[i - 1], [t1, v1, e] = pts[i]; return [k, v0 + (v1 - v0) * EASE[e](clamp((t - t0) / Math.max(1e-9, t1 - t0)))]; }
    return [k, pts[pts.length - 1][1]];
  })) as unknown as Pose;
}
export interface TkMove {
  long: number; fps: number; n: number; loop?: boolean; go?: number; pose: (t: number) => Pose; irons?: (t: number, s: Skeleton) => TkFrame['irons'];
  /** When the bit cuts the air so hard that it leaves a sheet: from, to (seconds). */
  sheet?: readonly (readonly [number, number])[];
  /** The mantle thrown up by a blow: how hard, at a moment. */
  gust?: (t: number) => number;
  /** His cloth and keys hang heavy and swing late and little. */
  calm?: boolean;
  /** From when nobody is in the coat any more. */
  empties?: number;
}

const IDLE = 2.8, idle: TkMove = {
  long: IDLE, fps: 15, n: 42, loop: true,
  pose: (t) => { const a = (t / IDLE) * Math.PI * 2, br = Math.sin(a); return { ...LEAN, pz: LEAN.pz + 0.8 * br, gz: LEAN.gz - 0.8 * br, bend: LEAN.bend - 2 * br, ft: LEAN.ft + 10 * Math.sin(a * 0.5) ** 2 - 14 * sm((t - 1.6) / 0.3) * (1 - sm((t - 2.3) / 0.4)), eyes: 1 }; },
};
// HIS PACE: 3 tiles a second, and calm: long flat strides, the heel down first, his back and the key on it hardly moving; what swings, swings late and little.
const PACE = 3 * TILE3, WALK = 0.84, DOWN = 0.5;
const step = (u0: number): { x: number; z: number; p: number } => {
  const u = ((u0 % 1) + 1) % 1, far = PACE * WALK * DOWN;
  if (u < DOWN) { const v = u / DOWN; return { x: far * (0.54 - v), z: 0, p: v < 0.16 ? -20 * (1 - v / 0.16) : v > 0.72 ? 30 * ((v - 0.72) / 0.28) : 0 }; }
  const k = (u - DOWN) / (1 - DOWN);
  return { x: far * (-0.46 + sm(k)), z: 6.5 * Math.sin(Math.PI * k), p: 30 - 50 * sm(k) };
};
const walk: TkMove = {
  long: WALK, fps: 16 / WALK, n: 16, loop: true, go: PACE, calm: true,
  pose: (t) => {
    const u = t / WALK, L = step(u), R = step(u + 0.5), a = u * Math.PI * 2, bob = Math.cos(2 * a - 0.5);
    return { ...LEAN, ...CARRY, px: 3, pz: -10 - 0.9 * bob, py: -1.2 * Math.cos(a - 1.2), roll: -1.2 * Math.cos(a - 1.2), yaw: -4 - 5 * Math.cos(a), twist: 6 + 6 * Math.cos(a), pitch: 20, bend: 18, fu: 14, lfx: L.x, lfz: L.z, lfp: L.p, rfx: R.x, rfz: R.z, rfp: R.p, lft: 6, rft: -8, ke: 52 - 0.5 * bob, eyes: 1.2 };
  },
};
/** HE REELS where he is, struck. The key held across him, thrown back a step, every key on him flung up. */
const BRACE: Partial<Pose> = { px: -2, pz: -9, yaw: -10, twist: -14, pitch: 6, bend: 6, hunch: 16, gx: 13, gy: -5, gz: -14, ka: -96, ke: -58, ba: -20, be: 0, hr: -8, hl: -20, two: 1, lfx: 12, lfy: 3, rfx: -12, rfy: -4, rft: -34, nx: 9, nz: 12, ft: 0, jaw: 0.3, eyes: 1.4 };
const reel: TkMove = {
  long: 0.42, fps: 24, n: 10, gust: (t) => (t < 0.12 ? 1 : 0),
  pose: beats(0.42, [[0.07, { px: -11, pz: -9, pitch: -16, bend: -14, twist: 16, yaw: 4, hunch: 6, fu: -14, ft: 16, nx: 5, nz: 13, gx: 15, gz: -10, ke: -52, jaw: 0.9, eyes: 2 }, 'out'], [0.2, { px: -9, pz: -12, pitch: 2, bend: 6, twist: 0 }], [0.42, BRACE]], BRACE),
};
/** THE COMING: he looks up from his key, sees who has come, cries out, and heaves it on to his shoulder. */
export const WAKE = { cry: 0.5, up: 1.15 } as const;
const wake: TkMove = {
  long: 1.6, fps: 20, n: 32, gust: (t) => (t > 0.46 && t < 0.56 ? 0.7 : 0),
  pose: beats(1.6, [
    [0.22, { ft: 6, fu: -8, eyes: 2, hunch: 20 }, 'out'], [0.4, { pz: -8, bend: 24, hunch: 30, fu: 6, jaw: 0 }],
    [WAKE.cry, { px: 2, pz: 1, pitch: 2, bend: -8, hunch: 2, twist: 4, nx: 12, nz: 12, fu: -8, ft: 0, jaw: 1, eyes: 2 }, 'out'], [0.82, { px: 3, bend: -10, jaw: 1 }, 'lin'],
    [WAKE.up, { ...CARRY, pz: -13, gx: 10, gz: 0, ka: 178, ke: 20, ba: 100, lfx: 14, rfx: -10, jaw: 0.4, eyes: 1.4 }, 'in'], [1.3, { ...CARRY, pz: -9, ke: 60, pitch: 24, fu: 18 }, 'out'], [1.6, { ...CARRY, px: 6, pz: -6, pitch: 26, bend: 20, fu: 20, lfx: 16, rfx: -14, rfp: 26, rfz: 2 }],
  ]),
};

// --- 1 THE KEY, LEFT AND AT ONCE BACK AGAIN -------------------------------------------------------------------------------------------------------------------
const REAR: Partial<Pose> = {
  px: -10, py: -2, pz: -8, yaw: -42, pitch: 2, bend: -4, twist: -48, side: 0, hunch: 6, shrug: 0, nx: 8, ny: 6, nz: 12, ft: 4, fu: 10, fr: 0, jaw: 0.8, eyes: 2,
  gx: -4, gy: -20, gz: -12, ka: -158, ke: 6, ba: -68, be: 0, hr: 4, hl: -9, two: 1, lfx: 18, lfy: 4, lft: 10, rfx: -18, rfy: -6, rft: -50, lk: 6, rk: -20,
};
const THROUGH: Partial<Pose> = {
  px: 8, py: 0, pz: -15, yaw: 6, pitch: 22, bend: 14, twist: 14, side: 0, hunch: 12, nx: 11, ny: -1, nz: 9, ft: 0, fu: 14, jaw: 1, eyes: 2,
  gx: 21, gy: 1, gz: -17, ka: -5, ke: -8, ba: 85, be: 0, hr: 4, hl: -9, two: 1, lfx: 26, lfy: 5, rfx: -24, rfy: -4, rfz: 3, rfp: 26, rft: -30,
};
const WRUNG: Partial<Pose> = { ...THROUGH, px: -2, pz: -16, yaw: 38, twist: 50, pitch: 14, bend: 10, gx: 6, gy: 21, gz: -13, ka: 128, ke: 2, ba: 218, be: 0, ft: -4, rfx: -12, rfz: 2, rft: 6, rfp: 34 };
const BACK: Partial<Pose> = {
  ...THROUGH, px: 18, pz: -19, yaw: -10, twist: -18, pitch: 24, bend: 18, gx: 21, gy: -5, gz: -15, ka: -16, ke: -7, ba: -106, be: 0, lfx: -14, lfz: 3, lfp: 30, lfy: 5, rfx: 34, rfy: -4, rfz: 0, rfp: 0, rft: -6, ft: 2,
};
const OUT: Partial<Pose> = { ...BACK, px: 14, yaw: -44, twist: -46, pitch: 12, bend: 8, gx: 2, gy: -23, gz: -8, ka: -140, ke: 12, ba: -230, be: 0, ft: 14 };
export const CUT = { first: 0.8, second: 1.14 } as const;
const cut: TkMove = {
  long: 1.7, fps: 30, n: 51, sheet: [[0.735, CUT.first + 0.07], [CUT.second - 0.067, CUT.second + 0.08]],
  pose: beats(1.7, [
    [0.2, { ...REAR, px: -3, pz: -11, gx: 14, gy: -14, gz: -14, ka: -80, ke: -20, ba: -10, twist: -20 }], [0.44, REAR, 'out'], [0.73, { ...REAR, px: -12, twist: -54, ka: -166 }, 'lin'],
    [CUT.first, THROUGH, 'lin'], [CUT.first + 0.134, WRUNG, 'lin'], [CUT.second - 0.067, { ...WRUNG, twist: 62, ka: 158, gx: 0, gy: 22, pz: -18 }, 'out'], [CUT.second, BACK, 'lin'], [CUT.second + 0.134, OUT, 'lin'], [CUT.second + 0.3, { ...OUT, pz: -15 }, 'out'], [1.7, BRACE],
  ], BRACE),
};
/** THE EVERYDAY BLOW: once across, from his right or from his left, never into the floor. */
export const PLAIN = 0.75;
const right: TkMove = {
  long: 1.3, fps: 30, n: 39, sheet: [[PLAIN - 0.065, PLAIN + 0.07]],
  pose: beats(1.3, [
    [0.16, { ...REAR, px: -4, pz: -11, gx: 8, gy: -16, gz: -13, ka: -100, ke: -16, ba: -30, twist: -28 }], [0.4, REAR, 'out'], [PLAIN - 0.0667, { ...REAR, px: -12, twist: -54, ka: -166 }, 'lin'],
    [PLAIN, THROUGH, 'lin'], [PLAIN + 0.134, { ...WRUNG, px: 6 }, 'lin'], [PLAIN + 0.24, { ...WRUNG, px: 5, pz: -14 }, 'out'], [1.3, BRACE],
  ], BRACE),
};
const WOUND: Partial<Pose> = { ...WRUNG, px: -10, pz: -10, twist: 62, yaw: 40, ka: 158, gx: -2, gy: 22, gz: -11, pitch: 4, bend: -2, lfx: -16, lfy: 6, lfz: 0, lfp: 0, rfx: 16, rfy: -4, rfz: 0, rfp: 0, rft: 0, jaw: 0.8 };
const left: TkMove = {
  long: 1.3, fps: 30, n: 39, sheet: [[PLAIN - 0.065, PLAIN + 0.07]],
  pose: beats(1.3, [
    [0.18, { ...WOUND, px: -4, twist: 30, ka: 90, gx: 10, gy: 14, ba: 160 }], [0.42, WOUND, 'out'], [PLAIN - 0.0667, { ...WOUND, px: -12, twist: 66, ka: 164 }, 'lin'],
    [PLAIN, BACK, 'lin'], [PLAIN + 0.134, OUT, 'lin'], [PLAIN + 0.24, { ...OUT, pz: -15 }, 'out'], [1.3, { ...BRACE, ba: -380 }],
  ], BRACE),
};

// --- 2 THE IRONS, THE HAUL -------------------------------------------------------------------------------------------------------------------------------------------
export const HAUL = { throw: 1.05, on: 1.24, pull: 1.36, here: 1.86, over: 2.14, down: 2.46 } as const;
/** How far before him the hero's foot is, tiles. */
export const heroAt = (t: number): number => 4.2 - 2.75 * sm((t - HAUL.pull) / (HAUL.here - HAUL.pull));
/** In his left hand, whirled at his side and over his head; once they are flung the chain is the game's to draw, from his hand to where they are. */
const whirl = (t: number, s: Skeleton): TkFrame['irons'] => {
  if (t < 0.3 || t >= HAUL.throw - 1e-6) return null;
  const h = s.handL, w = clamp((t - 0.3) / 0.3), g = heading(150 - 720 * (t - 0.4), 6), e = at3(h, norm(lerp3([0, 0, -1], g, w)), 24), d = norm(sub(e, h));
  return { path: [0, 0.33, 0.66, 1].map((k) => lerp3(h, e, k)), c: at3(e, d, 7), ax: cross(d, [0, 0, 1]) };
};
/** The key stood upright by his right side, his right hand on it. */
export const POST: Partial<Pose> = { gx: 4, gy: -20, gz: -14, ka: -90, ke: -84, ba: 0, be: 0, hr: -12, two: 0 };
/** The key brought down from behind his back over his head, his whole length after it. */
const SPLIT: Partial<Pose> = { px: 9, py: 0, pz: -25, yaw: 0, twist: 0, pitch: 46, bend: 34, hunch: 24, nx: 12, ny: 0, nz: 6, fu: 26, ft: 0, two: 1, gx: 16, gy: 0, gz: -33, ka: 0, ke: -22, ba: 0, be: -68, hr: 4, hl: -10, lfx: 30, lfy: 4, lfz: 0, lfp: 0, rfx: -24, rfy: -3, rfz: 3, rfp: 34, rft: -14, jaw: 1, eyes: 2 };
const haul: TkMove = {
  long: 3.5, fps: 30, n: 105, sheet: [[2.38, HAUL.down + 0.034]],
  pose: beats(2.5, [
    [0.35, { ...POST, px: -8, pz: -6, yaw: 26, twist: 30, pitch: -4, bend: -2, hunch: 6, lhx: -14, lhy: 10, lhz: 4, ft: -8, nz: 12, eyes: 1.6, jaw: 0.4 }],
    [0.95, { px: -12, twist: 40, yaw: 34, lhx: -20, lhy: 12, lhz: 10, bend: -8 }, 'lin'],
    [HAUL.throw, { px: 12, pz: -13, yaw: -22, twist: -30, pitch: 26, bend: 14, hunch: 14, lhx: 30, lhy: -2, lhz: 4, lfx: 26, rfx: -18, rfp: 24, rfz: 2, gx: -14, gy: -18, gz: -4, jaw: 1, eyes: 2, ft: 4 }, 'in'],
    [HAUL.on, { px: 14, pz: -15, lhx: 27, lhz: -4 }, 'out'], [HAUL.pull, { px: 8, pz: -14, lhx: 28, lhz: -2 }],
    // (thrown back with all he is, a boot against the foot of his key)
    [HAUL.pull + 0.16, { px: -20, pz: -21, yaw: 30, twist: 34, pitch: -24, bend: -14, hunch: 0, lhx: 2, lhy: 12, lhz: -4, lfx: 14, lfy: 2, lfz: 0, rfx: -22, rfz: 0, rfp: 0, rft: -40, gx: 16, gy: -22, gz: -4, ke: -80, ka: -40, nz: 13, nx: 8, ft: -10 }, 'out'],
    [HAUL.here, { px: -23, pz: -23, lhx: -14, lhy: 14, lhz: 2, twist: 46 }], 
    [HAUL.over, { px: 0, pz: 0, yaw: -6, twist: -10, pitch: -16, bend: -16, hunch: -4, two: 1, gx: -2, gy: -3, gz: 22, ka: 180, ke: 34, ba: 0, be: 56, hr: 4, hl: -10, lfx: 10, lfz: 12, rfx: -10, rft: -20, nx: 8, nz: 11, fu: 4, ft: 0 }, 'out'],
    [2.394, { px: -5, pz: 3, ka: 176, ke: 22, bend: -24, lfx: 14, lfz: 16, jaw: 1, eyes: 2 }, 'lin'], [HAUL.down, SPLIT, 'lin'], [HAUL.down + 0.1, { ...SPLIT, pz: -28, gz: -35 }, 'out'], [2.62, { ...SPLIT, pz: -26, jaw: 0.4 }, 'lin'],
    // (it is stuck: he sets a boot and heaves, once for nothing, and again)
    [2.78, { ...SPLIT, px: -2, pz: -18, pitch: 26, bend: 18, lfx: 24, rfx: -14, rfz: 0, rfp: 0, gx: 23, gz: -39, jaw: 0.9, ft: 8 }, 'out'], [2.92, { ...SPLIT, px: 5, pz: -24, pitch: 40, bend: 32, lfx: 24, rfx: -14, rfz: 0, rfp: 0, gx: 17, jaw: 0.2 }],
    [3.12, { ...SPLIT, px: -6, pz: -16, pitch: 16, bend: 8, lfx: 24, rfx: -16, rfz: 0, rfp: 0, gx: 23, gz: -41, jaw: 1, ft: -10 }, 'out'], [3.24, { ...BRACE, px: -12, pz: -12, pitch: -10, bend: -8, lfx: 16, ke: -30, jaw: 0.6 }, 'out'], [3.5, BRACE],
  ]),
  irons: whirl,
};
/** THROWN SHORT: they close on nothing; he snatches them back by the chain, and is on his way. (From the moment they would have closed.) */
const miss: TkMove = {
  long: 0.76, fps: 30, n: 23,
  pose: ((f) => (t: number): Pose => { const a = haul.pose(HAUL.on), b = f(t), k = sm(t / 0.12); return Object.fromEntries(KEYS.map((q) => [q, a[q] + (b[q] - a[q]) * k])) as unknown as Pose; })(beats(0.76, [
    [0.12, { ...POST, px: 10, pz: -14, yaw: -14, twist: -20, pitch: 20, bend: 10, hunch: 12, lhx: 24, lhy: 0, lhz: -4, lfx: 26, rfx: -18, rfp: 20, gx: -10, gy: -18, gz: -6 }],
    [0.3, { px: -6, pz: -12, yaw: 20, twist: 26, pitch: -6, bend: -4, lhx: -10, lhy: 14, lhz: 6, lfx: 14, rfx: -14, rfp: 0, jaw: 0.6 }, 'out'], [0.76, BRACE],
  ], POST)),
};

// --- 3 THE LOCK -----------------------------------------------------------------------------------------------------------------------------------------------------------
export const LOCK = { leap: 0.42, top: 0.72, in: 0.92, turn0: 1.06, turn1: 1.5, bars: 1.34, come: 2.02 } as const;
const CROUCH: Partial<Pose> = { px: -6, pz: -26, pitch: 34, bend: 26, hunch: 20, yaw: 0, twist: 0, two: 1, gx: 16, gy: -4, gz: -4, ka: 0, ke: -60, ba: 0, be: 20, hr: -4, hl: -14, lfx: 6, rfx: -8, jaw: 0.4, eyes: 1.5, ft: 0 };
const ALOFT: Partial<Pose> = {
  px: 4, pz: 42, pitch: -18, bend: -22, hunch: -4, nx: 9, nz: 10, fu: -14, two: 1, gx: 13, gy: 0, gz: 19, ka: 0, ke: -84, ba: 0, be: 0, hr: -8, hl: -18, lfx: 14, lfz: 56, lfp: 30, rfx: -12, rfz: 42, rfp: 48, lfy: 5, rfy: -5, jaw: 1, eyes: 2,
};
/** Down on it: the ring is all of it above the floor; both hands on the ring, his whole length hung over it. */
const DRIVEN: Partial<Pose> = {
  px: -13, pz: -24, pitch: 42, bend: 30, hunch: 16, fu: 24, nx: 11, nz: 10, two: 1, gx: 19, gy: 0, gz: -54, ka: 0, ke: -90, ba: -40, be: 0, hr: -29, hl: -33, sunk: 1, lfx: 12, lfy: 12, lfz: 0, lfp: 0, rfx: -16, rfy: -12, rfz: 0, rfp: 10, lft: 30, rft: -40, jaw: 1, eyes: 2,
};
const TURNED: Partial<Pose> = { ...DRIVEN, px: -8, py: 13, pz: -23, yaw: 44, twist: 34, pitch: 34, bend: 28, side: -14, roll: -14, gx: 15, gy: -14, gz: -50, ba: 50, lfx: 8, lfy: 26, rfx: -26, rfy: -8, rfp: 34, rfz: 3, ft: -30, fr: 8 };
const lock: TkMove = {
  long: 2.3, fps: 30, n: 69, sheet: [[LOCK.in - 0.09, LOCK.in + 0.034]],
  pose: beats(2.6, [
    [0.3, CROUCH], [LOCK.leap, { ...CROUCH, pz: -28 }, 'lin'], [0.56, { ...ALOFT, pz: 20, lfz: 26, rfz: 16 }, 'out'], [LOCK.top, ALOFT, 'out'], [LOCK.in - 0.0533, { ...ALOFT, pz: 37, pitch: 2, bend: -4, lfz: 44, rfz: 36, gz: 17 }, 'in'],
    [LOCK.in, DRIVEN, 'lin'], [LOCK.turn0, { ...DRIVEN, pz: -27 }], [LOCK.turn1, TURNED], [1.68, TURNED, 'lin'],
    [LOCK.come, { ...REAR, px: -4, sunk: 0, gx: 2, gy: -14, gz: 8, ka: 190, ke: 52, ba: 20, be: 38, lfx: 22, lfz: 8, rfx: -16 }, 'io'], [2.3, { ...CARRY, px: 6, pz: -6, pitch: 24, bend: 20, fu: 18, lfx: 16, lfz: 0, rfx: -14, rfp: 26, rfz: 2, jaw: 0.3, eyes: 1.4 }],
  ]),
};

// --- 4 THE PADLOCK ---------------------------------------------------------------------------------------------------------------------------------------------------------
/** One key off his mantle, held up over his head and turned in the air as in a lock: at `snap` it bites. Then it goes back among the others. */
/** (as he lifts it he goes two paces back: `far` tiles between `from` and `to`; the rule carries him so, turnkey_key.gd, and a foot that stands stays where it stands) */
export const PADLOCK = { up: 0.3, snap: 0.9, back: 1.2, far: 1.2, from: 0.04, to: 0.6 } as const;
const goneBy = (t: number): number => PADLOCK.far * TILE3 * sm((t - PADLOCK.from) / (PADLOCK.to - PADLOCK.from));
/** A foot that goes from `a` to `b` (where they are when he has gone all the way) while it is in the air, `t0` to `t1`. */
const pace = (t: number, a: number, b: number, t0: number, t1: number): { x: number; z: number; p: number } => { const k = clamp((t - t0) / (t1 - t0)), far = PADLOCK.far * TILE3; return { x: a + (b - far - a) * sm(k) + goneBy(t), z: 9 * Math.sin(Math.PI * k), p: 26 * Math.sin(Math.PI * k) }; };
const UPHELD: Partial<Pose> = { ...POST, px: 2, pz: -2, yaw: -8, twist: -14, pitch: -6, bend: -8, hunch: 8, fu: -8, ft: 6, fr: 0, nx: 10, nz: 12, lhx: 15, lhy: 7, lhz: 31, jaw: 0.7, eyes: 2, lfx: 8, rfx: -8 };
const holds = beats(1.35, [
    [0.12, { ...POST, lhx: -4, lhy: 6, lhz: -6, twist: 10, px: -4 }], [PADLOCK.up, UPHELD, 'out'], [PADLOCK.snap - 0.1, { ...UPHELD, lhz: 32, pz: 0, bend: -10 }, 'lin'],
    [PADLOCK.snap, { ...UPHELD, lhx: 21, lhz: 24, pz: -9, pitch: 10, bend: 8, jaw: 1 }, 'lin'], [1.0, { ...UPHELD, lhx: 20, lhz: 22, pz: -9, pitch: 10, bend: 8 }, 'lin'],
    [PADLOCK.back, { ...POST, lhx: -4, lhy: 8, lhz: -4, twist: 12, pz: -6 }], [1.35, BRACE],
  ], BRACE);
const hold: TkMove = {
  long: 1.35, fps: 20, n: 27,
  pose: (t) => { const p = holds(t), L = pace(t, 12, 8, 0.28, 0.6), R = pace(t, -12, -8, 0.02, 0.32), up = sm(t / 0.1) * (1 - sm((t - 0.5) / 0.14)); return t > PADLOCK.back ? p : { ...p, gz: p.gz + 9 * up, pz: p.pz - 5 * up, lfx: L.x, lfz: L.z, lfp: L.p, rfx: R.x, rfz: R.z, rfp: R.p }; },
};
/** The key in his fingers at `t`: turned a quarter as he holds it up, and round at a stroke as it bites. */
const hotOf = (t: number, s: Skeleton): TkFrame['hot'] => {
  if (t < 0.12 || t > PADLOCK.back) return undefined;
  const up = sm((t - 0.12) / 0.16) * (1 - sm((t - 1.02) / 0.16)), g = (40 + 70 * sm((t - PADLOCK.up) / 0.5) + 150 * sm((t - PADLOCK.snap + 0.1) / 0.1)) * D, d = norm(lerp3([0, 0, 1], [0.35, 0, -1], up < 0.5 ? 1 : 0)), w: V3 = d[2] > 0 ? [0.14, 0, 1] : [0, 0, -1];
  // (held by its bow, the bit in the air)
  return { c: s.handL, d: norm(w), n: norm([Math.cos(g), Math.sin(g), 0]), L: 35, tip: true, seed: 1, k: t < PADLOCK.snap ? 0.35 + 0.35 * sm((t - PADLOCK.up) / 0.5) : 1 };
};

// --- HE FALLS: like a bunch of keys -------------------------------------------------------------------------------------------------------------------------------------
/** He drives the key upright into the floor, hangs from its ring by both hands and swings round it; then there is nobody in the coat: it drops, and the mantle, caught on
 * the key, slides off it key by key. The key stands. */
export const FALL = { stuck: 0.2, empty: 0.74, first: 1.0, every: 0.075, still: 2.45 } as const;
const HUNG_ON: Partial<Pose> = { gx: 17, gy: 0, gz: 0, ka: 0, ke: -88, ba: 0, be: 0, hr: -27, hl: -32, two: 1 };
const FOOT: V3 = [22, 0, 45.5];
const die: TkMove = {
  // (when the last key is down his lantern still burns on the standing key, alone; it flickers, and goes out)
  long: 3.7, fps: 24, n: 89, gust: (t) => (t < 0.14 ? 1.2 : 0), empties: FALL.empty,
  pose: beats(3.7, [
    [0.08, { ...BRACE, ...HUNG_ON, px: -12, pz: -3, pitch: -14, bend: -18, hunch: 0, twist: 0, yaw: 0, fu: -20, jaw: 1, eyes: 2, lfx: 10, rfx: -14, nx: 6, nz: 13 }, 'out'],
    [FALL.stuck, { px: -4, pz: -10, pitch: 10, bend: 4, hunch: 10, fu: 4 }, 'in'],
    // (his legs are gone from under him; round it he swings, his boots dragging)
    [0.4, { px: 2, py: 17, pz: -22, yaw: -46, pitch: -8, bend: -8, twist: -10, roll: 8, lfx: -8, lfy: 20, rfx: -16, rfy: 24, lfp: 50, rfp: 50, lfz: 2, rfz: 2, fu: -10, ft: -30, jaw: 0.6, eyes: 1 }],
    [FALL.empty, { px: 24, py: 21, pz: -31, yaw: -100, pitch: -10, bend: -4, twist: -10, roll: 0, lfx: 22, lfy: 30, rfx: 14, rfy: 34, lfp: 60, rfp: 60, fu: 26, ft: -96, fr: 20, jaw: 0.2, eyes: 0.4 }],
  ], BRACE),
};
export const TK_MOVES: Readonly<Record<string, TkMove>> = { idle, walk, reel, die, wake, right, left, cut, haul, miss, lock, hold };
export const TK_LISTS = ['idle', 'walk', 'reel', 'die', 'wake', 'right', 'left', 'cut', 'haul', 'miss', 'lock', 'hold'] as const;
void FOOT;

// --- A POSE MADE A SKELETON ----------------------------------------------------------------------------------------------------------------------------------------------
const STAND = standing(B);
export interface Stood { s: Skeleton; key: GreatKey; head: { c: V3; r: Rot }; pose: Pose }
export function stoodAt(m: TkMove, t0: number): Stood {
  const t = m.loop ? ((t0 % m.long) + m.long) % m.long : clamp(t0, 0, m.long), p = m.pose(t);
  const q0 = { ...STAND, ...Object.fromEntries((['px', 'py', 'pz', 'yaw', 'pitch', 'roll', 'twist', 'bend', 'side', 'hunch', 'shrug', 'lfx', 'lfy', 'lfz', 'lfp', 'lft', 'rfx', 'rfy', 'rfz', 'rfp', 'rft', 'lk', 'rk'] as const).map((k) => [k, p[k]])), lhIn: 1, lhx: p.lhx, lhy: p.lhy, lhz: p.lhz, rhIn: 1, rhx: 10, rhy: 0, rhz: -10 } as Posed;
  const free = solve(B, q0), way = heading(p.ka, p.ke), key: GreatKey = { g: lerp3(add(free.neck, [p.gx, p.gy, p.gz]), [p.kx, p.ky, p.kz], p.fix), way, bit: sq(heading(p.ba, p.be), way), sunk: p.sunk > 0.5 };
  // (never through the floor but where it is driven in)
  if (!key.sunk && p.fix < 0.5) { const low = Math.min(...[KEY.end, KEY.bit1 + 2].map((h) => key.g[2] + way[2] * h)); if (low < 0.5) key.g = add(key.g, [0, 0, 0.5 - low]); }
  const R = lerp3(at3(key.g, way, p.hr), add(free.shoulderR, [p.rhx, p.rhy, p.rhz]), sm(p.off)), L = lerp3(free.handL, at3(key.g, way, p.hl), sm(p.two));
  const q = { ...q0, rhIn: 2, rhx: R[0], rhy: R[1], rhz: R[2], lhIn: 2, lhx: L[0], lhy: L[1], lhz: L[2] } as Posed;
  const le = elbowFor(B, q, true, norm([-0.2, 0.9, -0.4])), re = elbowFor(B, { ...q, le } as Posed, false, norm([-0.3, -0.9, -0.3]));
  return { s: solve(B, { ...q, le, re } as Posed), key, head: { c: add(free.neck, [p.nx, p.ny, p.nz]), r: orient(p.ft, -p.fu, p.fr) }, pose: p };
}

// --- CLOTH AND MANTLE -------------------------------------------------------------------------------------------------------------------------------------------------------
const FOLDS = 14, ROWS = 5, LINK = 10.2;
const LOW = 9, UP = 5, LOW_L = 31, UP_L = 17, SHINE = [0, 2, 3, 5, 6, 8];
type Hung = { coat: V3[][]; mantle: MantleKey[] };
/** Which way from his back a key of the mantle hangs. */
const azOf = (i: number): number => { const low = i < LOW, n = low ? LOW : UP, j = low ? i : i - LOW; return ((low ? 66 : 82) + (j / (n - 1)) * (low ? 228 : 196)) * D; };
const HUNG = new Map<TkMove, Hung[]>();
export function hungOf(m: TkMove): Hung[] {
  const have = HUNG.get(m);
  if (have) return have;
  const dt = 1 / 240, slow = m.calm ? 4 : 0, blown = m.calm ? 0.3 : 1, heavy = m.calm ? 1900 : 720, out: Hung[] = [], lead = m.loop ? Math.ceil(1.6 / m.long) * m.long : 0.8, go = m.go ?? 0;
  const belt = (s: Skeleton): V3[] => { const [f, l, u] = s.hips; return Array.from({ length: FOLDS }, (_, j) => { const a = (j / FOLDS) * Math.PI * 2, k = j % 2 ? 0.94 : 1.05; return at3(at3(s.pelvis, u, 3), f, Math.cos(a) * 6.2 * k, l, Math.sin(a) * 7.0 * k); }); };
  const pin = (s: Skeleton, i: number): V3 => {
    const [f, l, u] = s.chest, low = i < LOW, n = low ? LOW : UP, j = low ? i : i - LOW, g = azOf(i), x = Math.cos(g), y = Math.sin(g);
    return low ? at3(s.neck, f, (x > 0 ? 8.5 : 8.2) * x - 1.5, l, 13.4 * y, u, -3.4 - 1.4 * Math.abs(y)) : at3(s.neck, f, 6 * x - 1.4, l, 7.6 * y, u, 0.6);
  };
  const memo = new Map<number, { s: Skeleton; belt: V3[]; pins: V3[] }>();
  const at = (k0: number): { s: Skeleton; belt: V3[]; pins: V3[] } => {
    const u = m.loop ? (((k0 / 60) % m.long) + m.long) % m.long : clamp(k0 / 60, 0, m.long), k = Math.round(u * 6000);
    let g = memo.get(k);
    if (!g) { const s = stoodAt(m, u).s; memo.set(k, (g = { s, belt: belt(s), pins: Array.from({ length: LOW + UP }, (_, i) => pin(s, i)) })); }
    return g;
  };
  let N: V3[][] | null = null, V: V3[][] = [], Q: V3[] = [], W: V3[] = [], next = 0;
  for (let n = 0; out.length < m.n && n < 1e5; n++) {
    const t = -lead + n * dt, k = Math.floor(t * 60 + 1e-9), f = t * 60 - k, g = at(k), h = at(k + 1), mx = (a: V3, b: V3): V3 => lerp3(a, b, f);
    const J = (q: 'neck' | 'pelvis' | 'hipL' | 'hipR' | 'kneeL' | 'kneeR' | 'ankleL' | 'ankleR' | 'shoulderL' | 'shoulderR' | 'elbowL' | 'elbowR' | 'handL' | 'handR'): V3 => mx(g.s[q], h.s[q]);
    const A = g.belt.map((p, j) => mx(p, h.belt[j])), P = g.pins.map((p, j) => mx(p, h.pins[j])), pel = J('pelvis'), neck = J('neck');
    const legs: [V3, V3, number][] = [[J('hipL'), J('kneeL'), 5.6], [J('hipR'), J('kneeR'), 5.6], [J('kneeL'), J('ankleL'), 5.4], [J('kneeR'), J('ankleR'), 5.4], [pel, at3(pel, [0, 0, 1], -6), 7.4]];
    // (a key lies on his back the way it hangs from it: pushed out its own way, never round him)
    const cf = mx(g.s.chest[0], h.s.chest[0]), cl = mx(g.s.chest[1], h.s.chest[1]);
    const ways = P.map((_, i) => { const z = azOf(i); return norm([cf[0] * Math.cos(z) + cl[0] * Math.sin(z), cf[1] * Math.cos(z) + cl[1] * Math.sin(z), 0]); });
    const clear = (p: V3, o: V3, r: number): number => { const k = clamp((neck[2] - p[2]) / Math.max(1, neck[2] - pel[2])), c = lerp3(neck, pel, k), q = r + 1.5 * k - ((p[0] - c[0]) * o[0] + (p[1] - c[1]) * o[1]); return q > 0 ? q : 0; };
    const out1 = (p: V3, caps: [V3, V3, number][]): V3 => { let q = p; for (const [a, b, r] of caps) { const ab = sub(b, a), l2 = dot(ab, ab), c = add(a, mul(ab, l2 > 1e-6 ? clamp(dot(sub(q, a), ab) / l2) : 0)), e = sub(q, c), l = len(e); if (l < r && l > 1e-4) q = add(c, mul(e, r / l)); } return q; };
    if (!N) { N = A.map((p) => Array.from({ length: ROWS + 1 }, (_, i) => [p[0], p[1], p[2] - i * LINK] as V3)); V = N.map((c) => c.map(() => [0, 0, 0] as V3)); Q = P.map((p, i) => add(p, [0, 0, -(i < LOW ? LOW_L : UP_L)])); W = Q.map(() => [0, 0, 0] as V3); }
    const N0 = N.map((c) => [...c]), Q0 = [...Q];
    for (let j = 0; j < FOLDS; j++) {
      const o = norm([A[j][0] - pel[0], A[j][1] - pel[1], 0]);
      N[j][0] = A[j];
      for (let i = 1; i <= ROWS; i++) { const v = V[j][i], q = 1 - (2.6 + slow) * dt; V[j][i] = [v[0] * q + (o[0] * blown * (j % 2 ? 50 : 135) - go * 1.2 * blown) * dt, v[1] * q + o[1] * blown * (j % 2 ? 50 : 135) * dt, v[2] * q - heavy * dt]; N[j][i] = add(N[j][i], mul(V[j][i], dt)); }
    }
    for (let i = 0; i < Q.length; i++) { const v = W[i], q = 1 - (3.0 + slow) * dt; const G = (m.gust?.(t) ?? 0) * (0.7 + 0.6 * hash(i, 5, 2)), o = ways[i]; W[i] = [v[0] * q + (o[0] * 2600 * G - go * 0.6 * blown) * dt, v[1] * q + o[1] * 2600 * G * dt, v[2] * q + (3400 * G - 820) * dt]; Q[i] = add(Q[i], mul(W[i], dt)); }
    for (let it = 0; it < 6; it++) {
      for (let j = 0; j < FOLDS; j++) for (let i = 1; i <= ROWS; i++) {
        const up = N[j][i - 1], d = sub(N[j][i], up), L = len(d) || 1;
        if (L > LINK) { const e = mul(d, (L - LINK) / L); if (i === 1) N[j][i] = sub(N[j][i], e); else { N[j][i] = sub(N[j][i], mul(e, 0.6)); N[j][i - 1] = add(up, mul(e, 0.4)); } }
        const j1 = (j + 1) % FOLDS, q = sub(N[j1][i], N[j][i]), l = len(q) || 1, hi = 4.2 + i * 1.15, lo = 1.8;
        const w = l > hi ? hi : l < lo ? lo : l;
        if (w !== l) { const e = mul(q, ((l - w) / l) * 0.35); N[j][i] = add(N[j][i], e); N[j1][i] = sub(N[j1][i], e); }
        N[j][i] = out1(N[j][i], legs);
        if (N[j][i][2] < 2.5) N[j][i] = [N[j][i][0], N[j][i][1], 2.5];
      }
      for (let i = 0; i < Q.length; i++) {
        const L = i < LOW ? LOW_L : UP_L;
        const o = ways[i], r = i < LOW ? 12.4 : 9.4, e = Math.max(clear(Q[i], o, r), 1.7 * clear(lerp3(P[i], Q[i], 0.55), o, r));
        if (e > 0) Q[i] = add(Q[i], mul(o, e));
        if (i + 1 < Q.length && i + 1 !== LOW) { const q = sub(Q[i + 1], Q[i]), l = len(q) || 1, lo = 6.0, hi = 9.0, w = l > hi ? hi : l < lo ? lo : l; if (w !== l) { const e = mul(q, ((l - w) / l) * 0.35); Q[i] = add(Q[i], e); Q[i + 1] = sub(Q[i + 1], e); } }
        Q[i] = add(P[i], mul(norm(sub(Q[i], P[i]), [0, 0, -1]), L));
      }
    }
    const N1 = N;
    V = N1.map((c, j) => c.map((p, i) => mul(sub(p, N0[j][i]), 1 / dt)));
    W = Q.map((p, i) => mul(sub(p, Q0[i]), 1 / dt));
    for (const c of [...V, W]) for (let i = 0; i < c.length; i++) { const l = len(c[i]); if (l > 520) c[i] = mul(c[i], 520 / l); }
    if (t >= next / m.fps - 1e-9 && t >= -1e-9) {
      out.push({
        coat: N1.map((c) => [...c]),
        mantle: Q.map((q, i) => {
          const low = i < LOW, d = norm(sub(q, P[i])), o = ways[i], a = cross(o, d), tw = (hash(i, 3, 5) - 0.5) * 0.36;
          return { c: at3(P[i], o, low ? 0.6 : 1.6), d, n: norm(at3(sq(o, d), norm(a), tw)), L: low ? LOW_L + 4 - 9 * Math.abs(i / (LOW - 1) - 0.5) * 2 * 0.8 + (i % 2 ? -5 : 3) : UP_L + (i % 2 ? 2.5 : -1.5), tip: low && SHINE.includes(i), seed: i };
        }),
      });
      next++;
    }
  }
  HUNG.set(m, out);
  return out;
}
/** THE SHEET THE BIT SWEEPS: the key's own bit at each hundredth of a second behind this one, in bands from its root to its edge, torn, hot at the edge and at the bit. */
const BANDS = [[41.5, 48.5, 1, 0.1], [35, 40.6, 0.86, 0.085], [28.5, 34, 0.66, 0.066], [21, 26.5, 0.48, 0.05], [11, 17, 0.32, 0.034]] as const;
export function sheetOf(m: TkMove, t: number): TkFrame['sheet'] {
  const w = m.sheet?.find(([a, b]) => t >= a - 1e-6 && t <= b + 0.034);
  if (!w) return undefined;
  return BANDS.map(([h0, h1, hot, back], bi) => {
    // (each band ends at the bit as it is now, and begins where the bit was; the blow over, it is gone but for its hottest)
    const t1 = Math.min(t, w[1]), t0 = Math.max(w[0], t - back), n = Math.max(1, Math.round((t1 - t0) * 300)), a: V3[] = [], b: V3[] = [], h: number[] = [], over = t > w[1] + 1e-6;
    for (let i = 0; i <= n; i++) {
      const u = t0 + ((t1 - t0) * i) / n, k = keyOf(m, u), f = i / n, q = Math.round(u * 100), wide = Math.min(1, 0.12 + f * 1.15);
      // (its inner side ragged: the tail comes apart into threads along the outer side)
      // (driven down its own length, it is as wide as the bit stands out; and nothing of it is under the floor)
      const at = (z: number): V3 => { const p = m === lock ? at3(k.g, k.way, KEY.bit0 + 2, k.bit, (z - 14) * 0.6) : at3(k.g, k.way, z, k.bit, KEY.wide * 0.55); return p[2] < 0.6 ? [p[0], p[1], 0.6] : p; }, out = h1 - (h1 - h0) * 0.25 * hash(q, bi, 4) * (1 - f), inn = out - (h1 - h0) * wide * (0.7 + 0.3 * hash(q, bi, 7));
      a.push(at(inn)); b.push(at(out)); h.push(hash(q >> 1, bi, 6) < 0.3 * (1 - f) ? 0 : hot * (0.25 + 0.75 * f) * (over ? 0.55 : 1));
    }
    return { a, b, hot: h };
  });
}
const KEYM = new Map<string, GreatKey>();
const keyOf = (m: TkMove, t: number): GreatKey => { const n = `${(m.sheet?.[0][0] ?? 0)}:${TK_LISTS.find((l) => TK_MOVES[l] === m)}:${t.toFixed(4)}`; let k = KEYM.get(n); if (!k) KEYM.set(n, (k = stoodAt(m, t).key)); return k; };

/** What is left of him `t` seconds into his fall, once nobody is in the coat. */
function fallen(m: TkMove, t: number): Pick<TkFrame, 'fall' | 'mantle' | 'head' | 'coat'> {
  const T0 = m.empties as number, i0 = Math.round(T0 * m.fps), g0 = stoodAt(m, i0 / m.fps), h0 = hungOf(m)[i0], N = h0.coat.length, k = g0.key, foot: V3 = [k.g[0], k.g[1], 0], s = t - T0;
  const base = [...coatTop(g0.s, N), ...h0.coat[0].map((_, i) => h0.coat.map((c) => c[i]))], n = base.length, lie: V3 = [g0.s.pelvis[0] * 0.5 + foot[0] * 0.5, g0.s.pelvis[1] * 0.6 + foot[1] * 0.4, 0];
  const drop = (p: V3, to: V3, late: number, bounce = 0): V3 => { const u = clamp((s - late) / 0.4), v = s - late - 0.4, q = v > 0 && v < 0.16 ? bounce * Math.sin((v / 0.16) * Math.PI) : 0; return [p[0] + (to[0] - p[0]) * sm(u), p[1] + (to[1] - p[1]) * sm(u), p[2] + (to[2] - p[2]) * u * u + q]; };
  const rows = base.map((r, i) => r.map((p, j) => {
    const q = i / (n - 1), a = (j / N) * Math.PI * 2 + g0.pose.yaw * D, R = (3.5 + 14.5 * q ** 0.8) * (0.86 + 0.3 * hash(j >> 1, i >> 2, 8)) * (j % 2 ? 0.92 : 1.05);
    return drop(p, [lie[0] + Math.cos(a) * R * 1.15, lie[1] + Math.sin(a) * R, 0.8 + 13 * (1 - q) ** 1.3 * (0.7 + 0.5 * hash(j >> 1, i, 9)) + (j % 2 ? 0 : 3.4 * (1 - q * 0.55))], 0.05 * q + 0.02 * hash(j, 1, 3), 1.5 * (1 - q));
  }));
  const sleeves = (['L', 'R'] as const).map((S, z) => { const sd = S === 'L' ? g0.s.shoulderL : g0.s.shoulderR, el = S === 'L' ? g0.s.elbowL : g0.s.elbowR, hd = S === 'L' ? g0.s.handL : g0.s.handR, a = (z ? -50 : 120) * D; return [sd, lerp3(sd, el, 0.6), el, lerp3(el, hd, 0.8)].map((p, i) => drop(p, [lie[0] + Math.cos(a + i * 0.25) * (6 + i * 7), lie[1] + Math.sin(a + i * 0.25) * (6 + i * 7), 6 - i * 1.1], 0.04 + 0.05 * i)); });
  // (the mantle is caught on the key's shaft, under the ring, and slides off it one by one)
  const order = [3, 11, 6, 0, 9, 13, 4, 8, 1, 10, 5, 12, 2, 7];
  const mantle = h0.mantle.map((q, i) => {
    const w = order.indexOf(i), a = (i / h0.mantle.length) * Math.PI * 2, o: V3 = [Math.cos(a), Math.sin(a), 0], jig = 0.1 * Math.sin(s * 34 + i) * Math.exp(-3 * Math.max(0, s - 0.2)), hook: MantleKey = { ...q, c: at3([foot[0], foot[1], 61 - (i % 3) * 3], o, 3.4), d: norm(at3([0, 0, -1], o, 0.16 + jig)), n: o };
    const u = sm(s / 0.22), T = FALL.first - T0 + w * FALL.every, f = s - T, on: MantleKey = { ...hook, c: lerp3(q.c, hook.c, u), d: norm(lerp3(q.d, hook.d, u)), n: norm(lerp3(q.n, hook.n, u)) };
    if (f <= 0) return on;
    // (off it: down the shaft and away, turned flat as it strikes the floor, one short hop)
    const R = 13 + 17 * hash(i, 2, 7), b = a + (hash(i, 4, 7) - 0.5) * 1.6, flat = heading((a + hash(i, 6, 7) * 5) / D, 0), z1 = 1.4 + (w > 8 ? 2.6 : 0), L = 0.3, v = clamp(f / L), hop = f > L && f < L + 0.18 ? 5 * Math.sin(((f - L) / 0.18) * Math.PI) : 0;
    const to: V3 = [foot[0] + Math.cos(b) * R - flat[0] * q.L * 0.5, foot[1] + Math.sin(b) * R - flat[1] * q.L * 0.5, z1];
    return { ...q, c: [on.c[0] + (to[0] - on.c[0]) * v, on.c[1] + (to[1] - on.c[1]) * v, on.c[2] + (to[2] - on.c[2]) * v * v + hop] as V3, d: norm(lerp3(on.d, flat, sm(v * 1.1))), n: norm(lerp3(on.n, [0, 0, 1], sm(v * 1.1)), [0, 0, 1]) };
  });
  // (the cap, last down, rolls off the heap)
  const u = clamp(s / 0.46), r = clamp((s - 0.46) / 0.4), c0 = g0.head.c, c1: V3 = [lie[0] + 4, lie[1] + 6, 13], c2: V3 = [lie[0] + 16, lie[1] + 20, 0.5];
  const c = s < 0.46 ? [c0[0] + (c1[0] - c0[0]) * u, c0[1] + (c1[1] - c0[1]) * u, c0[2] + (c1[2] - c0[2]) * u * u] as V3 : [c1[0] + (c2[0] - c1[0]) * r, c1[1] + (c2[1] - c1[1]) * r, c1[2] + (c2[2] - c1[2]) * r * r] as V3;
  return { fall: { rows, sleeves }, mantle, head: { c, r: orient(g0.pose.ft + 60 * s * (s < 0.86 ? 1 : 0.86 / s), 30 - 60 * u + 45 * r, 20 + 24 * r) }, coat: h0.coat };
}
/** THE LANTERN at his key's bow, a weight on a short ring, swinging after it. */
const LAMPS = new Map<TkMove, { at: V3; c: V3 }[]>();
const HANG = LAMP.hang;
function lampOf(m: TkMove): { at: V3; c: V3 }[] {
  const have = LAMPS.get(m);
  if (have) return have;
  const dt = 1 / 240, out: { at: V3; c: V3 }[] = [], lead = m.loop ? Math.ceil(1.6 / m.long) * m.long : 0.5, memo = new Map<number, V3>();
  // (hung from the lug on the key's bow, on the side its bit stands out: so it swings free of the shaft and of his hands; the key driven in, it stands beside the ring)
  const hook = (k0: number): V3 => { const u = m.loop ? (((k0 / 60) % m.long) + m.long) % m.long : clamp(k0 / 60, 0, m.long), k = Math.round(u * 6000); let g = memo.get(k); if (!g) { const q = stoodAt(m, u).key; memo.set(k, (g = at3(q.g, q.way, KEY.ring, q.bit, KEY.R + 2.4))); } return g; };
  let q = add(hook(-lead * 60), [0, 0, -HANG]), v: V3 = [0, 0, 0], next = 0;
  for (let n = 0; out.length < m.n && n < 1e5; n++) {
    const t = -lead + n * dt, k = Math.floor(t * 60 + 1e-9), a = lerp3(hook(k), hook(k + 1), t * 60 - k), was = q;
    v = [v[0] * (1 - 6 * dt), v[1] * (1 - 6 * dt), v[2] * (1 - 6 * dt) - 1700 * dt];
    q = add(q, mul(v, dt)); q = add(a, mul(norm(sub(q, a), [0, 0, -1]), HANG));
    if (q[2] < 8.8) q = add(a, mul(norm([q[0] - a[0] + 0.01, q[1] - a[1], 0]), Math.sqrt(Math.max(0, HANG * HANG - (a[2] - 8.8) ** 2)))).map((c, i) => (i === 2 ? 8.8 : c)) as unknown as V3;
    // (a heavy thing: it swings out, never up over the ring)
    { const e = norm(sub(q, a), [0, 0, -1]); if (e[2] > 0.1) q = add(a, mul(norm([e[0], e[1], 0.1], [0, 0, -1]), HANG)); }
    v = mul(sub(q, was), 1 / dt); const l = len(v); if (l > 420) v = mul(v, 420 / l);
    if (t >= next / m.fps - 1e-9 && t >= -1e-9) { out.push({ at: a, c: q }); next++; }
  }
  LAMPS.set(m, out);
  return out;
}
/** How bright it burns: up as he winds a great blow, a flare as it lands, and out at the end. */
const burns = (m: TkMove, t: number): number => m === die ? (t > 3.5 ? 0 : t < 2.75 ? 0.8 : [0.5, 0.8, 0.35, 0.62, 0.22, 0.3][Math.min(5, Math.floor((t - 2.75) * 8))]) : m === lock ? 0.8 + 0.2 * sm((t - LOCK.in) / 0.3) : 0.72 + 0.05 * Math.sin((t / m.long) * Math.PI * 2 * Math.round(m.long * 3)) + (m === wake ? 0.28 * sm((t - 0.3) / 0.25) * (1 - sm((t - 0.9) / 0.5)) : 0);
/** The keys of his mantle catch the light one after another, from his left shoulder round to his right. */
const glintOf = (m: TkMove, i: number): number => (m.loop ? Math.floor((i / m.n) * (m === walk ? 4 : 9)) * (m === walk ? 2 : 1) : Math.floor(i / 4)) % LOW;
export function frameOf(m: TkMove, i: number): TkFrame {
  const t = i / m.fps, g = stoodAt(m, t), h = hungOf(m)[Math.min(i, m.n - 1)];
  return { hot: m === hold ? hotOf(t, g.s) : undefined, lamp: { ...lampOf(m)[Math.min(i, m.n - 1)], k: clamp(burns(m, t)) }, glint: glintOf(m, i), s: g.s, head: g.head, key: g.key, handL: g.pose.two > 0.6, coat: h.coat, mantle: h.mantle, jaw: g.pose.jaw, eyes: g.pose.eyes, irons: m.irons?.(t, g.s) ?? null, sheet: sheetOf(m, t), ...(m.empties !== undefined && t > m.empties + 1e-6 ? fallen(m, t) : {}) };
}
