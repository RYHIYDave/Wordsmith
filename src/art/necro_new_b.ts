// THE NECROMANCER, DESIGNED NEW, B: SHE WHO WEARS THE DRAGON. Standing still; nothing of her is in the game yet (docs/audit/2026-12-25/necromancer-new/B).
// WHO SHE IS: a cold, tall queen who raises the dead. Her crown is THE LONG SKULL OF A YOUNG DRAGON: its snout and its great fangs stand out over her brow,
// two thick horns sweep out and back from it; her own face is free under it, small, pale, proud, between two falls of black hair. Her cloak is heavy, wide,
// thrown open to her left; a mane of pale fur lies on her shoulders. In her left hand, its foot on the ground, THE SCYTHE, its point the way she looks.
// Painted as the bosses are: a solid of flat pieces under one light (art/anew_solid.ts), on the heroes' own bones (art/skeleton.ts), so that she can be posed.
// HOW SHE IS KEPT CALM (the owner, 25 Dec 2026, of a hero all specks and stripes: "His art style is closer to the old than the new"): every stuff is held to a
// few tones a good step apart (`steps`), no scrap of a tone is smaller than `whole` dots; folds, tufts and planes are few and large.
// Lengths are the heroes' (art/skeleton.ts): x the way she faces, y to her left, z up; 1 is a picture dot.
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import type { Drawn7, RGB } from './anew_solid';
import { add, buildOf, cross, dot, len, lerp3, mul, norm, solve, standing, sub } from './skeleton';
import type { Build, Posed, Skeleton, V3 } from './skeleton';
import { stage } from './skin';
import { WU_RIM, WU_SPIN, turnedStage } from './warrior_up';
import type { WuSide } from './warrior_up';

const D = Math.PI / 180;
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const mixn = (a: number, b: number, k: number): number => a + (b - a) * k;
const sm = (k: number): number => { const v = clamp(k); return v * v * (3 - 2 * v); };
const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => {
  let p = add(c, mul(x, a));
  if (y) p = add(p, mul(y, b));
  if (z) p = add(p, mul(z, d));
  return p;
};
const sq = (a: V3, to: V3): V3 => norm(sub(a, mul(to, dot(a, to))), norm(cross(to, Math.abs(to[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])));
/** A value by its place on a line of points, eased a little between them. */
const by = (t: number, k: readonly (readonly [number, number])[]): number => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t <= k[i][0]) { const [a, x] = k[i - 1], [b, y] = k[i], q = (t - a) / (b - a); return x + (y - x) * (0.5 * q + 0.5 * sm(q)); }
  return k[k.length - 1][1];
};

/** HER BODY: a head and a half over the others; small in the head, long in the neck and the leg, narrow. */
const TALL = buildOf(65, 1.2, { shoulders: 0.9, chest: 0.82, depth: 0.86, waist: 0.56, hips: 0.82, legs: 1.07, arms: 1.06, trunk: 0.92, limbs: 0.62, pad: 1.4 });
export const NB_BODY: Build = { ...TALL, neck: TALL.neck * 2.05 };
export const NB_CANVAS = { w: 240, h: 200, ax: 100, ay: 156 };

// --- WHAT SHE IS MADE OF: seven tones each, darkest first; violet, blue and wine in the shade ------------------------------------------------------
export interface Look { cloak: readonly RGB[]; lining: readonly RGB[]; gown: readonly RGB[] }
/** Old dry bone. */
const BONE = ramp7('#1f1536', '#463048', '#7e6064', '#b49478', '#dcc698', '#f8eecb', '#fffdf2');
/** What is seen in its holes. */
const HOLLOW = ramp7('#0b0720', '#0b0720', '#120b2a', '#1c1236', '#2a1c44', '#3c2a52', '#544060');
/** Winter fur. */
const FUR = ramp7('#191738', '#38365e', '#66648c', '#9c9ab8', '#cdcbda', '#f0eef0', '#ffffff');
const SKIN = ramp7('#33204e', '#664868', '#a07c94', '#d2acb4', '#f0d6d0', '#fdf2ea', '#ffffff');
const HAIR = ramp7('#05041a', '#090822', '#0f0e30', '#181a44', '#262c5e', '#3e4a86', '#7084b8');
/** Forged steel. */
const STEEL = ramp7('#0d1030', '#20284e', '#3e4a74', '#6c7c9e', '#a4b4ca', '#dfeaf2', '#ffffff');
/** The haft: wood that has lain in a bog. */
const WOOD = ramp7('#0e0920', '#1d142e', '#35263e', '#54404e', '#7e6462', '#b09480', '#e6d2b0');
const CYAN = ramp7('#0a3a5c', '#0f6484', '#189cb8', '#28d8ea', '#74f2f4', '#c8fffa', '#ffffff');
const INK = ramp7(...Array.from({ length: 7 }, () => '#0d0820'));
const LIPS = ramp7('#30102c', '#541a3a', '#7e2c48', '#a84a5c', '#cc7478', '#eaa49c', '#fcd4c4');

export const LOOKS: Record<string, Look> = {
  // raven black outside, mulberry silk within
  mulberry: { cloak: ramp7('#070618', '#0f0e2a', '#1c1c42', '#30345e', '#525c8a', '#93a4c8', '#eaf2fa'), lining: ramp7('#16081e', '#300e2c', '#541a3c', '#86304c', '#b85660', '#e29a86', '#fce0c4'), gown: ramp7('#15122e', '#2b2850', '#4e4c7c', '#7c7ca8', '#b0b2d0', '#e2e4f0', '#ffffff') },
};

/** What she holds, how she stands. */
export interface Pose { q: Posed; scythe: { x: number; y: number; h: number; az: number } }
/** Standing. `look`: how far her head is turned toward whoever sees her (degrees to her left), as every hero's is a little. */
export function restPose(look = 0): Pose {
  const b = NB_BODY, scythe = { x: 16, y: 9.5, h: 94, az: 13 };
  return {
    scythe,
    q: { ...standing(b), yaw: 0, twist: 3, bend: -2, faceTurn: look, faceUp: 2, lhIn: 2, lhx: scythe.x + 0.2, lhy: scythe.y + 0.7, lhz: 45, le: 26, rhIn: 0, rhx: 4, rhy: -1, rhz: -22, re: 8 } as Posed,
  };
}

/** THE SCYTHE'S LINES: its haft from its foot to its head, a little bent as real ones are; its blade's back and its edge. */
function scytheOf(o: Pose['scythe']): { haft: (k: number) => V3; back: (k: number) => V3; edge: (k: number) => V3; flat: V3 } {
  const haft = (k: number): V3 => [o.x - 2.4 * Math.sin(k * Math.PI * 1.1) + 5.5 * k, o.y + 1.5 * k, k * o.h];
  const top = haft(1), long = 53, ca = Math.cos(o.az * D), sa = Math.sin(o.az * D), P = (x: number, z: number): V3 => [top[0] + ca * x, top[1] + sa * x, top[2] + z];
  const bk = (k: number): [number, number] => [-3.6 + long * k, 1.4 + 7.2 * Math.sin(Math.min(1, k * 1.7) * Math.PI * 0.5) - 30 * (clamp(k - 0.12) / 0.88) ** 2.1];
  const wide = (k: number): number => 13 * (1 - k ** 1.55) * (1 - 0.14 * clamp(1 - k / 0.1)) + 0.2;
  const back = (k: number): V3 => P(...bk(k));
  const edge = (k: number): V3 => { const p = bk(k), q = bk(Math.min(1, k + 0.02)), r = bk(Math.max(0, k - 0.02)), d = Math.hypot(q[0] - r[0], q[1] - r[1]) || 1, w = wide(k); return P(p[0] + ((q[1] - r[1]) / d) * w, p[1] - ((q[0] - r[0]) / d) * w); };
  return { haft, back, edge, flat: [-sa, ca, 0] };
}

/** HER, as a solid. */
export function solidOf(p: Pose = restPose(), look: Look = LOOKS.mulberry): { b: Solid7; s: Skeleton } {
  const b = new Solid7(), B = NB_BODY, s = solve(B, p.q);
  b.sun = 0.56;
  const [cf, cl, cu] = s.chest, [hf, hl, hu] = s.hips;
  // --- the stuffs ---
  const cloak = b.stuff({ ramp: look.cloak, gain: 1.5, lift: -0.2, steps: [0, 1, 2, 3, 4, 5, 6], whole: 9 });
  const lining = b.stuff({ ramp: look.lining, gain: 1.4, lift: 0.1, steps: [0, 1, 2, 3, 4, 5, 5], whole: 8 });
  const gown = b.stuff({ ramp: look.gown, gain: 1.5, lift: 0.02, steps: [0, 1, 2, 3, 4, 5, 6], whole: 8 });
  const fur = b.stuff({ ramp: FUR, gain: 1.45, lift: -0.11, steps: [1, 1, 2, 3, 4, 5, 6], whole: 7 });
  const bone = b.stuff({ ramp: BONE, gain: 1.45, lift: -0.1, steps: [1, 1, 2, 3, 4, 5, 6], whole: 5, edge: true });
  const horn = b.stuff({ ramp: BONE, gain: 1.5, lift: -0.15, steps: [1, 1, 2, 3, 4, 5, 6], whole: 6, edge: true });
  const hollow = b.stuff({ ramp: HOLLOW, takes: 0.4 });
  const skin = b.stuff({ ramp: SKIN, gain: 1.2, lift: 0.18, least: 2, whole: 4, takes: 0.6 });
  const face = b.stuff({ ramp: SKIN, gain: 0.95, lift: 0.22, least: 2, whole: 3, takes: 0.35 });
  const throat = b.stuff({ ramp: SKIN, gain: 1.1, lift: 0.02, least: 1, whole: 5 });
  const hair = b.stuff({ ramp: HAIR, gain: 1.4, lift: -0.16, steps: [0, 0, 2, 2, 4, 4, 5], whole: 6 });
  const steel = b.stuff({ ramp: STEEL, gain: 1.5, lift: 0.04, whole: 6, steps: [0, 1, 2, 3, 4, 5, 6] });
  const wood = b.stuff({ ramp: WOOD, gain: 1.6, lift: -0.02, steps: [0, 1, 2, 3, 4, 5, 6], whole: 5 });
  const edge = b.stuff({ ramp: CYAN, takes: 0, glows: true, bold: 1.7, paint: (_u, _v, t) => 4 - t });
  const flat = (r: typeof HAIR, tone: number, glows = false): number => b.stuff({ ramp: r, takes: 0, glows, bold: 1.7, paint: (_u, _v, t) => tone - t });
  const ink = flat(INK, 0), lips = flat(LIPS, 2), lips2 = flat(LIPS, 3), iris = flat(CYAN, 4, true), shade = flat(SKIN, 2);

  // --- THE GOWN: close to the waist, then straight down, a few long folds; it only touches the ground ----------------------------------------------
  {
    // (three long folds before, one behind each hip; nothing between them)
    const A = [-160, -112, -84, -58, -30, -6, 20, 48, 78, 112, 160, 180], G = [0, 1, -0.6, 1, -0.7, 1, -0.6, 1, -0.6, 0.8, 0, 0], g0 = lerp3(s.hipL, s.hipR, 0.5);
    const row = (c: V3, fx: V3, fy: V3, rx: number, ry: number, k: number): V3[] => A.map((a, i) => at3(c, fx, Math.cos(a * D) * rx * (1 + k * G[i]), fy, Math.sin(a * D) * ry * (1 + k * G[i])));
    b.loft('gown', gown, [
      row(at3(s.neck, cu, -1.6, cf, 0.3), cf, cl, 3.2, 4.8, 0), row(at3(s.neck, cu, -4.8, cf, 0.8), cf, cl, 4.8, 6.2, 0), row(at3(s.ribs, cu, 0.2, cf, 0.4), cf, cl, 4.2, 5.0, 0),
      row(at3(s.waist, hu, 0.6), hf, hl, 3.2, 3.8, 0), row(at3(s.pelvis, hu, 0.6), hf, hl, 4.8, 6.0, 0.02),
      row([g0[0] + 0.2, g0[1], 26], hf, hl, 5.8, 6.8, 0.05), row([g0[0] + 0.8, g0[1], 12], hf, hl, 7.6, 8.4, 0.12), row([g0[0] + 1.6, g0[1], 2.6], hf, hl, 10.6, 11.2, 0.15), row([g0[0] + 2, g0[1], 0.3], hf, hl, 12.6, 13, 0.15),
    ]);
  }

  // --- THE CLOAK: five great folds from the shoulders to the ground and beyond; its right half falls before her arm, its left is thrown back ----------
  // (each point of a ring: where round her at the hem, how far out, and what it is: 1 a fold's back, 0 between two; -1 its own edge)
  const HEM: readonly (readonly [number, number, number])[] = [
    [-60, 1.08, -1], [-70, 1.16, 1], [-84, 1.1, 1], [-93, 0.8, 0], [-98, 0.8, 0], [-108, 1.1, 1], [-122, 1.18, 1], [-138, 1.1, 1], [-148, 0.8, 0], [-153, 0.8, 0], [-164, 1.12, 1], [-180, 1.2, 1], [-196, 1.12, 1],
    [-207, 0.82, 0], [-212, 0.82, 0], [-223, 1.14, 1], [-238, 1.24, 1], [-252, 1.16, 1], [-262, 0.94, 0], [-268, 0.96, 0], [-280, 1.24, 1], [-294, 1.28, 1], [-308, 1.24, -1],
  ];
  {
    const T = [0, 0.05, 0.12, 0.22, 0.36, 0.52, 0.68, 0.82, 0.93, 1], n = HEM.length, c0 = lerp3(s.shoulderL, s.shoulderR, 0.5);
    const aR = (t: number): number => by(t, [[0, -24], [0.12, -50], [0.5, -72], [1, -60]]), aL = (t: number): number => by(t, [[0, -326], [0.12, -276], [0.5, -268], [1, -308]]);
    const rows = T.map((t) => HEM.map(([a0, f0], j): V3 => {
      const u = (a0 - HEM[0][0]) / (HEM[n - 1][0] - HEM[0][0]), a = (aR(t) + u * (aL(t) - aR(t))) * D, dp = by(t, [[0, 0], [0.12, 0.22], [0.36, 0.55], [1, 1]]), f = 1 + (f0 - 1) * dp;
      const X = by(t, [[0, 4.8], [0.12, 7.4], [0.36, 9.4], [0.68, 12.4], [1, 17.6]]), Y = by(t, [[0, 7.8], [0.12, 10.6], [0.36, 11.8], [0.68, 14.2], [1, 18.6]]);
      const back = Math.max(0, -Math.cos(a)) ** 1.5, train = 21 * back * clamp((t - 0.38) / 0.62) ** 2;
      const z = by(t, [[0, c0[2] + 1.2], [0.12, c0[2] - 5], [0.36, 35], [0.68, 16], [0.93, 1.8], [1, 0.4]]);
      return [-1 + Math.cos(a) * X * f - train, Math.sin(a) * Y * f, z];
    }));
    b.loft('cloak', cloak, rows.map((r) => [...r].reverse()), { open: true, back: lining, dk: (i, j0) => { const j = n - 2 - j0, a = HEM[j][2], c = HEM[j + 1][2]; return a === 0 && c === 0 ? -0.34 : a === 1 && c === 1 ? 0.06 : -0.05; } });
  }

  // --- THE FUR: a mane of broad tufts, two rows of them over a roll, open before her throat ------------------------------------------------------------
  {
    const c = at3(s.neck, cu, -3.4, cf, -0.6), P = (deg: number, r: number, z: number): V3 => at3(c, cf, Math.cos(deg * D) * r * 0.86, cl, Math.sin(deg * D) * r * 1.04, [0, 0, 1], z + 1.4 * Math.max(0, -Math.cos(deg * D)));
    const A = Array.from({ length: 19 }, (_, j) => -36 - (j / 18) * 288);
    b.loft('roll', fur, [A.map((a) => P(a, 4.6, 0.6)), A.map((a) => P(a, 7.2, 2.6)), A.map((a) => P(a, 9.8, 0.4)), A.map((a) => P(a, 11, -4))], { open: true, dk: () => -0.1 });
    const tuft = (name: string, deg: number, r: number, z: number, long: number, w: number, thick: number, out: number, dk = 0): void => {
      const o = norm([Math.cos(deg * D) * 0.9 * cf[0] + Math.sin(deg * D) * cl[0], Math.cos(deg * D) * 0.9 * cf[1] + Math.sin(deg * D) * cl[1], 0]), a: V3 = norm(cross([0, 0, 1], o)), d = norm(add(mul(o, out), [0, 0, -1])), nn = cross(a, d), p0 = P(deg, r, z);
      const n0 = dot(nn, o) < 0 ? mul(nn, -1) : nn, R = (k: number, ww: number, t: number, sway = 0): V3[] => [at3(p0, d, long * k, a, -ww * w + sway, n0, 0), at3(p0, d, long * k, a, sway * 0.6, n0, t * thick), at3(p0, d, long * k, a, ww * w + sway, n0, 0)];
      b.loft(name, fur, [R(-0.1, 0.6, 0.6), R(0.32, 1, 1), R(0.74, 0.62, 0.7, w * 0.16), R(1, 0.06, 0.1, w * 0.36)], { open: true, dk: () => dk });
    };
    for (let i = 0; i < 10; i++) tuft(`low${i}`, -46 - i * 29.8, 10.2, -1.4, 9.2 + (i % 2) * 1.6, 4.1, 2.0, 0.34, i % 2 ? -0.03 : 0.02);
    for (let i = 0; i < 9; i++) tuft(`up${i}`, -34 - i * 36.4, 7.0, 2.4, 7.4 + ((i + 1) % 2) * 1.2, 3.9, 1.9, 0.85, i % 2 ? 0.02 : -0.02);
  }

  // --- HER LEFT ARM, out from under the fur to the scythe ---------------------------------------------------------------------------------------------
  const sc = scytheOf(p.scythe);
  {
    const sh = s.shoulderL, el = s.elbowL, hd = s.handL, ud = norm(sub(el, sh)), fd = norm(sub(hd, el)), ref: V3 = sq([0, 0, 1], fd);
    b.loft('sleeve', gown, along([{ p: at3(sh, ud, -1), x: 2.6, y: 2.6 }, { p: lerp3(sh, el, 0.5), x: 2.4, y: 2.4 }, { p: el, x: 2.3, y: 2.3 }, { p: lerp3(el, hd, 0.5), x: 2.0, y: 2.0 }, { p: at3(hd, fd, -2.4), x: 1.8, y: 1.8 }], ref, 6), { cap: [true, true] });
    // (her fist closed round the haft)
    const h0 = sc.haft(hd[2] / p.scythe.h), up = norm(sub(sc.haft(hd[2] / p.scythe.h + 0.05), h0)), to = sq(sub(h0, el), up), side = cross(up, to);
    b.loft('hand', skin, along([{ p: at3(hd, fd, -2.6), x: 1.5, y: 1.4 }, { p: at3(h0, to, -2.6, side, 0.6), x: 2.2, y: 1.5 }], up, 5), { cap: [true, true] });
    const Q = (deg: number, r: number, h: number): V3 => at3(h0, to, -Math.cos(deg * D) * r, side, Math.sin(deg * D) * r, up, h);
    for (let i = 0; i < 4; i++) {
      const h = 2.7 - i * 1.75;
      b.loft(`finger${i}`, skin, along([30, 80, 130, 178].map((d, j) => ({ p: Q(d * 1, 2.9 - j * 0.1, h - j * 0.12), x: 0.95, y: 1.0 })), up, 4, 45), { cap: [true, true], dk: () => (i % 2 ? -0.06 : 0.05) });
    }
    b.loft('thumb', skin, along([-20, -70, -120].map((d, j) => ({ p: Q(d, 2.8, 2.6 + j * 0.7), x: 1.0, y: 1.0 })), up, 4, 45), { cap: [true, true] });
  }

  // --- THE SCYTHE ------------------------------------------------------------------------------------------------------------------------------------
  {
    const { haft, back, edge: ed } = sc, K = [0.004, 0.12, 0.25, 0.4, 0.55, 0.7, 0.85, 1.02];
    b.loft('haft', wood, along(K.map((k) => ({ p: haft(k), x: 1.75, y: 1.75 })), [1, 0, 0], 6, 30), { cap: [true, true] });
    // (iron at its foot and where the blade is let into its head)
    b.loft('shoe', steel, along([{ p: haft(0), x: 1.2, y: 1.2 }, { p: haft(0.02), x: 2.2, y: 2.2 }, { p: haft(0.075), x: 2.2, y: 2.2 }], [1, 0, 0], 6, 30), { cap: [true, true], dk: () => -0.08 });
    b.loft('collar', steel, along([{ p: haft(0.9), x: 2.3, y: 2.3 }, { p: haft(0.93), x: 2.8, y: 2.8 }, { p: haft(1.0), x: 2.9, y: 2.9 }, { p: haft(1.035), x: 1.8, y: 1.8 }], [1, 0, 0], 6, 30), { cap: [true, true] });
    const nB = 14, ks = Array.from({ length: nB + 1 }, (_, i) => i / nB), P = (k: number, f: number, y: number): V3 => at3(lerp3(back(k), ed(k), f), sc.flat, y * (1 - k * 0.7));
    for (const S of [1, -1]) {
      b.loft(`spine${S}`, steel, ks.map((k) => [P(k, 0, 0), P(k, 0.04, S * 1.5), P(k, 0.24, S * 1.3)]), { open: true, dk: () => 0.02 });
      b.loft(`blade${S}`, steel, ks.map((k) => [P(k, 0.24, S * 1.0), P(k, 0.66, S * 0.8)]), { open: true, dk: () => -0.1 });
      b.loft(`bevel${S}`, steel, ks.map((k) => [P(k, 0.66, S * 0.8), P(k, 0.93, S * 0.2)]), { open: true, dk: () => 0.16 });
      b.loft(`edge${S}`, edge, ks.map((k) => [P(k, 0.9, S * 0.3), P(k, 1.0, 0)]), { open: true });
    }
    b.glows.push({ a: ed(0.05), b: ed(0.5), r: 9, k: 0.8 }, { a: ed(0.5), b: ed(1), r: 9, k: 0.8 });
  }

  // --- HER HEAD ----------------------------------------------------------------------------------------------------------------------------------------
  const [f, l, u] = s.face, hc = s.head, K = 0.93;
  const H = (x: number, y: number, z: number): V3 => at3(hc, f, x * K, l, y * K, u, z * K);
  {
    b.loft('neck', throat, along([{ p: at3(s.neck, cu, -2.6, cf, 0.4), x: 2.5, y: 2.7 }, { p: lerp3(s.neck, s.skull, 0.5), x: 2.0, y: 2.1 }, { p: at3(s.skull, u, 1.4, f, 0.2), x: 2.2, y: 2.2 }], cf, 8, 22.5), {});
    b.loft('breast', skin, [[at3(s.neck, cl, 4.4, cf, 1.4, cu, -1.2), at3(s.neck, cf, 3.2, cu, -1.0), at3(s.neck, cl, -4.4, cf, 1.4, cu, -1.2)], [at3(s.neck, cl, 2.6, cf, 4.9, cu, -4.4), at3(s.neck, cf, 6.2, cu, -5.8), at3(s.neck, cl, -2.6, cf, 4.9, cu, -4.4)]], { open: true });
    // (chin, jaw, mouth, cheekbone, eye, brow, hairline: how far forward and how wide its front, its cheek, its ear)
    const Z = [[-8.6, 5.3, 1.1, 4.0, 1.7, 1.5, 2.0], [-6.6, 6.0, 1.8, 3.8, 3.3, 0.2, 4.2], [-3.6, 6.3, 2.3, 3.6, 4.6, -0.6, 5.2], [-0.6, 6.0, 2.7, 3.6, 5.6, -0.8, 5.7], [2.4, 5.9, 3.0, 3.6, 5.4, -0.8, 5.7], [5.6, 5.5, 2.8, 3.2, 4.8, -0.8, 5.4], [7.2, 4.6, 2.2, 2.6, 3.8, -0.8, 4.6]];
    b.loft('face', face, Z.map(([z, xf, wf, xc, wc, xe, we]) => [H(xe, we, z), H(xc, wc, z), H(xf, wf, z), H(xf, -wf, z), H(xc, -wc, z), H(xe, -we, z)]), { open: true, dk: (i, j) => (i < 2 && (j === 1 || j === 3) ? -0.1 : 0) - (i < 1 ? 0.1 : 0) });
    b.tri('face', face, H(1.5, 2.0, -8.6), H(5.3, 0, -8.7), H(1.5, -2.0, -8.6), -0.3);
    b.tri('nose', face, H(6.3, 0.5, 2.6), H(8.0, 0, -2.0), H(6.3, 1.3, -2.5), 0.05);
    b.tri('nose', shade, H(6.3, -0.5, 2.6), H(8.0, 0, -2.0), H(6.3, -1.3, -2.5));
    b.tri('nose', shade, H(6.3, 1.3, -2.5), H(8.0, 0, -2.0), H(6.3, -1.3, -2.5));
    for (const S of [1, -1]) {
      const q = (y: number, z: number, o = 0.35): V3 => H((y < 3 ? 6.0 : 6.0 - (y - 3) * 0.95) + o, S * y, z);
      b.loft('eye', ink, [[q(0.9, -0.1), q(0.9, 1.1)], [q(2.9, -0.8), q(2.9, 2.2)], [q(4.9, 0.8), q(5.4, 2.8)]], { open: true });
      b.quad('iris', iris, q(2.3, 0.0, 0.8), q(3.7, 0.0, 0.8), q(3.7, 1.4, 0.8), q(2.3, 1.4, 0.8));
      b.quad('brow', ink, q(1.2, 3.4), q(5.0, 5.0), q(5.1, 5.9), q(1.2, 4.4));
    }
    b.quad('lips', lips2, H(6.8, 1.9, -5.1), H(7.0, 0, -4.4), H(7.0, 0, -6.2), H(6.7, 0.9, -6.0));
    b.quad('lips', lips, H(6.8, -1.9, -5.1), H(6.7, -0.9, -6.0), H(7.0, 0, -6.2), H(7.0, 0, -4.4));
  }

  // THE HAIR: black, smooth, beside her face and down behind her neck into the fur
  {
    const Hr = (z: number, fr: number, bk: number, w: number, o2 = 0): V3[] => Array.from({ length: 12 }, (_, j) => { const a = ((j + 0.5) / 12) * Math.PI * 2, cx = Math.cos(a); return H(o2 + (cx > 0 ? cx * fr : cx * bk), Math.sin(a) * w, z); });
    b.loft('hair', hair, [Hr(-15, 0.6, 4.2, 5.2, -3.4), Hr(-8, 0.4, 5.2, 5.4, -2.6), Hr(-2.6, 0.5, 6.2, 6.2, -1.2), Hr(1.5, 0.9, 7.0, 6.6, -0.6), Hr(5.0, 3.2, 7.0, 6.2), Hr(6.9, 5.6, 6.2, 5.6), Hr(8.8, 3.6, 4.6, 4.0)], { cap: [true, true] });
    for (const S of [1, -1]) b.loft(`lock${S}`, hair, along([{ p: H(1.6, S * 6.0, 4.6), x: 1.2, y: 1.4 }, { p: H(0.2, S * 6.6, -2), x: 1.5, y: 2.0 }, { p: H(-1.6, S * 6.4, -9), x: 1.6, y: 2.4 }, { p: H(-2.4, S * 7.0, -15), x: 1.4, y: 2.2 }], f, 6, 30), { cap: [true, true] });
  }

  // --- THE DRAGON'S SKULL, her crown: snout, fangs, the dark holes of its eyes; two horns out and back from its brows ---------------------------------
  {
    const pitch = 12 * D, F = norm(add(mul(f, Math.cos(pitch)), mul(u, Math.sin(pitch)))), U = norm(cross(F, l)), O = at3(hc, f, -0.6, u, 8.4);
    const P = (x: number, y: number, z: number): V3 => at3(O, F, x, l, y, U, z);
    // (from its nape to its beak: half as wide as it is at its lower edge and how high that lies, at the cheek, and along the roof; the ridge down its middle)
    const ST: readonly (readonly number[])[] = [
      [-9.4, 3.4, -1.6, 4.6, 0.6, 2.2, 4.8, 5.2], [-5, 6.0, -2.4, 7.4, 0.6, 3.2, 7.4, 8.0], [-0.6, 6.4, -1.6, 7.8, 0.9, 3.0, 8.4, 8.8], [4.2, 5.0, -0.4, 6.2, 1.4, 2.2, 7.0, 7.4],
      [8.4, 3.8, 0.2, 4.6, 1.6, 1.7, 5.4, 5.8], [12.4, 3.3, 0.2, 4.0, 1.6, 1.5, 4.8, 5.2], [15.4, 3.2, 0, 3.9, 1.7, 1.5, 5.4, 5.8], [17.8, 2.2, -1.2, 2.7, 0.6, 1.0, 4.0, 4.2], [19.2, 0.8, -3.4, 1.1, -1.8, 0.5, 1.4, 1.4],
    ];
    b.loft('skull', bone, ST.map(([x, wb, zb, ws, zs, wt, zt, zr]) => [P(x, wb, zb), P(x, ws, zs), P(x, wt, zt), P(x, 0, zr), P(x, -wt, zt), P(x, -ws, zs), P(x, -wb, zb)]), { cap: [true, true], dk: (_i, j) => (j === 6 ? -0.25 : j === 0 || j === 5 ? -0.06 : 0) });
    /** A point on its side: how far along, how high up the roof of it (0 the cheek, 1 the edge of the crown), a little off it. */
    const on = (S: number, x: number, v: number, o = 0.4): V3 => {
      let i = 0;
      while (i < ST.length - 2 && ST[i + 1][0] < x) i++;
      const a = ST[i], c = ST[i + 1], k = clamp((x - a[0]) / (c[0] - a[0])), g = (n: number): number => mixn(a[n], c[n], k);
      const w = mixn(g(3), g(5), v), z = mixn(g(4), g(6), v), n = norm([0, g(6) - g(4), g(3) - g(5)]);
      return P(x, S * (w + o * n[1]), z + o * n[2]);
    };
    const pit = (name: string, S: number, pts: readonly (readonly [number, number])[], deep = 0): void => {
      const q = pts.map(([x, v]) => on(S, x, v)), c = pts.reduce((a, p1) => [a[0] + p1[0] / pts.length, a[1] + p1[1] / pts.length] as [number, number], [0, 0] as [number, number]), m = on(S, c[0], c[1], 0.4 - deep);
      q.forEach((p1, i) => b.tri(name, hollow, m, p1, q[(i + 1) % q.length]));
    };
    for (const S of [1, -1]) {
      // the hole of its eye, long and aslant under the brow; the one before it; its nostril
      pit(`socket${S}`, S, [[5.2, 0.14], [4.6, 0.5], [1.4, 0.82], [-2.6, 0.86], [-3.4, 0.4], [-1.6, 0.02], [2.2, 0.0]]);
      pit(`hole${S}`, S, [[7.2, 0.14], [7.4, 0.7], [9.6, 0.74], [10.6, 0.2]]);
      pit(`nostril${S}`, S, [[14.2, 0.42], [14.6, 0.95], [16.6, 0.9], [17, 0.4]]);
      // the heavy brow over it
      b.loft(`ridge${S}`, bone, along([{ p: P(6.4, S * 2.2, 6.6), x: 0.7, y: 0.8 }, { p: P(3.0, S * 3.4, 8.2), x: 1.2, y: 1.3 }, { p: P(-1.2, S * 4.6, 9.0), x: 1.6, y: 1.8 }, { p: P(-5, S * 5.4, 8.4), x: 1.7, y: 2.0 }], U, 6), { cap: [true, true] });
      // the horn: out of its sheath, back in one line with the snout, its end turned up
      const HN: readonly (readonly [number, number, number, number])[] = [[-3, 4.4, 5.6, 3.2], [-7, 7.0, 7.4, 3.7], [-12, 10.4, 7.6, 3.4], [-17, 13.4, 7.6, 2.9], [-21.6, 15.2, 9.2, 2.2], [-24.8, 15.0, 12.6, 1.4], [-26.2, 13.4, 16.6, 0.3]];
      b.loft(`horn${S}`, horn, along(HN.map(([x, y, z, r]) => ({ p: P(x, S * y, z), x: r, y: r * 0.94 })), U, 6, 30), { cap: [true, true] });
      // the spur of its cheek, swept back under the horn
      b.loft(`spur${S}`, bone, along([{ p: P(-2.4, S * 5.6, -0.2), x: 2.4, y: 1.2 }, { p: P(-7, S * 7.2, -0.8), x: 2.3, y: 1.3 }, { p: P(-11.4, S * 8.8, -2.2), x: 1.5, y: 1.0 }, { p: P(-15, S * 9.8, -3.2), x: 0.3, y: 0.3 }], U, 5), { cap: [true, true] });
      // two teeth a side: a fang under the beak, a tusk by her temple
      const fang = (nm: string, x: number, y: number, z: number, long: number, r: number, fw: number): void => b.loft(`${nm}${S}`, bone, along([{ p: P(x, S * y, z + 1), x: r, y: r * 0.9 }, { p: P(x + fw, S * (y + 0.4), z - long * 0.45), x: r * 0.86, y: r * 0.8 }, { p: P(x + fw * 0.2 - 0.6, S * (y + 0.2), z - long), x: 0.35, y: 0.35 }], F, 5), { cap: [true, true], dk: () => 0.08 });
      fang('fang', 14.6, 2.9, 0.2, 5.4, 1.7, 0.4);
      fang('tusk', 9.4, 3.3, 0.2, 3.2, 1.5, 0.2);
    }
    // (a blunt spur on its nose)
    b.loft('spike', bone, along([{ p: P(12.4, 0, 4.4), x: 2.2, y: 1.3 }, { p: P(14.2, 0, 6.8), x: 1.4, y: 1.0 }, { p: P(15.0, 0, 8.6), x: 0.35, y: 0.35 }], F, 5), { cap: [true, true] });
  }
  void len; void mixn;
  return { b, s };
}

/** HER, seen from a side. */
export function paintB(side: WuSide, o: { pose?: Pose; look?: Look; rim?: string | null; canvas?: typeof NB_CANVAS } = {}): Drawn7 {
  const C = o.canvas ?? NB_CANVAS, { spin, camera } = WU_SPIN[side], st = turnedStage(stage(camera, C.ax, C.ay, C), spin);
  const seen = Math.atan2(st.eye[1], st.eye[0]) / D, turn = Math.abs(seen) < 100 ? seen * 0.3 : 0;
  return paint7(solidOf(o.pose ?? restPose(turn), o.look).b, st, [], C.w, C.h, o.rim === undefined ? WU_RIM : o.rim);
}
