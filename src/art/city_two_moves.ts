// THE CITY'S SECOND HALF ANEW, HOW THEY MOVE: every list the game plays, as long as it has always been and with its blow on its own moment
// (godot/scripts/act2/hound.gd, watch.gd, dredger.gd, carter.gd, orderly.gd, bookwarden.gd), and `doze`, `wake`, `fly` beside them. The body does
// the move and the weapon goes last and furthest; cloth, chain and jars come after it (city_moves.ts `cloth`; city_two.ts `settle`).
import { TAU, TILE3, clamp01, easeIn, easeOut, keyed, lerp, lerp3, linear, mod, planted, smooth } from './desert_kit';
import type { Key } from './desert_kit';
import { add, mul, norm } from './skeleton';
import type { V3 } from './skeleton';
import { clip, cloth, doze, fly, freed, idle, reel, steps, wake } from './city_moves';
import type { CityClip } from './city_moves';
import type { CityPose, Folk } from './city_folk';
import { HALB, HAND_AT, HOOK, LASH_N, MALL, TREST, TWO_BUILD, settle } from './city_two';
import type { Path, Two, TwoPose } from './city_two';
import { HOUND_FEET, HOUND_REST, HOUND_SIZE } from './city_hound';
import type { HoundPose } from './city_hound';
import { breathing } from './hushed_head';

type P = TwoPose;
type K = Key<P>;
type C = CityClip<P>;
const as = (c: CityClip<CityPose>): C => c as unknown as C;
const F = (w: Two): Folk => w as unknown as Folk;
const over = (c: C, f: (f: number, p: P) => Partial<P>, more: Partial<C> = {}): C => ({ ...c, ...more, pose: (i) => { const p = c.pose(i); return { ...p, ...f(i, p) }; } });
const shake = (f: number, a: number, b: number, k: number): number => (f > a && f < b ? (f % 4 < 2 ? k : -k) : 0);
const plus = (p: V3, x: number, y = 0, z = 0): V3 => [p[0] + x, p[1] + y, p[2] + z];
/** Tiles of the floor in his own lengths. */
export const own = (w: Two, t: number): number => (t * TILE3) / TWO_BUILD[w].size;

// ================================================================================================ WHAT ALL OF THEM DO
/** THE TRUDGE, a second and a half a round, 16 pictures a second: long steps from the hip, the weight let down onto each foot; the weapon stays
 *  where he carries it. */
const trudge = (who: Two, pace: number): C => {
  const N = 24, go = own(who, pace * 1.5), R = TREST[who];
  return clip(N, 16, 2, (f) => {
    const p = f / N, a = p * TAU, r = steps(p, go, 5), l = steps(p + 0.5, go, 5);
    const w = who === 'dredger' ? 0.6 : 1;
    return { ...R, hip: plus(R.hip, 1.4 + 0.5 * Math.sin(a * 2), 1.5 * Math.sin(a), -1.3 - 1.0 * Math.cos(a * 2)), hips: [R.hips[0] + 4, 2.4 * Math.sin(a), 8 * Math.cos(a)] as V3, chest: [R.chest[0] + 3 + 1.4 * Math.sin(a * 2), -3 * Math.sin(a), R.chest[2] * 0.6 - 6 * Math.cos(a)] as V3,
      head: [R.head[0] - 4, 2 * Math.sin(a), R.head[2] * 0.5 + 2 * Math.cos(a)] as V3, footR: [r[0] + 1, -5.2, r[2]] as V3, footL: [l[0] + 1, 5.2, l[2]] as V3, toeR: r[2] > 2.3 ? 20 : 0, toeL: l[2] > 2.3 ? 20 : 0,
      handR: plus(R.handR, 2 + 1.6 * Math.cos(a) * w, 0, 1.0 * Math.sin(a * 2)), handL: R.grip > 0.5 ? R.handL : plus(R.handL, 1 - 6 * Math.cos(a), 0, 1 + 1.2 * Math.sin(a * 2)) };
  }, { loop: true, carry: (f) => [(f / N) * go, 0] }) as C;
};
/** What he had in his hand, let go of on frame `at`: it falls beside him, bounces once and lies. `to` where the place of his fist on it comes to
 *  rest, `way` how it lies. */
const letGo = (who: Two, c: C, at: number, to: V3, way: V3, flat: V3, high = 3, n = 9): ((f: number) => Partial<P>) => {
  const before = { ...c.pose(at), tool: TREST[who].tool, grip: 0 } as P;
  const fist = HAND_AT(who, before).arm.R.fist, t0 = norm(TREST[who].tool as V3), f0 = TREST[who].flat;
  return (f) => {
    if (f < at) return { tool: t0, loose: 0, openR: 0 };
    const k = clamp01((f - at) / n), b = clamp01((f - at - n) / 5);
    const p = lerp3(fist, to, k);
    return { tool: norm(lerp3(t0, way, clamp01(k * 1.1)), way), flat: lerp3(f0, flat, k), loose: 1, wAt: [p[0], p[1], lerp(fist[2], to[2], k * k) + Math.sin(k * Math.PI) * high + Math.sin(b * Math.PI) * 1.6 * (b < 1 ? 1 : 0)] as V3 };
  };
};
const LIES: Record<Two, { at: V3; way: V3; flat: V3 }> = {
  watchman: { at: [6, -25, 1.6], way: [0.97, -0.2, 0.015], flat: [0.2, 1, 0] }, sergeant: { at: [6, -26, 1.6], way: [0.97, -0.2, 0.015], flat: [0.2, 1, 0] },
  dredger: { at: [-6, -27, 1.4], way: [1, -0.1, 0.01], flat: [0.1, 1, 0] }, carter: { at: [10, -26, 1.8], way: [0.9, -0.3, -0.02], flat: [0, 1, 0] },
  orderly: { at: [-8, -26, 5], way: [-0.98, -0.1, 0.08], flat: [0.1, 1, 0] }, keeper: { at: [14, -24, 1.8], way: [0.8, -0.5, -0.02], flat: [0, 1, 0] },
};
/** THE LASH, as it goes from the stock's end `e`: by the way it has at each part of its length (a turn up from level, a turn to his left; degrees). */
export const LASH = 66;
const strew = (e: V3, up: (k: number) => number, az: (k: number) => number, long = LASH): V3[] => {
  const out: V3[] = []; let p = e;
  for (let i = 0; i < LASH_N; i++) { const k = (i + 0.5) / LASH_N, u = (up(k) * Math.PI) / 180, a = (az(k) * Math.PI) / 180, l = long / LASH_N; p = [p[0] + Math.cos(u) * Math.cos(a) * l, p[1] + Math.cos(u) * Math.sin(a) * l, p[2] + Math.sin(u) * l]; if (p[2] < 1) p = [p[0], p[1], 1]; out.push(p); }
  return out;
};
/** A lash whose end is at `end` (the slack in it a sag to the floor, or a hump `hump` high). */
const taut = (e: V3, end: V3, hump: number, side = 0): V3[] => Array.from({ length: LASH_N }, (_, i) => { const k = (i + 1) / LASH_N, q = lerp3(e, end, k), b = Math.sin(k * Math.PI); return [q[0], q[1] + side * b, Math.max(0.9, q[2] + hump * b)] as V3; });
const stock = (h: V3, t: V3): V3 => add(h, mul(norm(t), 11));

const down = (who: Two, list: 'die' | 'fly'): C => {
  const L = LIES[who];
  const c = as(list === 'die' ? freed(F(who), 53) : fly(F(who)));
  const at = list === 'die' ? 3 : 1;
  const go = letGo(who, c, at, list === 'die' ? L.at : [L.at[0] - 16, L.at[1] - 3, L.at[2]], L.way, L.flat, list === 'die' ? 3 : 12, list === 'die' ? 9 : 11);
  const e0 = (f: number): V3 => { const q = go(f); return q.wAt ?? TREST[who].handR; };
  return over(c, (f, p) => {
    const q: Partial<P> = { ...go(f), two: 0, grip: 0 };
    if (who === 'watchman' || who === 'sergeant') Object.assign(q, { lamp: 1, hatOff: list === 'fly' ? p.hatOff : 0 });
    if (who === 'dredger') Object.assign(q, { mask: 0, hush: 0, hatOff: 0, jars: f < (list === 'die' ? 4 : 5) ? 1 : 0, pour: list === 'die' ? (f < 4 ? 0 : f < 14 ? 2.4 : Math.max(0, 2.4 - (f - 14) * 0.28)) : Math.max(0, 2 - Math.abs(f - 9) * 0.3) });
    if (who === 'dredger' && list === 'fly') { const k = clamp01(f / 12); Object.assign(q, { creel: f > 1 ? 1 : 0, creelTo: [-14 * k - 6 * clamp01((f - 12) / 8), 22 * k, 24 * Math.sin(k * Math.PI) - 35 * k * k] as V3, creelLean: -84 * k, pour: 0 }); }
    if (who === 'keeper') {
      // (the chain parts; the marble head goes on by itself, and lies on its cheek)
      const k = clamp01((f - at) / 11), s = TREST.keeper.ball, roll = clamp01((f - at) / 18);
      Object.assign(q, { mask: list === 'fly' ? 0 : 0, hush: 0, hatOff: 0, hang: 0, jars: f < at ? 1 : 0, ball: f < at ? s : [lerp(s[0], list === 'fly' ? 22 : 36, k) + 6 * roll, s[1] - 3 * k, lerp(s[2], 7.4, k * k) + 9 * Math.sin(k * Math.PI)] as V3, ballU: norm([Math.sin(roll * 5), 0.35 * roll, Math.cos(roll * 5)]), ballF: [Math.cos(roll * 5), 0.5 * roll, -Math.sin(roll * 5)] as V3 });
      if (f < at) q.hang = 1;
    }
    if (who === 'carter') {
      const w = e0(f), k = clamp01((f - at) / 12);
      Object.assign(q, { mask: 0, hush: 0, coiled: f < at ? 1 : 0, lash: strew(stock(w, (q.tool ?? [1, 0, 0]) as V3), (t) => lerp(-70, -20, k) * (1 - t * k), (t) => -30 + 150 * t * k + 60 * Math.sin(t * 7)) });
    }
    return q;
  });
};
/** THE CARTER GOES DOWN LIKE A DOOR: rocked back on his heels, the hat off him, three steps that do not catch him, flat on his back. */
const toppled = (): C => {
  const R = TREST.carter;
  const k = keyed<P>(R, [
    [0, { hip: [-3, 0, -1], hips: [-8, 0, 6], chest: [-14, 0, 12], head: [-20, 0, 6], handL: [2, 18, 42], openL: 1, grip: 0 }] as K,
    [4, { hip: [-6, 0, -1.6], hips: [-14, 0, 0], chest: [-20, 0, 0], head: [-28, 0, 0], hatOff: 1, handR: [-4, -22, 46], handL: [-2, 22, 50], openR: 1, footR: [-14, -7, 2.2], eyes: 2 }, easeOut],
    [10, { hip: [-11, 0, -4], hips: [4, 0, 0], chest: [14, 4, 0], head: [10, 0, 0], handR: [8, -20, 40], handL: [9, 20, 41], footL: [-13, 7, 2.2], footR: [-22, -7, 2.2] }],
    [16, { hip: [-19, 0, -2], hips: [-10, 0, 0], chest: [-12, -4, 0], head: [-14, 0, 0], handR: [-16, -26, 50], handL: [-14, 26, 52], footL: [-24, 7, 2.2] }],
    [21, { hip: [-26, 0, -9], hips: [-48, 0, 0], chest: [-12, 0, 0], head: [4, 0, 0], footR: [-14, -8, 3], footL: [-12, 8, 6], kneeR: [0.6, -0.2, 1], kneeL: [0.6, 0.2, 1] }, easeIn],
    [24, { hip: [-29, 0, -21.6], hips: [-86, 0, 0], chest: [-2, 0, 0], head: [14, 0, 6], footR: [-4, -9, 10], footL: [-2, 8, 15], handR: [-44, -28, 6], handL: [-46, 27, 8] }, linear],
    [28, { hip: [-29, 0, -20.4], hips: [-84, 0, 0], head: [-6, 0, 14], footR: [-5, -10, 4], footL: [-4, 8, 6], handR: [-46, -29, 5], handL: [-48, 28, 6] }, easeOut],
    [32, { hip: [-29, 0, -22.4], hips: [-88, 0, 0], head: [-2, 0, 24], footR: [-5, -10, 2.4], footL: [-4, 8, 2.4], handR: [-46, -29, 2], handL: [-49, 28, 2], openR: 0.4, openL: 0.4 }, easeIn],
    [52, {}],
  ]);
  const c = clip(53, 20, 5, (f) => ({ ...k(f), dead: f >= 21 ? 1 : 0, flick: 0, outR: f > 20 ? -30 : -14, outL: f > 20 ? 30 : 14 }), { sharp: [[0, 5], [20, 25]] }) as C;
  const go = letGo('carter', c, 4, LIES.carter.at, LIES.carter.way, LIES.carter.flat, 6);
  return over(c, (f) => { const q = go(f), kk = clamp01((f - 4) / 12); return { ...q, coiled: f < 4 ? 1 : 0, lash: strew(stock(q.wAt ?? TREST.carter.handR, (q.tool ?? [1, 0, 0]) as V3), (t) => lerp(-70, -20, kk) * (1 - t * kk), (t) => -30 + 150 * t * kk + 60 * Math.sin(t * 7)) }; });
};

// ================================================================================================ THE WATCH
/** THE HALBERD CHOP, 64 frames, the blade in the floor on 26, 2.01 tiles before him: heaved up and back over his head till he stands on his heels,
 *  held there shaking; then his whole length thrown after it; it sticks, and he has to wrench it out. */
const chop = (who: Two): C => {
  const R = TREST[who], X = own(who, 2.0127);
  const fl = planted(R.footL, [[3, 9, [1, 6.6, 2.2], 3], [22, 26, [23, 7, 2.2], 7], [50, 59, R.footL, 4]]);
  const fr = planted(R.footR, [[5, 12, [-13, -6.6, 2.2], 3], [52, 61, R.footR, 3]]);
  const k = keyed<P>(R, [
    [0, {}] as K,
    [6, { hip: [-3, 0, -4], hips: [6, 0, -10], chest: [16, 0, -16], head: [-14, 0, 14], handR: [13, -13, 36], tool: norm([0.2, -0.05, 1]), flat: [0.9, 0, 0], two: -13, grip: 1, elbowR: [-0.3, -1, -0.1], elbowL: [-0.3, 1, -0.1] }],
    [12, { hip: [-7, 0, 1], hips: [-10, 0, -8], chest: [-24, 0, -14], head: [-6, 0, 10], handR: [-1, -4, 65], tool: norm([-0.66, -0.06, 0.8]), flat: [0.8, 0, 0.66], eyes: 2 }, easeOut],
    [23, { hip: [-10, 0, 0], hips: [-14, 0, -10], chest: [-29, 0, -18], head: [-2, 0, 14], handR: [-7, -4, 64], tool: norm([-0.86, -0.06, 0.55]), flat: [0.55, 0, 0.86] }],
    [24, { hip: [-8, 0, 0.6], hips: [-12, 0, -9], chest: [-28, 0, -16], handR: [-7, -4, 65], tool: norm([-0.85, -0.06, 0.56]) }, linear],
    [25, { hip: [9, 0, -4], hips: [22, 0, 2], chest: [12, 0, 0], head: [-24, 0, 0], handR: [27, -6, 58], tool: norm([0.75, 0, 0.66]), flat: [0.66, 0, -0.75] }, linear],
    [26, { hip: [15, 0, -10], hips: [36, 0, 4], chest: [30, 0, 2], head: [-46, 0, 0], handR: [X - 25.7, -3.6, 23], tool: norm([0.9, 0.04, -0.43]), flat: [-0.43, 0, -0.9] }, linear],
    [29, { hip: [16, 0, -12.6], hips: [40, 0, 4], chest: [36, 0, 2], head: [-50, 0, 0], handR: [X - 26.4, -3.6, 21.6] }, easeOut],
    [38, { hip: [13, 0, -11], hips: [34, 3, 4], chest: [34, 0, 0], head: [-46, 0, 0], eyes: 1 }],
    [43, { hip: [4, 0, -7], hips: [12, 0, -4], chest: [12, 0, -8], head: [-26, 0, 6], handR: [X - 33, -5, 27], tool: norm([0.93, 0.04, -0.2]) }, easeIn],
    [50, { hip: [0, 0, -4], hips: [6, 0, -4], chest: [10, 0, -8], head: [-14, 0, 6], handR: [17, -11, 37], tool: norm([0.55, -0.1, 0.8]), flat: [0.8, 0, -0.55] }],
    [57, { ...R, two: -13, grip: 0.5, handR: plus(R.handR, 2, 1, 2) }],
    [63, { ...R, two: -13 }],
  ]);
  return clip(64, 30, 4, (f) => { const p = k(f), t = shake(f, 13, 23, 0.7); return { ...p, handR: plus(p.handR, t, 0, -t), chest: plus(p.chest, t), footL: fl(f), footR: fr(f), toeR: f > 23 && f < 50 ? 54 : 0 }; }, { hit: 26, sharp: [[23, 28]] }) as C;
};
/** THE LANTERN THROW, 73 frames, out of his hand on 28: unhooked from his belt, swung back at the whole length of his arm, held there flaring; and
 *  lobbed, his left side thrown after it, the halberd his staff all the while. */
const lob = (who: Two): C => {
  const R = TREST[who];
  const fl = planted(R.footL, [[8, 14, [-6, 8, 2.2], 3], [23, 28, [16, 7, 2.2], 6], [48, 57, R.footL, 4]]);
  const fr = planted(R.footR, [[4, 10, [-3, -7, 2.2], 2], [52, 60, R.footR, 2]]);
  const k = keyed<P>(R, [
    [0, {}] as K,
    [7, { hip: [0, 0, -3], chest: [14, 8, 14], head: [10, 0, 24], handL: [3, 15, 27], openL: 0.8 }],
    [10, { handL: [4, 17, 32], openL: 0, lampWay: [0, 0.1, -1] }],
    [16, { hip: [-7, 0, -4.6], hips: [-6, 0, 20], chest: [-6, 0, 38], head: [-4, 0, -44], handR: [16, -15, 38], handL: [-21, 19, 40], lampWay: [-0.7, 0.1, -0.6], eyes: 2, elbowL: [-0.4, 0.6, -0.6] }, easeOut],
    [24, { hip: [-9, 0, -5.4], hips: [-8, 0, 24], chest: [-10, 0, 44], head: [-2, 0, -50], handL: [-24, 17, 42], lampWay: [-0.9, 0, -0.3] }],
    [26, { hip: [1, 0, -5], hips: [6, 0, 4], chest: [2, 0, 10], head: [-8, 0, -14], handL: [-7, 19, 24], lampWay: [-0.7, 0, -0.7] }, easeIn],
    [27, { hip: [7, 0, -4], hips: [14, 0, -8], chest: [6, 0, -14], handL: [8, 15, 25], lampWay: [0.2, 0, -1] }, linear],
    [28, { hip: [10, 0, -2.6], hips: [16, 0, -16], chest: [4, 0, -28], head: [-14, 0, 34], handL: [25, 9, 40], lampWay: [0.9, 0, -0.1], openL: 1, handR: [10, -19, 40] }, linear],
    [32, { hip: [12, 0, -0.6], hips: [14, 0, -22], chest: [-4, 0, -36], head: [-14, 0, 46], handL: [27, 2, 62] }, easeOut],
    [42, { hip: [9, 0, -3], hips: [10, 0, -14], chest: [6, 0, -22], head: [-10, 0, 30], handL: [22, 6, 50], eyes: 1 }],
    // (another from behind his back)
    [53, { hip: [1, 0, -2], hips: [2, 0, 4], chest: [8, 0, 16], head: [0, 0, 0], handL: [-9, 13, 30], openL: 0.4, handR: R.handR }],
    [60, { handL: [3, 16, 30], openL: 0.2 }],
    [72, { ...R }],
  ]);
  return clip(73, 30, 4, (f) => { const p = k(f), t = shake(f, 17, 24, 0.7); return { ...p, handL: plus(p.handL, t, 0, t), lamp: f < 10 ? 1 : f < 28 ? 2 : f < 57 ? 0 : 1, footL: fl(f), footR: fr(f), toeR: f > 25 && f < 50 ? 46 : 0 }; }, { hit: 28, sharp: [[25, 30]] }) as C;
};

// ================================================================================================ THE DREDGER
/** THE HOOK AND HAUL, 61 frames, the thrust on 22: the pole hauled up and back over his shoulder till its hook stands behind him; the whole boat's
 *  length of it thrown over and out; a twist as it bites; then his heels dug in, his back thrown against it, hand over hip. */
const hook = (): C => {
  const w: Two = 'dredger', R = TREST[w], O = (t: number): number => own(w, t);
  const fl = planted(R.footL, [[3, 9, [4, 6, 2.2], 3], [18, 22, [21, 6.4, 2.2], 6], [31, 36, [6, 6, 2.2], 3], [48, 56, R.footL, 3]]);
  const fr = planted(R.footR, [[5, 11, [-14, -7, 2.2], 3], [38, 43, [-19, -7, 2.2], 3], [50, 58, R.footR, 3]]);
  const T = norm([0.975, 0.03, -0.2]), sh = (tip: number): number => tip - 68 * T[0];
  const k = keyed<P>(R, [
    [0, {}] as K,
    [6, { hip: [-5, 0, -6], hips: [10, 0, -26], chest: [18, 0, -26], head: [-22, 0, 40], handR: [5, -17, 28], tool: norm([0.3, 0.1, 0.9]), two: 16, flat: [0.6, 0, 0.6] }],
    [12, { hip: [-9, 0, -5], hips: [-4, 0, -22], chest: [-12, 0, -26], head: [-10, 0, 40], handR: [-6, -15, 40], tool: norm([-0.36, 0.04, 0.95]), flat: [0.95, 0, 0.36], two: 15, eyes: 2 }, easeOut],
    [20, { hip: [-12, 0, -5.4], hips: [-8, 0, -26], chest: [-17, 0, -30], head: [-6, 0, 48], handR: [-10, -14, 40], tool: norm([-0.52, 0.04, 0.86]), flat: [0.86, 0, 0.52] }],
    [21, { hip: [2, 0, -7], hips: [14, 0, -8], chest: [6, 0, -10], head: [-22, 0, 16], handR: [4, -11, 44], tool: norm([0.72, 0, 0.7]), flat: [0.7, 0, -0.72] }, linear],
    [22, { hip: [12, 0, -9], hips: [34, 0, 8], chest: [24, 0, 6], head: [-46, 0, -8], handR: [sh(O(2.279)), -8, 39], tool: T, flat: [0, 0, -1] }, linear],
    [25, { hip: [15, 0, -10], hips: [40, 0, 12], chest: [24, 0, 10], head: [-50, 0, -12], handR: [sh(O(2.447)), -7, 24] }, easeOut],
    [30, { handR: [sh(O(2.44)), -8, 25], flat: [0, 0.4, -0.9] }],
    [33, { hip: [2, 0, -9], hips: [10, 0, -6], chest: [6, 0, -6], head: [-18, 0, 6], handR: [sh(O(2.119)), -10, 30], tool: norm([0.985, 0.03, -0.14]) }, linear],
    [36, { hip: [-9, 0, -9], hips: [-16, 0, -22], chest: [-6, 0, -24], head: [-2, 0, 36], handR: [sh(O(1.637)), -13, 29] }, linear],
    [38, { hip: [-13, 0, -10], hips: [-22, 0, -26], chest: [-10, 0, -28], head: [2, 0, 44], handR: [sh(O(1.535)), -14, 29] }, easeOut],
    [45, { hip: [-10, 0, -8], hips: [-8, 0, -20], chest: [4, 0, -22], head: [-8, 0, 34], eyes: 1 }],
    [53, { hip: [-3, 0, -5], hips: [12, 0, -12], chest: [20, 0, -12], head: [-26, 0, 16], handR: [8, -17, 27], tool: norm([0.5, -0.05, 1]), two: 14, flat: [1, 0, -0.4] }],
    [60, { ...R }],
  ]);
  return clip(61, 30, 5, (f) => { const p = k(f), t = shake(f, 12, 20, 0.7); return { ...p, handR: plus(p.handR, 0, t, t * 0.6), footL: fl(f), footR: fr(f), toeR: f > 20 && f < 33 ? 56 : 0 }; }, { hit: 22, sharp: [[20, 23], [33, 34], [36, 38]] }) as C;
};
/** THE CAST NET, 76 frames, let go of on 38: off his hip into his left hand; swung out behind him, once round over his head, heavier each time; and
 *  cast, his whole left side after it, the pole his staff. */
const cast = (): C => {
  const R = TREST.dredger;
  const fl = planted(R.footL, [[10, 16, [-4, 8, 2.2], 3], [33, 38, [17, 6, 2.2], 6], [56, 64, R.footL, 3]]);
  const pole: Partial<P> = { handR: [12, -18, 30], tool: norm([0.05, -0.14, 1]), grip: 0 };
  const k = keyed<P>(R, [
    [0, {}] as K,
    [6, { ...pole, hip: [-1, 0, -4], chest: [16, 6, 12], head: [-6, 0, 16], handL: [3, 13, 27], openL: 0.6 }],
    [10, { handL: [5, 16, 30], openL: 0, lampWay: [0, 0, -1] }],
    [17, { hip: [-6, 0, -5], hips: [4, 0, 20], chest: [6, 0, 34], head: [-14, 0, -34], handL: [-16, 20, 42], lampWay: [-1.4, 0.6, 0.2], eyes: 2 }],
    [23, { hip: [-3, 0, -3], hips: [2, 0, 4], chest: [-4, 0, 6], head: [-10, 0, -6], handL: [8, 14, 62], lampWay: [1.5, 0.8, 1] }],
    [28, { hip: [-3, 1, -3], chest: [-6, 0, 10], handL: [2, 9, 64], lampWay: [0.6, -1.6, 1] }],
    [33, { hip: [-7, 0, -4], hips: [-4, 0, 22], chest: [-12, 0, 40], head: [-6, 0, -44], handL: [-13, 17, 58], lampWay: [-1.7, 0.4, 0.7] }],
    [36, { hip: [2, 0, -5], hips: [8, 0, 4], chest: [4, 0, 8], head: [-14, 0, -8], handL: [2, 19, 62], lampWay: [-1.4, 0.5, 0.9] }, easeIn],
    [37, { hip: [9, 0, -6], hips: [18, 0, -8], chest: [14, 0, -12], head: [-24, 0, 14], handL: [20, 15, 55], lampWay: [-0.4, 0.4, 1] }, linear],
    [38, { hip: [13, 0, -8], hips: [26, 0, -16], chest: [24, 0, -26], head: [-36, 0, 34], handL: [36, 9, 38], lampWay: [1.4, 0, 0.6], openL: 1 }, linear],
    [42, { hip: [14, 0, -9], hips: [28, 0, -20], chest: [28, 0, -32], head: [-38, 0, 42], handL: [34, 0, 30] }, easeOut],
    [54, { hip: [9, 0, -7], hips: [20, 0, -12], chest: [24, 0, -20], head: [-32, 0, 28], handL: [26, 4, 34], eyes: 1 }],
    // (he pulls another over from the creel behind him)
    [64, { hip: [-1, 0, -4], hips: [12, 0, 0], chest: [20, 0, 8], head: [-22, 0, 0], handL: [-5, 14, 34], openL: 0.4 }],
    [70, { ...R, grip: 0.4 }],
    [75, { ...R }],
  ]);
  return clip(76, 30, 5, (f) => { const p = k(f); return { ...p, net: f < 10 ? 1 : f < 38 ? 2 : f < 65 ? 0 : 1, footL: fl(f), toeR: f > 35 && f < 58 ? 44 : 0 }; }, { hit: 38, sharp: [[36, 39]] }) as C;
};

// ================================================================================================ THE CARTER
const whip = (keys: readonly (readonly [number, Partial<P> & { throwTo?: (e: V3) => V3[] }, typeof smooth?])[], R: P): ((f: number) => P) => {
  let q: P = R;
  const all = keys.map(([t, { throwTo, ...p }, e]) => { q = { ...q, ...p }; if (throwTo) { const f = HAND_AT('carter', q).arm.R.fist; q = { ...q, lash: throwTo(stock(f, q.tool as V3)), coiled: 0 }; } return [t, q, e] as Key<P>; });
  return keyed<P>(R, all);
};
/** THE LASH, 58 frames, it cracks on 25 and is out its whole length by 27: the coils let fall, the lash dragged out behind him by the whole turn of his
 *  body; the arm brought over from as far back as it goes, and the lash after it, over his hat, a loop running down it; it lies, and he hauls it in. */
const crack = (): C => {
  const w: Two = 'carter', R = TREST[w], O = (t: number): number => own(w, t);
  const fl = planted(R.footL, [[4, 11, [1, 7, 2.2], 3], [20, 25, [19, 7, 2.2], 6], [44, 53, R.footL, 3]]);
  const fr = planted(R.footR, [[3, 9, [-12, -7, 2.2], 3], [46, 55, R.footR, 3]]);
  const k = whip([
    [0, {}],
    [5, { hip: [-2, 0, -3], hips: [0, 0, -14], chest: [8, 0, -22], head: [-6, 0, 24], handR: [4, -22, 36], tool: norm([-0.3, -0.7, 0.4]), throwTo: (e) => strew(e, (t) => (t < 0.4 ? -70 : -10), (t) => -140 - 30 * t) }],
    [14, { hip: [-8, 0, -4], hips: [-6, 0, -34], chest: [-14, 0, -48], head: [-6, 0, 74], handR: [-19, -18, 57], tool: norm([-0.8, -0.1, 0.7]), handL: [19, 6, 44], openL: 1, eyes: 2, throwTo: (e) => strew(e, (t) => 34 - 100 * t, () => 176) }, easeOut],
    [21, { hip: [-10, 0, -5], hips: [-8, 0, -38], chest: [-18, 0, -54], head: [-4, 0, 82], handR: [-22, -16, 56], tool: norm([-0.95, -0.1, 0.45]), throwTo: (e) => strew(e, (t) => 26 - 84 * t, () => 178) }],
    [23, { hip: [-8, 0, -5], hips: [-6, 0, -34], chest: [-17, 0, -50], head: [-4, 0, 76], handR: [-20, -16, 58], tool: norm([-0.92, -0.1, 0.5]), throwTo: (e) => strew(e, (t) => 28 - 84 * t, () => 178) }],
    [24, { hip: [8, 0, -6], hips: [20, 0, 6], chest: [10, 0, 6], head: [-22, 0, -4], handR: [25, -12, 60], tool: norm([0.7, 0, 0.7]), throwTo: (e) => strew(e, (t) => 128 - 150 * t, () => 0) }, linear],
    [25, { hip: [13, 0, -8], hips: [30, 0, 16], chest: [22, 0, 20], head: [-36, 0, -22], handR: [36, -8, 40], tool: norm([0.96, 0, 0.1]), handL: [-8, 20, 38], throwTo: (e) => taut(e, [O(1.787), O(-0.358), 14], 26) }, linear],
    [27, { hip: [15, 0, -9], hips: [34, 0, 20], chest: [28, 0, 26], head: [-42, 0, -30], handR: [37, -6, 32], tool: norm([0.96, 0, -0.1]), throwTo: (e) => taut(e, [O(2.641), O(-0.269), 9], 3) }, linear],
    [32, { hip: [14, 0, -9], chest: [30, 0, 26], handR: [35, -4, 26], tool: norm([0.95, -0.04, -0.3]), throwTo: (e) => taut(e, [O(2.5), O(-0.26), 1], -6, 3), eyes: 1 }, easeOut],
    [40, { hip: [4, 0, -6], hips: [10, 0, -10], chest: [6, 0, -18], head: [-14, 0, 22], handR: [10, -18, 34], tool: norm([0.8, -0.2, 0.3]), handL: [14, 12, 36], throwTo: (e) => taut(e, [O(1.9), O(-0.3), 1], -14, -5) }],
    [48, { hip: [-3, 0, -3], hips: [0, 0, -12], chest: [4, 0, -14], head: [-8, 0, 16], handR: [4, -22, 42], tool: norm([0.1, -0.5, 0.8]), throwTo: (e) => strew(e, (t) => (t < 0.55 ? -84 : -4), (t) => -30 + 420 * t) }],
    [57, { ...R }],
  ], R);
  return clip(58, 30, 5, (f) => { const p = k(f), t = shake(f, 14, 21, 0.6); return { ...p, handR: plus(p.handR, t, 0, t), footL: fl(f), footR: fr(f), toeR: f > 22 && f < 44 ? 52 : 0 }; }, { hit: 25, sharp: [[21, 27]] }) as C;
};
/** THE DRIVER'S LASH, 93 frames, three cracks into the floor on 33, 45 and 57, each further out: a step to each, the arm round over his head between
 *  them, the lash one great ring in the air above his hat. */
const lashes = (): C => {
  const w: Two = 'carter', R = TREST[w], O = (t: number): number => own(w, t), side = O(-0.09);
  const fl = planted(R.footL, [[8, 15, [1, 7, 2.2], 3], [30, 34, [11, 7, 2.2], 5], [54, 58, [19, 7, 2.2], 5], [78, 87, R.footL, 3]]);
  const fr = planted(R.footR, [[6, 12, [-11, -7, 2.2], 3], [42, 46, [-3, -7, 2.2], 5], [80, 89, R.footR, 3]]);
  const ring = (a0: number) => (e: V3): V3[] => Array.from({ length: LASH_N }, (_, i) => { const t = (i + 1) / LASH_N, a = ((a0 - 300 * t) * Math.PI) / 180, r = 6 + 17 * Math.min(1, t * 1.8); return [e[0] + Math.cos(a) * r - Math.cos((a0 * Math.PI) / 180) * 6, e[1] + Math.sin(a) * r - Math.sin((a0 * Math.PI) / 180) * 6, Math.max(e[2] + 3 - 7 * t, 62)] as V3; });
  const up = (n: number): (readonly [number, Partial<P> & { throwTo?: (e: V3) => V3[] }, typeof smooth?])[] => [
    [n - 6, { hip: [-2, 0, -2], hips: [0, 0, -10], chest: [-6, 0, -22], head: [-10, 0, 30], handR: [2, -15, 66], tool: norm([0.1, 0.4, 1]), handL: [14, 14, 40], throwTo: ring(200) }],
    [n - 3, { hip: [-3, 0, -2], hips: [-4, 0, -20], chest: [-14, 0, -34], head: [-8, 0, 46], handR: [-9, -15, 66], tool: norm([-0.7, 0, 0.8]), throwTo: (e) => strew(e, (t) => 30 - 40 * t, () => 170) }],
    [n - 1, { hip: [5, 0, -5], hips: [16, 0, 0], chest: [8, 0, 2], head: [-22, 0, 0], handR: [22, -12, 60], tool: norm([0.6, 0, 0.8]), throwTo: (e) => strew(e, (t) => 120 - 150 * t, () => 0) }, easeIn],
  ];
  const hit = (n: number, reach: number, deep: number): (readonly [number, Partial<P> & { throwTo?: (e: V3) => V3[] }, typeof smooth?])[] => [
    [n, { hip: [9 + deep, 0, -8], hips: [26, 0, 12], chest: [22, 0, 16], head: [-36, 0, -18], handR: [28 + deep, -10, 38], tool: norm([0.9, 0, 0.1]), handL: [-6, 20, 36], throwTo: (e) => taut(e, [O(reach), side, 3], 20 - deep) }, linear],
    [n + 1, { handR: [29 + deep, -9, 33], tool: norm([0.95, 0, -0.1]), throwTo: (e) => taut(e, [O(reach), side, 1], 6 - deep) }, linear],
    [n + 3, { hip: [9 + deep, 0, -8.4], chest: [26, 0, 18], throwTo: (e) => taut(e, [O(reach) - 1, side, 1], -2) }],
  ];
  const k = whip([
    [0, {}],
    [8, { hip: [-2, 0, -3], hips: [0, 0, -14], chest: [6, 0, -20], head: [-6, 0, 22], handR: [6, -22, 40], tool: norm([-0.2, -0.7, 0.5]), throwTo: (e) => strew(e, (t) => (t < 0.4 ? -70 : -10), (t) => -140 - 30 * t) }],
    [15, { hip: [-5, 0, -3], hips: [-4, 0, -24], chest: [-10, 0, -40], head: [-6, 0, 58], handR: [-13, -17, 62], tool: norm([-0.6, 0.1, 0.8]), handL: [18, 8, 44], openL: 1, eyes: 2, throwTo: (e) => strew(e, (t) => 34 - 84 * t, () => 176) }, easeOut],
    [21, { handR: [0, -14, 67], tool: norm([0, 0.3, 1]), throwTo: ring(120) }],
    ...up(33), ...hit(33, 1.29, 0), ...up(45), ...hit(45, 1.93, 4), ...up(57), ...hit(57, 2.5, 8),
    [68, { hip: [14, 0, -8], chest: [26, 0, 18], eyes: 1 }],
    [76, { hip: [3, 0, -5], hips: [8, 0, -8], chest: [6, 0, -16], head: [-14, 0, 20], handR: [10, -18, 36], tool: norm([0.8, -0.2, 0.3]), handL: [14, 12, 36], throwTo: (e) => taut(e, [O(1.7), O(-0.3), 1], -14, -5) }],
    [83, { hip: [-2, 0, -3], hips: [0, 0, -10], chest: [4, 0, -12], head: [-8, 0, 14], handR: [4, -22, 42], tool: norm([0.1, -0.5, 0.8]), throwTo: (e) => strew(e, (t) => (t < 0.55 ? -84 : -4), (t) => -30 + 420 * t) }],
    [92, { ...R }],
  ], R);
  return clip(93, 30, 9, (f) => ({ ...k(f), footL: fl(f), footR: fr(f), toeR: f > 55 && f < 78 ? 50 : 0 }), { hit: 33, sharp: [[32, 34], [39, 39], [42, 42], [44, 46], [51, 51], [56, 58]] }) as C;
};

// ================================================================================================ THE ORDERLY
/** THE MALLET BLOW, 70 frames, its head in the floor on 26, 1.44 tiles before him: off his shoulder into both hands, up over his skullcap till his heels
 *  leave the ground; and down with all of him, one knee after it. */
const pound = (): C => {
  const w: Two = 'orderly', R = TREST[w], X = own(w, 1.4398), Y = own(w, -0.1219);
  const fl = planted(R.footL, [[2, 8, [4, 8, 2.2], 3], [21, 26, [18, 9, 2.2], 7], [54, 63, R.footL, 4]]);
  const fr = planted(R.footR, [[4, 10, [-10, -8, 2.2], 3], [56, 66, R.footR, 3]]);
  const T = norm([0.86, 0, -0.5]);
  const k = keyed<P>(R, [
    [0, {}] as K,
    [5, { hip: [0, 0, -6], hips: [10, 0, 0], chest: [20, 0, 0], head: [-18, 0, 0], handR: [16, -9, 38], tool: norm([-0.5, -0.2, 0.9]), handL: [16, 4, 34], two: -8.5, grip: 1, elbowL: [-0.2, 1, -0.2] }],
    [11, { hip: [-5, 0, 1.6], hips: [-10, 0, -4], chest: [-24, 0, -4], head: [-4, 0, 4], handR: [3, -2, 67], tool: norm([-0.55, 0, 0.85]), flat: [0.85, 0, 0.55], eyes: 2 }, easeOut],
    [23, { hip: [-8, 0, 2.2], hips: [-14, 0, -4], chest: [-25, 0, -4], head: [0, 0, 4], handR: [-3, -2, 67], tool: norm([-0.85, 0, 0.5]), flat: [0.5, 0, 0.85] }],
    [24, { hip: [-6, 0, 2.6], hips: [-12, 0, -3], chest: [-24, 0, -3], handR: [-2, -2, 68], tool: norm([-0.83, 0, 0.52]) }, linear],
    [25, { hip: [7, 0, -4], hips: [20, 0, 0], chest: [12, 0, 0], head: [-22, 0, 0], handR: [26, -4.4, 58], tool: norm([0.75, 0, 0.66]), flat: [0.66, 0, -0.75] }, linear],
    [26, { hip: [11, 0, -12], hips: [36, 0, 0], chest: [32, 0, 0], head: [-46, 0, 0], handR: [X - 30 * T[0] + 1, Y, 25.4], tool: T, flat: [-0.5, 0, -0.86] }, linear],
    [29, { hip: [12, 0, -14.6], hips: [40, 0, 0], chest: [38, 0, 0], head: [-50, 0, 0], handR: [X - 30 * T[0], Y, 24.6] }, easeOut],
    [42, { hip: [9, 0, -12], hips: [34, 3, 0], chest: [36, 0, 0], head: [-42, 0, 0], eyes: 1 }],
    [52, { hip: [2, 0, -6], hips: [16, 0, 0], chest: [22, 0, 0], head: [-26, 0, 0], handR: [18, -8, 30], tool: norm([0.8, -0.1, 0.35]), flat: [0.3, 0, -0.8] }],
    [59, { hip: [-1, 0, -2], hips: [2, 0, -6], chest: [2, 0, -10], head: [-10, 0, 8], handR: [15, -14, 40], tool: norm([0.1, -0.5, 1]), flat: [1, 0, 0] }],
    [65, { ...R, two: -8.5, handR: plus(R.handR, 0, 0, 3) }],
    [69, { ...R, two: -8.5 }],
  ]);
  return clip(70, 30, 5, (f) => { const p = k(f), t = shake(f, 12, 23, 0.8); return { ...p, handR: plus(p.handR, t, 0, 0), footL: fl(f), footR: fr(f), toeR: f > 23 && f < 54 ? 58 : f > 10 && f < 24 ? 22 : 0, toeL: f > 10 && f < 21 ? 22 : 0 }; }, { hit: 26, sharp: [[23, 27]] }) as C;
};
/** THE GURNEY, 70 frames, his mallet into its end on 29: both hands low on the haft, wound right round till his back is to it; and swung through flat
 *  from the hip, and he after it a half turn, a step to catch himself. */
const drive = (): C => {
  const R = TREST.orderly;
  const fl = planted(R.footL, [[4, 11, [5, 9, 2.2], 3], [23, 28, [13, 10, 2.2], 5], [46, 55, [8, 8, 2.2], 4], [60, 67, R.footL, 3]]);
  const fr = planted(R.footR, [[6, 13, [-11, -7, 2.2], 3], [34, 40, [4, -11, 2.2], 6], [54, 63, R.footR, 3]]);
  const k = keyed<P>(R, [
    [0, {}] as K,
    [7, { hip: [-1, 0, -4], hips: [4, 0, -10], chest: [14, 0, -20], head: [-10, 0, 20], handR: [10, -15, 40], tool: norm([-0.5, -0.5, 0.8]), handL: [14, 0, 36], two: -8.5, grip: 1, elbowL: [-0.1, 1, -0.4] }],
    [15, { hip: [-7, 0, -6], hips: [0, 0, -40], chest: [4, 0, -56], head: [-6, 0, 86], handR: [-14, -13, 46], tool: norm([-0.85, 0.25, 0.5]), flat: [0.5, 0.2, 0.85], eyes: 2 }, easeOut],
    [26, { hip: [-9, 0, -7], hips: [0, 0, -46], chest: [2, 0, -64], head: [-4, 0, 98], handR: [-17, -10, 46], tool: norm([-0.9, 0.35, 0.35]) }],
    [27, { hip: [-8, 0, -7], hips: [1, 0, -44], chest: [3, 0, -60], head: [-4, 0, 92], handR: [-17, -11, 45] }, linear],
    [28, { hip: [1, 0, -7], hips: [10, 0, -14], chest: [12, 0, -22], head: [-16, 0, 32], handR: [-4, -20, 32], tool: norm([-0.25, -0.9, -0.3]), flat: [0.9, -0.2, 0.2], grip: 0, handL: [17, 14, 38], openL: 0.6 }, linear],
    [29, { hip: [8, 0, -7.6], hips: [18, 0, 12], chest: [18, 0, 6], head: [-24, 0, -6], handR: [5, -15, 29], tool: norm([0.58, 0.12, -0.5]), flat: [0.8, 0.4, 0.4] }, linear],
    [32, { hip: [10, 0, -7], hips: [18, 0, 40], chest: [18, 0, 46], head: [-26, 0, -64], handR: [18, 13, 34], tool: norm([0.55, 0.85, 0.05]), flat: [-0.8, 0.5, 0.2], handL: [-6, 24, 40] }, linear],
    [37, { hip: [9, 0, -5], hips: [10, 0, 54], chest: [6, 0, 58], head: [-14, 0, -88], handR: [2, 21, 47], tool: norm([-0.5, 0.8, 0.55]), flat: [-0.7, -0.5, 0.2] }, easeOut],
    [46, { hip: [6, 0, -4], hips: [8, 0, 40], chest: [10, 0, 44], head: [-16, 0, -66], handR: [8, 16, 42], tool: norm([-0.1, 0.8, 0.8]), eyes: 1, grip: 1, openL: 0 }],
    [56, { hip: [2, 0, -3], hips: [6, 0, 6], chest: [10, 0, 4], head: [-10, 0, -4], handR: [17, -8, 38], tool: norm([0, 0.1, 1]), flat: [1, 0, 0] }],
    [64, { ...R, two: -8.5, handR: plus(R.handR, 0, 0, 3) }],
    [69, { ...R, two: -8.5 }],
  ]);
  return clip(70, 30, 5, (f) => { const p = k(f), t = shake(f, 16, 26, 0.7); return { ...p, handR: plus(p.handR, 0, t, 0), footL: fl(f), footR: fr(f), toeR: f > 27 && f < 34 ? 56 : 0 }; }, { hit: 29, sharp: [[26, 31]] }) as C;
};

// ================================================================================================ THE KEEPER
/** THE HEAD COMES DOWN, 64 frames, on the floor on 26, 1.86 tiles before him: the marble head hauled up on its chain and whirled round over him,
 *  the whole of him going round under it, till it hangs behind his back; then over the top and down, dragging him onto his knee. */
const slam = (): C => {
  const w: Two = 'keeper', R = TREST[w], X = own(w, 1.8636), Y = own(w, -0.3133);
  const fl = planted(R.footL, [[4, 10, [4, 8, 2.2], 3], [22, 26, [20, 8, 2.2], 6], [50, 59, R.footL, 4]]);
  const fr = planted(R.footR, [[3, 8, [-10, -8, 2.2], 3], [52, 62, R.footR, 3]]);
  const k = keyed<P>(R, [
    [0, {}] as K,
    [4, { hip: [-2, 0, -5], hips: [4, 0, -14], chest: [12, 0, -20], head: [-8, 0, 22], handR: [6, -20, 34], tool: norm([-0.1, -0.7, 0.4]), hang: 0, ball: [-4, -36, 20] }],
    [8, { hip: [0, 0, 0], hips: [-2, 0, 0], chest: [-8, 0, 0], head: [-6, 0, 0], handR: [5, -11, 66], tool: norm([0.4, -0.2, 1]), handL: [12, 18, 40], openL: 1, eyes: 2 }, easeOut],
    [18, { hip: [-6, 0, -1], hips: [-10, 0, -10], chest: [-18, 0, -14], head: [-4, 0, 14], handR: [-3, -10, 67], tool: norm([-0.5, -0.1, 0.9]), ball: [12, -14, 104] }],
    // (it hangs a moment behind him, all its weight on his arm)
    [24, { hip: [-9, 0, 0], hips: [-14, 0, -10], chest: [-24, 0, -14], handR: [-8, -9, 66], tool: norm([-0.8, 0, 0.7]), handL: [16, 15, 46], ball: [-42, -12, 62] }],
    [25, { hip: [8, 0, -4], hips: [20, 0, 4], chest: [10, 0, 2], head: [-22, 0, 0], handR: [26, -9, 60], tool: norm([0.7, 0, 0.7]), handL: [2, 19, 38], ball: [56, -10, 82] }, linear],
    [26, { hip: [13, 0, -11], hips: [36, 0, 8], chest: [28, 0, 8], head: [-44, 0, -4], handR: [34, -8, 26], tool: norm([0.9, 0, -0.3]), handL: [-10, 20, 34], ball: [X, Y, 8.8] }, linear],
    [27, { ball: [X, Y, 11.4], ballU: norm([-1, 0, 0.5]) }, linear],
    [29, { hip: [14, 0, -13.6], hips: [40, 0, 8], chest: [34, 0, 8], head: [-48, 0, -4], handR: [33, -8, 22], ball: [X + 0.6, Y, 8.4] }, easeOut],
    [40, { hip: [11, 0, -11], hips: [32, 3, 4], chest: [32, 0, 4], head: [-42, 0, 0], eyes: 1 }],
    [46, { hip: [1, 0, -6], hips: [8, 0, -14], chest: [8, 0, -18], head: [-16, 0, 20], handR: [9, -18, 36], tool: norm([0.8, 0, 0.3]), handL: [12, 16, 36], ball: [X - 14, Y - 3, 9] }, easeIn],
    [54, { hip: [-1, 0, -3], hips: [2, 0, -4], chest: [6, 0, -6], head: [-8, 0, 8], handR: [13, -19, 42], tool: norm([0.6, -0.4, 0.5]), ball: [28, -24, 20], hang: 0.4 }],
    [63, { ...R }],
  ]);
  return clip(64, 30, 5, (f) => {
    const p = k(f); let ball = p.ball, hang = p.hang, tool = p.tool;
    if (f >= 6 && f <= 18) {
      // (round over him, faster and wider)
      const u = (f - 6) / 12, a = (-100 - 460 * (0.5 * u + 0.5 * u * u)) * (Math.PI / 180), fist = p.handR, r = lerp(20, 33, Math.min(1, u * 2));
      const on = clamp01((f - 5) / 3) * clamp01((18 - f) / 2);
      const q: V3 = [fist[0] + Math.cos(a) * r, fist[1] + Math.sin(a) * r, fist[2] + lerp(-6, 12, Math.min(1, u * 2))];
      ball = lerp3(p.ball, q, on); hang = 0; tool = norm(add(mul(norm(p.tool as V3), 1 - 0.6 * on), mul([Math.cos(a) * 0.8, Math.sin(a) * 0.8, 0.7], on)));
    }
    if (f > 24 && f < 26 && f !== 25) {
      // (between its three places it goes round his fist, not straight across)
      const i = Math.floor(f), A = k(i), Z = k(i + 1), q = f - i, va = add(A.ball, mul(A.handR, -1)), vz = add(Z.ball, mul(Z.handR, -1));
      ball = add(p.handR, mul(norm(lerp3(norm(va), norm(vz), q)), lerp(Math.hypot(...va), Math.hypot(...vz), q)));
    }
    return { ...p, ball, hang, tool, ballF: f < 24 ? [0, 0, 1] as V3 : R.ballF, footL: fl(f), footR: fr(f), toeR: f > 23 && f < 50 ? 54 : 0 };
  }, { hit: 26, sharp: [[8, 8], [11, 11], [13, 13], [16, 18], [24, 27]] }) as C;
};
/** THE HEADS ARE FLUNG, 76 frames: a stamp, and the broken marble round him jumps off the floor; his free hand drags it up, open, higher and higher; and
 *  from 32 on he hurls it, piece after piece, his arm sweeping across. */
const hurl = (): C => {
  const R = TREST.keeper;
  const fl = planted(R.footL, [[0, 4, [7, 7, 2.2], 13], [27, 32, [17, 8, 2.2], 6], [60, 69, R.footL, 4]]);
  const k = keyed<P>(R, [
    [0, { hip: [-2, 0, 0], chest: [-4, 0, 4], handL: [8, 17, 40] }] as K,
    [4, { hip: [1, 0, -9], hips: [14, 0, 0], chest: [24, 0, 0], head: [-20, 0, 0], handL: [18, 12, 9], openL: 1, eyes: 2, elbowL: [-0.4, 1, 0] }, easeIn],
    [7, { hip: [1, 0, -9.6], chest: [27, 0, 0], handL: [17, 13, 8] }],
    [18, { hip: [-3, 0, 0], hips: [-6, 0, 12], chest: [-14, 0, 20], head: [-10, 0, -18], handL: [6, 17, 65], openL: 0.7, handR: [10, -21, 38] }, easeOut],
    [28, { hip: [-6, 0, -1], hips: [-10, 0, 20], chest: [-20, 0, 34], head: [-6, 0, -36], handL: [-9, 18, 64], openL: 0.6 }],
    [31, { hip: [4, 0, -4], hips: [10, 0, 4], chest: [4, 0, 6], head: [-16, 0, -6], handL: [12, 16, 62] }, easeIn],
    [32, { hip: [10, 0, -6], hips: [20, 0, -8], chest: [18, 0, -14], head: [-30, 0, 16], handL: [39, 10, 47], openL: 1 }, linear],
    [36, { hip: [11, 0, -7], hips: [22, 0, -12], chest: [22, 0, -22], head: [-32, 0, 28], handL: [38, 2, 42] }, easeOut],
    [42, { chest: [14, 0, 2], hips: [18, 0, 0], head: [-26, 0, 0], handL: [32, 22, 50] }],
    [47, { hip: [12, 0, -7], hips: [22, 0, -12], chest: [22, 0, -24], head: [-32, 0, 28], handL: [38, 0, 42] }],
    [56, { hip: [10, 0, -6], chest: [22, 0, -18], handL: [34, 3, 36], openL: 0.5, eyes: 1 }],
    [66, { hip: [2, 0, -3], hips: [6, 0, 4], chest: [10, 0, 4], head: [-10, 0, 0], handL: [15, 14, 32] }],
    [75, { ...R }],
  ]);
  return clip(76, 30, 6, (f) => { const p = k(f), t = shake(f, 18, 28, 0.6); return { ...p, handL: plus(p.handL, t, 0, t), footL: fl(f), toeR: f > 30 && f < 60 ? 46 : 0 }; }, { hit: 32, sharp: [[31, 33], [4, 4]] }) as C;
};

// ================================================================================================ THE HOUND
type HK = Key<HoundPose>;
type HC = CityClip<HoundPose>;
const feet = (f: (i: number) => V3): HoundPose['feet'] => [f(0), f(1), f(2), f(3)];
const step4 = (fl: V3, fr: V3, hl: V3, hr: V3): HoundPose['feet'] => [fl, fr, hl, hr];
export const houndLists = (() => {
  let m: Record<string, HC> | null = null;
  const R = HOUND_REST, G = HOUND_FEET;
  const make = (): Record<string, HC> => {
    const go = (2.4 * TILE3 * 0.5) / HOUND_SIZE;
    const LYING: Partial<HoundPose> = { at: [-1, 0, -11.6], lean: 0, neck: 22, head: 20, look: 10, eyes: 0, feet: step4([21, 6, 1.6], [20, -6, 1.6], [-7, 8.6, 1.6], [-9, -8.6, 1.6]), tail: [-7, 9, -9], bristle: 0, fly: [-4, 1, -5] };
    const pounce = keyed<HoundPose>(R, [
      [0, {}] as HK,
      [5, { at: [-6, 0, -6.6], lean: 9, fore: 3, neck: -8, head: -10, bristle: 1, eyes: 2, tail: [-13, 0, 6], feet: step4([9, 7.6, 1.6], [7, -7.6, 1.6], [-9, 7, 1.6], [-12, -7, 1.6]), arch: 1 }],
      [8, { at: [-9, 0, -8], lean: 11, neck: -10, head: -12 }],
      // (up on its haunches, its paws over its head, shaking; and down with all it weighs)
      [13, { at: [-9, 0, 4], lean: -44, fore: -12, neck: 18, head: 12, feet: step4([2, 7, 40], [0, -7, 43], [-12, 7, 1.6], [-15, -7, 1.6]), fly: [-8, 0, -3], tail: [-12, 0, -8] }, easeOut],
      [16, { at: [-9, 0, 5], lean: -48, fore: -14, feet: step4([0, 7, 43], [-2, -7, 46], [-12, 7, 1.6], [-15, -7, 1.6]) }],
      [17, { at: [9, 0, 12], lean: -10, fore: -2, neck: 14, head: 10, feet: step4([30, 6, 34], [28, -6, 36], [-9, 6, 11], [-12, -6, 9]), fly: [-11, 0, 5] }, linear],
      [18, { at: [17, 0, -1.4], lean: 20, fore: 6, neck: 16, head: 12, feet: step4([29.4, 6.6, 1.6], [27, -6.6, 1.6], [-5, 6, 14], [-8, -6, 12]), fly: [-7, 0, 9], tail: [-10, 0, 11] }, linear],
      [21, { at: [15, 0, -5.4], lean: 13, fore: 6, neck: 22, head: 12, feet: step4([29.4, 6.6, 1.6], [27, -6.6, 1.6], [3, 6.4, 1.6], [0, -6.4, 1.6]), fly: [-5, 0, -3], tail: [-12, 0, 5] }, easeOut],
      [27, { at: [9, 0, -3], lean: 5, fore: 3, neck: 8, head: 4, feet: step4([22, 6.4, 1.6], [24, -6.4, 1.6], [-4, 6, 1.6], [-7, -6, 1.6]), eyes: 1, bristle: 0.7 }],
      [36, { ...R }],
    ]);
    const NO = [0, 0, 0] as V3;
    void NO;
    const die = keyed<HoundPose>(R, [
      [0, { at: [-3, 0, -1], neck: -8, head: -10, eyes: 2, bristle: 1 }] as HK,
      // (the cloth slips; its head goes back in one howl that makes no sound)
      [7, { at: [-3, 0, -3], lean: -9, fore: -8, neck: -38, head: -30, gag: 0, gape: 1, hush: 2.4, tail: [-10, 2, -9], feet: step4([12, 7, 1.6], [10, -7, 1.6], [-11, 6, 1.6], [-14, -6, 1.6]) }, easeOut],
      [20, { at: [-4, 0, -4], neck: -42, head: -34, hush: 2.8 }],
      [26, { at: [-2, 0, -7], lean: 4, fore: 2, neck: 14, head: 14, gape: 0.4, hush: 0.6, eyes: 0, bristle: 0.2 }],
      [34, { at: [0, -5, -9.6], roll: -58, neck: 10, head: 6, hush: 0, feet: step4([16, -9, 7], [14, -14, 1.6], [-9, -10, 7], [-12, -15, 1.6]) }, easeIn],
      [38, { at: [0, -8, -11], roll: -84, neck: 4, head: 0, gape: 0.25, feet: step4([15, -19, 6], [12, -21, 1.6], [-10, -20, 6], [-13, -22, 1.6]), tail: [-13, -4, -9], fly: [-3, 4, -4] }, easeOut],
      [60, {}],
    ]);
    const fly = keyed<HoundPose>(R, [
      [0, { at: [-4, 0, 2], roll: -18, neck: -20, head: -20, eyes: 2, gape: 0.5, bristle: 1 }] as HK,
      [5, { at: [-11, -2, 13], roll: -120, lean: -10, neck: -26, head: -18, gag: 0, gape: 1, hush: 1.2, feet: step4([4, -16, 34], [0, -20, 28], [-20, -15, 33], [-24, -19, 28]) }, easeOut],
      [10, { at: [-18, -6, -6], roll: -200, feet: step4([-4, -2, 32], [-9, -10, 31], [-28, -3, 30], [-32, -11, 29]) }, easeIn],
      [14, { at: [-22, -11, -10.6], roll: -268, neck: 0, head: 0, hush: 0.4, gape: 0.6, feet: step4([-6, -1, 6], [-9, 1, 1.6], [-31, -1, 6], [-34, 1, 1.6]) }, linear],
      [18, { at: [-25, -11, -11], roll: -272, eyes: 0, hush: 0, gape: 0.3, feet: step4([-9, 1, 6], [-12, 3, 1.6], [-34, 1, 6], [-37, 3, 1.6]), tail: [-12, 4, -8] }, easeOut],
      [23, {}],
    ]);
    const reelK = keyed<HoundPose>(R, [
      [0, { at: [-4, 0, 0], roll: -6, twist: -12, neck: -14, head: -16, look: -24, eyes: 2, bristle: 1 }] as HK,
      [2, { at: [-8, -2, -2], lean: -8, roll: -14, twist: -20, neck: -22, head: -20, look: -44, feet: step4([4, 9, 7], [2, -7, 1.6], [-19, 6, 1.6], [-23, -6, 1.6]), fly: [-2, 8, 4] }],
      [6, { at: [-8, 0, -5], lean: 8, roll: 4, twist: -6, neck: 12, head: 10, look: 16, feet: step4([6, 8, 1.6], [3, -8, 1.6], [-19, 6, 1.6], [-23, -6, 1.6]) }],
      [14, { ...R }],
    ]);
    const lope = (f: number): HoundPose => {
      // (eight pictures of a heavy lope: gathered under itself, then thrown long)
      const a = (f / 8) * TAU, s = Math.sin(a), c = Math.cos(a);
      const paw = (i: number, ph: number, reachF: number, reachB: number): V3 => { const q = mod(f / 8 + ph, 1), [x0, y0] = [G[i][0], G[i][1]]; const st = 0.42; if (q < st) return [x0 + lerp(reachF, reachB, q / st), y0, 1.6]; const u = (q - st) / (1 - st); return [x0 + lerp(reachB, reachF, smooth(u)), y0, 1.6 + 9 * Math.sin(u * Math.PI)]; };
      const h = (go * 0.42) / 2;
      return { ...R, at: [1, 0, 1.6 * c - 1], lean: 5 * s, fore: -5 * s, arch: 2.6 * Math.max(0, -c), neck: 8 - 4 * s, head: 2 + 3 * s, feet: step4(paw(0, 0, h, -h), paw(1, 0.88, h, -h), paw(2, 0.5, h, -h), paw(3, 0.62, h, -h)), tail: [-13, 1.5 * c, 1 + 2 * s], fly: [-9, 0, 1.4 * c], bristle: 0.7 };
    };
    return {
      idle: clip(36, 15, 6, (f) => { const a = (f / 36) * TAU, b = Math.sin(a * 2); return { ...R, at: [0, 0.5 * Math.sin(a), -0.5 - 0.5 * b] as V3, neck: 3 * Math.sin(a), head: 4 * Math.cos(a), look: 13 * Math.sin(a), tail: [-12, 3 * Math.cos(a), -5 + b] as V3, fly: [-6, 0.8 * Math.sin(a), -4] as V3 }; }, { loop: true }),
      walk: clip(8, 16, 1, lope, { loop: true, carry: (f) => [(f / 8) * go, 0] }),
      attack: clip(37, 30, 3, (f) => { const p = pounce(f), t = shake(f, 5, 16, 0.5); return { ...p, at: plus(p.at, 0, t) }; }, { hit: 18, sharp: [[16, 19]] }),
      die: clip(61, 30, 4, (f) => ({ ...die(f), dead: f >= 27 ? 1 : 0, flick: mod(f / 20, 1), way: [-0.15, -1.1] as const }), { sharp: [[0, 3], [34, 38]] }),
      reel: clip(15, 30, 2, reelK, { sharp: [[0, 2]] }),
      doze: clip(30, 10, 10, (f) => { const p = { ...R, ...LYING }, b = Math.sin((f / 30) * TAU); return { ...p, at: [p.at[0], p.at[1], p.at[2] + 0.5 * b] as V3, arch: 0.8 * b }; }, { loop: true }),
      wake: clip(13, 30, 2, keyed<HoundPose>({ ...R, ...LYING }, [[0, {}] as HK, [3, { neck: -26, head: -14, look: -12, eyes: 2, bristle: 1, fly: [-4, 0, 4] }, easeOut], [7, { at: [-2, 0, -4], lean: 4, feet: step4([15, 6.6, 1.6], [12, -6.6, 1.6], [-12, 6, 1.6], [-16, -6, 1.6]), neck: -14 }], [12, { ...R }]]), { sharp: [[0, 1]] }),
      fly: clip(24, 30, 3, (f) => ({ ...fly(f), dead: 1, flick: f / 24 }), { sharp: [[0, 2], [13, 14]] }),
    };
  };
  return (): Record<string, HC> => (m ??= make());
})();
void feet;

const PACE: Record<Two, number> = { watchman: 0.8, sergeant: 0.8, dredger: 0.85, carter: 0.85, orderly: 0.8, keeper: 0.85 };
const memo = new Map<Two, Record<string, C>>(), cloths = new Map<string, (f: number) => P>();
export function twoLists(w: Two): Record<string, C> {
  let l = memo.get(w);
  if (!l) {
    const n = w === 'dredger' ? 30 : 32;
    const st: Record<string, C> = {
      idle: { ...as(idle(F(w), { limp: 0, sway: 0.9, pace: 0.8, fps: 16, frames: 24, idle: n })), step: 6 }, walk: trudge(w, PACE[w]),
      attack: w === 'dredger' ? { ...hook(), step: 6 } : w === 'carter' ? crack() : w === 'orderly' ? pound() : w === 'keeper' ? slam() : { ...chop(w), step: 5 },
      die: w === 'carter' ? toppled() : { ...down(w, 'die'), step: 5, sharp: [[0, 1], [3, 3], [16, 16], [29, 30], [32, 33]] }, reel: { ...as(reel(F(w), 13)), step: 4, sharp: [[0, 0], [2, 2], [5, 5]] },
      [w === 'dredger' ? 'net' : w === 'carter' ? 'lashes' : w === 'orderly' ? 'gurney' : w === 'keeper' ? 'barrage' : 'lantern']: w === 'dredger' ? { ...cast(), step: 6 } : w === 'carter' ? lashes() : w === 'orderly' ? drive() : w === 'keeper' ? { ...hurl(), step: 7 } : { ...lob(w), step: 5 },
      doze: { ...as(doze(F(w))), step: 10 }, wake: { ...as(wake(F(w))), step: 3 }, fly: { ...down(w, 'fly'), step: 4, sharp: [[0, 1], [5, 5], [11, 11]] },
    };
    // (struck, and as he wakes: two hands on it still if they were; the weapon is not let go of)
    l = st; memo.set(w, l);
  }
  return l;
}
export function twoPose(w: Two, list: string, f: number): P {
  const key = `${w}:${list}`;
  let c = cloths.get(key);
  if (!c) { c = cloth(F(w), twoLists(w)[list] as unknown as CityClip<CityPose>) as unknown as (f: number) => P; cloths.set(key, c); }
  const p = c(f);
  return w === 'watchman' || w === 'sergeant' ? { ...p, ...breathing(list, f, twoLists(w)[list], p) } : p;
}

/** THE PATH OF HIS WEAPON just now, for the sheet it sweeps: only in his blows, and only while it is quick. */
const SWEEPS: Partial<Record<Two, Record<string, readonly [number, number]>>> = {
  watchman: { attack: [24, 26] }, sergeant: { attack: [24, 26] }, dredger: { attack: [20, 22] }, orderly: { attack: [24, 26], gurney: [27, 32] }, keeper: { attack: [24, 26] },
};
export function twoPath(w: Two, list: string, f: number): Path {
  const at = SWEEPS[w]?.[list];
  if (!at || f <= at[0] || f > at[1] + 1) return [];
  const c = twoLists(w)[list], out: [V3, V3, number][] = [], long = 1.5;
  for (let t = Math.max(at[0], f - long); t <= Math.min(f, at[1]) + 1e-6; t += 0.1) {
    const p = settle(w, c.pose(t)), J = HAND_AT(w, p), d = norm(p.tool as V3), h = J.arm.R.fist;
    const [a, b] = w === 'keeper' ? [add(p.ball, mul(p.ballU, 7)), add(p.ball, mul(p.ballU, -10))] : w === 'dredger' ? [add(h, mul(d, HOOK.tip - 20)), add(h, mul(d, HOOK.tip))] : w === 'orderly' ? [add(h, mul(d, MALL.head - 8)), add(h, mul(d, MALL.head + 8))] : [add(h, mul(d, HALB.blade - 13)), add(h, mul(d, HALB.top - 2))];
    out.push([a, b, (f - t) / long]);
  }
  return out;
}
