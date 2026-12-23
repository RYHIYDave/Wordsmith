// THE SANDSTONE GOLEM OF THE SLOT CANYON (its one big one): HE IS THE WALL. A slab of the canyon's side as wide as he is high, its ledge
// still lying over his shoulders, its folds still standing in his chest, its beds of red rock and cream running through him from one fist to
// the other at one height; stand him still and they meet. He was cut out thin: from the side he is half of what he is from the front. Two
// short thick legs; arms that reach the ground, the forearms buttresses. A slit under a jutting brow, and the enemy's pink in it.
// None of the game's golems would do: the quarry's is a heap of round boulders and the others are bone and iron; none could lie in a wall.
import { Px } from '../engine/px';
import type { Ramp } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Drawn, Hit } from '../dev/sculpt';
import { D, Fig, TAU, clamp01, dot3, easeIn, easeOut, hash, jointsOf, keyed, lerp, lerp3, len3, linear, mod, planted, seg, shadeOf, smooth, stride } from './desert_kit';
import type { Canvas, Clip, Frame, Joints, ManPose, Seg } from './desert_kit';

export const CG_CANVAS: Canvas = { w: 560, h: 440, ax: 280, ay: 310 };
const RED: Ramp = ['#381833', '#6b2838', '#a2413d', '#cc5c33', '#ee8b50'];
const CREAM: Ramp = ['#5c2a55', '#a4596c', '#df966b', '#f6c88e', '#ffecaf'];
const WINE: Ramp = ['#201128', '#472a4c', '#7a3452', '#a84e58', '#d07868'];
const DARK: Ramp = ['#0a0612', '#0f0a1c', '#1a102b', '#2a173a', '#3a2048'];
/** THE BEDS, from the floor up: how thick each is, and of what; they come round again. */
const BEDS: readonly (readonly [number, Ramp])[] = [[9, WINE], [2.4, CREAM], [7, RED], [4.4, CREAM], [11, RED], [1.8, WINE], [3, CREAM], [8, WINE], [5.6, RED], [2.2, CREAM], [9.5, RED], [6, CREAM], [3, RED]];
const BEDS_ALL = BEDS.reduce((s, b) => s + b[0], 0);
/** The rock's colour at a height `u` it had when it was wall (`l`, `f`: across, and into it), at a tone of light. */
export function bedPaint(u: number, l: number, f: number, tone: number): string {
  const w = mod(u + Math.sin(l * 0.055 + 0.6) * 3.4 + Math.sin(f * 0.13 + l * 0.02) * 1.3, BEDS_ALL);
  let b = 0;
  let x = w;
  while (x >= BEDS[b][0]) { x -= BEDS[b][0]; b = (b + 1) % BEDS.length; }
  const R = BEDS[b][1];
  // (each bed undercut where a softer one lies below it; thin laminae in the thick ones; chips out of it)
  if (x < 0.9) return shadeOf(R, tone - 1.6);
  if (x > BEDS[b][0] - 1 && tone >= 2) return shadeOf(R, tone + 0.8);
  if (BEDS[b][0] > 6 && mod(x, 2.9) < 0.62) return shadeOf(R, tone - 0.8);
  if (hash(Math.floor(l / 2.6 + f / 3.1), Math.floor(u / 1.7), 4) < 0.05) return shadeOf(R, tone - 1);
  return shadeOf(R, tone);
}
const FRAME: Frame = { hipU: 46, hipOut: 18, thigh: 23, shin: 22, waist: [0, 0, 56], shoulder: [1, 46, 102], neck: [8, 0, 100], armUp: 42, armFore: 46 };

export interface CgPose extends ManPose {
  /** How far he has filled out: near 0 a skin of rock, 1 himself; how far he is swung out on his left edge, like a page: 0 square to the way he faces, 1 edge on. */
  full: number;
  page: number;
  /** His eyes, 0 shut to 1. */
  lit: number;
  /** Sand and chips running off him (0 to 1), and the moment (frames). */
  pour: number;
  at: number;
  /** COMING APART: frames since he was killed (below 0: whole). */
  apart: number;
}
export const CG_STAND: CgPose = {
  hip: [0, 0, -2], hips: [0, 0, 0], chest: [-1, 0, 0], head: [-5, 0, 0], handR: [8, -58, 21], handL: [8, 58, 21], elbowR: [-0.7, -0.9, 0], elbowL: [-0.7, 0.9, 0],
  footR: [-3, -20, 7], footL: [3, 20, 7], outR: -10, outL: 10, full: 1, page: 0, lit: 1, pour: 0.25, at: 0, apart: -1,
};
export const cgJoints = (Q: CgPose): Joints => jointsOf(FRAME, Q);
export const cgFist = (Q: CgPose): V3 => { const J = cgJoints(Q); const a = J.arm.R; return add(a.fist, mul(norm(sub(a.fist, a.elbow)), 12)); };
export const cgChest = (Q: CgPose): V3 => cgJoints(Q).chest.to([2, 0, 90]);
export const cgSkull = (Q: CgPose): number => cgJoints(Q).head.to([14, 0, 124])[2];
export const cgFeet = (Q: CgPose): V3[] => { const J = cgJoints(Q); return [J.leg.R.ankle, J.leg.L.ankle]; };

export function canyonGolem(yaw: number, pose: Partial<CgPose> = {}, C: Canvas = CG_CANVAS): Drawn {
  const Q = { ...CG_STAND, ...pose };
  const g = new Fig(yaw);
  // (the page: hinged at his left edge)
  if (Q.page > 0) g.whole = seg([-10, 44, 0], 0, 0, 66 * Q.page);
  const J = cgJoints(Q);
  const T = J.chest;
  /** The height a point of him had when he was wall. */
  const was = (h: Hit): { u: number; l: number; f: number } => {
    const q = g.own(h);
    const tag = h.prim.tag ?? '';
    const limb = (a: V3, b: V3, ua: number, ub: number, l: number): { u: number; l: number; f: number } => {
      const ab = sub(b, a);
      const k = dot3(sub(q, a), ab) / (dot3(ab, ab) || 1);
      return { u: ua + (ub - ua) * k, l: l + (q[1] - a[1]) * 0.1, f: q[0] };
    };
    if (tag.startsWith('arm')) { const s = tag[3] as 'R' | 'L'; const a = J.arm[s]; return tag[4] === 'f' ? limb(a.elbow, a.fist, 62, 18, s === 'L' ? 60 : -60) : limb(a.top, a.elbow, 102, 62, s === 'L' ? 50 : -50); }
    if (tag.startsWith('leg')) { const s = tag[3] as 'R' | 'L'; const a = J.leg[s]; return tag[4] === 's' ? limb(a.knee, a.ankle, 26, 6, s === 'L' ? 20 : -20) : limb(a.hip, a.knee, 46, 26, s === 'L' ? 20 : -20); }
    if (tag === 'ledge') { const p = T.back(q); return { u: 100 + (p[2] - 104) * 1.15, l: p[1] * 0.12, f: p[0] * 0.1 }; }
    if (tag === 'brow') { const p = J.head.back(q); return { u: 100 + (p[2] - 122) * 1.15, l: p[1] * 0.12, f: p[0] * 0.1 }; }
    const p = (tag === 'hips' ? J.hips : tag === 'head' ? J.head : T).back(q);
    return { u: p[2], l: p[1], f: p[0] };
  };
  const rock = g.sc.mat({
    ramp: RED,
    crease: 0.34,
    paint: (h) => {
      const { u, l, f } = was(h);
      return bedPaint(u, l, f, h.tone);
    },
  });
  const dark = g.sc.mat({ ramp: DARK });
  const fire = Q.lit > 0.5 && Q.apart < 12;
  const eye = g.sc.mat({ ramp: FLAME, paint: (h) => (fire ? shadeOf(FLAME, h.tone >= 2 ? 3 : 2) : DARK[1]) });
  const seam = g.sc.mat({ ramp: FLAME, paint: () => (fire ? FLAME[2] : DARK[1]) });
  /** A block of him, a little out of true. */
  const block = (piece: string, c: V3, r: V3, s: number, on: Seg, tag: string, round = 3, blend = 1.2): void => {
    const t = (n: number): number => (hash(s, n, 6) - 0.5) * 0.16;
    const x = norm([1, t(1), t(2)]);
    const y = norm(cross([t(3), t(4), 1], x));
    const z = cross(x, y);
    g.boxOn(rock, piece, on.to(c), on.way(mul(x, r[0])), on.way(mul(y, r[1])), on.way(mul(z, r[2])), round, blend, tag);
  };
  // HIS LEGS: two short piers
  for (const s of ['R', 'L'] as const) {
    const { hip, knee, ankle } = J.leg[s];
    const y = s === 'L' ? 1 : -1;
    const pier = (a: V3, b: V3, wa: number, d: number, tag: string, over: number): void => {
      const z = norm(sub(b, a));
      const x = norm(sub([1, 0, 0], mul(z, z[0])));
      const w = cross(z, x);
      g.boxOn(rock, 'leg' + s, lerp3(a, b, 0.5), mul(x, d), mul(w, wa), mul(z, len3(sub(b, a)) / 2 + over), 3, 1.6, tag);
    };
    pier(hip, knee, 14, 11.5, 'leg' + s + 't', 5);
    pier(knee, ankle, 13, 11, 'leg' + s + 's', 3);
    g.boxOn(rock, 'foot' + s, add(ankle, [5, y * 1, -1]), [17, y * 1.5, 0], [-1, 14.5, 0], [0, 0, 6], 2.4, 1.6, 'leg' + s + 's');
  }
  // HIS TRUNK: the slab, broad and not deep, its folds standing in the front of it, its back split off flat
  if (Q.apart < 0) {
    block('trunk', [0, 0, 56], [12, 27, 13], 1, J.hips, 'hips', 4, 3);
    block('trunk', [0, 0, 82], [13.5, 38, 24], 2, T, 'chest', 5, 3);
    for (const [l, r, u] of [[-25, 10, 80], [-5, 12.5, 76], [19, 11, 82], [34, 6, 86]] as const) g.ell(rock, 'trunk', [11, l, u], [8.5, r, 25], 3.4, 'chest', T);
    block('back', [-13, -14, 84], [4, 17, 20], 5, T, 'chest', 2, 1);
    block('back', [-13, 20, 76], [3.4, 14, 23], 6, T, 'chest', 2, 1);
    for (const [f, l, u, a, b] of [[19.5, -5, 86, 3.4, 7], [20.2, 1, 79, 6.6, 3], [19.8, 6, 73, 2.6, 6]] as const) g.ell(seam, 'seam', [f, l, u], [1.4, a * 0.42, b * 0.5], 0.05, undefined, T);
  } else {
    // (COMING APART: bed from bed, each sliding off the one below it)
    for (let i = 0; i < 7; i++) {
      const slip = smooth((Q.apart - 2) / 16) * (3 + i * 3.4) * (i % 2 ? 1 : -1);
      const u = 48 + i * 9.4;
      block('bed' + i, [i % 3 === 1 ? 2 : -1, slip, u], [14 + (i % 2) * 3, 27 + Math.min(i, 5) * 2.8, 4.9], 20 + i, i < 2 ? J.hips : T, i < 2 ? 'hips' : 'chest', 2, 0.4);
    }
  }
  // THE LEDGE over his shoulders, broken in three, each hanging out past him
  block('ledgeR', [-3, -37, 110], [15, 20, 6.4], 7, T, 'ledge', 2.4, 0.8);
  block('ledgeL', [-4, 38, 109], [14, 18, 7], 8, T, 'ledge', 2.4, 0.8);
  block('ledgeM', [-12, 2, 112], [9, 23, 6], 9, T, 'ledge', 2.4, 0.8);
  // HIS HEAD: a prow of the same rock, sunk between them
  const H = J.head;
  g.box(rock, 'head', [17, 0, 113], [13, 14.5, 12], 3, 1.4, 'head', H);
  g.box(dark, 'slit', [28.6, 0, 114.6], [3, 13, 4.2], 0.8, 0.1, undefined, H);
  for (const s of [1, -1]) g.ell(eye, 'eye', [31, s * 6.6, 114.4], [1.8, 4.2, 2.5], 0.05, undefined, H);
  g.box(rock, 'brow', [19, 0, 123], [15.5, 17, 4.4], 1.8, 0.4, 'brow', H);
  g.box(rock, 'head', [25, 0, 104], [8.5, 11, 5.4], 2, 0.8, 'head', H);
  // HIS ARMS: a short pier from the ledge, and the buttress of a forearm, widest at the fist
  for (const s of ['R', 'L'] as const) {
    const { top, elbow, fist } = J.arm[s];
    const pier = (a: V3, b: V3, wa: number, d: number, tag: string, over: number, piece: string): void => {
      const z = norm(sub(b, a));
      const x = norm(sub([1, 0, 0], mul(z, z[0])), [0, 0, 1]);
      const w = cross(z, x);
      g.boxOn(rock, piece, lerp3(a, b, 0.5), mul(x, d), mul(w, wa), mul(z, len3(sub(b, a)) / 2 + over), 3, 1.4, tag);
    };
    pier(top, elbow, 10.5, 10.5, 'arm' + s + 'u', 5, 'arm' + s);
    pier(elbow, fist, 11.5, 11.5, 'arm' + s + 'f', 2, 'fore' + s);
    const far = norm(sub(fist, elbow));
    pier(lerp3(elbow, fist, 0.55), add(fist, mul(far, 8)), 15, 14, 'arm' + s + 'f', 1, 'fore' + s);
    // (his fist: four knuckles of stone cut into the end of it)
    const x = norm(sub([1, 0, 0], mul(far, far[0])), [0, 0, 1]);
    const w = cross(far, x);
    for (let i = 0; i < 4; i++) g.boxOn(rock, 'fore' + s, add(add(fist, mul(far, 9)), mul(x, (i - 1.5) * 6.6)), mul(x, 2.9), mul(w, 11), mul(far, 4.6), 1.4, 0.15, 'arm' + s + 'f');
  }
  if (Q.apart >= 0) comeApart(g, Q.apart);
  // FLAT: every solid of him pressed back toward the face he was cut from
  if (Q.full < 0.999) {
    const n = sub(g.W([1, 0, 0]), g.W([0, 0, 0]));
    const o = g.W([-12, 0, 0]);
    const k = Math.max(0.1, Q.full);
    const at = (p: V3): V3 => sub(p, mul(n, dot3(sub(p, o), n) * (1 - k)));
        g.sc.prims.forEach((p, i) => {
      if (p.k === 'cone') g.sc.prims[i] = { ...p, a: at(p.a), b: at(p.b), ra: p.ra * lerp(0.4, 1, k), rb: p.rb * lerp(0.4, 1, k) };
      else if (p.k !== 'tri') {
        // (its thin way alone made thinner: a block stays square)
        const thin = p.axes.map((a) => Math.abs(dot3(norm(a), n)));
        const m = thin.indexOf(Math.max(...thin));
        g.sc.prims[i] = { ...p, c: at(p.c), axes: p.axes.map((a, j) => (j === m ? mul(a, k) : a)) as unknown as readonly [V3, V3, V3] };
      }
    });
  }
  const d = draw(g.sc, 'front', C.ax, C.ay, C, undefined, Q.apart > 40 || Q.lit < 0.5 ? null : ENEMY_RIM);
  // SAND AND CHIPS running off him, from under his ledge, his elbows and his fists
  const px = new Px(C.w, C.h);
  px.d.set(d.px.d);
  const from: [V3, number][] = [[T.to([17, -34, 104]), 15], [T.to([15, 34, 103]), 13], [J.arm.R.elbow, 8], [J.arm.L.elbow, 8], [J.hips.to([12, 0, 46]), 14]];
  from.forEach(([o, w], n) => {
    for (let i = 0; i < 70 * Q.pour; i++) {
      const k = mod(hash(i, n, 22) + Q.at / 24, 1) ** 1.6;
      const p = d.st.at(g.W([o[0] + (hash(i, n, 23) - 0.5) * 7, o[1] + (hash(i, n, 24) - 0.5) * w * 2, o[2] * (1 - k)]));
      const c = parseInt((i % 3 ? CREAM : RED)[2 + Math.floor(hash(i, n, 25) * 2.9)].slice(1), 16);
      const big = i % 9 === 0 ? 3 : 1;
      for (let y = 0; y < big + 1 + Math.round(k * 2); y++) for (let x = 0; x < big; x++) {
        const X = Math.round(p[0]) + x;
        const Y = Math.round(p[1]) + y;
        if (X < 0 || Y < 0 || X >= C.w || Y >= C.h || d.stuff[Y * C.w + X] === eye) continue;
        px.d.set([(c >> 16) & 255, (c >> 8) & 255, c & 255, 255], (Y * C.w + X) * 4);
      }
    }
  });
  return { ...d, px };
}

/** WHICH OF HIM GOES WHEN (frames): the ledge, the head, an arm, then bed after bed from the top; his legs stand a moment with nothing on them. */
const GOES: readonly (readonly [RegExp, number])[] = [
  [/^ledgeR/, 3], [/^ledgeM/, 6], [/^ledgeL/, 9], [/^head|^slit|^eye|^brow/, 12], [/^foreL/, 14], [/^armL/, 18], [/^bed6/, 20], [/^bed5/, 23], [/^foreR/, 25], [/^armR/, 27], [/^bed4/, 27], [/^bed3/, 31], [/^bed2/, 35], [/^bed1/, 39], [/^bed0/, 43],
  [/^legR|^footR/, 50], [/^legL|^footL/, 54],
];
/** Each block let go in its turn: it drops, slides off its fellows, jolts, and lies: blocks of the wall again. */
function comeApart(g: Fig, t: number): void {
  g.sc.prims.forEach((p, i) => {
    const go = GOES.find(([r]) => r.test(p.piece));
    if (!go || p.k === 'tri') return;
    const n = GOES.indexOf(go);
    const s = (t - go[1]) / 30;
    if (s <= 0) return;
    const mid: V3 = p.k === 'cone' ? mul(add(p.a, p.b), 0.5) : p.c;
    const low = 5 + (n % 4) * 3.4;
    const fall = Math.max(0, mid[2] - low);
    const land = Math.sqrt((2 * fall) / 560);
    const on = Math.min(s, land + 0.08);
    const a = hash(n, 1, 71) * TAU;
    const far = on * (26 + hash(n, 2, 71) * 44);
    const by: V3 = [Math.cos(a) * far, Math.sin(a) * far, -Math.min(fall, 280 * s * s) + (s > land ? Math.max(0, Math.sin((s - land) * 13)) * 4 * Math.exp(-(s - land) * 8) : 0)];
    if (p.k === 'cone') g.sc.prims[i] = { ...p, a: add(p.a, by), b: add(p.b, by) };
    else {
      // (tipping as it goes, and lying aslant)
      const w = Math.min(1, s / (land + 0.05)) * (hash(n, 3, 71) - 0.5) * 1.3;
      const r = (v: V3): V3 => [v[0] * Math.cos(w) - v[2] * Math.sin(w), v[1], v[0] * Math.sin(w) + v[2] * Math.cos(w)];
      g.sc.prims[i] = { ...p, c: add(p.c, by), axes: p.axes.map((x) => r(x)) as unknown as readonly [V3, V3, V3] };
    }
  });
}

// ------------------------------------------------------------------------------------------------ HIS MOVES
const STAND: Clip<CgPose> = {
  frames: 72, loop: true,
  pose: (f) => { const b = Math.sin((f / 72) * TAU); return { ...CG_STAND, hip: [0, 0, -2 + b * 0.9], chest: [-1 - b * 1.6, 0, b * 1.2], head: [-5 + b, 0, Math.sin((f / 72) * TAU + 1) * 7], handR: [8, -58, 21 + b * 1.4], handL: [8, 58, 21 + b * 1.4], at: f / 3 }; },
};
/** HIS WALK, 48 frames a round: a wall walking: he swings one whole side of himself forward, then the other, his knuckles near the ground. */
export const CG_PACE = 0.8 * 39.19 / 30;
const TRAMP: Clip<CgPose> = {
  frames: 48, loop: true, carry: (f) => [f * CG_PACE, 0],
  pose: (f) => {
    const p = f / 48;
    const go = CG_PACE * 48;
    const [r, ru] = stride(p, 0.62, go, 10);
    const [l, lu] = stride(p + 0.5, 0.62, go, 10);
    const s = Math.cos((p - 0.1) * TAU);
    const drop = (k: number): number => { const q = mod(k, 1); return q < 0.34 ? Math.sin((q / 0.34) * Math.PI) : 0; };
    const S = drop(p) + drop(p + 0.5);
    return {
      ...CG_STAND, hip: [1, -s * 5, -3 - S * 4.5], hips: [4, s * 5, -s * 10], chest: [3 + S * 5, -s * 4, s * 15], head: [-10, 0, -s * 9],
      footR: [r, -20, 7 + ru], footL: [l, 20, 7 + lu], handR: [10 + s * 15, -57, 23 + S * 2], handL: [10 - s * 15, 57, 23 + S * 2], at: f / 2, pour: 0.3 + S * 0.4,
    };
  },
};
/** BOTH WALLS, 108 frames: he sinks on his short legs and folds himself shut, his forearms crossed on his chest (the warning: held, grinding,
 *  from frame 22 to 43); then bursts open: both forearms out sideways, two frames, into the canyon's two sides at once (frame 46). He stands
 *  there with his arms in the rock while what he has shaken loose comes down before him; drags them out; and is himself again. */
export const CG_HIT = 46;
const WALLS: Clip<CgPose> = {
  frames: 108, hit: CG_HIT,
  pose: (() => {
    const b = keyed<CgPose>(CG_STAND, [
      [0, {}], [10, { hip: [-5, 0, 0], chest: [-8, 0, 0], head: [-10, 0, 0], handR: [24, -50, 66], handL: [26, 48, 60], elbowR: [-0.2, -1, -0.3], elbowL: [-0.2, 1, -0.3], pour: 0.5 }],
      [22, { hip: [-6, 0, -13], hips: [10, 0, 0], chest: [15, 0, 0], head: [-14, 0, 0], handR: [33, 17, 70], handL: [40, -16, 56], elbowR: [0.5, -1, -0.1], elbowL: [0.5, 1, -0.2], pour: 0.8 }],
      [40, { hip: [-9, 0, -16], hips: [12, 0, 0], chest: [21, 0, 0], head: [-20, 0, 0], handR: [32, 22, 68], handL: [39, -21, 53], pour: 1 }],
      [44, { hip: [-12, 0, -18], chest: [23, 0, 0] }],
      [45, { hip: [2, 0, -6], hips: [4, 0, 0], chest: [6, 0, 0], head: [-8, 0, 0], handR: [40, -62, 82], handL: [40, 62, 78], elbowR: [-0.3, -0.6, 0.5], elbowL: [-0.3, 0.6, 0.5] }, linear],
      [46, { hip: [11, 0, 2], hips: [0, 0, 0], chest: [-12, 0, 0], head: [4, 0, 0], handR: [6, -132, 100], handL: [6, 132, 98], pour: 1.4 }, linear],
      [49, { hip: [10, 0, -2], chest: [-6, 0, 0], handR: [6, -134, 99], handL: [6, 134, 97] }, easeOut], [66, { chest: [-3, 0, 0], head: [-2, 0, 0], pour: 1 }],
      [78, { hip: [2, 0, -4], chest: [10, 0, 0], handR: [22, -92, 62], handL: [22, 92, 60], elbowR: [-0.6, -0.9, 0.1], elbowL: [-0.6, 0.9, 0.1], pour: 0.6 }],
      [94, { hip: [0, 0, -4], chest: [11, 0, 0], handR: [12, -62, 25], handL: [12, 62, 25] }], [108, { ...CG_STAND }],
    ]);
    const R = planted(CG_STAND.footR, [[10, 20, [-8, -27, 7], 7], [92, 102, CG_STAND.footR, 6]]);
    const L = planted(CG_STAND.footL, [[14, 24, [9, 27, 7], 7], [84, 94, CG_STAND.footL, 6]]);
    return (f) => {
      const q = b(f);
      const grind = f > 22 && f < 45 ? Math.sin(f * 2.4) * 0.9 : f > 46 && f < 60 ? Math.sin(f * 2.9) * 1.2 * (1 - (f - 46) / 14) : 0;
      return { ...q, footR: R(f), footL: L(f), hip: [q.hip[0], q.hip[1] + grind, q.hip[2]] as V3, at: f };
    };
  })(),
};
const HURT: Clip<CgPose> = {
  frames: 14,
  pose: (() => {
    const b = keyed<CgPose>(CG_STAND, [[0, {}], [2, { chest: [-9, 4, 12], hip: [-4, 0, -4], head: [-18, 0, 18], handL: [20, 62, 34], pour: 1.5 }, easeOut], [6, { chest: [14, 0, -3], hip: [-1, 0, -6], head: [-4, 0, -4] }], [14, { ...CG_STAND }]]);
    return (f) => ({ ...b(f), at: f * 2 });
  })(),
};
const APART: Clip<CgPose> = {
  frames: 88,
  pose: (() => {
    const b = keyed<CgPose>(CG_STAND, [[0, { apart: 0 }], [5, { chest: [-7, 0, 8], head: [-22, 0, 14], pour: 1.6 }, easeOut], [22, { chest: [10, 0, 0], hip: [0, 0, -5] }], [88, { pour: 0 }]]);
    return (f) => ({ ...b(f), at: f, apart: f, pour: 1.6 * (1 - clamp01((f - 36) / 26)) });
  })(),
};
/** IN THE WALL: a bulge of it as high as he is, his arms down, his eyes shut, a finger's breadth proud of the rock. */
const IN: CgPose = { ...CG_STAND, hip: [0, 0, 0], hips: [0, 0, 0], chest: [0, 0, 0], head: [0, 0, 0], handR: [0, -54, 18], handL: [0, 54, 18], elbowR: [0, -1, 0], elbowL: [0, 1, 0], footR: [0, -20, 7], footL: [0, 20, 7], full: 0.16, page: 0, lit: 0, pour: 0 };
const BULGE: Clip<CgPose> = { frames: 1, pose: () => IN };
/** HE COMES OFF THE WALL, 56 frames: it shivers and runs with grit; one edge of him lets go of it and he swings out on the other like the page of
 *  a book, still no thicker than a door; then he fills, all at once and past himself; comes down on his feet; his eyes open. */
const PEEL: Clip<CgPose> = {
  frames: 56,
  pose: (() => {
    const b = keyed<CgPose>(IN, [
      [0, {}], [8, { pour: 1.2 }], [12, { page: 0.12 }, easeIn], [24, { page: 1, full: 0.18 }, easeOut], [32, { page: 0, full: 0.24, hip: [6, 0, 0] }, easeIn],
      [38, { full: 1.16, chest: [-9, 0, 0], hip: [2, 0, 3], handR: [14, -66, 40], handL: [14, 66, 40], head: [-14, 0, 0] }, easeOut],
      [43, { full: 1, chest: [13, 0, 0], hip: [1, 0, -11], handR: [16, -60, 21], handL: [16, 60, 21], lit: 0 }, easeIn], [47, { lit: 1 }], [56, { ...CG_STAND, pour: 0.5 }],
    ]);
    return (f) => { const q = b(f); return { ...q, lit: f >= 44 ? 1 : 0, hip: [q.hip[0], q.hip[1] + (f < 13 ? Math.sin(f * 2.7) * 0.8 : 0), q.hip[2]] as V3, at: f }; };
  })(),
};
export const CG_CLIPS = { stand: STAND, walk: TRAMP, attack: WALLS, hurt: HURT, die: APART };
export const CG_MORE = { bulge: BULGE, peel: PEEL };
void D;
