// THE WARDEN WEARS THE PRISON: HIS MOVES (art/warden_prison.ts, his great moments: warden_prison_poses.ts). Whole lists of pictures, 30 a second unless
// said. What hangs on him (coat, door, lantern) is never said by hand: each is a weight on a spring that his chest drags about, and comes after him.
//   idle, walk   the hammer on his shoulder      slam   both hands, down before him      gate   the stone driven upright into the floor, his face to the roof
//   pinned       thrown on his face, lying (LIE), up again by the hammer (RISE)
import { WD_CANVAS, wardenJoints } from './warden2_sculpt';
import type { V3 } from './skeleton';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import { elbows } from './warden_anew_grips';
import { turn } from './warden_anew';
import type { Fx, WpPose } from './warden_prison';
import { B, BODY, CALLS, DOWN, FALL, HIT, HUNG, PINNED, PLANT, ROUND, armsTo, edgeOf, foot, shouldered, sparks, struck } from './warden_prison_poses';
import type { Pv } from './warden_prison_poses';
import { D, E, TAU, TILE, clamp01, hash, mix, smooth } from './warden2_moves';

/** What the game walks him at, tiles a second. */
export const WALKS = 2.2;
export { WD_CANVAS };
export interface WpMove { n: number; fps: number; hit?: number; hold?: (f: number) => number; at: WpPose[] }

/** ON HIS SHOULDER: the stone behind it, low enough that his head is seen over it from his right. */
const AT = E(26, -30, 88), WAY = E(-0.86, -0.36, 0.3);
const carried = (q: Partial<Pv>, at: V3 = AT, w: V3 = WAY): WpPose => shouldered({ ...BODY, ...q } as Pv, at, w, true);

/** The frame (beam, face) `a` turned toward `b` by `k`. */
function turned(a: readonly [V3, V3], b: readonly [V3, V3], k: number): [V3, V3] {
  const ax = cross(a[0], b[0]), s = len(ax), g = Math.atan2(s, dot(a[0], b[0])) / D, u = s > 1e-4 ? norm(ax) : a[1];
  const h = turn(a[0], u, g * k), was = turn(a[1], u, g * k), full = turn(a[1], u, g), r = Math.atan2(dot(cross(full, b[1]), b[0]), dot(full, b[1])) / D;
  return [h, turn(was, h, r * k)];
}
/** Between two whole poses. */
export function blend(a: WpPose, b: WpPose, k: number): WpPose {
  const o: Record<string, unknown> = { ...a }, A = a as unknown as Record<string, unknown>;
  for (const [n, v] of Object.entries(b)) {
    const w = A[n];
    if (typeof v === 'number' && typeof w === 'number') o[n] = w + (v - w) * k;
    else if (Array.isArray(v) && Array.isArray(w) && typeof v[0] === 'number') o[n] = lerp3(w as unknown as V3, v as unknown as V3, k);
    else o[n] = (w === undefined || k >= 0.5) && v !== undefined ? v : w;
  }
  for (const n of Object.keys(A)) if (!(n in b) && k >= 0.5) delete o[n];
  const [haft, strike] = turned([a.haft, a.strike], [b.haft, b.strike], k), p = o as unknown as WpPose;
  return { ...p, haft, strike, thumbR: haft, thumbL: p.two > 0.5 ? haft : b.two > 0.5 || a.two > 0.5 ? haft : p.thumbL, doorHeld: k < 0.15 ? a.doorHeld : k > 0.85 ? b.doorHeld : Math.min(a.doorHeld, b.doorHeld) };
}
type Ease = (k: number) => number;
const IN: Ease = (k) => k * k, OUT: Ease = (k) => 1 - (1 - k) * (1 - k), IO: Ease = smooth, OUT3: Ease = (k) => 1 - (1 - k) ** 3;
export type Key = readonly [number, WpPose, Ease];
export const keyedW = (keys: readonly Key[]) => (f: number): WpPose => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) return blend(keys[i - 1][1], keys[i][1], keys[i][2]((f - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])));
  return keys[keys.length - 1][1];
};

/** A list made whole: his elbows through it, and what hangs on him, late. */
export function whole(n: number, fps: number, at: (f: number) => WpPose, o: { loop?: boolean; ground?: number; fx?: (f: number) => Fx | undefined } = {}): WpPose[] {
  const ps = Array.from({ length: n }, (_, f) => {
    let p = at(f);
    // (a hand's breadth short of the beam, the shoulder gives)
    for (let i = 0; i < 4; i++) for (const s of [1, -1] as const) { if (s > 0 && p.two < 0.99) continue; const A = wardenJoints(p).arm[s], m = sub(A.want, A.fist), k = s > 0 ? 'shL' : 'shR'; if (len(m) > 0.3 && len(m) < 14) p = { ...p, [k]: add(p[k], mul(m, 0.8)) }; }
    return p;
  });
  elbows(ps, -1, (f) => ps[f].thumbR ?? null);
  elbows(ps, 1, (f) => (ps[f].two > 0.5 ? ps[f].thumbL ?? null : null));
  const chest = ps.map((p) => wardenJoints(p).chest.at([0, 0, 90])), DT = 1 / 240, N = Math.round((n / fps) / DT), g = o.ground ?? 0;
  const c = (t: number): V3 => { const f = t * fps, i = Math.floor(f), get = (j: number): V3 => (o.loop ? chest[((j % n) + n) % n] : chest[Math.max(0, Math.min(n - 1, j))]); return lerp3(get(i), get(i + 1), f - i); };
  // (the coat's hem; the door on his arm; the lantern on its hook: how stiff, how soon at rest, how far a speed throws it)
  const K = [{ w: 8.5, z: 0.55, g: 0.0050 }, { w: 10, z: 0.35, g: 0.0030 }, { w: 9.5, z: 0.16, g: 0.0040 }], x: V3[] = K.map(() => [0, 0, 0]), v: number[][] = K.map(() => [0, 0, 0]), out: V3[][] = [];
  for (let round = o.loop ? 6 : 0; round >= 0; round--) for (let i = 0; i < N; i++) {
    if (!round && i % Math.round(1 / fps / DT) === 0) out.push(x.slice());
    const t = i * DT, a = c(t - 0.017), b = c(t + 0.017), q: V3 = [(b[0] - a[0]) / 0.034 + g, (b[1] - a[1]) / 0.034, (b[2] - a[2]) / 0.034];
    K.forEach((k, m) => { for (let j = 0; j < 3; j++) { const want = -q[j] * k.g * (j === 2 ? 0.6 : 1); v[m][j] += (k.w * k.w * (want - x[m][j]) - 2 * k.z * k.w * v[m][j]) * DT; } x[m] = add(x[m], mul(v[m] as unknown as V3, DT)); });
  }
  const cap = (q: V3, m: number): V3 => { const l = len(q); return l > m ? mul(q, m / l) : q; };
  return ps.map((p, f) => {
    const [a, b, d] = out[Math.min(out.length - 1, f)], coat = cap(a, 1.05), door = cap(b, 0.8), lamp = cap(d, 0.9), stirs = Math.min(1, len(coat) * 1.6);
    return { ...p, blow: E(Math.min(0.32, p.blow[0] + coat[0]), p.blow[1] + coat[1], p.blow[2] + Math.max(-0.1, coat[2]) + 0.35 * Math.min(1, len(coat))), wave: (o.loop ? (f / n) * TAU : (f / fps) * 7) * (0.35 + 0.65 * stirs), doorHang: norm(E(p.doorHang[0] + door[0], p.doorHang[1] + Math.max(-0.05, door[1]), p.doorHang[2] + Math.max(0, door[2]))), lamp: norm(E(lamp[0], lamp[1], -1 + Math.max(0, lamp[2]))), fx: o.fx?.(f) };
  });
}

/** Stones thrown up out of the floor at `c`, `t` seconds after: gone as they come down. */
const flying = (c: V3, t: number, n: number, out: number, up: number, big: number, seed: number): NonNullable<Fx['stones']> => Array.from({ length: n }, (_, i) => {
  const a = hash(i, 1, seed) * TAU, r = 8 + out * (0.3 + 0.7 * hash(i, 2, seed)) * t, z = up * (0.45 + 0.55 * hash(i, 3, seed)) * t - 330 * t * t;
  return [E(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, z + 2), z < -2 ? 0 : big * (0.45 + 0.55 * hash(i, 4, seed))] as const;
}).filter((q) => q[1] > 0);

// =================================================================================================
const STAND = carried({}), IDLE_N = 10;
const idle = (f: number): WpPose => { const k = f / IDLE_N, b = 0.5 - 0.5 * Math.cos(TAU * k), l = 0.5 - 0.5 * Math.cos(TAU * (k - 0.13)); return carried({ breath: 1.5 * b, lean: 17 - 1.2 * b, headUp: -4 + 1.2 * l, shL: E(2, 9, 2 + l), shR: E(1, -9, 3 + 1.1 * l) }); };

// HE WALKS: few things moving. A foot comes down, all of him onto it; he heaves up over it; the stone rocks on his shoulder, late.
const WALK_N = 16, STRIDE = WALKS * TILE, DN = 0.63, FRONT = 35;
const footAt = (k0: number, s: 1 | -1): { at: V3; toe: number } => {
  const k = ((k0 % 1) + 1) % 1, l = s * 20, o = s * 20;
  if (k <= DN) { const u = k / DN, toe = u > 0.64 ? 38 * smooth((u - 0.64) / 0.36) : 0; return { at: foot(FRONT - STRIDE * k, l, toe, 0, o), toe }; }
  const u = (k - DN) / (1 - DN), toe = 38 * (1 - smooth(clamp01(u / 0.55)));
  return { at: foot(FRONT - STRIDE * DN + STRIDE * DN * smooth(u), l + s * 1.5 * Math.sin(Math.PI * u), toe, 9 * Math.sin(Math.PI * u) ** 1.2, o), toe };
};
const walk = (f: number): WpPose => {
  const k = f / WALK_N, L = footAt(k, 1), R = footAt(k + 0.5, -1), drop = Math.sin(TAU * 2 * (k + 0.045)), over = Math.cos(TAU * (k - 0.3)), rock = Math.sin(TAU * 2 * (k - 0.1));
  return carried({ hip: E(4, 2.8 * over, -13 - 2.6 * drop), lean: 21 + 1.2 * drop, hipLean: 8, twist: 3 - 5 * Math.cos(TAU * k), hipTwist: 2 + 5 * Math.cos(TAU * k), roll: 2 - 2.4 * over, hipRoll: 1 + 1.6 * over, headUp: -3, footL: L.at, footR: R.at, toeL: L.toe, toeR: R.toe, outL: 20, outR: -20, shR: E(1, -9, 3 + 0.9 * rock) }, E(26, -30, 88), E(-0.86, -0.36 + 0.015 * rock, 0.3 + 0.035 * rock));
};

// THE SLAM: up over his horns, all of him behind it; it hangs; down, all of him after it. The blow on the 22nd picture (0.75 s).
export const SLAM_HIT = 22;
const plain = (q: Pv): Pv => ({ ...q, blow: BODY.blow, doorHang: E(0, 0.2, -1), wave: 0, lamp: E(0, 0, -1) });
const Hu = plain(HUNG), Hu2: Pv = { ...Hu, hip: E(-17, -3, -10), lean: -33, grip: E(-37, -8, 120), th: 218, breath: 2.6 }, Fa = plain(FALL), Do = plain(DOWN), Do2: Pv = { ...Do, hip: E(25, 1, -20), lean: 60 };
export const LIFTED: WpPose = struck(plain({ ...B, hip: E(6, 1, -13), lean: 16, hipLean: 8, twist: -8, grip: E(36, -14, 76), th: 74, az: -8, footL: E(30, 22, 7), outL: 18, footR: E(-14, -22, 7), outR: -26, doorAz: 62 }), 20, true);
const gather = carried({ hip: E(-3, -1, -18), lean: 22, twist: -14, hipTwist: -8, headUp: 0, doorAz: 48 });
const up = keyedW([[0, STAND, IO], [5, gather, IO], [13, struck(Hu, 20, true), OUT], [17, struck(Hu2, 20, true), IO]]);
const down = keyedW([[26, struck(Do2, 24.2, true), IO], [36, LIFTED, IO], [46, STAND, IO]]);
const fell = (f: number): Pv => (f < 20 ? (mix(Hu2, Fa, ((f - 17) / 3) ** 1.6) as Pv) : f < SLAM_HIT ? (mix(Fa, Do, (f - 20) / 2) as Pv) : (mix(Do, Do2, OUT(clamp01((f - SLAM_HIT) / 3))) as Pv));
const slam = (f: number): WpPose => (f <= 17 ? up(f) : f <= 26 ? struck(fell(f), 20 + 4.2 * clamp01((f - 17) / 5), true) : down(f));
const sheet = (from: number, to: number): NonNullable<Fx['sheet']> => Array.from({ length: 23 }, (_, i) => edgeOf(struck(fell(from + ((to - from) * i) / 22), 20, true)));
const slamFx = (f: number): Fx | undefined => {
  const fx: Fx = {}, t = (f - SLAM_HIT) / 30;
  if (f > 18 && f <= SLAM_HIT + 1) fx.sheet = sheet(Math.max(17.4, f < SLAM_HIT ? f - 2.6 : f === SLAM_HIT ? 19.6 : 20.8), Math.min(f, SLAM_HIT));
  if (t >= 0 && t < 0.3) fx.stones = flying(HIT, t + 0.04, 9, 170, 210, 5.4, 3);
  if (t >= 0 && t < 0.13) fx.sparks = sparks(E(HIT[0], HIT[1], 6 + 40 * t), E(0, 0, 1), 12, 10 + 90 * t, 2.6, 4);
  return Object.keys(fx).length ? fx : undefined;
};

// THE GATE: the stone up over him on end, driven straight down; he comes up over it, his face to the roof, and stays so while the chains scream; then it goes
// back on his shoulder.
export const GATE_HIT = 20;
const HIGH: WpPose = struck(plain({ ...B, hip: E(-2, 1, -1), lean: -12, hipLean: -6, twist: -8, headUp: 10, jaw: 0, th: 270, az: -90, grip: E(34, -14, 124), shL: E(6, -1, 8), shR: E(6, -2, 8), footL: E(22, 26, 9), outL: 24, toeL: 14, footR: E(-20, -24, 9), toeR: 14, outR: -26, doorAz: 72 }), 24, true);
const DROVE: WpPose = struck(plain({ ...B, hip: E(6, 1, -24), lean: 36, hipLean: 18, twist: -12, headUp: -6, th: 270, az: -90, grip: E(52, -18, 78), shL: E(8, -1, -5), shR: E(6, -2, -4), footL: E(24, 26, 7), outL: 24, footR: E(-22, -24, 7), outR: -26, doorAz: 78 }), 24, true);
export const CALL: WpPose = struck(plain(CALLS), 24, true);
const gateAt = keyedW([[0, STAND, IO], [5, gather, IO], [13, HIGH, OUT], [17, HIGH, IO], [GATE_HIT, DROVE, IN], [23, DROVE, IO], [32, CALL, OUT], [50, CALL, IO], [57, LIFTED, IO], [66, STAND, IO]]);
const gate = (f: number): WpPose => { const p = gateAt(f); return f > 30 && f < 51 ? { ...p, headUp: p.headUp + 1.6 * Math.sin(f * 2.2), breath: 1.2 + Math.sin(f * 0.5) } : p; };
const gateFx = (f: number): Fx | undefined => { const t = (f - GATE_HIT) / 30, c = E(52, -20, 0); return t < 0 || t > 0.45 ? undefined : { stones: flying(c, t + 0.04, 11, 190, 220, 4.2, 7), ...(t < 0.12 ? { sparks: sparks(E(c[0], c[1], 5), E(0, 0, 1), 10, 11 + 80 * t, 3.4, 9) } : {}) }; };

// UNDER HIS OWN SPIKES: driven onto his face; he lies, and heaves at it (LIE); then up by the hammer (RISE).
export const LIE = 12, LIES = 14, RISE = LIE + LIES;
const flat = (q: Partial<Pv> = {}): WpPose => ({ ...struck(plain({ ...PINNED, ...q } as Pv), 18, true), two: 0, handL: E(34, 46, 9), openL: 1, thumbL: E(0.2, -1, 0.2), elbowL: E(0, 1, 0.3), jaw: 1 });
const h = norm(E(0.4, -0.52, -0.74));
const KNEES: WpPose = { ...STAND, hip: E(-10, 0, -32), lean: 48, hipLean: 34, twist: 6, headUp: 4, grip: E(28, -36, 68), haft: h, strike: norm(cross(h, E(0, 0, 1))), thumbR: h, footL: E(2, 24, 7), footR: E(-46, -21, 12), toeR: 58, doorHeld: 0, doorAz: 70, handL: E(34, 40, 46), openL: 1, thumbL: E(0.2, -1, 0.2), jaw: 1 };
const HAULS: WpPose = struck(plain({ ...B, hip: E(-4, 0, -34), lean: 46, hipLean: 30, twist: -10, headUp: -4, th: 270, az: -90, grip: E(48, -16, 78), footL: E(26, 24, 7), outL: 20, footR: E(-42, -21, 13), toeR: 56, outR: -18, doorAz: 74 }), 24, true);
const pinnedAt = keyedW([[0, STAND, IO], [3, KNEES, IN], [6, flat(), IN], [8, flat({ hip: E(-26, 0, -36), headUp: 30 }), OUT], [11, flat(), IO], [RISE, flat(), IO], [RISE + 9, HAULS, IO], [RISE + 14, HAULS, IO], [RISE + 21, LIFTED, IO], [RISE + 29, STAND, IO]]);
const heaves = (f: number): WpPose => { const u = (f - LIE) / LIES, k = Math.max(0, Math.sin(TAU * u)) ** 1.5; return flat({ hip: E(-26 + k, 0, -39 + 3.2 * k), lean: 80 - 5 * k, headUp: 24 + 9 * k, shL: E(6, 4, 2 + 2 * k), breath: k }); };
const pinned = (f: number): WpPose => (f >= LIE && f < RISE ? heaves(f) : pinnedAt(f));

// FROM THE SIDE, flat and all the way round before him, from his right to his left: now and then in place of the slam; and always for a crowd.
export const SIDE_HIT = 21;
const Pl = plain(PLANT), Pl2: Pv = { ...Pl, twist: -84, hipTwist: -48, az: -146, hip: E(7, -1, -18), lean: 29 }, Ro = plain(ROUND), Ro2: Pv = { ...Ro, twist: 62, hipTwist: 40, az: 84, grip: E(26, 30, 50), roll: 11, lean: 12, headTurn: 6 };
const round = (f: number): Pv => (f < 24 ? (mix(Pl2, Ro, clamp01((f - 17) / 7) ** 1.25) as Pv) : (mix(Ro, Ro2, OUT(clamp01((f - 24) / 5))) as Pv));
const sideUp = keyedW([[0, STAND, IO], [5, gather, IO], [13, struck(Pl, 20, true), OUT], [17, struck(Pl2, 20, true), IO]]), sideDown = keyedW([[29, struck(Ro2, 22, true), IO], [38, LIFTED, IO], [48, STAND, IO]]);
const side = (f: number): WpPose => (f <= 17 ? sideUp(f) : f <= 29 ? struck(round(f), 20 + 2 * clamp01((f - 17) / 5), true) : sideDown(f));
const sideFx = (f: number): Fx | undefined => (f > 18 && f < 28 ? { sheet: Array.from({ length: 27 }, (_, i) => edgeOf(struck(round(Math.max(17.2, f - 4.4) + ((f - Math.max(17.2, f - 4.4)) * i) / 26), 20, true))) } : undefined);

// THE PRISONERS LET OUT: his own door swung round before him; the great key beaten on it, three times; on the third the cells spring open.
export const BEAT_HIT = 32;
const door = { hip: E(0, 0, -12), lean: 20, hipLean: 8, twist: 14, headUp: 4, headTurn: 8, jaw: 1, doorAz: -58, doorOut: E(23, 6, -2) };
const knock = (hand: V3, key: V3, o: Partial<Pv> = {}): WpPose => ({ ...carried({ ...door, ...o }), doorHeld: 0, handL: hand, handLWay: norm(key), thumbL: norm(key), elbowL: E(-0.5, 0.5, -0.9), bigKey: norm(key) });
const KUP = knock(E(12, 34, 96), E(0.35, 0.5, 0.85), { twist: 22, shL: E(-1, 11, 7), lean: 15, headUp: 8 }), KON = knock(E(21, 21, 74), E(0.95, 0.45, 0.15), { twist: 6, lean: 25, hip: E(2, 0, -15) });
const beatAt = keyedW([[0, STAND, IO], [8, KUP, IO], [12, KON, IN], [18, KUP, OUT], [22, KON, IN], [28, KUP, OUT], [BEAT_HIT, KON, IN], [36, KON, IO], [50, STAND, IO]]);
const beatFx = (f: number): Fx | undefined => { const b = [12, 22, BEAT_HIT].find((k) => f >= k && f < k + 4); return b === undefined ? undefined : { sparks: sparks(E(47, 34, 80), E(-0.4, -0.8, 0.6), b === BEAT_HIT ? 18 : 10, 9 + 7 * (f - b), 1.8, 41 + b) }; };

// WHAT HE FLINGS, his left arm: the shackle on its chain, whirled round beside him twice, and gone (FLING_HIT); or the bars torn out of his own door.
export const FLING_HIT = 24;
const throwing = (o: Partial<Pv>, hand: V3, open: number): WpPose => ({ ...carried({ hip: E(6, 1, -15), lean: 20, hipLean: 10, jaw: 0, headUp: 2, footL: E(26, 23, 7), footR: E(-22, -22, 7), doorAz: 84, ...o }), doorHeld: 0, handL: hand, openL: open, thumbL: E(0.1, -1, 0.3), elbowL: E(-0.4, 1, 0.1) });
const BACK1 = throwing({ twist: 26, hipTwist: 10 }, E(4, 48, 116), 0), BACK2 = throwing({ twist: 40, hipTwist: 20, hip: E(-6, 2, -17), lean: 8, footL: E(30, 23, 15), toeL: 12 }, E(-14, 46, 120), 0);
const THREW: WpPose = throwing({ hip: E(20, 3, -15), lean: 32, hipLean: 17, twist: -44, hipTwist: -24, headUp: 6, jaw: 1, footL: E(46, 21, 7), footR: foot(-20, -21, 48, 0, -22), toeR: 48, doorAz: 98 }, E(80, 20, 84), 1);
const HOLDS: WpPose = throwing({ hip: E(4, 1, -14), lean: 22, hipLean: 10, twist: -20, hipTwist: -10, headUp: 4 }, E(50, 34, 74), 0);
const flingAt = keyedW([[0, STAND, IO], [7, BACK1, IO], [19, BACK2, IO], [FLING_HIT, THREW, IN], [30, THREW, IO], [38, HOLDS, IO], [50, STAND, IO]]);
const whirl = (f: number, p: WpPose): Fx | undefined => {
  if (f < 4 || f >= FLING_HIT) return undefined;
  // (over his head, wider and wider, quicker and quicker; and from behind him out along his throw)
  const c = wardenJoints(p).arm[1].fist, u = (f - 4) / (FLING_HIT - 4), a = -TAU * (0.35 + 0.9 * u + 1.35 * u * u), r = 16 + 26 * clamp01(u * 1.6), d = norm(E(Math.cos(a), Math.sin(a), 0.06)), at: V3 = add(add(c, E(0, 0, 9)), mul(d, r));
  return { chains: [[c, at, 0]], ring: [at, d] };
};
const torn = (f: number, p: WpPose): WpPose => ({ ...p, barsGone: f < 8 ? 0 : f < 46 ? 1 : 0, heat: 1 });
const ironsFx = (f: number, p: WpPose): Fx | undefined => { if (f < 9 || f >= FLING_HIT) return undefined; const c = wardenJoints(p).arm[1].fist; return { irons: Array.from({ length: 5 }, (_, i) => [add(c, E(0, 0, 2)), norm(E(0.5, (i - 2) * 0.24, 0.8))] as const) }; };

// HIS END: hauled off backward over the floor, his heels ploughing it; then arms out of the cell behind him, more and more; in.
export const HAULS_N = 8, END_N = 34;
const limp = (o: Partial<Pv>, hr: V3, hl: V3): WpPose => ({ ...carried({ heat: 0, jaw: 1, doorAz: 60, ...o }), noHammer: 1, doorHeld: 0, handR: hr, openR: 1, thumbR: E(0, 1, 0.4), handL: hl, openL: 1, thumbL: E(0, -1, 0.4) });
const haul = (f: number): WpPose => { const s = Math.sin((f / HAULS_N) * TAU), c = Math.cos((f / HAULS_N) * TAU * 2); return limp({ hip: E(-16, 2 * s, -17 + 1.4 * c), lean: -26 + 3 * c, hipLean: -14, twist: 8 * s, roll: 4 * s, headUp: 20 - 4 * c, headTurn: -10 * s, footL: E(36, 22, 11 + 2 * s), toeL: -24, footR: E(30, -22, 11 - 2 * s), toeR: -24 }, E(38 + 5 * s, -48, 104 + 7 * c), E(44 - 5 * s, 44, 100 - 7 * c)); };
const TAKEN = limp({ hip: E(-10, 0, -8), lean: -20, hipLean: -10, twist: 10, headUp: 14, headTurn: -14, footL: E(26, 24, 9), footR: E(6, -25, 14) }, E(42, -44, 92), E(48, 40, 94));
const TAKEN2 = limp({ hip: E(-14, 0, -12), lean: -8, hipLean: -6, twist: -12, headUp: 20, headTurn: 16, footL: E(24, 24, 9), footR: E(10, -23, 9) }, E(48, -34, 80), E(40, 46, 84));
const DEEP = limp({ hip: E(-34, 0, -20), lean: 30, hipLean: 26, twist: -8, headUp: 4, footL: E(6, 18, 9), footR: E(-2, -18, 9), doorAz: 78, lampGone: 1 }, E(40, -26, 52), E(44, 26, 56));
const endAt = keyedW([[0, haul(0), IO], [5, TAKEN, OUT], [14, TAKEN2, IO], [21, TAKEN, IO], [END_N - 1, DEEP, IN]]);
const fled = keyedW([[0, STAND, IO], [5, TAKEN, OUT], [9, haul(0), IO]]);

const twos = (from: number, step = 2) => (f: number): number => (f <= from ? f : from + Math.floor((f - from) / step) * step);
export const WP_MOVES: Record<string, WpMove> = {
  idle: { n: IDLE_N, fps: 6, at: whole(IDLE_N, 6, idle, { loop: true }) },
  walk: { n: WALK_N, fps: WALK_N, at: whole(WALK_N, WALK_N, walk, { loop: true, ground: STRIDE * 0.45 }) },
  slam: { n: 47, fps: 30, hit: SLAM_HIT, hold: twos(24), at: whole(47, 30, slam, { fx: slamFx }) },
  gate: { n: 67, fps: 30, hit: GATE_HIT, hold: (f) => (f < 24 ? f : f < 34 || f > 50 ? 24 + ((f - 24) >> 1) * 2 : 34 + Math.floor((f - 34) / 4) * 4), at: whole(67, 30, gate, { fx: gateFx }) },
  side: { n: 49, fps: 30, hit: SIDE_HIT, hold: twos(29), at: whole(49, 30, side, { fx: sideFx }) },
  beats: { n: 51, fps: 30, hit: BEAT_HIT, hold: twos(0), at: whole(51, 30, beatAt, { fx: beatFx }) },
  fling: { n: 51, fps: 30, hit: FLING_HIT, hold: (f) => (f < 20 || f > 27 ? f - (f % 2) : f), at: whole(51, 30, flingAt).map((p, f) => ({ ...p, fx: whirl(f, p) })) },
  irons: { n: 51, fps: 30, hit: FLING_HIT, hold: (f) => (f < 20 || f > 27 ? f - (f % 2) : f), at: whole(51, 30, (f) => torn(f, flingAt(f))).map((p, f) => ({ ...p, fx: ironsFx(f, p) })) },
  fled: { n: 10, fps: 20, at: whole(10, 20, fled) },
  haul: { n: HAULS_N, fps: 14, at: whole(HAULS_N, 14, haul, { loop: true, ground: -260 }) },
  end: { n: END_N, fps: 15, at: whole(END_N, 15, endAt, { fx: (f) => ({ arms: armsTo(f / 15) }) }) },
  pinned: { n: RISE + 30, fps: 30, hold: (f) => (f < RISE ? f : twos(RISE)(f)), at: whole(RISE + 30, 30, pinned) },
};
export const WP_LISTS = Object.keys(WP_MOVES);
/** Seen from his right the stone and a horn stand before his face: he looks a little toward us there, whatever he does (not on his face). */
export const seenFrom = (p: WpPose, side: string): WpPose => { const t = side === 'side' ? 34 : side === 'front' ? 14 : 0; return t && p.lean < 70 ? { ...p, headTurn: p.headTurn - t } : p; };
