// THE SALT CRABS (small, armoured): knee high, broad as a shield, the shell a grown heap of salt blocks. Shut, one is a heap of the plain
// like any other. Open: eight black-red legs, two pink eyes on stalks, and one claw as big as the rest of it, a block of salt on its
// back, that it hammers the floor with. Struck, the salt breaks off it, and what was inside is red and naked and runs.
import type { Ramp } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Drawn } from '../dev/sculpt';
import { Fig, STILL, TAU, bend, clamp01, dot3, easeIn, easeOut, hash, keyed, lerp, lerp3, linear, reach, seg, shadeOf, stride } from './desert_kit';
import type { Canvas, Clip } from './desert_kit';
import { ROSE, SALT, cube, cubePaint } from './saltfolk_kit';

export const CR_CANVAS: Canvas = { w: 360, h: 280, ax: 180, ay: 190 };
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
  go: number;
  stretch: number;
  /** Shut up in its shell; the shell off. */
  shut: number;
  naked: boolean;
  /** Its shell bursting: seconds since (below 0: whole). */
  burst: number;
  /** Dead: its legs drawn in, on its back (0 to 1). */
  curl: number;
}
export const CR_STAND: CrPose = { up: 7, rear: 0, roll: 0, twist: 0, claw: [13, -25, 9], way: [0.95, 0.3, 0.12], open: 0.5, small: [19, 13, 8], run: 0, go: 0, stretch: 1, shut: 0, naked: false, burst: -1, curl: 0 };
export const CR_SHUT: CrPose = { ...CR_STAND, up: 0, shut: 1 };
/** THE HAMMER AT ITS TOP: up on its hind legs, its belly bare, the great claw over it as high as it goes. */
export const CR_TOP: CrPose = { ...CR_STAND, up: 13, rear: -36, roll: 12, twist: -14, claw: [-3, -20, 45], way: [0.1, 0.35, 1], open: 0.75, small: [18, 15, 28], stretch: 1.15 };
/** THE HAMMER DOWN: all of it thrown after the claw. */
export const CR_DOWN: CrPose = { ...CR_STAND, up: 16, rear: 30, roll: -10, twist: 22, claw: [37, -7, 10], way: [0.95, 0.15, -0.3], open: 0.05, small: [2, 26, 27], stretch: 1.2 };
export const CR_NAKED: CrPose = { ...CR_STAND, up: 9, roll: -7, naked: true, stretch: 1.25, claw: [6, -27, 21], way: [0.7, 0.1, 0.75], small: [17, 16, 17] };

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
  const eye = g.sc.mat({ ramp: FLAME, paint: (h) => Q.curl > 0.9 ? '#2a1020' : shadeOf(FLAME, h.tone >= 2 ? 4 : 2) });
  // ITS SHELL: blocks grown through one another into a low broad heap, the biggest in the middle, its skirt nearly to the floor
  const fly = (i: number, p: V3): V3 => {
    if (Q.burst < 0) return p;
    // (each block its own way: out from the middle, up, down again, and there it lies)
    const t = Q.burst;
    const out = norm([p[0] + 2 + (hash(i, 7, 3) - 0.5) * 8, p[1] + (hash(i, 8, 3) - 0.5) * 8, 0], [1, 0, 0]);
    const v = 46 + 70 * hash(i, 9, 3);
    const up = 95 + 120 * hash(i, 10, 3);
    const land = (up + Math.sqrt(up * up + 4 * 330 * p[2])) / 660;
    const q = Math.min(t, land);
    return add(p, [out[0] * v * q, out[1] * v * q, Math.max(2.5 - p[2], up * q - 330 * q * q)]);
  };
  const small = Q.burst < 0 ? 1 : Math.max(0.45, 1 - Q.burst * 1.4);
  if (!Q.naked || Q.burst >= 0) {
    const H = 15;
    for (let i = 0; i < H; i++) {
      const a = i * 2.399 + seed;
      const k = Math.sqrt((i + 0.4) / H);
      const p: V3 = [Math.cos(a) * k * 12 - 2, Math.sin(a) * k * 22, 4 + 9.5 * (1 - k * k) + (hash(i, 1, seed) - 0.5) * 4];
      cube(g, hash(i, 2, seed) < 0.16 ? rose : salt, 's' + i, fly(i, B.to(p)), (8.2 - 2.6 * k + 1.8 * hash(i, 3, seed)) * small, i + seed * 50 + (Q.burst > 0 ? Math.floor(Q.burst * 15) * 7 : 0), B.way, 1);
    }
    // (two that stand up out of it, never dead in the middle)
    cube(g, salt, 'up1', fly(20, B.to([-4, 9, 17])), 5.2 * small, 71 + seed, B.way, 1.7);
    cube(g, rose, 'up2', fly(21, B.to([-2, -8, 16])), 4 * small, 83 + seed, B.way, 1.6);
  }
  if (Q.shut >= 1) {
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
  const tuck = Math.max(Q.shut, Q.curl);
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) {
    const root = B.to([6 - i * 5, s * (12 - Math.abs(i - 1.5)), 2.5]);
    // (sideways: each foot down is carried back under it at just the pace it goes, two sets of four by turns)
    const [off, high] = Q.go ? stride(Q.run + (i % 2) * 0.5 + (s > 0 ? 0.08 : 0.58) + i * 0.04, 0.55, Q.go, 8) : [0, 0];
    const out: V3 = [9 - i * 8, s * (30 + (i === 1 || i === 2 ? 4 : 0)) * Q.stretch + off, high];
    const foot = Q.curl > 0 ? lerp3(out, B.to([5 - i * 4, s * 4, -9]), Q.curl) : lerp3(out, [6 - i * 5, s * 12, 0], tuck);
    const tip = reach(root, foot, 33);
    const knee = bend(root, tip, 15, 19, Q.curl > 0.3 ? B.way([0, s, -0.6]) : [0.1 * (1.5 - i), s * 0.9, 1]);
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
      cube(g, i % 4 === 2 ? rose : salt, 'k' + i, fly(30 + i, at(n, 6.4 + 2 * Math.sin(i * 1.9), (hash(i, 1, 9) - 0.5) * 6)), (4.0 + 1.3 * hash(i, 4, 9)) * small, 200 + i, (v) => v);
    }
  };
  claw(B.to([9, -10, 4]), Q.claw, Q.way, 1.35, Q.open, !Q.naked || Q.burst >= 0, 'R');
  claw(B.to([9, 10, 4]), Q.small, [0.85, -0.5, dot3(Q.way, [0, 0, 1]) * 0.6 + 0.1], 0.48, 0.5, false, 'L');
  return draw(g.sc, 'front', C.ax, C.ay, C, undefined, Q.curl > 0.9 ? null : ENEMY_RIM);
}

export const crClaw = (Q: CrPose): V3 => add(Q.claw, mul(norm(Q.way), 1.35 * 12));
export const crChest = (Q: CrPose): V3 => seg([-6, 0, 0], Q.rear, Q.roll, Q.twist, [0, 0, Q.up], STILL).to([2, 0, 9]);

// ------------------------------------------------------------------------------------------------ ITS MOVES
const STAND: Clip<CrPose> = {
  frames: 30, loop: true,
  pose: (f) => { const a = (f / 30) * TAU; return { ...CR_STAND, up: 7 + Math.sin(a) * 1.2, claw: add(CR_STAND.claw, [Math.sin(a) * 1.5, 0, 1 + Math.sin(a + 0.6) * 1.8]), open: 0.45 + 0.3 * Math.max(0, Math.sin(a * 2)), small: add(CR_STAND.small, [Math.sin(a * 2) * 2, 0, Math.cos(a * 2) * 1.6]) }; },
};
/** THE HEAP, AND UP OUT OF IT, 22 frames: it shivers, salt runs off; the legs are thrust out from under it; it is up, the claw flung high and shut. */
const HEAP: Clip<CrPose> = { frames: 1, loop: true, pose: () => CR_SHUT };
const RISE: Clip<CrPose> = {
  frames: 24,
  pose: (() => {
    const k = keyed<CrPose>({ ...CR_STAND, up: 0, shut: 0.95, claw: [9, -9, 7], small: [11, 8, 6] }, [[0, {}], [7, {}], [12, { shut: 0, up: 13, rear: -16, claw: [8, -24, 34], way: [0.5, 0.1, 0.9], small: [16, 15, 22], stretch: 1.1, open: 0.9 }, easeOut], [17, { rear: -10, open: 0.1 }], [24, { ...CR_STAND }]]);
    return (f) => (f < 7 ? { ...CR_SHUT, roll: (f % 2 ? 1 : -1) * Math.min(3, f * 0.6), up: f > 3 ? 1 : 0 } : k(f));
  })(),
};
/** SIDEWAYS, 8 frames a round, to its left as painted (to its right it is played backwards): CR_GO of its own lengths a round. */
export const CR_GO = 34;
const RUN: Clip<CrPose> = {
  frames: 8, loop: true, carry: (f) => [0, (f / 8) * CR_GO],
  pose: (f) => { const a = (f / 8) * TAU; return { ...CR_STAND, up: 8 + Math.abs(Math.sin(a)) * 2, roll: 5 + Math.sin(a) * 2, run: f / 8, go: CR_GO, claw: [17, -22, 17 + Math.sin(a) * 1.5], way: [0.75, 0.4, 0.5], open: 0.55 + 0.25 * Math.sin(a), small: [19, 13, 13] }; },
};
/** THE HAMMER, 46 frames: it gathers low and draws the claw round behind it; up on its hind legs, belly bare, the claw over and behind its
 *  back, straining there; all of it thrown over after the claw, into the salt at frame 24; it lies on it, and heaves it out. */
export const CR_HIT = 24;
const HAMMER: Clip<CrPose> = {
  frames: 46, hit: CR_HIT,
  pose: (() => {
    const k = keyed<CrPose>(CR_STAND, [
      [0, {}], [5, { up: 3, rear: 6, claw: [2, -30, 10], way: [0.2, -0.6, 0.5], small: [18, 12, 5] }],
      [14, { up: 14, rear: -40, roll: 10, twist: -20, claw: [-16, -20, 43], way: [-0.55, -0.1, 0.9], open: 0.5, small: [15, 17, 30], stretch: 1.14 }, easeOut],
      [21, { up: 15, rear: -46, claw: [-20, -19, 43], way: [-0.7, 0, 0.75], open: 0.35 }],
      [24, { up: 17, rear: 31, roll: -10, twist: 24, claw: [38, -7, 9], way: [0.95, 0.12, -0.3], open: 0.04, small: [0, 27, 30], stretch: 1.2 }, easeIn],
      [26, { up: 12, rear: 24 }], [33, { up: 9, rear: 14 }], [38, { claw: [28, -15, 15], way: [0.95, 0.2, 0.1], rear: 2 }], [46, { ...CR_STAND }],
    ]);
    // (the strike is two frames: held at its top till then)
    return (f) => { const q = f > 21 && f < 24 ? k(f === 22 ? 21 : 22.9) : k(f); return f > 12 && f < 22 ? { ...q, claw: add(q.claw, [0, (f % 2) - 0.5, 0]) } : q; };
  })(),
};
const REEL: Clip<CrPose> = { frames: 10, pose: keyed<CrPose>(CR_STAND, [[0, {}], [2, { rear: -14, up: 10, roll: -10, claw: [6, -27, 20], small: [10, 20, 18] }, easeOut], [10, { ...CR_STAND }]]) };
/** THE SHELL BREAKS, 22 frames: blown off it every way; what is left crouches, then is up and red and off. */
const BURST: Clip<CrPose> = {
  frames: 22,
  pose: (() => {
    const k = keyed<CrPose>({ ...CR_NAKED, up: 4, roll: 0 }, [[0, {}], [3, { up: 2, rear: 8, claw: [14, -20, 7], small: [16, 14, 6], stretch: 1.3 }, easeOut], [10, {}], [15, { up: 14, rear: -14, claw: [4, -26, 31], small: [14, 18, 27] }, easeOut], [22, { ...CR_NAKED }]]);
    return (f) => ({ ...k(f), burst: (f + 0.5) / 30 });
  })(),
};
export const CR_BARE_GO = 40;
const BARE: Clip<CrPose> = {
  frames: 6, loop: true, carry: (f) => [0, (f / 6) * CR_BARE_GO],
  pose: (f) => { const a = (f / 6) * TAU; return { ...CR_NAKED, up: 9 + Math.abs(Math.sin(a)) * 3, roll: 9, run: f / 6, go: CR_BARE_GO, claw: [6, -26, 24 + 2 * Math.sin(a)], small: [16, 17, 20] }; },
};
/** Its end, 24 frames: thrown up, over on its back, and its legs draw in. */
const DIE: Clip<CrPose> = {
  frames: 24,
  pose: (() => {
    const k = keyed<CrPose>(CR_NAKED, [[0, {}], [3, { up: 16, roll: 30, claw: [4, -26, 34] }, easeOut], [9, { up: 14, roll: 168, claw: [16, 6, 7], way: [0.8, 0.5, -0.1], small: [14, -14, 5], curl: 0.3 }, linear], [13, { up: 13, curl: 0.5 }], [24, { roll: 176, up: 12, curl: 1, open: 0 }]]);
    return k;
  })(),
};
export const CR_CLIPS = { stand: STAND, walk: RUN, attack: HAMMER, hurt: REEL, die: DIE };
export const CR_MORE = { heap: HEAP, rise: RISE, burst: BURST, bare: BARE };
void clamp01; void lerp;
