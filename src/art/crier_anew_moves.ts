// HOW THE CRIER PAINTED ANEW MOVES (art/crier_anew.ts paints him): his ten lists, each as long and each blow on the very frame as today's
// (art/crier_action.ts, crier_moves.ts; godot/scripts/act2/crier.gd). Poses at moments (`Beat`), each reached by its own ease: what is held is held,
// trembling; a blow is two frames; the follow-through is long.
// HIS BREATH IS THE WARNING: his chest fills, his buttons part, his hat lifts, his coat stands off him; THE SHOUT empties all of him at once.
// HIS TRUMPET (`trumpetAs`) stands on the stones at his right like a herald's staff (`gd`), is carried (neither), or is at his lips (`lp`); wherever it
// is, his hand is on it at `gr` from its mouthpiece, and his left, where `tw` says so, at `gl`.
// HIS CLOTH (`hangsOf`): the coat a chain hung from his hips, stepped 120 times a second.
import { CN_BODY, HANDBELL, TRUMPET, clamp, mixn, mouthAt, sm, sq } from './crier_anew';
import type { CnFrame, Extra, Hang } from './crier_anew';
import { TILE3 } from './new_mobs3';
import { add, cross, elbowFor, heading, len, lerp3, mul, norm, orient, solve, standing, sub } from './skeleton';
import type { Bones, Posed, Rot, Skeleton, V3 } from './skeleton';

const D = Math.PI / 180;
export const f = (n: number): number => n / 30;
export const ramp = (t: number, a: number, b: number): number => sm((t - a) / (b - a));

/** What a beat can say. The body, each foot and each hand as the bones have them (a hand from its own shoulder, on his own axes); `lo`, `lu`, `lb` (and
 * `r`): where that elbow points: out, up, back. `ca`, `ce`: the trumpet's way (az, el, going on over the top past 90); `gd`: stood on the floor at `cx`,
 * `cy`; `lp`: at his lips; `gr`, `gl`: his hands along it; `tw`: his left on it. `sa`, `se`: the handbell's way in his fist. `nx`, `ny`, `nz`: his head
 * from the root of his neck; `ft`, `fu`, `fr`: his face turned to his left, up, tipped over to his right. `air`: how full he is; `gale`: how the
 * shout's wind has his coat. */
export interface Pose {
  px: number; py: number; pz: number; yaw: number; pitch: number; roll: number; twist: number; bend: number; side: number; shrug: number;
  nx: number; ny: number; nz: number; ft: number; fu: number; fr: number;
  lhx: number; lhy: number; lhz: number; lo: number; lu: number; lb: number; rhx: number; rhy: number; rhz: number; ro: number; ru: number; rb: number;
  lfx: number; lfy: number; lfz: number; lfp: number; lft: number; rfx: number; rfy: number; rfz: number; rfp: number; rft: number; lk: number; rk: number;
  ca: number; ce: number; gd: number; cx: number; cy: number; lp: number; gr: number; gl: number; tw: number; sa: number; se: number; spin: number;
  air: number; jaw: number; red: number; burn: number; out: number; smoke: number; lift: number; gale: number; roll7: number;
}
type Key = keyof Pose;
type Ease = 'io' | 'lin' | 'out' | 'in';
export type Beat = readonly [number, Partial<Pose>, Ease?];
const EASE: Record<Ease, (u: number) => number> = { io: (u) => u * u * (3 - 2 * u), lin: (u) => u, out: (u) => 1 - (1 - u) ** 2.4, in: (u) => u ** 2.2 };

/** HOW HE STANDS: as if a parade were drawn up behind him: chest out, chin up, his trumpet stood on the stones like a staff, his left hand laid behind his back. */
export const REST: Pose = {
  px: 0, py: 0, pz: -1.6, yaw: 4, pitch: -4, roll: 0, twist: -4, bend: -6, side: 0, shrug: 0,
  nx: 4.5, ny: 0, nz: 16.5, ft: 4, fu: 13, fr: 0,
  lhx: -20, lhy: -15, lhz: -31, lo: 1, lu: -0.2, lb: 0.7, rhx: 18, rhy: -14, rhz: -20, ro: 0.9, ru: -0.5, rb: 0.5,
  lfx: 5.5, lfy: 1, lfz: 0, lfp: 0, lft: 18, rfx: -4, rfy: -1, rfz: 0, rfp: 0, rft: -22, lk: 14, rk: -16,
  ca: -54, ce: 69, gd: 1, cx: 8, cy: -33, lp: 0, gr: 60, gl: 20, tw: 0, sa: 0, se: 80, spin: 0,
  air: 0.12, jaw: 0.82, red: 0, burn: 0.5, out: 0, smoke: 1, lift: 0, gale: 0, roll7: 0,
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

export interface CnMove {
  long: number; fps: number; n: number; loop?: boolean;
  go?: (t: number) => number;
  pose: (t: number) => Pose;
  /** What of him the pose does not say (the handbell in his fist, what falls from him). */
  say?: (t: number, g: { s: Skeleton; x: Extra; head: CnFrame['head'] }) => Partial<Extra>;
  /** How the handbell at his belt swings: degrees along his way, degrees out. */
  bell?: (t: number) => readonly [number, number];
  /** How far the thread of silence has gone by `t` (rounds). */
  drift?: (t: number) => number;
}

// --- STANDING: he breathes, and one sees it. Once a round he fills himself to cry the hour, and nothing comes ----------------------------------------------------
const IDLE = 3.0;
const idle: CnMove = {
  long: IDLE, fps: 10, n: 30, loop: true,
  bell: (t) => [15 * Math.sin((t / IDLE) * Math.PI * 6), 5 * Math.sin((t / IDLE) * Math.PI * 6 + 1)], drift: (t) => (t / IDLE) * 3,
  pose: (t) => {
    const fill = ramp(t, 0.2, 1.25) * (1 - ramp(t, 1.45, 1.95)), sag = ramp(t, 1.5, 2.1) * (1 - ramp(t, 2.3, 2.95));
    return {
      ...R, pz: R.pz + 1.4 * fill - 0.9 * sag, bend: R.bend - 5 * fill + 5 * sag, pitch: R.pitch - 2 * fill + sag, shrug: 0.25 * fill,
      fu: R.fu + 10 * fill - 7 * sag, ft: R.ft - 5 * fill + 8 * sag, nz: R.nz + 0.8 * fill, air: 0.05 + 0.42 * fill - 0.3 * sag, jaw: 0.72 + 0.28 * fill - 0.1 * sag,
      burn: 0.46 + 0.25 * fill, smoke: 1 - 0.45 * fill, lift: 0.15 * fill,
    };
  },
};

// --- HIS MARCH: heavy, rolling, chest out, the knees high, the boots stamped down ---------------------------------------------------------------------------------
export const PACE = 1.7 * TILE3;
const WALK = 0.8, ST = 0.583;
function step(u0: number): { x: number; z: number; p: number } {
  const u = ((u0 % 1) + 1) % 1, far = PACE * WALK * ST;
  if (u < ST) { const p = u > ST - 0.12 ? 24 * ((u - ST + 0.12) / 0.12) : 0; return { x: far * (0.5 - u / ST), z: p * 0.13, p }; }
  const k = (u - ST) / (1 - ST);
  return { x: far * mixn(-0.5, 0.5, k < 0.75 ? 1.06 * sm(k / 0.75) : 1.06 - 0.06 * ((k - 0.75) / 0.25)), z: k < 0.45 ? mixn(3.1, 19, sm(k / 0.45)) : 19 * (1 - sm((k - 0.45) / 0.55) ** 1.6), p: k < 0.4 ? mixn(24, 14, k / 0.4) : k < 0.85 ? mixn(14, -16, (k - 0.4) / 0.45) : mixn(-16, 0, (k - 0.85) / 0.15) };
}
const CARRIED: Partial<Pose> = { gd: 0, ca: -52, ce: 71, rhx: 22, rhy: -16, rhz: -14 };
function walkAt(u: number): Pose {
  const Rr = step(u), L = step(u + 0.5), a = u * Math.PI * 2;
  // (he drops onto each boot as it comes down, and his belly after him)
  const drop = Math.cos(a * 2), late = Math.cos(a * 2 - 0.9);
  return {
    ...R, ...CARRIED, px: 1, py: -3.6 * Math.sin(a + 0.35), pz: -2.4 - 2.4 * drop, yaw: 4 + 7 * Math.cos(a), twist: -4 - 11 * Math.cos(a), roll: 5.5 * Math.sin(a + 0.35), side: -3 * Math.sin(a + 0.35), pitch: 1 + 1.5 * late, bend: -8 + 2.6 * late,
    ft: 2 * Math.cos(a), fu: 11 - 2 * late, fr: -2 * Math.sin(a), nz: R.nz - 0.5 * late, air: 0.34 + 0.08 * late,
    rfx: Rr.x, rfz: Rr.z, rfp: Rr.p, rft: -12, lfx: L.x, lfz: L.z, lfp: L.p, lft: 10, lk: 14, rk: -14,
    lhx: 15 + 13 * Math.cos(a), lhy: 7 - 6 * Math.max(0, Math.cos(a)), lhz: -25 + 8 * Math.max(0, Math.cos(a)), lo: 1, lu: -0.4, lb: 0.4,
    rhx: 23 - 3 * Math.cos(a), rhz: -14 + 1.8 * late, ce: 71 + 5 * Math.cos(a), ca: -52, burn: 0.35, jaw: 0.9,
  };
}
const belling = (t: number): readonly [number, number] => [20 * Math.sin((t / WALK) * Math.PI * 2 + 0.6), 9 * Math.sin((t / WALK) * Math.PI * 2 + 2)];
const walk: CnMove = { long: WALK, fps: 20, n: 16, loop: true, go: () => PACE, bell: belling, drift: (t) => t / WALK, pose: (t) => walkAt(t / WALK) };
/** Setting off and stopping, still carried at his pace: one boot stands on the stones while he goes over it, the other is swung. */
export const SET_OFF = 0.2472871273885219, HALT = 0.29379867887472483;
const mixP = (a: Pose, b: Pose, k: number): Pose => Object.fromEntries(KEYS.map((n) => [n, mixn(a[n], b[n], k)])) as unknown as Pose;
const setOff: CnMove = {
  long: SET_OFF, fps: 30, n: 8, go: () => PACE,
  pose: (t) => { const k = clamp(t / SET_OFF), W = walkAt(0), e = sm(k); const p = mixP(R, W, e); return { ...p, gd: 0, lfx: R.lfx - PACE * t, rfx: mixn(R.rfx, W.rfx, e), rfz: 13 * Math.sin(k * Math.PI), rfp: 12 * Math.sin(k * Math.PI * 2), pz: p.pz + 1.2 * Math.sin(k * Math.PI) }; },
};
const halt: CnMove = {
  long: HALT, fps: 30, n: 10, go: (t) => (t < HALT ? PACE : 0),
  pose: (t) => { const k = clamp(t / HALT), W = walkAt(0), e = sm(k); const p = mixP(W, R, e); return { ...p, gd: 0, rfx: W.rfx - PACE * t, lfx: mixn(W.lfx, R.lfx, e), lfz: 13 * Math.sin(k * Math.PI), lfp: 0, rfp: 0, rfz: 0, air: 0.34 + 0.25 * Math.sin(k * Math.PI) - 0.22 * e }; },
};

// --- THE TOLL FOLLOWS YOU: his handbell off his belt, hauled up over his hat; and five times down with all of him behind it ---------------------------------------
export const TOLL_FRAMES = [29, 45, 61, 77, 93] as const;
const BELL_AT: Partial<Pose> = { lhx: 5, lhy: 12, lhz: -34, lo: 0.9, lu: 0.1, lb: 0.5 };
const TOLL_UP = (k: number): Partial<Pose> => ({
  px: -9, py: -2, pz: 3, yaw: 14, pitch: -11, bend: -17, twist: 20, side: -4, shrug: 0.2, nx: 2, nz: 14.5, ft: -8, fu: 14 - k, fr: 4,
  lhx: -7, lhy: 6, lhz: 39, lo: 1, lu: 0.2, lb: 0.3, sa: 4, se: 116, lfx: 9, lfz: 10, lfp: -14, rfx: -6, rfp: 0, rhx: 14, rhy: -20, rhz: -18, air: 0.75 + 0.05 * k, jaw: 0.9, burn: 0.35, lift: 0.4, smoke: 0.4, gale: 0,
});
const TOLL_DOWN = (k: number): Partial<Pose> => ({
  px: 13 + k, py: 2, pz: -14 - k, yaw: -12, pitch: 26, bend: 27, twist: -26, side: 3, shrug: 0, nx: 11, nz: 9, ft: 6, fu: 4, fr: -4,
  lhx: 33, lhy: -6, lhz: -20, lo: 1, lu: 0.4, lb: 0, sa: -8, se: -38, lfx: 27, lfz: 0, lfp: 0, rfx: -15, rfp: 22, rfz: 3, rhx: 3, rhy: -20, rhz: -14, air: -0.45, jaw: 1, burn: 0.7, lift: 0, smoke: 0.2, gale: 0.5,
});
const tollBeats: Beat[] = [[f(5), { ...BELL_AT, bend: 4, pitch: 3, twist: 8, fu: 2, ft: 16, air: 0.05 }], [f(10), { ...BELL_AT, bend: 5, pitch: 4, twist: 8, ft: 16, sa: 0, se: -80 }], [f(18), TOLL_UP(0)], [f(27), { ...TOLL_UP(1), bend: -20, se: 121 }, 'lin']];
TOLL_FRAMES.forEach((n, i) => {
  const D0 = TOLL_DOWN(i * 0.7);
  if (i) tollBeats.push([f(n - 6), { ...TOLL_UP(i), pitch: -8, bend: -13, px: -5 }], [f(n - 2), { ...TOLL_UP(i), px: -7, bend: -16, se: 121 }, 'lin']);
  // (the foot and the hips first; the bell last)
  tollBeats.push([f(n - 1), { ...D0, px: 4, pz: -6, pitch: 6, bend: 2, twist: -2, yaw: 0, lhx: 17, lhy: 2, lhz: 31, sa: 0, se: 74, lfx: 20, air: 0.3 }, 'lin'], [f(n), D0, 'lin'], [f(n + 5), { ...D0, pz: -15.6 - i * 0.7, bend: 28.5, lhx: 32, lhz: -21, se: -43 }, 'out']);
});
tollBeats.push([f(101), { ...BELL_AT, px: 2, pz: -5, bend: 6, pitch: 5, twist: 6, lfx: 12, sa: 0, se: -80, lhx: 14, ft: 10, air: 0, fu: 0, gale: 0, rfp: 0, rfz: 0, burn: 0.2, smoke: 0.7 }], [f(108), { ...BELL_AT, px: 0, pz: -3, bend: 4, pitch: 2, twist: 8, lfx: 5.5, ft: 14, air: -0.1, sa: 0, se: -80 }]);
const heldToll = (t: number): number => held(f(18), f(27))(t) + TOLL_FRAMES.slice(1).reduce((q, n) => q + held(f(n - 7), f(n - 2))(t), 0);
export const BELL_TAKEN = [f(9), f(107)] as const;
const attack: CnMove = {
  long: f(126), fps: 30, n: 127, drift: (t) => t * 1.0,
  pose: beats(f(126), tollBeats, { lhz: (t) => shiver(t, 0.9, 2) * heldToll(t), se: (t) => shiver(t, 7, 1) * heldToll(t), pz: (t) => shiver(t, 0.4, 4) * heldToll(t) }),
};

// --- THE SHOUT OFF THE WALLS -----------------------------------------------------------------------------------------------------------------------------------------------
export const SH = { lips: f(12), full: f(20), still: f(27), strike: f(50), hit: f(52), stop: f(74), long: f(100) } as const;
const RAISING: Partial<Pose> = { gd: 0, lp: 0, ca: -24, ce: 66, gr: 34, tw: 0, rhx: 27, rhy: 4, rhz: -9, lhx: 26, lhy: -4, lhz: -2, fu: 6, jaw: 0.5, smoke: 0.5, ro: 0.9, ru: -0.5, rb: 0.2, lo: 0.9, lu: -0.6, lb: 0 };
const AT_LIPS: Partial<Pose> = { gd: 0, lp: 1, ca: 0, ce: 22, gr: 9.5, gl: 21, tw: 1, jaw: 0.35, smoke: 0, lo: 1, lu: -0.5, lb: 0, ro: 1, ru: -0.4, rb: 0, ft: 0, fr: 0, yaw: 0, twist: 0 };
/** As full as he goes, and fuller: up on his toes, bent back round it like a bow, the bell at the sky's edge. */
const FULL: Partial<Pose> = { ...AT_LIPS, px: -13, pz: 5.5, pitch: -13, bend: -17, shrug: 0.5, nx: 3, nz: 13.5, fu: 32, ce: 54, lfx: 9, rfx: -9, lfp: 24, rfp: 24, lfz: 3, rfz: 3, lft: 14, rft: -20, air: 1, red: 0.55, burn: 1, lift: 1, gale: 0 };
/** ALL OF IT GONE: one line from his back heel to the bell; he is half as broad behind it. */
const SHOUTED: Partial<Pose> = { ...AT_LIPS, px: 24, pz: -17, pitch: 27, bend: 14, shrug: 0, nx: 11, nz: 9, fu: -2, ce: -5, lfx: 46, lfp: 0, lfz: 0, lft: 6, rfx: -34, rfp: 32, rfz: 5, rft: -26, lk: 6, rk: -14, air: -1, red: 1, burn: 1.25, out: 1, lift: 0, gale: 1 };
/** (the last of the breath in; and then NOTHING AT ALL: from `still` to the strike he does not stir, near half a second as his fight runs it) */
const drawing = (t: number): number => (t > SH.lips && t < SH.still ? Math.sin((t - SH.lips) * 15) * ramp(t, SH.lips, f(18)) * (1 - ramp(t, SH.still - f(3), SH.still)) : 0);
const blowing = (a: number, b: number) => (t: number): number => ramp(t, a, a + f(2)) * (1 - ramp(t, b - f(4), b));
const shBlow = blowing(SH.hit, SH.stop);
const shout: CnMove = {
  long: SH.long, fps: 30, n: 101, drift: (t) => t,
  pose: beats(SH.long, [
    [f(6), { ...RAISING, pz: -3, pitch: 2, bend: 2, air: -0.15 }], [SH.lips, { ...AT_LIPS, px: -3, pz: -1, pitch: -4, bend: -5, fu: 14, air: 0.1, burn: 0.3 }], [SH.full, { ...FULL, air: 0.78, burn: 0.55, red: 0.3, ce: 40, lift: 0.7 }], [SH.still, { ...FULL, px: -18, bend: -22, ce: 57 }], [SH.strike, { ...FULL, px: -18, bend: -22, ce: 57 }, 'lin'],
    [f(51), { ...SHOUTED, px: 6, pz: -7, pitch: 4, bend: -4, ce: 24, nx: 7, nz: 12, lfx: 38, lfz: 5, rfx: -26, rfp: 26, air: 0.1, fu: 12 }, 'lin'], [SH.hit, SHOUTED, 'lin'], [f(56), { ...SHOUTED, px: 27, pz: -19, pitch: 30 }, 'out'],
    [SH.stop, { ...SHOUTED, px: 24, pz: -17, gale: 0.5, burn: 0.8, out: 0.5 }, 'lin'], [f(82), { ...AT_LIPS, px: 14, pz: -12, pitch: 20, bend: 18, fu: -14, ce: -8, lfx: 40, rfx: -24, rfp: 16, air: -0.7, red: 0.6, burn: 0.3, gale: 0, nx: 10, nz: 9 }],
    [f(90), { ...RAISING, px: 4, pz: -7, pitch: 10, bend: 12, lfx: 16, rfx: -6, rfp: 0, rfz: 0, air: -0.35, red: 0.25, fu: -6, jaw: 1 }],
  ], {
    air: (t) => 0.12 * drawing(t), pz: (t) => 0.8 * drawing(t), ce: (t) => 1.2 * drawing(t) + 1.7 * Math.sin(t * 43) * shBlow(t), px: (t) => 1.0 * Math.sin(t * 47) * shBlow(t),
    burn: (t) => 0.1 * Math.sin(t * 31) * shBlow(t),
  }),
};

// --- THE PROCLAMATION: the city's banner out of his coat, held high on its rod; flung down the lane with his whole back ----------------------------------------------------
/** (the banner leaves his hand on the frame after the blow) */
export const PR = { got: f(10), high: f(18), strike: f(40), hit: f(42), long: f(84) } as const;
const HOISTED: Partial<Pose> = {
  px: -10, pz: 4, yaw: 10, pitch: -13, bend: -20, twist: 16, side: -3, shrug: 0.3, nx: 2, nz: 14, ft: 0, fu: 26, fr: 0, lhx: -6, lhy: 11, lhz: 38, lo: 1, lu: 0.1, lb: 0.2, roll7: 1, sa: 12, se: 118,
  rhx: 12, rhy: -22, rhz: -14, lfx: 11, lfz: 9, lfp: -10, rfx: -8, air: 0.9, red: 0.2, burn: 0.7, jaw: 1, lift: 0.7, smoke: 0.3,
};
const FLUNG: Partial<Pose> = {
  px: 21, pz: -21, yaw: -14, pitch: 36, bend: 26, twist: -26, side: 0, shrug: 0, nx: 13, nz: 7, ft: 4, fu: 4, fr: 0, lhx: 35, lhy: -3, lhz: -18, lo: 1, lu: 0.4, lb: 0, roll7: 1, sa: -6, se: -24,
  rhx: -8, rhy: -24, rhz: -6, gd: 0, ca: -100, ce: 40, lfx: 45, lfz: 0, lfp: 0, rfx: -33, rfz: 4.5, rfp: 30, air: -0.6, burn: 1, jaw: 1, lift: 0, smoke: 0, gale: 0.7,
};
const heldPr = held(PR.high, PR.strike);
const proclaim: CnMove = {
  long: PR.long, fps: 30, n: 85, drift: (t) => t,
  pose: beats(PR.long, [
    [f(7), { lhx: 19, lhy: -17, lhz: -15, lo: 1, lu: -0.2, lb: -0.2, bend: 5, pitch: 2, fu: -4, twist: -6, air: -0.05, sa: 0, se: 40 }], [PR.got, { lhx: 27, lhy: -8, lhz: -8, bend: 2, roll7: 0.6, air: 0.2, sa: 0, se: 62 }], [PR.high, HOISTED], [PR.strike, { ...HOISTED, px: -13, bend: -24, lhx: -10, se: 126 }, 'lin'],
    [f(41), { ...FLUNG, px: 5, pz: -8, pitch: 8, bend: 0, twist: -2, yaw: 0, lhx: 16, lhz: 33, se: 74, lfx: 34, lfz: 6, rfp: 18, nx: 6, nz: 12, air: 0.2, ca: -80, ce: 60 }, 'lin'], [PR.hit, FLUNG, 'lin'], [f(48), { ...FLUNG, px: 22, pz: -23, bend: 28, lhx: 34, lhz: -19 }, 'out'],
    [f(56), { ...FLUNG, px: 18, pz: -17, pitch: 26, bend: 20, lhx: 22, lhz: -24, roll7: 0, gale: 0, burn: 0.5, smoke: 0.6, rhx: 4, rhz: -12, ca: -70, ce: 60, air: -0.5 }],
    [f(70), { px: 5, pz: -7, pitch: 8, bend: 8, twist: 0, yaw: 0, lfx: 14, rfx: -6, rfz: 0, rfp: 0, rhx: 18, rhy: -14, rhz: -16, gd: 0, ca: -62, ce: 74, lhx: 24, lhy: -4, lhz: -18, air: -0.2, burn: 0.2, smoke: 1, nx: 7, nz: 12, fu: 2 }],
  ], { lhz: (t) => shiver(t, 0.9, 23) * heldPr(t), pz: (t) => shiver(t, 0.45, 21) * heldPr(t), roll7: (t) => (t < PR.got - 1e-6 || t > PR.hit + 1e-6 ? -9 : 0) }),
};

// --- HE CALLS THE CROWD: sunk down round the breath, the bell to the stones; flung up to the sky -------------------------------------------------------------------------------
export const CW = { lips: f(12), full: f(20), strike: f(46), hit: f(48), stop: f(76), long: f(100) } as const;
const SUNK: Partial<Pose> = { ...AT_LIPS, px: -7, pz: -25, pitch: 17, bend: 19, shrug: 0.4, nx: 10, nz: 10, fu: -22, ce: -25, lfx: 14, lfy: 5, lft: 34, rfx: -9, rfy: -5, rft: -40, lk: 34, rk: -38, air: 0.95, red: 0.5, burn: 1, lift: 0.6 };
const SKY: Partial<Pose> = { ...AT_LIPS, px: -4, pz: 8, pitch: -14, bend: -20, shrug: 0, nx: 1, nz: 13, fu: 58, ce: 76, lfx: 9, rfx: -8, lfp: 34, rfp: 34, lfz: 5, rfz: 5, lfy: 2, rfy: -2, lft: 16, rft: -22, air: -1, red: 1, burn: 1.25, out: 1, gale: 0.45, tw: 1 };
const cwDraw = (t: number): number => (t > CW.lips && t < CW.strike ? Math.sin((t - CW.lips) * 13) * ramp(t, CW.lips, f(24)) * (1 - ramp(t, CW.strike - f(2), CW.strike)) : 0);
const cwBlow = blowing(CW.hit, CW.stop);
const crowd: CnMove = {
  long: CW.long, fps: 30, n: 101, drift: (t) => t,
  pose: beats(CW.long, [
    [f(6), { ...RAISING, pz: -4 }], [CW.lips, { ...AT_LIPS, px: -2, pz: -6, pitch: 3, bend: 2, fu: 2, ce: 8, air: 0.2, burn: 0.3 }], [CW.full, { ...SUNK, air: 0.75, burn: 0.55, red: 0.25 }], [CW.strike, { ...SUNK, pz: -27, bend: 21 }, 'lin'],
    [f(47), { ...SKY, px: -4, pz: -6, pitch: -2, bend: -4, fu: 24, ce: 32, air: 0, lfp: 14, rfp: 14, lfz: 1.5, rfz: 1.5, nx: 5, nz: 12.5 }, 'lin'], [CW.hit, SKY, 'lin'], [f(53), { ...SKY, bend: -24, ce: 80, px: -6 }, 'out'],
    [CW.stop, { ...SKY, burn: 0.8, gale: 0.2, out: 0.4 }, 'lin'], [f(85), { ...AT_LIPS, px: 0, pz: -2, pitch: -4, bend: -4, fu: 20, ce: 38, lfp: 0, rfp: 0, lfz: 0, rfz: 0, air: -0.7, red: 0.5, burn: 0.3, gale: 0 }],
    [f(92), { ...RAISING, pz: -3, pitch: 3, bend: 5, air: -0.35, red: 0.2, jaw: 1 }],
  ], { air: (t) => 0.12 * cwDraw(t), pz: (t) => 0.9 * cwDraw(t) + shiver(t, 0.5, 31) * held(CW.full, CW.strike)(t), ca: (t) => 2.2 * Math.sin(t * 41) * cwBlow(t), roll: (t) => 1.4 * Math.sin(t * 37) * cwBlow(t) }),
};

// --- STRUCK ----------------------------------------------------------------------------------------------------------------------------------------------------------------------
const reel: CnMove = {
  long: 0.3, fps: 30, n: 10, drift: (t) => t * 2,
  pose: beats(0.3, [
    [f(2), { px: -8, pz: 0, pitch: -13, bend: -11, twist: 10, side: 4, fu: 26, fr: -10, nx: 2, lhx: 24, lhy: 10, lhz: -2, air: -0.35, jaw: 1, burn: 0.6, lift: 0.8, gd: 0, ca: -80, ce: 70, lfx: 8, lfz: 6 }, 'lin'],
    [f(5), { px: -5, pitch: -6, bend: -3, fu: 14, fr: -4, air: -0.2, lift: 0.3, lfz: 0 }, 'out'],
  ]),
};

// --- HIS DEATH: the Hush pours out of him --------------------------------------------------------------------------------------------------------------------------------------------
export const DIE = { long: 2.8, trumpet: 0.42, hat: 1.62 } as const;
const PRONE: Partial<Pose> = {
  px: -14, pz: -39.5, py: 0, yaw: 0, pitch: 82, roll: 0, twist: 0, bend: 6, side: 0, shrug: 0, nx: 8, ny: 0, nz: 8, ft: 62, fu: 6, fr: 0, lhx: 22, lhy: 15, lhz: -9, lo: 1, lu: 0.5, lb: 0.2, rhx: 10, rhy: -20, rhz: -9, ro: 1, ru: 0.5, rb: 0.2,
  lfx: -62, lfy: 4, lfz: 1.5, lfp: 78, rfx: -60, rfy: -5, rfz: 1.5, rfp: 78, lft: 8, rft: -8, lk: 4, rk: -4, air: -0.92, jaw: 0.9, burn: 0, smoke: 0, gd: 0, red: 0, lift: 0, gale: 0,
};
const die: CnMove = {
  long: DIE.long, fps: 20, n: 57, drift: (t) => t * 2.4,
  pose: beats(DIE.long, [
    // (struck back; up on his heels, and all the breath he ever took goes up out of him)
    [0.1, { px: -9, pz: 2, pitch: -15, bend: -14, twist: 10, fu: 34, fr: -8, nx: 2, lhx: 26, lhy: 14, lhz: 4, air: 0.3, jaw: 1, burn: 1.2, lift: 0.9, gd: 0, ca: -80, ce: 66, smoke: 0.6 }, 'lin'],
    [0.42, { px: -7, pz: 3, pitch: -12, bend: -22, twist: 0, fu: 62, fr: 0, nx: 1, nz: 14, lhx: 22, lhy: -14, lhz: 3, air: 0.95, lift: 0.5, smoke: 1, rhx: 22, rhy: -14, rhz: -8, burn: 0.8 }, 'out'],
    [0.85, { px: -5, pz: -4, bend: -18, fu: 58, air: 0.35, lhx: 21, lhy: -15, lhz: 4, rhx: 20, rhy: 14, rhz: 2, burn: 0, smoke: 1 }],
    // (his knees go: one, then the other)
    [1.05, { px: -4, pz: -24, pitch: 2, bend: -8, roll: 6, rfx: -30, rfp: 74, rfz: 1.5, fu: 40, air: 0 }, 'in'], [1.25, { px: -4, pz: -27.5, pitch: 0, bend: -6, roll: 0, lfx: -30, lfz: 1.5, lfp: 74, fu: 30, air: -0.35, smoke: 1 }, 'in'],
    [1.62, { px: -7, pz: -28.5, pitch: 5, bend: 12, fu: -8, nx: 9, nz: 11, air: -0.75, lhx: 8, lhy: 7, lhz: -30, rhx: 8, rhy: -7, rhz: -30, jaw: 0.9, smoke: 0.7 }],
    [1.98, { ...PRONE, pz: -36, smoke: 0.3 }, 'in'], [2.08, { ...PRONE, pz: -37.4 }, 'out'], [2.2, PRONE, 'in'],
  ], {}, { end: PRONE }),
  say: (t, g) => {
    const o: Partial<Extra> = {};
    if (t >= DIE.trumpet) {
      // (it slips out of his hand, and falls over away from him like a tree; rings; rolls a little, and lies)
      const b = stoodAt(die, DIE.trumpet - 1e-6), k = clamp((t - DIE.trumpet) / 0.55), e = k * k, q = clamp((t - DIE.trumpet - 0.55) / 0.3), hop = q > 0 && q < 1 ? 5 * Math.sin(q * Math.PI) : 0;
      const w1 = norm(add(mul(heading(-38 - 14 * sm((t - 0.97) / 0.8), 0), 1), [0, 0, 0.165 + 0.08 * hop * 0.2]));
      o.way = norm(lerp3(b.x.way, w1, e));
      o.mp = lerp3(b.x.mp, [6, -34, 3.2 + hop * 0.4], e);
      o.onR = false;
    }
    if (t >= DIE.hat) {
      const b = stoodAt(die, DIE.hat - 1e-6), u = b.head.r, c0 = add(b.head.c, mul(u[2], 6)), k = clamp((t - DIE.hat) / 0.5), q = clamp((t - DIE.hat - 0.5) / 0.5), a = (1 - (1 - q) ** 2) * 34;
      o.hat = { c: [mixn(c0[0], 48, k) + a * 0.5, mixn(c0[1], 20, k) + a * 0.7, mixn(c0[2], 9, k * k) + 7 * Math.sin(k * Math.PI) - 7.5 * sm(q)], up: norm(lerp3(u[2], lerp3([0.75, 0.5, 0.35], [0.05, 0.12, 1], sm(q)), sm(k))), fwd: norm([Math.cos(k * 3 + q * 2), Math.sin(k * 3 + q * 2), 0]) };
    }
    void g;
    return o;
  },
};

export const CN_MOVES: Readonly<Record<string, CnMove>> = { idle, walk, attack, die, reel, setOff, halt, shout, proclaim, crowd };
/** The lists' order in his file, as today's (godot/assets/monsters/lists.json). */
export const CN_LISTS = ['idle', 'walk', 'attack', 'die', 'reel', 'setOff', 'halt', 'shout', 'proclaim', 'crowd'] as const;

// --- A POSE MADE A SKELETON ----------------------------------------------------------------------------------------------------------------------------------------------------------
const B = CN_BODY, STAND = standing(B);
const vturn = (v: V3, c: number, q: number): V3 => [v[0] * c - v[1] * q, v[0] * q + v[1] * c, v[2]];
const isV = (a: unknown): a is V3 => Array.isArray(a) && typeof a[0] === 'number';
export function turned<T>(o: T, deg: number): T {
  if (!deg) return o;
  const c = Math.cos(deg * D), q = Math.sin(deg * D);
  const go = (a: unknown): unknown => (isV(a) ? vturn(a, c, q) : Array.isArray(a) ? a.map(go) : a);
  return Object.fromEntries(Object.entries(o as object).map(([k, a]) => [k, go(a)])) as T;
}
export interface Stood { s: Skeleton; x: Extra; head: { c: V3; r: Rot }; spin: number; yaw: number; gale: number; full: number }
/** The handbell where it hangs: from his belt at his left, swinging by its own weight. */
function atBelt(s: Skeleton, air: number, sw: readonly [number, number]): Extra['bell'] {
  const [hf, hl, hu] = s.hips, a = 66 * D, top = add(add(s.pelvis, mul(hu, 1.5)), add(mul(hf, Math.cos(a) * (24 + 3 * Math.max(0, air))), mul(hl, Math.sin(a) * (24 + 3 * Math.max(0, air)))));
  const out = norm(add(mul(hf, Math.cos(a)), mul(hl, Math.sin(a)))), fw = norm(cross(out, [0, 0, 1]));
  // (on a short strap, its handle's end at the belt; it lies out on the coat's fall)
  const way = norm(add(add([0, 0, -1], mul(fw, Math.tan(sw[0] * D))), mul(out, 0.3 + 0.2 * Math.max(0, Math.sin(sw[1] * D)))));
  return { top, way, clap: clamp(-sw[0] / 14, -1, 1) };
}
export function standAs(p: Pose, m: Pick<CnMove, 'say' | 'bell' | 'drift'>, t: number): Stood {
  const way = heading(p.ca, p.ce);
  const q0 = {
    ...STAND, px: p.px, py: p.py, pz: p.pz, yaw: p.yaw, pitch: p.pitch, roll: p.roll, twist: p.twist, bend: p.bend, side: p.side, shrug: clamp(p.shrug),
    lfx: p.lfx, lfy: p.lfy, lfz: p.lfz, lfp: p.lfp, lft: p.lft, rfx: p.rfx, rfy: p.rfy, rfz: p.rfz, rfp: p.rfp, rft: p.rft, lk: p.lk, rk: p.rk,
    lhIn: 1, lhx: p.lhx, lhy: p.lhy, lhz: p.lhz, rhIn: 1, rhx: p.rhx, rhy: p.rhy, rhz: p.rhz,
  } as Posed;
  const s0 = solve(B, q0);
  const head = { c: add(s0.neck, [p.nx, p.ny, p.nz] as V3), r: orient(p.ft, -p.fu, p.fr) };
  // THE TRUMPET: where its mouthpiece is, carried, stood on the floor, or at his lips
  const wR = add(s0.shoulderR, [p.rhx, p.rhy, p.rhz]);
  let mp = add(wR, mul(way, -p.gr));
  mp = lerp3(mp, [p.cx, p.cy, 1.5], clamp(p.gd));
  mp = lerp3(mp, add(mouthAt(head), mul(way, 1.2)), clamp(p.lp));
  const hR = add(mp, mul(way, p.gr)), hL = lerp3(add(s0.shoulderL, [p.lhx, p.lhy, p.lhz]), add(mp, mul(way, p.gl)), clamp(p.tw));
  const q = { ...q0, rhIn: 2, rhx: hR[0], rhy: hR[1], rhz: hR[2], lhIn: 2, lhx: hL[0], lhy: hL[1], lhz: hL[2] } as Posed;
  const le = elbowFor(B, q, true, norm([-p.lb, p.lo, p.lu])), re = elbowFor(B, { ...q, le } as Posed, false, norm([-p.rb, -p.ro, p.ru]));
  let s = solve(B, { ...q, le, re } as Posed);
  // (what his arm cannot reach, the trumpet comes to)
  const lipped = p.lp > 0.98;
  const at = lipped ? mp : add(s.handR, mul(way, -p.gr));
  const sw = m.bell ? m.bell(t) : ([9 * Math.sin(t * 5.2) + clamp(p.pitch * 0.4, -14, 14), 6 * Math.sin(t * 4.1)] as const);
  let x: Extra = {
    mp: at, way, onR: true, onL: p.tw > 0.9, gripR: p.gr, gripL: p.gl, burn: clamp(p.burn, 0, 1.3), out: clamp(p.out), air: clamp(p.air, -1, 1.15), jaw: clamp(p.jaw), red: clamp(p.red), smoke: clamp(p.smoke), drift: m.drift ? m.drift(t) : t,
    bell: atBelt(s, p.air, sw), roll: Math.max(0, p.roll7), rod: heading(p.sa, p.se), lift: clamp(p.lift), hat: null, hot: m === die ? clamp(1 - (t - 0.5) / 0.9) : clamp(0.35 + 0.65 * p.burn),
  };
  if (m === attack && t > BELL_TAKEN[0] - 1e-6 && t < BELL_TAKEN[1] - 1e-6) {
    const w = heading(p.sa, p.se);
    let since = 9;
    for (const n of TOLL_FRAMES) if (t >= f(n) - 1e-6) since = Math.min(since, t - f(n));
    x.bell = { top: add(s.handL, mul(w, -4)), way: w, clap: since < 0.3 ? Math.cos(since * 46) : 0.6 * Math.sin(t * 50) };
  }
  if (m.say) x = { ...x, ...m.say(t, { s, x, head }) };
  let h2 = head;
  if (p.spin) {
    s = turned(s, p.spin);
    h2 = turned(head, p.spin);
    const b = x.bell && turned({ top: x.bell.top, way: x.bell.way }, p.spin);
    x = { ...x, ...turned({ mp: x.mp, way: x.way, rod: x.rod }, p.spin), bell: b && x.bell ? { ...b, clap: x.bell.clap } : null };
  }
  return { s, x, head: h2, spin: p.spin, yaw: p.yaw, gale: p.gale, full: p.air };
}
export function stoodAt(m: CnMove, t0: number): Stood {
  const t = m.loop ? ((t0 % m.long) + m.long) % m.long : clamp(t0, 0, m.long);
  return standAs(m.pose(t), m, t);
}

// --- HIS CLOTH ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const LINKS = 5, LINK = 7.3, WIDE = [18.0, 19.6, 21.2, 22.8, 24.4];
const HANGS = new Map<CnMove, Hang[]>();
/** The coat's fall through all of a move, a picture at a time. */
export function hangsOf(m: CnMove): Hang[] {
  const have = HANGS.get(m);
  if (have) return have;
  const dt = 1 / 120, out: Hang[] = [], lead = m.loop ? m.long * 2 : 0.8;
  const memo = new Map<number, Stood>();
  const at = (t: number): Stood => {
    const u = m.loop ? ((t % m.long) + m.long) % m.long : clamp(t, 0, m.long), k = Math.round(u * 60);
    let g = memo.get(k);
    if (!g) memo.set(k, (g = stoodAt(m, k / 60)));
    return g;
  };
  const pel = (t: number): { p: V3; hu: V3; spin: number; gale: number; full: number } => {
    const u = m.loop ? t : clamp(t, 0, m.long), a = Math.floor(u * 60) / 60, k = (u - a) * 60, g = at(a), h = at(a + 1 / 60);
    return { p: lerp3(g.s.pelvis, h.s.pelvis, k), hu: norm(lerp3(g.s.hips[2], h.s.hips[2], k)), spin: mixn(g.spin + g.yaw * 0.8, h.spin + h.yaw * 0.8, k), gale: mixn(g.gale, h.gale, k), full: mixn(g.full, h.full, k) };
  };
  const g0 = pel(-lead);
  let X = 0;
  let P: V3[] = Array.from({ length: LINKS }, (_, i) => [g0.p[0], g0.p[1], g0.p[2] - LINK * (i + 1)] as V3), V: V3[] = P.map(() => [0, 0, 0] as V3);
  const A = P.map(() => g0.spin), W = P.map(() => 0);
  let past = g0.p, vz = 0, off = 0, ov = 0, next = 0;
  const steps = Math.round((lead + m.long) / dt) + 2;
  for (let n = 0; n <= steps && out.length < m.n; n++) {
    const t = -lead + n * dt, g = pel(t), go = m.go ? m.go(m.loop ? t : Math.max(0, t)) : 0;
    X += go * dt;
    const p0: V3 = [g.p[0] + X, g.p[1], g.p[2]];
    vz += ((g.p[2] - past[2]) / dt - vz) * 0.2;
    past = g.p;
    const down = mul(norm(lerp3(g.hu, [0, 0, 1], 0.6)), -1), hip = add(p0, mul(down, 1));
    const N = P.map((p, i) => {
      const drag = 3.6 + i * 0.7;
      // (the shout's own wind: his coat torn back off him, and flapping)
      const w = g.gale * (560 + 170 * Math.sin(t * 34 + i)) * (0.35 + 0.65 * (i / (LINKS - 1)));
      V[i] = [V[i][0] * (1 - drag * dt) - w * dt, V[i][1] * (1 - drag * dt), V[i][2] * (1 - 2.4 * dt) - 700 * dt];
      return add(p, mul(V[i], dt));
    });
    for (let it = 0; it < 6; it++) {
      let up = hip;
      for (let i = 0; i < LINKS; i++) {
        const want = add(up, mul(i === 0 ? down : norm(sub(up, i > 1 ? N[i - 2] : p0)), LINK));
        N[i] = lerp3(N[i], want, i === 0 ? 0.25 : 0.045);
        const d = sub(N[i], up), L = len(d) || 1;
        if (L > LINK || L < LINK * 0.45) N[i] = add(up, mul(d, (L > LINK ? LINK : LINK * 0.45) / L));
        const fl = 1.8 + (LINKS - 1 - i) * 1.5;
        if (N[i][2] < fl) N[i] = [N[i][0], N[i][1], fl];
        up = N[i];
      }
    }
    V = N.map((q, i) => mul(sub(q, P[i]), 1 / dt));
    P = N;
    for (let i = 0; i < LINKS; i++) { const to = i ? A[i - 1] : g.spin, k = 300 - i * 30; W[i] += ((to - A[i]) * k - W[i] * 17) * dt; A[i] += W[i] * dt; }
    // (the coat stands off him as he fills, and claps in on him as he empties)
    ov += ((g.full * 4.6 - off) * 420 - ov * 24) * dt;
    off += ov * dt;
    if (t >= next / m.fps - 1e-9 && t >= -1e-9) {
      const fall = clamp(-vz * 0.02, -1.5, 7), whirl = (i: number): number => clamp(Math.abs(W[i]) * 0.011, 0, 7);
      out.push({ c: P.map((p) => [p[0] - X, p[1], p[2]] as V3), turn: [...A], flare: WIDE.map((w, i) => w + off * (0.6 + 0.1 * i) + fall * ((i + 1) / LINKS) ** 1.3 + (whirl(i) * (i + 1)) / LINKS) });
      next++;
    }
  }
  while (out.length < m.n) out.push(out[out.length - 1]);
  HANGS.set(m, out);
  return out;
}
/** Picture `i` of a move. */
export function frameOf(m: CnMove, i: number): CnFrame {
  const g = stoodAt(m, i / m.fps);
  return { s: g.s, x: g.x, head: g.head, hang: hangsOf(m)[i], t: i / m.fps };
}
void sq; void HANDBELL; void TRUMPET;
