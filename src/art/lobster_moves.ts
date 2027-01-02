// HOW THE LOBSTER MOVES (floor 13: art/lobster.ts). Each list is his pose for every moment of it, in seconds; the rules strike by the times said here
// (godot/scripts/act2/pair/lobster.gd). THE BODY DOES THE BLOW: weight first, then speed; the wind-up is the slow part, the blow three pictures.
import type { V3 } from './skeleton';
import { CLAW, LB_FEET, LB_Z, TAIL_LEN, TAIL_ROOT, clawOf } from './lobster';
import type { Arm, LbPose } from './lobster';
import { D, KA, KN, KV, at3, clamp, mixn, ownOf, shake, sm, worldOf } from './pair_kit';

export interface Move<P> {
  n: number;
  fps: number;
  /** Where every picture is its own (seconds); elsewhere two go together. */
  fine?: readonly (readonly [number, number])[];
  loop?: boolean;
  /** (`side`: only for what falls: which way it lies; `Fall`) */
  pose: (t: number, side?: Fall) => P;
}
/** WHICH WAY HE FALLS. An animal lies on its side, never on its back (the art rulebook, 26 December, rule 3). 1: on his right, his belly to his left; -1: the other way round. Of the
 *  two, for each side he is seen from, the one that turns his belly and his eight legs to whoever looks (pair_moves.ts fallOf). */
export type Fall = 1 | -1;
const TAU = Math.PI * 2;

/** His tail as he stands: down behind him, its fan flat on the ground. */
const TAIL0 = [6, 14, 20, 18, 10, 2];
/** His claws as he stands: low before him, on the ground, the cutter on his left, the crusher on his right. */
export const CUT0: Arm = { hand: [85, 31, -12], fwd: [1, -0.1, -0.02], up: [0, 0.4, 0.92], open: 0.12 };
export const CRUSH0: Arm = { hand: [84, -33, -8], fwd: [1, 0.12, -0.03], up: [0, -0.34, 0.94], open: 0.16 };
const ANTS0: [number, number][] = [[18, 44], [30, 34], [50, 12], [70, -12]];

export const PERIOD = 2.4;
export function lbStand(t: number): LbPose {
  const a = (TAU * t) / PERIOD, s = Math.sin(a), u = ((t / PERIOD) % 1 + 1) % 1;
  const ant = (sd: number): [number, number][] => ANTS0.map(([r, e], i): [number, number] => [r + 14 * Math.sin(a + sd * 1.8 - i * 0.6) * (i / 3), e + (3 + 5 * i) * Math.sin(a + (sd > 0 ? 0 : 2.4) - i * 0.7) * 0.6]);
  // (his claws open slowly and shut at once, by turns)
  const jaw = (ph: number): number => { const v = (u + ph) % 1; return v < 0.7 ? 0.1 + 0.3 * sm(v / 0.7) : v < 0.76 ? 0.4 - 0.4 * sm((v - 0.7) / 0.05) : 0.1 * sm((v - 0.76) / 0.24); };
  return {
    x: 0, y: 0, z: LB_Z + 0.9 * s, yaw: 0, pitch: 0.8 * s, roll: 0,
    feet: LB_FEET.map((f): V3 => [f[0], f[1], f[2]]), loose: false,
    tail: TAIL0.map((d, i) => d + 2 * Math.sin(a - i * 0.5) * (i / 5)), wag: [0, 0, 0, 0, 0, 0], fan: 0.55 + 0.1 * s,
    arms: [{ ...CUT0, hand: [CUT0.hand[0], CUT0.hand[1], CUT0.hand[2] + 1 + s], open: jaw(0) }, { ...CRUSH0, hand: [CRUSH0.hand[0], CRUSH0.hand[1], CRUSH0.hand[2] + 1 - s], open: jaw(0.5) }],
    ants: [ant(1), ant(-1)], eyes: 1 + 0.12 * Math.sin(2 * a), stalk: 5 * s, glint: 0, chew: (t / PERIOD) * 2, alive: true,
  };
}
const S0 = lbStand(0);
const fresh = (): LbPose => ({ ...lbStand(0), arms: [{ ...S0.arms[0] }, { ...S0.arms[1] }] });

// --- small helps ---
type Keys<T> = ReadonlyArray<readonly [number, T, ('in' | 'out' | 'lin' | 'whip' | 'back')?]>;
/** An arm by its keys. */
interface ArmKeys { hand: Keys<V3>; fwd: Keys<V3>; up: Keys<V3>; open: Keys<number>; elbow?: V3 }
const armAt = (t: number, k: ArmKeys): Arm => ({ hand: KV(t, k.hand), fwd: KV(t, k.fwd), up: KV(t, k.up), open: KN(t, k.open), elbow: k.elbow });
/** Turned about a place of his own body that stays where it is over the floor (`q` his own frame, there at `x`, `z`). */
const about = (P: LbPose, pitch: number, x: number, z: number, q: V3 = [-37, 0, 0]): void => {
  const c = Math.cos(pitch * D), s = Math.sin(pitch * D);
  P.pitch = pitch; P.x = x - (q[0] * c + q[2] * s); P.z = z - (-q[0] * s + q[2] * c);
};
/** His feelers: laid back by `k` (0 as he stands, 1 along his back, -1 thrown forward), up by `u`; `tr`: trembling. */
const feelers = (P: LbPose, k: number, u = 0, tr = 0, t = 0): void => {
  P.ants = P.ants.map((l, s) => l.map(([r, e], i): [number, number] => {
    const back: [number, number] = [[62, 40], [118, 26], [150, 4], [160, -6]][i] as [number, number], on: [number, number] = [[10, 16], [8, 8], [12, 0], [18, -4]][i] as [number, number], to = k >= 0 ? back : on, q = Math.abs(k);
    return [mixn(r, to[0], q) + tr * (2 + 3 * i) * Math.sin(t * 60 + i * 1.3 + s * 2), mixn(e, to[1], q) + u * (0.6 + 0.2 * i) + tr * (2 + 3 * i) * Math.cos(t * 53 + i + s)];
  })) as LbPose['ants'];
};
const bent = (base: readonly number[], add: number, each = 0): number[] => base.map((d, i) => d + add + each * i);
const mixP = (a: readonly number[], b: readonly number[], k: number): number[] => a.map((v, i) => mixn(v, b[i], k));
/** His feet follow his body as it goes `dx`: each a step after it, four at a time, `up` off the floor as they do. */
const steps = (P: LbPose, dx: number, up: number, wide = 1): void => { P.feet = LB_FEET.map((f, i): V3 => { const first = ((i >> 1) + i) % 2; return [f[0] + dx * (first ? 1 : 0.7), f[1] * wide, Math.max(0, up * (first ? 1 : 0.5))]; }); };

// ================================================================ HE STANDS, HE WALKS ================================================================
/** Seconds a round of his eight legs, and how far it takes him (tiles). */
export const WALK = { period: 0.72, pace: 2.9 } as const;
export function lbWalk(t: number): LbPose {
  const ph = (t / WALK.period) % 1, a = TAU * ph, P = lbStand(ph * PERIOD);
  const half = (WALK.pace * 39.19 * WALK.period) / 4;
  // (a wave from his last legs to his first, his two sides half a round apart: he scrapes along, low)
  P.feet = LB_FEET.map((r, i): V3 => { const u = (ph + (3 - (i >> 1)) * -0.25 + (i % 2 ? 0.5 : 0) + 2) % 1; if (u < 0.5) return [r[0] + half * (1 - 4 * u), r[1], 0]; const v = (u - 0.5) * 2; return [r[0] + half * (-1 + 2 * sm(v)), r[1] * (1 + 0.05 * Math.sin(Math.PI * v)), 11 * Math.sin(Math.PI * v)]; });
  P.z = LB_Z - 1 + 1.6 * Math.sin(2 * a); P.yaw = 2.2 * Math.sin(a); P.roll = 2.4 * Math.sin(a + 0.6); P.pitch = 1 + 0.9 * Math.sin(2 * a + 1);
  P.tail = TAIL0.map((d, i) => d + 2.4 * Math.sin(a - i * 0.5) * (i / 5)); P.wag = [0, 1, 2, 3, 3, 3].map((k, i) => k * 1.3 * Math.sin(a - i * 0.6));
  P.arms[0].hand = [CUT0.hand[0] + 3 * Math.sin(a), CUT0.hand[1] + 1, CUT0.hand[2] + 3 + 1.6 * Math.sin(a + 0.5)]; P.arms[1].hand = [CRUSH0.hand[0] - 3 * Math.sin(a), CRUSH0.hand[1] - 1, CRUSH0.hand[2] + 3 - 1.6 * Math.sin(a + 0.5)];
  P.arms[0].open = 0.16 + 0.08 * Math.sin(a); P.arms[1].open = 0.16 - 0.08 * Math.sin(a);
  return P;
}

// ================================================================ 1. THE SNAP ================================================================
/** The cutter drawn back over his left shoulder, open as wide as the knight is tall, one jaw over the other; he lunges, it shuts. The game carries him LUNGE tiles between `go` and `hit`. */
export const SNAP = { long: 1.5, top: 0.5, go: 0.7, hit: 0.8, held: 1.02 } as const;
function snap(t: number): LbPose {
  const S = SNAP, P = fresh(), tr = shake(t, 0.3, S.go, 0.9, 1);
  P.arms = [armAt(t, {
    hand: [[0, CUT0.hand], [S.top, [66, 40, 34], 'out'], [S.go, [61, 42, 38]], [S.hit - 0.034, [86, 32, 24], 'lin'], [S.hit, [100, 10, 2], 'lin'], [S.held, [101, 9, 1]], [S.long, CUT0.hand]],
    fwd: [[0, CUT0.fwd], [S.top, [1, 0.04, 0.62], 'out'], [S.go, [1, 0.06, 0.72]], [S.hit, [1, -0.12, -0.04], 'lin'], [S.held, [1, -0.12, -0.04]], [S.long, CUT0.fwd]],
    up: [[0, CUT0.up], [S.top, [-0.1, 0.96, 0.3], 'out'], [S.go, [-0.1, 0.96, 0.3]], [S.hit, [0, 0.7, 0.7], 'lin'], [S.held, [0, 0.72, 0.7]], [S.long, CUT0.up]],
    open: [[0, S0.arms[0].open], [S.top, 1.12, 'out'], [S.go, 1.2], [S.hit - 0.04, 1.0, 'lin'], [S.hit, 0, 'lin'], [S.held + 0.1, 0], [S.long, S0.arms[0].open]], elbow: [-0.5, 0.8, 0.6],
  }), armAt(t, {
    hand: [[0, CRUSH0.hand], [S.top, [82, -26, -5]], [S.hit, [58, -46, 0], 'in'], [S.held, [58, -46, 0]], [S.long, CRUSH0.hand]], fwd: [[0, CRUSH0.fwd], [S.hit, [1, -0.3, 0], 'in'], [S.held, [1, -0.3, 0]], [S.long, CRUSH0.fwd]], up: [[0, CRUSH0.up]], open: [[0, 0.1], [S.long, 0.1]],
  })];
  P.arms[0].hand = at3(P.arms[0].hand, [0, 0, 1], tr);
  P.glint = KN(t, [[0, 0], [0.34, 0], [S.top, 1, 'out'], [S.hit, 1], [S.hit + 0.12, 0]]);
  P.x = KN(t, [[0, 0], [S.top, -20, 'out'], [S.go, -23], [S.hit, 22, 'in'], [S.held, 24], [S.long, 0]]);
  P.pitch = KN(t, [[0, 0], [S.top, -13, 'out'], [S.go, -15], [S.hit, 8, 'in'], [S.held, 8], [S.long, 0]]);
  P.z = KN(t, [[0, LB_Z], [S.top, LB_Z + 4, 'out'], [S.hit, LB_Z - 3, 'in'], [S.held, LB_Z - 3], [S.long, LB_Z]]);
  P.yaw = KN(t, [[0, 0], [S.top, 13, 'out'], [S.go, 15], [S.hit, -9, 'in'], [S.held, -9], [S.long, 0]]);
  P.roll = KN(t, [[0, 0], [S.top, 9, 'out'], [S.hit, -6, 'in'], [S.long, 0]]);
  steps(P, KN(t, [[0, 0], [S.top, -12], [S.go, -14], [S.hit, 18, 'in'], [S.held, 18], [S.long, 0]]), KN(t, [[0, 0], [0.2, 7], [S.top - 0.06, 0], [S.go, 0], [S.hit - 0.05, 10], [S.hit, 0], [1.16, 0], [1.3, 7], [S.long, 0]]), KN(t, [[0, 1], [S.hit, 1.1], [S.long, 1]]));
  const c = KN(t, [[0, 0], [S.top, 16, 'out'], [S.hit, -10, 'in'], [S.held, -8], [S.long, 0]]); P.tail = TAIL0.map((d, i) => d + c * (0.3 + i * 0.12)); P.fan = KN(t, [[0, 0.55], [S.top, 0.3], [S.hit, 1], [S.long, 0.55]]);
  feelers(P, KN(t, [[0, 0], [S.top, 0.9], [S.go, 1], [S.hit + 0.08, -0.5], [S.long, 0]]));
  P.eyes = 1 + 0.5 * P.glint;
  return P;
}

// ================================================================ 2. THE SMASH ================================================================
/** Up on his tail, as high as a house, both claws over his head, his pale belly to the hero; down with everything; the claws are in the paving, and he has to pull them out. */
export const SMASH = { long: 2.5, top: 0.56, go: 0.95, hit: 1.05, tug: [1.42, 1.74], out: 1.98 } as const;
/** (his tail under him as he stands on it) */
const PROP = [2, 0, -10, -34, -58, -74];
/** How he stands up there, `k` of the way (0 on his legs, 1 up): `lean`: beyond upright, degrees. */
function risen(P: LbPose, k: number, lean = 0, tr = 0): void {
  const kk = clamp(k, 0, 1.1);
  about(P, -74 * kk - lean, mixn(-37, -30, kk) - 0.35 * lean, mixn(LB_Z, 58, sm(kk)) + tr * 0.6);
  P.tail = mixP(TAIL0, PROP, clamp(kk)); P.fan = mixn(0.55, 1.15, clamp(kk));
  // (his legs off the ground, reaching out to both sides, the last pair longest on it)
  P.loose = k > 0.3;
  if (P.loose) P.feet = LB_FEET.map((_, i): V3 => { const r = i >> 1, s = i % 2 ? -1 : 1, w = 3 * Math.sin(k * 9 + i * 1.7 + tr); return [[38, 17, -4, -25][r] + 2 * w, s * ([49, 56, 56, 48][r] + w), [-26, -30, -30, -28][r] - w]; });
  else P.feet = LB_FEET.map((f, i): V3 => { const r = i >> 1, q = k / 0.3; return [f[0] - 14 * q * (r < 2 ? 1 : 0.4), f[1] * (1 - 0.06 * q), [26, 18, 9, 3][r] * q]; });
}
const UP: { cut: Arm; crush: Arm } = {
  cut: { hand: [92, 36, 24], fwd: [1, 0.06, 0.42], up: [-0.4, 0.25, 1], open: 0.06, elbow: [-0.1, 1, 0.2] },
  crush: { hand: [96, -37, 25], fwd: [1, -0.06, 0.42], up: [-0.4, -0.25, 1], open: 0.05, elbow: [-0.1, -1, 0.2] },
};
/** His claws in the paving: their points well under it (what is under it is cut off). Over the floor, `heave`: how hard he pulls. */
const IN: { cut: Arm; crush: Arm } = {
  cut: { hand: [88, 24, -9], fwd: [0.8, -0.1, -0.6], up: [0.55, 0.3, 0.8], open: 0.05 },
  crush: { hand: [86, -26, -5], fwd: [0.8, 0.1, -0.6], up: [0.55, -0.26, 0.8], open: 0.05 },
};
const mixArm = (a: Arm, b: Arm, k: number): Arm => ({ hand: KV(k, [[0, a.hand], [1, b.hand, 'lin']]), fwd: KV(k, [[0, a.fwd], [1, b.fwd, 'lin']]), up: KV(k, [[0, a.up], [1, b.up, 'lin']]), open: mixn(a.open, b.open, clamp(k)), elbow: b.elbow ?? a.elbow });
/** From up there to down, `u` 0 to 1 in three pictures: his whole length comes over. */
function falls(P: LbPose, u: number): void {
  risen(P, 1 - u, 0);
  if (u > 0.98) { P.loose = false; P.feet = LB_FEET.map((f): V3 => [f[0] + 14, f[1] * 1.1, 0]); }
  about(P, mixn(-78, 13, u), mixn(-30, -22, u), mixn(58, LB_Z + 3, u));
  P.tail = mixP(PROP, bent(TAIL0, -26, 3), u); P.fan = mixn(1.15, 0.8, u);
}
function smashBit(P: LbPose, t: number, K: { from: number; top: number; go: number; hit: number }, first: boolean): boolean {
  if (t < K.go) {
    const k = KN(t, [[K.from, first ? 0 : -0.02], [K.top, 1, 'out'], [K.go, 1.02]]), lean = KN(t, [[K.top - 0.1, 0], [K.go, 9]]), tr = shake(t, K.top - 0.1, K.go, 1.1, 2);
    risen(P, k, lean, tr);
    const u = clamp((t - K.from) / (K.top - K.from)), from = first ? [CUT0, CRUSH0] : [IN.cut, IN.crush];
    P.arms = [mixArm(from[0], UP.cut, sm(u ** 0.8)), mixArm(from[1], UP.crush, sm(u ** 0.8))];
    for (const a of P.arms) a.hand = at3(a.hand, [1, 0, 0], tr * 0.8);
    feelers(P, sm(u)); P.eyes = 1 + 0.6 * sm(u); P.chew = t * 2;
    return true;
  }
  if (t <= K.hit + 1e-6) {
    const u = clamp((t - K.go) / (K.hit - K.go)) ** 1.35;
    falls(P, u);
    P.arms = [mixArm(UP.cut, IN.cut, u ** 0.8), mixArm(UP.crush, IN.crush, u ** 0.8)];
    feelers(P, mixn(1, 0.5, u), 24 * u); P.eyes = 1.6;
    return true;
  }
  return false;
}
function stuckIn(P: LbPose, t: number, hit: number): void {
  // (down on it, sunk; then he pulls: his back goes up and back, his feet push, the claws hold)
  const S = SMASH, a = t - hit, tug = KN(a, [[0, 0], [0.12, -0.35, 'out'], [0.24, 0], [S.tug[0] - S.hit - 0.12, 0.25], [S.tug[0] - S.hit, 1, 'out'], [S.tug[0] - S.hit + 0.14, 0.2], [S.tug[1] - S.hit - 0.1, 0.4], [S.tug[1] - S.hit, 1.2, 'out'], [S.out - S.hit, 1.3]]);
  P.pitch = 13 - 8 * tug; P.z = LB_Z - 5 + 6 * tug + 4 * Math.exp(-a * 9) * Math.cos(a * 34); P.x = 16 - 11 * tug;
  P.feet = LB_FEET.map((f, i): V3 => [f[0] + 14 + (i < 4 ? 6 : 0) * clamp(tug), f[1] * 1.1, 0]);
  P.tail = bent(TAIL0, -26 * Math.exp(-a * 5) + 8 * tug, 3 * Math.exp(-a * 5)); P.fan = 0.8;
  // (the claws stay where they are in the floor, whatever his body does)
  const Q: LbPose = { ...P, pitch: 13, z: LB_Z - 5, x: 16 };
  P.arms = [holdAt(P, Q, IN.cut, 0), holdAt(P, Q, IN.crush, 1)];
  feelers(P, 0.4, 10, 0.25, t); P.eyes = 1.2;
}
/** An arm of pose `Q` kept where it is over the floor while his body is as in `P`. */
function holdAt(P: LbPose, Q: LbPose, a: Arm, _k: number): Arm {
  const w = worldOf(Q, a.hand), f = worldOf(Q, at3(a.hand, a.fwd, 10)), u = worldOf(Q, at3(a.hand, a.up, 10));
  const back = (p: V3): V3 => { const c = Math.cos(P.pitch * D), s = Math.sin(P.pitch * D), x = p[0] - P.x, z = p[2] - P.z; return [x * c - z * s, p[1] - P.y, x * s + z * c]; };
  const h = back(w), F = back(f), U = back(u);
  return { ...a, hand: h, fwd: [F[0] - h[0], F[1] - h[1], F[2] - h[2]], up: [U[0] - h[0], U[1] - h[1], U[2] - h[2]] };
}
function backToStand(P: LbPose, from: LbPose, k: number): void {
  const e = sm(k), S = lbStand(0);
  for (const q of ['x', 'z', 'pitch', 'yaw', 'roll', 'fan'] as const) P[q] = mixn(from[q], S[q], e);
  P.tail = mixP(from.tail, S.tail, e); P.wag = mixP(from.wag, S.wag, e);
  P.arms = [mixArm(from.arms[0], S.arms[0], e), mixArm(from.arms[1], S.arms[1], e)];
  for (const a of P.arms) a.hand = at3(a.hand, [0, 0, 1], 9 * Math.sin(Math.PI * clamp(k)));
  P.loose = false; P.feet = LB_FEET.map((f, i): V3 => [mixn(from.feet[i][0], f[0], e), mixn(from.feet[i][1], f[1], e), 7 * Math.sin(Math.PI * clamp(k * 1.3 - (i % 2 ? 0.3 : 0)))]);
}
function smash(t: number): LbPose {
  const S = SMASH, P = fresh();
  if (smashBit(P, t, { from: 0, top: S.top, go: S.go, hit: S.hit }, true)) return P;
  if (t < S.out) { stuckIn(P, t, S.hit); return P; }
  const F = fresh(); stuckIn(F, S.out - 0.001, S.hit); backToStand(P, F, (t - S.out) / (S.long - S.out));
  return P;
}
/** She is dead: three times running; only after the third is he stuck. */
export const SMASH3 = { long: 4.0, hits: [0.95, 1.65, 2.35], tops: [0.52, 1.36, 2.06], from: [0, 1.06, 1.76] } as const;
function smash3(t: number): LbPose {
  const S = SMASH3, P = fresh();
  for (let i = 0; i < 3; i++) if (t <= S.hits[i] + 1e-6) { if (t >= S.from[i] && smashBit(P, t, { from: S.from[i], top: S.tops[i], go: S.hits[i] - 0.1, hit: S.hits[i] }, i === 0)) return P; break; }
  const i = t < S.hits[1] ? 0 : t < S.hits[2] ? 1 : 2, a = t - S.hits[i];
  if (i < 2) { stuckIn(P, SMASH.hit + a, SMASH.hit); return P; }
  const T = SMASH.hit + a;
  if (T < SMASH.out) { stuckIn(P, T, SMASH.hit); return P; }
  const F = fresh(); stuckIn(F, SMASH.out - 0.001, SMASH.hit); backToStand(P, F, clamp((T - SMASH.out) / (SMASH.long - SMASH.out)));
  return P;
}

// ================================================================ 3. THE SHOT ================================================================
/** His tail is toward the hero: it digs itself in, his whole length draws together like a spring; let go, he is gone, tail first. */
export const COIL = { long: 1.05, set: 0.62, go: 0.97 } as const;
const DUG = [26, 58, 84, 104, 118, 124];
function coil(t: number): LbPose {
  const C = COIL, P = fresh(), k = KN(t, [[0, 0], [C.set, 0.86, 'out'], [C.go, 1]]), tr = shake(t, 0.3, C.go, 1.6 * k, 3), off = clamp((t - C.go) / (C.long - C.go));
  P.tail = mixP(TAIL0, DUG, k).map((d, i) => d + tr * (i / 5)); P.fan = mixn(0.55, 1.25, k);
  about(P, 17 * k + 0.3 * tr, -37 + 26 * k, mixn(LB_Z, 47, k) + 0.3 * tr);
  P.arms = [mixArm(S0.arms[0], { hand: [52, 27, -16], fwd: [0.9, -0.35, 0.2], up: [0.1, 0.5, 0.9], open: 0.02 }, k), mixArm(S0.arms[1], { hand: [50, -31, -16], fwd: [0.9, 0.35, 0.2], up: [0.1, -0.5, 0.9], open: 0.02 }, k)];
  // (his feet bunched under him, braced)
  P.feet = LB_FEET.map((f, i): V3 => { const r = i >> 1; return [mixn(f[0], [34, 18, 4, -8][r], k), f[1] * (1 - 0.12 * k), 4 * Math.sin(Math.PI * clamp(k)) * (i % 2 ? 1 : 0.4) * (t < C.set ? 1 : 0)]; });
  feelers(P, 0.9 * k, 0, 0.12 * k, t); P.eyes = 1 + 0.5 * k; P.stalk = 10 * k;
  if (off > 0) { const F = fly(0); const u = off ** 1.5; for (const q of ['x', 'z', 'pitch', 'fan'] as const) P[q] = mixn(P[q], F[q], u); P.tail = mixP(P.tail, F.tail, u); P.arms = [mixArm(P.arms[0], F.arms[0], u), mixArm(P.arms[1], F.arms[1], u)]; }
  return P;
}
/** In flight: stretched out, tail first, his claws and feelers streaming after him. */
export const FLY = { period: 0.2 } as const;
function fly(t: number): LbPose {
  const a = (TAU * t) / FLY.period, P = fresh();
  P.z = 40 + 1.5 * Math.sin(a); P.pitch = -7; P.roll = 5 * Math.sin(a); P.x = 0;
  P.tail = [-3, -2, 0, 2, 5, 8].map((d, i) => d + 4 * Math.sin(a - i) * (i / 5)); P.fan = 0.1;
  P.arms = [{ hand: [88, 19, 2 + 2 * Math.sin(a)], fwd: [1, -0.05, 0.1], up: [0, 0.5, 0.86], open: 0.25 }, { hand: [86, -21, 1 - 2 * Math.sin(a)], fwd: [1, 0.05, 0.1], up: [0, -0.5, 0.86], open: 0.3 }];
  P.loose = true; P.feet = LB_FEET.map((_, i): V3 => { const r = i >> 1, s = i % 2 ? -1 : 1; return [[52, 40, 27, 14][r] + 4 * Math.sin(a + i), s * (28 + 3 * Math.sin(a + i * 2)), -22 + 3 * Math.cos(a + i)]; });
  feelers(P, -1, 4 * Math.sin(a), 0.15, t); P.eyes = 1.6; P.stalk = 30;
  return P;
}
/** He is stopped, tail first: it folds up under the shove, he is thrown up and over, and lies on his side. */
export const CRASH = { long: 0.62, down: 0.46 } as const;
/** As he lies: how far over he is rolled (a little past his flank: his belly looks up at us too), his middle over the floor, and a little forward. */
const LIES = { roll: 106, z: 28.5, x: 10 } as const;
function crash(t: number, side: Fall = 1): LbPose {
  const C = CRASH, B = onSide(0, side), P = onSide(0, side), F = fly(0), u = clamp(t / C.down), e = u * u * (3 - 2 * u);
  const crush = Math.sin(Math.PI * clamp(t / 0.22)) * (t < 0.22 ? 1 : 0);
  P.roll = mixn(0, B.roll, sm(clamp((t - 0.05) / (C.down - 0.09)))); P.pitch = mixn(-7, 0, e) - 34 * Math.sin(Math.PI * u) - 14 * crush; P.yaw = B.yaw * e;
  P.z = mixn(F.z, LIES.z, e) + 46 * Math.sin(Math.PI * u) - (t > C.down ? 4 * Math.sin(Math.PI * clamp((t - C.down) / 0.16)) : 0); P.x = -16 * crush + LIES.x * e;
  P.tail = mixP([-30, -62, -84, -98, -104, -104], B.tail, sm(clamp((t - 0.12) / 0.34))); if (t < 0.07) P.tail = mixP(F.tail, P.tail, t / 0.07); P.wag = B.wag.map((w) => w * e);
  P.arms = [mixArm({ hand: [82, 42, 14], fwd: [1, 0.5, 0.4], up: [0, 0.5, 0.86], open: 0.9 }, B.arms[0], e), mixArm({ hand: [78, -46, 16], fwd: [1, -0.5, 0.4], up: [0, -0.5, 0.86], open: 0.9 }, B.arms[1], e)];
  P.feet = P.feet.map((f, i): V3 => [mixn(F.feet[i][0], f[0], e), mixn(F.feet[i][1], f[1], e), mixn(F.feet[i][2], f[2], e)]);
  P.ants = F.ants.map((l, k) => l.map(([q, h], i): [number, number] => [mixn(q, B.ants[k][i][0], e), mixn(h, B.ants[k][i][1], e) + 12 * Math.sin(Math.PI * u)])) as LbPose['ants']; P.eyes = 1.7 - e;
  return P;
}
/** On his side: the four legs under him scrape over the stones, the four above row in the air, both claws have flopped down before his belly and snap at nothing, his tail claps along the ground. */
export const BACK = { period: 0.8 } as const;
function onSide(t: number, side: Fall = 1): LbPose {
  const a = (TAU * t) / BACK.period, P = fresh();
  P.roll = side * (LIES.roll + 5 * Math.sin(a)); P.z = LIES.z + 0.8 * Math.abs(Math.sin(a)); P.yaw = 0; P.x = LIES.x; P.loose = true;
  // (where a thing of his is as he lies: along him, out before his belly, over the floor; and which way it points)
  const at = (x: number, out: number, up: number): V3 => ownOf(P, [x, side * out, up]), O = at(0, 0, 0), way = (x: number, out: number, up: number): V3 => { const q = at(x, out, up); return [q[0] - O[0], q[1] - O[1], q[2] - O[2]]; };
  P.feet = LB_FEET.map((_, i): V3 => {
    const r = i >> 1, under = (i % 2 === 1) === (side > 0), b = a * 2 + i * 2.1;
    return under ? at([52, 28, 0, -24][r] + 7 * Math.sin(b), 72 + 3 * Math.cos(b), 5 + 6 * Math.max(0, Math.cos(b))) : at([54, 28, -2, -30][r] + 17 * Math.sin(b), 38 + 12 * Math.cos(b), 63 + 12 * Math.sin(b + 0.9));
  });
  P.tail = [8, 20, 34, 48, 60, 66].map((d, i) => d + (7 + 4 * i) * Math.sin(a * 2 - i * 0.35)); P.wag = [15, 15, 13, 10, 6, 2].map((w) => -side * w); P.fan = 0.12 + 0.16 * Math.sin(a * 2);
  // (the claw he lies on: straight out along the ground; the other: over, and down before his belly)
  const lower = (k: number): Arm => ({ hand: at(108, 26, k ? 18 : 14), fwd: way(1, 0.28, 0), up: way(0, 0, 1), open: 0.42 + 0.3 * Math.sin(a), elbow: way(0, -1, 0.35) });
  const upper = (k: number): Arm => ({ hand: at(72, 62, k ? 18 : 14), fwd: way(0.62, 0.78, 0), up: way(0, 0, 1), open: 0.45 - 0.4 * Math.sin(a * 2), elbow: way(0.3, 0.3, 1) });
  P.arms = side > 0 ? [upper(0), lower(1)] : [lower(0), upper(1)];
  P.ants = [0, 1].map((k) => { const low = (k === 1) === (side > 0); return ANTS0.map((_, i): [number, number] => low ? [[6, 2, -2, -4][i] + 3 * Math.sin(a + i), [-8, -18, -26, -30][i] + 5 * Math.sin(a * 2 + i)] : [[34, 20, 0, -18][i] + 7 * Math.sin(a + i), [-4, -8, -12, -14][i] + 6 * Math.sin(a * 2 + i + 1)]); }) as LbPose['ants'];
  P.eyes = 0.75; P.chew = t * 3; P.stalk = -10;
  return P;
}
/** And up again onto his feet: his claws push, he tips over. */
export const RIGHT = { long: 0.66 } as const;
function right(t: number, side: Fall = 1): LbPose {
  const u = clamp(t / 0.46), e = sm(u), P = fresh(), B = onSide(0, side);
  P.roll = mixn(B.roll, 0, sm(clamp((t - 0.08) / 0.34))); P.z = mixn(LIES.z, LB_Z, e) + 18 * Math.sin(Math.PI * clamp((t - 0.04) / 0.42)) - 5 * Math.sin(Math.PI * clamp((t - 0.46) / 0.2)); P.x = mixn(LIES.x, 0, e);
  P.tail = mixP(bent(B.tail, 30 * Math.sin(Math.PI * u)), TAIL0, e); P.wag = B.wag.map((w) => w * (1 - e)); P.loose = u < 0.92;
  if (P.loose) P.feet = LB_FEET.map((f, i): V3 => [mixn(B.feet[i][0], f[0], e), mixn(B.feet[i][1], f[1], e), mixn(B.feet[i][2], -LB_Z, e)]);
  P.arms = [mixArm(B.arms[0], S0.arms[0], e), mixArm(B.arms[1], S0.arms[1], e)];
  P.ants = S0.ants.map((l, k) => l.map(([q, h], i): [number, number] => [mixn(B.ants[k][i][0], q, e), mixn(B.ants[k][i][1], h, e)])) as LbPose['ants'];
  return P;
}

// ================================================================ 7. HE HAS YOU ================================================================
/** Creeping: low, the crusher open before him on the ground, a hand's breadth off it; the cutter back out of its way. */
export const CREEP = { period: 0.6, pace: 3.3 } as const;
const REACH: Arm = { hand: [80, -20, -9], fwd: [1, 0.08, 0.03], up: [0, -0.12, 1], open: 1.05 };
function creep(t: number): LbPose {
  const ph = (t / CREEP.period) % 1, a = TAU * ph, P = lbWalk(ph * WALK.period);
  P.z = LB_Z - 5 + 1.2 * Math.sin(2 * a); P.pitch = 5; P.yaw = 5 + 1.5 * Math.sin(a); P.roll = 0;
  P.feet = P.feet.map((f): V3 => [f[0], f[1] * 1.1, f[2] * 0.8]);
  P.arms = [{ hand: [54, 40, 0], fwd: [1, 0.35, 0.15], up: [0, 0.5, 0.86], open: 0.05 }, { ...REACH, hand: [REACH.hand[0] + 5 * Math.sin(a), REACH.hand[1] + 2 * Math.sin(a), REACH.hand[2] + 4], open: 1.0 + 0.1 * Math.sin(a) }];
  feelers(P, -0.6, 6 * Math.sin(a)); P.eyes = 1.5; P.tail = TAIL0.map((d) => d * 0.8);
  return P;
}
/** It shuts: on him, or on nothing. */
export const GRAB = { long: 0.62, hit: 0.2 } as const;
function grab(t: number): LbPose {
  const G = GRAB, P = creep(0);
  P.arms[1] = armAt(t, { hand: [[0, [80, -20, -5]], [0.1, [70, -24, -2], 'out'], [G.hit, [98, -12, -4], 'in'], [G.long, [96, -12, -4]]], fwd: [[0, REACH.fwd]], up: [[0, REACH.up]], open: [[0, 1.0], [0.1, 1.15], [G.hit, 0.34, 'in'], [G.long, 0.3]] });
  P.x = KN(t, [[0, 0], [0.1, -8, 'out'], [G.hit, 18, 'in'], [G.long, 14]]); P.pitch = KN(t, [[0, 5], [0.1, 0], [G.hit, 9, 'in'], [G.long, 6]]);
  P.feet = LB_FEET.map((f, i): V3 => [f[0] + KN(t, [[0, 0], [G.hit, 14, 'in']]), f[1] * 1.1, KN(t, [[0, 0], [0.12, i % 2 ? 8 : 4], [G.hit, 0]])]);
  feelers(P, KN(t, [[0, -0.6], [G.hit, 0.4]]));
  return P;
}
/** What he holds the hero with: the claw level, high over his head, one finger at each side of the hero's waist: head and legs of him are seen above and below it from every side. */
const HELD: Arm = { hand: [56, -15, 39], fwd: [0.93, 0.1, -0.34], up: [0.34, 0, 0.93], open: 0.3, elbow: [-0.5, -0.8, 0.5] };
/** Nobody in it: her beak is coming. */
const LIFTS = (P: LbPose, k: number): void => { about(P, -31 * k, -37 + 5 * k, LB_Z + 4 * k); P.feet = LB_FEET.map((f, i): V3 => { const r = i >> 1; return [f[0] - [26, 12, 0, 0][r] * k, f[1] * (1 - 0.1 * k), [34, 12, 0, 0][r] * k]; }); P.tail = TAIL0.map((d, i) => d + (-24 - 2 * i) * k); P.fan = 0.55 + 0.5 * k; };
export const LIFT = { long: 0.6 } as const;
function lift(t: number): LbPose {
  const P = grab(GRAB.long), k = KN(t, [[0, 0], [0.42, 1.08, 'out'], [LIFT.long, 1]]), from = P.arms[1];
  P.x = 0; P.yaw = 0; LIFTS(P, clamp(k, 0, 1.1));
  // (up by the side, over his head)
  const h: Arm = { ...HELD, hand: KV(t, [[0, from.hand], [0.2, [76, -24, 22]], [0.42, [HELD.hand[0] - 2, HELD.hand[1], HELD.hand[2] + 3], 'out'], [LIFT.long, HELD.hand]]), fwd: KV(t, [[0, from.fwd], [0.2, [1, -0.02, -0.12]], [0.42, HELD.fwd], [LIFT.long, HELD.fwd]]), up: KV(t, [[0, from.up], [0.2, [0.12, -0.15, 1]], [0.42, HELD.up], [LIFT.long, HELD.up]]) };
  P.arms = [mixArm(P.arms[0], { hand: [70, 38, -4], fwd: [1, 0.25, 0.1], up: [0, 0.5, 0.86], open: 0.5 }, sm(t / LIFT.long)), h];
  feelers(P, 0.3); P.eyes = 1.5;
  return P;
}
/** Held up there, shown to her, shaken. */
export const HOLD = { period: 0.8 } as const;
function hold(t: number): LbPose {
  const a = (TAU * t) / HOLD.period, P = lift(LIFT.long), s = Math.sin(a), c = Math.sin(2 * a);
  P.arms[1].hand = [HELD.hand[0] + 2.5 * s, HELD.hand[1] + 2 * c, HELD.hand[2] + 1.6 * c]; P.arms[1].fwd = [HELD.fwd[0], HELD.fwd[1] + 0.09 * s, HELD.fwd[2] + 0.05 * c];
  P.arms[0].hand = [70, 38, -4 + 3 * s]; P.arms[0].open = 0.5 + 0.35 * c; P.roll = 1.5 * s; P.chew = t * 3;
  P.tail = P.tail.map((d, i) => d + 2 * i * 0.5 * s);
  return P;
}
/** HER BEAK IS IN HIS CLAW. It stays where it is over the floor; he pulls one way, she the other. */
export const TUG = { period: 0.9 } as const;
function tug(t: number): LbPose {
  const a = (TAU * t) / TUG.period, P = lift(LIFT.long), k = Math.max(0, Math.sin(a)) ** 0.7 - 0.35 * Math.max(0, -Math.sin(a)), Q: LbPose = { ...P };
  about(P, -31 - 7 * k, -32 - 9 * k, LB_Z + 4 + 3 * k);
  P.arms = [{ hand: [66, 42, 6 + 7 * k], fwd: [1, 0.35, 0.2], up: [0, 0.5, 0.86], open: 0.5 + 0.5 * Math.sin(a * 2) }, holdAt(P, Q, { ...HELD, open: 0.22 }, 1)];
  P.feet = LB_FEET.map((f, i): V3 => { const r = i >> 1; return [f[0] - [20, 4, -4, -6][r] + (r > 0 ? 5 * k : 0), f[1] * 1.02, [22 + 6 * Math.sin(a * 3 + i), 3, 0, 0][r]]; });
  P.tail = TAIL0.map((d, i) => d - 14 - 2 * i + 8 * k); feelers(P, 0.5, 6, 0.35, t); P.eyes = 1.3; P.chew = t * 4;
  return P;
}
/** Out: his claw comes free and he sits back on his tail. */
export const FREE = { long: 0.6 } as const;
function free(t: number): LbPose {
  const P = tug(0), F = tug(0), k = clamp((t - 0.24) / (FREE.long - 0.24)), b = Math.sin(Math.PI * clamp(t / 0.34));
  if (k > 0) { backToStand(P, F, k); }
  P.x -= 16 * b; P.pitch -= 16 * b; P.arms[1].hand = at3(P.arms[1].hand, [-1, -0.3, 0.2], 10 * b); P.arms[1].open = 0.3 + 0.6 * b;
  return P;
}
/** Not freed in time: he is flung out of it, across the yard. */
export const HURL = { long: 0.9, back: 0.24, go: 0.4 } as const;
function hurl(t: number): LbPose {
  const H = HURL, P = lift(LIFT.long), L = fresh();
  LIFTS(P, KN(t, [[0, 1], [H.back, 1.45, 'out'], [H.go, 0.1, 'in'], [H.long, 0]]));
  P.arms[1] = armAt(t, { hand: [[0, HELD.hand], [H.back, [28, -26, 58], 'out'], [H.go, [92, -20, 16], 'in'], [0.56, [92, -18, 6]], [H.long, CRUSH0.hand]], fwd: [[0, HELD.fwd], [H.back, [-0.3, -0.1, 1], 'out'], [H.go, [1, 0.1, 0.1], 'in'], [H.long, CRUSH0.fwd]], up: [[0, HELD.up], [H.back, [1, -0.1, 0.3]], [H.go, [0, -0.2, 1], 'in'], [H.long, CRUSH0.up]], open: [[0, 0.3], [H.go - 0.05, 0.3], [H.go, 1, 'lin'], [H.long, 0.16]] });
  P.arms[0] = mixArm(P.arms[0], L.arms[0], sm(t / H.long)); P.x += KN(t, [[0, 0], [H.go, 14, 'in'], [H.long, 0]]);
  return P;
}
/** Where what he holds is, over the floor: between the crusher's fingers. */
export const gripAt = (P: LbPose): V3 => { const c = clawOf(P, 1); return worldOf(P, at3(c.hand, c.fwd, CLAW[1].root + CLAW[1].long * 0.42)); };

// ================================================================ 8. SHE CARRIES HIM ================================================================
/** Hanging by his back: he paddles with all his legs, snaps at the air, claps his tail. (His floor point is under him: the game lifts him.) */
export const PADDLE = { period: 0.5 } as const;
function paddle(t: number): LbPose {
  const a = (TAU * t) / PADDLE.period, P = fresh();
  P.z = LB_Z; P.pitch = 8 + 3 * Math.sin(a); P.roll = 4 * Math.sin(a + 1);
  P.loose = true; P.feet = LB_FEET.map((_, i): V3 => { const r = i >> 1, s = i % 2 ? -1 : 1, b = a + i * 1.6; return [[38, 16, -6, -28][r] + 15 * Math.sin(b), s * (34 + 5 * Math.cos(b)), -34 + 9 * Math.cos(b)]; });
  P.tail = [10, 24, 38, 48, 54, 56].map((d, i) => d + (5 + 5 * i) * Math.sin(a - i * 0.4)); P.fan = 0.7 + 0.35 * Math.sin(a);
  P.arms = [{ hand: [72, 32, -26], fwd: [0.7, 0.1, -0.8], up: [0.8, 0.4, 0.5], open: 0.5 + 0.45 * Math.sin(a) }, { hand: [70, -34, -26], fwd: [0.7, -0.1, -0.8], up: [0.8, -0.4, 0.5], open: 0.5 - 0.4 * Math.sin(a) }];
  feelers(P, 0.35, 10, 0.3, t); P.eyes = 1.5;
  return P;
}
/** A lobster falls out of the sky: flat, everything he has thrown up by the wind of it. */
export const FALL = { period: 0.13 } as const;
function fall(t: number): LbPose {
  const a = (TAU * t) / FALL.period, P = fresh();
  P.z = LB_Z; P.pitch = 4 + 2 * Math.sin(a); P.roll = 4 * Math.sin(a + 1);
  P.loose = true; P.feet = LB_FEET.map((_, i): V3 => { const r = i >> 1, s = i % 2 ? -1 : 1; return [[44, 18, -8, -34][r], s * (46 + 2 * Math.sin(a + i)), 12 + 4 * Math.sin(a + i * 2)]; });
  P.tail = [-14, -30, -42, -50, -54, -56].map((d, i) => d + 3 * Math.sin(a + i)); P.fan = 1.2;
  P.arms = [{ hand: [66, 50, 26], fwd: [0.7, 0.45, 0.7], up: [-0.5, 0.4, 0.9], open: 0.8 }, { hand: [62, -54, 26], fwd: [0.7, -0.45, 0.7], up: [-0.5, -0.4, 0.9], open: 0.8 }];
  P.ants = [0, 1].map((s) => ANTS0.map((_, i): [number, number] => [[24, 34, 40, 44][i] + 3 * Math.sin(a + i + s), [70, 80, 84, 86][i]])) as LbPose['ants']; P.eyes = 1.7; P.stalk = 20;
  return P;
}
/** In his crater: flat; he sits, his feelers trembling; and shakes himself. */
export const CRATER = { long: 2.5, sits: 0.4, shakes: 1.5, up: 2.1 } as const;
function crater(t: number): LbPose {
  const C = CRATER, P = fresh(), F = fall(0), flat = KN(t, [[0, 1], [0.12, 0.7, 'out'], [0.26, 1], [C.shakes, 0.86], [C.up, 0.4], [C.long, 0]]), sh = t > C.shakes && t < C.up ? Math.sin((t - C.shakes) * 34) * Math.sin(Math.PI * clamp((t - C.shakes) / (C.up - C.shakes))) : 0;
  P.z = mixn(LB_Z, 14, flat) + 13 * Math.sin(Math.PI * clamp((t - 0.03) / 0.22)); P.roll = 13 * sh + 3 * (1 - clamp(t / 0.3)); P.yaw = 8 * sh; P.pitch = 3 * flat;
  P.feet = LB_FEET.map((f, i): V3 => [f[0] * (1 + 0.24 * flat), f[1] * (1 + 0.3 * flat), 0.4 * Math.abs(sh) * (i % 2 ? 6 : 0)]);
  const fl: [Arm, Arm] = [{ hand: [76, 52, 0], fwd: [1, 0.55, -0.02], up: [0, 0.1, 1], open: 0.75 }, { hand: [72, -56, 3], fwd: [1, -0.6, -0.02], up: [0, -0.1, 1], open: 0.7 }];
  const k = sm((t - C.shakes) / (C.long - C.shakes));
  P.arms = [mixArm(t < 0.08 ? mixArm(F.arms[0], fl[0], t / 0.08) : fl[0], S0.arms[0], k), mixArm(t < 0.08 ? mixArm(F.arms[1], fl[1], t / 0.08) : fl[1], S0.arms[1], k)];
  for (const a of P.arms) a.hand = at3(a.hand, [0, 0, 1], 5 * Math.abs(sh));
  P.tail = mixP(t < 0.1 ? mixP(F.tail, [2, 5, 7, 7, 4, 0], t / 0.1) : [2, 5, 7, 7, 4, 0], TAIL0, k).map((d, i) => d + 2 * sh * i); P.wag = [0, 1, 2, 3, 4, 5].map((q) => q * 2 * sh); P.fan = 0.9 + 0.3 * sh;
  feelers(P, 0, 18 * flat, t > 0.2 && t < C.up ? 0.9 : 0.1, t); P.eyes = KN(t, [[0, 1.7], [0.2, 0.4], [C.shakes, 0.5], [C.long, 1]]); P.stalk = t < C.shakes ? 10 * Math.sin(t * 9) : 0;
  return P;
}

// ================================================================ STRUCK; SHE IS DEAD; HE IS DEAD ================================================================
export const REEL = { long: 0.53 } as const;
function reel(t: number): LbPose {
  const P = fresh(), k = clamp((t - 0.06) / (REEL.long - 0.06)), a = Math.sin(Math.PI * Math.min(1, k * 1.25)) * (1 - 0.2 * k);
  about(P, -18 * a, -37 - 14 * a, LB_Z + 2 * a); P.roll = 9 * Math.sin(3 * Math.PI * k) * (1 - k);
  P.arms = [mixArm(S0.arms[0], { hand: [62, 48, 22], fwd: [0.8, 0.4, 0.6], up: [-0.3, 0.6, 0.8], open: 0.9 }, a), mixArm(S0.arms[1], { hand: [60, -50, 20], fwd: [0.8, -0.4, 0.6], up: [-0.3, -0.6, 0.8], open: 0.8 }, a)];
  P.tail = TAIL0.map((d, i) => d - 12 * a + 5 * Math.sin(k * 12 + i) * (1 - k) * k); P.feet = LB_FEET.map((f, i): V3 => [f[0] - 5 * a, f[1], [13, 6, 0, 0][i >> 1] * a]);
  feelers(P, 0.7 * a, 10 * a, 0.3 * a, t); P.eyes = 1.7 - 0.7 * k;
  return P;
}
/** She is dead: half up, both claws over him, and they clack, three times. */
export const WILD = { long: 1.5, clacks: [0.52, 0.82, 1.12] } as const;
function wild(t: number): LbPose {
  const P = fresh(), k = KN(t, [[0, 0], [0.38, 1, 'out'], [1.2, 1], [WILD.long, 0]]), j = WILD.clacks.reduce((v, c) => Math.min(v, t < c ? clamp((c - t) / 0.2) : clamp((t - c) / 0.16)), 1), tr = shake(t, 0.3, 1.2, 0.9, 1);
  about(P, -38 * k, -37 + 4 * k, mixn(LB_Z, 30, k) + 0.5 * tr); P.feet = LB_FEET.map((f, i): V3 => { const r = i >> 1; return [f[0] - [26, 12, 0, 0][r] * k, f[1] * (1 - 0.1 * k), [36, 16, 0, 0][r] * k + (r < 2 ? 3 * Math.sin(t * 20 + i) * k : 0)]; });
  P.arms = [mixArm(S0.arms[0], { hand: [78, 44, 32], fwd: [0.8, 0.12, 0.7], up: [-0.6, 0.35, 0.7], open: 0.85 * j }, k), mixArm(S0.arms[1], { hand: [78, -46, 34], fwd: [0.8, -0.12, 0.7], up: [-0.6, -0.35, 0.7], open: 0.85 * j }, k)];
  P.tail = TAIL0.map((d, i) => d + (-20 - 3 * i) * k); P.fan = 0.55 + 0.6 * k; feelers(P, 0.8 * k, 14 * k, 0.4 * k, t); P.eyes = 1 + 0.7 * k; P.chew = t * 5;
  return P;
}
/** HIS END: up once more, claws wide; over he goes, onto his side; his legs go slower, draw in, and are still. */
export const DIE = { long: 3.4, up: 0.5, over: 1.05 } as const;
function die(t: number, side: Fall = 1): LbPose {
  const E = DIE, P = fresh(), k = KN(t, [[0, 0], [E.up, 1, 'out'], [0.66, 1]]), u = clamp((t - 0.62) / (E.over - 0.62)), last = sm((t - 1.3) / 1.4), slow = Math.exp(-Math.max(0, t - E.over) * 1.5);
  if (u <= 0) {
    risen(P, 0.62 * k, 0, shake(t, 0.2, 0.62, 1, 2)); P.loose = false; P.feet = LB_FEET.map((f, i): V3 => { const r = i >> 1; return [f[0] - [24, 10, 0, 0][r] * k, f[1], [44, 24, 7, 0][r] * k]; });
    P.arms = [mixArm(S0.arms[0], { hand: [78, 52, 20], fwd: [0.9, 0.5, 0.4], up: [-0.3, 0.3, 0.9], open: 1 }, k), mixArm(S0.arms[1], { hand: [76, -54, 20], fwd: [0.9, -0.5, 0.4], up: [-0.3, -0.3, 0.9], open: 0.9 }, k)];
    feelers(P, 0.4 * k, 20 * k, 0.6 * k, t); P.eyes = 1.7; P.alive = false; return P;
  }
  const U = die(0.62), B = onSide(0, side), e = sm(u), a = t * 13;
  P.roll = side * LIES.roll * e; P.pitch = mixn(U.pitch, 0, e); P.x = mixn(U.x, LIES.x, e); P.z = mixn(U.z, LIES.z, u * u) + (t > E.over ? 5 * Math.sin(Math.PI * clamp((t - E.over) / 0.2)) : 0);
  P.loose = true;
  const L = { ...P, roll: side * LIES.roll, pitch: 0, x: LIES.x, z: LIES.z }, at = (x: number, out: number, up: number): V3 => ownOf(L, [x, side * out, up]);
  P.feet = LB_FEET.map((_, i): V3 => {
    const r = i >> 1, under = (i % 2 === 1) === (side > 0), b = a * (0.5 + 0.5 * slow) + i * 2.1;
    // (kicking; and at last: those under him folded on the ground, those above hung down before his belly)
    const q = under ? at([52, 28, 0, -24][r] + 6 * Math.sin(b) * slow, 72 + 3 * Math.cos(b) * slow, 5 + 5 * Math.max(0, Math.cos(b)) * slow) : at([54, 28, -2, -30][r] + 14 * Math.sin(b) * slow, 40 + 10 * Math.cos(b) * slow, 58 + 10 * Math.sin(b + 0.9) * slow);
    const z = under ? at([48, 29, 3, -20][r], [71, 73, 72, 70][r], 4.5) : at([40, 20, -4, -26][r], [46, 50, 48, 44][r], [16, 12, 14, 18][r]);
    return [mixn(q[0], z[0], last), mixn(q[1], z[1], last), mixn(q[2], z[2], last)];
  });
  P.tail = mixP(U.tail, [8, 20, 34, 48, 60, 66], e).map((d, i) => mixn(d + 5 * i * Math.sin(a * 0.8 - i * 0.35) * slow * e, [4, 10, 18, 26, 32, 34][i], last)); P.wag = B.wag.map((w) => w * e); P.fan = mixn(0.9, 0.1, e);
  P.arms = [mixArm(U.arms[0], { ...B.arms[0], open: 0.5 }, e), mixArm(U.arms[1], { ...B.arms[1], open: 0.45 }, e)]; P.arms[0].open = mixn(P.arms[0].open, 0.7, last); P.arms[1].open = mixn(P.arms[1].open, 0.6, last);
  P.ants = U.ants.map((l, k2) => l.map(([q, h], i): [number, number] => [mixn(q, B.ants[k2][i][0], e) + 4 * Math.sin(a * 0.6 + i) * slow * e, mixn(h, B.ants[k2][i][1], e) + 5 * Math.sin(a * 0.7 + i) * slow * e])) as LbPose['ants'];
  P.eyes = 1.5 * (1 - sm((t - 1.4) / 0.9)); P.alive = false; P.chew = t * 2 * slow;
  return P;
}

/** HIS TAIL LIES ON THE GROUND, NEVER IN IT: each ring points no farther down than the ground lets it. (Not where it digs itself in, nor off his feet.) */
function onGround(f: (t: number, side?: Fall) => LbPose): (t: number, side?: Fall) => LbPose {
  return (t, side) => {
    const P = f(t, side);
    if (Math.abs(P.roll) > 40) return P;
    let z = worldOf(P, TAIL_ROOT)[2];
    P.tail = P.tail.map((d, i) => {
      const L = TAIL_LEN[i], fan = i === 5, s = clamp(fan ? (z - 6) / (L + 39) : (z - [9, 8.5, 8, 7.5, 7][i]) / L, -0.8, 1), a = Math.min(d, P.pitch + Math.asin(s) / D);
      z -= L * Math.sin((a - P.pitch) * D);
      return a;
    });
    return P;
  };
}

const n30 = (long: number): number => Math.round(long * 30);
/** (the lists in which he falls or lies: `Fall`) */
export const LB_FALLS: readonly string[] = ['crash', 'back', 'right', 'die'];
export const LB: Record<string, Move<LbPose>> = {
  idle: { n: 24, fps: 10, loop: true, pose: onGround(lbStand), fine: [[0, 9]] },
  walk: { n: 16, fps: 16 / WALK.period, loop: true, pose: onGround(lbWalk), fine: [[0, 9]] },
  snap: { n: n30(SNAP.long), fps: 30, pose: onGround(snap), fine: [[0.66, 0.9]] },
  smash: { n: n30(SMASH.long), fps: 30, pose: onGround(smash), fine: [[0.88, 1.2]] },
  coil: { n: n30(COIL.long), fps: 30, pose: coil, fine: [[0.92, 1.1]] },
  fly: { n: 6, fps: 30, loop: true, pose: fly, fine: [[0, 9]] },
  crash: { n: n30(CRASH.long), fps: 30, pose: onGround(crash), fine: [[0, 0.5]] },
  back: { n: 24, fps: 30, loop: true, pose: onSide },
  right: { n: n30(RIGHT.long), fps: 30, pose: onGround(right), fine: [[0, 0.5]] },
  creep: { n: 16, fps: 16 / CREEP.period, loop: true, pose: onGround(creep), fine: [[0, 9]] },
  grab: { n: n30(GRAB.long), fps: 30, pose: onGround(grab), fine: [[0.08, 0.26]] },
  lift: { n: n30(LIFT.long), fps: 30, pose: onGround(lift), fine: [[0, 0.5]] },
  hold: { n: 24, fps: 30, loop: true, pose: onGround(hold) },
  tug: { n: 28, fps: 28 / TUG.period, loop: true, pose: onGround(tug) },
  free: { n: n30(FREE.long), fps: 30, pose: onGround(free) },
  hurl: { n: n30(HURL.long), fps: 30, pose: onGround(hurl), fine: [[0.24, 0.5]] },
  paddle: { n: 12, fps: 12 / PADDLE.period, loop: true, pose: paddle, fine: [[0, 9]] },
  fall: { n: 4, fps: 30, loop: true, pose: fall, fine: [[0, 9]] },
  crater: { n: n30(CRATER.long), fps: 30, pose: onGround(crater), fine: [[0, 0.26], [1.5, 2.1]] },
  reel: { n: n30(REEL.long), fps: 30, pose: onGround(reel) },
  wild: { n: n30(WILD.long), fps: 30, pose: onGround(wild) },
  smash3: { n: n30(SMASH3.long), fps: 30, pose: onGround(smash3), fine: [[0.82, 1.0], [1.52, 1.7], [2.22, 2.4]] },
  die: { n: n30(DIE.long), fps: 30, pose: onGround(die) },
};
/** Lists that have the slim finger round the hero's waist as a picture of its own: it is drawn over him. */
export const LB_FINGER = ['lift', 'hold'] as const;
