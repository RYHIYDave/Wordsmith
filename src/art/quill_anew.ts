// THE QUILL PAINTED ANEW: the second of floor 13's pair (the other: art/scraper_anew.ts), as a solid of flat pieces under one light (art/anew_solid.ts). How it
// MOVES is art/quill_anew_moves.ts; the bake, tools/pair_anew_bake.ts. In the game behind PAIR_ANEW (godot/scripts/pair_anew.gd), off.
// WHO IT IS stays (his words: docs/mockups/act2_pair): one of a double boss, a beast; a heron, twice the knight's height, that makes no sound at all.
// WHAT IS NEW: A HERON OF WHITE LINEN (a quill is a feather: the name stands). Each feather is a long strip of bleached cloth, folded down its middle; where the sun
// is behind them they are gold and their ribs stand dark. Its neck is wound with it, sewn shut down the front in black. Its legs are wet to the thigh with black
// dye. ITS BEAK IS A STEEL NEEDLE, an eye near its root, and a black thread runs from it. As it dies one thread is pulled, and it is strips of linen on the wind.
import { hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { Solid7, along, paint7, ring } from './anew_solid';
import { stage } from './skin';
import type { PaintView } from './skin';
import { add, cross, dot, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { worldOf } from './quill';
import type { QlPose } from './quill';
import type { Painted7 } from './scraper_anew';
import { BURN, D, DYE, FEATHER, LINEN, PINKED, STEEL, SUNNED, THREAD, at3, clamp, mixn, sq, strip, through, turn } from './pair_anew_kit';

export const QA_CANVAS = { w: 760, h: 760, ax: 380, ay: 560 } as const;

export interface QaPose extends QlPose {
  /** How far each wing's outer half is behind its inner (degrees, up), and how far both are swept forward (degrees). */
  bend: number;
  sweep: number;
}
export interface QaFrame {
  P: QaPose;
  /** What hangs from it (LINES): its crest, the lappets on its breast, its thread's loop and its thread's end. */
  hung: readonly (readonly V3[])[];
  /** Its death: how far it has come undone (0 whole, 1 gone), and how long the strips have flown (seconds since it began). */
  undone: number;
  since: number;
  /** Something of the fight's on it: the sheet it is blind under, the net it is tied up in. */
  worn?: (b: Solid7, W: (p: V3) => V3) => void;
}

/** From the top of its neck to its needle's point: a sixth longer than the nib of before. */
export const HEAD_TO_TIP = 41.5;
/** Where its needle's point is, over the floor. */
export function pointOf(P: QlPose): V3 { const h = headOf(P); return worldOf(P, at3(h.c, h.f, HEAD_TO_TIP)); }
const TILT = -20 * D;
const fx: V3 = [Math.cos(TILT), 0, -Math.sin(TILT)], fy: V3 = [0, 1, 0], fz: V3 = [Math.sin(TILT), 0, Math.cos(TILT)];
const HIP: V3 = [-1, 4.6, -9];

export function headOf(P: QlPose): { c: V3; f: V3; l: V3; u: V3 } {
  const h = P.neck[P.neck.length - 1], p = P.headPitch * D, y = P.headYaw * D;
  const f: V3 = [Math.cos(p) * Math.cos(y), Math.cos(p) * Math.sin(y), -Math.sin(p)], l = norm(cross([0, 0, 1], f), [0, 1, 0]);
  return { c: h, f, l, u: norm(cross(f, l)) };
}
/** The needle's eye, over the floor. */
export function needleEye(P: QlPose): V3 { const h = headOf(P); return worldOf(P, at3(h.c, h.f, 14.5)); }

/** What hangs from it: where each is made fast, how many lengths of how much, how wide. */
export const QA_HANGS: readonly { n: number; seg: number; w: number; root: (P: QaPose) => V3; end?: (P: QaPose) => V3; stiff?: number; heavy?: number }[] = [
  ...[-1, 0, 1].map((k) => ({ n: 6, seg: 4.2, w: 3.4, stiff: 0.05, heavy: 2, root: (P: QaPose): V3 => { const h = headOf(P); return worldOf(P, at3(h.c, h.f, -2.5, h.l, k * 2, h.u, 3.4)); } })),
  ...[-1, 0, 1].map((k) => ({ n: 6, seg: 4.2, w: 5.4, root: (P: QaPose): V3 => worldOf(P, at3(P.neck[1], [1, 0, 0], 3.4, fy, k * 5, [0, 0, 1], k ? 1 : -2)) })),
  { n: 21, seg: 4.6, w: 0, root: needleEye, end: (P: QaPose): V3 => worldOf(P, [15, -6, 6]) },
];

/** A feather: its rows of points (three across), root to tip. */
type Rows = V3[][];

export function quillSolid(fr: QaFrame): Solid7 {
  const { P } = fr;
  const b = new Solid7();
  b.fire = PINKED;
  const W = (p: V3): V3 => worldOf(P, p), O = W([0, 0, 0]), T = (v: V3): V3 => sub(W(v), O);
  const steelP = b.stuff({ ramp: STEEL, gain: 1.8, lift: 0.08 }), dyeP = b.stuff({ ramp: DYE, gain: 1.6, gloss: 0.95, shine: 2 }), black = b.stuff({ ramp: THREAD, takes: 0.4, bold: 2 });
  // (a feather of cloth: its rib dark down the middle, a crease across it here and there; its end soaked in the vat, some more, some less)
  const cloth = (seed: number, soak: number) => (u: number, v: number, t: number): number | readonly [number, number] => {
    if (soak && u > 1 - soak * (0.7 + 0.6 * hash(Math.floor(v * 4), seed, 2))) return [dyeP, clamp(t - 1, 0, 5)];
    if (Math.abs(v - 0.5) < 0.09 && u > 0.05) return t > 3 ? -2 : -1;
    return 0;
  };
  const featherM = [0, 1, 2, 3].map((i) => b.stuff({ ramp: FEATHER, gain: 1.2, lift: 0.17, least: 2, whole: 5, bold: 1.1, paint: cloth(i, 0) }));
  const tipM = [0, 1, 2, 3].map((i) => b.stuff({ ramp: FEATHER, gain: 1.2, lift: 0.17, least: 2, whole: 5, bold: 1.1, paint: cloth(i + 5, 0.24) }));
  // (seen from under, the sun is behind it: gold, every rib dark)
  const sunned = b.stuff({ ramp: SUNNED, gain: 0.7, lift: 0.3, least: 2, whole: 4, paint: (u, v, t) => (u > 0.86 ? [dyeP, 2] : Math.abs(v - 0.5) < 0.12 ? -2 : 0) });
  const linen = b.stuff({ ramp: LINEN, gain: 1.3, lift: 0.15, least: 2, whole: 3 });
  // (wound round: each turn's edge a dark line; down its front it is sewn shut)
  const wound = b.stuff({ ramp: LINEN, gain: 1.35, lift: 0.15, least: 2, whole: 2, paint: (u, v, t) => {
    const q = (u * 11 + v * 0.9) % 1;
    if ((v < 0.055 || v > 0.945) && (u * 22) % 1 < 0.6) return [black, 1];
    return q < 0.16 ? -2 : q > 0.86 ? 1 : 0;
  } });
  const needleM = b.stuff({ ramp: STEEL, gain: 1.9, lift: 0.05, gloss: 0.9, shine: 1, bold: 1.5, paint: (u, _v, t) => (P.glint > 0.5 && u > 0.3 ? [burn, clamp(t, 2, 6)] : 0) });
  const burn = b.stuff({ ramp: BURN, takes: 0, glows: true, lift: 0.18 });
  const dark = b.stuff({ ramp: DYE, gain: 0.7, lift: -0.28, bold: 1.4 });
  const dye = b.stuff({ ramp: DYE, gain: 1.7, lift: 0.0, gloss: 0.9, shine: 2, bold: 1.45 });
  const thigh = b.stuff({ ramp: LINEN, gain: 1.4, lift: 0.03, whole: 2, paint: (u, v, t) => (u > 0.42 + 0.25 * hash(Math.floor(v * 7), 3, 3) ? [dyeP, clamp(t, 0, 6)] : 0) });
  const eyeM = b.stuff({ ramp: BURN, takes: 0, glows: true, gain: 1.3, lift: P.eye > 0.25 ? 0.08 + 0.1 * (P.eye - 1) : -0.4, bold: 2 });
  const crest = b.stuff({ ramp: DYE, gain: 1.2, lift: -0.12, bold: 1.6 });
  const threadM = b.stuff({ ramp: THREAD, gain: 1.2, takes: 0.4, bold: 1.9 });

  // --- COMING UNDONE: strip `i` of 100, gone off on the wind once its turn is past -----------------------------------------------------------------------
  const off = (i: number): number => { const at = 0.04 + 0.9 * ((i * 0.618) % 1); return (fr.undone - at) * 2.6; };
  const flown = (i: number, rows: Rows): Rows | null => {
    if (fr.undone <= 0) return rows;
    const s = off(i);
    if (s <= 0) return rows;
    const lies = i % 4 === 1, S0 = s;
    if (s > 1.35 && !lies) return null;
    const m = rows[rows.length >> 1][1], ax = norm([hash(i, 1, 5) - 0.5, hash(i, 2, 5) - 0.5, hash(i, 3, 5) - 0.5], [1, 0, 0]);
    // (up first, then along the wind, turning over, each its own way)
    const go: [number, number, number] = [(-30 - 70 * hash(i, 4, 5)) * s * s, (hash(i, 5, 5) - 0.4) * 90 * s, (40 + 50 * hash(i, 6, 5)) * s - (lies ? 120 : 26) * s * s];
    if (lies) { const at = 1.1 + 0.3 * hash(i, 8, 5); if (S0 > at) { go[0] = (-30 - 70 * hash(i, 4, 5)) * at * at; go[1] = (hash(i, 5, 5) - 0.4) * 90 * at; go[2] = -200; } }
    const c = add(m, go);
    return rows.map((r, ri) => r.map((p) => { const q = turn(sub(p, m), ax, 210 * s * (0.5 + hash(i, 7, 5))); const w: V3 = [c[0] + q[0], c[1] + q[1], c[2] + q[2] + 4 * Math.sin(ri * 1.4 + s * 9) * Math.min(1, s * 3)]; return [w[0], w[1], Math.max(0.8, w[2])]; }));
  };
  let count = 0;
  /** A feather from `r` along `f` (its own frame), its flat toward `n`; `droop`: its end bent down (or on the wind) by. */
  const feather = (name: string, r: V3, f: V3, n0: V3, L: number, w: number, set: readonly number[], droop: V3 = [0, 0, 0], fold = 0.34): void => {
    const i = count++, n = sq(n0, f), s = cross(n, f), one = hash(i, 9, 6);
    const rows = [0, 0.3, 0.68, 1].map((k, ri): V3[] => {
      const c = at3(at3(r, f, L * k), droop, k * k), h = w * [0.34, 0.5, 0.52, 0.3][ri], cut = ri === 3 ? w * 0.36 * (one > 0.5 ? 1 : -1) : 0;
      return [W(at3(c, s, -h, n, -h * fold, f, -cut)), W(at3(c, n, h * fold * 0.6)), W(at3(c, s, h, n, -h * fold, f, cut))];
    });
    const got = flown(i, rows);
    if (got) b.loft(name + i, set[i % set.length], got, { open: true, back: name === 'cover' ? -1 : sunned, dk: (_r, j) => (j ? -0.07 : 0.05) + (one - 0.5) * 0.09 });
  };

  // --- ITS BODY: an egg of wound linen, breast up; over it rows of short strips ---------------------------------------------------------------------------------
  const Bo = (x: number, w: number, up: number, low: number, lift = 0): V3[] => Array.from({ length: 12 }, (_, j) => { const a = ((j + 0.5) / 12) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return W(at3(at3(mul(fx, x), fz, lift + c * (c > 0 ? up : low)), fy, s * w)); });
  if (fr.undone < 0.78) b.loft('body', linen, [Bo(-22, 2.6, 2.4, 2), Bo(-14, 7.4, 6.4, 6.6), Bo(-3, 10.6, 9.4, 10.6), Bo(7, 10.2, 9.6, 10.6), Bo(14, 7.4, 8.6, 7), Bo(18.5, 4.6, 6, 3.4, 1.4)], { cap: [true, true], dk: (i, j) => (hash(i, j, 8) - 0.5) * 0.12 });
  const over = (x: number, deg: number, L: number, w: number): void => {
    const c = Math.cos(deg * D), s = Math.sin(deg * D), k = Math.sqrt(Math.max(0.1, 1 - (x / 22) ** 2));
    const n = norm(at3(mul(fz, c), fy, s)), p = at3(at3(mul(fx, x), fz, c * 10.4 * k), fy, s * 11 * k);
    feather('cover', at3(p, n, 0.6), norm(at3(mul(fx, -1), n, 0.2, [0, 0, 1], -0.25)), n, L, w, featherM);
  };
  for (const [x, L, w, degs] of [[-4, 15, 9, [0, 44, -44, 150, -150, 180]], [5, 15, 9, [20, -20, 118, -118, 150, -150, 180]], [12, 13, 8, [0, 45, -45, 95, -95, 140, -140, 180]]] as const) for (const d of degs) over(x, d, L, w);
  // its tail
  for (const k of [-2, 2, -1, 1, 0]) feather('tail', at3(mul(fx, -17), fy, k * 1.5, fz, 1), norm(at3(mul(fx, -1), fy, k * 0.17, fz, -0.35)), fz, 21 - Math.abs(k) * 2, 5.4, tipM);

  // --- ITS WINGS ------------------------------------------------------------------------------------------------------------------------------------------------------
  const sp = clamp(P.spread), op = clamp(sp * 1.4);
  for (const side of [1, -1]) {
    const sh = at3(at3(mul(fx, 9), fy, side * 9), fz, 5.5);
    const dirAt = (up: number, fwd: number): V3 => norm([Math.sin(fwd * D), side * Math.cos(up * D) * Math.cos(fwd * D), Math.sin(up * D)]);
    const foldIn = norm([-0.9, side * 0.16, -0.12]), foldOut = norm([-0.93, side * -0.02, -0.34]);
    const inD = norm(lerp3(foldIn, dirAt(P.lift, 16 + P.sweep), op)), outD = norm(lerp3(foldOut, dirAt(P.lift + P.bend, -8 + P.sweep * 1.4), op));
    const wrist = at3(sh, inD, mixn(14, 43, sp)), tip = at3(wrist, outD, mixn(9.5, 26, sp));
    // (across the wing, its upper face)
    const face = (d: V3): V3 => { const back: V3 = norm([-1, 0, 0]); const open = norm(cross(d, back)); const n = open[2] * 1 < 0 ? mul(open, -1) : open; return norm(lerp3([0, side, 0.25], n, op)); };
    const nI = face(inD), nO = face(outD);
    const lag: V3 = [0, 0, -0.12 * P.bend * sp];
    // its fingers: the great outer feathers, spread like a hand's, then the ones along the arm, shorter toward the body
    const PR = 7, SE = 6;
    for (let i = PR - 1; i >= 0; i--) {
      const k = i / (PR - 1), r = lerp3(tip, wrist, k * 0.9), open = norm(at3(mul(outD, Math.cos((14 + 62 * k) * D)), [-1, 0, 0], Math.sin((14 + 62 * k) * D)));
      // (folded, their black ends stand one behind another like a stair, down the wing's under edge: one black end alone makes a snout of it)
      const shut = norm([-0.94 + 0.22 * k, side * (0.02 + 0.05 * k), -0.3 - 0.62 * k]);
      feather('prim', at3(r, nO, -0.9 + 0.35 * k + (1 - sp) * (1.4 - 1.2 * k)), norm(lerp3(shut, open, op)), nO, mixn(28 - 7 * k, 46 - 9 * k, sp), mixn(6.4, 10.2, sp), tipM, at3(lag, outD, 0), 0.3);
    }
    for (let i = SE - 1; i >= 0; i--) {
      const k = i / (SE - 1), r = lerp3(wrist, sh, k * 0.94), open = norm(at3([-1, 0, 0], inD, 0.24 - 0.2 * k)), shut = norm([-0.8 + 0.1 * k, side * 0.07, -0.5 - 0.35 * k]);
      feather('sec', at3(r, nI, -0.4 + (1 - sp) * (1.6 + 0.6 * k)), norm(lerp3(shut, open, op)), nI, mixn(22 - 4 * k, 35 - 3 * k, sp), mixn(9.6, 11.8, sp), i % 3 ? featherM : tipM, mul(lag, 0.7), 0.3);
    }
    // two rows of short ones over their roots
    for (const [row, L] of [[1, 16], [2, 10]] as const) for (let i = 5; i >= 0; i--) {
      const k = i / 5, on = k < 0.4, r = on ? lerp3(tip, wrist, k / 0.4) : lerp3(wrist, sh, (k - 0.4) / 0.62), n = on ? nO : nI;
      const open = norm(at3([-1, 0, 0], on ? outD : inD, on ? 0.75 : 0.2)), shut = norm([-0.9, side * 0.08, -0.4]);
      feather('cov', at3(r, n, 0.7 * row + (1 - sp) * 1.8), norm(lerp3(shut, open, op)), n, mixn(L * 0.9, L * 1.2, sp), mixn(9, 11, sp), featherM, [0, 0, 0], 0.3);
    }
    // the arm in it: a roll of cloth along its fore edge
    if (fr.undone < 0.5 + 0.1 * side) b.loft(`arm${side}`, linen, along([{ p: W(at3(sh, nI, 1)), x: 4, y: 4 }, { p: W(at3(wrist, nI, 0.8)), x: 3.2, y: 3 }, { p: W(at3(tip, nO, 0.4)), x: 1.3, y: 1.2 }], T([0, 0, 1]), 6), { cap: [true, true] });
  }

  // --- ITS NECK, wound and sewn ----------------------------------------------------------------------------------------------------------------------------------------
  const h = headOf(P), ps = through([at3(P.neck[0], [1, 0, 0], -4, [0, 0, 1], -3), ...P.neck, at3(h.c, h.f, 1.5)], 4), left = clamp(1 - Math.max(0, fr.undone - 0.35) * 2.2);
  const nn = Math.max(2, Math.round(ps.length * left));
  if (left > 0.08) b.loft('neck', wound, ps.slice(0, nn).map((p, i) => {
    const q = i / (ps.length - 1), t = norm(sub(ps[Math.min(ps.length - 1, i + 1)], ps[Math.max(0, i - 1)])), s = norm(at3(fy, t, -dot(fy, t))), f0 = cross(s, t), r = (mixn(7.4, 3.5, clamp(q * 1.5)) + (i % 2 ? 0.35 : -0.1)) * (q > 0.85 ? 1.05 : 1);
    return ring(W(p), T(mul(f0, r)), T(mul(s, r * 0.94)), 10);
  }), { cap: [true, true] });

  // --- ITS HEAD: small, a wedge; a black brow, the eye burning in it; then the needle ---------------------------------------------------------------------------------
  const falls = clamp((fr.undone - 0.62) / 0.2);
  if (falls < 0.5) {
    const R = (f: number, w: number, up: number, low: number): V3[] => Array.from({ length: 10 }, (_, j) => { const a = ((j + 0.5) / 10) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return W(at3(at3(h.c, h.f, f), h.u, 0.6 + c * (c > 0 ? up : low), h.l, s * w)); });
    b.loft('head', linen, [R(-6, 2.2, 2, 2.2), R(-2.5, 4.6, 4.3, 4), R(2, 5, 4.6, 4.2), R(6, 3.8, 3.2, 3.2), R(9, 2.4, 2, 2.2)], { cap: [true, true] });
    // (the brow: a band of black dye from the needle's root over each eye to its nape)
    for (const s of [1, -1]) {
      const B = [[8, 2.6, 1.4], [4.5, 4.6, 2.4], [1, 5.5, 3], [-3, 5, 3.4], [-6.4, 2.6, 3.2]].map(([f, w, u]) => [W(at3(at3(h.c, h.f, f), h.l, s * (w + 0.5), h.u, u - 2.6)), W(at3(at3(h.c, h.f, f), h.l, s * (w * 0.95 + 0.6), h.u, u + 0.6)), W(at3(at3(h.c, h.f, f), h.l, s * w * 0.4, h.u, u + 2.9))]);
      b.loft(`brow${s}`, dark, B, { open: true });
      b.ball(`eye${s}`, eyeM, W(at3(at3(h.c, h.f, 3), h.l, s * 4.7, h.u, 1.9)), T(mul(h.f, 2.7)), T(mul(h.l, 1.9)), T(mul(h.u, 2.4)), 4, 7, P.eye > 1.2 ? 0.1 : 0);
      if (P.eye > 0.25) { const q = W(at3(at3(h.c, h.f, 3.5), h.l, s * 6.4, h.u, 1.8)); b.glows.push({ a: q, b: q, r: 5, k: 0.7 * Math.min(1.4, P.eye) }); }
    }
  }
  {
    // (the needle: as it dies it falls out of the cloth and stands in the floor)
    let base = W(at3(h.c, h.f, 7)), way = T(h.f), up = T(h.u), lf = T(h.l);
    if (fr.undone > 0.62) {
      const g = falls * falls, foot: V3 = [base[0] + 6, base[1], 0], to: V3 = norm([0.25, 0.12, -1]), at: V3 = at3(foot, to, -22);
      base = lerp3(base, at, g); way = norm(lerp3(way, to, g)); up = sq([1, 0, 0], way); lf = cross(up, way);
    }
    const LONG = HEAD_TO_TIP - 7, lift = P.gape * 9 * D;
    const wU = norm(at3(way, up, Math.sin(lift) * 0.6)), R = (f: number, w: number, t: number): V3[] => ring(at3(base, wU, f), mul(up, t), mul(lf, w), 6, undefined, 30);
    b.loft('needle', needleM, [R(-1, 2.2, 2.6), R(3, 2.4, 2.7), R(7.5, 1.9, 3.0), R(12, 1.7, 2.3), R(LONG * 0.7, 1.2, 1.4), R(LONG, 0.12, 0.12)], { cap: [true, true] });
    // (its eye: a slot right through it)
    for (const s of [1, -1]) b.quad(`slot${s}`, dark, at3(base, wU, 4.4, lf, s * 2.5, up, -0.9), at3(base, wU, 11, lf, s * 2.05, up, -0.7), at3(base, wU, 11, lf, s * 2.05, up, 1.1), at3(base, wU, 4.4, lf, s * 2.5, up, 1.4));
    if (falls < 0.3) { const wL = norm(at3(way, up, -Math.sin(lift) * 2.2 - 0.02)), Q = (f: number, w: number, t: number): V3[] => ring(at3(base, wL, f, up, -2), mul(up, t), mul(lf, w), 5); b.loft('under', steelP, [Q(-1, 1.9, 1.3), Q(6, 1.5, 1), Q(14, 0.2, 0.2)], { cap: [true, true], dk: () => -0.12 }); }
    if (P.glint > 0.4) b.glows.push({ a: at3(base, wU, 9), b: at3(base, wU, LONG), r: 9, k: 0.75 * P.glint });
  }

  // --- ITS LEGS: black, wet to the thigh --------------------------------------------------------------------------------------------------------------------------------
  for (const [k, side] of [[0, 1], [1, -1]] as const) {
    if (fr.undone > 0.86 + 0.1 * k) continue;
    const hip = W(at3(at3(mul(fx, HIP[0]), fy, side * HIP[1]), fz, HIP[2])), foot = P.feet[k], mid = lerp3(hip, foot, 0.46), ankle = add(mid, mul(T([-1, 0, 0]), 5 * P.ankle[k])), n = `leg${k}`;
    b.loft(`${n}a`, thigh, along([{ p: hip, x: 5, y: 4.4 }, { p: lerp3(hip, ankle, 0.4), x: 3.6, y: 3.2 }, { p: ankle, x: 2, y: 1.9 }], T([1, 0, 0]), 6), { cap: [true, true] });
    b.ball(`${n}k`, dye, ankle, [2.9, 0, 0], [0, 2.6, 0], [0, 0, 3.1], 4, 6);
    b.loft(`${n}b`, dye, along([{ p: ankle, x: 2, y: 1.8 }, { p: lerp3(ankle, foot, 0.6), x: 1.6, y: 1.5 }, { p: [foot[0], foot[1], foot[2] + 1.2], x: 2, y: 1.9 }], T([1, 0, 0]), 5), { cap: [true, true] });
    const w0 = T([1, 0, 0]), fw = norm([w0[0], w0[1], 0], [1, 0, 0]), lf = cross([0, 0, 1], fw), air = clamp(foot[2] / 12);
    for (const [a, L] of [[-32, 12], [0, 14.5], [32, 12], [180, 8]] as const) {
      // (in the air its toes close and hang)
      const d = norm(at3(at3(mul(fw, Math.cos(a * D * (1 - 0.6 * air))), lf, Math.sin(a * D * (1 - 0.6 * air))), [0, 0, 1], -1.5 * air)), o: V3 = [foot[0], foot[1], foot[2] + 1.3];
      b.loft(`${n}t${a}`, dye, along([{ p: o, x: 1.6, y: 1.7 }, { p: at3(o, d, L * 0.6, [0, 0, 1], 0.9 * (1 - air)), x: 1.3, y: 1.3 }, { p: at3(o, d, L, [0, 0, 1], -0.9 * (1 - air)), x: 0.3, y: 0.3 }], [0, 0, 1], 5), { cap: [true, true] });
    }
  }

  // --- WHAT HANGS: its crest, black; the lappets of its breast; the thread from the needle's eye --------------------------------------------------------------------------
  fr.hung.forEach((q, i) => {
    const H = QA_HANGS[i];
    if (H.w) { if (off(80 + i) < 0) strip(b, `hang${i}`, i < 3 ? crest : featherM[i % 4], q, (k) => H.w * (1 - (i < 3 ? 0.75 : 0.2) * k), i < 3 ? T(h.u) : T([1, 0, 0]), 0.2, -1, i + 3); } else if (fr.undone < 0.62) b.loft(`thread${i}`, threadM, along(q.map((p) => ({ p, x: 0.55, y: 0.55 })), [0.3, 0.9, 0.3], 4), { cap: [true, true] });
  });
  fr.worn?.(b, W);
  return b;
}
export function paintQa(fr: QaFrame, view: PaintView, still: QaFrame | null = null): Painted7 {
  const st = stage(view, QA_CANVAS.ax, QA_CANVAS.ay, QA_CANVAS);
  const d = paint7(quillSolid(fr), st, [], QA_CANVAS.w, QA_CANVAS.h, fr.P.alive ? ENEMY_RIM : null, still ? quillSolid(still) : null);
  return { px: d.px, at: st.at, ax: QA_CANVAS.ax, ay: QA_CANVAS.ay };
}
