// HOW THE PRINCE PAINTED ANEW MOVES (art/prince_anew.ts paints him; floor 17). His twelve lists, each as long and each blow on the very frame as
// today's (art/prince_moves.ts, godot/scripts/act3/prince.gd): the same moves on a body a quarter taller, thrown further.
// HIS COAT (`clothOf`) is cloth: four panels hung from his waist, each a net of links, stepped 120 times a second in the world he dances through:
// it hangs, it flies up level as he spins, it wraps round his legs as he stops and swings back. It goes round his legs, never through them, and it
// lies on the floor, never under it. His plume is a chain of the same kind.
import { footOn, footwork, plantBy } from './bosses3';
import type { FootTrack, Plant } from './bosses3';
import { TILE3 } from './new_mobs3';
import { add, buildOf, chestOf, cross, dot, len, lerp3, mul, norm, solve, standing, sub } from './skeleton';
import type { Bones, Build, Posed, Skeleton, V3 } from './skeleton';

const D = Math.PI / 180;
export const clamp = (v: number): number => Math.max(0, Math.min(1, v));
export const smooth = (a: number, b: number, t: number): number => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
type P = Partial<Bones>;

/** His body: a quarter over today's 66: a tall young man, more than half of him leg, his mask not a sixth of him. */
export const PA_BODY: Build = buildOf(82, 1.06, { shoulders: 1.2, chest: 1.0, depth: 0.95, waist: 0.6, hips: 0.78, legs: 1.17, arms: 1.03, trunk: 0.92, limbs: 0.78, pad: 1.4 });
const B = PA_BODY;
/** The rapier's blade: as long as his leg. */
export const BLADE = 57;

export const R0: Plant = { at: [15, -7], turn: -14, pitch: 34, on: 'toe' };
export const L0: Plant = { at: [1, 9], turn: 34, pitch: 30, on: 'toe' };
export const plant = (at: readonly [number, number], turn: number, pitch = 26): Plant => ({ at, turn, pitch, on: 'toe' });

/** His hands, each from its own shoulder along his own forward, left and up (not his chest's); how far each elbow is swung. */
const base: Bones = { ...standing(B), pz: -0.6, px: 2, py: 1, bend: -5, side: 1, yaw: -8, twist: 6, faceUp: 3, faceTurn: 4, faceTilt: -4, lk: 20, rk: -10, ...footOn(B, 'L', L0), ...footOn(B, 'R', R0) } as Bones;
export function arms(body: P, l: V3 | null, r: V3 | null, le?: number, re?: number): P {
  const c = chestOf({ ...base, ...body } as Bones), into = (d: V3): V3 => [dot(d, c[0]), dot(d, c[1]), dot(d, c[2])], out: P = { ...body };
  if (l) { const v = into(l); Object.assign(out, { lhIn: 0, lhx: v[0], lhy: v[1], lhz: v[2] }); }
  if (r) { const v = into(r); Object.assign(out, { rhIn: 0, rhx: v[0], rhy: v[1], rhz: v[2] }); }
  if (le !== undefined) out.le = le;
  if (re !== undefined) out.re = re;
  return out;
}
export const blade = (az: number, el: number): P => ({ wAz: az, wEl: el, wRoll: 0 });
export const knee = (l: number, r: number): P => ({ lk: l, rk: r });
/** At rest: on the balls of his feet, his back straight as a rod, his left arm round a partner who is not there, the rapier out and up on his right. */
export const REST: Bones = { ...base, ...arms({}, [18, -5, -3], [10, -20, 1], -58, -20), ...blade(-42, 58) } as Bones;
const R = REST;

// --- a move: every field smooth through its keys, straight through its strike -------------------------------------------------------------------
type Track = (t: number) => number;
function track(keys: readonly (readonly [number, number])[]): Track {
  const n = keys.length, ts = keys.map((k) => k[0]), vs = keys.map((k) => k[1]), d: number[] = [], m: number[] = [];
  for (let i = 0; i < n - 1; i++) d.push((vs[i + 1] - vs[i]) / (ts[i + 1] - ts[i]));
  for (let i = 0; i < n; i++) {
    if (i === 0 || i === n - 1 || d[i - 1] * d[i] <= 0) { m.push(0); continue; }
    const a = 2 * (ts[i + 1] - ts[i]) + ts[i] - ts[i - 1], b = ts[i + 1] - ts[i] + 2 * (ts[i] - ts[i - 1]);
    m.push((a + b) / (a / d[i - 1] + b / d[i]));
  }
  return (t) => {
    if (t <= ts[0]) return vs[0];
    if (t >= ts[n - 1]) return vs[n - 1];
    let i = 0;
    while (i < n - 2 && t > ts[i + 1]) i++;
    const h = ts[i + 1] - ts[i], u = (t - ts[i]) / h;
    return (2 * u ** 3 - 3 * u ** 2 + 1) * vs[i] + (u ** 3 - 2 * u ** 2 + u) * h * m[i] + (3 * u ** 2 - 2 * u ** 3) * vs[i + 1] + (u ** 3 - u ** 2) * h * m[i + 1];
  };
}
const FIELDS = ['px', 'py', 'pz', 'yaw', 'pitch', 'roll', 'twist', 'bend', 'side', 'faceTurn', 'faceUp', 'faceTilt', 'lhx', 'lhy', 'lhz', 'rhx', 'rhy', 'rhz', 'le', 're', 'lfx', 'lfy', 'lfz', 'lfp', 'lft', 'rfx', 'rfy', 'rfz', 'rfp', 'rft', 'lk', 'rk', 'wAz', 'wEl', 'wRoll'] as const;
/** What the bones do not say. */
export interface Extra {
  /** The rapier bent, its point set down (0 straight to 1). */
  flex: number;
  /** The fan of masks in his left hand: how many, how far open. */
  fan: number;
  /** She who is in his arm: how much of her is seen (0 to 1). */
  lady: number;
  /** The mask's crack (0 whole, 1 split from the smile to the brow); it has left him, so many seconds since (null: he wears it). */
  crack: number;
  off: number | null;
  /** The rapier has left his hand, so many seconds since. */
  drop: number | null;
  /** His body gone to fog inside his clothes (0 to 1), and the empty coat laid down (0 to 1). */
  gone: number;
  lie: number;
  /** How hard the grey runs out of him (1: as he lives). */
  fog: number;
  /** The light in his mask's eyes and along the blade: the warning (0 to 1). */
  warn: number;
}
const LIVE: Extra = { flex: 0, fan: 0, lady: 0, crack: 0, off: null, drop: null, gone: 0, lie: 0, fog: 1, warn: 0 };
export interface PaMove {
  name: string; fps: number; n: number; long: number; loop?: boolean;
  pose: (t: number) => P;
  /** Before its first moment (the cloth's lead): what he was doing; else he stands as it begins. */
  before?: (t: number) => P;
  x?: (t: number) => Partial<Extra>;
  /** The game carries him so: his own lengths a second, forward. */
  go?: (t: number) => number;
  strike?: readonly [number, number];
}
export function through(keys: readonly (readonly [number, P])[], strike?: readonly [number, number], feet?: (t: number) => P): (t: number) => P {
  const full = keys.map(([t, p]) => [t, { ...R, ...p } as unknown as Record<string, number>] as const);
  const tr = new Map(FIELDS.map((k) => [k, track(full.map(([t, p]) => [t, p[k]] as const))]));
  const a0 = strike && full.find(([t]) => Math.abs(t - strike[0]) < 1e-6)?.[1], a1 = strike && full.find(([t]) => Math.abs(t - strike[1]) < 1e-6)?.[1];
  return (t) => {
    const out: Record<string, number> = { lhIn: 0, rhIn: 0 };
    if (strike && a0 && a1 && t > strike[0] && t < strike[1]) { const k = (t - strike[0]) / (strike[1] - strike[0]); for (const f of FIELDS) out[f] = a0[f] + (a1[f] - a0[f]) * k; }
    else for (const f of FIELDS) out[f] = (tr.get(f) as Track)(t);
    return { ...(out as P), ...(feet ? feet(t) : {}) };
  };
}
const f30 = (n: number): number => n / 30;
export const shake = (p: P, k: number, by = 0.4): P => ({ ...p, rhz: (p.rhz as number) + (k % 2 ? by : -by), lhz: (p.lhz as number) + (k % 2 ? -by : by), bend: ((p.bend as number) ?? 0) + (k % 2 ? 0.5 : -0.5) });
export const feetOf = (tr: Partial<Record<'L' | 'R', FootTrack>>): ((t: number) => P) => footwork(B, { L: { start: L0, moves: [] }, R: { start: R0, moves: [] }, ...tr });
const TAU = Math.PI * 2;

// --- HE STANDS, never still: a waltz's four steps on the spot, one to each tick of the clock (0.6 s): a dip, a rise onto the toes, a turn of the hips
const STAND: PaMove = {
  name: 'idle', fps: 10, n: 24, long: 2.4, loop: true,
  pose: (() => {
    const feet = feetOf({
      R: { start: R0, moves: [{ t0: 0.1, t1: 0.42, to: plantBy(R0, 4, -5, -12, { pitch: 40 }), lift: 5 }, { t0: 1.3, t1: 1.62, to: R0, lift: 5 }] },
      L: { start: L0, moves: [{ t0: 0.7, t1: 1.02, to: plantBy(L0, -5, 3, 10, { pitch: 36 }), lift: 5 }, { t0: 1.9, t1: 2.22, to: L0, lift: 5 }] },
    });
    return (t) => {
      const a = (t / 2.4) * TAU, q = Math.sin(2 * a), up = q * q;
      return {
        px: 2 + 1.2 * Math.sin(a), py: 1 + 2.6 * q, pz: -2.4 + 3.0 * up, roll: -2.4 * q, side: 1 + 1.6 * q, yaw: -8 + 12 * Math.sin(a), twist: 6 - 8 * Math.sin(a), bend: -5 - 2 * up, pitch: 0,
        faceTurn: 4 + 9 * Math.sin(a + 0.5), faceTilt: -4 + 7 * q, faceUp: 3 + 3 * up,
        ...arms({ yaw: -8 + 12 * Math.sin(a), twist: 6 - 8 * Math.sin(a), bend: -5 - 2 * up, side: 1 + 1.6 * q, roll: -2.4 * q, pitch: 0 }, [18 + 1.4 * q, -5 + 3 * Math.sin(a), -3 + 2.2 * up], [10 + 2 * Math.sin(a), -20 - 1.5 * q, 1 + 3.4 * up], -58, -20),
        ...blade(-42 + 9 * Math.sin(a) + 4 * Math.sin(2 * a + 1), 58 + 8 * Math.sin(2 * a - 0.6)), lk: 20, rk: -10, wRoll: 0, ...feet(t),
      };
    };
  })(),
};

// --- THE DANCE-STEP ---------------------------------------------------------------------------------------------------------------------------
const WT = 0.4, PACE = 4.5 * TILE3, DOWN = 0.3, SWEEP = PACE * WT * DOWN;
function walkFoot(u0: number): [number, number, number] {
  const w = ((u0 % 1) + 1) % 1;
  if (w < DOWN) { const k = w / DOWN; return [SWEEP / 2 - SWEEP * k, 0, 22 + 18 * k]; }
  const k = (w - DOWN) / (1 - DOWN), g = k * k * (3 - 2 * k);
  return [-SWEEP / 2 + SWEEP * g - 9 * Math.sin(Math.PI * k) * (1 - k) + 9 * Math.sin(Math.PI * k) * k, 12 * Math.sin(Math.PI * k) ** 0.7, 40 + 34 * Math.sin(Math.PI * Math.min(1, k * 1.6)) * (1 - k) - 18 * k];
}
export const walkPose = (t: number): P => {
  const a = (t / WT) * TAU, [lx, lz, lp] = walkFoot(t / WT + 0.5), [rx, rz, rp] = walkFoot(t / WT);
  const body: P = { px: 3, py: 1.1 * Math.sin(a), pz: -4 + 1.8 * Math.cos(2 * a), pitch: 13, bend: 3, roll: 2.4 * Math.sin(a), side: 1.4 * Math.sin(a), yaw: -8 + 10 * Math.sin(a), twist: 4 - 15 * Math.sin(a), faceTurn: 3 + 4 * Math.sin(a), faceUp: 8, faceTilt: -4 + 3 * Math.sin(a) };
  return { ...arms(body, [-13 - 2 * Math.cos(a), 21, -8 + 2 * Math.sin(2 * a)], [20 + 2 * Math.sin(a), -12, 8], -40, 30), ...blade(-12 + 4 * Math.sin(a), 48 + 3 * Math.sin(2 * a)), ...footOn(B, 'L', plant([lx + 3, 6], 14, lp), lz), ...footOn(B, 'R', plant([rx + 3, -5], -8, rp), rz), ...knee(14, -10), wRoll: 0 };
};
export const mixP = (a: P, b: P, k: number): P => { const o: Record<string, number> = { lhIn: 0, rhIn: 0 }, A = { ...R, ...a } as never as Record<string, number>, Z = { ...R, ...b } as never as Record<string, number>; for (const f of FIELDS) o[f] = A[f] + (Z[f] - A[f]) * k; return o as P; };
const SETOFF: PaMove = { name: 'setOff', fps: 30, n: 7, long: 0.2, pose: (t) => { const u = clamp(t / 0.2), g = u * u * (3 - 2 * u), p = mixP(R, walkPose(0), g); p.pz = (p.pz as number) - 5 * Math.sin(Math.PI * u); p.lfz = (p.lfz as number) + 3 * Math.sin(Math.PI * u); p.rfz = (p.rfz as number) + 2 * Math.sin(Math.PI * u); return p; }, go: (t) => PACE * clamp(t / 0.2) };
const HALT: PaMove = {
  name: 'halt', fps: 30, n: 10, long: 0.3, go: (t) => PACE * (1 - smooth(0, 0.16, t)),
  pose: (t) => { const u = clamp(t / 0.3), g = u * u * (3 - 2 * u), p = mixP(walkPose(0), R, g), k = Math.sin(Math.PI * u); p.pitch = (p.pitch as number) - 14 * k; p.px = (p.px as number) - 3 * k; p.pz = (p.pz as number) - 3 * k; p.lfz = (p.lfz as number) + 3 * k * (u > 0.4 ? 1 : 0); return p; },
};

// --- THE THRUST: bent back like a bow; then one line from the back heel to the point --------------------------------------------------------------
const TS: [number, number] = [f30(24), f30(26)];
export const GARDE: P = { ...arms({ px: -2, pz: -8, yaw: 40, twist: 10, pitch: 0, bend: -3, faceTurn: 0, faceUp: 2, faceTilt: -4, ...knee(76, 4) }, [-14, 14, 14], [22, -4, 3], -50, 20), ...blade(0, 12) };
export const BOW: P = { ...arms({ px: -23, pz: -16, yaw: 66, twist: 18, pitch: -13, bend: -19, side: 5, faceTurn: -6, faceUp: 4, faceTilt: -9, ...knee(84, 10) }, [28, 6, 3], [-14, -10, 14], -20, -60), ...blade(0, -5) };
export const HIPS: P = { ...BOW, yaw: 30, twist: 54, px: -24, pz: -18, pitch: -13, bend: -23 };
const LINE_B: P = { px: 66, py: -1, pz: -20, yaw: 14, twist: 8, pitch: 34, bend: 7, side: -2, faceTurn: -4, faceUp: 3, faceTilt: 0, ...knee(64, 2) };
const LINE: P = { ...arms(LINE_B, [-24, 10, -3], [31.4, 1, -1.5], -10, 4), ...blade(0, -3) };
const LINE2: P = { ...arms({ ...LINE_B, px: 72, pz: -23, pitch: 37 }, [-25, 10, 1], [31.4, 1, -2], -10, 4), ...blade(0, -4) };
const THRUST: PaMove = {
  name: 'attack', fps: 30, n: 61, long: 2.0, strike: TS,
  x: (t) => ({ warn: smooth(0.32, 0.45, t) * (t < 0.88 ? 1 : 0), flex: t > TS[1] - 1e-6 ? 0.55 * Math.exp(-(t - TS[1]) * 9) * Math.cos((t - TS[1]) * 60) : 0 }),
  pose: through([
    [0, {}], [0.2, GARDE], [0.3, { ...GARDE, px: 1, pz: -10 }], [0.45, BOW], [0.56, shake({ ...BOW, px: -24, bend: -21 }, 1)], [0.67, shake({ ...BOW, px: -25, bend: -22 }, 2)], [f30(23), { ...BOW, px: -25.5, bend: -23, pz: -17 }],
    [TS[0], HIPS], [TS[1], LINE], [TS[1] + 0.1, LINE2], [1.08, { ...LINE2, px: 71 }],
    [1.27, { ...arms({ px: 44, pz: -8, yaw: 22, twist: 6, pitch: 4, bend: -4, faceTurn: -2, faceUp: 4, ...knee(40, 0) }, [-10, 22, 0], [15, -10, 16], -30, 10), ...blade(24, 52) }],
    [1.5, { ...arms({ px: 26, pz: -3, yaw: 6, twist: 0, pitch: -2, bend: -5, faceTurn: 2, faceUp: 4, ...knee(34, -4) }, [6, 20, -2], [8, -18, 16], -40, 20), ...blade(-46, 46) }],
    [1.74, { ...arms({ px: 7, pz: -2.5, yaw: -10, twist: 6, bend: -5, faceTurn: 6, faceUp: 3, ...knee(24, -8) }, [15, 6, -4], [10, -20, -8], -50, 0), ...blade(-34, 24) }], [2.0, {}],
  ], TS, feetOf({
    R: { start: R0, moves: [{ t0: 0.06, t1: 0.22, to: plant([21, -3], -6, 6), lift: 4 }, { t0: TS[0], t1: TS[1], to: plant([99, -3], -4, 0), lift: 7 }, { t0: 1.1, t1: 1.27, to: plant([56, -4], -10, 20), lift: 6 }, { t0: 1.32, t1: 1.5, to: plant([36, -6], -12, 28), lift: 8 }, { t0: 1.55, t1: 1.75, to: plant([18, -7], -14, 34), lift: 7 }, { t0: 1.82, t1: 1.95, to: R0, lift: 3 }] },
    L: { start: L0, moves: [{ t0: 0.08, t1: 0.26, to: plant([-22, 3], 80, 10), lift: 4 }, { t0: TS[0], t1: TS[1] + 0.13, to: plant([14, 5], 70, 40), lift: 5 }, { t0: 1.16, t1: 1.38, to: plant([22, 8], 60, 26), lift: 8 }, { t0: 1.44, t1: 1.64, to: plant([3, 9], 44, 28), lift: 8 }, { t0: 1.8, t1: 1.94, to: L0, lift: 3 }] },
  })),
};

// --- STRUCK: he makes a dancer's step of it: thrown back, then a whole turn on one toe ---------------------------------------------------------------
const REEL: PaMove = {
  name: 'reel', fps: 30, n: 16, long: 0.5, x: () => ({ fog: 2.2 }),
  pose: through([
    [0, {}], [0.07, { ...arms({ px: -8, pz: -4, pitch: -15, bend: -14, faceUp: 22, faceTilt: 10, yaw: 14, twist: 18 }, [-4, 25, 8], [4, -24, 8], -30, 20), ...blade(-60, 40) }],
    [0.2, { ...arms({ px: -5, pz: 1, pitch: -3, bend: -7, faceUp: 8, yaw: -120, twist: -14, faceTurn: -60 }, [-14, -12, 10], [-10, 14, -8], -40, 20), ...blade(-170, 20) }],
    [0.36, { ...arms({ px: -2, pz: 1.5, pitch: 2, bend: -5, faceUp: 4, yaw: -300, twist: -6, faceTurn: 20 - 360 }, [16, 6, 2], [4, -22, -8], -50, 10), ...blade(-330, 26) }],
    [0.5, { yaw: R.yaw - 360, faceTurn: R.faceTurn - 360, wAz: R.wAz - 360 }],
  ], undefined, feetOf({
    R: { start: R0, moves: [{ t0: 0.04, t1: 0.44, to: { ...R0, turn: R0.turn - 360 }, lift: 16, about: [L0.at[0], L0.at[1]] }] },
    L: { start: L0, moves: [{ t0: 0.08, t1: 0.42, to: { ...L0, turn: L0.turn - 360, pitch: 44 } }, { t0: 0.42, t1: 0.5, to: { ...L0, turn: L0.turn - 360 } }] },
  })),
};

// --- THE DART: a turning leap: the coat a black and scarlet wheel ----------------------------------------------------------------------------------
const DART: PaMove = {
  name: 'dart', fps: 30, n: 25, long: 0.8,
  pose: through([
    [0, {}], [0.14, { ...arms({ pz: -12, yaw: -44, twist: -22, bend: 8, pitch: 6, faceTurn: 16, ...knee(20, -10) }, [6, -12, -8], [-2, -20, -14], -30, 20), ...blade(-90, 6) }],
    [0.25, { ...arms({ pz: 11, yaw: 40, twist: 24, bend: -10, faceTurn: 10, faceUp: 8 }, [4, 26, 8], [2, -26, 6], -30, 20), ...blade(-40, 20) }],
    [0.4, { ...arms({ pz: 19, yaw: 180, twist: 16, bend: -12, faceTurn: 200, faceUp: 6 }, [-6, -26, 10], [-4, 26, 4], -30, 20), ...blade(110, 14) }],
    [0.54, { ...arms({ pz: 8, yaw: 318, twist: 8, bend: -6, faceTurn: 370 }, [6, 22, 2], [12, -22, -4], -40, 10), ...blade(310, 16) }],
    [0.63, { ...arms({ pz: -9, yaw: 352, twist: 8, bend: 4, pitch: 5, faceTurn: 364 }, [14, 14, -6], [14, -18, -10], -40, 0), ...blade(330, 6) }],
    [0.8, { yaw: R.yaw + 360, faceTurn: R.faceTurn + 360, wAz: R.wAz + 360 }],
  ], undefined, feetOf({
    R: { start: R0, moves: [{ t0: 0.16, t1: 0.6, to: { ...R0, turn: R0.turn + 360, pitch: 24 }, lift: 24, about: [2, 0] }, { t0: 0.64, t1: 0.78, to: { ...R0, turn: R0.turn + 360 } }] },
    L: { start: L0, moves: [{ t0: 0.13, t1: 0.7, to: { ...L0, turn: L0.turn + 360 }, lift: 36, about: [2, 0] }] },
  })),
};

// --- THE DANCE: a deep bow, his hand held out to you; he snaps up, the rapier over his head: the ring rises. Then THE WALTZ away, she in his arm --------
const BOWED: P = { ...arms({ px: -9, pz: -17, yaw: -12, pitch: 16, bend: 40, faceTurn: 4, faceUp: 24, faceTilt: -8, ...knee(30, -14) }, [27, 6, 9], [-8, -27, 5], -10, 30), ...blade(-118, 14) };
const FLOURISH: P = { ...arms({ px: 2, pz: 1.5, yaw: -8, twist: 14, pitch: -6, bend: -15, faceTurn: 4, faceUp: 12, faceTilt: -6, ...knee(24, -8) }, [8, 24, 10], [4, -10, 28], -40, 30), ...blade(20, 74) };
const DANCE: PaMove = {
  name: 'dance', fps: 30, n: 46, long: 1.5, strike: TS, x: (t) => ({ warn: smooth(0.32, 0.45, t) * (t < 0.88 ? 1 : 0) }),
  pose: through([
    [0, {}], [0.22, { ...arms({ px: -4, pz: -4, yaw: -10, bend: 8, pitch: 4, faceUp: 10 }, [22, 18, 12], [6, -24, 8], -30, 24), ...blade(-70, 36) }],
    [0.45, BOWED], [0.6, shake(BOWED, 1, 0.3)], [f30(23), { ...BOWED, pz: -18.5, bend: 43 }], [TS[0], { ...BOWED, pitch: 2, bend: 52, pz: -13 }], [TS[1], FLOURISH], [TS[1] + 0.14, { ...FLOURISH, bend: -18, wAz: 70, wEl: 70 }],
    [1.2, { ...arms({ px: 2, pz: 0, yaw: -8, bend: -6, faceUp: 5 }, [12, 20, 0], [8, -18, 10], -40, 10), ...blade(-20, 50) }], [1.5, {}],
  ], TS, feetOf({ R: { start: R0, moves: [{ t0: 0.08, t1: 0.3, to: plant([-26, -9], -30, 40), lift: 4 }, { t0: TS[0], t1: 1.02, to: plant([-20, -9], -26, 46), lift: 3 }, { t0: 1.08, t1: 1.34, to: R0, lift: 5 }] } })),
};
const WZ = { long: 1.6, pace: 4 * TILE3, turns: 2, steps: 8 };
const WALTZ: PaMove = {
  name: 'waltz', fps: 30, n: 49, long: WZ.long, go: () => WZ.pace,
  x: (t) => ({ lady: smooth(0.2, 0.42, t) * (1 - smooth(0.62, 0.8, t)) + smooth(0.95, 1.12, t) * (1 - smooth(1.28, 1.45, t)) }),
  pose: (() => {
    const T = WZ.long, ground = WZ.pace, spin = (t: number): number => 360 * WZ.turns * smooth(0, T, t), stepT = T / (WZ.steps + 1), DN = 0.12;
    const footAt = (side: 'L' | 'R', t: number): P => {
      const own = side === 'L' ? L0 : R0, lands: number[] = [];
      for (let i = side === 'L' ? 0 : 1; i < WZ.steps; i += 2) lands.push(stepT * (i + 1));
      const at = (tl: number): Plant => { const a = spin(tl) * D, [x, y] = own.at; return { at: [x * Math.cos(a) - y * Math.sin(a) + ground * DN * 0.5, x * Math.sin(a) + y * Math.cos(a)], turn: own.turn + spin(tl), pitch: 34, on: 'toe' }; };
      const carried = (p: Plant, tl: number, now: number): Plant => ({ ...p, at: [p.at[0] - ground * (now - tl), p.at[1]] });
      const ev = [{ t: 0, p: own }, ...lands.map((tl) => ({ t: tl, p: at(tl) }))], tEnd = T - 0.02;
      ev.push({ t: tEnd, p: { ...own, turn: own.turn + 360 * WZ.turns, at: [own.at[0] + ground * (T - tEnd), own.at[1]] } });
      let i = 0;
      while (i < ev.length - 1 && t >= ev[i + 1].t) i++;
      const e = ev[i], nx = ev[i + 1], up = nx ? Math.min(e.t + DN, nx.t - 0.06) : Infinity;
      if (!nx || t <= up) return footOn(B, side, carried(e.p, e.t, t));
      const fr = carried(e.p, e.t, up), u = clamp((t - up) / (nx.t - up)), g = u * u * (3 - 2 * u);
      return footOn(B, side, { at: [fr.at[0] + (nx.p.at[0] - fr.at[0]) * g, fr.at[1] + (nx.p.at[1] - fr.at[1]) * g], turn: fr.turn + (nx.p.turn - fr.turn) * g, pitch: 34, on: 'toe' }, 7 * Math.sin(Math.PI * u));
    };
    return (t) => {
      const sp = spin(t), k = Math.sin(Math.PI * clamp(t / T)) ** 0.6, rise = Math.sin((t / stepT) * Math.PI) ** 2;
      const near = (a: number, b: number): number => a + (b - a) * k;
      return { ...R, yaw: R.yaw + sp, px: near(R.px, -2), pz: R.pz + (-3 + 4 * rise) * k, bend: near(R.bend, -10), pitch: 3 * k, side: near(R.side, 5), faceTurn: R.faceTurn + sp + 14 * k, faceUp: near(R.faceUp, 8), faceTilt: near(R.faceTilt, -14),
        lhx: near(R.lhx, 17), lhy: near(R.lhy, -4), lhz: near(R.lhz, -4), le: near(R.le, -60), rhx: near(R.rhx, 13), rhy: near(R.rhy, -20), rhz: near(R.rhz, 9), re: near(R.re, 0), wAz: R.wAz + sp + 10 * k, wEl: near(R.wEl, 66), ...footAt('L', t), ...footAt('R', t) } as P;
    };
  })(),
};

// --- MASKS: a fan of gold faces held high behind his shoulder; thrown across him with his whole back; and on round to face you -----------------------
const COIL_B: P = { px: -15, pz: -13, yaw: 62, twist: 34, pitch: -8, bend: -12, side: -8, faceTurn: -2, faceUp: 4, faceTilt: -8, ...knee(66, -4) };
const COIL: P = { ...arms(COIL_B, [-5, 22, 20], [22, -12, 9], -40, 40), ...blade(-4, 20) };
const FLUNG_B: P = { px: 24, pz: -15, yaw: -26, twist: -42, pitch: 18, bend: 14, side: 4, faceTurn: 4, faceUp: 6, faceTilt: 2, ...knee(24, -20) };
const FLUNG: P = { ...arms(FLUNG_B, [29, -8, 3], [-6, -26, 4], -20, 20), ...blade(-120, 12) };
const FLUNG2: P = { ...arms({ ...FLUNG_B, yaw: -44, twist: -58, bend: 21, px: 27, pz: -17 }, [-6, -29, 3], [-14, -22, 6], -20, 20), ...blade(-140, 14) };
const MASKS: PaMove = {
  name: 'masks', fps: 30, n: 57, long: 1.85, strike: TS,
  x: (t) => ({ fan: t > 0.16 && t < TS[1] - 1e-6 ? smooth(0.16, 0.42, t) : 0, warn: smooth(0.32, 0.45, t) * (t < 0.88 ? 1 : 0) }),
  pose: (() => {
    const spun: [number, P][] = [];
    for (let i = 1; i <= 7; i++) {
      const k = i / 8, g = k * k * (3 - 2 * k), yaw = -44 + (R.yaw - 360 + 44) * g, twist = -52 + (R.twist + 52) * g, c = (yaw + twist) * D;
      const w = (v: V3): V3 => [v[0] * Math.cos(c) - v[1] * Math.sin(c), v[0] * Math.sin(c) + v[1] * Math.cos(c), v[2]];
      spun.push([1.2 + 0.56 * k, { ...arms({ ...FLUNG_B, yaw, twist, px: 27 - 25 * g, pz: -15 + 16 * Math.sin(Math.PI * Math.min(1, k * 0.9)) * 1.0 + 0 * g - 0.6 * g, pitch: 15 * (1 - g), bend: 18 * (1 - g) - 8 * g, faceTurn: Math.max(yaw + twist, -360) * (k > 0.25 ? 1 : k * 4) + (k > 0.7 ? 4 : 0), faceUp: 5 }, w([10, 20, 4]), w([6, -24, -4]), -36, 16), ...blade(yaw + twist - 40, 22) }]);
    }
    return through([
      [0, {}], [0.18, { ...arms({ pz: -5, yaw: 8, twist: 12, bend: 10, pitch: 3, faceTurn: -4, ...knee(24, -12) }, [10, -10, -6], [16, -18, -6], 10, 10), ...blade(-20, 20) }], [0.45, COIL], [0.6, shake(COIL, 1, 0.35)], [f30(23), { ...COIL, bend: -15, px: -17 }],
      [TS[0], { ...COIL, yaw: 24, twist: 64, px: -11 }], [TS[1], FLUNG], [1.02, FLUNG2], [1.2, { ...FLUNG2, pz: -13 }], ...spun, [1.85, { yaw: R.yaw - 360, faceTurn: R.faceTurn - 360, wAz: R.wAz - 360 }],
    ], TS, feetOf({
      R: { start: R0, moves: [{ t0: 0.12, t1: 0.36, to: { ...R0, turn: R0.turn + 30 } }, { t0: TS[0], t1: TS[1], to: plant([42, -8], R0.turn - 26, 6), lift: 5 }, { t0: 1.22, t1: 1.74, to: { ...R0, turn: R0.turn - 360, pitch: 44 }, lift: 9 }, { t0: 1.75, t1: 1.84, to: { ...R0, turn: R0.turn - 360 } }] },
      L: { start: L0, moves: [{ t0: 0.1, t1: 0.32, to: plant([-21, 14], L0.turn + 34, 22), lift: 6 }, { t0: TS[0], t1: 1.05, to: plant([-12, 13], L0.turn - 10, 50), lift: 2 }, { t0: 1.2, t1: 1.78, to: { ...L0, turn: L0.turn - 360 }, lift: 12, about: [R0.at[0], R0.at[1]] }] },
    }));
  })(),
};

// --- MIDNIGHT: drawn back and down under the raised blade; then flung open: up on his toes, his arms wide, his face to the clock; it strikes --------------
const NS: [number, number] = [f30(27), f30(29)];
const DRAWN_: P = { ...arms({ px: -13, pz: -21, yaw: 14, twist: 20, pitch: -6, bend: -17, side: 6, faceTurn: 4, faceUp: 30, faceTilt: -8, ...knee(34, -8) }, [17, -9, 6], [-12, -8, 17], -40, 60), ...blade(176, 8) };
const HIGH_: P = { ...arms({ px: 9, pz: 4.5, yaw: -4, twist: 4, pitch: 0, bend: -9, side: 0, faceTurn: 2, faceUp: 40, faceTilt: 0, ...knee(14, -6) }, [12, 18, 23], [15, -10, 26], -20, 10), ...blade(-14, 74) };
const OPEN: P = { ...arms({ px: 4, pz: 4.2, yaw: -4, twist: -4, pitch: 0, bend: -20, side: 0, faceTurn: 2, faceUp: 46, faceTilt: 0, ...knee(14, -6) }, [-3, 28, 14], [-1, -25, 19], -20, 10), ...blade(-88, 40) };
const MIDNIGHT: PaMove = {
  name: 'midnight', fps: 30, n: 79, long: 2.6, strike: NS,
  x: (t) => ({ warn: smooth(0.36, 0.5, t) * (t < 0.98 ? 1 : 0), fog: 1 + 1.5 * smooth(0.95, 1.0, t) * (1 - smooth(1.5, 2.1, t)), flex: t > 2.24 && t < 2.56 ? 0.55 * Math.sin(Math.PI * clamp((t - 2.24) / 0.32)) : 0 }),
  pose: through([
    [0, {}], [0.24, { ...arms({ pz: -4, bend: -4, faceUp: 14, yaw: 0 }, [16, 4, 4], [10, -10, 14], -40, 20), ...blade(0, 86) }], [0.5, DRAWN_], [0.64, shake(DRAWN_, 1, 0.3)], [0.77, shake({ ...DRAWN_, pz: -22.5, bend: -19 }, 2, 0.3)], [f30(26), { ...DRAWN_, pz: -23.5, bend: -20 }],
    [NS[0], { ...DRAWN_, pitch: 4, pz: -21, bend: -26 }], [NS[1], HIGH_], [1.15, OPEN], [1.3, { ...OPEN, pz: 3.6, bend: -21 }],
    [1.65, { ...OPEN, yaw: R.yaw + 180, faceTurn: 190, wAz: 100, wEl: 50, faceUp: 26, ...arms({ yaw: R.yaw + 180, twist: -4, bend: -14, pitch: 0 }, [-2, -27, 13], [-6, 18, 24], -20, 10) }],
    [2.0, { ...OPEN, yaw: R.yaw + 360, faceTurn: 364, wAz: 330, wEl: 60, faceUp: 14, ...arms({ yaw: R.yaw + 360, twist: 2, bend: -10, pitch: 0 }, [6, 25, 9], [8, -20, 20], -20, 10) }],
    [2.24, { ...arms({ yaw: R.yaw + 360, pz: -4, bend: 2, pitch: 4, faceTurn: 364, faceUp: 4 }, [12, 16, 0], [19, -23, 12], -40, 20), ...blade(338, -56) }], [2.4, { ...arms({ yaw: R.yaw + 360, pz: -5, bend: 2, pitch: 5, faceTurn: 364, faceUp: 4 }, [14, 10, -2], [19, -23, 9], -50, 20), ...blade(338, -58) }],
    [2.6, { yaw: R.yaw + 360, faceTurn: R.faceTurn + 360, wAz: R.wAz + 360 }],
  ], NS, feetOf({
    R: { start: R0, moves: [{ t0: 0.1, t1: 0.4, to: { ...R0, pitch: 26 } }, { t0: NS[0], t1: 1.0, to: { ...R0, pitch: 52 } }, { t0: 1.3, t1: 2.0, to: { ...R0, turn: R0.turn + 360, pitch: 50 } }, { t0: 2.1, t1: 2.3, to: { ...R0, turn: R0.turn + 360 } }] },
    L: { start: L0, moves: [{ t0: 0.1, t1: 0.34, to: plant([-13, 11], L0.turn + 20, 24), lift: 4 }, { t0: NS[0], t1: 1.02, to: plant([-1, 7], L0.turn, 52), lift: 4 }, { t0: 1.3, t1: 2.0, to: { ...plant([-1, 8], L0.turn), turn: L0.turn + 360, pitch: 36 }, lift: 11, about: [R0.at[0], R0.at[1]] }, { t0: 2.2, t1: 2.45, to: { ...L0, turn: L0.turn + 360 }, lift: 4 }] },
  })),
};

// --- HIS DEATH: the mask cracks from the smile upward; he holds it with both hands; it falls; no face. The coat stands, dances one more turn alone, and
// lies down empty -------------------------------------------------------------------------------------------------------------------------------------
export const DIES = { crack: [0.12, 0.78] as const, drop: 0.3, off: 0.96, gone: [1.0, 1.5] as const, turn: [1.55, 2.5] as const, lie: [2.45, 3.15] as const };
const HOLD_B: P = { px: -4, pz: -5, pitch: 2, bend: 9, faceUp: -2, faceTurn: 4, faceTilt: 6, yaw: -4, twist: 2, ...knee(24, -14) };
const HOLD: P = { ...arms(HOLD_B, [15.5, -6.5, 9], [15.5, 7, 7], -30, -30), ...blade(-50, -40) };
const DIE: PaMove = {
  name: 'die', fps: 20, n: 73, long: 3.6,
  x: (t) => ({ crack: smooth(DIES.crack[0], DIES.crack[1], t), off: t >= DIES.off ? t - DIES.off : null, drop: t >= DIES.drop ? t - DIES.drop : null, gone: smooth(DIES.gone[0], DIES.gone[1], t), lie: smooth(DIES.lie[0], DIES.lie[1], t), fog: t < DIES.off ? 1 + 3 * t : 6 * (1 - smooth(1.2, 2.0, t)) }),
  pose: through([
    [0, {}], [0.09, { ...arms({ px: -9, pz: -3, pitch: -14, bend: -15, faceUp: 24, faceTilt: 10, yaw: 6, twist: 12 }, [-4, 25, 8], [6, -25, 4], -30, 20), ...blade(-60, 20) }],
    [0.36, HOLD], [0.52, shake(HOLD, 1, 0.7)], [0.66, shake({ ...HOLD, bend: 14, faceTilt: -6 }, 2, 0.7)], [0.82, shake({ ...HOLD, bend: 16, faceTilt: 4 }, 1, 0.7)],
    [1.0, { ...arms({ px: -4, pz: -3, bend: 0, pitch: 0, faceUp: 10 }, [15, 16, -8], [15, -16, -8], -30, 10), ...blade(-60, -40) }],
    [1.3, { ...arms({ px: -2, pz: 0, bend: -3, pitch: 0, faceUp: 4 }, [7, 13, -24], [7, -13, -24], -20, 10), ...blade(-60, -40) }],
    [1.55, { ...arms({ px: 0, pz: 2, bend: -4, yaw: -20 }, [14, 6, -14], [6, -20, -12], -50, 10), ...blade(-60, -40) }],
    [2.0, { ...arms({ px: 0, pz: 7, bend: -6, yaw: 172, faceTurn: 172, side: 5 }, [-17, 4, -6], [-8, 22, 3], -50, 10), ...blade(120, -40) }],
    [2.5, { ...arms({ px: 0, pz: 3, bend: -2, yaw: 350, faceTurn: 350 }, [13, 14, -14], [8, -20, -12], -40, 10), ...blade(300, -40) }],
    [3.15, { ...arms({ px: 0, pz: 0, bend: 0, yaw: 364, faceTurn: 364, twist: 0 }, [4, 24, -16], [4, -26, -6], -20, 10), ...blade(300, -40) }], [3.6, { ...arms({ px: 0, pz: 0, bend: 0, yaw: 364, faceTurn: 364, twist: 0 }, [4, 24, -16], [4, -26, -6], -20, 10), ...blade(300, -40) }],
  ], undefined, feetOf({ L: { start: L0, moves: [{ t0: 0.04, t1: 0.2, to: plantBy(L0, -11, 2, 6), lift: 4 }] }, R: { start: R0, moves: [{ t0: 0.24, t1: 0.42, to: plantBy(R0, -10, -1, 0), lift: 4 }] } })),
};

export const PA_LISTS = ['idle', 'walk', 'attack', 'die', 'reel', 'setOff', 'halt', 'dart', 'dance', 'waltz', 'masks', 'midnight'] as const;
export const PA_MOVES: Record<string, PaMove> = {
  idle: STAND, walk: { name: 'walk', fps: 30, n: 12, long: WT, loop: true, pose: walkPose, go: () => PACE }, attack: THRUST, die: DIE, reel: REEL, setOff: SETOFF, halt: HALT, dart: DART, dance: DANCE, waltz: WALTZ, masks: MASKS, midnight: MIDNIGHT,
};
export const bonesAt = (m: PaMove, t: number): Skeleton => {
  const u = m.loop ? ((t % m.long) + m.long) % m.long : Math.max(0, Math.min(m.long, t));
  return solve(B, { ...R, ...(t < 0 && m.before ? m.before(t) : m.pose(u)) } as Posed);
};
export const extraAt = (m: PaMove, t: number): Extra => ({ ...LIVE, ...(m.x?.(m.loop ? ((t % m.long) + m.long) % m.long : Math.max(0, Math.min(m.long, t))) ?? {}) });

// --- HIS COAT AND HIS PLUME ------------------------------------------------------------------------------------------------------------------------------
export const PANELS = 4, COLS = 5, ROWS = 8;
/** Its length from the waist, how far round each panel is held at the waist, how wide it is at the hem (its own lengths). */
const LONG = 33, HELD = 84, HEM = 46;
/** How wide a panel is cut at row `i`. */
export const panelWide = (i: number): number => { const w0 = HELD * D * 8.2, k = i / (ROWS - 1); return w0 + (HEM - w0) * k ** 0.9; };
/** The net as it hangs: [panel][row][column], row 0 at the waist; the plume's points. `slack`: how gathered each row is (0 drawn flat to 1). */
export interface Cloth { g: V3[][][]; plume: V3[] }
export const HATROOT = (s: Skeleton): { at: V3; way: V3 } => {
  const [f, l, u] = s.face, r = B.headR;
  return { at: add(s.head, add(mul(f, -r[0] * 0.75), add(mul(l, r[1] * 1.0), mul(u, r[2] * 1.6)))), way: norm(add(mul(f, -0.42), add(mul(l, 0.5), mul(u, 1.3)))) };
};
const waistRing = (s: Skeleton): { c: V3; f: V3; l: V3; u: V3; rx: number; ry: number } => ({ c: add(s.pelvis, mul(s.hips[2], 3.2)), f: s.hips[0], l: s.hips[1], u: s.hips[2], rx: B.waistDeep + 2.6, ry: B.waistHalf + 2.6 });
const PL = 13, PLINK = 4.4;
const KEPT = new Map<PaMove, Cloth[]>();
export function clothOf(m: PaMove): Cloth[] {
  const have = KEPT.get(m);
  if (have) return have;
  const dt = 1 / 120, lead = m.loop ? m.long * Math.max(4, Math.ceil(1.6 / m.long)) : 1.2, out: Cloth[] = [];
  const colAng = (p: number, j: number): number => (45 + p * 90 + (j / (COLS - 1) - 0.5) * HELD) * D;
  let X = 0;
  const pos: V3[][][] = [], vel: V3[][][] = [];
  const link = LONG / (ROWS - 1);
  const wide = (i: number): number => panelWide(i) / (COLS - 1);
  const s0 = bonesAt(m, m.loop || m.before ? -lead : 0);
  const tops = (s: Skeleton, p: number, j: number): V3 => { const w = waistRing(s), a = colAng(p, j); return add(w.c, add(mul(w.f, Math.cos(a) * w.rx), mul(w.l, Math.sin(a) * w.ry))); };
  for (let p = 0; p < PANELS; p++) {
    pos.push([]); vel.push([]);
    for (let i = 0; i < ROWS; i++) {
      pos[p].push(Array.from({ length: COLS }, (_, j) => { const t = tops(s0, p, j), w = waistRing(s0), o = norm(sub(t, w.c)); return add(t, add(mul(o, i * link * 0.22), [0, 0, -i * link * 0.97])); }));
      vel[p].push(Array.from({ length: COLS }, () => [0, 0, 0] as V3));
    }
  }
  const h0 = HATROOT(s0);
  let pp: V3[] = Array.from({ length: PL }, (_, i) => add(h0.at, mul(h0.way, i * PLINK))), pv: V3[] = pp.map(() => [0, 0, 0]);
  let next = 0, yaw0 = 0, om = 0, first = true;
  const yawAt = (u: number): number => ((u < 0 && m.before ? m.before(u) : m.pose(m.loop ? ((u % m.long) + m.long) % m.long : Math.max(0, Math.min(m.long, u)))).yaw as number ?? R.yaw) * D;
  const steps = Math.round((lead + m.long) / dt) + 4;
  for (let n = 0; n <= steps && out.length < m.n; n++) {
    const t = -lead + n * dt, s = m.loop || m.before || t >= 0 ? bonesAt(m, t) : s0;
    X += (m.go ? m.go(m.loop ? t : Math.max(0, t)) * (t >= 0 || m.loop ? 1 : t > -0.5 && m.name !== 'setOff' ? 1 : 0) : 0) * dt;
    const W = (p: V3): V3 => [p[0] + X, p[1], p[2]];
    const w = waistRing(s), legs: [V3, V3, number][] = [[s.hipL, s.kneeL, 4.6], [s.kneeL, s.ankleL, 3.9], [s.hipR, s.kneeR, 4.6], [s.kneeR, s.ankleR, 3.9], [s.ankleL, s.toeL, 2.6], [s.ankleR, s.toeR, 2.6]].map(([a, b, r]) => [W(a as V3), W(b as V3), r as number]);
    const gone = extraAt(m, t).gone > 0.6;
    // (how fast he turns, and the cloth thrown out by it harder than life: a wheel; it takes a moment to fly and a moment to fall)
    const y1 = yawAt(t);
    if (!first && Math.abs(y1 - yaw0) < 1) om += ((y1 - yaw0) / dt - om) * 0.08;
    first = false; yaw0 = y1;
    const cw = W(w.c), fling = Math.min(260, om * om * 1.9);
    for (let p = 0; p < PANELS; p++) {
      const g = pos[p], v = vel[p], old = g.map((r) => r.map((q) => q));
      for (let i = 1; i < ROWS; i++) for (let j = 0; j < COLS; j++) {
        const q = v[i][j], sp = len(q), drag = 1.6 + sp * 0.004;
        v[i][j] = [q[0] * (1 - drag * dt), q[1] * (1 - drag * dt), q[2] * (1 - (drag + (q[2] < 0 ? 2.5 : 0)) * dt) - 520 * dt];
        { const dx = g[i][j][0] - cw[0], dy = g[i][j][1] - cw[1], up = clamp((cw[2] - 2 - g[i][j][2]) / 16); v[i][j] = add(v[i][j], [dx * fling * dt, dy * fling * dt, Math.min(om * om, 120) * 5.2 * up * dt]); }
        g[i][j] = add(g[i][j], mul(v[i][j], dt));
      }
      for (let j = 0; j < COLS; j++) g[0][j] = W(tops(s, p, j));
      for (let it = 0; it < 5; it++) {
        for (let j = 0; j < COLS; j++) for (let i = 1; i < ROWS; i++) {
          const a = g[i - 1][j], b = g[i][j], d = sub(b, a), L = len(d) || 1, want = L > link ? link : L < link * 0.82 ? link * 0.82 : L;
          if (want === L) continue;
          const e = mul(d, (want - L) / L);
          if (i === 1) g[i][j] = add(b, e); else { g[i - 1][j] = sub(a, mul(e, 0.35)); g[i][j] = add(b, mul(e, 0.65)); }
        }
        for (let i = 1; i < ROWS; i++) {
          const mx = wide(i);
          for (let j = 1; j < COLS; j++) {
            const d = sub(g[i][j], g[i][j - 1]), L = len(d) || 1, want = L > mx ? mx : L < mx * 0.3 ? mx * 0.3 : L;
            if (want !== L) { const e = mul(d, (0.5 * (want - L)) / L); g[i][j] = add(g[i][j], e); g[i][j - 1] = sub(g[i][j - 1], e); }
          }
          for (let j = 0; j < COLS; j++) {
            // (its cut: each strip would hang at its own place round him, standing a little off)
            if (it === 0) {
              const a = colAng(p, j), o = add(mul(w.f, Math.cos(a)), mul(w.l, Math.sin(a))), k = i / (ROWS - 1);
              const home = add(W(w.c), add(add(mul(w.f, Math.cos(a) * w.rx), mul(w.l, Math.sin(a) * w.ry)), add(mul(norm([o[0], o[1], 0]), LONG * k * 0.2), [0, 0, -LONG * k * 0.96])));
              g[i][j] = lerp3(g[i][j], home, 0.012 - 0.006 * k);
            }
            let q = g[i][j];
            if (!gone) for (const [a, b, r] of legs) {
              const ab = sub(b, a), u = clamp(dot(sub(q, a), ab) / (dot(ab, ab) || 1)), c = add(a, mul(ab, u)), d = sub(q, c), L = len(d);
              // (always out to his side of the leg: the way the strip hangs)
              if (L < r) { const an = colAng(p, j), o = add(mul(w.f, Math.cos(an)), mul(w.l, Math.sin(an))), way = norm(add(mul(d, 1 / (L || 1)), mul(o, 0.8))); q = add(c, mul(way, r)); }
            }
            if (q[2] < 1.2) q = [q[0], q[1], 1.2];
            g[i][j] = q;
          }
        }
      }
      for (let i = 1; i < ROWS; i++) for (let j = 0; j < COLS; j++) { let q = mul(sub(g[i][j], old[i][j]), 1 / dt); const L = len(q); if (L > 900) q = mul(q, 900 / L); if (q[2] > 170) q = [q[0], q[1], 170]; v[i][j] = q; }
    }
    // (the plume: springy, it keeps its curl back off his head and is late for everything)
    const hr = HATROOT(s), rt = W(hr.at), oldp = pp;
    pv = pv.map((v) => [v[0] * (1 - 4.2 * dt), v[1] * (1 - 4.2 * dt), v[2] * (1 - 4.2 * dt) - 210 * dt]);
    pp = pp.map((p, i) => add(p, mul(pv[i], dt)));
    pp[0] = rt;
    const bk = mul(s.face[0], -1);
    let way = hr.way;
    for (let it = 0; it < 3; it++) { way = hr.way; for (let i = 1; i < PL; i++) {
      way = norm(add(way, add(add(mul(bk, 0.13), mul(s.face[1], 0.06)), [0, 0, -0.05 - 0.02 * i])));
      const home = add(pp[i - 1], mul(way, PLINK));
      let q = lerp3(pp[i], home, 0.1 - 0.006 * i);
      const d = sub(q, pp[i - 1]);
      q = add(pp[i - 1], mul(d, PLINK / (len(d) || 1)));
      // (never through his head or back)
      const hd = W(s.head), e = sub(q, hd), L = len(e);
      if (L < 8) q = add(hd, mul(e, 8 / (L || 1)));
      pp[i] = q;
    } }
    pv = pp.map((p, i) => { const q = mul(sub(p, oldp[i]), 1 / dt), L = len(q); return L > 700 ? mul(q, 700 / L) : q; });
    if (t >= next / m.fps - 1e-9 && t >= -1e-9) {
      const bck = (p: V3): V3 => [p[0] - X, p[1], p[2]];
      out.push({ g: pos.map((g) => g.map((r) => r.map(bck))), plume: pp.map(bck) });
      next++;
    }
  }
  while (out.length < m.n) out.push(out[out.length - 1]);
  KEPT.set(m, out);
  return out;
}

/** THE GREY THAT RUNS OUT OF HIM: puffs, each where it has got to: its place, how great, how old (0 to 1). */
export interface Puff { p: V3; q: V3; r: number; age: number; k: number }
const rnd = (i: number, j: number): number => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
export function fogOf(m: PaMove, t: number): Puff[] {
  const out: Puff[] = [], every = 1 / 30, live = 0.5;
  // (a loop's puffs come round with it)
  const n1 = Math.floor(t / every + 1e-6), per = m.loop ? Math.round(m.long / every) : 0;
  for (let i = Math.ceil((t - 1.05) / every); i <= n1; i++) {
    const tb = i * every, id = per ? ((i % per) + per) % per : i;
    if (!m.loop && tb < -0.6) continue;
    const x = extraAt(m, tb), much = x.fog;
    let s: Skeleton | null = null;
    for (let q = 0; q < 6; q++) {
      if (rnd(id * 7 + q, 1) > much * 0.42 - q * 0.34 + (much > 3 ? 0.5 : 0)) continue;
      const span = live * (0.7 + 0.6 * rnd(id, 2 + q)) * (much > 3 ? 1.6 : 1), age = (t - tb) / span;
      if (age < 0 || age >= 1) continue;
      s ??= bonesAt(m, tb);
      const a = rnd(id, 3 + q) * TAU, open = x.off !== null;
      const from = open ? add(s.neck, [Math.cos(a) * 2.5, Math.sin(a) * 2.5, 3]) : add(s.head, add(mul(s.face[2], -B.headR[2] * 0.95), add(mul(s.face[1], Math.cos(a) * 3.2), mul(s.face[0], 1.2 - 2.5 * rnd(id, 9)))));
      // (what he goes through leaves it behind him, drawn out; the air takes it along a little)
      const go = m.go ? m.go(m.loop ? 0 : tb) * 0.42 : 0, up = open ? 60 : 19, side = open ? 16 : 6;
      const at = (u: number): V3 => [from[0] - go * u + Math.cos(a) * side * u, from[1] + Math.sin(a) * side * u + 1.5 * Math.sin(u * 7 + a), from[2] + up * u - (open ? 0 : 3 * Math.sin((Math.PI * u) / span))];
      out.push({ p: at(t - tb), q: at(Math.max(0, t - tb - 0.07)), r: (open ? 3.4 : 2.0) + (open ? 7 : 2.8) * age * (0.7 + 0.6 * rnd(id, 5)), age, k: id * 7 + q });
    }
  }
  return out;
}
export interface PaFrame { m: PaMove; i: number; t: number; s: Skeleton; x: Extra; cloth: Cloth; fog: Puff[] }
export function frameOf(m: PaMove, i: number): PaFrame {
  const t = i / m.fps;
  return { m, i, t, s: bonesAt(m, t), x: extraAt(m, t), cloth: clothOf(m)[i], fog: fogOf(m, t) };
}
void cross;
