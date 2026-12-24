// THE QUEEN OF GLASS PAINTED ANEW: floor 18's boss, the same woman, as a solid of flat pieces under one light (art/anew_solid.ts), a quarter bigger.
// How she MOVES is art/gqueen_anew_moves.ts; the bake, tools/gqueen_anew_bake.ts. In the game behind GQUEEN_ANEW (godot/scripts/gqueen_anew.gd), off.
// WHO SHE IS stays (art/queen.ts, the owner's picks): tall and cold in silver and violet, a crown of glass spikes, the poisoned comb in her right
// hand, blue-black hair drawn back hard, plum lips, a bodice laced with silver, the Hush's dull pink in her eyes; she glides; nothing gory.
// WHAT IS NEW: GLASS IS HER MATERIAL. A thing of glass (`Glasses`) has one blazing edge, one dark edge and between them what is behind it. Down her
// back and her train broken pieces of MIRROR are sewn on like scales, each dark or blazing, never grey: `flash` runs down them as she turns.
// Lengths are the heroes' (art/skeleton.ts): x the way she faces, y to her left, z up; 1 is a picture dot.
import { Px, rgba } from '../engine/px';
import { edge, hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import type { Drawn7 } from './anew_solid';
import { stage } from './skin';
import type { PaintView, Stage } from './skin';
import { add, buildOf, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { Build, Skeleton, V3 } from './skeleton';

const D = Math.PI / 180;
export const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
export const mixn = (a: number, b: number, k: number): number => a + (b - a) * k;

const TALL = buildOf(91, 1.3, { shoulders: 0.8, chest: 0.8, depth: 0.84, waist: 0.56, hips: 0.84, legs: 1.04, arms: 0.98, trunk: 1.02, limbs: 0.6, pad: 1.6 });
/** Her body: a head and a half over the knight and a quarter more; a long neck. */
export const QA_BODY: Build = { ...TALL, neck: TALL.neck * 1.34 };
export const QA_CANVAS = { w: 560, h: 420, ax: 250, ay: 290 };

/** Her size in the picture over her own lengths: her head a quarter higher than it was, her crown above that. */
export const SCALE = 0.9;
export function qaStage(view: PaintView): Stage {
  const { ax, ay } = QA_CANVAS, st = stage(view, ax, ay, QA_CANVAS), at0 = st.at, near0 = st.near, seen0 = st.seen;
  return { ...st, at: (p) => { const [x, y] = at0(p); return [ax + (x - ax) * SCALE, ay + (y - ay) * SCALE]; }, near: (p) => near0(p) * SCALE, seen: (v) => mul(seen0(v) as V3, SCALE) };
}

// --- WHAT SHE IS MADE OF: seven tones each, darkest first ----------------------------------------------------------------------------------
/** Satin, nearly black: it gives back the light only in hard strips. */
const GOWN = ramp7('#07051a', '#0f0a2c', '#1c1244', '#321f66', '#543790', '#8b68c4', '#d8c2f4');
/** The same in her new fight: closed, darker than anything in her hall. */
const NIGHT = ramp7('#05040f', '#090719', '#0f0b2a', '#18113d', '#1f174a', '#2c2266', '#4a3f92');
const DEEP = ramp7('#14103a', '#1d1a56', '#2b2b7c', '#4a3c9c', '#5a6cc8', '#cfdcff', '#ffffff');
const SILVER = ramp7('#14122e', '#2c2a50', '#4e4e7a', '#7d80a8', '#adb3d2', '#dde2f4', '#ffffff');
const BLACKSILVER = ramp7('#06061a', '#0c0d26', '#171a3a', '#272d54', '#3e4876', '#7684b4', '#c4d0f0');
const TORTOISE = ramp7('#150a20', '#2a1228', '#46202e', '#6a3636', '#96604a', '#d8bca0', '#fff2dc');
/** The underskirt: silver gone violet, soft. */
const UNDER = ramp7('#141030', '#262048', '#413a68', '#655e8e', '#908bb6', '#bdbada', '#ecebfa');
const SKIN = ramp7('#3a2a58', '#6c5880', '#a48eac', '#d6c4d4', '#f2e6ec', '#fffaf8', '#ffffff');
const HAIR = ramp7('#03031a', '#060822', '#0a0e30', '#101a46', '#1a2a60', '#28407e', '#3a5698');
const PLUM = ramp7('#1c0424', '#340838', '#520e48', '#721a58', '#922c6a', '#b04a80', '#d080a4');
/** A piece of mirror: black, or the light itself. */
const MIRROR = ramp7('#0a0a24', '#141838', '#232a54', '#5a68a4', '#b8c8f4', '#eef4ff', '#ffffff');
const TOOTH = ramp7('#1e1638', '#40345c', '#786a86', '#b0a2aa', '#dcd0c8', '#f8f0e4', '#ffffff');
const POISON = ramp7('#1a0430', '#36084e', '#5c1078', '#8c22a4', '#bc48cc', '#e486ea', '#fad0ff');
const PINK = ramp7('#4c0c46', '#7a1058', '#c0206a', '#ff4f8a', '#ff86a8', '#ffc0cc', '#fff0f2');
const LINING = ramp7('#0a0822', '#161034', '#2a2050', '#463a74', '#6a5e9a', '#9a92c4', '#d2cef0');

/** What a pose says that the bones do not. */
export interface QaExtra {
  /** The left hand: 0 spread wide to 1 a fist; its bend back at the wrist and its roll, degrees. */
  curl: number;
  wrist: number;
  roll: number;
  /** Her eyes, 0 dark, 1, 2 blazing; the comb's teeth lit by the enemy's pink, 0 to 1. */
  eyes: number;
  hot: number;
  /** Where the flash is on its way down her mirrors: 0 her shoulders, 1 the last of her train; outside that, none. */
  flash: number;
  /** How far her crown has gone, 0 to 1; the crack that runs up her, 0 to 1 (hem to crown). */
  crown: number;
  crack: number;
  /** Her comb is out of her hand: where it lies and the ways of its teeth and its back. */
  comb?: { at: V3; way: V3; across: V3 } | null;
}
/** What hangs on her this moment (moves.ts): the middles of her skirt's rings, how each is turned and flares; the train's middles on the floor and how
 * wide each; the ends of her sleeves. */
export interface QaCloth { c: V3[]; turn: number[]; flare: number[]; train: V3[]; wide: number[]; sleeveL: V3[]; sleeveR: V3[] }
export interface QaFrame { s: Skeleton; x: QaExtra; cloth: QaCloth; t: number }

const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => {
  let p = add(c, mul(x, a));
  if (y) p = add(p, mul(y, b));
  if (z) p = add(p, mul(z, d));
  return p;
};
const sq = (a: V3, to: V3): V3 => norm(sub(a, mul(to, dot(a, to))), norm(cross(to, Math.abs(to[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])));
export const turnV = (v: V3, k: V3, deg: number): V3 => {
  const c = Math.cos(deg * D), s = Math.sin(deg * D);
  return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c)));
};

// --- GLASS -----------------------------------------------------------------------------------------------------------------------------------
/** `clear`: seen through whole, only a tone colder; no sheen in it. */
/** `solid`: not seen through: mirror on a silver back, cold blue in its thickness. */
export interface Splinter { a: V3; b: V3; tip: V3; k: number; clear?: boolean; solid?: boolean }
const BLAZE = rgba('#ffffff'), BLAZE2 = rgba('#b9c8ff'), DARKS = rgba('#231c58'), BODY = rgba('#7f86d8'), FACET = rgba('#d3dcff'), COLDER = rgba('#5a6ad0'), THICK = rgba('#2c3a8c'), MIRR = rgba('#93a6e6');
/** Things of glass laid on a picture, each hidden by what stands before it: one edge blazing, one dark, and what is behind them seen between. */
export function layGlass(out: Px, zs: Float32Array | null, st: Stage, list: readonly Splinter[]): void {
  const W = out.w, H = out.h, d = out.d;
  const mix = (k: number, c: readonly number[], a: number): void => {
    const i = k * 4, A = d[i + 3] / 255, o = a + A * (1 - a);
    for (let n = 0; n < 3; n++) d[i + n] = Math.round((c[n] * a + d[i + n] * A * (1 - a)) / (o || 1));
    d[i + 3] = Math.round(o * 255);
  };
  const seen = list.map((s) => ({ s, P: [s.a, s.b, s.tip].map((p) => [...st.at(p), st.near(p)] as unknown as V3) })).sort((p, q) => (p.P[0][2] + p.P[1][2]) - (q.P[0][2] + q.P[1][2]));
  for (const { s, P } of seen) {
    let [L, R] = P[0][0] < P[1][0] ? [P[0], P[1]] : [P[1], P[0]];
    const T = P[2];
    const area = (R[0] - L[0]) * (T[1] - L[1]) - (T[0] - L[0]) * (R[1] - L[1]);
    // (seen on its edge it is one blazing line)
    const thin = Math.abs(area) < 2.2 * Math.hypot(T[0] - L[0], T[1] - L[1]);
    if (area > 0) [L, R] = [R, L];
    const x0 = Math.max(1, Math.floor(Math.min(L[0], R[0], T[0]) - 1)), x1 = Math.min(W - 2, Math.ceil(Math.max(L[0], R[0], T[0]) + 1));
    const y0 = Math.max(1, Math.floor(Math.min(L[1], R[1], T[1]) - 1)), y1 = Math.min(H - 2, Math.ceil(Math.max(L[1], R[1], T[1]) + 1));
    const seg = (p: V3, q: V3, x: number, y: number): number => {
      const ex = q[0] - p[0], ey = q[1] - p[1], u = clamp(((x - p[0]) * ex + (y - p[1]) * ey) / (ex * ex + ey * ey || 1));
      return Math.hypot(x - p[0] - ex * u, y - p[1] - ey * u);
    };
    const flip = hash(Math.round(s.k * 97), 5, 3) > 0.78;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5;
      const dl = seg(L, T, px, py), dr = seg(R, T, px, py);
      const e1 = (R[0] - L[0]) * (py - L[1]) - (R[1] - L[1]) * (px - L[0]), e2 = (T[0] - R[0]) * (py - R[1]) - (T[1] - R[1]) * (px - R[0]), e3 = (L[0] - T[0]) * (py - T[1]) - (L[1] - T[1]) * (px - T[0]);
      const inside = (e1 <= 0 && e2 <= 0 && e3 <= 0) || (e1 >= 0 && e2 >= 0 && e3 >= 0);
      const [bl, dk] = flip ? [dr, dl] : [dl, dr];
      if (!inside && bl > 0.62 && (thin || dk > 0.5)) continue;
      const u = clamp(((px - (L[0] + R[0]) / 2) * (T[0] - (L[0] + R[0]) / 2) + (py - (L[1] + R[1]) / 2) * (T[1] - (L[1] + R[1]) / 2)) / ((T[0] - (L[0] + R[0]) / 2) ** 2 + (T[1] - (L[1] + R[1]) / 2) ** 2 || 1));
      const z = mixn((L[2] + R[2]) / 2, T[2], u), k = y * W + x;
      if (zs && zs[k] > z + 0.6) continue;
      if (zs && zs[k] < -1e8) zs[k] = z;
      if (s.solid) mix(k, thin ? (Math.round(s.k * 100) & 1 ? BLAZE : MIRR) : bl < 0.9 ? BLAZE : dk < 0.8 ? DARKS : bl < dk * 0.8 ? MIRR : THICK, 1);
      else if (bl < 0.72) mix(k, s.k > 0.35 || u > 0.55 ? BLAZE : BLAZE2, 1);
      else if (thin) continue;
      else if (dk < 0.72) mix(k, DARKS, 0.94);
      else if (s.clear) mix(k, COLDER, 0.2);
      else mix(k, bl < 1.9 ? FACET : BODY, bl < 1.9 ? 0.5 : 0.24);
    }
  }
}

/** HER CROWN: frozen water, thrown: the way round it (0 her brow), how tall, how wide at its root, how far it leans out, and round after its neighbour. */
const CROWN: readonly (readonly [number, number, number, number, number])[] = [
  [8, 23, 4.6, 0.12, 4], [58, 12, 4.4, 0.5, 6], [104, 33, 5.0, 0.42, 10], [156, 18, 4.8, 0.7, 6], [210, 41, 5.4, 0.46, -8], [262, 14, 4.6, 0.72, -6], [312, 29, 4.8, 0.36, -8],
];
export function crownOf(s: Skeleton, gone = 0): Splinter[] {
  const [f, l, u] = s.face, c = at3(s.head, f, -1.0, u, 7.0), out: Splinter[] = [];
  CROWN.forEach(([deg, tall, w, lean, after], i) => {
    if (gone > 0 && hash(i, 3, 41) * 0.92 < gone) return;
    const o = (a: number): V3 => add(mul(f, Math.cos(a * D)), mul(l, Math.sin(a * D)));
    const r = 6.2, out1 = o(deg), way = norm(at3(at3(u, out1, lean), o(deg + 90), after / 45, f, -0.16));
    const m = at3(c, out1, r, u, 1.0), side = o(deg + 90);
    out.push({ a: at3(m, side, -w), b: at3(m, side, w), tip: at3(m, way, tall), k: clamp(tall / 40), clear: true });
  });
  return out;
}

export const COMB = { half: 4.7, long: 25, teeth: 6 } as const;
export interface CombAt { back: V3; way: V3; across: V3; tips: V3[]; tip: V3 }
export function combOf(at: V3, way: V3, across: V3): CombAt {
  const w = norm(way), a = sq(across, w), n = cross(a, w), tips: V3[] = [];
  for (let i = 0; i < COMB.teeth; i++) { const k = (i / (COMB.teeth - 1)) * 2 - 1; tips.push(at3(at, a, k * COMB.half * 3.0, w, COMB.long * (1 - 0.16 * k * k), n, 2.6)); }
  return { back: at, way: w, across: a, tips, tip: at3(at, w, COMB.long) };
}
export const combIn = (s: Skeleton): CombAt => combOf(at3(s.handR, s.point, 1.6), s.point, s.across);

/** A slim hand, open or shut: from the wrist along `d`, its back toward `n`. */
function hand(b: Solid7, name: string, m: number, w: V3, d: V3, n: V3, side: number, curl: number): void {
  const a = norm(cross(n, d));
  const pal = (h: number, wd: number, th: number): V3[] => [at3(w, d, h, a, -wd, n, -th), at3(w, d, h, a, -wd, n, th), at3(w, d, h, a, wd, n, th), at3(w, d, h, a, wd, n, -th)];
  b.loft(`${name}palm`, m, [pal(-1, 1.2, 1.0), pal(2.4, 2.3, 1.0), pal(4.8, 2.3, 0.8)], { cap: [true, true] });
  const finger = (nm: string, base: V3, dir: V3, L: number, bend: number): void => {
    const nn = sq(n, dir), ax = norm(cross(nn, dir));
    const v1 = turnV(dir, ax, bend * 0.6), v2 = turnV(dir, ax, bend * 1.7), p1 = at3(base, v1, L * 0.5), p2 = at3(p1, v2, L * 0.55);
    b.loft(nm, m, along([{ p: base, x: 1.0, y: 1.0 }, { p: p1, x: 0.95, y: 0.95 }, { p: p2, x: 0.35, y: 0.35 }], nn, 4, 45), { cap: [true, true] });
  };
  for (let i = 0; i < 4; i++) {
    const k = (i - 1.5) / 1.5;
    finger(`${name}f${i}`, at3(w, d, 4.6, a, k * 1.9), norm(at3(d, a, k * 0.5 * (1 - 0.8 * curl))), [7, 8.4, 8, 6.2][i], mixn(8, 78, curl));
  }
  finger(`${name}th`, at3(w, d, 1.6, a, side * 1.8), norm(at3(mul(d, 0.7), a, side * mixn(0.9, 0.4, curl))), 6, mixn(6, 40, curl));
}

/** HER, one moment, from one side, before the light goes round her edge. */
export interface QaDrawn { px: Px; ax: number; ay: number; z: Float32Array; st: Stage; dr: Drawn7; tip: [number, number]; head: [number, number]; hot: number }
export function drawQa(fr: QaFrame, view: PaintView, o: { crown?: boolean; glass?: number; glassAt?: number; noComb?: boolean; onlyComb?: boolean; cells?: number; bright?: number; train?: boolean; under?: number; mirrorComb?: boolean; onlyCrown?: boolean; closed?: boolean } = {}): QaDrawn {
  // (`under`: her skirts so much darker, where they are thrown open to the light)
  // (`closed`: her body one dark shape, no mirrors down her front, the pieces on her back deep blue and violet: what is light on her is her face, her
  //  hands and her glass; one cold edge from above goes round her: `coldEdge`)
  // (`mirrorComb`: her comb of the same stuff as her crown: straight splinters of mirror in a silver back; `onlyCrown`: that alone)
  // (`cells`, `bright`: the great train of her drawn fight, tools/gqueen_fight_drawn.ts: larger pieces, more of them blazing, its hem broken;
  //  `train` false: none on the floor: in her new fight it is a cloth of its own, laid by the game: godot/scripts/act3/gqueen_train.gd)
  const { w: W, h: H, ax, ay } = QA_CANVAS;
  const st = qaStage(view);
  const { s, x, cloth } = fr;
  const b = new Solid7();
  b.fire = PINK;
  const gown = b.stuff({ ramp: o.closed ? NIGHT : GOWN, gain: o.closed ? 1.35 : 1.55, lift: -0.03 - 0.6 * (o.under ?? 0), gloss: 0.86, shine: 2, edge: true, whole: 5 });
  const lining = b.stuff({ ramp: o.closed ? NIGHT : LINING, gain: 1.1, lift: -0.1, whole: 4 });
  const under = b.stuff({ ramp: o.closed ? NIGHT : UNDER, gain: 1.4, lift: -0.02 - (o.under ?? 0), whole: 4 });
  const silver = b.stuff({ ramp: SILVER, gain: 1.6, lift: 0.04, gloss: 0.8, shine: 1, edge: true });
  const band = b.stuff({ ramp: BLACKSILVER, gain: 1.5, lift: -0.04, edge: true, gloss: 0.93, shine: 1 });
  const skin = b.stuff({ ramp: SKIN, gain: 1.25, lift: 0.2, least: 2, whole: 3, takes: 0.5 });
  const face = b.stuff({ ramp: SKIN, gain: 0.95, lift: 0.27, least: 3, whole: 3, takes: 0.3 });
  const throat = b.stuff({ ramp: SKIN, gain: 1.2, lift: -0.02, least: 1, whole: 3 });
  const hair = b.stuff({ ramp: HAIR, gain: 1.4, lift: -0.06, whole: 3 });
  const flat = (r: typeof HAIR, tone: number, glows = false): number => b.stuff({ ramp: r, takes: 0, glows, bold: 1.8, paint: (_u, _v, tn) => tone - tn });
  const ink = flat(HAIR, 0), lips = flat(PLUM, 3), pink = flat(PINK, x.eyes > 1.3 ? 5 : 3, true), white = flat(SKIN, 6), shade = flat(SKIN, 2), drop = flat(POISON, 5, true);
  const tooth = b.stuff({ ramp: TORTOISE, gain: 1.5, lift: 0.0, bold: 1.1, paint: (u, _v, tn) => (u > 0.86 ? [poison, 4] as const : u < 0.08 ? [silver, 3] as const : tn > 4 && u < 0.3 ? -1 : 0) });
  const poison = b.stuff({ ramp: POISON, bold: 1.4 });

  // --- THE MIRRORS: cells of broken pieces, by how far down her and how far across (dots) ---
  const cell = (down: number, over: number, k: number, u: number, seed: number): readonly [number, number] => {
    // (which piece this is: the nearest of a scatter of middles, no two pieces of one shape)
    const S = o.cells ?? 5.0, r0 = Math.floor(down / S), c0 = Math.floor(over / S);
    let d1 = 1e9, d2 = 1e9, id = 0, mx = 0;
    for (let r = r0 - 1; r <= r0 + 1; r++) for (let c = c0 - 1; c <= c0 + 1; c++) {
      const q = hash(r, c, seed), w = hash(c, r, seed + 40), dy = down - (r + 0.12 + 0.76 * q) * S, dx = over - (c + 0.12 + 0.76 * w) * S, d = Math.hypot(dx, dy * 0.9);
      if (d < d1) { d2 = d1; d1 = d; id = hash(r * 7 + c, seed, 9 + k); mx = dx + dy; } else if (d < d2) d2 = d;
    }
    // (the dark of the cloth between two of them)
    if (d2 - d1 < 0.85) return [gown, 0];
    const off = Math.abs(u - x.flash);
    if (off < 0.05 + 0.09 * id) return [mirror, off < 0.05 && mx < 0 ? 6 : 5];
    if (id > (o.bright ?? 0.87)) return [mirror, mx < 0 ? 6 : 5];
    if (o.cells && id > 0.42) return [mirror, id > 0.6 && mx < 0 ? 4 : 3];
    return [mirror, id < 0.4 ? 0 : mx < -1 ? 2 : 1];
  };
  const mirror = b.stuff({ ramp: o.closed ? DEEP : MIRROR });

  const [cf, cl, cu] = s.chest, [hf, hl, hu] = s.hips;
  const N = 20;
  // --- THE GOWN: laced tight to the waist, then in great folds to the floor --------------------------------------------------------------------
  const FOLD = [1, 0.2, -1, -0.25];
  const rows: V3[][] = [];
  const body = (c: V3, fx: V3, fy: V3, rx: number, ry: number, a: number): void => { rows.push(ring(c, mul(fx, rx), mul(fy, ry), N, (_d, j) => 1 + a * FOLD[j % 4], 0)); };
  body(at3(s.neck, cu, -4.2, cf, 0.2), cf, cl, 4.4, 8.4, 0);
  body(at3(lerp3(s.neck, s.ribs, 0.55), cf, 1.0), cf, cl, 6.2, 7.8, 0);
  body(at3(s.ribs, cu, -1), cf, cl, 4.9, 6.2, 0);
  body(at3(s.waist, hu, 0), norm(add(cf, hf)), norm(add(cl, hl)), 4.1, 4.9, 0);
  body(at3(s.pelvis, hu, 2.4), hf, hl, 5.8, 7.6, 0.03);
  const TOP = rows.length;
  cloth.c.forEach((c, i) => {
    const n = cloth.c.length, a = cloth.turn[i] * D, up = norm(sub(i ? cloth.c[i - 1] : s.pelvis, c), [0, 0, 1]);
    const fx = sq([Math.cos(a), Math.sin(a), 0], up), fy = cross(up, fx), r = cloth.flare[i], k = (i + 1) / n;
    rows.push(ring(c, mul(fx, r * 0.92), mul(fy, r), N, (_d, j) => 1 + (0.05 + 0.13 * k) * FOLD[j % 4], 0).map((p, j) => (i === n - 1 ? [p[0], p[1], Math.max(0.4, p[2] + [0, 0.6, 1.4, 0.4][j % 4])] as V3 : p)));
  });
  b.loft('gown', gown, rows, { back: lining, dk: (i, j) => (j % 4 === 1 || j % 4 === 2 ? -0.1 : 0.05) * (o.under ? 3.2 : 1) - (o.under ? 0.07 * ((i * 3 + j) % 3) : 0) });
  /** A point on the gown: how many rows down, which way round (degrees from her front, to her left), how far off it. */
  const on = (i: number, deg: number, off: number): V3 => {
    const i0 = Math.min(rows.length - 1, Math.floor(i)), i1 = Math.min(rows.length - 1, i0 + 1), a = (((deg / 360) * N) % N + N) % N, j = Math.floor(a);
    const g = (r: V3[]): V3 => lerp3(r[j], r[(j + 1) % N], a - j), mid = (r: V3[]): V3 => mul(r.reduce((p, q) => add(p, q), [0, 0, 0] as V3), 1 / N);
    const p = lerp3(g(rows[i0]), g(rows[i1]), i - i0), c = lerp3(mid(rows[i0]), mid(rows[i1]), i - i0);
    return add(p, mul(norm(sub(p, c)), off));
  };
  const last = rows.length - 1;
  // THE UNDERSKIRT where the gown opens, silver, and a line of mirrors down either side of the opening
  {
    const A: V3[][] = [];
    for (let i = TOP - 1; i <= last; i += 0.5) { const w = mixn(7, 25, ((i - TOP + 1) / (last - TOP + 1)) ** 0.8); A.push((o.under ? [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1] : [-1, -0.4, 0.25, 1]).map((q, j) => on(i, q * w, o.under && j % 2 ? 2.2 : 0.75))); }
    b.loft('under', under, A, { open: true, dk: (i, j) => (o.under ? (j % 2 ? -0.26 : 0.1) - 0.05 * (i % 3) : [0.06, -0.12, 0.02][j]) });
    if (!o.closed) for (const S of [1, -1]) {
      const B: V3[][] = [], T: number[] = [];
      for (let i = TOP - 1.6; i <= last; i += 0.5) { const k = clamp((i - TOP + 1) / (last - TOP + 1)), w = mixn(7, 25, k ** 0.8), wd = mixn(26, 20, k); B.push([on(i, S * (w - 1), 1.1), on(i, S * (w + wd), 1.3)]); T.push(k); }
      const m = b.stuff({ ramp: MIRROR, paint: (u, v) => cell(u * 62, v * 7.2, 1, u * 0.55 + 0.1, 11 + S) });
      b.loft(`hemline${S}`, m, B, { open: true });
    }
  }
  // THE STOMACHER, silver, broad at the neckline and narrow at the waist, laced across
  {
    const lace = b.stuff({ ramp: o.closed ? BLACKSILVER : SILVER, gain: 1.4, lift: 0.0, paint: (u, v, tn) => { const q = u * 6.5, k = q - Math.floor(q); return Math.abs(k - Math.abs(v - 0.5) * 1.5) < 0.17 ? [gown, 0] as const : tn > 5 ? -1 : 0; } });
    b.loft('lace', lace, [[on(0.75, 27, 0.8), on(0.75, 0, 1.0), on(0.75, -27, 0.8)], [on(1.6, 24, 0.8), on(1.6, 0, 1), on(1.6, -24, 0.8)], [on(3, 17, 0.7), on(3, 0, 0.9), on(3, -17, 0.7)], [on(3.7, 3, 0.8), on(3.7, 0, 0.9), on(3.7, -3, 0.8)]], { open: true });
    b.loft('girdle', o.closed ? band : silver, [[...Array(N).keys()].map((j) => on(3.05, j * 18, 0.7)), [...Array(N).keys()].map((j) => on(3.45, j * 18, 0.7))]);
    // her throat and what the square neckline leaves bare
    b.loft('breast', skin, [[at3(s.neck, cl, 5.6, cf, 1.2, cu, -1.2), at3(s.neck, cf, 3.6, cu, -1.4), at3(s.neck, cl, -5.6, cf, 1.2, cu, -1.2)], [on(0.1, 46, 0.7), on(0.1, 0, 0.9), on(0.1, -46, 0.7)], [on(0.75, 34, 0.75), on(0.75, 0, 0.95), on(0.75, -34, 0.75)]], { open: true });
  }
  b.loft('yoke', gown, [ring(at3(s.neck, cu, 0.2, cf, -0.8), mul(cf, 3.0), mul(cl, 4.4), 10), ring(at3(s.neck, cu, -4.2, cf, 0), mul(cf, 4.5), mul(cl, 8.6), 10)]);
  b.loft('neck', throat, [ring(at3(s.neck, cu, -2.4), mul(cf, 2.7), mul(cl, 3.0), 8), ring(lerp3(s.neck, s.skull, 0.5), mul(cf, 2.2), mul(cl, 2.3), 8), ring(at3(s.skull, s.face[2], 1), mul(s.face[0], 2.4), mul(s.face[1], 2.4), 8)], { dk: () => -0.05 });
  { const n = at3(s.neck, cu, -0.6, cf, 0.6); b.loft('chain', silver, [ring(n, mul(cf, 3.5), mul(cl, 3.8), 10), ring(at3(n, cu, 1.1), mul(cf, 3.2), mul(cl, 3.5), 10)]); }

  // --- THE MANTLE: from her shoulders down her back and out along the floor, all of it broken mirror ----------------------------------------------
  {
    const R: { m: V3; l: V3; w: number; n: V3 }[] = [];
    const down = (i: number, w: number, off: number): void => { const p = on(i, 180, off), l = norm(sub(on(i, 150, off), on(i, 210, off))); R.push({ m: p, l, w, n: mul(norm(sub(p, on(i, 0, off))), 1) }); };
    R.push({ m: at3(s.neck, cu, -1.6, cf, -4.2), l: cl, w: 9.4, n: mul(cf, -1) });
    down(1, 9.0, 2.0); down(2, 7.6, 2.2); down(3, 6.8, 2.2); down(4, 8.6, 2.2);
    for (let i = TOP; i <= last - 1; i++) down(i, cloth.flare[i - TOP] * 0.98, 2.4);
    let L = 0;
    const dn: number[] = [0];
    const TRAIN = o.train === false ? [] : cloth.train;
    TRAIN.forEach((p, i) => {
      const q = i ? cloth.train[i - 1] : R[R.length - 1].m, w = sub(p, q);
      // (it bends with its neighbours, never folds over itself)
      const l0 = R[R.length - 1].l, l1 = norm(cross([0, 0, 1], norm([-w[0], -w[1], 0], [1, 0, 0])));
      R.push({ m: p, l: norm(add(mul(l0, 0.9), mul(l1, dot(l0, l1) < 0 ? -1 : 1)), l0), w: cloth.wide[i], n: [0, 0, 1] });
    });
    for (let i = 1; i < R.length; i++) dn.push((L += len(sub(R[i].m, R[i - 1].m))));
    const COLS = o.cells ? 10 : 6;
    const sheet = R.map((r, i) => Array.from({ length: COLS + 1 }, (_, j): V3 => {
      const k = 1 - (j / COLS) * 2, wrap = i < R.length - TRAIN.length ? (1 - k * k) : 0.35 + 0.65 * (j & 1);
      const end = i === R.length - 1 && TRAIN.length ? (j & 1 ? 4 : 0.5) * (0.7 + 0.6 * hash(j, 4, 4)) * (o.cells ? 4.2 : 1) : 0;
      const back = i ? norm(sub(r.m, R[i - 1].m)) : r.n;
      const p = at3(at3(r.m, r.l, k * r.w, r.n, (wrap - 0.6) * (i < R.length - TRAIN.length ? 3.2 : 2.2)), back, end);
      return [p[0], p[1], Math.max(0.5, p[2])];
    }));
    const m = b.stuff({ ramp: o.closed ? DEEP : MIRROR, paint: (u, v) => {
      const i = Math.min(R.length - 2, Math.floor(u * (R.length - 1))), k = u * (R.length - 1) - i, far = mixn(dn[i], dn[i + 1], k), w = mixn(R[i].w, R[i + 1].w, k), over = (v - 0.5) * 2 * w;
      if (Math.abs(v - 0.5) * 2 * w > w - 1.2) return [o.closed ? band : silver, 4] as const;
      return cell(far, over + 100, 0, far / L, 5);
    } });
    b.loft('mantle', m, sheet, { open: true, back: o.cells ? m : lining });
  }

  // --- HER ARMS: tight sleeves of the gown, open from the elbow into long hanging points; a band of silver at the shoulder ---------------------------
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L', sg = left ? 1 : -1, sh = left ? s.shoulderL : s.shoulderR, el = left ? s.elbowL : s.elbowR, wr = left ? s.handL : s.handR, tail = left ? cloth.sleeveL : cloth.sleeveR;
    const ud = norm(sub(el, sh), [0, 0, -1]), fd = norm(sub(wr, el), cf), a = sq([0.3, 0, 1], ud), g = sq([0.2, 0, 1], fd);
    const rr = (c: V3, d: V3, up: V3, r: number, r2 = r): V3[] => ring(c, mul(up, r), mul(cross(d, up), r2), 7);
    // (a point of mirror standing over each shoulder, a hard small wing)
    b.loft(`cap${S}`, silver, [rr(at3(sh, ud, 1.6), ud, a, 4.0), rr(at3(sh, ud, 3.4), ud, a, 3.7)]);
    b.loft(`up${S}`, gown, [rr(at3(sh, ud, -1.6), ud, a, 2.6), rr(at3(sh, ud, 1), ud, a, 3.8), rr(lerp3(sh, el, 0.5), ud, a, 3.1), rr(el, norm(add(ud, fd)), norm(add(a, g)), 2.8), rr(lerp3(el, wr, 0.55), fd, g, 2.5), rr(at3(wr, fd, -2.2), fd, g, 2.1)], { cap: [true, true] });
    b.loft(`cuff${S}`, silver, [rr(at3(wr, fd, -3.4), fd, g, 2.6), rr(at3(wr, fd, -1.6), fd, g, 2.5)], { cap: [true, true] });
    // (the hanging sleeve: open under the forearm, its edge silver, its point far down)
    {
      const e0 = lerp3(el, wr, 0.05), e1 = lerp3(el, wr, 0.86), out = norm(cross(fd, [0, 0, 1]), cl);
      const A = tail.map((p, i): V3[] => { const k = i / (tail.length - 1), w = 1 - k ** 1.3, c = p, half = mul(sub(e1, e0), 0.5 * w); return [sub(c, half), at3(c, out, sg * 2.4 * w), add(c, half)]; });
      b.loft(`sleeve${S}`, gown, [[e0, at3(lerp3(e0, e1, 0.5), out, sg * 2.6), e1], ...A], { open: true, back: lining, dk: (_i, j) => (j ? 0.07 : -0.06) });
      const E = [e1, ...A.map((r) => r[2])];
      b.loft(`hemS${S}`, o.closed ? band : silver, E.map((p, i) => { const q = E[Math.min(E.length - 1, i + 1)], w = i < E.length - 1 ? norm(sub(q, p)) : [0, 0, -1] as V3, n = sq(sub(e0, e1), w); return [p, at3(p, n, 1.3)]; }), { open: true });
    }
    if (left) {
      const n0 = sq(add([0, 0, 1], mul(hf, -0.3)), fd), n1 = turnV(n0, fd, x.roll), axis = cross(n1, fd);
      hand(b, 'handL', skin, wr, turnV(fd, axis, -x.wrist), turnV(n1, axis, -x.wrist), -1, x.curl);
    } else if (o.noComb) { const n0 = sq(add([0, 0, 1], mul(hf, -0.3)), fd); hand(b, 'handR', skin, wr, fd, n0, 1, 0.05); }
    else if (x.comb) hand(b, 'handR', skin, wr, fd, sq([0, 0, 1], fd), 1, 0.35);
  }

  // --- THE COMB ---------------------------------------------------------------------------------------------------------------------------------
  const cm = x.comb ? combOf(x.comb.at, x.comb.way, x.comb.across) : combIn(s);
  if (!o.noComb) {
    const { back: c, way: w, across: a } = cm, n = cross(a, w);
    const P = (k: number, h: number): V3 => at3(c, a, k * COMB.half * (o.mirrorComb ? 2.0 : 1.3), w, h - 1.2 - (o.mirrorComb ? -0.4 : 1.2) * k * k);
    // (its back a bar of black silver, in her fist)
    b.loft('combback', o.mirrorComb ? silver : band, along([-1, -0.6, 0, 0.6, 1].map((k) => ({ p: P(k, Math.abs(k) > 1 ? -2.2 : 0), x: Math.abs(k) > 1 ? 0.7 : 1.2 - 0.3 * Math.abs(k), y: Math.abs(k) > 1 ? 0.7 : 1.2 })), w, 5), { cap: [true, true] });
    if (!o.mirrorComb) for (let i = 0; i < COMB.teeth; i++) {
      const k = (i / (COMB.teeth - 1)) * 2 - 1, L = COMB.long * (1 - 0.16 * k * k), r = at3(c, a, k * COMB.half, w, 1 - 1.5 * k * k);
      b.loft(`tooth${i}`, tooth, along([{ p: r, x: 1.1, y: 1.4 }, { p: at3(r, w, L * 0.34, n, -3.0, a, k * 6.6), x: 1.35, y: 1.5 }, { p: at3(r, w, L * 0.7, n, -2.4, a, k * 9.6), x: 1.1, y: 1.1 }, { p: cm.tips[i], x: 0.35, y: 0.35 }], n, 4, 45), { cap: [true, true] });
    }
    if (!x.comb) {
      // her fist closed over its back
      const fd = norm(sub(s.handR, s.elbowR), [0, 0, -1]), k = sq(mul(fd, -1), a);
      b.block('fist', skin, at3(c, k, 1.8, w, -0.6), mul(a, 4.6), mul(k, 2.2), mul(cross(a, k), 1.9));
      for (let i = 0; i < 4; i++) b.loft(`knuckle${i}`, skin, along([{ p: at3(c, a, (i - 1.5) * 2.3, k, 3.0, w, 0.8), x: 0.95, y: 0.95 }, { p: at3(c, a, (i - 1.5) * 2.3, k, 0.8, w, 2.6), x: 0.9, y: 0.9 }, { p: at3(c, a, (i - 1.5) * 2.3, k, -2.0, w, 1.4), x: 0.7, y: 0.7 }], a, 4, 45), { cap: [true, true] });
    }
    // (one drop, now and then, off the lowest of them)
    if (!x.comb && !o.mirrorComb) {
      const u = ((fr.t % 1.4) / 1.4 - 0.45) / 0.55, low = cm.tips.reduce((q, p) => (p[2] < q[2] ? p : q));
      if (u > 0 && low[2] - 60 * u * u > 1) { const d: V3 = [low[0], low[1], low[2] - 60 * u * u], q = 1.1; b.quad('drop', drop, at3(d, hl, q), at3(d, [0, 0, 1], 1.9), at3(d, hl, -q), at3(d, [0, 0, 1], -1.3)); }
    }
    if (x.hot > 0.05) b.glows.push({ a: at3(c, w, 6), b: cm.tip, r: 13, k: 0.9 * x.hot });
  }

  // --- HER HEAD ----------------------------------------------------------------------------------------------------------------------------------
  {
    const [f, l, u] = s.face, c = s.head, K = 1.1;
    const P = (px: number, py: number, pz: number): V3 => at3(c, f, px * K, l, py * K, u, pz * K);
    // (chin, jaw, mouth, cheekbone, eye, brow, hairline: how far forward and how wide its front, its cheek, its ear)
    const Z = [[-8.7, 5.4, 1.1, 4.0, 1.7, 1.5, 2.0], [-6.6, 6.1, 1.8, 3.8, 3.4, 0.2, 4.3], [-3.6, 6.4, 2.3, 3.6, 4.7, -0.6, 5.3], [-0.6, 6.1, 2.7, 3.6, 5.7, -0.8, 5.8], [2.4, 6.0, 3.0, 3.6, 5.5, -0.8, 5.8], [5.6, 5.6, 2.8, 3.2, 4.8, -0.8, 5.4], [7.2, 4.6, 2.2, 2.6, 3.8, -0.8, 4.6]];
    b.loft('face', face, Z.map(([z, xf, wf, xc, wc, xe, we]) => [P(xe, we, z), P(xc, wc, z), P(xf, wf, z), P(xf, -wf, z), P(xc, -wc, z), P(xe, -we, z)]), { open: true, dk: (i, j) => (i < 2 && (j === 1 || j === 3) ? -0.1 : 0) - (i < 1 ? 0.1 : 0) });
    b.tri('face', face, P(1.5, 2.0, -8.7), P(5.4, 0, -8.8), P(1.5, -2.0, -8.7), -0.3);
    // the nose: one lit side and a dark one
    b.tri('nose', face, P(6.4, 0.5, 2.6), P(8.0, 0, -2.0), P(6.4, 1.3, -2.5), 0.05);
    b.tri('nose', shade, P(6.4, -0.5, 2.6), P(8.0, 0, -2.0), P(6.4, -1.3, -2.5));
    b.tri('nose', shade, P(6.4, 1.3, -2.5), P(8.0, 0, -2.0), P(6.4, -1.3, -2.5));
    for (const S of [1, -1]) {
      // the eye: long, its lid drawn dark and up at its outer end; the Hush's pink in it
      const q = (y: number, z: number, o2 = 0.35): V3 => P((y < 3 ? 6.1 : 6.1 - (y - 3) * 0.95) + o2, S * y, z);
      b.loft('eye', ink, [[q(0.9, -0.1), q(0.9, 1.1)], [q(2.9, -0.8), q(2.9, 2.2)], [q(4.9, 0.8), q(5.4, 2.8)]], { open: true });
      if (x.eyes > 0.1) b.quad('iris', pink, q(2.4, 0.2, 0.8), q(3.6, 0.2, 0.8), q(3.6, 1.35, 0.8), q(2.4, 1.35, 0.8));
      b.quad('brow', ink, q(3.0, 4.3), q(5.0, 4.9), q(5.1, 5.6), q(3.0, 5.2));
    }
    b.quad('lips', lips, P(6.9, 1.9, -5.1), P(7.1, 0, -4.5), P(7.1, 0, -6.1), P(6.8, 0.9, -5.9));
    b.quad('lips', lips, P(6.9, -1.9, -5.1), P(6.8, -0.9, -5.9), P(7.1, 0, -6.1), P(7.1, 0, -4.5));
    // THE HAIR, drawn back hard from her brow into a high coil, a silver pin through it
    const Hr = (z: number, fr: number, bk: number, w: number, o2 = 0): V3[] => Array.from({ length: 12 }, (_, j) => { const a = ((j + 0.5) / 12) * Math.PI * 2, cx = Math.cos(a); return P(o2 + (cx > 0 ? cx * fr : cx * bk), Math.sin(a) * w, z); });
    b.loft('hair', hair, [Hr(-5.4, 0.3, 4.6, 4.2, -1.6), Hr(-2.6, 0.5, 6.4, 5.9, -1.0), Hr(1.5, 0.9, 7.6, 6.7, -0.6), Hr(5.0, 3.2, 7.6, 6.4), Hr(6.9, 5.4, 6.6, 5.6), Hr(8.8, 3.6, 4.6, 4.0), Hr(9.4, 0.5, 0.6, 0.5)], { cap: [true, true], dk: (_i, j) => (j & 1 ? 0.05 : -0.05) });
    for (const S of [1, -1]) b.quad('hair', hair, P(-0.6, S * 6.4, 1.5), P(4.0, S * 5.1, 5.8), P(2.6, S * 5.9, 1.2), P(0.4, S * 5.9, -4.0));
    const knot = P(-8.6, 0, 1.4);
    b.ball('coil', hair, knot, mul(f, 4.2), mul(l, 4.7), mul(u, 4.4), 4, 7);
    b.loft('pin', silver, along([{ p: at3(knot, l, -7.6, u, 2.4), x: 0.8, y: 0.8 }, { p: at3(knot, l, 7.6, u, -1.6), x: 0.8, y: 0.8 }], f, 4), { cap: [true, true] });
    // the circlet the glass stands in
    if (x.crown < 0.98) {
      // (black silver, a hard narrow band on her brow: what parts the glass from the hair)
      const cc = at3(c, f, -0.8, u, 5.2), rg = (h: number, r: number): V3[] => ring(at3(cc, u, h, f, h < 1 ? 0.5 : 0), mul(f, r), mul(l, r * 0.96), 12);
      b.loft('circlet', band, [rg(-0.6, 7.2), rg(0.4, 7.8), rg(2.6, 7.8), rg(3.4, 7.1)], { cap: [false, true] });
      b.quad('gem', poison, at3(cc, f, 8.6, l, 1.3, u, 1.4), at3(cc, f, 8.4, u, 3.2), at3(cc, f, 8.6, l, -1.3, u, 1.4), at3(cc, f, 8.6, u, -0.4));
    }
  }
  void white;

  // (HER IMAGE IN A GLASS that stands across her left at `glass`: every piece of her turned over in it, so the comb is in the other hand)
  const gA = ((o.glassAt ?? 90) - 90) * D, gc = Math.cos(2 * gA), gs = Math.sin(2 * gA), gn: V3 = [-Math.sin(gA), Math.cos(gA), 0];
  const flipped = (p: V3): V3 => [p[0] * gc + p[1] * gs, p[0] * gs - p[1] * gc, p[2]];
  const over = (p: V3): V3 => add(flipped(p), mul(gn, 2 * (o.glass as number)));
  let crown = o.crown === false ? [] : crownOf(s, x.crown);
  if (o.mirrorComb && !o.noComb && !o.onlyCrown) {
    // (five long ones and one short beside its end, no two of a length: straight, tapering, each its own width)
    const { back: c, way: w, across: a } = cm;
    [[-1, 0.86, 1.7], [-0.6, 1.1, 1.9], [-0.2, 1.24, 2.0], [0.2, 1.06, 1.9], [0.6, 1.2, 1.9], [1, 0.8, 1.6]].forEach(([k, l, wd], i) => {
      const m = at3(c, a, k * COMB.half * 1.62, w, 0.2);
      crown.push({ a: at3(m, a, -wd), b: at3(m, a, wd), tip: at3(m, w, COMB.long * l, a, k * 0.8), k: 0.9 + i * 0.01, solid: true });
    });
  }
  if (o.glass !== undefined) {
    b.tris.forEach((t, i) => { b.tris[i] = { ...t, p: [over(t.p[0]), over(t.p[1]), over(t.p[2])], n: flipped(t.n) }; });
    b.glows.length = 0;
    crown = crown.map((c) => ({ ...c, a: over(c.a), b: over(c.b), tip: over(c.tip) }));
  }
  if (o.onlyComb) { const g = new Set([0, 1, 2, 3, 4, 5].map((i) => b.named(`tooth${i}`)).concat(b.named('combback'))); b.tris.splice(0, b.tris.length, ...b.tris.filter((t) => g.has(t.g))); crown = crown.filter((q) => q.solid); }
  if (o.onlyCrown) { const g = new Set([b.named('circlet'), b.named('gem')]); b.tris.splice(0, b.tris.length, ...b.tris.filter((t) => g.has(t.g))); crown = crownOf(s, 0); }
  const dr = paint7(b, st, [], W, H, null);
  const out = dr.px;
  layGlass(out, dr.z, st, crown);
  return { px: out, ax, ay, z: dr.z, st, dr, tip: st.at(cm.tip) as [number, number], head: st.at(s.head) as [number, number], hot: x.hot };
}

/** THE LIGHT HER CROWN THROWS on the floor: small torn pieces of it, which wander as she turns. Laid under her, over the floor. */
export function tornLights(d: QaDrawn, fr: QaFrame): void {
  for (const [i, sd] of [[0, 1], [1, -1], [2, 1], [3, -1], [4, 0]] as const) {
    // (and on her shoulders and her breast)
    const w = Math.sin(fr.t * 1.1 + i * 2) + Math.atan2(fr.s.face[0][1], fr.s.face[0][0]) * 2, p = at3(at3(fr.s.neck, fr.s.chest[1], sd * (4.5 + 2.4 * w)), fr.s.chest[2], -2.4 - 1.6 * i + w, fr.s.chest[0], i & 1 ? 5 : -5), [qx, qy] = d.st.at(p);
    for (const [dx, dy] of [[0, 0], [1, 0], [2, -1], [1, 1]]) { const k = (Math.floor(qy) + dy) * d.px.w + Math.floor(qx) + dx, j = k * 4; if (d.px.d[j + 3] < 255 || d.z[k] - d.st.near(p) > 4) continue; for (let n = 0; n < 3; n++) d.px.d[j + n] += (([201, 210, 255][n] - d.px.d[j + n]) * 0.62) | 0; }
  }
  const { px, st } = d, W = px.w, turn = Math.atan2(fr.s.face[0][1], fr.s.face[0][0]);
  const c = rgba('#c9d2ff');
  for (let i = 0; i < 11; i++) {
    const a = turn * 1.6 + i * 2.4 + 0.25 * Math.sin(fr.t * 1.1 + i), r = 20 + 20 * hash(i, 1, 77), m: V3 = [fr.s.pelvis[0] + Math.cos(a) * r, fr.s.pelvis[1] + Math.sin(a) * r, 0];
    const way: V3 = [Math.cos(a + 0.6), Math.sin(a + 0.6), 0], sd: V3 = [-way[1], way[0], 0], L = 3 + 6 * hash(i, 2, 77), w = 1.2 + 1.6 * hash(i, 3, 77);
    const P = [at3(m, way, L), at3(m, sd, w), at3(m, way, -L * 0.7), at3(m, sd, -w)].map((p) => st.at(p));
    for (let y = Math.floor(Math.min(...P.map((p) => p[1]))); y <= Math.max(...P.map((p) => p[1])); y++) for (let x = Math.floor(Math.min(...P.map((p) => p[0]))); x <= Math.max(...P.map((p) => p[0])); x++) {
      let s0 = 0, ok = true;
      for (let k = 0; k < 4; k++) { const p = P[k], q = P[(k + 1) % 4], e = (q[0] - p[0]) * (y + 0.5 - p[1]) - (q[1] - p[1]) * (x + 0.5 - p[0]); if (s0 && e * s0 < 0) ok = false; if (e) s0 = Math.sign(e); }
      const k = (y * W + x) * 4;
      if (!ok || x < 1 || y < 1 || x >= W - 1 || y >= px.h - 1 || px.d[k + 3]) continue;
      px.d[k] = c[0]; px.d[k + 1] = c[1]; px.d[k + 2] = c[2]; px.d[k + 3] = i % 3 ? 70 : 120;
    }
  }
}
/** ONE COLD EDGE OF LIGHT, from above: along every upper edge of her dark shape, against what is behind her and where one dark part of her stands before another. */
export function coldEdge(px: Px): void {
  const { w: W, h: H, d } = px, src = d.slice(), at = (x: number, y: number): number => (y * W + x) * 4, dark = (k: number): boolean => src[k + 3] > 200 && src[k] * 0.3 + src[k + 1] * 0.55 + src[k + 2] * 0.15 < 92;
  for (let y = 2; y < H - 1; y++) for (let x = 2; x < W - 1; x++) {
    const k = at(x, y);
    if (!dark(k)) continue;
    const up = src[at(x, y - 1) + 3] < 100, left = src[at(x - 1, y) + 3] < 100 && src[at(x - 1, y - 1) + 3] < 100;
    if (up || left) { d[k] = 176; d[k + 1] = 204; d[k + 2] = 255; } else if (src[at(x, y - 2) + 3] < 100 || src[at(x - 2, y) + 3] < 100) { d[k] = 74; d[k + 1] = 84; d[k + 2] = 164; }
  }
}
/** HER, one moment, from one side, as the game shows her. */
export function paintQa(fr: QaFrame, view: PaintView): QaDrawn {
  const d = drawQa(fr, view);
  edge(d.px, ENEMY_RIM);
  tornLights(d, fr);
  return d;
}
