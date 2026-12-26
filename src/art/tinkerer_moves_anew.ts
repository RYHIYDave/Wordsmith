// THE TINKERER'S NEW MOVES (the old six move, her part): three tosses, the whistle, her roll, SALVO, struck, her fall. Numbers only: bones by keys, thirty
// pictures a second; x is the way she faces, y to her left. Painted by art/tinkerer_moves_anew_paint.ts with her own painter (art/tinkerer_anew.ts).
// Her stance, her run, her lengths and her wrench in her RIGHT hand are today's. WHEN a blow lands is the rules' own time: a toss leaves her hand 0.22 s
// after the thumb (picture 7), the whistle calls at 0.28 s (picture 8).
import { TINKERER_BODY as B, tinkererStance } from '../dev/sculpt_tinkerer';
import { FORE, foreStand, tinkerPose } from '../dev/tinkerer_moves';
import { add, bonesAt, cross, dot, len, mul, norm, solve, sub } from './skeleton';
import type { Bones, Key3, Posed, Skeleton, V3 } from './skeleton';

export const FR = 1 / 30, D = Math.PI / 180;
/** What a pose of hers says over and above her bones. */
export interface More {
  /** Her wrench: the way it runs from her fist (round to her left, up), `wc` 0 on the floor's measure, 1 on her chest's own; `over` 1: laid on her shoulder as she stands. */
  az: number; el: number; wc: number; over: number;
  /** The rocket pod: 0 in her pack, 1 on her left shoulder; how far unfolded (0 to 3); how far shot empty; the way it points. */
  pod: number; open: number; spent: number; paz: number; pel: number;
  /** Her goggles down over her eyes; her left eye shut; the light in her vials. */
  gog: number; wink: number; dim: number;
}
export type P = Partial<Bones> & Partial<More>;
const MORE: More = { az: FORE.az, el: FORE.el, wc: 0, over: 0, pod: 0, open: 0, spent: 0, paz: 0, pel: 0, gog: 0, wink: 0, dim: 0 };
export interface Move {
  name: string; n: number; keys: Key3[]; round?: boolean;
  /** The picture the blow lands in; the first after which the next may begin. */
  hit?: number; next?: number;
  /** Pictures (from, to) a vial is in her left fist; two fingers of it are at her mouth; it is open and points. */
  vial?: [number, number]; whistle?: [number, number]; point?: [number, number];
  /** Pictures her laser lamp is in her left fist, pointing the way she faces; `lampUp`: how far it still hangs (degrees below level), by the picture. */
  lamp?: [number, number]; lampUp?: (f: number) => number;
  /** Tools in the air: each a kind, thrown from a place at a picture, and where it is at another. */
  tools?: { kind: number; f0: number; f1: number; a: V3; b: V3; high: number; spin: number }[];
  /** The tool caught, in her left fist from this picture to that. */
  caught?: [number, number];
  /** How far the game has carried her at a time (her hair feels it). */
  way?: (t: number) => number;
  /** What she did before it: her hair comes out of that. */
  from?: Move;
}

/** HOW SHE STANDS: the first picture of her stand as it is in the game. */
export const STAND = tinkerPose(foreStand(), 0) as unknown as Bones;
const FIELDS = ['px', 'py', 'pz', 'yaw', 'pitch', 'roll', 'twist', 'bend', 'side', 'hunch', 'shrug', 'faceTurn', 'faceUp', 'faceTilt', 'lhx', 'lhy', 'lhz', 'rhx', 'rhy', 'rhz', 'le', 're',
  'lfx', 'lfy', 'lfz', 'lfp', 'lft', 'rfx', 'rfy', 'rfz', 'rfp', 'rft', 'lk', 'rk', 'lkUp', 'rkUp', ...Object.keys(MORE)] as string[];

/** (an ankle lifted as the heel comes up `deg` over the ball of the foot) */
export const toes = (deg: number): number => B.ball * Math.sin(deg * D) + B.ankle * (Math.cos(deg * D) - 1);
/** The keys made into one flowing way (no key a stop, no swing past a key), her hands told on her chest's own measure. */
function flow(keys: { f: number; p: P }[], round = false, steps = true): Key3[] {
  const whole = keys.map(({ p }) => {
    const q = { ...STAND, hunch: 0, shrug: 0, ...MORE, ...p } as unknown as Record<string, number>, s = solve(B, q as unknown as Posed);
    const on = (h: V3, sh: V3): V3 => { const v = sub(h, sh); return [dot(v, s.chest[0]), dot(v, s.chest[1]), dot(v, s.chest[2])]; };
    const l = on(s.handL, s.shoulderL), r = on(s.handR, s.shoulderR);
    return { ...q, lhx: l[0], lhy: l[1], lhz: l[2], rhx: r[0], rhy: r[1], rhz: r[2] } as Record<string, number>;
  });
  const T0 = keys.map((k) => k.f * FR), n0 = keys.length, long = T0[n0 - 1] - T0[0];
  const T = round ? [...T0.slice(0, -1).map((t) => t - long), ...T0, ...T0.slice(1).map((t) => t + long)] : T0, n = T.length;
  const Y: Record<string, number[]> = {}, M: Record<string, number[]> = {};
  for (const f of FIELDS) {
    const y0 = whole.map((p) => p[f] ?? 0), y = round ? [...y0.slice(0, -1), ...y0, ...y0.slice(1)] : y0;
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
    const h = T[i + 1] - T[i], u = (t - T[i]) / h, pose: Record<string, number> = { lhIn: 0, rhIn: 0 };
    for (const f of FIELDS) pose[f] = (2 * u ** 3 - 3 * u * u + 1) * Y[f][i] + (u ** 3 - 2 * u * u + u) * h * M[f][i] + (3 * u * u - 2 * u ** 3) * Y[f][i + 1] + (u ** 3 - u * u) * h * M[f][i + 1];
    out.push({ at: t, ease: 'lin', pose: pose as P });
  }
  // (A FOOT THAT GOES SOMEWHERE IS LIFTED: where a foot that stands would be drawn along the floor, it takes a small step there instead: the Gunslinger's rule)
  if (steps) for (const [x, y, z, h] of [['lfx', 'lfy', 'lfz', 'lfp'], ['rfx', 'rfy', 'rfz', 'rfp']] as const) {
    const v = (j: number, f: string): number => (out[j].pose as Record<string, number>)[f], up = (j: number): number => v(j, z) - (v(j, h) > 0 ? toes(Math.min(80, v(j, h))) : 0);
    for (let a = 0; a < N; a++) {
      let b = a;
      while (b < N && Math.hypot(v(b + 1, x) - v(b, x), v(b + 1, y) - v(b, y)) > 0.1 && (b === a || (v(b + 1, x) - v(b, x)) * (v(b, x) - v(b - 1, x)) + (v(b + 1, y) - v(b, y)) * (v(b, y) - v(b - 1, y)) > 0)) b++;
      const far = Math.hypot(v(b, x) - v(a, x), v(b, y) - v(a, y));
      if (far > 1.2 && b - a > 1) { const high = Math.min(3.4, 1.4 + far * 0.2); for (let j = a + 1; j < b; j++) (out[j].pose as Record<string, number>)[z] += Math.max(0, high * Math.sqrt(Math.sin((Math.PI * (j - a)) / (b - a))) - Math.max(0, up(j))); }
      a = Math.max(a, b);
    }
  }
  return out;
}
export const at = (f: number, ...p: P[]): { f: number; p: P } => ({ f, p: Object.assign({}, ...p) as P });
export const move = (name: string, keys: { f: number; p: P }[], more: Partial<Move> = {}): Move => ({ name, n: keys[keys.length - 1].f + (more.round ? 0 : 1), ...more, keys: flow(keys, more.round, !/^(roll|fall|big_go|big_walk.*)$/.test(name)) });

// THE FORWARD RULE (the owner, 24 Dec 2026; docs/audit/2026-12-23/HELPERS.md 27; measured by tools/tinkerer_fore_check.ts): her wrench hand stays before her
// hip or her chest and her wrench's head points where she faces; it is never flung out behind her or to her side against a throw, as it was.
const ahead = (az: number): number => { const a = ((az % 360) + 540) % 360 - 180; return Math.abs(a) > 90 ? FORE.az : Math.max(-22, Math.min(22, a)); };
/** A hand from its own shoulder by the way SHE faces (forward, to her left, up), its elbow's swing. */
export const L = (x: number, y: number, z: number, e = 0): P => ({ lhIn: 1, lhx: x, lhy: y, lhz: z, le: e });
/** Her wrench hand, kept before her: no further back than her hip, no further out than her shoulder; `RF`: as it is told (she is flung). */
const RF = (x: number, y: number, z: number, e = 0): P => ({ rhIn: 1, rhx: x, rhy: y, rhz: z, re: e });
export const R = (x: number, y: number, z: number, _e = 0): P => RF(Math.max(8, x), Math.max(-1.5, Math.min(1, y)), Math.min(-6, z), 65);
/** The same on her chest's own measure. */
const LC = (x: number, y: number, z: number, e = 0): P => ({ lhIn: 0, lhx: x, lhy: y, lhz: z, le: e });
const RCF = (x: number, y: number, z: number, e = 0): P => ({ rhIn: 0, rhx: x, rhy: y, rhz: z, re: e });
export const RC = (x: number, y: number, z: number, _e = 0): P => RCF(Math.max(7, x), Math.max(-0.5, Math.min(1, y)), Math.min(-8.5, z), 12);
/** Her wrench's way from her fist (`WF`: as it is told). */
const WF = (az: number, el: number): P => ({ az, el, wc: 0, over: 0 });
export const W = (az: number, el: number): P => WF(ahead(az), Math.max(8, Math.min(62, el)));
const WC = (az: number, el: number): P => ({ az, el, wc: 1, over: 0 });
export const FL = (x: number, y: number, z = 0, heel = 0, turn = 20, knee = 18): P => ({ lfx: x, lfy: y, lfz: z + (heel > 0 ? toes(heel) : 0), lfp: heel, lft: turn, lk: knee });
export const BR = (x: number, y: number, z = 0, heel = 0, turn = -20, knee = -18): P => ({ rfx: x, rfy: y, rfz: z + (heel > 0 ? toes(heel) : 0), rfp: heel, rft: turn, rk: knee });

// ---------------------------------------------------------------------------------------------
// THE TAP: a vial, three ways. Her wrench stays before her hip, its head forward.
export const TAP_HIT = 7;
/** ONE, UNDERHAND FROM THE HIP: she drops, winds right round to her left with the vial low behind her, and bowls it up and out, one long stride under it. */
const E1: P = { ...FL(12, 2, 0, 0, 14, 12), ...BR(-9, -2, 0, 20, -30, -24), px: 2, pz: -4.5, yaw: -26, twist: -10, pitch: 4, bend: 2, side: 4, faceTurn: -8, faceUp: 6, faceTilt: -4, ...L(10, 6, 0, 45), ...RC(2, -7, -4, 50), ...W(196, 34) };
const tap1 = move('tap1', [
  at(0, {}),
  at(2, { ...FL(5, 3, 1.5, 0, 26, 24), ...BR(-6, -2, 0, 0, -26, -22), px: -3, pz: -6, yaw: 16, twist: 20, pitch: 4, bend: 12, side: -2, faceTurn: -4, faceUp: 4, ...L(-8, 7, -13, -6), ...RC(5, -9, -2, 40), ...W(-90, 62) }),
  at(5, { ...FL(4, 3, 4, -8, 30, 26), ...BR(-9, -3, 0, 0, -28, -26), px: -6, pz: -10.5, yaw: 34, twist: 32, pitch: 10, bend: 18, side: -6, hunch: 6, faceTurn: 0, faceUp: 6, faceTilt: 6, ...L(-17, 5, -6, 10), ...R(12, -10, 9, 20), ...W(24, 58) }),
  at(6, { ...FL(15, 2, 3, -10, 20, 16), ...BR(-10, -3, 0, 20, -24, -20), px: 3, pz: -10, yaw: 8, twist: 14, pitch: 12, bend: 14, side: -2, hunch: 4, faceTurn: 0, faceUp: 6, ...L(-19, 6, -5, 6), ...R(3, -16, 9, 20), ...W(-70, 44) }),
  at(7, { ...FL(24, 1, 0, 0, 8, 8), ...BR(-12, -2, 0, 48, -16, -12), px: 13, pz: -6.5, yaw: -40, twist: -32, pitch: 6, bend: -4, side: 6, faceTurn: 2, faceUp: 12, faceTilt: -4, ...L(17.5, 2, 10.5, 0), ...R(-14, -11, -5, 10), ...W(204, 2) }),
  at(8.4, { ...FL(24, 1, 0, 0, 8, 8), ...BR(-12, -2, 3, 58, -16, -12), px: 14, pz: -4, yaw: -48, twist: -38, pitch: -2, bend: -12, side: 8, faceTurn: 2, faceUp: 18, faceTilt: -6, ...L(9, 1, 18, 0), ...R(-15, -10, 7, 10), ...W(214, 4) }),
  at(11, { ...FL(20, 1.5, 0, 0, 10, 9), ...BR(-10, -2, 0, 40, -22, -16), px: 9, pz: -4, yaw: -42, twist: -28, pitch: -2, bend: -8, side: 7, faceTurn: 0, faceUp: 12, faceTilt: -8, ...L(9, 0, 13, 0), ...RC(-4, -11, -2, 30), ...W(208, 20) }),
  at(15, E1), at(22),
], { hit: 7, next: 15, vial: [2, 6.9] });
/** TWO, OVER THE SHOULDER: a pitcher's: the front knee up, the back bent like a bow, and the whole of her comes over the front foot, the back leg flying up. */
const E2: P = { ...FL(14, 2, 0, 0, 10, 10), ...BR(-4, -3, 0, 14, -26, -20), px: 4, pz: -5, yaw: -22, twist: -12, pitch: 8, bend: 12, side: 2, faceTurn: -8, faceUp: 6, ...L(10, 1, -8, 45), ...RC(3, -6, -2, 60), ...W(190, 44) };
const tap2 = move('tap2', [
  at(0, E1),
  at(2.4, { ...FL(8, 2, 6, 6, 14, 14), ...BR(-9, -3, 0, 0, -44, -34), px: -4, pz: -3, yaw: 24, twist: 24, pitch: -8, bend: -10, side: 2, faceTurn: -2, faceUp: 6, ...L(-2, 11, 9, 0), ...R(12, -7, 3, 20), ...W(10, 50) }),
  at(5, { ...FL(9, 2, 15, 18, 14, 14), ...BR(-9, -3, 0, 8, -48, -38), px: -7, pz: -3.6, yaw: 40, twist: 36, pitch: -16, bend: -18, side: 4, faceTurn: 0, faceUp: 8, faceTilt: 6, ...L(-13, 5, 12, 0), ...R(17, -4, 5, 10), ...W(0, 30) }),
  at(6, { ...FL(22, 1, 5, -10, 8, 8), ...BR(-10, -3, 0, 30, -30, -22), px: 4, pz: -4, yaw: 16, twist: 14, pitch: -4, bend: -14, side: 0, faceTurn: 0, faceUp: 6, ...L(-17, 6, 9, 0), ...R(9, -16, 6, 10), ...W(-50, 40) }),
  at(7, { ...FL(26, 1, 0, 0, 6, 6), ...BR(-14, -3, 5, 66, -14, -8), px: 17, pz: -7, yaw: -36, twist: -34, pitch: 20, bend: 12, side: -4, faceTurn: 2, faceUp: 2, ...L(18, 0, 6, 0), ...RF(10, 4.5, -7, 65), ...W(214, 46) }),
  at(8.4, { ...FL(26, 1, 0, 0, 6, 6), ...BR(-13, -3, 17, 84, -10, -4), px: 20, pz: -8.5, yaw: -46, twist: -42, pitch: 32, bend: 20, side: -6, faceTurn: 0, faceUp: 8, rkUp: -10, ...L(9, -9, -14, 0), ...R(-12, -11, 9, 10), ...W(200, 52) }),
  at(11, { ...FL(24, 1, 0, 0, 7, 7), ...BR(-9, -3, 12, 60, -14, -10), px: 16, pz: -7.5, yaw: -42, twist: -34, pitch: 22, bend: 18, side: -4, faceTurn: -4, faceUp: 8, ...L(5, -10, -13, 6), ...RC(-5, -9, 1, 40), ...W(200, 50) }),
  at(15, E2), at(22),
], { hit: 7, next: 15, vial: [1.5, 6.9] });
/** THREE, SLAMMED DOWN BEFORE HER: up on her toes, the vial high over her head in her fist, and the whole of her drops behind it. (It was flicked out behind her
 * back without looking: against the forward rule.) */
const E3: P = { ...FL(16, 3, 0, 0, 14, 12), ...BR(-6, -3, 0, 22, -26, -20), px: 5, pz: -8, yaw: -18, twist: -10, pitch: 10, bend: 16, side: 2, faceTurn: -4, faceUp: 4, faceTilt: 4, ...L(11, 1, -9, 0), ...RC(7, 0, -10), ...W(0, 34) };
const tap3 = move('tap3', [
  at(0, E2),
  at(2.6, { ...FL(9, 2, 0, 10, 14, 14), ...BR(-3, -3, 0, 20, -26, -22), px: 1, pz: -7, yaw: 6, twist: 8, pitch: 6, bend: 16, side: 0, faceTurn: 0, faceUp: 0, ...L(1, 7, -3, 0), ...RC(7, 0, -9), ...W(0, 46) }),
  at(5, { ...FL(6, 3, 4, 34, 18, 16), ...BR(-5, -3, 0, 42, -24, -18), px: -4, pz: 0.6, yaw: 22, twist: 20, pitch: -14, bend: -18, side: 0, shrug: 0.4, faceTurn: 0, faceUp: 10, ...L(-9, 4, 16, 0), ...RC(8, 0, -8), ...W(0, 58) }),
  at(6, { ...FL(18, 2, 5, -8, 12, 12), ...BR(-8, -3, 0, 44, -22, -16), px: 1, pz: -2, yaw: 14, twist: 14, pitch: -8, bend: -12, side: 0, shrug: 0.2, faceTurn: 0, faceUp: 4, ...L(-8, 3, 17, 0), ...RC(8, 0, -9), ...W(0, 48) }),
  at(7, { ...FL(24, 2, 0, 0, 10, 10), ...BR(-10, -3, 0, 50, -18, -12), px: 13, pz: -14, yaw: -20, twist: -18, pitch: 24, bend: 22, side: 0, shrug: 0, faceTurn: 0, faceUp: -2, ...L(17, 0, -5, 0), ...RC(7, 0, -9), ...W(0, 22) }),
  at(8.4, { ...FL(24, 2, 0, 0, 10, 10), ...BR(-10, -3, 0, 54, -18, -12), px: 14, pz: -17, yaw: -24, twist: -22, pitch: 28, bend: 26, side: 0, faceTurn: 0, faceUp: 0, ...L(13, -1, -13, 0), ...RC(7, 0, -9), ...W(0, 18) }),
  at(11, { ...FL(22, 2, 0, 0, 11, 11), ...BR(-9, -3, 0, 40, -22, -16), px: 11, pz: -13, yaw: -22, twist: -16, pitch: 20, bend: 20, side: 0, faceTurn: 0, faceUp: 4, ...L(12, 0, -11, 0), ...RC(7, 0, -9), ...W(0, 26) }),
  at(16, E3), at(23),
], { hit: 7, next: 16, vial: [1, 6.9] });

// ---------------------------------------------------------------------------------------------
// THE HOLD: two fingers in her mouth and a whistle that lifts her onto her toes; and the arm goes out to where he shall go, all of her behind it.
export const HOLD_HIT = 8;
/** (her left fist at the corner of her mouth, however she stands) */
function atMouth(p: P, out = 4.6, down = 2.2): P {
  const s = solve(B, { ...STAND, ...p } as unknown as Posed), [f, l, u] = s.face, m = add(s.head, add(mul(f, B.headR[0] * 0.95 + out * 0.55), add(mul(l, out * 0.62), mul(u, -B.headR[2] * 0.46 - down))));
  const v = sub(m, s.shoulderL); return { ...p, ...L(v[0], v[1], v[2], -30) };
}
const hold = move('hold', [
  at(0),
  at(2.5, atMouth({ ...FL(5, 3, 0, 4, 24, 20), ...BR(-5, -3, 0, 6, -24, -20), px: -2, pz: -6, yaw: -8, twist: 0, pitch: 6, bend: 14, side: 0, faceTurn: -8, faceUp: -4, ...RC(4, -5, -5, 60), ...W(186, 60) })),
  at(5, atMouth({ ...FL(5, 3, 0, 34, 24, 18), ...BR(-5, -3, 0, 36, -24, -18), px: -2, pz: 0.4, yaw: 8, twist: 10, pitch: -10, bend: -16, side: 0, shrug: 0.5, faceTurn: 0, faceUp: 22, faceTilt: 0, ...RC(-2, -10, -2, 40), ...W(196, 34) })),
  at(6.4, atMouth({ ...FL(5, 3, 0, 36, 24, 18), ...BR(-5, -3, 0, 38, -24, -18), px: -3, pz: 0.6, yaw: 12, twist: 14, pitch: -12, bend: -18, side: 0, shrug: 0.6, faceTurn: 0, faceUp: 24, faceTilt: 0, ...RC(-3, -11, -1, 40), ...W(200, 30) })),
  at(8, { ...FL(23, 1, 0, 0, 6, 6), ...BR(-12, -3, 0, 40, -24, -16), px: 12, pz: -8, yaw: -36, twist: -30, pitch: 14, bend: 6, side: 2, faceTurn: 0, faceUp: 4, ...L(20.5, 2, 3.5, 0), ...R(-11, -11, 13, 10), ...W(200, 60) }),
  at(9.4, { ...FL(23, 1, 0, 0, 6, 6), ...BR(-12, -3, 0, 46, -24, -16), px: 14, pz: -9, yaw: -38, twist: -34, pitch: 18, bend: 8, side: 2, faceTurn: 0, faceUp: 4, ...L(20.5, 1.5, 2.5, 0), ...R(-11, -10, 14, 10), ...W(196, 66) }),
  at(15, { ...FL(21, 1, 0, 0, 8, 8), ...BR(-10, -3, 0, 30, -26, -18), px: 10, pz: -6.5, yaw: -34, twist: -26, pitch: 8, bend: 4, side: 3, faceTurn: -2, faceUp: 8, faceTilt: -6, ...L(19, 2, 5, 0), ...RC(-7, -10, 5, 30), ...W(198, 58) }),
  at(19, { ...FL(9, 2, 2, 0, 16, 14), ...BR(-6, -3, 0, 14, -24, -20), px: 3, pz: -3.4, yaw: -24, twist: -14, pitch: 1, bend: 6, side: 6, faceTurn: -16, faceUp: 8, faceTilt: 4, ...L(8, 4, -10, 0), ...RC(1, -5, -2, 60), ...W(190, 44) }),
  at(25),
], { hit: 8, next: 16, whistle: [2.2, 6.9], point: [7.4, 17] });

// ---------------------------------------------------------------------------------------------
// THE ROLL: a tumble over her right shoulder, the wrench hugged across her; everything flies out of her pockets, and she snatches the last of it as she comes up.
export const ROLL_WAY = 3 * (32 / Math.sqrt(2 / 3));
const HUG: P = { ...RCF(10, 1, -6.5, 30), ...WC(74, 26), ...LC(9.5, -2, -5, 20) };
function over(f: number, a: number, high: number, tuck: number, x = 0): { f: number; p: P } {
  const t = a + 22, c = [Math.sin(t * D) * 9.5, Math.cos(t * D) * 9.5], hip = B.ankle + B.shank + B.thigh, px = x - c[0], pz = high - c[1] - hip, w = (a + 20) * D;
  const foot = (fw: number, dn: number): [number, number] => [px + fw * Math.cos(w) - dn * Math.sin(w), pz + hip - fw * Math.sin(w) - dn * Math.cos(w)];
  const [lx, lz] = foot(9 + tuck * 7, 20 - tuck * 9), [rx, rz] = foot(5 + tuck * 7, 21 - tuck * 8);
  return at(f, { px, pz, pitch: a, bend: 22 + tuck * 22, hunch: 12 * tuck, yaw: 12, twist: 6, roll: 16 * Math.sin(Math.min(180, a) * D), side: 0, faceUp: -(a + 38 + tuck * 10), faceTurn: 0, faceTilt: 0, ...HUG,
    lfx: lx, lfy: 0.4, lfz: Math.max(a < 90 ? toes(Math.min(80, a * 0.9)) : 0, lz - B.ankle), lfp: a * 0.9, lft: 8, lk: 10, lkUp: -a - 10, rfx: rx, rfy: -0.4, rfz: Math.max(a < 90 ? toes(Math.min(80, a * 0.9)) : 0, rz - B.ankle), rfp: a * 0.9, rft: -8, rk: -10, rkUp: -a - 10 });
}
/** (a whole turn on: the same pose) */
const ON: P = { faceUp: -360 + STAND.faceUp, lkUp: -360, rkUp: -360, lfp: 360 + STAND.lfp, rfp: 360 + STAND.rfp };
const UP9: P = { ...ON, ...FL(12, 2, 0, 0, 16, 14), ...BR(-12, -3, 0, 40, -18, -14), lfp: 360, rfp: 400, px: -1, pz: -14, yaw: -10, twist: 4, pitch: 372, bend: 14, side: 0, faceTurn: 0, faceUp: -336, ...RC(2, -9, 1, 40), ...WC(160, 70) };
const UP11: P = { ...ON, ...FL(12, 2, 0, 0, 16, 14), ...BR(-10, -3, 0, 26, -18, -14), lfp: 360, rfp: 386, px: 1, pz: -7, yaw: -12, twist: -12, pitch: 358, bend: -4, side: 4, faceTurn: 0, faceUp: -332 };
/** Where her left fist snatches the last tool, on the floor's measure. */
const CATCH: V3 = [19, 6, 57];
const roll = move('roll', [
  at(0), over(1, 40, 25, 0.3, 4), over(2, 88, 19.5, 0.8, 4), over(3, 132, 17.5, 1, 2), over(4, 178, 17.5, 1, 0), over(5, 224, 17.5, 1, 0), over(6, 268, 17.5, 1, 0), over(7, 308, 19.5, 0.8, 0),
  at(9, UP9, L(11, 5, 8, 0)), at(10.4, UP11, L(13.5, 1, 13.5, 0), RC(2, -7, -3, 60), W(186, 40)), at(12, { ...ON, pitch: 360 }),
], {
  caught: [10, 12.6], way: (t) => ROLL_WAY * Math.min(1, t / 0.3),
  tools: [
    { kind: 0, f0: 1.2, f1: 8, a: [-4, 8, 26], b: [-20, 11, 1], high: 30, spin: 640 },
    { kind: 1, f0: 1.8, f1: 8.6, a: [0, 4, 30], b: [-3, -15, 1], high: 34, spin: -800 },
    { kind: 2, f0: 2.4, f1: 9.2, a: [2, 6, 30], b: [-14, -6, 1], high: 26, spin: 520 },
    { kind: 3, f0: 2.4, f1: 10, a: [4, 6, 32], b: CATCH, high: 13, spin: 900 },
  ],
});

// ---------------------------------------------------------------------------------------------
// SALVO. The pod comes up out of her pack over her left shoulder on its arm and drops there: she gives under it. With each mark another bank of it unfolds
// and she goes deeper under it, the wrench before her hip, one eye shut. Let go: it throws her back on her heels.
export const POD_R = 2.45;
/** The pod: its middle from her left shoulder, by the way it points. */
export function podFrame(s: Skeleton, q: Posed & More): { c: V3; x: V3; y: V3; z: V3 } {
  const a = q.paz * D, e = q.pel * D, x: V3 = [Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)], y = norm(cross([0, 0, 1], x), [0, 1, 0]), z = cross(x, y);
  const on = add(s.shoulderL, add(mul(x, 1.5), add(mul(y, 4.8), mul(z, 2.2 + 2.1 * POD_R)))), [cf, , cu] = s.chest, k = q.pod;
  const pack = add(s.back, add(mul(cf, -6.5), mul(cu, 1.5)));
  // (up out of the pack and over in an arc)
  const mid = add(mul(add(pack, on), 0.5), [0, 0, 24]), c = add(mul(pack, (1 - k) * (1 - k)), add(mul(mid, 2 * k * (1 - k)), mul(on, k * k)));
  return { c, x, y, z };
}
/** (her left fist on the grip under its front) */
function onPod(p: P): P {
  const q = { ...STAND, ...MORE, ...p } as unknown as Posed & More, s = solve(B, q), { c, x, y, z } = podFrame(s, { ...q, pod: 1 });
  const v = sub(add(c, add(mul(x, 6.5), add(mul(y, 0.6), mul(z, -2.1 * POD_R - 2.6)))), s.shoulderL);
  return { ...p, ...L(v[0] - 1.6, v[1], v[2], 30), pod: 1 };
}
const S1 = (b = 0): P => onPod({ ...FL(11, 3, 0, 0, 16, 14), ...BR(-9, -3, 0, 0, -36, -28), px: 0, pz: -6.5 - b, yaw: -24, twist: -10, pitch: 3, bend: 6 + b, side: -5, faceTurn: 0, faceUp: 2, faceTilt: 6, wink: 1, ...RC(-4, -9, -9, 30), ...W(206, 4 + b * 3), open: 1, paz: 0, pel: 5 - b });
const S2 = (b = 0): P => onPod({ ...FL(15, 3, 0, 0, 14, 12), ...BR(-14, -4, 0, 4, -42, -32), px: 0, pz: -11 - b, yaw: -30, twist: -14, pitch: 7, bend: 9 + b, side: -7, hunch: 4, faceTurn: 0, faceUp: 0, faceTilt: 8, wink: 1, ...R(-12, -10, 2, 20), ...W(200, 14 + b * 3), open: 2, paz: 0, pel: 7 - b });
const S3 = (b = 0): P => onPod({ ...FL(20, 3, 0, 0, 12, 10), ...BR(-21, -5, 0, 14, -46, -34), px: 0, pz: -16.5 - b, yaw: -36, twist: -18, pitch: 11, bend: 11 + b, side: -9, hunch: 6, faceTurn: 0, faceUp: -2, faceTilt: 8, wink: 1, ...R(-15, -11, 8, 10), ...W(196, 30 + b * 4), open: 3, paz: 0, pel: 10 - b });
const big_in = move('big_in', [
  at(0),
  at(3, { ...FL(6, 3, 0, 0, 20, 18), ...BR(-6, -3, 0, 0, -28, -22), px: 2, pz: -6, yaw: -10, twist: 0, pitch: 10, bend: 16, side: 2, faceTurn: 0, faceUp: 0, ...L(9, 6, -6, 0), ...RC(1, -7, -5, 50), ...W(196, 34), pod: 0, open: 0, pel: 70 }),
  at(6, { ...FL(9, 3, 0, 10, 18, 16), ...BR(-6, -3, 0, 14, -32, -24), px: 1, pz: -1.5, yaw: -14, twist: -4, pitch: -4, bend: -4, side: 0, faceTurn: 8, faceUp: 14, wink: 0, ...L(7, 6, 9, 0), ...RC(-2, -9, -6, 40), ...W(200, 20), pod: 0.55, open: 0, pel: 64 }),
  at(8, { ...S1(3), pz: -10.5, open: 0.1, wink: 0.4 }), at(9.4, { ...S1(-0.6), open: 0.5 }), at(11, S1()),
], {});
const idle = (name: string, S: (b?: number) => P, n: number, k: number, from: Move): Move => move(name, [at(0, S()), at(n * 0.28, S(0.55 * k)), at(n * 0.5, S(0.1)), at(n * 0.78, S(0.8 * k)), at(n, S())], { round: true, from });
const big_1 = idle('big_1', S1, 24, 1, big_in);
const big_2 = idle('big_2', S2, 20, 1.2, big_1);
const big_3 = idle('big_3', S3, 12, 1.5, big_2);
/** (the next bank swung out: two more banks a step, played as the step comes) */
const big_to2 = move('big_to2', [at(0, S1()), at(2, { ...S1(-1.5), open: 1.25 }), at(5, { ...S2(2.6), open: 2 }), at(8, S2())], { from: big_1 });
const big_to3 = move('big_to3', [at(0, S2()), at(2, { ...S2(-1.6), open: 2.25 }), at(5, { ...S3(3), open: 3 }), at(8, S3())], { from: big_2 });
/** She walks behind it at two fifths of her pace: short heavy steps, the pod never rocking. */
function walk(name: string, S: (b?: number) => P, deep: number): Move {
  const n = 20, keys: { f: number; p: P }[] = [];
  const foot = (u: number): { x: number; z: number; h: number } => { u = ((u % 1) + 1) % 1; if (u < 0.58) { const v = u / 0.58, h = Math.max(0, v - 0.6) * 60; return { x: 8.5 - 17 * v, z: toes(h), h }; } const v = (u - 0.58) / 0.42; return { x: -8.5 + 17 * v * v * (3 - 2 * v), z: 3.4 * Math.sin(Math.PI * v) + toes(24) * (1 - v), h: 24 * (1 - v) }; };
  for (let i = 0; i <= n; i++) {
    const u = i / n, l = foot(u), r = foot(u + 0.5), b = Math.cos(u * 4 * Math.PI), p = S();
    keys.push(at(i, onPod({ ...p, pz: -5 - deep - 0.7 * b, side: (p.side ?? 0) + 1.5 * Math.cos(u * 2 * Math.PI), lfx: l.x + 1, lfy: 2, lfz: l.z, lfp: l.h, rfx: r.x - 1, rfy: -2, rfz: r.z, rfp: r.h })));
  }
  return move(name, keys, { round: true, way: (t) => 0 * t });
}
const big_walk = walk('big_walk', S1, 1.5), big_walk_2 = walk('big_walk_2', S2, 4), big_walk_3 = walk('big_walk_3', S3, 7);
/** LET GO: they go out in two rows, and the kick takes her: heels dragging, toes up, bent back over nothing, the wrench flung round before her. */
export const GO_HIT = 2;
const K1: P = onPod({ ...FL(12, 4, 0, -28, 14, 12), ...BR(2, -6, 0, -24, -24, -16), px: -13, pz: -9, yaw: -30, twist: -8, pitch: -20, bend: -14, side: -4, faceTurn: 0, faceUp: 0, faceTilt: 2, wink: 0, ...R(5, -14, 13, 10), ...W(-20, 66), open: 3, spent: 1, paz: 0, pel: 30 });
const big_go = move('big_go', [
  at(0, S3()), at(1, { ...S3(3), pel: 6 }),
  at(2, onPod({ ...S3(0), pz: -14, px: -4, pitch: 2, bend: 2, pel: 15, spent: 0.34, wink: 0.6, ...R(-13, -13, 6, 10), ...W(214, 24) })),
  at(4, onPod({ ...FL(17, 3, 2, -20, 12, 10), ...BR(-9, -5, 3, -12, -34, -24), px: -8, pz: -10, yaw: -34, twist: -14, pitch: -10, bend: -8, side: -6, faceTurn: 0, faceUp: 2, faceTilt: 4, wink: 0, ...R(-3, -18, 9, 10), ...W(-90, 50), open: 3, spent: 0.7, paz: 0, pel: 24 })),
  at(6, K1), at(9, { ...K1, px: -17, pz: -11.5, lfx: 8, rfx: -2, pitch: -26, pel: 36 }),
], { hit: 2, from: big_3 });
const big_end = move('big_end', [
  at(0, { ...K1, px: -17, pz: -11.5, lfx: 8, rfx: -2, pitch: -26, pel: 36 }),
  at(3, { ...onPod({ ...FL(4, 4, 0, -14, 18, 16), ...BR(-15, -6, 0, 0, -30, -24), px: -16, pz: -17, yaw: -24, twist: -4, pitch: -10, bend: 8, side: -2, faceTurn: 0, faceUp: 6, ...R(3, -15, 12, 10), ...W(-30, 66), open: 3, spent: 1, paz: 0, pel: 26 }) }),
  at(7, { ...onPod({ ...FL(5, 3, 0, 0, 20, 18), ...BR(-14, -5, 0, 6, -32, -26), px: -9, pz: -8, yaw: -20, twist: -6, pitch: 2, bend: 8, side: 0, faceTurn: 0, faceUp: 12, faceTilt: 6, ...RC(2, -10, 4, 40), ...W(60, 80), open: 1.6, spent: 1, paz: 0, pel: 30 }) }),
  at(11, { ...FL(4, 3, 0, 0, 22, 20), ...BR(-6, -3, 2, 8, -26, -22), px: -3, pz: -3, yaw: -18, twist: -6, pitch: 0, bend: 4, side: 2, faceTurn: 0, faceUp: 16, faceTilt: 4, ...L(6, 8, 6, 0), ...RC(3, -6, 0, 60), ...W(150, 74), pod: 0.5, open: 0, spent: 1, pel: 74 }),
  at(14, { ...FL(3.6, 3), ...BR(-4, -3, 0, 14), px: 1, pz: -4.4, bend: 14, pitch: 2, faceTurn: -14, faceUp: 8, ...L(4, 8, -8, 0), pod: 0.04, open: 0, spent: 1, pel: 84 }),
  at(18, { pel: 84 }),
], { from: big_go });

// ---------------------------------------------------------------------------------------------
// STRUCK. In front: it goes through her, the head last; one foot catches her; and the shoulder comes forward again, chin out. From behind: her pack rings,
// she is thrown onto her front foot, arms wide, and looks round over her left shoulder.
const struck_f = move('struck_f', [
  at(0),
  at(1.4, { ...FL(3, 3, 0, -10, 24, 22), ...BR(-6, -3, 2, 0, -24, -20), px: -7, pz: -4, yaw: 4, twist: 16, pitch: -10, bend: -14, side: 0, faceTurn: -10, faceUp: -18, faceTilt: 0, ...L(7, 9, 5, 0), ...RC(5, -6, 2, 50), ...W(160, 70) }),
  at(3, { ...FL(5, 3, 0, -22, 24, 20), ...BR(-17, -4, 0, 0, -34, -26), px: -12, pz: -7, yaw: 14, twist: 22, pitch: -16, bend: -16, side: 6, faceTurn: 26, faceUp: 30, faceTilt: 10, ...L(3, 13, 7, 0), ...RC(6, -8, 5, 40), ...W(130, 74) }),
  at(6, { ...FL(5, 3, 0, 0, 22, 18), ...BR(-16, -4, 0, 0, -38, -30), px: -8, pz: -9.5, yaw: -26, twist: -20, pitch: 8, bend: 12, side: 0, hunch: 6, faceTurn: -4, faceUp: 2, faceTilt: -4, ...L(6, 7, -10, 10), ...RC(1, -7, -4, 50), ...W(196, 34) }),
  at(9, { ...FL(5, 3, 0, 0, 22, 19), ...BR(-9, -3, 2, 0, -30, -24), px: -3, pz: -5, yaw: -26, twist: -16, pitch: 4, bend: 12, side: 4, faceTurn: -12, faceUp: 2 }), at(12),
]);
const struck_b = move('struck_b', [
  at(0),
  at(1.4, { ...FL(8, 3, 3, 0, 18, 16), ...BR(-6, -3, 0, 24, -20, -16), px: 6, pz: -3.4, yaw: -10, twist: -4, pitch: 8, bend: -16, side: 0, faceTurn: 0, faceUp: 34, faceTilt: 0, ...L(-7, 13, 2, 0), ...RC(-3, -10, 2, 40), ...W(210, 40) }),
  at(3, { ...FL(18, 3, 0, 0, 12, 12), ...BR(-8, -3, 1, 50, -18, -14), px: 12, pz: -9, yaw: -6, twist: 0, pitch: 24, bend: 12, side: 0, faceTurn: 0, faceUp: -20, faceTilt: 0, ...L(9, 14, 0, 0), ...R(-3, -16, 9, 20), ...W(-120, 44) }),
  at(6.4, { ...FL(17, 3, 0, 0, 16, 14), ...BR(-6, -3, 0, 40, -10, -6), px: 9, pz: -8, yaw: 16, twist: 26, pitch: 10, bend: 10, side: 2, faceTurn: 84, faceUp: 6, faceTilt: 8, ...L(-1, 11, -11, 0), ...RC(5, -7, -4, 50), ...W(170, 60) }),
  at(9.4, { ...FL(9, 3, 2, 0, 20, 18), ...BR(-4, -3, 0, 24, -18, -14), px: 4, pz: -5, yaw: -4, twist: 4, pitch: 4, bend: 10, side: 4, faceTurn: 30, faceUp: 4, faceTilt: 8, ...L(1, 8, -12, 0) }), at(12),
]);
// HER FALL: knocked right round on one heel, she sits down hard, legs out before her; looks at what is left of her; pulls her goggles down over her
// eyes for the last bang; and lies back on her pack. The vials go out last.
const SIT: P = { ...FL(22, 4, 0, -80, 8, 8), ...BR(21, -4, 0, -78, -10, -8), lkUp: 60, rkUp: 60, px: -3, pz: -25.6, yaw: 0, twist: 0, pitch: -6, bend: 16, side: 0, hunch: 6, faceTurn: 0, faceUp: -26, faceTilt: 0, ...RCF(5, -7, -15, 20), ...WF(-24, 2), ...L(5, 5, -15, 0) };
/** (her left hand at her goggles) */
const atGog = (p: P, up = 1): P => { const s = solve(B, { ...STAND, ...p } as unknown as Posed), [f, l, u] = s.face, m = add(s.head, add(mul(f, B.headR[0] + 2.2), add(mul(l, 5.6), mul(u, B.headR[2] * (0.1 + 0.6 * up) - 1.5)))), v = sub(m, s.shoulderL); return { ...p, ...L(v[0], v[1], v[2], -20) }; };
const LAID: P = { ...SIT, ...FL(23, 5, 0, -84, 16, 10), ...BR(22, -5, 0, -82, -18, -10), px: -1, pz: -26.4, pitch: -62, bend: 6, hunch: 0, faceUp: 62, faceTilt: 12, faceTurn: 0, gog: 1, ...LC(-2, 13, -13, 0), ...RCF(0, -11, -14, 0), ...WF(-36, 0) };
const fall = move('fall', [
  at(0),
  at(2, { ...FL(4, 3, 0, -10, 40, 34), ...BR(-6, -3, 3, 0, -10, -8), px: -5, pz: -3, yaw: 40, twist: 26, pitch: -10, bend: -14, side: 8, faceTurn: 60, faceUp: 26, faceTilt: 10, ...L(-2, 14, 8, 0), ...RCF(6, -8, 6, 40), ...WF(150, 60) }),
  at(6, { ...FL(1, 3, 0, 14, 190, 180), ...BR(8, 2, 7, 20, 160, 150), px: -3, pz: -4, yaw: 176, twist: 20, pitch: 6, bend: -6, side: -8, faceTurn: 200, faceUp: 10, faceTilt: 0, ...LC(4, 11, -10, 0), ...RCF(4, -13, 3, 10), ...WF(90, 40) }),
  at(10, { ...FL(6, 3, 3, -10, 364, 360), ...BR(-4, -3, 0, 0, 340, 340), px: -6, pz: -6, yaw: 340, twist: 0, pitch: -14, bend: -4, side: 0, faceTurn: 352, faceUp: 6, faceTilt: 0, ...LC(6, 12, 5, 0), ...RCF(0, -14, 2, 10), ...WF(276, 50) }),
  ...([[14, { ...SIT, pz: -24, pitch: -14, bend: 4, lfz: 5, rfz: 9, faceUp: 14, ...L(3, 12, 2, 0), ...RCF(1, -14, -3, 20), ...WF(-86, 40) }], [15.4, { ...SIT, pitch: 6, bend: 26, faceUp: -34 }], [18, SIT], [23, { ...SIT, faceUp: -30, faceTilt: 10, shrug: 0.4 }],
    [28, atGog({ ...SIT, faceUp: 0, shrug: 0, bend: 10 })], [30, atGog({ ...SIT, faceUp: 0, bend: 10 })], [33, atGog({ ...SIT, faceUp: 0, bend: 12, gog: 1 }, 0)], [37, { ...SIT, faceUp: 4, bend: 10, gog: 1, ...L(5, 6, -13, 0) }],
    [40, { ...SIT, pitch: -10, faceUp: 6, gog: 1 }], [45, { ...LAID, dim: 0 }], [47, { ...LAID, pitch: -58, faceUp: 52, dim: 0.1 }], [49, { ...LAID, dim: 0.2 }], [58, { ...LAID, dim: 1 }]] as [number, P][])
    .map(([f, p]) => at(f, p, { yaw: (p.yaw ?? 0) + 360, faceTurn: (p.faceTurn ?? 0) + 360, lft: (p.lft ?? 0) + 360, rft: (p.rft ?? 0) + 360, lk: (p.lk ?? 0) + 360, rk: (p.rk ?? 0) + 360, az: (p.az ?? 0) + 360 })),
]);

tap2.from = tap1; tap3.from = tap2;
/** Her moves, by name. (`big_1`, `big_2`, `big_3`: held at each step, round and round; `big_to2`, `big_to3`: the way from one to the next.) */
export const MOVES: Record<string, Move> = { tap1, tap2, tap3, hold, roll, big_in, big_1, big_to2, big_2, big_to3, big_3, big_walk, big_walk_2, big_walk_3, big_go, big_end, struck_f, struck_b, fall };

export type State = { q: Posed & More; s: Skeleton; t: number; f: number; m: Move };
export function stateAt(m: Move, t: number): State {
  const long = (m.round ? m.n : m.n - 1) * FR;
  if (t < 0 && m.from) return stateAt(m.from, (m.from.hit !== undefined && m.from.next ? m.from.next * FR : (m.from.n - 1) * FR) + t);
  const u = m.round ? ((t % long) + long) % long : Math.max(0, Math.min(long, t)), q = bonesAt(m.keys, { ...STAND, ...MORE } as Bones, u) as Posed & More;
  // (what `bonesAt` does not know of)
  const i = Math.min(m.keys.length - 2, Math.max(0, Math.floor(u * 60 + 1e-6))), a = m.keys[i].pose as Record<string, number>, b = m.keys[i + 1].pose as Record<string, number>, k = Math.max(0, Math.min(1, u * 60 - i));
  for (const f of Object.keys(MORE)) (q as unknown as Record<string, number>)[f] = a[f] + (b[f] - a[f]) * k;
  return { q, s: solve(B, q), t: u, f: u / FR, m };
}
/** Her right fist, and the way her wrench runs from it. */
export function wrenchOf(s: Skeleton, q: Posed & More): { c: V3; d: V3; way: V3 } {
  const d = norm(sub(s.handR, s.elbowR)), c = add(s.handR, mul(d, 1.3 * 1.45)), [f, l, u] = s.chest;
  const rest = add(s.shoulderR, add(mul(u, 4.6), add(mul(l, -2.4), mul(f, -1)))), on = norm(sub(rest, c));
  const a = q.az * D, e = q.el * D, v: V3 = [Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)];
  const ch = add(mul(f, v[0]), add(mul(l, v[1]), mul(u, v[2]))), free = norm(add(mul(v, 1 - q.wc), mul(ch, q.wc)));
  return { c, d, way: norm(add(mul(free, 1 - q.over), mul(on, q.over))) };
}
/** Her wrench's end. */
export const tipOf = (s: Skeleton, q: Posed & More): V3 => { const w = wrenchOf(s, q); return add(w.c, mul(w.way, 19)); };
/** What her left fist holds: its middle. */
export const leftOf = (s: Skeleton): V3 => add(s.handL, mul(norm(sub(s.handL, s.elbowL)), 1.3 * 1.45));
/** Where a tool in the air is at a picture. */
export function toolAt(o: NonNullable<Move['tools']>[0], f: number): V3 {
  const u = (f - o.f0) / (o.f1 - o.f0);
  return [o.a[0] + (o.b[0] - o.a[0]) * u, o.a[1] + (o.b[1] - o.a[1]) * u, o.a[2] + (o.b[2] - o.a[2]) * u + 4 * o.high * u * (1 - u)];
}
void tinkererStance; void len;
