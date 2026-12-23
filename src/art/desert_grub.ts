// THE BEETLE GRUBS OF THE OPEN DUNES (small, up from underfoot): a pale fat ringed body, a black head and two black sickle jaws nearly
// as big as the head; a little mound of thrown sand where it comes up. Its body is a string of rings along a curve the pose gives, so
// that it can rear, burst, bite, wriggle and be squashed flat. Its sand has no edge of light (it is the floor, not the grub).
import { Px } from '../engine/px';
import type { Ramp } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Drawn } from '../dev/sculpt';
import { D, Fig, SAND, TAU, dot3, hash, lerp3, shadeOf } from './desert_kit';
import type { Canvas } from './desert_kit';

export const GB_CANVAS: Canvas = { w: 180, h: 170, ax: 90, ay: 125 };
const FAT: Ramp = ['#66507a', '#a48eb0', '#d9cbd0', '#f6eee0', '#ffffff'];
const SHELL: Ramp = ['#08060e', '#140e1c', '#261a2c', '#4a3444', '#a88a94'];

export interface GbPose {
  /** The curve its body follows, from where it leaves the sand to its head (f, u; it lies in one upright plane), its rings' radius there. */
  spine: readonly (readonly [number, number, number])[];
  /** Which way its head looks (degrees up from its forward), its jaws open 0 to 1. */
  look: number;
  /** Its head rolled over to one side as it bites (degrees). */
  roll?: number;
  jaws: number;
  /** The mound: how wide and how high; the sand flung up (0 to 1). */
  mound: readonly [number, number];
  spray: number;
}
export const GB_STAND: GbPose = {
  spine: [[-9, -3, 7.5], [-8.5, 7, 8.8], [-4.5, 15, 8.8], [2.5, 19.5, 8], [9.5, 18.6, 6.8]],
  look: -38, jaws: 0.45, mound: [17, 3.6], spray: 0,
};
/** THE BITE OUT OF THE SAND: all of it shot up, its jaws flung wide round where his leg was. */
export const GB_BURST: GbPose = {
  spine: [[-6, -4, 8.5], [-6, 9, 10], [-3, 21, 9.6], [1, 31, 8.8], [4, 39.5, 7.8]],
  look: 8, roll: 62, jaws: 1, mound: [23, 5], spray: 1,
};

export function grub(yaw: number, pose: Partial<GbPose> = {}, C: Canvas = GB_CANVAS, seed = 1): Drawn {
  const Q = { ...GB_STAND, ...pose };
  const g = new Fig(yaw);
  const S = Q.spine;
  const at = (t: number): { p: V3; r: number } => {
    const x = Math.max(0, Math.min(S.length - 1.0001, t * (S.length - 1)));
    const i = Math.floor(x);
    const k = x - i;
    const p = (j: number): readonly [number, number, number] => S[Math.max(0, Math.min(S.length - 1, j))];
    // (a smooth curve through its points)
    const c = (n: 0 | 1 | 2): number => {
      const [a, b, d, e] = [p(i - 1)[n], p(i)[n], p(i + 1)[n], p(i + 2)[n]];
      return 0.5 * (2 * b + (d - a) * k + (2 * a - 5 * b + 4 * d - e) * k * k + (3 * b - a - 3 * d + e) * k ** 3);
    };
    return { p: [c(0), 0, c(1)], r: c(2) };
  };
  const fat = g.sc.mat({ ramp: FAT, crease: 0.55, paint: (h) => (h.prim.tag === 'spot' ? shadeOf(SHELL, h.tone + 1) : null) });
  const shell = g.sc.mat({ ramp: SHELL });
  const eye = g.sc.mat({ ramp: FLAME, paint: (h) => shadeOf(FLAME, h.tone >= 2 ? 4 : 3) });
  // ITS RINGS: each a fat hoop bulging past the crease before it
  const N = 9;
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1);
    const a = at(t);
    const w = norm(sub(at(Math.min(1, t + 0.04)).p, at(Math.max(0, t - 0.04)).p));
    const up = norm(cross(w, [0, 1, 0]));
    const long = 3.5;
    g.ellOn(fat, 'ring' + (i % 2), a.p, mul(w, long), [0, a.r, 0], mul(up, a.r), 0.35, 'ring');
    // (a dark breathing-hole on each side of each ring)
    for (const s of [1, -1]) g.ellOn(fat, 'ring' + (i % 2), add(a.p, [0, s * a.r * 0.97, 0]), mul(w, 1.0), [0, 0.5, 0], mul(up, 1.0), 0.05, 'spot');
    // (three pairs of little hooked legs behind its head)
    if (i >= N - 4 && i < N - 1) for (const s of [1, -1]) {
      const o = up[2] > 0 ? -1 : 1;
      const r0 = add(add(a.p, mul(up, o * a.r * 0.62)), [0, s * a.r * 0.62, 0]);
      const k = add(r0, add(mul(up, o * 3), [0, s * 3, 0]));
      g.rod(shell, 'l' + i + s, [r0, k, add(k, add(mul(up, o * 2.6), mul(w, 2)))], [1.1, 0.8, 0.25], 0.3);
    }
  }
  // ITS HEAD: a black shining shell, its jaws two sickles meeting before it
  const e = at(1);
  const F: V3 = [Math.cos(Q.look * D), 0, Math.sin(Q.look * D)];
  const cr = Math.cos((Q.roll ?? 0) * D);
  const sr = Math.sin((Q.roll ?? 0) * D);
  const U0: V3 = [-Math.sin(Q.look * D), 0, Math.cos(Q.look * D)];
  const U = add(mul(U0, cr), [0, sr, 0]);
  const A = add([0, cr, 0], mul(U0, -sr));
  const P = (f: number, l: number, u: number): V3 => add(add(add(e.p, mul(F, f)), mul(A, l)), mul(U, u));
  g.ellOn(shell, 'head', P(4.4, 0, 0), mul(F, 5), mul(A, 6), mul(U, 5.2), 0.8);
  g.ellOn(shell, 'head', P(7, 0, 2), mul(F, 2.8), mul(A, 4.2), mul(U, 2.4), 1.2);
  for (const s of [1, -1]) {
    const op = 0.35 + Q.jaws * 0.75;
    const root = P(7.4, s * 3.8, -1);
    const J = (n: number, side: number): V3 => add(add(root, mul(F, n)), mul(A, s * side));
    g.rod(shell, 'jaw' + s, [root, J(5, 6 * op), J(11.5, 7 * op), J(18, 2.0 * op - 2.2 * (1 - Q.jaws))], [2.5, 2.1, 1.5, 0.3], 0.8);
    g.cone(shell, 'jaw' + s, J(8, 6.4 * op), J(9.6, 6.4 * op - 3.4), 1.1, 0.25, 0.4);
    g.ellOn(eye, 'eye', P(6.2, s * 4.1, 2.4), mul(F, 1.5), mul(A, 1.2), mul(U, 1.3), 0.1);
  }
  const d = draw(g.sc, 'front', C.ax, C.ay, C, undefined, ENEMY_RIM);
  // ITS MOUND of thrown sand, before and behind it by its own depth
  const m = new Fig(yaw);
  const sand = m.sc.mat({ ramp: SAND, crease: 0.1, paint: (h) => (hash(h.x, h.y, 3) < 0.06 ? shadeOf(SAND, h.tone - 1) : null) });
  const [mw, mh] = Q.mound;
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * TAU + hash(i, 1, seed);
    const r = mw * (0.42 + hash(i, 2, seed) * 0.5);
    const k = 0.75 + hash(i, 3, seed) * 0.5;
    m.ell(sand, 'mound', [Math.cos(a) * r - 5, Math.sin(a) * r, 0], [mw * 0.24 * k, mw * 0.2 * k, mh * k], 1.6);
  }
  const s = draw(m.sc, 'front', C.ax, C.ay, C, undefined, null);
  const out = new Px(C.w, C.h);
  out.d.set(d.px.d);
  for (let k = 0; k < C.w * C.h; k++) if (s.stuff[k] >= 0 && s.z[k] > d.z[k]) {
    for (let q = 0; q < 4; q++) out.d[k * 4 + q] = s.px.d[k * 4 + q];
  }
  // (THE SAND FLUNG UP: clods and grit thrown out all round it, falling back in curtains)
  if (Q.spray > 0) {
    for (let i = 0; i < 420; i++) {
      const a = hash(i, 5, seed) * TAU;
      const v = hash(i, 6, seed);
      const r = mw * (0.35 + v * 1.25) * Q.spray;
      const high = 42 * Q.spray * hash(i, 7, seed) * (1 - ((v - 0.35) / 0.8) ** 2);
      const p = d.st.at(m.W([Math.cos(a) * r - 5, Math.sin(a) * r, Math.max(0, high)]));
      const near = -dot3(m.W([Math.cos(a), Math.sin(a), 0]), norm([1, -1, 0])) < 0;
      const big = i % 9 === 0 ? 3 : i % 3 === 0 ? 2 : 1;
      const c = parseInt(shadeOf(SAND, 1 + hash(i, 8, seed) * 3.4).slice(1), 16);
      for (let y = 0; y < big; y++) for (let x = 0; x < big; x++) {
        const X = Math.round(p[0]) + x;
        const Y = Math.round(p[1]) + y;
        if (X < 0 || Y < 0 || X >= C.w || Y >= C.h) continue;
        const j = (Y * C.w + X) * 4;
        if (!near && out.d[j + 3]) continue;
        // (never over its face)
        if (near && d.stuff[j / 4] >= 1) continue;
        out.d.set([(c >> 16) & 255, (c >> 8) & 255, c & 255, 255], j);
      }
    }
  }
  void lerp3;
  return { ...d, px: out };
}
