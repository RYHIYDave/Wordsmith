// HOW THE TURNKEY OF THE GREAT KEY STANDS, WALKS AND STRIKES (art/turnkey_key.ts paints him). STILLS: none of it is in the game. Poses at moments, each
// reached by its own ease; his key is told by its grip from the root of his neck, the way it lies and the way its bit stands; both hands go to it.
// THE KEY, BOTH WAYS: swung flat from behind his right side to his left, landing at 0.8 s as the cosh does, and at once back again.
// THE IRONS: thrown from his left hand at 1.05 s as today's; they close on the hero's foot, and he hauls him in by the chain, a foot against his key.
// THE LOCK: he leaps, drives the key into the floor to the ring, and turns it with his whole weight.
// HIS CLOTH AND HIS MANTLE are stepped 240 times a second against his own bones: the coat strings from his belt, the mantle keys on pins.
import { KEY, TK_BODY, TK_K } from './turnkey_key';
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
};
/** OVER HIS SHOULDER: the ring before his breast, the bit high behind his head; bent under it. */
const CARRY: Partial<Pose> = { px: -1, py: 0, pitch: 16, bend: 18, hunch: 28, yaw: -4, twist: 6, nx: 12, ny: 3, nz: 9, ft: 0, fr: 4, fu: 12, gx: -5, gy: -10.5, gz: 7.5, ka: 168, ke: 54, ba: 112, be: 24, hr: -16, hl: -29, two: 1, lhx: 8, lhy: 5, lhz: -22 };
const KEYS = Object.keys(LEAN) as K[];
function beats(long: number, list: readonly Beat[], start: Partial<Pose> = {}): (t: number) => Pose {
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
export interface TkMove { long: number; fps: number; n: number; loop?: boolean; go?: number; pose: (t: number) => Pose; irons?: (t: number, s: Skeleton) => TkFrame['irons'] }

const IDLE = 2.8, idle: TkMove = {
  long: IDLE, fps: 15, n: 42, loop: true,
  pose: (t) => { const a = (t / IDLE) * Math.PI * 2, br = Math.sin(a); return { ...LEAN, pz: LEAN.pz + 0.8 * br, gz: LEAN.gz - 0.8 * br, bend: LEAN.bend - 2 * br, ft: LEAN.ft + 10 * Math.sin(a * 0.5) ** 2 - 14 * sm((t - 1.6) / 0.3) * (1 - sm((t - 2.3) / 0.4)), eyes: 1 }; },
};
const PACE = 1.6 * TILE3, WALK = 8 / 11 * 1.35;
const step = (u0: number): { x: number; z: number; p: number } => {
  const u = ((u0 % 1) + 1) % 1, ST = 0.6, far = PACE * WALK * ST;
  if (u < ST) return { x: far * (0.5 - u / ST), z: 0, p: u > ST - 0.12 ? 22 * ((u - ST + 0.12) / 0.12) : 0 };
  const k = (u - ST) / (1 - ST);
  return { x: far * (-0.5 + sm(k)), z: 9 * Math.sin(Math.PI * k), p: 22 * (1 - sm(k)) - 10 * Math.sin(Math.PI * k) * k };
};
const walk: TkMove = {
  long: WALK, fps: 16.3, n: 16, loop: true, go: PACE,
  pose: (t) => {
    const u = t / WALK, L = step(u), R = step(u + 0.5), a = u * Math.PI * 2, w = (u * 2) % 1, drop = -2.4 * Math.exp(-w * 5) + 1.2 * Math.sin(w * Math.PI);
    return { ...LEAN, ...CARRY, pz: -3 + drop, py: -1.8 * Math.cos(a - 1.7), roll: -3 * Math.cos(a - 1.7), yaw: -4 - 5 * Math.cos(a), twist: 6 + 7 * Math.cos(a), lfx: L.x, lfz: L.z, lfp: L.p, rfx: R.x, rfz: R.z, rfp: R.p, lft: 8, rft: -10, ke: 54 + drop * 1.6, lhx: 6 - 8 * Math.cos(a), lhz: -24 };
  },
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
const WRUNG: Partial<Pose> = { ...THROUGH, px: 7, pz: -16, yaw: 38, twist: 50, pitch: 14, bend: 10, gx: 6, gy: 21, gz: -13, ka: 128, ke: 2, ba: 218, be: 0, ft: -4, rfx: -12, rfz: 2, rft: 6, rfp: 34 };
const BACK: Partial<Pose> = {
  ...THROUGH, px: 15, pz: -19, yaw: -10, twist: -18, pitch: 24, bend: 18, gx: 21, gy: -5, gz: -15, ka: -16, ke: -7, ba: -106, be: 0, lfx: -14, lfz: 3, lfp: 30, lfy: 5, rfx: 34, rfy: -4, rfz: 0, rfp: 0, rft: -6, ft: 2,
};
const OUT: Partial<Pose> = { ...BACK, px: 14, yaw: -44, twist: -46, pitch: 12, bend: 8, gx: 2, gy: -23, gz: -8, ka: -140, ke: 12, ba: -230, be: 0, ft: 14 };
export const CUT = { first: 0.8, second: 1.14 } as const;
const cut: TkMove = {
  long: 1.8, fps: 30, n: 54,
  pose: beats(1.8, [
    [0.2, { ...REAR, px: -3, pz: -11, gx: 14, gy: -14, gz: -14, ka: -80, ke: -20, ba: -10, twist: -20 }], [0.44, REAR, 'out'], [0.73, { ...REAR, px: -12, twist: -54, ka: -166 }, 'lin'],
    [CUT.first, THROUGH, 'lin'], [CUT.first + 0.07, WRUNG, 'lin'], [CUT.second - 0.067, { ...WRUNG, twist: 56, ka: 136, pz: -18 }, 'out'], [CUT.second, BACK, 'lin'], [CUT.second + 0.07, OUT, 'lin'], [CUT.second + 0.25, { ...OUT, pz: -15 }, 'out'], [1.8, LEAN],
  ]),
};

// --- 2 THE IRONS, THE HAUL -------------------------------------------------------------------------------------------------------------------------------------------
export const HAUL = { throw: 1.05, on: 1.24, pull: 1.36, here: 1.86, over: 2.14 } as const;
/** How far before him the hero's foot is, tiles. */
export const heroAt = (t: number): number => 4.2 - 2.75 * sm((t - HAUL.pull) / (HAUL.here - HAUL.pull));
/** The key stood upright by his right side, his right hand on it. */
const POST: Partial<Pose> = { gx: 4, gy: -20, gz: -14, ka: -90, ke: -84, ba: 0, be: 0, hr: -12, two: 0 };
const haul: TkMove = {
  long: 2.5, fps: 30, n: 75,
  pose: beats(2.5, [
    [0.35, { ...POST, px: -8, pz: -6, yaw: 26, twist: 30, pitch: -4, bend: -2, hunch: 6, lhx: -14, lhy: 10, lhz: 4, ft: -8, nz: 12, eyes: 1.6, jaw: 0.4 }],
    [0.95, { px: -12, twist: 40, yaw: 34, lhx: -20, lhy: 12, lhz: 10, bend: -8 }, 'lin'],
    [HAUL.throw, { px: 12, pz: -13, yaw: -22, twist: -30, pitch: 26, bend: 14, hunch: 14, lhx: 30, lhy: -2, lhz: 4, lfx: 26, rfx: -18, rfp: 24, rfz: 2, gx: -14, gy: -18, gz: -4, jaw: 1, eyes: 2, ft: 4 }, 'in'],
    [HAUL.on, { px: 14, pz: -15, lhx: 27, lhz: -4 }, 'out'], [HAUL.pull, { px: 8, pz: -14, lhx: 28, lhz: -2 }],
    // (thrown back with all he is, a boot against the foot of his key)
    [HAUL.pull + 0.16, { px: -20, pz: -21, yaw: 30, twist: 34, pitch: -24, bend: -14, hunch: 0, lhx: 2, lhy: 12, lhz: -4, lfx: 14, lfy: 2, lfz: 0, rfx: -22, rfz: 0, rfp: 0, rft: -40, gx: 16, gy: -22, gz: -4, ke: -80, ka: -40, nz: 13, nx: 8, ft: -10 }, 'out'],
    [HAUL.here, { px: -23, pz: -23, lhx: -14, lhy: 14, lhz: 2, twist: 46 }], 
    [HAUL.over, { px: 0, pz: 0, yaw: -6, twist: -10, pitch: -16, bend: -16, hunch: -4, two: 1, gx: -2, gy: -3, gz: 22, ka: 180, ke: 34, ba: 0, be: 56, hr: 4, hl: -10, lfx: 10, lfz: 12, rfx: -10, rft: -20, nx: 8, nz: 11, fu: 4, ft: 0 }, 'out'],
  ]),
  irons: (t, s) => {
    if (t < 0.3 || t > HAUL.here + 0.12) return null;
    const h = s.handL;
    if (t < HAUL.throw) { const w = clamp((t - 0.3) / 0.3), g = heading(150 - 720 * (t - 0.4), 6), e = at3(h, norm(lerp3([0, 0, -1], g, w)), 24), d = norm(sub(e, h)); return { path: [0, 0.33, 0.66, 1].map((k) => lerp3(h, e, k)), c: at3(e, d, 7), ax: cross(d, [0, 0, 1]) }; }
    const f = clamp((t - HAUL.throw) / (HAUL.on - HAUL.throw)), foot: V3 = [heroAt(t) * TILE3, 0, 5], c = lerp3([h[0] + 24, h[1], h[2]], foot, f), slack = t < HAUL.on ? 9 * Math.sin(f * 2.6) : t < HAUL.pull ? 7 : 1.5;
    const from = f < 1 ? 0 : 0;
    void from;
    const d = norm(sub(c, h)), e = at3(c, d, -7), path = Array.from({ length: 13 }, (_, i) => { const u = i / 12, p = lerp3(h, e, u); return [p[0], p[1] + (t < HAUL.on ? 5 * Math.sin(u * 9 + f * 5) * Math.sin(u * Math.PI) : 0), Math.max(1.5, p[2] - slack * Math.sin(u * Math.PI))] as V3; });
    return { path, c, ax: t < HAUL.on ? norm([0.3, 0.6, 0.8]) : [0, 0, 1] };
  },
};

// --- 3 THE LOCK -----------------------------------------------------------------------------------------------------------------------------------------------------------
export const LOCK = { leap: 0.42, top: 0.72, in: 0.92, turn0: 1.06, turn1: 1.5, bars: 1.34, come: 2.1 } as const;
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
  long: 2.6, fps: 30, n: 78,
  pose: beats(2.6, [
    [0.3, CROUCH], [LOCK.leap, { ...CROUCH, pz: -28 }, 'lin'], [0.56, { ...ALOFT, pz: 20, lfz: 26, rfz: 16 }, 'out'], [LOCK.top, ALOFT, 'out'], [LOCK.in - 0.067, { ...ALOFT, pz: 20, pitch: 10, bend: 6, lfz: 24, rfz: 18, gz: 8 }, 'in'],
    [LOCK.in, DRIVEN, 'lin'], [LOCK.turn0, { ...DRIVEN, pz: -27 }], [LOCK.turn1, TURNED], [1.72, TURNED, 'lin'],
    [LOCK.come, { ...REAR, px: -4, sunk: 0, gx: 2, gy: -14, gz: 8, ka: 190, ke: 52, ba: 20, be: 38, lfx: 22, lfz: 8, rfx: -16 }, 'io'], [2.6, { ...REAR }],
  ]),
};
export const TK_MOVES: Readonly<Record<string, TkMove>> = { idle, walk, cut, haul, lock };

// --- A POSE MADE A SKELETON ----------------------------------------------------------------------------------------------------------------------------------------------
const STAND = standing(B);
export interface Stood { s: Skeleton; key: GreatKey; head: { c: V3; r: Rot }; pose: Pose }
export function stoodAt(m: TkMove, t0: number): Stood {
  const t = m.loop ? ((t0 % m.long) + m.long) % m.long : clamp(t0, 0, m.long), p = m.pose(t);
  const q0 = { ...STAND, ...Object.fromEntries((['px', 'py', 'pz', 'yaw', 'pitch', 'roll', 'twist', 'bend', 'side', 'hunch', 'shrug', 'lfx', 'lfy', 'lfz', 'lfp', 'lft', 'rfx', 'rfy', 'rfz', 'rfp', 'rft', 'lk', 'rk'] as const).map((k) => [k, p[k]])), lhIn: 1, lhx: p.lhx, lhy: p.lhy, lhz: p.lhz, rhIn: 1, rhx: 10, rhy: 0, rhz: -10 } as Posed;
  const free = solve(B, q0), way = heading(p.ka, p.ke), key: GreatKey = { g: add(free.neck, [p.gx, p.gy, p.gz]), way, bit: sq(heading(p.ba, p.be), way), sunk: p.sunk > 0.5 };
  // (never through the floor but where it is driven in)
  if (!key.sunk) { const low = Math.min(...[KEY.end, KEY.bit1 + 2].map((h) => key.g[2] + way[2] * h)); if (low < 0.5) key.g = add(key.g, [0, 0, 0.5 - low]); }
  const R = at3(key.g, way, p.hr), L = lerp3(free.handL, at3(key.g, way, p.hl), sm(p.two));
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
  const dt = 1 / 240, out: Hung[] = [], lead = m.loop ? Math.ceil(1.6 / m.long) * m.long : 0.8, go = m.go ?? 0;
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
      for (let i = 1; i <= ROWS; i++) { const v = V[j][i], q = 1 - 2.6 * dt; V[j][i] = [v[0] * q + (o[0] * (j % 2 ? 50 : 135) - go * 1.2) * dt, v[1] * q + o[1] * (j % 2 ? 50 : 135) * dt, v[2] * q - 720 * dt]; N[j][i] = add(N[j][i], mul(V[j][i], dt)); }
    }
    for (let i = 0; i < Q.length; i++) { const v = W[i], q = 1 - 3.0 * dt; W[i] = [v[0] * q - go * 0.6 * dt, v[1] * q, v[2] * q - 820 * dt]; Q[i] = add(Q[i], mul(W[i], dt)); }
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
export function frameOf(m: TkMove, i: number): TkFrame {
  const t = i / m.fps, g = stoodAt(m, t), h = hungOf(m)[Math.min(i, m.n - 1)];
  return { s: g.s, head: g.head, key: g.key, handL: g.pose.two > 0.6, coat: h.coat, mantle: h.mantle, jaw: g.pose.jaw, eyes: g.pose.eyes, irons: m.irons?.(t, g.s) ?? null };
}
