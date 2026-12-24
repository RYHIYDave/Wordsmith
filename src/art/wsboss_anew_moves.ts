// HOW THE WARPED WORDSMITH PAINTED ANEW MOVES (art/wsboss_anew.ts paints him; the end of endless mode). His lists, each as long and each blow on the very
// frame as today's (art/endless_boss.ts): the boar's body, its hooves and its spells' beats are today's own poses, on a boar a quarter greater whose BACK
// NOW BENDS as it gallops; he is a smith now, and strikes as one: both fists on the long tongs, the whole back in it, the burning stone down on the floor.
//   IN THE SADDLE he is bent by the years on it. ON FOOT HE STANDS UP STRAIGHT.
//   AS IT DIES he lands, his tongs driven into the floor for a brake and left standing there; he goes back to it and lays his iron hand on its head; whirls
//   round, tears the tongs out, and strikes.
// WHAT HANGS ON HIM (his rags, his hair, his plait, his apron, the dead crystal) is stepped 120 times a second in the room he moves through.
import { BOAR_STAND, BOLT, CHARGE, DEATH, FALL, FIRE, FOOT_LONG, FROST, GORE, POWER, SPENT, SPORE, STOMP, WHEEL, WINDED, WS_SOLE0, WS_STAND_LONG, WS_TILE, boarPoseAt, chargeCarry, fallCarry, fallLandedAt, implodeAt, overwhelmAt, wsBump as bump, wsSmooth as sm } from './endless_boss';
import type { BoarPose } from './endless_boss';
import { track } from './princess_ride';
import { add, buildOf, cross, dot, len, lerp3, mul, norm, solve, standing, sub } from './skeleton';
import type { Bones, Build, Posed, Skeleton, V3 } from './skeleton';

const D = Math.PI / 180;
export const TAU = Math.PI * 2;
export const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));

// === THE BOAR'S BONES ====================================================================================================================================
/** How much greater than today's; and its own lengths in the picture's. */
export const GREATER = 1.25;
const G = GREATER;
export const BS = 1.5 * G;
export interface BoarN {
  P: BoarPose; x: number; y: number; z: number;
  /** Its back bent: drawn together (+1, arched up) or stretched out (-1, hollow). */
  wave: number;
  legs: { top: V3; knee: V3; fet: V3; end: V3; down: V3 }[];
}
export function turn(v: V3, yaw: number, pitch: number, roll: number): V3 {
  const cr = Math.cos(roll * D), sr = Math.sin(roll * D), y1 = v[1] * cr - v[2] * sr, z1 = v[1] * sr + v[2] * cr;
  const cp = Math.cos(pitch * D), sp = Math.sin(pitch * D), x2 = v[0] * cp - z1 * sp, z2 = v[0] * sp + z1 * cp, cy = Math.cos(yaw * D), sy = Math.sin(yaw * D);
  return [x2 * cy - y1 * sy, x2 * sy + y1 * cy, z2];
}
/** ITS BREADTH (24 Dec: seen from before, man and beast were one sack): half as broad again across as it was, its back lower, so that he stands up out of it. */
export const BROAD = 1.24;
/** And carried lower on its legs. */
const LOWER = 5;
const PIVOT: V3 = [0, 0, 24];
/** How its back's wave lifts or lets down what is `x` along it. */
const bent = (B: { wave: number }, x: number): number => B.wave * (5.2 * (1 - ((x + 1) / 17) ** 2));
export function boarPt(B: Omit<BoarN, 'legs'>, p: V3, stiff = false): V3 {
  const q: V3 = stiff ? p : [p[0] * (1 - 0.05 * B.wave), p[1], p[2] + bent(B, p[0])];
  return add(add(turn(mul([q[0] - PIVOT[0], (q[1] - PIVOT[1]) * BROAD, q[2] - PIVOT[2]], BS), B.P.yaw, B.P.pitch, B.P.roll), mul(PIVOT, BS)), [B.x, B.y, B.z]);
}
export const boarDir = (B: { P: BoarPose }, v: V3): V3 => turn(v, B.P.yaw, B.P.pitch, B.P.roll);
const TOP: readonly V3[] = [[12.5, 7.4, 21.5], [12.5, -7.4, 21.5], [-14, 7.0, 22.5], [-14, -7.0, 22.5]];
const LONG: readonly (readonly [number, number, number])[] = [[9.8, 7.6, 3.0], [9.8, 7.6, 3.0], [11.0, 8.3, 3.0], [11.0, 8.3, 3.0]];
const SOLE = 1.8 * BS;
const REST = [22, 22, 28, 28];
const WIDE = 1.12 * 1.2;
export function boarOf(P: BoarPose, carried: boolean): BoarN {
  const feet = P.feet, wave = carried && feet && !(P.limp ?? 0) ? (() => {
    const f = feet.map((q, i) => (q ? q[0] : WS_SOLE0[i][0])), d = (f[0] + f[1] - f[2] - f[3]) / 2, r = (WS_SOLE0[0][0] + WS_SOLE0[1][0] - WS_SOLE0[2][0] - WS_SOLE0[3][0]) / 2;
    return clamp((r - d) / 20, -1, 1);
  })() : 0;
  const base = { P, x: P.x * G, y: P.y * G, z: P.z * G - LOWER * (1 - (P.limp ?? 0)), wave };
  const legs = [0, 1, 2, 3].map((i) => {
    const [l1, l2, l3] = LONG[i], top = boarPt(base, TOP[i]), c = Math.cos(P.yaw * D), s = Math.sin(P.yaw * D), fh: V3 = [c, s, 0];
    const past = (fold: number): V3 => { const a = (REST[i] - fold) * D; return mul(add(mul(fh, Math.sin(a)), [0, 0, -Math.cos(a)]), l3 * BS); };
    const r = WS_SOLE0[i], F = P.feet?.[i];
    let sole: V3, fold = 0;
    if (F) {
      // (a hoof on its spot stays on it: what the floor has gone by under it is not made greater with it)
      sole = carried ? [r[0] * G + (F[0] - r[0]), r[1] * G * WIDE, F[2] * G] : [F[0] * G, F[1] * G * WIDE, F[2] * G]; fold = F[3];
    } else {
      const k = P.lift?.[i] ?? 0, q: V3 = [r[0] * G, r[1] * G * WIDE, 0];
      sole = add([P.x * G + q[0] * c - q[1] * s, P.y * G + q[0] * s + q[1] * c, 0], add(mul(fh, k * 7 * BS), [0, 0, k * 7.5 * BS])); fold = 70 * k;
    }
    const pv = past(fold), end = add(sole, [0, 0, SOLE]), pf = sub(end, pv), L1 = l1 * BS, L2 = l2 * BS, v = sub(pf, top), d = clamp(len(v), Math.abs(L1 - L2) + 0.01, L1 + L2 - 0.01), u = norm(v, [0, 0, -1]);
    const want = mul(fh, i < 2 ? 1 : -1), n = norm(sub(want, mul(u, dot(want, u))), want), ca = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), sa = Math.sqrt(Math.max(0, 1 - ca * ca));
    let knee = add(top, add(mul(u, L1 * ca), mul(n, L1 * sa))), fet = add(top, mul(u, d)), e = add(fet, pv), down = norm(lerp3(norm(pv), [0, 0, -1], 1 - clamp(fold / 70)), [0, 0, -1]);
    const slack = P.limp ?? 0;
    if (slack > 0) {
      const [a1, a2] = P.legs[i], dir = (a: number): V3 => boarDir(base, turn([0, 0, -1], 0, a, 0)), up = (p: V3, h: number): V3 => [p[0], p[1], Math.max(h, p[2])];
      const k1 = add(top, mul(dir(a1), L1)), f1 = add(k1, mul(dir(a1 + a2), L2)), e1 = add(f1, mul(dir(a1 + a2 + 22), l3 * BS));
      knee = up(lerp3(knee, k1, slack), 4); fet = up(lerp3(fet, f1, slack), 3.6); e = up(lerp3(e, e1, slack), 3.4); down = norm(lerp3(down, norm(sub(e1, f1)), slack), [0, 0, -1]);
    }
    return { top, knee, fet, end: e, down };
  });
  return { ...base, legs };
}
export interface HeadAt { at: (fwd: number, out: number, up: number) => V3; f: V3; l: V3; u: V3 }
export function boarHead(B: BoarN): HeadAt {
  const P = B.P, poll = boarPt(B, [18, 0, 26.5]), nod = -4 * B.wave, f = boarDir(B, turn([1, 0, 0], P.look, -P.low + nod, 0)), l0 = boarDir(B, turn([0, 1, 0], P.look, 0, 0)), a = (P.tilt ?? 0) * D;
  const u0 = norm(cross(f, l0), [0, 0, 1]), l = norm(add(mul(l0, Math.cos(a)), mul(u0, -Math.sin(a))), l0), u = norm(cross(f, l), [0, 0, 1]);
  return { at: (x, y, z) => add(poll, add(mul(f, x * BS), add(mul(l, y * BS), mul(u, z * BS)))), f, l, u };
}
/** Where he sits. */
export const seatAt = (B: BoarN): { at: V3; f: V3; l: V3; u: V3 } => ({ at: boarPt(B, [-3, 0, 42.4]), f: boarDir(B, [1, 0, 0]), l: boarDir(B, [0, 1, 0]), u: boarDir(B, [0, 0, 1]) });

// === HIM ==================================================================================================================================================
/** Broad, old, heavy in the shoulder and the forearm; a head and more over the knight when he stands. */
export const WN_BODY: Build = { ...buildOf(73, 1.16, { shoulders: 1.55, chest: 1.42, depth: 1.36, waist: 1.12, hips: 1.02, legs: 1.1, arms: 1.12, trunk: 1.0, limbs: 1.3 }), pad: 0.6, neck: 11 };
const B0 = WN_BODY;
/** The tongs, from butt to the middle of the stone in their jaw. */
export const TONGS = 84;
const PELVIS0 = solve(B0, { ...standing(B0) } as never).pelvis[2];

/** All that a pose of his says. Hands from their own shoulders, along his own forward, left and up. */
export interface Pose {
  px: number; py: number; pz: number; yaw: number; pitch: number; roll: number; twist: number; bend: number; hunch: number; faceTurn: number; faceUp: number; faceTilt: number;
  rx: number; ry: number; rz: number; re: number; lx: number; ly: number; lz: number; le: number;
  /** His left fist on the tongs too (1). */
  both: number;
  /** The tongs: tipped forward of upright, to his right (degrees); from butt to his right fist; their butt on the floor (1); the stone on the floor (1). */
  tilt: number; out: number; low: number; plant: number; floor: number;
  lfx: number; lfy: number; lfz: number; lfp: number; rfx: number; rfy: number; rfz: number; rfp: number; lk: number; rk: number; lft: number; rft: number;
}
const FIELDS = ['px', 'py', 'pz', 'yaw', 'pitch', 'roll', 'twist', 'bend', 'hunch', 'faceTurn', 'faceUp', 'faceTilt', 'rx', 'ry', 'rz', 're', 'lx', 'ly', 'lz', 'le', 'both', 'tilt', 'out', 'low', 'plant', 'floor', 'lfx', 'lfy', 'lfz', 'lfp', 'rfx', 'rfy', 'rfz', 'rfp', 'lk', 'rk', 'lft', 'rft'] as const;
export const mixP = (a: Pose, b: Partial<Pose>, k: number): Pose => { const o = { ...a } as Pose; for (const f of FIELDS) if (b[f] !== undefined) o[f] = a[f] + ((b[f] as number) - a[f]) * k; return o; };

// --- IN THE SADDLE -----------------------------------------------------------------------------------------------------------------------------------------
export interface Cast { raise: number; hammer: number; write: number; stroke: number; /** The tongs levelled along its neck (the charge). */ lance?: number }
/** What he does in the saddle over the boar's own move: his feet are its stirrups'. */
export function rider(B: BoarN, t: number, c: Cast): Pose {
  const q = seatAt(B), P = B.P, lean = P.ride?.lean ?? 0, brace = P.ride?.brace ?? 0, a = (t / WS_STAND_LONG) * TAU, r = c.raise * (1 - Math.min(1, c.hammer)), h = c.hammer, w = c.write, la = c.lance ?? 0, up = Math.max(r, Math.min(1, h)), rest = 1 - up;
  const at = add(q.at, add(mul(q.u, 3.4 + 7 * r - 1.5 * h), mul(q.f, 5 * h - 2.5 * r)));
  const foot = (y: number): V3 => add(add(add(q.at, mul(q.f, 1.5)), mul(q.l, y * BS)), [0, 0, -15.6 * BS]);
  const L = foot(12.6 * 1.14), R = foot(-12.6 * 1.14);
  return {
    px: at[0] + 0.8 * Math.sin(a + 0.9), py: at[1], pz: at[2] - PELVIS0 + 0.7 * Math.sin(a * 3), yaw: P.yaw, roll: 0.5 * P.roll,
    pitch: 5 * rest + 4 + 9 * la + 0.6 * lean - 0.55 * brace - 0.5 * P.pitch - 10 * r + 14 * h, twist: 4 + 2 * Math.sin(a + 0.5) - 26 * r + 22 * h + 8 * w, bend: 13 + 4 * rest + 0.8 * lean - 0.6 * brace - 26 * r + 24 * h - 5 * w,
    hunch: 14 - 13 * rest + 2 * Math.sin(a * 3) + 0.35 * lean - 16 * r + 4 * h, faceTurn: 6 * Math.sin(a), faceUp: 17 * rest + 8 * la + 0.5 * lean + 0.3 * brace + 15 * r - 4 * h, faceTilt: 3 + 3 * Math.sin(a * 2),
    rx: 15 - 19 * r + 6 * h + 0.2 * lean - 6 * la, ry: -9 + 3 * r + 5 * h + 3 * rest * (1 - la) - 3 * la, rz: -3 - 6 * rest - 6 * la + 0.6 * Math.sin(a * 3) + 25 * r - 6 * h, re: 22 + 20 * r,
    lx: 13 - 3 * rest * (1 - la) + 2 * w + 3 * w * Math.sin(c.stroke), ly: -1 + 11 * rest * (1 - la) * (1 - w) + 5 * w + 3 * w * Math.cos(c.stroke), lz: -13 - 2 * rest * (1 - w) + 17 * w + 3 * w * Math.sin(c.stroke * 2) + 0.5 * Math.sin(a * 3), le: 6 + 34 * rest * (1 - la),
    both: clamp(1.6 * Math.max(r, Math.min(1, h)) - 0.3) * (1 - w), tilt: 5 - 71 * rest * (1 - la) + 82 * la + 0.35 * lean - 0.8 * brace - 42 * r + 94 * h, out: 9 + 14 * rest - 14 * la - 7 * up, low: 30 - 2 * rest * (1 - la), plant: 0, floor: 0,
    lfx: L[0], lfy: L[1], lfz: L[2], lfp: 6, lk: 50 + P.yaw, lft: 14 + P.yaw, rfx: R[0], rfy: R[1], rfz: R[2], rfp: 6, rk: -50 + P.yaw, rft: -14 + P.yaw,
  };
}
const NONE: Cast = { raise: 0, hammer: 0, write: 0, stroke: 0 };
// === HIS LOOK, DRAWN 23 DEC: FIVE WORDS, FIVE GESTURES; AND THE MELD SEEN BEING MADE ===========================================================
/** One key of a gesture: when; what the boar does over its stand; how he sits (`c`), and what of his pose is said outright. `quick`: struck, slow to go and gone. */
interface Key { t: number; b?: Partial<Record<'pitch' | 'low' | 'look' | 'roll' | 'z' | 'x', number>>; c?: Partial<Cast>; ch?: (p: Pose) => Partial<Pose>; quick?: boolean }
const AT_REST: Omit<Key, 't'> = {};
const G_UP: Omit<Key, 't'> = { b: { pitch: 4 }, c: { raise: 1 }, ch: (p) => ({ rx: p.rx + 2, rz: 27, bend: -24, faceUp: 34, pz: p.pz + 5, tilt: -70 }) };
const G_DOWN: Omit<Key, 't'> = { b: { low: 40, pitch: -7, z: -3 }, c: { hammer: 1 }, ch: (p) => ({ bend: p.bend + 8 }) };
export const GESTURES: Record<string, readonly Key[]> = {
  // both arms over his head, the fists fall: three times
  power: [{ t: 0, ...AT_REST }, { t: 0.62, ...G_UP }, { t: 1.28, ...G_UP, b: { pitch: 7 } }, { t: 1.4, ...G_DOWN, quick: true }, { t: 1.56, ...G_DOWN, b: { low: 44, pitch: -9, z: -4 } }, { t: 1.9, ...G_UP }, { t: 1.95, ...G_UP }, { t: 62 / 30, ...G_DOWN, quick: true }, { t: 2.2, ...G_DOWN }, { t: 2.52, ...G_UP }, { t: 2.58, ...G_UP, b: { pitch: 9 } }, { t: 2.7, ...G_DOWN, b: { low: 46, pitch: -11, z: -5 }, quick: true }, { t: 2.86, ...G_DOWN, b: { low: 46, pitch: -11, z: -5 } }, { t: 3.1, ...AT_REST }],
  // the burning stone swung once round behind him, over his head, and flung up
  flame: [{ t: 0, ...AT_REST }, { t: 0.5, b: { pitch: 4, low: 6 }, ch: (p) => ({ twist: -58, bend: -8, pitch: -4, roll: -6, faceTurn: 30, faceUp: 10, rx: -8, ry: -21, rz: -2, re: 6, lx: 18, ly: 9, lz: 2, le: 8, both: 0, tilt: -112, out: 26, low: 24, pz: p.pz + 4 }) },
    { t: 0.72, b: { pitch: 2, low: 10 }, ch: (p) => ({ twist: -64, bend: -6, pitch: -4, roll: -8, faceTurn: 34, faceUp: 6, rx: -10, ry: -21, rz: -6, re: 4, lx: 20, ly: 7, lz: 3, le: 8, both: 0, tilt: -128, out: 26, low: 24, pz: p.pz + 1 }) },
    { t: 0.96, b: { pitch: 13, low: -30, look: 8 }, ch: (p) => ({ twist: 26, bend: -20, pitch: -8, faceTurn: 0, faceUp: 40, rx: 17, ry: -4, rz: 24, re: 4, lx: -12, ly: 14, lz: -8, le: 20, both: 0, tilt: 26, out: 4, low: 40, pz: p.pz + 9 }), quick: true },
    { t: 1.3, b: { pitch: 11, low: -26, look: 6 }, ch: (p) => ({ twist: 32, bend: -24, pitch: -8, faceTurn: 0, faceUp: 44, rx: 15, ry: -2, rz: 25, re: 4, lx: -14, ly: 14, lz: -8, le: 20, both: 0, tilt: 36, out: 2, low: 40, pz: p.pz + 7 }) }, { t: 1.95, ...AT_REST }],
  // the boar kneels, he drives the tongs into the floor
  frost: [{ t: 0, ...AT_REST }, { t: 0.42, b: { low: -6, pitch: 4 }, c: { raise: 1 }, ch: (p) => ({ tilt: 178, out: 0, low: 40, rx: 21, ry: -9, rz: 24, bend: -10, faceUp: -14, pz: p.pz + 5, both: 1 }) },
    { t: 0.8, b: { low: -10, pitch: 7 }, c: { raise: 1 }, ch: (p) => ({ tilt: 178, out: 0, low: 40, rx: 19, ry: -9, rz: 27, bend: -16, faceUp: -10, pz: p.pz + 7, both: 1 }) },
    { t: 28 / 30, b: { pitch: -13, low: 34, z: -7 }, ch: (p) => ({ tilt: 164, out: 14, low: 42, rx: 19, ry: -13, rz: -17, re: 0, pitch: 34, bend: 34, twist: 22, roll: 8, faceUp: 16, both: 0, lx: 14, ly: 8, lz: -16, le: 20, px: p.px + 5 }), quick: true },
    { t: 1.2, b: { pitch: -14, low: 36, z: -8 }, ch: (p) => ({ tilt: 164, out: 14, low: 42, rx: 19, ry: -13, rz: -18, re: 0, pitch: 36, bend: 36, twist: 22, roll: 8, faceUp: 20, both: 0, lx: 14, ly: 8, lz: -16, le: 20, px: p.px + 5 }) }, { t: 1.55, ...AT_REST }],
  // up in the stirrups, the storm comes to the tongs; then he pushes it off with his bare hand
  lightning: [{ t: 0, ...AT_REST }, { t: 0.36, b: { pitch: 3, low: 14 }, ch: (p) => ({ tilt: 2, out: 6, low: 44, rx: 4, ry: -7, rz: 31, re: 0, pitch: -4, bend: -20, twist: -14, faceUp: 46, both: 0, lx: 2, ly: 24, lz: -6, le: 0, pz: p.pz + 12 }) },
    { t: 0.74, b: { pitch: 5, low: 18 }, ch: (p) => ({ tilt: -4, out: 6, low: 44, rx: 2, ry: -8, rz: 32, re: 0, pitch: -6, bend: -26, twist: -20, faceUp: 50, both: 0, lx: -2, ly: 23, lz: -2, le: 20, pz: p.pz + 13 }) },
    { t: 0.95, b: { pitch: -2, low: 22 }, ch: (p) => ({ tilt: -66, out: 20, low: 28, rx: -12, ry: -14, rz: 2, re: 30, pitch: 18, bend: 14, twist: -44, faceUp: 12, faceTurn: 34, both: 0, lx: 27, ly: 3, lz: 2, le: 0, pz: p.pz + 6, px: p.px + 6 }), quick: true },
    { t: 1.35, b: { pitch: -3, low: 22 }, ch: (p) => ({ tilt: -70, out: 20, low: 28, rx: -12, ry: -14, rz: 0, re: 30, pitch: 20, bend: 16, twist: -48, faceUp: 12, faceTurn: 38, both: 0, lx: 28, ly: 2, lz: 3, le: 0, pz: p.pz + 5, px: p.px + 7 }) }, { t: 1.95, ...AT_REST }],
  // the rot dug out of his own breast, and sown
  poison: [{ t: 0, ...AT_REST }, { t: 0.42, b: { low: 20, look: -18 }, ch: () => ({ tilt: -58, out: 24, low: 28, rx: -4, ry: -12, rz: -14, re: 30, pitch: 16, bend: 26, twist: -38, hunch: 14, faceUp: -10, both: 0, lx: 9, ly: -8, lz: -14, le: 40 }) },
    { t: 0.7, b: { low: 24, look: -26, roll: -2 }, ch: () => ({ tilt: -56, out: 24, low: 28, rx: -2, ry: -12, rz: -16, re: 30, pitch: 20, bend: 30, twist: -52, hunch: 16, faceUp: -12, both: 0, lx: 5, ly: -11, lz: -12, le: 50 }) },
    { t: 0.95, b: { low: 8, look: 26, roll: 3 }, ch: (p) => ({ tilt: -84, out: 34, low: 28, rx: -14, ry: -12, rz: -8, re: 30, pitch: 4, bend: 2, twist: 52, roll: -6, faceUp: 6, faceTurn: 12, both: 0, lx: 9, ly: 26, lz: 3, le: 0, pz: p.pz + 5 }), quick: true },
    { t: 1.3, b: { low: 6, look: 30, roll: 3 }, ch: (p) => ({ tilt: -88, out: 36, low: 28, rx: -15, ry: -12, rz: -8, re: 30, pitch: 2, bend: -2, twist: 62, roll: -7, faceUp: 8, faceTurn: 6, both: 0, lx: 2, ly: 27, lz: 6, le: 0, pz: p.pz + 5 }) }, { t: 1.95, ...AT_REST }],
};

/** Where in his keys he is: the two he is between, and how far. */
function between(K: readonly Key[], t: number): [Key, Key, number] {
  let i = 0; while (i + 2 < K.length && t >= K[i + 1].t) i++;
  const a = K[i], z = K[i + 1], u = clamp((t - a.t) / Math.max(1e-6, z.t - a.t));
  return [a, z, z.quick ? u ** 2.4 : sm(u)];
}
/** The boar under a gesture, over its own stand. */
export function gestureBoar(list: string, t: number, P: BoarPose): BoarPose {
  const [a, z, k] = between(GESTURES[list], t), v = (f: 'pitch' | 'low' | 'look' | 'roll' | 'z' | 'x'): number => (a.b?.[f] ?? 0) + ((z.b?.[f] ?? 0) - (a.b?.[f] ?? 0)) * k, S1 = boarPoseAt('stand', t);
  return { ...S1, pulse: P.pulse, pitch: S1.pitch + v('pitch'), low: S1.low + v('low'), look: S1.look + v('look'), roll: S1.roll + v('roll'), z: S1.z + v('z') };
}
function gestureRider(list: string, t: number, B: BoarN): Pose {
  const [a, z, k] = between(GESTURES[list], t), one = (q: Key): Pose => { const r = rider(B, t, { ...NONE, ...q.c }); return { ...r, ...q.ch?.(r) }; };
  return mixP(one(a), one(z), k);
}
/** His five words: today's writing and today's blows; where today he only held the staff up till the word was spent, it comes down once it is away. */
function castAt(list: string, t: number, P: BoarPose): Cast {
  const c = P.ride?.cast;
  if (!c) return NONE;
  if (list === 'power' || list === 'frost') return { raise: c.raise, hammer: c.hammer, write: c.write, stroke: c.stroke };
  const [cast, off] = list === 'flame' ? [FIRE.cast, FIRE.burst] : list === 'lightning' ? [BOLT.cast, BOLT.crack] : [SPORE.cast, SPORE.burst], up = sm((t - (cast - 0.26)) / 0.24) * (1 - sm((t - off - 0.3) / 0.5));
  return { raise: up, hammer: 0, write: bump(t, 0.07, cast - 0.02), stroke: c.stroke };
}

// --- ON FOOT ------------------------------------------------------------------------------------------------------------------------------------------------
export const TALL: Pose = {
  px: 0, py: 0, pz: -2.4, yaw: 0, pitch: 0, roll: 0, twist: 10, bend: -2, hunch: -2, faceTurn: 4, faceUp: 0, faceTilt: 0, rx: 2, ry: -8, rz: -27, re: 10, lx: 5, ly: 10, lz: -25, le: 14, both: 0,
  tilt: -50, out: 24, low: 27, plant: 0, floor: 0, lfx: 9, lfy: 13, lfz: 0, lfp: 0, rfx: -9, rfy: -14, rfz: 0, rfp: 0, lk: 14, rk: -18, lft: 14, rft: -22,
};
/** All of him drawn back behind the blow: up on his toes and off them, the stone hanging behind his back. */
export const COCKED: Partial<Pose> = { px: -7, pz: 8, pitch: -15, bend: -27, twist: -20, hunch: -4, faceUp: 22, rx: -9, ry: -2, rz: 20, re: 46, both: 1, tilt: -68, out: 0, low: 34, plant: 0, floor: 0, lfx: 5, lfz: 7, lfp: 34, rfx: -9, rfz: 4, rfp: 40, lk: 10, rk: -12 };
/** Struck: a long stride forward, bent double over it, both arms straight, the stone in the floor. */
export const STRUCK: Partial<Pose> = { px: 17, pz: -14, pitch: 27, bend: 33, twist: 10, hunch: 12, faceUp: 22, rx: 21, ry: 3, rz: -12, re: 6, both: 1, tilt: 108, out: 0, low: 34, plant: 0, floor: 1, lfx: 27, lfy: 8, lfz: 0, lfp: 0, rfx: -10, rfy: -9, rfz: 0, rfp: 26, lk: 10, rk: -14 };
const SAGGED: Partial<Pose> = { px: 3, pz: -6, pitch: 20, bend: 24, twist: 0, hunch: 22, faceUp: -20, faceTilt: 8, rx: 15, ry: 5, rz: 0, re: 20, both: 1, tilt: -20, out: 14, low: 30, plant: 0, lk: 20, rk: -20 };
/** A smith's blow over the head, landing at `hit`: from `up0` to `up1` drawn up, two frames down, driven on, dragged back by `back`. */
function smithBlow(p: Pose, t: number, up0: number, up1: number, hit: number, back: number): Pose {
  let o = mixP(p, COCKED, sm((t - up0) / (up1 - up0)));
  const h = t > up1 && t < hit - 2 / 30 ? sm((t - up1) / 0.1) : 0;
  o = { ...o, tilt: o.tilt - 9 * h, bend: o.bend - 3 * h, rz: o.rz + 0.4 * h * Math.sin(t * 95), pz: o.pz + 1.5 * h };
  o = mixP(o, STRUCK, clamp((t - (hit - 2 / 30)) / (2 / 30)));
  if (t > hit) {
    const on = bump(t, hit - 0.01, hit + 0.34), rk = Math.exp(-(t - hit) * 9) * Math.sin((t - hit) * 60);
    o = { ...o, pz: o.pz - 2.5 * on, bend: o.bend + 5 * on, faceUp: o.faceUp + 4 * on, px: o.px + 1.5 * on, rz: o.rz + 0.8 * rk };
    const u = sm((t - hit - 0.2) / (back - hit - 0.2));
    // (the stone dragged back over the floor, then lifted; his foot drawn back under him)
    o = { ...mixP(o, p, u), lfz: 4 * Math.sin(Math.PI * clamp((u - 0.3) / 0.7)), floor: 1 - sm(u * 1.8), plant: sm((u - 0.7) / 0.3) * p.plant, tilt: STRUCK.tilt! + (p.tilt - STRUCK.tilt!) * sm((u - 0.15) / 0.8) };
  }
  return o;
}
function footAt(t: number): Pose {
  const T = FOOT_LONG, u = ((t % T) + T) % T, br = Math.sin((u / T) * TAU * 3), j = bump(u, 1.5, 2.1) - 0.8 * bump(u, 3.3, 3.9);
  return { ...TALL, pz: TALL.pz + 0.5 * br, bend: TALL.bend - 1.6 * br, hunch: TALL.hunch + 1.2 * br, faceTurn: 16 * j, faceTilt: -7 * j, faceUp: TALL.faceUp + 1.5 * br, lz: TALL.lz + 0.8 * br, lx: TALL.lx + 1.2 * Math.sin((u / T) * TAU * 2), rz: TALL.rz + 0.7 * br, twist: 8 + 3 * j };
}
/** THE MELD, SEEN BEING MADE (longer than the old one's, godot/scripts/act3/ws_anew_rules.gd MELD the same numbers): he calls the first word onto his tongs; he HOLDS IT OUT, LOW ENOUGH TO BE
 *  STRUCK, while his shade holds the other over them both; they meet over his head; he drives them down. `high`: the same, but held up out of reach (never twice running). */
export const MELD_N = { call: [0.1, 0.62] as const, its: [0.4, 0.95] as const, hold: [0.95, 1.95] as const, meet: 2.12, slam: 68 / 30, long: 3.3 };
const CALLS: Partial<Pose> = { pitch: -6, bend: -14, twist: -26, faceUp: 18, rx: 4, ry: -13, rz: 23, re: 16, lx: 14, ly: 12, lz: -10, le: 20, tilt: -10, out: 10, low: 30, lfx: 14, rfx: -12, pz: -3 };
const HOLDS: Partial<Pose> = { pitch: 2, bend: 2, twist: 24, faceUp: 6, rx: 22, ry: 2, rz: 2, re: 6, lx: -9, ly: 16, lz: -14, le: 30, tilt: 56, out: 6, low: 34, lfx: 18, lfy: 11, rfx: -13, rfp: 18, pz: -5 };
const ALOFT: Partial<Pose> = { pitch: -8, bend: -16, twist: 4, faceUp: 30, rx: 6, ry: -6, rz: 27, re: 4, lx: 8, ly: 20, lz: 2, le: 10, tilt: 2, out: 6, low: 30, lfx: 12, lfy: 13, rfx: -11, rfy: -13, pz: 0 };
function meldAt(t: number, high: boolean): Pose {
  const F0 = footAt(t), N = MELD_N, H = high ? ALOFT : HOLDS;
  let p = mixP(F0, CALLS, sm((t - 0.02) / 0.42));
  p = mixP(p, H, sm((t - 0.62) / 0.3));
  // (the word pulls at him while he holds it: harder and harder)
  const w = sm((t - N.hold[0]) / 0.8) * (t < N.meet ? 1 : 0), j = Math.sin(t * 61) * w;
  p = { ...p, rz: p.rz + 0.9 * j, tilt: p.tilt + 2.2 * Math.sin(t * 47) * w, bend: p.bend + 1.5 * Math.sin(t * 38) * w, px: p.px - 2 * w };
  return smithBlow(p, t, N.hold[1] - 0.12, N.meet, N.slam, N.long);
}
// --- HIS SHADE: IT DOES WHAT HE DOES HALF A HEARTBEAT LATER, bent over him, the anvil's hammer in its fist where he has his tongs; only its left hand is its own: it holds the second word up ----------------
export const SHADE_LATE = 0.4;
/** (how far the hammer's head is from its butt, as the tongs' stone is) */
const LOOMS = (p: Pose, k = 1): Pose => ({ ...p, pitch: p.pitch + 7 * k, bend: p.bend + 13 * k, hunch: p.hunch + 8 * k, faceUp: p.faceUp - 15 * k, plant: 0, floor: 0 });
const SH_WORD: Partial<Pose> = { lx: 25, ly: 13, lz: -4, le: 18 };
const bentOver = (p: Pose): Moment7 => ({ ...boned(p, 0, false, 0), boar: null, yaw: p.yaw });
export const SHADE_STANDS: WnMove = { name: 'shadestands', fps: 5, n: 24, long: 4.8, loop: true, foot: true, moment: (t) => bentOver({ ...LOOMS(footAt(t - SHADE_LATE)), tilt: -34, out: 30, rz: -22, rx: 8 }) };
export const SHADE_MELD: WnMove = { name: 'shademeld', fps: 30, n: 100, long: MELD_N.long, foot: true, moment: (t) => {
  const N = MELD_N, u = Math.max(0, t - SHADE_LATE), rest: Pose = { ...LOOMS(footAt(t - SHADE_LATE)), tilt: -34, out: 30, rz: -22, rx: 8 }, his = LOOMS(meldAt(u, false), 1 - 0.55 * sm((u - N.hold[1]) / 0.2));
  let p = mixP(rest, his, sm(u / 0.35));
  p = mixP(p, SH_WORD, sm((t - N.its[0]) / 0.42) * (1 - sm((t - N.hold[1] - 0.05) / 0.3)));
  if (u < N.hold[1]) p = { ...p, both: 0 };
  // (a quarter less high than he, its back bent, and out to its side: straight up the hammer went out of the picture)
  const w = sm((u - 0.08) / 0.3) * (1 - sm((u - 0.74) / 0.26)), c = sm((u - N.hold[1] + 0.1) / 0.16) * (1 - sm((u - N.slam + 0.08) / 0.08));
  p = { ...p, out: p.out + 46 * w + 48 * c, rz: p.rz - 9 * w - 9 * c, ry: p.ry - 5 * w - 6 * c, pz: p.pz - 6 * w - 15 * c, bend: p.bend + 13 * w + 21 * c, faceUp: p.faceUp - 8 * w - 14 * c };
  return bentOver(mixP(p, rest, sm((t - 2.95) / 0.3)));
} };
function spentPose(t: number): Pose {
  const e = sm(t / 0.35) * (1 - sm((t - (SPENT.long - 0.45)) / 0.45)), br = Math.sin(t * TAU * 1.6), p = mixP(footAt(t), SAGGED, e);
  return { ...p, hunch: p.hunch + 5 * br * e, bend: p.bend + 2.5 * br * e, pz: p.pz + 1.2 * br * e, faceUp: p.faceUp - 3 * br * e };
}
function deathPose(t: number): Pose {
  const o = overwhelmAt(t), hit = bump(t, 0, 0.3), sh = o * (t < DEATH.implode[1] ? 1 : 0), j = (k: number): number => sh * 2.2 * Math.sin(t * (53 + k * 7) + k), bk = sm(t / 0.25);
  let p = mixP(footAt(0), { pitch: -12, bend: -14, faceUp: 26, lx: 2, ly: 15, lz: 4, le: 40, twist: -10, pz: -3 }, hit);
  p = mixP(p, { pitch: -15, bend: -26, hunch: -6, twist: 0, faceUp: 44, faceTilt: 8, rx: 3, ry: -10, rz: 21, re: 44, lx: 4, ly: 20, lz: 13, le: 60, tilt: 0, out: 14, low: 44, plant: 0, pz: 3, lfp: 26, rfp: 30, lk: 26, rk: -30, lfy: 9, rfy: -10 }, o);
  return { ...p, px: p.px - 4 * bk, pitch: p.pitch + j(1), roll: p.roll + j(2), faceTurn: p.faceTurn + 3 * j(3), lz: p.lz + j(4), rz: p.rz + 0.5 * j(5), tilt: p.tilt + 1.5 * j(6) };
}

// --- ITS DEATH, AND WHAT HE DOES ---------------------------------------------------------------------------------------------------------------------------
/** Off its back; down on his feet; at its head; his hand on it, till; back at his tongs; the blow. */
export const FELL = { off: FALL.kill + FALL.throw, down: FALL.kill + FALL.throw + FALL.fly, go: 1.12, touch: [1.5, 2.12] as const, back: 2.5 };
const LAND = fallLandedAt() as unknown as V3;
/** Where his tongs stand in the floor meanwhile, and how they lean (as the boar's own points are, its slide done). */
const STUCK: { butt: V3; up: V3 } = { butt: [LAND[0] + 9, LAND[1] - 15, -5], up: norm([0.13, -0.1, 1]) };
const HEAD_REST = (): { at: V3; side: V3 } => {
  const B = boarOf(boarPoseAt('fall', FELL.touch[0]), true), n = lowest(B), h = boarHead(B), p = h.at(5, 6.0, 1), u = h.u;
  return { at: [p[0], p[1], p[2] + n], side: norm([u[0], u[1], 0]) };
};
let HR: { at: V3; side: V3 } | null = null;
/** How far it has to be lifted to lie on the floor and not in it. */
export function lowest(B: BoarN): number {
  let lo = 1e9;
  for (const [x, z, h, w] of TRUNK) for (const [c, s] of [[1, 0], [0, 1], [-1, 0], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]] as const) lo = Math.min(lo, boarPt(B, [x, s * w, z + c * h])[2]);
  const H = boarHead(B);
  for (const [f, y, u] of [[4, 6.2, -2], [4, -6.2, -2], [21, 2.8, -8], [21, -2.8, -8], [12, 0, -10], [15, 7.5, 0], [15, -7.5, 0]] as const) lo = Math.min(lo, H.at(f, y, u)[2]);
  return 0.6 - lo;
}
/** Its trunk, ring by ring: how far along it, how high its middle, half its height, half its width. */
export const TRUNK: readonly (readonly [number, number, number, number])[] = [[21.5, 26, 7.0, 6.6], [17, 25.4, 10.2, 9.6], [10.5, 24.8, 11.8, 11.4], [3, 24, 10.8, 10.8], [-4, 23.4, 10.0, 10.2], [-11, 23.2, 9.6, 10.4], [-17, 23.0, 8.8, 9.6], [-21.5, 22.8, 6.6, 7.0], [-24, 22.6, 3.2, 3.4]];
function fallPose(t: number, B: BoarN): Pose {
  if (t <= FELL.off) return rider(B, t, NONE);
  const B1 = boarOf(boarPoseAt('fall', FELL.off), true), S0 = rider(B1, FELL.off, NONE), X = (u: number): number => fallCarry(u) * WS_TILE, end = X(FALL.long), here = X(t);
  HR ??= HEAD_REST();
  const w = (p: Pose): Pose => ({ ...p, px: p.px + end - here, lfx: p.lfx + end - here, rfx: p.rfx + end - here });
  const by = (p: Pose, x: number, y: number, o: Partial<Pose> = {}): Pose => { const q = { ...p, ...o }, c = Math.cos(q.yaw * D), s = Math.sin(q.yaw * D), f = (a: number, b: number): [number, number] => [x + a * c - b * s, y + a * s + b * c], [px, py] = f(q.px, q.py), [lx, ly] = f(q.lfx, q.lfy), [rx, ry] = f(q.rfx, q.rfy); return { ...q, px, py, lfx: lx, lfy: ly, rfx: rx, rfy: ry, lk: q.lk + q.yaw, rk: q.rk + q.yaw, lft: q.lft + q.yaw, rft: q.rft + q.yaw }; };
  const seat: Pose = { ...S0, px: S0.px + X(FELL.off) - end, lfx: S0.lfx + X(FELL.off) - end, rfx: S0.rfx + X(FELL.off) - end };
  // (down on his feet, sliding, his knees taking it; the tongs' butt driven into the floor)
  const CROUCH: Partial<Pose> = { pz: -15, pitch: 22, bend: 24, hunch: 12, twist: -14, faceUp: 18, rx: 13, ry: -9, rz: -2, re: 30, lx: -3, ly: 17, lz: -5, le: 50, lfx: 13, lfy: 9, rfx: -13, rfy: -10, rfp: 24, tilt: 6, out: 6, low: 40 };
  const land0 = by({ ...TALL, ...CROUCH } as Pose, LAND[0] - 16, LAND[1]), land1 = by({ ...TALL, ...CROUCH, pz: -11 } as Pose, LAND[0] - 1, LAND[1]);
  if (t < FELL.down) {
    const u = (t - FELL.off) / FALL.fly, e = u, arc = 4 * u * (1 - u), p = mixP(seat, land0, e), tuck = Math.sin(Math.PI * clamp(u * 1.1)), hip = 0;
    void hip;
    const fly: Pose = { ...p, pz: p.pz + 26 * arc, pitch: p.pitch + 20 * arc, bend: p.bend + 10 * arc, lz: p.lz + 12 * arc, rz: p.rz + 16 * arc, tilt: p.tilt - 26 * arc, plant: 0, low: 38, out: 9 };
    const up = 26 * arc + 9 * tuck;
    return w({ ...fly, lfz: p.lfz + up, rfz: p.rfz + up + 3 * tuck, lfx: p.lfx - 5 * tuck, rfx: p.rfx - 9 * tuck, lfp: 24 * tuck, rfp: 34 * tuck });
  }
  const head = HR, f = head.side, yaw = (Math.atan2(-f[1], -f[0]) / D + 360) % 360, sx = head.at[0] + f[0] * 27 + 3, sy = head.at[1] + f[1] * 27;
  const FREE: Partial<Pose> = { plant: 0, both: 0 };
  const TOUCH = by({ ...TALL, ...FREE, pz: -7, pitch: 26, bend: 34, hunch: 22, twist: 14, faceUp: -26, faceTilt: -6, rx: 19, ry: 4, rz: -13, re: 14, lx: 4, ly: 8, lz: -19, le: 10, lfx: 9, lfy: 7, rfx: -8, rfy: -8, yaw } as Pose, sx, sy);
  const HOME = by({ ...TALL }, LAND[0], LAND[1]);
  const go = sm((t - FELL.go) / (FELL.touch[0] - FELL.go)), back = sm((t - FELL.touch[1]) / (FELL.back - FELL.touch[1])), slide = clamp((t - FELL.down) / FALL.slide);
  let p = mixP(land0, land1, 1 - (1 - slide) ** 2);
  p = { ...p, pz: p.pz - 4 * Math.exp(-(t - FELL.down) * 14) };
  // (two steps to it, and back; his feet by turns off the floor)
  const steps = (q: Pose, k: number): Pose => (k <= 0 || k >= 1 ? q : { ...q, lfz: 5 * Math.max(0, Math.sin(k * TAU)), rfz: 5 * Math.max(0, -Math.sin(k * TAU)), pz: q.pz - 2 * Math.sin(Math.PI * k) });
  p = steps(mixP(p, { ...TOUCH }, go), go);
  const br = go >= 1 && back <= 0 ? Math.sin((t - FELL.touch[0]) * 5) : 0;
  p = { ...p, hunch: p.hunch + 2 * br, faceUp: p.faceUp - 5 * br };
  // (round to the hero the short way over his left)
  const Hb = { ...HOME, yaw: yaw > 180 ? 360 : 0, lk: HOME.lk + (yaw > 180 ? 360 : 0), rk: HOME.rk + (yaw > 180 ? 360 : 0), lft: HOME.lft + (yaw > 180 ? 360 : 0), rft: HOME.rft + (yaw > 180 ? 360 : 0) };
  p = steps(mixP(p, Hb, back), back);
  if (back >= 1) { const q = smithBlow({ ...TALL }, t, FELL.back, FALL.slam - 0.14, FALL.slam, FALL.slam + 1.15), k = sm((t - FALL.slam - 1.0) / 0.6), z = mixP(q, footAt(t - FALL.long), k); return w(by(z, LAND[0], LAND[1])); }
  return w(p);
}
/** How far his right hand is off the tongs that stand in the floor (0 on them; 1 off). */
const letGo = (t: number): number => sm((t - FELL.go + 0.06) / 0.16) * (1 - sm((t - FELL.back + 0.12) / 0.12));

// === THE LISTS =============================================================================================================================================
export type Word = 'power' | 'flame' | 'frost' | 'lightning' | 'poison';
export interface WnMove { name: string; fps: number; n: number; long: number; foot?: boolean; loop?: boolean; word?: Word; carry?: (t: number) => number; /** Posed by something else (his entrance). */ moment?: (t: number) => Moment7; strike?: readonly (readonly [number, number])[] }
const n30 = (long: number): number => Math.round(long * 30) + 1;
const f2 = (h: number): [number, number] => [h - 2 / 30, h];
/** (the gore's strike: art/wsboss_anew_moves.ts goreN) */
export const GORE_N = { from: 19 / 30, hit: 22 / 30 };
/** (a frame at a time from the strike's first: how far its body is thrown, how far its head, how much of the coil is left) */
export const GORE_K = { body: [0, 0.72, 1.43, 1.5, 1.51, 1.52, 1.53, 1.54], head: [0, 0.12, 0.24, 0.6, 1.08, 1.4, 1.5, 1.51], coil: [1, 0.86, 0.36, 0, 0, 0, 0, 0], xw: 6.5, xu: 6.5, pu: 20, lw: 48, lu: 55, yw: 45, yu: 45, zu: 3.3 };
export const WN_MOVES: Record<string, WnMove> = {
  idle: { name: 'idle', fps: 15, n: 72, long: WS_STAND_LONG, loop: true },
  charge: { name: 'charge', fps: 30, n: 88, long: CHARGE.long, carry: (t) => chargeCarry(t) * WS_TILE }, wheel: { name: 'wheel', fps: 30, n: 23, long: WHEEL.long },
  gore: { name: 'gore', fps: 30, n: 64, long: GORE.long, strike: [[GORE_N.from, GORE_N.hit]] }, stomp: { name: 'stomp', fps: 30, n: 61, long: STOMP.long, strike: [STOMP.strike] }, winded: { name: 'winded', fps: 30, n: 97, long: WINDED.long },
  power: { name: 'power', fps: 30, n: 103, long: POWER.long, word: 'power', strike: POWER.slams.map(f2) }, flame: { name: 'flame', fps: 30, n: 139, long: FIRE.long, word: 'flame' },
  frost: { name: 'frost', fps: 30, n: 103, long: FROST.long, word: 'frost', strike: [f2(FROST.hit)] }, lightning: { name: 'lightning', fps: 30, n: 133, long: BOLT.long, word: 'lightning' }, poison: { name: 'poison', fps: 30, n: 157, long: SPORE.long, word: 'poison' },
  fall: { name: 'fall', fps: 30, n: n30(FALL.long), long: FALL.long, carry: (t) => fallCarry(t) * WS_TILE, strike: [f2(FALL.slam)] },
  foot: { name: 'foot', fps: 15, n: 72, long: FOOT_LONG, foot: true, loop: true }, hailstorm: { name: 'hailstorm', fps: 30, n: 100, long: MELD_N.long, foot: true, strike: [f2(MELD_N.slam)] }, meldhigh: { name: 'meldhigh', fps: 30, n: 100, long: MELD_N.long, foot: true, strike: [f2(MELD_N.slam)] },
  spent: { name: 'spent', fps: 30, n: 91, long: SPENT.long, foot: true }, death: { name: 'death', fps: 30, n: 118, long: DEATH.long, foot: true },
};
/** The seconds after which a word's list is his stand again (its pictures are the stand's own). */
export const SPOKEN: Partial<Record<string, number>> = { power: 3.1, flame: 1.95, frost: 1.55, lightning: 1.95, poison: 1.95 };

/** How strongly a word burns in him before he speaks it (0 to 1). */
export function wordIn(m: WnMove, t: number): number {
  if (!m.word) return 0;
  const [on, off] = m.word === 'power' ? [0.02, POWER.slams[2] + 0.2] : m.word === 'frost' ? [0.02, FROST.hit + 0.15] : [0.02, (m.word === 'flame' ? FIRE.burst : BOLT.crack) + 0.2];
  return sm((t - on) / 0.3) * (1 - sm((t - off) / 0.4));
}

export interface Held { grip: V3; up: V3; butt: V3; head: V3; left: V3; both: number }
export interface Moment7 {
  s: Skeleton; boar: BoarN | null; held: Held; free: number; yaw: number;
  /** HIS ENTRANCE: his great tongs somewhere else than in his fist (`held` is then what his fist is round); what his left fist is round; the boar's eyes, its right and its left. */
  great?: { butt: V3; up: V3; head: V3 }; leftUp?: V3; eyes?: readonly [number, number];
}
/** A pose as his bones have it, and where his tongs are: his left fist brought to them where it holds them too. */
export function boned(p: Pose, t: number, stuck: boolean, dx: number): { s: Skeleton; held: Held; free: number } {
  const c = Math.cos(p.yaw * D), sn = Math.sin(p.yaw * D), y2 = (x: number, y: number): [number, number] => [x * c - y * sn, x * sn + y * c];
  const [rx, ry] = y2(p.rx, p.ry), [lx, ly] = y2(p.lx, p.ly);
  const bones = (l: V3): Partial<Bones> => ({
    px: p.px, py: p.py, pz: p.pz, yaw: p.yaw, pitch: p.pitch, roll: p.roll, twist: p.twist, bend: p.bend, side: 0, hunch: p.hunch, faceTurn: p.faceTurn, faceUp: p.faceUp, faceTilt: p.faceTilt,
    lhIn: 1, lhx: l[0], lhy: l[1], lhz: l[2], le: p.le, rhIn: 1, rhx: rx, rhy: ry, rhz: p.rz, re: p.re,
    lfx: p.lfx, lfy: p.lfy - B0.stance, lfz: p.lfz, lfp: p.lfp, lft: p.lft, lk: p.lk, lkUp: 6, rfx: p.rfx, rfy: p.rfy + B0.stance, rfz: p.rfz, rfp: p.rfp, rft: p.rft, rk: p.rk, rkUp: 6, out: 0,
  } as Partial<Bones>);
  const S = (l: V3): Skeleton => solve(B0, { ...standing(B0), ...bones(l) } as Posed);
  let s = S([lx, ly, p.lz]);
  const held = (): Held => {
    const fore = norm(sub(s.handR, s.elbowR)), grip = add(s.handR, mul(fore, 1.2)), way = (tilt: number): V3 => { const a = tilt * D, o = p.out * D, q: V3 = [Math.sin(a) * Math.cos(o), -Math.sin(o), Math.cos(a) * Math.cos(o)]; const [x, y] = y2(q[0], q[1]); return norm([x, y, q[2]]); };
    let tilt = p.tilt;
    if (p.floor > 0) tilt += (Math.acos(clamp((5.5 - grip[2]) / (TONGS - p.low), -1, 1)) / D - tilt) * p.floor;
    const up = way(tilt), low = p.low + (clamp((grip[2] - 0.6) / Math.max(0.5, up[2]), 12, 56) - p.low) * p.plant;
    return { grip, up, butt: add(grip, mul(up, -low)), head: add(grip, mul(up, TONGS - low)), left: add(grip, mul(up, -Math.min(17, low - 5))), both: p.both };
  };
  let h = held();
  if (p.both > 0.02) for (let i = 0; i < 2; i++) { const fore = norm(sub(s.handL, s.elbowL)), to = sub(sub(h.left, mul(fore, 1.2)), s.shoulderL); s = S(lerp3([lx, ly, p.lz], to, p.both)); h = held(); }
  let free = 0;
  if (stuck) {
    // (his tongs standing in the floor where he drove them, his hand gone from them and come back)
    free = letGo(t);
    const u0 = sm((t - FELL.down + 0.1) / 0.14) * (1 - sm((t - FELL.back) / 0.14));
    const butt = add(STUCK.butt, [dx, 0, 0]);
    const B1 = lerp3(h.butt, butt, u0), up = norm(lerp3(h.up, STUCK.up, u0));
    // (his fist where they are)
    if (u0 > 0) h = { ...h, butt: B1, up, head: add(B1, mul(up, TONGS)), grip: lerp3(h.grip, add(B1, mul(up, clamp(dot(sub(h.grip, B1), up), 20, 50))), u0) };
  }
  return { s, held: h, free };
}
/** THE GORE, THE WHOLE BOAR IN IT (its times and its hit are today's): coiled back and down on its haunches with its tusks at the floor, then its forequarters thrown up behind them. */
function goreN(t: number): BoarPose {
  const K = GORE_K, P = boarPoseAt('gore', t), f = clamp((t - GORE_N.from) * 30, 0, 6.999), i = Math.floor(f), at = (k: readonly number[]): number => k[i] + (k[i + 1] - k[i]) * (f - i), down = 1 - sm((t - GORE.high) / 0.42), S1 = 1.5;
  const up = at(K.body) * down, hd = at(K.head) * down * (1 - 0.4 * sm((t - 25.5 / 30) / 0.24)), w = sm((t - 0.04) / 0.5) * at(K.coil), shake = Math.sin(t * 74) * (f > 0 ? 0 : 1) * w * sm((t - 0.5) / 0.1);
  const lift = sm((t - GORE_N.from) * 30 / 3) * (1 - sm((t - GORE.high) / 0.3)), shook = sm((t - GORE_N.hit - 0.1) / 0.1) * (1 - sm((t - GORE.high - 0.1) / 0.3)) * Math.sin((t - GORE_N.hit) * 24);
  const front = P.feet!.map((q, n) => (n < 2 && t > GORE_N.from - 0.01 ? [WS_SOLE0[n][0] + (n ? 13 : 9) * lift * S1, WS_SOLE0[n][1], (n ? 19 : 14) * lift * S1, (n ? 70 : 50) * lift] : q)) as BoarPose['feet'];
  return { ...P, x: (-K.xw * w + K.xu * up) * S1, z: (-3.4 * w + K.zu * up) * S1 + 0.4 * shake, pitch: -9 * w + K.pu * up, roll: -3 * w + 2.5 * up + 0.8 * shake, low: BOAR_STAND.low + K.lw * w - K.lu * hd, look: -K.yw * w + K.yu * hd + 5 * shook, tilt: -9 * w + 11 * hd + 8 * shook,
    flap: 0.4 * w - 1.1 * hd, feet: front, ride: { lean: 12 * up, brace: 15 * w } };
}
export function momentAt(m: WnMove, t0: number): Moment7 {
  const t = m.loop ? ((t0 % m.long) + m.long) % m.long : clamp(t0, 0, m.long);
  if (m.moment) return m.moment(t);
  if (m.foot) { const p = m.name === 'foot' ? footAt(t) : m.name === 'hailstorm' || m.name === 'meldhigh' ? meldAt(t, m.name === 'meldhigh') : m.name === 'spent' ? spentPose(t) : deathPose(t); return { ...boned(p, t, false, 0), boar: null, yaw: p.yaw }; }
  const P0 = m.name === 'gore' ? goreN(t) : boarPoseAt(m.name === 'idle' ? 'stand' : m.name, t), P = GESTURES[m.name] ? gestureBoar(m.name, t, P0) : P0, B = boarOf(P, m.name === 'charge' || m.name === 'fall');
  if (m.name === 'fall') {
    if (t > FALL.kill) { const up = lowest(B), k = sm((t - FALL.kill) / 0.3); B.z += k > 0 ? Math.max(0, up) + Math.min(0, up) * k : 0; const again = boarOf({ ...P, z: B.z / G }, true); B.legs = again.legs; }
    const p = fallPose(t, B), dx = (fallCarry(FALL.long) - fallCarry(t)) * WS_TILE;
    return { ...boned(p, t, t > FELL.off, dx), boar: (P.crumble ?? 0) < 1 ? B : null, yaw: p.yaw };
  }
  if (GESTURES[m.name]) { const p = gestureRider(m.name, t, B); return { ...boned(p, t, false, 0), boar: B, yaw: p.yaw }; }
  const p = rider(B, t, { ...castAt(m.name, t, P), lance: m.name === 'charge' ? sm((t - 0.16) / 0.42) * (1 - sm((t - (CHARGE.long - 0.5)) / 0.45)) : 0 });
  return { ...boned(p, t, false, 0), boar: B, yaw: p.yaw };
}

// === WHAT HANGS ON HIM =====================================================================================================================================
export const RAGS = 9, RAG_N = 6, LOCKS = 7, LOCK_N = 6, PLAIT_N = 7, APRON = 7, APRON_N = 5;
export interface Hung { rags: V3[][]; locks: V3[][]; plait: V3[]; apron: V3[][]; stone: V3[] }
/** Where each strip of his cloak hangs from: round the back of his shoulders, from the left one over to the right shoulder blade. */
export function ragRoot(s: Skeleton, i: number): { at: V3; out: V3 } {
  const a = (74 - i * 17.5) * D, [f, l, u] = s.upper, o = add(mul(f, -Math.cos(a)), mul(l, Math.sin(a)));
  return { at: add(s.neck, add(add(mul(f, -Math.cos(a) * (B0.ribDeep + 1.4) - 0.5), mul(l, Math.sin(a) * (B0.shoulderHalf + 1.2))), mul(u, -2.2 - 2.2 * Math.abs(Math.sin(a))))), out: norm(o) };
}
export const RAG_LONG = [25, 31, 27, 34, 30, 35, 27, 31, 22];
export function lockRoot(s: Skeleton, i: number): { at: V3; out: V3 } {
  const a = (96 + (i / (LOCKS - 1)) * 168) * D, [f, l, u] = s.face, r = B0.headR, o = add(mul(f, Math.cos(a) * r[0]), mul(l, Math.sin(a) * r[1]));
  return { at: add(add(s.head, mul(o, 1.02)), mul(u, r[2] * 0.02)), out: norm(o) };
}
export const plaitRoot = (s: Skeleton): V3 => { const [f, l, u] = s.face, r = B0.headR; return add(s.head, add(mul(f, r[0] * 0.86), add(mul(l, r[1] * 0.42), mul(u, -r[2] * 1.12)))); };
export function apronRoot(s: Skeleton, i: number): { at: V3; out: V3 } {
  const a = (-31 + (i / (APRON - 1)) * 62) * D, [f, l, u] = s.hips, o = add(mul(f, Math.cos(a) * (B0.waistDeep + 1.6)), mul(l, Math.sin(a) * (B0.waistHalf + 1.6)));
  return { at: add(add(s.pelvis, mul(u, 4.4)), o), out: norm(o) };
}
const KEPT = new Map<string, Hung[]>();
interface Chain { p: V3[]; v: V3[]; link: number }
export function hungOf(m: WnMove): Hung[] {
  const have = KEPT.get(m.name);
  if (have) return have;
  const dt = 1 / 120, lead = m.loop ? m.long : 1.2, out: Hung[] = [], s0 = momentAt(m, 0);
  const mk = (at: V3, way: V3, n: number, link: number): Chain => ({ p: Array.from({ length: n }, (_, i) => add(at, mul(way, i * link))), v: Array.from({ length: n }, () => [0, 0, 0] as V3), link });
  const rags = RAG_LONG.map((L, i) => mk(ragRoot(s0.s, i).at, [-0.2, 0, -0.98], RAG_N, L / (RAG_N - 1))), locks = Array.from({ length: LOCKS }, (_, i) => mk(lockRoot(s0.s, i).at, [-0.2, 0, -0.98], LOCK_N, (17 + 4 * ((i * 3) % 4)) / (LOCK_N - 1)));
  const plait = mk(plaitRoot(s0.s), [0.2, 0, -0.98], PLAIT_N, 3.5), apron = Array.from({ length: APRON }, (_, i) => mk(apronRoot(s0.s, i).at, [0.1, 0, -0.99], APRON_N, (21 + 4 * ((i * 5) % 3)) / (APRON_N - 1))), stone = mk(add(s0.s.neck, [6, 0, -4]), [0, 0, -1], 4, 2.6);
  let next = 0;
  const cap = (v: V3, most: number): V3 => { const L = len(v); return L > most ? mul(v, most / L) : v; }, steps = Math.round((lead + m.long) / dt) + 6;
  for (let n = 0; n <= steps && out.length < m.n; n++) {
    const t = -lead + n * dt, M = m.loop || t >= 0 ? momentAt(m, t) : s0, s = M.s, X = m.carry ? m.carry(clamp(t, 0, m.long)) : 0, W = (p: V3): V3 => [p[0] + X, p[1], p[2]];
    const [cf, cl] = s.chest, trunk: [V3, V3, number][] = [[W(s.head), W(s.neck), 5.2], [W(add(s.neck, mul(s.upper[2], -4))), W(s.waist), B0.ribDeep + 1.6], [W(add(s.ribs, mul(cl, 4.5))), W(add(s.neck, mul(cl, 5.5))), B0.ribDeep], [W(add(s.ribs, mul(cl, -4.5))), W(add(s.neck, mul(cl, -5.5))), B0.ribDeep], [W(s.waist), W(s.pelvis), B0.waistDeep + 2.0]];
    const legs: [V3, V3, number][] = [[W(s.hipL), W(s.kneeL), 4.6], [W(s.hipR), W(s.kneeR), 4.6], [W(s.kneeL), W(s.ankleL), 3.8], [W(s.kneeR), W(s.ankleR), 3.8]], beast: [V3, V3, number][] = M.boar && (M.boar.P.limp ?? 0) < 0.5 ? [[W(boarPt(M.boar, [9, 0, 26.5])), W(boarPt(M.boar, [-14, 0, 24])), 10.8 * BS]] : [];
    const off = (q: V3, cs: [V3, V3, number][]): V3 => { for (const [a, b, r] of cs) { const ab = sub(b, a), u = clamp(dot(sub(q, a), ab) / (dot(ab, ab) || 1)), e = add(a, mul(ab, u)), d = sub(q, e), L = len(d); if (L < r) q = add(e, mul(d, r / (L || 1))); } return q[2] < 1 ? [q[0], q[1], 1] : q; };
    const chain = (c: Chain, root: V3, grav: number, drag: number, cs: [V3, V3, number][], home: (i: number) => [V3, number] | null): void => {
      const o = c.p.slice();
      for (let i = 1; i < c.p.length; i++) { const q = c.v[i], d = drag + len(q) * 0.006; c.v[i] = [q[0] * (1 - d * dt), q[1] * (1 - d * dt), q[2] * (1 - d * dt) - grav * dt]; c.p[i] = add(c.p[i], mul(c.v[i], dt)); }
      c.p[0] = root;
      for (let it = 0; it < 3; it++) for (let i = 1; i < c.p.length; i++) { const h = home(i); let q = h ? lerp3(c.p[i], h[0], h[1]) : c.p[i]; q = add(c.p[i - 1], mul(norm(sub(q, c.p[i - 1]), [0, 0, -1]), c.link)); c.p[i] = off(q, cs); }
      c.v = c.p.map((p, i) => cap(mul(sub(p, o[i]), 1 / dt), 480));
    };
    rags.forEach((c, i) => { const r = ragRoot(s, i), root = W(r.at), way = norm(add(mul(r.out, 0.34), [0, 0, -1])); chain(c, root, 460, 3.0, [...trunk, ...beast], (k) => [add(root, mul(way, k * c.link)), 0.012]); });
    locks.forEach((c, i) => { const r = lockRoot(s, i), root = W(r.at), way = norm(add(mul(r.out, 0.5), [0, 0, -1])); chain(c, root, 520, 3.6, trunk, (k) => (k < 2 ? [add(root, mul(way, k * c.link)), 0.25] : null)); });
    { const root = W(plaitRoot(s)); chain(plait, root, 640, 3.2, trunk, (k) => [add(root, mul(norm(add(mul(s.face[0], 0.35), [0, 0, -1])), k * plait.link)), 0.01]); }
    apron.forEach((c, i) => { const r = apronRoot(s, i), root = W(r.at), way = norm(add(mul(r.out, 0.3), [0, 0, -1])); chain(c, root, 620, 4.0, [...legs, ...beast], (k) => [add(root, mul(way, k * c.link)), 0.05]); });
    // (its strips side by side, never further apart than the leather is wide)
    for (let k = 1; k < APRON_N; k++) for (let i = 0; i + 1 < APRON; i++) { const a = apron[i].p[k], b = apron[i + 1].p[k], d = sub(b, a), L = len(d) || 1, most = 2.4 + 0.25 * k; if (L > most) { const e = mul(d, (0.4 * (L - most)) / L); apron[i].p[k] = add(a, e); apron[i + 1].p[k] = sub(b, e); } }
    { const root = W(add(s.pelvis, add(mul(s.hips[0], B0.waistDeep * 0.7), add(mul(s.hips[1], B0.waistHalf + 2.4), mul(s.hips[2], 2))))); chain(stone, root, 640, 3.0, trunk, () => null); }
    if (t >= next / m.fps - 1e-9 && t >= -1e-9) {
      const bk = (p: V3): V3 => [p[0] - X, p[1], p[2]], all = (cs: Chain[]): V3[][] => cs.map((c) => c.p.map(bk));
      out.push({ rags: all(rags), locks: all(locks), plait: plait.p.map(bk), apron: all(apron), stone: stone.p.map(bk) });
      next++;
    }
  }
  while (out.length < m.n) out.push(out[out.length - 1]);
  KEPT.set(m.name, out);
  return out;
}
export interface WnFrame { m: WnMove; i: number; t: number; M: Moment7; hung: Hung }
export function frameOf(m: WnMove, i: number): WnFrame { const t = i / m.fps; return { m, i, t, M: momentAt(m, t), hung: hungOf(m)[i] }; }
void BOAR_STAND; void implodeAt; void track;
