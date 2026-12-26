// SHE WHO RAISES THE DEAD, DESIGNED NEW (letter A): a true solid of flat pieces under one hard light (art/anew_solid.ts), standing.
// Nothing of the game reads this file yet. Looked at with tools/necro_new_a_look.ts.
// Lengths are the heroes' (art/skeleton.ts): x the way she faces, y to her left, z up; 1 is a picture dot.
import { Px } from '../engine/px';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import type { Drawn7 } from './anew_solid';
import { stage } from './skin';
import type { Stage } from './skin';
import { add, buildOf, cross, dot, len, lerp3, mul, norm, solve, standing, sub } from './skeleton';
import type { Bones, Build, Skeleton, V3 } from './skeleton';
import { WU_RIM, turnedStage } from './warrior_up';

const D = Math.PI / 180;
export const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
export const mixn = (a: number, b: number, k: number): number => a + (b - a) * k;
export const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => {
  let p = add(c, mul(x, a));
  if (y) p = add(p, mul(y, b));
  if (z) p = add(p, mul(z, d));
  return p;
};
/** `a` made square to `to`. */
export const sq = (a: V3, to: V3): V3 => norm(sub(a, mul(to, dot(a, to))), norm(cross(to, Math.abs(to[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])));
export const turnV = (v: V3, k: V3, deg: number): V3 => {
  const c = Math.cos(deg * D), s = Math.sin(deg * D);
  return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c)));
};

/** Her body: long in the leg, narrow in the shoulder, a very long neck, a small head. */
const TALL = buildOf(76, 1.25, { shoulders: 0.84, chest: 0.8, depth: 0.84, waist: 0.56, hips: 0.86, legs: 1.0, arms: 0.98, trunk: 0.98, limbs: 0.62, pad: 1.4 });
export const NA_BODY: Build = { ...TALL, neck: TALL.neck * 1.5 };
export const NA_CANVAS = { w: 240, h: 220, ax: 116, ay: 172 };
export const NA_SPIN: Readonly<Record<string, number>> = { front: 0, toward: -45, frontL: -90, sideL: -135, backL: 180, away: 135, back: 90, side: 45 };

/** HOW SHE STANDS: her weight on her right leg, her chin raised; the scythe upright in her left hand at the height of her breast, her right hand low before her. */
export const NA_STAND: Partial<Bones> = {
  py: -1.2, yaw: -4, roll: 2.5, pitch: -1, twist: 5, bend: -4, side: -3, faceTurn: -3, faceUp: 4, faceTilt: 0,
  lhIn: 2, lhx: 11, lhy: 13.5, lhz: 50, le: 20, rhIn: 0, rhx: 9, rhy: -5, rhz: -21, re: 12, lfx: 5, lfz: 0,
};
export const standNa = (more: Partial<Bones> = {}): Skeleton => solve(NA_BODY, { ...standing(NA_BODY), ...NA_STAND, ...more });

export type CrownKind = 'swept' | 'tower' | 'hood';
export interface Look { crown: CrownKind; cloak: 'straight' | 'bell' | 'wide' }
export const LOOK: Look = { crown: 'swept', cloak: 'straight' };

const BONE = ramp7('#1c1436', '#3a2c56', '#6a5878', '#a08c98', '#d2c2b2', '#f4ead2', '#fffdf2');
const VELVET = ramp7('#05040f', '#0b0820', '#171038', '#2a1e58', '#4c3c88', '#8878c0', '#d6ccf4');
const LINING = ramp7('#0a1420', '#12282a', '#2a4426', '#5c7024', '#98a834', '#d2dc62', '#f8fab8');
const SATIN = ramp7('#05040f', '#0a0a1e', '#141634', '#262c56', '#4c5686', '#a2b0d8', '#f2f6ff');
const SKIN = ramp7('#2c2450', '#5a4a7a', '#9482a6', '#c8b8ca', '#e8dce2', '#fbf4f2', '#ffffff');
const STEEL = ramp7('#0e1230', '#222a52', '#3e4a78', '#6a7aa6', '#a6b6d6', '#e2ebf8', '#ffffff');
const WOOD = ramp7('#0c0818', '#1a1028', '#30203c', '#4c3450', '#745264', '#a88490', '#dcc4c0');

/** Where the scythe stands: its foot, its line, its blade. */
export const HAFT: readonly V3[] = [[13, 16.5, 0], [14.2, 16.2, 16], [13.6, 15.6, 34], [11.8, 14.6, 52], [10.6, 14.6, 72], [10.6, 15, 92], [12, 15.4, 108], [14, 15.6, 117]];

export function solidNa(s: Skeleton, look: Look = LOOK): Solid7 {
  const b = new Solid7();
  const velvet = b.stuff({ ramp: VELVET, gain: 1.7, lift: -0.04 });
  const lining = b.stuff({ ramp: LINING, gain: 1.4, lift: 0.0 });
  const satin = b.stuff({ ramp: SATIN, gain: 1.6, lift: -0.04 });
  const bone = b.stuff({ ramp: BONE, gain: 1.5, lift: 0.08 });
  const skin = b.stuff({ ramp: SKIN, gain: 1.1, lift: 0.18 });
  const steel = b.stuff({ ramp: STEEL, gain: 1.5, lift: 0.06 });
  const wood = b.stuff({ ramp: WOOD, gain: 1.4, lift: 0.0 });
  const [cf, cl, cu] = s.chest, [hf, hl, hu] = s.hips, [ff, fl, fu] = s.face;

  // --- THE GOWN ---
  const N = 12;
  const row = (c: V3, x: V3, y: V3, rx: number, ry: number): V3[] => ring(c, mul(x, rx), mul(y, ry), N);
  const knee = s.kneeL, toe = lerp3(s.toeL, s.toeR, 0.5);
  b.loft('gown', satin, [
    row(at3(s.neck, cu, -1), cf, cl, 3.4, 5.2), row(at3(s.neck, cu, -4, cf, 0.6), cf, cl, 4.6, 7.0), row(at3(s.ribs, cu, 1, cf, 0.4), cf, cl, 5.0, 6.0), row(s.waist, hf, hl, 3.8, 4.4), row(s.pelvis, hf, hl, 5.2, 6.6),
    row(lerp3(s.pelvis, knee, 0.5), hf, hl, 6.2, 7.4), row(at3(lerp3(s.kneeL, s.kneeR, 0.5), hf, 1), hf, hl, 6.6, 7.6), row([toe[0] - 2, toe[1], 10], hf, hl, 8.4, 9.2), row([toe[0] - 3, toe[1], 0.6], hf, hl, 11.5, 12.2),
  ]);
  b.loft('neck', skin, [ring(at3(s.neck, cu, -1.6), mul(cf, 2.8), mul(cl, 3.0), 8), ring(lerp3(s.neck, s.skull, 0.5), mul(cf, 2.1), mul(cl, 2.2), 8), ring(s.skull, mul(ff, 2.2), mul(fl, 2.3), 8)]);
  b.ball('head', skin, s.head, mul(ff, 5.4), mul(fl, 4.6), mul(fu, 6.4), 6, 10);

  // --- THE ARMS ---
  for (const S of ['L', 'R'] as const) {
    const sh = S === 'L' ? s.shoulderL : s.shoulderR, el = S === 'L' ? s.elbowL : s.elbowR, h = S === 'L' ? s.handL : s.handR;
    b.loft(`arm${S}`, satin, along([{ p: sh, x: 3, y: 3 }, { p: lerp3(sh, el, 0.5), x: 2.6, y: 2.6 }, { p: el, x: 2.3, y: 2.3 }, { p: lerp3(el, h, 0.8), x: 1.8, y: 1.8 }], cf, 7), { cap: [true, true] });
    b.ball(`hand${S}`, skin, h, mul(cf, 2.2), mul(cl, 2.0), mul(cu, 2.2), 3, 6);
  }

  // --- THE SCYTHE ---
  b.loft('haft', wood, along(HAFT.map((p) => ({ p, x: 1.95, y: 1.95 })), [1, 0, 0], 6), { cap: [true, true] });
  {
    const top = HAFT[HAFT.length - 1], P = (u: number, v: number): V3 => { // u 0..1 along the blade, v 0 its back, 1 its edge
      const x = -5 + 53 * u, z = 1.5 + 9.5 * Math.sin(Math.min(1, u * 1.15) * 1.7) - 26 * u ** 2.1, w = 12 * (1 - u ** 1.7) ** 0.8 * (u < 0.08 ? 0.45 + 7 * u : 1);
      return [top[0] + x, top[1], top[2] + z - w * v - 3];
    };
    const us = [0, 0.08, 0.2, 0.34, 0.48, 0.62, 0.76, 0.88, 1];
    for (const q of [1, -1]) b.loft('blade', steel, us.map((u) => [0, 0.5, 1].map((v) => at3(P(u, v), [0, 1, 0], q * (v < 1 ? 1.1 * (1 - u) : 0)))), { open: true });
  }

  // --- THE CLOAK ---
  {
    const zN = s.neck[2], C = look.cloak, wide = C === 'wide' ? 1.3 : C === 'bell' ? 1.12 : 1;
    // height, half depth, half breadth, where its left edge and its right edge hang (degrees from the front), how deep its folds
    const R: [number, number, number, number, number, number, number][] = [
      [zN + 0.6, 4.4, 5.2, 28, 332, 0, 0], [zN - 2.6, 6.4, 10.4, 60, 306, 0.2, -0.6], [zN - 9, 8.0, 12.6, 88, 282, 0.7, -1.4], [zN - 19, 9.6, 13.2 * wide, 92, 276, 1.4, -2.2], [zN - 31, 11.4, 14.4 * wide, 90, 276, 2.0, -3],
      [zN - 43, 13.4, 16.2 * wide, 86, 278, 2.6, -4.2], [zN - 54, 16, 18.6 * wide, 82, 280, 3.1, -6], [4, 19, 20.6 * wide, 80, 282, 3.4, -9], [0.8, 23, 22.6 * wide, 78, 284, 3.6, -14],
    ];
    const F = [0, 1, 0.9, -1, -0.9, 0.8, 1, -1, -1, 1, 0.9, -0.9, -1, 0.9, 1, -0.9, -1, 0.7, 0.9, 0];
    b.loft('cloak', velvet, R.map(([z, rx, ry, a0, a1, f, ox]) => F.map((k, j) => {
      const a = mixn(a0, a1, j / (F.length - 1)) * D, ca = Math.cos(a), sa = Math.sin(a), back = Math.max(0, -ca);
      return [s.pelvis[0] + (z > 40 ? (s.neck[0] - s.pelvis[0]) * (z - 40) / 25 : 0) + ca * (rx + f * k) + ox * back, s.pelvis[1] * 0.5 + sa * (ry + f * k), z] as V3;
    })), { open: true, back: lining });
    // its standing collar
    const J = 13, H = C === 'bell' ? 13 : C === 'wide' ? 6 : 10;
    const col = (k: number): V3[] => Array.from({ length: J }, (_, j) => { const u = (j / (J - 1)) * 2 - 1, a = (180 - u * 128) * D, h = H * k * (1 - 0.8 * Math.abs(u) ** 2.4), r = 4.8 + 3.8 * k; return at3(s.neck, cf, Math.cos(a) * r * 0.95 - 0.6, cl, Math.sin(a) * r * 1.05, cu, h - 0.4); });
    b.loft('collar', velvet, [col(1), col(0.5), col(0)], { open: true, back: lining });
  }

  // --- THE CROWN OF BONE ---
  const c = s.head;
  if (look.crown !== 'hood') {
    const T = look.crown === 'tower', top = T ? 30 : 25, lean = T ? -6 : -15;
    const ringAt = (k: number, off = 0): V3[] => {
      const cx = -0.8 + lean * k ** 1.15, cz = 1.4 + top * k - (T ? 0 : 1.5 * k * k), rx = mixn(6.4, T ? 8.6 : 10, k ** 1.3) + off, ry = mixn(5.4, T ? 8.8 : 9.8, k ** 1.2) + off, t = (mixn(24, T ? 4 : 30, k)) * D;
      const F: V3 = at3(mul(ff, Math.cos(t)), fu, Math.sin(t));
      return ring(at3(c, ff, cx, fu, cz), mul(F, rx), mul(fl, ry), 16);
    };
    b.loft('crown', bone, [ringAt(1), ringAt(0.75), ringAt(0.5), ringAt(0.25), ringAt(0)], {});
    // (the great spine up its back)
    for (let i = 0; i < 7; i++) { const k = i / 5.6, r = ringAt(Math.min(1.1, k), 0), p = r[8], n = norm(sub(p, mul(add(r[0], r[8]), 0.5))); b.block(`vert${i}`, bone, at3(p, n, 1.4), mul(n, 2.4), mul(fl, 2.4), mul(cross(n, fl), 1.7)); }
  } else {
    // (a hood of ribs: a spine behind her head, its ribs bowed forward round her like a shell)
    for (let i = 0; i < 6; i++) for (const q of [1, -1]) {
      const h = -6 + i * 5.6, w = [9, 12.5, 14, 13, 10, 6][i], pts = [0, 0.33, 0.66, 1].map((u) => at3(c, ff, -9 - i * 0.7 + 9 * u ** 1.6, fl, q * w * Math.sin(u * 1.9) ** 0.8, fu, h + 5 * u));
      b.loft(`rib${i}${q}`, bone, along(pts.map((p, j) => ({ p, x: 1.2, y: 2.4 - j * 0.3 })), ff, 5), { cap: [true, true] });
    }
    for (let i = 0; i < 8; i++) b.block(`vert${i}`, bone, at3(c, ff, -10.5 - i * 0.5, fu, -9 + i * 5), mul(ff, 2.2), mul(fl, 2.4), mul(fu, 2.2));
    b.ball('cap', satin, at3(c, ff, -1.6, fu, 1.6), mul(ff, 5.6), mul(fl, 5.2), mul(fu, 6.4), 5, 10);
  }
  return b;
}

export interface NaDrawn { px: Px; st: Stage; drawn: Drawn7 }
export function paintNa(b: Solid7, side: string, rim: string | null = WU_RIM): NaDrawn {
  const { w, h, ax, ay } = NA_CANVAS, st = turnedStage(stage('front', ax, ay, NA_CANVAS), NA_SPIN[side]);
  const drawn = paint7(b, st, [], w, h, rim);
  return { px: drawn.px, st, drawn };
}
export { len };
