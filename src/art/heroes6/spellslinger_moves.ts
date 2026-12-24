// THE GUNSLINGER MOVES: his poses, and the way from each to the next. (Drawn by art/heroes6/spellslinger.ts; his coat: spellslinger_cloth.ts.)
import { bonesAt, solve } from '../skeleton';
import type { Bones, Key3, Posed, V3 } from '../skeleton';
import { SL, SL_REST } from './spellslinger';
import type { SlState } from './spellslinger';
import { Cloth } from './spellslinger_cloth';
import type { Hung } from './spellslinger_cloth';

type P = Partial<Bones>;
const FR = 1 / 30;
/** One of his moves: its keys (at 30 pictures a second), whether it goes round, how the world goes by under him, the air. */
export interface SlMove { name: string; keys: Key3[]; long: number; round?: boolean; travel?: (t: number) => V3; wind?: (t: number) => V3; /** how hard his turning throws the coat out from him */ whirl?: (t: number) => number; from?: SlMove; bare?: boolean }

const at = (f: number, ...p: (P | Key3['ease'])[]): Key3 => ({ at: f * FR, ease: p.find((x) => typeof x === 'string') as Key3['ease'], pose: Object.assign({}, ...p.filter((x) => typeof x !== 'string')) as P });
/** A hand from its own shoulder, along the way HE faces (forward, to his left, up), the elbow's swing, and the way its wand points (round to his left, up). */
const R = (x: number, y: number, z: number, az: number, el: number, e = 0): P => ({ rhIn: 1, rhx: x, rhy: y, rhz: z, wAz: az, wEl: el, re: e });
const L = (x: number, y: number, z: number, az: number, el: number, e = 0): P => ({ lhIn: 1, lhx: x, lhy: y, lhz: z, pAz: az, pEl: el, le: e });

/** (an ankle lifted as the heel comes up `deg` over the ball of the foot) */
const D = Math.PI / 180;
const toes = (deg: number): number => SL.ball * Math.sin(deg * D) + SL.ankle * (Math.cos(deg * D) - 1);
/** A move's keys made into one flowing way (no key a stop, no swing past a key: monotone cubics), both hands told from their shoulders. `round`: its end is its beginning. */
const FIELDS = ['px', 'py', 'pz', 'yaw', 'pitch', 'roll', 'twist', 'bend', 'side', 'hunch', 'shrug', 'faceTurn', 'faceUp', 'faceTilt', 'lhx', 'lhy', 'lhz', 'rhx', 'rhy', 'rhz', 'le', 're', 'lfx', 'lfy', 'lfz', 'lfp', 'lft', 'rfx', 'rfy', 'rfz', 'rfp', 'rft', 'lk', 'rk', 'lkUp', 'rkUp', 'wAz', 'wEl', 'wRoll', 'draw', 'out', 'gale', 'pt', 'pAz', 'pEl'] as const;
function flow(keys: Key3[], round = false): Key3[] {
  const whole = keys.map((k) => {
    const q = { ...SL_REST, hunch: 0, shrug: 0, ...k.pose } as Bones, s = solve(SL, q as Posed);
    return { ...q, lhIn: 1, lhx: s.handL[0] - s.shoulderL[0], lhy: s.handL[1] - s.shoulderL[1], lhz: s.handL[2] - s.shoulderL[2], rhIn: 1, rhx: s.handR[0] - s.shoulderR[0], rhy: s.handR[1] - s.shoulderR[1], rhz: s.handR[2] - s.shoulderR[2] } as unknown as Record<string, number>;
  });
  const T0 = keys.map((k) => k.at), n0 = keys.length, long = T0[n0 - 1] - T0[0];
  // (a round move: its keys once before and once after, turned on by as much as it turns in a round)
  const T = round ? [...T0.slice(0, -1).map((t) => t - long), ...T0, ...T0.slice(1).map((t) => t + long)] : T0, n = T.length;
  const Y: Record<string, number[]> = {}, M: Record<string, number[]> = {};
  for (const f of FIELDS) {
    const y0 = whole.map((p) => p[f] ?? 0), by = y0[n0 - 1] - y0[0];
    const y = round ? [...y0.slice(0, -1).map((v) => v - by), ...y0, ...y0.slice(1).map((v) => v + by)] : y0;
    const d = Array.from({ length: n - 1 }, (_, i) => (y[i + 1] - y[i]) / (T[i + 1] - T[i]));
    const m = y.map((_, i) => (i === 0 || i === n - 1 || d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
    for (let i = 0; i < n - 1; i++) {
      if (Math.abs(d[i]) < 1e-9) { m[i] = m[i + 1] = 0; continue; }
      const r = Math.hypot(m[i] / d[i], m[i + 1] / d[i]);
      if (r > 3) { m[i] *= 3 / r; m[i + 1] *= 3 / r; }
    }
    Y[f] = y; M[f] = m;
  }
  const N = Math.round(long * 60), out: Key3[] = [];
  for (let j = 0; j <= N; j++) {
    const t = T0[0] + (long * j) / N;
    let i = 0;
    while (i < n - 2 && t > T[i + 1]) i++;
    const h = T[i + 1] - T[i], u = (t - T[i]) / h, pose: Record<string, number> = { lhIn: 1, rhIn: 1 };
    for (const f of FIELDS) pose[f] = (2 * u ** 3 - 3 * u * u + 1) * Y[f][i] + (u ** 3 - 2 * u * u + u) * h * M[f][i] + (3 * u * u - 2 * u ** 3) * Y[f][i + 1] + (u ** 3 - u * u) * h * M[f][i + 1];
    out.push({ at: t, ease: 'lin', pose: pose as P });
  }
  // A FOOT THAT GOES SOMEWHERE IS LIFTED: wherever a foot that stands would be drawn along the floor, it takes a small step there instead
  for (const [x, y, z, h] of [['lfx', 'lfy', 'lfz', 'lfp'], ['rfx', 'rfy', 'rfz', 'rfp']] as const) {
    const at = (j: number, f: string): number => (out[j].pose as Record<string, number>)[f], up = (j: number): number => at(j, z) - (at(j, h) > 0 ? toes(Math.min(80, at(j, h) % 360)) : 0);
    for (let a = 0; a < N; a++) {
      let b = a;
      while (b < N && Math.hypot(at(b + 1, x) - at(b, x), at(b + 1, y) - at(b, y)) > 0.12 && (b === a || (at(b + 1, x) - at(b, x)) * (at(b, x) - at(b - 1, x)) + (at(b + 1, y) - at(b, y)) * (at(b, y) - at(b - 1, y)) > 0)) b++;
      const far = Math.hypot(at(b, x) - at(a, x), at(b, y) - at(a, y));
      if (far > 1.4 && b - a > 1) {
        const high = Math.min(3.6, 1.4 + far * 0.2);
        for (let j = a + 1; j < b; j++) (out[j].pose as Record<string, number>)[z] += Math.max(0, high * Math.sqrt(Math.sin((Math.PI * (j - a)) / (b - a))) - Math.max(0, up(j)));
      }
      a = Math.max(a, b);
    }
  }
  return out;
}
const move = (name: string, keys: Key3[], more: Partial<SlMove> = {}): SlMove => ({ name, long: keys[keys.length - 1].at, ...more, keys: flow(keys, more.round) });

const FL = (x: number, y: number, z = 0, heel = 0, turn = 8, knee = 6): P => ({ lfx: x, lfy: y, lfz: z + (heel > 0 ? toes(heel) : 0), lfp: heel, lft: turn, lk: knee });
const BR = (x: number, y: number, z = 0, heel = 0, turn = -8, knee = -6): P => ({ rfx: x, rfy: y, rfz: z + (heel > 0 ? toes(heel) : 0), rfp: heel, rft: turn, rk: knee });

/** His right foot turning on its ball, which stands at (x, y) of the floor, the heel up. */
const PIVOT = (x: number, y: number, heel: number, turn: number, knee: number): P => { const far = SL.ball * Math.cos(heel * D); return BR(x - Math.cos(turn * D) * far, y - Math.sin(turn * D) * far + SL.stance, 0, heel, turn, knee); };
// HOW HE STANDS: side-on, his weight on the back leg, the left wand out before him low and lazy, the right one cocked up beside his hat.
export const STAND: P = {
  ...FL(9, 1, 0, 0, 14, 10), ...BR(-8, -2, 0, 0, -46, -34), px: -3.8, pz: -2.6, yaw: -30, twist: -10, pitch: -5, bend: -2, side: 2, hunch: 10,
  faceTurn: -9, faceUp: 7, faceTilt: -3, ...L(13.5, 0, -0.5, 8, 30, -12), ...R(-6.5, -8, 2.5, -14, 76, -10),
};
/** The air that never lets his coat hang still: a slow breath of it, back and to his left. */
const breeze = (long: number, more = 1) => (t: number): V3 => { const g = (0.6 + 0.4 * Math.sin((t / long) * 2 * Math.PI)) * more; return [-95 * g, 38 * g, 12 * g]; };
const stand = move('stand', [at(0, STAND), at(36, STAND, { pz: -3.4, bend: 0, hunch: 12, lhz: -1.1, rhz: 1.8, wEl: 71, faceUp: 6 }), at(72, STAND)], { round: true, wind: breeze(2.4) });
/** NOW AND THEN: he pushes his hat back with the light end of a wand and looks along the way; he turns a wand once round his fingers. */
const stand_hat = move('stand_hat', [
  at(0, STAND), at(8, STAND, { pz: -4, yaw: -22, bend: 3, pt: 0.05, faceUp: -4 }, R(5, -5.5, 3.5, 40, 78, -26)), at(13, STAND, { pz: -4, yaw: -18, twist: -6, bend: -3, pt: -0.45, faceUp: 10, faceTurn: 16 }, R(6, -4.5, 5, 44, 84, -26)),
  at(26, STAND, { pz: -4, yaw: -18, twist: -6, bend: -4, pt: -0.4, faceUp: 9, faceTurn: -26 }, R(3, -8, 1, 10, 66, -20)), at(36, STAND, { pt: -0.1, faceTurn: -6 }), at(42, STAND),
], { from: stand, wind: breeze(1.4) });
const stand_spin = move('stand_spin', [
  at(0, STAND), at(6, STAND, { faceTurn: -8, faceUp: -6 }, R(3, -9, -1, -10, 60, -20)), at(9, STAND, { faceTurn: -12, faceUp: -6, gale: 0.1 }, R(5, -9, 0, -10, 60, -20)),
  at(19, STAND, { faceTurn: -12, faceUp: -4, gale: 2 }, R(5, -9, 2, -10, 62, -20)), at(23, STAND, { gale: 2, faceUp: 4 }, R(-4, -9, 5, -12, 88, -10)), at(30, STAND, { gale: 2 }),
], { from: stand, wind: breeze(1) });

// HE RUNS: long low strides, leaning in, the wands carried before him, the coat straight out behind.
export const SPEED = 4.6 * (32 / Math.sqrt(2 / 3));
interface Gait { long: number; reach: number; push: number; on: number; lift: number; off: number }
function feet(g: Gait, p: number): { x: number; z: number; pitch: number } {
  p = ((p % 1) + 1) % 1;
  if (p < g.on) {
    const u = p / g.on, heel = Math.max(0, (u - 0.5) / 0.5) ** 1.4 * g.off;
    return { x: g.reach - (g.reach + g.push) * u, z: toes(heel), pitch: heel };
  }
  const u = (p - g.on) / (1 - g.on), k = u * u * (3 - 2 * u), z0 = toes(g.off);
  return { x: -g.push + (g.push + g.reach) * k - g.lift * 0.5 * Math.sin(Math.PI * u) * (1 - u), z: z0 * (1 - u) ** 2 + g.lift * Math.sin(Math.PI * Math.pow(u, 0.75)), pitch: u < 0.35 ? g.off + (u / 0.35) * 12 : (g.off + 12) * (1 - (u - 0.35) / 0.65) - 6 * Math.sin(Math.PI * u) };
}
function gait(name: string, g: Gait, upper: (swing: number, bob: number, p: number) => P, more: Partial<SlMove>): SlMove {
  const n = Math.round(g.long * 60), keys: Key3[] = [];
  for (let i = 0; i <= n; i++) {
    const p = i / n, a = feet(g, p), b = feet(g, p + 0.5), swing = Math.cos(p * 2 * Math.PI), bob = Math.cos((p - g.on * 0.45) * 4 * Math.PI);
    keys.push({ at: p * g.long, ease: 'lin', pose: { lfx: a.x, lfy: -1.4, lfz: a.z, lfp: a.pitch, lft: 5, lk: 3, rfx: b.x, rfy: 1.4, rfz: b.z, rfp: b.pitch, rft: -5, rk: -3, ...upper(swing, bob, p) } });
  }
  return { name, long: g.long, round: true, keys, ...more };
}
const run = gait('run', { long: 0.4667, reach: 12, push: 17, on: 0.3447, lift: 6.5, off: 46 }, (w, b) => ({
  px: 0, pz: -4.2 - 1.6 * b, yaw: -10 * w, pitch: 15, twist: 17 * w - 6, bend: 9, hunch: 8, faceUp: 3, faceTurn: 0, pt: 0.12,
  ...L(9.5 - 5 * w, 1.5, -6 + 1.2 * w, 8, 30 - 10 * w, -14), ...R(9.5 + 5 * w, -1.5, -6 - 1.2 * w, -8, 30 + 10 * w, -14),
}), { travel: (t) => [SPEED * t, 0, 0] });

// THE EVERYDAY SHOT, THREE PICTURES. Out of the hips every time; the other wand is already where the next one comes from.
//   ONE    the LEFT, low, from his ribs: he stamps into it and leans away back over it
export const TAP_HIT = [4, 5, 7] as const;
const E1: P = { ...FL(15, 1, 0, 0, 10, 8), ...BR(-10, -2, 0, 12, -40, -30), px: 0, pz: -4.5, yaw: -44, twist: -18, pitch: -3, bend: 0, side: 2, hunch: 10, faceTurn: 2, ...L(10, 3, -1, 14, 50, -14), ...R(-9, -7, 4.5, -10, 102, -6) };
const tap1 = move('tap1', [
  at(0, STAND),
  at(2, { ...FL(8, 1, 3, 0, 12, 10), ...BR(-9, -2, 0, 0, -30, -20), px: -6.5, pz: -8, yaw: 16, twist: 26, pitch: 0, bend: 12, side: 4, hunch: 12, faceTurn: 0, ...L(-9, 7.5, -4, 16, 4, -4), ...R(-2, -10, 4, -10, 84, -10) }),
  at(3, { ...FL(15, 1, 4, -8, 10, 8), ...BR(-9, -2, 0, 22, -28, -18), px: -2, pz: -8.4, yaw: 8, twist: 28, pitch: 2, bend: 10, side: 4, hunch: 12, ...L(-12, 7.5, -4, 14, 2, -4), ...R(-5, -10, 5, -10, 92, -10) }),
  at(4, { ...FL(25, 1, 0, 0, 8, 6), ...BR(-11, -2, 0, 34, -26, -16), px: 8.5, pz: -8.6, yaw: -52, twist: -34, pitch: -13, bend: -10, side: 4, hunch: 6, faceTurn: 0, ...L(20.6, 4.5, 1, -4, 3, 0), ...R(-14, -10, 8, -10, 138, 0) }),
  at(5, { ...FL(25, 1, 0, 0, 8, 6), ...BR(-11, -2, 0, 30, -28, -18), px: 5, pz: -8, yaw: -50, twist: -34, pitch: -18, bend: -14, side: 4, hunch: 4, ...L(14.5, 2, 7, 4, 50, -10), ...R(-14, -9, 9, -10, 134, 0) }),
  at(7, { ...FL(24, 1, 0, 0, 8, 6), ...BR(-11, -2, 0, 24, -32, -22), px: 3.4, pz: -7, yaw: -48, twist: -28, pitch: -15, bend: -10, side: 3, hunch: 6, ...L(12.5, 3, 9, 8, 74, -12), ...R(-12, -8, 7, -10, 118, -4) }),
  at(11, E1, { px: 1.5, pz: -5.6, pitch: -7, lfx: 18 }), at(15, E1), at(22, STAND),
], { from: stand });
//   TWO    the RIGHT, high, from his shoulder: the back foot comes through, he goes up over it, the whole of him behind the arm
const E2: P = { ...FL(-6, 2, 0, 16, 30, 22), ...BR(13, -1, 0, 0, -6, -6), px: 2, pz: -4.2, yaw: 34, twist: 16, pitch: 0, bend: 4, side: -2, hunch: 10, faceTurn: 0, ...R(9, -2, 4, -6, 66, -14), ...L(-7, 8, -3, 30, 24, -6) };
const tap2 = move('tap2', [
  at(0, E1),
  at(3, { ...FL(13, 1, 0, 0, 8, 8), ...BR(-10, -2, 1.5, 30, -30, -20), px: -5, pz: -6.4, yaw: -58, twist: -34, pitch: -8, bend: -8, side: 6, hunch: 8, ...L(12, 2, -4, 8, 26, -12), ...R(-15, -4, 6, -4, 150, 6) }),
  at(4, { ...FL(13, 1, 0, 14, 8, 8), ...BR(8, -1, 4.5, 6, -14, -10), px: 5, pz: -3, yaw: -14, twist: -30, pitch: 4, bend: 0, side: 6, hunch: 8, ...L(6, 6, -5, 24, 20, -12), ...R(-17, -5, 7, -4, 146, 6) }),
  at(5, { ...FL(6, 2, 0, 44, 20, 14), ...BR(25, -1, 0, 0, -4, -4), px: 14, pz: -4.8, yaw: 44, twist: 34, pitch: 13, bend: 10, side: -5, hunch: 8, ...R(21, -4, 4, 4, 2, 0), ...L(-14, 8, 3, 60, 62, 0) }),
  at(6, { ...FL(5, 2, 0, 44, 20, 14), ...BR(25, -1, 0, 0, -4, -4), px: 11, pz: -4, yaw: 44, twist: 32, pitch: 4, bend: 0, side: -5, hunch: 6, ...R(14, -1, 14, 0, 56, -8), ...L(-14, 8, 2, 60, 58, 0) }),
  at(8, { ...FL(3, 2, 0, 40, 22, 16), ...BR(24, -1, 0, 0, -4, -4), px: 9, pz: -3.4, yaw: 46, twist: 30, pitch: -2, bend: -5, side: -4, hunch: 6, ...R(8, -2, 18, 0, 88, -10), ...L(-12, 9, 0, 50, 46, -2) }),
  at(12, E2, { px: 5, rfx: 18, yaw: 40, twist: 22 }, R(9, -2, 9, -4, 78, -14)), at(16, E2), at(23, STAND),
], { from: tap1 });
//   THREE  right round on his heel, his back to the mark for a blink, and down into it, the LEFT again, a knee over the floor, the coat a wheel after him
/** (the left wand held upright close before him as he goes round: it lags, and whips out last) */
const NEAR = (az: number): P => ({ lhIn: 0, lhx: 9, lhy: -7, lhz: -5, pAz: az, pEl: 74, le: -16 });
const S3: P = { ...STAND, yaw: 330, faceTurn: 364, wAz: 346, pAz: 366, lft: 374, lk: 370, rft: 314, rk: 326 };
const tap3 = move('tap3', [
  at(0, E2),
  at(2, { ...FL(-4, 3, 3, 20, 60, 50), ...PIVOT(18.6, -4.9, 18, 40, 34), px: 5, pz: -8, yaw: 84, twist: 40, pitch: 4, bend: 14, hunch: 12, faceTurn: 150, ...R(2, 6, 2, 60, 60, -16), ...NEAR(130) }),
  at(4, { ...FL(6, 9, 8, 24, 190, 170), ...BR(9, -1, 5, 26, 130, 120), px: 7, pz: -1, yaw: 184, twist: 34, pitch: 0, bend: 8, hunch: 10, faceTurn: 262, ...R(-4, 7, 9, 170, 70, -10), ...NEAR(230) }),
  at(6, { ...FL(20, 3, 5, 4, 330, 336), ...BR(-6, -1, 5, 34, 290, 306), px: 6, pz: -6, yaw: 276, twist: 24, pitch: 0, bend: 6, hunch: 10, faceTurn: 344, ...R(-6, -8, 11, 268, 74, -6), ...NEAR(316) }),
  at(7, { ...FL(33, 2, 0, 0, 364, 364), ...BR(-14, -2, 0, 52, 338, 342), px: 14, pz: -16.5, yaw: 306, twist: -28, pitch: 14, bend: 12, side: 4, hunch: 6, faceTurn: 360, ...L(21, 4.5, 3.5, 356, 4, 0), ...R(-12, -9, 14, 340, 136, 0) }),
  at(8, { ...FL(33, 2, 0, 0, 364, 364), ...BR(-14, -2, 0, 52, 338, 342), px: 11, pz: -15.6, yaw: 308, twist: -26, pitch: 4, bend: 2, side: 4, hunch: 4, faceTurn: 360, ...L(15, 1.5, 11, 362, 52, -10), ...R(-12, -9, 13, 340, 130, 0) }),
  at(10, { ...FL(32, 2, 0, 0, 364, 364), ...BR(-14, -2, 0, 48, 336, 340), px: 8, pz: -14, yaw: 312, twist: -22, pitch: -2, bend: -4, side: 4, hunch: 5, faceTurn: 362, ...L(12.5, 3, 13, 366, 78, -12), ...R(-11, -9, 9, 342, 116, -4) }),
  at(15, S3, { lfx: 20, rfx: -10, px: 1, pz: -7 }), at(22, S3),
], { from: tap2, whirl: (t) => (t < 0.3 ? 300 : 0) });

// AFTER THE SIXTH: both wands once round his fingers, crossed before his breast with a crack; the ring of sparks goes out from there (picture 8).
export const RELOAD_HIT = 8;
const CROSS: P = { ...FL(5, 3, 0, 0, 16, 12), ...BR(-5, -3, 0, 0, -26, -18), px: 0, pz: -5.5, yaw: 0, twist: 0, pitch: 4, bend: 6, hunch: 12, faceTurn: 0, faceUp: -4, pt: 0.2, ...R(12, 7.4, 1.5, 74, 58, -34), ...L(13, -7.4, 0, -74, 58, -34) };
const reload = move('reload', [
  at(0, STAND), at(3, { ...FL(7, 4, 0, 0, 16, 12), ...BR(-5, -4, 0, 0, -30, -22), px: -1, pz: -1.5, yaw: -4, twist: 0, pitch: -6, bend: -8, hunch: 4, faceUp: 6, ...R(3, -13, 3, -30, 60, -10), ...L(3, 13, 3, 30, 60, -10) }),
  at(7, { ...FL(7, 4, 0, 16, 16, 12), ...BR(-5, -4, 0, 16, -30, -22), px: 0, pz: 0, yaw: -2, twist: 0, pitch: -10, bend: -10, hunch: 2, faceUp: 8, gale: 1, ...R(1, -13, 9, -30, 74, -10), ...L(1, 13, 9, 30, 74, -10) }),
  at(8, CROSS, { gale: 1, draw: 1 }), at(10, CROSS, { gale: 1, draw: 0.8, pz: -6.4 }), at(13, CROSS, { gale: 1, draw: 0.3 }), at(16, CROSS, { gale: 1, pz: -4, yaw: -14, twist: -4, pt: 0.1 }, R(6, -11, -2, 0, 58, -14), L(12, 5, -2, 0, 40, -14)), at(20, STAND, { gale: 1 }),
], { from: stand });

// THE FAN: side-on and low, the right wand braced before his breast, and the left one beats on it like a stick on a drum, a shot to every beat.
const FAN: P = { ...FL(17, 1, 0, 0, 10, 8), ...BR(-13, -3, 0, 0, -52, -38), px: -1, pz: -11, yaw: -16, twist: -8, pitch: -3, bend: 8, side: -2, hunch: 14, faceTurn: 2, faceUp: -2, pt: 0.15 };
const RB = R(13, 6, -1.5, 2, 5, -20), UP3 = L(8, 5, 13, 10, 104, -4), DOWN = L(12.5, -5, 4.2, -44, 12, -8);
const hold = move('hold', [at(0, STAND), at(3, FAN, { pz: -12.5, px: -4, bend: 4 }, R(12, 4.5, -2, 2, 12, -20), L(2, 8, 12.5, 20, 112, -4)), at(5, FAN, RB, UP3)], { from: stand });
const hold_on = move('hold_on', [
  at(0, FAN, RB, UP3), at(1, FAN, { px: -2.6, bend: 4, twist: -11, draw: 1 }, R(10.5, 5.8, 0.4, 3, 15, -20), DOWN), at(2, FAN, { px: -1.8, bend: 7, draw: 0.3 }, RB, L(10.5, 0, 9, -14, 60, -6)), at(3, FAN, RB, UP3),
], { round: true, wind: () => [-210, 30, 30] });
const hold_end = move('hold_end', [at(0, FAN, RB, UP3), at(2, FAN, { px: -5, pitch: -12, bend: -6, pz: -11 }, R(13.5, -2, 6, 0, 70, -10), L(-4, 11, 4, 60, 70, -6)), at(6, FAN, { px: -5, pitch: -10, bend: -5, pz: -10 }, R(12.5, -4, 6, 0, 78, -10), L(-3, 11, 1, 50, 60, -6)), at(13, STAND)], { from: hold_on });

// THE ROLL: over his right shoulder, one hand on his hat, and up with both wands already out.
export const ROLL_GO = 9;
/** Curled up and turned `a` degrees over: his middle `h` over the floor. */
function curl(a: number, h: number, tight = 1): P {
  const c = Math.cos(a * D), n = Math.sin(a * D), turn = (x: number, z: number): [number, number] => [x * c + z * n, -x * n + z * c];
  const [bx, bz] = turn(-4.5, -8 * tight), hip = SL.ankle + SL.shank + SL.thigh, foot = (x: number, z: number): [number, number] => { const [X, Z] = turn(x, z); return [X, Math.max(0, h + Z - SL.ankle)]; };
  const [lx, lz] = foot(3, -14), [rx, rz] = foot(-1, -15.5);
  return { px: bx, py: 0, pz: h + bz - hip, pitch: a + 18, bend: 34, hunch: 26, yaw: -16, twist: -8, roll: 14, side: 8, faceTurn: -10, faceUp: -a - 40, lfx: lx, lfz: lz, lfp: a + 25, rfx: rx, rfz: rz, rfp: a + 35, lfy: -1, rfy: 1, lk: 4, rk: -4, lkUp: 40 - a, rkUp: 30 - a, pt: 0.35, rhIn: 0, rhx: 7, rhy: 1, rhz: 9, re: -20, wAz: -78, wEl: 8 - a * 0.02, lhIn: 0, lhx: 11, lhy: 9, lhz: -3, le: -30, pAz: 66, pEl: 0 };
}
const UPP: P = { ...FL(20, 2, 0, 0, 8, 8), ...BR(-10, -2, 0, 48, -10, -8), px: 5, pz: -14.5, yaw: -20, twist: -6, pitch: 8, bend: 8, hunch: 8, roll: 0, side: 0, faceTurn: 360 * 0, faceUp: -360, lkUp: -360, rkUp: -360, pt: 0.2, lfp: 360, rfp: 408 };
const roll = move('roll', [
  at(0, STAND, { pt: 0.1 }), at(1.5, { ...FL(12, 0, 0, 0, 6, 6), ...BR(-14, 0, 0, 50, -6, -6), px: 4, pz: -14, yaw: -18, twist: -6, pitch: 34, bend: 28, hunch: 16, faceUp: -20, pt: 0.3, ...R(4, -3, 9, -20, 40, -16), ...L(12, 0, -5, 0, -10, -8) }),
  at(3, curl(80, 17)), at(4.5, curl(150, 15)), at(6, curl(215, 13)), at(7.5, curl(285, 13.5)),
  at(9, { ...UPP, pitch: 366, ...L(17, 0, -1, 12, 6, -6), ...R(12, -5, 1, -14, 8, -10) }), at(10.5, { ...UPP, pz: -9, pitch: 360, ...L(18, 0, 1, 0, 2, -6), ...R(10, -6, 1, -6, 15, -10) }),
  at(13, { ...STAND, pitch: 355, faceUp: -358, lkUp: -360, rkUp: -360, lfp: 360, rfp: 360 }),
], { from: stand, travel: (t) => [117.6 * Math.min(1, t / 0.3), 0, 0] });

// THE GUNSLINGER'S DANCE. In: he folds down over his crossed wands. On: six beats to a turn, a shot to every beat and never the same way twice. Out:
// he stops dead, arms crossed.
/** Both wands crossed before his own breast, however it is turned. */
const crossed = (yaw: number, twist: number): P => ({ yaw, twist, rhIn: 0, rhx: 13, rhy: 7.4, rhz: -4, re: -34, wAz: yaw + twist + 72, wEl: 46, lhIn: 0, lhx: 14, lhy: -7.4, lhz: -5.5, le: -34, pAz: yaw + twist - 72, pEl: 46 });
const big_in = move('big_in', [at(0, STAND), at(4, CROSS, { ...crossed(-40, -20), pz: -13, pitch: 12, bend: 16, hunch: 16, pt: 0.5, faceUp: -20, lfx: 9, rfx: -8 }), at(7, CROSS, { ...crossed(-50, -24), pz: -14.5, pitch: 13, bend: 18, hunch: 16, pt: 0.5, faceUp: -20, draw: 0.8, lfx: 9, rfx: -8 }), at(9, CROSS, { ...crossed(-30, -14), pz: -9, pitch: 6, bend: 8, pt: 0.2, draw: 1, lfx: 9, rfx: -8 })], { from: stand });
export const BEAT = 4;
/** The beats: his turn is 60 degrees on at each. Hands from his shoulders by his own chest; `r`, `l`: how his wands point from there. `up`: how high he is; `go`: which of them speak. */
interface Beat { r: readonly [number, number, number, number, number]; l: readonly [number, number, number, number, number]; pz: number; pitch: number; bend: number; side: number; wide: number; go: 'r' | 'l' | 'rl'; air?: number }
export const BEATS: readonly Beat[] = [
  { r: [20, 2, 3, 6, 4], l: [-6, 14, 7, 92, 50], pz: -8, pitch: 8, bend: 8, side: 0, wide: 12, go: 'r' },            // before him, the whole arm
  { r: [1, -8, 17, -20, 78], l: [12, -8, -5, -62, 2], pz: -4, pitch: -4, bend: -4, side: -10, wide: 8, go: 'l' },      // under the raised arm, across him
  { r: [-7, 5, 13, 168, 24], l: [15, 8, -6, 30, -6], pz: -13, pitch: -14, bend: -16, side: 4, wide: 15, go: 'rl' },    // back over the shoulder, and before him at once
  { r: [0, -17, -9, -96, -14], l: [-2, 15, 12, 92, 40], pz: 2, pitch: 0, bend: 2, side: 14, wide: 6, go: 'rl', air: 7 }, // off the floor, one low and one high
  { r: [12, 7, -6, 44, 2], l: [2, 8, 17, 30, 80], pz: -6, pitch: 4, bend: 8, side: 10, wide: 10, go: 'r' },              // the right one under the left arm
  { r: [-3, -15, 5, -98, 38], l: [20, -1, 1, 0, 0], pz: -12, pitch: 10, bend: 12, side: 0, wide: 16, go: 'l' },       // down on it, the left before him
];
function dance(): Key3[] {
  const keys: Key3[] = [], foot = { l: [0, 0, 0] as number[], r: [0, 0, 0] as number[] };
  const set = (k: number, left: boolean): number[] => { const b = BEATS[k % 6], yaw = k * 60 + 24, y = (left ? 1 : -1) * b.wide * 0.75, x = (left ? 1 : -1) * b.wide * 0.68 * (k % 2 ? 1 : -1); return [x * Math.cos(yaw * D) - y * Math.sin(yaw * D), x * Math.sin(yaw * D) + y * Math.cos(yaw * D), yaw + (left ? 14 : -14)]; };
  foot.l = set(-2 + 6, true).map((v, i) => (i === 2 ? v - 360 : v)); foot.r = set(-1 + 6, false).map((v, i) => (i === 2 ? v - 360 : v));
  for (let k = 0; k <= 6; k++) {
    const b = BEATS[k % 6], yaw = k * 60, left = k % 2 === 0;
    foot[left ? 'l' : 'r'] = set(k, left);
    const pose = (kick: number, on: number): P => {
      const Y = yaw + on * 60, tw = 12, ch = Y + tw, up = (b.air ?? 0) * (1 - Math.min(1, on * 2.2));
      const spin = (f: number[]): number => f[2] + on * 30;
      return {
        px: 0, pz: b.pz + up * 0.5, yaw: Y, twist: tw, pitch: 0, bend: 0, faceTurn: ch + 14, faceUp: 0, hunch: 6, pt: 0.1,
        ...lean(ch, b.pitch + b.bend - kick * 5, b.side),
        rhIn: 0, rhx: b.r[0] - kick * 5 * Math.sign(b.r[0]) * (b.go !== 'l' ? 1 : 0), rhy: b.r[1], rhz: b.r[2] + kick * (b.go !== 'l' ? 5 : 0), wAz: ch + b.r[3], wEl: b.r[4] + kick * (b.go !== 'l' ? 34 : 0), re: -8,
        lhIn: 0, lhx: b.l[0] - kick * 5 * Math.sign(b.l[0]) * (b.go !== 'r' ? 1 : 0), lhy: b.l[1], lhz: b.l[2] + kick * (b.go !== 'r' ? 5 : 0), pAz: ch + b.l[3], pEl: b.l[4] + kick * (b.go !== 'r' ? 34 : 0), le: -8,
        lfx: foot.l[0], lfy: foot.l[1] - SL.stance, lfz: (left ? 0 : toes(22 * on)) + up, lfp: left ? 0 : 22 * on, lft: spin(foot.l), lk: spin(foot.l) - 4,
        rfx: foot.r[0], rfy: foot.r[1] + SL.stance, rfz: (left ? toes(22 * on) : 0) + up, rfp: left ? 22 * on : 0, rft: spin(foot.r), rk: spin(foot.r) + 4,
        draw: kick ? 1 : 0.4,
      };
    };
    keys.push({ at: k * BEAT * FR, pose: pose(0, 0) });
    if (k < 6) { keys.push({ at: (k * BEAT + 1) * FR, pose: pose(1, 0.1) }); keys.push({ at: (k * BEAT + 2.2) * FR, pose: { ...pose(0.5, 0.42), ...(left ? { rfz: 5 } : { lfz: 5 }) } }); }
  }
  // (wands by the short way from beat to beat)
  for (const f of ['wAz', 'pAz'] as const) for (let i = 1; i < keys.length; i++) { const p = keys[i].pose as Record<string, number>, was = (keys[i - 1].pose as Record<string, number>)[f]; p[f] -= 360 * Math.round((p[f] - was) / 360); }
  return keys;
}
/** Bent forward `f` and to his right `r` by his own chest, which is turned `ch`: told along the way he faces. */
function lean(ch: number, f: number, r: number): P {
  const c = Math.cos(ch * D), n = Math.sin(ch * D), F = f * c + r * n, S = -f * n + r * c;
  return { pitch: F * 0.4, bend: F * 0.6, roll: S * 0.4, side: S * 0.6 };
}
const big_on = move('big_on', dance(), { round: true, whirl: () => 1700 });
/** What each beat's shot is: the picture it leaves in, which wand. */
export const DANCE_SHOTS = Array.from({ length: 6 }, (_, k) => ({ at: k * BEAT, go: BEATS[k % 6].go }));
const DEAD: P = { ...FL(8, 5, 0, 0, 16, 12), ...BR(-8, -5, 0, 0, -24, -16), px: 0, pz: -7, yaw: 0, twist: 0, pitch: -4, bend: 2, hunch: 12, faceTurn: 0, faceUp: -10, pt: 0.42, ...R(11, 8.4, 0.5, 70, 62, -36), ...L(12, -8.4, -1, -70, 62, -36) };
const big_end = move('big_end', [
  at(0, { ...STAND, ...FL(10, 7, 0, 0, 20, 16), ...BR(-10, -7, 0, 0, -30, -20), pz: -12, yaw: -50, twist: -26, pitch: 6, bend: 10, ...R(2, -16, 4, -60, 20, -8), ...L(4, 15, 2, 80, 20, -8) }),
  at(2, DEAD, { pz: -12, bend: 12 }), at(4, DEAD, { pz: -8, bend: 3 }), at(17, DEAD, { pz: -6.4, pitch: -5 }), at(20, DEAD, { pz: -4.5, yaw: -14, twist: -4, pt: 0.2 }, R(6, -11, -2, 0, 58, -14), L(12, 5, -2, 0, 40, -14)), at(24, STAND),
], { from: big_on });

// STRUCK
const struck_f = move('struck_f', [
  at(0, STAND), at(1.5, STAND, { ...FL(6, 1, 1.5, 0, 14, 10), px: -8, pz: -5, yaw: -40, twist: -26, pitch: -20, bend: -20, hunch: -4, faceUp: 26, pt: -0.5 }, L(12, 7, 7, 40, 70, -10), R(4, -14, 9, -60, 70, -8)),
  at(4, STAND, { ...FL(3, 1, 0, 0, 14, 10), ...BR(-20, -3, 0, 0, -50, -38), px: -12, pz: -8.5, yaw: -36, twist: -18, pitch: 2, bend: 14, hunch: 18, faceUp: -10, pt: 0.2 }, L(12, 3, -3, 20, 30, -10), R(2, -9, -1, -20, 60, -10)),
  at(7, STAND, { ...FL(6, 1, 1, 0, 14, 10), ...BR(-14, -3, 0, 8, -50, -38), px: -7, pz: -5, pitch: 3, bend: 8 }), at(11, STAND),
], { from: stand });
const struck_b = move('struck_b', [
  at(0, STAND), at(1.5, STAND, { ...FL(12, 1, 2, 0, 12, 10), px: 5, pz: -6, yaw: -12, twist: 14, pitch: 12, bend: -26, hunch: -6, faceUp: 22, pt: -0.3 }, L(4, 12, 9, 60, 76, -8), R(-4, -13, 9, -60, 76, -8)),
  at(4, STAND, { ...FL(23, 1, 0, 0, 10, 8), ...BR(-8, -2, 0, 44, -20, -14), px: 12, pz: -9, yaw: -34, twist: -4, pitch: 16, bend: 22, hunch: 14, faceUp: -8 }, L(14, 4, -5, 14, 0, -10), R(2, -10, 2, -20, 40, -10)),
  at(7, STAND, { ...FL(16, 1, 0, 0, 12, 9), ...BR(-7, -2, 1, 12, -40, -30), px: 5, pz: -5.5, pitch: 6, bend: 10 }), at(11, STAND),
], { from: stand });

// HE FALLS: hit, two steps back; he sits down against nothing, as if a wall stood there; pushes the hat over his eyes with the end of a wand, and that is all.
const SIT: P = { ...FL(14, 3, 0, 0, 18, 12), ...BR(6, -3, 0, 0, -22, -14), px: -15, pz: -25.4, yaw: -8, twist: 0, pitch: -24, bend: 12, hunch: 16, faceTurn: 4, faceUp: 2, lkUp: 60, rkUp: 78, ...L(9, 6, -14, 16, 6, -10), ...R(6, -6, -13, -14, 4, -10) };
const fall = move('fall', [
  at(0, STAND), at(2, STAND, { px: -7, pz: -4, pitch: -16, bend: -16, hunch: -4, faceUp: 24, pt: -0.5, yaw: -20 }, L(8, 9, 9, 50, 70, -8), R(0, -13, 8, -50, 70, -8)),
  at(7, { ...FL(6, 2, 0, 0, 14, 10), ...BR(-14, -3, 0, 0, -30, -22), px: -11, pz: -8, yaw: -16, pitch: -8, bend: 8, hunch: 12, faceUp: 4, ...L(8, 8, -8, 30, 10, -8), ...R(4, -9, -6, -30, 20, -8) }),
  at(12, { ...FL(8, 3, 0, 0, 16, 12), ...BR(-3, -3, 0, 0, -26, -18), px: -14, pz: -11, yaw: -10, pitch: -16, bend: 10, hunch: 12, faceUp: 4, ...L(8, 8, -10, 26, 8, -8), ...R(4, -9, -8, -26, 14, -8) }),
  at(21, SIT, { pz: -23, lfx: 12, rfx: 3, lkUp: 40, rkUp: 55 }), at(24, SIT, { pitch: -20, bend: 18, faceUp: -8 }), at(28, SIT),
  at(35, SIT, { faceUp: 6 }, R(9, 1, 3, 70, 70, -20)), at(38, SIT, { faceUp: 4, pt: -0.1 }, R(9.5, 1.5, 5, 74, 76, -20)), at(43, SIT, { faceUp: -14, pt: 1 }, R(10.5, 2, 1.5, 76, 60, -20)),
  at(51, SIT, { faceUp: -20, pt: 1, bend: 16, out: 0.5 }), at(56, SIT, { faceUp: -24, faceTilt: 10, pt: 1, bend: 18, out: 1 }),
], { from: stand });

// IN TOWN: the wands crossed on his back, his arms folded, his weight on one leg; and a long slow walk, his thumb in his coat's edge.
const TOWN: P = { ...FL(6, 1.5, 0, 0, 20, 16), ...BR(-3, -1, 0, 0, -20, -14), px: -1, py: -1.6, pz: -2, yaw: -8, twist: 4, pitch: -4, bend: 2, side: -2, roll: 3, hunch: 8, faceTurn: 6, faceUp: 0, faceTilt: 4, pt: 0.1, ...R(10, 9.5, -7.5, 0, 0, -26), ...L(9.4, -9.5, -5.5, 0, 0, -26) };
const town_stand = move('town_stand', [at(0, TOWN), at(40, TOWN, { pz: -2.6, bend: 4, hunch: 10, faceTurn: -10, faceUp: -2 }), at(80, TOWN)], { round: true, bare: true, wind: breeze(80 / 30, 0.7) });
const town_walk = gait('town_walk', { long: 0.5333, reach: 14.5, push: 18.5, on: 0.344, lift: 4, off: 42 }, (w, b) => ({
  px: 0, pz: -4 - 1.1 * b, yaw: -7 * w, pitch: 5, twist: 11 * w, bend: 2, hunch: 9, faceUp: 0, faceTurn: 0, pt: 0.12,
  ...L(3.5 - 7 * w, 4.5, -18.5, 0, 0, -6), ...R(8, 5.5, -7, 0, 0, -24),
}), { travel: (t) => [SPEED * t, 0, 0], bare: true });

export const SL_MOVES: Record<string, SlMove> = { stand, stand_hat, stand_spin, run, town_stand, town_walk, tap1, tap2, tap3, reload, hold, hold_on, hold_end, roll, big_in, big_on, big_end, struck_f, struck_b, fall };

const DONE = new Map<SlMove, Map<string, Hung[]>>();
/** What hangs on him at every hundred-and-twentieth of a second of a move, from its start (a round one: once it has settled into its round). */
function hungOf(m: SlMove): Hung[] {
  let of = DONE.get(m);
  if (!of) DONE.set(m, (of = new Map()));
  let list = of.get('');
  if (list) return list;
  const c = new Cloth(SL), dt = 1 / 120, go = m.travel ?? ((): V3 => [0, 0, 0]);
  const n = Math.round(m.long / dt);
  list = [];
  if (m.round) {
    const each = go(m.long);
    const laps = Math.max(3, Math.ceil(3 / m.long));
    for (let lap = 0; lap < laps; lap++) for (let i = 0; i < n; i++) {
      const t = i * dt, w = go(t), here: V3 = [w[0] + each[0] * lap, w[1] + each[1] * lap, w[2] + each[2] * lap];
      c.step({ s: solve(SL, bonesAt(m.keys, SL_REST, t)), at: here, wind: m.wind?.(t), whirl: m.whirl?.(t) }, dt);
      if (lap === laps - 1) list.push(c.hung(here));
    }
  } else {
    // (what he did before it: the move it comes out of, or he stood in its first pose)
    const b = m.from, end = b ? go2(b, b.long) : ([0, 0, 0] as V3);
    // (a round one: as many rounds of it as his coat needs to settle; and if that one comes out of another, only its own pose is known)
    const once = b ? Math.round(b.long / dt) : 180, laps = b?.round ? Math.max(1, Math.ceil(1.6 / b.long)) : 1, before = once * laps;
    if (b && !b.round) for (let i = 0; i < 150; i++) { const w = go2(b, 0); c.step({ s: solve(SL, bonesAt(b.keys, SL_REST, 0)), at: [w[0] - end[0], w[1] - end[1], w[2] - end[2]] }, dt); }
    for (let i = 0; i < before; i++) { const t = b ? (i % once) * dt : 0, lap = Math.floor(i / once) - laps + 1, w0 = b ? go2(b, t) : end, w: V3 = [w0[0] + end[0] * lap, w0[1] + end[1] * lap, w0[2]]; c.step({ s: solve(SL, bonesAt((b ?? m).keys, SL_REST, t)), at: [w[0] - end[0], w[1] - end[1], w[2] - end[2]], wind: b?.wind?.(t), whirl: b?.whirl?.(t) }, dt); }
    for (let i = 0; i <= n; i++) { const t = i * dt; c.step({ s: solve(SL, bonesAt(m.keys, SL_REST, t)), at: go(t), wind: m.wind?.(t), whirl: m.whirl?.(t) }, dt); list.push(c.hung(go(t))); }
  }
  of.set('', list);
  return list;
}
const go2 = (m: SlMove, t: number): V3 => m.travel?.(t) ?? [0, 0, 0];

/** He at a moment of a move. */
export function stateAt(m: SlMove, t: number): SlState {
  const q: Posed = bonesAt(m.keys, SL_REST, m.round ? ((t % m.long) + m.long) % m.long : t), all = hungOf(m);
  const i = Math.round((m.round ? ((t % m.long) + m.long) % m.long : Math.min(t, m.long)) * 120);
  return { q, s: solve(SL, q), hung: all[Math.min(all.length - 1, i)], bare: m.bare };
}
