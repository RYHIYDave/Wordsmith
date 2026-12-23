// THE KING OF THE OPEN DUNES AND HIS ARMY: the moves he has with it (godot/scripts/act4/sandking_army.gd), said as art/sandking_moves.ts says
// his others and painted by art/sandking.ts. Nothing of the game imports this file; tools/kingarmy_bake.ts bakes it.
//   clap   both claws flung up and out, and brought together before his face: the helmets in the sand lift
//   drum   his crusher beaten on the sand, a beat every 18 frames, his whole fore end behind it: his people march to it
//   over   dug out by a blow he did not look for: thrown out of the sand and over in the air, down on his back; there he lies, his belly
//          open, his legs at the sky; and heaves himself round
import { BASE, lagged, pit, spray, track } from './sandking_moves';
import type { SkMove } from './sandking_moves';
import { SK_FEET, skWorld } from './sandking';
import type { Paint, SkPose } from './sandking';
import type { Stage } from './skin';
import { patch, tubeGrid } from './sandking';
import { FLAME } from './mkit';
import type { V3 } from './skeleton';

const F = 1 / 30, TAU = Math.PI * 2;
const cl01 = (v: number): number => Math.max(0, Math.min(1, v));
const sm = (v: number): number => cl01(v) ** 2 * (3 - 2 * cl01(v));
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;

export const CLAP = { hit: 15, n: 36 } as const;
const clapAt = track([
  { f: 0, p: {} },
  { f: 9, p: { x: -18, z: 56, pitch: -17, tail: [136, 118, 96, 66, 30, -12, -52], hot: 1.5, pour: 0.7, crusher: { elbow: [80, 124, 62], wrist: [66, 158, 104], way: [0.1, 0.62, 0.8], part: [-0.8, 0.5, -0.2], open: 1.3 }, spear: { elbow: [80, -124, 62], wrist: [66, -158, 104], way: [0.1, -0.62, 0.8], part: [0.7, 0.6, 0.2], open: 1.2 } } },
  { f: 12, p: { x: -21, pitch: -19 } },
  { f: 13, e: 'lin', p: { x: -8, pitch: -8, crusher: { elbow: [104, 124, 48], wrist: [120, 120, 86], way: [0.7, -0.1, 0.7], open: 0.7 }, spear: { elbow: [104, -124, 48], wrist: [120, -120, 86], way: [0.7, 0.1, 0.7], open: 0.6 } } },
  { f: CLAP.hit, e: 'lin', p: { x: 16, z: 48, pitch: 5, crusher: { elbow: [122, 84, 28], wrist: [150, 44, 52], way: [0.5, -0.5, 0.72], part: [-0.6, 0.5, 0.6], open: 0 }, spear: { elbow: [122, -84, 28], wrist: [150, -40, 52], way: [0.5, 0.5, 0.72], part: [0.6, 0.6, -0.4], open: 0 }, tail: [120, 96, 66, 34, 0, -36, -70], pour: 1 } },
  { f: CLAP.hit + 6, p: { x: 12, z: 46 } },
  { f: CLAP.n - 1, p: BASE },
]);
export const clap: SkMove = { name: 'clap', frames: CLAP.n, hit: CLAP.hit, pose: (f) => ({ ...lagged(clapAt, f, f < 12 ? 0.5 : 0.2), t: f * F, spray: [spray(f, CLAP.hit, { c: [196, 0, 70], r: 20, up: 74, front: 60, lean: 1.0, grains: 160, seed: 131, life: 0.4 })] }) };

/** Into the beat, one beat (`loop`, played round and round), and out of it; the claw lands at `hit` of each. */
export const DRUM = { loop: [12, 30], hit: 24, n: 44, at: 236 } as const;
const up: Partial<SkPose> & Record<string, unknown> = { x: -14, z: 50, pitch: -12, crusher: { elbow: [96, 108, 62], wrist: [104, 112, 112], way: [0.5, -0.05, 0.86], part: [0.7, 0.5, -0.4], open: 0.35 }, spear: { ...BASE.spear, elbow: [104, -118, 10], wrist: [134, -146, -6] }, tail: [134, 114, 90, 60, 26, -16, -56], hot: 1.5, pour: 0.5 };
const drumAt = track([
  { f: 0, p: {} },
  { f: DRUM.loop[0], p: up as never },
  { f: DRUM.hit - 4, p: { x: -20, z: 53, pitch: -15, crusher: { elbow: [90, 112, 74], wrist: [90, 116, 126] } } },
  { f: DRUM.hit, e: 'in', p: { x: 20, z: 38, pitch: 9, crusher: { elbow: [122, 96, 10], wrist: [156, 92, -22], way: [0.98, -0.08, -0.12], part: [0.1, 0.95, 0.2], open: 0 }, tail: [120, 94, 64, 32, -2, -38, -72], pour: 1, hot: 1.9 } },
  { f: DRUM.hit + 2, e: 'out', p: { z: 36 } },
  { f: DRUM.loop[1], p: up as never },
  { f: DRUM.n - 1, p: BASE },
]);
export const drum: SkMove = { name: 'drum', frames: DRUM.n, hit: DRUM.hit, pose: (f) => ({ ...drumAt(f), t: f * F, spray: [spray(f, DRUM.hit, { c: [DRUM.at, 92, 0], r: 46, up: 64, front: 26, lean: 0.9, grains: 150, seed: 141, slabs: 4, life: 0.34 })] }) };

/** His underside, seen only so: soft plates, the enemy's fire between them, a seam of it from throat to vent. */
const BELLY: readonly string[] = ['#3c0a18', '#6a1020', '#a01c28', '#cc3830', '#ea6a48'];
const belly = (P: SkPose) => (put: Paint, st: Stage): void => {
  const W = (p: V3): V3 => skWorld(P, p);
  const PINK = FLAME;
  put('belly', W([0, 0, -20]), (p) => {
    const g: V3[][] = [];
    for (let i = 0; i <= 30; i++) {
      const t = i / 30, x = mix(-84, 72, t), w = 40 * Math.sin(Math.PI * (0.14 + 0.8 * t)) ** 0.7, row: V3[] = [];
      const lap = (t * 7) % 1;
      for (let j = 0; j <= 16; j++) { const s = (j / 16) * 2 - 1; row.push(W([x, w * s, -19 - 9 * (1 - s * s) - 3 * lap])); }
      g.push(row);
    }
    patch(p, st, g, (s, t, nl) => {
      const lap = (t * 7) % 1, mid = Math.abs(s - 0.5);
      if (mid < 0.045 + 0.05 * Math.abs(Math.sin(t * 22))) return PINK[mid < 0.03 ? 3 : 2];
      if (lap < 0.16) return PINK[1];
      const v = nl + (lap > 0.86 ? 0.4 : 0) - mid * 0.5;
      return BELLY[v > 0.75 ? 4 : v > 0.4 ? 3 : v > 0.05 ? 2 : v > -0.3 ? 1 : 0];
    });
  });
  for (const s of [-1, 1]) put('gill' + s, W([10, 30 * s, -24]), (p) => { for (let i = 0; i < 4; i++) patch(p, st, tubeGrid([W([-46 + i * 26, 20 * s, -26]), W([-40 + i * 26, 31 * s, -22])], [1, 0, 0], () => [2.2, 2.2], undefined, 6), () => PINK[1], true); });
};
export const OVER = { out: 1, down: 17, loop: [22, 46], n: 72 } as const;
const L0 = OVER.loop[0], L1 = OVER.loop[1];
const flung = { crusher: { elbow: [108, 112, 10], wrist: [150, 128, 16], way: [0.86, 0.42, 0.1], part: [-0.7, 0.5, 0.3], open: 1.4 }, spear: { elbow: [104, -118, 10], wrist: [136, -146, 16], way: [0.7, -0.66, 0.1], part: [-0.5, -0.8, 0.3], open: 1.2 } } as const;
const FLAT = [180, 178, 180, 184, 186, 184, 180];
const overAt = track([
  { f: 0, p: { x: -30, z: -80, pitch: -50, roll: 10, tail: [236, 228, 220, 210, 200, 194, 190], hot: 2, under: 1.2, pour: 1, ...flung } as never },
  { f: 3, e: 'out', p: { x: -26, z: 40, pitch: -44, roll: 40 } },
  { f: 9, e: 'out', p: { x: -8, z: 128, pitch: -14, roll: 118, tail: [210, 206, 200, 192, 180, 160, 140] } },
  { f: OVER.down, e: 'in', p: { x: 0, z: 40, pitch: 0, roll: 180, tail: FLAT, under: 0.4 } },
  { f: OVER.down + 2, p: { z: 47 } },
  { f: L0, p: { z: 41, under: 0, hot: 1.7, pour: 0.3 } },
  { f: L1, p: {} },
  { f: L1 + 5, p: { z: 44, roll: 196, tail: [176, 168, 166, 172, 178, 180, 176] } },
  { f: L1 + 13, e: 'in', p: { z: 74, roll: 96, pour: 1, tail: [160, 150, 140, 130, 110, 80, 50] } },
  { f: L1 + 18, e: 'in', p: { z: 34, roll: 0, tail: [126, 108, 86, 58, 26, -14, -52], hot: 1, crusher: BASE.crusher, spear: BASE.spear } },
  { f: OVER.n - 1, p: { ...BASE } as never },
]);
/** Where his feet are while he lies so: folded in over his belly, opening and closing, never two alike. */
const kicking = (P: SkPose, f: number): V3[] => SK_FEET.map((r, i): V3 => {
  const a = ((f - L0) / (L1 - L0)) * TAU, c = Math.sin(a * 2 + i * 2.4), o = Math.cos(a * 2 + i * 2.4);
  return skWorld(P, [r[0] * 0.8 + 14 * c, r[1] * (0.92 + 0.12 * o), -72 - 12 * c]);
});
export const over: SkMove = {
  name: 'over', frames: OVER.n, hit: OVER.out,
  pose: (f) => {
    const P0 = lagged(overAt, f, f < OVER.down ? 0.3 : 0);
    const rock = f >= L0 && f <= L1 ? Math.sin(((f - L0) / (L1 - L0)) * TAU) : 0;
    const P: SkPose = { ...P0, roll: P0.roll + 7 * rock, pitch: P0.pitch + 2 * rock, bend: P0.bend!.map((b, i) => b + 9 * rock * (i / 6)) };
    const k = sm((f - L1 - 9) / 8), at = kicking(P, f);
    const feet = at.map((q, i): V3 => [mix(q[0], SK_FEET[i][0], k), mix(q[1], SK_FEET[i][1], k), mix(q[2], 0, k)]);
    const hole = pit(-14, 0, 112, 22, 18, sm(f / 2) * (1 - sm((f - OVER.n + 20) / 20)));
    return {
      ...P, feet, t: f * F, ground: hole, heap: [{ c: [-14, 0, 0] as V3, r: 260 }], extra: belly(P),
      spray: [
        spray(f, 0, { c: [-14, 0, 4], r: 116, up: 250, front: 60, lean: 0.35, grains: 520, seed: 105, wall: 0.8, slabs: 18, life: 0.6 }),
        spray(f, OVER.down, { c: [0, 0, 0], r: 150, up: 84, front: 36, lean: 1.1, grains: 300, seed: 108, slabs: 6, life: 0.5 }),
        spray(f, L1 + 18, { c: [0, 0, 0], r: 120, up: 50, front: 30, lean: 1.0, grains: 160, seed: 109, life: 0.4 }),
      ],
    };
  },
};
export const KA_MOVES = { clap, drum, over } as const;
