// THE SALT CRABS (small, armoured): knee high, broad as a shield, the shell a grown heap of salt blocks. Shut, one is a heap of the plain
// like any other. Open: eight black-red legs, two pink eyes on stalks, and one claw as big as the rest of it, a block of salt on its
// back, that it hammers the floor with. Struck, the salt breaks off it, and what was inside is red and naked and runs.
import type { Ramp } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Drawn } from '../dev/sculpt';
import { Fig, STILL, bend, dot3, hash, lerp3, reach, seg, shadeOf } from './desert_kit';
import type { Canvas } from './desert_kit';
import { ROSE, SALT, cube, cubePaint } from './saltfolk_kit';

export const CR_CANVAS: Canvas = { w: 260, h: 220, ax: 130, ay: 150 };
const LIMB: Ramp = ['#16060f', '#3c0e1c', '#7a1c2a', '#b83a36', '#ee8258'];
const RAW: Ramp = ['#3a0a1c', '#8a1a2c', '#d23a3c', '#f8745a', '#ffc09c'];

export interface CrPose {
  /** Its shell over the floor; reared up (degrees), leant to its left, turned. */
  up: number;
  rear: number;
  roll: number;
  twist: number;
  /** Its great claw's wrist, the way it points, how far it is open; its small one's wrist. */
  claw: V3;
  way: V3;
  open: number;
  small: V3;
  /** Where its legs are in their run (turns). */
  run: number;
  stretch: number;
  /** Shut up in its shell; the shell off. */
  shut: boolean;
  naked: boolean;
}
export const CR_STAND: CrPose = { up: 7, rear: 0, roll: 0, twist: 0, claw: [13, -25, 9], way: [0.95, 0.3, 0.12], open: 0.5, small: [19, 13, 8], run: 0.1, stretch: 1, shut: false, naked: false };
export const CR_SHUT: CrPose = { ...CR_STAND, up: 0, shut: true };
/** THE HAMMER AT ITS TOP: up on its hind legs, its belly bare, the great claw over it as high as it goes. */
export const CR_TOP: CrPose = { ...CR_STAND, up: 13, rear: -36, roll: 12, twist: -14, claw: [-3, -20, 45], way: [0.1, 0.35, 1], open: 0.75, small: [18, 15, 28], stretch: 1.15 };
/** THE HAMMER DOWN: all of it thrown after the claw. */
export const CR_DOWN: CrPose = { ...CR_STAND, up: 16, rear: 30, roll: -10, twist: 22, claw: [37, -7, 10], way: [0.95, 0.15, -0.3], open: 0.05, small: [2, 26, 27], stretch: 1.2 };
export const CR_NAKED: CrPose = { ...CR_STAND, up: 9, roll: -7, naked: true, run: 0.35, stretch: 1.25, claw: [6, -27, 21], way: [0.7, 0.1, 0.75], small: [17, 16, 17] };

export function saltCrab(yaw: number, pose: Partial<CrPose> = {}, C: Canvas = CR_CANVAS, seed = 1): Drawn {
  const Q = { ...CR_STAND, ...pose };
  const g = new Fig(yaw);
  const B = seg([-6, 0, 0], -Q.rear * -1, Q.roll, Q.twist, [0, 0, Q.up], STILL);
  const salt = g.sc.mat({ ramp: SALT, crease: 0.5, paint: cubePaint(SALT) });
  const rose = g.sc.mat({ ramp: ROSE, crease: 0.5, paint: cubePaint(ROSE) });
  const meat: Ramp = Q.naked ? RAW : LIMB;
  const limb = g.sc.mat({ ramp: meat, crease: 0.5, paint: (h) => (h.nl > 0.86 && hash(h.x, h.y, 3) < 0.5 ? shadeOf(meat, 4) : null) });
  const belly = g.sc.mat({ ramp: meat, crease: 0.4, paint: (h) => {
    const q = B.back(g.own(h));
    return Math.abs(((q[0] + 40) % 4.4) - 2.2) < 0.45 ? shadeOf(meat, h.tone - 1) : null;
  } });
  const horn = g.sc.mat({ ramp: ['#0a0410', '#180a1c', '#30182c', '#5c3444', '#a87878'] });
  const eye = g.sc.mat({ ramp: FLAME, paint: (h) => shadeOf(FLAME, h.tone >= 2 ? 4 : 2) });
  // ITS SHELL: blocks grown through one another into a low broad heap, the biggest in the middle, its skirt nearly to the floor
  if (!Q.naked) {
    const H = 15;
    for (let i = 0; i < H; i++) {
      const a = i * 2.399 + seed;
      const k = Math.sqrt((i + 0.4) / H);
      const p: V3 = [Math.cos(a) * k * 12 - 2, Math.sin(a) * k * 22, 4 + 9.5 * (1 - k * k) + (hash(i, 1, seed) - 0.5) * 4];
      cube(g, hash(i, 2, seed) < 0.16 ? rose : salt, 's' + i, B.to(p), 8.2 - 2.6 * k + 1.8 * hash(i, 3, seed), i + seed * 50, B.way, 1);
    }
    // (two that stand up out of it, never dead in the middle)
    cube(g, salt, 'up1', B.to([-4, 9, 17]), 5.2, 71 + seed, B.way, 1.7);
    cube(g, rose, 'up2', B.to([-2, -8, 16]), 4, 83 + seed, B.way, 1.6);
  }
  if (Q.shut) {
    // (what gives it away, to one who looks: a slit of dark, and in it a glint)
    for (const s of [1, -1]) g.ellOn(eye, 'eye' + s, [12.8, s * 2.6, 4.4], [1.2, 0, 0], [0, 1.1, 0], [0, 0, 0.7], 0);
    return draw(g.sc, 'front', C.ax, C.ay, C, undefined, null);
  }
  // WHAT IS INSIDE
  g.ell(belly, 'belly', [0, 0, 3.5], Q.naked ? [10.5, 14, 6] : [12, 17, 5], 1, undefined, B);
  g.ell(belly, 'belly', [8, 0, 3.6], [6, 9, 4], 1.5, undefined, B);
  for (const s of [1, -1]) {
    const r = B.to([11.5, s * 3.4, 6]);
    const e = B.to([18, s * 5, 14.5]);
    g.cone(limb, 'stalk' + s, r, e, 1.1, 0.8, 0.2);
    g.ellOn(eye, 'eye' + s, e, [1.7, 0, 0], [0, 1.7, 0], [0, 0, 1.9], 0);
    // (its mouth: two plates that work)
    g.cone(horn, 'jaw' + s, B.to([13, s * 2.6, 2.5]), B.to([15.5, s * 0.7, 0.2]), 1.5, 0.5, 0.3);
  }
  // EIGHT LEGS, four and four, bent high at the knee, their points on the floor
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) {
    const root = B.to([6 - i * 5, s * (12 - Math.abs(i - 1.5)), 2.5]);
    const ph = (Q.run + i * 0.5 + (s > 0 ? 0.25 : 0)) * Math.PI * 2;
    const lift = Math.max(0, Math.sin(ph)) * 5;
    const foot: V3 = [9 - i * 8, s * (30 + (i === 1 || i === 2 ? 4 : 0)) * Q.stretch + Math.cos(ph) * 4, lift];
    const tip = reach(root, foot, 33);
    const knee = bend(root, tip, 15, 19, [0.1 * (1.5 - i), s * 0.9, 1]);
    g.cone(limb, 'leg' + s + i, root, knee, 3.2, 2.9, 0.4);
    g.cone(limb, 'leg' + s + i, knee, lerp3(knee, tip, 0.45), 2.9, 2.1, 0.3);
    g.cone(horn, 'toe' + s + i, lerp3(knee, tip, 0.45), tip, 1.9, 0.4, 0.2);
  }
  // THE GREAT CLAW: its arm, and a pincer like an anvil with the salt grown thick on its back
  const claw = (root: V3, wrist: V3, way: V3, k: number, open: number, crust: boolean, p: string): void => {
    const el = bend(root, wrist, 17 * (k > 0.7 ? 1 : 0.8), 17 * (k > 0.7 ? 1 : 0.8), [0.2, p === 'R' ? -1 : 1, 0.5]);
    g.cone(limb, 'arm' + p, root, el, 2.6 * (0.6 + 0.4 * k), 3.2 * (0.6 + 0.4 * k), 0.5);
    g.cone(limb, 'fore' + p, el, wrist, 3.0 * (0.6 + 0.4 * k), 3.8 * (0.6 + 0.4 * k), 0.5);
    const w = norm(way);
    const out = norm(sub([0, 0, 1], mul(w, w[2])), [-1, 0, 0]);
    const sd = cross(w, out);
    const at = (n: number, u: number, l = 0): V3 => add(wrist, add(mul(w, n * k), add(mul(out, u * k), mul(sd, l * k))));
    g.ellOn(limb, 'palm' + p, at(8, 0), mul(w, 9.5 * k), mul(out, 8.2 * k), mul(sd, 5.6 * k), 1);
    // (two fingers: the upper one hinged, both hooked in at their ends, saw-toothed)
    const a = 0.12 + open * 0.75;
    const F = (n: number, u: number, s: number): V3 => at(14 + n * Math.cos(a * s), s * 3 + n * Math.sin(a) * s + u * s);
    for (const s of [1, -1]) {
      g.rod(limb, 'fin' + p + s, [F(-3, 1, s), F(7, 2.6, s), F(14, 1, s)], [4.6 * k, 3.6 * k, 2.2 * k], 0.8);
      g.cone(horn, 'nail' + p + s, F(13, 1, s), F(20, -3.4, s), 2.1 * k, 0.3, 0.3);
      for (const n of [4, 8.5]) g.cone(horn, 'saw' + p + s, F(n, -0.6, s), F(n + 0.6, -3.6, s), 1.3 * k, 0.3, 0);
    }
    if (crust) for (let i = 0; i < 9; i++) {
      const n = -1 + i * 2;
      cube(g, i % 4 === 2 ? rose : salt, 'k' + i, at(n, 6.4 + 2 * Math.sin(i * 1.9), (hash(i, 1, 9) - 0.5) * 6), 4.0 + 1.3 * hash(i, 4, 9), 200 + i, (v) => v);
    }
  };
  claw(B.to([9, -10, 4]), Q.claw, Q.way, 1.35, Q.open, !Q.naked, 'R');
  claw(B.to([9, 10, 4]), Q.small, [0.85, -0.5, dot3(Q.way, [0, 0, 1]) * 0.6 + 0.1], 0.48, 0.5, false, 'L');
  return draw(g.sc, 'front', C.ax, C.ay, C, undefined, ENEMY_RIM);
}
