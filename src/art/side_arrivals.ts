// THE FOUR SIDE BOSSES' ARRIVALS, WHAT IS NEW-DRAWN FOR THEM (docs/audit/2026-12-23/briefs/feat_side-arrivals.md): the Mist Wolf's
// great head rising out of the mist, the Troll Chieftain at his meal and tearing himself up off the ground, the Stoker at his
// furnace, the Keybearers' heads turned with their keys. Laid out for Godot by tools/bake_side_arrivals.ts; nothing of the game
// imports it.

import type { Ramp } from './kit';
import { ENEMY_RIM } from './mkit';
import type { PaintView } from './skin';
import { add, mul, norm, cross } from './skeleton';
import type { V3 } from './skeleton';
import { Sculpt, draw } from '../dev/sculpt';
import type { Drawn } from '../dev/sculpt';

const D = Math.PI / 180;
export const hash = (a: number, b: number, s: number): number => {
  const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
const shadeOf = (r: Ramp, k: number): string => r[Math.max(0, Math.min(4, k))];

// =============================================================================================
// THE MIST'S HEAD (the Mist Wolf's great picture)

export const MIST: Ramp = ['#4a4664', '#6c688a', '#9692b2', '#c6c2da', '#eeecf8'];
const FANG: Ramp = ['#8a86a0', '#b8b4c8', '#dcd8e6', '#f2f0f8', '#ffffff'];
const MAW: Ramp = ['#1a0818', '#2c0e26', '#481638', '#6a2048', '#8e3058'];
const EYE: Ramp = ['#7a1030', '#c0206a', '#ff3a78', '#ffb070', '#fff0c0'];

/** The great head: its jaws open `jaw` (0 to 1), its muzzle down at the hero `down` degrees; `k` dots to a length. Forward f, left l, up u from the middle of its skull. */
export function mistHead(yaw: number, jaw: number, down: number, k: number, size: { w: number; h: number; ax: number; ay: number }): Drawn {
  const sc = new Sculpt();
  const F0 = norm([1, -1, 0]);
  const L0 = norm([1, 1, 0]);
  const a = yaw * D;
  const F = add(mul(F0, Math.cos(a)), mul(L0, Math.sin(a)));
  const L = add(mul(F0, -Math.sin(a)), mul(L0, Math.cos(a)));
  const cd = Math.cos(down * D);
  const sd = Math.sin(down * D);
  const way = (v: V3): V3 => add(add(mul(F, v[0] * cd - v[2] * -sd), mul(L, v[1])), [0, 0, v[2] * cd - v[0] * sd]);
  const H = (f: number, l: number, u: number): V3 => mul(way([f, l, u]), k);
  // (the neck's own axes: not turned down with the head)
  const N = (f: number, l: number, u: number): V3 => mul(add(add(mul(F, f), mul(L, l)), [0, 0, u]), k);
  const X = (rf: number, rl: number, ru: number): readonly [V3, V3, V3] => [mul(way([1, 0, 0]), rf * k), mul(way([0, 1, 0]), rl * k), mul(way([0, 0, 1]), ru * k)];
  // (fur: long torn streaks back from the muzzle)
  const fur = sc.mat({
    ramp: MIST,
    paint: (h) => {
      const row = Math.floor(h.y / 3 + h.x / 9);
      const s = hash(row, Math.floor((h.x + hash(row, 0, 2) * 40) / 13), 5);
      return s < 0.17 ? shadeOf(MIST, h.tone - 1) : s > 0.88 ? shadeOf(MIST, h.tone + 1) : null;
    },
  });
  const dark = sc.mat({ ramp: ['#2e2a44', '#3e3a58', '#524e70', '#6c688a', '#9692b2'] });
  const fang = sc.mat({ ramp: FANG });
  const maw = sc.mat({ ramp: MAW });
  const eye = sc.mat({ ramp: EYE, paint: (h) => (h.tone >= 3 ? EYE[4] : h.tone >= 1 ? EYE[3] : EYE[2]) });
  const ell = (m: number, pc: string, c: V3, x: readonly [V3, V3, V3], bl: number): void => { sc.ell(m, pc, c, x, bl * k); };
  const cone = (m: number, pc: string, p: V3, q: V3, ra: number, rb: number, bl: number): void => { sc.cone(m, pc, p, q, ra * k, rb * k, bl * k); };
  // ITS NECK: a wall of mist rising behind it, in long tufts
  cone(fur, 'neck', N(-22, 0, -42), H(-6, 0, -2), 24, 14, 5);
  // ITS SKULL, broad between the ears; its cheeks; its brow, two heavy ridges drawn down to the middle
  ell(fur, 'head', H(0, 0, 4), X(16, 14, 12), 4);
  for (const s of [1, -1]) {
    ell(fur, 'head', H(3, s * 9, -4), X(11, 7, 9), 3);
    cone(fur, 'brow', H(19, s * 4, 6), H(7, s * 12.2, 11.4), 2.5, 2.4, 1.8);
  }
  // ITS MUZZLE: long, square at the end, its bridge a ridge; its lips lifted in folds
  cone(fur, 'head', H(12, 0, 3), H(38, 0, -3), 8.6, 5.6, 3);
  cone(fur, 'head', H(12, 0, 8), H(37, 0, 1.5), 4, 2.8, 2);
  for (const s of [1, -1]) {
    cone(fur, 'lip', H(14, s * 6.5, -2), H(37, s * 3.6, -5), 4.2, 3.6, 1.6);
    for (let i = 0; i < 3; i++) cone(dark, `fold${i}`, H(24 + i * 4, s * (6.4 - i * 0.6), 3.4 - i * 0.9), H(22 + i * 4, s * (8 - i * 0.6), -1 - i * 0.7), 0.5, 0.35, 0.2);
  }
  ell(dark, 'nose', H(43, 0, 0.5), X(2.8, 3.8, 2.8), 0.8);
  // ITS JAW, dropped; the black of its throat; its teeth
  const ja = (6 + jaw * 30) * D;
  const J = (f: number, l: number, u: number): V3 => {
    const g = f - 8;
    const w = u + 6;
    return H(8 + g * Math.cos(ja) + w * Math.sin(ja), l, -6 - g * Math.sin(ja) + w * Math.cos(ja));
  };
  cone(fur, 'jaw', J(8, 0, -9), J(34, 0, -8.5), 6, 3.6, 2);
  cone(maw, 'maw', H(12, 0, -7), H(30, 0, -7.5), 5.4, 3.6, 0.4);
  cone(maw, 'maw', J(12, 0, -5), J(31, 0, -5.6), 5, 3, 0.4);
  cone(maw, 'maw', H(10, 0, -9), J(24, 0, -4), 5, 3, 0.4);
  for (const s of [1, -1]) {
    cone(fang, 'fang', H(37, s * 3.8, -6), H(37.5, s * 4, -15), 1.7, 0.3, 0.2);
    cone(fang, 'fang', J(33, s * 3, -6.4), J(33.5, s * 3.4, 1.6), 1.5, 0.3, 0.2);
    for (let i = 0; i < 5; i++) cone(fang, 'tooth', H(33 - i * 3.6, s * (4.4 + i * 0.45), -6.6), H(33 - i * 3.6, s * (4.4 + i * 0.45), -9.6 - (i % 2)), 1.1, 0.25, 0.2);
    for (let i = 0; i < 4; i++) cone(fang, 'tooth', J(29 - i * 3.8, s * (3.4 + i * 0.4), -5.8), J(29 - i * 3.8, s * (3.6 + i * 0.4), -3), 1, 0.25, 0.2);
    cone(fang, 'fang', H(41, s * 1.3, -5.4), H(41, s * 1.3, -8.6), 0.9, 0.3, 0.2);
    // ITS EYES: narrow, burning, deep under the brow
    cone(dark, 'socket', H(17.6, s * 6.4, 3.8), H(10.6, s * 11, 7), 1.7, 1.5, 0.4);
    cone(eye, 'eye', H(17.6, s * 7.1, 4.0), H(12.2, s * 11.2, 6.2), 1.0, 1.25, 0.1);
    // ITS EARS: laid half back, torn
    // (a broad leaf, not a horn: five ribs from its wide foot to its one point, the hollow of it dark)
    for (let i = 0; i < 6; i++) {
      const g = i / 5;
      cone(fur, 'ear', H(2 - g * 9, s * (6.5 + g * 8.5), 12 - g * 4), H(-10, s * 13.5, 21.5), 2.9, 0.6, 1.6);
    }
    for (let i = 0; i < 4; i++) {
      const g = i / 3;
      cone(dark, 'earIn', H(4.2 - g * 5, s * (8 + g * 6), 13 - g * 2.6), H(-7.2, s * 13.4, 18.8), 1.7, 0.4, 0.8);
    }
  }
  // ITS RUFF: tufts of mist swept back and down off its cheeks and neck
  for (let i = 0; i < 26; i++) {
    const g = (i / 25) * 2 - 1;
    const r = i % 2;
    const from = N(-6 - r * 9, Math.sin(g * 1.75) * (15 + r * 5), 4 - r * 5 + Math.cos(g * 1.75) * 9 - Math.abs(g) * 13);
    const n = hash(i, 1, 7);
    cone(fur, `tuft${i % 5}`, from, add(from, N(-13 - n * 9, Math.sin(g * 1.75) * (9 + n * 6), -5 - n * 11 + (1 - Math.abs(g)) * 11)), 5.2, 0.6, 1.6);
  }
  // (and down its neck, row under row, so that the mist it rises out of runs up into it)
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i < 11; i++) {
      const g = ((i + (j % 2) / 2) / 10) * 2 - 1;
      const n = hash(i, j, 9);
      const from = N(-4 - j * 4 + Math.cos(g * 1.9) * (12 + j * 2), Math.sin(g * 1.9) * (14 + j * 3), -10 - j * 9);
      cone(fur, `mane${(i + j) % 5}`, from, add(from, N(-2 + Math.cos(g * 1.9) * 3, Math.sin(g * 1.9) * (4 + n * 4), -12 - n * 8)), 5, 0.6, 1.4);
    }
  }
  void cross;
  return draw(sc, 'front' as PaintView, size.ax, size.ay, size, undefined, ENEMY_RIM);
}

// =============================================================================================
// THE KEYS THAT TURN IN THE AIR (the Keybearers')

const BRASS: Ramp = ['#2e1a0c', '#6a4420', '#a8742e', '#dcaa52', '#f6dc96'];
const HOT: Ramp = ['#7a3a1c', '#c8702a', '#f0a848', '#ffd98a', '#fff6d8'];

/** One great old key as it hangs in the air, its bit toward the screen's way `deg` (0 to the right, 90 up), its end leaning `lean` degrees at the eye, rolled `roll` degrees off showing its broad side; `kind` its bow and its teeth (0 to 3); `k` dots to a length (it is 40 long). */
export function flyingKey(deg: number, lean: number, roll: number, kind: number, k: number, hot: boolean, size: { w: number; h: number; ax: number; ay: number }): Drawn {
  const sc = new Sculpt();
  // (the screen's own ways on the floor's axes: right, up, and at the eye: the game looks down at 30 degrees)
  const right: V3 = norm([1, 1, 0]);
  const eyeW: V3 = norm([1, -1, Math.SQRT2 * Math.tan(30 * D)]);
  const up: V3 = norm([-eyeW[0] * 0.5, -eyeW[1] * 0.5, 0.75]);
  const flat = add(mul(right, Math.cos(deg * D)), mul(up, Math.sin(deg * D)));
  const A = add(mul(flat, Math.cos(lean * D)), mul(eyeW, Math.sin(lean * D)));
  const u0 = norm(cross(eyeW, A));
  const s0 = norm(cross(A, u0));
  const c = Math.cos(roll * D);
  const n = Math.sin(roll * D);
  const U = add(mul(u0, c), mul(s0, n));
  const S = add(mul(s0, c), mul(u0, -n));
  const P = (a: number, u: number, s = 0): V3 => mul(add(add(mul(A, a), mul(U, u)), mul(S, s)), k);
  const m = sc.mat({ ramp: hot ? HOT : BRASS, paint: (h) => (hash(Math.floor(h.x / 2), Math.floor(h.y / 2), 31) < 0.07 ? shadeOf(hot ? HOT : BRASS, h.tone - 1) : null) });
  const rod = (a: V3, b: V3, ra: number, rb: number, bl = 0.4): void => { sc.cone(m, 'key', a, b, ra * k, rb * k, bl * k); };
  const ring = (a: number, u: number, r: number, w: number, th: number): void => {
    for (let i = 0; i < 12; i++) {
      const g = (i / 12) * 2 * Math.PI;
      const e = ((i + 1) / 12) * 2 * Math.PI;
      rod(P(a + Math.cos(g) * r, u + Math.sin(g) * r * w), P(a + Math.cos(e) * r, u + Math.sin(e) * r * w), th, th);
    }
  };
  // (its shaft, its collars)
  rod(P(-9, 0), P(20, 0), 1.35, 1.15);
  rod(P(-8.4, 0), P(-6.6, 0), 2.3, 2.3);
  rod(P(-4.4, 0), P(-3.6, 0), 1.9, 1.9);
  rod(P(12, 0), P(12.6, 0), 1.8, 1.8);
  // (its bow: a ring, a trefoil, a heart, a barred ring)
  if (kind % 4 === 1) for (const [a, u] of [[-18, 0], [-12.6, 4.4], [-12.6, -4.4]] as const) ring(a, u, 3.7, 1, 1.15);
  else if (kind % 4 === 2) { ring(-14.6, 3.2, 4.4, 1, 1.15); ring(-14.6, -3.2, 4.4, 1, 1.15); }
  else ring(-15, 0, 6.3, 1.12, 1.35);
  if (kind % 4 === 3) { rod(P(-15, -6), P(-15, 6), 0.9, 0.9); rod(P(-21, 0), P(-9, 0), 0.9, 0.9); }
  // (its bit: a plate with teeth cut in it, all on one side)
  const T = [[17.6, 7.4], [15.4, 5], [19.7, 5.4]] as const;
  for (const [a, u] of T) sc.box(m, 'key', P(a, u / 2 + 0.4), [mul(A, 0.8 * k), mul(U, (u / 2) * k), mul(S, 0.75 * k)], 0.2 * k, 0.1 * k);
  sc.box(m, 'key', P(17.6, 2.4), [mul(A, 2.9 * k), mul(U, 1.6 * k), mul(S, 0.75 * k)], 0.2 * k, 0.1 * k);
  if (kind % 2) sc.box(m, 'key', P(17.6, 6.6), [mul(A, 2.9 * k), mul(U, 0.9 * k), mul(S, 0.75 * k)], 0.2 * k, 0.1 * k);
  return draw(sc, 'front' as PaintView, size.ax, size.ay, size, undefined, ENEMY_RIM);
}

// =============================================================================================
// THE TROLL CHIEFTAIN AT HIS MEAL, AND UP

import { sculptChief9 } from './f9_bosses_sculpt';
import type { ChiefPose } from './f9_bosses_sculpt';

const MEAT: Ramp = ['#3a0f10', '#651c18', '#97352a', '#c25c40', '#e08a60'];
export const CHIEF_CAN = { w: 560, h: 560, ax: 280, ay: 440 } as const;
/** HE SITS on the ground, his legs out before him, his back round; a great bone at his mouth in his left fist; his right lying on his club without a look at it. */
export const CHIEF_SITS: Partial<ChiefPose> = {
  hip: [0, 0, -26], lean: 16, headUp: -6, jaw: 0.3, footL: [31, 22, 5], footR: [31, -22, 5],
  fistR: [14, -46, 33], clubEnd: [60, -82, 34], fistL: [24, 44, 72], carry: 0,
};
/** HE IS UP: one foot stamped down, the club torn out of the ground over his shoulder's height, his face down at the hero, roaring. */
export const CHIEF_UP: Partial<ChiefPose> = {
  hip: [2, 0, -3], lean: 8, twist: -16, headUp: 4, jaw: 0.8, footL: [16, 25, 5], footR: [-10, -24, 5],
  fistR: [8, -46, 92], clubEnd: [-14, -78, 128], fistL: [30, 40, 34], swing: [-4, 0, 6], carry: 0,
};
/** Him in one of the two, turned `yaw`. */
export function chiefArrives(up: boolean, yaw: number, k = 1.5): Drawn {
  return sculptChief9('front' as PaintView, up ? CHIEF_UP : CHIEF_SITS, yaw, CHIEF_CAN, {
    arm: true,
    k,
    with: (sc, W, { bone }) => {
      if (up) return;
      // (a haunch as long as a man: the bone in his fist, the meat a great torn lump at the end of it, bitten; it stands out past his head, on the sky)
      const meat = sc.mat({ ramp: MEAT, paint: (h) => (hash(Math.floor(h.x / 4), Math.floor(h.y / 3), 41) < 0.22 ? shadeOf(MEAT, h.tone - 1) : null) });
      const at = (f: number, l: number, u: number): V3 => W([CHIEF_SITS.fistL![0] + f, CHIEF_SITS.fistL![1] + l, CHIEF_SITS.fistL![2] - 26 + u]);
      const ball = (m: number, pc: string, c: V3, r: number): void => { sc.ell(m, pc, c, [[r, 0, 0], [0, r, 0], [0, 0, r]], 1.6); };
      sc.cone(bone, 'thigh', at(-1, 3, -13), at(2, -2, 26), 2.3, 2.3, 0.8);
      for (const s of [1, -1]) ball(bone, 'thigh', at(-1, 3 + s * 2, -14), 3);
      sc.cone(meat, 'meat', at(1, 0, 9), at(2, -2, 22), 5, 9.5, 1.6);
      ball(meat, 'meat', at(3, 1, 25), 9);
      for (const s of [1, -1]) ball(bone, 'knob', at(2.5, -3 + s * 2.4, 35), 3.4);
      sc.cone(bone, 'knob', at(2, -2, 24), at(2.5, -3, 35), 2.4, 2.4, 0.8);
    },
  });
}

// =============================================================================================
// THE GROUND THAT GOES UP WITH HIM: slabs of turf torn out, grass on them, earth and roots under them; clods

const GRASS: Ramp = ['#26331c', '#3d4c28', '#586838', '#77874a', '#9ba862'];
const EARTH: Ramp = ['#1c1310', '#33241a', '#4e3827', '#6e5139', '#927051'];
const ROOT: Ramp = ['#2c2018', '#4a3828', '#74593e', '#a08460', '#c8ac84'];
/** A slab `w` by `d` of it, `h` thick (dots), tipped `tip` degrees up on the side `way` (degrees round), its roots hanging. */
export function turfSlab(w: number, d: number, h: number, tip: number, way: number, seed: number, size: { w: number; h: number; ax: number; ay: number }): Drawn {
  const sc = new Sculpt();
  const a = way * D;
  const b = tip * D;
  const o: V3 = [Math.cos(a), Math.sin(a), 0];
  const U: V3 = [Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)];
  const V: V3 = [-Math.sin(a), Math.cos(a), 0];
  const N = norm(cross(U, V));
  void o;
  const P = (u: number, v: number, n: number): V3 => add(add(mul(U, u), mul(V, v)), mul(N, n));
  const grass = sc.mat({ ramp: GRASS, paint: (q) => (hash(Math.floor(q.x / 2), Math.floor(q.y / 3), seed) < 0.24 ? shadeOf(GRASS, q.tone - 1) : hash(q.x, Math.floor(q.y / 3), seed + 1) > 0.93 ? shadeOf(GRASS, q.tone + 1) : null) });
  const earth = sc.mat({ ramp: EARTH, paint: (q) => (hash(Math.floor(q.x / 3), Math.floor(q.y / 2), seed + 2) < 0.2 ? shadeOf(EARTH, q.tone - 1) : hash(Math.floor(q.x / 2), Math.floor(q.y / 2), seed + 3) > 0.94 ? '#8a8478' : null) });
  const root = sc.mat({ ramp: ROOT });
  // (broken, not cut: a slab of five or six lumps, none as thick or as far out as the next)
  for (let i = 0; i < 9; i++) {
    const u = ((i % 3) - 1) * w * 0.3 + (hash(i, 1, seed) - 0.5) * w * 0.14;
    const v = (Math.floor(i / 3) - 1) * d * 0.3 + (hash(i, 2, seed) - 0.5) * d * 0.14;
    const t = h * (0.55 + hash(i, 3, seed) * 0.6);
    const ru = w * (0.19 + hash(i, 4, seed) * 0.07);
    const rv = d * (0.19 + hash(i, 5, seed) * 0.07);
    sc.box(earth, 'earth', P(u, v, -t * 0.55), [mul(U, ru), mul(V, rv), mul(N, t * 0.6)], 3, 3);
    sc.box(grass, 'grass', P(u, v, 1.4), [mul(U, ru * 1.04), mul(V, rv * 1.04), mul(N, 2.2)], 1.6, 2);
  }
  for (let i = 0; i < 12; i++) {
    const u = (hash(i, 6, seed) - 0.5) * w * 0.8;
    const v = (hash(i, 7, seed) - 0.5) * d * 0.8;
    const p = P(u, v, -h * 0.8);
    const q = add(p, [(hash(i, 8, seed) - 0.5) * 10, (hash(i, 9, seed) - 0.5) * 10, -8 - hash(i, 10, seed) * 16]);
    sc.cone(root, 'root', p, q, 1.3, 0.5, 0.4);
  }
  for (let i = 0; i < 16; i++) {
    const p = P((hash(i, 11, seed) - 0.5) * w * 0.9, (hash(i, 12, seed) - 0.5) * d * 0.9, 2.5);
    sc.cone(grass, 'blade', p, add(p, add(mul(N, 5 + hash(i, 13, seed) * 5), [(hash(i, 14, seed) - 0.5) * 6, 0, 0])), 1.3, 0.3, 0.6);
  }
  return draw(sc, 'front' as PaintView, size.ax, size.ay, size, undefined, null);
}
/** A clod in the air, or a stone (`stone`), about `r` across. */
export function clod(r: number, seed: number, stone: boolean, size: { w: number; h: number; ax: number; ay: number }): Drawn {
  const sc = new Sculpt();
  const R: Ramp = stone ? ['#2e2c2a', '#4a4844', '#6a6862', '#8c8a82', '#aeaca2'] : EARTH;
  const m = sc.mat({ ramp: R, paint: (q) => (hash(Math.floor(q.x / 2), Math.floor(q.y / 2), seed) < 0.18 ? shadeOf(R, q.tone - 1) : null) });
  for (let i = 0; i < 4; i++) {
    const v: V3 = [(hash(i, 1, seed) - 0.5) * r, (hash(i, 2, seed) - 0.5) * r, (hash(i, 3, seed) - 0.5) * r];
    sc.box(m, 'clod', v, [mul(norm([1, hash(i, 4, seed), 0.3]), r * 0.4), mul(norm([-hash(i, 4, seed), 1, 0.1]), r * 0.34), [0, 0, r * 0.33]], stone ? 1 : 2, 1);
  }
  return draw(sc, 'front' as PaintView, size.ax, size.ay, size, undefined, null);
}

// =============================================================================================
// THE STOKER'S FIRE AND HIS SHADOW

import { Px } from '../engine/px';
import { EMBER } from './props';

const smooth = (a: number, b: number, v: number): number => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const noise = (x: number, y: number, s: number): number => {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const u = smooth(0, 1, x - i);
  const v = smooth(0, 1, y - j);
  const g = (p: number, q: number): number => hash(i + p, j + q, s);
  return (g(0, 0) * (1 - u) + g(1, 0) * u) * (1 - v) + (g(0, 1) * (1 - u) + g(1, 1) * u) * v;
};
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dither = (x: number, y: number): number => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

/**
 * THE WALL THE FIRE FINDS: the bare wall beside the furnace, going up into a dark nobody had seen the top of, lit by the open mouth, and on
 * it his shadow. A wall seen as the room's left far wall is: `long` dots along (its far corner at the right), `high` up. `shade` his
 * outline as the fire has it, `k` times his size, its feet `at` along the wall from the corner.
 */
export function shadowWall(long: number, high: number, shade: Px, foot: [number, number], k: number, at: number): { px: Px; ax: number; ay: number } {
  const W = long + 2;
  const H = high + long / 2 + 2;
  const px = new Px(W, Math.ceil(H));
  const STONE = ['#1a0c0c', '#3a1710', '#6a2a12', '#a64a18', '#d8772a', '#f2a24a', '#ffc873'];
  for (let sx = 0; sx < W; sx++) {
    // (u: along the wall from its corner, which is at the picture's right)
    const u = long - sx;
    for (let v = 0; v < high; v++) {
      const y = Math.round(high + u / 2 - v);
      if (y < 0 || y >= px.h) continue;
      // (its blocks: courses 18 high, blocks 36 long, broken joints)
      const row = Math.floor(v / 18);
      const uu = u + (row % 2) * 18;
      const joint = v % 18 < 1.5 || uu % 36 < 1.5;
      const lip = v % 18 > 15.5 || uu % 36 > 34;
      const b = hash(Math.floor(uu / 36), row, 5);
      // (the light: a ragged fan of it from the mouth, strongest round his shadow's middle, dying away up and out)
      const cu = at;
      const du = (u - cu) / (long * 0.56);
      const dv = (v - high * 0.36) / (high * 0.62);
      let L = 1.12 - Math.pow(du * du + dv * dv, 0.75) + (noise(u / 26, v / 26, 7) - 0.5) * 0.28 + (b - 0.5) * 0.16;
      if (joint) L -= 0.24;
      else if (lip) L += 0.08;
      if (L < 0) continue;
      const S: [number, number] = [foot[0] - (u - cu) / k, foot[1] - v / k];
      // (his outline: its edge licked by the fire, a dot or two either way)
      const wob = (noise(v / 16, 3, 11) - 0.5) * 1.4;
      const X = Math.round(S[0] + wob);
      const Y = Math.round(S[1]);
      const inside = X >= 0 && Y >= 0 && X < shade.w && Y < shade.h && shade.d[(Y * shade.w + X) * 4 + 3] > 0;
      let tone = L * 6.2 + (dither(sx, y) - 0.5) * 0.9;
      if (inside) tone = Math.min(tone, joint ? 0.2 : 0.55 + (dither(sx, y) - 0.5) * 0.5);
      const edge = smooth(0, 0.16, L);
      if (edge < dither(sx, y)) continue;
      px.set(sx, y, STONE[Math.max(0, Math.min(6, Math.floor(tone)))]);
    }
  }
  return { px, ax: long, ay: high };
}

/** THE FIRE OUT OF THE BURST MOUTH: one great torn sheet of it, blown out along the floor and up, streaked from its root, its edge in long licks of many lengths. */
export function mouthFire(w: number, h: number, seed: number): { px: Px; ax: number; ay: number } {
  const px = new Px(w, h);
  const root: [number, number] = [w * 0.74, h * 0.7];
  const C = ['#7a1c0a', '#c23c10', '#f06a1a', '#ff9a34', '#ffd070', '#fff4c8'];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // (out of a mouth 68 wide, not a point: how far to the side of its middle a dot is, is where its lick came out)
      const dx = x - root[0];
      const dy = (y - root[1]) * 1.15;
      const r = Math.hypot(dx, dy);
      // (its way: 180 out to the left, 90 up; the licks bend up as they go)
      let a = Math.atan2(-dy, dx) / D;
      if (a < -90) a += 360;
      a += 26 * Math.pow(r / h, 1.2) + (noise(x / 60, y / 60, seed) - 0.5) * 30 * Math.min(1, r / 60);
      // (longest out along the floor before it, and up; nothing to the right but what licks the stone)
      const out = Math.exp(-Math.pow((a - 186) / 34, 2)) * 1.0 + Math.exp(-Math.pow((a - 128) / 42, 2)) * 0.82 + Math.exp(-Math.pow((a - 70) / 26, 2)) * 0.45;
      if (out < 0.06) continue;
      const lick = 0.5 * noise(a / 5.5, 1, seed + 1) + 0.32 * noise(a / 2.4, 4, seed + 2) + 0.18 * noise(a / 1.2, 9, seed + 3);
      const L = h * 0.98 * out * (0.22 + 1.1 * lick);
      const I = 1 - r / Math.max(8, L);
      if (I <= 0) continue;
      const streak = noise(a / 3.4, r / 46, seed + 4) - 0.5;
      // (torn through further out: the dark seen between the licks)
      if (I < 0.55 && noise(a / 2.6, r / 30, seed + 6) < 0.34 * (1 - I)) continue;
      const k = I * 4.4 + streak * 2.6 + Math.exp(-r / 46) * 3.2 + (dither(x, y) - 0.5) * 0.7;
      px.set(x, y, C[Math.max(0, Math.min(5, Math.floor(k)))]);
    }
  }
  // (what it throws: sparks as short strokes along their way, none round)
  for (let i = 0; i < 90; i++) {
    const a = (100 + hash(i, 6, seed) * 105) * D;
    const r = h * (0.35 + hash(i, 7, seed) * 0.62);
    const x = Math.round(root[0] + Math.cos(a) * r);
    const y = Math.round(root[1] - Math.sin(a) * r - r * r * 0.0004);
    for (let j = 0; j < 3 + (i % 4); j++) px.set(Math.round(x + Math.cos(a) * j), Math.round(y - Math.sin(a) * j), C[3 + (i % 3)]);
  }
  return { px, ax: Math.round(root[0]), ay: Math.round(root[1]) };
}

/** A thing of mist where it rises out of it: from `from` dots under its point down it thins, torn into rags as the mist is, to nothing. */
export function outOfMist(pic: { px: Px; ax: number; ay: number }, from: number, rag = 1): { px: Px; ax: number; ay: number } {
  const { px, ay } = pic;
  for (let y = Math.max(0, ay + from - 110); y < px.h; y++) {
    for (let x = 0; x < px.w; x++) {
      const i = (y * px.w + x) * 4;
      if (!px.d[i + 3]) continue;
      const k = (y - (ay + from)) / (60 * rag) + (noise(x / 30, y / 15, 3) - 0.5) * 2.2 + (noise(x / 9, y / 6, 4) - 0.5) * 0.7;
      if (k > dither(x, y)) px.d[i + 3] = 0;
      else if (k > dither(x, y) - 0.9) px.set(x, y, MIST[noise(x / 22, y / 11, 8) > 0.5 ? 4 : 3]);
    }
  }
  return pic;
}

/** WHERE HE SAT, TORN OPEN: raw earth on the floor under him, its rim broken turf (`w` across). */
export function tornGround(w: number, seed: number): { px: Px; ax: number; ay: number } {
  const h = Math.round(w * 0.56);
  const px = new Px(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const u = (x - w / 2) / (w / 2);
      const v = (y - h / 2) / (h / 2);
      const r = Math.hypot(u, v) + (noise(x / 26, y / 13, seed) - 0.5) * 0.7 + (noise(x / 8, y / 5, seed + 1) - 0.5) * 0.22;
      if (r > 0.92) continue;
      const n = noise(x / 7, y / 4, seed + 2) + (dither(x, y) - 0.5) * 0.25;
      // (its far rim a lip of earth in the light, its near one in its own shadow; stones in it)
      const up = r > 0.78 ? (v < 0 ? 0 : 2) : 0;
      let c = shadeOf(EARTH, Math.floor(n * 2.6) + up);
      if (r > 0.84) c = shadeOf(GRASS, v < 0 ? 0 : 2);
      else if (hash(Math.floor(x / 5), Math.floor(y / 3), seed + 3) > 0.965) c = '#8a8478';
      px.set(x, y, c);
    }
  }
  return { px, ax: w / 2, ay: h / 2 };
}
