// THE CROWD ARMS HIM (1 January 2027, his pick: “Mix up your attacks and the crowd goes wild and throws him an arena weapon: a net, a trident or a spiked chain. He catches it, and your next hold is that weapon”).
//   THE CATCH      he does not look. The trident and the net: the left hand up beside his head, and with the swing they came with over his shoulder and on his back. The chain: he only holds his right arm out, and it
//                  winds itself round it.
//   THE HOLD       (Showstopper.) One short movement puts his sword into the loop at his left hip (gladiator_hip.ts), and the same hand goes on to what the crowd gave him; on the way out it draws the sword again.
//     NET          off his shoulder, once round over his head, and cast: it opens as it flies.
//     TRIDENT      drawn off his back as one draws a sword from there, the points round over his head; a javelin thrower's long draw with the left foot out, and flat from the heel.
//     CHAIN        shaken off the arm, drawn round behind him, one lash half round ahead of him; then both hands on it and back with all his weight.
//                  each leaves his hand, or is dead ahead, at picture 18 of 35, 38 and 42
// With sword and shield and with two swords alike: the same body, and the left hand keeps what it has. No turn on his heel, no leap, nothing struck into the ground.
import { REST, at, k, mv, poseAt } from './gladiator_keys';
import type { GBones, Key, Move, P } from './gladiator_keys';
import { GF_RUN, GF_STRIDE } from './gladiator_gait';
import { GF_RUN_TWO } from './gladiator_life';
import { TAPS } from './gladiator_chain';
import { chainWorn, netWorn, tridentWorn } from './gladiator_arena';
import type { Thing } from './gladiator_arena';
import { hipSword } from './gladiator_hip';
import type { GfArms, GfPosed } from './gladiator_bones';
import { at3, clamp, sq, step } from './gladiator_paint';
import { about, add, cross, dot, heading, len, lerp3, mul, norm, sub } from '../skeleton';
import type { V3 } from '../skeleton';

export const WORN: Record<string, (p: GfPosed) => Thing> = { trident: (p) => tridentWorn(p), net: (p) => netWorn(p), chain: (p) => chainWorn(p) };
export const ARENA = ['net', 'trident', 'chain'] as const;
export type ArenaName = (typeof ARENA)[number];
/** So many lengths is a tile (a metre of the texts). */
export const TILE = 39.19;

// --- NUMBERS THAT GO FROM KEY TO KEY, smoothly and never past one
type Row = readonly [f: number, ...v: number[]];
function track(rows: readonly Row[]): (f: number) => number[] {
  const n = rows.length, C = rows[0].length - 1, T = rows.map((r) => r[0]), Y = Array.from({ length: C }, (_, c) => rows.map((r) => r[c + 1] as number));
  const M = Y.map((y) => { const d = T.slice(1).map((t, i) => (y[i + 1] - y[i]) / (t - T[i])); return y.map((_, i) => (i === 0 || i === n - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]))); });
  return (f) => { if (f <= T[0]) return Y.map((y) => y[0]); if (f >= T[n - 1]) return Y.map((y) => y[n - 1]); let i = 0; while (f >= T[i + 1]) i++; const h = T[i + 1] - T[i], u = (f - T[i]) / h, u2 = u * u, u3 = u2 * u; return Y.map((y, c) => (2 * u3 - 3 * u2 + 1) * y[i] + (u3 - 2 * u2 + u) * h * M[c][i] + (-2 * u3 + 3 * u2) * y[i + 1] + (u3 - u2) * h * M[c][i + 1]); };
}
const slerp = (a: V3, b: V3, u: number): V3 => { const ax = cross(a, b), l = len(ax); if (l < 1e-4) return u < 0.5 ? a : b; const g = (Math.atan2(l, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) * 180) / Math.PI; return about(a, mul(ax, 1 / l), g * u); };

/** What a move has besides his bones: what `has` says of the crowd's weapon in picture `f`; and his sword in the loop at his hip from picture `belt[0]` to `belt[1]`. `grip`: the way what he holds lies through his right fist. */
interface Has { arena: readonly Thing[]; grip?: V3; open?: 'L' | 'R' | 'LR' }
const armed = (belt: readonly [number, number] | null, has: (p: GfPosed, f: number, at_: (f: number) => GfPosed) => Has) => (p: GfPosed, f: number, m: Move): GfPosed => {
  const bare: Move = { ...m, also: undefined }, bones = (g: number): GfPosed => poseBare(bare, m, g), h = has(p, f, bones), hangs = belt !== null && f > belt[0] && f < belt[1];
  // (it comes after his hip as he goes, and hangs still as his hand comes to it)
  const drag = hangs ? mul(sub(p.s.pelvis, bones(Math.max(0, f - 2)).s.pelvis), 0.5 * clamp((f - belt[0]) / 3) * clamp((belt[1] - f) / 3)) : ([0, 0, 0] as V3);
  return { ...p, arena: h.arena, ...(h.open ? { open: h.open } : {}), ...(hangs ? { swords: p.swords.filter((w) => w.hand !== 'R'), hip: hipSword(p.s, drag) } : {}), ...(hangs && h.grip ? { s: { ...p.s, point: h.grip } } : {}) };
};

const BARE = new WeakMap<Move, Move>();
/** (his bones alone at another picture of the same move) */
function poseBare(made: Move, m: Move, f: number): GfPosed { let b = BARE.get(m); if (!b) BARE.set(m, (b = made)); return poseAt(b, f); }

// --- THE CATCH
/** Where the left hand snatches it, high beside and behind his head; his face stays with the crowd before him. */
const SNATCH: P = { px: 1, py: 1, pz: -3, yaw: 20, pitch: -5, roll: -2, twist: 16, bend: -14, side: -10, faceTurn: -22, faceUp: 14, lhx: -3, lhy: 9, lhz: 18.4, le: 40, sAz: 150, sEl: 20, lAz: 150, lEl: 40, rhx: 8, rhy: -14, rhz: -14, re: 0, wAz: -30, wEl: -14, lfx: -4, lfy: 9, lft: 40, rfx: 6, rfy: -9, rft: -16, lk: 32, rk: -18 };
const CATCH_L: Key[] = [
  k(0, {}),
  k(4, { px: -0.5, pz: -6.4, yaw: 8, twist: -8, bend: -4, faceTurn: -12, faceUp: 8, lhx: 3, lhy: 17, lhz: -3, le: 10, sAz: 84, sEl: 16, lAz: 100, lEl: 10, rhx: 9, rhy: -12, rhz: -18, wAz: -18, wEl: -18 }, true),
  k(8, SNATCH, true),
  // (it pulls him up and round; he lets it)
  k(10, { ...SNATCH, px: -0.6, pz: -2.2, twist: 22, bend: -16, lhx: -7, lhy: 7, lhz: 17, sAz: 168, lAz: 170, faceTurn: -26, faceUp: 17 }, true),
  k(14, { px: -1, py: 0, pz: -4.4, yaw: 16, pitch: -5, roll: 1, twist: 12, bend: -10, side: -5, faceTurn: -24, faceUp: 15, lhx: -7.4, lhy: 1.4, lhz: 11, le: 96, sAz: 160, sEl: 30, lAz: 190, lEl: 50, rhx: 8, rhy: -14, rhz: -15, wAz: -28, wEl: -14, lfx: -4.5, lfy: 9.5, lft: 38, rfx: 5, rfy: -9, rft: -16 }, true),
  k(19, { px: 1, pz: -3.6, yaw: 14, twist: -12, bend: -11, faceTurn: -14, faceUp: 12, lhx: 2, lhy: 15, lhz: -2, le: 20, sAz: 84, sEl: 16, lAz: 110, lEl: 16, rhx: 8.4, rhy: -12, rhz: -18, wAz: -18, wEl: -18 }, true),
  k(25, {}),
];
const CATCH_R: Key[] = [
  k(0, {}),
  k(4, { px: 0, pz: -6, yaw: 10, twist: -20, bend: -5, faceTurn: 12, faceUp: 8, rhx: 5, rhy: -16, rhz: -9, re: 6, wAz: -50, wEl: 4, lhx: 4, lhy: 13, lhz: -17 }, true),
  k(8, { px: 0, py: -2.6, pz: -3.4, yaw: 8, pitch: -5, roll: 4, twist: -34, bend: -12, side: 2, faceTurn: 24, faceUp: 13, rhx: -1, rhy: -20, rhz: 3, re: 10, wAz: -92, wEl: 26, lhx: 4, lhy: 13, lhz: -15, lfx: -5, lfy: 9.5, lft: 38, rfx: 5, rfy: -10, rft: -20, lk: 32, rk: -20 }, true),
  // (it strikes, and the arm gives, and gives again as it winds on)
  k(11, { px: 0, py: -3, pz: -5.4, yaw: 8, pitch: -4, roll: 5, twist: -30, bend: -9, side: 6, faceTurn: 27, faceUp: 14, rhx: 1, rhy: -18.6, rhz: -4, re: 6, wAz: -78, wEl: 10, lhx: 4, lhy: 13, lhz: -15, lfx: -5, lfy: 9.5, lft: 38, rfx: 5, rfy: -10, rft: -20, lk: 32, rk: -20 }, true),
  k(16, { px: 0.4, py: -2, pz: -3.8, yaw: 10, pitch: -5, roll: 3, twist: -22, bend: -13, side: -2, faceTurn: 20, faceUp: 14, rhx: 6, rhy: -15, rhz: -2, re: 20, wAz: -48, wEl: 34, lhx: 3.4, lhy: 14, lhz: -16, lfx: -4.6, lfy: 9.5, lft: 38, rfx: 5, rfy: -9.4, rft: -18, lk: 32, rk: -18 }, true),
  k(25, {}),
];
/** It comes: from outside the picture behind his left shoulder, in a high bow, turning over, till it is in his hand at `t`. */
const comes = (p: GfPosed, f: number, t: number, to: V3, from: V3): V3 => { const u = (t - f) / 14; return [to[0] + from[0] * u, to[1] + from[1] * u, to[2] + 190 * u * (1.35 - u)]; void p; };
const HIT_C = 8;
const catchTrident = armed(null, (p, f, at_) => {
  const w = tridentWorn(p), h = p.s.handL, in_ = (g: number): V3 => norm([-0.28 - 0.1 * g, 0.3, -0.9]);
  if (f < HIT_C) { const c = comes(p, f, HIT_C, at_(HIT_C).s.handL, [-150, 210, 0]), way = about(in_(0), norm([0.72, -0.5, 0.1]), (HIT_C - f) * 52); return { arena: [{ what: 'trident', at: c, way, flat: sq([-0.7, 0.7, 0.2], way) }], open: f < HIT_C - 0.5 ? 'L' : undefined }; }
  // (in his hand: its swing goes on behind his head, and there it lies)
  const u = step(HIT_C + 1.5, 14, f), way = slerp(in_(0), w.way, u), hold = at3(h, way, 0);
  return { arena: [{ what: 'trident', at: lerp3(hold, w.at, step(HIT_C + 2.5, 14.5, f)), way, flat: norm(lerp3(sq([-0.7, 0.7, 0.2], way), sq(w.flat, way), u)), lit: f > 14 }] };
});
/** The net gathered in a hand: a tail of it, `long`, as wide as `wide` at its rim, along `way`. */
export const gathered = (hand: V3, way: V3, long: number, wide: number, spin: number, flap = 0): Thing & { what: 'net' } => {
  const x = sq([0.2, 0.3, 1], way), y = cross(way, x);
  return { what: 'net', cords: 9, thick: 0.6, of: (r, a) => { const g = a + spin - 0.9 * (1 - r), b = wide * Math.pow(r, 1.25) * (1 + 0.13 * Math.sin(a * 3 + spin * 2)), c = at3(hand, way, long * (0.06 + 0.94 * Math.pow(r, 0.85)) * (1 + 0.07 * Math.sin(a * 5 + 1)), x, Math.cos(g) * b, y, Math.sin(g) * b), q: V3 = [c[0], c[1], c[2] - flap * r * r]; return q[2] < 1 ? [q[0], q[1], 1] : q; } };
};
const catchNet = armed(null, (p, f, at_) => {
  const h = p.s.handL, cl = p.s.upper[1];
  if (f < HIT_C) { const c = comes(p, f, HIT_C, at_(HIT_C).s.handL, [-150, 210, 0]), way = about(norm([-0.5, 0.75, 0.3]), norm([0.72, -0.5, 0.1]), (HIT_C - f) * 40); return { arena: [gathered(at3(c, way, -10), way, 30, 11, f * 0.6)], open: f < HIT_C - 0.5 ? 'L' : undefined }; }
  if (f < 14.5) { const u = step(HIT_C, 14, f), way = norm([-0.7 - 0.2 * u, 0.7 - 1.0 * u, 0.55 - 1.5 * u]); return { arena: [gathered(h, way, 27 - 3 * u, 11 - 3 * u, 1 + f * 0.18, 3 * u)] }; }
  return { arena: [netWorn(p, mul(cl, 2 * Math.sin(f) * step(25, 15, f)))] };
});
const catchChain = armed(null, (p, f, at_) => {
  const T = HIT_C, s = p.s, el = s.elbowR, ha = s.handR;
  if (f >= T + 7) return { arena: [chainWorn(p, [0, 30 * Math.sin((f - T) * 0.9) * step(25, 15, f), 0])] };
  if (f < T) { const c = comes(p, f, T, lerp3(at_(T).s.elbowR, at_(T).s.handR, 0.4), [-130, 190, 0]), g = (T - f) * 46; return { arena: [{ what: 'chain', line: Array.from({ length: 30 }, (_, i): V3 => { const u = i / 29 - 0.35, a = ((g + 150 * u) * Math.PI) / 180, r = 78 * u; return [c[0] + Math.cos(a) * r * 0.75, c[1] - Math.cos(a) * r * 0.6, c[2] + Math.sin(a) * r * 0.9]; }) }] }; }
  // (so many turns are on his arm; what is not yet, flies round it)
  const u = (f - T) / 7, done = chainWorn(p, [0, 0, 0], Math.max(0.35, 3 * u)), on = done.line.slice(0, -4), e = on[on.length - 1], d = norm(sub(ha, el)), last = norm(sub(e, on[on.length - 2])), left = 64 * (1 - u) + 13, line = [...on];
  for (let i = 1; i <= 16; i++) { const q = i / 16, w = norm(add(about(last, d, -58 * q * (1 - u)), mul(add(d, [0, 0, -1.1 - 2 * u]), 0.35 + q * u))); const q3 = at3(line[line.length - 1], w, left / 16); line.push(q3[2] < 2.5 ? [q3[0], q3[1], 2.5] : q3); /* (on the floor, not in it) */ }
  return { arena: [{ what: 'chain', line, on: f > T + 3 ? lerp3(el, ha, 0.4) : undefined }] };
});

// --- THE TRIDENT, HURLED
/** His sword goes to his hip: the right shoulder comes round, the left arm is out of the way, his eyes stay where they were. */
const TO_HIP: P = { hilt: 1, px: 1, py: 0.6, pz: -5.6, yaw: 22, pitch: 3, roll: 0, twist: 22, bend: 5, side: -3, faceTurn: 0, faceUp: 4, lhx: 1, lhy: 18, lhz: -3, le: 14, sAz: 96, sEl: 14, lAz: 104, lEl: 8, re: 34, wAz: 150, wEl: -50, rfx: 5.4, rfy: -9, rft: -13, rk: -12, lk: 32 };
/** And from it again: the hand on the hilt; the sword half out, before him. */
const OFF_HIP: P = { ...TO_HIP, px: 6, pz: -7, pitch: 5, bend: 3, faceUp: 6 };
const DRAWN: P = { px: 3, py: -0.6, pz: -5.4, yaw: 18, pitch: 0, roll: 2, twist: 2, bend: -5, side: -4, faceTurn: 6, faceUp: 9, lhx: 3, lhy: 15, lhz: -14, le: -10, sAz: 62, sEl: 8, lAz: 88, lEl: -12, rhx: 15, rhy: -2, rhz: -11, re: 14, wAz: 40, wEl: -22, wRoll: 0, rfx: 10, rfy: -9, rfz: 1, rfp: -5, rft: -14, rk: -14, lfx: -3, lfy: 9, lft: 39, lk: 31 };
const TRI = { belt: [6, 25], grip: 11, hit: 18, n: 35, far: 44 } as const;
const K_TRI: Key[] = [
  k(0, {}),
  k(6, { ...TO_HIP, twist: 8, bend: 0.2, yaw: 15.3, px: -0.8, lhz: -8, lhy: 18.6, side: -2.2, py: 0.3, pitch: 1.9, pz: -5.6, re: 40, le: 8.4 }, true),
  // (the hand goes on up, over his shoulder, and has the shaft there)
  k(11, { px: -6, py: -1.7, pz: -5.8, yaw: -10.4, pitch: -7.4, roll: 0, twist: -7.3, bend: -5.9, side: 5.7, faceTurn: 0, faceUp: 5, lhx: 11, lhy: 14.8, lhz: -3.6, le: 19.1, sAz: 58, sEl: 10, lAz: 30, lEl: 6, rhx: 6.1, rhy: 7.2, rhz: 13.8, re: 41.8, wAz: 60, wEl: 0, rfx: -1, rfy: -8, rfz: 2.6, rfp: 0, rft: -28, lfx: 4, lfy: 8, lft: 24, lfz: 1.4, lfp: -4, lk: 22, rk: -26 }, true),
  k(16, { px: -11, py: -1, pz: -9, yaw: -56, pitch: -12, roll: 0, twist: -42, bend: -12, side: 15, faceTurn: 0, faceUp: 6, lhx: 19, lhy: 7, lhz: 5, le: 20, sAz: 62, sEl: 14, lAz: 0, lEl: 14, rhx: -11, rhy: -10.4, rhz: 15.6, re: 74, wAz: 0, wEl: 20, rfx: -14, rfy: -6, rfz: 0, rfp: 0, rft: -56, lfx: 16, lfy: 7, lfz: 6, lfp: -20, lft: 6, lk: 8, rk: -46 }),
  k(17, { px: 4, py: -0.5, pz: -8, yaw: -6, pitch: 0, roll: 0, twist: -38, bend: -14, side: 9, faceTurn: 0, faceUp: 6, lhx: 11, lhy: 15, lhz: 1, le: 10, sAz: 88, sEl: 12, lAz: 60, lEl: 6, rhx: -11, rhy: -10, rhz: 16.4, re: 74, wAz: 0, wEl: 16, rfx: -14, rfy: -6, rfz: 2, rfp: 24, rft: -34, lfx: 22, lfy: 7, lfz: 0, lfp: -6, lft: 4, lk: 6, rk: -22 }, true),
  k(18, { px: 21, py: 0, pz: -10, yaw: 40, pitch: 24, roll: 0, twist: 30, bend: 8, side: -2, faceTurn: 0, faceUp: 2, lhx: -9, lhy: 15, lhz: -4, le: 0, sAz: 122, sEl: 8, lAz: 130, lEl: -16, rhx: 20, rhy: 0, rhz: 6.4, re: 20, wAz: 0, wEl: 0, rfx: -12, rfy: -6, rfz: 6, rfp: 54, rft: -12, lfx: 23, lfy: 7, lft: 6, lk: 10, rk: -4 }, true),
  // (the arm falls on across him, to the hilt; the back leg comes through after it)
  k(20, { px: 20, py: 1, pz: -10.6, yaw: 39.5, pitch: 25.7, roll: 0, twist: 39.1, bend: 5, side: -5.8, faceTurn: 0, faceUp: 4, lhx: -11.8, lhy: 14.8, lhz: 6, le: 2.1, sAz: 134, sEl: 10, lAz: 146, lEl: -4, rhx: 12.2, rhy: 10.8, rhz: -5.1, re: 34.4, wAz: 110, wEl: -20, rfx: -6, rfy: -7, rfz: 9, rfp: 58, rft: -4, lfx: 23, lfy: 7, lft: 10, lk: 14, rk: 0 }, true),
  k(25, { ...OFF_HIP, px: 18, py: 1.2, pz: -9.9, yaw: 32.4, pitch: 11.6, twist: 30.5, bend: 5.3, lhx: -5.9, lhy: 17.4, lhz: -1.4, sAz: 112, lAz: 124, lEl: 0, rfx: 18, rfy: -9, rfz: 2.6, rfp: 2, rft: -10, lfx: 11, lfy: 8, lft: 30, lfp: 16, lfz: 1.5, lk: 25, rk: -8, le: 15.1, re: 71.5, side: -5 }, true),
  k(30, { ...DRAWN, px: 7.4, pz: -6.6, rfx: 13, rhx: 14.2, le: 1.9, lhx: 3.6, py: -0.3, rhz: -8.1, re: 12.4, bend: -5, side: -3.7, twist: -6.5, lhz: -14.3, lhy: 16.2, yaw: 17.4, pitch: 3.1 }, true),
  k(35, {}),
];
/** The way the trident lies as he draws it: off his back, the points up behind him, over his head and up before him till he throws (any lower and the tines cross his face, seen from the front), level at them. */
const TRI_WAY: readonly (readonly [number, V3])[] = [[11.9, [-0.62, 0.52, -0.1]], [12.7, [-0.66, 0.2, 0.66]], [13.5, [-0.25, -0.05, 1]], [14.3, [0.35, -0.03, 0.95]], [15.1, [0.7, 0, 0.72]], [16, [0.8, 0, 0.62]], [17, [0.76, 0, 0.66]], [18, [1, 0, 0]]];
const tridentGoes = armed(TRI.belt, (p, f, at_) => {
  const w = tridentWorn(p), s = p.s, level = (way: V3): V3 => sq([0, 1, 0.25], way), hold = -19 - 11;
  if (f <= TRI.grip) return { arena: [w], open: f > TRI.belt[0] && f < TRI.grip - 0.5 ? 'R' : undefined, grip: w.way };
  if (f <= TRI.hit) {
    // (it turns in his fist and slides through it, till he has it by the middle)
    const rows = [[TRI.grip, tridentWorn(at_(TRI.grip)).way] as const, ...TRI_WAY]; let i = 0; while (i < rows.length - 2 && f >= rows[i + 1][0]) i++;
    const way = slerp(norm(rows[i][1]), norm(rows[i + 1][1]), (f - rows[i][0]) / (rows[i + 1][0] - rows[i][0])), g = tridentWorn(at_(TRI.grip)), own = dot(sub(g.at, at_(TRI.grip).s.handR), g.way), slide = own + (9 - own) * step(TRI.grip, 16, f);
    return { arena: [{ what: 'trident', at: at3(s.handR, way, slide), way, flat: norm(lerp3(sq(w.flat, way), level(way), step(TRI.grip, 13, f))) }], grip: way };
  }
  const h = at_(TRI.hit).s.handR, way = heading(0, 0), c = at3(h, way, 9 + TRI.far * (f - TRI.hit)); void hold;
  return { arena: c[0] < TILE * 9 ? [{ what: 'trident', at: [c[0], c[1], c[2] - 2.6 * (f - TRI.hit)], way, flat: about(level(way), way, 9 * Math.sin((f - TRI.hit) * 1.3)) }] : [], open: f < TRI.hit + 4 ? 'R' : undefined };
});

// --- THE NET, CAST
const NET = { belt: [6, 28], grip: 9, hit: 18, n: 38, lands: 27, wide: 2.5 * TILE } as const;
const K_NET: Key[] = [
  k(0, {}),
  k(6, { ...TO_HIP, bend: 4.5, py: -1.2, pz: -5.4, pitch: 6.1, side: -3.2, twist: 17.9, re: 65.9, yaw: 19.8, lhy: 19.2, lhz: -2.1, lhx: 2.3 }, true),
  // (up to his left shoulder, and has it; once round over his head, the hips going round under it)
  k(9, { px: -0.6, py: 0.6, pz: -2.2, yaw: 13.5, pitch: -3.7, roll: -2, twist: 16.2, bend: -3.3, side: -6.7, faceTurn: 0, faceUp: 5, lhx: 5.3, lhy: 15.9, lhz: -8.4, le: -0.4, sAz: 74, sEl: 10, lAz: 90, lEl: 0, rhx: 7.1, rhy: 12.5, rhz: 2.8, re: 7.8, rfx: 4, rfy: -9, rfz: 0.8, rft: -16, rk: -14, lk: 31 }, true),
  k(12.5, { px: -6, py: 0.8, pz: -5.6, yaw: 1.4, pitch: -10, roll: 0, twist: -4.8, bend: -13.3, side: -5.8, faceTurn: 0, faceUp: 6, lhx: 8.3, lhy: 15.1, lhz: -6.4, le: 11.1, sAz: 58, sEl: 10, lAz: 60, lEl: 2, rhx: 2, rhy: 9.5, rhz: 18.8, re: 79.8, rfx: 2, rfy: -8, rfz: 2.6, rfp: -8, rft: -18, rk: -14, lk: 29 }, true),
  k(16, { px: -9, py: -1, pz: -6, yaw: -44, pitch: -9, roll: 0, twist: -40, bend: -10, side: 12, faceTurn: 0, faceUp: 5, lhx: 18, lhy: 7, lhz: 1, le: 20, sAz: 52, sEl: 12, lAz: 12, lEl: 12, rhx: -10, rhy: -8, rhz: 14, re: 74, rfx: 6, rfy: -7, rfz: 5, rfp: -14, rft: -16, rk: -14, lk: 24, lfx: -10, lfy: 7, lft: 34 }, true),
  // (he stands up into it, tall, on the front foot and the toes of the other, the arm high after it)
  k(18, { px: 15, py: 0, pz: -2.6, yaw: 32, pitch: 7, roll: 0, twist: 32, bend: -4, side: -6, faceTurn: 0, faceUp: 6, lhx: -4, lhy: 17, lhz: -4, le: 0, sAz: 104, sEl: 8, lAz: 118, lEl: -10, rhx: 17.6, rhy: 0, rhz: 11.4, re: 30, rfx: 19, rfy: -7, rfz: 0, rfp: 0, rft: -4, rk: -2, lfx: -8, lfy: 6, lft: 44, lfp: 50, lfz: 4.8, lk: 22 }, true),
  // (the hand stays out after it, open, sinks, and goes to the hilt)
  k(21, { px: 17.5, py: 1.4, pz: -6.1, yaw: 38.7, pitch: 10, roll: 0, twist: 45.7, bend: -2.8, side: -5.7, faceTurn: 0, faceUp: 5, lhx: -6.9, lhy: 15.8, lhz: -5.2, le: -0.4, sAz: 114, sEl: 8, lAz: 130, lEl: -12, rhx: 16.8, rhy: 4.6, rhz: 6, re: 18.7, rfx: 19, rfy: -7, rft: -4, rk: 0, lfx: -8, lfy: 6, lft: 48, lfp: 52, lfz: 5, lk: 24 }, true),
  k(28, { ...OFF_HIP, px: 11.9, pz: -4.5, pitch: 7.3, bend: -4.5, twist: 26, lhx: -2.3, lhy: 20.7, lhz: -4.1, sAz: 100, lAz: 112, rfx: 15, rfy: -8, rfz: 1, rfp: -6, rft: -10, rk: -9, lfx: -6, lfy: 7.6, lft: 42, lfp: 20, lfz: 1.8, lk: 29, side: -5.6, le: 11.4, re: 75.2, py: -0.6, yaw: 21.4 }, true),
  k(33, { ...DRAWN, px: 2.5, rfx: 11, py: -0.9, lhy: 16, bend: -6, lhz: -11.5, re: 49.1, side: -6.9, pitch: -4.2, pz: -8.1, rhz: -12.9, yaw: 17.3, lhx: 4.2, rhx: 12.5, twist: -4.8 }, true),
  k(38, {}),
];
/** The way the net hangs from his fist as it goes round: degrees to his left, up; how long its tail, how wide open. */
const netWay = track([[9, 62, -58, 20, 6], [10.8, 108, -42, 34, 10], [12.6, 172, -6, 42, 17], [14.4, 240, 6, 46, 23], [16, 296, 5, 46, 27], [17, 338, 6, 42, 32], [18, 372, 6, 38, 38]]);
const netGoes = armed(NET.belt, (p, f, at_) => {
  const s = p.s;
  if (f <= NET.grip) return { arena: [netWorn(p)], open: f > NET.belt[0] && f < NET.grip - 0.5 ? 'R' : undefined, grip: p.s.upper[2] };
  if (f <= NET.hit) { const [az, el, long, wide] = netWay(f), way = heading(az, el); return { arena: [gathered(s.handR, way, long, wide, f * 0.5, 4)], grip: mul(way, -1) }; }
  return { arena: [netFlies(at_(NET.hit).s.handR, f - NET.hit, NET.lands - NET.hit)], open: f < NET.hit + 5 ? 'R' : undefined };
});
/** How far off it comes down when nothing is said, tiles: as far as its rule lets it. */
export const NET_AT = { far: 6 };
/** THE NET ON ITS WAY AND DOWN: `n` pictures out of his hand, `all` till it lies. It opens as it turns, comes flat over them and falls, its rim first; `over`: who stands under it, [x, y, how high]. */
export function netFlies(from: V3, n: number, all: number, over: readonly (readonly [number, number, number])[] = [], far = NET_AT.far): Thing & { what: 'net' } {
  const u = clamp(n / all), R = 22 + (NET.wide - 22) * Math.pow(u, 0.72), to: V3 = [far * TILE, 0, 0], c: V3 = [from[0] + 24 + (to[0] - from[0] - 24) * u, from[1] * (1 - u), (from[2] + 4) * (1 - u) + 74 * 4 * u * (1 - u) * 0.42], down_ = clamp((n - all) / 3), tilt = 62 * (1 - u) ** 1.1, spin = 1.6 + u * 2.1 * (2 - u), dome = 30 * (1 - u) + 20 * u * (1 - down_);
  const high = (x: number, y: number): number => over.reduce((h, [a, b, z]) => Math.max(h, z * Math.exp(-(((x - a) ** 2 + (y - b) ** 2) / 260))), 0);
  return { what: 'net', cords: 14, thick: 0.62, of: (r, a) => {
    const g = a + spin, w = 1 + 0.05 * Math.sin(a * 3 + 1) + 0.05 * (1 - u) * Math.sin(a * 5 + n), v = about([Math.cos(g) * r * R * w, Math.sin(g) * r * R * w, dome * (1 - r * r)], [0, 1, 0], -tilt), q: V3 = [c[0] + v[0], c[1] + v[1], c[2] + v[2]], floor = 0.9 + high(q[0], q[1]) * (0.35 + 0.65 * Math.min(1, n / all));
    return [q[0], q[1], Math.max(floor, q[2])];
  } };
}

// --- THE CHAIN: lashed half round ahead of him, and hauled in
const CH = { belt: [6, 37], loose: 7, hit: 18, drops: 33.5, n: 42, long: 5 * TILE } as const;
const K_CHAIN: Key[] = [
  k(0, {}),
  k(6, { ...TO_HIP, lhz: -3.7, bend: 10.4, twist: 8, py: -1.4, lhx: 4, side: -2.3, re: 60.6, pitch: -1.3, pz: -5.4, lhy: 17.4, yaw: 9.1, le: 9.6, px: -0.3 }, true),
  // (the same arm swings on out to his right and behind him, and the chain runs off it)
  k(11, { px: -5.7, py: 1, pz: -5.2, yaw: -44, pitch: 3, roll: 0, twist: -22.1, bend: 4, side: 2, faceTurn: 0, faceUp: 4, lhx: 18.3, lhy: 9.2, lhz: -1.3, le: 13.1, sAz: 56, sEl: 9, lAz: 30, lEl: 6, rhx: 2, rhy: -12, rhz: -12, re: 5.1, rfx: 5, rfy: -7.4, rfz: 3, rfp: -10, rft: -16, lfx: -9, lfy: 7.4, lft: 35, rk: -14, lk: 27 }, true),
  k(16, { px: -11, py: -1, pz: -9.6, yaw: -56, pitch: -9, roll: 0, twist: -52, bend: -8, side: 11, faceTurn: 0, faceUp: 4, lhx: 19, lhy: 5, lhz: 2, le: 20, sAz: 56, sEl: 10, lAz: 8, lEl: 10, rhx: -16.6, rhy: -9, rhz: 6, re: 50, rfx: 8, rfy: -6.4, rfz: 5, rfp: -14, rft: -16, lfx: -12, lfy: 6, lft: 30, rk: -14, lk: 22 }),
  k(17, { px: 1, py: -1, pz: -11, yaw: -16, pitch: 4, roll: 0, twist: -36, bend: 2, side: 6, faceTurn: 0, faceUp: 3, lhx: 10, lhy: 14, lhz: 1, le: 10, sAz: 84, sEl: 9, lAz: 60, lEl: 4, rhx: -6, rhy: -19, rhz: 3, re: 30, rfx: 20, rfy: -9, rfz: 2, rfp: -10, rft: -8, lfx: -13, lfy: 8, lft: 42, lfp: 20, lfz: 1.8, rk: -8, lk: 30 }, true),
  // (low and wide: the lash goes out at their knees)
  k(18, { px: 14, py: 0, pz: -17, yaw: 28, pitch: 20, roll: 0, twist: 24, bend: 10, side: 2, faceTurn: 0, faceUp: 2, lhx: -5, lhy: 17, lhz: 3, le: 0, sAz: 108, sEl: 10, lAz: 124, lEl: 8, rhx: 19.6, rhy: -4, rhz: -3, re: 20, rfx: 30, rfy: -11, rft: -8, lfx: -15, lfy: 10, lft: 54, lfp: 34, lfz: 3, rk: -6, lk: 40 }, true),
  k(21, { px: 14.6, py: 2.7, pz: -18.1, yaw: 44.5, pitch: 17.8, roll: 0, twist: 40, bend: 10.1, side: -2.2, faceTurn: 10, faceUp: 3, lhx: -6.2, lhy: 14.3, lhz: 0.6, le: -5.1, sAz: 122, sEl: 10, lAz: 136, lEl: 6, rhx: 14.6, rhy: 9.7, rhz: -2.8, re: 41.5, rfx: 30, rfy: -11, rft: -2, lfx: -15, lfy: 10, lft: 60, lfp: 36, lfz: 3.2, rk: 2, lk: 42 }, true),
  // (the left hand takes it behind the right, and he sits back into it with all he has)
  k(25.5, { px: 10.7, py: 4, pz: -14.7, yaw: 38, pitch: 12.4, roll: 0, twist: 27.7, bend: 11, side: -1.8, faceTurn: 12, faceUp: 2, lhx: 5.9, lhy: 9.1, lhz: -14.1, le: -6.6, sAz: 128, sEl: -20, lAz: 138, lEl: 24, rhx: 16.7, rhy: 11.1, rhz: -5.6, re: 27, rfx: 26, rfy: -10, rft: 2, lfx: -11, lfy: 10, lft: 58, lfp: 14, lfz: 1.3, rk: 2, lk: 44 }, true),
  k(29, { px: -0.3, py: 3.7, pz: -17.8, yaw: 32.9, pitch: -4.5, roll: 0, twist: 14.8, bend: 2.4, side: -1.6, faceTurn: 8, faceUp: 4, lhx: -3.1, lhy: 11, lhz: -12.4, le: 11.5, sAz: 140, sEl: -14, lAz: 150, lEl: 20, rhx: 15, rhy: 0.5, rhz: -8.3, re: 8.8, rfx: 25, rfy: -10, rfp: -10, rfz: 0.6, rft: -2, lfx: -10, lfy: 10, lft: 54, lfp: 0, lfz: 0, rk: -4, lk: 42 }, true),
  k(33, { px: -6.8, py: 3.8, pz: -18.3, yaw: 24.3, pitch: -14.6, roll: 0, twist: 0.9, bend: -6.2, side: -3.2, faceTurn: 6, faceUp: 6, lhx: -11.6, lhy: 10.6, lhz: -8.5, le: 22.5, sAz: 150, sEl: -8, lAz: 160, lEl: 14, rhx: 11.4, rhy: 3.6, rhz: -12.2, re: 11.4, rfx: 23, rfy: -10, rfp: -18, rfz: 1.2, rft: -6, lfx: -10, lfy: 10, lft: 50, rk: -8, lk: 40 }),
  // (and lets it drop: they are at his feet; the hand is at the hilt already)
  k(37, { ...OFF_HIP, px: -0.3, py: 0.7, pz: -10.1, yaw: 19.7, pitch: -3.7, twist: 18.7, bend: 1.7, lhx: -3.9, lhy: 16.8, lhz: -2.9, sAz: 106, lAz: 120, lEl: 0, rfx: 14, rfy: -9.4, rfz: 2.4, rfp: -12, rft: -12, lfx: -8, lfy: 9.6, lft: 43, rk: -11, lk: 35, side: -4.3, le: 16.1, re: 29.5 }, true),
  k(39.5, { ...DRAWN, px: 3.2, pz: -4.5, rhx: 12.3, py: -0.3, yaw: 12.1, lhy: 15.1, bend: -9.3, lhz: -14.6, side: -6.2, pitch: -2.5, twist: -4.6, re: 7.2, lhx: 4.1, rhy: 4, le: -11.2, rhz: -11.4 }, true),
  k(42, {}),
];
/** The chain's way out of his fist: degrees to his left, up; how long it is; how many pictures its end comes after his hand; how far it hangs through. */
const chainWay = track([[7, -40, -80, 30, 0.6, 0], [9.5, -110, -62, 60, 1.8, 0], [12, -170, -20, 92, 3.6, 0], [16, -214, 34, 124, 5, 0], [17, -108, 10, 166, 2.6, 0], [18, 0, -5, CH.long, 0.1, 0], [19, 32, -6, CH.long, 0.5, 0], [20, 56, -7, CH.long, 0.7, 2], [22, 82, -9, CH.long, 0.5, 6], [25.5, 72, -10, 188, 0.1, 9], [29, 46, -13, 120, 0, 6], [33, 22, -22, 52, 0, 3], [35, 18, -40, 44, 0, 2]]);
function chainLine(hand: V3, f: number): V3[] {
  const [, , long, late, sag] = chainWay(f), line: V3[] = [hand], N = 64;
  for (let i = 1; i <= N; i++) { const u = i / N, [az, el] = chainWay(f - late * u ** 0.9), q = at3(line[i - 1], heading(az, el), long / N); line.push([q[0], q[1], Math.max(1.6, q[2] - (sag * (u < 0.5 ? 1 : -1) * 2) / N)]); }
  return line;
}
const chainGoes = armed(CH.belt, (p, f, at_) => {
  const s = p.s, heap = (from: V3, u: number): V3[] => Array.from({ length: 40 }, (_, i): V3 => { const g = i * 0.52, r = 7 + 5 * Math.sin(i * 0.9) + i * 0.16, to: V3 = [24 + Math.cos(g) * r, 4 + Math.sin(g) * r, 1.8 + 1.6 * ((i * 7) % 3)], k0 = clamp(u * 1.6 - i * 0.012); return lerp3(at3(from, [0.55, 0.1, -0.8], i * 1.1), to, k0 * k0); });
  if (f <= CH.loose) return { arena: [chainWorn(p)], open: f > CH.belt[0] ? 'R' : undefined };
  if (f < 10) { // (the turns run off his arm)
    const u = (f - CH.loose) / 3, on = chainWorn(p, [0, 0, 0], 3 * (1 - u) + 0.05).line.slice(0, -4).reverse();
    return { arena: [{ what: 'chain', line: [...on.slice(0, 1), ...chainLine(s.handR, f)] }, ...(u < 0.7 ? [{ what: 'chain' as const, line: on, on: lerp3(s.elbowR, s.handR, 0.4), tail: true }] : [])], grip: heading(...(chainWay(f).slice(0, 2) as [number, number])) };
  }
  if (f < CH.drops) {
    // (hauled, it runs through both his fists: out of the right one to them, its end behind the left one)
    const two = f >= 24, line = chainLine(s.handR, f), b = norm(sub(s.handL, s.handR));
    return { arena: [{ what: 'chain', line: two ? [at3(s.handL, norm([b[0], b[1], -0.9]), 13), s.handL, ...line] : line }], grip: two ? b : heading(...(chainWay(f).slice(0, 2) as [number, number])) };
  }
  return { arena: [{ what: 'chain', line: heap(at_(CH.drops).s.handR, (f - CH.drops) / 5) }], open: f < CH.belt[1] - 2 ? 'R' : undefined };
});

/** His three holds: the picture each leaves his hand in, those between which his sword is at his hip. */
export const HOLDS = { trident: TRI, net: NET, chain: CH } as const;

// --- THE CATCH, WHEREVER IT FINDS HIM: his legs and what else he does go on; only the arm that has it leaves what it was doing, and comes back to it
const ARM_L = ['lhx', 'lhy', 'lhz', 'le', 'sAz', 'sEl', 'lAz', 'lEl'] as const, ARM_R = ['rhx', 'rhy', 'rhz', 're', 'wAz', 'wEl'] as const, LOOK = ['faceTurn', 'faceUp', 'faceTilt'] as const;
/** The same turn, as near as can be. */
const near = (a: number, to: number): number => a + 360 * Math.round((to - a) / 360);
/** `q` with the arm of `c` in it, by `k`. */
const mixed = (q: GBones, c: GBones, which: readonly (keyof GBones)[], k: number, short = false): GBones => { const out = { ...q } as unknown as Record<string, number>, a = q as unknown as Record<string, number>, b = c as unknown as Record<string, number>; for (const n of which) out[n] = a[n] + ((short && /Az$/.test(n) ? near(b[n], a[n]) : b[n]) - a[n]) * k; return out as unknown as GBones; };
const KEYED_L = mv(25, CATCH_L, { order: [HIT_C] }), KEYED_R = mv(25, CATCH_R, { order: [HIT_C] });
/** In a run: one whole stride, the legs as ever; snatched in picture 8. It begins where the shoulder that reaches for it is on its way back: the left one half a stride on (RUN_FROM), the right one at the stride's first picture. */
export const RUN_FROM = { L: 9, R: 0 } as const;
const runCatch = (arms: GfArms, right: boolean): Partial<Move> => ({ arms, n: GF_STRIDE, bones: (f) => { const run = arms === 'two' ? GF_RUN_TWO : GF_RUN, k0 = (right ? 1 : 0.84) * step(-0.5, 8, f) * (1 - step(9.5, GF_STRIDE, f)), c = at(right ? KEYED_R : KEYED_L, later(f)), q: GBones = { ...run.at((f + (right ? RUN_FROM.R : RUN_FROM.L)) % GF_STRIDE), pin: 0 }; return mixed(mixed(q, c, right ? ARM_R : ARM_L, k0), c, LOOK, 0.8 * k0); } });
/** From the snatch on, the rest of the catch (to picture 14.5 of it) in fewer pictures. */
const later = (f: number, at_ = HIT_C, done = 14): number => (f <= at_ ? f + HIT_C - at_ : HIT_C + (Math.min(f, done) - at_) * (6.5 / (done - at_)) + Math.max(0, f - done));
const sine = (a: number, b: number, f: number): number => 0.5 - 0.5 * Math.cos(Math.PI * clamp((f - a) / (b - a)));
/** In a blow: laid over `of`, a piece of his chain, after the blow has landed (picture 8 of it): the left arm leaves its way for the same snatch as in his stand, high beside his head (so from every side one sees the hand that has it), at `t`;
 * in its place at `done`, the arm back where the next blow wants it at the end. `much`: how far it goes there, of the whole way. */
const blowCatch = (of: Move, t: number, done: number, much: number): Partial<Move> => ({ arms: of.arms, n: of.n, hit: of.hit, bones: (f) => {
  const two = of.arms === 'two', q = at(of, f), k0 = two ? (f < t ? clamp((f - 8) / (t - 8)) ** 1.35 : 0.65 * clamp((of.n - f) / (of.n - t)) + 0.35 * sine(of.n, t, f)) : sine(9, t, f) * (1 - step(t + (done - t) * 0.3, of.n, f)), c = at(KEYED_L, two ? Math.min(HIT_C, later(f, t, done)) : later(f, t, done));
  // (shield and blade lie to his chest as in that snatch, whichever way the blow has turned him)
  const to = q.yaw + q.twist - c.yaw - c.twist, o = mixed(q, { ...c, sAz: c.sAz + to, lAz: c.lAz + to }, ARM_L, much * k0, true);
  return mixed(o, { ...q, faceTurn: -18, faceUp: 12 } as GBones, LOOK, k0); } });
/** (the blow as it is, as a move of its own: a mere piece of his chain would be shown without what he has of the crowd's) */
const plain = (of: Move): Partial<Move> => ({ arms: of.arms, n: of.n, hit: of.hit, bones: (f) => at(of, f) });
/** What of the catch is seen at a picture that is so far along it. */
const thingsOf = (has: NonNullable<Move['also']>, t: number, done: number): Move['also'] => (p, f, m) => has(p, later(f, t, done), { ...m, bones: (g) => at(m, g === HIT_C ? t : g), also: undefined } as Move);
const caught = (name: string, body: Partial<Move>, which: readonly ArenaName[], t = HIT_C, done = 14): Record<string, Move> => Object.fromEntries(which.map((w) => [`${name}_${w}`, { keys: [], rest: REST, n: 0, ...body, also: thingsOf({ trident: catchTrident, net: catchNet, chain: catchChain }[w] as NonNullable<Move['also']>, t, done) } as Move]));
/** HE STOPS after blow `i`: out of its follow-through, ten pictures after it landed, and easily into his stand. */
const homeOf = (chain: Move, hit: number, on = 5, over: Partial<GBones> = {}): Move => ({ keys: [], rest: REST, n: 13, arms: chain.arms, bones: (f) => {
  const q = at(chain, hit + 10 + on * (1 - Math.exp(-f / on))), k0 = step(0, 13, f), all = Object.keys(q).filter((n) => typeof (q as unknown as Record<string, number>)[n] === 'number' && !['shield', 'pin', 'lhIn', 'rhIn', 'stow', 'prop'].includes(n)) as (keyof GBones)[], o = mixed(q, REST, all, k0, true) as unknown as Record<string, number>, wide = Math.sin(Math.PI * clamp(f / 13) ** 0.8);
  // (`over`: how much further out an arm goes on its way, so that no blade comes home through him; an azimuth said there goes round the other way)
  for (const [n, v] of Object.entries(over)) o[n] = /Az$/.test(n) ? (q as unknown as Record<string, number>)[n] + ((REST as unknown as Record<string, number>)[n] + (v as number) - (q as unknown as Record<string, number>)[n]) * k0 : o[n] + (v as number) * wide;
  return { ...(o as unknown as GBones), pin: 0 }; } });

const both = (name: string, n: number, keys: Key[], more: Partial<Move>): Record<string, Move> => ({ [name]: mv(n, keys, more), [`two_${name}`]: mv(n, keys, { ...more, arms: 'two' }) });
export const CROWD: Record<string, Move> = {
  ...TAPS,
  ...both('catch_trident', 25, CATCH_L, { order: [HIT_C], also: catchTrident }), ...both('catch_net', 25, CATCH_L, { order: [HIT_C], also: catchNet }), ...both('catch_chain', 25, CATCH_R, { order: [HIT_C], also: catchChain }),
  ...both('hold_trident', TRI.n, K_TRI, { hit: TRI.hit, order: [TRI.hit], also: tridentGoes }), ...both('hold_net', NET.n, K_NET, { hit: NET.hit, order: [NET.hit], also: netGoes }), ...both('hold_chain', CH.n, K_CHAIN, { hit: CH.hit, order: [CH.hit], also: chainGoes }),
  ...caught('run_catch', runCatch('shield', false), ['trident', 'net']), ...caught('two_run_catch', runCatch('two', false), ['trident', 'net']), ...caught('run_catch', runCatch('shield', true), ['chain']), ...caught('two_run_catch', runCatch('two', true), ['chain']),
  ...[['tap1', 18, 25, 1], ['tap3', 19, 26, 1], ['two_tap1', 12, 16, 0.76], ['two_tap3', 12, 16, 0.76]].reduce((o, [n, t, d, l]) => ({ ...o, ...caught(`${n as string}_catch`, blowCatch(TAPS[n as string], t as number, d as number, l as number), ['trident', 'net'], t as number, d as number), ...caught(`${n as string}_catch`, plain(TAPS[n as string]), ['chain'], t as number, d as number) }), {}),
  ...Object.fromEntries(([[8], [38, 5, { wAz: 0, rhx: 5, rhz: 5 }], [68]] as [number, number?, Partial<GBones>?][]).map((a, i) => [`tap${i + 1}_home`, homeOf(TAPS.chain, ...a)])), ...Object.fromEntries(([[8, 2, { lhy: 5 }], [24, 2, { lAz: 0, lhx: 6, lhz: 5, rhy: -3 }], [40, 2]] as [number, number?, Partial<GBones>?][]).map((a, i) => [`two_tap${i + 1}_home`, homeOf(TAPS.two_chain, ...a)])),
};
