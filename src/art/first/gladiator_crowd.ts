// THE CROWD ARMS HIM (1 January 2027, his pick: “Mix up your attacks and the crowd goes wild and throws him an arena weapon: a net, a trident or a spiked chain. He catches it, and your next hold is that weapon”).
//   THE CATCH      he does not look. The trident and the net: the left hand up beside his head, and with the swing they came with over his shoulder and on his back. The chain: he only holds his right arm out, and it
//                  winds itself round it.
//   THE HOLD       (Showstopper.) Each time the same swagger: his sword goes up first, spinning, and falls back into his hand when all is done, and he does not look at it either.
//     NET          off his shoulder, once round over his head, and cast: it opens as it flies.                                 leaves his hand at 19 of 39
//     TRIDENT      over the shoulder into his hand, a javelin thrower's long draw with the left foot out, and flat from the heel.  leaves his hand at 14 of 35
//     CHAIN        shaken off the arm, drawn round behind him, one lash half round ahead of him; then both hands on it and back with all his weight.   dead ahead at 15 of 42
// With sword and shield and with two swords alike: the same body, and the left hand keeps what it has. No turn on his heel, no leap, nothing struck into the ground.
import { k, mv, poseAt } from './gladiator_keys';
import type { Key, Move, P } from './gladiator_keys';
import { TAPS } from './gladiator_chain';
import { chainWorn, netWorn, tridentWorn } from './gladiator_arena';
import type { Thing } from './gladiator_arena';
import { GF_SWORD } from './gladiator_bones';
import type { GfPosed } from './gladiator_bones';
import { at3, clamp, sq, step } from './gladiator_paint';
import { about, add, cross, heading, len, lerp3, mul, norm, sub } from '../skeleton';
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

// --- THE SWORD THAT GOES UP: out of his hand at `from`, into it at `to`, `high` over the line between, so many times over; `a`, `b`: how it points as it leaves and as it comes
interface Toss { from: number; to: number; high: number; over: number }
function sword(at_: (f: number) => GfPosed, t: Toss, f: number): NonNullable<GfPosed['air']> {
  const A = at_(t.from), Z = at_(t.to), a = A.swords[0], z = Z.swords[0], u = (f - t.from) / (t.to - t.from), c = add(lerp3(a.fist, z.fist, u), [0, 0, t.high * 4 * u * (1 - u)]);
  const el = (v: V3): number => (Math.atan2(v[2], v[0]) * 180) / Math.PI, e0 = el(a.way), e1 = el(z.way) + 360 * t.over, side = lerp3([0, a.way[1], 0], [0, z.way[1], 0], u)[1] * 0.6, w = heading(0, e0 + (e1 - e0) * u), way = norm([w[0], side, w[2]]);
  // (it turns about its middle, a hand before the guard, not about the grip)
  const mid = at3(c, way, 0), fist = at3(mid, way, -6 * Math.sin(u * Math.PI)), guard = add(fist, mul(way, GF_SWORD.guard));
  return { hand: 'R', fist, way, edge: sq([0, 1, 0], way), guard, tip: add(guard, mul(way, GF_SWORD.blade)), back: false };
}
/** What a move has besides his bones: the sword in the air, and what `has` says of the crowd's weapon in picture `f`. `grip`: the way what he holds lies through his right fist. */
interface Has { arena: readonly Thing[]; grip?: V3; open?: 'L' | 'R' | 'LR' }
const armed = (toss: Toss | null, has: (p: GfPosed, f: number, at_: (f: number) => GfPosed) => Has) => (p: GfPosed, f: number, m: Move): GfPosed => {
  const bare: Move = { ...m, also: undefined }, bones = (g: number): GfPosed => poseBare(bare, m, g), h = has(p, f, bones), up = toss && f > toss.from && f < toss.to;
  return { ...p, arena: h.arena, ...(h.open ? { open: h.open } : {}), ...(up ? { swords: p.swords.filter((w) => w.hand !== 'R'), air: sword(bones, toss, f) } : {}), ...(up && h.grip ? { s: { ...p.s, point: h.grip } } : {}) };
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
  const w = tridentWorn(p), h = p.s.handL, in_ = (g: number): V3 => norm([-0.5 - 0.1 * g, -0.72, 0.5]);
  if (f < HIT_C) { const c = comes(p, f, HIT_C, at_(HIT_C).s.handL, [-150, 210, 0]), way = about(in_(0), norm([0.72, -0.5, 0.1]), (HIT_C - f) * 52); return { arena: [{ what: 'trident', at: c, way, flat: sq([-0.7, 0.7, 0.2], way) }], open: f < HIT_C - 0.5 ? 'L' : undefined }; }
  // (in his hand: its swing goes on behind his head, and there it lies)
  const u = step(HIT_C + 1.5, 14, f), way = slerp(in_(0), w.way, u), hold = at3(h, way, 0);
  return { arena: [{ what: 'trident', at: lerp3(hold, w.at, step(HIT_C + 2.5, 14.5, f)), way, flat: norm(lerp3(sq([-0.7, 0.7, 0.2], way), sq(w.flat, way), u)), lit: f > 14 }] };
});
/** The net gathered in a hand: a tail of it, `long`, as wide as `wide` at its rim, along `way`. */
const gathered = (hand: V3, way: V3, long: number, wide: number, spin: number, flap = 0): Thing & { what: 'net' } => {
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
  for (let i = 1; i <= 16; i++) { const q = i / 16, w = norm(add(about(last, d, -58 * q * (1 - u)), mul(add(d, [0, 0, -1.1 - 2 * u]), 0.35 + q * u))); line.push(at3(line[line.length - 1], w, left / 16)); }
  return { arena: [{ what: 'chain', line, on: f > T + 3 ? lerp3(el, ha, 0.4) : undefined }] };
});

// --- THE TRIDENT, HURLED
const TRI = { toss: { from: 2, to: 28, high: 76, over: 3 }, grip: 6, hit: 14, n: 35, far: 44 } as const;
/** How his sword lies as it goes up and as it comes back. */
const UP: P = { px: 0.3, py: -0.6, pz: -4.4, yaw: 14, pitch: -3, roll: 2, twist: -19, bend: -7, side: -3, faceTurn: 0, faceUp: 6, rhx: 8, rhy: -11, rhz: -11.5, re: 6, wAz: -10, wEl: 40 };
const BACK: P = { wAz: -14, wEl: 40 };
const K_TRI: Key[] = [
  k(0, {}), k(2, { ...UP }, true),
  // (the hand goes on up, over his shoulder, and has it)
  k(6, { ...BACK, px: -1, py: -1, pz: -4.8, yaw: -6, pitch: -4, roll: 0, twist: -16, bend: -6, side: 6, faceTurn: 0, faceUp: 5, lhx: 9, lhy: 12, lhz: -9, le: 10, sAz: 50, sEl: 8, lAz: 30, lEl: 0, rhx: 1, rhy: -8, rhz: 9, re: 80, rfx: 1, rfy: -8, rfz: 2.6, rfp: -4, rft: -20, lfx: 2, lfy: 8, lft: 30, lfz: 0, lk: 26, rk: -22 }, true),
  k(9, { ...BACK, px: -6, py: -1, pz: -6.4, yaw: -34, pitch: -8, roll: 0, twist: -30, bend: -9, side: 10, faceTurn: 0, faceUp: 5, lhx: 15, lhy: 9, lhz: 0, le: 20, sAz: 44, sEl: 10, lAz: 6, lEl: 10, rhx: -7, rhy: -11, rhz: 15.4, re: 100, rfx: -8, rfy: -7, rfz: 1.4, rfp: 6, rft: -44, lfx: 9, lfy: 7, lfz: 3, lfp: -10, lft: 14, lk: 14, rk: -36 }, true),
  k(12, { ...BACK, px: -11, py: -1, pz: -9, yaw: -56, pitch: -12, roll: 0, twist: -42, bend: -12, side: 15, faceTurn: 0, faceUp: 6, lhx: 19, lhy: 7, lhz: 5, le: 20, sAz: 62, sEl: 14, lAz: 0, lEl: 14, rhx: -11, rhy: -9.6, rhz: 16, re: 74, rfx: -14, rfy: -6, rfz: 0, rfp: 0, rft: -56, lfx: 16, lfy: 7, lfz: 6, lfp: -20, lft: 6, lk: 8, rk: -46 }),
  k(13, { ...BACK, px: 4, py: -0.5, pz: -8, yaw: -6, pitch: 0, roll: 0, twist: -38, bend: -14, side: 9, faceTurn: 0, faceUp: 6, lhx: 11, lhy: 15, lhz: 1, le: 10, sAz: 88, sEl: 12, lAz: 60, lEl: 6, rhx: -10, rhy: -9, rhz: 17, re: 74, rfx: -14, rfy: -6, rfz: 2, rfp: 24, rft: -34, lfx: 22, lfy: 7, lfz: 0, lfp: -6, lft: 4, lk: 6, rk: -22 }, true),
  k(14, { ...BACK, px: 21, py: 0, pz: -10, yaw: 40, pitch: 24, roll: 0, twist: 30, bend: 8, side: -2, faceTurn: 0, faceUp: 2, lhx: -9, lhy: 15, lhz: -4, le: 0, sAz: 122, sEl: 8, lAz: 130, lEl: -16, rhx: 20, rhy: 0, rhz: 6.4, re: 20, rfx: -12, rfy: -6, rfz: 6, rfp: 54, rft: -12, lfx: 23, lfy: 7, lft: 6, lk: 10, rk: -4 }, true),
  // (the arm falls on across him and the back leg comes through after it)
  k(16, { ...BACK, px: 24, py: 1, pz: -11.4, yaw: 52, pitch: 27, roll: 0, twist: 44, bend: 12, side: -6, faceTurn: 0, faceUp: 4, lhx: -12, lhy: 13, lhz: 0, le: 0, sAz: 134, sEl: 10, lAz: 150, lEl: -10, rhx: 15.6, rhy: 11, rhz: -4, re: 24, rfx: -6, rfy: -7, rfz: 9, rfp: 58, rft: -4, lfx: 23, lfy: 7, lft: 10, lk: 14, rk: 0 }, true),
  k(21, { ...BACK, px: 20, py: 0.4, pz: -10, yaw: 38, pitch: 17, roll: 0, twist: 32, bend: 7, side: -4, faceTurn: 0, faceUp: 6, lhx: -8, lhy: 14.6, lhz: -5, le: 0, sAz: 110, sEl: 10, lAz: 126, lEl: -14, rhx: 10.6, rhy: 9, rhz: -11, re: 14, rfx: 17, rfy: -9, rfz: 4, rfp: 6, rft: -8, lfx: 15, lfy: 7.6, lft: 24, lfp: 18, lfz: 1.6, lk: 22, rk: -6 }, true),
  // (he comes up, and holds his hand out to the side, and it falls into it)
  k(26, { ...BACK, px: 10, py: -1, pz: -6, yaw: 20, pitch: 4, roll: 2, twist: 0, bend: -6, side: -3, faceTurn: 16, faceUp: 11, lhx: 0, lhy: 15, lhz: -11, le: -6, sAz: 74, sEl: 8, lAz: 92, lEl: -14, rhx: 11, rhy: -8, rhz: -9, re: 10, rfx: 16, rfy: -9, rfz: 1, rfp: -6, rft: -13, lfx: 4, lfy: 8.6, lft: 36, lfp: 8, lfz: 1, lk: 30, rk: -12 }, true),
  k(28, { ...BACK, px: 5, py: -1.4, pz: -4.6, yaw: 16, pitch: 0, roll: 3, twist: -10, bend: -8, side: -5, faceTurn: 20, faceUp: 12, lhx: 2, lhy: 15, lhz: -14, le: -14, sAz: 62, sEl: 7, lAz: 88, lEl: -15, rhx: 9.6, rhy: -12.6, rhz: -7, re: 10, rfx: 11, rfy: -9, rfz: 1.4, rfp: -4, rft: -15, lfx: -1, lfy: 9, lft: 37, lfp: 0, lfz: 0, lk: 31, rk: -14 }, true),
  k(35, {}),
];
const triAim = track([[TRI.grip, 78], [9, 46], [12, 13], [13, 11], [14, 0]]);
const tridentGoes = armed(TRI.toss, (p, f, at_) => {
  const w = tridentWorn(p), s = p.s, flat = (way: V3): V3 => sq([0, 1, 0.25], way);
  if (f <= TRI.grip) return { arena: [w], open: f > 2.5 ? 'R' : undefined, grip: w.way };
  if (f <= TRI.hit) {
    // (out of its sling, point over his shoulder, and down level at them; it slides through his fist till he has it by the middle)
    const u = step(TRI.grip, 11, f), g5 = at_(TRI.grip), w5 = tridentWorn(g5), off = sub(w5.at, g5.s.handR), aim = heading(0, triAim(f)[0]), way = slerp(w.way, aim, u), slide = (off[0] * w5.way[0] + off[1] * w5.way[1] + off[2] * w5.way[2]) * (1 - step(TRI.grip, 12, f)) + 9 * step(8, 12, f);
    return { arena: [{ what: 'trident', at: at3(s.handR, way, slide), way, flat: norm(lerp3(sq(w.flat, way), flat(way), Math.min(1, u * 3))) }], grip: way };
  }
  const h = at_(TRI.hit).s.handR, way = heading(0, 0), c = at3(h, way, 9 + TRI.far * (f - TRI.hit));
  return { arena: c[0] < TILE * 9 ? [{ what: 'trident', at: [c[0], c[1], c[2] - 2.6 * (f - TRI.hit)], way, flat: about(flat(way), way, 9 * Math.sin((f - TRI.hit) * 1.3)) }] : [], grip: p.s.point, open: f < TRI.toss.to ? 'R' : undefined };
});

// --- THE NET, CAST
const NET = { toss: { from: 2, to: 33, high: 84, over: 3 }, grip: 6, hit: 19, n: 39, lands: 28, wide: 2.5 * TILE } as const;
const K_NET: Key[] = [
  k(0, {}), k(2, { ...UP }, true),
  // (across to his left shoulder, and has it)
  k(6, { ...BACK, px: 0, py: 0.6, pz: -6, yaw: 18, pitch: 2, roll: 0, twist: 3, bend: 2, side: -4, faceTurn: 0, faceUp: 4, lhx: 3, lhy: 14, lhz: -17, le: -14, sAz: 60, sEl: 8, lAz: 84, lEl: -14, rhx: 12, rhy: 10, rhz: -4.6, re: 20, rfx: 4, rfy: -9, rft: -14, rk: -14, lk: 32 }, true),
  k(10, { ...BACK, px: 0, py: 1.4, pz: -3.6, yaw: 10, pitch: -4, roll: -3, twist: 2, bend: -8, side: -10, faceTurn: 0, faceUp: 6, lhx: 5, lhy: 15, lhz: -12, le: -4, sAz: 62, sEl: 8, lAz: 76, lEl: -8, rhx: 9, rhy: 9, rhz: 13, re: 50, rfx: 3, rfy: -9, rfz: 1.4, rfp: 0, rft: -18, rk: -16, lk: 30 }, true),
  // (once round over his head: the hips go round under it)
  k(14, { ...BACK, px: -5, py: 1, pz: -3.6, yaw: -5, pitch: -7, roll: 0, twist: -12, bend: -12, side: 0, faceTurn: 0, faceUp: 6, lhx: 12, lhy: 12, lhz: -5, le: 10, sAz: 54, sEl: 10, lAz: 50, lEl: 4, rhx: -2.4, rhy: 1.6, rhz: 18.6, re: 100, rfx: 2, rfy: -8, rfz: 3, rfp: -10, rft: -18, rk: -14, lk: 28 }, true),
  k(17, { ...BACK, px: -9, py: -1, pz: -6, yaw: -44, pitch: -9, roll: 0, twist: -40, bend: -10, side: 12, faceTurn: 0, faceUp: 5, lhx: 18, lhy: 7, lhz: 1, le: 20, sAz: 52, sEl: 12, lAz: 12, lEl: 12, rhx: -11, rhy: -9, rhz: 13, re: 74, rfx: 6, rfy: -7, rfz: 5, rfp: -14, rft: -16, rk: -14, lk: 24, lfx: -10, lfy: 7, lft: 34 }, true),
  // (he stands up into it, tall, on the front foot and the toes of the other, the arm high after it)
  k(19, { ...BACK, px: 15, py: 0, pz: -2.6, yaw: 32, pitch: 7, roll: 0, twist: 32, bend: -4, side: -6, faceTurn: 0, faceUp: 6, lhx: -4, lhy: 17, lhz: -4, le: 0, sAz: 104, sEl: 8, lAz: 118, lEl: -10, rhx: 17.6, rhy: 0, rhz: 11.4, re: 30, rfx: 19, rfy: -7, rfz: 0, rfp: 0, rft: -4, rk: -2, lfx: -8, lfy: 6, lft: 44, lfp: 50, lfz: 4.8, lk: 22 }, true),
  // (the hand stays out after it, open, and sinks)
  k(22, { ...BACK, px: 17, py: 0.6, pz: -4, yaw: 42, pitch: 9, roll: 0, twist: 40, bend: -3, side: -7, faceTurn: 0, faceUp: 5, lhx: -7, lhy: 16, lhz: -5, le: 0, sAz: 114, sEl: 8, lAz: 130, lEl: -12, rhx: 18, rhy: 6, rhz: 6, re: 30, rfx: 19, rfy: -7, rft: -4, rk: 0, lfx: -8, lfy: 6, lft: 48, lfp: 52, lfz: 5, lk: 24 }, true),
  k(28, { ...BACK, px: 10, py: -0.4, pz: -4, yaw: 24, pitch: 2, roll: 2, twist: 8, bend: -7, side: -5, faceTurn: 12, faceUp: 9, lhx: -2, lhy: 15.6, lhz: -10, le: -4, sAz: 80, sEl: 8, lAz: 100, lEl: -12, rhx: 14, rhy: -4, rhz: -4, re: 10, rfx: 15, rfy: -8, rfz: 1, rfp: -6, rft: -10, rk: -9, lfx: -6, lfy: 7.6, lft: 42, lfp: 20, lfz: 1.8, lk: 29 }, true),
  k(33, { ...BACK, px: 4, py: -1.5, pz: -4.2, yaw: 16, pitch: -1, roll: 3.4, twist: -13, bend: -9, side: -6, faceTurn: 20, faceUp: 12, lhx: 2, lhy: 15, lhz: -14, le: -14, sAz: 62, sEl: 7, lAz: 88, lEl: -15, rhx: 9, rhy: -14, rhz: -5, re: 10, rfx: 9, rfy: -9, rfz: 1, rfp: -5, rft: -14, rk: -14, lfx: -5, lfy: 9, lft: 39, lk: 31 }, true),
  k(39, {}),
];
/** The way the net hangs from his fist as it goes round: degrees to his left, up; how long its tail, how wide open. */
const netWay = track([[6, 60, -56, 20, 6], [8, 96, -56, 32, 9], [10, 146, -24, 40, 14], [12, 196, 0, 44, 19], [14, 242, 6, 46, 23], [17, 312, 4, 46, 28], [18, 344, 6, 42, 32], [19, 372, 6, 38, 38]]);
/** Where it comes down: so far ahead of him, tiles. */
export const NET_AT = { far: 3.6 };
const netGoes = armed(NET.toss, (p, f, at_) => {
  const s = p.s;
  if (f <= NET.grip) return { arena: [netWorn(p)], open: f > 2.5 && f < 5.5 ? 'R' : undefined, grip: p.s.upper[2] };
  if (f <= NET.hit) { const [az, el, long, wide] = netWay(f), way = heading(az, el); return { arena: [gathered(s.handR, way, long, wide, f * 0.5, 4)], grip: mul(way, -1) }; }
  return { arena: [netFlies(at_(NET.hit).s.handR, f - NET.hit, NET.lands - NET.hit)], open: f < NET.toss.to ? 'R' : undefined };
});
/** THE NET ON ITS WAY AND DOWN: `n` pictures out of his hand, `all` till it lies. It opens as it turns, comes flat over them and falls, its rim first; `over`: who stands under it, [x, y, how high]. */
export function netFlies(from: V3, n: number, all: number, over: readonly (readonly [number, number, number])[] = []): Thing & { what: 'net' } {
  const u = clamp(n / all), R = 22 + (NET.wide - 22) * Math.pow(u, 0.72), to: V3 = [NET_AT.far * TILE, 0, 0], c: V3 = [from[0] + 24 + (to[0] - from[0] - 24) * u, from[1] * (1 - u), (from[2] + 4) * (1 - u) + 74 * 4 * u * (1 - u) * 0.42], down_ = clamp((n - all) / 3), tilt = 62 * (1 - u) ** 1.1, spin = 1.6 + u * 2.1 * (2 - u), dome = 30 * (1 - u) + 20 * u * (1 - down_);
  const high = (x: number, y: number): number => over.reduce((h, [a, b, z]) => Math.max(h, z * Math.exp(-(((x - a) ** 2 + (y - b) ** 2) / 260))), 0);
  return { what: 'net', cords: 14, thick: 0.62, of: (r, a) => {
    const g = a + spin, w = 1 + 0.05 * Math.sin(a * 3 + 1) + 0.05 * (1 - u) * Math.sin(a * 5 + n), v = about([Math.cos(g) * r * R * w, Math.sin(g) * r * R * w, dome * (1 - r * r)], [0, 1, 0], -tilt), q: V3 = [c[0] + v[0], c[1] + v[1], c[2] + v[2]], floor = 0.9 + high(q[0], q[1]) * (0.35 + 0.65 * Math.min(1, n / all));
    return [q[0], q[1], Math.max(floor, q[2])];
  } };
}

// --- THE CHAIN: lashed half round ahead of him, and hauled in
const CH = { toss: { from: 2, to: 36, high: 92, over: 4 }, loose: 4, hit: 15, drops: 32, n: 42, long: 5 * TILE } as const;
const K_CHAIN: Key[] = [
  k(0, {}), k(2, { ...UP }, true),
  // (he shakes it off his arm, out and back past his hip)
  k(6, { ...BACK, px: -1, py: -1, pz: -6, yaw: -10, pitch: 0, roll: 0, twist: -22, bend: 0, side: 4, faceTurn: 0, faceUp: 5, lhx: 10, lhy: 12, lhz: -7, le: 4, sAz: 56, sEl: 8, lAz: 50, lEl: 0, rhx: 3, rhy: -18.6, rhz: -8, re: 0, rfx: 4, rfy: -8, rfz: 1.6, rfp: -6, rft: -16, rk: -14, lk: 30 }, true),
  k(10, { ...BACK, px: -7, py: -1, pz: -8, yaw: -42, pitch: -5, roll: 0, twist: -44, bend: -4, side: 9, faceTurn: 0, faceUp: 4, lhx: 17, lhy: 8, lhz: -1, le: 14, sAz: 54, sEl: 9, lAz: 20, lEl: 7, rhx: -13, rhy: -14.6, rhz: -3, re: 14, rfx: 5, rfy: -7, rfz: 3.6, rfp: -12, rft: -16, lfx: -10, lfy: 7, lft: 34, rk: -14, lk: 26 }, true),
  k(13, { ...BACK, px: -11, py: -1, pz: -9.6, yaw: -56, pitch: -9, roll: 0, twist: -52, bend: -8, side: 11, faceTurn: 0, faceUp: 4, lhx: 19, lhy: 5, lhz: 2, le: 20, sAz: 56, sEl: 10, lAz: 8, lEl: 10, rhx: -16.6, rhy: -9, rhz: 6, re: 50, rfx: 8, rfy: -6.4, rfz: 5, rfp: -14, rft: -16, lfx: -12, lfy: 6, lft: 30, rk: -14, lk: 22 }),
  k(14, { ...BACK, px: 1, py: -1, pz: -11, yaw: -16, pitch: 4, roll: 0, twist: -36, bend: 2, side: 6, faceTurn: 0, faceUp: 3, lhx: 10, lhy: 14, lhz: 1, le: 10, sAz: 84, sEl: 9, lAz: 60, lEl: 4, rhx: -6, rhy: -19, rhz: 3, re: 30, rfx: 20, rfy: -9, rfz: 2, rfp: -10, rft: -8, lfx: -13, lfy: 8, lft: 42, lfp: 20, lfz: 1.8, rk: -8, lk: 30 }, true),
  // (low and wide: the lash goes out at their knees)
  k(15, { ...BACK, px: 14, py: 0, pz: -17, yaw: 28, pitch: 20, roll: 0, twist: 24, bend: 10, side: 2, faceTurn: 0, faceUp: 2, lhx: -5, lhy: 17, lhz: 3, le: 0, sAz: 108, sEl: 10, lAz: 124, lEl: 8, rhx: 19.6, rhy: -4, rhz: -3, re: 20, rfx: 30, rfy: -11, rft: -8, lfx: -15, lfy: 10, lft: 54, lfp: 34, lfz: 3, rk: -6, lk: 40 }, true),
  k(18, { ...BACK, px: 15, py: 3, pz: -18, yaw: 44, pitch: 18, roll: 0, twist: 38, bend: 10, side: -2, faceTurn: 10, faceUp: 3, lhx: -8, lhy: 16, lhz: 2, le: 0, sAz: 122, sEl: 10, lAz: 136, lEl: 6, rhx: 14, rhy: 11, rhz: -3, re: 40, rfx: 30, rfy: -11, rft: -2, lfx: -15, lfy: 10, lft: 60, lfp: 36, lfz: 3.2, rk: 2, lk: 42 }, true),
  // (the left hand takes it behind the right, and he sits back into it with all he has)
  k(23, { ...BACK, px: 11, py: 4, pz: -15, yaw: 40, pitch: 13, roll: 0, twist: 30, bend: 10, side: -2, faceTurn: 12, faceUp: 2, lhx: 7, lhy: 9, lhz: -14, le: -10, sAz: 128, sEl: -20, lAz: 138, lEl: 24, rhx: 17, rhy: 8, rhz: -6, re: 24, rfx: 26, rfy: -10, rft: 2, lfx: -11, lfy: 10, lft: 58, lfp: 14, lfz: 1.3, rk: 2, lk: 44 }, true),
  k(27, { ...BACK, px: 0, py: 4, pz: -17.4, yaw: 32, pitch: -6, roll: 0, twist: 16, bend: 4, side: -2, faceTurn: 8, faceUp: 4, lhx: -3, lhy: 11, lhz: -14, le: 10, sAz: 140, sEl: -14, lAz: 150, lEl: 20, rhx: 14, rhy: 1, rhz: -8, re: 24, rfx: 25, rfy: -10, rfp: -10, rfz: 0.6, rft: -2, lfx: -10, lfy: 10, lft: 54, lfp: 0, lfz: 0, rk: -4, lk: 42 }, true),
  k(31.5, { ...BACK, px: -8, py: 3, pz: -18.4, yaw: 24, pitch: -17, roll: 0, twist: 2, bend: -4, side: -2, faceTurn: 6, faceUp: 6, lhx: -12, lhy: 11, lhz: -9, le: 20, sAz: 150, sEl: -8, lAz: 160, lEl: 14, rhx: 8, rhy: 0, rhz: -11, re: 24, rfx: 23, rfy: -10, rfp: -18, rfz: 1.2, rft: -6, lfx: -10, lfy: 10, lft: 50, rk: -8, lk: 40 }),
  // (and lets it drop: they are at his feet)
  k(36, { ...BACK, px: -1, py: -1, pz: -8, yaw: 16, pitch: -5, roll: 3, twist: -16, bend: -8, side: -2, faceTurn: 14, faceUp: 11, lhx: 0, lhy: 14, lhz: -12, le: -4, sAz: 84, sEl: 4, lAz: 104, lEl: -4, rhx: 9, rhy: -13, rhz: -6, re: 10, rfx: 13, rfy: -9.4, rfz: 2.4, rfp: -12, rft: -13, lfx: -7, lfy: 9.6, lft: 41, rk: -13, lk: 34 }, true),
  k(42, {}),
];
/** The chain's way out of his fist: degrees to his left, up; how long it is; how many pictures its end comes after his hand; how far it hangs through. */
const chainWay = track([[4, -60, -76, 34, 0.6, 0], [7, -130, -56, 60, 2, 0], [10, -176, -16, 92, 3.4, 0], [13, -214, 34, 124, 4.4, 0], [14, -108, 10, 166, 2.6, 0], [15, 0, -5, CH.long, 0.1, 0], [16, 32, -6, CH.long, 0.5, 0], [17, 56, -7, CH.long, 0.7, 2], [19, 82, -9, CH.long, 0.5, 6], [23, 72, -10, 188, 0.1, 9], [27, 46, -13, 120, 0, 6], [31, 22, -22, 52, 0, 3], [33, 18, -40, 44, 0, 2]]);
function chainLine(hand: V3, f: number): V3[] {
  const [, , long, late, sag] = chainWay(f), line: V3[] = [hand], N = 64;
  for (let i = 1; i <= N; i++) { const u = i / N, [az, el] = chainWay(f - late * u ** 0.9), q = at3(line[i - 1], heading(az, el), long / N); line.push([q[0], q[1], Math.max(1.6, q[2] - (sag * (u < 0.5 ? 1 : -1) * 2) / N)]); }
  return line;
}
const chainGoes = armed(CH.toss, (p, f, at_) => {
  const s = p.s, heap = (from: V3, u: number): V3[] => Array.from({ length: 40 }, (_, i): V3 => { const g = i * 0.52, r = 7 + 5 * Math.sin(i * 0.9) + i * 0.16, to: V3 = [24 + Math.cos(g) * r, 4 + Math.sin(g) * r, 1.8 + 1.6 * ((i * 7) % 3)], k0 = clamp(u * 1.6 - i * 0.012); return lerp3(at3(from, [0.55, 0.1, -0.8], i * 1.1), to, k0 * k0); });
  if (f <= CH.loose) return { arena: [chainWorn(p)], grip: norm(sub(s.handR, s.elbowR)) };
  if (f < 7) { // (the turns run off his arm)
    const u = (f - CH.loose) / 3, on = chainWorn(p, [0, 0, 0], 3 * (1 - u) + 0.05).line.slice(0, -4).reverse();
    return { arena: [{ what: 'chain', line: [...on.slice(0, 1), ...chainLine(s.handR, f)] }, ...(u < 0.7 ? [{ what: 'chain' as const, line: on, on: lerp3(s.elbowR, s.handR, 0.4), tail: true }] : [])], grip: heading(...(chainWay(f).slice(0, 2) as [number, number])) };
  }
  if (f < CH.drops) {
    // (hauled, it runs through both his fists: out of the right one to them, its end behind the left one)
    const two = f >= 21.5, line = chainLine(s.handR, f), b = norm(sub(s.handL, s.handR));
    return { arena: [{ what: 'chain', line: two ? [at3(s.handL, norm([b[0], b[1], -0.9]), 13), s.handL, ...line] : line }], grip: two ? b : heading(...(chainWay(f).slice(0, 2) as [number, number])) };
  }
  return { arena: [{ what: 'chain', line: heap(at_(CH.drops - 1).s.handR, (f - CH.drops) / 5) }], open: f < CH.toss.to ? 'R' : undefined };
});

const both = (name: string, n: number, keys: Key[], more: Partial<Move>): Record<string, Move> => ({ [name]: mv(n, keys, more), [`two_${name}`]: mv(n, keys, { ...more, arms: 'two' }) });
export const CROWD: Record<string, Move> = {
  ...TAPS,
  ...both('catch_trident', 25, CATCH_L, { order: [HIT_C], also: catchTrident }), ...both('catch_net', 25, CATCH_L, { order: [HIT_C], also: catchNet }), ...both('catch_chain', 25, CATCH_R, { order: [HIT_C], also: catchChain }),
  ...both('hold_trident', TRI.n, K_TRI, { hit: TRI.hit, order: [TRI.hit], also: tridentGoes }), ...both('hold_net', NET.n, K_NET, { hit: NET.hit, order: [NET.hit], also: netGoes }), ...both('hold_chain', CH.n, K_CHAIN, { hit: CH.hit, order: [CH.hit], also: chainGoes }),
};
