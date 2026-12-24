// THE PRINCESS PAINTED ANEW: floor 16's boss, the same young woman: THE GARDEN IS TAKING HER BACK. A solid of flat pieces under one light
// (art/anew_solid.ts). How she MOVES and what hangs on her: art/princess_anew_moves.ts. Her steed: art/princess_anew_steed.ts. What she sends out:
// art/princess_anew_fx.ts. The bake: tools/princess_anew_bake.ts. In the game behind PRINCESS_ANEW (godot/scripts/princess_anew.gd), off.
// SHE IS KNOWN BY GREEN AND WHITE: A WHITE WOMAN WOUND WITH GREEN, two parts cloth to one of leaf. One long pale gown in five big planes, almost white in
//   the light and violet in the shade, narrow at the waist, down past her feet into long torn feathers that stream; her sleeves a swan's wings. Round it TWO
//   THICK STEMS that can be followed with a finger, one from the hem to the hip, one from the waist over her shoulder and down the lash arm, their leaves in
//   one row each side, deep green, each with a lit half and a dark one. Her crown a ring of bare dark thorn, and eight thin shoots standing out of it, the
//   night between them. Black hair, one smooth mass to her waist on both sides of a clear, sad, lit face: the lightest thing.
import { Px, rgba } from '../engine/px';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import type { RGB } from './anew_solid';
import { edge, hash } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import type { MobCanvas } from './new_mobs3';
import { stage } from './skin';
import type { PaintView, Sheet, Stage } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { Skeleton, V3 } from './skeleton';
import { COLS, FEATHERS, PW_BODY, ROWS, armAt, bonesAt, clamp, clothOf, smooth, waistOf } from './princess_anew_moves';
import type { PwFrame } from './princess_anew_moves';
import { steedSolid } from './princess_anew_steed';
import { spun } from './warrior_up';

const B = PW_BODY, D = Math.PI / 180, TAU = Math.PI * 2;
export const PW_CANVAS = { w: 700, h: 560, ax: 350, ay: 360 };

// --- seven tones each, darkest first ---------------------------------------------------------------------------------------------------------------------
export const GOWN7 = ramp7('#231a4a', '#3d3272', '#6a5da2', '#a096cc', '#d2cbea', '#f0edf9', '#ffffff');
export const PLUME7 = ramp7('#2a2858', '#4a4c86', '#7c84b4', '#b4bcd8', '#e0e6f0', '#f8fafc', '#ffffff');
export const LEAF7 = ramp7('#0c0f34', '#0f2744', '#12483f', '#1f7238', '#4ca038', '#98d050', '#eafcc4');
/** The nettles she wears: deep green, yellow-green on the lit rim alone. */
export const NETTLE7 = ramp7('#0a0d2e', '#0d2140', '#0f3a42', '#17583a', '#2a7a3a', '#7cba48', '#d6f09c');
export const STEM7 = ramp7('#140c2c', '#281a3c', '#40323e', '#5a5038', '#7a7a3e', '#a4ac5c', '#dce8ac');
export const DEAD7 = ramp7('#141026', '#241e38', '#3c3648', '#5c5560', '#7e7880', '#a4a0a4', '#ccccca');
const SKIN7 = ramp7('#43305e', '#76527c', '#a87c94', '#d8b0b4', '#f4dcd4', '#fff2ea', '#ffffff');
const HAIR7 = ramp7('#04040e', '#090a1e', '#10122e', '#1c2248', '#36467a', '#7690c4', '#d2e6fa');
export const MIST7 = ramp7('#1c1f4e', '#2e3a74', '#4c62a0', '#7c98cc', '#b2cdec', '#def0fc', '#ffffff');
const PALE7 = ramp7('#2c3468', '#465890', '#7088bc', '#a0bade', '#ccE2f4', '#eef8ff', '#ffffff');
const EYES = ramp7('#0a0620', '#0a0620', '#1a1038', '#2c1a50', '#ff5a98', '#ffb0c8', '#ffffff');
const HAIRS7 = ramp7('#8890b8', '#a8b4d0', '#c8d6e4', '#e4f0ee', '#f4fcf4', '#ffffff', '#ffffff');

export const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => { let p = add(c, mul(x, a)); if (y) p = add(p, mul(y, b)); if (z) p = add(p, mul(z, d)); return p; };
const sq = (a: V3, to: V3): V3 => norm(sub(a, mul(to, dot(a, to))), norm(cross(to, Math.abs(to[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])));

/** A NETTLE'S LEAF: broad at its foot, drawn out to a point, its edge a saw; folded along its middle; hanging by `droop`. */
export function leafSolid(b: Solid7, name: string, m: number, at: V3, out: V3, up: V3, long: number, wide = 0.3, droop = 0.3, teeth = 4, veins = -1, half = 0): void {
  const o = norm(out), n = sq(up, o), s = cross(n, o), w = (u: number): number => long * wide * (u < 0.3 ? Math.sqrt(u / 0.3) * 0.94 + 0.06 : ((1 - u) / 0.7) ** 0.8);
  const mid = (u: number): V3 => add(at3(at, o, long * u * (1 - 0.12 * droop * u)), [0, 0, -long * droop * u * u * 0.8]);
  for (const q of [1, -1]) {
    const pt = (u: number, k: number): V3 => at3(mid(u), s, q * w(u) * k, n, w(u) * 0.34 * k);
    let p0 = mid(0), e0 = pt(0.04, 0.9);
    for (let i = 0; i < teeth; i++) {
      const u1 = (i + 1) / teeth, tip = add(pt(Math.min(0.97, (i + 0.42) / teeth), 1.2), mul(o, long * 0.07)), e1 = i === teeth - 1 ? mid(1) : pt(u1, 0.7), p1 = mid(u1), dk = half ? q * half : (q > 0 ? 0.05 : -0.07) + (i % 2 ? 0.03 : -0.02);
      b.tri(name, m, p0, e0, tip, dk); b.tri(name, m, p0, tip, p1, dk); if (i < teeth - 1) b.tri(name, m, p1, tip, e1, dk);
      // (seen near: a pale vein out to each tooth)
      if (veins >= 0) { const v = at3(lerp3(p0, tip, 0.86), n, 0.12), w0 = mul(o, long * 0.022); b.tri(name, veins, at3(add(p0, w0), n, 0.16), v, at3(sub(p0, w0), n, 0.16), dk + 0.16); if (q > 0) b.quad(name, veins, at3(at3(p0, s, long * 0.014), n, 0.2), at3(at3(p1, s, long * 0.011), n, 0.2), at3(at3(p1, s, -long * 0.011), n, 0.2), at3(at3(p0, s, -long * 0.014), n, 0.2), 0.2); }
      p0 = p1; e0 = e1;
    }
  }
}
/** A hand: a fist, or long open fingers, the palm toward `n`. */
function hand(b: Solid7, name: string, m: number, w: V3, d: V3, n: V3, side: number, open: number, k = 1, near = false): void {
  const a = norm(cross(n, d));
  if (open < 0.3 && near) {
    // (seen near: the back of the hand narrowing to the wrist, four knuckles, the fingers folded in under them, the thumb laid across)
    b.loft(`${name}p`, m, [ring(at3(w, d, -0.6 * k), mul(a, 1.15 * k), mul(n, 0.95 * k), 8), ring(at3(w, d, 1.1 * k, n, 0.1), mul(a, 1.7 * k), mul(n, 1.05 * k), 8), ring(at3(w, d, 2.5 * k, n, 0.25), mul(a, 1.95 * k), mul(n, 1.1 * k), 8), ring(at3(w, d, 3.1 * k, n, 0.6), mul(a, 1.7 * k), mul(n, 0.8 * k), 8)], { cap: [true, true] });
    for (let i = 0; i < 4; i++) {
      const s = (i - 1.5) * 0.93 * k, long = [0.9, 1.05, 1, 0.8][i], K = at3(at3(w, d, 2.7 * k * (0.94 + 0.06 * long)), a, s, n, -0.35 * k), M = at3(K, d, 1.15 * k * long, n, 1.2 * k), E = at3(M, d, -1.3 * k, n, 1.25 * k);
      b.loft(`${name}k${i}`, m, along([K, M, E].map((p, j) => ({ p, x: (0.62 - 0.06 * j) * k, y: (0.56 - 0.05 * j) * k })), a, 6), { cap: [true, true], dk: () => (i % 2 ? 0.03 : -0.03) });
    }
    const t0 = at3(at3(w, d, 0.7 * k), a, side * 1.35 * k, n, 0.7 * k);
    b.loft(`${name}t`, m, along([t0, at3(t0, d, 1.5 * k, a, side * 0.35 * k, n, 0.9 * k), at3(t0, d, 2.2 * k, a, -side * 0.9 * k, n, 1.7 * k)].map((p, j) => ({ p, x: (0.68 - j * 0.09) * k, y: (0.62 - j * 0.09) * k })), n, 6), { cap: [true, true] });
    return;
  }
  if (open < 0.3) {
    b.block(`${name}p`, m, at3(w, d, 1.2 * k), mul(d, 2.0 * k), mul(a, 1.8 * k), mul(n, 1.3 * k));
    for (let i = 0; i < 4; i++) b.block(`${name}f`, m, at3(at3(w, d, 2.4 * k), n, 1.2 * k, a, (i - 1.5) * 1.0 * k), mul(d, 1.0 * k), mul(a, 0.46 * k), mul(n, 1.1 * k), i % 2 ? 0.05 : -0.03);
    b.block(`${name}t`, m, at3(at3(w, d, 0.9 * k), n, 1.8 * k, a, side * 1.7 * k), mul(d, 1.3 * k), mul(a, 0.55 * k), mul(n, 0.6 * k), 0.06);
    return;
  }
  b.loft(`${name}p`, m, [ring(w, mul(a, 1.2 * k), mul(n, 1.0 * k), 6), ring(at3(w, d, 2.4 * k), mul(a, 1.9 * k), mul(n, 0.9 * k), 6), ring(at3(w, d, 3.8 * k), mul(a, 1.7 * k), mul(n, 0.7 * k), 6)], { cap: [true, true] });
  for (let i = 0; i < 4; i++) {
    const s = (i - 1.5) / 1.5, dir = norm(at3(d, a, s * 0.3, n, 0.1 + 0.16 * i)), L = [3.7, 4.6, 4.3, 3.3][i] * k, p0 = at3(at3(w, d, 3.5 * k), a, s * 1.35 * k), p1 = at3(p0, dir, L * 0.55), p2 = at3(p1, norm(at3(dir, n, 0.4)), L * 0.5);
    b.loft(`${name}f`, m, along([p0, p1, p2].map((p, j) => ({ p, x: (0.66 - j * 0.14) * k, y: (0.66 - j * 0.14) * k })), n, 4, 45), { cap: [true, true], dk: () => (i % 2 ? 0.04 : -0.04) });
  }
  const t0 = at3(at3(w, d, 0.8 * k), a, side * 1.4 * k);
  b.loft(`${name}t`, m, along([t0, at3(t0, a, side * 1.6 * k, d, 1.4 * k), at3(t0, a, side * 2.0 * k, d, 3.1 * k)].map((p, j) => ({ p, x: (0.75 - j * 0.16) * k, y: (0.75 - j * 0.16) * k })), n, 4, 45), { cap: [true, true] });
}

export interface Told {
  /** Painted near: her eyes, her brows, her mouth laid as pieces, not as dots. */
  near?: boolean;
  /** No vine in her hand; her palms open. */
  bare?: boolean;
  /** Laid with her: what a scene puts in her hands. */
  more?: (b: Solid7, s: Skeleton) => void;
  smile?: number;
  /** Both her hands closed on what a scene gives them. */
  grip?: boolean;
  /** What is painted the old way with her (a scene's things), on the stage she is on. */
  old?: (st: Stage) => Sheet[];
  /** Everything of her but her body: left out (her death's end, looked at bare). */
  noNettles?: boolean;
}
interface Built { b: Solid7; hot: V3[]; vine: V3[] }
/** Her as a solid. */
export function build(fr: PwFrame, told: Told = {}): Built {
  const { s, x, cloth, t, m } = fr, b = new Solid7();
  b.fire = ramp7(...FLAME.slice(0, 1), '#8a1450', '#c0206a', '#ff4f8a', '#ff8ca0', '#ffc8b0', '#fff4e0');
  const grey = x.grey, mixr = (a: readonly RGB[], z: readonly RGB[], k: number): readonly RGB[] => a.map((c, i) => c.map((v, j) => Math.round(v + (z[i][j] - v) * k)) as unknown as RGB);
  // (a few steps of the withering, so that her list of colours stays short)
  const G = Math.round(grey * 5) / 5;
  const gown = b.stuff({ ramp: GOWN7, gain: 1.5, lift: 0.27, whole: 6 });
  const plume = b.stuff({ ramp: PLUME7, gain: 1.45, lift: 0.22, edge: true });
  const inner = b.stuff({ ramp: GOWN7, gain: 1.1, lift: -0.1, whole: 3 });
  const leaf = b.stuff({ ramp: G ? mixr(NETTLE7, DEAD7, G) : NETTLE7, gain: 0.95, lift: -0.03 + 0.2 * x.warn, edge: true, whole: 3 });
  const leaf2 = b.stuff({ ramp: G ? mixr(NETTLE7, DEAD7, G) : NETTLE7, gain: 0.85, lift: -0.08 + 0.2 * x.warn, edge: true, whole: 3 });
  const vein = b.stuff({ ramp: LEAF7, gain: 1.2, lift: 0.2, whole: 3 });
  const stem = b.stuff({ ramp: G ? mixr(STEM7, DEAD7, G) : STEM7, gain: 1.4, lift: 0.04, edge: true });
  const thorn = b.stuff({ ramp: G ? mixr(STEM7, DEAD7, G) : STEM7, gain: 0.9, lift: -0.06, whole: 3 });
  // (her crown's shoots stand against the night: lit whatever is before them)
  const shoot = b.stuff({ ramp: G ? mixr(STEM7, DEAD7, G) : STEM7, gain: 0.7, lift: 0.34, takes: 0, least: 4 }), shootLeaf = b.stuff({ ramp: G ? mixr(NETTLE7, DEAD7, G) : NETTLE7, gain: 0.8, lift: 0.22, takes: 0, least: 4 });
  const skin = b.stuff({ ramp: SKIN7, gain: 1.05, lift: 0.08, least: 2, whole: 3 });
  const face = b.stuff({ ramp: SKIN7, gain: 0.8, lift: 0.33, least: 4, takes: 0.4, whole: 4, ...(told.near ? { seam: 0.7 } : {}) });
  const hair = b.stuff({ ramp: HAIR7, gain: 0.8, lift: -0.08, edge: true, whole: 8 });
  const hairDark = b.stuff({ ramp: HAIR7, gain: 0.7, lift: 0.0, whole: 6 });
  const eye = b.stuff({ ramp: EYES, takes: 0, gain: 0 });
  const [cf, cl, cu] = s.chest, [hf, hl, hu] = s.hips, [ff, fl, fu] = s.face;
  const hot: V3[] = [];

  // ================= WHAT GROWS ON HER: each leaf by its own seed; standing up off her in a warning; dropped from her as she dies ==========================
  let nLeaf = 0;
  const gone = (seed: number): number => clamp((x.drop * 1.5 - hash(seed, 7, 911) * 0.55) / 0.6);
  const L = (name: string, at: V3, out: V3, up: V3, long: number, seed: number, mat = leaf, wide = 0.31, droop = 0.35, rise = 0.75, half = 0): void => {
    nLeaf++;
    if (told.noNettles) return;
    // (they are never quite still: a slow lifting that runs up her)
    const wv = Math.sin((t / 2.8) * TAU * (m.loop && m.long < 2 ? 2.8 / m.long : 1) + seed * 0.9), w0 = x.warn;
    let a = at, o = norm(add(norm(out), mul(norm(up), 0.1 * wv + rise * w0))), big = long * (1 + 0.26 * w0), n = up;
    const g = gone(seed);
    if (g > 0) {
      const f = g * g, z = Math.max(0.6, at[2] - (at[2] - 0.6) * f), r = 5 * Math.sin(Math.PI * Math.min(1, g)) + 3 * g, an = hash(seed, 8, 912) * TAU + g * 5;
      a = [at[0] + Math.cos(an) * r * (0.5 + hash(seed, 9, 1)), at[1] + Math.sin(an) * r * (0.5 + hash(seed, 9, 2)), z];
      o = norm(lerp3(o, [Math.cos(an), Math.sin(an), 0.05], Math.min(1, g * 1.4))); n = lerp3(up, [0, 0, 1], g); big *= 1 - 0.25 * g;
      b.tris.length; leafSolid(b, `${name}`, mat, a, o, n, big, wide * (1 - 0.35 * g), droop * (1 - g));
      return;
    }
    leafSolid(b, name, mat, a, o, n, big, wide, droop, half ? 3 : 4, told.near ? vein : -1, half);
    if (w0 > 0.05) hot.push(at3(a, o, big * 0.92));
  };
  const S = (name: string, pts0: V3[], r0: number, r1: number): void => {
    if (told.noNettles) return;
    // (its stems slide down her and lie: the lowest first)
    let pts = pts0;
    if (x.drop > 0) pts = pts0.map((p, i) => { const g = smooth(0.1 + 0.4 * (p[2] / 80), 0.55 + 0.45 * (p[2] / 80), x.drop), a = Math.atan2(p[1], p[0]) + 0.1 * i; return [p[0] + Math.cos(a) * 6 * g, p[1] + Math.sin(a) * 6 * g, p[2] + (1.0 - p[2]) * g * g] as V3; });
    const n = pts.length - 1;
    b.loft(name, stem, along(pts.map((p, i) => ({ p, x: r0 + (r1 - r0) * (i / n), y: r0 + (r1 - r0) * (i / n) })), [0.2, 0.1, 1], 5, 20), { cap: [true, true], dk: (i) => (i % 3 === 0 ? -0.07 : 0.02) });
  };

  // ================= HER STEED ================================================================================================================================
  if (x.steed && x.steed.there > 0.02) {
    const mist = b.stuff({ ramp: MIST7, gain: 1.65, lift: 0.03, soft: 0.5 }), pale = b.stuff({ ramp: PALE7, gain: 1.3, lift: 0.13, edge: true }), hoof = b.stuff({ ramp: PLUME7, gain: 1.3, lift: 0.16 });
    steedSolid(b, { mist, pale, hoof, eye }, x.steed, (n, a, o, u, l, sd) => leafSolid(b, `steednettle${n}`, leaf, a, o, u, l, 0.33, 0.25), (n, p, r0, r1) => b.loft(`steednettle${n}`, stem, along(p.map((q, i) => ({ p: q, x: r0 + ((r1 - r0) * i) / (p.length - 1), y: r0 + ((r1 - r0) * i) / (p.length - 1) })), [0, 0, 1], 5)));
  }

  if (x.steed && x.steed.z < 0) {
    // (what of it is still in the ground is not seen)
    const all = b.tris.splice(0), names = b.partNames();
    for (const q of all) { if (!names[q.g].startsWith('steed')) { b.tris.push(q); continue; } if (q.p.every((p) => p[2] < 0)) continue; b.tris.push({ ...q, p: q.p.map((p) => (p[2] < 0 ? [p[0], p[1], 0] : p) as V3) as never }); }
  }
  // ================= HER LEGS: bare, pale, her feet pointed ======================================================================================================
  for (const q of ['L', 'R'] as const) {
    const hip = q === 'L' ? s.hipL : s.hipR, kn = q === 'L' ? s.kneeL : s.kneeR, an = q === 'L' ? s.ankleL : s.ankleR, he = q === 'L' ? s.heelL : s.heelR, to = q === 'L' ? s.toeL : s.toeR, ah = norm(sub(to, he));
    b.loft(`leg${q}`, skin, along([{ p: lerp3(hip, kn, 0.5), x: 3.0, y: 2.9 }, { p: kn, x: 2.5, y: 2.4 }, { p: lerp3(kn, an, 0.3), x: 2.6, y: 2.3, o: -0.4 }, { p: lerp3(kn, an, 0.75), x: 1.6, y: 1.5 }, { p: an, x: 1.4, y: 1.35 }], ah, 6, 30), { cap: [true, true] });
    b.loft(`foot${q}`, skin, along([{ p: he, x: 1.2, y: 1.2 }, { p: lerp3(he, to, 0.35), x: 1.6, y: 1.4 }, { p: lerp3(he, to, 0.75), x: 1.0, y: 1.5 }, { p: to, x: 0.5, y: 0.8 }], [0, 0, 1], 6, 30), { cap: [true, true] });
  }

  // ================= HER GOWN'S SKIRT: whole to the knee, then torn into long feathers, two rows of them ==========================================================
  const net = cloth.skirt, axis = (i: number): V3 => mul(net[i].reduce((q, p) => add(q, p), [0, 0, 0] as V3), 1 / COLS);
  const N = (i: number, j: number): V3 => { const jj = ((j % COLS) + COLS) % COLS, j0 = Math.floor(jj), a = Math.max(0, Math.min(ROWS - 1, i)), i0 = Math.min(ROWS - 2, Math.floor(a)); return lerp3(lerp3(net[i0][j0], net[i0][(j0 + 1) % COLS], jj - j0), lerp3(net[i0 + 1][j0], net[i0 + 1][(j0 + 1) % COLS], jj - j0), a - i0); };
  const outOf = (i: number, j: number): V3 => { const dn = sub(N(i + 0.6, j), N(i - 0.6, j)), ac = sub(N(i, j + 0.6), N(i, j - 0.6)); return norm(cross(dn, ac), hf); };
  // (five big planes round her: a broad flat one, a narrow one turned from it, each gore one tone; no small folds)
  const FINE = 2, NC = COLS * FINE, CUT = 5, GORE = 8;
  {
    const rows: V3[][] = [];
    for (let i = 0; i <= CUT; i++) { const amp = 2.3 * clamp((i - 0.2) / 3); rows.push(Array.from({ length: NC }, (_, J) => { const j = J / FINE, z = [0.9, 0.75, 0.6, 0.45, 0.3, -0.5, -1.1, -0.1][J % GORE]; return at3(N(i, j), outOf(i, j), amp * z); })); }
    b.loft('skirt', gown, rows, { back: inner, dk: (_i, j) => (j % GORE < 4 ? 0.05 : j % GORE < 6 ? -0.24 : -0.1) });
  }
  const feather = (name: string, mat: number, j: number, from: number, to: number, wide: number, off: number, dk: number): void => {
    const nr = 6, rows: V3[][] = [];
    for (let q = 0; q <= nr; q++) {
      const k = q / nr, i = from + (to - from) * k, w = wide * (k < 0.4 ? 1 : 1 - ((k - 0.4) / 0.6) ** 1.5), c = at3(N(i, j + 0.35 * k * Math.sin(k * 4 + j)), outOf(i, j), off * (1 - 0.3 * k));
      rows.push(w < 0.02 ? [c, c, c] : [at3(N(i, j - w), outOf(i, j - w), off - 0.8), at3(c, outOf(i, j), 0.7), at3(N(i, j + w), outOf(i, j + w), off - 0.8)]);
    }
    b.loft(name, mat, rows, { open: true, back: inner, dk: (_i, c) => dk + (c ? -0.12 : 0.05) });
  };
  // (torn into long feathers, no two as long: those under in the shade)
  const NF = 8, W = COLS / NF;
  for (let k = 0; k < NF; k++) feather(`finn${k}`, inner, (k + 0.5) * W, CUT - 1.2, 8.6 + 1.3 * hash(k, 1, 32), W * 0.5, -1.6, 0.02);
  for (let k = 0; k < NF; k++) feather(`fout${k}`, gown, k * W, CUT - 0.5, 8.2 + 1.8 * hash(k, 2, 35), W * 0.53, 0.6, 0.0);

  // ================= HER TRUNK: a bodice to under the arm; above it bare skin; a long neck ===========================================================================
  const w0 = waistOf(s), T = (c: V3, f: V3, l: V3, rx: number, ry: number): V3[] => ring(c, mul(f, rx), mul(l, ry), 12, undefined, 15);
  const trunkAt = [
    { c: w0.c, f: hf, l: hl, x: w0.rx + 0.2, y: w0.ry + 0.2 }, { c: s.waist, f: norm(add(cf, hf)), l: norm(add(cl, hl)), x: B.waistDeep + 0.9, y: B.waistHalf + 0.9 },
    { c: at3(s.ribs, cu, 1.2, cf, 0.4), f: cf, l: cl, x: B.ribDeep + 0.9, y: B.ribHalf + 0.7 }, { c: at3(s.neck, cu, -5.6, cf, 1.0), f: cf, l: cl, x: B.ribDeep + 1.6, y: B.ribHalf + 1.4 },
  ];
  b.loft('bodice', gown, [...trunkAt].reverse().map((r) => T(r.c, r.f, r.l, r.x, r.y)), { cap: [true, false], dk: (_i, j) => (j % 3 === 1 ? 0.05 : j % 3 === 2 ? -0.05 : 0) });
  const sh = B.shoulderHalf;
  b.loft('breast', skin, [T(at3(s.neck, cu, 1.0), cf, cl, 2.1, 2.2), T(at3(s.neck, cu, -0.6), cf, cl, 2.9, sh * 0.62), T(at3(s.neck, cu, -2.4), cf, cl, 3.7, sh * 0.98), T(at3(s.neck, cu, -5.8, cf, 0.7), cf, cl, B.ribDeep + 1.1, B.ribHalf + 1.0)], {});
  b.loft('neck', skin, along([{ p: at3(s.neck, cu, -0.4), x: 2.3, y: 2.3 }, { p: lerp3(s.neck, s.head, 0.35), x: 1.9, y: 1.95 }, { p: at3(s.head, fu, -3.4, ff, -0.4), x: 2.1, y: 2.1 }], cf, 7, 20));

  // ================= HER ARMS, and the wing each sleeve is ===============================================================================================================
  [true, false].forEach((left, wi) => {
    const q = left ? 'L' : 'R', a = left ? s.shoulderL : s.shoulderR, e = left ? s.elbowL : s.elbowR, h = left ? s.handL : s.handR, ua = norm(sub(e, a)), fa = norm(sub(h, e)), ref = sq(cu, ua), sd = left ? 1 : -1;
    b.loft(`arm${q}`, skin, along([{ p: at3(a, ua, -1.6), x: 1.8, y: 1.8 }, { p: at3(a, ua, 1.2), x: 2.6, y: 2.4 }, { p: lerp3(a, e, 0.55), x: 1.9, y: 1.9 }, { p: e, x: 1.7, y: 1.7 }], ref, 6, 30), { cap: [true, true] });
    b.loft(`fore${q}`, skin, along([{ p: at3(e, fa, -0.6), x: 1.7, y: 1.7 }, { p: lerp3(e, h, 0.3), x: 1.75, y: 1.7 }, { p: at3(h, fa, -0.4), x: 1.05, y: 1.15 }], sq(cu, fa), 6, 30), { cap: [true, true] });
    // (the sleeve's own top: a soft band round the arm from which the feathers hang)
    b.loft(`band${q}`, gown, along([{ p: lerp3(a, e, 0.3), x: 2.7, y: 2.7 }, { p: lerp3(a, e, 0.62), x: 2.6, y: 2.6 }, { p: e, x: 2.4, y: 2.4 }, { p: lerp3(e, h, 0.5), x: 2.1, y: 2.1 }, { p: lerp3(e, h, 0.86), x: 1.7, y: 1.7 }], ref, 6, 0), { back: inner });
    for (let f = 0; f < FEATHERS; f++) {
      const c = cloth.wings[wi][f], al = f < 2 ? ua : f === 2 ? norm(add(ua, fa)) : fa, rows: V3[][] = [], wd = 3.0 + 0.35 * f;
      for (let i = 0; i < c.length; i++) { const k = i / (c.length - 1), tn = norm(sub(c[Math.min(c.length - 1, i + 1)], c[Math.max(0, i - 1)]), [0, 0, -1]), ac = sq(al, tn), nn = cross(tn, ac), w = wd * (k < 0.6 ? 0.85 + 0.4 * k : 1.09 * (1 - ((k - 0.6) / 0.4) ** 1.8)); rows.push(w < 0.05 ? [c[i], c[i], c[i]] : [at3(c[i], ac, -w, nn, -0.4), at3(c[i], nn, 0.5 * sd), at3(c[i], ac, w, nn, -0.4)]); }
      b.loft(`wing${q}${f}`, plume, rows, { open: true, back: plume, dk: (_i, j) => (f % 2 ? -0.07 : 0.02) + (j ? -0.05 : 0.04) });
    }
    const fing = !left && x.finger > 0.5, holds = !left && !told.bare && x.grey < 0.6;
    const palm = holds ? sq(cross(fa, [0, 0, 1]), fa) : fing ? sq(mul(cl, 1), fa) : sq(add(mul(ff, left ? -0.2 : -0.1), [0, 0, 0.9]), fa);
    hand(b, `hand${q}`, skin, at3(h, fa, -0.9), fa, palm, left ? 1 : -1, told.grip || (holds && !fing) ? 0 : fing ? 0 : 1, 1.05, told.near);
    if (fing) {
      // (over her lips, wherever her hand is under them)
      const [px, , pz] = B.headR, lips = at3(s.head, ff, px * 1.05 + 1.1, fu, -pz * 0.5), tip = at3(s.head, ff, px * 1.3 + 0.9, fu, pz * 0.02);
      b.loft('finger', skin, along([{ p: at3(h, fa, 1.4, ff, 0.7), x: 0.74, y: 0.74 }, { p: lips, x: 0.7, y: 0.7 }, { p: tip, x: 0.45, y: 0.45 }], fl, 6), { cap: [true, true], dk: () => 0.12 });
    }
  });

  // ================= HER HEAD: small on a long neck ==========================================================================================================================
  const [hx, hy, hz] = B.headR, c = s.head;
  {
    // (a long oval: the brow, the cheekbones, a fine chin)
    const FR: readonly (readonly [number, number, number])[] = [[1.0, 0.45, 0.5], [0.8, 0.78, 0.8], [0.45, 0.98, 0.98], [0.1, 1.0, 1.0], [-0.22, 0.98, 1.02], [-0.55, 0.8, 0.98], [-0.85, 0.52, 0.86], [-1.06, 0.24, 0.6]];
    b.loft('face', face, FR.map(([z, wy, dx]) => ring(at3(c, fu, z * hz), mul(ff, dx * hx), mul(fl, wy * hy * 1.04), 12, undefined, 15)), { cap: [true, true] });
    b.tri('face', face, at3(c, ff, hx * 1.0, fu, hz * 0.18), at3(c, ff, hx * 1.26, fu, -hz * 0.24), at3(at3(c, ff, hx * 0.98, fu, -hz * 0.3), fl, hy * 0.17), 0.05);
    b.tri('face', face, at3(c, ff, hx * 1.0, fu, hz * 0.18), at3(at3(c, ff, hx * 0.98, fu, -hz * 0.3), fl, -hy * 0.17), at3(c, ff, hx * 1.26, fu, -hz * 0.24), -0.04);
  }
  if (told.near) {
    const P = (y: number, z: number, o = 0.12): V3 => at3(c, ff, hx * Math.sqrt(Math.max(0, 1 - (y / 1.06) ** 2)) * (z < -0.5 ? 0.98 : 1.02) + o, fl, y * hy, fu, z * hz);
    const rose = b.stuff({ ramp: ramp7('#5a2444', '#7c3250', '#9c4860', '#b85e70', '#cc7884', '#de949a', '#f0b4b4'), gain: 0.5, takes: 0 }), brow = b.stuff({ ramp: HAIR7, gain: 0, lift: -0.2, takes: 0 }), white = b.stuff({ ramp: ramp7('#8c7c9c', '#a898b0', '#c4b8c8', '#dcd4dc', '#ece6ea', '#f8f4f6', '#ffffff'), gain: 0.4, lift: 0.1, takes: 0 });
    for (const q of [1, -1]) {
      const E = (pts: readonly (readonly [number, number])[], mat: number, o: number, n: string, dk = 0): void => { const r = pts.map(([y, z]) => P(q * y, z, o)); for (let i = 1; i + 1 < r.length; i++) { if (q > 0) b.tri(n, mat, r[0], r[i], r[i + 1], dk, -1, undefined, ff); else b.tri(n, mat, r[0], r[i + 1], r[i], dk, -1, undefined, ff); } };
      E([[0.16, 0.02], [0.28, 0.13], [0.5, 0.17], [0.72, 0.06], [0.56, -0.05], [0.32, -0.07]], white, 0.1, `ew${q}`);
      E([[0.3, 0.12], [0.44, 0.17], [0.57, 0.12], [0.57, -0.02], [0.44, -0.08], [0.31, -0.03]], eye, 0.2, `ei${q}`, -0.3);
      E([[0.34, 0.1], [0.41, 0.12], [0.41, 0.05], [0.35, 0.04]], white, 0.3, `eg${q}`, 0.4);
      E([[0.13, 0.03], [0.28, 0.17], [0.52, 0.22], [0.8, 0.07], [0.52, 0.155], [0.28, 0.11]], brow, 0.3, `el${q}`);
      // (her brows drawn up toward the middle: sorrow)
      E([[0.16, 0.42], [0.42, 0.42], [0.78, 0.27], [0.42, 0.37], [0.17, 0.36]], brow, 0.2, `eb${q}`);
    }
    const sm = told.smile ?? 0, M = (y: number, z: number): V3 => P(y, -0.5 + z + sm * 0.35 * y * y * 2, 0.3);
    b.quad('lipu', rose, M(-0.27, 0), M(0, 0.055), M(0.27, 0), M(0, -0.02), -0.12); b.quad('lipl', rose, M(-0.22, -0.02), M(0, -0.025), M(0.22, -0.02), M(0, -0.1), 0.1);
  } else {
    for (const q of [1, -1]) { const p = at3(at3(c, ff, hx * 0.94, fu, hz * 0.06), fl, q * hy * 0.44); b.dot(p, eye, 1, 'face'); b.dot(p, eye, 2, 'face', 0, 1); b.dot(at3(p, fu, hz * 0.3), hair, 4, 'face', 0, 0); b.dot(at3(p, fl, q * hy * 0.2), eye, 3, 'face'); }
    b.dot(at3(c, ff, hx * 0.98, fu, -hz * 0.52), b.stuff({ ramp: ramp7('#9c4860', '#9c4860', '#9c4860', '#b85e70', '#cc7884', '#de949a', '#f0b4b4'), takes: 0 }), 3, 'face');
  }
  // --- her hair: parted, drawn down behind her ears, wet; long locks to her waist, some of them grown into the stems
  {
    const HR = (z: number, from: number, k: number, bk: number): V3[] => Array.from({ length: 11 }, (_, j) => { const a = (from + ((360 - 2 * from) * j) / 10) * D; return at3(at3(c, fu, z * hz), ff, Math.cos(a) * hx * k - bk, fl, Math.sin(a) * hy * k * 1.04); });
    b.loft('hair', hair, [HR(0.95, 30, 1.0, 0.45), HR(0.72, 44, 1.17, 0.4), HR(0.25, 62, 1.24, 0.5), HR(-0.3, 78, 1.26, 0.8), HR(-0.75, 104, 1.08, 1.3), HR(-1.2, 128, 0.92, 1.6)], { open: true, back: hair, dk: (_i, j) => (j < 2 || j > 7 ? -0.2 : 0) });
    b.ball('hairtop', hairDark, at3(c, fu, hz * 0.62, ff, -0.5), mul(ff, hx * 1.04), mul(fl, hy * 1.12), mul(fu, hz * 0.6), 4, 8);
    cloth.hair.forEach((l, i) => {
      const n = l.length - 1, rows = l.map((p, q) => { const k = q / n, tn = norm(sub(l[Math.min(n, q + 1)], l[Math.max(0, q - 1)]), [0, 0, -1]), o = sq(sub(p, lerp3(s.neck, s.waist, 0.4)), tn), ac = cross(tn, o), w = 2.7 * (k > 0.45 ? 1 - ((k - 0.45) / 0.55) ** 1.7 : 1); return [at3(p, ac, -w), at3(p, o, 1.0), at3(p, ac, w)]; });
      b.loft(`lock${i}`, hair, rows, { open: true, back: hair, dk: () => (i % 3 === 1 ? 0.05 : -0.02) });
    });
  }

  // ================= THE SECOND GARMENT: two thick stems, and along each a row of leaves on either side, one over the next ===================================================
  {
    const wear = (q: number, pts: V3[], nor: V3[], r0: number, r1: number, size: (u: number) => number, every: number): void => {
      S(`stem${q}`, pts, r0, r1);
      const far = [0]; for (let i = 1; i < pts.length; i++) far.push(far[i - 1] + len(sub(pts[i], pts[i - 1])));
      const all = far[far.length - 1];
      let j = 0, n = 0;
      for (let d = every * 0.5; d < all - 1; n++) {
        while (j < pts.length - 2 && far[j + 1] < d) j++;
        const u = clamp((d - far[j]) / (far[j + 1] - far[j] || 1)), p = lerp3(pts[j], pts[j + 1], u), tn = norm(sub(pts[j + 1], pts[j])), o = norm(lerp3(nor[j], nor[j + 1], u)), ac = cross(o, tn), long = size(d / all);
        for (const sd of [1, -1]) L(`g${q}${n}${sd}`, at3(p, o, 0.5), norm(add(add(mul(tn, 0.62), mul(ac, sd * 0.78)), mul(o, 0.16))), o, long * (0.92 + 0.16 * hash(n, sd + 2, 33 + q)), q * 60 + n * 2 + (sd > 0 ? 1 : 0), leaf, 0.3, 0.12, 0.75, 0.15);
        d += every * (long / size(0));
      }
    };
    // --- the first: from the hem, once and a bit round her skirt, to the hip
    {
      const pts: V3[] = [], nor: V3[] = [], sway = 0.18 * Math.sin((t / 2.8) * TAU);
      for (let i = 0; i <= 22; i++) { const u = i / 22, r = 8.4 - 7.9 * u, j = 12.5 + 25 * u + sway * Math.sin(u * 6), o = outOf(r, j); pts.push(at3(N(r, j), o, 2.4)); nor.push(o); }
      wear(0, pts, nor, 1.9, 1.3, (u) => 12.5 - 4.5 * u, 7.6);
    }
    // --- the second: from the waist at her left, across her breast, over the right shoulder and down the lash arm to the hand
    {
      const pts: V3[] = [], nor: V3[] = [];
      for (let i = 0; i <= 5; i++) {
        const u = i / 5, h = u * (trunkAt.length - 1) * 0.92, i0 = Math.min(trunkAt.length - 2, Math.floor(h)), k = h - i0, A = trunkAt[i0], Z = trunkAt[i0 + 1], an = (100 - 142 * u) * D, f = norm(lerp3(A.f, Z.f, k)), l = norm(lerp3(A.l, Z.l, k));
        pts.push(at3(at3(lerp3(A.c, Z.c, k), f, Math.cos(an) * (A.x + (Z.x - A.x) * k + 1.2)), l, Math.sin(an) * (A.y + (Z.y - A.y) * k + 1.2))); nor.push(norm(add(mul(f, Math.cos(an)), mul(l, Math.sin(an)))));
      }
      const SR = s.shoulderR, ER = s.elbowR, HR = s.handR, ua = norm(sub(ER, SR)), fa = norm(sub(HR, ER)), up1 = sq(cu, ua), up2 = sq(cu, fa), si1 = cross(ua, up1), si2 = cross(fa, up2);
      pts.push(at3(SR, cu, 2.6, cf, 2.0, cl, 1.2), at3(SR, cu, 3.1, ua, 1.0)); nor.push(norm(add(cu, cf)), cu);
      for (let i = 1; i <= 7; i++) { const u = i / 7, w = u * 2 * 0.96, on = w < 1, p = on ? lerp3(SR, ER, w) : lerp3(ER, HR, w - 1), a = 5.2 * u, o = norm(add(mul(on ? up1 : up2, Math.cos(a)), mul(on ? si1 : si2, Math.sin(a)))); pts.push(at3(p, o, 2.9 - 0.8 * u)); nor.push(o); }
      wear(1, pts, nor, 1.25, 1.35, (u) => 8.4 - 1.6 * u, 6.4);
    }
  }
  // ================= HER CROWN: a ring of bare dark thorn close round her brow; eight thin shoots standing out of it, the longest at the back =================================
  if (!told.noNettles) {
    const crownAt = (a: number, r = 1): V3 => at3(at3(c, fu, hz * 0.74, ff, -0.7), ff, Math.cos(a) * (hx + 1.0) * r, fl, Math.sin(a) * (hy + 1.2) * r);
    // (as she dies they come loose and lie round her)
    const fell = (p: V3, a: number, k: number): V3 => { const g = x.drop > 0 ? smooth(0.05 + 0.3 * k, 0.5 + 0.3 * k, x.drop) : 0; return g > 0 ? [p[0] + Math.cos(a) * 9 * g, p[1] + Math.sin(a) * 9 * g, p[2] + (1 - p[2]) * g * g] : p; };
    for (const q of [0, 1, 2]) {
      const pts = Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * TAU + q; return fell(at3(crownAt(a, 1.02 + 0.05 * Math.sin(a * 4 + q * 2)), fu, 0.95 * Math.sin(a * 3 + (q * TAU) / 3)), a, i / 24); });
      b.loft(`crown${q}`, thorn, along(pts.map((p) => ({ p, x: 0.85, y: 0.85 })), [0, 0, 1], 5), { dk: (i) => (i % 2 ? -0.05 : 0.05) });
    }
    // (thorns)
    for (let k = 0; k < 9; k++) { const a = (k * 40 + 14) * D, o = add(mul(ff, Math.cos(a)), mul(fl, Math.sin(a))), p = fell(crownAt(a, 1.12), a, 0.2); b.loft('crownthorn', thorn, along([{ p, x: 0.5, y: 0.5 }, { p: at3(p, norm(add(o, mul(fu, k % 2 ? 0.6 : -0.3))), 2.1), x: 0.08, y: 0.08 }], [0.1, 0.2, 1], 4), {}); }
    const SH: readonly (readonly [number, number, number])[] = [[12, 4.5, 0.15], [58, 6.5, 0.4], [96, 9, 0.52], [140, 10.5, 0.36], [183, 14, 0.12], [222, 10, 0.4], [263, 9.5, 0.52], [309, 6, 0.38]];
    SH.forEach(([deg, long, lean], k) => {
      const a = deg * D, o = add(mul(ff, Math.cos(a)), mul(fl, Math.sin(a))), way = norm(add(fu, mul(o, lean + 0.03 * Math.sin((t / 2.8) * TAU + k)))), sd = cross(way, o), p0 = crownAt(a), P = (u: number): V3 => fell(at3(at3(p0, way, long * u), o, -0.09 * long * u * u), a, 0.3);
      b.loft(`shoot${k}`, shoot, along([0, 0.35, 0.7, 1].map((u) => ({ p: P(u), x: 0.72 * (1 - 0.6 * u), y: 0.72 * (1 - 0.6 * u) })), [0.1, 0.2, 1], 5), { cap: [true, true] });
      const n = long > 9 ? 3 : 2;
      for (let i = 0; i < n; i++) { const u = i === n - 1 ? 0.92 : 0.42 + 0.27 * i, q = (i + k) % 2 ? 1 : -1; L(`shootleaf${k}${i}`, P(u), i === n - 1 ? way : norm(add(way, add(mul(sd, q * 0.42), mul(o, 0.12)))), norm(add(o, mul(sd, 0.3 * q))), i === n - 1 ? 4.6 : 4.2, 230 + k * 4 + i, shootLeaf, 0.2, 0, 0.1, 0.12); }
    });
  }

  // ================= THE VINE IN HER HAND: as thick as her arm where she holds it =========================================================================================================
  let vine: V3[] = [];
  if (!told.bare && !told.noNettles) {
    vine = cloth.vine;
    const g = x.drop > 0 || grey > 0.35 ? smooth(0.35, 0.8, grey) : 0;
    if (g > 0) vine = vine.map((p, i) => { const h: V3 = [s.pelvis[0] - 4 - i * 0.8, s.pelvis[1] - 18 - 5 * Math.sin(i * 0.5) - i * 0.9, 1.4]; return lerp3(p, h, g); });
    let long = 0;
    const far = [0, ...vine.slice(1).map((p, i) => (long += len(sub(p, vine[i]))))], thick = 1.9 + 3.0 * smooth(60, 200, long), n = vine.length - 1, R0 = (k: number): number => thick * (1 - 0.72 * k ** 0.9) + 0.3;
    const butt = at3(s.handR, norm(sub(vine[1], vine[0])), -4);
    b.loft('vine', stem, along([{ p: butt, x: thick * 0.8, y: thick * 0.8 }, ...vine.map((p, i) => ({ p, x: R0(i / n), y: R0(i / n) }))], [0.1, 0.2, 1], 6, 15), { cap: [true, true], dk: (i, j) => ((i + j) % 3 === 0 ? -0.1 : 0.03) });
    // (its leaves in pairs, laid back along it, streaming)
    const every = long > 120 ? 10 : 7, NL = Math.floor((long - 6) / every);
    let j = 0;
    for (let k = 0; k < NL; k++) {
      const d = 6 + k * every; while (j < n - 1 && far[j + 1] < d) j++;
      const u = (d - far[j]) / (far[j + 1] - far[j] || 1), p = lerp3(vine[j], vine[j + 1], u), tn = norm(sub(vine[j + 1], vine[j])), upv = sq([0, 0, 1], tn), ac = cross(upv, tn), f = d / long, z = (long > 120 ? 19 : 8.5) * (1 - 0.45 * f), tw = k * 0.9;
      for (const q of [1, -1]) L(`v${k}${q}`, p, long > 120 ? norm(add(add(mul(ac, -0.75 + 0.5 * Math.sin(tw)), mul(upv, q * (0.62 + 0.3 * Math.sin(tw * 1.7)))), mul(tn, -0.35))) : norm(add(add(mul(ac, q * Math.cos(tw * 0.35)), mul(upv, 0.5 * Math.sin(tw + (q > 0 ? 0 : 2)))), mul(tn, 0.5))), upv, z * (0.85 + 0.3 * hash(k, q + 3, 34)), 300 + k * 2 + (q > 0 ? 1 : 0), (k + (q > 0 ? 1 : 0)) % 3 ? leaf : leaf2, 0.3, long > 120 ? 0.1 : 0.4);
    }
  }
  told.more?.(b, s);
  void nLeaf; void armAt;
  return { b, hot, vine };
}
const HOLD = new WeakMap<Solid7, number>();
/** Her stinging hairs' stuff: white, whatever the light. */
function hairsOf(b: Solid7): number { let n = HOLD.get(b); if (n === undefined) HOLD.set(b, (n = b.stuff({ ramp: HAIRS7, takes: 0 }))); return n; }

/** WHAT A BLOW LEAVES IN THE AIR, no edge of the enemy's on it: a torn sheet where the vine, or her two sleeves, have just been, full of holes and the thinner the
 * older; and, of the lash, the leaves it has lost, tumbling down. Nothing: none now. */
function wake(fr: PwFrame): Solid7 | null {
  const { m, t, s } = fr, S = m.strike;
  if (!S || t <= S[0] + 1e-6 || t > S[1] + (m.name === 'attack' ? 0.4 : 0.075)) return null;
  const b = new Solid7(), late = Math.max(0, t - S[1]), to = Math.min(t, S[1]);
  const green = b.stuff({ ramp: LEAF7, gain: 1.2, lift: -0.05 }), white = b.stuff({ ramp: PLUME7, gain: 1.2, lift: 0.0 });
  // (a torn sheet: long strips side by side, each as wide, as long and as late as it likes: `at(e, k)` its point `e` along what struck, `k` back in time)
  const sheet = (name: string, mat: number, n: number, seed: number, wide: number, at: (e: number, k: number) => V3, short: number, tone: number): void => {
    for (let i = 0; i < n; i++) {
      const e = (i + hash(i, seed, 64)) / n, k0 = 0.28 * hash(i, seed, 65) ** 2 * (1 + short), k1 = k0 + (0.18 + 0.82 * hash(i, seed, 66) ** 1.3) * (1 - short) * (1 - k0), w = wide * (0.5 + hash(i, seed, 67)), rows: V3[][] = [];
      if (k1 - k0 < 0.04) continue;
      for (let q = 0; q <= 7; q++) { const u = q / 7, hw = w * Math.min(1, 0.45 + u * 4) * (1 - u ** 1.6) + 0.002, k = k0 + (k1 - k0) * u; rows.push([at(Math.min(1.04, e + hw), k), at(Math.max(0, e - hw), k)]); }
      b.loft(name, mat, rows, { open: true, dk: (q) => tone - 0.05 * q + (hash(i, 5, seed) - 0.5) * 0.2 });
    }
  };
  if (m.name === 'attack') {
    const [a0, a1] = S, deg = (q: number): number => -60 + 105 * clamp((q - a0) / (a1 - a0));
    const P = (r: number, d: number, z: number): V3 => { const u = clamp((d + 60) / 105), a = (d - 30 * Math.sin(Math.PI * u) * (r / 294) ** 1.6) * D; return [s.pelvis[0] + Math.cos(a) * r, s.pelvis[1] + Math.sin(a) * r, z]; };
    const d1 = deg(to), back = Math.min(d1 + 58, 62);
    if (late < 0.1) sheet('wake', green, 46, 5 + Math.round(t * 30), 0.022, (e, k) => P(34 + 258 * e, d1 - 1 - back * k * (0.65 + 0.35 * e), 24 + 4 * Math.sin(e * 23 + k * 2) - 5 * k), Math.min(0.9, late * 8), 0.04);
    for (let k = 0; k < 64; k++) {
      const d = -56 + 100 * hash(k, 6, 61), born = a0 + ((d + 60) / 105) * (a1 - a0), age = t - born; if (age < 0.004 || age > 0.2 + 0.24 * hash(k, 9, 61)) continue;
      const r = 50 + 236 * Math.sqrt(hash(k, 7, 61)), an = hash(k, 8, 61) * TAU + age * 15, c0 = P(r + 40 * age, d, 0), v = 70 * (hash(k, 12, 61) + 0.4) * age * (1 - age), da = (d + 90) * D;
      const c: V3 = [c0[0] + Math.cos(da) * v, c0[1] + Math.sin(da) * v, Math.max(1.2, 24 + 80 * (hash(k, 10, 61) - 0.2) * age - 210 * age * age)];
      leafSolid(b, `lost${k}`, green, c, [Math.cos(an), Math.sin(an), 0.6 * Math.sin(an * 1.3)], norm([Math.sin(an * 0.7), 0.4, 1]), 8 + 8 * hash(k, 11, 61), 0.36, 0, 3);
    }
  } else if (m.name !== 'rideLeap') {
    const past = Math.max(S[0], to - 1.6 / 30);
    for (const left of [true, false]) sheet(`wake${left}`, white, 13, left ? 3 : 9, 0.07, (e, k) => { const q = bonesAt(m, to + (past - to) * (0.12 + 0.88 * k)), a = left ? q.elbowL : q.elbowR, h = left ? q.handL : q.handR; return add(lerp3(a, h, 0.2 + 1.1 * e), [0, 0, -2 - 9 * (1 - e) * (1 - k)]); }, Math.min(0.9, late * 12), -0.02);
  }
  return b.tris.length ? b : null;
}
/** THE STEED IS MIST: below its knees and at its tail's end it is torn open in long rags; as it forms and fades it is more hole than horse, and has no edge. */
function thin(out: Px, d: { piece: Int32Array; names: readonly string[]; z: Float32Array; stuff: Int32Array }, st: Stage, there: number, t: number): void {
  const { piece, names, stuff } = d, W = out.w, H = out.h, [ox, oy] = st.at([0, 0, 0]).map(Math.round), is = names.map((n) => (n.startsWith('steed') ? (/hoof|eye|sock|nettle|head|ear/.test(n) ? 1 : /leg\db|leg\dc|feather/.test(n) ? 3 : /tail/.test(n) ? 4 : 2) : 0));
  // (soft rags lying along the way it goes, drifting back)
  const val = (x: number, y: number, a: number, c: number, sd: number): number => { const X = x / a, Y = y / c, i = Math.floor(X), j = Math.floor(Y), f = X - i, g = Y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), h = (p: number, q: number): number => hash(p + 500, q + 500, sd); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; };
  const roll = t * 30, noise = (x: number, y: number): number => 0.62 * val(x + roll + y * 0.4, y, 9, 3.2, 41) + 0.38 * val(x + roll * 1.6, y, 4, 1.7, 42);
  const kind = (k: number): number => (piece[k] >= 0 && stuff[k] >= 0 ? is[piece[k]] : 0), dead = new Uint8Array(W * H);
  for (let k = 2 * W + 2; k < W * H - 2 * W - 2; k++) {
    if (!out.d[k * 4 + 3]) continue;
    let c = kind(k), rim = false;
    if (!c && stuff[k] < 0) { for (const e of [-1, 1, -W, W, -W - 1, W + 1, 1 - W, W - 1, -2, 2, -2 * W, 2 * W, -W - 2, -2 * W - 1]) c = Math.max(c, kind(k + e)); rim = c > 0; for (const e of [-1, 1, -W, W]) if (stuff[k + e] >= 0 && !kind(k + e)) rim = false; if (!rim) continue; }
    if (!c) continue;
    const x = (k % W) - ox, y = ((k / W) | 0) - oy, n = noise(x, y), h = clamp(-y / 110);
    // (it comes up out of the grass as fog: its back last)
    const lost = there < 1 ? 1.12 - there * 1.2 + 0.25 * (h - 0.4) * (1 - there) : 0, own = c === 3 ? 0.34 : c === 4 ? 0.3 : 0;
    if (n < Math.max(lost, own) || (rim && there < 0.85)) { dead[k] = 1; continue; }
    if (!rim) out.d[k * 4 + 3] = c === 1 ? 255 : c === 2 ? (n < 0.36 ? 205 : 236) : n < own + 0.12 ? 130 : 205;
  }
  for (let k = 0; k < W * H; k++) if (dead[k]) { out.d[k * 4 + 3] = 0; d.z[k] = -Infinity; }
}

/** A canvas no greater than what is in the picture. */
function fitted(fr: PwFrame, bl: Built, view: PaintView): MobCanvas {
  const st = stage(view, 0, 0, { w: 8, h: 8 });
  let x0 = 0, x1 = 0, y0 = 0, y1 = 0;
  const see = (p: V3, r: number): void => { const [a, c] = st.at(p); x0 = Math.min(x0, a - r); x1 = Math.max(x1, a + r); y0 = Math.min(y0, c - r); y1 = Math.max(y1, c + r); };
  for (const q of bl.b.tris) for (const p of q.p) see(p, 3);
  const wk = wake(fr);
  if (wk) for (const q of wk.tris) for (const p of q.p) see(p, 3);
  const on = (v: number): number => v + ((2 - (v % 4) + 4) % 4), ax = on(Math.ceil(-x0) + 3), ay = on(Math.ceil(-y0) + 3);
  return { w: ax + Math.ceil(x1) + 4, h: ay + Math.ceil(y1) + 4, ax, ay };
}

export interface Painted { px: Px; ax: number; ay: number; face: [number, number]; top: number; z: Float32Array; piece: Int32Array; names: readonly string[]; vine: V3[] }
export function paintPw(fr: PwFrame, view: PaintView, told: Told = {}, can0: MobCanvas | null = PW_CANVAS, rim: string | null = ENEMY_RIM, big = 1, deg = 0, off: V3 = [0, 0, 0]): Painted {
  const bl = build(fr, told), { b, hot } = bl, { s, x, m, t } = fr;
  if (big !== 1) for (const q of b.stuffs) if (q.whole) q.whole *= big * big * 0.7;
  if (big !== 1 || deg) {
    for (const q of b.tris) { (q as { p: unknown }).p = q.p.map((p) => mul(spun(p, deg), big)); q.n = spun(q.n, deg); }
    b.dots.forEach((d) => { d.p = mul(spun(d.p, deg), big); });
  }
  const can = can0 ?? fitted(fr, bl, view), { w: W, h: H, ax, ay } = can;
  // (`off`: she stands so far from the middle of it)
  const o0 = stage(view, 0, 0, { w: 4, h: 4 }).at(off), st = stage(view, ax + o0[0] * big, ay + o0[1] * big, can);
  const dr = paint7(b, st, told.old ? told.old(st) : [], W, H, null), out = dr.px;
  if (rim) {
    edge(out, rim);
    // (between the shoots of her crown the night is seen: no edge there)
    const cr = dr.names.map((n) => n.startsWith('shoot')), is = (k: number): boolean => dr.stuff[k] >= 0 && dr.piece[k] >= 0 && cr[dr.piece[k]], off: number[] = [], far = Math.round(9 * big);
    for (let k = W * 2; k < W * H - W * 2; k++) if (out.d[k * 4 + 3] && dr.stuff[k] < 0) { let l = false, r = false; for (let e = 1; e <= far; e++) { l ||= is(k - e); r ||= is(k + e); } if (l && r) off.push(k); }
    for (const k of off) out.d[k * 4 + 3] = 0;
  }
  if (x.steed) thin(out, dr, st, x.steed.there, t);
  // --- what the blow leaves in the air, under and round her
  const wk = big === 1 ? wake(fr) : null;
  if (wk) {
    const st2 = stage(view, ax, ay, can);
    const w2 = paint7(wk, st2, [], W, H, null);
    for (let k = 0; k < W * H; k++) if (w2.stuff[k] >= 0 && (!out.d[k * 4 + 3] || (w2.z[k] > dr.z[k] + 1 && dr.stuff[k] >= 0))) { for (let c = 0; c < 4; c++) out.d[k * 4 + c] = w2.px.d[k * 4 + c]; dr.z[k] = Math.max(dr.z[k], w2.z[k]); }
  }
  // --- the warning: the hairs at every leaf's point burn, by turns, faster as the blow nears
  if (x.warn > 0.25) {
    const F = FLAME.map((q) => rgba(q)), tick = Math.floor(t * 15);
    hot.forEach((p0, i) => {
      if (hash(i, tick, 51) > 0.2 + 0.5 * x.warn) return;
      const p = mul(spun(p0, deg), big), [X, Y] = st.at(p), k = Math.round(Y) * W + Math.round(X);
      if (X < 2 || Y < 2 || X >= W - 2 || Y >= H - 2 || dr.z[k] > st.near(p) + 3) return;
      const q = F[i % 3 ? 3 : 4]; for (const d of i % 2 ? [0] : [0, 1]) { const e = (k + d) * 4; out.d[e] = q[0]; out.d[e + 1] = q[1]; out.d[e + 2] = q[2]; out.d[e + 3] = 255; }
    });
  }
  let top = H;
  for (let i = 0; i < W * H && top === H; i++) if (out.d[i * 4 + 3]) top = Math.floor(i / W);
  const fc = st.at(mul(at3(s.head, s.face[0], 5), big));
  return { px: out, ax, ay, face: [fc[0], fc[1]], top, z: dr.z, piece: dr.piece, names: dr.names, vine: bl.vine };
}
void clothOf;
