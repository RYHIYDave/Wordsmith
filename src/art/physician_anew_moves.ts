// HOW THE PHYSICIAN PAINTED ANEW MOVES (art/physician_anew.ts paints him): his nine lists, each as long and each blow on the very frame as today's
// (art/physician_action.ts, godot/scripts/act2/physician.gd), what strikes landing where it strikes today, the whole body thrown into it. Poses at
// moments (`Beat`), each reached by its own ease: what is held is held, trembling; a blow is two frames; the follow-through is long.
// A WADING BIRD: one leg lifted high, held, set down without a sound; THE HEAD STAYS WHERE IT IS IN THE AIR while the body goes on under it, then
// jerks after it (`hw`: his head's place told from the floor and not from his neck).
// HIS CLOTH (`hangsOf`): the coat a chain hung from his hips, each wing of his cape a stiff thing on a spring, stepped 120 times a second.
import { CANE, PA_BODY, caneOf, clamp, mixn, sm, syringeOf } from './physician_anew';
import type { Extra, Hang, PaFrame } from './physician_anew';
import { hash } from './kit';
import { TILE3 } from './new_mobs3';
import { add, elbowFor, heading, len, lerp3, mul, norm, orient, solve, standing, sub } from './skeleton';
import type { Bones, Posed, Rot, Skeleton, V3 } from './skeleton';

const D = Math.PI / 180;
export const f = (n: number): number => n / 30;
export const ramp = (t: number, a: number, b: number): number => sm((t - a) / (b - a));

/** What a beat can say. The body, each foot and each hand as the bones have them (a hand from its own shoulder, on his own axes); `lo`, `lu`, `lb` (and
 * `r`): where that elbow points: out, up, back. `ca`, `ce`: the cane's way (az, el, going on over the top past 90); `cp`: planted, its foot at `cx`,
 * `cy`. `sa`, `se`: the syringe's. `nx`, `ny`, `nz`: his head from the root of his neck; `hw`: how far it is at `hx`, `hy`, `hz` from the floor instead.
 * `ft`, `fu`, `fr`: his face turned to his left, up, tipped over to his right. `spin`: all of him turned on the floor. `wL`, `wR`: his wings opened. */
export interface Pose {
  px: number; py: number; pz: number; yaw: number; pitch: number; roll: number; twist: number; bend: number; side: number;
  nx: number; ny: number; nz: number; hw: number; hx: number; hy: number; hz: number; ft: number; fu: number; fr: number;
  lhx: number; lhy: number; lhz: number; lo: number; lu: number; lb: number; rhx: number; rhy: number; rhz: number; ro: number; ru: number; rb: number;
  lfx: number; lfy: number; lfz: number; lfp: number; lft: number; rfx: number; rfy: number; rfz: number; rfp: number; rft: number; lk: number; rk: number;
  ca: number; ce: number; cp: number; cx: number; cy: number; sa: number; se: number; spin: number; wL: number; wR: number;
  plunger: number; fill: number; eyes: number; fan: number; flare: number; over: number; lid: number; gaze: number;
}
type Key = keyof Pose;
type Ease = 'io' | 'lin' | 'out' | 'in' | 'jerk';
export type Beat = readonly [number, Partial<Pose>, Ease?];
const EASE: Record<Ease, (u: number) => number> = { io: (u) => u * u * (3 - 2 * u), lin: (u) => u, out: (u) => 1 - (1 - u) ** 2.4, in: (u) => u ** 2.2, jerk: (u) => 1 - (1 - u) ** 5 };

/** HOW HE STANDS: stooped, his weight on his right leg, the cane set down before him, the syringe upright at his left like a candle. */
export const REST: Pose = {
  px: -3, py: -1, pz: -1.6, yaw: -5, pitch: 7, roll: 0, twist: 3, bend: 22, side: 0,
  nx: 11, ny: 0, nz: 16, hw: 0, hx: 27, hy: 0, hz: 88, ft: -19, fu: -4, fr: 0,
  lhx: 12, lhy: 28, lhz: -15, lo: 0.9, lu: -0.6, lb: 0.4, rhx: 16, rhy: -7, rhz: -18, ro: 0.9, ru: -0.4, rb: 0.5,
  lfx: 7, lfy: 1, lfz: 0, lfp: 0, lft: 10, rfx: -5, rfy: -1, rfz: 0, rfp: 0, rft: -14, lk: 8, rk: -10,
  ca: -10, ce: -84, cp: 1, cx: 33, cy: -17, sa: 92, se: 48, spin: 0, wL: 0, wR: 0,
  plunger: 0, fill: 0, eyes: 1, fan: 0, flare: 0, over: 0, lid: 1, gaze: 0,
};
const KEYS = Object.keys(REST) as Key[];
const R = REST;

export function beats(long: number, list: readonly Beat[], more: Partial<Record<Key, (t: number) => number>> = {}, ends: { start?: Partial<Pose>; end?: Partial<Pose> } = {}): (t: number) => Pose {
  const all: Beat[] = [[0, { ...REST, ...ends.start }], ...list, [long, { ...REST, ...ends.end }]];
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
        const [t0, v0] = pts[i - 1], [t1, v1, e] = pts[i], u = clamp((t - t0) / Math.max(1e-9, t1 - t0));
        v = v0 + (v1 - v0) * EASE[e](u);
        break;
      }
      out[k] = v + (more[k]?.(t) ?? 0);
    });
    // (a foot that goes somewhere is lifted to go there)
    for (const S of ['l', 'r'] as const) {
      const X = tr[KEYS.indexOf(`${S}fx`)], Y = tr[KEYS.indexOf(`${S}fy`)];
      for (let i = 1; i < X.length; i++) if (t > X[i - 1][0] && t < X[i][0]) {
        const far = Math.hypot(X[i][1] - X[i - 1][1], Y[i][1] - Y[i - 1][1]);
        if (far > 2.5) out[`${S}fz`] += Math.min(1, far / 14) * (X[i][2] === 'lin' ? 4 : 8) * Math.sin(EASE[X[i][2]]((t - X[i - 1][0]) / (X[i][0] - X[i - 1][0])) * Math.PI);
      }
    }
    return out as Pose;
  };
}
/** Held, trembling: 1 from `a` to `b`. */
export const held = (a: number, b: number) => (t: number): number => ramp(t, a, a + 2 / 30) * (1 - ramp(t, b - 1 / 30, b));
export const shiver = (t: number, a: number, k: number): number => a * (Math.sin(t * 61 + k) * 0.6 + Math.sin(t * 43 + 2 * k) * 0.4);

export interface PaMove {
  long: number; fps: number; n: number; loop?: boolean;
  /** How fast he goes over the floor, his own lengths a second. */
  go?: (t: number) => number;
  pose: (t: number) => Pose;
  /** What of him the pose does not say (his lens out, the syringe in his coat, what falls from him). */
  say?: (t: number, g: { s: Skeleton; x: Extra; head: PaFrame['head'] }) => Partial<Extra>;
}

// --- STANDING -----------------------------------------------------------------------------------------------------------------------------------
/** A round: 3.2 s. He stands on both legs; then draws one up under him, as a heron does, and stands so; and lets it down again. His head: here, then
 * there, and nothing between; once it tips over sideways, too far. */
const IDLE = 3.2;
const idle: PaMove = {
  long: IDLE, fps: 10, n: 32, loop: true,
  pose: (t) => {
    const a = (t / IDLE) * Math.PI * 2, br = Math.sin(a * 2);
    const up = ramp(t, 0.5, 1.0) * (1 - ramp(t, 2.3, 2.9));
    const j = (x0: number, x1: number): number => EASE.jerk(clamp((t - x0) / 0.16)) * (1 - EASE.jerk(clamp((t - x1) / 0.16)));
    const look = j(0.9, 1.7), tip = j(1.7, 2.7);
    return {
      ...R, pz: R.pz + 0.7 * br + 1.6 * up, py: R.py - 4.6 * up, px: R.px - 1 * up, roll: 1.5 * up, bend: R.bend - 1.6 * br, side: 2 * up,
      lfz: 27 * up, lfx: R.lfx + 9 * up, lfp: 42 * up, lk: R.lk + 4 * up,
      hw: 1, hx: 26 + 1.5 * look, hy: -1 + 2 * look - 2 * tip, hz: 88 - 1.5 * tip, ft: -19 - 22 * look - 3 * tip, fu: -4 - 5 * tip, fr: 46 * tip,
      lhz: R.lhz + 0.8 * br, se: R.se + 1.5 * Math.sin(a), wL: 0.05 * up, wR: 0.05 * up, eyes: 1 + 0.5 * tip,
    };
  },
};

// --- HIS WALK: wading ---------------------------------------------------------------------------------------------------------------------------------
export const PACE = 1.0 * TILE3;
const WALK = 1.5;
/** One foot, `u` of the round: on the floor and going back with it; then up, high, held folded; then reached out and set down, toes first. */
function wade(u0: number): { x: number; z: number; p: number } {
  const u = ((u0 % 1) + 1) % 1, ST = 0.6, far = PACE * WALK * ST;
  if (u < ST) { const p = u > ST - 0.1 ? 26 * ((u - ST + 0.1) / 0.1) : 0; return { x: far * (0.5 - u / ST), z: p * 0.13, p }; }
  const k = (u - ST) / (1 - ST);
  const x = k < 0.42 ? mixn(-0.5, 0.36, sm(k / 0.42)) : k < 0.72 ? 0.36 + 0.06 * (k - 0.42) : mixn(0.378, 0.5, sm((k - 0.72) / 0.28));
  const z = k < 0.42 ? Math.max(3.4, 28 * sm(k / 0.34)) : k < 0.72 ? 28 : 28 * (1 - sm((k - 0.72) / 0.28));
  return { x: x * far, z, p: k < 0.72 ? 26 + 22 * sm(k / 0.4) : 48 * (1 - sm((k - 0.72) / 0.2)) - 6 * Math.sin(((k - 0.72) / 0.28) * Math.PI) };
}
const walk: PaMove = {
  long: WALK, fps: 12, n: 18, loop: true, go: () => PACE,
  pose: (t) => {
    const u = t / WALK, L = wade(u), Rr = wade(u + 0.5), a = u * Math.PI * 2;
    // (his head held in the hall while he goes on under it for most of a step, then thrown forward to where he will be)
    const w = (u * 2 + 0.12) % 1, hold = w < 0.72 ? 0.5 - w / 0.72 : -0.5 + EASE.jerk((w - 0.72) / 0.28);
    const canePh = ((u + 0.42) % 1), C = wade(canePh);
    return {
      ...R, px: -1 + 1.5 * Math.sin(a * 2), py: 2.0 * Math.sin(a - 0.5), pz: -2.4 + 1.2 * Math.sin(a * 2 + 0.6), roll: -2.2 * Math.sin(a - 0.5), pitch: 11, bend: 24, yaw: -4 + 4 * Math.cos(a), twist: 3 - 5 * Math.cos(a),
      hw: 1, hx: 29 + 14 * hold, hy: 0, hz: 86 - 1.2 * Math.abs(hold), ft: -16, fu: -6, fr: 0,
      lfx: L.x, lfz: L.z, lfp: L.p, rfx: Rr.x, rfz: Rr.z, rfp: Rr.p, lk: 8, rk: -8, lft: 6, rft: -6,
      // (the cane set down with his left foot and gone past)
      cp: C.z > 0 ? 1 - sm(C.z / 4) * 0.999 : 1, cx: 24 + C.x * 0.72, cy: -18, ca: -8, ce: -84 + (C.z > 0 ? 24 * Math.sin((C.z / 25) * 1.57) : -C.x * 0.5),
      rhx: 16 + C.x * 0.35, rhz: -17 + 0.16 * C.z, lhz: R.lhz + Math.sin(a * 2), se: 50 + 3 * Math.sin(a * 2),
    };
  },
};

// --- THE RAP: his whole length behind one cane ------------------------------------------------------------------------------------------------------------
/** Hauled up over his right shoulder on one leg, the other folded high under him, bent back like a bow; his face still on you. */
const REARED: Partial<Pose> = {
  px: -11, pz: 1.5, py: -3, yaw: -16, pitch: -20, bend: -20, twist: -26, side: 4, nx: 13, ny: 2, nz: 11, ft: 0, fu: -4, fr: 8,
  rhx: -13, rhy: -6, rhz: 27, ro: 1, ru: 0.6, rb: 0.2, cp: 0, ca: -8, ce: 153, lhx: 21, lhy: 12, lhz: 3, lo: 1, lu: -0.2, lb: 0, sa: 34, se: 50,
  lfx: 16, lfz: 27, lfp: 36, rfx: -10, rft: -26, wL: 0.45, wR: 0.75, eyes: 1.8,
};
/** Down: back leg straight out behind him, back, arm and cane one bow from his heel to the boards. */
const RAPPED: Partial<Pose> = {
  px: 5, pz: -17, py: 0, yaw: 10, pitch: 34, bend: 32, twist: 16, side: -2, nx: 17, ny: 0, nz: 4, ft: 0, fu: -6, fr: 0,
  rhx: 24, rhy: 2, rhz: -23, ro: 0.8, ru: 0.6, rb: 0.2, cp: 0, ca: 0, ce: -28, lhx: -20, lhy: 17, lhz: 8, lo: 1, lu: 0.4, lb: 0.5, sa: 150, se: 34,
  lfx: 34, lfz: 0, lfp: 0, rfx: -34, rfz: 5, rfp: 32, rft: -20, wL: 0.95, wR: 0.85, eyes: 2,
};
export const RAP_AT: readonly [number, number] = [1.9 * TILE3, -0.15 * TILE3];
const RAP = [f(26), f(28)] as const;
const attack: PaMove = {
  long: f(66), fps: 30, n: 67,
  pose: beats(f(66), [
    [f(5), { px: 1, pz: -9, pitch: 16, bend: 30, cp: 0, ca: -10, ce: -60, rhx: 13, rhz: -14, lhz: -12, wL: 0.05, wR: 0.1, nz: 8 }],
    [f(13), REARED], [RAP[0], { ...REARED, px: -13, bend: -24, ce: 158 }, 'lin'],
    // (the foot down and the hips first; the cane last)
    [f(27), { ...RAPPED, px: 2, pz: -9, pitch: 16, bend: 6, twist: -8, rhx: 8, rhz: 22, ce: 98, rfp: 20, wL: 0.7, wR: 0.95 }, 'lin'],
    [RAP[1], { ...RAPPED, cp: 1, cx: RAP_AT[0], cy: RAP_AT[1] }, 'lin'], [f(31), { ...RAPPED, cp: 1, pz: -19.5, bend: 36, wL: 0.8, wR: 0.7 }, 'out'], [f(38), { cp: 1, wL: 0.35, wR: 0.3 }],
    [f(50), { cp: 0, px: 2, pz: -7, pitch: 18, bend: 28, twist: 6, yaw: 0, ca: -8, ce: -52, rhx: 18, rhy: -6, rhz: -14, lhx: 6, lhy: 13, lhz: -9, sa: 60, se: 64, lfx: 16, rfx: -8, rfz: 0, rfp: 0, wL: 0.08, wR: 0.08, nx: 14, nz: 8, eyes: 1.2 }],
  ], { rhz: (t) => shiver(t, 0.7, 2) * held(f(13), RAP[0])(t), ce: (t) => shiver(t, 1.6, 1) * held(f(13), RAP[0])(t), pz: (t) => shiver(t, 0.4, 4) * held(f(13), RAP[0])(t) }),
};

// --- THE DRAW: folded small; then a straight line from his back heel to the quill ------------------------------------------------------------------------------
const FOLDED: Partial<Pose> = {
  px: -14, pz: -25, yaw: -34, pitch: 26, bend: 34, twist: -18, side: 0, nx: 10, ny: 0, nz: 13, ft: 0, fu: -4, fr: 0,
  lhx: -7, lhy: 8, lhz: 0, lo: 0.6, lu: 0.1, lb: 1, sa: 0, se: 2, cp: 0, ca: 178, ce: 18, rhx: -9, rhy: -8, rhz: -14, ro: 0.8, ru: 0, rb: 0.6,
  lfx: 14, lfy: 2, lft: 4, rfx: -20, rfy: -4, rft: -62, lk: 2, rk: -48, wL: 0, wR: 0, eyes: 1.8,
};
/** Wound right back over his hind leg, his fore foot off the boards, the syringe drawn past his hip behind him; the free arm out before him. */
const COILED: Partial<Pose> = {
  ...FOLDED, px: -30, pz: -27, yaw: -52, pitch: 12, bend: 26, twist: -36, nx: 13, fu: -2, lhx: -27, lhy: 15, lhz: 8, lo: 1, lb: 0.8, se: 74, rhx: 22, rhy: -6, rhz: 2, ru: 0.2, rb: 0,
  ca: 30, ce: -20, lfx: 2, lfz: 9, lfp: -14, rfx: -44, rft: -66, wL: 0.12, wR: 0.12,
};
const LUNGED: Partial<Pose> = {
  px: 14, pz: -23, yaw: -26, pitch: 42, bend: 14, twist: -26, side: 0, nx: 12, ny: -3, nz: 15, ft: 0, fu: 2, fr: 0,
  lhx: 33, lhy: 1, lhz: -8, lo: 1, lu: 0.1, lb: 0, sa: 0, se: 3, cp: 0, ca: 238, ce: 26, rhx: -10, rhy: -31, rhz: 9, ro: 1, ru: 0.4, rb: 0.6,
  lfx: 50, lfy: 2, lft: 4, rfx: -46, rfy: -4, rfz: 2.5, rft: -56, rfp: 24, lk: 2, rk: -40, wL: 1, wR: 1, eyes: 2,
};
const DR = [f(30), f(32)] as const, FILL = [f(34), f(48)] as const, PUSH = [f(68), f(76)] as const;
const HIGH: Partial<Pose> = {
  px: -6, pz: 2.5, yaw: -8, pitch: -4, bend: -14, twist: -6, nx: 9, ny: 0, nz: 14, ft: 6, fu: 30, fr: 6, lhx: 9, lhy: 6, lhz: 30, lo: 1, lu: 0.2, lb: -0.2, sa: 0, se: 88,
  cp: 0, ca: -40, ce: -58, rhx: 6, rhy: -15, rhz: -20, ro: 1, ru: -0.2, rb: 0.3, lfx: 5, lfy: 1, lft: 10, rfx: -7, rfy: -1, rfz: 0, rft: -20, rfp: 0, lk: 8, rk: -10, wL: 0.55, wR: 0.35, eyes: 2,
};
const drawPl = (t: number): number => (t < PUSH[0] ? ramp(t, FILL[0], FILL[1]) : 1 - ramp(t, PUSH[0], PUSH[1]));
const heldDr = held(f(11), DR[0]);
const draw: PaMove = {
  long: f(100), fps: 30, n: 101,
  pose: beats(f(100), [
    [f(4), { px: -4, pz: -6, cp: 0, ca: -20, ce: -50, se: 40, lhz: -8 }], [f(11), FOLDED], [f(24), COILED], [DR[0], { ...COILED, px: -33, bend: 28, lhx: -30, se: 80 }, 'lin'],
    [f(31), { ...LUNGED, px: -8, pz: -22, pitch: 30, lhx: 2, lhz: -3, se: 28, rfp: 12, wL: 0.5, wR: 0.5, lfx: 30, lfz: 6, rfx: -45 }, 'lin'], [DR[1], LUNGED, 'lin'], [f(35), { ...LUNGED, px: 16, pz: -25, lhx: 34 }, 'out'],
    [FILL[1], { px: 13, lhx: 30, lhz: -6, wL: 0.5, wR: 0.5, nz: 14, fr: 22 }], [f(58), { ...HIGH, px: 0, pz: -6, lhz: 14, lhx: 16, se: 60, fu: 8, wL: 0.3, wR: 0.2, bend: 6 }], [f(66), HIGH], [PUSH[1], { ...HIGH, bend: -17, fu: 36 }],
    [f(88), { cp: 0, bend: 14, pitch: 6, fu: 0, fr: 0, nx: 12, nz: 10, lhx: 12, lhy: 8, lhz: -4, se: 82, ca: -16, ce: -72, rhx: 14, rhy: -9, wL: 0.04, wR: 0.04 }],
  ], { lhz: (t) => shiver(t, 0.5, 2) * heldDr(t), pz: (t) => shiver(t, 0.5, 4) * heldDr(t), se: (t) => shiver(t, 1.0, 1) * heldDr(t), plunger: drawPl, fill: drawPl }),
};

// --- THE DIAGNOSIS: the lens out of his coat, raised before him, his eye in it ----------------------------------------------------------------------------------
export const DIAG = { belt: f(6), lens: f(12), up: f(22), loop: [f(22), f(70)], away: f(80), unbelt: f(88), long: f(98) } as const;
const IN_COAT: Partial<Pose> = { lhx: 11, lhy: -7, lhz: -11, lo: 1, lu: -0.5, lb: -0.2, sa: -50, se: -30, bend: 26, fu: -14, twist: 6 };
const LOOKING: Partial<Pose> = {
  px: 3, pz: -5, yaw: -8, pitch: 14, bend: 22, twist: -12, nx: 11, ny: -4, nz: 13, ft: -9, fu: -6, fr: 0, lhx: 23, lhy: 7, lhz: -10, lo: 0.9, lu: -0.6, lb: 0, sa: 0, se: 90,
  lfx: 15, rfx: -10, eyes: 1.4, wL: 0.16, wR: 0.02,
};
const diagnose: PaMove = {
  long: f(98), fps: 30, n: 99,
  pose: (() => {
    const base = beats(f(98), [[DIAG.belt, IN_COAT], [DIAG.lens, { ...IN_COAT, fu: -10 }], [DIAG.up, LOOKING], [DIAG.loop[1], LOOKING, 'lin'], [DIAG.away, IN_COAT], [DIAG.unbelt, IN_COAT, 'lin']]);
    const [a, b] = DIAG.loop;
    return (t) => {
      const p = base(t);
      if (t < a - 1e-6 || t > b + 1e-6) return p;
      const u = (t - a) / (b - a), w = u * Math.PI * 2;
      // (peering: the head tips over sideways, too far; stays; and jerks upright. His eye goes after you; it shuts, twice, once quick)
      const j = (x0: number, x1: number): number => EASE.jerk(clamp((u - x0) / 0.08)) * (1 - EASE.jerk(clamp((u - x1) / 0.08)));
      const shut = (x: number, d: number): number => Math.max(0, 1 - Math.abs(u - x) / d);
      return { ...p, fr: 44 * j(0.1, 0.5) - 26 * j(0.62, 0.9), nz: p.nz - 1.5 * j(0.1, 0.5), pz: p.pz + 0.6 * Math.sin(w * 2), lhz: p.lhz + 0.5 * Math.sin(w * 3), gaze: Math.sin(w) * 0.9, lid: clamp(1 - shut(0.3, 0.05) - shut(0.72, 0.07)) };
    };
  })(),
  say: (t) => ({ lens: t >= DIAG.lens - 1e-6 && t < DIAG.away - 1e-6, syrOn: t < DIAG.belt - 1e-6 || t >= DIAG.unbelt - 1e-6 }),
};

// --- HE OPERATES ------------------------------------------------------------------------------------------------------------------------------------------------
export const OP = { fan: [f(3), f(12)], strike: [f(40), f(42)], shut: [f(62), f(70)], away: f(86), unbelt: f(94), long: f(110) } as const;
/** As tall as he goes: the lens flung up over his head, the fan of steel hauled back behind him, both wings out. */
const RAISED: Partial<Pose> = {
  px: -10, pz: 1, py: -5, yaw: -14, pitch: -16, bend: -22, twist: -22, side: 11, nx: 12, ny: -5, nz: 9, ft: 6, fu: -8, fr: 12, lhx: 5, lhy: 33, lhz: 10, over: 1, lo: 0.3, lu: -1, lb: 0.2,
  rhx: -14, rhy: -13, rhz: 22, ro: 1, ru: 0.7, rb: 0.2, cp: 0, ca: -14, ce: 140, lfx: 14, lfz: 0, rfx: -14, rft: -30, wL: 0.12, wR: 1, eyes: 2, flare: 0.5, fan: 1,
};
const SLASHED: Partial<Pose> = {
  px: 9, pz: -19, py: 2, yaw: 16, pitch: 34, bend: 32, twist: 34, side: -4, nx: 17, ny: -2, nz: 5, ft: 0, fu: -6, fr: 0, lhx: 8, lhy: 33, lhz: 3, over: 1, lo: 0.3, lu: -1, lb: 0.2,
  rhx: 25, rhy: 14, rhz: -13, ro: 0.4, ru: 0.8, rb: 0, cp: 0, ca: 26, ce: -21, lfx: 40, rfx: -36, rfz: 4.5, rfp: 30, rft: -22, wL: 0.9, wR: 1, eyes: 2, flare: 1, fan: 1,
};
const heldOp = (t: number): number => held(f(12), OP.strike[0])(t) * (0.5 + 0.9 * ramp(t, f(12), OP.strike[0]));
const operate: PaMove = {
  long: OP.long, fps: 30, n: 111,
  pose: beats(OP.long, [
    [OP.fan[0], { ...LOOKING, pz: -9, bend: 28, cp: 0, ca: -10, ce: -50, fan: 0 }], [OP.fan[1], { ...RAISED, pz: -1 }], [OP.strike[0], { ...RAISED, px: -12, bend: -27, ce: 150, twist: -30, flare: 0.95 }, 'lin'],
    [f(41), { ...SLASHED, px: 0, pz: -8, pitch: 12, bend: 4, twist: 0, rhx: 10, rhy: -8, rhz: 21, ca: 4, ce: 92, lhz: 8, rfp: 14 }, 'lin'], [OP.strike[1], SLASHED, 'lin'],
    [f(46), { ...SLASHED, pz: -21, bend: 36, twist: 40, rhy: 17, wL: 0.7, wR: 0.75, flare: 0.7 }, 'out'], [OP.shut[0], { flare: 0.2, wL: 0.25, wR: 0.25, fan: 1 }],
    [OP.shut[1], { fan: 0, flare: 0.08 }], [f(78), { px: 3, pz: -6, pitch: 14, bend: 26, twist: 8, yaw: 0, rhx: 17, rhy: -5, rhz: -15, ca: -8, ce: -58, lfx: 14, rfx: -8, rfz: 0, rfp: 0, lhx: 16, lhy: 6, lhz: -8, over: 0, wL: 0.04, wR: 0.04, flare: 0 }],
    [OP.away, { ...IN_COAT, eyes: 1.1 }], [OP.unbelt, IN_COAT, 'lin'],
  ], { rhz: (t) => shiver(t, 0.8, 1) * heldOp(t), lhz: (t) => shiver(t, 0.8, 2) * heldOp(t), pz: (t) => shiver(t, 0.5, 4) * heldOp(t), ce: (t) => shiver(t, 1.6, 6) * heldOp(t) }, { start: LOOKING }),
  say: (t) => ({ lens: t < OP.away - 1e-6, syrOn: t >= OP.unbelt - 1e-6 }),
};

// --- HIS ROUNDS ---------------------------------------------------------------------------------------------------------------------------------------------------
export const ROUND_AT: readonly [number, number] = [0.8 * TILE3, -0.38 * TILE3];
const RO = [[f(26), f(28)], [f(44), f(46)], [f(62), f(64)]] as const;
/** Drawn up to his whole height on one leg, the cane hoisted by its middle in both hands' height, straight up and down. */
const HOIST = (k: number): Partial<Pose> => ({
  px: -5, pz: 4 - 0.6 * k, py: -3, yaw: -6, pitch: -9, bend: -17, twist: -10, nx: 10, ny: 0, nz: 14, ft: 0, fu: 12 - 3 * k, fr: 0, cp: 0, ca: -8, ce: -82, rhx: 17, rhy: -7, rhz: 27, ro: 1, ru: 0.2, rb: 0,
  lhx: 9, lhy: 21, lhz: -6, lo: 1, lu: -0.4, lb: 0, sa: 60, se: 40, lfx: 15, lfz: 25, lfp: 38, rfx: -4, rfz: 0, rfp: 0, wL: 0.5, wR: 0.5, eyes: 1.7,
});
/** THE THIRD: as high as he goes, back over his heel, both arms up, the whole cane flung up over the hall, its tip over his head. */
const FLUNG: Partial<Pose> = {
  ...HOIST(0), px: -13, pz: 5, yaw: -12, pitch: -18, bend: -26, twist: -22, nx: 13, fu: 2, ce: 78, rhx: 4, rhy: -8, rhz: 34, ru: 0.6, lhx: 12, lhy: 24, lhz: 16, lo: 1, sa: 40, se: 70, lfx: 20, lfz: 32, lfp: 44, rfx: -9, rft: -18, rfp: 6, wL: 0.8, wR: 0.8, eyes: 2,
};
const RAMMED = (k: number): Partial<Pose> => ({
  px: 4 + k, pz: -13 - 2 * k, py: 0, yaw: 4, pitch: 22 + 2 * k, bend: 30 + 2 * k, twist: 8, nx: 15, ny: 0, nz: 6, ft: 0, fu: -4, cp: 1, cx: ROUND_AT[0], cy: ROUND_AT[1], ca: -8, ce: -86, rhx: 14, rhy: -4, rhz: -14, ru: 0.4,
  lhx: -6, lhy: 25, lhz: 8, sa: 110, se: 18, lfx: 16, lfz: 0, lfp: 0, rfx: -14, rfz: 2.6, rfp: 18, wL: 0.75 + 0.1 * k, wR: 0.75 + 0.1 * k, eyes: 2,
});
const POINT = (S: number): Partial<Pose> => ({
  px: 1, pz: -3, yaw: S * 24, pitch: 8, bend: 14, twist: S * 26, ft: S * 46, fu: 0, nx: 12, nz: 10, cp: 0, ca: S * 56, ce: 2, rhx: 29 - 4 * Math.abs(S), rhy: -4 + S * 17, rhz: 3, ro: 1, ru: -0.2, rb: 0,
  lhx: 7, lhy: 13, lhz: -11, sa: 40, se: 74, lfx: 12, rfx: -8, rfz: 0, rfp: 0, wL: 0.12, wR: 0.45, eyes: 1.4,
});
const heldRo = (t: number): number => held(f(10), RO[0][0])(t) + held(f(40), RO[1][0])(t) + held(f(58), RO[2][0])(t);
const rounds: PaMove = {
  long: f(116), fps: 30, n: 117,
  pose: beats(f(116), [
    [f(4), { pz: -8, bend: 30, cp: 0, ce: -80, rhz: -14 }], [f(11), HOIST(0)], [RO[0][0], { ...HOIST(0), bend: -20 }, 'lin'], [RO[0][1], RAMMED(0), 'lin'], [f(31), { ...RAMMED(0), pz: -16, bend: 34, wL: 0.5, wR: 0.5 }, 'out'],
    [f(40), HOIST(1)], [RO[1][0], HOIST(1), 'lin'], [RO[1][1], RAMMED(1), 'lin'], [f(49), { ...RAMMED(1), pz: -18, bend: 36, wL: 0.5, wR: 0.5 }, 'out'],
    [f(58), FLUNG], [RO[2][0], { ...FLUNG, px: -14, bend: -29, ce: 84 }, 'lin'],
    [f(63), { ...RAMMED(2.5), px: -3, pz: -6, pitch: 4, bend: 4, twist: -6, cp: 0, ce: 14, rhx: 16, rhz: 12, lfz: 10, wL: 0.9, wR: 0.9 }, 'lin'], [RO[2][1], RAMMED(2.5), 'lin'], [f(67), { ...RAMMED(2.5), pz: -23, bend: 40, wL: 0.6, wR: 0.6 }, 'out'], [f(72), { wL: 0.3, wR: 0.3 }],
    [f(80), POINT(-1)], [f(90), POINT(0.1)], [f(100), POINT(1)], [f(108), { ...POINT(0.4), cp: 0, ce: -60, rhx: 18, rhy: -4, rhz: -12, ft: 10, wR: 0.05, wL: 0.02 }],
  ], { rhz: (t) => shiver(t, 0.6, 1) * heldRo(t), pz: (t) => shiver(t, 0.4, 3) * heldRo(t) }),
};

// --- STRUCK: his body is thrown back, the head stays where it was in the air, and is torn after it --------------------------------------------------------------------
const reel: PaMove = {
  long: 0.4, fps: 30, n: 13,
  pose: beats(0.4, [
    [f(2), { px: -13, pz: 1, pitch: -14, bend: 2, twist: 16, side: 5, hw: 1, hx: 25, hy: 0, hz: 79, cp: 0, ca: -30, ce: -46, lhx: 17, lhy: 14, lhz: -4, se: 60, wL: 0.4, wR: 0.45, eyes: 0.4, lfx: 8, lfz: 7 }, 'lin'],
    [f(5), { hw: 0, nx: 4, nz: 15, fu: 24, fr: 22, px: -14, bend: -4 }, 'out'], [f(9), { px: -5, pitch: 6, bend: 20, fu: -4, fr: 4, nx: 11, nz: 10, wL: 0.1, wR: 0.1, lfz: 0, eyes: 0.9, ce: -72, lhz: -11 }],
  ]),
};

// --- HIS DEATH: joint by joint, like an umbrella shut ------------------------------------------------------------------------------------------------------------------
export const DIE = { long: 2.8, hat: 0.16, cane: 0.55, syringe: 0.4 } as const;
/** The hat: off his head, down, on its brim round behind him to his left, over, and still. */
function hatAt(t: number, from: { c: V3; up: V3; fwd: V3 }): Extra['hat'] {
  const u = t - DIE.hat;
  const T0 = 0.42, K = 14.2;
  if (u < T0) {
    const k = u / T0, c: V3 = [mixn(from.c[0], -14, k), mixn(from.c[1], 20, k), from.c[2] + 34 * k - (34 + from.c[2] - K) * k * k];
    const up = norm(lerp3(from.up, [0.35, 0.93, 0.12], sm(k * 1.2)));
    return { c, up, fwd: norm([Math.cos(k * 5), 0, -Math.sin(k * 5)]) };
  }
  const v = clamp((u - T0) / 1.0), w = 1 - (1 - v) ** 1.9, a = (100 + 118 * w) * D, r = 36;
  const c0: V3 = [-9 + Math.cos(a) * r, 0 + Math.sin(a) * r * 0.9 - 8, 0];
  const out: V3 = [Math.cos(a), Math.sin(a), 0], go: V3 = [-Math.sin(a), Math.cos(a), 0];
  const fall = sm((v - 0.72) / 0.28), wob = (1 - sm((u - T0 - 1.0) / 0.5)) * (fall >= 1 ? 1 : 0) * 5 * Math.sin((u - T0) * 26);
  const el = mixn(8, 88, fall) + wob;
  const up = norm(add(mul(out, Math.cos(el * D)), [0, 0, Math.sin(el * D)]));
  const roll = w * 7;
  const x0 = go, y0: V3 = [0, 0, 1];
  return { c: [c0[0], c0[1], mixn(K, 2.4, fall)], up, fwd: fall > 0.98 ? go : norm(add(mul(x0, Math.cos(roll)), mul(y0, -Math.sin(roll)))) };
}
const die: PaMove = {
  long: DIE.long, fps: 20, n: 57,
  pose: beats(DIE.long, [
    // (struck upright, on his toes)
    [0.1, { px: -9, pz: 3, pitch: -14, bend: -14, twist: 10, nx: 5, nz: 15, fu: 34, fr: 14, cp: 0, ca: -30, ce: -40, lhx: 16, lhy: 17, lhz: 3, se: 40, wL: 0.8, wR: 0.8, eyes: 2 }, 'lin'],
    [0.42, { px: -6, pz: 4, bend: -20, nz: 16, nx: 5, fu: 44, fr: 0, lhx: 9, lhy: 22, lhz: 6, rhx: 9, rhy: -22, rhz: 4, ca: -70, ce: -20, wL: 0.7, wR: 0.85, eyes: 2 }, 'out'],
    // (one knee goes)
    [0.72, { px: -4, pz: -12, bend: 4, pitch: 2, roll: 9, side: 6, wL: 0.3, wR: 0.45, fu: 10, fr: 30, nx: 9, nz: 12, eyes: 1, lhx: 6, lhy: 12, lhz: -24, rhx: 6, rhy: -12, rhz: -25 }, 'in'], [0.86, { pz: -12 }],
    // (then he is on both)
    [1.08, { px: -3, pz: -23, pitch: 4, bend: 8, roll: -4, side: -4, rfx: -27, rfz: 1.5, rfp: 74, lfx: -27, lfz: 1.5, lfp: 74, fr: -24, fu: 0, wL: 0.4, wR: 0.4, lhz: -22, rhz: -24, eyes: 0.7 }, 'in'], [1.22, { pz: -23 }],
    // (the hips, the back, the neck; the wings last, laid shut over him)
    [1.46, { px: -19, pz: -33, pitch: 24, bend: 28, roll: 0, side: 0, fu: -22, fr: 0, nx: 13, nz: 7, wL: 0.25, wR: 0.25, lhx: 14, lhy: 9, lhz: -18, rhx: 14, rhy: -9, rhz: -18, eyes: 0.4 }, 'in'], [1.6, { pz: -33 }],
    [1.86, { px: -22, pz: -34.5, pitch: 58, bend: 40, hw: 1, hx: 22, hy: 2, hz: 18, fu: -24, wL: 0.1, wR: 0.1, lhx: 18, lhy: 9, lhz: -9, rhx: 18, rhy: -9, rhz: -9, eyes: 0.15 }, 'in'],
    [2.1, { px: -22, pz: -35, pitch: 66, bend: 40, hw: 1, hx: 25, hy: 0, hz: 9, fu: -4, ft: 24, fr: 62, lhz: -8, rhz: -8, wL: 0, wR: 0, eyes: 0 }, 'out'],
  ], {}, { end: { px: -22, pz: -35, py: 0, yaw: 0, pitch: 66, bend: 40, twist: 0, roll: 0, side: 0, nx: 11, ny: 0, nz: 1, hw: 1, hx: 25, hy: 0, hz: 9, fu: -4, fr: 62, ft: 24, cp: 0, ca: -70, ce: -20, lhx: 18, lhy: 9, lhz: -8, rhx: 18, rhy: -9, rhz: -8, lfx: -27, lfz: 1.5, lfp: 74, rfx: -27, rfz: 1.5, rfp: 74, wL: 0, wR: 0, eyes: 0 } }),
  say: (t, g) => {
    const o: Partial<Extra> = {};
    if (t >= DIE.hat) { const b = stoodAt(die, DIE.hat - 1e-6), u = b.head.r; o.hat = hatAt(t, { c: add(b.head.c, add(mul(u[2], 6), mul(u[0], -1.4))), up: u[2], fwd: u[0] }); }
    const drop = (t0: number, at: V3, w0: V3, to: V3, w1: V3, T: number): { at: V3; way: V3 } => {
      const k = clamp((t - t0) / T), q = clamp((t - t0 - T) / 0.22), hop = q > 0 && q < 1 ? 3 * Math.sin(q * Math.PI) : 0;
      return { at: [mixn(at[0], to[0], k), mixn(at[1], to[1], k), mixn(at[2], to[2], k * k) + hop], way: norm(lerp3(w0, w1, sm(k))) };
    };
    if (t >= DIE.syringe) { const b = stoodAt(die, DIE.syringe - 1e-6), d = drop(DIE.syringe, b.s.handL, b.x.syr, [12, 40, 3.6], norm([0.9, 0.42, 0]), 0.34); o.syrAt = d.at; o.syr = d.way; }
    if (t >= DIE.cane) { const b = stoodAt(die, DIE.cane - 1e-6), c = caneOf(b), d = drop(DIE.cane, c.knob, c.way, [6, -36, 2.4], norm([0.86, 0.5, 0]), 0.36); o.caneAt = d.at; o.cane = d.way; }
    void g;
    return o;
  },
};

export const PA_MOVES: Readonly<Record<string, PaMove>> = { idle, walk, attack, die, reel, draw, rounds, diagnose, operate };
/** The lists' order in his file, as today's (godot/assets/monsters/lists.json). */
export const PA_LISTS = ['idle', 'walk', 'attack', 'die', 'reel', 'draw', 'rounds', 'diagnose', 'operate'] as const;

// --- A POSE MADE A SKELETON ------------------------------------------------------------------------------------------------------------------------------------------
const B = PA_BODY, STAND = standing(B);
const vturn = (v: V3, c: number, q: number): V3 => [v[0] * c - v[1] * q, v[0] * q + v[1] * c, v[2]];
const isV = (a: unknown): a is V3 => Array.isArray(a) && typeof a[0] === 'number';
export function turned<T>(o: T, deg: number): T {
  if (!deg) return o;
  const c = Math.cos(deg * D), q = Math.sin(deg * D);
  const go = (a: unknown): unknown => (isV(a) ? vturn(a, c, q) : Array.isArray(a) ? a.map(go) : a);
  return Object.fromEntries(Object.entries(o as object).map(([k, a]) => [k, go(a)])) as T;
}
export interface Stood { s: Skeleton; x: Extra; head: { c: V3; r: Rot }; spin: number; yaw: number; wing: readonly [number, number] }
const NECK_LONG = 23;
export function standAs(p: Pose, more?: Partial<Bones>, say?: (g: { s: Skeleton; x: Extra; head: PaFrame['head'] }) => Partial<Extra>): Stood {
  const way = heading(p.ca, p.ce);
  const q0 = {
    ...STAND, px: p.px, py: p.py, pz: p.pz, yaw: p.yaw, pitch: p.pitch, roll: p.roll, twist: p.twist, bend: p.bend, side: p.side,
    lfx: p.lfx, lfy: p.lfy, lfz: p.lfz, lfp: p.lfp, lft: p.lft, rfx: p.rfx, rfy: p.rfy, rfz: p.rfz, rfp: p.rfp, rft: p.rft, lk: p.lk, rk: p.rk,
    lhIn: 1, lhx: p.lhx, lhy: p.lhy, lhz: p.lhz, rhIn: 1, rhx: p.rhx, rhy: p.rhy, rhz: p.rhz, ...more,
  } as Posed;
  let q = q0;
  if (p.cp > 0) {
    const h = solve(B, q0).handR, at = lerp3(h, add([p.cx, p.cy, 0], mul(way, -CANE.long)), p.cp);
    q = { ...q0, rhIn: 2, rhx: at[0], rhy: at[1], rhz: at[2] } as Posed;
  }
  const le = elbowFor(B, q, true, norm([-p.lb, p.lo, p.lu])), re = elbowFor(B, { ...q, le } as Posed, false, norm([-p.rb, -p.ro, p.ru]));
  let s = solve(B, { ...q, le, re } as Posed);
  const rel: V3 = add(s.neck, [p.nx, p.ny, p.nz]);
  let c = lerp3(rel, [p.hx, p.hy, p.hz], p.hw);
  const d = sub(c, s.neck), L = len(d);
  if (L > NECK_LONG) c = add(s.neck, mul(d, NECK_LONG / L));
  const head = { c, r: orient(p.ft, -p.fu, p.fr) };
  // (a planted cane goes from the hand to its foot, whatever the arm could reach)
  const cw = p.cp > 0.5 && !more ? norm(sub([p.cx, p.cy, 0], s.handR)) : way;
  let x: Extra = {
    cane: p.cp > 0.5 ? norm(lerp3(way, cw, p.cp)) : way, caneAt: null, syr: heading(p.sa, p.se), syrAt: null, syrOn: true, plunger: clamp(p.plunger), fill: clamp(p.fill), lens: false,
    look: norm([0.94, -0.22, -0.12]), lid: clamp(p.lid), gaze: p.gaze, flare: clamp(p.flare), over: clamp(p.over), fan: clamp(p.fan), eyes: Math.max(0, p.eyes), hat: null, watch: null,
  };
  if (say) x = { ...x, ...say({ s, x, head }) };
  let h2 = head;
  if (p.spin) {
    s = turned(s, p.spin);
    h2 = turned(head, p.spin);
    x = { ...x, ...turned({ cane: x.cane, caneAt: x.caneAt, syr: x.syr, syrAt: x.syrAt, look: x.look }, p.spin) };
  }
  return { s, x, head: h2, spin: p.spin, yaw: p.yaw, wing: [clamp(p.wL), clamp(p.wR)] };
}
export function stoodAt(m: PaMove, t0: number): Stood {
  const t = m.loop ? ((t0 % m.long) + m.long) % m.long : clamp(t0, 0, m.long);
  return standAs(m.pose(t), undefined, m.say ? (g) => m.say!(t, g) : undefined);
}

// --- HIS CLOTH ------------------------------------------------------------------------------------------------------------------------------------------------------------
const LINKS = 5, LINK = 8.0, WIDE = [7.4, 8.6, 10.0, 11.4, 12.6];
const HANGS = new Map<PaMove, Hang[]>();
/** The coat and the cape through all of a move, a picture at a time. `at`: how he stands at a moment, where that is not the move's own. */
export function hangsOf(m: PaMove, at0?: (t: number) => Stood): Hang[] {
  const have = HANGS.get(m);
  if (have) return have;
  const dt = 1 / 120, out: Hang[] = [], lead = m.loop ? m.long * 2 : 0.8;
  const memo = new Map<number, Stood>();
  const at = (t: number): Stood => {
    const u = m.loop ? ((t % m.long) + m.long) % m.long : clamp(t, 0, m.long), k = Math.round(u * 60);
    let g = memo.get(k);
    if (!g) memo.set(k, (g = at0 ? at0(k / 60) : stoodAt(m, k / 60)));
    return g;
  };
  // (between two of those, the pelvis and the chest go evenly)
  const pel = (t: number): { p: V3; n: V3; hu: V3; spin: number; wing: readonly [number, number] } => {
    const u = m.loop ? t : clamp(t, 0, m.long), a = Math.floor(u * 60) / 60, k = (u - a) * 60, g = at(a), h = at(a + 1 / 60);
    return { p: lerp3(g.s.pelvis, h.s.pelvis, k), n: lerp3(g.s.neck, h.s.neck, k), hu: norm(lerp3(g.s.hips[2], h.s.hips[2], k)), spin: mixn(g.spin + g.yaw * 0.8, h.spin + h.yaw * 0.8, k), wing: [mixn(g.wing[0], h.wing[0], k), mixn(g.wing[1], h.wing[1], k)] };
  };
  const g0 = pel(-lead);
  let X = 0;
  let P: V3[] = Array.from({ length: LINKS }, (_, i) => [g0.p[0], g0.p[1], g0.p[2] - LINK * (i + 1)] as V3), V: V3[] = P.map(() => [0, 0, 0] as V3);
  const A = P.map(() => g0.spin), W = P.map(() => 0);
  const O = [g0.wing[0], g0.wing[1]], Q = [0, 0];
  let past = g0.p, nk = g0.n, vz = 0, dr: V3 = [0, 0, 0], dv: V3 = [0, 0, 0], next = 0;
  const steps = Math.round((lead + m.long) / dt) + 2;
  for (let n = 0; n <= steps && out.length < m.n; n++) {
    const t = -lead + n * dt, g = pel(t), go = m.go ? m.go(m.loop ? t : Math.max(0, t)) : 0;
    X += go * dt;
    const p0: V3 = [g.p[0] + X, g.p[1], g.p[2]];
    vz += ((g.p[2] - past[2]) / dt - vz) * 0.2;
    past = g.p;
    const nv = add(mul(sub(g.n, nk), 1 / dt), [go, 0, 0]);
    nk = g.n;
    const down = mul(norm(lerp3(g.hu, [0, 0, 1], 0.6)), -1), hip = add(p0, mul(down, 1));
    const N = P.map((p, i) => {
      const drag = 3.0 + i * 0.7;
      V[i] = [V[i][0] * (1 - drag * dt), V[i][1] * (1 - drag * dt), V[i][2] * (1 - 2.4 * dt) - 700 * dt];
      return add(p, mul(V[i], dt));
    });
    for (let it = 0; it < 6; it++) {
      let up = hip;
      for (let i = 0; i < LINKS; i++) {
        const want = add(up, mul(i === 0 ? down : norm(sub(up, i > 1 ? N[i - 2] : p0)), LINK));
        N[i] = lerp3(N[i], want, i === 0 ? 0.2 : 0.03);
        const d = sub(N[i], up), L = len(d) || 1;
        if (L > LINK || L < LINK * 0.45) N[i] = add(up, mul(d, (L > LINK ? LINK : LINK * 0.45) / L));
        const fl = 1.6 + (LINKS - 1 - i) * 1.4;
        if (N[i][2] < fl) N[i] = [N[i][0], N[i][1], fl];
        up = N[i];
      }
    }
    V = N.map((q, i) => mul(sub(q, P[i]), 1 / dt));
    P = N;
    for (let i = 0; i < LINKS; i++) { const to = i ? A[i - 1] : g.spin, k = 300 - i * 30; W[i] += ((to - A[i]) * k - W[i] * 17) * dt; A[i] += W[i] * dt; }
    // (a wing: thrown open fast, shut slowly, and past where it should stop)
    for (const i of [0, 1]) { const k = g.wing[i] > O[i] ? 900 : 240; Q[i] += ((g.wing[i] - O[i]) * k - Q[i] * (g.wing[i] > O[i] ? 34 : 19)) * dt; O[i] += Q[i] * dt; }
    // (its tips dragged the other way than his shoulders go)
    dv = add(dv, mul(add(add(mul(nv, -0.055 * 220), mul(dr, -220)), mul(dv, -17)), dt));
    dr = add(dr, mul(dv, dt));
    if (t >= next / m.fps - 1e-9 && t >= -1e-9) {
      const fall = clamp(-vz * 0.02, -1.5, 7), whirl = (i: number): number => clamp(Math.abs(W[i]) * 0.011, 0, 7), l = len(dr);
      out.push({
        c: P.map((p) => [p[0] - X, p[1], p[2]] as V3), turn: [...A], flare: WIDE.map((w, i) => w + fall * ((i + 1) / LINKS) ** 1.3 + (whirl(i) * (i + 1)) / LINKS),
        wing: [clamp(O[0], -0.05, 1.12), clamp(O[1], -0.05, 1.12)], drag: l > 9 ? mul(dr, 9 / l) : dr,
      });
      next++;
    }
  }
  while (out.length < m.n) out.push(out[out.length - 1]);
  HANGS.set(m, out);
  return out;
}
/** Picture `i` of a move. */
export function frameOf(m: PaMove, i: number): PaFrame {
  const g = stoodAt(m, i / m.fps);
  return { s: g.s, x: g.x, head: g.head, hang: hangsOf(m)[i], t: i / m.fps };
}
void hash; void syringeOf;
