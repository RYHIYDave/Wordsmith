// HOW THE FLOCK MOVES, AND SHE WITH IT (floor 16, PRINCESS_FIGHT, off): the lists of a swan, painted once and shown eleven times, and of her with her train.
// The game carries them, how high included (godot/scripts/act3/pswan.gd, princess_fight.gd); a bird in the air is painted as if it flew at the grass.
import { PW_MOVES, bonesAt, clothOf, extraAt, frameOf } from './princess_anew_moves';
import type { P, PwFrame, PwMove } from './princess_anew_moves';
import { at3 } from './princess_anew';
import type { Solid7 } from './anew_solid';
import { NECKS, crown, feathered, flatF, train, vine } from './princess_flock';
import type { Neck, Sw } from './princess_flock';
import { add, lerp3, mul, norm, sub } from './skeleton';
import type { Skeleton, V3 } from './skeleton';

const TAU = Math.PI * 2;
const cl = (v: number): number => Math.max(0, Math.min(1, v));
const sm = (a: number, b: number, t: number): number => { const u = cl((t - a) / (b - a)); return u * u * (3 - 2 * u); };
const mx = (a: number, b: number, k: number): number => a + (b - a) * k;
const nk = (a: Neck, b: Neck, k: number): V3[] => NECKS[a].map((p, i) => lerp3(p, NECKS[b][i], k));
const sway = (n: V3[], y: number, z = 0): V3[] => n.map((p, i): V3 => [p[0], p[1] + y * (i / 5) ** 1.4, p[2] + z * (i / 5)]);
const O: V3 = [0, 0, 0];
export interface SwanList { name: string; fps: number; n: number; loop?: boolean; at: (u: number, i: number) => Sw }
/** (`u`: 0 to 1 through it) */
export const SWAN_LISTS: SwanList[] = [
  // up and about: its neck high, its head going round a little
  { name: 'idle', fps: 5, n: 6, loop: true, at: (u) => ({ at: O, yaw: 0, neck: sway(NECKS.up, 1.6 * Math.sin(u * TAU), 0.8 * Math.cos(u * TAU)), look: 5 * Math.sin(u * TAU), wings: 'fold' }) },
  // round her: neck low and stretched, hissing, its wings half open
  { name: 'run', fps: 16, n: 8, loop: true, at: (u) => ({ at: [0, 0, 1.2 * Math.abs(Math.sin(u * TAU))], yaw: 0, neck: sway(NECKS.low, 2 * Math.sin(u * TAU), 1.4 * Math.cos(u * TAU * 2)), wings: [34 + 11 * Math.sin(u * TAU), 60], legs: 2, step: u, gape: 1, roll: 2 * Math.sin(u * TAU) }) },
  // the same, before her: its wings held low, so that she is seen over it
  { name: 'runLow', fps: 16, n: 8, loop: true, at: (u) => ({ at: [0, 0, 1.2 * Math.abs(Math.sin(u * TAU))], yaw: 0, neck: sway(NECKS.low, 2 * Math.sin(u * TAU), 1.4 * Math.cos(u * TAU * 2)), wings: [2 + 7 * Math.sin(u * TAU), 70], legs: 2, step: u, gape: 1, roll: 2 * Math.sin(u * TAU) }) },
  // it rears up, twice as tall, and stands so, its wings trembling
  { name: 'rear', fps: 12, n: 12, at: (u, i) => { const k = sm(0, 0.34, u), q = i > 4 ? (i % 2 ? 1 : -1) : 0; return { at: O, yaw: 0, neck: nk('low', 'up', k), wings: [mx(24, 54, k) + 3 * q, mx(60, 5, k)], pitch: 48 * k, legs: 1, gape: mx(0.4, 1, k), look: 2 * q }; } },
  // out at you, flapping
  { name: 'rush', fps: 18, n: 6, loop: true, at: (u) => ({ at: [0, 0, 2.4 * Math.abs(Math.sin(u * TAU))], yaw: 0, neck: 'low', wings: [18 + 34 * Math.cos(u * TAU), 12], pitch: 7, legs: 2, step: u, gape: 1 }) },
  // the blow of its wing: drawn back, round, and through
  { name: 'attack', fps: 20, n: 8, at: (u) => { const b = sm(0, 0.3, u), h = sm(0.3, 0.48, u), e = sm(0.6, 1, u); return { at: [7 * h * (1 - e), 0, 3 * b * (1 - e)], yaw: mx(0, -34, b) + 76 * h - 42 * e, neck: nk('low', 'up', 0.7 * b * (1 - e)), wings: [mx(34, 62, b) - 68 * h + 40 * e, mx(60, 10, b) + 36 * e], pitch: 26 * b * (1 - e), legs: 1, gape: 1 }; } },
  // off: three beats, its feet running, then drawn up under it
  { name: 'takeoff', fps: 16, n: 8, at: (u) => ({ at: O, yaw: 0, neck: nk('low', 'fly', sm(0.2, 0.8, u)), wings: [14 + 40 * Math.cos(u * TAU * 1.5), 8], pitch: 14 * sm(0, 0.4, u), legs: u < 0.62 ? 2 : 0, step: u * 2, gape: 0.8 }) },
  { name: 'fly', fps: 14, n: 8, loop: true, at: (u) => ({ at: [0, 0, -2.4 * Math.cos(u * TAU)], yaw: 0, neck: sway(NECKS.fly, 0, 1.2 * Math.sin(u * TAU)), wings: [14 + 34 * Math.cos(u * TAU), 5 - 5 * Math.sin(u * TAU)], pitch: 5, gape: 0.4 }) },
  // the spear: its neck a lance, short hard beats
  { name: 'dart', fps: 20, n: 6, loop: true, at: (u) => ({ at: [0, 0, -1.4 * Math.cos(u * TAU)], yaw: 0, neck: 'fly', wings: [16 + 28 * Math.cos(u * TAU), 22], pitch: 0, gape: 1 }) },
  { name: 'land', fps: 14, n: 7, at: (u) => ({ at: O, yaw: 0, neck: nk('fly', 'up', sm(0, 0.7, u)), wings: [mx(46, 14, u) + 14 * Math.cos(u * TAU * 1.5), mx(4, 66, sm(0.5, 1, u))], pitch: 34 * (1 - sm(0.3, 1, u)), legs: 1, gape: 0.6 }) },
  // struck down: thrown on its side, then sat; its head goes under its wing
  { name: 'fall', fps: 14, n: 8, at: (u) => { const h = sm(0, 0.2, u), b = sm(0.35, 0.75, u), s = sm(0.6, 1, u); return { at: [-6 * h * (1 - b), 0, 7 * h * (1 - b)], yaw: 26 * h * (1 - b), neck: b < 0.5 ? sway(nk('low', 'up', h), 9 * h) : nk('up', 'sleep', s), wings: u < 0.66 ? [mx(34, 58, h) - 50 * b, mx(50, 16, h) + 50 * b] : 'fold', roll: 38 * h * (1 - b), legs: u < 0.4 ? 1 : 0, gape: 1 - b, head: s < 0.8 }; } },
  { name: 'dazed', fps: 3, n: 4, loop: true, at: (u) => ({ at: [0, 0, 0.5 * Math.sin(u * TAU)], yaw: 0, neck: 'sleep', wings: 'fold', roll: 2.5 * Math.sin(u * TAU) }) },
  // it has hold of her train
  { name: 'haul', fps: 14, n: 8, loop: true, at: (u) => ({ at: [0, 0, -2.8 * Math.cos(u * TAU)], yaw: 0, neck: 'haul', wings: [14 + 38 * Math.cos(u * TAU), 4], pitch: 9 }) },
  // its neck laid down over her
  { name: 'lay', fps: 8, n: 6, at: (u) => ({ at: O, yaw: 0, neck: nk('up', 'lay', sm(0, 1, u)), look: 8 * u, wings: 'fold' }) },
  // HER ENTRANCE: asleep, and its neck comes up out of its feathers; then low and out, hissing, its wings half open
  { name: 'wake', fps: 14, n: 9, at: (u) => ({ at: O, yaw: 0, neck: nk('sleep', 'up', sm(0, 1, u)), wings: 'fold', head: u > 0.2, look: 4 * u }) },
  { name: 'hiss', fps: 14, n: 9, at: (u, i) => { const k = sm(0, 0.6, u), q = i > 5 ? (i % 2 ? 1 : -1) : 0; return { at: O, yaw: 0, neck: sway(nk('up', 'low', k), 1.2 * q), wings: [mx(0, 38, k) + 2 * q, mx(75, 34, k)], pitch: 6 * k, legs: 1, gape: k }; } },
];
/** Where a hauling bird's bill is, from its own floor point: forward and up (its own lengths). */
export const HAUL_BILL = [17, -33] as const;

// --- SHE, with her train and her crown --------------------------------------------------------------------------------------------------------------------------
export const BIG = 1.12;
const hands = (l: V3, r: V3, le = -30, re = 30): P => ({ lhIn: 1, lhx: l[0], lhy: l[1], lhz: l[2], le, rhIn: 1, rhx: r[0], rhy: r[1], rhz: r[2], re });
/** A move as it is, seen only every so often and held shorter: the same seconds, fewer pictures. */
interface HerList { name: string; fps: number; n: number; loop?: boolean; from: string; at?: (t: number) => number; pose?: (t: number) => P; train?: (t: number) => readonly [number, number, number?] | null; bare?: boolean; up?: boolean; clip?: (t: number) => number }
const flow = (l: number, b: number, w: number, secs: number) => (t: number): readonly [number, number, number] => [l, b + w * Math.sin((t / secs) * TAU), 0];
export const HER_LISTS: HerList[] = [
  { name: 'idle', fps: 5, n: 14, loop: true, from: 'idle', bare: true, train: flow(58, 46, 5, 2.8) },
  { name: 'walk', fps: 20, n: 12, loop: true, from: 'walk', bare: true, train: (t) => [82, 10 * Math.sin((t / 0.6) * TAU), 0.22] },
  { name: 'attack', fps: 20, n: 33, from: 'attack', train: (t) => [70, mx(24, -46, sm(0.7, 0.85, t)) + 60 * sm(1.0, 1.5, t), 0.3 * sm(0.7, 0.8, t) * (1 - sm(1, 1.4, t))] },
  { name: 'die', fps: 12, n: 39, from: 'die', bare: true, train: (t) => (t < 1.9 ? [78, 34 + 10 * sm(0, 1, t)] : null) },
  { name: 'reel', fps: 20, n: 8, from: 'reel', bare: true, train: (t) => [60, 46 - 20 * Math.sin((t / 0.4) * Math.PI), 0.2] },
  // THE SPEAR: her arm goes out, and stays out while the bird is gone
  { name: 'point', fps: 15, n: 13, from: 'idle', bare: true, train: flow(58, 46, 3, 0.87), pose: (t) => { const w = sm(0, 0.2, t) * (1 - sm(0.2, 0.34, t)), k = sm(0.2, 0.33, t) * (1 - sm(0.66, 0.86, t)); return { px: -5 * w + 9 * k, pz: 9 + 5 * w - 2 * k, yaw: -20 * w + 8 * k, twist: -26 * w + 24 * k, pitch: -5 * w + 13 * k, bend: -10 * w + 9 * k, faceTurn: 0, faceUp: 2, ...hands([mx(12, -12, k), 17, mx(-6, -9, k)], [mx(mx(8, -16, w), 32, k), mx(-21, -9, Math.max(w, k)), mx(mx(-3, 15, w), 10, k)], mx(-60, -40, k), mx(60, 10, k)) }; } },
  // THE RING BURSTS and the ARROWHEAD: drawn in small, then both arms thrown wide
  { name: 'eleven', fps: 20, n: 37, from: 'eleven', bare: true, train: (t) => [62, 40 - 30 * sm(0.9, 1.0, t) + 30 * sm(1.2, 1.8, t), 0.4 * sm(0.9, 1, t) * (1 - sm(1.1, 1.5, t))] },
  // HUSH: a finger on her lips; then down into her own feathers
  { name: 'vow', fps: 15, n: 20, from: 'vow', bare: true, at: (t) => Math.min(t, 0.9), train: (t) => [mx(78, 40, sm(0.95, 1.3, t)), 40], pose: (t) => { const k = sm(0.9, 1.3, t); return k > 0 ? { pz: -2 - 46 * k, bend: 20 + 22 * k, pitch: 5 + 14 * k, faceUp: -5 - 24 * k } : {}; }, clip: () => 1 },
  { name: 'rise', fps: 20, n: 16, from: 'eleven', bare: true, at: (t) => 0.42 + 0.3 * t, train: (t) => [mx(30, 74, sm(0, 0.5, t)), 40, 0.5 * (1 - sm(0.1, 0.6, t))], pose: (t) => { const k = 1 - sm(0, 0.18, t); return { pz: mx(21, -50, k) - 12 * sm(0.45, 0.8, t) }; }, clip: () => 1 },
  // THEY CARRY HER: hanging, flying on her breast; her train up behind her
  { name: 'carried', fps: 14, n: 8, loop: true, from: 'walk', at: (t) => (t / 0.5714) * 0.6, up: true },
  // she comes down hard, sits, and is up again
  { name: 'down', fps: 12, n: 34, from: 'snare', bare: true, at: (t) => (t < 0.16 ? mx(0.78, 0.86, t / 0.16) : t < 2.45 ? 0.9 + 0.05 * Math.sin(t * 3) : mx(0.95, 1.6, (t - 2.45) / 0.35)), train: (t) => [mx(40, 72, sm(0, 0.4, t)), 60, 0.5 * (1 - sm(0, 0.4, t))] },
  // HER ENTRANCE (only the scene's: tools/princess_fight_bake.ts scene): out of the heap, up, and a finger on her lips, and held there
  { name: 'stand', fps: 15, n: 22, from: 'vow', bare: true, at: (t) => Math.max(0, Math.min(0.9, (t - 0.55) * 1.5)), pose: (t) => { const k = 1 - sm(0, 0.75, t); return k > 0 ? { pz: 9 - 32 * k, bend: 8 + 32 * k, pitch: 4 + 14 * k, faceUp: 2 - 30 * k } : {}; } },
  { name: 'rideForm', fps: 20, n: 29, from: 'rideForm' }, { name: 'rideLeap', fps: 30, n: 31, loop: true, from: 'rideLeap' }, { name: 'rideEnd', fps: 20, n: 29, from: 'rideEnd' },
];
/** Her train as the birds hold it up behind her, spread along the way she flies. */
export function trainUp(b: Solid7, s: Skeleton, ph: number): void {
  const [f, l] = flatF(s), k = add(s.neck, mul(s.chest[0], -4)), top = add(k, add(mul(f, -34), [0, 0, 52]));
  // (feathers on both its faces)
  for (const e of [1, -1]) feathered(b, (u) => { const v = 0.02 + u, p = lerp3(k, top, v); return { p: add(p, mul(l, 4 * Math.sin(v * 3.1 + ph) + 0.8 * e)), l: f, w: 5 + 33 * v ** 1.2, b: norm(sub(top, k)), n: mul(l, e) }; }, 74, false, 11);
}
export interface HerFrame { fr: PwFrame; more: (b: Solid7, s: Skeleton) => void; bare: boolean; clip: boolean }
export function herFrame(L: HerList, i: number): HerFrame {
  const m = PW_MOVES[L.from], t = i / L.fps, tm = Math.min(m.long, L.at ? L.at(t) : t), near = Math.min(m.n - 1, Math.round(tm * m.fps));
  let fr = m.loop ? { ...frameOf(m, near % m.n), t: tm, s: bonesAt(m, tm) } : frameOf(m, near);
  if (m.loop && L.from !== 'rideLeap') fr = frameOf(m, near % m.n);
  if (L.pose) { const base = m.pose(tm), po = L.pose(t); fr = posed({ ...base, ...po }, tm, m, L.name + i); }
  const grey = fr.x.grey > 0.5;
  return { fr, bare: !!L.bare, clip: !!L.clip, more: (b, s) => {
    if (fr.x.drop < 0.3) crown(b, s, grey);
    const tr = L.train?.(t); if (tr) train(b, s, tr[0], tr[1], tr[2] ?? 0, grey);
    if (L.up) trainUp(b, s, (i / L.n) * TAU);
  } };
}
/** One moment of hers of its own, her gown let hang as it would. */
function posed(p: P, t: number, m: PwMove, name: string): PwFrame {
  const q: PwMove = { name, fps: 10, n: 1, long: 1, pose: () => p, x: () => ({ ...extraAt(m, t), warn: 0 }) };
  return { m: q, i: 0, t: 0, s: bonesAt(q, 0), x: extraAt(q, 0), cloth: clothOf(q)[0] };
}
void at3; void vine; void sub;
