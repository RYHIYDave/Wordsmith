// THE BEETLE GRUBS OF THE OPEN DUNES (small, up from underfoot): a pale fat ringed body, a black head, and two black sickle jaws bigger
// than the head they swing from. Its body is a string of rings along a curve the pose gives, so that it can travel under the sand with
// only its back showing, burst up, bite, and be SQUASHED FLAT. Its sand has no edge of light (it is the floor, not the grub).
import { Px } from '../engine/px';
import type { Ramp } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Drawn } from '../dev/sculpt';
import { D, Fig, SAND, TAU, clamp01, dot3, easeIn, easeOut, hash, keyed, lerp, linear, shadeOf, smooth } from './desert_kit';
import type { Canvas, Clip } from './desert_kit';

export const GB_CANVAS: Canvas = { w: 340, h: 300, ax: 160, ay: 210 };
const FAT: Ramp = ['#66507a', '#a48eb0', '#d9cbd0', '#f6eee0', '#ffffff'];
const SHELL: Ramp = ['#08060e', '#140e1c', '#261a2c', '#4a3444', '#a88a94'];

export interface GbPose {
  /** The curve its body follows, from where it leaves the sand to its head (f, u; it lies in one upright plane), its rings' radius there. */
  spine: readonly (readonly [number, number, number])[];
  /** Which way its head looks (degrees up from its forward), rolled over to one side as it bites, its jaws open 0 (crossed) to 1. */
  look: number;
  roll: number;
  jaws: number;
  /** Trodden flat: 1 as it stands, near 0 a skin on the floor. */
  flat: number;
  /** The mound: how wide and how high. */
  mound: readonly [number, number];
  /** The sand flung up: how long ago (seconds; below 0 none), how hard; how much of it is the grub's own white. */
  flung: number;
  force: number;
  goo: number;
  dead: number;
}
export const GB_STAND: GbPose = {
  spine: [[-9, -3, 7.5], [-8.5, 7, 8.8], [-4.5, 15, 8.8], [2.5, 19.5, 8], [9.5, 18.6, 6.8]],
  look: -30, roll: 0, jaws: 0.5, flat: 1, mound: [17, 3.6], flung: -1, force: 0, goo: 0, dead: 0,
};
/** REARED UP OUT OF THE SAND, jaws as wide as they go, over him. */
export const GB_REAR: GbPose = {
  ...GB_STAND, spine: [[-4, -4, 8.5], [-7, 10, 10], [-9, 24, 9.8], [-6, 37, 9], [1, 47, 8]],
  look: 26, roll: -58, jaws: 1.15, mound: [24, 6], flung: 0.12, force: 1,
};
/** THE BITE: thrown forward its whole length, its jaws shut on him. */
export const GB_BITE: GbPose = {
  ...GB_REAR, spine: [[0, -4, 9], [4, 9, 10], [13, 19, 9.4], [25, 25, 8.4], [36, 27, 7.4]], look: -8, roll: -62, jaws: 0.12, flung: 0.3,
};
function headOf(Q: GbPose): { p: V3; F: V3; U: V3; A: V3 } {
  const e = Q.spine[Q.spine.length - 1];
  const F: V3 = [Math.cos(Q.look * D), 0, Math.sin(Q.look * D)];
  const U0: V3 = [-F[2], 0, F[0]];
  const c = Math.cos(Q.roll * D);
  const s = Math.sin(Q.roll * D);
  return { p: [e[0], 0, e[1] * Q.flat], F, U: add(mul(U0, c), [0, s, 0]), A: add([0, c, 0], mul(U0, -s)) };
}
export const gbJaws = (Q: GbPose): V3 => { const h = headOf(Q); return add(h.p, mul(h.F, 17)); };
export const gbChest = (Q: GbPose): V3 => { const p = Q.spine[2]; return [p[0], 0, p[1]]; };

export function grub(yaw: number, pose: Partial<GbPose> = {}, C: Canvas = GB_CANVAS, seed = 1): Drawn {
  const Q = { ...GB_STAND, ...pose };
  // (it rolls its head whichever way opens its jaws to the eye: a grub has no right hand)
  if (Math.cos((yaw - 90) * D) < 0) Q.roll = -Q.roll;
  const g = new Fig(yaw);
  const S = Q.spine;
  const wide = 1 + (1 - Q.flat) * 0.95;
  const at = (t: number): { p: V3; r: number } => {
    const x = Math.max(0, Math.min(S.length - 1.0001, t * (S.length - 1)));
    const i = Math.floor(x);
    const k = x - i;
    const p = (j: number): readonly [number, number, number] => S[Math.max(0, Math.min(S.length - 1, j))];
    const c = (n: 0 | 1 | 2): number => {
      const [a, b, d, e] = [p(i - 1)[n], p(i)[n], p(i + 1)[n], p(i + 2)[n]];
      return 0.5 * (2 * b + (d - a) * k + (2 * a - 5 * b + 4 * d - e) * k * k + (3 * b - a - 3 * d + e) * k ** 3);
    };
    return { p: [c(0) * (0.6 + 0.4 * wide), 0, c(1) * Q.flat], r: c(2) };
  };
  const fat = g.sc.mat({ ramp: FAT, crease: 0.55, paint: (h) => (h.prim.tag === 'spot' ? shadeOf(SHELL, h.tone + 1) : null) });
  const shell = g.sc.mat({ ramp: SHELL });
  const eye = g.sc.mat({ ramp: FLAME, paint: (h) => (Q.dead > 0.3 ? SHELL[1] : shadeOf(FLAME, h.tone >= 2 ? 4 : 3)) });
  // ITS RINGS: each a fat hoop bulging past the crease before it
  const N = 10;
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1);
    const a = at(t);
    const w = norm(sub(at(Math.min(1, t + 0.04)).p, at(Math.max(0, t - 0.04)).p), [0, 0, 1]);
    const up = norm(cross(w, [0, 1, 0]));
    // (flat: its rings spread out sideways and lie on the sand)
    const flatU = Math.max(0.16, Q.flat);
    if (Q.flat > 0.7) g.ellOn(fat, 'ring' + (i % 2), a.p, mul(w, 3.7), [0, a.r * wide, 0], mul(up, a.r), 0.35, 'ring');
    else {
      // (burst: each ring a puddle of its own along the line it lay in, ragged)
      const x = -13 + i * 3.6;
      const ra = a.r * wide * (0.75 + 0.5 * hash(i, 3, 8));
      g.ellOn(fat, 'ring' + (i % 2), [x, (hash(i, 4, 8) - 0.5) * 4, a.r * flatU * 0.6], [4.2, 0, 0], [0, ra, 0], [0, 0, a.r * flatU], 0.4, 'ring');
    }
    if (Q.flat > 0.6) for (const s of [1, -1]) g.ellOn(fat, 'ring' + (i % 2), add(a.p, [0, s * a.r * 0.97 * wide, 0]), mul(w, 1.0), [0, 0.5, 0], mul(up, 1.0), 0.05, 'spot');
    if (i >= N - 4 && i < N - 1 && Q.flat > 0.4) for (const s of [1, -1]) {
      const o = up[2] > 0 ? -1 : 1;
      const r0 = add(add(a.p, mul(up, o * a.r * 0.62)), [0, s * a.r * 0.62, 0]);
      const k = add(r0, add(mul(up, o * 3), [0, s * 3, 0]));
      g.rod(shell, 'l' + i + s, [r0, k, add(k, add(mul(up, o * 2.6), mul(w, 2)))], [1.1, 0.8, 0.25], 0.3);
    }
  }
  // ITS HEAD, and its JAWS: two sickles, each longer than its head is wide, toothed inside, hinged at its cheeks
  const { p: e, F, U, A } = headOf(Q.flat > 0.7 ? Q : { ...Q, spine: [...S.slice(0, -1), [21, 12, 7]] });
  const P = (f: number, l: number, u: number): V3 => add(add(add(e, mul(F, f)), mul(A, l)), mul(U, u * Math.max(0.3, Q.flat)));
  g.ellOn(shell, 'head', P(4.4, 0, 0), mul(F, 5.4), mul(A, 6.6), mul(U, 5.4 * Math.max(0.3, Q.flat)), 0.8);
  g.ellOn(shell, 'head', P(7, 0, 2), mul(F, 2.8), mul(A, 4.6), mul(U, 2.4 * Math.max(0.3, Q.flat)), 1.2);
  for (const s of [1, -1]) {
    const a = (Q.jaws * 74 - 14) * D;
    const root = P(6.8, s * 4.6, -0.6);
    // (the sickle as it lies shut, points along the way before it, turned out about its hinge)
    const J = (n: number, side: number, h = 0): V3 => add(add(root, add(mul(F, n * Math.cos(a) - side * Math.sin(a)), mul(A, s * (n * Math.sin(a) + side * Math.cos(a))))), mul(U, h));
    g.rod(shell, 'jaw' + s, [root, J(7, 4.6), J(15, 5.6), J(22, 2.6), J(27.5, -4)], [3.4, 3.1, 2.5, 1.7, 0.3], 0.9);
    for (const [n, w] of [[9, 3.6], [15, 4.0], [20.5, 2.2]] as const) g.cone(shell, 'jaw' + s, J(n, w), J(n + 1, w - 4.6), 1.3, 0.2, 0.4);
    g.ellOn(eye, 'eye', P(6.4, s * 3.4, 4.0), mul(F, 1.5), mul(A, 1.4), mul(U, 1.1), 0.1);
  }
  const d = draw(g.sc, 'front', C.ax, C.ay, C, undefined, Q.dead > 0.3 ? null : ENEMY_RIM);
  // ITS MOUND of thrown sand, before and behind it by its own depth
  const m = new Fig(yaw);
  const sand = m.sc.mat({ ramp: SAND, crease: 0.1, paint: (h) => (hash(h.x, h.y, 3) < 0.06 ? shadeOf(SAND, h.tone - 1) : null) });
  const [mw, mh] = Q.mound;
  const out = new Px(C.w, C.h);
  out.d.set(d.px.d);
  if (mh > 0.15) {
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * TAU + hash(i, 1, seed);
      const r = mw * (0.42 + hash(i, 2, seed) * 0.5);
      const k = 0.75 + hash(i, 3, seed) * 0.5;
      m.ell(sand, 'mound', [Math.cos(a) * r - 5, Math.sin(a) * r, 0], [mw * 0.24 * k, mw * 0.2 * k, mh * k], 1.6);
    }
    // (its middle heaped up where nothing has come through yet)
    if (S[S.length - 1][1] < 6) m.ell(sand, 'mound', [-4, 0, 0], [mw * 0.62, mw * 0.55, mh * 1.7], 3);
    const s = draw(m.sc, 'front', C.ax, C.ay, C, undefined, null);
    for (let k = 0; k < C.w * C.h; k++) if (s.stuff[k] >= 0 && s.z[k] > d.z[k]) for (let q = 0; q < 4; q++) out.d[k * 4 + q] = s.px.d[k * 4 + q];
  }
  // THE SAND FLUNG UP: clods and grit thrown out all round it in a crown, up and falling back
  if (Q.flung >= 0 && Q.force > 0) {
    const n = Math.round(520 * Q.force);
    for (let i = 0; i < n; i++) {
      const a = hash(i, 5, seed) * TAU;
      const v = 0.35 + hash(i, 6, seed);
      const t = Q.flung;
      const r = mw * 0.45 + v * 95 * t * Math.max(0.6, Q.force);
      const high = (60 + hash(i, 7, seed) * 190) * Q.force * t - 420 * t * t;
      if (high < 0) continue;
      const w: V3 = m.W([Math.cos(a) * r - 5, Math.sin(a) * r, high]);
      const p = d.st.at(w);
      const near = dot3(m.W([Math.cos(a), Math.sin(a), 0]), norm([1, -1, 0])) > 0;
      const big = i % 9 === 0 ? 3 : i % 3 === 0 ? 2 : 1;
      const white = hash(i, 9, seed) < Q.goo;
      const c = parseInt(shadeOf(white ? FAT : SAND, white ? 2 + hash(i, 8, seed) * 2.4 : 0.6 + hash(i, 8, seed) * 3.6).slice(1), 16);
      for (let y = 0; y < big; y++) for (let x = 0; x < big; x++) {
        const X = Math.round(p[0]) + x;
        const Y = Math.round(p[1]) + y;
        if (X < 0 || Y < 0 || X >= C.w || Y >= C.h) continue;
        const j = (Y * C.w + X) * 4;
        if (!near && out.d[j + 3]) continue;
        // (never over its face)
        if (d.stuff[j / 4] >= 1) continue;
        out.d.set([(c >> 16) & 255, (c >> 8) & 255, c & 255, 255], j);
      }
    }
  }
  return { ...d, px: out };
}

// ------------------------------------------------------------------------------------------------ ITS MOVES
type Spine = GbPose['spine'];
const STAND: Clip<GbPose> = {
  frames: 48, loop: true,
  pose: (f) => {
    const a = (f / 48) * TAU;
    return { ...GB_STAND, spine: GB_STAND.spine.map(([x, u, r], i) => [x + Math.sin(a - i * 0.8) * i * 0.6, u + Math.sin(a * 2 - i * 0.9) * 0.9 * (i / 4), r + Math.sin(a * 2 - i * 1.3) * 0.5] as const), look: -30 + Math.sin(a) * 8, jaws: 0.5 + 0.35 * Math.sin(a * 3) };
  },
};
/** GOING UNDER THE SAND, 18 frames a wave: the hump of it runs along, a ring or two of its back breaking the top. */
const PACE = 2.4 * 39.19 / 30;
const UNDER: Spine = [[-15, -9, 8], [-8, -5, 8.6], [0, -3.2, 8.8], [8, -5, 8.4], [14, -9, 7]];
const CRAWL: Clip<GbPose> = {
  frames: 18, loop: true,
  carry: (f) => [f * PACE, 0],
  pose: (f) => {
    const a = (f / 18) * TAU;
    return { ...GB_STAND, spine: UNDER.map(([x, u, r], i) => [x, u + Math.sin(a - i * 1.25) * 3.4, r] as const), look: -24, jaws: 0.2, mound: [21, 3.6 + Math.sin(a) * 0.7], flung: ((f % 9) / 30) * 0.8, force: 0.24 };
  },
};
/** THE BITE, 52 frames: the sand heaves up in a mound and is still a beat; it bursts up out of it, jaws flung wide over him, hangs, and
 *  comes down with all of its body behind them (they shut at frame 28); worries him; lets go and draws back. */
export const GB_HIT = 28;
const LOW: Spine = [[-7, -56, 8], [-7, -52, 8.8], [-6, -48, 9], [-5, -45, 8.4], [-3, -43, 7.5]];
const BITE: Clip<GbPose> = {
  frames: 52, hit: GB_HIT,
  pose: (() => {
    const b = keyed<GbPose>({ ...GB_STAND, spine: LOW, look: 60, jaws: 0, mound: [12, 0.4] }, [
      [0, {}], [9, { mound: [23, 6.4] }, easeOut], [17, { mound: [24, 6.8], spine: [[-7, -44, 8], [-7, -40, 8.8], [-6, -36, 9], [-5, -33, 8.4], [-3, -31, 7.5]] }],
      [18, { spine: [[-6, -24, 8], [-7, -16, 9], [-7, -9, 9], [-6, -3, 8.4], [-3, 1, 7.5]] }, linear],
      [21, { ...GB_REAR, jaws: 0.9, flung: -1, force: 0 }, easeOut],
      [24, { jaws: 1.15 }], [26, { spine: [[-5, -4, 8.5], [-9, 9, 10], [-13, 23, 9.8], [-12, 37, 9], [-6, 48, 8]], look: 34, jaws: 1.2 }],
      [28, { ...GB_BITE, flung: -1, force: 0 }, linear],
      [29, { spine: [[0, -4, 9], [5, 8, 10], [15, 16, 9.4], [27, 20, 8.4], [38, 21, 7.6]], jaws: 0.04, look: -16 }],
      [38, {}], [41, { jaws: 0.8, look: 4 }], [52, { ...GB_STAND }],
    ]);
    return (f) => {
      const q = b(f);
      const wag = f > 29 && f < 40 ? Math.sin(f * 1.7) : 0;
      return { ...q, roll: q.roll + wag * 26, look: q.look + wag * 5, spine: q.spine.map(([x, u, r], i) => [x + (f > 9 && f < 17 ? Math.sin(f * 2.4) * 0.3 : 0) + wag * i * 0.5, u, r] as const), flung: f >= 18 && f < 36 ? (f - 18) / 30 : f > 5 && f <= 12 ? (f - 5) / 40 : -1, force: f >= 18 ? 1 : 0.3 };
    };
  })(),
};
const HURT: Clip<GbPose> = {
  frames: 14,
  pose: keyed<GbPose>(GB_STAND, [
    [0, {}], [2, { spine: [[-9, -3, 8.5], [-12, 5, 10.6], [-13, 11, 10.6], [-9, 15, 9.6], [-3, 17, 7.4]], look: 30, jaws: 1.1 }, easeOut],
    [6, { spine: [[-9, -3, 7], [-6, 8, 8], [0, 17, 8], [7, 21, 7.4], [14, 18, 6.4]], look: -44, jaws: 0.3 }], [10, { spine: [[-9, -3, 7.8], [-9, 7, 9.2], [-6, 14, 9.2], [0, 18, 8.2], [7, 18, 6.9]], look: -24 }], [14, { ...GB_STAND }],
  ]),
};
/** SQUASHED, 34 frames: down flat in two, all its white and a crown of sand thrown out round it; a wobble; the sand takes the skin. */
const SQUASH: Clip<GbPose> = {
  frames: 34,
  pose: (() => {
    const b = keyed<GbPose>(GB_STAND, [[0, {}], [1, { flat: 0.5, jaws: 1.2 }, linear], [2, { flat: 0.12, dead: 1, mound: [27, 1.6], look: -4 }, linear], [5, { flat: 0.26 }], [8, { flat: 0.13 }], [20, {}], [34, { flat: 0.1, mound: [24, 0.6] }]]);
    return (f) => {
      const q = b(f);
      const sink = easeIn(clamp01((f - 20) / 14)) * 6;
      return { ...q, spine: q.spine.map(([x, u, r]) => [x, u - sink / Math.max(0.1, q.flat), r * lerp(1, 0.9, clamp01(f / 20))] as const), look: q.look * smooth(1 - f / 2), roll: 0, flung: f >= 1 ? (f - 1) / 30 : -1, force: 1.15, goo: 0.45 };
    };
  })(),
};
export const GB_CLIPS = { stand: STAND, walk: CRAWL, attack: BITE, hurt: HURT, die: SQUASH };
