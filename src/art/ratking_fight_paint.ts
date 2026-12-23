// ONE PICTURE OF THE GIANT RAT KING IN HIS FIGHT: move `list`, `t` seconds into it by its own clock, turned `yaw`; `fx` 0: the body bare.
import type { Px } from '../engine/px';
import { about, add, mul, norm, placedBits } from './ratking_parts';
import { COATS, Skin } from './ratking_skin';
import * as F from './ratking_fight';
import * as M from './ratking_fight_moves';
import * as H from './ratking_herald';
import { RIDERS, bigInto } from './ratking_riders';
import type { V3 } from './skeleton';

/** The middle of him, snout to rump, over the point the game knows him by. */
export const BACK = 20;
const Z: V3 = [0, 0, 1];
/** (a line of the enemy's pink round him, all but dark: enough to part him from the floor) */
const RIM = '#4a1c3c';
export const poseAt = (list: string, t: number): F.FightPose => {
  switch (list) {
    case 'idle': return M.idle(t);
    case 'walk': return M.walk(t / WALK_FOR);
    case 'attack': return M.bite(t);
    case 'words': return M.words(t);
    case 'roll': return M.rollBody(t);
    case 'unknot': return M.unknot(t);
    case 'knot': return M.knot(t);
    case 'reel': return M.reel(t);
    case 'die': return M.dies(t);
    case 'enter': return M.enter(t);
    default: throw new Error(list);
  }
};
/** How long a stride lasts by his gait's clock, seconds (1.2 tiles a second: ratking.gd GAIT). */
export const WALK_FOR = M.STRIDE / 1.2;
const HOLE: V3 = [-150, -6, 0];
/** (which of the big ones are seen on the front of the heap) */
const BIG = [0, 1, 4, 5, 6, 8, 9, 11, 13];
/** How far he leans on his cling as the small one: where he is on the giant, and in what pose. */
const CLING: H.HeraldPose = { ...H.CROWNED, hips: [-1.4, 0, 3.5], lean: 38, hunch: 8, hp: 16, gape: 0.8, lids: 0, brow: -1, look: [0, -0.1], hands: [[5.6, 4.6, 2.2], [5.2, -4.8, 2]], elbows: [[-0.2, 1, 0.5], [-0.2, -1, 0.5]], crown: { tilt: 22, up: 0.2 } };
const FAST: Record<string, readonly [number, number][]> = { attack: [[0.8, 1.3]], words: [[1.22, 1.5]], roll: [[0.1, 0.5], [2.1, 2.6]], unknot: [[0.8, 1.1]], reel: [[0, 0.3]], die: [[0, 1.2]], enter: [[0, 0.8], [1.4, 1.95]], knot: [[0.6, 0.9]] };
const FLOOR_TAIL: V3[] = [[-3.4, 0, 3], [-7, 0.8, 1.5], [-11, 2.4, 0.9], [-15, 2.6, 0.8], [-18.6, 1, 0.8]];
export interface Box { w: number; h: number; ax: number; ay: number }
/** (what was painted last, for the marks of those who sit on him: ratking_riders.ts seatsIn; null: there was no King to sit on) */
export const LAST: { c: Skin | null; P: F.FightPose | null; at: V3; yaw: number } = { c: null, P: null, at: [0, 0, 0], yaw: 0 };
export function paintAt(list: string, t: number, yaw: number, fx = 1, B: Box = { w: 560, h: 480, ax: 280, ay: 330 }): Px {
  const c = new Skin(B.w, B.h, B.ax, B.ay, 1);
  LAST.c = c; LAST.P = null; LAST.yaw = yaw;
  const at = about([-BACK, 0, 0], Z, yaw);
  const ride = (p: V3, P: H.HeraldPose, turn = 0): void => F.riderInto(c, add(at, about(p, Z, yaw)), yaw - 12, P, turn);
  if (list === 'roll' && t >= M.ROLLED && t < M.OPENS) {
    F.ballInto(c, [0, 0, 0], yaw, M.spinAt(t));
    // (the small one runs on the top of it, backward)
    const u = t * 22;
    F.riderInto(c, about([-4, 0, F.BALL_R * 2 + 1 + 1.6 * Math.abs(Math.sin(u))], Z, yaw), yaw - 12, { ...CLING, lean: 6, hands: [[2, 8, 12], [1, -8.4, 11]], fists: undefined, feet: [[2.4 * Math.sin(u), 2.6, 1.4 * Math.max(0, Math.cos(u))], [-2.4 * Math.sin(u), -2.7, 1.4 * Math.max(0, -Math.cos(u))]] });
    F.litIn(c, null, [0, 0, 0], yaw, 0);
    return c.done(RIM);
  }
  if (list === 'spill') {
    // (out of the hole in the wall: 150 behind where he will stand, 6 to its right: boss_cines/ratking.gd GATE)
    const k = Math.min(1, t / 0.25);
    F.heapInto(c, HOLE, k);
    BIG.forEach((i, n) => { const a = (n / BIG.length - 0.5) * 2.9, q = 1 - (1 - k) ** 2; const o: V3 = [Math.cos(a) * 0.8, Math.sin(a) * 0.8, 0.25 + 0.5 * ((n * 0.37) % 1)]; bigInto(c, RIDERS[i], add([-96 + 104 * q, -4, 54], mul(o, 58 + 6 * q)), norm(o), norm([Math.cos(a), Math.sin(a), 0.7 - (n % 3) * 0.5]), n % 4, n); });
    // (the small one, swept up on the front of it)
    const u = Math.min(1, k * 1.25);
    F.riderInto(c, [-32 + 40 * u, 26 - 26 * u, 118 * Math.sin((u * Math.PI) / 2)], 26, H.FLUNG, -30 + 60 * u);
    F.litIn(c, null, [0, 0, 0], yaw, 0);
    return c.done(RIM);
  }
  if (list === 'unknot' && t > 1.001) {
    const b = [...M.BURST].reverse().find((q) => t >= q.t - 1e-6) ?? M.BURST[0];
    F.kingInto(c, { ...M.FULLER, burst: { from: M.BURST_FROM, k: b.k, fall: b.fall, dive: b.dive, far: M.farAt(b.t) } }, at, yaw);
    const up = Math.max(0, 176 + 60 * (b.t - 1) - 900 * (b.t - 1) ** 2);
    if (b.t < 1.25) F.riderInto(c, [0, 0, up], yaw - 25, H.FLUNG, -20 - 200 * (b.t - 1));
    F.litIn(c, null, [0, 0, 0], yaw, 0);
    return c.done(RIM);
  }
  if (list === 'die' && t >= M.ALONE - 1e-6) {
    // THE LAST OF HIM: the small one, dropped out of the air where the King was; his crown gone; he feels for it, and looks up at you
    const S: H.HeraldPose = { ...H.CROWNED, crown: undefined, tail: FLOOR_TAIL };
    const FLAT: H.HeraldPose = { ...S, hips: [-1, 0, 2.6], lean: 82, hunch: 4, hp: -10, gape: 0.6, lids: 1, brow: 0.6, hands: [[9, 5, 0.8], [8.6, -5.4, 0.8]], feet: [[-7.4, 3.6, 0.4], [-7, -3.8, 0.4]], heels: [50, 44], fists: undefined };
    const SITS: H.HeraldPose = { ...S, hips: [0, 0, 2.4], lean: 14, hunch: 14, hp: 4, gape: 0.2, lids: 0.2, brow: -0.6, hands: [[5, 4, 2], [4.6, -4.4, 2]], feet: [[4, 3.4, 0], [3.6, -3.6, 0]], fists: undefined };
    const FEELS: H.HeraldPose = { ...SITS, hands: [[1.6, 3, 15.4], [1.4, -3.2, 15.2]], elbows: [[0.2, 1, 0.2], [0.2, -1, 0.2]], gape: 0.45, lids: 0, brow: -1 };
    const u = t - M.ALONE;
    const Q: H.HeraldPose = u < 0.16 ? { ...H.FLUNG, crown: undefined } : u < 0.42 ? FLAT : u < 0.54 ? SITS : u < 0.72 ? FEELS : u < 0.84 ? { ...FEELS, hy: 34 } : u < 0.96 ? { ...FEELS, hy: -34 } : { ...SITS, hp: 22, hunch: 20, gape: 0.1, lids: 0.35, brow: -1, look: [0, 0.3] };
    const n0 = 0;
    const bits = H.heraldBits(Q).filter((b) => b.piece !== 'crown');
    c.bits(placedBits(bits, [0, 0, u < 0.16 ? 34 * (1 - (u / 0.16) ** 2) : 0], 0, H.HERALD_S * 1.12), F.smallOne, 0.7);
    void n0;
    F.litIn(c, null, [0, 0, 0], 0, 0);
    return c.done(RIM);
  }
  const P = poseAt(list, t);
  LAST.P = P; LAST.at = at;
  const loop = list === 'idle' || list === 'walk';
  const ago = (d: number): F.FightPose => (loop ? poseAt(list, t - d) : poseAt(list, Math.max(list === 'roll' && t >= M.OPENS ? M.OPENS : 0, t - d)));
  const strike = list === 'attack' && t > 0.9 && t < 29 / 30 + 1e-3 ? 1 : list === 'words' && t > 1.3 && t < 41 / 30 + 1e-3 ? 1 : 0;
  // (his fur a beat late; in the strike itself a frame at most: it is torn along behind him)
  const d = strike ? 1 / 45 : 0.075;
  F.kingInto(c, P, at, yaw, [ago(d), ago(2 * d)]);
  if (fx > 0 && list === 'attack' && t > 0.93 && t < 1.02) F.tearsInto(c, poseAt('attack', Math.max(0.9, t - 0.067)), poseAt('attack', t - 0.03), P, at, yaw);
  if (list === 'words' && t >= M.WORD_IN[0] && t < M.WORD_IN[1] + 0.02) F.wordInto(c, { ...P, head: add(P.head, [-BACK, 0, 0]) }, yaw, Math.min(1, 0.45 + (t - M.WORD_IN[0]) * 2.2), t);
  // the small one: gone while there is no King to ride, thrown on last
  if (list === 'knot' ? t >= 0.7 : list === 'die' ? t < 1.2 : true) {
    const brow = F.browOf(P);
    const drop = list === 'knot' ? 260 * Math.max(0, 0.86 - t) : 0;
    const holds = (FAST[list] ?? []).some(([a, b]) => t >= a && t < b);
    ride(add(brow, [0, 0, drop]), drop > 4 ? H.FLUNG : holds ? CLING : H.CROWNED, drop > 4 ? -20 : 0);
  }
  F.litIn(c, P, at, yaw, P.jaw > 40 && (P.keepHead ?? 1) > 0.5 ? (list === 'words' ? 1.5 : 0.7) : 0);
  return c.done(RIM);
}

/** The rats he is made of, running each by itself (`kind` 'rat'); the small one running with his crown on ('king'); the one that makes off with the crown ('thief'). `way` eighths round, `u` round its stride. */
export function runnerAt(kind: 'rat' | 'big' | 'king' | 'thief', way: number, u: number, seed: number): Px {
  const c = new Skin(200, 180, 100, 135, 1);
  const w = about([1, 0, 0], Z, way * 45);
  const size = kind === 'rat' ? 1.6 : kind === 'big' ? 2 : 1.9;
  const crown = (at: V3, k: number, lean: number): void => c.bits(placedBits(placedBits(H.heraldBits({ ...H.CROWNED, crown: { tilt: lean, up: 0 } }).filter((b) => b.piece === 'crown'), [0, 0, 0], 0, 1), at, way * 45, H.HERALD_S * k), F.smallOne, 1.2);
  if (kind !== 'king') F.loose(c, [0, 0, 0], 0, { p: [0, 0, size * (4 + 0.7 * Math.abs(Math.sin(u * 2 * Math.PI)))], f: w, s: size, coat: COATS[kind === 'thief' ? 1 : seed], u });
  if (kind === 'thief') crown(add([0, 0, -26 + 2 * Math.abs(Math.sin(u * 2 * Math.PI))], about([24, 0, 0], Z, way * 45)), 1.15, 40);
  if (kind === 'king') {
    const a = u * Math.PI * 2;
    const P: H.HeraldPose = { ...H.CROWNED, lean: 30, hunch: 8, hp: 24, gape: 0.8, lids: 0, brow: -1, hips: [0, 0, 4 + 0.5 * Math.abs(Math.sin(a))], hands: [[3.4 + 3 * Math.sin(a), 5.6, 9], [1.8, -3.6, 17.6]], elbows: [[-0.4, 1, 0.1], [-0.3, -1, 0.3]], fists: [true, true], feet: [[1 + 4.6 * Math.cos(a), 2.6, Math.max(0, 2.4 * Math.sin(a))], [1 - 4.6 * Math.cos(a), -2.7, Math.max(0, -2.4 * Math.sin(a))]], heels: [20, 20], crown: { tilt: 14, up: 0.2 }, tail: FLOOR_TAIL };
    const bits = H.heraldBits(P);
    c.bits(placedBits(bits.filter((b) => b.piece !== 'crown'), [0, 0, 0], way * 45, H.HERALD_S * 1.3), F.smallOne, 0.8);
    c.bits(placedBits(bits.filter((b) => b.piece === 'crown'), [0, 0, 0], way * 45, H.HERALD_S * 1.3), F.smallOne, 1.6);
  }
  F.litIn(c, null, [0, 0, 0], 0, 0);
  return c.done(kind === 'rat' ? null : RIM);
}
