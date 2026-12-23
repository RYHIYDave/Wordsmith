// THE COMMON SOLDIER OF THE FROZEN ARMY, in motion, and his officer: what tools/godot_bake_snow.ts bakes. The figure is art/snow_army.ts's.
import { norm } from './skeleton';
import type { V3 } from './skeleton';
import { TAU, clamp01, easeIn, easeOut, keyed, linear, mix, planted, smooth, stride } from './snow_kit';
import { POSES } from './snow_army';
import type { ManLook } from './snow_army';

type P = ManLook;
export interface Move { frames: number; hold: number; sharp?: readonly [number, number]; pose: (f: number) => P }
/** On his guard: low, the spear levelled in both fists. */
const GUARD: P = {
  kind: 'spear', hip: [0, 0, -5], hips: [8, 0, -14], chest: [16, 0, -10], head: [-18, 0, 22], handR: [-5, -10, 33], arm: norm([1, 0.12, 0.1]), both: 16, shaft: [24, 54],
  footR: [-11, -6, 2.6], footL: [11, 5, 2.6], toeR: 14, outR: -26, outL: 6, wind: [-0.4, 0.1, 0.1], shout: 0.25, fall: [0, 0],
};
const PACE = (3.5 * 39.19) / 30;
const RUN: Move = {
  frames: 16, hold: 2,
  pose: (f) => {
    const p = f / 16;
    const [r, ru, rd] = stride(p, 0.34, PACE * 16, 10, 4), [l, lu, ld] = stride(p + 0.5, 0.34, PACE * 16, 10, 4);
    const s = Math.sin((p - 0.1) * TAU), b = Math.cos((p - 0.15) * TAU * 2);
    return {
      ...GUARD, hip: [0, 0, -5 - b * 1.6], hips: [14, 0, s * 9], chest: [24, 0, -s * 8 + 4], head: [-26, 0, s * 3 - 2],
      footR: [r - 1, -4, 2.6 + ru], footL: [l - 1, 4, 2.6 + lu], toeR: rd ? 0 : 44, toeL: ld ? 0 : 44, outR: -4, outL: 4,
      handR: [-3 + s * 2.5, -10, 33 + b], arm: norm([1, 0.1, 0.16 + b * 0.02]), wind: [-1.1, 0, 0.3], shout: 1,
    };
  },
};
/** THE THRUST: he sinks back over his rear foot, all of him drawn back like a bow and the spear with him; holds it; then the foot, the
 *  hips, the shoulders and both arms at once, a stride as long as his legs go: home at frame 20. It carries on, sticks a moment, and he
 *  drags himself back behind it. */
export const THRUST_HIT = 20;
const THRUST: Move = {
  frames: 38, hold: 2, sharp: [16, 25],
  pose: (() => {
    const b = keyed<P>(GUARD, [
      [0, {}],
      [7, { hip: [-8, 0, -8], hips: [2, 0, -32], chest: [4, 0, -26], head: [-12, 0, 52], handR: [-19, -12, 36], arm: norm([1, 0.16, 0.3]), shout: 0.4 }],
      [13, { hip: [-13, 0, -11], hips: [0, 0, -40], chest: [-3, 0, -34], head: [-6, 0, 66], handR: [-28, -12, 36], arm: norm([1, 0.14, 0.42]) }],
      [18, { hip: [-14, 0, -12], handR: [-30, -12, 36] }],
      [19, { hip: [1, 0, -9], hips: [10, 0, 2], chest: [18, 0, 4], head: [-18, 0, 8], handR: [-8, -10, 37], arm: norm([1, 0.08, 0.2]), wind: [-1.1, 0, 0.2], shout: 1 }, linear],
      [20, { hip: [15, 0, -11], hips: [18, 0, 26], chest: [32, 0, 34], head: [-28, 0, -50], handR: [29, -5, 36], arm: norm([1, 0.02, 0.0]) }, linear],
      [22, { hip: [18, 0, -13], chest: [36, 0, 38], handR: [35, -4, 33], arm: norm([1, 0, -0.05]) }, easeOut],
      [26, { hip: [17, 0, -13], handR: [33, -4, 33], wind: [-0.5, 0, 0.1] }],
      [32, { hip: [5, 0, -8], hips: [10, 0, 4], chest: [22, 0, 6], head: [-20, 0, 0], handR: [8, -9, 33], shout: 0.4 }],
      [38, { ...GUARD }],
    ]);
    const R = planted(GUARD.footR as V3, [[2, 8, [-20, -6, 2.6], 4], [28, 35, GUARD.footR as V3, 4]]);
    const L = planted(GUARD.footL as V3, [[17, 20, [30, 5, 2.6], 5], [30, 37, GUARD.footL as V3, 4]]);
    return (f) => ({ ...b(f), footR: R(f), footL: L(f), toeR: f > 18 && f < 30 ? 46 : 10 });
  })(),
};
const REEL: Move = {
  frames: 12, hold: 2,
  pose: (() => {
    const b = keyed<P>(GUARD, [[0, {}], [2, { hip: [-8, 1, -4], hips: [-6, 0, -20], chest: [-24, 8, -26], head: [-30, 8, 30], handR: [-9, -14, 44], arm: norm([0.75, 0.2, 0.62]), wind: [0.7, 0, 0.3], shout: 1 }, easeOut], [6, { hip: [-6, 0, -9], chest: [6, 4, -16] }], [12, { ...GUARD }]]);
    const R = planted(GUARD.footR as V3, [[0, 4, [-19, -7, 2.6], 4], [7, 11, GUARD.footR as V3, 3]]);
    return (f) => ({ ...b(f), footR: R(f) });
  })(),
};
/** He is stopped where he runs, his knees go, and he falls on his side along his own spear. */
const DIE: Move = {
  frames: 32, hold: 2,
  pose: keyed<P>({ ...GUARD, shout: 1 }, [
    [0, {}], [3, { hip: [-6, 0, -2], chest: [-26, 0, -10], head: [-34, 0, 10], handR: [-4, -16, 46], arm: norm([0.5, 0.3, 0.8]), both: 0, handL: [8, 20, 50], wind: [0.6, 0, 0.3] }, easeOut],
    [10, { hip: [-2, 0, -17], hips: [4, 0, 0], chest: [14, 4, 0], head: [30, 0, 0], handR: [8, -14, 18], arm: norm([0.86, 0.3, 0.35]), handL: [10, 12, 15], footR: [-15, -6, 3], footL: [-8, 6, 3], toeR: 60, toeL: 60, wind: [-0.2, 0, 0.1] }, easeIn],
    [14, {}], [22, { fall: [84, 14], hip: [0, 0, -4], hips: [0, 0, 0], chest: [2, 4, 0], head: [-4, 0, 40], footR: [-2, -6, 2.6], footL: [3, 6, 2.6], toeR: 50, toeL: 50, handR: [9, -19, 50], handL: [6, 16, 30], arm: norm([0.2, -0.3, 0.93]), shout: 0.6 }, easeIn],
    [24, { fall: [80, 14] }, easeOut], [27, { fall: [84, 14] }], [32, {}],
  ]),
};
const IDLE: Move = { frames: 40, hold: 10, pose: (f) => { const b = Math.sin((f / 40) * TAU); return { ...GUARD, hip: [0, 0, -5 + b * 0.7], handR: [-5, -10, 33 + b * 0.8], head: [-18, 0, 22 + b * 3] }; } };
/** HE WAKES (14 frames): thawed, but in the pose he was struck still in; he draws one breath, all of his breast in it; his eyes light; and he
 *  goes from there into the very blow he was making, drawn back as far as the blow itself draws him (frame 16 of it). */
export const WAKE = 14, WAKE_INTO = 16;
const loose = (p: P, held: boolean): P => { const w = norm(p.arm ?? [1, 0, 0.2]), h = p.handR ?? [6, -9, 33]; return { ...p, arm: w, handR: h, handL: p.both ? [h[0] + w[0] * p.both, h[1] + w[1] * p.both, h[2] + w[2] * p.both] : p.handL ?? [8, 10, 36], both: 0, ...(held ? { gripL: w } : {}) }; };
const wake = (from: Omit<P, 'seed' | 'ice'>, into: Move): Move => ({ frames: WAKE, hold: 2, pose: (f) => {
  const two = !!into.pose(WAKE_INTO).both, a = loose({ ...from, toeR: from.toeR ?? 0, toeL: from.toeL ?? 0, outR: from.outR ?? -10, outL: from.outL ?? 8, head: from.head ?? [0, 0, 0], wind: from.wind ?? [-0.9, 0.15, 0.22], shout: 0.8 } as P, two), b = loose({ toeL: 0, outR: -26, outL: 6, ...into.pose(WAKE_INTO) }, two);
  a.arrow = undefined; a.fall = a.fall ?? [0, 0];
  const breath = Math.sin(clamp01(f / 7) * Math.PI), k = smooth((f - 5) / 8);
  const q = mix(a, b, k), up = Math.sin(k * Math.PI) * 4, add3 = (v: V3, d: V3): V3 => [v[0] + d[0], v[1] + d[1], v[2] + d[2]];
  return { ...q, chest: add3(q.chest as V3, [-13 * breath, 0, 0]), head: add3(q.head as V3, [-9 * breath, 0, 0]), hip: add3(q.hip as V3, [0, 0, 1.8 * breath]), footR: add3(q.footR as V3, [0, 0, up]), footL: q.footL, shout: breath > 0.4 ? 1 : q.shout, eyes: f < 6 ? 'shut' : 'awake' };
} });
const still = (p: Omit<P, 'seed' | 'ice'>, k = 0): Move => ({ frames: 1, hold: 1, pose: () => ({ ...p, drips: true, look: undefined, head: [(p.head ?? [0, 0, 0])[0], 0, (p.head ?? [0, 0, 0])[2] + k] }) });

// THE OFFICER: the same man with a sabre
const EN: P = { ...GUARD, kind: 'officer', both: 0, handR: [2, -17, 34], arm: norm([0.75, -0.35, 0.55]), handL: [9, 11, 33] };
const OFF: Record<string, Move> = {
  idle: { frames: 40, hold: 10, pose: (f) => ({ ...EN, hip: [0, 0, -4 + Math.sin((f / 40) * TAU) * 0.7] }) },
  walk: { frames: 16, hold: 2, pose: (f) => { const q = RUN.pose(f), s = Math.sin((f / 16 - 0.1) * TAU); return { ...q, kind: 'officer', both: 0, handR: [1 - s * 4, -18, 42], arm: norm([0.35, -0.3, 0.88]), handL: [10 + s * 8, 10, 36] }; } },
  attack: { frames: 38, hold: 2, sharp: [16, 25], pose: (() => {
    const b = keyed<P>(EN, [
      [0, {}], [7, { hip: [-6, 0, -6], hips: [2, 0, -34], chest: [2, 0, -28], head: [-8, 0, 56], handR: [-14, -18, 52], arm: norm([-0.5, -0.4, 0.76]), handL: [16, 6, 44] }],
      [13, { hip: [-12, 0, -9], hips: [0, 0, -48], chest: [-6, -6, -40], head: [-4, 0, 78], handR: [-20, -12, 62], arm: norm([-0.9, -0.05, 0.35]) }], [18, { hip: [-13, 0, -10], handR: [-22, -11, 63] }],
      [19, { hip: [1, 0, -8], hips: [10, 0, -4], chest: [14, 0, -8], head: [-16, 0, 14], handR: [10, -15, 64], arm: norm([0.1, -0.2, 0.97]), shout: 1, wind: [-1, 0, 0.2] }, linear],
      [20, { hip: [12, 0, -11], hips: [16, 0, 30], chest: [32, 0, 36], head: [-30, 0, -56], handR: [33, -1, 36], arm: norm([0.94, 0.12, -0.24]) }, linear],
      [22, { hip: [14, 0, -13], chest: [38, 0, 44], handR: [25, 17, 22], arm: norm([0.3, 0.92, -0.22]) }, easeOut], [27, { handR: [21, 19, 23], arm: norm([0.12, 0.98, -0.12]) }],
      [38, { ...EN }],
    ]);
    const R = planted(EN.footR as V3, [[2, 8, [-19, -6, 2.6], 4], [28, 35, EN.footR as V3, 4]]), L = planted(EN.footL as V3, [[17, 20, [27, 5, 2.6], 5], [30, 37, EN.footL as V3, 4]]);
    return (f) => ({ ...b(f), footR: R(f), footL: L(f), toeR: f > 18 && f < 30 ? 46 : 10 });
  })() },
  die: { ...DIE, pose: (f) => ({ ...DIE.pose(f), kind: 'officer', both: 0 }) },
  reel: { ...REEL, pose: (f) => ({ ...REEL.pose(f), kind: 'officer', both: 0 }) },
  p0: still({ ...POSES.point, handR: [-15, -14, 36], arm: [-0.72, -0.5, 0.1], handL: [12, 9, 44], hips: [4, 0, 0], chest: [8, 0, 0] }), p1: still(POSES.point), p2: still(POSES.halt),
};
for (const n of ['p0', 'p1', 'p2']) OFF['w' + n[1]] = wake(OFF[n].pose(0), OFF.attack);
const MEN: Record<string, Move> = {
  idle: IDLE, walk: RUN, attack: THRUST, die: DIE, reel: REEL,
  p0: still(POSES.level), p1: still(POSES.drive), p2: still(POSES.high), p3: still(POSES.stoop), p4: still(POSES.gape), p5: still(POSES.reach), p6: still(POSES.shield), p7: still(POSES.fallen), p8: still(POSES.lean), p9: still(POSES.struck),
};
for (let i = 0; i < 10; i++) MEN['w' + i] = wake(MEN['p' + i].pose(0), THRUST);
export interface Shape { look: Partial<P>; moves: Record<string, Move> }
/** Four men by head, beard and breadth, and the officer. */
export const SOLDIERS: Readonly<Record<string, Shape>> = {
  a: { look: { hat: 'cap', girth: 1.0, seed: 4 }, moves: MEN },
  b: { look: { hat: 'hood', girth: 1.18, seed: 8 }, moves: MEN },
  c: { look: { hat: 'helm', cocked: 34, girth: 0.94, seed: 3 }, moves: MEN },
  d: { look: { hat: 'bare', girth: 1.07, seed: 5 }, moves: MEN },
  o: { look: { hat: 'cap', girth: 1.08, seed: 7 }, moves: OFF },
};
export const weaponAt = (q: P): number => q.shaft?.[1] ?? 0;
