// THE PHARAOH IN MOTION: every move of his as keys (where his hands and feet are, how his back bends) and what comes between them. The hips go
// first, the breast a moment after, the arms last (`lag`); the flail's three chains swing by their own weight (`Chains`). 30 frames a second;
// `pics` are the frames that are painted, each shown till the next. tools/godot_pharaoh2.ts bakes them, eight sides each, none mirrored.
import { rnd } from './endless_splash';
import { crook, flail, headpiece, chestOf, king, pulled, ribbon, scarab } from './pharaoh2_king';
import type { Built, Pose } from './pharaoh2_king';
import { whole } from './pharaoh2_props';
import { BONE, FIRE, GOLD, LINEN, Mat, SKIN, Solid, add, at, clamp, cross, dir, len, mix, mul, norm, step, sub, turned, vn } from './pharaoh2_solid';
import type { Frame, Look, V3 } from './pharaoh2_solid';
import { SIZE } from './pharaoh2_poses';

const UP: V3 = [0, 0, 1];
/** A pose, and his tools with it: `ce`: where the crook's straight part ends; `cw`: the way its hook turns; `air`: how far he is off the floor. */
export type Key = Pose & { ce: V3; cw: V3; air: number; crook: boolean; flail: boolean; box: number; rip: number };
type At = { t: number; p: Partial<Key>; e?: 'io' | 'in' | 'out' | 'lin' };
export type Clip = {
  name: string; len: number; loop?: boolean; pics: number[]; sides: number | number[]; lag?: number;
  keys?: At[]; fn?: (t: number) => Key;
  /** the frame it strikes; the frames the weights are held where they fell, and where */
  hit?: number; pin?: { a: number; b: number; c: number; pts: V3[] };
  extra?: (o: Solid, B: Built, t: number, K: Key) => Partial<Look>;
};
const ease = { io: (t: number): number => t * t * (3 - 2 * t), in: (t: number): number => t * t, out: (t: number): number => 1 - (1 - t) * (1 - t), lin: (t: number): number => t };
function blend<T>(a: T, b: T, k: number): T {
  if (typeof a === 'number' && typeof b === 'number') return (a + (b - a) * k) as unknown as T;
  if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => blend(v, b[i], k)) as unknown as T;
  if (a && b && typeof a === 'object' && typeof b === 'object') { const o: Record<string, unknown> = {}; for (const q of new Set([...Object.keys(a), ...Object.keys(b)])) { const A = a as Record<string, unknown>, Bb = b as Record<string, unknown>; o[q] = blend(A[q] ?? Bb[q], Bb[q] ?? A[q], k); } return o as T; }
  return k < 0.5 ? a : b;
}
const hand = (p: V3, side: V3, d: V3, pole: V3, curl = 1, spread = 0): Pose['L'] => ({ p, side, d, pole, curl, spread });
const foot = (p: V3, turn = 0, heel = 0, pole: V3 = [Math.sin(turn), Math.cos(turn), 0]): Pose['fl'] => ({ p, turn, heel, pole });

// --- HOW HE STANDS, wound; HOW HE CROUCHES, torn open ---
export const STAND: Key = {
  hip: [0, -0.1, 3.86], pelvis: [0.05, 0, 0.05], chest: [0.24, 0, -0.06], head: [-0.5, 0, -0.12],
  L: hand([2.27, 0.23, 4.29], [0, 0, -1], [0.1, 1, 0.1], [0.8, -0.7, -0.6]), R: hand([-2.25, 0.95, 4.15], norm([-0.3, 0.24, 0.92]), [0.2, 1, 0.05], [-0.8, -0.8, -0.5]),
  fl: foot([0.78, 0.35, 0], 0.3), fr: foot([-0.74, -0.25, 0], -0.35), shrug: [0, 0],
  wound: true, masked: true, jaw: 0, open: 0, kilt: 0.04, hem: 0.62, legs: false,
  ce: [2.45, 0.66, 6.95], cw: [1, 0.35, 0], air: 0, crook: true, flail: true, box: 0, rip: 0,
};
export const LOW: Key = {
  ...STAND, hip: [0, -1.5, 2.75], pelvis: [0.72, 0, 0.1], chest: [0.02, 0.1, 0.35], head: [-0.85, 0, -0.3],
  R: hand([-1.75, 2.3, 0.28], norm([1, 0.25, 0]), [-0.2, 1, -0.02], [-1, -0.9, 0.6], 0.12, 1), L: hand([2.0, 1.7, 0.28], norm([1, -0.25, 0]), [0.25, 1, -0.02], [1, -0.9, 0.6], 0.12, 1),
  fl: foot([0.95, -0.9, 0], 0.15, 0.55, [0.5, 1, 0.3]), fr: foot([-0.95, -3.6, 0], -0.2, 0.9, [-0.3, 1, 0]),
  wound: false, masked: false, jaw: 0.7, open: 0.9, kilt: 0.36, shrug: [0.3, 0.3], crook: false, flail: false,
};
const S = (p: Partial<Key>): Partial<Key> => p;
const wave = (t: number, n: number, ph = 0): number => Math.sin(((t / n) + ph) * Math.PI * 2);
const every = (a: number, b: number, n: number): number[] => { const o: number[] = []; for (let i = a; i < b; i += n) o.push(i); return o; };

function walk(t: number): Key {
  const N = 48, K = blend(STAND, STAND, 0), st = 1.12;
  // (each foot: down and carried back under him for six tenths of the round, then up and set far out before him)
  const step1 = (ph: number): { y: number; z: number; h: number } => { const q = (((t / N + ph) % 1) + 1) % 1; if (q < 0.6) return { y: st - (2 * st * q) / 0.6, z: 0, h: 0.75 * step(0.42, 0.6, q) }; const u = (q - 0.6) / 0.4; return { y: -st + 2 * st * ease.io(u), z: 0.75 * Math.sin(u * Math.PI) ** 0.8, h: 0.75 * (1 - step(0, 0.35, u)) - 0.3 * step(0.4, 0.8, u) }; };
  const a = step1(0), b = step1(0.5), w = wave(t, N), drop = Math.abs(wave(t, N * 1, 0.02));
  K.fl = foot([0.72, a.y, a.z], 0.12, a.h); K.fr = foot([-0.72, b.y, b.z], -0.12, b.h);
  K.hip = [0.2 * wave(t, N, 0.05), 0.05, 3.5 + 0.26 * drop]; K.pelvis = [0.12, 0.07 * w, 0.2 * wave(t, N, 0.25)]; K.chest = [0.3 + 0.05 * wave(t, N / 2, 0.1), -0.08 * w, -0.32 * wave(t, N, 0.25)];
  K.head = [-0.48, 0, 0.12 * wave(t, N, 0.25)];
  // (the crook goes with him, struck down with his right foot; the flail swings)
  const c = step1(0.46);
  K.L = hand([2.3, 0.55 + 0.55 * c.y, 4.2 + 0.7 * c.z], [0, 0, -1], [0.1, 1, 0.1], [0.8, -0.7, -0.6]); K.ce = [2.45, 0.8 + 0.8 * c.y, 6.9 + 0.7 * c.z];
  K.R = hand([-2.35, 0.75 - 0.75 * wave(t, N, 0.25), 4.0 + 0.2 * drop], norm([-0.3, 0.24, 0.92]), [0.2, 1, 0.05], [-0.8, -0.8, -0.5]);
  return K;
}
function prowl(t: number): Key {
  // (on hands and balls of feet, left hand with right foot, low, the back rolling)
  const N = 20, K = blend(LOW, LOW, 0), st = 1.45;
  const g = (ph: number, y0: number): V3 => { const q = (((t / N + ph) % 1) + 1) % 1, u = (q - 0.5) / 0.5; return q < 0.5 ? [0, y0 + st - 4 * st * q, 0] : [0, y0 - st + 2 * st * ease.io(u), 1.05 * Math.sin(u * Math.PI)]; };
  const l = g(0, 2.3), r = g(0.5, 2.3), fl = g(0.56, -1.4), fr = g(0.06, -1.4);
  const lift = (z: number): number => clamp(z / 0.6);
  K.L = hand([1.45, l[1], 0.28 + l[2]], norm([1, -0.15, 0]), norm([0.1, 1, -0.5 * lift(l[2])]), [1, -0.9, 0.6], 0.12 + 0.3 * lift(l[2]), 1);
  K.R = hand([-1.45, r[1], 0.28 + r[2]], norm([1, 0.15, 0]), norm([-0.1, 1, -0.5 * lift(r[2])]), [-1, -0.9, 0.6], 0.12 + 0.3 * lift(r[2]), 1);
  K.fl = foot([0.85, fl[1], fl[2]], 0.12, 0.6 + 0.4 * lift(fl[2]), [0.45, 1, 0.3]); K.fr = foot([-0.85, fr[1], fr[2]], -0.12, 0.6 + 0.4 * lift(fr[2]), [-0.45, 1, 0.3]);
  K.hip = [0.14 * wave(t, N), -1.35 + 0.12 * wave(t, N / 2), 2.75 + 0.2 * wave(t, N / 2, 0.2)]; K.pelvis = [0.82 + 0.1 * wave(t, N / 2, 0.45), 0.1 * wave(t, N), 0.2 * wave(t, N, 0.1)]; K.chest = [0.06, -0.12 * wave(t, N), -0.4 * wave(t, N, 0.1)]; K.head = [-0.95, 0, 0.2 * wave(t, N, 0.1)];
  return K;
}
const TOP: Partial<Key> = {
  hip: [0, -0.35, 3.55], pelvis: [-0.22, 0, -0.25], chest: [-0.42, 0.06, -0.55], head: [0.0, 0, 0.45], shrug: [0.6, 1.3],
  R: hand([-0.95, -0.9, 8.7], norm([0.12, -0.72, 0.55]), [0.1, -0.2, 1], [-1, 0.5, 0.1]), L: hand([1.7, 2.5, 5.1], norm([-0.25, -0.25, -1]), [0, 1, 0.2], [1, -0.2, -0.7]), ce: [2.2, 3.1, 7.6], cw: [0.3, 1, 0],
  fl: foot([0.75, 1.6, 0.9], 0.1, -0.35), fr: foot([-0.8, -1.35, 0], -0.75),
};
const BURIED: Partial<Key> = {
  hip: [0, 0.35, 2.75], pelvis: [0.55, 0, 0.3], chest: [0.5, -0.05, 0.5], head: [-1.1, 0, -0.4], shrug: [0.2, 0.5],
  R: hand([-0.2, 4.9, 2.1], norm([0.1, 0.9, -0.36]), [0.35, 0.8, -0.3], [-1, 0, 0.6]), L: hand([2.5, -1.2, 4.7], norm([-0.35, 0.55, -0.8]), [0.6, -0.6, 0.3], [0.4, -1, 0.3]), ce: [3.35, -2.5, 6.6], cw: [0.6, -0.8, 0],
  fl: foot([0.75, 2.15, 0], 0.05), fr: foot([-0.75, -2.35, 0], -0.35, 0.75),
};
const HAUL: Partial<Key> = {
  hip: [0, -1.3, 2.7], pelvis: [-0.36, 0, 0.45], chest: [-0.16, 0, 0.6], head: [0.02, 0, -0.75], shrug: [-0.3, 0.7],
  L: hand([1.85, -0.75, 3.55], [0, -1, 0], [0.3, 0.55, -0.8], [0.9, -1, 0.1]), R: hand([-3.15, 0.25, 7.0], norm([-0.8, 0.1, 0.62]), [-0.2, 0.2, 1], [-1, -0.8, -0.6]),
  ce: [1.6, 3.7, 1.72], cw: [0, 0, -1], fl: foot([0.75, 1.5, 0], 0.15, -0.35), fr: foot([-0.75, -1.5, 0], -0.7),
};
const SPREAD: Partial<Key> = {
  hip: [0, 0.35, 3.45], pelvis: [-0.16, 0, 0], chest: [-0.48, 0.05, 0.08], head: [-0.62, 0.1, -0.05], jaw: 1.35, open: 1, shrug: [0.4, 1.1],
  R: hand([-3.35, 1.05, 7.7], norm([-0.7, 0.1, 0.5]), [-0.4, 0.2, 1], [-1, -0.5, -0.8]), L: hand([3.5, 1.75, 4.6], norm([-0.45, -0.1, -0.8]), [0.7, 0.5, -0.1], [0.7, -0.9, 0.3]),
  fl: foot([1.45, 0.55, 0], 0.55), fr: foot([-1.4, -0.1, 0], -0.6),
};
const claw = { L: hand([0.75, 1.45, 5.75], norm([0.3, 0.1, -1]), [-0.75, -0.35, 0.1], [1, 0.1, -0.7], 0.75, 0.3), R: hand([-0.75, 1.45, 5.75], norm([-0.3, 0.1, 1]), [0.75, -0.35, 0.1], [-1, 0.1, -0.7], 0.75, 0.3) };
const KNEEL: Partial<Key> = {
  hip: [0, -0.35, 1.75], pelvis: [-0.06, 0.05, 0], chest: [0.02, -0.16, 0.1], head: [-0.7, -0.16, -0.3], jaw: 0.75, open: 0.7, kilt: 0.55, hem: 0.36, shrug: [-0.3, 0.8],
  R: hand([-1.9, 0.9, 5.7], norm([1, 0.2, 0.25]), [-0.3, 0.1, 1], [-1, 0.3, -0.8], 0.2, 1.2), L: hand([2.05, 0.9, 0.3], norm([1, -0.4, 0]), [0.45, 1, -0.05], [0.9, -0.9, 0.3], 0.15, 0.9),
  fl: foot([0.95, -1.7, 0], 0.15, 1.2, [0.4, 1, -0.6]), fr: foot([-0.9, -1.7, 0], -0.15, 1.2, [-0.4, 1, -0.6]),
};
const EYE0: V3 = norm([0.19, 0.85, 0.5]);
/** Scarabs and dust thrown out of `c` along `d`, `u` of their time gone. */
function spew(o: Solid, c: V3, d: V3, n: number, u: number, far: number, seed: number): void {
  for (let i = 0; i < n; i++) {
    const h = (k: number): number => rnd(i, k, seed), v = (u * (0.7 + 0.6 * h(0)) + 0.55 * h(1)) % 1, w = norm(add(d, [h(2) * 2 - 1, h(3) * 2 - 1, h(4) * 1.6 - 0.8], 0.55)), p = add(add(c, w, far * v), UP, -1.6 * v * v);
    if (p[2] < 0.1) continue;
    if (h(5) < 0.24) scarab(o, p, norm([h(6) - 0.5, h(7) - 0.5, h(8) - 0.5]), w, 0.22 + 0.12 * h(9), Mat.Beetle, i);
    else o.dots.push({ p, r: h(6) < 0.4 ? 3 : 2, c: h(7) < 0.4 ? FIRE[3] : h(7) < 0.6 ? FIRE[4] : h(7) < 0.8 ? LINEN[4] : SKIN[5] });
  }
}

// --- HIS WAKING, where he has stood as a statue: straight, his feet let into a low plinth, the flail on his breast (the grey is the game's: pharaoh2.gd) ---
export const WAKE_GOES = 1.4;
const STATUE: Partial<Key> = {
  hip: [0, 0, 3.92], pelvis: [0, 0, 0], chest: [0.02, 0, 0], head: [-0.16, 0, 0], shrug: [0, 0],
  L: hand([1.72, 0.62, 4.45], [0, 0, -1], [0.1, 1, 0.05], [0.9, -0.7, -0.4]), R: hand([-0.1, 1.42, 5.35], norm([-0.72, 0.12, 0.68]), norm([0.7, 0.5, 0.5]), [-1, -0.1, -0.9]),
  fl: foot([0.52, 0.42, 0], 0.04), fr: foot([-0.52, -0.3, 0], -0.04), ce: [1.8, 0.9, 7.1], cw: [1, 0.25, 0],
};
/** The plinth under him, three blocks by three: the front ones thrown up as his foot is torn out, the rest as it comes down; all of it dust soon. */
function plinth(o: Solid, t: number): void {
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    const n = (i + 1) * 3 + j + 1, front = i >= 0 && j >= 0, t0 = front ? 36 + (n % 3) : 50 + (n % 2), u = clamp((t - t0) / 26), h = (k: number): number => rnd(n, k, 1700);
    const c: V3 = [i * 1.3, 0.18 + j * 1.04, 0.26], w: V3 = [0.645, 0.515, 0.26];
    if (t < t0) { o.box(c, [w[0], 0, 0], [0, w[1], 0], [0, 0, w[2]], Mat.Stone, n); o.box([c[0], c[1], 0.05], [w[0] * 1.08, 0, 0], [0, w[1] * 1.12, 0], [0, 0, 0.07], Mat.Stone, n + 9); continue; }
    if (u >= 1) continue;
    for (let q = 0; q < 4; q++) {
      const g = (k: number): number => rnd(n * 4 + q, k, 1701), d = norm([c[0] + (g(0) - 0.5), c[1] + (g(1) - 0.3), 0]), f = Math.min(1, u * 1.6), p = add(add(c, [(q % 2 - 0.5) * 0.55, ((q >> 1) - 0.5) * 0.4, 0]), d, (0.5 + 1.5 * g(2)) * (1 - (1 - f) * (1 - f)));
      const z = Math.max(0.1, 0.2 + (1.1 + 1.6 * g(3)) * 4 * f * (1 - f) * 0.7), r = (0.2 + 0.14 * g(4)) * (1 - step(0.62, 1, u)), a = g(5) * 6 + f * 5, x: V3 = [Math.cos(a) * r, Math.sin(a) * r, 0.3 * r], y: V3 = [-Math.sin(a) * r * 0.8, Math.cos(a) * r * 0.8, 0];
      if (r > 0.02) o.box([p[0], p[1], z], x, y, [-0.2 * r, 0, r * 0.75], Mat.Stone, n + q);
    }
    void h;
  }
}
const on = (p: Partial<Key>): Partial<Key> => { const g = (v?: V3): V3 | undefined => v && add(v, [0, WAKE_GOES, 0]), K = p as Key; return { ...p, hip: g(K.hip), ce: g(K.ce), L: { ...K.L, p: g(K.L.p)! }, R: { ...K.R, p: g(K.R.p)! }, fl: { ...K.fl, p: g(K.fl.p)! }, fr: { ...K.fr, p: g(K.fr.p)! } } as Partial<Key>; };

/** The crook held out along the way from his fist to `ce`, low: his hand turned with it. */
const reachOut = (p: V3, ce: V3, cw: V3, pole: V3): Partial<Key> => ({ L: hand(p, norm(sub(p, ce)), norm([0.35, 0.5, -0.8]), pole), ce, cw });
export const CLIPS: Clip[] = [
  { name: 'idle', len: 64, loop: true, pics: every(0, 64, 8), sides: 8, fn: (t) => { const K = blend(STAND, STAND, 0), b = wave(t, 64); K.hip = [0.04 * b, -0.1, 3.84 + 0.05 * b]; K.chest = [0.24 - 0.05 * b, 0, -0.06 + 0.03 * wave(t, 64, 0.2)]; K.head = [-0.5 + 0.04 * b, 0, -0.12 + 0.05 * wave(t, 64, 0.35)]; K.shrug = [0.1 * b, 0.1 * b]; return K; } },
  { name: 'walk', len: 48, loop: true, pics: every(0, 48, 4), sides: 8, fn: walk },
  { name: 'flail', len: 100, pics: [0, 5, 10, 15, 20, 25, 30, 36, 41, 44, 45, 46, 47, 48, 51, 58, 70, 77, 84, 92], sides: 8, hit: 48, lag: 1.0, pin: { a: 44, b: 48, c: 74, pts: [[-2.1, 8.1, 0.42], [0.05, 8.9, 0.42], [2.15, 8.0, 0.42]] },
    keys: [{ t: 0, p: STAND }, { t: 11, p: S({ hip: [-0.1, -0.35, 3.6], pelvis: [0, 0, -0.25], chest: [0.15, 0.05, -0.45], head: [-0.45, 0, 0.5], R: hand([-2.5, -0.9, 3.9], norm([-0.35, -0.85, 0.1]), [0.1, 0.1, -1], [-0.9, -0.4, 0.2]) }), e: 'io' },
      { t: 27, p: S({ ...TOP, R: hand([-1.7, -1.7, 7.4], norm([-0.05, -0.95, 0.2]), [0.1, -0.5, 0.8], [-1, 0.3, 0.2]), fl: foot([0.75, 0.8, 0.35], 0.1, 0.3), chest: [-0.25, 0.05, -0.6] }), e: 'io' },
      { t: 38, p: TOP, e: 'out' }, { t: 44, p: S({ hip: [0, -0.6, 3.45], chest: [-0.52, 0.06, -0.62], R: hand([-0.85, -1.2, 8.75], norm([0.12, -0.85, 0.35]), [0.1, -0.35, 1], [-1, 0.5, 0.1]), fl: foot([0.75, 1.9, 1.1], 0.1, -0.35) }), e: 'io' },
      { t: 48, p: BURIED, e: 'lin' }, { t: 53, p: S({ hip: [0, 0.45, 2.5], chest: [0.58, -0.05, 0.5] }), e: 'out' }, { t: 72, p: S({ hip: [0, 0.42, 2.55] }), e: 'io' },
      { t: 86, p: S({ hip: [0, 0.1, 3.35], pelvis: [0.2, 0, 0.1], chest: [0.3, 0, 0.1], head: [-0.6, 0, -0.2], R: hand([-1.7, 2.3, 3.9], norm([-0.1, 0.75, 0.5]), [0.3, 1, 0], [-0.9, -0.6, 0]), L: STAND.L, ce: STAND.ce, cw: STAND.cw, fl: foot([0.78, 1.2, 0], 0.2), fr: foot([-0.74, -0.9, 0.12], -0.35, 0.4) }), e: 'io' }, { t: 100, p: STAND, e: 'io' }] },
  { name: 'crook', len: 96, pics: [0, 5, 10, 15, 20, 24, 26, 27, 28, 34, 40, 43, 45, 47, 49, 53, 62, 70, 78, 87], sides: 8, hit: 28, lag: 0.8,
    keys: [{ t: 0, p: STAND }, { t: 13, p: S({ hip: [0, -0.5, 3.7], pelvis: [-0.08, 0, 0.3], chest: [-0.1, 0, 0.5], head: [-0.35, 0, -0.75], L: hand([2.7, -0.8, 6.6], [0, 0, -1], [0.3, -0.2, 1], [1, -0.7, -0.2]), ce: [2.9, -2.4, 10.6], cw: [0, 1, 0.1], fl: foot([0.78, 1.0, 0.4], 0.2, -0.2) }), e: 'io' },
      { t: 24, p: S({ hip: [0, 0.35, 3.6], pelvis: [0.15, 0, -0.1], chest: [0.05, 0, -0.5], head: [-0.4, 0, 0.5], L: hand([1.6, 0.6, 8.9], [0, 0, -1], [0.1, 0.4, 0.9], [1, 0.1, -0.4]), ce: [1.7, 2.6, 13.4], cw: [0, 1, -0.3], fl: foot([0.78, 1.9, 0], 0.1), fr: foot([-0.74, -1.0, 0], -0.4, 0.4) }), e: 'io' },
      { t: 28, p: S({ hip: [0, 0.6, 3.05], pelvis: [0.4, 0, -0.2], chest: [0.42, 0, -0.55], head: [-0.95, 0, 0.45], L: hand([1.45, 3.5, 5.4], [0, 0, -1], [0.1, 1, -0.3], [1, 0, 0.2]), ce: [1.55, 7.6, 1.72], cw: [0, 0, -1], fr: foot([-0.74, -1.4, 0], -0.4, 0.7), R: hand([-2.7, -0.4, 4.6], norm([-0.4, -0.2, 0.9]), [0.2, 1, 0.05], [-0.8, -0.8, -0.5]) }), e: 'in' },
      { t: 36, p: S({ hip: [0, 0.4, 3.05] }), e: 'io' }, { t: 42, p: S({ hip: [0, -0.2, 2.95], pelvis: [0.05, 0, 0], chest: [0.2, 0, -0.1], L: hand([1.6, 2.6, 4.9], [0, 0, -1], [0.1, 1, -0.3], [1, -0.5, 0]), ce: [1.57, 7.1, 1.72] }), e: 'in' },
      { t: 49, p: HAUL, e: 'out' }, { t: 60, p: S({ hip: [0, -1.4, 2.65] }), e: 'io' },
      { t: 78, p: S({ hip: [0, -0.4, 3.5], pelvis: [0, 0, 0.1], chest: [0.15, 0, 0.1], head: [-0.45, 0, -0.2], L: hand([2.2, 0.9, 4.4], [0, 0, -1], [0.1, 1, 0], [0.8, -0.7, -0.6]), ce: [2.4, 2.6, 6.3], cw: [0.5, 0.7, -0.5], R: hand([-2.4, 0.7, 5.0], norm([-0.4, 0.2, 0.9]), [0.2, 1, 0.05], [-0.8, -0.8, -0.5]), fl: foot([0.78, 0.7, 0.2], 0.3, 0.2), fr: foot([-0.74, -0.7, 0], -0.5) }), e: 'io' }, { t: 96, p: STAND, e: 'io' }] },
  // (whoever stands at his feet: he winds up the whole of himself to his left, steps, and mows the crook round before him, a hand off the floor)
  { name: 'sweep', len: 62, pics: [0, 7, 13, 20, 23, 24, 25, 26, 28, 31, 38, 46, 54], sides: 8, hit: 25, lag: 0.6,
    keys: [{ t: 0, p: STAND }, { t: 13, p: S({ hip: [0.1, -0.35, 3.4], pelvis: [0.02, 0, 0.45], chest: [0.12, 0, 0.75], head: [-0.45, 0, -0.95], shrug: [0.4, 0.1], ...reachOut([3.0, -1.0, 4.1], [6.6, -4.6, 2.3], [0.5, 0.8, 0.1], [0.6, -1, 0.2]), R: hand([-1.7, 1.9, 4.6], norm([-0.4, 0.5, 0.75]), [0.2, 1, 0.05], [-0.9, -0.6, -0.4]), fl: foot([0.95, 0.1, 0], 0.5), fr: foot([-0.78, 0.35, 0], 0.05) }), e: 'io' },
      { t: 21, p: S({ hip: [0.05, -0.55, 3.25], chest: [0.1, 0, 0.95], ...reachOut([2.8, -1.4, 4.1], [5.6, -5.8, 2.3], [0.7, 0.7, 0.1], [0.5, -1, 0.2]), fl: foot([0.95, 0.9, 1.0], 0.3, -0.2) }), e: 'io' },
      { t: 23.6, p: S({ hip: [0, 0.3, 3.1], pelvis: [0.2, 0, 0.1], chest: [0.3, 0, 0.2], head: [-0.7, 0, -0.1], ...reachOut([3.0, 1.2, 3.5], [7.3, 4.2, 0.95], [-0.5, 0.85, 0], [1, -0.4, 0.2]), fl: foot([0.9, 1.75, 0], 0.15) }), e: 'in' },
      { t: 25, p: S({ hip: [-0.05, 0.6, 2.95], pelvis: [0.28, 0, -0.15], chest: [0.42, 0, -0.35], ...reachOut([1.2, 2.7, 3.4], [2.0, 8.2, 0.9], [-1, 0.1, 0], [1, -0.1, 0.2]), R: hand([-2.7, -0.3, 4.6], norm([-0.5, -0.4, 0.75]), [0.2, 0.6, 0.6], [-0.8, -0.8, -0.3]) }), e: 'lin' },
      { t: 26.8, p: S({ chest: [0.45, 0, -0.75], head: [-0.8, 0, 0.5], ...reachOut([-0.5, 2.6, 3.5], [-4.4, 6.6, 0.95], [-0.7, -0.7, 0], [1, 0.4, 0.1]) }), e: 'lin' },
      { t: 31, p: S({ hip: [-0.15, 0.55, 2.9], pelvis: [0.26, 0, -0.35], chest: [0.42, 0, -1.0], head: [-0.75, 0, 0.8], ...reachOut([-1.1, 1.9, 3.8], [-6.5, 3.0, 1.3], [0.1, -1, 0.1], [0.9, 0.7, 0.1]) }), e: 'out' }, { t: 38, p: S({ hip: [-0.15, 0.5, 2.95] }), e: 'io' },
      { t: 50, p: S({ hip: [0, 0.1, 3.6], pelvis: [0.1, 0, 0], chest: [0.26, 0, -0.1], head: [-0.5, 0, 0], shrug: [0, 0], ...reachOut([1.6, 1.8, 4.6], [2.3, 5.0, 6.9], [0.6, 0.6, 0.5], [0.9, -0.6, -0.4]), R: STAND.R, fl: foot([0.78, 0.9, 0.2], 0.25, 0.2), fr: STAND.fr }), e: 'io' }, { t: 62, p: STAND, e: 'io' }] },
  // (facing the shelf: his free hand takes a coffin round its shoulders and tears it out of the wall)
  { name: 'rip', len: 34, pics: [0, 5, 10, 14, 19, 22, 24, 27, 30], sides: [3, 5], lag: 0.8,
    keys: [{ t: 0, p: S({ ...STAND, crook: false, L: hand([2.3, 0.4, 4.0], [0, 0.2, -1], [0.1, 0.8, -0.5], [0.8, -0.7, 0], 0.4) }) }, { t: 11, p: S({ hip: [0, 0.4, 3.6], pelvis: [0.15, 0, -0.1], chest: [0.3, 0, -0.35], L: hand([0.9, 2.9, 5.0], norm([-0.2, 0, -1]), [0, 1, 0.1], [1, -0.2, -0.3], 0.3, 0.8), fl: foot([0.78, 1.0, 0], 0.2) }), e: 'io' },
      { t: 15, p: S({ L: hand([0.9, 3.0, 4.9], norm([-0.2, 0, -1]), [0, 1, 0.1], [1, -0.2, -0.3], 0.9, 0.3) }), e: 'in' }, { t: 20, p: S({ hip: [0, 0.0, 3.35], chest: [0.2, 0, -0.2] }), e: 'io' },
      { t: 24, p: S({ hip: [0, -0.7, 3.35], pelvis: [-0.15, 0, 0.35], chest: [-0.15, 0, 0.55], box: 1, L: hand([1.9, 1.0, 6.0], norm([-0.55, 0, -1]), [0.3, 1, 0.3], [1, -0.8, -0.2], 0.9) }), e: 'out' }, { t: 34, p: S({ hip: [0, -0.6, 3.5], box: 1, L: hand([2.6, 0.0, 6.4], norm([-0.75, 0, -0.7]), [0.6, 0.2, 0.8], [1, -0.8, -0.2], 0.9) }), e: 'io' }] },
  { name: 'throw', len: 54, pics: [0, 4, 8, 12, 14, 15, 16, 18, 22, 28, 35, 42, 48], sides: 8, hit: 16, lag: 0.8,
    keys: [{ t: 0, p: S({ ...STAND, crook: false, box: 1, hip: [0, -0.5, 3.5], pelvis: [-0.1, 0, 0.7], chest: [-0.15, 0, 0.9], head: [-0.3, 0, -1.2], L: hand([2.1, -1.9, 6.7], norm([-0.8, -0.4, -0.3]), [0.3, -0.5, 0.9], [1, -0.3, 0.1], 0.9), fl: foot([0.85, -0.6, 0], 0.7), fr: foot([-0.74, 0.7, 0], -0.1) }) },
      { t: 11, p: S({ hip: [0, -0.85, 3.2], chest: [-0.4, 0.1, 1.05], L: hand([1.7, -2.3, 7.5], norm([-0.9, -0.2, 0]), [0.2, -0.6, 0.9], [1, -0.2, 0.3], 0.9), fr: foot([-0.74, 1.2, 0.5], -0.1, -0.2) }), e: 'io' }, { t: 13, p: S({ hip: [0, -0.85, 3.2] }), e: 'io' },
      { t: 16, p: S({ hip: [0, 0.75, 3.0], pelvis: [0.3, 0, -0.35], chest: [0.35, 0, -0.75], head: [-0.6, 0, 0.8], box: 0, L: hand([0.5, 3.7, 6.3], norm([-1, 0.2, 0]), [0.1, 1, 0.1], [1, 0, 0.2], 0.25, 1), fr: foot([-0.74, 1.9, 0], -0.1), fl: foot([0.85, -1.2, 0], 0.4, 0.7) }), e: 'lin' },
      { t: 22, p: S({ hip: [0, 0.9, 2.8], pelvis: [0.45, 0, -0.5], chest: [0.5, 0, -0.9], head: [-0.9, 0, 1.0], L: hand([-0.9, 3.0, 3.6], norm([-1, 0.1, -0.2]), [-0.4, 0.8, -0.6], [1, 0.3, 0.2], 0.3, 0.8) }), e: 'out' }, { t: 30, p: S({ hip: [0, 0.8, 2.85] }), e: 'io' }, { t: 54, p: S({ ...STAND, crook: false }), e: 'io' }] },
  // --- THE TEARING: a scene, one side of him ---
  { name: 'tear', len: 116, sides: [100], lag: 0.8, pics: [0, 4, 8, 12, 16, 20, 24, 28, 32, 35, 37, 39, 40, 41, 42, 43, 44, 46, 48, 51, 54, 57, 60, 63, 66, 69, 72, 75, 78, 81, 84, 87, 90, 93, 96, 99, 102, 106, 110, 113],
    keys: [{ t: 0, p: STAND }, { t: 8, p: S({ hip: [0, -0.5, 3.6], chest: [-0.12, 0.1, 0.1], head: [-0.75, 0.1, 0.1], crook: false, flail: false, L: hand([2.5, 0.9, 5.0], norm([0, 0, -1]), [0.6, 1, 0.3], [0.8, -0.7, 0], 0.15, 1), R: hand([-2.5, 1.2, 4.9], norm([0, 0, 1]), [-0.6, 1, 0.3], [-0.8, -0.8, 0], 0.15, 1) }), e: 'out' },
      { t: 20, p: S({ hip: [0, 0.1, 3.3], pelvis: [0.15, 0, 0], chest: [0.22, 0, 0], head: [-0.35, 0, 0], ...claw, fl: foot([1.1, 0.5, 0], 0.4), fr: foot([-1.05, -0.1, 0], -0.45) }), e: 'io' },
      { t: 37, p: S({ hip: [0, 0.0, 2.95], chest: [0.34, 0, 0.06], head: [-0.42, 0.08, 0], shrug: [0.9, 0.9], fl: foot([1.45, 0.55, 0], 0.55), fr: foot([-1.4, -0.1, 0], -0.6) }), e: 'io' },
      { t: 38, p: S({ wound: false, legs: true, masked: false, open: 0.05, jaw: 0.3 }), e: 'lin' }, { t: 44, p: SPREAD, e: 'out' }, { t: 58, p: S({ hip: [0, 0.4, 3.35], chest: [-0.56, 0.05, 0.05], head: [-0.74, 0.1, 0], jaw: 1.5 }), e: 'io' }, { t: 76, p: S({ chest: [-0.5, 0.05, 0.08] }), e: 'io' },
      { t: 92, p: S({ hip: [0, -0.2, 3.1], pelvis: [0.25, 0, 0], chest: [0.3, 0, 0], head: [-0.7, 0, 0], jaw: 0.8, shrug: [0.3, 0.3], L: hand([2.4, 2.0, 2.8], norm([1, -0.2, 0]), [0.3, 0.7, -0.7], [1, -0.8, 0.3], 0.3, 1), R: hand([-2.3, 2.2, 2.8], norm([1, 0.2, 0]), [-0.3, 0.7, -0.7], [-1, -0.8, 0.3], 0.3, 1) }), e: 'io' },
      { t: 93, p: S({ legs: false, kilt: 0.36 }), e: 'lin' }, { t: 110, p: LOW, e: 'io' }, { t: 116, p: LOW }],
    extra: tearing },
  { name: 'low', len: 40, loop: true, pics: every(0, 40, 7), sides: 8, fn: (t) => { const K = blend(LOW, LOW, 0), b = wave(t, 40); K.hip = [0.1 * wave(t, 40, 0.2), -1.5 + 0.1 * b, 2.75 + 0.08 * b]; K.chest = [0.02 + 0.05 * b, 0.1 * wave(t, 40, 0.1), 0.35 + 0.1 * wave(t, 40, 0.3)]; K.head = [-0.85, 0.1 * wave(t, 40, 0.4), -0.3 + 0.12 * wave(t, 40, 0.15)]; K.jaw = 0.6 + 0.25 * b; return K; } },
  { name: 'prowl', len: 20, loop: true, pics: every(0, 20, 2), sides: 8, fn: prowl },
  // (he rears, both claws drawn back over him; springs his own length; comes down on them with all of him)
  { name: 'lunge', len: 50, pics: [0, 3, 6, 9, 12, 15, 17, 18, 19, 20, 21, 24, 29, 35, 42], sides: 8, hit: 21, lag: 0.5,
    keys: [{ t: 0, p: LOW }, { t: 11, p: S({ hip: [0, -2.4, 2.9], pelvis: [0.2, 0, 0], chest: [-0.35, 0, 0.12], head: [-0.6, 0, -0.12], jaw: 0.4, shrug: [0.8, 0.8], L: hand([2.5, -1.7, 6.0], norm([1, 0.3, 0]), [0.3, -0.5, 1], [1, -0.4, -0.3], 0.4, 1.1), R: hand([-2.5, -1.7, 6.1], norm([1, -0.3, 0]), [-0.3, -0.5, 1], [-1, -0.4, -0.3], 0.4, 1.1), fl: foot([1.05, -1.7, 0], 0.2, 0.35, [0.6, 1, 0.3]), fr: foot([-1.05, -2.6, 0], -0.2, 0.5, [-0.6, 1, 0.3]) }), e: 'io' },
      { t: 17, p: S({ hip: [0, -2.7, 2.6], chest: [-0.5, 0, 0.12], L: hand([2.4, -2.3, 6.1], norm([1, 0.3, 0]), [0.3, -0.7, 0.9], [1, -0.4, -0.3], 0.45, 1.1), R: hand([-2.4, -2.3, 6.2], norm([1, -0.3, 0]), [-0.3, -0.7, 0.9], [-1, -0.4, -0.3], 0.45, 1.1) }), e: 'io' },
      { t: 19, p: S({ air: 1.0, hip: [0, -0.9, 3.4], pelvis: [0.7, 0, 0], chest: [-0.2, 0, 0], head: [-0.95, 0, 0], jaw: 1.3, L: hand([1.35, 3.0, 6.7], norm([1, 0, 0]), [0, 1, 0.45], [1, 0.2, 0.5], 0.4, 1.1), R: hand([-1.35, 2.8, 6.9], norm([1, 0, 0]), [0, 1, 0.45], [-1, 0.2, 0.5], 0.4, 1.1), fl: foot([0.7, -3.4, 0.6], 0, 1.35, [0.1, 1, -0.2]), fr: foot([-0.7, -3.7, 0.8], 0, 1.35, [-0.1, 1, -0.2]) }), e: 'in' },
      { t: 21, p: S({ air: 0, hip: [0, -0.5, 2.5], pelvis: [0.95, 0, 0], chest: [0.3, 0, 0], head: [-1.2, 0, 0], L: hand([1.35, 3.6, 0.28], norm([1, -0.2, 0]), [0.2, 1, -0.02], [1, 0, 0.9], 0.3, 1.1), R: hand([-1.35, 3.6, 0.28], norm([1, 0.2, 0]), [-0.2, 1, -0.02], [-1, 0, 0.9], 0.3, 1.1), fl: foot([0.95, -2.2, 0], 0.15, 0.9, [0.6, 1, 0.3]), fr: foot([-0.95, -3.0, 0], -0.15, 1, [-0.6, 1, 0.3]) }), e: 'lin' },
      { t: 26, p: S({ hip: [0, -0.7, 2.2], chest: [0.42, 0, 0] }), e: 'out' }, { t: 32, p: S({ hip: [0, -0.8, 2.3] }), e: 'io' }, { t: 50, p: LOW, e: 'io' }] },
  { name: 'spew', len: 58, pics: [0, 4, 8, 12, 15, 18, 21, 24, 27, 30, 33, 36, 42, 48, 53], sides: 8, hit: 15, lag: 0.6,
    keys: [{ t: 0, p: LOW }, { t: 7, p: S({ hip: [0, -1.7, 2.4], chest: [0.45, 0, 0], head: [-0.6, 0, 0], jaw: 0.2, open: 0.5 }), e: 'io' },
      { t: 15, p: S({ hip: [0, -0.9, 2.9], pelvis: [0.02, 0, 0], chest: [-0.42, 0, 0], head: [-0.5, 0, 0], jaw: 1.4, open: 1.1, shrug: [0.5, 0.5], L: hand([3.2, 1.2, 4.4], norm([0.2, -0.3, -1]), [0.8, 0.6, 0.1], [0.8, -0.8, 0.3], 0.35, 1.2), R: hand([-3.2, 1.2, 4.4], norm([-0.2, -0.3, 1]), [-0.8, 0.6, 0.1], [-0.8, -0.8, 0.3], 0.35, 1.2), fl: foot([1.15, 0.3, 0], 0.4, 0.15, [0.7, 1, 0.1]), fr: foot([-1.15, -0.9, 0], -0.4, 0.4, [-0.7, 1, 0.1]) }), e: 'out' },
      { t: 37, p: S({ chest: [-0.5, 0, 0], head: [-0.62, 0, 0], hip: [0, -0.8, 2.85] }), e: 'io' }, { t: 58, p: LOW, e: 'io' }],
    extra: (o, B, t) => { if (t > 13 && t < 40) { spew(o, add(B.heart, B.chest.y, 0.9), norm([B.chest.y[0], 1, -0.55]), 46, (t - 13) / 9, 3.0, 2100); spew(o, at(B.head, 0, 0.8, -0.7), norm([B.head.y[0], 1, -0.3]), 12, (t - 13) / 8, 2.2, 2200); } return {}; } },
  // --- HIS WAKING: a scene, one side of him ---
  { name: 'wake', len: 90, sides: [0], hit: 50, lag: 0.8, pics: [0, 10, 14, 18, 23, 28, 32, 36, 38, 41, 45, 48, 50, 53, 57, 62, 67, 72, 77, 82, 86],
    keys: [{ t: 0, p: S({ ...STAND, ...STATUE }) }, { t: 8, p: S({}) }, { t: 17, p: S({ chest: [-0.14, 0, 0.02], head: [-0.42, 0.05, -0.05], shrug: [0.35, 0.45], hip: [0, 0, 3.9] }), e: 'out' },
      { t: 24, p: S({ chest: [0.06, 0, 0], head: [-0.4, 0, 0.1], shrug: [0.05, 0.05] }), e: 'io' },
      { t: 35, p: S({ hip: [-0.34, 0.0, 3.62], pelvis: [0.12, 0.08, -0.12], chest: [0.3, 0.06, -0.12], head: [-0.55, 0, 0.12], shrug: [0.3, 0.6], fl: foot([0.52, 0.42, 0], 0.04, 0.35), L: hand([2.0, 0.35, 4.4], [0, 0, -1], [0.1, 1, 0.1], [0.8, -0.7, -0.6]), ce: [2.15, 0.7, 7.05] }), e: 'io' },
      { t: 41, p: S({ hip: [-0.36, 0.05, 3.72], pelvis: [-0.1, 0.1, -0.2], chest: [-0.12, 0.08, -0.25], fl: foot([0.7, 1.35, 1.55], 0.08, 0.1), R: hand([-2.0, 0.9, 6.3], norm([-0.5, -0.3, 0.8]), [0.2, 0.3, 1], [-1, -0.6, -0.2]) }), e: 'out' },
      { t: 45, p: S({ hip: [-0.3, 0.2, 3.75], fl: foot([0.76, 1.95, 1.6], 0.1, -0.25), head: [-0.45, 0, 0.1] }), e: 'io' },
      { t: 50, p: S({ hip: [0.05, 1.25, 3.3], pelvis: [0.2, 0, 0.1], chest: [0.36, 0, 0.12], head: [-0.75, 0, -0.1], shrug: [0, 0], fl: foot([0.8, 2.35, 0], 0.15), fr: foot([-0.6, -0.3, 0], -0.2, 0.45), R: hand([-2.5, 1.9, 4.3], norm([-0.5, 0.5, 0.7]), [0.2, 1, 0.05], [-0.8, -0.8, -0.5]), L: hand([2.35, 1.3, 4.1], [0, 0, -1], [0.1, 1, 0.1], [0.8, -0.7, -0.6]), ce: [2.5, 1.8, 6.95] }), e: 'in' },
      { t: 56, p: S({ hip: [0.08, 1.4, 3.18], chest: [0.42, 0, 0.12] }), e: 'out' },
      { t: 67, p: S({ hip: [0.2, 1.4, 3.6], pelvis: [0.1, -0.04, 0.05], chest: [0.28, 0, 0], head: [-0.6, 0, 0], fl: foot([0.78, 1.75, 0], 0.25), fr: foot([-0.72, 0.5, 0.7], -0.25, 0.3), L: hand([2.3, 1.6, 4.25], [0, 0, -1], [0.1, 1, 0.1], [0.8, -0.7, -0.6]), ce: [2.45, 2.0, 6.95], R: hand([-2.4, 2.3, 4.2], norm([-0.35, 0.3, 0.9]), [0.2, 1, 0.05], [-0.8, -0.8, -0.5]) }), e: 'io' },
      { t: 77, p: on(STAND), e: 'io' }, { t: 90, p: S({}) }],
    extra: (o, _B, t) => { plinth(o, t); return { glows: t > 9 ? [{ p: at(_B.head, 0.28, 0.75, 0.05), r: 0.3, k: 0.45 }] : [] }; } },
  // --- HIS END: a scene, one side of him ---
  { name: 'end', len: 190, sides: [101], lag: 0.8, pics: [0, 4, 8, 12, 16, 21, 26, 32, 38, 44, 50, ...every(56, 178, 4)],
    keys: [{ t: 0, p: LOW }, { t: 10, p: S({ hip: [0, -0.6, 3.1], pelvis: [0.05, 0, 0], chest: [-0.35, -0.1, 0.1], head: [-0.8, -0.2, -0.3], jaw: 1.3, R: hand([-2.4, 1.6, 6.9], norm([1, 0.2, 0.2]), [-0.3, 0.2, 1], [-1, 0.1, -0.8], 0.2, 1.2), L: hand([2.6, 0.8, 4.2], norm([0.5, 0, -1]), [0.8, 0.5, -0.2], [0.8, -0.8, 0], 0.3, 1), fl: foot([1.1, 0.3, 0], 0.35), fr: foot([-1.0, -0.9, 0], -0.3) }), e: 'out' },
      { t: 24, p: S({ hip: [0, -1.0, 2.8], chest: [-0.1, -0.12, 0.1], kilt: 0.45, hem: 0.45 }), e: 'io' }, { t: 40, p: KNEEL, e: 'in' }, { t: 90, p: S({ chest: [0.1, -0.12, 0.1], head: [-0.75, -0.16, -0.3], jaw: 0.5 }), e: 'io' }, { t: 150, p: S({ chest: [0.32, -0.05, 0.05], head: [-0.3, 0, -0.1], hip: [0, -0.4, 1.6] }), e: 'io' }, { t: 190, p: S({}) }],
    extra: (o, B, t) => ending(o, B, t) },
];

/** THE TEARING: what of his own linen is between his fists and his breast, the headpiece as it flies, what comes out of his mouth. */
function tearing(o: Solid, B: Built, t: number): Partial<Look> {
  const l = at(B.hands.L, 0, 0.13, 0.5), r = at(B.hands.R, 0, 0.13, 0.5), glow = step(38, 45, t);
  if (t < 11) {
    // (his two tools let go: they tip outward and ring on the floor)
    const u = ease.in(clamp((t - 3) / 8)), fall = (p: V3, q: V3): V3 => { const m = mix(p, q, u); return [m[0], m[1], p[2] + (q[2] - p[2]) * u * u]; };
    if (t >= 3) {
      crook(o, fall([2.25, 0.2, 0.1], LAID.crook[0]), fall([2.45, 0.66, 6.95], LAID.crook[1]), norm(mix([1, 0.35, 0], [0.2, 1, 0], u)));
      const b = fall(add([-2.2, 1.1, 4.6], norm([-0.3, 0.24, 0.92]), 1.9), LAID.flail[1]);
      flail(o, fall(add([-2.2, 1.1, 4.6], norm([-0.3, 0.24, 0.92]), -1.4), LAID.flail[0]), b, LAID.ends.map((e, i) => fall(add(b, [(i - 1) * 0.35, 0.15, -2.2]), e)), LAID.ends.map((e, i) => mix(add(b, [(i - 1) * 0.45, 0.25, -0.5]), e, 0.45)));
    }
  } else if (t < 14) laidTools(o);
  if (t >= 20 && t < 38) {
    // (his fingers in it: it gives, a little)
    const u = step(24, 37, t), from = (s: number, th: number): V3 => { const p = B.trunk(s, th); return add(p, norm(sub(p, B.heart)), 0.16); };
    for (const [s, th, k] of [[0.78, -0.5, -1], [0.66, -0.35, -1], [0.78, 0.5, 1], [0.66, 0.35, 1]] as const) pulled(o, from(s, th * 1.8), B.chest.z, 0.42, add(k > 0 ? l : r, B.chest.y, 0.12 + 0.3 * u), B.chest.z, 0.26, 1104 + k + Math.round(s * 10));
    if (u > 0.3) for (let i = 0; i < 26; i++) { const h = (k: number): number => rnd(i, k, 1290); o.dots.push({ p: add(add(B.heart, B.chest.y, 1.1), [(h(0) - 0.5) * 1.6, 0.4 * h(1), (h(2) - 0.7) * 2.4 * u]), r: 2, c: h(3) < 0.5 ? FIRE[4] : SKIN[4] }); }
  }
  if (t >= 39 && t < 92) {
    const from = (s: number, th: number): V3 => { const p = B.trunk(s, th); return add(p, norm(sub(p, B.heart)), 0.1); }, across = (a: V3, b: V3): V3 => norm(cross(sub(b, a), EYE0));
    // (hangs from his fists, long, whipped out by the pull and then swinging down)
    const w = step(44, 60, t), sw = Math.sin((t - 44) * 0.22) * 0.5 * (1 - 0.6 * w), held = t < 80;
    if (held) {
      ([[0.95, -0.55, 0.62, 0.42], [0.8, -1.35, 0.66, 0.2], [0.62, -1.9, 0.56, 0.02]] as const).forEach(([s, th, wd, f], i) => {
        const a = add(from(s, th), EYE0, f), e = add(r, [-0.05 + 0.04 * i, 0.12 - 0.08 * i, 0.12 - 0.2 * i]), sd = across(a, e);
        pulled(o, a, sd, wd, e, sd, 0.32, 1100 + i, [add(e, [-0.7 + 0.35 * w, 0.2, 0.5 - 0.55 * i - 0.6 * w]), add(e, [-1.4 + 0.9 * w + sw, 0.3, 0.2 - 0.6 * i - 1.5 * w]), add(e, [-1.7 + 1.1 * w + 1.4 * sw, 0.15, -0.7 - 0.45 * i - 1.9 * w])]);
      });
      ([[0.5, 0.75, 0.62, 0.5], [0.33, 0.55, 0.6, 0.45], [0.72, 1.7, 0.6, 0.1]] as const).forEach(([s, th, wd, f], i) => {
        const a = add(from(s, th), EYE0, f), e = add(l, [0.05 * i, 0.12 - 0.08 * i, 0.16 - 0.2 * i]), sd = across(a, e);
        pulled(o, a, sd, wd, e, sd, 0.32, 1120 + i, [add(e, [0.7 - 0.2 * w, 0.3, 0.45 - 0.4 * i - 0.5 * w]), add(e, [1.4 - 0.7 * w + sw, 0.3, 0.2 - 0.45 * i - 1.0 * w]), add(e, [1.7 - 1.0 * w + 1.3 * sw, 0.1, -0.7 - 0.35 * i - 1.2 * w])]);
      });
    }
    // (what is torn loose, flying)
    const u = (t - 39) / 40;
    for (let i = 0; i < 80; i++) {
      const h = (k: number): number => rnd(i, k, 1200), d = norm([h(0) * 2 - 1, (h(1) * 2 - 1) * 0.7 + 0.3, h(2) * 2 - 0.6]), q = add(add(B.heart, d, 0.8 + 5.2 * (1 - (1 - Math.min(1, u * 1.3)) ** 2) * (0.35 + 0.65 * h(3))), UP, -7 * u * u);
      if (q[2] < 0.1) continue;
      if (h(4) < 0.38) { const x = norm([h(5) - 0.5 + 0.4 * Math.sin(t * 0.3 + i), h(6) - 0.5, h(7) - 0.5]), e = add(q, x, 0.2 + 0.4 * h(8)); ribbon(o, [q, add(mix(q, e, 0.5), UP, 0.12 * h(9)), e], norm([h(6) - 0.5, h(5) - 0.5, 0.4]), 0.14 + 0.12 * h(10), 1200 + i); } else o.dots.push({ p: q, r: h(5) < 0.25 ? 3 : 2, c: h(6) < 0.3 ? GOLD[4] : h(6) < 0.65 ? SKIN[4] : LINEN[4] });
    }
  }
  // (the headpiece: up and off with the first pull, over once, down on its back)
  if (t >= 38 && t < MASK_DOWN) {
    const u = (t - 38) / (MASK_DOWN - 38), p: V3 = [0.3 + 4.6 * u ** 0.55, 0.6 + 2.4 * u, 8.6 + 4.6 * u - 12.7 * u * u], M0 = turned({ o: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], z: UP }, p, -0.2 - 1.05 * u * u - (u > 0.5 ? 0 : 0), 0.7 * Math.sin(u * 3.1), -0.45 * Math.sin(u * 3.1)), k = 0.88;
    headpiece(o, { o: M0.o, x: mul(M0.x, k), y: mul(M0.y, k), z: mul(M0.z, k) }, true, null);
  }
  if (t >= 43 && t < 80) { const m = at(B.head, 0, 0.5, -0.55), d = norm([0.15, 1, -0.15]); spew(o, add(m, [0, 0.3, -0.35]), d, 30, (t - 43) / 11, 3.6, 2300); spew(o, add(B.heart, B.chest.y, 0.8), norm([0, 1, 0.1]), 36, (t - 43) / 10, 3.2, 2400); }
  return { glows: t < 38 ? (t > 28 ? [{ p: add(B.heart, B.chest.y, 1.0), r: 0.5, k: 0.6 * step(28, 37, t) }] : []) : [{ p: add(B.heart, B.chest.y, 0.75), r: 1.25, k: 1.35 * glow }, { p: at(B.head, 0, 0.7, -0.5), r: 0.35, k: 0.8 }] };
}
export const MASK_DOWN = 72;
/** Where his tools lie from then on, in the ground of the tearing's own side. */
export const LAID = { crook: [[2.6, -1.9, 0.14], [6.4, 2.7, 0.14]] as V3[], flail: [[-2.9, 0.2, 0.14], [-5.3, 1.9, 0.14]] as V3[], ends: [[-7.2, 1.7, 0.24], [-6.7, 3.2, 0.24], [-5.5, 3.9, 0.24]] as V3[] };
export function laidTools(o: Solid): void {
  crook(o, LAID.crook[0], LAID.crook[1], [0.2, 1, 0]);
  flail(o, LAID.flail[0], LAID.flail[1], LAID.ends, LAID.ends.map((e) => add(mix(LAID.flail[1], e, 0.5), [0.1, 0.2, 0])));
}
/** His crook as he holds it at rest, by itself. */
export function standingCrook(o: Solid): void { const g = gripOf(STAND, 'L'), x = norm(sub(STAND.ce, g)), u = len(sub(STAND.ce, g)); crook(o, add(g, x, -(6.9 - u)), STAND.ce, STAND.cw); }
function ending(o: Solid, B: Built, t: number): Partial<Look> {
  // (`f`: how far the sun has eaten him; the head goes last)
  const f = clamp((t - 34) / 140), H = mul(B.head.o, SIZE);
  if (t > 30) for (let i = 0; i < 700; i++) {
    const h = (k: number): number => rnd(i, k, 1500), life = (h(0) + (t - 30) / 34) % 1, src = h(7) < 0.4 ? mix(add(B.hands.R.o, [0, 0, 0.8]), B.hands.R.o, h(1)) : h(7) < 0.75 ? mix(B.hands.R.o, at(B.chest, -1.2, 0, 0.8), h(1)) : at(B.chest, (h(1) - 0.5) * 2.6, 0, 1.0 - 3.6 * f * h(8));
    if (h(9) > 0.25 + 1.4 * f || h(9) > 2.2 * (1 - f) + 0.15) continue;
    o.dots.push({ p: add(src, [4.8 * life, -0.2 - 1.5 * life + 0.7 * (h(2) - 0.5), 0.2 + 0.9 * life + 0.5 * Math.sin(life * 5 + h(3)) - 0.9 * life * life + 0.8 * (h(4) - 0.5)]), r: h(5) < 0.12 ? 3 : h(5) < 0.55 ? 2 : 1, c: h(6) < 0.35 ? BONE[4] : h(6) < 0.7 ? LINEN[4] : BONE[3] });
  }
  return {
    glows: [{ p: add(B.heart, B.chest.y, 0.7), r: 0.7 * (1 - f), k: 0.75 * (1 - f) }],
    dust: t < 26 ? undefined : (P0) => {
      const g = f * 1.36 - 0.16, d = (P0[2] / SIZE - 4.6) * 0.42 - (P0[0] / SIZE + 1.15) * 0.62, near = Math.max(0, 1 - len(sub(P0, H)) / 0.95);
      return 0.62 - d * 0.62 + 0.75 * (vn(P0[0] * 3.1, P0[2] * 3.1 + P0[1] * 2, 91) - 0.5) + 0.4 * (vn(P0[0] * 9, P0[2] * 9 + P0[1] * 7, 92) - 0.5) + 0.9 - 3.6 * g + near * 1.9 * (1 - step(0.78, 0.98, f));
    },
  };
}
export const END_YAW = -0.5, TEAR_YAW = -0.22;

// --- BETWEEN THE KEYS ---
function sample(c: Clip, t: number): Key {
  if (c.fn) return c.fn(t);
  const ks = c.keys!, full: Key[] = [];
  let K = { ...STAND } as Key;
  for (const k of ks) (K = { ...K, ...k.p }), full.push(K);
  const pick = (q: number): Key => { if (q <= ks[0].t) return full[0]; for (let i = 1; i < ks.length; i++) if (q <= ks[i].t) return blend(full[i - 1], full[i], ease[ks[i].e ?? 'io']((q - ks[i - 1].t) / (ks[i].t - ks[i - 1].t))); return full[full.length - 1]; };
  const lag = c.lag ?? 0, now = pick(t), soon = pick(t + lag), late = pick(t + lag * 0.4);
  // (what is there or not there changes on its key, never between)
  let last = 0;
  ks.forEach((k, i) => { if (t >= k.t) last = i; });
  const F = full[last];
  return { ...now, hip: soon.hip, pelvis: soon.pelvis, chest: late.chest, wound: F.wound, masked: F.masked, legs: F.legs, crook: F.crook, flail: F.flail, box: F.box, kilt: F.kilt };
}
export const TILES = { walk: 2 * 1.12 / 0.6, prowl: 4 * 1.45 } as const;

// --- THE CHAINS ---
type Rope = { p: V3[]; q: V3[] };
const LINKS = 5, LONG = 2.45;
const ownSolid = new Solid();
function staff(K: Key): { a: V3; b: V3; side: V3 } { ownSolid.tris.length = 0; const g = gripOf(K, 'R'), x = norm(K.R.side); return { a: add(g, x, -1.4), b: add(g, x, 1.9), side: norm(cross(x, Math.abs(x[2]) > 0.9 ? [0, 1, 0] : UP)) }; }
/** Where the middle of his shut fist is, near enough without building him: his hand's place and its way. */
function gripOf(K: Key, s: 'L' | 'R'): V3 { const H = K[s], x = norm(H.side), z = norm(add(norm(H.d ?? [0, 1, 0]), x, -(norm(H.d ?? [0, 1, 0])[0] * x[0] + norm(H.d ?? [0, 1, 0])[1] * x[1] + norm(H.d ?? [0, 1, 0])[2] * x[2]))), y = cross(z, x); return add(add(H.p, z, 0.5), y, 0.13); }
/** Every frame's ropes of a clip, swung by their weights. */
function swing(c: Clip): V3[][][] {
  const N = c.len, out: V3[][][] = [], pre = c.loop ? N * 3 : 40, sub1 = 8, dt = 1 / 30 / sub1;
  const S0 = staff(sample(c, 0));
  const R: Rope[] = [-1, 0, 1].map((i) => { const p = Array.from({ length: LINKS + 1 }, (_, j) => add(add(S0.b, S0.side, i * 0.09 * j), UP, (-LONG * j) / LINKS)); return { p, q: p.map((v) => v) }; });
  const from: V3[] = [];
  for (let f = -pre; f < N; f++) {
    const t = c.loop ? ((f % N) + N) % N : Math.max(0, f);
    if (f >= 0) out.push(R.map((r) => r.p.map((v) => v)));
    // (at the top of the blow they hang behind him, all but still)
    const calm = c.pin && f > c.pin.a - 13 && f < c.pin.a ? 0.955 : 0.996;
    for (let u = 0; u < sub1; u++) {
      const st = staff(sample(c, c.loop ? (t + u / sub1) % N : Math.min(N, t + (f < 0 ? 0 : u / sub1)))), pin = c.pin && f >= c.pin.a && f < c.pin.c ? c.pin : null;
      R.forEach((r, n) => {
        for (let j = 1; j <= LINKS; j++) {
          const v = mul(sub(r.p[j], r.q[j]), calm), w = add(add(r.p[j], v), UP, -26 * dt * dt);
          r.q[j] = r.p[j];
          // (the three keep off one another, and off him)
          let q = add(w, st.side, (n - 1) * 0.00004 * j);
          const body = sub(q, [0, 0, q[2]]), l = Math.hypot(body[0], body[1]);
          if (l < 1.45 && q[2] < 7 && q[2] > 2.4 && c.name !== 'flail') q = [q[0] * (1.45 / (l || 1)), q[1] * (1.45 / (l || 1)), q[2]];
          r.p[j] = [q[0], q[1], Math.max(0.42, q[2])];
        }
        if (pin) {
          // (over his head and down: from where it hangs behind him, over the top, to where it falls)
          const k = clamp((f + u / sub1 - pin.a) / (pin.b - pin.a - 0.13)), w = k ** 1.35, A = (from[n] ??= r.p[LINKS]), M: V3 = [mix(A, pin.pts[n], 0.5)[0], 3.2, 14.5];
          r.p[LINKS] = f >= pin.b ? pin.pts[n] : add(add(mul(A, (1 - w) ** 2), M, 2 * w * (1 - w)), pin.pts[n], w * w);
          if (f >= pin.b) r.q[LINKS] = pin.pts[n];
        }
        for (let it = 0; it < 10; it++) {
          r.p[0] = st.b;
          for (let j = 0; j < LINKS; j++) {
            const d = sub(r.p[j + 1], r.p[j]), l = len(d), e = (l - LONG / LINKS) / (l || 1);
            if (l < LONG / LINKS * 0.6 || l > LONG / LINKS) { const heavy = j + 1 === LINKS ? 0.12 : 0.5, a = j === 0 ? 0 : 1 - heavy, b = j === 0 ? 1 : heavy; const pinned = pin && j + 1 === LINKS; r.p[j] = add(r.p[j], d, e * (pinned ? (j ? 1 : 0) : a)); r.p[j + 1] = add(r.p[j + 1], d, -e * (pinned ? 0 : b)); }
          }
        }
        r.p[0] = st.b;
      });
    }
  }
  return out;
}
const swung = new Map<string, V3[][][]>();

export type Shot = { o: Solid; L: Look; pts: Record<string, V3> };
/** Frame `t` of a clip, on the side `yaw`: built, his size, turned. `pts`: places on him (tiles, from where he stands). */
export function shot(c: Clip, t: number, yaw: number, bare = false): Shot {
  const K = sample(c, t), o = new Solid(), now = chestOf(K);
  // (his headcloth's tail: its middle where his back was 2 and a half frames ago, its end where it was 5 ago, each a little beyond)
  const ago = (n: number, k: number): Frame => { const F = chestOf(sample(c, c.loop ? (t - n + c.len) % c.len : Math.max(0, t - n))), m = (a: V3, b: V3): V3 => add(a, sub(b, a), k); return { o: m(now.o, F.o), x: now.x, y: m(now.y, F.y), z: m(now.z, F.z) }; };
  const B = king(o, K, [ago(2.5, 1.2), ago(5, 1.45)]);
  const pts: Record<string, V3> = { chest: add(B.chest.o, B.chest.z, 0.2), head: B.head.o, heart: B.heart };
  if (K.flail) {
    if (!swung.has(c.name)) swung.set(c.name, swing(c));
    const s = staff(K), g = at(B.hands.R, 0, 0.13, 0.5), x = norm(K.R.side), b = add(g, x, 1.9), W = swung.get(c.name)![Math.min(c.len - 1, Math.floor(t))].map((r) => r.map((v, i) => (i === 0 ? b : i < LINKS ? add(v, sub(b, s.b), 1 - i / LINKS) : v)));
    flail(o, add(g, x, -1.4), b, W.map((r) => r[LINKS]), W.map((r) => r[2]), W);
    pts.weapon = W[1][LINKS];
  }
  pts.hands = mix(at(B.hands.L, 0, 0, 0.7), at(B.hands.R, 0, 0, 0.7), 0.5);
  if (K.crook) {
    const g = at(B.hands.L, 0, 0.13, 0.5), x = norm(sub(K.ce, g)), u = len(sub(K.ce, g));
    crook(o, add(g, x, -Math.max(0.6, 6.9 - u)), K.ce, K.cw);
    pts.hook = add(K.ce, K.cw, 1.0);
  }
  if (K.box > 0) { const H = B.hands.L, y = norm(add(H.z, [0, 0, 0])); whole(o, { o: add(at(H, 0, 0.42, 0.62), H.x, -0.2), x: mul(cross(y, H.x), 1 / SIZE), y: mul(y, 1 / SIZE), z: mul(H.x, 1 / SIZE) }, 1); }
  let L: Look = { glows: K.wound ? (K.masked ? [{ p: at(B.head, 0.28, 0.75, 0.05), r: 0.3, k: 0.45 }] : []) : [{ p: add(B.heart, B.chest.y, 0.75), r: 1.2, k: 1.25 * (K.open ?? 0) }, { p: at(B.head, 0, 0.7, -0.45), r: 0.35, k: 0.8 }] };
  if (c.extra && !bare) L = { ...L, ...c.extra(o, B, t, K) };
  if (K.air) o.move(0, (p) => add(p, UP, K.air), (n) => n);
  o.size(SIZE);
  const dust = L.dust, co = Math.cos(yaw), si = Math.sin(yaw), g = (p: V3): V3 => [p[0] * co + p[1] * si, -p[0] * si + p[1] * co, p[2]];
  o.yaw(yaw);
  L.glows = L.glows?.map((q) => ({ p: g(add(mul(q.p, SIZE), UP, K.air * SIZE)), r: q.r * SIZE, k: q.k }));
  // (the dust reads him in his own ground, so it stays on him)
  if (dust) L.dust = (P, x, y) => dust([P[0] * co - P[1] * si, P[0] * si + P[1] * co, P[2]], x, y);
  for (const k of Object.keys(pts)) pts[k] = g(add(mul(pts[k], SIZE), UP, K.air * SIZE));
  return { o, L, pts };
}
export const yawOf = (side: number): number => (side === 100 ? TEAR_YAW : side === 101 ? END_YAW : (side * Math.PI) / 4);
void dir;
void (0 as unknown as Frame);
