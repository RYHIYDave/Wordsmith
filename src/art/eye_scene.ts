// THE DROWNED EYE'S ENTRANCE: IT IS LOOKING FOR YOU (docs/audit/2026-12-20/boss-intros/HOW_TO_DRAW.md). Nothing of the game imports
// this file and nothing of his fight's (art/eye_colossus.ts) is changed: its ramps are read, so that he is of the same flesh.
//
// WHAT IS PAINTED: a hill of drowned flesh lifted out of the black water behind the hero's stone and slumped over its back edge, and in
// the middle of it one eye, as wide as the stone. Four things say a picture of it (`EyePose`): `up` how far the hill is out of the water,
// `water` how much of the lifted water still lies whole over it (1: a dome of black glass; 0: run off), `open` how far the lid is peeled back
// (0 shut, 1 wide), and `gaze`, where on the ball his iris sits (x, y in [-1, 1]; y -1.7: rolled up white), with `slit`, how wide his pupil is.
//
// HOW: a sculpted surface, how far each point of the picture stands toward the eye of the camera (`Z`), built of his masses, his folds
// (which run down him and part round the eye as a stream round a stone), his lids and the ball; lit from the upper left in five tones a
// ramp, dark in its folds, a seam of indigo where one part ends before another, his pink edge round him. Two picture pixels to a game
// pixel. The middle of the stone's back edge is the point (0, 0), game pixels, down the screen as it goes.

import { Px } from '../engine/px';
import { INK, RIM_ALPHA } from './kit';
import { ENEMY_RIM } from './mkit';
import { CO_ARMBACK, CO_BARNACLE, CO_FLESH, CO_IRIS, CO_MELT, CO_PALE, CO_RAW, CO_SCLERA, CO_SPIT, CO_VEIN } from './eye_colossus';

type RGB = readonly [number, number, number];
type Ramp = readonly RGB[];
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const ramp = (...c: string[]): Ramp => c.map(hex);
const INK_RGB = hex(INK);
const RIM_RGB = hex(ENEMY_RIM);
/** The lifted water: black glass, a cold sheen where the light runs on it. */
const GLASS = ramp('#070c0b', '#0c1614', '#13231f', '#21392f', '#4d6a5a');
const FOAM = ramp('#2b3d32', '#3e5244', '#5a6e5c', '#8c9d86', '#c6cfb6');
/** Weed hung on him. */
const WEED = ramp('#0c140c', '#18260f', '#2a3c17', '#435a22', '#6d8236');
/** The pale light in the deep. */
export const PALE_LIGHT = ramp('#3a2a2c', '#7a5a4c', '#c4a07a', '#f0dcae', '#fff6dc');

export interface EyePose {
  up: number;
  water: number;
  open: number;
  gaze: readonly [number, number];
  slit: number;
  /** Strings of slime still held between his lids (0 none, 1 all). */
  strings?: number;
}
/** His lid, drowned: grey, thin, bruised toward the eye (his own shut lid's ramp (CO_SHUTLID), the blood gone out of it). */
const LID = ramp('#1b1518', '#372b2c', '#5b4a45', '#857063', '#b39d86');
const LID_WET = ramp('#2a1618', '#472a2b', '#6d4843', '#966c5f', '#c4a08a');
export const EYE_POSES: Record<string, EyePose> = {
  lift: { up: 0.8, water: 1, open: 0, gaze: [0, 0], slit: 1 },
  shut: { up: 1, water: 0, open: 0, gaze: [0, 0], slit: 1 },
  white: { up: 1, water: 0, open: 0.88, gaze: [0.03, -1.55], slit: 1, strings: 1 },
  you: { up: 1, water: 0, open: 1, gaze: [0, 0], slit: 0.13, strings: 0.55 },
};
/** The picture: its size and where the middle of the stone's back edge is on it (game pixels). */
export const EYE_FRAME = { w: 680, h: 320, ax: 340, ay: 270 } as const;

/** THE EYE'S MEASURES: its middle, half its width (the stone is 385 across: he is wider), how far its lids go up and down from its middle. */
export const EYE = { y: -62, w: 238, top: 76, low: 68, ballW: 262, ballH: 106, iris: 77 } as const;

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
const sm = (a: number, b: number, x: number): number => {
  const k = clamp01((x - a) / (b - a));
  return k * k * (3 - 2 * k);
};
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
function hash(x: number, y: number, s: number): number {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function noise(x: number, y: number, s: number): number {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const u = sm(0, 1, x - i);
  const v = sm(0, 1, y - j);
  return mix(mix(hash(i, j, s), hash(i + 1, j, s), u), mix(hash(i, j + 1, s), hash(i + 1, j + 1, s), u), v);
}
const fbm = (x: number, y: number, s: number): number => noise(x, y, s) * 0.55 + noise(x * 2.1, y * 2.1, s + 1) * 0.3 + noise(x * 4.3, y * 4.3, s + 2) * 0.15;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5);

// ---------------------------------------------------------------------------------------------
// HIS SHAPE

/** Half as wide as he is at the water. */
const HALF = 322;
/** His foot: where he meets the water, and, in his middle, lies slumped over the stone's edge. */
const footAt = (x: number): number => -32 + 66 * Math.sqrt(Math.max(0, 1 - (x / HALF) ** 2)) + (noise(x * 0.06, 3, 41) - 0.5) * 7;
/** The top of him against the water behind: a great uneven back, higher to his right hand, a second hump sunk behind it. */
function topAt(x: number, up: number, smooth: number): number {
  const q = clamp01(Math.abs(x) / (HALF - 6));
  // (the lifted water swells up out of the lake as one with it, its skirts running out flat: a bell, not a cap)
  const dome = mix(Math.pow(1 - Math.pow(q, 2.3), 0.62), (1 / (1 + Math.pow(Math.abs(x + 6) / 236, 4))) * sm(1, 0.82, q), smooth);
  const lump = 13 * Math.exp(-(((x + 118) / 46) ** 2)) + 16 * Math.exp(-(((x - 96) / 58) ** 2)) + 12 * Math.exp(-(((x - 214) / 34) ** 2)) - 7 * Math.exp(-(((x + 40) / 30) ** 2));
  const rough = (fbm(x * 0.035, 1, 7) - 0.5) * 26 + (noise(x * 0.16, 2, 9) - 0.5) * 6;
  return -30 - (176 * dome + (lump + rough) * (1 - smooth) * dome ** 0.7) * up * sm(0, 0.12, 1 - q);
}

/** The lids' edges at x (0 at its corners): shut they meet on a line that sags low; open they are the almond. */
function lids(x: number, wide: number): { u: number; l: number; seam: number; k: number; o: number } {
  const q = Math.min(1, Math.abs(x) / EYE.w);
  // (it peels from the middle: the corners last)
  const open = clamp01(wide * 1.75 - 0.75 * Math.pow(q, 1.4));
  // (his left corner drawn a little down and sharper: no two halves alike)
  const cant = (x / EYE.w) * -5;
  const k = Math.pow(1 - Math.pow(q, 1.75), 0.86);
  const seam = EYE.y + 8 + 34 * (1 - q * q) + cant + (noise(x * 0.07, 5, 23) - 0.5) * 3;
  const wob = (noise(x * 0.05, 9, 29) - 0.5) * 5 * k;
  const top = EYE.y - EYE.top * k + 8 * (1 - k) + cant + wob;
  const low = EYE.y + EYE.low * k + 8 * (1 - k) + cant - wob * 0.6;
  return { u: mix(seam, top, open), l: mix(seam, low, open), seam, k, o: open };
}

const M_NONE = 0;
const M_HIDE = 1;
const M_LID = 2;
const M_RAW = 3;
const M_BALL = 4;
const M_BARN = 5;
const M_WEED = 6;
const M_SLIME = 7;

/** Which of him a picture holds: all of him; the hill, a hole where the eye is; the lids alone (with their shadow on the ball and the wet
 *  along the lower one); so that the ball can move under lids that are still. */
export type EyeLayer = 'all' | 'hill' | 'lids';
export function paintEye(P: EyePose, layer: EyeLayer = 'all'): Px {
  const W = EYE_FRAME.w * 2;
  const H = EYE_FRAME.h * 2;
  const px = new Px(W, H);
  const Z = new Float32Array(W * H).fill(-1);
  const mt = new Uint8Array(W * H);
  const extra = new Float32Array(W * H);
  const lash = new Uint8Array(W * H);
  const leaf = new Uint8Array(W * H);
  const X = (i: number): number => (i + 0.5) / 2 - EYE_FRAME.ax;
  const Y = (j: number): number => (j + 0.5) / 2 - EYE_FRAME.ay;
  const glass = P.water;
  // --- his masses, his folds, his lids and the ball ---
  for (let i = 0; i < W; i++) {
    const x = X(i);
    if (Math.abs(x) >= HALF) continue;
    const T = topAt(x, P.up, glass);
    const F = footAt(x);
    if (F - T < (glass > 0.5 ? 1 : 9) || Math.abs(x) > HALF - 5) continue;
    const L = lids(x, P.open);
    const side = Math.sqrt(Math.max(0, 1 - (x / HALF) ** 2));
    for (let j = 0; j < H; j++) {
      const y = Y(j);
      if (y < T || y > F) continue;
      const k = j * W + i;
      const v = (y - T) / (F - T);
      // (the mass: rounding over at his top, fullest two thirds down, tucked in at his foot)
      let z = 150 * side * Math.pow(Math.sin(Math.PI * Math.min(0.995, 0.05 + 0.9 * Math.pow(v, 0.72))), 0.55);
      let m = M_HIDE;
      if (glass < 1) {
        // the way his flesh runs: down him, parting round the eye
        const ex = x / 264;
        const ey = (y - EYE.y) / 98;
        const r2 = Math.max(0.35, ex * ex + ey * ey);
        const flow = x * (1 - 0.72 / Math.max(1, r2)) + (r2 < 1 ? 0 : 0);
        const out = sm(1.0, 1.5, r2);
        const bend = (fbm(x * 0.014, y * 0.012, 3) - 0.5) * 46;
        const s = flow + bend;
        // (big hanging folds, and thin runs of melt on them)
        const big = Math.abs(noise(s * 0.043, y * 0.006, 11) * 2 - 1);
        const run = Math.abs(noise(s * 0.15, y * 0.013, 13) * 2 - 1);
        const lump = fbm(x * 0.03, y * 0.035, 15) - 0.5;
        z += out * ((0.45 - big) * 30 + (0.4 - run) * 8 + lump * 26);
        z += (noise(x * 0.35, y * 0.35, 17) - 0.5) * 1.3;
        // the brow: a heavy roll of flesh hung over the eye, and a bag under it
        const q = Math.min(1.3, Math.abs(x) / (EYE.w + 26));
        const arch = Math.pow(Math.max(0, 1 - Math.pow(q, 2.1)), 0.62);
        const cant = (x / EYE.w) * -5 + (noise(x * 0.04, 2, 37) - 0.5) * 5;
        const brow = EYE.y - 5 + cant - (EYE.top + 13) * arch;
        const sag = EYE.y + 14 + cant + (EYE.low + 9) * arch;
        const bk = sm(1.24, 0.9, q);
        z += bk * 27 * Math.exp(-(((y - brow + 4 * noise(x * 0.05, 1, 61)) / 12) ** 2));
        z += bk * 15 * Math.exp(-(((y - sag) / 8) ** 2));
        z -= bk * 14 * Math.exp(-(((y - sag - 13) / 6) ** 2));
        z -= bk * 20 * Math.exp(-(((y - brow - 17) / 7) ** 2));
        // --- the lids, over the ball ---
        const bx = x / EYE.ballW;
        const by = (y - EYE.y - 2) / EYE.ballH;
        const br = bx * bx + by * by;
        const inEye = q < 1 && y > brow + 14 && y < sag - 5;
        if (inEye && br < 1) {
          const ball = 104 + 62 * Math.sqrt(1 - br);
          const open = y > L.u && y < L.l && Math.abs(x) < EYE.w;
          if (open) {
            z = ball - 13;
            m = M_BALL;
          } else {
            const upper = y <= L.u;
            const edge = upper ? L.u - y : y - L.l;
            const room = upper ? L.u - (brow + 14) : sag - 5 - L.l;
            // (wrinkles that follow the lid's edge, crowded together as it is drawn up into its fold)
            const f = clamp01(edge / Math.max(3, room));
            const n = upper ? 6.4 : 3.4;
            const ph = Math.pow(f, 0.8) * n + (noise(x * 0.018, upper ? 1 : 2, 31) - 0.5) * 0.9 + (noise(x * 0.06, y * 0.03, 33) - 0.5) * 0.3;
            const wr = Math.abs((ph % 1) * 2 - 1);
            z = ball + 1 + (0.5 - Math.pow(wr, 3)) * mix(0.7 + 4.6 * sm(0.42, 0.95, f) + 2.4 * sm(0.34, 0.05, f) + 3.5 * sm(0.62, 1, Math.abs(x) / EYE.w), 5, sm(0.1, 0.6, L.o)) * sm(0, 0.12, f);
            z += (noise(x * 0.22, y * 0.3, 35) - 0.5) * 1.6;
            z = mix(z, z - 16, sm(0.9, 1.0, f) * 0.5);
            m = M_LID;
            // (its rim: a thick wet roll; raw where it has torn open)
            const rim = mix(4.6, 7.5, sm(0, 0.15, L.o));
            if (edge < rim) {
              z = ball + 2 + 6 * Math.sqrt(Math.max(0, 1 - ((edge - rim / 2) / (rim / 2)) ** 2));
              if (L.o > 0.02 && edge < rim * 0.62) m = M_RAW;
            }
            if (Math.abs(x) > EYE.w - 8) m = M_LID;
          }
        }
      }
      // THE LIFTED WATER whole over him: smooth, swelling, only the ghost of the eye's bulge in it
      if (glass > 0) {
        const e = Math.exp(-((x / 190) ** 2) - (((y - EYE.y) / 62) ** 2));
        const zg = 150 * side * Math.pow(Math.sin(Math.PI * Math.min(0.995, 0.05 + 0.9 * Math.pow(v, 0.72))), 0.55) + 30 * e + (fbm(x * 0.02, y * 0.012, 51) - 0.5) * 34 + (noise(x * 0.028, y * 0.09, 53) - 0.5) * 8;
        z = mix(z, zg, glass);
      }
      Z[k] = z;
      mt[k] = m;
    }
  }
  // --- what grows on him: barnacles where he sat in the mud, weed hung off his back and brow ---
  if (glass < 1) {
    for (let c = 0; c < 620; c++) {
      const cx = (hash(c, 1, 71) * 2 - 1) * (HALF - 14);
      const F = footAt(cx);
      const T = topAt(cx, P.up, 0);
      const cl = noise(cx * 0.03, 4, 73);
      const cy = F - 4 - (F - T) * (0.04 + 0.5 * Math.pow(hash(c, 2, 71), 1.8) * cl * 1.5);
      const inR = (cx / 268) ** 2 + ((cy - EYE.y - 4) / 100) ** 2;
      if (inR < 1 || cl < 0.38) continue;
      const r = 1.6 + 2.9 * hash(c, 3, 71);
      const i0 = Math.round((cx + EYE_FRAME.ax) * 2);
      const j0 = Math.round((cy + EYE_FRAME.ay) * 2);
      const R = Math.ceil(r * 2);
      const zc = Z[Math.min(H - 1, j0) * W + i0] ?? -1;
      if (zc < 0) continue;
      for (let b = -R; b <= R; b++)
        for (let a = -R; a <= R; a++) {
          const d = Math.hypot(a, b * 1.15) / 2 / r;
          const k = (j0 + b) * W + i0 + a;
          if (d > 1 || Z[k] === undefined || Z[k] < 0) continue;
          Z[k] = zc + (d < 0.36 ? 1.5 : 5.4 * Math.sqrt(1 - d * d) + 1.5);
          mt[k] = M_BARN;
        }
    }
    const strand = (x0: number, y0: number, long: number, wide: number, seed: number, mat: number, sway: number): void => {
      let x = x0;
      let z = -1;
      const n = Math.round(long * 2);
      for (let q = 0; q < n; q++) {
        const y = y0 + q / 2;
        x += (noise(q * 0.035, seed, 81) - 0.5) * sway + (x0 > 0 ? 0.03 : -0.03);
        const taper = wide * Math.pow(1 - q / n, 0.6) * (0.75 + 0.5 * noise(q * 0.09, seed, 83));
        const j = Math.round((y + EYE_FRAME.ay) * 2);
        const i0 = Math.round((x + EYE_FRAME.ax) * 2);
        if (j < 0 || j >= H || i0 < 2 || i0 > W - 3) break;
        const here = Z[j * W + i0];
        if (mt[j * W + i0] === M_LID || mt[j * W + i0] === M_RAW || mt[j * W + i0] === M_BALL) break;
        if (here < 0 && z < 0) continue;
        z = Math.max(here, z < 0 ? here : z - 1.4);
        const R = Math.max(1, taper * 2);
        for (let a = -Math.ceil(R); a <= R; a++) {
          const k = j * W + i0 + a;
          if (Math.abs(a) > R || Z[k] < 0) continue;
          Z[k] = Math.max(Z[k], z) + 2.6 * Math.sqrt(Math.max(0.1, 1 - (a / (R + 0.5)) ** 2));
          mt[k] = mat;
        }
      }
    };
    for (let c = 0; c < 92; c++) {
      const x = (hash(c, 5, 91) * 2 - 1) * (HALF - 30);
      if (noise(x * 0.045, 8, 93) < 0.4) continue;
      const T = topAt(x, P.up, 0);
      const overEye = Math.abs(x) < 220;
      const y0 = T + 2 + hash(c, 6, 91) * (overEye ? 16 : 60);
      strand(x, y0, overEye ? 16 + 28 * hash(c, 7, 91) : 40 + 75 * hash(c, 7, 91), 0.9 + 1.3 * hash(c, 8, 91), c, M_WEED, 0.55);
    }
    // his lashes: stiff rotten weed rooted along the edge of his upper lid, hung down over it shut, thrown up and out as it is drawn back
    for (let c = 0; c < 40; c++) {
      const x = -EYE.w + 12 + ((c + 0.6 * hash(c, 1, 97)) / 40) * (EYE.w * 2 - 24);
      const L = lids(x, P.open);
      const len = (17 + 15 * hash(c, 2, 97)) * (0.55 + 0.45 * L.k);
      const lean = (x / EYE.w) * 0.85 + (hash(c, 3, 97) - 0.5) * 0.35;
      const turn = mix(1, -1, sm(0.05, 0.75, L.o));
      const up = (turn < 0 ? -1 : 1) * Math.max(0.28, Math.abs(turn));
      const j00 = Math.round((L.u + EYE_FRAME.ay) * 2);
      const zr = Math.max(0, Z[Math.min(H - 1, Math.max(0, j00 - 4)) * W + Math.round((x + EYE_FRAME.ax) * 2)]);
      for (let q = 0; q < len * 2; q++) {
        const f = q / (len * 2);
        const xx = x + lean * q * 0.5 * (0.7 + 0.6 * f);
        const yy = L.u - mix(1, 4, clamp01(-turn)) + (up * q * 0.5 * (1 - 0.25 * f * Math.abs(lean)));
        const i = Math.round((xx + EYE_FRAME.ax) * 2);
        const j = Math.round((yy + EYE_FRAME.ay) * 2);
        const R = f < 0.3 ? 2 : f < 0.7 ? 1 : 0;
        for (let a = -R; a <= R; a++) {
          const k = j * W + i + a;
          if (Z[k] === undefined || Z[k] < 0) continue;
          Z[k] = Math.max(Z[k], zr) + 5 - Math.abs(a);
          mt[k] = M_WEED;
          lash[k] = 1;
          extra[k] = -0.5;
        }
      }
    }
  }
  // --- the lake's lily leaves, carried up on it ---
  if (glass > 0.5)
    for (let c = 0; c < 26; c++) {
      const cx = (hash(c, 1, 401) * 2 - 1) * 236;
      const T = topAt(cx, P.up, 1);
      const F = footAt(cx);
      const cy = mix(T + 16, F - 14, hash(c, 2, 401));
      const r = 5 + 4 * hash(c, 3, 401);
      const tip = (cx / HALF) * 0.75;
      for (let b = -r * 2; b <= r * 2; b++)
        for (let a = -r * 2.4; a <= r * 2.4; a++) {
          const u = a / 2;
          const v = b / 2 - u * tip;
          const d = Math.hypot(u / r, v / (r * 0.46));
          const k = (Math.round((cy + EYE_FRAME.ay) * 2 + b) * W + Math.round((cx + EYE_FRAME.ax) * 2 + a)) | 0;
          // (a notch cut in each)
          if (d > 1 || Z[k] < 0 || (Math.abs(v) < u * 0.16 && u > 0)) continue;
          leaf[k] = d > 0.82 ? 1 : v < -r * 0.08 ? 3 : 2;
          if (c % 4 === 0 && Math.hypot(u + r * 0.2, (v + r * 0.2) * 1.4) < 1.9) leaf[k] = 4;
        }
    }
  // --- strings of slime between his lids, tearing ---
  const strings: { x: number; a: number; b: number; r: number; cut: number; lean: number }[] = [];
  if (P.open > 0.05 && (P.strings ?? 0) > 0) {
    for (let c = 0; c < 17; c++) {
      if (hash(c, 9, 101) > (P.strings ?? 0)) continue;
      if ((P.strings ?? 0) < 0.6 && c > 4 && c < 12) continue;
      const x = -EYE.w * 0.86 + ((c + hash(c, 1, 101)) / 17) * EYE.w * 1.72;
      const L = lids(x, P.open);
      strings.push({ x, a: L.u - 2, b: L.l + 2, r: 0.7 + 1.7 * hash(c, 2, 101), cut: Math.abs(x) < 120 && hash(c, 3, 101) < 0.62 ? 0.18 + 0.3 * hash(c, 4, 101) : 0, lean: (hash(c, 5, 101) - 0.5) * 26 });
    }
  }
  // --- the dark of his folds: how far each point lies under what is round it ---
  const soft = blur(Z, W, H, 9);
  const wide = blur(Z, W, H, 34);
  const D = px.d;
  const put = (k: number, c: RGB, a = 255): void => {
    D[k * 4] = c[0];
    D[k * 4 + 1] = c[1];
    D[k * 4 + 2] = c[2];
    D[k * 4 + 3] = a;
  };
  const LX = -0.5;
  const LY = -0.62;
  const LZ = 0.6;
  const gx = P.gaze[0] * 104;
  const gy = EYE.y + 2 + P.gaze[1] * 62;
  for (let j = 1; j < H - 1; j++)
    for (let i = 1; i < W - 1; i++) {
      const k = j * W + i;
      if (Z[k] < 0) continue;
      const x = X(i);
      const y = Y(j);
      const zAt = (q: number): number => (Z[q] < 0 ? Z[k] - 6 : Z[q]);
      // (his slope over two game pixels: folds, not grain)
      const s = 2;
      const dx = (zAt(k + (i + s < W ? s : 0)) - zAt(k - (i >= s ? s : 0))) / (2 * s * 0.5);
      const dy = (zAt(j + s < H ? k + s * W : k) - zAt(j >= s ? k - s * W : k)) / (2 * s * 0.5);
      const nl = Math.hypot(dx, dy, 1.15);
      let lit = (-dx * LX - dy * LY + 1.15 * LZ) / nl;
      const under = clamp01((soft[k] - Z[k]) / 9);
      const deep = clamp01((wide[k] - Z[k]) / 34);
      const by = BAYER[(j & 3) * 4 + (i & 3)];
      const m = mt[k];
      const foot = sm(26, 2, footAt(x) - y);
      if (glass > 0.5) {
        // BLACK GLASS: what is behind it a ghost; the sheen in long bands where it turns to the light; the pale light down in it
        // (how far in from his edge, 0 at it to 1: the water stands in long rings round him, one inside another, stretched thin at the top)
        const T = topAt(x, P.up, glass);
        const F = footAt(x);
        const high = clamp01((F - T) / 150);
        const e = 1 - Math.hypot(x / (HALF * 0.86), (y - T - (F - T) * 0.72) / ((F - T) * 0.74));
        const wv = (noise(x * 0.009, y * 0.012, 57) - 0.5) * 0.3;
        const ringN = (e + wv + 2) * 5.5;
        const ring = Math.abs((ringN % 1) - 0.5) * 2;
        const brk = noise(x * 0.022, Math.floor(ringN) * 3.7, 55);
        let t = 0.5 - e * 0.5 - (x / HALF) * 0.14 + by * 0.24;
        let c: RGB = GLASS[t > 0.5 ? 3 : t > 0.2 ? 2 : t > -0.02 ? 1 : 0];
        if (ring > 0.93 && brk > 0.66) c = GLASS[t > 0.4 ? 4 : t > 0.1 ? 3 : 2];
        // (his crest against the sky: one long hard sheen, high on his left)
        const sh = Math.hypot((x + 78) / 104, (y - T - 15 - ((x + 78) / 50) ** 2 * 0.6) / 6);
        if (sh + by * 0.28 < 0.95 + 0.25 * (noise(x * 0.07, y * 0.2, 58) - 0.5)) c = sh < 0.55 ? FOAM[4] : FOAM[2];
        if (y - T < 1.4 && high > 0.16) c = x < 40 ? FOAM[2] : FOAM[0];
        // (IT IS THE LAKE ITSELF THAT IS LIFTED: its scum and its long flat glints still on it, bent over the swell)
        const flat = y + ((x + 6) / 60) ** 2 * 2.2 * high;
        const scum = fbm(x * 0.013, flat * 0.045, 73);
        if (scum > 0.56 && hash(i, j, 74) < (scum - 0.56) * 3.2) c = hash(i >> 1, j, 75) < 0.4 ? hex('#5a642a') : hex('#39451f');
        if (leaf[k]) {
          put(k, leaf[k] === 4 ? hex('#e6dcc8') : WEED[leaf[k]]);
          continue;
        }
        const row = Math.floor(flat / 2.5);
        if (flat / 2.5 - row < 0.42 && noise(x * 0.035 + row * 7.7, row * 3.1, 76) > 0.77) c = t > 0.2 ? FOAM[2] : FOAM[1];
        put(k, c);
        continue;
      }
      if (layer !== 'all') {
        const ofLid = m === M_LID || m === M_RAW || m === M_BALL || lash[k] === 1;
        if ((layer === 'lids') !== ofLid) continue;
        if (m === M_BALL) {
          const L = lids(x, P.open);
          const gone = clamp01((L.u + 17 + 5 * noise(x * 0.05, 1, 201) - y) / 17) + by * 0.2;
          if (L.l - y > 1.5 && L.l - y < 3.2 && noise(x * 0.06, 1, 231) > 0.36) put(k, hex('#f2e2c4'));
          else if (gone > 0.12) put(k, hex('#1c0a12'), gone > 0.8 ? 210 : gone > 0.55 ? 150 : gone > 0.3 ? 95 : 45);
          else if (L.l - y < 7) put(k, hex('#1c0a12'), 60);
          continue;
        }
      }
      if (m === M_BALL) {
        put(k, ballAt(x, y, gx, gy, P, by, lids(x, P.open)));
        continue;
      }
      lit -= under * 0.75 + deep * 0.35 + foot * 0.12;
      let R: Ramp = CO_FLESH;
      let t = lit * 1.05 + by * 0.22 + extra[k];
      if (m === M_HIDE) {
        const pale = fbm(x * 0.03, y * 0.03, 111);
        R = pale > 0.6 ? CO_MELT : pale < 0.37 ? CO_ARMBACK : CO_FLESH;
        if (foot > 0.3 && pale > 0.45) R = CO_PALE;
        t += 0.05;
      } else if (m === M_LID) {
        const Lx = lids(x, P.open);
        R = Math.min(Math.abs(y - Lx.u), Math.abs(y - Lx.l)) < 15 + 12 * noise(x * 0.05, 7, 127) ? LID_WET : LID;
        t -= 0.02;
        // (thin skin: veins under it)
        const ve = Math.abs(noise(x * 0.045 + noise(y * 0.06, x * 0.02, 121) * 1.6, y * 0.05, 123) * 2 - 1);
        if (ve < 0.012 && under < 0.3) R = CO_VEIN;
      } else if (m === M_RAW) {
        R = CO_RAW;
        t += 0.14;
      } else if (m === M_BARN) R = CO_BARNACLE;
      else if (m === M_WEED) R = WEED;
      let c = R[t > 0.93 ? 4 : t > 0.62 ? 3 : t > 0.32 ? 2 : t > 0.02 ? 1 : 0];
      // (wet: the light caught along what bulges)
      const spec = Math.pow(clamp01((-dx * -0.36 - dy * -0.52 + 1.15 * 0.78) / nl), 34);
      if (m !== M_BARN && spec * (0.6 + 0.8 * noise(x * 0.09, y * 0.05, 131)) + by * 0.2 > 0.86 && under < 0.12) c = m === M_RAW ? hex('#f0b8a4') : CO_SPIT[4];
      // (WATER STILL RUNNING OFF HIM: thin bright threads down his folds, over the lid too)
      const wx = x * (1 - 0.5 / Math.max(1, (x / 264) ** 2 + ((y - EYE.y) / 98) ** 2)) + (fbm(x * 0.014, y * 0.012, 3) - 0.5) * 40;
      const wn = (q: number): number => noise(q * 0.11, 3 + y * 0.004, 141) * 2 - 1;
      const w0 = wn(wx);
      const th = Math.abs(w0) / Math.max(0.03, Math.abs(wn(wx + 1) - w0));
      if (th < 0.85 && Math.abs(w0) < 0.1 && noise(wx * 0.05, y * 0.035, 143) > 0.52 && m !== M_BARN && m !== M_RAW) c = noise(x, y * 0.25, 145) > 0.62 ? FOAM[4] : FOAM[2];
      // (where one part ends before another)
      const jump = Math.max(zAt(k + 1), zAt(k - 1), zAt(k + W), zAt(k - W)) - Z[k];
      if (jump > 5.5) c = INK_RGB;
      // (his foot: foam where he sits in the water and lies on the stone)
      if (footAt(x) - y < 2.4 + 3.2 * noise(x * 0.13, 1, 151)) c = FOAM[noise(x * 0.5, y * 0.6, 153) > 0.5 ? 3 : 1];
      put(k, c);
    }
  // --- slime, laid over all of it ---
  for (const s of strings) {
    const n = Math.round((s.b - s.a) * 2);
    for (let q = 0; q <= n; q++) {
      const f = q / n;
      if (s.cut && f > 0.5 - s.cut && f < 0.5 + s.cut * 1.3) continue;
      const nearEnd = s.cut ? (f < 0.5 ? f / (0.5 - s.cut) : (1 - f) / (0.5 - s.cut * 1.3)) : 1 - Math.abs(f - 0.5) * 2;
      const r = s.cut ? s.r * mix(1.6, 0.45, clamp01(nearEnd)) + (nearEnd > 0.9 && f < 0.5 ? 0.9 : 0) : s.r * mix(1.9, 0.55, clamp01(nearEnd * 1.4));
      const x = s.x + s.lean * f + Math.sin(f * 3.1) * 5 * Math.sign(s.lean);
      const j = Math.round((s.a + (s.b - s.a) * f + EYE_FRAME.ay) * 2);
      const i0 = Math.round((x + EYE_FRAME.ax) * 2);
      const R = Math.max(0, Math.round(r * 2 - 0.5));
      for (let a = -R; a <= R; a++) {
        const k = j * W + i0 + a;
        const c = a <= -R ? CO_SPIT[2] : a === -R + 1 || R === 0 ? CO_SPIT[4] : a >= R ? CO_SPIT[1] : CO_SPIT[3];
        put(k, c);
        Z[k] = Math.max(Z[k], 1);
      }
    }
  }
  // --- drips hung off his brow and his foot's folds; his pink edge ---
  const solid = (k: number): boolean => Z[k] >= 0;
  if (glass < 0.5 && layer !== 'lids')
    for (let j = 1; j < H - 1; j++)
      for (let i = 1; i < W - 1; i++) {
        const k = j * W + i;
        if (solid(k)) continue;
        if ((solid(k + 1) || solid(k - 1) || solid(k + W)) && Y(j) < footAt(X(i)) - 6) put(k, RIM_RGB, Math.round(255 * RIM_ALPHA));
      }
  return px;
}

let VEINS: Uint8Array | null = null;
/** The blood in his white: thick at the lids and corners, forked and thinned out toward the iris, never into it. */
function veins(): Uint8Array {
  if (VEINS) return VEINS;
  const W = EYE_FRAME.w * 2;
  const V = new Uint8Array(W * EYE_FRAME.h * 2);
  let n = 0;
  const grow = (x: number, y: number, way: number, long: number, r: number, deep: number): void => {
    const id = n++;
    let w = way;
    for (let q = 0; q < long; q++) {
      const f = q / long;
      w += (hash(id, q >> 3, 261) - 0.5) * 0.42 + (way - w) * 0.09;
      x += Math.cos(w) * 0.5;
      y += Math.sin(w) * 0.5;
      if (Math.hypot(x, y - EYE.y - 2) < EYE.iris * 1.2) return;
      const R = r * (1 - f * 0.85);
      const i = Math.round((x + EYE_FRAME.ax) * 2);
      const j = Math.round((y + EYE_FRAME.ay) * 2);
      const k = Math.round(R);
      for (let b = 0; b <= k; b++) for (let a = 0; a <= k; a++) V[(j + b) * W + i + a] = Math.max(V[(j + b) * W + i + a], R > 0.9 ? 2 : 1);
      if (deep > 0 && hash(id, q, 263) < 0.014) grow(x, y, w + (hash(id, q, 265) < 0.5 ? -1 : 1) * (0.4 + 0.5 * hash(id, q, 267)), (long - q) * 0.7, R * 0.72, deep - 1);
    }
  };
  for (const side of [-1, 1])
    for (let c = 0; c < 9; c++) {
      const y = EYE.y + 8 + (c - 4) * 6 + (hash(c, side, 269) - 0.5) * 8;
      const x = side * (EYE.w - 14 - Math.abs(c - 4) * 14);
      grow(x, y, (side > 0 ? Math.PI : 0) + side * (c - 4) * -0.05, 170 + 190 * hash(c, side, 271), 1.1 + 1.9 * hash(c, side, 273), 2);
    }
  for (let c = 0; c < 15; c++) {
    const x = -150 + (300 * (c + hash(c, 2, 275))) / 15;
    const up = c % 2 === 0;
    grow(x, up ? EYE.y - EYE.top : EYE.y + EYE.low, up ? 1.57 + x * 0.003 : -1.57 - x * 0.003, 45 + 60 * hash(c, 3, 275), 0.7 + 0.8 * hash(c, 4, 275), 2);
  }
  return (VEINS = V);
}

/** His eye's ball, wet: yellowed, veined; his iris the enemy's pink burning to gold round a black slit; the lid's shadow on it. */
function ballAt(x: number, y: number, gx: number, gy: number, P: EyePose, by: number, L: { u: number; l: number }, bare = false): RGB {
  const bx = x / EYE.ballW;
  const byy = (y - EYE.y - 2) / EYE.ballH;
  const nz = Math.sqrt(Math.max(0.02, 1 - bx * bx - byy * byy));
  const gone = clamp01((L.u + 15 + 5 * noise(x * 0.05, 1, 201) - y) / 15);
  const low = clamp01((y - L.l + 6) / 6);
  // (the iris foreshortened as it turns away from us)
  const tx = Math.sqrt(Math.max(0.2, 1 - (gx / EYE.ballW) ** 2));
  const ty = Math.sqrt(Math.max(0.2, 1 - Math.min(0.86, Math.abs(gy - EYE.y - 2) / EYE.ballH) ** 2));
  const ix = (x - gx) / tx;
  const iy = (y - gy) / ty;
  const d = Math.hypot(ix, iy) / EYE.iris;
  if (d < 1.0 + 0.035 * (noise(Math.atan2(iy, ix) * 7 + 30, 1, 209) - 0.5)) {
    const a = Math.atan2(iy, ix);
    // the slit: tall, its ends sharp
    // (open, it is all but round)
    const tall = EYE.iris * mix(0.9, 0.6, P.slit ** 2);
    const wide = mix(1.5, 36, P.slit) * Math.pow(Math.max(0, 1 - (iy / tall) ** 2), mix(0.72, 0.5, P.slit ** 2));
    if (Math.abs(iy) < tall && Math.abs(ix) < wide) return hex('#0c060c');
    const edge = (Math.abs(ix) - wide) / EYE.iris;
    // fibres run out from the slit to the rim, gold at the slit, pink at the rim, dark round it
    const fib = noise(a * 13, d * 1.6, 211) * 0.6 + noise(a * 31, d * 3, 213) * 0.4;
    let t = 1.06 - d * 0.95 + (fib - 0.5) * 0.85 + by * 0.16 - edge * 0.1 - gone * 0.55;
    if (d > 0.93) t -= 0.7;
    const crypt = noise(a * 9, d * 5, 217) > 0.74 && d > 0.45 && d < 0.88;
    if (crypt) t -= 0.35;
    // (the glint, warm: the wet of him)
    if (!bare && (Math.hypot(ix + 25, (iy + 25) * 1.25) < 8 || Math.hypot(ix + 13, iy + 37) < 2.6)) return hex('#fff2e2');
    return CO_IRIS[t > 0.86 ? 4 : t > 0.62 ? 3 : t > 0.36 ? 2 : t > 0.1 ? 1 : 0] as RGB;
  }
  let t = 0.18 + 0.72 * (bx * -0.42 + byy * -0.5 + nz * 0.76) + by * 0.2 - gone * 0.7 - low * 0.35 - Math.pow(Math.abs(bx), 3) * 0.55;
  // (his fire's light on the white round it)
  const warm = Math.max(0, 1.34 - d) * 2.4;
  // (the wet on it: a long glint high on its left, a thin line of it along the lower lid)
  const g = Math.hypot((x + 92) / 34, (y - EYE.y + 26 + (x + 92) * -0.1) / 5.5);
  if (!bare && g < 1 && gone < 0.4) return hex('#fff2e2');
  if (!bare && L.l - y > 1.5 && L.l - y < 3.2 && noise(x * 0.06, 1, 231) > 0.36) return hex('#f2e2c4');
  // veins: from his corners in toward the iris, forked, thick at the root
  const ve = veins()[(Math.round((y + EYE_FRAME.ay) * 2) | 0) * EYE_FRAME.w * 2 + (Math.round((x + EYE_FRAME.ax) * 2) | 0)];
  if (ve > 0) return CO_VEIN[ve > 1 ? (t > 0.5 ? 3 : t > 0.22 ? 2 : 1) : t > 0.5 ? 4 : t > 0.22 ? 3 : 1] as RGB;
  if (warm + by * 0.5 > 0.62 && t > 0.3) return hex('#d88a78');
  return CO_SCLERA[t > 0.74 ? 4 : t > 0.5 ? 3 : t > 0.26 ? 2 : t > 0.02 ? 1 : 0] as RGB;
}

function blur(Z: Float32Array, W: number, H: number, r: number): Float32Array {
  const A = new Float32Array(W * H);
  const B = new Float32Array(W * H);
  for (let j = 0; j < H; j++) {
    let s = 0;
    let n = 0;
    for (let i = -r; i < W; i++) {
      const a = i + r;
      const b = i - r - 1;
      if (a < W && Z[j * W + a] >= 0) { s += Z[j * W + a]; n++; }
      if (b >= 0 && Z[j * W + b] >= 0) { s -= Z[j * W + b]; n--; }
      if (i >= 0) A[j * W + i] = n ? s / n : 0;
    }
  }
  for (let i = 0; i < W; i++) {
    let s = 0;
    let n = 0;
    for (let j = -r; j < H; j++) {
      const a = j + r;
      const b = j - r - 1;
      if (a < H && Z[a * W + i] >= 0) { s += A[a * W + i]; n++; }
      if (b >= 0 && Z[b * W + i] >= 0) { s -= A[b * W + i]; n--; }
      if (j >= 0) B[j * W + i] = n ? s / n : 0;
    }
  }
  return B;
}

// ---------------------------------------------------------------------------------------------
// THE PIECES THE SCENE MOVES (tools/bake_eye_entrance.ts): each a picture and where its corner is, game pixels from the back edge's middle

export interface Piece { px: Px; x: number; y: number }
const NOWHERE = { u: -9999, l: 9999 };
function piece(x0: number, y0: number, w: number, h: number, at: (x: number, y: number, by: number, put: (c: RGB, a?: number) => void) => void): Piece {
  const px = new Px(w * 2, h * 2);
  for (let j = 0; j < h * 2; j++)
    for (let i = 0; i < w * 2; i++) {
      const k = (j * w * 2 + i) * 4;
      at(x0 + (i + 0.5) / 2, y0 + (j + 0.5) / 2, BAYER[(j & 3) * 4 + (i & 3)], (c, a = 255) => {
        px.d[k] = c[0];
        px.d[k + 1] = c[1];
        px.d[k + 2] = c[2];
        px.d[k + 3] = a;
      });
    }
  return { px, x: x0, y: y0 };
}
/** Him cut to a box. */
export function cut(px: Px, x0: number, y0: number, w: number, h: number): Piece {
  const out = new Px(w * 2, h * 2);
  const i0 = (x0 + EYE_FRAME.ax) * 2;
  const j0 = (y0 + EYE_FRAME.ay) * 2;
  for (let j = 0; j < h * 2; j++) out.d.set(px.d.subarray(((j0 + j) * px.w + i0) * 4, ((j0 + j) * px.w + i0 + w * 2) * 4), j * w * 8);
  return { px: out, x: x0, y: y0 };
}
export const LID_BOX = [-268, -166, 536, 202] as const;
/** The white of it, no iris on it, a little past the lids at their widest. */
export const ballPiece = (): Piece =>
  piece(-244, -146, 488, 162, (x, y, by, put) => {
    const L = lids(x, 1);
    if (Math.abs(x) >= EYE.w || y < L.u - 3 || y > L.l + 3) return;
    put(ballAt(x, y, 9999, EYE.y, EYE_POSES.you, by, NOWHERE, true));
  });
/** The iris by itself, round its own middle, turned (`tx`, `ty`: how much of its width and height is seen) and its pupil `slit`. */
export const irisPiece = (tx: number, ty: number, slit: number): Piece =>
  piece(-80, -80, 160, 160, (x, y, by, put) => {
    const X = x / tx;
    const Y = y / ty;
    if (Math.hypot(X, Y) / EYE.iris >= 1 + 0.035 * (noise(Math.atan2(Y, X) * 7 + 30, 1, 209) - 0.5)) return;
    const c = ballAt(X, Y + EYE.y + 2, 0, EYE.y + 2, { ...EYE_POSES.you, slit }, by, NOWHERE, true);
    put(c);
  });
/** Its fire on the white round it. */
export const haloPiece = (): Piece =>
  piece(-112, -112, 224, 224, (x, y, by, put) => {
    const g = (1 - Math.hypot(x, y) / 110) * 2.6 + by * 0.5;
    if (g > 0.22) put(hex('#e0607a'), g > 0.9 ? 120 : g > 0.55 ? 80 : 40);
  });
/** The wet on it: the long one that stays where it is; the two that lie over the iris. */
export const wetPiece = (): Piece =>
  piece(-150, -112, 116, 50, (x, y, _by, put) => {
    if (Math.hypot((x + 92) / 34, (y - EYE.y + 26 + (x + 92) * -0.1) / 5.5) < 1) put(hex('#fff2e2'), 235);
  });
export const glintPiece = (): Piece =>
  piece(-40, -48, 44, 40, (x, y, _by, put) => {
    if (Math.hypot(x + 25, (y + 25) * 1.25) < 8 || Math.hypot(x + 13, y + 37) < 2.6) put(hex('#fff2e2'));
  });
/** Where his foot is, and the top of the lifted water at its highest, at each picture pixel across (game pixels). */
export const shapeOf = (): { foot: number[]; top: number[] } => {
  const foot: number[] = [];
  const top: number[] = [];
  for (let i = 0; i < EYE_FRAME.w * 2; i++) {
    const x = (i + 0.5) / 2 - EYE_FRAME.ax;
    foot.push(Math.round(footAt(x) * 2) / 2);
    top.push(Math.abs(x) > HALF - 5 ? foot[i] : Math.round(topAt(x, 1, 1) * 2) / 2);
  }
  return { foot, top };
};

/** THE LIGHT IN THE DEEP: a great soft oval, far wider than the stone, broken a little by the water; and across the middle of it, hardly
 *  there, one long upright dark: seen for a moment, and not understood till he looks at you. */
export const LIGHT = { rx: 330, ry: 168 } as const;
export const lightPiece = (): Piece =>
  piece(-340, -172, 680, 344, (x, y, by, put) => {
    const wob = (noise(4, y * 0.05, 301) - 0.5) * 10;
    const far = Math.hypot((x + wob) / LIGHT.rx, y / LIGHT.ry);
    let v = Math.pow(sm(1, 0.12, far), 1.15) * (0.93 + 0.2 * (noise(x * 0.012, y * 0.1, 303) - 0.5));
    // (the slit)
    const tall = y / (LIGHT.ry * 0.9);
    const slit = 20 * Math.pow(Math.max(0, 1 - tall * tall), 0.8);
    v *= 1 - 0.34 * sm(slit + 9, slit - 12, Math.abs(x + wob * 0.3));
    const q = Math.floor(v * 12 + by * 0.95 + 0.5) / 12;
    if (q <= 0) return;
    put(PALE_LIGHT[q > 0.72 ? 3 : q > 0.3 ? 2 : 1], Math.round(255 * clamp01(q)));
  });
/** The same, inside the lifted water: a round pale glow. */
export const glowPiece = (): Piece =>
  piece(-130, -90, 260, 180, (x, y, by, put) => {
    const v = Math.pow(sm(1, 0, Math.hypot(x / 128, y / 88)), 1.1);
    const q = Math.floor(v * 10 + by * 0.95 + 0.5) / 10;
    if (q > 0) put(PALE_LIGHT[q > 0.7 ? 3 : q > 0.3 ? 2 : 1], Math.round(235 * clamp01(q)));
  });
