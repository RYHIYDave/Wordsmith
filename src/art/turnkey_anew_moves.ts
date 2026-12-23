// HOW THE TURNKEY PAINTED ANEW MOVES (art/turnkey_anew.ts paints him): his six lists, each as long and each blow on the very moment as today's
// (art/cell_row_figs.ts 2: TURNKEY_COSH, TK_UNHOOK, TK_WHIRL, TK_HOLD, TK_THROW, TK_DIE; godot/scripts/turnkey.gd), the whole of him thrown into it.
// Poses at moments (`Beat`), each reached by its own ease, as the Physician's (art/physician_anew_moves.ts): what is held is held, trembling; a blow is
// two frames; what follows is long. PLODDING AND BRITTLE: slow to begin, a jolt when a foot comes down; and the keys arrive after him.
// WHAT HIS BODY DOES NOW THAT IT DID NOT, an attack a line (today's: cell_row_figs.ts tkCosh, tkIrons):
//   THE COSH. Today: both feet planted, the club tipped back over his shoulder, a short bow. Now: he goes back on to his right leg with the left lifted
//   before him, his back bent the other way, the arm straight out behind; he stamps, the hips and the back go, the cosh comes last, and he lands in a
//   lunge as long as he is, his back leg straight out; his own keys crash down over his head after it.
//   THE IRONS. Today: he stands and circles one hand over his head, then steps. Now: he takes them off his shoulder, turns once round on his heels under
//   them, the cosh arm out against their weight, the cloak flying; coils back to his left, and throws himself after them on to his right leg, the left
//   kicked up behind; then he reaches into the cloak for the next pair.
// HIS CLOAK (`cloaksOf`): thirteen strings of links hung from an iron yoke on his shoulders, stepped 240 times a second against his own bones; a key to
// each link. Nothing in it is drawn by hand: what flings it is the way he moves.
import { TA_BODY, TA_K, at3, clamp, mixn, sm, sq, turn } from './turnkey_anew';
import type { Cloak, Extra, KeyAt, TaFrame } from './turnkey_anew';
import { TK_DIE, TK_HOLD, TK_THROW, TK_UNHOOK, TK_WHIRL, TURNKEY_COSH, TURNKEY_PACE } from './cell_row_figs';
import { hash } from './kit';
import { TILE3 } from './new_mobs3';
import { add, cross, dot, elbowFor, heading, len, lerp3, mul, norm, orient, solve, standing, sub } from './skeleton';
import type { Posed, Rot, Skeleton, V3 } from './skeleton';

const D = Math.PI / 180, B = TA_BODY;
export const ramp = (t: number, a: number, b: number): number => sm((t - a) / (b - a));

/** What a beat can say: the body, the feet and the hands as the bones have them (a hand from its own shoulder, on his own axes); `lo`, `lu`, `lb` (and
 * `r`): where that elbow points: out, up, back. `nx`, `ny`, `nz`: his head from the root of his neck; `ft`, `fu`, `fr`: his face to his left, up, tipped to
 * his right. `ca`, `ce`: the cosh's way. `spin`: all of him turned on the floor. */
export interface Pose {
  px: number; py: number; pz: number; yaw: number; pitch: number; roll: number; twist: number; bend: number; side: number; hunch: number; shrug: number;
  nx: number; ny: number; nz: number; ft: number; fu: number; fr: number;
  lhx: number; lhy: number; lhz: number; lo: number; lu: number; lb: number; rhx: number; rhy: number; rhz: number; ro: number; ru: number; rb: number;
  lfx: number; lfy: number; lfz: number; lfp: number; lft: number; rfx: number; rfy: number; rfz: number; rfp: number; rft: number; lk: number; rk: number;
  ca: number; ce: number; spin: number; jaw: number; eyes: number; lift: number; over: number;
}
type Key = keyof Pose;
type Ease = 'io' | 'lin' | 'out' | 'in' | 'jerk';
export type Beat = readonly [number, Partial<Pose>, Ease?];
const EASE: Record<Ease, (u: number) => number> = { io: (u) => u * u * (3 - 2 * u), lin: (u) => u, out: (u) => 1 - (1 - u) ** 2.4, in: (u) => u ** 2.2, jerk: (u) => 1 - (1 - u) ** 5 };

/** HOW HE STANDS: tall and stooped, the weight of the keys on his back, his face thrust out from under them; the cosh up in his fist beside his face,
 * his left hand up at the vault's key on his breast. */
export const REST: Pose = {
  px: -3, py: 0, pz: -2.2, yaw: -4, pitch: 9, roll: 0, twist: 4, bend: 16, side: 0, hunch: 22, shrug: 0.3,
  nx: 9, ny: 0, nz: 9.5, ft: -4, fu: 12, fr: 3,
  lhx: 12, lhy: -6, lhz: -9, lo: 1, lu: -0.6, lb: 0.2, rhx: 9, rhy: -16, rhz: -13, ro: 0.9, ru: -0.7, rb: 0.4,
  lfx: 5, lfy: 2, lfz: 0, lfp: 0, lft: 14, rfx: -4, rfy: -2, rfz: 0, rfp: 0, rft: -18, lk: 8, rk: -10,
  ca: -96, ce: 22, spin: 0, jaw: 0.12, eyes: 1, lift: 0, over: 0,
};
const KEYS = Object.keys(REST) as Key[];

export function beats(long: number, list: readonly Beat[], more: Partial<Record<Key, (t: number) => number>> = {}, end: Partial<Pose> = {}): (t: number) => Pose {
  const all: Beat[] = [[0, REST], ...list, [long, { ...REST, ...end }]];
  const tr = KEYS.map((k) => {
    const pts: [number, number, Ease][] = [];
    let v = REST[k];
    for (const [t, p, e] of all) { if (p[k] !== undefined) v = p[k] as number; pts.push([t, v, e ?? 'io']); }
    return pts;
  });
  return (t) => {
    const out = {} as Record<Key, number>;
    KEYS.forEach((k, n) => {
      const pts = tr[n];
      let v = pts[pts.length - 1][1];
      if (t <= pts[0][0]) v = pts[0][1];
      else for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) {
        const [t0, v0] = pts[i - 1], [t1, v1, e] = pts[i];
        v = v0 + (v1 - v0) * EASE[e](clamp((t - t0) / Math.max(1e-9, t1 - t0)));
        break;
      }
      out[k] = v + (more[k]?.(t) ?? 0);
    });
    // (a foot that goes somewhere is lifted to go there)
    for (const S of ['l', 'r'] as const) {
      const X = tr[KEYS.indexOf(`${S}fx`)], Y = tr[KEYS.indexOf(`${S}fy`)];
      for (let i = 1; i < X.length; i++) if (t > X[i - 1][0] && t < X[i][0]) {
        const far = Math.hypot(X[i][1] - X[i - 1][1], Y[i][1] - Y[i - 1][1]);
        if (far > 2) out[`${S}fz`] += Math.min(1, far / 14) * 6 * Math.sin(EASE[X[i][2]]((t - X[i - 1][0]) / (X[i][0] - X[i - 1][0])) * Math.PI);
      }
    }
    return out as Pose;
  };
}
export const held = (a: number, b: number) => (t: number): number => ramp(t, a, a + 2 / 30) * (1 - ramp(t, b - 1 / 30, b));
export const shiver = (t: number, a: number, k: number): number => a * (Math.sin(t * 61 + k) * 0.6 + Math.sin(t * 43 + 2 * k) * 0.4);

export interface TaMove {
  long: number; fps: number; n: number; loop?: boolean;
  /** How fast he goes over the floor, his own lengths a second. */
  go?: number;
  pose: (t: number) => Pose;
  /** Where his irons are: on their hook; in his hand; gone. */
  irons?: (t: number) => 'hook' | 'hand' | 'gone';
}

// --- STANDING -----------------------------------------------------------------------------------------------------------------------------------
/** 2.4 s round. He takes the vault's key off his breast between his fingers, turns it over, and over, and lets it fall back; his head comes up, looks
 * down the row, one side and the other, and sinks. */
const IDLE = 2.4;
const idle: TaMove = {
  long: IDLE, fps: 15, n: 36, loop: true,
  pose: (t) => {
    const a = (t / IDLE) * Math.PI * 2, br = Math.sin(a), up = ramp(t, 0.12, 0.42) * (1 - ramp(t, 1.12, 1.3)), look = ramp(t, 1.3, 1.6) * (1 - ramp(t, 2.0, 2.4)), go = ramp(t, 1.55, 1.85);
    return {
      ...REST, pz: REST.pz + 0.5 * br, bend: REST.bend - 1.4 * br - 3 * look, hunch: REST.hunch - 4 * look, py: 0.8 * Math.sin(a), roll: -0.8 * Math.sin(a),
      lhx: REST.lhx + 3 * up, lhy: REST.lhy - 1 * up, lhz: REST.lhz + 7 * up, lift: ramp(t, 0.16, 0.34) * (1 - ramp(t, 1.14, 1.24)), over: 180 * ramp(t, 0.48, 0.66) + 180 * ramp(t, 0.84, 1.02),
      fu: REST.fu - 14 * up + 5 * look, ft: REST.ft + 8 * up + look * (26 - 50 * go), fr: REST.fr + 7 * up, eyes: 1 + 0.6 * look, jaw: REST.jaw + 0.16 * look,
      ce: REST.ce + 1.2 * Math.sin(a + 1),
    };
  },
};

// --- HIS WALK: he plods; every step comes down on a stiff leg and the whole bell of keys jolts ----------------------------------------------------------------
const PACE = (TURNKEY_PACE * TILE3) / TA_K, WALK = 8 / 11;
function plod(u0: number): { x: number; z: number; p: number } {
  const u = ((u0 % 1) + 1) % 1, ST = 0.58, far = PACE * WALK * ST;
  if (u < ST) { const p = u > ST - 0.12 ? 22 * ((u - ST + 0.12) / 0.12) : 0; return { x: far * (0.5 - u / ST), z: p * 0.1, p }; }
  const k = (u - ST) / (1 - ST);
  return { x: far * (-0.5 + sm(k)), z: Math.max(2.2 * (1 - k), 7 * Math.sin(Math.PI * Math.min(1, k * 1.04))), p: k < 0.6 ? 22 : 22 - 36 * sm((k - 0.6) / 0.4) * (1 - ramp(k, 0.9, 1)) };
}
const walk: TaMove = {
  long: WALK, fps: 22, n: 16, loop: true, go: PACE,
  pose: (t) => {
    const u = t / WALK, L = plod(u), R = plod(u + 0.5), a = u * Math.PI * 2;
    // (down hard as each foot lands, slowly up)
    const w = (u * 2) % 1, drop = -2.6 * Math.exp(-w * 5) + 1.0 * Math.sin(w * Math.PI);
    return {
      ...REST, px: 0, py: -2.0 * Math.cos(a - 1.7), pz: -2.4 + drop, roll: -3 * Math.cos(a - 1.7), side: 3 * Math.cos(a - 1.7), pitch: 12, bend: 17 - drop * 0.7, yaw: -2 - 6 * Math.cos(a), twist: 4 + 10 * Math.cos(a),
      lfx: L.x, lfz: L.z, lfp: L.p, rfx: R.x, rfz: R.z, rfp: R.p, lft: 10, rft: -12,
      nz: 9.5 - drop * 0.35, fu: 11 + drop * 0.8, ft: -2, jaw: 0.12 + 0.16 * Math.exp(-w * 5),
      lhx: 11 - 2 * Math.cos(a), lhy: -4, lhz: -11 + drop * 0.5, rhx: 8 + 4 * Math.cos(a), rhy: -16, rhz: -13 + drop * 0.6, ca: -94, ce: 22 - 8 * Math.cos(a) + drop * 2.5,
    };
  },
};

// --- THE COSH ------------------------------------------------------------------------------------------------------------------------------------------------
/** Hauled as far behind him as his arm goes: he stands back on his right leg, his back bent the other way, his left leg up before him, his left hand
 * out toward the hero; the cloak hangs clear of him behind. */
const WOUND: Partial<Pose> = {
  px: -13, pz: -3, py: -2, yaw: -26, pitch: -20, bend: -14, twist: -34, side: 6, hunch: -4, shrug: 0, nx: 7, ny: 2, nz: 9, ft: 6, fu: 18, fr: 6, jaw: 0.7, eyes: 2,
  rhx: -15, rhy: -7, rhz: 19, ro: 1, ru: 0.5, rb: 0.2, ca: 168, ce: 6, lhx: 24, lhy: 5, lhz: 4, lo: 1, lu: -0.2, lb: 0,
  lfx: 13, lfz: 15, lfp: -8, lfy: 1, rfx: -13, rfy: -3, rft: -40, lk: 4, rk: -20,
};
/** Down: one line from his back heel to the studs, his whole weight and all his keys on it. */
const STRUCK: Partial<Pose> = {
  px: 5, pz: -20, py: 0, yaw: 14, pitch: 38, bend: 30, twist: 30, side: -4, hunch: 16, shrug: 0.5, nx: 10, ny: -1, nz: 9, ft: 0, fu: 16, fr: 0, jaw: 1, eyes: 2,
  rhx: 17, rhy: 9, rhz: -16, ro: 0.6, ru: 0.8, rb: 0, ca: 2, ce: -32, lhx: -16, lhy: 13, lhz: 6, lo: 1, lu: 0.4, lb: 0.6,
  lfx: 24, lfz: 0, lfp: 0, lfy: 1, rfx: -33, rfz: 4, rfp: 34, rfy: -3, rft: -24, lk: 4, rk: -10,
};
const H = TURNKEY_COSH, hC = held(0.46, H - 0.07);
const attack: TaMove = {
  long: H + 0.62, fps: 30, n: 44,
  pose: beats(H + 0.62, [
    [0.14, { px: 1, pz: -7, pitch: 18, bend: 24, twist: 14, rhx: 13, rhy: -8, rhz: -19, ca: -30, ce: 40, jaw: 0.05, lhx: 13, lhy: 0, lhz: -12 }],
    [0.32, { ...WOUND, px: -7, pz: 0, rhx: -2, rhy: -16, rhz: 6, ca: -80, ce: 60, lfz: 6, bend: -4, pitch: -8, twist: -24 }, 'io'],
    [0.46, WOUND, 'out'], [H - 0.07, { ...WOUND, px: -16, bend: -19, twist: -40, rhx: -17, ce: -4, ca: 172, lfz: 18 }, 'lin'],
    // (the foot stamped down, the hips, the back; the cosh last)
    [H - 0.034, { ...STRUCK, px: -3, pz: -8, pitch: 14, bend: 0, twist: -10, hunch: 0, rhx: 0, rhy: -5, rhz: 25, ca: 120, ce: 72, rfz: 0, rfp: 10, lhx: 4, lhz: 0 }, 'lin'],
    [H, STRUCK, 'lin'], [H + 0.15, { ...STRUCK, pz: -21, pitch: 39, bend: 31, rhz: -15.5, ce: -33 }, 'out'], [H + 0.27, { pz: -23, bend: 34, hunch: 24, rhx: 15, jaw: 0.4 }],
    [H + 0.44, { px: 4, pz: -8, pitch: 18, bend: 22, twist: 10, yaw: 0, side: 0, hunch: 24, nx: 9.5, nz: 7, rhx: 15, rhy: -5, rhz: -17, ca: -24, ce: 24, lhx: 6, lhy: 2, lhz: -14, lfx: 14, rfx: -8, rfz: 0, rfp: 0, eyes: 1.2, jaw: 0.2 }],
  ], { rhz: (t) => shiver(t, 0.7, 2) * hC(t), ce: (t) => shiver(t, 2, 1) * hC(t), pz: (t) => shiver(t, 0.4, 4) * hC(t) }),
};

// --- THE IRONS: off the hook, round, and round with him, and flung ------------------------------------------------------------------------------------------------
const T = TK_THROW;
/** Where he turns on his heels: once round, the way the irons go, till he faces the hero again and lets go. */
const TURN = [TK_WHIRL + 0.13, T - 0.1] as const, LET = 0.05;
const WHIRL: Partial<Pose> = {
  px: -1, pz: -3, yaw: 6, pitch: -7, bend: -10, twist: 10, side: -4, hunch: -2, shrug: 0, nx: 6, nz: 9, ft: -4, fu: 4, fr: -4, jaw: 0.6, eyes: 1.8,
  lhx: 3, lhy: 3, lhz: 28, lo: 1, lu: 0.3, lb: 0, rhx: -2, rhy: -21, rhz: -10, ro: 1, ru: -0.3, rb: 0.4, ca: -96, ce: -20, lfx: 7, lfy: 3, rfx: -7, rfy: -3,
};
const FLUNG: Partial<Pose> = {
  px: 15, pz: -13, yaw: -24, pitch: 34, bend: 16, twist: -32, side: 2, hunch: 12, shrug: 0.4, nx: 10, ny: 2, nz: 9, ft: 0, fu: 14, fr: 0, jaw: 1, eyes: 2,
  lhx: 28, lhy: -4, lhz: 2, lo: 0.8, lu: 0.4, lb: 0, rhx: -15, rhy: -15, rhz: 0, ro: 1, ru: 0.3, rb: 0.6, ca: 214, ce: 14,
  lfx: -20, lfy: 3, lfz: 7, lfp: 46, rfx: 20, rfy: -2, rfz: 0, rft: -8, lk: 6, rk: -4,
};
const irons: TaMove = {
  long: T + 0.7, fps: 30, n: 54,
  pose: beats(T + 0.7, [
    [0.16, { px: -4, pz: -6, twist: 20, yaw: 8, bend: 18, lhx: 7, lhy: 0, lhz: 1, lo: 1, lu: -0.3, lb: 0, ft: 18, fu: -4, rhx: 8, rhy: -14, rhz: -16, ca: -60, ce: 30 }],
    [TK_UNHOOK, { px: -4, pz: -7, twist: 24, lhx: 8, lhy: 2, lhz: -2, ft: 14 }],
    [TK_WHIRL + 0.1, { ...WHIRL, px: -5, pz: -5, lhz: 24 }, 'out'], [TURN[0], WHIRL], [T - LET, { ...WHIRL, px: -11, pz: -4, yaw: 24, pitch: -18, bend: -18, twist: 34, side: -6, lhx: -9, lhy: 12, lhz: 21, lfx: -4, rfx: 9, rfz: 9, jaw: 0.9 }, 'lin'],
    [T - 0.017, { ...FLUNG, px: 2, pz: -7, yaw: 4, pitch: 6, bend: -2, twist: 8, hunch: 0, lhx: 8, lhy: 14, lhz: 20, lfz: 1, lfp: 14, lfx: -12, rfx: 20 }, 'lin'],
    [T, FLUNG, 'lin'], [T + 0.14, { ...FLUNG, px: 18, pz: -17, pitch: 42, bend: 24, twist: -40, lhx: 23, lhy: -15, lhz: -12, lfz: 12, lfp: 60, hunch: 20 }, 'out'], [T + 0.24, { lfz: 8, pz: -16 }],
    [T + 0.46, { px: 6, pz: -7, pitch: 16, bend: 20, twist: 4, yaw: 0, hunch: 24, nx: 9.5, ny: 0, nz: 7, lhx: 5, lhy: 5, lhz: 0, lo: 1, lu: 0, lb: 0.3, rhx: 11, rhy: -12, rhz: -16, ca: -50, ce: 40, lfx: -2, lfz: 0, lfp: 0, rfx: 12, eyes: 1.2, jaw: 0.2 }],
    [T + 0.56, { lhx: 7, lhy: 1, lhz: 0 }],
  ], {
    spin: (t) => { const u = clamp((t - TURN[0]) / (TURN[1] - TURN[0])); return u <= 0 || u >= 1 ? 0 : -360 * (0.35 * u + 0.65 * u * u); },
    // (his feet shuffle round under him: one up, then the other)
    lfz: (t) => (t > TURN[0] && t < TURN[1] ? 3.4 * Math.max(0, Math.sin(((t - TURN[0]) / (TURN[1] - TURN[0])) * Math.PI * 6)) : 0),
    rfz: (t) => (t > TURN[0] && t < TURN[1] ? 3.4 * Math.max(0, -Math.sin(((t - TURN[0]) / (TURN[1] - TURN[0])) * Math.PI * 6)) : 0),
  }),
  irons: (t) => (t < TK_UNHOOK - 1e-6 ? 'hook' : t < T + 1e-6 ? 'hand' : t < T + 0.5 ? 'gone' : 'hook'),
};

// --- STRUCK ---------------------------------------------------------------------------------------------------------------------------------------------------
const reel: TaMove = {
  long: 0.3, fps: 30, n: 10,
  pose: beats(0.3, [
    [0.067, { px: -10, pz: 0, pitch: -8, bend: -6, twist: -14, side: 5, hunch: 6, nx: 4, nz: 10, fu: 20, fr: 16, jaw: 0.9, eyes: 0.4, lhx: 14, lhz: 2, rhx: 13, rhz: -8, ce: 88, lfx: 8, lfz: 5 }, 'lin'],
    [0.15, { px: -8, bend: 4, hunch: 16, fu: 6, jaw: 0.5, lfz: 0 }],
  ]),
};

// --- HE FALLS ---------------------------------------------------------------------------------------------------------------------------------------------------
/** The wire snaps; the bones go first; the cloak stands a moment alone; it pours down; the vault's key is left spinning. */
export const DIE = { wire: 0.14, bones: 0.5, pour: 1.12, down: 1.72, last: 1.3, still: TK_DIE - 0.12 } as const;
const die: TaMove = {
  long: TK_DIE, fps: 30, n: 73,
  pose: beats(TK_DIE, [
    [0.1, { px: -9, pz: 2, pitch: -14, bend: -14, twist: 8, hunch: 0, nx: 4, nz: 10, fu: 30, fr: 8, jaw: 0.3, eyes: 2, lhx: 15, lhy: 14, lhz: 6, rhx: 13, rhy: -12, rhz: 0, ca: -20, ce: 20 }, 'lin'],
    [0.2, { jaw: 1.5, fu: 34 }, 'out'], [0.36, { px: -5, pz: 1, bend: 2, pitch: -2, fu: 0, fr: -16, nx: 7, jaw: 1.3, lhz: -14, rhz: -18, ce: -60, eyes: 1 }],
    [DIE.bones, { px: -2, pz: -4, bend: 14, pitch: 6, hunch: 14, fu: -20, fr: -30, eyes: 0.6, lhx: 8, lhy: 2, lhz: -22, rhx: 8, rhy: -4, rhz: -24, ce: -80 }],
  ], {}, { px: -2, pz: -4, bend: 14, pitch: 6, hunch: 14, fu: -20, fr: -30, eyes: 0, jaw: 1.3, lhx: 8, lhy: 2, lhz: -22, rhx: 8, rhy: -4, rhz: -24, ce: -80, nx: 7, nz: 10, twist: 8 }),
  irons: () => 'hook',
};

export const TA_MOVES: Readonly<Record<string, TaMove>> = { idle, walk, attack, die, reel, irons };
/** The lists' order in his file, as today's (godot/assets/cellrow/lists.json). */
export const TA_LISTS = ['idle', 'walk', 'attack', 'die', 'reel', 'irons'] as const;

// --- A POSE MADE A SKELETON ------------------------------------------------------------------------------------------------------------------------------------------
const STAND = standing(B);
const isV = (a: unknown): a is V3 => Array.isArray(a) && a.length === 3 && typeof a[0] === 'number';
function turned<O>(o: O, deg: number): O {
  if (!deg) return o;
  const c = Math.cos(deg * D), q = Math.sin(deg * D);
  const go = (a: unknown): unknown => (isV(a) ? [a[0] * c - a[1] * q, a[0] * q + a[1] * c, a[2]] : Array.isArray(a) ? a.map(go) : a);
  return Object.fromEntries(Object.entries(o as object).map(([k, a]) => [k, go(a)])) as O;
}
export interface Stood { s: Skeleton; cosh: V3; head: { c: V3; r: Rot }; pose: Pose }
export function stoodAt(m: TaMove, t0: number): Stood {
  const t = m.loop ? ((t0 % m.long) + m.long) % m.long : clamp(t0, 0, m.long), p = m.pose(t);
  const q = {
    ...STAND, px: p.px, py: p.py, pz: p.pz, yaw: p.yaw, pitch: p.pitch, roll: p.roll, twist: p.twist, bend: p.bend, side: p.side, hunch: p.hunch, shrug: p.shrug,
    lfx: p.lfx, lfy: p.lfy, lfz: p.lfz, lfp: p.lfp, lft: p.lft, rfx: p.rfx, rfy: p.rfy, rfz: p.rfz, rfp: p.rfp, rft: p.rft, lk: p.lk, rk: p.rk,
    lhIn: 1, lhx: p.lhx, lhy: p.lhy, lhz: p.lhz, rhIn: 1, rhx: p.rhx, rhy: p.rhy, rhz: p.rhz,
  } as Posed;
  const le = elbowFor(B, q, true, norm([-p.lb, p.lo, p.lu])), re = elbowFor(B, { ...q, le } as Posed, false, norm([-p.rb, -p.ro, p.ru]));
  let s = solve(B, { ...q, le, re } as Posed);
  let head = { c: add(s.neck, [p.nx, p.ny, p.nz]), r: orient(p.ft, -p.fu, p.fr) }, cosh = heading(p.ca, p.ce);
  if (p.spin) { s = turned(s, p.spin); head = turned(head, p.spin); cosh = turned({ cosh }, p.spin).cosh; }
  return { s, cosh, head, pose: p };
}

// --- HIS CLOAK -----------------------------------------------------------------------------------------------------------------------------------------------------------
const COLS = 11, ROWS = 7, LINK = 7.0, OPEN = 58;
const degOf = (j: number): number => OPEN + (j / (COLS - 1)) * (360 - 2 * OPEN);
/** How long the keys of a row are; the rows from his neck to his hem. */
const LONG = [8, 9.5, 11.5, 14, 17, 15, 13];
type Yoke = { a: V3[]; b: V3[] };
/** The iron yoke on his shoulders: where each string begins at his neck, and where it goes over the edge. */
function yokeOf(s: Skeleton): Yoke {
  const [cf, cl, cu] = s.chest, a: V3[] = [], b: V3[] = [];
  for (let j = 0; j < COLS; j++) {
    const g = degOf(j) * D, x = Math.cos(g), y = Math.sin(g);
    a.push(at3(s.neck, cf, x * 4.6 - 1.4, cl, y * 5.6, cu, 2.6 + Math.max(0, -x) * 2.6));
    b.push(at3(s.neck, cf, (x > 0 ? x * 8.5 : x * 7.4) - 1.8, cl, y * 14.6, cu, -2.6 - 1.6 * Math.abs(y)));
  }
  return { a, b };
}
/** The line of his back, his neck and his pelvis; and which way is out from it at a height. */
type Axis = readonly [V3, V3];
function outOf([a, b]: Axis, p: V3): V3 {
  const k = clamp((a[2] - p[2]) / Math.max(1, a[2] - b[2])), c = lerp3(a, b, k);
  return norm([p[0] - c[0], p[1] - c[1], 0], [-1, 0, 0]);
}
const CLOAKS = new Map<TaMove, Cloak[]>();
/** The keys of a cloak whose strings are `N` (each: its row's joints), swung by what is left of their own motion. */
function keysOf(N: readonly (readonly V3[])[], V: readonly (readonly V3[])[], ax: Axis, t: number): KeyAt[] {
  const out: KeyAt[] = [];
  for (let j = 0; j < COLS; j++) for (let i = 0; i < ROWS; i++) {
    const seed = j * 16 + i, h = (k: number): number => hash(seed, k, 7);
    const p = N[j][i], q = N[j][i + 1], d0 = norm(sub(q, p), [0, 0, -1]);
    const l = N[Math.max(0, j - 1)], r = N[Math.min(COLS - 1, j + 1)];
    let n = norm(cross(norm(sub(r[i], l[i])), d0));
    if (dot(n, i < 2 ? add(outOf(ax, p), [0, 0, 0.8]) : outOf(ax, lerp3(p, q, 0.5))) < 0) n = mul(n, -1);
    // (every other string half a key lower, as scales lie; each a little its own way, and swinging as fast as it goes)
    const a = cross(n, d0), v = V[j][i + 1], sp = Math.min(1, len(v) / 130);
    const sway = (h(1) - 0.5) * 0.24 + sp * 0.34 * Math.sin(t * 19 + h(2) * 6.3), tw = (h(3) - 0.5) * 50 + sp * 46 * Math.sin(t * 15 + h(4) * 6.3);
    const c = at3(lerp3(p, q, (j % 2 ? 0.46 : 0.02) * (i === ROWS - 1 ? 0.4 : 1)), n, 0.9 + (ROWS - i) * 0.12);
    const d = norm(at3(d0, a, sway, n, 0.07 + 0.05 * h(5) + sp * 0.12));
    const great = i >= 2 && i <= 4 && j > 1 && j < COLS - 2 && h(6) > 0.72;
    let L = great ? 22 + 4 * h(7) : LONG[i] * (0.86 + 0.3 * h(8));
    // (none through the floor)
    if (d[2] < -0.05) L = Math.min(L, Math.max(6, (c[2] - 1.2) / -d[2]));
    // (at the hem each hangs free, every other one lower: the teeth of keys are his outline)
    if (i === ROWS - 1) L = Math.min(L + (j % 2 ? -3 : 3), d[2] < -0.05 ? Math.max(6, (c[2] - 1.4) / -d[2]) : 99);
    // (AND TWO AS LONG AS HIS ARM, one over each shoulder's end, the ring of its bow standing clear of him)
    if (i === 1 && (j === 1 || j === COLS - 2)) {
      const o = outOf(ax, p), f = norm(cross(o, [0, 0, 1]));
      out.push({ c: at3(p, o, 4.6, [0, 0, 1], 1.6), d: norm(at3(d0, o, 0.05 + sp * 0.2, f, 0.3 * sp * Math.sin(t * 17 + j))), n: turn(f, d0, 14 * sp * Math.sin(t * 13 + j)), L: 26, m: j === 1 ? 2 : 0, seed: seed * 2 + 1 });
      continue;
    }
    out.push({ c, d, n: turn(n, d, tw), L, m: h(9) > 0.8 ? 2 : h(9) > 0.63 ? 1 : 0, seed });
  }
  return out;
}
/** The cloak through all of a move, a picture at a time. */
export function cloaksOf(m: TaMove): Cloak[] {
  const have = CLOAKS.get(m);
  if (have) return have;
  const dt = 1 / 240, out: Cloak[] = [], lead = m.loop ? Math.ceil(2 / m.long) * m.long : 1, go = m.go ?? 0, dying = m === die;
  const memo = new Map<number, { s: Skeleton; y: Yoke; tip: V3 }>();
  const at = (k0: number): { s: Skeleton; y: Yoke; tip: V3 } => {
    const u0 = k0 / 60, u = m.loop ? ((u0 % m.long) + m.long) % m.long : clamp(u0, 0, m.long), k = Math.round(u * 6000);
    let g = memo.get(k);
    if (!g) { const q = stoodAt(m, dying ? Math.min(u, DIE.bones) : u); memo.set(k, (g = { s: q.s, y: yokeOf(q.s), tip: at3(q.s.handR, q.cosh, 20) })); }
    return g;
  };
  type Now = { y: Yoke; caps: [V3, V3, number][]; mid: V3; ax: Axis };
  const now = (t: number): Now => {
    const k = Math.floor(t * 60 + 1e-9), f = t * 60 - k, g = at(k), h = at(k + 1), mx = (a: V3, b: V3): V3 => lerp3(a, b, f);
    const J = (n: 'neck' | 'pelvis' | 'hipL' | 'hipR' | 'kneeL' | 'kneeR' | 'ankleL' | 'ankleR' | 'shoulderL' | 'shoulderR' | 'elbowL' | 'elbowR' | 'handL' | 'handR'): V3 => mx(g.s[n], h.s[n]);
    const neck = J('neck'), pel = J('pelvis'), chest = lerp3(pel, neck, 0.68);
    const caps: [V3, V3, number][] = [
      [chest, chest, 10], [lerp3(pel, neck, 0.45), pel, 8.2], [J('hipL'), J('kneeL'), 5.4], [J('hipR'), J('kneeR'), 5.4], [J('kneeL'), J('ankleL'), 5.6], [J('kneeR'), J('ankleR'), 5.6],
      [J('shoulderL'), J('elbowL'), 4.2], [J('shoulderR'), J('elbowR'), 4.2], [J('elbowL'), J('handL'), 3.8], [J('elbowR'), J('handR'), 3.8], [J('handR'), mx(g.tip, h.tip), 5.4],
    ];
    return { y: { a: g.y.a.map((p, j) => mx(p, h.y.a[j])), b: g.y.b.map((p, j) => mx(p, h.y.b[j])) }, caps, mid: pel, ax: [neck, pel] };
  };
  const first = now(-lead);
  // (a string: joint 0 at his neck, 1 at the yoke's edge, both the yoke's; the rest hang)
  let N: V3[][] = first.y.a.map((p, j) => Array.from({ length: ROWS + 1 }, (_, i) => {
    if (i === 0) return p;
    const b0 = first.y.b[j], o = outOf(first.ax, b0);
    return add(b0, [o[0] * (i - 1) * 0.8, o[1] * (i - 1) * 0.8, -(i - 1) * LINK]) as V3;
  }));
  let V: V3[][] = N.map((c) => c.map(() => [0, 0, 0] as V3));
  const keep = (t: number, ax: Axis): void => { out.push({ keys: keysOf(N, V, ax, t), skin: N.map((c) => c.slice(0, ROWS - 1).map((p, i) => add(p, i < 2 ? [0, 0, -1.4] : mul(outOf(ax, p), -1.2)))) }); };
  const steps = Math.round((lead + m.long) / dt) + 2;
  let next = 0;
  for (let n = 0; n <= steps && out.length < m.n; n++) {
    const t = -lead + n * dt, g = now(t), empty = dying && t > DIE.bones + 0.12;
    const P = N.map((c) => c.map((p) => p));
    for (let j = 0; j < COLS; j++) {
      const o = outOf(g.ax, g.y.b[j]);
      N[j][0] = g.y.a[j];
      N[j][1] = g.y.b[j];
      for (let i = 2; i <= ROWS; i++) {
        // (air, more of it when he goes: the walk's wind; its weight; and its own spread, a bell's)
        const v = V[j][i], k = 1 - 2.2 * dt;
        V[j][i] = [v[0] * k + (o[0] * 95 - go * 1.6) * dt, v[1] * k + o[1] * 95 * dt, v[2] * k - 760 * dt];
        N[j][i] = add(N[j][i], mul(V[j][i], dt));
      }
    }
    for (let it = 0; it < 7; it++) for (let j = 0; j < COLS; j++) {
      for (let i = 2; i <= ROWS; i++) {
        const up = N[j][i - 1], d = sub(N[j][i], up), L = len(d) || 1;
        if (L > LINK) {
          const e = mul(d, (L - LINK) / L);
          if (i === 2) N[j][i] = sub(N[j][i], e); else { N[j][i] = sub(N[j][i], mul(e, 0.62)); N[j][i - 1] = add(up, mul(e, 0.38)); }
        }
        // (its neighbour: neither torn from it nor heaped on it)
        if (j + 1 < COLS) {
          const q = sub(N[j + 1][i], N[j][i]), l = len(q) || 1, lo = 3.4 + i * 0.28, hi = 7.5 + i * 0.9, w = l > hi ? hi : l < lo ? lo : l;
          if (w !== l) { const e = mul(q, ((l - w) / l) * 0.3); N[j][i] = add(N[j][i], e); N[j + 1][i] = sub(N[j + 1][i], e); }
        }
        if (!empty) for (const [a, b, r] of g.caps) {
          const ab = sub(b, a), l2 = dot(ab, ab), q = N[j][i], f = l2 > 1e-6 ? clamp(dot(sub(q, a), ab) / l2) : 0, c = add(a, mul(ab, f)), e = sub(q, c), l = len(e);
          if (l < r && l > 1e-4) N[j][i] = add(c, mul(e, r / l));
        }
        if (N[j][i][2] < 2.2) N[j][i] = [N[j][i][0], N[j][i][1], 2.2];
      }
    }
    V = N.map((c, j) => c.map((p, i) => mul(sub(p, P[j][i]), 1 / dt)));
    for (const c of V) for (let i = 0; i < c.length; i++) { const l = len(c[i]); if (l > 420) c[i] = mul(c[i], 420 / l); }
    if (t >= next / m.fps - 1e-9 && t >= -1e-9) { keep(t, g.ax); next++; }
  }
  while (out.length < m.n) out.push(out[out.length - 1]);
  if (dying) {
    // THE CLOAK POURS DOWN: from the hem up, each key by itself, on to the bones and out over the floor
    const i0 = Math.round(DIE.pour * m.fps), from = out[i0].keys, mid = now(DIE.bones).mid;
    for (let n = i0 + 1; n < m.n; n++) {
      const t = n / m.fps;
      out[n] = { skin: null, keys: from.map((k) => {
        const h = (q: number): number => hash(k.seed, q, 31), row = k.seed % 16, late = (ROWS - 1 - row) * 0.028 + 0.03 * h(1), u = t - DIE.pour - late;
        const z1 = 1.0 + 6.0 * (1 - Math.sqrt(h(2))) * h(3), T1 = Math.sqrt((2 * Math.max(1, k.c[2] - z1)) / 620), r = 3 + 20 * Math.sqrt(h(2)), g = Math.atan2(k.c[1] - mid[1], k.c[0] - mid[0]) + (h(4) - 0.5) * 1.5;
        const to: V3 = [mid[0] + Math.cos(g) * r, mid[1] + Math.sin(g) * r, z1], lay = heading(h(5) * 360, (h(6) - 0.5) * 16), flat = norm([(h(7) - 0.5) * 0.5, (h(8) - 0.5) * 0.5, 1]);
        if (u <= 0) return k;
        const f = clamp(u / T1), s = clamp((u - T1) / 0.16), hop = u > T1 ? 3.4 * h(9) * Math.sin(Math.PI * s) : 0;
        const c: V3 = [mixn(k.c[0], to[0], f * 0.8 + 0.2 * sm(s)), mixn(k.c[1], to[1], f * 0.8 + 0.2 * sm(s)), mixn(k.c[2], z1, f * f) + hop], w = sm(f * 0.55 + s * 0.45);
        return { ...k, c, d: norm(lerp3(k.d, lay, w), lay), n: norm(lerp3(k.n, flat, w), flat), L: Math.min(k.L, 18) };
      }) };
    }
  }
  CLOAKS.set(m, out);
  return out;
}

// --- HIS IRONS ------------------------------------------------------------------------------------------------------------------------------------------------------
export const REACH = 25;
const TURNS = 2.25;
/** The irons whirled: how far they are out and which way, `t` seconds into the move (0 his front, 90 his left; the floor's own axes). */
function whirl(s: Skeleton, t: number): NonNullable<Extra['irons']> {
  const last = clamp((t - (T - LET)) / LET), g = last > 0 ? 172 - 166 * last : 172 + 360 * TURNS * (1 - clamp((t - TK_WHIRL) / (T - LET - TK_WHIRL))) ** 1.15, out = ramp(t, TK_WHIRL - 0.03, TK_WHIRL + 0.17);
  const flat: V3 = heading(g, (8 + 8 * Math.sin(g * D)) * (1 - last)), dir = norm(lerp3([0.25, 0.1, -1], flat, out)), back: V3 = [Math.sin(g * D), -Math.cos(g * D), 0], R = REACH * (0.6 + 0.4 * out);
  const path = Array.from({ length: 9 }, (_, i) => at3(s.handL, dir, (R * i) / 8, mul(back, -1), 3.4 * out * Math.sin((i / 8) * 1.7)));
  const end = path[8], w = norm(sub(path[8], path[7])), side = sq(back, w), up = cross(w, side);
  const c1 = at3(end, w, 5.2, side, 2.6), c2 = at3(end, w, 4.4, side, -4.0, up, 1.4);
  return { path, cuffs: [[c1, norm(add(up, mul(side, 0.35))), norm(sub(end, c1))], [c2, norm(add(side, mul(up, 0.5))), norm(sub(end, c2))]] };
}
/** On their hook at his left shoulder: the chain doubled over it, a shackle at each end, before his ribs. */
function hooked(s: Skeleton, t: number, sway: number): NonNullable<Extra['irons']> {
  const [cf, cl, cu] = s.chest, h = at3(s.neck, cf, 6.4, cl, 8.6, cu, -3.0), w = sway * Math.sin(t * 5.2);
  const e1 = add(h, [0.6 + w, 1.6, -11]), e2 = add(h, [1.8 + w * 1.3, -0.8, -7]);
  void t;
  return { path: [e1, lerp3(e1, h, 0.5), h, lerp3(e2, h, 0.5), e2], cuffs: [[add(e1, [0.2, 0.4, -4.6]), norm([0.7, 0.7, 0]), [0, 0, 1]], [add(e2, [0.4, -0.4, -4.6]), norm([0.95, -0.3, 0]), [0, 0, 1]]] };
}
/** Where the irons are let go (his own space): their nearer shackle at the moment of the throw. */
export function throwFrom(): V3 { return mul(whirl(stoodAt(irons, T).s, T).cuffs[0][0], TA_K); }

// --- HIS BONES GIVEN WAY ------------------------------------------------------------------------------------------------------------------------------------------------
const PART: Readonly<Record<string, readonly [number, number, number, number]>> = {
  // (when it goes after the first, where to: before him, to his left; how high it lies)
  thighL: [0.0, 4, 7, 1.6], thighR: [0.02, 2, -8, 1.6], bootL: [0.04, 6, 6, 0], bootR: [0.06, -3, -6, 0], pelvis: [0.02, -3, 1, 2.6], spine: [0.05, 0, 3, 3], ribs: [0.08, 1, -1, 4.6], apron: [0.05, 5, 0, 1.2],
  armL: [0.08, 7, 12, 1.6], armR: [0.06, 4, -13, 1.6], foreL1: [0.1, 12, 9, 1.4], 'foreL-1': [0.12, 9, 14, 1.4], foreR1: [0.08, 11, -9, 1.4], 'foreR-1': [0.1, 7, -14, 1.4],
  collarL: [0.1, 2, 8, 4], collarR: [0.1, 0, -8, 4], neckbone: [0.12, 5, 0, 5], skull: [0.14, 17, 3, 5.2], jaw: [0.05, 13, -8, 1.4], cap: [0.2, 21, -9, 1.6],
};
function fallOf(t: number, g: Stood): (part: string, p: V3) => V3 {
  const mids: Record<string, V3> = {
    thighL: lerp3(g.s.hipL, g.s.kneeL, 0.5), thighR: lerp3(g.s.hipR, g.s.kneeR, 0.5), bootL: g.s.ankleL, bootR: g.s.ankleR, pelvis: g.s.pelvis, spine: g.s.waist, ribs: lerp3(g.s.ribs, g.s.neck, 0.4), apron: lerp3(g.s.pelvis, g.s.kneeL, 0.4),
    armL: lerp3(g.s.shoulderL, g.s.elbowL, 0.5), armR: lerp3(g.s.shoulderR, g.s.elbowR, 0.5), foreL1: lerp3(g.s.elbowL, g.s.handL, 0.5), foreR1: lerp3(g.s.elbowR, g.s.handR, 0.5), collarL: lerp3(g.s.neck, g.s.shoulderL, 0.5), collarR: lerp3(g.s.neck, g.s.shoulderR, 0.5), neckbone: g.s.neck, skull: g.head.c, jaw: at3(g.head.c, [0, 0, 1], -6), cap: at3(g.head.c, g.head.r[2], 7),
  };
  mids['foreL-1'] = mids.foreL1;
  mids['foreR-1'] = mids.foreR1;
  return (part, p) => {
    const D0 = PART[part];
    if (!D0) return p;
    const [late, x, y, z1] = D0, c = mids[part], u = t - DIE.bones - late;
    if (u <= 0) return p;
    const T1 = Math.sqrt((2 * Math.max(1, c[2] - z1)) / 520), f = clamp(u / T1), after = clamp((u - T1) / 0.18), hop = u > T1 ? 2.2 * Math.sin(Math.PI * after) : 0, k = 0.75 * f + 0.25 * sm(after);
    // (each comes to lie: what stood is turned over on to the floor)
    const seed = part.length * 7 + part.charCodeAt(part.length - 1), long = /thigh|arm|fore|spine|apron/.test(part), boot = /boot/.test(part), goal = long ? 82 : boot ? 78 : part === 'ribs' ? 60 : part === 'skull' ? 34 : part === 'cap' ? 12 : 40;
    const ax = heading(hash(seed, 1, 5) * 360, 0), v = turn(sub(p, c), ax, goal * sm(k) * (hash(seed, 2, 5) > 0.5 ? 1 : -1));
    const q: V3 = [mixn(c[0], g.s.pelvis[0] + x, k) + v[0], mixn(c[1], g.s.pelvis[1] + y, k) + v[1], mixn(c[2], z1, f * f) + v[2] * (long && f >= 1 ? 0.6 : 1) + hop];
    return [q[0], q[1], Math.max(0.6, q[2])];
  };
}

/** Picture `i` of a move. */
export function frameOf(m: TaMove, i: number): TaFrame {
  const t = i / m.fps, dying = m === die, g = stoodAt(m, dying ? Math.min(t, DIE.bones) : t), p = g.pose, cloak = cloaksOf(m)[i], where = (m.irons ?? ((): 'hook' => 'hook'))(t);
  const x: Extra = {
    cosh: g.cosh, coshAt: null, jaw: p.jaw, wire: !dying || t < DIE.wire, eyes: p.eyes, lift: p.lift, over: p.over, fall: null, last: null,
    irons: where === 'gone' ? null : where === 'hand' ? whirl(g.s, t) : hooked(g.s, t, m === walk ? 0 : 0.0),
  };
  if (dying) {
    if (t > 0.3) {
      // (the cosh out of his hand, down on its head, over, still)
      const b = stoodAt(m, 0.3), u = t - 0.3, h = b.s.handR, T1 = Math.sqrt((2 * (h[2] - 3)) / 560), f = clamp(u / T1), k = sm(clamp((u - T1 * 0.7) / 0.3));
      x.coshAt = [mixn(h[0], 9, f), mixn(h[1], -24, f), mixn(h[2], 4.4, f * f)];
      x.cosh = norm(lerp3(b.cosh, heading(-24, -2), Math.max(f * 0.5, k)));
    }
    if (t > DIE.bones) { x.fall = fallOf(t, g); x.irons = null; x.eyes = t < DIE.bones + 0.3 ? p.eyes : 0; }
    // (his last pictures are without it: from there on the game's own key lies in its place, turnkey_anew.gd key_hid)
    if (t >= DIE.last - 0.25 && i < m.n - 2) {
      // THE VAULT'S KEY: down out of the keys on to its bit, spinning like a coin, lower and lower, and flat
      const u = clamp((t - DIE.last) / (DIE.still - DIE.last)), f = clamp((t - DIE.last + 0.25) / 0.25), over = u < 1 ? 0.02 + 0.5 * u ** 3 : 1;
      x.last = { c: [22 + 14 * f, 0, mixn(46, 25 - 10 * u ** 3, f * f)], turn: 1500 * (u - 0.32 * u * u) + 40, over: t >= DIE.still ? sm((t - DIE.still) / 0.1) * 0.48 + 0.52 : over };
      if (t >= DIE.still) x.last.c = [36, 0, mixn(15, 2.2, sm((t - DIE.still) / 0.09))];
    }
  }
  return { s: g.s, x, head: g.head, cloak, t };
}
export { TK_HOLD };
