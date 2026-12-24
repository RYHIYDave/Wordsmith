// THE HEADSMAN PAINTED ANEW: HIS LISTS, his pictures one by one (art/headsman_anew.ts paints them; tools/headsman_anew_bake.ts bakes them). The
// moves are art/headsman2_moves.ts's: every time, reach and foot as it was.
import type { Px } from '../engine/px';
import type { Drawn7 } from './anew_solid';
import { H2_BODY, H2_FLURRY_HITS, axe2Of, axeWay, fromHisSide } from './headsman2';
import { HEADSMAN_2, H2_READY, H2_SHIFT, H2_VAULT } from './headsman2_moves';
import { biteAt, strikeThrough } from './headsman_anew_fx';
import type { AxeAt } from './headsman_anew_fx';
import { tall } from './headsman_anew_tall';
import { about, add, bonesAt, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { Bones, Skeleton, V3 } from './skeleton';
import { HA_CANVAS, buildHa, paintHa } from './headsman_anew';
import type { Built, HaExtra } from './headsman_anew';
import { clothOf } from './headsman_anew_cloth';
import type { ClothWay, Hung } from './headsman_anew_cloth';
import { EIGHT_VIEW } from './facings_turn';
import { TILE3, momentOf, paintMob } from './new_mobs3';
import type { MobMove, Moment } from './new_mobs3';
import { HEADSMAN_ENTRANCE } from './headsman2_entrance';
import { WHET_OUT } from './headsman2_light';
import { along } from './anew_solid';
import { stage } from './skin';
import type { Stage } from './skin';
import type { WuSide } from './warrior_up';

export interface HaMove { mv: MobMove; n: number; fps: number; loop: boolean; old: string }
const M = HEADSMAN_2, X = M.more as Readonly<Record<string, MobMove>>;

// --- HIS WHOLE BODY IN IT. His moves are today's; what is added is of the trunk and the hips alone, over his keys, at the places of greatest force: his
// hands stay where the keys put them, and so the axe, its reach and its times (tools/headsman_anew_force.ts measures it). Each: when, and how much more.
type More = Partial<Record<'px' | 'py' | 'pz' | 'pitch' | 'bend' | 'roll' | 'twist' | 'yaw' | 'side' | 'faceUp' | 'faceTurn', number>>;
type Way = readonly (readonly [number, More])[];
const BODY: Readonly<Record<string, Way>> = {
  // coiled down over the back foot; then all his length behind the blade; and he slides on after it
  attack: [[0, {}], [0.2, { px: -6, pz: -17, twist: -8, bend: 0, pitch: 2 }], [0.52, { px: -9, pz: -20, twist: -14, bend: 2, pitch: 3 }], [0.6, { px: 6, pz: -12, pitch: 12, bend: 5, twist: 5 }], [0.74, { px: 9, pz: -13, pitch: 13, bend: 6, twist: 8 }], [1.0, { px: 5, pz: -11, pitch: 6, bend: 3 }], [1.3, {}]],
  dashL: [[0, {}], [0.07, { pz: -7, bend: 6, pitch: 6 }], [0.2, { roll: -13, pz: -6, bend: 7, pitch: 5 }], [0.31, { roll: -8, pz: -7, bend: 7 }], [0.4, { roll: 5, pz: -8, bend: 5 }], [0.5, {}]],
  dashR: [[0, {}], [0.07, { pz: -7, bend: 6, pitch: 6 }], [0.2, { roll: 13, pz: -6, bend: 7, pitch: 5 }], [0.31, { roll: 8, pz: -7, bend: 7 }], [0.4, { roll: -5, pz: -8, bend: 5 }], [0.5, {}]],
  flurry: [[0, {}], [0.36, { px: -5, pz: -6, twist: -8, bend: 5 }], [0.54, { px: -2, pz: -5, twist: -8 }], [0.62, { px: 5, pz: -6, pitch: 10, bend: 5, twist: 6 }], [0.76, { px: 4, pz: -6, pitch: 9, twist: 8 }], [0.94, { pz: -2, twist: 6, bend: -4 }], [1.08, { px: 5, pz: -7, pitch: 10, bend: 5, twist: -6 }], [1.2, { px: 4, pz: -6, pitch: 9, twist: -8 }], [1.42, { pz: 2, bend: -10, pitch: -6 }], [1.54, { px: 6, pz: -8, pitch: 12, bend: 9 }], [1.8, { px: 4, pz: -8, pitch: 11, bend: 8 }], [2.15, {}]],
  wheel: [[0, {}], [0.4, { px: -4, pz: -5, bend: 4 }], [0.78, { pz: -9, pitch: 12, bend: 8, px: 3 }], [1.62, { pz: -9, pitch: 12, bend: 8, px: 3 }], [1.95, { pz: -4, pitch: 3 }], [2.3, {}]],
  vault: [[0, {}], [0.3, { pz: -8, bend: 8, pitch: 6 }], [0.5, { pz: -7, bend: 6 }], [0.62, {}], [1.12, {}], [1.24, { pz: 3, bend: -12, pitch: -7 }], [1.36, { pz: 2, bend: -9, pitch: -4 }], [1.44, { px: 5, pz: -8, pitch: 11, bend: 9 }], [1.95, { px: 4, pz: -8, pitch: 10, bend: 9 }], [2.4, {}]],
  // struck: folded over the blow
  reel: [[0, { pitch: 14, bend: 12 }], [0.045, { px: -11, pz: -11, pitch: 30, bend: 30, faceUp: -24, twist: 8 }], [0.14, { px: -9, pz: -9, pitch: 23, bend: 22, faceUp: -18, twist: 5 }], [0.3, {}]],
};
function moreAt(w: Way, t: number): More {
  let i = 0;
  while (i < w.length - 2 && t > w[i + 1][0]) i++;
  const [t0, a] = w[i], [t1, b] = w[i + 1], u0 = Math.max(0, Math.min(1, (t - t0) / (t1 - t0))), u = u0 * u0 * (3 - 2 * u0), o: More = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)]) as Set<keyof More>) o[k] = (a[k] ?? 0) + ((b[k] ?? 0) - (a[k] ?? 0)) * u;
  return o;
}
/** THE VAULT'S WAY BACK UP, long after its blow, a little slower (the force card: "nothing after the hit is fast"): from 1.8 s on, the keys an eighth
 * further apart; he stood still for its last eight pictures, so it ends where and when it did. */
const BACK_UP = 1.8, SLOWER = 0.87;
const eased = (mv: MobMove): MobMove => ({ ...mv, motion: { ...mv.motion, keys: mv.motion.keys.map((k) => (k.at <= BACK_UP ? k : { ...k, at: BACK_UP + (k.at - BACK_UP) / SLOWER })) }, feet: mv.feet && ((t) => mv.feet!(t <= BACK_UP ? t : BACK_UP + (t - BACK_UP) * SLOWER)) });
/** A move with more of his body in it. */
function bodied(list: string, mv: MobMove): MobMove {
  const w = BODY[list];
  if (!w) return mv;
  return { ...mv, feet: (t) => {
    const q = bonesAt(mv.motion.keys, mv.rest, t) as unknown as Record<string, number>, o: Record<string, number> = { ...(mv.feet?.(t) ?? {}) } as Record<string, number>, m = moreAt(w, t);
    for (const k of Object.keys(m) as (keyof More)[]) o[k] = (o[k] ?? q[k]) + (m[k] as number);
    return o as Partial<Bones>;
  } };
}

// --- HIS DEATH: he stands; the axe goes first, and rings; the coat sinks in on nothing, fold by fold; the hood comes down last, slips off, empty --------------
const HANG_ARM = -(H2_BODY.upperArm + H2_BODY.foreArm) * 0.93;
const DYING: MobMove = { name: 'The Headsman’s coat sinks in on nothing', rest: H2_READY, motion: { keys: [
  { at: 0, pose: {} },
  { at: 0.1, pose: { px: -5, pitch: -7, bend: -8, faceUp: 14 }, ease: 'out' },
  { at: 0.34, pose: { px: -2, pz: -1.5, pitch: 1, bend: 2, yaw: -14, twist: 0, faceTurn: 8, faceUp: 2, lhIn: 0, lhx: 5, lhy: 7, lhz: HANG_ARM, le: -10, rhIn: 0, rhx: 6, rhy: -7, rhz: HANG_ARM, re: 10 }, ease: 'io' },
  { at: 0.72, pose: { px: -1, pz: -1.5, pitch: 3, bend: 4, yaw: -14, twist: 0, faceTurn: 6, faceUp: -10, lhIn: 0, lhx: 5, lhy: 6, lhz: HANG_ARM, le: -10, rhIn: 0, rhx: 6, rhy: -6, rhz: HANG_ARM, re: 10 }, ease: 'io' },
  { at: 2.6, pose: { px: -1, pz: -1.5, pitch: 3, bend: 4, yaw: -14, twist: 0, faceTurn: 6, faceUp: -16, lhIn: 0, lhx: 5, lhy: 6, lhz: HANG_ARM, le: -10, rhIn: 0, rhx: 6, rhy: -6, rhz: HANG_ARM, re: 10 }, ease: 'lin' },
] } };
export const HA_DIE = { axe: 0.24, rings: 0.72, sinks: 0.78, down: 1.5, hood: 1.24, slips: 1.72, still: 2.12 } as const;
const c1 = (v: number): number => Math.max(0, Math.min(1, v)), ez = (v: number): number => { const k = c1(v); return k * k * (3 - 2 * k); };
/** How far the man is gone out of his clothes. */
export const goneAt = (t: number): number => ez((t - HA_DIE.sinks + 0.06) / 0.16) * 0.2 + 0.8 * c1((t - HA_DIE.sinks) / (HA_DIE.down - HA_DIE.sinks)) ** 1.5;
/** His bones as he dies: from the shoulders down everything sinks straight down; the hood hangs a moment in the air by itself, falls after, and slips off to its side. */
export function sunk(s: Skeleton, t: number): Skeleton {
  const g = goneAt(t);
  if (t < HA_DIE.sinks - 0.06) return s;
  const k = c1((t - HA_DIE.sinks) / (HA_DIE.down - HA_DIE.sinks)), low = (p: V3): V3 => {
    // (fold by fold: what is low is down first)
    const h = p[2] / 100, d = c1((k - 0.16 * h) / (1 - 0.16)) ** 1.7;
    return [p[0] + 3 * d, p[1], Math.max(3, p[2] * (1 - d) + d * (3 + p[2] * 0.115))];
  };
  const o = { ...s, pelvis: low(s.pelvis), waist: low(s.waist), ribs: low(s.ribs), back: low(s.back), neck: low(s.neck), shoulderL: low(s.shoulderL), shoulderR: low(s.shoulderR), elbowL: low(s.elbowL), elbowR: low(s.elbowR), handL: low(s.handL), handR: low(s.handR) };
  // the hood
  const f = c1((t - HA_DIE.hood) / (HA_DIE.slips - HA_DIE.hood)), top = s.head[2] - 3 * ez((t - HA_DIE.sinks) / 0.3), over = ez((t - HA_DIE.slips + 0.05) / (HA_DIE.still - HA_DIE.slips));
  const z = Math.max(o.neck[2] + 10.4, top + (o.neck[2] + 10.4 - top) * f * f), ff = norm([s.face[0][0], s.face[0][1], 0]), fl: V3 = [-ff[1], ff[0], 0];
  const head: V3 = [s.head[0] + ff[0] * 21 * over + fl[0] * 10 * over + 2, s.head[1] + ff[1] * 21 * over + fl[1] * 10 * over, z + (9.2 - z) * over + 3 * Math.sin(Math.PI * over)];
  const a = 84 * over, turnR = (v: V3): V3 => about(v, ff, a), up: V3 = norm(lerp3(s.face[2], [0, 0, 1], ez((t - HA_DIE.sinks) / 0.3)));
  const F = norm(sub(s.face[0], mul(up, dot(s.face[0], up)))), Lf = cross(up, F);
  const skullD = sub(s.skull, s.head);
  return { ...o, head, skull: add(head, skullD), face: [norm(add(F, [0, 0, 0.35 * over])), turnR(Lf), turnR(up)] as unknown as Skeleton['face'], hips: s.hips, ...(g ? {} : {}) };
}
/** The axe as it falls: over to his right, its broad side coming down flat; it rings, and lies. */
function fallen(s0: Skeleton, q0: Moment['q'], t: number): { butt: V3; way: V3; out: V3 } | null {
  if (t < HA_DIE.axe) return null;
  const a0 = axe2Of(s0, q0), p0 = s0.point, k = c1((t - HA_DIE.axe) / (HA_DIE.rings - HA_DIE.axe)), hop = t > HA_DIE.rings ? 0.09 * Math.abs(Math.sin(((t - HA_DIE.rings) / 0.17) * Math.PI)) * Math.exp(-(t - HA_DIE.rings) * 9) : 0;
  const side = norm([-0.35, -1, 0]), az = norm(lerp3(norm([p0[0], p0[1], 0]), side, ez(k * 1.4))), el0 = Math.asin(p0[2]), el = el0 * (1 - k ** 2.2) + hop, way: V3 = [az[0] * Math.cos(el), az[1] * Math.cos(el), Math.sin(el)];
  const butt: V3 = [a0.butt[0] + 4 * k, a0.butt[1] - 2 * k, Math.max(3.2, a0.butt[2] * (1 - k * k * 1.6))];
  const flat = norm(cross([0, 0, 1], way)), out0 = norm(sub(a0.out, mul(way, dot(a0.out, way)))), out = norm(lerp3(out0, dot(out0, flat) < 0 ? mul(flat, -1) : flat, ez(k * 1.1)));
  return { butt, way, out: norm(sub(out, mul(way, dot(out, way)))) };
}

// --- A HEAVY BLOW: he spins with it, right round, and catches himself on the axe, its spike in the floor (of his pictures alone: he is held by nothing) ------
const HEAVY: MobMove = { name: 'The Headsman spun round by a blow', rest: H2_READY, motion: { keys: [
  { at: 0, pose: {} },
  { at: 0.07, pose: { px: -7, pz: H2_READY.pz - 9, pitch: 24, bend: 26, twist: 12, side: 5, faceUp: -20 }, ease: 'out' },
  { at: 0.3, pose: { px: -3, pz: H2_READY.pz - 5, pitch: 14, bend: 12, roll: -9, twist: 8 }, ease: 'lin' },
  { at: 0.42, pose: { px: 4, pz: H2_READY.pz - 15, pitch: 27, bend: 18, faceUp: -10, rhIn: 2, rhx: 31, rhy: -15, rhz: 58, ...axeWay([0.1, 0.02, 1], [-0.1, -1, 0]) }, ease: 'in' },
  { at: 0.54, pose: { px: 5, pz: H2_READY.pz - 17, pitch: 30, bend: 20, faceUp: -4, rhIn: 2, rhx: 31, rhy: -15, rhz: 58, ...axeWay([0.12, 0.02, 1], [-0.1, -1, 0]) }, ease: 'out' },
  { at: 0.8, pose: {}, ease: 'io' },
] } };
const spinAt = (t: number): number => 360 * (1 - (1 - c1(t / 0.42)) ** 1.7);
/** His bones turned round where he stands. */
function spun(s: Skeleton, t: number): Skeleton {
  const a = spinAt(t);
  if (a <= 0 || a >= 360) return s;
  const o = { ...s } as unknown as Record<string, unknown>, r = (v: V3): V3 => about(v, [0, 0, 1], a);
  for (const k of Object.keys(o)) { const v = o[k]; if (!Array.isArray(v) || k.startsWith('pole')) continue; o[k] = typeof v[0] === 'number' ? r(v as unknown as V3) : (v as V3[]).map(r); }
  return o as unknown as Skeleton;
}

/** His lists, as many pictures at as many a second as today's (godot/assets/monsters/lists.json). */
const L = (list: string, mv: MobMove, n: number, fps: number, loop: boolean, old = list): HaMove => ({ mv: bodied(list, mv), n, fps, loop, old });
export const HA_MOVES: Readonly<Record<string, HaMove>> = {
  idle: L('idle', M.stand, 20, 10, true, 'stand'),
  walk: L('walk', M.walk, 10, 15, true),
  attack: L('attack', M.attack, 46, 30, false),
  die: L('die', DYING, 53, 20, false, 'dying'),
  reel: L('reel', M.reel, 10, 30, false),
  setOff: L('setOff', X.setOff, 11, 30, false),
  halt: L('halt', X.halt, 13, 30, false),
  flurry: L('flurry', X.flurry, 72, 30, false),
  wheel: L('wheel', X.wheel, 72, 30, false),
  vault: L('vault', eased(X.vault), 76, 30, false),
  dashL: L('dashL', X.dashL, 16, 30, false),
  dashR: L('dashR', X.dashR, 16, 30, false),
  heavy: L('heavy', HEAVY, 25, 30, false, 'reel'),
};
export const HA_LISTS = Object.keys(HA_MOVES);

/** The air he goes through, in his quickest moments: from when to when, and how hard along his front and his left. */
const AIR: Readonly<Record<string, readonly (readonly [number, number, number, number])[]>> = {
  attack: [[0.5, 0.86, -1500, -500]], dashL: [[0.08, 0.44, 0, -2300]], dashR: [[0.08, 0.44, 0, 2300]],
  flurry: [[0.44, 0.76, -1500, -700], [0.88, 1.22, -900, 1500], [1.36, 1.7, -1500, -700]], wheel: [[0.6, 1.76, -1300, 0]], vault: [[0.56, 0.9, -700, 0], [0.94, 1.3, -1800, 0], [1.34, 1.6, -1100, 0]],
};
/** The coat laid out behind him while he goes through it: quick to rise, slower to fall. */
const rushOf = (air: readonly (readonly [number, number, number, number])[]) => (t: number): readonly [number, V3] => {
  let K = 0, d: V3 = [0, 0, 0];
  for (const [a, b, x, y] of air) { const k = ez((t - a + 0.03) / (0.4 * (b - a))) * (1 - ez((t - b + 0.04) / 0.3)) * Math.min(1, 0.25 + Math.hypot(x, y) / 1900); K = Math.max(K, k); d = add(d, mul(norm([x, y, 0]), k)); }
  return [K, norm(d, [-1, 0, 0])];
};
const last = (h: Hung[]): Hung => h[h.length - 1];
export function hungOf(list: string): Hung[] {
  const m = HA_MOVES[list], base: ClothWay = { n: m.n, fps: m.fps, loop: m.loop, bones: tallOf };
  if (list === 'idle' || list === 'walk') return clothOf(list, M, m.mv, base);
  const idle = hungOf('idle')[0];
  if (list === 'halt') return clothOf(list, M, m.mv, { ...base, from: last(hungOf('walk')), to: idle });
  if (list === 'setOff') return clothOf(list, M, m.mv, { ...base, from: idle, to: hungOf('walk')[0] });
  const [sx, sy] = H2_SHIFT[list] ?? [0, 0];
  if (list === 'reel') return clothOf(list, M, m.mv, { ...base, from: idle, push: (t, s) => (t < 0.16 ? [s.face[0][0] * 11000 + s.face[1][0] * 7000 * Math.cos(t * 16), s.face[0][1] * 11000 + s.face[1][1] * 7000 * Math.cos(t * 16), 500] : [0, 0, 0]) });
  if (list === 'die') return clothOf(list, M, m.mv, { ...base, from: idle, body: sunk, gone: goneAt, wind: (t) => (t > HA_DIE.still - 0.1 ? [900 * Math.max(0, 1 - (t - HA_DIE.still + 0.1) / 0.62), 700 * Math.max(0, 1 - (t - HA_DIE.still + 0.1) / 0.62), 380] : [-20, 0, 0]) });
  if (list === 'heavy') return clothOf(list, M, m.mv, { ...base, from: idle, to: idle, body: spun });
  const air = AIR[list];
  return clothOf(list, M, m.mv, { ...base, from: idle, to: idle, wind: air ? (t) => { const w = air.reduce<V3>((s, [a, b, x, y]) => { const k = t < a || t > b ? 0 : Math.sin(((t - a) / (b - a)) * Math.PI); return [s[0] + x * k, s[1] + y * k, 0]; }, [0, 0, 0]); return [w[0] - 20, w[1] + 20 * Math.sin(t * 5), 0]; } : undefined, rush: air && rushOf(air), shift: [sx * TILE3, sy * TILE3] });
}
/** A moment of his with his body made tall (art/headsman_anew_tall.ts): his hands and his axe as his moves have them. */
function tallMoment(o: Moment): Moment {
  const a = axe2Of(o.s, o.q), on = (p: V3): number => 1 - ez((len(sub(p, add(a.butt, mul(o.s.point, dot(sub(p, a.butt), o.s.point))))) - 2.6) / 14);
  return { ...o, s: tall(o.s, o.q as unknown as Bones, on(o.s.handL), o.move === DYING.name ? 1 - ez((o.t - HA_DIE.axe + 0.14) / 0.2) : 1) };
}
/** (his cloth is hung on the same bones) */
const tallOf = (s: Skeleton, m: Moment): Skeleton => tallMoment({ ...m, s }).s;
export const poseOf = (list: string, t: number): Moment => {
  const m = HA_MOVES[list], o = tallMoment(momentOf(M, m.mv, t, list === 'attack' ? M.hit : m.mv.blurAt));
  return list === 'die' ? { ...o, s: sunk(o.s, t) } : list === 'heavy' ? { ...o, s: spun(o.s, t) } : o;
};
export const momentAt = (list: string, i: number): Moment => poseOf(list, i / HA_MOVES[list].fps);
const leadOf = (list: string, t: number, st: Stage): number => { const k = Math.min(1, Math.max(0, t / 0.2)); return list === 'vault' && fromHisSide(st) && t < 1.4 ? k * k * (3 - 2 * k) : 0; };
function extraOf(list: string, i: number, m: Moment, st: Stage): HaExtra {
  if (list === 'heavy') {
    const t = i / HA_MOVES.heavy.fps, o = momentOf(M, HEAVY, t), a = axe2Of(o.s, o.q), r = (v: V3): V3 => about(v, [0, 0, 1], spinAt(t));
    return { eyes: 1, axe: { butt: r(a.butt), way: r(o.s.point), out: r(a.out) } };
  }
  if (list !== 'die') return { eyes: 1 + 0.7 * Math.min(1, m.glint), lead: leadOf(list, m.t, st) };
  const t = i / HA_MOVES.die.fps, was = momentOf(M, HA_MOVES.die.mv, HA_DIE.axe);
  const x: HaExtra = { gone: goneAt(t), eyes: Math.max(0, 1 - c1((t - 0.5) / 0.7)), curl: 0.3 };
  const f = fallen(was.s, was.q, t);
  return f ? { ...x, axe: f } : x;
}
/** When his blade is seen in the air behind itself, over how long (seconds), and at how many places. */
function seenThrough(list: string, t: number): [number, number] | null {
  const over = HA_MOVES[list].mv.trailOver;
  if (!over || !over(t)) return null;
  return list === 'wheel' ? [0.2, 4] : [0.13, 3];
}
/** WHERE AND WHEN HIS BLADE BITES THE FLOOR: seconds into the move, and how big. */
const BITES: Readonly<Record<string, readonly [number, number]>> = { flurry: [H2_FLURRY_HITS[2], 1.15], vault: [H2_VAULT.hit, 1.5] };
/** ANOTHER BLADE IN HIS HANDS (art/headsman_anew_fight.ts gives his fight's, for the bake): what is built of him fitted with it, and what it sweeps painted. */
export type BladeWay = { butt: V3; pt: V3; out: V3 };
export const BLADE: { fit: ((g: Built) => Built) | null; sweep: ((px: Px, dr: Drawn7, st: Stage, way: (b: number) => BladeWay, span: number, seed: number) => void) | null } = { fit: null, sweep: null };
const buildHaFitted = (...a: Parameters<typeof buildHa>): Built => fitted(buildHa(...a));
const fitted = (g: Built): Built => (BLADE.fit ? BLADE.fit(g) : g);
/** Him built and not painted (tools/headsman_anew_peak.ts). */
export function builtAt(list: string, i: number, st: Stage): { g: Built; m: Moment } {
  const m = momentAt(list, i);
  return { g: buildHa(m, hungOf(list)[i], extraOf(list, i, m, st), st.eye), m };
}
export interface HaLight { x: number; y: number; r: number; color: string; a: number }
export function paintHaAt(list: string, i: number, side: WuSide): { px: Px; g: Built; m: Moment; lights: HaLight[] } {
  if (SCENE_MOVES[list]) return paintScene(list, i, side);
  const { w, h, ax, ay } = HA_CANVAS, st = stage(EIGHT_VIEW[side], ax, ay, { w, h }), m = momentAt(list, i), H = hungOf(list);
  const x = extraOf(list, i, m, st), g = fitted(buildHa(m, H[i], x, st.eye));
  // (standing, his light is that of the round's first picture: no plate flickers as he breathes)
  const still = list === 'idle' && i ? fitted(buildHa(momentAt(list, 0), H[0], x, st.eye)) : null;
  const { px, dr } = paintHa(g, st, still);
  const t = i / HA_MOVES[list].fps, thr = seenThrough(list, t), lights = lightsOf(g, st, x.eyes ?? 1);
  const axeAt = (b: number): AxeAt => { const o = poseOf(list, t - b), a = axe2Of(o.s, o.q, leadOf(list, t, st)); return { butt: a.butt, pt: o.s.point, out: a.out, hand: o.s.handR }; };
  // (the dark a little less where his body IS: his moves carry him off the spot of floor his light stands on. Black: it adds no colour)
  { const [X, Y] = st.at(lerp3(m.s.ribs, m.s.pelvis, 0.4)); lights.push({ x: Math.round(X / 2), y: Math.round(Y / 2), r: list === 'die' ? 32 : 25, color: '#000000', a: list === 'die' ? 0.9 : 0.62 }); }
  if (thr) {
    if (BLADE.sweep) BLADE.sweep(px, dr, st, (b) => { const q = axeAt(b); return { butt: q.butt, pt: q.pt, out: q.out }; }, Math.min(thr[0], 0.16), 3);
    else strikeThrough(px, dr, st, axeAt, thr[0], thr[1], list === 'wheel' ? 3 + (i % 5) : 3);
    if (g.axe) { const [X, Y] = st.at(g.axe.edge); lights.push({ x: X / 2, y: Y / 2, r: 9, color: '#ff9ab0', a: 0.3 }); }
  }
  const bite = BITES[list];
  if (bite && t >= bite[0] - 1e-6 && t < bite[0] + 0.42) {
    const o = poseOf(list, bite[0] + 0.03), a = axe2Of(o.s, o.q), low = [a.edge, a.horns[0], a.horns[1]].reduce((p, q) => (q[2] < p[2] ? q : p));
    biteAt(px, dr, st, [low[0], low[1], 0.5], [0.8, 0, 0], t - bite[0], bite[1]);
  }
  if (list === 'die' && t >= HA_DIE.rings && g.axe) biteAt(px, dr, st, [g.axe.eye[0], g.axe.eye[1], 0.5], [0, 0, 0], t - HA_DIE.rings, 0.62);
  return { px, g, m, lights };
}
/** What he gives off: the two points in his hood (game pixels on his canvas). */
function lightsOf(g: Built, st: Stage, lamp: number): HaLight[] {
  if (lamp < 0.1) return [];
  return g.eyes.filter((e) => st.near(e) > st.near(g.b.glows[0].a) - 30).map((e) => { const [X, Y] = st.at(e); return { x: Math.round(X * 50) / 100, y: Math.round(Y * 50) / 100, r: 2.2 + 1.2 * Math.max(0, lamp - 1), color: '#ff4f8a', a: Math.min(0.5, 0.26 * lamp) }; });
}

// (how the scene poses a stand's bones, for his fight's painter: art/headsman_anew_fight.ts)
export { bonesOf } from './headsman2_scene';
export type { Stand } from './headsman2_scene';

// --- HIS ENTRANCE (art/headsman2_scene.ts): the same scene, poses and times; he is painted anew in it, his stone and his sparks are the scene's own ----------
const E = HEADSMAN_ENTRANCE, EM = E.more as Readonly<Record<string, MobMove>>;
export const SCENE_MOVES: Readonly<Record<string, { mv: MobMove; n: number }>> = Object.fromEntries((['whet', 'light', 'turn'] as const).map((l) => { const k = EM[l].motion.keys; return [l, { mv: EM[l], n: Math.round(k[k.length - 1].at * 30) + 1 }]; }));
export const SCENE_LISTS = Object.keys(SCENE_MOVES);
/** AT HIS WORK THE AXE RISES WITH HIM. His body is higher than the one the scene was made for; so that blade, stone and sparks are where they were ON HIM, before
 * his chest and his face and never lower, they are lifted as much as his shoulders are; and let down as he swings the haft's foot to the floor. */
const RISEN = 19;
const risenAt = (list: string, t: number): number => (list === 'whet' ? RISEN : list === 'light' ? RISEN * (1 - ez((t - 0.07) / 0.15)) : 0);
const lifted = (p: V3, h: number): V3 => [p[0], p[1], p[2] + h * c1(p[2] / 50)];
function sceneTall(list: string, raw: Moment, t = raw.t): Moment {
  const h = risenAt(list, t), k = list === 'turn' ? 1 - ez((t - 2.26) / 0.16) : 1, l = raw.s.hips[1], f = norm([raw.s.hips[0][0], raw.s.hips[0][1], 0]);
  // (HE STANDS TO HIS WORK LIKE A MAN: his feet well apart, his weight on the one leg, that hip a little up; till he whips round)
  if (k > 0) {
    const w = (p: V3, a: number): V3 => add(p, add(mul([l[0], l[1], 0], a * k), mul(f, a > 0 ? 3 * k : 0))), s0 = raw.s, sway = mul([l[0], l[1], 0], -2.6 * k), hip = (v: V3): V3 => about(v, s0.hips[0], 5 * k);
    raw = { ...raw, s: { ...s0, ankleL: w(s0.ankleL, 8), heelL: w(s0.heelL, 8), toeL: w(s0.toeL, 8), kneeL: w(s0.kneeL, 5), ankleR: w(s0.ankleR, -3), heelR: w(s0.heelR, -3), toeR: w(s0.toeR, -3), kneeR: w(s0.kneeR, -2), pelvis: add(s0.pelvis, sway), hipL: add(add(s0.pelvis, sway), hip(sub(s0.hipL, s0.pelvis))), hipR: add(add(s0.pelvis, sway), hip(sub(s0.hipR, s0.pelvis))), waist: add(s0.waist, mul(sway, 0.7)), hips: s0.hips.map(hip) as unknown as Skeleton['hips'] } };
  }
  const o = tallMoment(raw);
  if (h <= 0) return o;
  const up = (p: V3): V3 => [p[0], p[1], p[2] + h], a = axe2Of(raw.s, raw.q), on = (p: V3): number => 1 - ez((len(sub(p, add(a.butt, mul(raw.s.point, dot(sub(p, a.butt), raw.s.point))))) - 2.6) / 14);
  // (his left hand is at the stone all through it: held where the scene has it)
  return { ...raw, s: tall({ ...raw.s, handL: up(raw.s.handL), handR: up(raw.s.handR) }, raw.q as unknown as Bones, Math.max(on(raw.s.handL), h / RISEN), 1) };
}
const sceneBones = (list: string) => (s: Skeleton, m: Moment): Skeleton => sceneTall(list, { ...m, s }).s;
function sceneHung(list: string): Hung[] {
  const { mv, n } = SCENE_MOVES[list];
  if (list === 'whet') { const h = clothOf('whet', E, mv, { n: n - 1, fps: 30, loop: true, bones: sceneBones('whet') }); return [...h, h[0]]; }
  if (list === 'light') return clothOf('light', E, mv, { n, fps: 30, loop: false, bones: sceneBones('light'), from: sceneHung('whet')[Math.round(WHET_OUT * 30)] });
  return clothOf('turn', E, mv, { n, fps: 30, loop: false, bones: sceneBones('turn'), from: last(sceneHung('light')), to: hungOf('vault')[Math.round(0.24 * 30)] });
}
/** `stone`: only the stone he dropped, for the floor (the entrance's prop). */
function paintScene(list: string, i: number, side: WuSide): { px: Px; g: Built; m: Moment; lights: HaLight[] } {
  const { w, h, ax, ay } = HA_CANVAS, st = stage(EIGHT_VIEW[side], ax, ay, { w, h }), { mv } = SCENE_MOVES[list], raw = momentOf(E, mv, i / 30), m = sceneTall(list, raw, i / 30), up = risenAt(list, i / 30), H = sceneHung(list);
  const own = E.bits(st, raw).filter((b) => b.piece === 'stone' || b.piece === 'sparks').map((b) => { const q = b.shape; return { ...b, shape: q.k === 'rod' ? { ...q, a: lifted(q.a, up), b: lifted(q.b, up) } : q.k === 'mote' || q.k === 'glow' ? { ...q, p: lifted(q.p, up) } : q }; });
  const A = axe2Of(raw.s, raw.q, list === 'turn' ? 1 : 0);
  let held = 1;
  const rods = own.flatMap((b) => (b.shape.k === 'rod' ? [b.shape] : []));
  if (rods.length) held = Math.min(1, Math.max(0, 1 - (Math.hypot(...sub(lerp3(rods[0].a, rods[0].b, 0.5), m.s.handL)) - 7) / 5));
  if (list === 'turn') held = 0;
  const g = buildHaFitted(m, H[i], { eyes: 1 + 0.7 * Math.min(1, m.glint), lead: list === 'turn' ? 1 : 0, curl: 0.12 + 0.6 * held, axe: { butt: [A.butt[0], A.butt[1], A.butt[2] + up], way: raw.s.point, out: A.out }, more: (b, k) => { for (const [n, r] of rods.entries()) { const d = norm(sub(r.b, r.a)); b.loft(`stone${n}`, k.stone, along([{ p: r.a, x: r.ra, y: r.ra * 0.7 }, { p: r.b, x: r.rb, y: r.rb * 0.7 }], cross(d, [0, 0, 1]), 4, 45), { cap: [true, true], dk: () => 0.05 }); } } }, st.eye);
  const { px, dr } = paintHa(g, st), lights = lightsOf(g, st, 1);
  for (const { shape: q } of own) {
    if (q.k === 'mote') {
      const [X, Y] = st.at(q.p), c = [1, 3, 5].map((k) => parseInt(q.c.slice(k, k + 2), 16));
      for (let y = 0; y < q.size; y++) for (let x = 0; x < q.size; x++) {
        const k = (Math.floor(Y) + y) * w + Math.floor(X) + x;
        if (k < 0 || k >= w * h || (dr.stuff[k] >= 0 && dr.z[k] > st.near(q.p) + 3)) continue;
        px.d[k * 4] = c[0]; px.d[k * 4 + 1] = c[1]; px.d[k * 4 + 2] = c[2]; px.d[k * 4 + 3] = 255;
      }
    } else if (q.k === 'glow') { const [X, Y] = st.at(q.p); lights.push({ x: X / 2, y: Y / 2, r: q.r / 2, color: q.c, a: q.a }); }
  }
  return { px, g, m, lights };
}
/** Today's, for the pictures side by side. */
export function paintOldAt(list: string, i: number, side: WuSide): { px: Px } {
  const m = HA_MOVES[list];
  return paintMob(M, m.old, i / m.fps, side === 'front' ? 'front' : side === 'back' ? 'back' : (EIGHT_VIEW[side] as 'front'));
}
