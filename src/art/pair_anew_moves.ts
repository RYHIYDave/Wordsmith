// HOW THE PAIR PAINTED ANEW MOVE (floor 13: art/scraper_anew.ts, art/quill_anew.ts). THE SAME FIGHT: every move as long as it was, its warning, its blow and what it
// reaches when and where they were (the times and lengths are read from art/scraper.ts and art/quill.ts; godot/scripts/act2/scraper.gd, quill.gd strike by them).
// NEW: the body does the blow. The Scraper rears off the floor and throws all of itself after its shears; its eight legs carry it in a wave. The Quill holds its
// head still in the air while the rest of it goes on; its wings beat from the shoulder, the hand after the arm. What hangs from them is stepped 120 times a second.
import { along } from './anew_solid';
import { hash } from './kit';
import * as Q from './quill';
import { KA, KN, KV, SR_BODY_Z, SR_DIE, SR_PACE, SR_REEL, SR_RUSH, SR_SCOUR, SR_SNAP, SR_STAND, SR_STRIP, SR_WALK, shake, sm, standPose, tailOf, worldOf } from './scraper';
import type { PaintView } from './skin';
import { add, lerp3, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { SA_FEET, STRIPS, paintSa, rootOf, scraperSolid } from './scraper_anew';
import type { Painted7, SaFrame, SaPose } from './scraper_anew';
import { HEAD_TO_TIP, QA_HANGS, headOf, paintQa, quillSolid } from './quill_anew';
import type { QaFrame, QaPose } from './quill_anew';
import { D, HORN, IRON, LINEN, STEEL, THREAD, clamp, hangs, mixn } from './pair_anew_kit';

const T3 = 39.19;
export interface Move {
  n: number;
  fps: number;
  /** How the game carries it: lengths a second along its own way. */
  carried?: (t: number) => number;
  /** Where every picture is its own (seconds); elsewhere two go together. */
  fine?: readonly (readonly [number, number])[];
  loop?: number;
}

// ================================================================ THE SCRAPER ================================================================
const HAND: V3 = [62, 34, 17];
const REST = [-2, 6, 10, 13, 15, 16];
/** Which way both claws point, the left one's said. */
const ways = (v: V3): [V3, V3] => [v, [v[0], -v[1], v[2]]];
const AHEAD: V3 = [1, -0.06, -0.16];
const mirrored = (v: V3): [V3, V3] => [v, [v[0], -v[1], v[2]]];

function saStand(t: number): SaPose {
  const a = (Math.PI * 2 * t) / SR_STAND.period, s = Math.sin(a);
  // (its whips feel about, one up as the other goes low; now and then one flicks)
  const ant = (sd: number): [number, number][] => ([[10, 46], [36, 34], [74, 16], [116, 2]] as const).map(([r, u], i): [number, number] => [r + 16 * Math.sin(a + sd * 1.8 - i * 0.6) * (i / 3), u + (4 + 5 * i) * Math.sin(a + (sd > 0 ? 0 : 2.4) - i * 0.7) * 0.6]);
  // (its shears: each opens slowly and shuts at once, by turns)
  const jaw = (ph: number): number => { const u = ((t / SR_STAND.period + ph) % 1 + 1) % 1; return u < 0.72 ? 0.12 + 0.5 * sm(u / 0.72) : u < 0.78 ? 0.62 * (1 - sm((u - 0.72) / 0.05)) : 0.12 * sm((u - 0.78) / 0.22); };
  return {
    ...standPose(t), z: SR_BODY_Z + 0.9 * s, pitch: 1.1 * s, yaw: 0, feet: SA_FEET.map((f) => f), knee: SA_FEET.map((_, i) => 10 + 0.6 * Math.sin(a + i)),
    abd: REST.map((d, i) => d + 2.6 * Math.sin(a - i * 0.5) * (i / 5)), fan: 0.8 + 0.12 * s,
    hands: [[HAND[0], HAND[1], HAND[2] + 2 * s], [HAND[0], -HAND[1], HAND[2] - 2 * s]], open: [jaw(0), jaw(0.5)], glint: 0, ants: [ant(1), ant(-1)],
    eyes: 1 + 0.12 * Math.sin(2 * a), stalk: 6 * s, alive: true, peel: 0, chips: [], flares: [],
  };
}
const S0 = saStand(0);
const saFresh = (): SaPose => ({ ...S0, feet: SA_FEET.map((f): V3 => [f[0], f[1], f[2]]), knee: SA_FEET.map(() => 10), ants: [S0.ants[0].map((q): [number, number] => [q[0], q[1]]), S0.ants[1].map((q): [number, number] => [q[0], q[1]])], chips: [], flares: [] });
/** Its whips laid back by `k` (or thrown forward), and up by `u`. */
const whips = (P: SaPose, k: number, u: number): void => { P.ants = P.ants.map((l) => l.map(([r, q], i): [number, number] => [r + k * (0.3 + i * 0.35), q + u * (0.5 + i * 0.2)])) as SaPose['ants']; };
/** Its feet as its body goes `dx` (lengths, its own way): each steps after it, a set of four at a time, `up` off the floor while they do. */
const steps = (P: SaPose, dx: number, up: number, wide = 1): void => { P.feet = SA_FEET.map((f, i): V3 => [f[0] + dx * (((i >> 1) + i) % 2 ? 1 : 0.75), f[1] * wide, Math.max(0, up * (((i >> 1) + i) % 2 ? 1 : 0.55))]); };

/** How much farther a step takes them than it did: they walk three tiles a second (godot/scripts/pair_anew.gd WALK) and take their time over it. */
export const STRIDE = { sa: 2, ql: 1.5 } as const;
function saWalk(t: number): SaPose {
  const ph = (t / SR_WALK.period) % 1, a = Math.PI * 2 * ph, P = { ...saStand(((t / SR_WALK.period) % 1) * SR_STAND.period) };
  // A WAVE from its last legs to its first, the two sides half a round apart
  const half = (SR_PACE * STRIDE.sa * T3 * SR_WALK.period) / 4;
  P.feet = SA_FEET.map((r, i): V3 => { const u = (ph + (3 - (i >> 1)) * 0.25 * -1 + (i % 2 ? 0.5 : 0) + 2) % 1; if (u < 0.5) return [r[0] + half * (1 - 4 * u), r[1], 0]; const v = (u - 0.5) * 2; return [r[0] + half * (-1 + 2 * sm(v)), r[1] * (1 + 0.06 * Math.sin(Math.PI * v)), 9 * Math.sin(Math.PI * v)]; });
  P.knee = P.feet.map((f) => 10 + 0.7 * f[2]);
  P.z = SR_BODY_Z + 1.4 * Math.sin(2 * a); P.yaw = 2 * Math.sin(a); P.roll = 2 * Math.sin(a + 0.6); P.pitch = 0.8 * Math.sin(2 * a + 1);
  P.abd = REST.map((d, i) => d + 2.5 * Math.sin(a - i * 0.5) * (i / 5));
  P.hands = [[HAND[0] + 2 * Math.sin(a), HAND[1] + 2, HAND[2] + 1.6 * Math.sin(a + 0.5)], [HAND[0] - 2 * Math.sin(a), -HAND[1] - 2, HAND[2] - 1.6 * Math.sin(a + 0.5)]];
  P.open = [0.18 + 0.1 * Math.sin(a), 0.18 - 0.1 * Math.sin(a)];
  return P;
}

/** CLAW SNAP: it rears round onto its right legs, the left shears drawn back over its shoulder, wide open; then all of it is thrown forward and they clap shut. */
function saSnap(t: number): SaPose {
  const S = SR_SNAP, P = saFresh(), w1 = S.warn[1] + 0.02, tr = shake(t, S.warn[0], S.warn[1], 1.3, 1);
  const COCK: V3 = [12, 50, 44], HIT: V3 = [88, 6, 6], b1 = S.hit + 0.17;
  const h = KV(t, [[0, HAND], [S.warn[0], COCK, 'out'], [w1, [6, 52, 47]], [S.hit - 0.066, [48, 60, 36], 'lin'], [S.hit, HIT, 'lin'], [b1, [88.6, 5, 5]], [S.long, HAND, 'out']]);
  P.hands = [[h[0], h[1] + tr, h[2] + tr], KV(t, [[0, S0.hands[1]], [S.warn[0], [66, -26, 6]], [S.hit, [34, -46, 22], 'in'], [b1, [32, -46, 20]], [S.long, S0.hands[1]]])];
  P.open = [KN(t, [[0, S0.open[0]], [S.warn[0], 1.05, 'out'], [S.hit - 0.034, 1.15], [S.hit, 0, 'lin'], [b1 + 0.1, 0], [S.long, S0.open[0]]]), KN(t, [[0, S0.open[1]], [S.hit, 0.5], [S.long, S0.open[1]]])];
  P.glint = KN(t, [[0, 0], [S.warn[0], 0.8], [w1, 1], [S.hit, 1], [S.hit + 0.15, 0]]);
  P.way = [KV(t, [[0, AHEAD], [S.warn[0], [0.1, 0.5, 1], 'out'], [w1, [-0.1, 0.55, 1]], [S.hit - 0.066, [0.7, 0.8, 0.4], 'lin'], [S.hit, [1, -0.12, -0.1], 'lin'], [b1, [1, -0.13, -0.1]], [S.long, AHEAD]]), KV(t, [[0, [1, 0.06, -0.16]], [S.warn[0], [1, 0.3, -0.1]], [S.hit, [0.7, -0.7, 0.4]], [S.long, [1, 0.06, -0.16]]])];
  P.x = KN(t, [[0, 0], [S.warn[0], -15, 'out'], [w1, -17], [S.hit, 24, 'in'], [b1, 24.8], [S.long, 0]]);
  P.z = KN(t, [[0, SR_BODY_Z], [S.warn[0], SR_BODY_Z + 11, 'out'], [w1, SR_BODY_Z + 12], [S.hit, SR_BODY_Z - 1, 'in'], [b1, SR_BODY_Z - 1.4], [S.long, SR_BODY_Z]]);
  P.pitch = KN(t, [[0, 0], [S.warn[0], -26, 'out'], [w1, -28], [S.hit, 9, 'in'], [b1, 9.4], [S.long, 0]]);
  P.yaw = KN(t, [[0, 0], [S.warn[0], 30, 'out'], [w1, 32], [S.hit, -10, 'in'], [b1, -10.6], [S.long, 0]]);
  P.roll = KN(t, [[0, 0], [S.warn[0], -9], [w1, -10], [S.hit, 9, 'in'], [S.long, 0]]);
  steps(P, KN(t, [[0, 0], [S.warn[0], -8], [w1, -8], [S.hit, 20, 'in'], [S.long - 0.12, 8], [S.long, 0]]), KN(t, [[0, 0], [S.warn[0] / 2, 6], [S.warn[0], 0], [w1, 0], [S.hit - 0.05, 9], [S.hit, 0], [S.long - 0.3, 0], [S.long - 0.15, 6], [S.long, 0]]));
  P.feet = P.feet.map((f, i): V3 => (i < 2 ? [f[0], f[1], f[2] + KN(t, [[0, 0], [S.warn[0], 13], [w1, 14], [S.hit, 0, 'in']])] : f));
  P.abd = REST.map((d, i) => d + KN(t, [[0, 0], [S.warn[0], 10 + 5 * i], [w1, 10 + 5 * i], [S.hit, -8 - 2 * i, 'in'], [b1, -6], [S.long, 0]]));
  P.fan = KN(t, [[0, 0.8], [S.warn[0], 1.1], [S.hit, 0.35], [S.long, 0.8]]);
  P.eyes = 1 + 0.6 * P.glint;
  whips(P, KN(t, [[0, 0], [w1, -14], [S.hit, 34, 'in'], [b1 + 0.1, 24], [S.long, 0]]), KN(t, [[0, 0], [w1, 16], [S.hit, -6], [S.long, 0]]));
  return P;
}

/** THE SCOUR: up off the floor on its last legs and its tail, both shears wide over it; down at the fan's two edges; and dragged in across it till they clap. */
function saScour(t: number): SaPose {
  const S = SR_SCOUR, P = saFresh(), w1 = S.warn[1] + 0.06, end = S.sweep[1], tr = shake(t, S.warn[0], S.warn[1], 1.8, 2);
  const arcAt = (u: number): V3 => { const g = (84 - 78 * u) * D, r = 84 + 6 * Math.sin(Math.PI * u); return [12 + Math.cos(g) * r, Math.sin(g) * r, 5]; };
  let h: V3;
  if (t < S.slam) h = KV(t, [[0, HAND], [S.warn[0], [36, 52, 42], 'out'], [w1, [34, 54, 46]], [S.slam - 0.066, [38, 78, 44], 'lin'], [S.slam, arcAt(0), 'lin']]);
  else if (t < end) h = arcAt(sm((t - S.sweep[0]) / (end - S.sweep[0])));
  else h = KV(t, [[end, arcAt(1)], [end + 0.16, add(arcAt(1), [6, -5, 1])], [S.long, HAND, 'out']]);
  P.hands = [[h[0], h[1] + tr, h[2] + tr], [h[0], -h[1] - tr, h[2] + tr]];
  const o = KN(t, [[0, 0.2], [S.warn[0], 1.1, 'out'], [S.slam, 0.9], [end - 0.06, 0.7], [end, 0, 'lin'], [end + 0.3, 0], [S.long, 0.12]]);
  P.open = [o, o];
  { const g = (84 - 78 * sm((t - S.sweep[0]) / (end - S.sweep[0]))) * D, along: V3 = [Math.cos(g), Math.sin(g), -0.06]; P.way = ways(t < S.slam ? KV(t, [[0, AHEAD], [S.warn[0], [0.45, 0.5, 1], 'out'], [w1, [0.3, 0.6, 1]], [S.slam - 0.066, [0.5, 1, 0.5], 'lin'], [S.slam, along, 'lin']]) : t < end ? along : KV(t, [[end, along], [S.long, AHEAD]])); }
  P.glint = KN(t, [[0, 0], [S.warn[0], 0.8], [w1, 1], [end, 1], [end + 0.3, 0]]);
  P.z = KN(t, [[0, SR_BODY_Z], [S.warn[0], SR_BODY_Z + 23, 'out'], [w1, SR_BODY_Z + 26], [S.slam, SR_BODY_Z - 3, 'in'], [end, SR_BODY_Z - 2], [end + 0.12, SR_BODY_Z + 3], [S.long, SR_BODY_Z]]);
  P.pitch = KN(t, [[0, 0], [S.warn[0], -44, 'out'], [w1, -50], [S.slam, 11, 'in'], [end, 6], [end + 0.12, -4], [S.long, 0]]);
  P.x = KN(t, [[0, 0], [S.warn[0], -14], [w1, -18], [S.slam, 4, 'in'], [end, 12], [S.long, 0]]);
  const up = KN(t, [[0, 0], [S.warn[0], 1, 'out'], [w1, 1.08], [S.slam, 0, 'in']]);
  P.feet = SA_FEET.map((f, i): V3 => { const k = [1, 0.7, 0.1, 0][i >> 1] * up; return [f[0] - 8 * k + (t > S.slam ? KN(t, [[S.slam, 0], [end, 7], [S.long, 0]]) : 0), f[1] * (1 - 0.25 * k), 34 * k + 3 * k * Math.sin(t * 26 + i * 1.7)]; });
  P.knee = P.feet.map((f) => 10 + 0.12 * f[2]);
  P.abd = REST.map((d, i) => d + KN(t, [[0, 0], [S.warn[0], -34 + 5 * i], [w1, -38 + 5 * i], [S.slam, -10, 'in'], [end, 0], [S.long, 0]]));
  P.fan = KN(t, [[0, 0.8], [S.warn[0], 1.3], [S.slam, 1.4], [S.long, 0.8]]);
  P.eyes = 1 + 0.6 * P.glint;
  whips(P, KN(t, [[0, 0], [S.warn[0], 26], [w1, 30], [S.slam, -20, 'in'], [end, 10], [S.long, 0]]), KN(t, [[0, 0], [S.warn[0], 26], [w1, 26], [S.slam, 0], [S.long, 0]]));
  return P;
}

/** THE BACKWARD RUSH: gathered low, its tail cocked high over its back, the fan wide and shaking; the tail slaps down and under, and it is gone backward, its
 * shears streaming before it; it comes down skidding. (The game carries it.) */
function saRush(t: number): SaPose {
  const S = SR_RUSH, P = saFresh(), tr = shake(t, S.warn[0], S.warn[1], 3.4, 3);
  const COCKED = [-24, -34, -30, -22, -12, -2], UNDER = [30, 54, 70, 78, 74, 66];
  P.abd = KA(t, [[0, REST], [S.warn[0], COCKED, 'out'], [S.warn[1], COCKED], [S.flip, UNDER, 'in'], [S.go + 0.12, UNDER], [S.stop - 0.12, [14, 22, 26, 26, 24, 22]], [S.stop + 0.22, REST.map((d) => d - 6), 'out'], [S.long, REST]]).map((d, i) => d + tr * (i / 5));
  P.fan = KN(t, [[0, 0.8], [S.warn[0], 1.45], [S.flip, 1.5], [S.go + 0.1, 0.4], [S.stop, 1.3], [S.long, 0.8]]) + 0.05 * tr;
  P.z = KN(t, [[0, SR_BODY_Z], [S.warn[0], SR_BODY_Z - 5], [S.warn[1], SR_BODY_Z - 6], [S.flip, SR_BODY_Z + 6, 'in'], [S.go + 0.16, SR_BODY_Z + 19], [S.stop - 0.05, SR_BODY_Z + 3], [S.stop + 0.12, SR_BODY_Z - 5], [S.stop + 0.35, SR_BODY_Z + 1], [S.long, SR_BODY_Z]]);
  P.pitch = KN(t, [[0, 0], [S.warn[0], 11], [S.warn[1], 12], [S.flip, -12, 'in'], [S.go + 0.16, -22], [S.stop, -6], [S.stop + 0.14, 7], [S.long, 0]]);
  P.x = KN(t, [[0, 0], [S.warn[0], 7], [S.warn[1], 9], [S.go, 0, 'in']]);
  P.hands = mirrored(KV(t, [[0, HAND], [S.warn[0], [40, 26, 12], 'out'], [S.warn[1], [38, 25, 11]], [S.go, [84, 22, 14], 'in'], [S.stop - 0.1, [90, 16, 17]], [S.stop + 0.14, [66, 48, 9], 'in'], [S.long, HAND, 'out']]));
  const o = KN(t, [[0, 0.12], [S.warn[0], 0.05], [S.go, 0.5], [S.stop, 0.7], [S.stop + 0.3, 0.8], [S.long, 0.12]]);
  P.open = [o, o];
  const air = KN(t, [[0, 0], [S.flip, 0], [S.go + 0.06, 1, 'in'], [S.stop - 0.12, 1], [S.stop + 0.04, 0]]);
  P.feet = SA_FEET.map((f, i): V3 => [f[0] + 26 * air + 3 * air * Math.sin(t * 40 + i), f[1] * (1 - 0.3 * air), (P.z - 12) * air * (0.75 + 0.1 * (i >> 1))]);
  P.knee = P.feet.map(() => 10 - 3 * air);
  P.eyes = KN(t, [[0, 1], [S.warn[0], 1.6], [S.stop, 1.4], [S.long, 1]]);
  P.glint = KN(t, [[0, 0], [S.warn[0], 0.5], [S.flip, 0.5], [S.stop, 0.3], [S.long, 0]]);
  whips(P, KN(t, [[0, 0], [S.warn[1], 20], [S.go, -40, 'in'], [S.stop, -46], [S.stop + 0.3, 16], [S.long, 0]]), KN(t, [[0, 0], [S.go, -16], [S.stop, -16], [S.long, 0]]));
  return P;
}

/** THEIR ULTIMATE, ITS HALF: both shears shut and laid together, up over its head with all of its fore body; down as one, and leant on: the ground is held for the needle. */
function saStrip(t: number): SaPose {
  const S = SR_STRIP, P = saFresh(), w1 = S.warn[1] + 0.06, tr = shake(t, S.warn[0], S.warn[1], 1.8, 4);
  const h = KV(t, [[0, HAND], [S.warn[0], [40, 17, 50], 'out'], [w1, [36, 16, 54]], [S.slam - 0.066, [66, 14, 46], 'lin'], [S.slam, [90, 12, 5], 'lin'], [S.run[1], [97, 11, 4]], [S.run[1] + 0.4, [98, 11, 4]], [S.long, HAND, 'out']]);
  P.hands = [[h[0], h[1], h[2] + tr], [h[0], -h[1], h[2] + tr]];
  const o = KN(t, [[0, 0.12], [S.warn[0], 0], [S.run[1] + 0.4, 0], [S.long, 0.12]]);
  P.open = [o, o];
  P.way = ways(KV(t, [[0, AHEAD], [S.warn[0], [0.5, -0.02, 1], 'out'], [w1, [0.2, -0.02, 1]], [S.slam - 0.066, [1, -0.03, 0.6], 'lin'], [S.slam, [1, -0.04, -0.12], 'lin'], [S.run[1] + 0.4, [1, -0.04, -0.12]], [S.long, AHEAD]]));
  P.glint = KN(t, [[0, 0], [S.warn[0], 0.8], [w1, 1], [S.run[1], 1], [S.run[1] + 0.4, 0]]);
  P.z = KN(t, [[0, SR_BODY_Z], [S.warn[0], SR_BODY_Z + 25, 'out'], [w1, SR_BODY_Z + 28], [S.slam, SR_BODY_Z - 2, 'in'], [S.run[1], SR_BODY_Z - 1], [S.long, SR_BODY_Z]]);
  P.pitch = KN(t, [[0, 0], [S.warn[0], -48, 'out'], [w1, -54], [S.slam, 14, 'in'], [S.run[1], 11], [S.run[1] + 0.4, 10], [S.long, 0]]);
  P.x = KN(t, [[0, 0], [S.warn[0], -16], [w1, -20], [S.slam, 8, 'in'], [S.run[1], 14], [S.run[1] + 0.4, 14], [S.long, 0]]);
  const up = KN(t, [[0, 0], [S.warn[0], 1, 'out'], [w1, 1.08], [S.slam, 0, 'in']]), dig = KN(t, [[S.slam, 0], [S.run[1], 1], [S.run[1] + 0.4, 1], [S.long, 0]]);
  P.feet = SA_FEET.map((f, i): V3 => { const k = [1, 0.7, 0.1, 0][i >> 1] * up; return [f[0] - 8 * k + 5 * dig, f[1] * (1 - 0.25 * k), 36 * k]; });
  P.abd = REST.map((d, i) => d + KN(t, [[0, 0], [S.warn[0], -36 + 5 * i], [w1, -40 + 5 * i], [S.slam, -14, 'in'], [S.run[1] + 0.4, -6], [S.long, 0]]));
  P.fan = KN(t, [[0, 0.8], [S.warn[0], 1.3], [S.long, 0.8]]);
  P.eyes = 1 + 0.6 * P.glint;
  whips(P, KN(t, [[0, 0], [S.warn[0], 26], [w1, 30], [S.slam, -20, 'in'], [S.long, 0]]), KN(t, [[0, 0], [S.warn[0], 26], [w1, 26], [S.slam, 0], [S.long, 0]]));
  return P;
}
function saReel(t: number): SaPose {
  const R = SR_REEL, P = saFresh(), k = clamp((t - R.freeze) / (R.long - R.freeze)), a = Math.sin(Math.PI * Math.min(1, k * 1.25)) * (1 - 0.2 * k);
  P.x = -12 * a; P.z = SR_BODY_Z + 8 * a; P.pitch = -20 * a; P.roll = 11 * Math.sin(3 * Math.PI * k) * (1 - k);
  P.hands = [lerp3(S0.hands[0], [44, 50, 38], a), lerp3(S0.hands[1], [46, -52, 32], a)];
  P.way = [lerp3(AHEAD, [0.5, 0.5, 0.9], a), lerp3([1, 0.06, -0.16], [0.6, -0.7, 0.7], a)];
  P.open = [mixn(S0.open[0], 1, a), mixn(S0.open[1], 1, a)];
  P.abd = REST.map((d, i) => d - 14 * a + 6 * Math.sin(k * 12 + i) * (1 - k) * k);
  P.feet = SA_FEET.map((f, i): V3 => [f[0] - 4 * a, f[1], [14, 7, 0, 0][i >> 1] * a]);
  P.eyes = 1.7 - 0.7 * k;
  whips(P, 26 * a, 20 * a);
  return P;
}
/** ITS DEATH: flung up once, its shears out wide; down; and from its tail forward the colour runs out of it, over the floor, till it is an empty shell. */
function saDie(t: number): SaPose {
  const Dd = SR_DIE, P = saFresh(), up = Math.sin(Math.PI * clamp(t / 0.62)), sag = sm((t - 0.42) / 0.5), drop = sm((t - 0.38) / 0.34), last = sm((t - 1.9) / 0.9);
  P.z = SR_BODY_Z + 20 * up - 6.5 * sag; P.pitch = -38 * up + 5 * sag; P.roll = 9 * sag + 4 * last; P.x = -9 * up;
  P.hands = [lerp3(lerp3(S0.hands[0], [36, 54, 46], up), [60, 46, 4], drop), lerp3(lerp3(S0.hands[1], [34, -52, 48], up), [54, -48, 4], drop)];
  P.way = [lerp3(lerp3(AHEAD, [0.3, 0.6, 1], up), [1, 0.35, -0.05], drop), lerp3(lerp3([1, 0.06, -0.16], [0.2, -0.5, 1], up), [1, -0.5, -0.05], drop)];
  P.open = [clamp(0.2 + up + 0.75 * drop), clamp(0.2 + up + 0.45 * drop)];
  P.abd = REST.map((d, i) => d - 22 * up + (6 + 8 * i) * last); P.fan = 0.8 + 0.6 * up - 0.5 * last;
  P.feet = SA_FEET.map((f, i): V3 => { const k = [1, 0.6, 0.1, 0][i >> 1] * up; return [f[0] * (1 + 0.1 * sag), f[1] * (1 + 0.16 * sag - 0.2 * k), 26 * k]; });
  P.knee = SA_FEET.map((_, i) => 10 - 6.5 * sag - (i % 3) * 1.2 * last);
  whips(P, 20 * up + 10 * sag, 20 * up - 26 * sag);
  P.eyes = 1.7 * (1 - sm((t - 1.7) / 0.6)); P.alive = false;
  void Dd;
  return P;
}
// ================================================================ THEIR FIGHT, AS IT WAS DRAWN (docs/audit/2026-12-23/pair/fight_drawn.png) ================================================================
/** THE SNIP, the plain blow: one shears goes back, all of it with them, and they dart out and shut. `s`: 1 its left, -1 its right. The side they came from is bare after. */
export const SNIP = { long: 0.86, back: 0.24, go: 1 / 3, hit: 13 / 30, held: 0.62 } as const;
const saSnip = (s: 1 | -1) => (t: number): SaPose => {
  const S = SNIP, P = saFresh(), me = s > 0 ? 0 : 1, tr = shake(t, S.back, S.go, 1, 1), H0 = (v: V3): V3 => [v[0], s * v[1], v[2]];
  const h = KV(t, [[0, HAND], [S.back, [26, 58, 34], 'out'], [S.go, [22, 60, 36]], [S.hit - 0.05, [58, 44, 26], 'lin'], [S.hit, [92, 13, 13], 'lin'], [S.held, [92.6, 12, 12]], [S.long, HAND, 'out']]);
  const o = KV(t, [[0, HAND], [S.back, [64, 26, 12]], [S.hit, [26, 42, 20], 'in'], [S.held, [25, 42, 20]], [S.long, HAND]]);
  P.hands[me] = H0([h[0], h[1] + tr, h[2] + tr]); P.hands[1 - me] = [o[0], -s * o[1], o[2]];
  P.open[me] = KN(t, [[0, S0.open[me]], [S.back, 1.1, 'out'], [S.hit - 0.03, 1.15], [S.hit, 0, 'lin'], [S.held + 0.08, 0], [S.long, S0.open[me]]]);
  P.open[1 - me] = KN(t, [[0, S0.open[1 - me]], [S.hit, 0.16], [S.held, 0.16], [S.long, S0.open[1 - me]]]);
  const w = KV(t, [[0, AHEAD], [S.back, [0.62, 0.8, 0.3], 'out'], [S.go, [0.55, 0.85, 0.34]], [S.hit, [1, -0.1, -0.04], 'lin'], [S.held, [1, -0.1, -0.05]], [S.long, AHEAD]]);
  const way: [V3, V3] = [H0(AHEAD), H0(AHEAD)]; way[me] = H0(w); way[1 - me] = [0.92, -s * 0.34, 0.1]; P.way = way;
  P.x = KN(t, [[0, 0], [S.back, -15, 'out'], [S.go, -17], [S.hit, 25, 'in'], [S.held, 26], [S.long, 0]]);
  P.z = KN(t, [[0, SR_BODY_Z], [S.back, SR_BODY_Z + 5, 'out'], [S.hit, SR_BODY_Z - 1.4, 'in'], [S.long, SR_BODY_Z]]);
  P.pitch = KN(t, [[0, 0], [S.back, -13, 'out'], [S.go, -14], [S.hit, 7, 'in'], [S.held, 7], [S.long, 0]]);
  P.yaw = s * KN(t, [[0, 0], [S.back, 19, 'out'], [S.go, 21], [S.hit, -12, 'in'], [S.held, -12], [S.long, 0]]);
  P.roll = s * KN(t, [[0, 0], [S.back, 7, 'out'], [S.hit, -7, 'in'], [S.long, 0]]);
  steps(P, KN(t, [[0, 0], [S.back, -9], [S.go, -9], [S.hit, 20, 'in'], [S.held, 20], [S.long, 0]]), KN(t, [[0, 0], [0.1, 5], [S.back, 0], [S.go, 0], [S.hit - 0.05, 8], [S.hit, 0], [S.held, 0], [0.74, 5], [S.long, 0]]), KN(t, [[0, 1], [S.hit, 1.12], [S.long, 1]]));
  const c = KN(t, [[0, 0], [S.back, 14, 'out'], [S.hit, -9, 'in'], [S.held, -7], [S.long, 0]]); P.abd = REST.map((d, i) => d + c * (0.4 + i * 0.22));
  whips(P, KN(t, [[0, 0], [S.back, -14], [S.hit + 0.04, 34], [S.long, 0]]), KN(t, [[0, 0], [S.back, 10], [S.hit + 0.04, -16], [S.long, 0]]));
  P.eyes = 1 + 0.3 * KN(t, [[0, 0], [S.back, 1], [S.hit, 1], [S.long, 0]]);
  return P;
};
/** HE CUTS THE LINE: up on his last legs, one shears high and open; shut; and he comes down. */
export const LINE_CUT = { long: 1.3, up: 0.42, hit: 0.62, held: 0.8 } as const;
function saCut(t: number): SaPose {
  const S = LINE_CUT, P = saFresh(), k = KN(t, [[0, 0], [S.up, 1, 'out'], [S.hit, 1.06], [S.held, 1], [S.long - 0.12, 0, 'in']]);
  P.pitch = -33 * k; P.z = SR_BODY_Z + 14 * k; P.x = -9 * k + KN(t, [[0, 0], [S.up, 0], [S.hit, 5, 'in'], [S.held, 3], [S.long, 0]]); P.roll = 4 * k;
  P.hands = [lerp3(S0.hands[0], [50, 26, 24], clamp(k)), lerp3(S0.hands[1], [66, -9, 38], clamp(k))];
  P.way = [lerp3([1, -0.06, -0.16], [0.95, 0.35, 0.12], clamp(k)), lerp3([1, 0.06, -0.16], [0.92, 0, 0.56], clamp(k))];
  P.open = [KN(t, [[0, S0.open[0]], [S.up, 0.4], [S.long, S0.open[0]]]), KN(t, [[0, S0.open[1]], [S.up, 1.15, 'out'], [S.hit - 0.04, 1.2], [S.hit, 0, 'lin'], [S.held + 0.1, 0], [S.long, S0.open[1]]])];
  P.abd = REST.map((d) => d + 10 * k); P.feet = SA_FEET.map((f, i): V3 => (i < 4 ? [f[0] - 4 * k, f[1] * (1 - 0.35 * k), (i < 2 ? 34 : 17) * Math.max(0, k)] : f)); P.knee = SA_FEET.map((_, i) => 10 + (i < 4 ? 5 * k : 0));
  whips(P, -10 * k, 14 * k); P.eyes = 1 + 0.4 * clamp(k);
  return P;
}
/** THE NET, one end of it held out on its left (the heron has the other): braced and drawn taut; then it runs. The run goes round from `run` on, `span` long. */
export const NET = { taut: 0.7, span: 0.5 } as const;
const netRun = (t: number): number => ((Math.max(0, t - NET.taut) / NET.span) % 1);
function saNet(t: number): SaPose {
  const on = sm((t - NET.taut + 0.06) / 0.12), W = saWalk(netRun(t) * SR_WALK.period), F = saFresh(), P = on > 0.5 ? W : F, k = KN(t, [[0, 0], [0.26, 1, 'out'], [NET.taut, 1]]), tug = t < NET.taut ? 2.2 * Math.sin(t * 34) * k : 0;
  P.hands = [lerp3(S0.hands[0], [52, 40, 34], k), [58, -26, 20]]; P.hands[0] = add(P.hands[0], [0, tug, 0]); P.way = [lerp3([1, -0.06, -0.16], [0.45, 0.9, 0.08], k), [1, 0.25, 0]]; P.open = [0, 0.35];
  P.pitch += mixn(-6 * k, 8, on); P.x += mixn(-8 * k, 0, on); P.roll += -6 * k * (1 - on); P.z += on * 2; whips(P, mixn(0, -26, on), 4);
  return P;
}
/** TIED UP in their own sheet: thrown over on its side, its legs going; it fights out of it at the end. */
export const TIED = { long: 2.4, out: 2.05 } as const;
function saTied(t: number): SaPose {
  const P = saFresh(), k = KN(t, [[0, 0.2], [0.14, 1, 'out'], [TIED.out - 0.1, 1], [TIED.long, 0]]), a = t * 17, still = KN(t, [[0, 1], [1.1, 1], [1.3, 0.25], [1.5, 0.25], [1.65, 1.2], [TIED.long, 0.6]]);
  P.roll = 25 * k + 5 * Math.sin(a * 0.42) * k * still; P.pitch = KN(t, [[0, -20], [0.2, 5], [0.34, 0]]) + 3 * Math.sin(a * 0.31) * k * still; P.z = SR_BODY_Z - 3 * k + KN(t, [[0, 10], [0.18, 0, 'in']]); P.x = KN(t, [[0, 14], [0.22, -4, 'out'], [TIED.long, 0]]); P.yaw = 7 * Math.sin(a * 0.23) * k;
  P.feet = SA_FEET.map((f, i): V3 => (i % 2 ? f : [f[0] + 6 * Math.sin(a + i) * still * k, f[1] * (1 - 0.2 * k), (15 + 8 * Math.sin(a * 1.1 + i * 1.7) * still) * k]));
  P.hands = [[44 + 4 * Math.sin(a * 0.8) * still, 30, 30 + 6 * k], [52, -22 + 5 * Math.sin(a * 0.6) * still, 12]]; P.way = [[0.8, 0.2, 0.6], [1, 0.25, -0.05]]; P.open = [0.4 + 0.4 * Math.sin(a * 0.7), 0.3 + 0.3 * Math.sin(a * 0.9 + 1)];
  P.abd = REST.map((d, i) => d + 12 * Math.sin(a * 0.5 - i * 0.5) * (i / 5) * k * still); whips(P, 10 * Math.sin(a * 0.4), 8 * Math.sin(a * 0.6));
  return P;
}
/** A band of the sheet round it: about the line `mid`..., `r` across and up, `wide`, wound `turns` round from `from`; its folds. */
type Worn = NonNullable<SaFrame['worn']>;
const SHEET7 = { ramp: LINEN, gain: 1.25, lift: 0.12, least: 1, whole: 6, bold: 1.1 } as const;
const band = (b: Parameters<Worn>[0], m: number, name: string, at: (a: number, v: number) => V3, from: number, to: number, n = 26): void => {
  b.loft(name, m, Array.from({ length: n + 1 }, (_, i) => { const a = mixn(from, to, i / n); return [0, 0.34, 0.67, 1].map((v): V3 => at(a, v)); }), { open: true, dk: (i, j) => 0.09 * Math.sin(i * 1.3 + j * 2.2) + (hash(i, j, 4) - 0.5) * 0.06 });
};
const saBands = (t: number): Worn | undefined => (t > TIED.out ? undefined : (b, W): void => {
  const m = b.stuff(SHEET7), w = 1.6 * Math.sin(t * 9);
  const wind = (name: string, x0: number, lean: number, wide: number, r: number, from: number, to: number): void => band(b, m, name, (a, v) => { const f = 1 + 0.05 * Math.sin(a * 7 + v * 5); return W([x0 + lean * Math.cos(a) + wide * (v - 0.5) + w * v, Math.cos(a) * (r + 3) * f, Math.sin(a) * r * f - 1]); }, from, to);
  wind('net0', 12, 9, 19, 23, -0.4, 5.4); wind('net1', -12, -8, 15, 22.5, 1.2, 7.0);
  band(b, m, 'net2', (a, v) => W([34 + 13 * Math.cos(a) * 0.4 + 11 * (v - 0.5), Math.cos(a) * 33, 17 + Math.sin(a) * 12]), 0.4, 5.6);
});

/** HE CUTS THE GROUND: his shears set to it, braced; then he runs, and they go through it like cloth. The run goes round from `taut` on. */
export const RIP = { taut: 0.5, span: 0.5 } as const;
function saRip(t: number): SaPose {
  const u = (Math.max(0, t - RIP.taut) / RIP.span) % 1, on = sm((t - RIP.taut + 0.05) / 0.1), P = on > 0.5 ? saWalk(u * SR_WALK.period) : saFresh(), k = KN(t, [[0, 0], [0.2, -0.7, 'out'], [0.34, 1, 'in'], [RIP.taut, 1]]), up = Math.max(0, -k), d = Math.max(0, k);
  P.pitch += -16 * up + 13 * d; P.z += 9 * up - 1 * d; P.x += -12 * up + 5 * d;
  P.hands = [lerp3(S0.hands[0], [79, 10, 3], d), lerp3(S0.hands[1], [77, -14, 2], d)]; if (up) P.hands = [lerp3(S0.hands[0], [52, 18, 34], up), lerp3(S0.hands[1], [52, -18, 34], up)];
  P.way = [[1, -0.1, -0.12 - 0.3 * up], [1, 0.1, -0.12 - 0.3 * up]]; P.open = [0.3 + 0.5 * up, on > 0.5 ? 0.3 + 0.3 * Math.sin(u * Math.PI * 4) : 0.5 + 0.6 * up];
  P.abd = REST.map((v, i) => v - (14 + i * 4) * d + 10 * up); whips(P, -20 * d, 4); P.eyes = 1.3;
  return P;
}
/** THE NEEDLE IN HIS CLAWS, she fallen: held before him in both, too long for him. */
const NEEDLE_HANDS: [V3, V3] = [[58, 13, 20], [46, -17, 15]], NEEDLE_WAYS: [V3, V3] = [[0.92, -0.42, 0], [0.92, 0.42, 0]];
const withNeedle = (P: SaPose): SaPose => { P.hands = [add(NEEDLE_HANDS[0], [0, 0, 1.5 * Math.sin(P.eyes * 9)]), NEEDLE_HANDS[1]]; P.way = NEEDLE_WAYS; P.open = [0.1, 0.1]; return P; };
const saN = (f: (t: number) => SaPose) => (t: number): SaPose => { const P = withNeedle(f(t)); P.pitch -= 3; P.roll += 3; return P; };
/** A short thrust of it. */
export const JAB = { long: 1.0, back: 0.32, hit: 14 / 30 } as const;
function saJab(t: number): SaPose {
  const P = withNeedle(saFresh()), k = KN(t, [[0, 0], [JAB.back, -1, 'out'], [JAB.back + 0.06, -1], [JAB.hit, 1, 'in'], [0.66, 1], [JAB.long, 0]]);
  P.x = k < 0 ? 26 * k : 30 * k; P.pitch = k < 0 ? 15 * k : 6 * k; P.z = SR_BODY_Z + (k < 0 ? -5 * k : -1.5 * k); P.yaw = -8 * k; P.hands = P.hands.map((h): V3 => add(h, [k < 0 ? 22 * k : 16 * k, 0, k < 0 ? -7 * k : 0])) as [V3, V3];
  steps(P, k < 0 ? 12 * k : 22 * k, KN(t, [[0, 0], [0.1, 5], [JAB.back, 0], [JAB.hit - 0.05, 8], [JAB.hit, 0], [0.7, 0], [0.84, 5], [JAB.long, 0]])); P.abd = REST.map((d, i) => d - 9 * k * (0.4 + i * 0.2)); whips(P, 24 * k, -8 * k); P.eyes = 1.4;
  return P;
}
/** THE LANCE: levelled, his tail cocked; then all he has got, straight on. */
export const LANCE = { taut: 0.7, span: 0.4 } as const;
function saLance(t: number): SaPose {
  const u = (Math.max(0, t - LANCE.taut) / LANCE.span) % 1, on = sm((t - LANCE.taut + 0.06) / 0.12), P = withNeedle(on > 0.5 ? saWalk(u * SR_WALK.period) : saFresh()), k = KN(t, [[0, 0], [0.4, 1, 'out'], [LANCE.taut, 1]]) * (1 - on), tr = shake(t, 0.4, LANCE.taut, 1.3, 1);
  P.x += -20 * k; P.pitch += -12 * k + 7 * on; P.z += 5 * k + 1.5 * on; P.hands = P.hands.map((h): V3 => add(h, [-16 * k + 12 * on, 0, 5 * k + tr - 2 * on])) as [V3, V3]; P.abd = REST.map((d, i) => d - (12 + i * 5) * k - 10 * on); whips(P, -22 * on + 10 * k, 6); P.eyes = 1.5;
  return P;
}
/** It is stuck fast in the ground, and he hauls at it. */
export const STUCK = { loop: 0.8 } as const;
function saStuck(t: number): SaPose {
  const u = (t / STUCK.loop) % 1, P = withNeedle(saFresh()), h = KN(u, [[0, 0], [0.35, 1, 'in'], [0.6, 0.9], [1, 0]]);
  P.pitch = 13 - 6 * h; P.x = 10 - 17 * h; P.z = SR_BODY_Z + 2 + 4 * h; P.yaw = 6 * Math.sin(u * Math.PI * 2); P.hands = P.hands.map((q): V3 => add(q, [17 * h, 0, -5 - 4 * h])) as [V3, V3]; P.abd = REST.map((d, i) => d + 10 * h * (i / 5)); whips(P, -12 * h, 10 * h); steps(P, 5 - 8 * h, 0); P.eyes = 1.3;
  return P;
}
/** (the needle itself, from its eye to its point) */
const lanceOf = (P: SaPose): Worn => (b, W): void => {
  const m = b.stuff({ ramp: STEEL, gain: 1.7, lift: 0.08, bold: 1.5 }), th = b.stuff({ ramp: THREAD, takes: 0.4, bold: 2 }), a = lerp3(P.hands[0], P.hands[1], 0.5), dn = P.pitch > 9 ? -0.34 : -0.06, d = norm([1, -0.05, dn]), at = (k: number, z = 0): V3 => W(add(a, [d[0] * k, d[1] * k, d[2] * k + 5 + z]));
  b.loft('lance', m, along([[-44, 2.6], [-36, 3.2], [40, 2.6], [66, 1.7], [82, 0.3]].map(([k, r]) => ({ p: at(k), x: r, y: r })), [0, 0, 1], 5), { cap: [true, true] });
  b.loft('tail', th, along([at(-40), add(at(-54), [0, 0, -8]), add(at(-70), [0, 6, -20]), add(at(-92), [0, 2, -22])].map((p) => ({ p: [p[0], p[1], Math.max(1, p[2])] as V3, x: 1.1, y: 1.1 })), [0, 0, 1], 4), { cap: [true, true] });
};

/** HE THROWS HIS SHEARS after one who will not come: the right ones, far back and low, and out along the ground; the claw is empty after (`bare`). */
export const TOSS = { long: 1.06, go: 0.6 } as const;
function saToss(t: number): SaPose {
  const P = saSnip(-1)(t < TOSS.go ? (t / TOSS.go) * SNIP.hit : SNIP.hit + (t - TOSS.go) * 0.94), out = KN(t, [[0, 0], [TOSS.go - 0.02, 0], [TOSS.go, 1], [0.84, 1], [TOSS.long, 0]]);
  P.hands[1] = add(P.hands[1], [6 * out, 0, -4 * out]); P.open = [P.open[0], t < TOSS.go ? 0.42 : 0];
  if (t >= TOSS.go) P.bare = 1;
  P.eyes += 0.3 * out;
  return P;
}
/** Without them: the empty claw held in before him. */
const saB = (f: (t: number) => SaPose) => (t: number): SaPose => { const P = f(t); P.bare = 1; P.hands = [P.hands[0], add(P.hands[1], [-16, 9, -3])]; P.roll -= 3; return P; };
/** He digs the claw down over them, and has them again. */
export const TAKE = { long: 0.8, has: 0.4 } as const;
const saDigs = (s: 1 | -1, other: boolean) => (t: number): SaPose => {
  // (`s`: 1 its left claw, -1 its right; `other`: the other claw is empty too)
  const P = saFresh(), me = s > 0 ? 0 : 1, m = (v: V3): V3 => [v[0], -s * v[1], v[2]], k = KN(t, [[0, 0], [0.26, 1, 'out'], [TAKE.has, 1.05], [TAKE.long, 0]]);
  P.pitch = 13 * k; P.x = 8 * k; P.z = SR_BODY_Z - 2 * k; P.yaw = 7 * s * k; P.hands = [S0.hands[0], S0.hands[1]]; P.open = [S0.open[0], S0.open[1]];
  P.hands[1 - me] = other ? add(S0.hands[1 - me], [-16 + 14 * k, s * 9 * (1 - k), -3]) : lerp3(S0.hands[1 - me], m([56, 34, 24]), k); P.hands[me] = lerp3(add(S0.hands[me], [-16 * (1 - sm(t / 0.2)), 0, 0]), m([66, -14, 6]), clamp(k));
  const way: [V3, V3] = [AHEAD, AHEAD]; way[1 - me] = m(AHEAD); way[me] = m(lerp3([1, 0.06, -0.16], [0.9, 0.1, -0.42], clamp(k))); P.way = way;
  P.open[1 - me] = 0.2; P.open[me] = KN(t, [[0, 0.9], [TAKE.has, 0.9], [0.5, 0], [0.62, 0.8], [TAKE.long, S0.open[me]]]);
  if (t < TAKE.has) P.bare = other ? 2 : (me as 0 | 1); else if (other) P.bare = 1 - me;
  P.abd = REST.map((d) => d - 8 * k); whips(P, 12 * k, -8 * k);
  return P;
};
const saTake = saDigs(-1, false);
/** THE SECOND PAIR AFTER THE FIRST, below half of its life: the left ones, the right claw empty already; both are after. */
function saToss2(t: number): SaPose {
  const P = saSnip(1)(t < TOSS.go ? (t / TOSS.go) * SNIP.hit : SNIP.hit + (t - TOSS.go) * 0.94), out = KN(t, [[0, 0], [TOSS.go - 0.02, 0], [TOSS.go, 1], [0.84, 1], [TOSS.long, 0]]);
  P.hands = [add(P.hands[0], [6 * out, 0, -4 * out]), add(P.hands[1], [-12, 7, -3])]; P.open = [t < TOSS.go ? 0.42 : 0, 0];
  P.bare = t < TOSS.go ? 1 : 2; P.eyes += 0.3 * out;
  return P;
}
/** Both claws empty, held in before it; and the left one alone. */
const saBB = (f: (t: number) => SaPose) => (t: number): SaPose => { const P = f(t); P.bare = 2; P.hands = [add(P.hands[0], [-16, -9, -3]), add(P.hands[1], [-16, 9, -3])]; P.pitch += 3; return P; };
const saBL = (f: (t: number) => SaPose) => (t: number): SaPose => { const P = f(t); P.bare = 0; P.hands = [add(P.hands[0], [-16, -9, -3]), P.hands[1]]; P.roll += 3; return P; };

export const SA_MOVES: Record<string, Move & { pose: (t: number) => SaPose }> = {
  idle: { n: SR_STAND.frames, fps: SR_STAND.fps, loop: SR_STAND.period, pose: saStand },
  walk: { n: SR_WALK.frames, fps: SR_WALK.fps, loop: SR_WALK.period, pose: saWalk, carried: () => SR_PACE * STRIDE.sa * T3 },
  attack: { n: 31, fps: 30, pose: saSnap, fine: [[0.34, 0.6]] },
  die: { n: 97, fps: 30, pose: saDie, fine: [[0.3, 0.7]] },
  reel: { n: 17, fps: 30, pose: saReel },
  scour: { n: 79, fps: 30, pose: saScour, fine: [[0.84, 1.56]] },
  rush: { n: 58, fps: 30, pose: saRush, fine: [[0.5, 1.34]], carried: (t) => (t > SR_RUSH.go && t < SR_RUSH.stop ? -400 : 0) },
  strip: { n: 79, fps: 30, pose: saStrip, fine: [[0.84, 1.1]] },
  snipl: { n: 26, fps: 30, pose: saSnip(1), fine: [[0.3, 0.52]] },
  snipr: { n: 26, fps: 30, pose: saSnip(-1), fine: [[0.3, 0.52]] },
  cut: { n: 40, fps: 30, pose: saCut, fine: [[0.5, 0.68]] },
  net: { n: 29, fps: 24, pose: saNet, carried: (t) => (t > NET.taut ? 6 * T3 : 0), fine: [[0.6, 1.3]] },
  tied: { n: 37, fps: 15, pose: saTied, fine: [[0, 9]] },
  rip: { n: 31, fps: 30, pose: saRip, carried: (t) => (t > RIP.taut ? 5 * T3 : 0), fine: [[0.2, 0.5]] },
  nidle: { n: SR_STAND.frames, fps: SR_STAND.fps, loop: SR_STAND.period, pose: saN(saStand) },
  nwalk: { n: SR_WALK.frames, fps: SR_WALK.fps, loop: SR_WALK.period, pose: saN(saWalk), carried: () => SR_PACE * STRIDE.sa * T3 },
  jab: { n: 30, fps: 30, pose: saJab, fine: [[0.36, 0.52]] },
  lance: { n: 34, fps: 30, pose: saLance, carried: (t) => (t > LANCE.taut ? 7 * T3 : 0), fine: [[0.6, 0.76]] },
  nstuck: { n: 12, fps: 15, loop: STUCK.loop, pose: saStuck },
  toss: { n: 32, fps: 30, pose: saToss, fine: [[0.3, 0.72]] },
  bidle: { n: SR_STAND.frames, fps: SR_STAND.fps, loop: SR_STAND.period, pose: saB(saStand) },
  bwalk: { n: SR_WALK.frames, fps: SR_WALK.fps, loop: SR_WALK.period, pose: saB(saWalk), carried: () => SR_PACE * STRIDE.sa * T3 },
  btake: { n: 24, fps: 30, pose: saTake, fine: [[0.2, 0.5]] },
  toss2: { n: 32, fps: 30, pose: saToss2, fine: [[0.3, 0.72]] },
  cidle: { n: SR_STAND.frames, fps: SR_STAND.fps, loop: SR_STAND.period, pose: saBB(saStand) },
  cwalk: { n: SR_WALK.frames, fps: SR_WALK.fps, loop: SR_WALK.period, pose: saBB(saWalk), carried: () => SR_PACE * STRIDE.sa * T3 },
  ctake: { n: 24, fps: 30, pose: saDigs(-1, true), fine: [[0.2, 0.5]] },
  didle: { n: SR_STAND.frames, fps: SR_STAND.fps, loop: SR_STAND.period, pose: saBL(saStand) },
  dwalk: { n: SR_WALK.frames, fps: SR_WALK.fps, loop: SR_WALK.period, pose: saBL(saWalk), carried: () => SR_PACE * STRIDE.sa * T3 },
  dtake: { n: 24, fps: 30, pose: saDigs(1, false), fine: [[0.2, 0.5]] },
  spun: { n: 16, fps: 30, loop: 16 / 30, pose: () => saFresh() },
};
/** The lowest of its shears and its tail kept on the floor. */
function onFloor(P: SaPose, solid: (P: SaPose) => { p: V3; name: string }[]): SaPose {
  const Q2 = { ...P, hands: [P.hands[0], P.hands[1]] as [V3, V3], abd: P.abd.slice() };
  for (let pass = 0; pass < 4; pass++) {
    const pts = solid(Q2);
    let moved = false;
    for (const k of [0, 1]) {
      let low = 9;
      for (const q of pts) if (q.name.startsWith(`arm${k}`)) low = Math.min(low, q.p[2]);
      if (low < 0.3) { const h = Q2.hands[k]; Q2.hands[k] = [h[0], h[1], h[2] + 0.6 - low]; moved = true; }
    }
    // (its tail: the first ring that goes under is bent up, and the rest follow)
    for (let i = 0; i < 6; i++) {
      let low = 9;
      for (const q of pts) if (q.name === `ring${i}` || (i === 5 && q.name.startsWith('fan'))) low = Math.min(low, q.p[2]);
      if (low < 0.2) { Q2.abd[i] -= Math.min(14, 2 + 3.4 * (0.4 - low)); moved = true; break; }
    }
    if (!moved) break;
  }
  return Q2;
}
const saNamed = (P: SaPose): { p: V3; name: string }[] => {
  const b = scraperSolid({ P, cloth: [], pale: 0, pool: 0, chew: 0 }), names = b.partNames();
  return b.tris.flatMap((t) => t.p.map((p) => ({ p, name: names[t.g] })));
};

// ================================================================ THE QUILL ================================================================
/** Its body's middle: a tenth higher than it stood (its legs so much longer), its neck a sixth longer. */
const BZ = 62, NLEN = 6, TIP = HEAD_TO_TIP;
const longer = (n: V3[]): V3[] => n.map((p): V3 => [13 + (p[0] - 13) * 1.1, 0, 7 + (p[2] - 7) * 1.17]);
const NECK_REST: V3[] = longer([[13, 0, 7], [19, 0, 15], [17, 0, 23], [12, 0, 30], [14, 0, 38], [20, 0, 44]]);
const COIL: V3[] = longer([[13, 0, 7], [15, 0, 14], [7, 0, 20], [-2, 0, 26], [-3, 0, 34], [3, 0, 40]]);
const TALL: V3[] = longer([[13, 0, 7], [17, 0, 16], [18, 0, 26], [16, 0, 36], [16, 0, 46], [19, 0, 56]]);
const FWD: V3[] = longer([[13, 0, 7], [21, 0, 13], [30, 0, 17], [38, 0, 19], [46, 0, 20], [53, 0, 20]]);
const FLYN: V3[] = longer([[12, 0, 6], [17, 0, 11], [12, 0, 15], [7, 0, 18], [11, 0, 22], [18, 0, 23]]);
/** AS A HERON STANDS: on one leg, the other drawn up under it; a move sets it down as it begins and takes it up again as it ends. */
const FEET0: [V3, V3] = [[1, 5, 0], [-3, -8, 0]], TUCKED: V3 = [5, -6, 20];
function onOne(P: QaPose, k: number): QaPose { if (k <= 0) return P; return { ...P, feet: [lerp3(P.feet[0], FEET0[0], k), lerp3(P.feet[1], add(TUCKED, [0, 0, P.z - BZ]), k)], ankle: [mixn(P.ankle[0], 1, k), mixn(P.ankle[1], 2.6, k)], spread: Math.max(P.spread, 0.1 * k) }; }
/** (`from`, `to`: whether the move begins, and ends, standing so) */
const stood = (f: (t: number) => QaPose, long: number, from = true, to = true) => (t: number): QaPose => onOne(f(t), Math.max(from ? 1 - sm(t / 0.13) : 0, to ? sm((t - long + 0.26) / 0.24) : 0));
const mixN = (a: readonly V3[], b: readonly V3[], k: number): V3[] => a.map((p, i) => lerp3(p, b[i], k));
const qaFresh = (): QaPose => ({ ...Q.standPose(0), z: BZ, neck: NECK_REST.map((p): V3 => [p[0], p[1], p[2]]), feet: [FEET0[0], FEET0[1]], ankle: [1, 1], headYaw: 0, headPitch: 8, chips: [], flares: [], bend: 0, sweep: 0 });
/** Its neck laid out from its root toward `target` (over the floor), arched up by `bow`, its needle's point on it if it reaches. */
export function aim(P: QaPose, target: V3, bow = 3, most = 60): void {
  const O = { ...P, x: 0, y: 0, z: 0 } as QaPose, e = ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as V3[]).map((v) => Q.worldOf(O, v)), w = sub(target, Q.worldOf(P, NECK_REST[0]));
  const d = norm(e.map((v) => v[0] * w[0] + v[1] * w[1] + v[2] * w[2]) as unknown as V3), far = Math.hypot(w[0], w[1], w[2]), L = Math.max(12, Math.min(most, far - TIP));
  const flat = Math.hypot(d[0], d[1]) || 1, up: V3 = [(-d[2] * d[0]) / flat, (-d[2] * d[1]) / flat, flat];
  P.neck = Array.from({ length: NLEN }, (_, i): V3 => { const k = i / (NLEN - 1), b = bow * Math.sin(Math.PI * k); return [13 + d[0] * L * k + up[0] * b, d[1] * L * k + up[1] * b, 7 + d[2] * L * k + up[2] * b]; });
  P.headPitch = -Math.asin(clamp(d[2], -1, 1)) / D; P.headYaw = Math.atan2(d[1], d[0]) / D;
}
/** Its head kept still in the air: its neck bent so that its top stays at `at` (over the floor) whatever the body does. */
function headStill(P: QaPose, at: V3): void {
  const O = { ...P, x: 0, y: 0, z: 0 } as QaPose, e = ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as V3[]).map((v) => Q.worldOf(O, v)), w = sub(at, [P.x, P.y, P.z]);
  const own = e.map((v) => v[0] * w[0] + v[1] * w[1] + v[2] * w[2]) as unknown as V3, off = sub(own, P.neck[5]);
  P.neck = P.neck.map((p, i): V3 => add(p, [off[0] * (i / 5) ** 1.5, off[1] * (i / 5) ** 1.5, off[2] * (i / 5) ** 1.5]));
}
function qaStand(t: number): QaPose {
  const a = (Math.PI * 2 * t) / Q.QL_STAND.period, P = qaFresh(), u = (t / Q.QL_STAND.period) % 1;
  P.z = BZ + 1.1 * Math.sin(a); P.pitch = 1.2 * Math.sin(a);
  headStill(P, [NECK_REST[5][0], 0, BZ + NECK_REST[5][2]]);
  // (its head: still; turned at once, as a bird's; still)
  P.headYaw = KN(u, [[0, 18], [0.18, 18], [0.23, 34], [0.48, 34], [0.53, -28], [0.8, -28], [0.86, 18]]);
  P.headPitch = KN(u, [[0, 8], [0.18, 8], [0.23, 14], [0.48, 14], [0.53, 4], [0.86, 8]]);
  return onOne(P, 1);
}
function qaWalk(t: number): QaPose {
  const W = Q.QL_WALK, ph = (t / W.period) % 1, a = Math.PI * 2 * ph, P = qaFresh(), half = (Q.QL_PACE * STRIDE.ql * T3 * W.period) / 4;
  // IT WADES: one leg lifted, folded, held, and set down without a sound
  const foot = (k: number, u: number): V3 => { const r = FEET0[k]; if (u < 0.5) return [r[0] + half * (1 - 4 * u), r[1], 0]; const v = (u - 0.5) * 2; return [r[0] + half * (-1 + 2 * sm(clamp(v * 1.1))) - 6 * Math.sin(Math.PI * clamp(v * 1.3)), r[1], 25 * Math.sin(Math.PI * clamp(v)) ** 0.7]; };
  P.feet = [foot(0, ph), foot(1, (ph + 0.5) % 1)];
  P.ankle = [1 + 1.6 * clamp(P.feet[0][2] / 25), 1 + 1.6 * clamp(P.feet[1][2] / 25)];
  P.z = BZ - 2.4 + 1.8 * Math.cos(2 * a); P.roll = 2.4 * Math.sin(a); P.yaw = 2 * Math.sin(a); P.pitch = 1.4 * Math.sin(2 * a);
  // (its head stays where it is in the air while it goes under it, then is thrust on)
  const hp = (ph * 2) % 1, held = hp < 0.72 ? hp / 0.72 : 1 - (hp - 0.72) / 0.28, step = (Q.QL_PACE * T3 * W.period) / 2 * 0.8;
  headStill(P, [26 - step * 0.62 * sm(held) + 4, 0, BZ + NECK_REST[5][2] - 2]);
  P.headPitch = 9;
  return P;
}
/** THE NIB STAB: a stitch. Drawn back over its own feet, wings up behind it, the needle over its back; then all of it goes in, and is hauled out. */
function qaStab(t: number): QaPose {
  const S = Q.QL_STAB, P = qaFresh(), w1 = S.warn[1] + 0.03, tr = shake(t, S.warn[0], S.warn[1], 1.1, 1), out = S.held;
  P.x = KN(t, [[0, 0], [S.warn[0], -21, 'out'], [w1, -26], [S.hit, 26, 'in'], [out, 28], [out + 0.33, 6, 'out'], [S.long, 0]]);
  P.z = KN(t, [[0, BZ], [S.warn[0], BZ + 6], [w1, BZ + 10], [S.hit, BZ - 13, 'in'], [out, BZ - 14], [out + 0.33, BZ + 2, 'out'], [S.long, BZ]]);
  P.pitch = KN(t, [[0, 0], [S.warn[0], -32, 'out'], [w1, -38], [S.hit, 36, 'in'], [out, 38], [out + 0.33, -10, 'out'], [S.long, 0]]);
  P.spread = KN(t, [[0, 0], [S.warn[0], 0.75, 'out'], [w1, 0.85], [S.hit, 0.8, 'in'], [out, 0.7], [out + 0.33, 0.6], [S.long, 0]]);
  P.lift = KN(t, [[0, 0], [S.warn[0], 48], [w1, 58], [S.hit, 40, 'in'], [out, 52], [out + 0.2, -12, 'in'], [S.long, 0]]);
  P.bend = KN(t, [[0, 0], [S.warn[0], -10], [w1, 8], [S.hit, 34], [out, 12], [out + 0.2, 30], [S.long, 0]]);
  P.sweep = KN(t, [[0, 0], [w1, 12], [S.hit, -44, 'in'], [out, -36], [S.long, 0]]);
  P.glint = KN(t, [[0, 0], [S.warn[0], 0.8], [w1, 1], [S.hit, 1], [out, 0.6], [out + 0.1, 0]]);
  P.eye = 1 + 0.6 * P.glint;
  P.feet = [KV(t, [[0, FEET0[0]], [w1, [-4, 10, 0]], [S.long - 0.2, [0, 9, 0]], [S.long, FEET0[0]]]), KV(t, [[0, FEET0[1]], [S.warn[0], [-10, -10, 0]], [w1, [-10, -10, 0]], [S.hit - 0.06, [22, -10, 13]], [S.hit, [36, -10, 0], 'in'], [out, [36, -10, 0]], [S.long - 0.2, [10, -9, 9]], [S.long, FEET0[1]]])];
  P.ankle = [1.2, KN(t, [[0, 1], [S.warn[0], 1.5], [S.hit, 1.3], [S.long, 1]])];
  const c = mixN(NECK_REST, COIL, KN(t, [[0, 0], [S.warn[0], 1, 'out'], [out + 0.33, 0.8], [S.long, 0]]));
  P.neck = c.map((p): V3 => [p[0] + tr * 0.5, p[1], p[2] + tr]);
  P.headPitch = KN(t, [[0, 8], [S.warn[0], 26], [w1, 30], [out + 0.33, 0], [S.long, 8]]);
  const k = KN(t, [[0, 0], [w1, 0], [S.hit, 1, 'in'], [out, 1], [out + 0.33, 0, 'out']]);
  if (k > 0) { const G = { ...P }; aim(G, [Q.STAB_AT * T3, 0, 0.4], 3); P.neck = mixN(P.neck, G.neck, k); P.headPitch = mixn(P.headPitch, G.headPitch, k); }
  P.gape = KN(t, [[0, 0], [S.warn[0], 0.5], [w1, 0.7], [S.hit, 0], [S.long, 0]]);
  return P;
}
/** THE LINES of thread: reared tall, wings half open; then three great casts of its neck, each with the body turned against it. */
function qaLines(t: number): QaPose {
  const S = Q.QL_LINES, P = qaFresh(), w1 = S.warn[1] + 0.06, s0 = S.strokes[0][0], sN = S.strokes[2][1], tr = shake(t, S.warn[0], S.warn[1], 1.1, 2), E = [-62, 62, -62, 62];
  let g: number;
  if (t < s0) g = E[0] * sm((t - w1 + 0.1) / (s0 - w1 + 0.1)); else if (t > sN) g = KN(t, [[sN, E[3]], [sN + 0.12, E[3] + 6], [S.long - 0.2, 0]]);
  else { let i = 0; while (i < 2 && t > S.strokes[i][1]) i++; const [a, b] = S.strokes[i]; g = t < a ? E[i] + 5 * Math.sign(E[i]) * Math.sin(Math.PI * clamp((t - (i ? S.strokes[i - 1][1] : a)) / 0.1)) : mixn(E[i], E[i + 1], sm((t - a) / (b - a))); }
  P.z = KN(t, [[0, BZ], [S.warn[0], BZ + 9, 'out'], [w1, BZ + 10], [s0, BZ, 'in'], [sN, BZ], [S.long, BZ]]);
  P.pitch = KN(t, [[0, 0], [S.warn[0], -28, 'out'], [w1, -32], [s0, 16, 'in'], [sN, 16], [S.long, 0]]);
  const on = KN(t, [[0, 0], [w1, 0], [s0, 1], [sN, 1], [S.long - 0.3, 0]]);
  P.yaw = 0.36 * g * on; P.roll = -0.2 * g * on;
  P.spread = KN(t, [[0, 0], [S.warn[0], 0.8, 'out'], [w1, 0.9], [sN, 0.8], [S.long, 0]]);
  P.lift = KN(t, [[0, 0], [S.warn[0], 52], [w1, 62], [s0, 12, 'in'], [sN, 20], [S.long, 0]]) + 3 * tr;
  P.bend = KN(t, [[0, 0], [w1, 6], [s0, 34], [s0 + 0.2, 8], [S.long, 0]]);
  P.glint = KN(t, [[0, 0], [S.warn[0], 0.8], [w1, 1], [sN, 1], [sN + 0.25, 0]]);
  P.eye = 1 + 0.6 * P.glint; P.gape = KN(t, [[0, 0], [S.warn[0], 0.7], [s0, 0.1], [S.long, 0]]);
  const up = KN(t, [[0, 0], [S.warn[0], 1, 'out'], [w1, 1], [s0, 0.1], [sN, 0.1], [S.long, 0]]), base = mixN(mixN(NECK_REST, TALL, up), FWD, on);
  // (cast like a line: the root goes first, the head last)
  P.neck = base.map((p, i): V3 => { const lag = i / 5, a = g * (0.35 + 0.29 * lag) * D * 1.0, c = Math.cos(a), s = Math.sin(a), dx = p[0] - 13; return [13 + dx * c, dx * s, p[2] + tr * lag]; });
  P.headPitch = KN(t, [[0, 8], [S.warn[0], -14], [w1, -18], [s0, 36, 'in'], [sN, 36], [S.long, 8]]);
  P.headYaw = g * 0.8;
  P.feet = [[FEET0[0][0] + 5 * on, 12, 0], [FEET0[1][0] - 3 * on, -12, 0]];
  return P;
}
function qaFlyAt(u: number): QaPose {
  const a = Math.PI * 2 * u, P = qaFresh();
  P.z = Q.QL_FLY_Z - 7 * Math.cos(a - 0.5); P.pitch = 2 + 5 * Math.sin(a);
  // (the arm leads; the hand comes after it)
  P.spread = 0.9 + 0.1 * Math.cos(a); P.lift = 12 + 46 * Math.cos(a); P.bend = -34 * Math.cos(a - Math.PI * 0.5) * -1 - 6; P.sweep = 6 * Math.sin(a);
  P.neck = FLYN.map((p): V3 => [p[0], p[1], p[2]]); P.headPitch = 6;
  headStill(P, [18, 0, Q.QL_FLY_Z + FLYN[5][2]]);
  P.feet = [[-40, 5, P.z - 22], [-43, -5, P.z - 24]]; P.ankle = [0.2, 0.2];
  return P;
}
function qaTakeoff(t: number): QaPose {
  const S = Q.QL_TAKEOFF, F = qaFlyAt(0), P = qaFresh(), k = sm((t - S.spring) / (S.long - S.spring)), g = S.spring;
  P.z = KN(t, [[0, BZ], [S.crouch[1], BZ - 19, 'out'], [g, BZ - 20], [g + 0.18, BZ + 26, 'in'], [S.long, F.z, 'out']]);
  P.pitch = KN(t, [[0, 0], [S.crouch[1], 20], [g, 22], [g + 0.18, -24], [S.long, F.pitch]]);
  P.spread = KN(t, [[0, 0], [S.crouch[1], 0.95, 'out'], [g, 1], [S.long, F.spread]]);
  P.lift = KN(t, [[0, 0], [S.crouch[1], 66, 'out'], [g, 72], [g + 0.16, -46, 'in'], [g + 0.36, 52], [S.long, F.lift]]);
  P.bend = KN(t, [[0, 0], [g, -10], [g + 0.1, 42], [g + 0.2, 6], [g + 0.3, -34], [S.long, F.bend]]);
  P.sweep = KN(t, [[0, 0], [g, 10], [g + 0.16, 22], [S.long, F.sweep]]);
  P.neck = mixN(mixN(NECK_REST, COIL, sm(t / S.crouch[1])), F.neck, k); P.headPitch = mixn(8, F.headPitch, k);
  const an = mixn(1 + 2 * sm(t / S.crouch[1]), F.ankle[0], k), l = sm((t - g - 0.05) / 0.3);
  P.ankle = [an, an]; P.feet = [lerp3(FEET0[0], F.feet[0], l), lerp3(FEET0[1], F.feet[1], l)];
  return P;
}
function qaLand(t: number): QaPose {
  const S = Q.QL_LAND, F = qaFlyAt(0), P = qaFresh(), d = S.down;
  P.z = KN(t, [[0, F.z], [d, BZ - 2, 'in'], [d + 0.08, BZ - 13], [S.long, BZ, 'out']]);
  P.pitch = KN(t, [[0, F.pitch], [d - 0.1, -34], [d + 0.08, 14], [S.long, 0, 'out']]);
  P.spread = KN(t, [[0, F.spread], [d, 1], [d + 0.12, 0.85], [S.long, 0]]);
  P.lift = KN(t, [[0, F.lift], [0.16, -30], [0.3, 62], [d, 44], [d + 0.1, 62], [S.long, 0]]);
  P.bend = KN(t, [[0, F.bend], [0.1, 26], [0.3, -10], [d, 20], [d + 0.1, -6], [S.long, 0]]);
  P.sweep = KN(t, [[0, F.sweep], [0.3, 30], [d, 24], [S.long, 0]]);
  P.neck = mixN(F.neck, NECK_REST, sm((t - 0.2) / (S.long - 0.2))); P.headPitch = mixn(F.headPitch, 8, sm(t / S.long));
  const k = sm(t / d);
  P.feet = [lerp3(F.feet[0], FEET0[0], k), lerp3(F.feet[1], FEET0[1], k)];
  const an = KN(t, [[0, 0.2], [d, 1.1], [d + 0.08, 2.4], [S.long, 1]]);
  P.ankle = [an, an];
  return P;
}
/** How far before it the needle goes in as it sews, how far to each side, and how high: it stands on the Scraper's back (godot/scripts/pair_anew.gd PERCH). */
export const SEW = { ahead: 33, side: 8, up: -3 } as const;
/** SEWING ITS PLATES SHUT: a stitch a second: the needle driven down through the plate; and the thread pulled up with the whole neck, the wings thrown out to help. */
function qaWrite(t: number): QaPose {
  const u = (t / Q.QL_WRITE.period) % 1, P = qaFresh(), IN = 0.24, UP = 0.42, TOP = 0.74;
  P.z = KN(u, [[0, BZ + 2], [0.12, BZ + 5], [IN, BZ - 11, 'in'], [UP, BZ - 11], [TOP, BZ + 7, 'out'], [1, BZ + 2]]);
  P.pitch = KN(u, [[0, -8], [0.12, -16], [IN, 34, 'in'], [UP, 34], [TOP, -30, 'out'], [1, -8]]);
  P.x = KN(u, [[0, -3], [0.12, -6], [IN, 6, 'in'], [UP, 6], [TOP, -11, 'out'], [1, -3]]);
  P.spread = KN(u, [[0, 0.7], [IN, 0.55], [UP, 0.7], [TOP, 0.95], [1, 0.7]]);
  P.lift = KN(u, [[0, 34], [0.12, 46], [IN, 14, 'in'], [UP, 26], [UP + 0.12, 60], [TOP, -6, 'in'], [1, 34]]);
  P.bend = KN(u, [[0, 6], [IN, 28], [UP, 0], [TOP - 0.08, 32], [1, 6]]);
  P.glint = 0; P.eye = 1.5;
  const T = mixN(TALL, COIL, 0.35);
  P.neck = mixN(NECK_REST, T, KN(u, [[0, 0.7], [0.12, 1], [IN, 0], [UP, 0], [TOP, 1], [1, 0.7]]));
  P.headPitch = KN(u, [[0, 24], [0.12, 40], [UP, 40], [TOP, -26], [1, 24]]);
  const k = KN(u, [[0, 0], [0.12, 0], [IN, 1, 'in'], [UP, 1], [UP + 0.16, 0]]);
  if (k > 0) { const G = { ...P }; aim(G, [SEW.ahead, SEW.side, SEW.up], 9, 56); P.neck = mixN(P.neck, G.neck, k); P.headPitch = mixn(P.headPitch, G.headPitch, k); P.headYaw = G.headYaw * k; }
  P.ankle = [1.5, 1.5]; P.feet = [[4, 11, 0], [-6, -11, 0]];
  return P;
}
/** THEIR ULTIMATE, ITS HALF: gathered under its raised wings; and down the held ground, low, the needle running through it. (The game carries it.) */
function qaSwoop(t: number): QaPose {
  const S = Q.QL_SWOOP, P = qaFresh(), tr = shake(t, S.warn[0], S.warn[1], 1.4, 5), skim = t >= S.go && t <= S.stop, w = Math.sin((t - S.go) * 14);
  P.z = KN(t, [[0, BZ], [S.warn[0], BZ - 17, 'out'], [S.spring, BZ - 19], [S.go, BZ + 6, 'in'], [S.go + 0.12, 44], [S.stop, 44], [S.down, BZ - 6, 'out'], [S.long, BZ]]) + (skim ? 2 * w : 0);
  P.pitch = KN(t, [[0, 0], [S.warn[0], 14], [S.spring, 18], [S.go, 4], [S.go + 0.12, 18], [S.stop, 18], [S.down - 0.1, -32], [S.down, 8], [S.long, 0]]);
  P.spread = KN(t, [[0, 0], [S.warn[0], 0.95, 'out'], [S.stop, 1], [S.down, 1], [S.long, 0]]);
  P.lift = KN(t, [[0, 0], [S.warn[0] + 0.1, 72, 'out'], [S.spring, 76], [S.go, -34, 'in'], [S.go + 0.2, 20], [S.stop - 0.1, 14], [S.stop, 34], [S.down - 0.05, 62], [S.down + 0.1, 34], [S.long, 0]]) + (skim ? 9 * w : 0) + 3 * tr;
  P.bend = KN(t, [[0, 0], [S.spring, -8], [S.go - 0.04, 40], [S.go + 0.2, 4], [S.stop, 10], [S.down, 20], [S.long, 0]]) + (skim ? 12 * Math.sin((t - S.go) * 14 - 1.2) : 0);
  P.sweep = KN(t, [[0, 0], [S.spring, 12], [S.go + 0.1, -16], [S.stop, -12], [S.down, 26], [S.long, 0]]);
  P.glint = KN(t, [[0, 0], [S.warn[0], 0.8], [S.warn[1], 1], [S.stop, 1], [S.stop + 0.3, 0]]);
  P.eye = 1 + 0.6 * P.glint; P.gape = KN(t, [[0, 0], [S.warn[0], 0.6], [S.go, 0.1], [S.long, 0]]);
  P.neck = mixN(NECK_REST, COIL, sm(t / S.warn[0])).map((p, i): V3 => [p[0], p[1], p[2] + tr * (i / 5)]);
  P.headPitch = KN(t, [[0, 8], [S.warn[0], 16], [S.down, 14], [S.long, 8]]);
  const k = KN(t, [[0, 0], [S.spring, 0], [S.go + 0.08, 1, 'in'], [S.lift, 1], [S.stop, 0.25, 'out'], [S.stop + 0.2, 0, 'out']]);
  if (k > 0) { const G = { ...P }; aim(G, [P.x + 72, 10 * Math.sin((t - S.go) * 21), 0.6], 4); P.neck = mixN(P.neck, G.neck, k); P.headPitch = mixn(P.headPitch, G.headPitch, k); P.headYaw = G.headYaw * k; P.roll = -13 * k * Math.sin((t - S.go) * 21 - 0.7); P.yaw = 6 * k * Math.sin((t - S.go) * 21 - 1.2); }
  if (t > S.stop) P.neck = mixN(P.neck, NECK_REST, sm((t - S.stop) / (S.long - S.stop)));
  const off = sm((t - S.spring) / 0.15) * (1 - sm((t - S.stop) / (S.down - S.stop)));
  P.feet = [lerp3(FEET0[0], [-38, 5, 24], off), lerp3(FEET0[1], [-41, -5, 22], off)];
  const an = KN(t, [[0, 1], [S.warn[0], 2.6], [S.spring, 2.7], [S.go, 0.3], [S.stop, 0.3], [S.down, 2.2], [S.long, 1]]);
  P.ankle = [an, an];
  return P;
}
function qaReel(t: number): QaPose {
  const R = Q.QL_REEL, P = qaFresh(), k = clamp((t - R.freeze) / (R.long - R.freeze)), a = Math.sin(Math.PI * Math.min(1, k * 1.2)) * (1 - 0.2 * k);
  P.x = -12 * a; P.z = BZ + 5 * a; P.pitch = -22 * a; P.roll = 9 * Math.sin(3 * Math.PI * k) * (1 - k);
  P.spread = 0.8 * a; P.lift = 50 * a; P.bend = 24 * Math.sin(k * 9) * (1 - k); P.neck = mixN(NECK_REST, COIL, a); P.headPitch = 8 - 30 * a; P.gape = 0.9 * a; P.eye = 1.7 - 0.7 * k;
  P.feet = [FEET0[0], [FEET0[1][0] - 12 * a, FEET0[1][1], 5 * Math.sin(Math.PI * k)]];
  return P;
}
/** ITS DEATH: the needle thrown up at the sky, the wings flung open, no sound; one thread is pulled, and it is strips of linen on the wind. The needle falls, and stands. */
function qaDie(t: number): QaPose {
  const P = qaFresh(), up = sm(t / 0.3) * (1 - sm((t - 0.5) / 0.6)), wide = sm(t / 0.28), sink = sm((t - 0.5) / 1.5);
  P.z = BZ + 7 * up - 38 * sink; P.pitch = -26 * up + 10 * sink; P.spread = wide * (1 - 0.25 * sink); P.lift = KN(t, [[0, 0], [0.28, 58, 'out'], [0.6, 44], [1.6, 16]]); P.bend = KN(t, [[0, 0], [0.28, 18], [0.7, -4], [1.6, 26]]);
  P.neck = mixN(mixN(NECK_REST, TALL, up), COIL, 0.4 * sink); P.headPitch = 8 - 62 * up + 26 * sink; P.headYaw = 14 * sink; P.gape = up; P.ankle = [1 + 3.4 * sink, 1 + 3.4 * sink]; P.feet = [[8 * sink, 9 + 8 * sink, 0], [-3 + 5 * sink, -9 - 8 * sink, 0]];
  P.eye = 1.7 * (1 - sm((t - 1.3) / 0.5)); P.alive = false;
  return P;
}
/** THE NET, its other end: the sheet's corner in her beak, her head turned far round to it (it is on her right); braced; then she runs, wings half open. */
function qaNet(t: number): QaPose {
  const on = sm((t - NET.taut + 0.06) / 0.12), P = on > 0.5 ? qaWalk(netRun(t) * Q.QL_WALK.period) : qaFresh(), k = KN(t, [[0, 0], [0.26, 1, 'out'], [NET.taut, 1]]), a = netRun(t) * Math.PI * 2;
  P.neck = NECK_REST.map((p): V3 => [p[0], p[1], p[2]]);
  P.pitch = mixn(-8 * k, 16, on); P.z = BZ + mixn(-3 * k, -9 + 3 * Math.cos(2 * a), on); P.x = mixn(-7 * k, 0, on); P.roll = 6 * k * (1 - on);
  P.headYaw = -70 * k; P.headPitch = mixn(8, 15, k) + (t < NET.taut ? 2.5 * Math.sin(t * 34) * k : 0);
  P.spread = mixn(0.45 * k, 0.55, on); P.lift = mixn(16 * k, 26 + 24 * Math.cos(a), on); P.bend = mixn(6, 20 * Math.sin(a), on);
  if (on <= 0.5) { P.feet = [[7 * k, 9, 0], [-13 * k, -10, 0]]; P.ankle = [1.3, 1.3]; }
  return P;
}
function qaTied(t: number): QaPose {
  const P = qaFresh(), k = KN(t, [[0, 0.3], [0.16, 1, 'out'], [TIED.out - 0.05, 1], [TIED.long, 0]]), a = t * 15, still = KN(t, [[0, 1], [1.0, 1], [1.2, 0.2], [1.5, 0.2], [1.62, 1.2], [TIED.long, 0.5]]);
  P.z = mixn(BZ, 31, k) + KN(t, [[0, 12], [0.2, 0, 'in']]); P.pitch = 11 * k + 6 * Math.sin(a * 0.4) * still * k; P.roll = -9 * k + 6 * Math.sin(a * 0.53) * still * k; P.x = KN(t, [[0, 12], [0.22, 0, 'out']]);
  P.spread = 0.62 * k; P.lift = 4 * k + 16 * Math.sin(a) * still * k; P.bend = -8 * k; P.neck = mixN(NECK_REST, FWD, (0.55 + 0.3 * Math.sin(a * 0.37)) * k); P.headPitch = mixn(8, 2, k); P.headYaw = 30 * Math.sin(a * 0.45) * still * k; P.gape = 0.5 * k * Math.abs(Math.sin(a * 0.6));
  P.feet = [[mixn(1, 26, k), 10, 6 * k * Math.abs(Math.sin(a))], [mixn(-3, 20, k), -14, 6 * k * Math.abs(Math.cos(a))]]; P.ankle = [mixn(1, 2.4, k), mixn(1, 2.4, k)];
  return P;
}
/** THE HEM: she comes on sewing the ground: the needle in and out, a stitch every 0.4 s, her feet going under her. Up first, the needle high; then round and round. */
export const HEM = { taut: 0.45, span: 0.4, in: 0.14, ahead: 1.55 } as const;
function qaHem(t: number): QaPose {
  const on = t >= HEM.taut, u = on ? ((t - HEM.taut) / HEM.span) % 1 : 0, a = Math.PI * 2 * u, w = KN(t, [[0, 0], [HEM.taut - 0.1, 1, 'out'], [HEM.taut, 1]]), IN = HEM.in / HEM.span;
  const P = on ? qaWalk(((Math.floor((t - HEM.taut) / HEM.span) * 0.5 + u * 0.5) % 1) * Q.QL_WALK.period) : qaFresh(), k = on ? KN(u, [[0, 0], [IN, 1, 'in'], [IN + 0.16, 1], [0.86, 0, 'out'], [1, 0]]) : 0;
  P.pitch = on ? mixn(-14, 33, k) : -20 * w; P.z = BZ + (on ? mixn(5, -13, k) : 6 * w); P.x = on ? mixn(-5, 9, k) : -8 * w; P.roll = on ? 5 * Math.sin(a / 2) : 0; P.yaw = 0;
  P.spread = on ? mixn(0.62, 0.34, k) : 0.6 * w; P.lift = on ? mixn(40, 8, k) : 42 * w; P.bend = on ? mixn(-8, 26, k) : 0; P.glint = 0; P.eye = 1.4;
  P.neck = mixN(NECK_REST, COIL, on ? 0.75 * (1 - k) : 0.75 * w); P.headPitch = on ? mixn(34, 40, k) : mixn(8, 34, w); P.headYaw = 0;
  if (k > 0) { const G = { ...P }; aim(G, [HEM.ahead * T3, 0, -2], 4); P.neck = mixN(P.neck, G.neck, k); P.headPitch = mixn(P.headPitch, G.headPitch, k); P.headYaw = G.headYaw * k; }
  return P;
}
/** AND PULLS: she turns to what she sewed, takes up the slack hand over hand; and throws herself back with all of it. */
export const HAUL = { long: 1.5, slack: 0.55, hit: 0.7, held: 1.05 } as const;
function qaHaul(t: number): QaPose {
  const H = HAUL, P = qaFresh(), k = KN(t, [[0, 0], [0.22, 0.6, 'out'], [0.34, 0.35], [H.slack, 0.8]]), g = KN(t, [[0, 0], [H.slack, 0], [H.hit, 1, 'in'], [H.held, 1], [H.long, 0]]);
  P.pitch = mixn(16 * k, -34, g); P.x = mixn(12 * k, -24, g); P.z = BZ + mixn(-9 * k, -13, g); P.spread = mixn(0.3 * k, 0.95, g); P.lift = mixn(12 * k, 38, g) - KN(t, [[0, 0], [H.hit, 0], [H.hit + 0.12, 58, 'in'], [H.held, 40], [H.long, 0]]) * 0.7; P.bend = 24 * g; P.sweep = 14 * g;
  P.neck = mixN(mixN(NECK_REST, FWD, 0.5 * k), COIL, 0.55 * g); P.headPitch = mixn(8 + 22 * k, -6, g); P.gape = 0; P.eye = 1.5; P.roll = 3 * Math.sin(t * 40) * g * KN(t, [[0, 0], [H.hit, 1], [H.held, 0.2]]);
  P.feet = [[mixn(1, 21, Math.max(k, g)), 9, 0], [mixn(-3, -9, Math.max(k, g)), -9, 0]]; P.ankle = [1.2, 1.6];
  return P;
}
/** HER NEEDLE STUCK FAST in the ground: she tugs, wings going. */
function qaStuck(t: number): QaPose {
  const u = (t / STUCK.loop) % 1, P = qaStab(0.66), h = KN(u, [[0, 0], [0.4, 1, 'in'], [0.6, 0.8], [1, 0]]);
  P.glint = 0; P.x = 27 - 13 * h; P.z = BZ - 14 + 7 * h; P.pitch = 36 - 13 * h; P.lift = 30 + 34 * Math.sin(u * Math.PI * 4); P.bend = 20 * Math.cos(u * Math.PI * 4); P.roll = 7 * Math.sin(u * Math.PI * 2);
  aim(P, [Q.STAB_AT * T3, 0, -3], 3);
  return P;
}
/** THE SHEARS IN HER BEAK, he fallen: too heavy for her neck, her head low under them. */
const heavy = (P: QaPose): QaPose => { P.neck = P.neck.map((p, i): V3 => [p[0] + i * 1.8, p[1], p[2] - i * i * 0.62]); P.headPitch = 4; P.headYaw *= 0.4; P.pitch += 6; return P; };
/** A wide cut: hauled round to her left; swung all the way across; and they pull her on after them. */
export const SWING = { long: 1.35, back: 0.44, from: 0.5, to: 19 / 30 } as const;
function qaSwing(t: number): QaPose {
  const S = SWING, P = heavy(qaFresh()), g = KN(t, [[0, 0], [S.back, -1, 'out'], [S.from, -1.04], [0.6, 0.7, 'in'], [0.84, 1.1, 'out'], [S.long, 0]]), tr = shake(t, S.back, S.from, 1.2, 1);
  P.yaw = -58 * g; P.roll = 9 * g; P.headYaw = -34 * g; P.pitch = 6 + KN(t, [[0, 0], [S.back, -14], [S.from, -14], [S.to - 0.08, 15], [0.86, 12], [S.long, 0]]); P.z = BZ + KN(t, [[0, 0], [S.back, 5], [S.to - 0.1, -11, 'in'], [0.86, -9], [S.long, 0]]) + tr; P.x = KN(t, [[0, 0], [S.back, -10], [S.to, 14, 'in'], [0.9, 16], [S.long, 0]]);
  P.spread = KN(t, [[0, 0.1], [S.back, 0.85], [S.to, 0.95], [1, 0.8], [S.long, 0.1]]); P.lift = 26 + 30 * Math.sin(t * 9); P.bend = 18 * Math.cos(t * 9); P.sweep = -20 * g; P.eye = 1.6;
  P.feet = [[KN(t, [[0, 1], [S.back, -8], [S.to, 16], [S.long, 1]]), 11, 0], [KN(t, [[0, -3], [S.back, 10], [S.to, -12], [S.long, -3]]), -11, KN(t, [[0, 0], [0.5, 0], [0.62, 9], [S.to, 0]])]]; P.ankle = [1.3, 1.3];
  return P;
}
const shearsOf = (P: QaPose, open: number): Worn => (b): void => {
  const h = headOf(P), O = Q.worldOf(P, [0, 0, 0]), T = (v: V3): V3 => sub(Q.worldOf(P, v), O), c = Q.worldOf(P, add(h.c, [h.f[0] * 25, h.f[1] * 25, h.f[2] * 25])), f = T(h.f), l = T(h.l), u = T(h.u);
  const iron = b.stuff({ ramp: IRON, gain: 1.4, lift: -0.1, gloss: 0.97, shine: 2 }), edge = b.stuff({ ramp: STEEL, gain: 1.7, lift: 0.1 }), horn = b.stuff({ ramp: HORN, gain: 1.4, lift: 0.12, bold: 1.3 });
  for (const s of [1, -1]) {
    const a = s * open * D, d = add(add([0, 0, 0], [f[0] * Math.cos(a), f[1] * Math.cos(a), f[2] * Math.cos(a)]), [l[0] * Math.sin(a), l[1] * Math.sin(a), l[2] * Math.sin(a)]), n = norm(cross3(u, d)), at = (k: number, w: number, z = 0): V3 => [c[0] + d[0] * k + n[0] * w + u[0] * z, c[1] + d[1] * k + n[1] * w + u[1] * z, c[2] + d[2] * k + n[2] * w + u[2] * z];
    b.loft(`blade${s}`, iron, [[-5, 3.4, 1.8], [8, 6.4, 2.2], [30, 5.2, 1.7], [50, 0.5, 0.4]].map(([k, w, z]) => [at(k, -s * 1.4, z), at(k, s * w, 0), at(k, -s * 1.4, -z)]), { cap: [true, true] });
    b.loft(`edge${s}`, edge, [[0, 0], [50, 0]].map(([k]) => [at(k, -s * 2.4, 1), at(k, -s * 0.4, 1.4), at(k, -s * 0.4, -1.4), at(k, -s * 2.4, -1)]), { cap: [true, true] });
    b.loft(`bow${s}`, horn, along(Array.from({ length: 9 }, (_, i) => { const q = (i / 8) * Math.PI * 2; return { p: at(-15 - 9 * Math.cos(q) * 1.0, -s * 8 + 7 * Math.sin(q)), x: 2, y: 2 }; }), u, 4));
  }
};
const cross3 = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** BLIND under the wet sheet: she staggers, two steps this way and two that, her head swinging under it; the needle stands out. */
export const BLIND = { loop: 1.6 } as const;
function qaBlind(t: number): QaPose {
  const a = (Math.PI * 2 * t) / BLIND.loop, P = qaWalk((t / BLIND.loop) * Q.QL_WALK.period);
  P.neck = NECK_REST.map((p): V3 => [p[0], p[1], p[2]]); P.roll = 11 * Math.sin(a); P.yaw = 12 * Math.sin(a + 1); P.pitch = 5 + 5 * Math.sin(2 * a); P.headYaw = 40 * Math.sin(a + 0.6); P.headPitch = 10 + 12 * Math.sin(2 * a + 0.4);
  P.spread = 0; P.lift = 0; P.bend = 0;
  return P;
}
/** The sheet over her: hung from her head and her back, wet, in heavy folds, down to her knees. */
const shroud = (P: QaPose, t: number): Worn => (b, W): void => {
  const m = b.stuff(SHEET7), a0 = (Math.PI * 2 * t) / BLIND.loop, hd = Q.worldOf(P, P.neck[5]), bk = W([-16, 0, 15]), n = 34, R = 9, FLOOR = 24;
  // (a ridge from her head's top down her neck to her back; from it the cloth falls to every side)
  const rows = Array.from({ length: R + 1 }, (_, i): V3[] => { const v = i / R; return Array.from({ length: n }, (_, j): V3 => {
    const q = (j / n) * Math.PI * 2, c = Math.cos(q), s = Math.sin(q), to = 0.5 + 0.5 * c, top = lerp3(add(bk, [0, 0, 11]), add(hd, [2, 0, 12]), sm(to)), fold = 1 + 0.17 * v * Math.sin(q * 7 + 1) + 0.07 * v * Math.sin(q * 13 + a0);
    const out = 6 + 31 * v ** 0.58, sway = 5 * v * Math.sin(a0 - 1.1);
    return [top[0] + c * out * 0.8 * fold - (top[0] - 4) * 0.35 * v, top[1] * (1 - 0.4 * v) + s * (out * 0.94) * fold + sway, mixn(top[2], FLOOR + 5 * Math.sin(q * 5 + 0.7), v ** 1.15)];
  }); });
  b.loft('sheet', m, rows, { cap: [true, false], dk: (i, j) => 0.1 * Math.sin(j * 1.29 + 1) * (i / R) });
};
const qaBands = (t: number): Worn | undefined => (t > TIED.out ? undefined : (b, W): void => {
  const m = b.stuff({ ...SHEET7, lift: -0.04, gain: 1.6 }), w = 1.4 * Math.sin(t * 9);
  band(b, m, 'net0', (a, v) => W([-4 + Math.cos(a) * 30 + w * v, Math.sin(a) * 27, -14 + 22 * v + 8 * Math.cos(a)]), 0.3, 6.1);
  band(b, m, 'net1', (a, v) => W([9 + Math.cos(a) * 21, Math.sin(a) * 27 - w, 4 + 17 * v + 12 * Math.cos(a)]), 2.2, 8.0);
});

export const QA_MOVES: Record<string, Move & { pose: (t: number) => QaPose }> = {
  idle: { n: Q.QL_STAND.frames, fps: Q.QL_STAND.fps, loop: Q.QL_STAND.period, pose: qaStand },
  walk: { n: Q.QL_WALK.frames, fps: Q.QL_WALK.fps, loop: Q.QL_WALK.period, pose: qaWalk, carried: () => Q.QL_PACE * STRIDE.ql * T3 },
  attack: { n: 40, fps: 30, pose: stood(qaStab, Q.QL_STAB.long), fine: [[0.44, 0.68], [0.8, 0.96]] },
  die: { n: 103, fps: 30, pose: stood(qaDie, 9, true, false) },
  reel: { n: 16, fps: 30, pose: stood(qaReel, Q.QL_REEL.long) },
  lines: { n: 79, fps: 30, pose: stood(qaLines, Q.QL_LINES.long), fine: [[0.56, 1.6]] },
  takeoff: { n: 28, fps: 30, pose: stood(qaTakeoff, 9, true, false), fine: [[0.3, 0.9]] },
  fly: { n: Q.QL_FLY.frames, fps: Q.QL_FLY.fps, loop: Q.QL_FLY.period, pose: (t) => qaFlyAt((t / Q.QL_FLY.period) % 1), carried: () => Q.QL_FLY_PACE * T3 },
  land: { n: 25, fps: 30, pose: stood(qaLand, Q.QL_LAND.long, false, true), fine: [[0, 0.6]] },
  write: { n: Q.QL_WRITE.frames, fps: Q.QL_WRITE.fps, loop: Q.QL_WRITE.period, pose: qaWrite, fine: [[0.1, 0.27], [0.4, 0.62]] },
  swoop: { n: 79, fps: 30, pose: stood(qaSwoop, Q.QL_SWOOP.long), fine: [[0.5, 0.9]], carried: (t) => (t > Q.QL_SWOOP.go && t < Q.QL_SWOOP.stop ? 285 : 0) },
  net: { n: 29, fps: 24, pose: qaNet, carried: (t) => (t > NET.taut ? 6 * T3 : 0), fine: [[0.6, 1.3]] },
  tied: { n: 37, fps: 15, pose: qaTied, fine: [[0, 9]] },
  blind: { n: 20, fps: 12.5, loop: BLIND.loop, pose: qaBlind, carried: () => T3 },
  hem: { n: 38, fps: 30, pose: qaHem, carried: (t) => (t > HEM.taut ? 2.6 * T3 : 0), fine: [[0.4, 1.3]] },
  haul: { n: 45, fps: 30, pose: qaHaul, fine: [[0.5, 0.86]] },
  qstuck: { n: 12, fps: 15, loop: STUCK.loop, pose: qaStuck },
  sidle: { n: Q.QL_STAND.frames, fps: Q.QL_STAND.fps, loop: Q.QL_STAND.period, pose: (t) => heavy(qaStand(t)) },
  swalk: { n: Q.QL_WALK.frames, fps: Q.QL_WALK.fps, loop: Q.QL_WALK.period, pose: (t) => heavy(qaWalk(t)), carried: () => Q.QL_PACE * STRIDE.ql * T3 },
  swing: { n: 41, fps: 30, pose: qaSwing, fine: [[0.4, 0.9]] },
};

// ================================================================ THEIR PICTURES ================================================================
export type Who = 'sa' | 'ql';
export const MOVES_OF = { sa: SA_MOVES, ql: QA_MOVES } as const;
export const LISTS_OF = { sa: ['idle', 'walk', 'die', 'reel', 'snipl', 'snipr', 'cut', 'net', 'tied', 'rip', 'nidle', 'nwalk', 'jab', 'lance', 'nstuck', 'toss', 'bidle', 'bwalk', 'btake', 'toss2', 'cidle', 'cwalk', 'ctake', 'didle', 'dwalk', 'dtake', 'spun'], ql: ['idle', 'walk', 'attack', 'die', 'reel', 'takeoff', 'fly', 'land', 'write', 'net', 'tied', 'blind', 'hem', 'haul', 'qstuck', 'sidle', 'swalk', 'swing'] } as const;
/** The picture shown for the `i`th of a move: itself, or (nothing quick going on) the one before it. */
export function shownFor(m: Move, i: number): number {
  if (m.loop && !m.fine) return i;
  const t = i / m.fps;
  return m.fine?.some(([a, b]) => t >= a - 1e-6 && t <= b + 1e-6) || i === m.n - 1 ? i : i - (i % 2);
}
/** A move's pictures, each a whole figure: posed, kept on the floor, and what hangs from it stepped through the whole of the move. */
export function saFrames(m: Move & { pose: (t: number) => SaPose }, name: string, only?: readonly number[]): SaFrame[] {
  const ts = Array.from({ length: m.n }, (_, i) => i / m.fps), posed = new Map<number, SaPose>();
  const at = (t: number): SaPose => { const u = m.loop ? ((t % m.loop) + m.loop) % m.loop : Math.max(0, t), k = Math.round(u * 240); let p = posed.get(k); if (!p) posed.set(k, (p = m.pose(k / 240))); return p; };
  const from = m.loop ? -Math.ceil(3 / m.loop) * m.loop : -1.5, dying = name === 'die';
  const cloth = hangs(STRIPS.map((s, i) => ({ seg: s.seg, n: s.n, way: [-0.8, i % 2 ? -0.6 : 0.6, 0.1] as V3, heavy: 1.7, root: (t: number): V3 => rootOf(at(t), i) })), ts, from,
    (t) => [-(m.carried?.(m.loop ? t : Math.max(0, t)) ?? 0) + 9 * Math.sin(t * 2.6), 7 * Math.sin(t * 2.1), 0], (t, p) => saKeep(at(t), p));
  if (name === 'spun') return (only ?? ts.map((_, i) => i)).map((i) => ({ P: at(0), cloth: [], pale: 0, pool: 0, chew: 0, loose: (Math.PI * 2 * i) / m.n }));
  return (only ?? ts.map((_, i) => i)).map((i) => ({ P: onFloor(at(ts[i]), saNamed), cloth: cloth[i], worn: name === 'tied' ? saBands(ts[i]) : ['nidle', 'nwalk', 'jab', 'lance', 'nstuck'].includes(name) ? lanceOf(at(ts[i])) : undefined, pale: dying ? sm((ts[i] - 0.62) / 1.9) : 0, pool: dying ? sm((ts[i] - 0.8) / 2.1) : 0, chew: m.loop ? (ts[i] / m.loop) * 2 : ts[i] * 2 }));
}
/** Cloth kept out of its trunk, its tail and the floor. */
function saKeep(P: SaPose, p: V3): V3 {
  const o = worldOf(P, [0, 0, 0]), e = ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as V3[]).map((v) => sub(worldOf(P, v), o)), w = sub(p, o), q = e.map((v) => v[0] * w[0] + v[1] * w[1] + v[2] * w[2]);
  let out: V3 = p;
  const push = (c: V3, ry: number, rz: number): void => { const y = q[1] - c[1], z = q[2] - c[2], k = Math.hypot(y / ry, z / rz); if (k < 1 && k > 1e-3) { const ny = c[1] + y / k, nz = c[2] + z / k; out = add(o, add(add([e[0][0] * q[0], e[0][1] * q[0], e[0][2] * q[0]], [e[1][0] * ny, e[1][1] * ny, e[1][2] * ny]), [e[2][0] * nz, e[2][1] * nz, e[2][2] * nz])); } };
  if (q[0] > -28 && q[0] < 32) push([0, 0, 0], q[0] > 18 ? 15 : 20.6, q[0] > 18 ? 15 : 19.6);
  else if (q[0] <= -28) { const { pts } = tailOf(P); for (let i = 0; i < 6; i++) if (Math.abs(q[0] - (pts[i][0] + pts[i + 1][0]) / 2) < 6) { push([0, 0, (pts[i][2] + pts[i + 1][2]) / 2], 18.4 - i * 1.6, 15 - i * 1.2); break; } }
  return [out[0], out[1], Math.max(0.9, out[2])];
}
export function qaFrames(m: Move & { pose: (t: number) => QaPose }, name: string, only?: readonly number[]): QaFrame[] {
  const ts = Array.from({ length: m.n }, (_, i) => i / m.fps), posed = new Map<number, QaPose>();
  const at = (t: number): QaPose => { const u = m.loop ? ((t % m.loop) + m.loop) % m.loop : Math.max(0, t), k = Math.round(u * 240); let p = posed.get(k); if (!p) posed.set(k, (p = m.pose(k / 240))); return p; };
  const from = m.loop ? -Math.ceil(3 / m.loop) * m.loop : -1.5, dying = name === 'die';
  const hung = hangs(QA_HANGS.map((h) => ({ seg: h.seg, n: h.n, stiff: h.stiff, heavy: h.heavy, way: [-0.7, 0, -0.5] as V3, root: (t: number): V3 => h.root(at(t)), end: h.end ? (t: number): V3 => h.end!(at(t)) : undefined })), ts, from,
    (t) => [-(m.carried?.(m.loop ? t : Math.max(0, t)) ?? 0) + 14 * Math.sin(t * 2.1), 9 * Math.sin(t * 4.2), 0], (_t, p) => [p[0], p[1], Math.max(0.8, p[2])]);
  return (only ?? ts.map((_, i) => i)).map((i) => ({ P: at(ts[i]), hung: hung[i], worn: name === 'tied' ? qaBands(ts[i]) : name === 'blind' ? shroud(at(ts[i]), ts[i]) : name === 'sidle' || name === 'swalk' ? shearsOf(at(ts[i]), 12) : name === 'swing' ? shearsOf(at(ts[i]), KN(ts[i], [[0, 12], [SWING.back, 34], [SWING.from, 34], [SWING.to, 4], [SWING.long, 12]])) : undefined, undone: dying ? clamp((ts[i] - 0.42) / 2, 0, 1.6) : 0, since: Math.max(0, ts[i] - 0.42) }));
}
const kept = new Map<string, (SaFrame | QaFrame)[]>();
export function framesOf(who: Who, mv: string): (SaFrame | QaFrame)[] {
  const k = `${who}${mv}`;
  let f = kept.get(k);
  if (!f) kept.set(k, (f = who === 'sa' ? saFrames(SA_MOVES[mv], mv) : qaFrames(QA_MOVES[mv], mv)));
  return f;
}
/** One picture: `i` of the move, seen from `view`. */
export function pairPainted(who: Who, mv: string, i: number, view: PaintView): Painted7 {
  const f = framesOf(who, mv)[i];
  // (standing, its light is taken from its first picture: no plate's tone jumps as it breathes)
  const still = mv === 'idle' && i ? framesOf(who, mv)[0] : null;
  return who === 'sa' ? paintSa(f as SaFrame, view, still as SaFrame) : paintQa(f as QaFrame, view, null);
}
void hash; void quillSolid;
