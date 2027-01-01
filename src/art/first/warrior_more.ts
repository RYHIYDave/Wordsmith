// THE REST OF WHAT THE WARRIOR DRAWN LARGE DOES (art/first/warrior_blows.ts has his chain of the great sword, art/warrior_first_moves.ts his guard, his runs, his roll, how he is struck and how he falls):
//   THE GREAT SWORD   WHIRLWIND: low and wide, knees bent, the sword at full arm's length, all of him leaning back against its weight; LUNGE: couched at his hip, and out, one line from his
//                     back heel to the point
//   THE WARHAMMER     three blows at whoever stands there, none of them at the floor: from the side, up from below, down on the head; EARTHQUAKE: one turn with it, and the one slam he has;
//                     BULL RUSH: head down, the great shoulder first, the maul trailing
//   THE BATTLE AXE    the Thrower: two chops, then it leaves his hand and comes back to it; AXE THROW over the head with both hands; AXE CYCLONE: an axe in each hand, one turn, and both are away
// Keys as in warrior_blows.ts: what is not said is his guard with that weapon. `turn`: how far all of him has gone round on the spot (to his left), said apart, so that a pose in a turn is the pose.
import { WF_BODY, hangCoat, clothNow, inHand, onArm, paintFirst, sideCam, swordOf } from '../warrior_first';
import type { ArmOf, Coat, HeldAt } from '../warrior_first';
import { WF_MOVES, WF_REST, aroundAt, drape, skeletonAt } from '../warrior_first_moves';
import type { WfMove } from '../warrior_first_moves';
import { FRIEND_RIM } from '../hero3_knight';
import type { WuSide } from '../warrior_up';
import { aimFor, bonesAt, solve } from '../skeleton';
import type { Bones, Key3, Skeleton, V3 } from '../skeleton';
import { layBrush, laySplinters, onEdge } from './stroke';
import { Form, add, at3, clamp, len, norm, paint, sub, tones } from '../first_paint';
import type { Painted, Stuff } from '../first_paint';
import { hash } from '../kit';
import { GL0, L, LB, Q, RB, at, flow, hold as held, onToes, pointOf, stepped } from './warrior_blows';
import type { P } from './warrior_blows';

const B0 = WF_BODY, FR = 1 / 30, D = Math.PI / 180;
export type ArmKind = 'sword' | 'axe' | 'hammer';
/** HIS GUARD WITH A HEAVY HEAD: the same stand as with the sword; the haft trails back behind him and rises a little, the head behind him at the height of his chest, its edge at the floor. */
export const HEAVY_REST: Bones = { ...WF_REST, rhIn: 2, rhx: -3.4, rhy: -16.4, rhz: 30, lhIn: 3, lhx: -12.4, lhy: 0, lhz: 0, le: 12, re: 8, wAz: 163, wEl: 17, wRoll: 180 };
export const restOf = (k: ArmKind): Bones => (k === 'sword' ? WF_REST : HEAVY_REST);

export interface More {
  name: string; arm: ArmKind; keys: readonly Key3[]; n: number; fps: number; hit?: number; loop?: boolean;
  /** how far he has gone round on the spot at a picture (degrees to his left) */
  turn?: (f: number) => number;
  /** the air he moves through (lengths a second, his own ways) */
  wind?: V3;
  /** his hands are empty at a picture (the axe is out); what his left hand holds (the second axe) */
  empty?: (f: number) => boolean;
  two?: readonly (readonly [number, number, number, number])[];  // [picture, its way round, up, its roll], his own ways; held from the first of them to the last
  /** his open hands */
  limp?: (f: number) => readonly [number, number];
  /** the stroke: by picture, since when it is seen, how much of it is left; where along the weapon it begins (a share) */
  stroke?: Readonly<Record<number, readonly [number, number]>>; inner?: number; tail?: number; seed?: number;
  /** how its coat hangs as it begins: after which move, at which picture */
  /** a thrust: a wedge of light drawn back from its point, by picture, so long */
  wedge?: Readonly<Record<number, number>>;
  after?: { move: string; f: number };
  answer?: Record<string, unknown>; stride?: number;
}
/** The second axe in his left hand at a picture. */
export function secondOf(m: More, f: number, s: Skeleton): HeldAt | null {
  const q = m.two;
  if (!q || f < q[0][0] - 1e-6 || f > q[q.length - 1][0] + 1e-6) return null;
  let i = 0;
  while (i < q.length - 2 && f > q[i + 1][0]) i++;
  const a = q[i], b = q[Math.min(q.length - 1, i + 1)], u = b === a ? 0 : clamp((f - a[0]) / (b[0] - a[0])), e = u * u * (3 - 2 * u), v = [1, 2, 3].map((x) => a[x] + (b[x] - a[x]) * e), g = (m.turn?.(f) ?? 0) + v[0];
  const d: V3 = [Math.cos(v[1] * D) * Math.cos(g * D), Math.cos(v[1] * D) * Math.sin(g * D), Math.sin(v[1] * D)], up = norm([-d[2] * d[0], -d[2] * d[1], 1 - d[2] * d[2]], [1, 0, 0]), r = v[2] * D, x: V3 = [up[1] * d[2] - up[2] * d[1], up[2] * d[0] - up[0] * d[2], up[0] * d[1] - up[1] * d[0]];
  return { at: s.handL, point: d, across: [0, 1, 2].map((k) => up[k] * Math.cos(r) + x[k] * Math.sin(r)) as unknown as V3 };
}
const turnedBy = (p: V3, c: number, s: number): V3 => [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]];
/** All of him gone round on the spot. */
export function spun(s: Skeleton, deg: number): Skeleton {
  if (!deg) return s;
  const c = Math.cos(deg * D), n = Math.sin(deg * D), go = (v: unknown): unknown => (Array.isArray(v) ? (typeof v[0] === 'number' && v.length === 3 ? turnedBy(v as unknown as V3, c, n) : v.map(go)) : v);
  return Object.fromEntries(Object.entries(s).map(([k, v]) => [k, go(v)])) as unknown as Skeleton;
}
export const moreSkeleton = (m: More, f: number): Skeleton => spun(solve(B0, bonesAt(m.keys, restOf(m.arm), f / m.fps)), m.turn?.(f) ?? 0);

// --- how a pose is said ---------------------------------------------------------------------------------------------------------------------------
/** THE EDGE LEADS: as fast as the head goes, it is turned till its edge (a maul's face) looks the way it goes; slow, it lies in his hands as his pose says. `both`: either edge may (a sword). */
function edged(keys: readonly Key3[], rest: Bones, both = false, ready = 1): Key3[] {
  const N = keys.length, R0 = both ? 180 : 360, far = both ? 40 : 35, mid = keys.map((k) => { const q = { ...rest, ...k.pose } as Bones, d = pointOf(q); return [q.rhx + d[0] * far, q.rhy + d[1] * far, q.rhz + d[2] * far] as V3; });
  const near = (v: number, to: number): number => v + R0 * Math.round((to - v) / R0), past = (q: Bones): number => (Math.cos(q.wEl * D) < 0 ? 180 : 0), dt = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  let last = rest.wRoll;
  // (wound up, the edge looks the way it is going to go: from there the strike need not turn it)
  const way = (i: number): V3 => sub(mid[Math.min(N - 1, i + 1)], mid[Math.max(0, i - 1)]), fast = both ? -1 : mid.findIndex((_, i) => i < N - 1 && len(way(i)) / ((keys[Math.min(N - 1, i + 1)].at - keys[Math.max(0, i - 1)].at) / FR) > 34), will = fast > 6 ? way(Math.min(N - 2, fast + 1)) : null;
  return keys.map((k, i) => {
    const q = { ...rest, ...k.pose } as Bones, d = pointOf(q), a = Math.max(0, i - 1), b = Math.min(N - 1, i + 1), v = sub(mid[b], mid[a]), m = dt(v, d), across: V3 = [v[0] - d[0] * m, v[1] - d[1] * m, v[2] - d[2] * m];
    const speed = len(across) / Math.max(1e-6, (keys[b].at - keys[a].at) / FR), w = both ? clamp((speed - 4) / 12) : clamp((speed - 20) / 14), want = near(aimFor(d, across).wRoll + past(q), last), own = near(q.wRoll ?? 0, last);
    const u = will && i < fast ? ready * clamp((i - 3) / (fast * 0.5)) : 0, lies = own + (u > 0 ? (near(aimFor(d, will!).wRoll + past(q), own) - own) * u * u * (3 - 2 * u) : 0);
    const aim = lies + (near(want, lies) - lies) * w * w * (3 - 2 * w), most = 26, turn = clamp(near(aim, last) - last, -most, most);
    last = speed > 34 ? near(aim, last) : last + turn;
    return { ...k, pose: { ...k.pose, wRoll: last + past(q) } };
  });
}
/** All keys on one smooth way. His left hand on the haft is told along it (lhIn 3), off it on the floor's measure (2): between two keys on it, it stays on it; from one to the other it goes over smoothly. */
function smooth(rest: Bones, keys: readonly Key3[]): Key3[] {
  const full = keys.map((q) => ({ ...q, pose: { ...rest, ...q.pose } as Bones })), on = full.map((q) => q.pose.lhIn === 3);
  if (on.every((x) => x) || on.every((x) => !x)) return flow(full, FR / 2, rest);
  const gripped = flow(full, FR / 2, rest), free = flow(full.map((q, i) => { if (!on[i]) return q; const d = pointOf(q.pose), p = q.pose; return { ...q, pose: { ...p, lhIn: 2 as const, lhx: p.rhx + d[0] * p.lhx, lhy: p.rhy + d[1] * p.lhx, lhz: p.rhz + d[2] * p.lhx } }; }), FR / 2, rest);
  return free.map((q, j) => { let i = 0; while (i < full.length - 2 && q.at > full[i + 1].at + 1e-9) i++; if (!(on[i] && on[i + 1])) return q; const g = gripped[j].pose as Bones, a = full[i].pose.lhx, b = full[i + 1].pose.lhx, u = clamp((q.at - full[i].at) / Math.max(1e-9, full[i + 1].at - full[i].at)); return { ...q, pose: { ...q.pose, lhIn: 3 as const, lhx: a + (b - a) * u, lhy: 0, lhz: 0, le: g.le } }; });
}
const lay = (k: ArmKind, keys: readonly Key3[]): Key3[] => edged(smooth(restOf(k), keys), restOf(k), k === 'sword', k === 'axe' ? 0.55 : 1);
/** (at rest in his hands an edge, a maul's face, hangs down; told over the top, past straight up, it looks the way it will come down) */
const hold = (x: number, y: number, z: number, az: number, el: number, roll = 180): P => held(x, y, z, az, el, roll);
/** The same place told over the top: for a head that goes over him and not round him. */
const ov = (p: P): P => ({ ...p, wAz: p.wAz! + 180, wEl: 180 - p.wEl! }), un = (p: P): P => ({ ...p, wAz: p.wAz! - 180, wEl: 180 - p.wEl! });
const S0 = WF_REST, H0 = HEAVY_REST;
/** The feet of his guard. */
const GL: P = { lfx: S0.lfx, lfy: S0.lfy, lfz: S0.lfz, lfp: S0.lfp, lft: S0.lft, lk: S0.lk }, GR: P = { rfx: S0.rfx, rfy: S0.rfy, rfz: S0.rfz, rfp: S0.rfp, rft: S0.rft, rk: S0.rk };
/** A hand that holds nothing, where it is on the floor's measure. */
const LH = (x: number, y: number, z: number, out = 20): P => ({ lhIn: 2, lhx: x, lhy: y, lhz: z, le: out });
const GRIP = (x = H0.lhx): P => ({ lhIn: 3, lhx: x, lhy: 0, lhz: 0 });
void onToes; void stepped; void GL; void GR; void LH; void GRIP;

const GLOW = tones('#0a4a66', '#0f7f9c', '#3cdce8', '#8af4f4', '#ffffff');
/** The strokes of a blow that goes through (its hit is picture 0), and of one that stays where it lands. */
const through = (h: number): Readonly<Record<number, readonly [number, number]>> => ({ [h - 1]: [h - 1.8, 1], [h]: [h - 1.28, 1], [h + 1]: [h - 0.76, 0.92], [h + 2]: [h - 0.2, 0.7], [h + 3]: [h + 0.5, 0.46], [h + 4]: [h + 1.4, 0.24] });
const stays = (h: number): Readonly<Record<number, readonly [number, number]>> => ({ [h - 1]: [h - 2.1, 1], [h]: [h - 2.3, 1], [h + 1]: [h - 1.4, 0.8], [h + 2]: [h - 0.85, 0.5], [h + 3]: [h - 0.55, 0.24] });

// =====================================================================================================================================================
// THE GREAT SWORD

// --- THE WHIRLWIND: a hammer thrower's turn. Knees bent, hips low and behind his heels, his back against the pull; arms and blade one line, a hand under the height of his chest, all the way round.
const TURNS: P = { ...L(9, 2, 0, 0, 10, 12), ...Q(3, -4, 0, 0, -18, -14), px: -11, py: 0, pz: -18, yaw: 4, twist: 4, pitch: -17, bend: 4, side: -2, hunch: 5, shrug: 0.9, faceTurn: 4, faceUp: 2, le: 4, re: 4, ...hold(24.5, -1, 33, 0, -7) };
// (the sword's own: he hangs back from it, his heels dug in before him, his seat behind them, his arms as long as they go)
const OUT: P = { ...L(29, 2, 1.4, -16, 10, 10), ...Q(23, -5, 1.2, -14, -14, -10), px: 1, py: 0, pz: -20, yaw: 3, twist: 3, pitch: -31, bend: 9, side: 0, hunch: 6, shrug: 1, faceTurn: 2, faceUp: 4, le: 2, re: 2, ...hold(22, 0, 37, 0, -9) };
const MORE: More[] = [];
const put = (m: Omit<More, 'fps'> & { fps?: number }): More => { const q: More = { fps: 30, ...m }; MORE.push(q); return q; };
/** One step of a turn: the blade comes at him from behind his right, he sinks back against it. */
const windUp: Key3[] = [
  at(0), at(2, { ...L(16, 5, 1, 0, -6, 2), ...Q(-22, -4, 0, 20, -60, -44), px: -5, pz: -15, yaw: -50, twist: -36, pitch: 2, bend: 8, side: 0, hunch: 6, faceTurn: 6 }, hold(-16, -19, 31, 196, -10)),
];
export const WHIRL_ONE = put({
  name: 'hold', arm: 'sword', n: 30, hit: 6, seed: 5, turn: (f) => (f < 2 ? 0 : f < 13 ? 378 * (1 - Math.pow(1 - (f - 2) / 11, 1.5)) : 378 - 18 * clamp((f - 13) / 9)),
  keys: lay('sword', [
    ...windUp, at(4, OUT, { yaw: -14, twist: -30, px: -5, pz: -17 }, hold(12, -23, 32, 282, -9)), at(6, OUT, { yaw: 0, twist: -8 }, hold(22, -6, 37, 342, -9)), at(8, OUT, hold(22, 0, 37, 360, -9)), at(11, OUT, { yaw: 12, twist: 12 }, hold(21, 7, 36, 380, -8)),
    // (let go of: the blade runs on round his left, up before him, and home; the feet set themselves under him)
    at(15, { ...L(16, 5, 0, 0, 10, 14), ...Q(-10, -4, 0, 26, -20, -14), px: 0, pz: -18, yaw: 34, twist: 26, pitch: 8, bend: 14, side: 2, hunch: 7, faceTurn: 0 }, hold(9, 22, 31, 440, -6)),
    at(20, { ...L(25, 7, 0.6, 0, 8, 14), ...Q(-20, -4, 0, 26, -28, -18), px: 2, pz: -14, yaw: 16, twist: 12, pitch: 5, bend: 8 }, hold(19, 12, 46, 508, 42)),
    at(25, { ...GL, ...GR, px: 1.6, pz: -12.6, yaw: -24, twist: -16, pitch: 5, bend: 6 }, hold(5, -25, 43, 545, 28)), at(29, { wAz: S0.wAz + 360 }),
  ]),
  stroke: { 4: [2.6, 0.8], 5: [3, 1], 6: [3.4, 1], 7: [4, 1], 8: [4.8, 1], 9: [5.8, 1], 10: [7, 0.9], 11: [8.2, 0.7], 12: [9.4, 0.5], 13: [10.6, 0.3] }, answer: { chips: 1.2 },
});

const ROUND: P = { ...OUT };
put({
  name: 'hold_in', arm: 'sword', n: 6, seed: 5, turn: (f) => 60 * Math.pow(f / 5, 1.6),
  keys: lay('sword', [at(0), at(2, { ...OUT, px: -5, pz: -15, yaw: -34, twist: -24, pitch: -2, bend: 7 }, hold(-4, -22, 31, 232, -10)), at(5, ROUND, hold(22, 0, 37, 360, -9))]), stroke: { 4: [2, 0.8], 5: [2.6, 1] },
});
put({
  name: 'hold_on', arm: 'sword', n: 12, loop: true, seed: 5, turn: (f) => 60 + 30 * (f + 1), wind: [0, 0, 0],
  keys: flow([at(0, ROUND, hold(22, 0, 37, 0, -9)), at(3, ROUND, { pz: -21.4, pitch: -33, rfz: 3.6 }, hold(22, 0, 35.4, 0, -11)), at(6, ROUND, hold(22, 0, 37, 0, -9)), at(9, ROUND, { pz: -18.8, pitch: -29, lfz: 3.8 }, hold(22, 0, 38.4, 0, -7)), at(12, ROUND, hold(22, 0, 37, 0, -9))].map((k) => ({ ...k, pose: { ...S0, ...k.pose, wRoll: 90 } }))),
  stroke: Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i, [i - 7.5, 1] as const])),
});
put({
  name: 'hold_end', arm: 'sword', n: 24, seed: 5, turn: (f) => -120 * Math.pow(1 - clamp(f / 7), 1.6),
  keys: lay('sword', [
    at(0, ROUND, hold(22, 0, 37, 0, -9)), at(4, OUT, { yaw: 14, twist: 14, pitch: -18, px: 1 }, hold(21, 10, 34, 32, -8)),
    at(8, { ...L(16, 5, 0, 0, 10, 14), ...Q(-10, -4, 0, 26, -20, -14), px: 0, pz: -18, yaw: 34, twist: 26, pitch: 8, bend: 14, side: 2, hunch: 7, faceTurn: 0 }, hold(9, 22, 31, 84, -6)),
    at(13, { ...L(25, 7, 0.6, 0, 8, 14), ...Q(-20, -4, 0, 26, -28, -18), px: 2, pz: -14, yaw: 16, twist: 12, pitch: 5, bend: 8 }, hold(19, 12, 46, 148, 42)),
    at(18, { ...GL, ...GR, px: 1.6, pz: -12.6, yaw: -24, twist: -16, pitch: 5, bend: 6 }, hold(5, -25, 43, 185, 28)), at(23, { wAz: S0.wAz }),
  ]),
  stroke: { 0: [-7.5, 1], 1: [-5.5, 0.9], 2: [-3.5, 0.7], 3: [-1, 0.5], 4: [1, 0.3] },
});

// --- THE LUNGE (couched as the old fencing books have it against plate: the left hand closed round the blade a hand before the guard, and it goes out like a cue) ------------------------------------------------------------------------------------------------------------------------------------
const COUCH = (k: number): P => ({ ...L(24 + k, 7, 0, 0, 6, 12), ...Q(-27 - k, -4, 0, 30, -50, -24), px: -7 - 4 * k, py: -1, pz: -14 - 3.2 * k, yaw: -50 - 4 * k, twist: -24 - 4 * k, pitch: 9 + 2 * k, bend: 12 + 3 * k, side: 4, hunch: 7 + 2 * k, shrug: 0.8, faceTurn: 3, faceUp: 4, ...hold(-8 - 16 * k, -18 + k, 35 - 1.4 * k, 364, 2, 0), lhIn: 3, lhx: 15 + 4 * k, lhy: 0, lhz: 0, le: 10, re: 10 });
put({
  name: 'big_in', arm: 'sword', n: 11, wind: [-46, 8, 4],
  keys: lay('sword', [at(0), at(2.4, { ...GL, ...GR, px: 2, pz: -12, yaw: -36, twist: -22, pitch: 8, bend: 11 }, hold(-10, -28, 42, 214, 14, 0)), at(5, COUCH(0), { px: 0, pz: -12, yaw: -40, twist: -20 }, hold(6, -24, 42, 300, 10, 0), { lhx: -8 }), at(7.4, COUCH(0), { px: -3 }, hold(4, -18, 38, 352, 8, 0), { lhx: 6 }), at(10, COUCH(0))]),
});
const strain = (n: number, k0: number, k1: number, by: number): Key3[] => flow(Array.from({ length: n + 1 }, (_, i) => { const k = k0 + (k1 - k0) * Math.sin((Math.PI * i) / n) ** 2, p = COUCH(k) as Record<string, number>, j = by * Math.sin((i * Math.PI * 2 * 5) / n); return at(i, { ...S0, ...p, rhz: p.rhz + j * 0.6, wEl: p.wEl + j, wRoll: 0 } as P); }));
put({ name: 'big_1', arm: 'sword', n: 20, loop: true, keys: strain(20, 0, 0.25, 0.3), wind: [-46, 8, 4] });
put({ name: 'big_2', arm: 'sword', n: 20, loop: true, keys: strain(20, 0.5, 0.75, 0.5), wind: [-60, 8, 8] });
put({ name: 'big_3', arm: 'sword', n: 16, loop: true, keys: strain(16, 1, 1.15, 0.9), wind: [-80, 8, 14] });
// (ONE LINE from the back heel to the point: the front knee deep, the back leg straight and off the floor but for its toes, both arms stretched, the helm low behind them)
const DRIVE: P = { ...L(46, 4, 0.6, -4, 4, 8), ...Q(-9, -4, 6, 64, -14, -8), px: 21, py: 0, pz: -19, yaw: -16, twist: -14, pitch: 28, bend: 17, side: 0, hunch: 8, shrug: 1, faceTurn: 0, faceUp: 8, le: 6, re: 6, ...hold(62, -3, 41, 360, -1, 0), lhx: -8.2 };
put({
  name: 'big_go', arm: 'sword', n: 9, hit: 2, wind: [-900, 0, 40],
  keys: lay('sword', [at(0, COUCH(1.45)), at(1, { ...L(34, 5, 8, -12, 5, 10), ...Q(-24, -4, 0, 50, -36, -18), px: 0, pz: -18, yaw: -42, twist: -28, pitch: 17, bend: 15, side: 3, hunch: 8, shrug: 1, faceUp: 6 }, hold(-3, -16, 36, 362, 1, 0), { lhIn: 3, lhx: 4, lhy: 0, lhz: 0 }), at(2, DRIVE), at(8, DRIVE, { pz: -20, lfx: 46 })]),
  wedge: { 2: 1, 3: 1, 4: 0.85, 5: 0.65, 6: 0.45, 7: 0.3 }, answer: { way: [1, 0] },
});
put({
  name: 'big_end', arm: 'sword', n: 29, wind: [0, 0, 0],
  keys: lay('sword', [
    at(0, DRIVE, { pz: -20, lfx: 46 }), at(4, DRIVE, { ...L(44, 4, 0, 0, 5, 9), ...Q(-10, -4, 0, 56, -16, -10), px: 17, pz: -22, pitch: 25, bend: 20 }, hold(54, -3, 37, 360, -3, 0)), at(7.4, DRIVE, { ...L(43, 4, 0, 0, 5, 9), ...Q(-11, -4, 0, 54, -18, -12), px: 15, pz: -21, pitch: 22, bend: 18 }, hold(51, -4, 36, 360, -3, 0)),
    at(12, { ...L(34, 6, 1.6, 0, 7, 12), ...Q(-18, -4, 1, 42, -30, -20), px: 7, pz: -16, yaw: -26, twist: -16, pitch: 12, bend: 12 }, hold(31, -12, 39, 328, 8, 0)),
    at(17.4, { ...GL0, ...GR, px: 2, pz: -13, yaw: -35, twist: -22, pitch: 8, bend: 9, side: 4 }, hold(11, -22, 39, 268, 8, 0)), at(22.6, { ...GL, ...GR, px: 1, pz: -11.4 }, hold(1, -20, 33, 206, -4, 0)), at(28, { wAz: S0.wAz }),
  ]),
});
// (SKEWER: a boot against whoever hangs on the blade, and it is torn out of him, wide round to the right: 1.5 of the blow, at picture 15)
put({
  name: 'big_slam', arm: 'sword', n: 37, hit: 15, seed: 9,
  keys: lay('sword', [
    at(0, DRIVE, { pz: -20, lfx: 46 }), at(5, { ...L(24, 5, 0, 0, 10, 14), ...Q(-16, -4, 0, 40, -30, -20), px: 2, pz: -14, yaw: -24, twist: -14, pitch: 8, bend: 12, faceUp: 2 }, hold(31, -6, 42, 360, 2)),
    at(9, { ...L(38, 3, 26, -28, 2, 4), ...Q(-10, -3, 0, 0, -50, -40), px: -8, pz: -7, yaw: -20, twist: -12, pitch: -10, bend: 6, faceUp: 0 }, hold(23, -8, 45, 360, 3)),
    at(13, { ...L(46, 2, 30, -24, 0, 2), ...Q(-10, -3, 0, 0, -50, -40), px: -12, pz: -8, yaw: -26, twist: -20, pitch: -18, bend: 4, faceUp: -2 }, hold(14, -13, 46, 358, 4)),
    at(15, { ...L(30, 4, 9, -10, 4, 8), ...Q(-16, -4, 0, 18, -54, -42), px: -9, pz: -12, yaw: -52, twist: -36, pitch: -6, bend: 2, side: -6, faceTurn: 6 }, hold(-4, -28, 46, 268, 12)),
    at(18, { ...L(26, 6, 0, 0, 6, 12), ...Q(-24, -4, 0, 24, -56, -42), px: -6, pz: -15, yaw: -62, twist: -46, pitch: 0, bend: 6, side: -8, faceTurn: 8 }, hold(-20, -20, 42, 196, 12)),
    at(25, { ...GL, ...GR, px: -1, pz: -12, yaw: -44, twist: -30, pitch: 6, bend: 9 }, hold(-4, -18, 31, 174, -8)), at(36, { wAz: S0.wAz }),
  ]), stroke: through(15), answer: {},
});

// =====================================================================================================================================================
// THE WARHAMMER: every blow lands on the fourteenth picture (13), as today

// --- ONE: FROM THE SIDE: a sledge at a wall. Wound right away from the mark on the bent back leg, the head far behind; the step; the hips; and the iron comes round after him, level, through whoever stands there
const bare0: P = { ...L(24, 6.6, 0, 0, 8, 14) };
const hOne = lay('hammer', [
  // (never just lifted: it is swung, once right round him: out behind, by his right side, up before him and over, and hangs far behind his shoulder)
  at(0), at(2, { ...L(22, 6, 0, 0, 8, 12), ...Q(-28, -4, 0, 20, -50, -30), px: 2, pz: -13, yaw: -40, twist: -30, pitch: 8, bend: 12, side: 6 }, hold(-8, -23, 36, 212, -6)),
  at(4, { ...L(24, 6, 0, 0, 8, 12), ...Q(-27, -4, 0, 24, -40, -24), px: 7, pz: -12, yaw: -14, twist: -10, pitch: 9, bend: 10, side: 2 }, hold(15, -14, 40, 312, -12)),
  at(5.6, { ...L(24, 6, 0, 0, 8, 12), ...Q(-27, -4, 0, 20, -44, -28), px: 5, pz: -9, yaw: -12, twist: -8, pitch: 2, bend: 2 }, hold(26, -5, 54, 356, 24)),
  at(7.6, { ...L(20, 6, 1, 8, 6, 10), ...Q(-29, -4, 0, 8, -56, -40), px: -6, pz: -8, yaw: -34, twist: -24, pitch: -5, bend: -6, side: -10, faceTurn: 3, faceUp: 4, le: -24, re: -14 }, hold(0, -9, 82, 352, 92)),
  at(9.6, { ...L(10, 5, 4, 24, -2, 5), ...RB(-29, -16.4, 0, -72, -52), px: -20, py: -2, pz: -11, yaw: -60, twist: -44, pitch: -5, bend: -4, side: -20, hunch: 4, faceTurn: 5, faceUp: 5 }, hold(-29, -12, 64, 326, 140)),
  at(11, { ...L(6, 4, 7, 20, -4, 4), ...RB(-29, -16.4, 0, -74, -54), px: -25.5, py: -3, pz: -14.5, yaw: -69, twist: -50, pitch: -3, bend: 1, side: -25, hunch: 6, faceTurn: 6, faceUp: 5 }, hold(-38, -10, 48, 312, 156)),
  at(12, { ...L(24, 5, 5, -10, 6, 12), ...RB(-22, -13, 30, -40, -28), px: -7, py: -1, pz: -12, yaw: -14, twist: -52, pitch: 8, bend: 8, side: -8, hunch: 6, faceUp: 3 }, ov(hold(-15, -21, 38, 228, 2))),
  at(13, { ...LB(32, 12.6, 0, 10, 14), ...RB(-16, -11.5, 54, -8, -8), px: 9, py: 2, pz: -15, yaw: 26, twist: -8, pitch: 19, bend: 20, side: -3, hunch: 6, faceUp: 4 }, ov(hold(31, 0, 36, 360, -2))),
  at(14.2, { ...LB(32, 12.6, 0, 10, 14), ...RB(-16, -11.5, 54, -4, -4), px: 10, py: 2, pz: -15.4, yaw: 36, twist: 6, pitch: 20, bend: 22, side: -1, hunch: 6, faceUp: 4 }, ov(hold(31, 7, 35, 384, -3))),
  at(16, { ...LB(32, 12.6, 0, 12, 16), ...RB(-16, -11.5, 52, 2, 2), px: 9.4, py: 2, pz: -16, yaw: 50, twist: 24, pitch: 16, bend: 20, side: 2, hunch: 6, faceUp: 4 }, ov(hold(24, 20, 34, 420, -4))),
  at(19, { ...LB(32, 12.6, 0, 12, 16), ...RB(-16, -11.5, 49, 8, 6), px: 7, py: 2, pz: -17, yaw: 66, twist: 42, pitch: 10, bend: 17, side: 3, hunch: 6, faceTurn: 4, faceUp: 4 }, ov(hold(6, 28, 33, 478, -6))),
  at(23, { ...LB(32, 12.6, 0, 12, 16), ...RB(-16, -11.5, 48, 10, 8), px: 6, py: 2, pz: -18, yaw: 74, twist: 49, pitch: 8, bend: 18, side: 4, hunch: 7, faceTurn: 8, faceUp: 4 }, ov(hold(-11, 27, 29, 546, -15))),
  at(27.5, { ...LB(32, 12.6, 0, 12, 16), ...RB(-16, -11.5, 47, 11, 8), px: 5, py: 2, pz: -20, yaw: 78, twist: 52, pitch: 8, bend: 20, side: 5, hunch: 8, faceTurn: 10, faceUp: 5 }, ov(hold(-19, 23, 31, 592, -4))),
  at(33, { ...L(26, 7, 0, 0, 8, 14), ...Q(-24, -3.6, 3.4, 30, -18, -12), px: 4, pz: -15, yaw: 34, twist: 26, pitch: 7, bend: 12 }, ov(hold(4, 23, 46, 552, 38))),
  at(37, { ...GL, ...GR, px: 2, pz: -13, yaw: -12, twist: -6, pitch: 6, bend: 8 }, ov(hold(10, -18, 46, 534, 44))), at(42, ov({ wAz: H0.wAz + 360, wEl: H0.wEl })),
]);
put({ name: 'tap1', arm: 'hammer', keys: hOne, n: 43, hit: 13, seed: 31, stroke: through(13), inner: 0.2, answer: { hold: 3, kick: 3, chips: 1.4, throw: 1.9, high: 20 } });

// --- TWO: FROM BELOW: out of that twist the head drops low behind his left heel, and he stands up under it
const hTwo = lay('hammer', [
  // (once round at his left: forward low past his shin, up before him, over, and down far behind his left heel)
  at(0, { ...LB(32, 12.6, 0, 12, 16), ...RB(-16, -11.5, 47, 11, 8), px: 5, py: 2, pz: -20, yaw: 78, twist: 52, pitch: 8, bend: 20, side: 5, hunch: 8, faceTurn: 10, faceUp: 5 }, hold(-19, 23, 31, 232, -4)),
  at(2.1, { ...LB(32, 12.6, 0, 14, 17), ...RB(-16, -11.5, 47, 10, 8), px: 8, py: 3, pz: -18, yaw: 56, twist: 36, pitch: 12, bend: 20, side: 5, hunch: 7, faceTurn: 4, faceUp: 5 }, hold(9, 27, 36, 100, -12)),
  at(3.7, { ...LB(32, 12.6, 0, 14, 17), ...RB(-16, -11.5, 50, 4, 4), px: 10, py: 2, pz: -14, yaw: 28, twist: 16, pitch: 9, bend: 10, side: 0, faceUp: 5 }, hold(29, 8, 50, 12, 14)),
  at(5.4, { ...LB(32, 12.6, 0, 16, 18), ...RB(-16, -11.5, 47, 8, 6), px: 3, py: 2, pz: -12, yaw: 36, twist: 24, pitch: -3, bend: -6, side: 4, hunch: 1, faceTurn: 2, faceUp: 4, le: -10, re: -26 }, hold(9, 10, 82, 8, 84)),
  at(7.2, { ...LB(32, 12.6, 0, 18, 19), ...RB(-16, -11.5, 45, 12, 9), px: -6, py: 3, pz: -17, yaw: 66, twist: 46, pitch: 0, bend: 4, side: 9, hunch: 5, faceTurn: 14, faceUp: 5, le: 4, re: -20 }, hold(-19, 15, 62, 22, 146)),
  at(9.3, { ...LB(32, 12.6, 0, 22, 22), ...RB(-16, -11.5, 42, 12, 9), px: -12, py: 4, pz: -23, yaw: 88, twist: 57, pitch: 5, bend: 24, side: 10, hunch: 10, faceTurn: 24, faceUp: 6 }, hold(-33, 12, 32, 22, 182)),
  at(11, { ...LB(32, 12.6, 0, 22, 22), ...RB(-16, -11.5, 42, 12, 9), px: -18, py: 4, pz: -25, yaw: 94, twist: 60, pitch: 6, bend: 30, side: 10, hunch: 12, faceTurn: 27, faceUp: 6 }, hold(-43, 8, 27, 14, 188)),
  at(12, { ...LB(32, 12.6, 0, 16, 18), ...Q(-22, -6, 3, 42, -8, -8), px: -1, py: 3, pz: -18, yaw: 54, twist: 56, pitch: 10, bend: 19, side: 5, hunch: 7, faceTurn: 9, faceUp: 4 }, un(hold(-2, 30, 15, 480, -25))),
  at(13, { ...LB(32, 12.6, 0, 12, 14), ...RB(-9, -14, 50, -18, -12), px: 20, py: 0, pz: -8, yaw: 2, twist: 6, pitch: 18, bend: 10, side: -3, faceUp: 6 }, un(hold(50, 1, 44, 361, 17))),
  at(14.2, { ...LB(32, 12.6, 0, 12, 14), ...RB(-9, -14, 50, -22, -15), px: 12.6, py: -1, pz: -4, yaw: -10, twist: -6, pitch: 7, bend: -2, side: -6, faceUp: 8 }, un(hold(40, -2, 47, 354, 24))),
  at(16.8, { ...LB(32, 12.6, 0, 12, 14), ...RB(-9, -14, 38, -28, -22), px: 9, py: -2, pz: -4, yaw: -28, twist: -22, pitch: 0, bend: -10, side: -10, faceUp: 8 }, un(hold(20, -14, 62, 322, 52))),
  at(21, { ...LB(32, 12.6, 0, 12, 14), ...RB(-9, -14, 14, -38, -30), px: 3, py: -2, pz: -7, yaw: -46, twist: -38, pitch: -4, bend: -14, side: -11, faceUp: 7 }, un(hold(-3, -18, 68, 234, 50))),
  at(24, { ...LB(32, 12.6, 0, 12, 14), ...RB(-9, -14, 4, -42, -34), px: 0, py: -2, pz: -11, yaw: -53, twist: -42, pitch: -3, bend: -13, side: -9, hunch: 1, faceUp: 7 }, un(hold(-11, -17, 63, 217, 36))),
  at(27.5, { ...LB(32, 12.6, 0, 12, 14), ...RB(-9, -14, 0, -46, -38), px: -2, py: -1, pz: -14, yaw: -56, twist: -44, pitch: -3, bend: -12, side: -8, hunch: 3, faceUp: 7 }, un(hold(-18, -15, 57, 200, 22))),
  // (nothing follows: up over his shoulder, down before him and back by his right side into his guard)
  at(31.6, { ...LB(32, 12.6, 0, 10, 13), ...RB(-9, -14, 8, -40, -32), px: 0, py: 0, pz: -11, yaw: -36, twist: -28, pitch: 0, bend: -6, side: -6, hunch: 2, faceUp: 6 }, hold(-5, -15, 72, 4, 104)),
  at(36.2, { ...LB(32, 12.6, 0, 10, 13), ...Q(-18, -5, 3, 24, -36, -24), px: 2, pz: -12, yaw: -22, twist: -14, pitch: 4, bend: 4 }, hold(18, -14, 54, -12, 38)),
  at(39.8, { ...L(30, 7, 1, 0, 8, 14), ...Q(-26, -4, 1, 28, -42, -20), px: 2, pz: -13, yaw: -26, twist: -18, pitch: 7, bend: 10, side: 4 }, hold(13, -18, 38, -50, 2)),
  at(43.6, { ...GL, ...GR, px: 1.4, pz: -12, yaw: -34, twist: -24, pitch: 7, bend: 9, side: 8 }, hold(3, -18, 32, -116, 4)), at(47.5, { wAz: H0.wAz - 360 }),
]);
put({ name: 'tap2', arm: 'hammer', keys: hTwo, n: 48, hit: 13, seed: 37, after: { move: 'tap1', f: 27 }, stroke: through(13), inner: 0.2, answer: { hold: 3, kick: 3, chips: 1.4, throw: 1.5, high: 46 } });

// --- THREE: RIGHT ROUND: he lets what the second weighs carry him on, right round on his left heel, the maul still close over his shoulder; then his arms go out, and it comes flat through them at the
// height of a belly, both hands at the end of the shaft, all of him behind it; and it drags him a step past. (It never meets the floor: that is Earthquake's alone.)
const hThree = lay('hammer', [
  at(0, { ...LB(32, 12.6, 0, 12, 14), ...RB(-9, -14, 0, -46, -38), px: -2, py: -1, pz: -14, yaw: -56, twist: -44, pitch: -3, bend: -12, side: -8, hunch: 3, faceUp: 7 }, hold(-18, -15, 57, 200, 22)),
  at(3, { ...L(20, 5, 0.6, -8, 6, 10), ...Q(-12, -4, 5, 26, -34, -22), px: 0, pz: -14, yaw: -46, twist: -34, pitch: 4, bend: 2, side: -4, hunch: 5, faceTurn: -10, faceUp: 4 }, hold(-15, -14, 58, 200, 44)),
  at(6, { ...L(10, 3, 0.8, -8, 6, 10), ...Q(-2, -9, 8, 30, -20, -10), px: 1, pz: -15, yaw: -30, twist: -20, pitch: 8, bend: 9, side: -2, hunch: 7, faceTurn: -20, faceUp: 3 }, hold(-12, -12, 57, 196, 46)),
  at(8.8, { ...L(5, 3, 0.8, -6, 8, 12), ...Q(-8, -10, 7, 26, -16, -10), px: -5, pz: -17, yaw: -14, twist: 14, pitch: 7, bend: 12, side: 4, hunch: 7, faceTurn: -14, faceUp: 3 }, hold(-15, 1, 52, 178, 34)),
  at(11, { ...L(10, 5, 2, 8, 12, 16), ...Q(-20, -6, 0, 34, -14, -10), px: -23, pz: -18, yaw: 6, twist: 54, pitch: 6, bend: 13, side: 7, hunch: 7, faceTurn: 0, faceUp: 4 }, hold(-35, 11, 40, 172, 6)),
  at(12, { ...L(26, 6, 5, -8, 10, 14), ...Q(-20, -6, 0, 46, -12, -8), px: -2, pz: -15, yaw: 2, twist: 50, pitch: 9, bend: 12, side: 4, hunch: 6, faceTurn: 2, faceUp: 4 }, hold(-2, 30, 34, 92, -4), GRIP(-15)),
  at(13, { ...LB(44, 12.6, 0, 8, 12), ...RB(0, -12, 58, -16, -10), px: 25, py: 0, pz: -16, yaw: -6, twist: 6, pitch: 21, bend: 19, side: -2, hunch: 7, shrug: 1, faceUp: 5 }, hold(52, 3, 33, 6, -2), GRIP(-15)),
  at(14.2, { ...LB(44, 12.6, 0, 6, 10), ...RB(1, -12, 58, -20, -14), px: 26, py: -1, pz: -16, yaw: -18, twist: -6, pitch: 20, bend: 19, side: -3, hunch: 7, shrug: 1, faceUp: 5 }, hold(51, -6, 33, -16, -2), GRIP(-15)),
  // (it drags him: the back foot is pulled through and set down past the front one)
  at(17, { ...LB(44, 12.6, 20, 2, 6), ...Q(22, -6, 7, 24, -24, -18), px: 25, py: -3, pz: -15, yaw: -34, twist: -22, pitch: 14, bend: 15, side: -5, hunch: 6, faceTurn: 2, faceUp: 5 }, hold(39, -19, 34, -52, -2), GRIP(-14)),
  at(20.5, { ...LB(44, 12.6, 46, -2, 2), ...Q(43, -5, 0, 0, -30, -24), px: 26, py: -4, pz: -17, yaw: -46, twist: -34, pitch: 9, bend: 14, side: -6, hunch: 6, faceTurn: 4, faceUp: 5 }, hold(27, -26, 34, -92, -4), GRIP(-13)),
  at(25, { ...LB(44, 12.6, 48, -4, 0), ...Q(43, -5, 0, 0, -32, -26), px: 22, py: -3, pz: -15, yaw: -50, twist: -36, pitch: 6, bend: 10, side: -4, hunch: 5, faceTurn: 4, faceUp: 5 }, hold(17, -24, 36, -132, 2)),
  at(31, { ...L(30, 7, 3, 20, 8, 14), ...Q(6, -5, 3, 16, -36, -28), px: 8, pz: -12, yaw: -46, twist: -30, pitch: 6, bend: 9, side: 4 }, hold(2, -20, 34, -172, 12)),
  at(35, { ...GL, ...GR, px: 1, pz: -11.6 }, hold(-3, -16.6, 30.6, -192, 16)), at(38, { wAz: H0.wAz - 360 }),
]);
put({ name: 'tap3', arm: 'hammer', keys: hThree, n: 39, hit: 13, seed: 41, after: { move: 'tap2', f: 27 }, turn: (f) => (f <= 11 ? -264 * (1 - (1 - f / 11) ** 1.3) : f <= 13 ? -264 - 48 * (f - 11) : f <= 19 ? -360 - 6 * Math.sin(((f - 13) / 6) * Math.PI) : -360), stroke: through(13), inner: 0.2, answer: { flinch: 1, hold: 4, kick: 5, chips: 1.7, throw: 2.2, high: 24 } });

// --- EARTHQUAKE: one turn with the maul at arm's length, up over him on his toes, and down: the one slam he has. It lands on picture 19 and stays there; he heaves it free
const qDown: P = { ...LB(38, 13, 0, 12, 20), ...RB(-15, -13, 56, -20, -14), px: 7, py: 1, pz: -25, yaw: 0, twist: 2, pitch: 34, bend: 34, side: -6, hunch: 12, shrug: 1, faceTurn: -4, faceUp: 10 };
put({
  name: 'hold', arm: 'hammer', n: 50, hit: 19, seed: 47, turn: (f) => (f < 2.5 ? 0 : f < 13 ? 360 * Math.pow((f - 2.5) / 10.5, 1.1) : 360),
  keys: lay('hammer', [
    at(0), at(2.5, { ...L(16, 5, 1, 0, -6, 2), ...Q(-22, -4, 0, 20, -60, -44), px: -7, pz: -15, yaw: -56, twist: -40, pitch: 2, bend: 8, hunch: 6, faceTurn: 6 }, hold(-20, -18, 34, 176, 6)),
    at(6, { ...TURNS, px: -9 }, hold(8, -23, 34, 290, 0)), at(9, TURNS, hold(24, -2, 34, 356, -2)), at(12, TURNS, { pitch: -14, pz: -14, yaw: 2, twist: 0 }, hold(22, -4, 44, 360, 24)),
    at(15, { ...L(14, 6, 3, 34, 8, 14), ...Q(-16, -5, 3, 46, -24, -14), px: -6, pz: 1, yaw: -4, twist: -3, pitch: -9, bend: -22, side: -6, shrug: 0, le: -46, re: -38, faceTurn: 2, faceUp: 6 }, hold(-24, 0, 86, 360, 102), GRIP(-5.6)),
    at(17, { ...L(16, 6, 5, 30, 8, 14), ...Q(-16, -5, 4, 54, -24, -14), px: -9, pz: 2, yaw: -4, twist: -3, pitch: -14, bend: -32, side: -6, shrug: 0, le: -46, re: -38, faceTurn: 2, faceUp: 4 }, { px: -14 }, hold(-38, 0, 82, 360, 142), GRIP(-5.6)),
    at(18, { ...L(30, 6.6, 6, -8, 8, 18), ...Q(-18, -5, 6, 64, -22, -12), px: 0, pz: -4, yaw: -2, twist: 0, pitch: 8, bend: 0, side: -6, shrug: 0.6, le: -30, re: -26, faceUp: 4 }, hold(-8, 0, 92, 360, 96), GRIP(-7)),
    at(19, qDown, hold(34, 0, 21, 360, -13.5)), at(21, qDown, { pz: -26.5, bend: 37 }, hold(34, 0, 20.4, 360, -13)), at(30, qDown, { pz: -26, bend: 36, pitch: 33 }, hold(34, 0, 20.4, 360, -13)),
    // (he heaves: the hips first, then the back; the haft up, the head last; and round by his right into his guard)
    at(33.5, { ...LB(38, 13, 0, 12, 20), ...RB(-15, -13, 40, -24, -16), px: 1, pz: -21, yaw: -6, twist: -4, pitch: 22, bend: 24, side: -2, hunch: 9, faceUp: 4 }, hold(28, -4, 28, 352, -14)),
    at(37, { ...L(30, 7, 0, 0, 9, 16), ...Q(-20, -5, 2, 36, -30, -18), px: -1, pz: -17, yaw: -16, twist: -12, pitch: 11, bend: 15, side: 2, hunch: 6 }, hold(20, -11, 33, 318, -8)),
    at(41, { ...GL, ...Q(-27, -4, 1, 32, -40, -18), px: 0, pz: -14, yaw: -28, twist: -20, pitch: 7, bend: 11, side: 5 }, hold(8, -18, 34, 268, -4)),
    at(45, { ...GL, ...GR, px: 0.6, pz: -12, yaw: -36, twist: -25, pitch: 7, bend: 9, side: 8 }, hold(0, -18, 32, 212, 6)), at(49, { wAz: H0.wAz }),
  ]),
  stroke: { 7: [5, 0.8], 8: [5.4, 1], 9: [5.8, 1], 10: [6.6, 1], 11: [7.6, 0.9], 12: [8.8, 0.7], 13: [10.4, 0.5], ...stays(19) }, inner: 0.2, tail: 0.9, answer: { down: true, flinch: 1, hold: 4, kick: 6, chips: 2 },
});

// --- THE BULL RUSH: his own run, a third lower, the great shoulder and the crown of the helm before all else, the maul dragged along at his right hip
const bullTop = (lean = 0): P => ({ pitch: 35, bend: 15, yaw: -24 + lean, twist: -26, side: 12, hunch: 14, shrug: 1, faceTurn: 2, faceUp: -2, roll: lean * 0.5, rhIn: 0, rhx: 7, rhy: 2, rhz: -19, lhIn: 3, lhx: -11, lhy: 0, lhz: 0, wAz: 176, wEl: 6, wRoll: 180 });
const runKeys = WF_MOVES.run.keys, RUN_T = runKeys[runKeys.length - 1].at;
const rush = (lean: number): Key3[] => runKeys.map((k) => { const q = k.pose as Record<string, number>, beat = Math.cos(((k.at / RUN_T) * 2 % 1) * Math.PI * 2); return { at: (k.at / RUN_T) * 16 * FR, ease: 'lin' as const, pose: { ...q, ...bullTop(lean), px: 2, pz: q.pz - 5.5, lfx: q.lfx * 1.5 + 3, rfx: q.rfx * 1.5 + 3, lfz: q.lfz * 1.15, rfz: q.rfz * 1.15, wEl: 6 + 4 * beat, rhz: -19 + beat } as unknown as P }; });
put({ name: 'big_in', arm: 'hammer', n: 11, wind: [-46, 8, 4], keys: lay('hammer', [at(0), at(5, { ...L(20, 6, 0, 0, 6, 12), ...Q(-30, -4, 0, 20, -50, -30), px: -12, pz: -17, yaw: -50, twist: -34, pitch: 12, bend: 14, hunch: 8, faceUp: 2 }, hold(-16, -18, 30, 172, 10)), at(10, { ...L(30, 6, 3, -8, 6, 12), ...Q(-24, -4, 0, 50, -30, -18), px: 2, pz: -17, yaw: -28, twist: -28, pitch: 30, bend: 14, side: 10, hunch: 13, faceUp: 0 }, hold(-3, -18, 31, 176, 6))]) });
put({ name: 'big_on', arm: 'hammer', n: 16, loop: true, wind: [-150, 0, 0], stride: 2.9, keys: rush(0) });
put({ name: 'big_on_l', arm: 'hammer', n: 16, loop: true, wind: [-150, 0, 0], stride: 2.9, keys: rush(13) });
put({ name: 'big_on_r', arm: 'hammer', n: 16, loop: true, wind: [-150, 0, 0], stride: 2.9, keys: rush(-13) });
// (he stops dead: heels in, the maul swings through past him and is caught)
put({
  name: 'big_end', arm: 'hammer', n: 29, wind: [0, 0, 0], hit: 4, seed: 53,
  keys: lay('hammer', [
    at(0, { ...L(30, 6, 3, -14, 6, 12), ...Q(-18, -4, 4, 50, -24, -14), px: 2, pz: -16, yaw: -28, twist: -28, pitch: 32, bend: 14, side: 10, hunch: 13 }, hold(-3, -18, 31, 176, 4)),
    at(2, { ...L(34, 6, 0, -12, 6, 12), ...Q(-18, -4, 0, 40, -30, -18), px: -2, pz: -18, yaw: -40, twist: -34, pitch: 8, bend: 12, side: 6, hunch: 10 }, hold(-14, -20, 32, 196, -8)),
    at(4, { ...L(34, 6, 0, 0, 8, 14), ...Q(-18, -4, 0, 46, -16, -10), px: 4, pz: -16, yaw: 12, twist: -4, pitch: 16, bend: 16, side: 0, hunch: 7 }, hold(27, -8, 36, 346, 0)),
    at(7, { ...L(34, 6, 0, 0, 8, 14), ...Q(-18, -4, 0, 46, -8, -6), px: 7, pz: -15, yaw: 36, twist: 20, pitch: 12, bend: 14, side: 2 }, hold(24, 16, 42, 402, 12)),
    at(12, { ...L(32, 6.6, 0, 0, 8, 14), ...Q(-20, -4, 0, 40, -14, -10), px: 5, pz: -14, yaw: 42, twist: 30, pitch: 7, bend: 10 }, hold(13, 23, 48, 450, 34)),
    at(18, { ...GL, ...Q(-26, -3.4, 2, 34, -34, -20), px: 2, pz: -13, yaw: 2, twist: 2, pitch: 5, bend: 7 }, hold(16, -8, 50, 492, 52)),
    at(23, { ...GL, ...GR, pz: -12, yaw: -28, twist: -18 }, hold(3, -21, 40, 512, 30)), at(28, { wAz: H0.wAz + 360 }),
  ]), stroke: through(4), inner: 0.2, answer: {},
});

// =====================================================================================================================================================
// THE BATTLE AXE: every blow lands, and the axe leaves his hand, on the eleventh picture (10)

// --- ONE: THE CHOP from over his right shoulder, down across him, through, to beside his left shin
const aOne = lay('axe', [
  at(0), at(1.6, { ...L(22, 6, 0, 0, 8, 12), ...Q(-28, -4, 0, 18, -50, -30), px: 3, pz: -12, yaw: -36, twist: -26, pitch: 7, bend: 11, side: 4 }, hold(-4, -22, 36, 226, -6)),
  at(3.1, { ...L(24, 6, 0, 0, 8, 12), ...Q(-27, -4, 0, 22, -44, -26), px: 6, pz: -11, yaw: -14, twist: -10, pitch: 7, bend: 8, side: 0 }, hold(18, -12, 42, 322, -8)),
  at(4.6, { ...L(22, 6, 1, 0, 6, 11), ...Q(-28, -4, 0, 14, -50, -34), px: 1, pz: -8, yaw: -16, twist: -12, pitch: -1, bend: -2, side: -4 }, hold(25, -6, 60, 350, 36)),
  at(6.2, { ...L(12, 5, 4, 20, 2, 8), ...RB(-28, -16, 0, -62, -44), px: -13, py: -1, pz: -8, yaw: -40, twist: -30, pitch: -7, bend: -12, side: -14, hunch: 2, faceTurn: 4, faceUp: 5, le: -30, re: -14 }, hold(-9, -10, 78, 344, 108)),
  at(8, { ...L(8, 5, 7, 20, 0, 6), ...RB(-28, -16, 0, -66, -48), px: -22, py: -2, pz: -9, yaw: -54, twist: -42, pitch: -9, bend: -18, side: -18, hunch: 1, faceTurn: 5, faceUp: 4, le: -30, re: -14 }, hold(-35, -11, 67, 336, 168)),
  at(9, { ...L(24, 5, 6, -10, 6, 12), ...RB(-20, -13, 34, -36, -26), px: -7, py: 0, pz: -7, yaw: -14, twist: -36, pitch: 5, bend: -5, side: -14, hunch: 4, faceUp: 3, le: -20, re: -10 }, hold(-17, -15, 78, 340, 126)),
  at(10, { ...LB(34, 13, 0, 10, 15), ...RB(-15, -12, 56, -10, -8), px: 9, py: 2, pz: -15, yaw: 20, twist: -4, pitch: 22, bend: 22, side: -2, hunch: 6, shrug: 0.6, faceUp: 6 }, hold(37, -1, 41, 364, -8)),
  at(11, { ...LB(34, 13, 0, 10, 15), ...RB(-15, -12, 56, -6, -5), px: 10.4, py: 2, pz: -17.4, yaw: 30, twist: 6, pitch: 25, bend: 27, side: 3, hunch: 8, shrug: 0.6, faceUp: 6 }, hold(36, 9, 35, 390, -13)),
  at(12.5, { ...LB(34, 13, 0, 12, 16), ...RB(-15, -12, 54, 0, 0), px: 10.4, py: 2, pz: -19, yaw: 44, twist: 20, pitch: 22, bend: 29, side: 7, hunch: 9, faceTurn: 2, faceUp: 6 }, hold(25, 21, 33, 426, -15)),
  at(16, { ...LB(34, 13, 0, 14, 18), ...RB(-15, -12, 50, 8, 6), px: 8, py: 3, pz: -20, yaw: 62, twist: 38, pitch: 14, bend: 27, side: 8, hunch: 9, faceTurn: 8, faceUp: 6 }, hold(5, 26, 32, 478, -10)),
  at(27.5, { ...LB(34, 13, 0, 14, 18), ...RB(-15, -12, 47, 11, 8), px: 4, py: 3, pz: -18, yaw: 70, twist: 46, pitch: 7, bend: 17, side: 4, hunch: 7, faceTurn: 8, faceUp: 5 }, hold(-9, 26, 38, 506, 10)),
  at(33, { ...L(27, 7, 0, 0, 8, 14), ...Q(-24, -3.6, 3.4, 30, -18, -12), px: 4, pz: -14, yaw: 32, twist: 24, pitch: 6, bend: 9 }, hold(14, 18, 50, 506, 50)),
  at(37, { ...GL, ...GR, px: 2, pz: -12.6, yaw: -14, twist: -8, pitch: 5, bend: 7 }, hold(10, -18, 48, 512, 48)), at(42, { wAz: H0.wAz + 360 }),
]);
put({ name: 'tap1', arm: 'axe', keys: aOne, n: 43, hit: 10, seed: 61, stroke: through(10), inner: 0.3, answer: { chips: 1.1 } });
// --- TWO: THE CHOP from over his left shoulder, the other way: the back foot passes, and it goes down across him to beside his right knee
const aTwo = lay('axe', [
  at(0, { ...LB(34, 13, 0, 14, 18), ...RB(-15, -12, 47, 11, 8), px: 4, py: 3, pz: -18, yaw: 70, twist: 46, pitch: 7, bend: 17, side: 4, hunch: 7, faceTurn: 8, faceUp: 5 }, hold(-9, 26, 38, 506, 10)),
  at(2.6, { ...LB(34, 13, 0, 15, 19), ...RB(-15, -12, 46, 13, 9), px: 2, py: 4, pz: -20, yaw: 72, twist: 48, pitch: 7, bend: 19, side: 6, hunch: 7, faceTurn: 10, faceUp: 5 }, hold(-16, 24, 30, 538, -14)),
  at(5.4, { ...LB(34, 13, 0, 16, 20), ...RB(-15, -12, 46, 14, 10), px: -3, py: 4, pz: -16, yaw: 66, twist: 46, pitch: -1, bend: 0, side: 8, hunch: 2, faceTurn: 11, faceUp: 4, le: 4, re: -24 }, hold(-19, 18, 62, 534, 40)),
  at(8, { ...LB(34, 13, 0, 16, 20), ...RB(-15, -12, 46, 14, 10), px: -8, py: 4, pz: -16, yaw: 70, twist: 49, pitch: -6, bend: -10, side: 10, hunch: 1, faceTurn: 12, faceUp: 4, le: 4, re: -28 }, hold(-28, 13, 67, 546, 8)),
  at(9, { ...LB(34, 13, 0, 14, 18), ...Q(4, -6, 6, 20, -4, -4), px: 3, py: 2, pz: -11, yaw: 32, twist: 42, pitch: 5, bend: 0, side: 6, hunch: 4, faceTurn: 4, faceUp: 3, le: 0, re: -20 }, hold(-11, 17, 76, 506, 42)),
  at(10, { ...LB(34, 13, 46, 4, 6), ...Q(38, -4, 0, 0, -14, -12), px: 18, py: -1, pz: -16, yaw: -10, twist: 2, pitch: 22, bend: 20, side: 2, hunch: 6, shrug: 0.6, faceUp: 6 }, hold(43, 2, 42, 356, -7)),
  at(11, { ...LB(34, 13, 50, 0, 2), ...Q(38, -4, 0, 0, -14, -12), px: 19.4, py: -1.6, pz: -18, yaw: -24, twist: -10, pitch: 24, bend: 24, side: -2, hunch: 8, shrug: 0.6, faceUp: 6 }, hold(43, -5, 36, 338, -13)),
  at(12.5, { ...LB(34, 13, 52, -4, -2), ...Q(38, -4, 0, 0, -16, -14), px: 19, py: -2, pz: -19, yaw: -40, twist: -22, pitch: 20, bend: 24, side: -5, hunch: 8, faceUp: 6 }, hold(32, -16, 33, 308, -15)),
  at(16, { ...LB(34, 13, 52, -6, -4), ...Q(38, -4, 0, 0, -18, -16), px: 17, py: -2, pz: -18, yaw: -56, twist: -36, pitch: 10, bend: 17, side: -7, hunch: 6, faceTurn: 2, faceUp: 6 }, hold(9, -22, 33, 246, -9)),
  at(27.5, { ...LB(34, 13, 50, -6, -4), ...Q(38, -4, 0, 0, -18, -16), px: 14, py: -1, pz: -15, yaw: -60, twist: -42, pitch: 4, bend: 8, side: -8, hunch: 4, faceTurn: 4, faceUp: 5 }, hold(-4, -19, 42, 204, 14)),
  at(34, { ...L(30, 7, 3, 20, 8, 14), ...Q(4, -5, 3, 16, -34, -26), px: 6, pz: -12, yaw: -46, twist: -30, pitch: 5, bend: 8 }, hold(-4, -18, 36, 176, 16)), at(39, { ...GL, ...GR, pz: -11.6 }, hold(-3.4, -16.4, 31, 165, 17)), at(42),
]);
put({ name: 'tap2', arm: 'axe', keys: aTwo, n: 43, hit: 10, seed: 67, after: { move: 'tap1', f: 27 }, stroke: through(10), inner: 0.3, answer: { chips: 1.1 } });
// --- THREE: HE THROWS IT: the left arm out at the mark, the axe far back behind his shoulder in the right; the step, the whole of him behind it, and it leaves his hand on picture 10; the hand
// goes on down past his left knee, comes up open, and on picture 21 the axe is back in it
const aThree = lay('axe', [
  at(0, { ...LB(34, 13, 50, -6, -4), ...Q(38, -4, 0, 0, -18, -16), px: 14, py: -1, pz: -15, yaw: -60, twist: -42, pitch: 4, bend: 8, side: -8, hunch: 4, faceTurn: 4, faceUp: 5 }, hold(-4, -19, 42, 204, 14)),
  at(3, { ...L(30, 6, 8, 20, 4, 10), ...Q(20, -4, 0, 0, -54, -44), px: 6, pz: -12, yaw: -58, twist: -40, pitch: -3, bend: -2, side: -10, faceTurn: 4, re: 20 }, hold(-16, -22, 52, 186, 24), LH(18, 0, 52, 10)),
  at(6, { ...L(28, 5, 12, 20, 2, 8), ...Q(8, -4, 0, 0, -70, -54), px: -4, pz: -12, yaw: -68, twist: -48, pitch: -9, bend: -8, side: -17, faceTurn: 6, faceUp: 2, re: 50 }, hold(-36, -17, 62, 172, 20), LH(30, 2, 62, 4)),
  at(8, { ...L(30, 5, 13, 14, 2, 8), ...Q(6, -4, 0, 4, -72, -56), px: -7, pz: -13.4, yaw: -72, twist: -52, pitch: -11, bend: -10, side: -20, faceTurn: 6, faceUp: 2, re: 54 }, hold(-42, -15, 60, 176, 4), LH(30, 3, 63, 4)),
  at(9, { ...L(44, 6, 5, -8, 6, 12), ...Q(4, -5, 2, 36, -36, -26), px: 9, pz: -11, yaw: -14, twist: -44, pitch: 6, bend: 0, side: -12, faceUp: 4, re: 44 }, hold(-4, -24, 74, 190, 52), LH(27, 14, 44, 20)),
  at(10, { ...LB(56, 12, 0, 10, 14), ...Q(6, -5, 2, 64, -14, -8), px: 23, py: 1, pz: -15, yaw: 24, twist: 6, pitch: 24, bend: 18, side: -2, hunch: 6, faceUp: 6, re: 14 }, hold(56, -6, 58, 360, 32), LH(16, 20, 30, 36)),
  at(12, { ...LB(56, 12, 0, 12, 16), ...Q(8, -5, 3, 68, -8, -4), px: 25, py: 2, pz: -19, yaw: 42, twist: 22, pitch: 28, bend: 28, side: 4, hunch: 10, faceUp: 10, re: 10 }, hold(50, 12, 26, 390, -30), LH(8, 20, 34, 40)),
  at(15, { ...LB(56, 12, 0, 12, 16), ...Q(10, -5, 2, 62, -12, -8), px: 23, py: 1, pz: -17, yaw: 30, twist: 18, pitch: 18, bend: 20, side: 2, hunch: 8, faceUp: 8, re: 10 }, hold(44, 2, 34, 372, 10), LH(8, 17, 32, 36)),
  at(18, { ...LB(56, 12, 0, 10, 14), ...Q(10, -5, 0, 48, -28, -20), px: 20, pz: -13, yaw: 2, twist: 0, pitch: 9, bend: 7, side: 0, hunch: 4, faceUp: 6, re: 16 }, hold(43, -11, 52, 360, 50), LH(16, 14, 32, 30)),
  at(21, { ...LB(56, 12, 0, 10, 14), ...Q(8, -5, 0, 40, -36, -26), px: 18, pz: -12, yaw: -12, twist: -10, pitch: 4, bend: 2, side: -2, faceUp: 6, re: 20 }, hold(40, -15, 58, 350, 74), LH(18, 12, 34, 28)),
  // (caught: what it weighs takes the arm back round over his shoulder, and him with it)
  at(24, { ...L(44, 6, 0, 0, 8, 14), ...Q(2, -5, 0, 10, -52, -40), px: 12, pz: -13, yaw: -46, twist: -34, pitch: -2, bend: -2, side: -8, re: 30 }, hold(-4, -28, 56, 214, 46), LH(22, 4, 44, 16)),
  at(28, { ...L(34, 7, 2, 0, 8, 14), ...Q(-16, -4, 2, 20, -48, -28), px: 4, pz: -13, yaw: -46, twist: -30, pitch: 4, bend: 6, side: 4 }, hold(-8, -19, 38, 176, 18), LH(4, -12, 34, 14)), at(32),
]);
put({ name: 'tap3', arm: 'axe', keys: aThree, n: 33, hit: 10, seed: 71, after: { move: 'tap2', f: 27 }, empty: (f) => f > 10.4 && f < 20.6, limp: (f) => [0, f > 10.4 && f < 20.6 ? 0.4 + 0.5 * clamp((f - 13) / 3) : 0], stroke: { 9: [7.8, 1], 10: [8.5, 1] }, inner: 0.3, answer: {} });

// --- AXE THROW: both hands, over the head, as one throws at a tree: the axe down behind his back, the chest open, the heels up; and it goes
const aHold = lay('axe', [
  at(0), at(3, { ...L(18, 6, 1, 0, 8, 14), ...Q(-24, -4, 0, 20, -40, -26), px: -5, pz: -14, yaw: -22, twist: -14, pitch: 6, bend: 8 }, hold(14, -16, 36, -14, 44)),
  at(6, { ...L(18, 6, 2, 14, 8, 14), ...Q(-22, -4, 0, 20, -34, -20), px: -9, pz: -7, yaw: -8, twist: -6, pitch: -5, bend: -12, side: -4, le: -40, re: -34, faceUp: 6 }, hold(-22, 0, 79, 0, 100), GRIP(-5.6)),
  at(9, { ...L(18, 6, 7, 20, 8, 14), ...Q(-22, -4, 0, 30, -34, -20), px: -15, pz: -7, yaw: -6, twist: -4, pitch: -14, bend: -32, side: -3, shrug: 0, le: -44, re: -40, faceUp: 8 }, hold(-36, 0, 72, 0, 166), GRIP(-5.6)),
  at(10, { ...L(32, 6, 5, -8, 8, 14), ...Q(-20, -4, 1, 48, -28, -16), px: 0, pz: -8, yaw: -2, twist: -1, pitch: 6, bend: -8, side: -3, le: -34, re: -30, faceUp: 6 }, hold(-18, 0, 84, 0, 132), GRIP(-5.6)),
  at(11, { ...LB(44, 12.6, 0, 10, 14), ...Q(-13, -4, 2, 62, -20, -12), px: 12, pz: -13, yaw: 2, twist: 1, pitch: 24, bend: 16, side: -2, hunch: 6, shrug: 0.8, faceUp: 6, le: 0, re: 0 }, hold(50, -1, 52, 0, 20), GRIP(-7)),
  at(13, { ...LB(44, 12.6, 0, 10, 14), ...Q(-11, -4, 3, 66, -18, -10), px: 14, pz: -18, yaw: 4, twist: 4, pitch: 32, bend: 32, hunch: 12, shrug: 1, faceUp: 12 }, hold(44, 0, 22, 0, -30)),
  at(17, { ...LB(44, 12.6, 0, 10, 14), ...Q(-10, -4, 0, 54, -24, -16), px: 11, pz: -16, yaw: -2, twist: -2, pitch: 20, bend: 22, hunch: 8, faceUp: 10 }, hold(38, -8, 27, 0, 0), GRIP(-9)), at(20, { ...LB(44, 12.6, 0, 10, 14), ...Q(-10, -4, 0, 46, -30, -20), px: 9, pz: -15, yaw: -10, twist: -8, pitch: 12, bend: 14, hunch: 6, faceUp: 8 }, hold(34, -12, 36, 0, 30), LH(20, 14, 30, 26)),
]);
put({ name: 'hold', arm: 'axe', keys: aHold, n: 21, hit: 11, seed: 73, empty: (f) => f > 11.4, limp: (f) => (f > 11.4 ? [0, 0.4 + 0.5 * clamp((f - 14) / 3)] : [0, 0]), stroke: { 10: [9, 1], 11: [9.3, 1] }, inner: 0.3, answer: {} });
// (he waits for it, low, the right hand open before him, the left ready; he shifts from foot to foot)
const WAIT: P = { ...L(30, 7, 0, 0, 10, 16), ...Q(-16, -4, 0, 24, -34, -24), px: 4, pz: -14, yaw: -16, twist: -10, pitch: 9, bend: 12, side: 0, hunch: 6, faceTurn: 0, faceUp: 6, ...hold(35, -12, 47, 0, 64), re: 26, ...LH(20, 14, 37, 30) };
put({ name: 'hold_on', arm: 'axe', n: 30, loop: true, empty: () => true, limp: () => [0, 0.9], wind: [-46, 8, 4], keys: flow([at(0, WAIT), at(8, WAIT, { pz: -16, bend: 14, rhz: 45 }), at(15, WAIT, { py: 1.6, pz: -14, rhz: 48, rhx: 36 }), at(23, WAIT, { py: 0.8, pz: -16, bend: 14, rhz: 45.4 }), at(30, WAIT)].map((k) => ({ ...k, pose: { ...H0, ...k.pose } })), FR / 2, H0) });
put({
  name: 'hold_end', arm: 'axe', n: 19, seed: 79, limp: (f) => [0.3 * clamp(1 - f / 6), 0],
  keys: lay('axe', [
    at(0, WAIT, { yaw: -18, twist: -12, pitch: 4, bend: 4, pz: -12 }, hold(33, -15, 56, -4, 76), LH(18, 15, 34, 30)),
    at(3, { ...L(30, 7, 0, 0, 10, 16), ...Q(-18, -4, 0, 10, -50, -38), px: -2, pz: -12, yaw: -46, twist: -36, pitch: -4, bend: -4, side: -8, re: 30 }, hold(-8, -30, 56, -146, 44), LH(24, 6, 46, 16)),
    at(7, { ...L(28, 7, 0, 0, 10, 16), ...Q(-24, -4, 0, 20, -48, -32), px: -3, pz: -15, yaw: -50, twist: -36, pitch: 2, bend: 6, side: 2 }, hold(-16, -20, 42, -182, 10), LH(6, -8, 40, 14)),
    at(11, { ...GL, ...GR, px: 0, pz: -13, yaw: -42, twist: -28 }, hold(-7, -17.4, 33, -194, 14)), at(18, { wAz: H0.wAz - 360 }),
  ]),
});

// --- AXE CYCLONE: one axe in each hand (the second comes into his left as the tap's comes into his right: of light), wound right round to his right; one turn, both arms flung wide, and both are away
const WOUND = (k: number): P => ({ ...L(18 + k, 5, 0, 4, -10, 0), ...Q(-22 - 2 * k, -4, 0, 10, -70, -54), px: -8 - 2 * k, pz: -17 - 2.4 * k, yaw: -56 - 6 * k, twist: -40 - 7 * k, pitch: 5, bend: 12 + 3 * k, side: -2, hunch: 7, shrug: 0.5, faceTurn: 6, faceUp: 5, ...hold(-26 - 2 * k, -23, 37 - k, 196, 14), re: 26, ...LH(2 - 2 * k, -18.5, 32 - k, 30) });
const wound2 = (f0: number, f1: number): readonly (readonly [number, number, number, number])[] => [[f0, 228, -8, 180], [f1, 228, -8, 180]];
put({
  name: 'big_in', arm: 'axe', n: 11, wind: [-46, 8, 4], two: [[5, 40, 20, 180], [8, -70, 4, 180], [10, -132, -8, 180]],
  keys: lay('axe', [at(0), at(3, { ...L(24, 6, 0, 0, 4, 10), ...Q(-22, -4, 0, 20, -50, -34), px: -2, pz: -14, yaw: -40, twist: -26, pitch: 5, bend: 9 }, hold(-8, -23, 36, 184, 20), LH(17, 2, 38, 20)), at(6, WOUND(0), { yaw: -46, twist: -30 }, hold(-20, -25, 39, 190, 18), LH(20, -4, 40, 30)), at(10, WOUND(0))]),
});
const sway = (n: number, k: number, by: number): Key3[] => flow(Array.from({ length: n + 1 }, (_, i) => { const p = WOUND(k + 0.15 * Math.sin((Math.PI * i) / n) ** 2) as Record<string, number>, j = by * Math.sin((i * Math.PI * 2 * 5) / n); return at(i, { ...H0, ...p, rhz: p.rhz + j * 0.6, lhz: p.lhz - j * 0.5, wEl: p.wEl + j } as P); }), FR / 2, H0);
put({ name: 'big_1', arm: 'axe', n: 20, loop: true, two: wound2(0, 20), keys: sway(20, 0, 0.3), wind: [-46, 8, 4] });
put({ name: 'big_2', arm: 'axe', n: 20, loop: true, two: wound2(0, 20), keys: sway(20, 0.5, 0.5), wind: [-60, 8, 8] });
put({ name: 'big_3', arm: 'axe', n: 16, loop: true, two: wound2(0, 16), keys: sway(16, 1, 0.9), wind: [-80, 8, 14] });
// (arms and axes one line, from the one head to the other, knees deep, going round)
const WIDE: P = { ...L(10, 5, 0, 10, 20, 24), ...Q(-8, -5, 0, 10, -30, -28), px: 0, py: 0, pz: -15, yaw: 0, twist: 0, pitch: 4, bend: 6, side: 0, hunch: 4, faceTurn: 0, faceUp: 2, ...hold(5, -38, 42, 272, 0), re: 20, ...LH(5, 38, 42, 20) };
put({
  name: 'big_go', arm: 'axe', n: 9, hit: 8, seed: 83, wind: [0, 0, 0], turn: (f) => (f < 6 ? 42 * f : 252 + 54 * (f - 6)), two: [[0, 228, -8, 180], [2, 150, -4, 90], [4, 92, 0, 90], [8, 88, 2, 90]],
  keys: lay('axe', [at(0, WOUND(1)), at(2, { ...WIDE, px: -3, yaw: -30, twist: -26, pz: -17 }, hold(-16, -33, 40, 226, 6), LH(20, 20, 42, 24)), at(4, WIDE), at(8, WIDE, { pz: -11, pitch: 0, bend: 0 }, hold(5, -38, 46, 272, 4), LH(5, 38, 46, 20))]),
  stroke: { 3: [1.6, 0.9], 4: [2, 1], 5: [2.6, 1], 6: [3.4, 1], 7: [4.4, 1], 8: [5.4, 1] }, inner: 0.35, answer: {},
});
put({
  name: 'big_end', arm: 'axe', n: 31, empty: () => true, limp: (f) => [clamp(1 - f / 8) * 0.8, 0.9], turn: (f) => 40 * (1 - Math.pow(1 - clamp(f / 8), 2)) * (1 - clamp((f - 10) / 10)),
  keys: flow([at(0, WIDE, { pz: -11, pitch: 0, bend: 0 }, hold(5, -38, 46, 272, 4), LH(5, 38, 46, 20)), at(3, WIDE, { pz: -16, pitch: 8, bend: 10 }, hold(8, -35, 40, 276, 0), LH(8, 35, 38, 24)), at(9, WIDE, { pz: -17, pitch: 12, bend: 14 }, hold(16, -28, 36, 300, 0), LH(16, 27, 34, 30)), at(18, WAIT), at(30, WAIT)].map((k) => ({ ...k, pose: { ...H0, ...k.pose } })), FR / 2, H0),
});
// =====================================================================================================================================================
// WHAT HE DOES WITH ANY WEAPON, the keys of his great sword (art/warrior_first_moves.ts) with a heavy head in his hands
/** Keys made for the sword's guard, told for the heavy one: as far as a key leaves the hilt and the blade where the guard has them, so far is the haft left where its own guard has it. */
const heavy = (keys: readonly Key3[], lift = 1): Key3[] => keys.map((k) => {
  const q = { ...k.pose } as Record<string, number>;
  if (q.rhIn !== 0) for (const f of ['rhx', 'rhy', 'rhz', 'wAz', 'wEl', 'wRoll'] as const) q[f] = (H0[f] as number) + ((q[f] ?? (S0[f] as number)) - (S0[f] as number)) * (f === 'wEl' ? lift : 1);
  if (q.lhIn === undefined || q.lhIn === 3) { q.lhIn = 3; q.lhx = H0.lhx; }
  return { ...k, pose: q as unknown as P };
});
const W0 = WF_MOVES;
for (const arm of ['axe', 'hammer'] as const) {
  put({ name: 'stand', arm, n: 60, loop: true, wind: [-46, 8, 4], keys: heavy(W0.stand.keys) });
  // (running: the haft at his right hip, the head behind him)
  put({ name: 'run', arm, n: 15, loop: true, wind: [-104, 0, 0], stride: 2.18, keys: runKeys.map((k) => { const q = k.pose as Record<string, number>; return { ...k, pose: { ...q, rhx: q.rhx - 2.5, rhy: 2.4, rhz: -17.5, lhIn: 3, lhx: -11.4, wAz: q.wAz + 2, wEl: q.wEl + 26, wRoll: 180 } as unknown as P }; }) });
  put({ name: 'struck_f', arm, n: 13, wind: [0, 0, 0], keys: heavy(W0.struck_f.keys) });
  put({ name: 'struck_b', arm, n: 13, wind: [0, 0, 0], keys: heavy(W0.struck_b.keys) });
}
/** (the sword's stood keys of his roll and his fall, as they are: the haft where the blade was; the head of a fallen man's weapon on the floor, its butt up) */
const LIKE: Readonly<Record<string, string>> = { roll: 'roll', fall: 'fall', town_stand: 'town', town_run: 'townrun' };
export const LENT = Object.keys(LIKE);
export const lentMove = (name: string): WfMove => (WF_MOVES as unknown as Record<string, WfMove>)[LIKE[name]];

/** RUNNING WITH EMPTY HANDS while the axe is out: his town run's arms on his fighting run's legs, his head lower. */
put({ name: 'run_empty', arm: 'axe', n: 15, loop: true, wind: [-104, 0, 0], stride: 2.18, empty: () => true, limp: () => [0.15, 0.35], keys: WF_MOVES.townrun.keys.map((k, i) => { const q = k.pose as Record<string, number>, r = runKeys[Math.min(i, runKeys.length - 1)].pose as Record<string, number>; return { at: k.at, ease: 'lin' as const, pose: { ...r, pitch: 17, bend: 12, yaw: q.yaw, twist: q.twist, side: 0, rhIn: q.rhIn ?? 0, rhx: q.rhx, rhy: q.rhy, rhz: q.rhz, lhIn: q.lhIn ?? 0, lhx: q.lhx, lhy: q.lhy, lhz: q.lhz, le: q.le ?? 0, re: q.re ?? 0 } as unknown as P }; }) });

// HE STRIKES AS HE WALKS (the axe's and the maul's: with the great sword he never does): from the hips up the blow, under them his own steps at his own pace, each blow beginning with the step the one before
// it ended on. 0 the way he faces, 1 to his left, 2 backwards, 3 to his right (heroes/kit.gd _way_of).
const STEPS = 14, A_BLOW = 20;
const walkingIn = (m: More, way: number): More => {
  const n = Math.min(m.n, m.hit! + 13), at0 = (f: number): Bones => bonesAt(m.keys, restOf(m.arm), f * FR), turn = way * 90, c = Math.cos(turn * D), s = Math.sin(turn * D);
  const keys: Key3[] = [];
  for (let j = 0; j <= 2 * n; j++) {
    const f = j / 2, b = at0(f), u = (((f + A_BLOW * Math.max(0, Number(m.name.slice(3)) - 1 || 0)) / STEPS) * RUN_T) % RUN_T, g = bonesAt(runKeys, S0, u) as Bones, d = g.lfx, e = g.rfx;
    // (the steps are short and low, his knees bent; his hips as low as the blow has them, no lower than his legs bear; what the blow has him lean out over his feet he keeps, by half)
    const l: V3 = [6 + d * 0.85 * c, 3 + d * 0.85 * s, g.lfz * 0.7], r: V3 = [-6 + e * 0.85 * c, -3 + e * 0.85 * s, g.rfz * 0.7], hx = b.px * 0.55, shift = hx - b.px;
    const q = { ...b, px: hx, py: b.py * 0.6, pz: Math.max(-13, Math.min(b.pz, -6)) + 0.35 * (g.pz ?? 0), yaw: b.yaw * 0.8, twist: b.twist + b.yaw * 0.2, lfx: l[0], lfy: l[1], lfz: l[2], lfp: g.lfp * 0.7, lft: 8, lk: 10, rfx: r[0], rfy: r[1], rfz: r[2], rfp: g.rfp * 0.7, rft: -26, rk: -20 } as Bones;
    if (q.rhIn === 2) q.rhx += shift;
    if (q.lhIn === 2) q.lhx += shift;
    keys.push({ at: f * FR, ease: 'lin', pose: q });
  }
  return { ...m, name: `${m.name}_walk${way}`, n, keys, after: undefined };
};
for (const m of [...MORE]) if (m.arm !== 'sword' && /^(tap\d|hold)$/.test(m.name) && !(m.arm === 'hammer' && m.name === 'hold')) for (let w = 0; w < 4; w++) put(walkingIn(m, w));

// =====================================================================================================================================================
// HIM IN A MOVE: his coat stepped through it 240 times a second; the stroke of what he strikes with a picture of its own over him
const DT = 1 / 240, COATS = new Map<string, Coat[]>(), BONES = new Map<string, Skeleton>();
export function inMove(m: More, f: number): Skeleton { const k = `${m.arm} ${m.name} ${f.toFixed(3)}`; let s = BONES.get(k); if (!s) BONES.set(k, (s = moreSkeleton(m, f))); return s; }
export function coatIn(m: More): Coat[] {
  const key = `${m.arm} ${m.name}`, had = COATS.get(key);
  if (had) return had;
  const s0 = moreSkeleton(m, 0), H = hangCoat(s0, [0, 0, 0]), copy = (): Coat => H.map((h) => h.rows()), out: Coat[] = [], air = m.wind ?? [-46, 8, 4], each = Math.round(1 / (m.fps * DT));
  const wind = (t: number): V3 => { const g = 1 + 0.3 * Math.sin(t * 7); return [air[0] * g, air[1] * g, air[2]]; };
  const go = (f0: number, pictures: number, take: boolean): void => { for (let f = 1; f <= pictures; f++) { for (let i = 1; i <= each; i++) { const t = f0 + f - 1 + i / each, now = clothNow(moreSkeleton(m, m.loop ? t % m.n : t), wind(t / m.fps)); H.forEach((h, n) => h.step(now[n], DT)); } if (take) out.push(copy()); } };
  if (m.after) { const a = coatIn(moreOf(m.arm, m.after.move)); H.forEach((h, i) => h.lay(a[m.after!.f][i])); }
  else if (m.loop) go(0, Math.ceil(48 / m.n) * m.n, false);
  else for (let i = 0; i < 1.2 / DT; i++) { const now = clothNow(s0, wind(i * DT)); H.forEach((h, n) => h.step(now[n], DT)); }
  out.push(copy());
  go(0, m.n - 1, true);
  COATS.set(key, out);
  return out;
}
/** Where what he strikes with has been. */
export function pathOf(m: More, f: number, arm: ArmOf | null, left = false): { root: V3; tip: V3 }[] | null {
  const q = m.stroke?.[f];
  if (!q) return null;
  const to = m.answer?.down && m.hit !== undefined && f >= m.hit ? m.hit : f, N = 30, w = (x: number): number => (m.loop ? x : Math.max(0, x));
  return Array.from({ length: N + 1 }, (_, i) => {
    const x = w(to + ((q[0] - to) * i) / N), s = moreSkeleton(m, m.loop ? ((x % m.n) + m.n) % m.n : x), h = left ? secondOf(m, x, s) : inHand(s);
    if (!arm || !h) { const g = swordOf(s); return { root: g.guard, tip: g.tip }; }
    return { root: onArm(arm, h, arm.root), tip: onArm(arm, h, arm.tip) };
  });
}
/** THE WEDGE of a thrust: thin blades of light from just behind its point back past him, opening as the air does before a thing that flies; nearly white at the point, torn at their ends. */
function layWedge(f: Form, tip: V3, d: V3, long: number, seed: number): void {
  const s: Stuff = { tones: GLOW, shade: (q) => q.u, glows: true, whole: 1, bold: 1.15 }, side = norm([-d[1], d[0], 0]), up: V3 = [side[1] * d[2] - side[2] * d[1], side[2] * d[0] - side[0] * d[2], side[0] * d[1] - side[1] * d[0]];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.4, h = hash(i, seed, 41), h2 = hash(i, seed, 77), L0 = 5 + 9 * h, L1 = (70 + 80 * h2) * long, open = 0.07 + 0.05 * h, w = 2.4 + 1.6 * h, o = (x: number): V3 => { const r = 3 + x * open; return at3(at3(tip, d, -x), side, Math.cos(a) * r, up, Math.sin(a) * r * 0.8); }, n: V3 = up, x: V3 = norm([side[0] * -Math.sin(a) + up[0] * Math.cos(a), side[1] * -Math.sin(a) + up[1] * Math.cos(a), side[2] * -Math.sin(a) + up[2] * Math.cos(a)]);
    f.begin(`sweep${i}`, s);
    const S = 8, rows = Array.from({ length: S + 1 }, (_, q) => { const e = q / S, c = o(L0 + (L1 - L0) * e), k = w * Math.sin(Math.PI * Math.min(1, 0.12 + 0.88 * e)) * 0.5; return [at3(c, x, k), at3(c, x, -k)]; });
    for (let q = 0; q < S; q++) { const u0 = 4.6 - 4 * (q / S), u1 = 4.6 - 4 * ((q + 1) / S); f.tri(rows[q][0], rows[q][1], rows[q + 1][1], n, n, n, [u0, 0], [u0, 0], [u1, 0]); f.tri(rows[q][0], rows[q + 1][1], rows[q + 1][0], n, n, n, [u0, 0], [u1, 0], [u1, 0]); }
  }
}
export interface Seen { d: Uint8ClampedArray; over: Uint8ClampedArray | null; him: Painted }
export function morePicture(m: More, side: WuSide, f: number, arm: ArmOf | null, o: { full?: boolean; over?: boolean; rim?: string | null } = {}): Seen {
  const s = inMove(m, f), coat = coatIn(m)[Math.min(m.n - 1, Math.round(f))], second = arm ? secondOf(m, f, s) : null, lmp = m.limp?.(f);
  const around = { coat, ...(arm ? { arm } : {}), ...(m.empty?.(f) ? { empty: true } : {}), ...(second ? { second } : {}), ...(lmp && (lmp[0] > 0 || lmp[1] > 0) ? { limp: lmp } : {}) };
  const him = paintFirst(s, side, around, o.rim === undefined ? FRIEND_RIM : o.rim).drawn, paths = [pathOf(m, f, arm), second || (m.two && m.stroke?.[f]) ? pathOf(m, f, arm, true) : null].filter((p) => p !== null), h = m.hit;
  const sp = h !== undefined && f >= h + 0.9 && f <= h + 5 && m.stroke?.[h] ? (() => { const at0 = (x: number): V3 => { const q = moreSkeleton(m, x); return arm ? onArm(arm, inHand(q), arm.strikes) : swordOf(q).tip; }, a = at0(h - 0.12), b = at0(h + 0.12), d = sub(b, a), l = len(d) || 1; return { at: b, way: (m.answer?.down ? [300, 0, 120] : [(d[0] / l) * 420, (d[1] / l) * 420, (d[2] / l) * 420 + 40]) as unknown as V3, t: (f - h + 0.6) / 30 }; })() : null;
  let over: Uint8ClampedArray | null = null;
  const wedge = m.wedge?.[f];
  if (o.over !== false && (paths.length || sp || wedge)) {
    const both = paintFirst(s, side, { ...around, with: (form, cam) => { paths.forEach((p, i) => layBrush(form, p!, { ...(m.hit !== undefined && !i && /^hold/.test(m.name) && m.arm !== 'sword' ? { eye: cam.eye, edge: onEdge(pathOf(m, m.hit, arm) ?? p!, cam.eye) } : {}), left: m.stroke![f][1], seed: (m.seed ?? 1) + i * 7, colours: GLOW, inner: m.inner ?? 0.44, tail: m.tail ?? 0.74, name: i ? 'sweepB' : 'sweep' })); if (wedge) layWedge(form, swordOf(s).tip, s.point, wedge, m.seed ?? 1); if (sp && !m.empty?.(f)) laySplinters(form, sp.at, sp.way, cam.eye, sp.t, 7, m.seed ?? 1, GLOW); } }, null).drawn;
    over = new Uint8ClampedArray(both.px.d.length);
    const steel = him.names.map((n) => /^(edge|groove|spine|cross|block)/.test(n)), W = him.px.w, head = (i: number): boolean => [0, -1, 1, -W, W].some((d) => him.part[i + d] >= 0 && steel[him.part[i + d]]);
    for (let i = 0; i < both.part.length; i++) if (both.part[i] >= 0 && both.names[both.part[i]].startsWith('sweep') && !((arm || m.answer?.down) && head(i)) && !(wedge && him.part[i] >= 0)) over.set(both.px.d.subarray(i * 4, i * 4 + 4), i * 4);
  }
  if (!o.full || !over) return { d: him.px.d, over, him };
  const d = new Uint8ClampedArray(him.px.d);
  for (let i = 0; i < d.length; i += 4) if (over[i + 3]) d.set(over.subarray(i, i + 4), i);
  return { d, over, him };
}
/** What he does with any weapon, as his figure's file has it (roll, fall, town), this weapon in his hands or on his back. */
export function lentPicture(name: string, side: WuSide, i: number, arm: ArmOf | null): Seen {
  const m = lentMove(name), c = (LENT_COATS.get(name) ?? LENT_COATS.set(name, drape(m)).get(name))!, him = paintFirst(skeletonAt(m, i, m.fps), side, { ...aroundAt(m, i, c), ...(arm ? { arm } : {}) }).drawn;
  return { d: him.px.d, over: null, him };
}
const LENT_COATS = new Map<string, Coat[]>();
/** THE AXE IN THE AIR, by itself: spinning flat about its balance, a fan of light behind each edge; picture `i` of `FLY`. */
export const FLY = 8;
export function flyPicture(arm: ArmOf, i: number): Uint8ClampedArray {
  const cam = sideCam('front'), form = new Form(), heart = 26, at0 = (deg: number): HeldAt => { const a = deg * D, d: V3 = [Math.cos(a), Math.sin(a), 0.1]; return { at: at3([0, 0, 0], d, -heart), point: norm(d), across: norm([-Math.sin(a), Math.cos(a), 0]) }; }, h = at0((i * 360) / FLY);
  arm.lay(form, h, 1);
  layBrush(form, Array.from({ length: 37 }, (_, j) => { const q = at0((i * 360) / FLY - 8 - j * 5.4); return { root: at3(q.at, q.point, 24), tip: at3(q.at, q.point, 50) }; }), { seed: 3, colours: GLOW, inner: 0, tail: 0.8, bristles: 10 });
  return paint(form, cam, { rim: null, group: (n) => n }).px.d;
}
export const ALL: readonly More[] = MORE;
export const moreOf = (arm: ArmKind, name: string): More => { const m = MORE.find((q) => q.arm === arm && q.name === name); if (!m) throw new Error(`no ${name} with the ${arm}`); return m; };
void bare0; void swordOf; void at3; void add; void norm; void onArm; void inHand; void layBrush; void laySplinters; void paintFirst; void FRIEND_RIM; void hangCoat; void clothNow; void GLOW;
export type { ArmOf, Coat, Painted, WuSide };
