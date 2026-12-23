// THE PHYSICIAN PAINTED ANEW: floor 14's boss, the same man, as a solid of flat pieces under one light (art/anew_solid.ts). How he MOVES is
// art/physician_anew_moves.ts; what he sends out, art/physician_anew_fx.ts; the bake, tools/physician_anew_bake.ts. In the game behind
// PHYSICIAN_ANEW (godot/scripts/physician_anew.gd), off.
// WHO HE IS stays (art/physician.ts): a beaked plague doctor, tall and thin, stooped like a heron; a cane in his right hand, a great syringe with a
// quill in his left, a brass lens, phials of pale green tonic. He draws out words, never blood.
// WHAT IS NEW: A HERON IN WAXED CLOTH. A long neck of his own, on which the head goes where the pose says and not where the back does; a short cape in
// two halves, folded wings, each opening by itself; a coat cut away before his long legs; wax that is black violet and throws the light back in hard
// strips; a beak of old bone as long as his forearm; a hat that shadows it.
// Lengths are the heroes' (art/skeleton.ts): x the way he faces, y to his left, z up; 1 is a picture dot.
import type { Px } from '../engine/px';
import { edge, hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import { stage } from './skin';
import type { PaintView } from './skin';
import { add, buildOf, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { Build, Rot, Skeleton, V3 } from './skeleton';

const D = Math.PI / 180;
export const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
export const mixn = (a: number, b: number, k: number): number => a + (b - a) * k;
export const sm = (k: number): number => { const v = clamp(k); return v * v * (3 - 2 * v); };

/** His body: long in the leg and the arm, narrow, his back a bow. */
export const PA_BODY: Build = buildOf(84, 1, { shoulders: 0.92, chest: 0.9, depth: 1.0, waist: 0.78, hips: 0.8, legs: 1.13, arms: 1.1, trunk: 0.94, limbs: 0.8, pad: 1.6 });
/** His canvas, and the point on it that stands on the floor. */
export const PA_CANVAS = { w: 480, h: 400, ax: 240, ay: 270 };

// --- WHAT HE IS MADE OF: seven tones each, darkest first ----------------------------------------------------------------------------------
/** Waxed leather: black violet, and where it throws the light back, the ward's pale green. */
const WAX = ramp7('#0b0820', '#15102e', '#211a42', '#33305c', '#4a5c7a', '#7cb09c', '#bce8b8');
/** The cape: the same hide, older, a little redder in the dark. */
const CAPE = ramp7('#0e0822', '#1b1034', '#2b1a4a', '#403462', '#56647e', '#84b69e', '#c4eeba');
/** Its lining: bottle green. */
const LINING = ramp7('#08161c', '#0c2428', '#123a38', '#1c5648', '#30785a', '#5aa272', '#a6d696');
const SCARF = ramp7('#100820', '#1c0f30', '#2e1840', '#46254e', '#643a5e', '#8c5e72', '#c49a94');
export const BONE = ramp7('#2c2044', '#544262', '#867280', '#b8a48e', '#e0ceaa', '#f6ead0', '#fffcf0');
const HAT = ramp7('#0a0720', '#130e2a', '#1f183c', '#302c56', '#4a5674', '#80b09c', '#ccf0c2');
const LEG = ramp7('#0c0a20', '#171430', '#262446', '#3a3c62', '#566c84', '#8cb8a6', '#d2f2c8');
const GLOVE = ramp7('#1c0e28', '#38203e', '#5e3a50', '#8a5c62', '#b48274', '#dcb090', '#f8dcb8');
export const BRASS = ramp7('#24102e', '#48243a', '#7a4636', '#b07634', '#dca844', '#f8dc7c', '#fffbd2');
const SILVER = ramp7('#1c1a3a', '#343458', '#565c80', '#868ea8', '#b8c2cc', '#e2ecea', '#ffffff');
const EBONY = ramp7('#180c1e', '#2e1826', '#4c2a30', '#70443c', '#986850', '#c89a74', '#f2d8ac');
export const STEEL = ramp7('#1a1a3c', '#30345c', '#525a82', '#848eac', '#bcc6d4', '#e8f0f2', '#ffffff');
const GLASS = ramp7('#142434', '#22404c', '#386062', '#5c8c80', '#92bca0', '#d0ecc8', '#fbfff0');
const TONIC = ramp7('#143028', '#1e5038', '#348048', '#62b058', '#a0d868', '#d8f890', '#fcffd8');
const QUILL = ramp7('#30284c', '#5c5068', '#908488', '#c4b8a4', '#e8dec0', '#faf4de', '#ffffff');
const BLACK = ramp7('#070414', '#070414', '#0a0618', '#0d081c', '#0d081c', '#0d081c', '#0d081c');
const PANE = ramp7('#0c0c22', '#151a34', '#1e2c46', '#2c465a', '#3f6a72', '#6ca090', '#c8f0c0');
/** The enemy's fire: pink burning to gold, white at its heart. */
export const FIRE7 = ramp7('#4c0c46', '#7a1058', '#c0206a', '#ff4f8a', '#ffb070', '#fff0a0', '#fffbea');
/** What that light makes of a plane it lies on. */
const WARM = ramp7('#3c0c40', '#7a1652', '#bc2c60', '#f0586c', '#ff9470', '#ffcc90', '#fff2cc');
/** The eye in the lens: bloodless white, a ring of gold. */
const EYE = ramp7('#1a1030', '#463252', '#8a7478', '#c6b69c', '#ece2c2', '#faf6e0', '#ffffff');
const IRIS = ramp7('#2a0828', '#5e1040', '#a81e50', '#e8485c', '#ff8c50', '#ffd070', '#fff4c0');

/** What a pose says that the bones do not. */
export interface Extra {
  /** Which way the cane goes from his hand; where it lies if he has let go of it (its knob). */
  cane: V3;
  caneAt: V3 | null;
  /** Which way the syringe goes; where it lies if it has fallen; whether it is there at all (in his coat while he has the lens). */
  syr: V3;
  syrAt: V3 | null;
  syrOn: boolean;
  /** How far its plunger is drawn, how full it is of what it drew. */
  plunger: number;
  fill: number;
  /** The lens in his left hand; which way its glass looks; how wide his eye is open in it; where it looks; its light gathering (0 to 1). */
  lens: boolean;
  look: V3;
  lid: number;
  gaze: number;
  flare: number;
  /** How far the lens lies over the way his arm goes (0 upright in his fist, 1 half over). */
  over: number;
  /** His instruments fanned out of his right fist. */
  fan: number;
  /** The two points behind his glasses: 0 out, 1, 2 blazing. */
  eyes: number;
  /** The hat, if it is off him: its middle, and which way is up in it. */
  hat: { c: V3; up: V3; fwd: V3 } | null;
  /** What his right hand holds is his cane. The watch of his entrance: how far its lid is open, or none. */
  watch: number | null;
}
/** His cloth this moment (moves.ts): the coat's rings below the hips and how each is turned and flares; each wing's opening and where its tips are dragged. */
export interface Hang { c: V3[]; turn: number[]; flare: number[]; wing: readonly [number, number]; drag: V3 }
export interface PaFrame { s: Skeleton; x: Extra; head: { c: V3; r: Rot }; hang: Hang; t: number }

export const CANE = { long: 47, knob: 3.2 } as const;
export const SYR = { back: 5.2, barrel: 15.5, quill: 15 } as const;
export const LENS = { r: 13, handle: 7 } as const;
/** The syringe: its plunger's seat, its mouth, the quill's point. */
export function syringeOf(f: Pick<PaFrame, 's' | 'x'>): { back: V3; mouth: V3; tip: V3; way: V3 } {
  const w = f.x.syr, h = f.x.syrAt ?? f.s.handL;
  return { back: add(h, mul(w, -SYR.back)), mouth: add(h, mul(w, SYR.barrel)), tip: add(h, mul(w, SYR.barrel + SYR.quill)), way: w };
}
export function caneOf(f: Pick<PaFrame, 's' | 'x'>): { knob: V3; tip: V3; way: V3 } {
  const w = f.x.cane, k = f.x.caneAt ?? add(f.s.handR, mul(w, -CANE.knob));
  return { knob: k, tip: add(k, mul(w, CANE.long + CANE.knob)), way: w };
}
export function lensOf(f: Pick<PaFrame, 's' | 'x'>): { c: V3; n: V3; u: V3; v: V3; hand: V3 } {
  const n = f.x.look, v = sq(norm(add([0, 0, 1], mul(norm(sub(f.s.handL, f.s.elbowL)), 0.35 + 0.85 * f.x.over))), n), u = cross(v, n);
  return { c: add(f.s.handL, mul(v, LENS.handle + LENS.r)), n, u, v, hand: f.s.handL };
}

const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => {
  let p = add(c, mul(x, a));
  if (y) p = add(p, mul(y, b));
  if (z) p = add(p, mul(z, d));
  return p;
};
export const sq = (a: V3, to: V3): V3 => norm(sub(a, mul(to, dot(a, to))), norm(cross(to, Math.abs(to[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])));
/** Turned about `k` by `deg`. */
export const turn = (v: V3, k: V3, deg: number): V3 => {
  const c = Math.cos(deg * D), s = Math.sin(deg * D);
  return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c)));
};
const bez = (a: V3, b: V3, c: V3, d: V3, t: number): V3 => {
  const u = 1 - t;
  return add(add(mul(a, u * u * u), mul(b, 3 * u * u * t)), add(mul(c, 3 * u * t * t), mul(d, t * t * t)));
};

/** Gloved fingers closed round a shaft: at `g` along `ax`, the hand come to it from `from`. */
function grip(b: Solid7, name: string, m: number, g: V3, ax: V3, from: V3, r: number, big: number): void {
  const o = sq(from, ax), t = cross(ax, o);
  const P = (deg: number, k: number, h: number): V3 => at3(g, o, Math.cos(deg * D) * k, t, Math.sin(deg * D) * k, ax, h);
  const pal = (deg: number, wd: number): V3[] => [P(deg, r + 0.1, -wd), P(deg, r + 0.1, wd), P(deg, r + 2.1 * big, wd * 0.9), P(deg, r + 2.1 * big, -wd * 0.9)];
  b.loft(`${name}palm`, m, [pal(-56, 1.8 * big), pal(0, 2.7 * big), pal(56, 2.7 * big)], { cap: [true, true] });
  for (let i = 0; i < 4; i++) {
    const h = (i - 1.5) * 1.45 * big, LAST = [208, 226, 220, 200][i];
    const pts = [46, 100, 152, LAST].map((deg, j) => P(deg, r + [1.9, 1.7, 1.3, 1.0][j] * big ** 0.5, h - j * 0.4));
    b.loft(`${name}f${i}`, m, along(pts.map((p, j) => ({ p, x: 1.0 - j * 0.12, y: 1.0 - j * 0.12 })), ax, 4, 45), { cap: [true, true] });
  }
  const th = [P(-46, r + 1.9 * big, 1.6 * big), P(-104, r + 1.6, 2.9 * big), P(-160, r + 1.1, 3.3 * big)];
  b.loft(`${name}th`, m, along(th.map((p, j) => ({ p, x: 1.15 - j * 0.25, y: 1.15 - j * 0.25 })), ax, 4, 45), { cap: [true, true] });
}
/** An open gloved hand: from the wrist `w` along `d`, its back toward `n`; long fingers, half curled by `curl`. */
function openHand(b: Solid7, name: string, m: number, w: V3, d: V3, n: V3, side: number, curl: number): void {
  const a = norm(cross(n, d));
  const pal = (h: number, wd: number, th: number): V3[] => [[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([u, v]) => at3(w, d, h, a, u * wd, n, v * th));
  b.loft(`${name}palm`, m, [pal(-0.6, 1.4, 1.0), pal(2.4, 2.4, 1.1), pal(4.8, 2.5, 0.8)], { cap: [true, true] });
  const finger = (nm: string, base: V3, dir: V3, L: number, bend: number): void => {
    const ax = norm(cross(n, dir));
    let p = base, v = dir;
    const pts: V3[] = [p];
    for (const f of [0.44, 0.33, 0.23]) { v = turn(v, ax, bend); p = at3(p, v, L * f); pts.push(p); }
    b.loft(nm, m, along(pts.map((q, i) => ({ p: q, x: 0.95 - i * 0.16, y: 0.95 - i * 0.16 })), n, 4, 45), { cap: [true, true] });
  };
  for (let i = 0; i < 4; i++) { const k = (i - 1.5) / 1.5; finger(`${name}f${i}`, at3(w, d, 4.8, a, k * 1.9), norm(at3(d, a, k * 0.36 * (1 - curl))), [6.4, 7.6, 7.2, 5.8][i], mixn(8, 62, curl)); }
  finger(`${name}th`, at3(w, d, 1.6, a, side * 2.0), norm(at3(mul(d, 0.6), a, side * 0.9, n, -0.3)), 6, mixn(4, 34, curl));
}

/** Six instruments, each its own shape: scalpel, bone saw, hook, trepan, shears, lancet. Along `w` from `p`, its flat across `a`; `L` its length. */
export function instrument(b: Solid7, name: string, m: { steel: number; hilt: number }, kind: number, p: V3, w: V3, a: V3, L: number): void {
  const n = cross(w, a), H = L * 0.36;
  const P = (h: number, o: number, t = 0): V3 => at3(p, w, h, a, o, n, t);
  const blade = (nm: string, pts: readonly (readonly [number, number, number])[], th = 0.45): void => {
    // (each row: how far along, its two edges)
    b.loft(nm, m.steel, pts.map(([h, o0, o1]) => [P(h, o0), P(h, (o0 + o1) / 2, th), P(h, o1), P(h, (o0 + o1) / 2, -th)]), { cap: [true, true] });
  };
  b.loft(`${name}h`, m.hilt, [0, 0.5, 1].map((k) => [P(H * k, -0.85), P(H * k, 0, 0.85), P(H * k, 0.85), P(H * k, 0, -0.85)]), { cap: [true, true] });
  if (kind === 0) blade(`${name}b`, [[H, -0.5, 0.5], [L * 0.6, -0.5, 0.6], [L * 0.68, -0.6, 2.2], [L * 0.86, -0.4, 2.0], [L, -0.2, 0]]);
  else if (kind === 1) {
    blade(`${name}b`, [[H, -0.8, 1.0], [H + 2, -1.0, 3.4], [L * 0.94, -1.0, 4.2], [L, -0.6, 3.0]], 0.4);
    for (let i = 0; i < 6; i++) { const h = H + 2.5 + i * ((L * 0.94 - H - 3) / 6); b.tri(`${name}t`, m.steel, P(h, 3.0 + i * 0.15), P(h + 1.8, 3.1 + i * 0.15), P(h + 0.6, 5.0 + i * 0.15)); }
  } else if (kind === 2) {
    const pts = [P(H, 0), P(L * 0.72, 0), P(L * 0.9, -1.2), P(L, -3.6), P(L * 0.93, -6.0), P(L * 0.8, -6.4)];
    b.loft(`${name}b`, m.steel, along(pts.map((q, i) => ({ p: q, x: 0.75 - 0.1 * i, y: 0.75 - 0.1 * i })), n, 4, 45), { cap: [true, true] });
  } else if (kind === 3) {
    blade(`${name}b`, [[H, -0.6, 0.6], [L * 0.8, -0.6, 0.6]], 0.6);
    b.loft(`${name}c`, m.steel, [ring(P(L * 0.78, 0), mul(a, 1.2), mul(n, 1.2), 6), ring(P(L * 0.84, 0), mul(a, 2.9), mul(n, 2.9), 6), ring(P(L, 0), mul(a, 3.1), mul(n, 3.1), 6)], { cap: [true, false] });
  } else if (kind === 4) {
    for (const S of [1, -1]) blade(`${name}b${S}`, [[H, S * 0.2, S * 1.1], [L * 0.5, S * 0.6, S * 1.7], [L * 0.7, S * 1.0, S * 2.7], [L, S * 1.9, S * 2.3]], 0.35);
  } else blade(`${name}b`, [[H, -0.5, 0.5], [L * 0.55, -0.6, 0.6], [L * 0.72, -1.9, 1.9], [L, -0.1, 0.1]]);
}
const FAN_AT = [-64, -40, -18, 18, 42, 66], FAN_LONG = [25, 29, 32, 33, 29, 25], FAN_KIND = [2, 1, 0, 5, 3, 4];
/** The points of his fan (its way, its flat, its length). */
export function fanOf(f: Pick<PaFrame, 's' | 'x'>): { w: V3; a: V3; L: number; kind: number; tip: V3 }[] {
  const w = f.x.cane, a = sq(f.s.chest[1], w);
  return FAN_AT.map((g, i) => {
    const d = turn(w, cross(w, a), g * f.x.fan), L = FAN_LONG[i] * (0.4 + 0.6 * f.x.fan);
    return { w: d, a: sq(a, d), L, kind: FAN_KIND[i], tip: add(f.s.handR, mul(d, L)) };
  });
}

/** THE HAT: a low crown with a flat, dented top, a broad stiff brim that sags at one side; the band, its buckle. `c`: the middle of the brim. */
function hat(b: Solid7, m: { hat: number; band: number; under: number }, c: V3, f: V3, l: V3, u: V3): void {
  const N = 16;
  const O = (rf: number, rb: number, w: number, z: number, sag = 0): V3[] => Array.from({ length: N }, (_, j) => {
    const a = ((j + 0.5) / N) * Math.PI * 2, x = Math.cos(a), y = Math.sin(a);
    return at3(c, f, x * (x > 0 ? rf : rb), l, y * w, u, z + sag * (0.8 * x * x - 1.2 * y * y - 0.35 * y));
  });
  b.loft('brim', m.hat, [O(5.4, 6.4, 6.0, 1.2), O(8.6, 11, 11, 0.9, -0.5), O(10.8, 17.5, 15.6, 0.4, -1.5)], { back: m.hat, dk: (_i, j) => (hash(j >> 1, 3, 2) - 0.5) * 0.08 });
  b.loft('brimedge', m.hat, [O(10.8, 17.5, 15.6, 0.4, -1.5), O(10.8, 17.5, 15.6, -0.7, -1.5)], { dk: () => 0.05 });
  b.loft('brimunder', m.under, [O(10.8, 17.5, 15.6, -0.7, -1.5), O(5.4, 6.4, 6.0, -0.2)]);
  b.loft('band', m.band, [O(5.9, 6.9, 6.4, 0.9), O(5.8, 6.8, 6.3, 3.4)]);
  b.loft('crown', m.hat, [O(5.6, 6.6, 6.1, 3.4), O(5.5, 6.6, 6.2, 9.0), O(4.6, 5.7, 5.3, 10.4), O(2.0, 3.0, 1.8, 9.4)], { cap: [false, true], dk: (i, j) => (i < 2 ? (hash(j >> 1, 5, 4) - 0.5) * 0.12 : 0) });
}

/** HIM as a solid. */
export function solidOf(fr: PaFrame): { b: Solid7; head: { eyeL: V3; eyeR: V3; tip: V3 } } {
  const { s, x, hang } = fr;
  const b = new Solid7();
  b.fire = WARM;
  // (wax: a plane that has the light gives it back in one hard strip along it, and is nearly dark at both sides of the strip; `cols`: planes round the piece)
  // (no two strips alike: broad, thin, broken off, or none)
  const strip = (cols: number, a = 0.3, c = 0.68, seed = 1) => (u: number, v: number, tone: number): number => {
    if (tone < 4) return 0;
    const q = (v * cols) % 1, n = Math.floor(v * cols + 1e-6), h = hash(n, seed, 41), mid = (a + c) / 2, half = ((c - a) / 2) * (h > 0.62 ? 1.9 : h > 0.3 ? 1.1 : 0);
    const from = hash(n, seed, 43) * 0.45, to = 0.62 + hash(n, seed, 44) * 0.6;
    const d = Math.abs(q - mid);
    return half > 0 && u > from && u < to && d < half ? 0 : 3 - tone;
  };
  const waxed = (cols: number, lift = -0.05, a?: number, c?: number): number => b.stuff({ ramp: WAX, gain: 1.6, lift, gloss: 0.9, shine: 1, paint: strip(cols, a, c), takes: 1 });
  const wax = waxed(6, -0.05, 0.2, 0.8), waxCoat = waxed(14), waxSkirt = waxed(16, -0.03, 0.25, 0.7), boot = waxed(6, -0.16);
  const caped = b.stuff({ ramp: CAPE, gain: 1.6, lift: -0.04, gloss: 0.92, shine: 1, paint: strip(10, 0.28, 0.66) });
  const cape = b.stuff({ ramp: CAPE, gain: 1.4, lift: -0.1, whole: 3 });
  const lining = b.stuff({ ramp: LINING, gain: 1.3, lift: -0.06, whole: 4 });
  const scarf = b.stuff({ ramp: SCARF, gain: 1.3, lift: -0.06, whole: 3 });
  const bone = b.stuff({ ramp: BONE, gain: 1.45, lift: 0.2, least: 2, edge: true, bold: 1.35, whole: 3, takes: 0.8 });
  const felt = b.stuff({ ramp: HAT, gain: 1.35, lift: -0.13, edge: true, whole: 5 });
  const under = b.stuff({ ramp: BLACK, takes: 0.5 });
  const legs = b.stuff({ ramp: LEG, gain: 1.4, lift: -0.09, whole: 3 });
  const glove = b.stuff({ ramp: GLOVE, gain: 1.5, lift: 0.15, least: 2, bold: 1.8, seam: 0.5 });
  const brass = b.stuff({ ramp: BRASS, gain: 1.7, lift: 0.04, gloss: 0.9, shine: 1, bold: 1.5 });
  const silver = b.stuff({ ramp: SILVER, gain: 1.6, lift: 0.06, gloss: 0.88, shine: 1, bold: 1.6 });
  const ebony = b.stuff({ ramp: EBONY, gain: 1.6, lift: 0.14, least: 2, bold: 2.1 });
  const steel = b.stuff({ ramp: STEEL, gain: 1.6, lift: 0.18, least: 2, gloss: 0.8, shine: 1, bold: 2.2 });
  const glass = b.stuff({ ramp: GLASS, gain: 1.7, lift: 0.14, gloss: 0.84, shine: 2, bold: 1.3 });
  const tonic = b.stuff({ ramp: TONIC, gain: 1.4, lift: 0.1, gloss: 0.9, shine: 1, bold: 1.3 });
  const quill = b.stuff({ ramp: QUILL, gain: 1.3, lift: 0.14, bold: 2.4 });
  const black = b.stuff({ ramp: BLACK, takes: 0, bold: 1.2 });
  const pane = b.stuff({ ramp: PANE, gain: 1.2, lift: -0.12, takes: 0.4, bold: 1.2 });
  const fire = b.stuff({ ramp: FIRE7, takes: 0, glows: true, bold: 2.4, paint: (u, _v, tn) => Math.round(u) - tn });
  const [cf, cl, cu] = s.chest, [hf, hl, hu] = s.hips;
  const B = PA_BODY;

  // --- THE LEGS: long, thin, the knee a knob, the calf high; a boot to the calf, long in the foot ---------------------------------------------
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L', hip = left ? s.hipL : s.hipR, knee = left ? s.kneeL : s.kneeR, ank = left ? s.ankleL : s.ankleR, heel = left ? s.heelL : s.heelR, toe = left ? s.toeL : s.toeR;
    const th = norm(sub(knee, hip)), sh = norm(sub(ank, knee)), fw = norm(sub(toe, heel)), kf = norm(add(sq(fw, th), sq(fw, sh)));
    b.loft(`thigh${S}`, legs, along([{ p: hip, x: 4.4, y: 4.0 }, { p: lerp3(hip, knee, 0.55), x: 3.7, y: 3.2 }, { p: at3(knee, th, -1.5), x: 2.9, y: 2.7 }], kf, 6, 30), { cap: [true, true] });
    b.loft(`knee${S}`, legs, along([{ p: at3(knee, th, -2.6), x: 2.6, y: 2.6 }, { p: at3(knee, kf, 0.7), x: 3.4, y: 3.0 }, { p: at3(knee, sh, 2.8), x: 2.4, y: 2.4 }], kf, 6), { cap: [true, true] });
    b.loft(`shin${S}`, legs, along([{ p: at3(knee, sh, 1.5), x: 2.4, y: 2.3 }, { p: lerp3(knee, ank, 0.34), x: 3.2, y: 2.9, o: -0.8 }, { p: lerp3(knee, ank, 0.6), x: 2.5, y: 2.3, o: -0.3 }, { p: ank, x: 1.9, y: 1.8 }], kf, 6, 30), { cap: [true, true] });
    // (the boot's top, turned down: one lit line across the calf)
    b.loft(`boot${S}`, boot, along([{ p: lerp3(knee, ank, 0.4), x: 3.9, y: 3.6, o: -0.7 }, { p: lerp3(knee, ank, 0.52), x: 3.7, y: 3.4, o: -0.5 }, { p: lerp3(knee, ank, 0.84), x: 2.7, y: 2.5 }, { p: at3(ank, sh, 1.2), x: 2.7, y: 2.3 }], kf, 6, 30), { cap: [true, true] });
    const up = sq(mul(sh, -1), fw), sd = cross(up, fw);
    const R = (p: V3, w: number, h: number): V3[] => [at3(p, sd, -w, up, -0.4), at3(p, sd, -w * 0.8, up, h), at3(p, sd, w * 0.8, up, h), at3(p, sd, w, up, -0.4)];
    b.loft(`foot${S}`, boot, [R(at3(heel, fw, -0.6), 1.6, 2.8), R(at3(heel, fw, 3.2), 2.1, 3.6), R(lerp3(heel, toe, 0.62), 2.4, 2.4), R(at3(toe, fw, 1.4), 1.6, 1.3), R(at3(toe, fw, 4.2), 0.4, 0.5)], { cap: [true, true] });
  }

  // --- THE COAT: buttoned tight to a narrow waist; below it cut away before the legs, long behind, in folds that hold their edges ---------------
  {
    const N = 14;
    const body: V3[][] = [];
    const row = (c: V3, fx: V3, fy: V3, rx: number, ry: number, o = 0): void => { body.push(ring(at3(c, fx, o), mul(fx, rx), mul(fy, ry), N, (_d, j) => 1 + (j % 2 ? -0.035 : 0.035), 13)); };
    row(at3(s.neck, cu, -0.5), cf, cl, 4.6, 6.4);
    row(at3(lerp3(s.ribs, s.neck, 0.7), cf, -0.6), cf, cl, 7.0, 9.6);
    row(at3(lerp3(s.ribs, s.neck, 0.25), cf, 0), cf, cl, 7.4, 8.4);
    row(s.waist, norm(add(cf, hf)), norm(add(cl, hl)), 5.4, 5.9);
    row(at3(s.pelvis, hu, 1.0), hf, hl, 5.9, 6.8);
    b.loft('coat', waxCoat, body, { cap: [true, true], dk: (i, j) => (j % 3 === 0 ? 0.08 : -0.04) - (i === 0 ? 0.08 : 0) });
    // (its front edge: a hard seam from the throat to the waist, brass buttons down it)
    for (let i = 0; i < 6; i++) {
      const k = i / 5, c = k < 0.5 ? lerp3(at3(s.neck, cu, -4), s.ribs, k * 2) : lerp3(s.ribs, at3(s.pelvis, hu, 3), k * 2 - 1);
      const f = norm(lerp3(cf, hf, k)), l = norm(lerp3(cl, hl, k));
      b.block(`button${i}`, brass, at3(c, f, 7.9 - Math.abs(k - 0.2) * 3.1, l, -1.2), mul(f, 0.6), mul(l, 0.95), mul(cross(f, l), 0.95), 0.05);
    }
    // THE SKIRT: open before; each ring as wide as what is in it
    const legAt = (S: 'L' | 'R', z: number): V3 => {
      const [h, k, a] = S === 'L' ? [s.hipL, s.kneeL, s.ankleL] : [s.hipR, s.kneeR, s.ankleR];
      const on = (p: V3, q: V3): V3 => lerp3(p, q, clamp((p[2] - z) / Math.max(0.5, p[2] - q[2])));
      return z > k[2] ? on(h, k) : on(k, a);
    };
    const M = 17, OPEN = 38;
    const degs = Array.from({ length: M }, (_, j) => OPEN + (j / (M - 1)) * (360 - 2 * OPEN));
    // (how much of its length a panel has: a third before, all of it behind; its last points like tail feathers)
    const long = degs.map((d, j) => { const q = (1 - Math.cos(d * D)) / 2; return mixn(0.36, 1, q ** 0.9) * (j % 4 === 0 ? 1.0 : j % 2 ? 0.92 : 0.97); });
    const n = hang.c.length, rows: V3[][] = [];
    const top = at3(s.pelvis, hu, 2.2);
    const ringAt = (k: number, j: number): V3 => {
      // (k: 0 at the waist to n at the hem)
      const i = Math.min(n - 1, Math.floor(k)), u = k - i;
      const c0 = i ? hang.c[i - 1] : top, c1 = hang.c[i], c = lerp3(c0, c1, u);
      const up = norm(sub(c0, c1), [0, 0, 1]);
      const tn = mixn(i ? hang.turn[i - 1] : hang.turn[0], hang.turn[i], u) * D;
      const fx = sq([Math.cos(tn), Math.sin(tn), 0], up), fy = cross(up, fx);
      const r = mixn(i ? hang.flare[i - 1] : 6.4, hang.flare[i], u) * (1 + (j % 4 === 0 ? 0.13 : j % 4 === 2 ? -0.15 : -0.02) * Math.min(1, k * 0.6));
      const a = degs[j] * D, d = add(mul(fx, Math.cos(a)), mul(fy, Math.sin(a) * 1.02));
      let R = r;
      for (const S of ['L', 'R'] as const) { const q = sub(legAt(S, c[2]), c), need = dot(q, d) + 4.4; if (need > R && k > 0.15) R = Math.min(need, r + 26); }
      const p = add(c, mul(d, R));
      return [p[0], p[1], Math.max(1.0, p[2])];
    };
    for (let i = 0; i <= 7; i++) rows.push(degs.map((_, j) => ringAt((i / 7) * n * long[j] * 0.999, j)));
    b.loft('skirt', waxSkirt, rows, { open: true, back: lining, dk: (i, j) => (j % 4 === 0 || j % 4 === 3 ? 0.09 : -0.07) - (i === 0 ? 0.05 : 0) });
    // (its cut edge bound: a thin lit line down to the tails)
    for (const j of [0, M - 1]) b.loft(`bind${j}`, cape, along(rows.map((r) => ({ p: r[j], x: 0.75, y: 0.75 })), hf, 4), { cap: [true, true], dk: () => 0.1 });
  }

  // --- THE BANDOLIER: a strap over his breast and five phials of the tonic in it -------------------------------------------------------------------
  {
    const P = (k: number, o: number): V3 => {
      const a = mixn(62, -58, k) * D, c = lerp3(lerp3(s.ribs, s.neck, 0.62), at3(s.waist, hu, 1.5), k), q = Math.sin(k * Math.PI);
      return at3(c, cf, Math.cos(a) * (6.6 + 1.0 * q) + o, cl, Math.sin(a) * (7.6 + 0.8 * q));
    };
    const W = 1.5, dn = norm(add(mul(cu, -0.8), mul(cl, -0.6)));
    const nn = cross(dn, cf);
    b.loft('strap', scarf, Array.from({ length: 7 }, (_, i) => [at3(P(i / 6, 0.8), nn, W), at3(P(i / 6, 0.8), nn, -W)]), { open: true, dk: () => 0.05 });
    for (let i = 0; i < 4; i++) {
      const p = P(0.2 + i * 0.2, 2.0);
      b.loft(`phial${i}`, tonic, along([{ p: at3(p, cu, 1.6), x: 1.15, y: 1.15 }, { p: at3(p, cu, -1.6), x: 1.35, y: 1.35 }, { p: at3(p, cu, -2.6), x: 0.7, y: 0.7 }], cf, 5), { cap: [true, true] });
      b.block(`cork${i}`, brass, at3(p, cu, 2.3), mul(cf, 0.7), mul(cl, 0.7), mul(cu, 0.6));
    }
  }

  // --- THE CAPE: two halves, folded wings; each long panel ends in a point; open, they stand out from his shoulders ------------------------------------
  for (const S of [1, -1]) {
    const sh = S > 0 ? s.shoulderL : s.shoulderR, el = S > 0 ? s.elbowL : s.elbowR, ud = norm(sub(el, sh));
    const out = mul(cl, S), open = hang.wing[S > 0 ? 0 : 1];
    const M = 11, rows: V3[][] = [[], [], [], [], []];
    // (an arm that goes up or out takes the front of its wing with it)
    const raise = clamp((dot(ud, cu) + 0.55) / 1.1), fore = clamp(dot(ud, cf) + 0.1);
    for (let j = 0; j < M; j++) {
      const k = j / (M - 1), a = mixn(38, 176, k) * D, pt = j % 2 === 0;
      const c = Math.cos(a), q = Math.sin(a);
      const root = at3(s.neck, cf, c * 5.0 - 0.4, out, q * 5.4, cu, 1.2 - 0.6 * k);
      // folded: over the shoulder and down, the hindmost longest
      const L = mixn(10, 30, k ** 0.85) * (pt ? 1.12 : 0.9);
      const f1 = at3(s.neck, cf, c * 8.6 - 1.2 * k, out, q * (B.shoulderHalf + 4.6) + 0.6, cu, -1.6 + 1.8 * k);
      const f3 = at3(f1, cu, -L, cf, c * 2.4 - 3.4 * k, out, q * 2.6 - 0.8);
      // open: ribs of a wing out of the shoulder
      const th = mixn(26, -74, k) * D, R = mixn(30, 43, Math.sin(k * Math.PI) ** 0.7) * (pt ? 1.1 : 0.82);
      const d = norm(at3(mul(out, Math.cos(th)), cu, Math.sin(th), cf, -0.26 - 0.42 * k));
      const o1 = at3(sh, d, 9, cf, -1.5, cu, 2.2), o3 = at3(sh, d, R, cf, -2 - 5 * k);
      // with the arm
      const g = clamp(1 - k * 2.2) * Math.max(raise, 0.6 * fore), nn = sq(at3(cu, out, 0.4), ud);
      const a1 = at3(sh, ud, 7, nn, 4.4, cf, c * 4), a3 = at3(sh, ud, 7 + L * 0.9, nn, 3.6, cf, c * 5);
      const p1 = lerp3(lerp3(f1, a1, g), o1, open), p3 = add(lerp3(lerp3(f3, a3, g), o3, open), mul(hang.drag, 0.6 + 0.6 * k));
      // (bowed over what is under it; its pleats)
      const bow = at3(lerp3(p1, p3, 0.5), sq(add(out, mul(cu, 0.6 * open)), norm(sub(p3, p1))), 1.4 + 1.6 * open * (pt ? 1 : -0.4));
      const P = [root, lerp3(root, p1, 0.55), p1, bow, p3];
      P[1] = at3(P[1], cu, 1.0);
      P.forEach((p, i) => rows[i].push(i > 1 && !pt ? at3(p, norm(add(out, mul(cf, -0.6))), -1.1) : p));
    }
    b.loft(`wing${S}`, caped, S > 0 ? rows : rows.map((r) => [...r].reverse()), { open: true, back: lining, dk: (i, j0) => { const j = S > 0 ? j0 : M - 2 - j0; return (j % 2 ? -0.09 : 0.08) - (i === 0 ? 0.06 : 0); } });
  }

  // --- THE NECK, long, bent like a heron's, wrapped; THE HEAD where the pose has it -----------------------------------------------------------------
  const [ff, fl, fu] = fr.head.r, hc = fr.head.c;
  {
    const p0 = at3(s.neck, cu, -1.6), p3 = at3(hc, ff, -2.6, fu, -4.0);
    const L = len(sub(p3, p0));
    const p1 = at3(p0, norm(add(cu, mul(cf, 0.5))), L * 0.34), p2 = at3(p3, fu, -L * 0.36, ff, -L * 0.18);
    const pts = Array.from({ length: 7 }, (_, i) => bez(p0, p1, p2, p3, i / 6));
    b.loft('neck', scarf, along(pts.map((p, i) => ({ p, x: [5.6, 4.6, 3.6, 3.4, 3.2, 3.5, 3.8][i], y: [6.4, 5.0, 3.8, 3.4, 3.2, 3.5, 3.8][i] })), cf, 7), { dk: (i, j) => (hash(i, j >> 1, 7) - 0.5) * 0.22 });
    // (a scarf's one slack turn over it, and its end down his back)
    b.loft('scarf', scarf, along([-1, 0, 1].map((o) => ({ p: at3(pts[1], cu, o * 1.5), x: o ? 5.6 : 6.8, y: o ? 6.2 : 7.4 })), cf, 9), { dk: (_i, j) => (hash(j, 1, 9) - 0.5) * 0.24 });
    // (the coat's collar, stiff, standing up round the back of it: from behind no bare neck)
    {
      const K = 11, A = (j: number): number => (62 + (j / (K - 1)) * 236) * D, back = (j: number): number => Math.sin((j / (K - 1)) * Math.PI);
      const bent = norm(sub(pts[3], pts[0]));
      const row = (h: number, r: number): V3[] => Array.from({ length: K }, (_, j) => at3(at3(s.neck, cf, Math.cos(A(j)) * (4.8 + r) - 0.4, cl, Math.sin(A(j)) * (5.6 + r)), norm(lerp3(cu, bent, 0.45)), 0.4 + h * (0.55 + 0.45 * back(j)) + (h > 5 && j % 2 ? -0.8 : 0)));
      b.loft('collarup', caped, [row(0, 0), row(5, 0.5), row(10.5, 2.4)].map((q) => q.reverse()), { open: true, back: lining, dk: (_i, j) => (j % 2 ? -0.06 : 0.05) });
    }
    // the cowl, close round the skull
    const C = (px: number, r: number, h: number, z = 0): V3[] => ring(at3(hc, ff, px, fu, z), mul(fl, r), mul(fu, h), 10, undefined, 18);
    b.loft('cowl', scarf, [C(-7.6, 2.4, 3.0, -2.6), C(-5.6, 5.0, 6.0, -1.6), C(-1.5, 6.0, 7.2, -0.8), C(1.8, 5.6, 6.3, -0.2)], { cap: [true, true], dk: () => -0.04 });
  }
  // THE MASK: a plate of old bone over the face, and the beak out of it, as long as his forearm: a ridge, two cheeks, a dark underside
  const M = (px: number, y: number, z: number): V3 => at3(hc, ff, px, fl, y, fu, z);
  {
    const Rg = (px: number, w: number, top: number, bot: number, ridge = 0): V3[] => [M(px + ridge, 0, top), M(px, w * 0.72, top * 0.62), M(px, w, mixn(top, bot, 0.52)), M(px, w * 0.5, bot * 0.9 + top * 0.04), M(px, 0, bot), M(px, -w * 0.5, bot * 0.9 + top * 0.04), M(px, -w, mixn(top, bot, 0.52)), M(px, -w * 0.72, top * 0.62)];
    b.loft('mask', bone, [Rg(1.4, 5.9, 6.0, -6.4), Rg(3.4, 5.6, 5.8, -6.4, 0.4), Rg(5.6, 4.4, 4.6, -5.8, 0.7)], { cap: [true, false], dk: (_i, j) => (j === 3 || j === 4 ? -0.1 : 0) });
    // the beak, drooping to its point
    const LB = 24, drop = (k: number): number => -1.4 * k - 8.0 * k ** 2.1;
    const beak = [0, 0.16, 0.36, 0.58, 0.8, 0.94, 1].map((k) => { const w = [4.2, 3.7, 3.1, 2.4, 1.6, 0.9, 0.25][Math.round(k * 6.2)] ?? 0.3; return { k, w }; });
    const W = [4.3, 3.8, 3.2, 2.5, 1.7, 1.0, 0.25], T = [4.6, 4.0, 3.3, 2.6, 1.8, 1.0, 0.2], U = [-5.6, -4.6, -3.7, -2.9, -2.0, -1.1, -0.3];
    const rows = beak.map(({ k }, i) => { const px = 5.6 + LB * k, z = drop(k); return [M(px + 0.4, 0, z + T[i]), M(px, W[i] * 0.72, z + T[i] * 0.55), M(px, W[i], z + (T[i] + U[i]) * 0.36), M(px, W[i] * 0.55, z + U[i]), M(px, -W[i] * 0.55, z + U[i]), M(px, -W[i], z + (T[i] + U[i]) * 0.36), M(px, -W[i] * 0.72, z + T[i] * 0.55)]; });
    b.loft('beak', bone, rows, { cap: [false, true], dk: (i, j) => (j === 3 ? -0.16 : 0) + (hash(i, j, 5) - 0.5) * 0.05 });
    const on = (i: number, u: number, S: number, h: number, o: number): V3 => {
      // (a point on the beak's cheek: `h` 0 at the ridge to 1 at its widest)
      const A = rows[i], C = rows[i + 1], a = S > 0 ? [A[0], A[1], A[2]] : [A[0], A[6], A[5]], c = S > 0 ? [C[0], C[1], C[2]] : [C[0], C[6], C[5]];
      const g = (q: V3[]): V3 => (h < 0.5 ? lerp3(q[0], q[1], h * 2) : lerp3(q[1], q[2], h * 2 - 1));
      return at3(lerp3(g(a), g(c), u), fl, S * o, fu, o * 0.5);
    };
    for (const S of [1, -1]) {
      // THE SEAM along it, black stitches across the seam, no two alike
      for (let i = 0; i < 5; i++) {
        b.quad(`seam${S}`, black, on(i, 0, S, 0.8, 0.3), on(i, 1, S, 0.8, 0.3), on(i, 1, S, 0.97, 0.3), on(i, 0, S, 0.97, 0.3));
        for (const u of i < 4 ? [0.25, 0.8] : [0.3]) { const j = hash(i * 3 + u * 10, S + 2, 8) * 0.12, w = 0.16 - i * 0.008; b.quad(`stitch${S}`, black, on(i, u - w, S, 0.52 + j, 0.4), on(i, u + w, S, 0.5 + j, 0.4), on(i, u + w + 0.08, S, 1.0, 0.6), on(i, u - w + 0.08, S, 1.0, 0.6)); }
      }
    }
    // THE CRACK: from under his left glass up over the ridge and along it
    const CR: V3[] = [M(5.0, 4.6, -0.8), on(0, 0.4, 1, 0.55, 0.35), on(0, 0.95, 1, 0.3, 0.35), on(1, 0.6, 1, 0.1, 0.35), on(2, 0.1, -1, 0.15, 0.35), on(2, 0.6, -1, 0.4, 0.35)];
    for (let i = 0; i + 1 < CR.length; i++) { const w = [0.5, 0.75, 0.7, 0.55, 0.35][i]; b.quad('crack', black, at3(CR[i], fu, w), at3(CR[i], fu, -w), at3(CR[i + 1], fu, -w * 0.8), at3(CR[i + 1], fu, w * 0.8)); }
    // (two slits to breathe through, by the root)
    for (const S of [1, -1]) b.quad(`slit${S}`, black, on(0, 0.55, S, 0.34, 0.3), on(0, 0.95, S, 0.34, 0.3), on(0, 0.85, S, 0.5, 0.3), on(0, 0.45, S, 0.5, 0.3));
  }
  // THE GLASSES: round, in brass, set wide; one burning point behind each
  const eyes: V3[] = [];
  for (const S of [1, -1]) {
    const n = norm(at3(mul(ff, 0.8), fl, S * 0.66, fu, 0.12)), c = M(4.6, S * 4.3, 1.5), u = sq(fu, n), v = cross(u, n);
    const R = (r: number, o: number): V3[] => ring(at3(c, n, o), mul(u, r), mul(v, r), 10);
    b.loft(`rim${S}`, brass, [R(3.9, -1.2), R(4.1, 0.9), R(3.0, 1.3)], { dk: (_i, j) => (j < 3 || j > 7 ? 0.08 : -0.05) });
    b.loft(`pane${S}`, pane, [R(3.1, 1.0), R(0.05, 1.05)]);
    const e = at3(c, n, 1.35, fu, -0.1), hot = x.eyes > 1.4 ? 6 : x.eyes > 0.6 ? 5 : 3, g = 1.35 + 0.5 * Math.min(2, x.eyes);
    if (x.eyes > 0.12) {
      b.quad(`point${S}`, fire, at3(e, u, g), at3(e, v, g), at3(e, u, -g), at3(e, v, -g), 0, -1, [hot, 0, hot, 0]);
      b.glows.push({ a: at3(c, n, 2.5), b: at3(c, n, 2.5), r: 2.6 + 1.6 * x.eyes, k: 0.5 * Math.min(1.6, x.eyes) });
    }
    eyes.push(e);
  }
  // THE HAT, pushed back off his brow so that his glasses are under its edge and not behind it
  const hm = { hat: felt, band: scarf, under };
  if (x.hat) { const u = norm(x.hat.up), f = sq(x.hat.fwd, u); hat(b, hm, x.hat.c, f, cross(u, f), u); }
  else { const u = turn(fu, fl, -17), f = turn(ff, fl, -17); hat(b, hm, at3(hc, fu, 7.4, ff, -2.2), f, fl, u); }

  // --- THE ARMS: a close sleeve, a great cuff turned back, a long glove ----------------------------------------------------------------------------
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L', sh = left ? s.shoulderL : s.shoulderR, el = left ? s.elbowL : s.elbowR, hd = left ? s.handL : s.handR;
    const ud = norm(sub(el, sh)), fd = norm(sub(hd, el), cf), wr = at3(hd, fd, -3.4), rf = sq(cu, ud);
    b.loft(`arm${S}`, wax, along([{ p: at3(sh, ud, -1), x: 4.2, y: 4.2 }, { p: lerp3(sh, el, 0.5), x: 3.7, y: 3.5 }, { p: el, x: 3.1, y: 3.0 }], rf, 6, 30), { cap: [true, true] });
    b.loft(`elbow${S}`, wax, along([{ p: at3(el, ud, -1.8), x: 2.9, y: 2.9 }, { p: at3(el, norm(sub(ud, fd)), 0.9), x: 3.3, y: 3.1 }, { p: at3(el, fd, 1.8), x: 2.8, y: 2.8 }], rf, 6), { cap: [true, true] });
    const r2 = sq(cu, fd);
    b.loft(`fore${S}`, wax, along([{ p: el, x: 3.0, y: 2.9 }, { p: lerp3(el, wr, 0.45), x: 3.0, y: 2.8 }, { p: wr, x: 2.2, y: 2.1 }], r2, 6, 30), { cap: [true, true] });
    b.loft(`cuff${S}`, cape, along([{ p: lerp3(el, wr, 0.92), x: 2.6, y: 2.5 }, { p: lerp3(el, wr, 0.84), x: 4.5, y: 4.2 }, { p: lerp3(el, wr, 0.5), x: 5.0, y: 4.5 }, { p: lerp3(el, wr, 0.47), x: 3.2, y: 3.0 }], r2, 7), { dk: (i) => (i === 1 ? 0.05 : -0.05) });
    b.loft(`wrist${S}`, glove, along([{ p: lerp3(el, wr, 0.86), x: 1.9, y: 1.9 }, { p: at3(hd, fd, -1), x: 1.7, y: 1.8 }], r2, 5), { cap: [true, true] });
    const from = sub(el, hd);
    if (left && x.lens) grip(b, 'handL', glove, hd, lensOf(fr).v, from, 1.0, 1.1);
    else if (left && x.syrOn && !x.syrAt) grip(b, 'handL', glove, hd, x.syr, from, 3.0, 1.12);
    else if (!left && x.watch === null && !x.caneAt) grip(b, 'handR', glove, hd, x.cane, from, 1.1, 1.12);
    else if (!left && x.watch !== null) openHand(b, 'handR', glove, at3(hd, fd, -2), fd, sq(mul(fr.head.r[0], 1), fd), 1, 0.45);
    else openHand(b, `hand${S}`, glove, at3(hd, fd, -2), fd, sq(at3(mul(cl, left ? 1 : -1), cf, 0.4), fd), left ? 1 : -1, 0.3);
  }

  // --- THE CANE ------------------------------------------------------------------------------------------------------------------------------------
  if (x.watch === null || x.caneAt) {
    const c = caneOf(fr), r = sq(cu, c.way), on = (h: number): V3 => at3(c.knob, c.way, h), L = CANE.long + CANE.knob;
    b.loft('cane', ebony, along([{ p: on(1), x: 1.15, y: 1.15 }, { p: on(L * 0.5), x: 1.0, y: 1.0 }, { p: on(L - 5), x: 0.85, y: 0.85 }], r, 5), { cap: [true, true] });
    // (a heron's skull in silver would be a toy: a plain heavy knob, a collar, a long ferrule)
    b.ball('knob', silver, on(-0.4), mul(r, 2.5), mul(cross(c.way, r), 2.5), mul(c.way, 2.2), 4, 6);
    b.loft('collar', silver, along([{ p: on(2.0), x: 1.7, y: 1.7 }, { p: on(5.6), x: 1.4, y: 1.4 }], r, 5), { cap: [true, true] });
    b.loft('ferrule', silver, along([{ p: on(L - 6.5), x: 1.35, y: 1.35 }, { p: on(L), x: 0.95, y: 0.95 }], r, 5), { cap: [true, true] });
  }
  // --- THE FAN OF STEEL -------------------------------------------------------------------------------------------------------------------------------
  if (x.fan > 0.02) fanOf(fr).forEach((q, i) => instrument(b, `tool${i}`, { steel, hilt: brass }, q.kind, at3(s.handR, q.w, 1.4), q.w, q.a, q.L));

  // --- THE SYRINGE, as long as his arm: brass, thick glass, the quill ----------------------------------------------------------------------------------
  if (x.syrOn) {
    const y = syringeOf(fr), w = y.way, r = sq(cu, w), q = cross(w, r), on = (h: number): V3 => at3(y.back, w, h), LB = SYR.back + SYR.barrel;
    const Cy = (nm: string, m: number, a: number, c: number, ra: number, rc = ra, n = 7, dk = 0): void => b.loft(nm, m, along([{ p: on(a), x: ra, y: ra }, { p: on(c), x: rc, y: rc }], r, n), { cap: [true, true], dk: () => dk });
    const pl = 2.4 + 8.5 * x.plunger;
    Cy('rod', brass, -pl, 1, 0.75, 0.75, 5);
    b.loft('thumb', brass, Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI * 2, c = at3(on(-pl - 2.0), w, -Math.cos(a) * 2.2, r, Math.sin(a) * 2.2), o = norm(at3(mul(w, -Math.cos(a)), r, Math.sin(a))); return ring(c, mul(o, 0.75), mul(q, 0.75), 4); }));
    Cy('butt', brass, -0.4, 2.2, 3.5, 3.5);
    // (its two finger wings)
    b.block('wingbar', brass, on(0.8), mul(r, 5.8), mul(w, 0.8), mul(q, 0.9));
    const g0 = 2.2, g1 = LB - 3.2, f = clamp(x.fill), split = mixn(g1, g0, f);
    if (f < 0.97) Cy('glass', glass, g0, split, 3.0);
    if (f > 0.03) {
      b.loft('drawn', fire, along([{ p: on(split), x: 3.0, y: 3.0 }, { p: on(g1), x: 3.0, y: 3.0 }], r, 7).map((k) => k), { cap: [true, true] });
      for (const t of b.tris) if (t.m === fire && t.g === b.named('drawn')) { const h = hash(b.tris.indexOf(t), Math.floor(fr.t * 12), 4), v = h > 0.66 ? 5 : h > 0.3 ? 4 : 3; (t as { uv: unknown }).uv = [v, 0, v, 0, v, 0]; }
      b.glows.push({ a: on(split), b: on(g1 + 3), r: 9 + 9 * f, k: 1.0 * (0.4 + 0.6 * f) });
    }
    for (const h of [g0 + 5.2, g0 + 10.4]) if (h < g1 - 1) Cy(`band${h}`, brass, h, h + 0.9, 3.4);
    Cy('nose', brass, g1, g1 + 1.8, 3.5);
    Cy('mouth', brass, g1 + 1.8, LB + 1.2, 2.6, 1.0);
    // THE QUILL: a goose feather's shaft cut to a nib, what is left of its vane by the brass
    b.loft('quill', quill, along([{ p: on(LB), x: 1.15, y: 1.15 }, { p: on(LB + SYR.quill * 0.62), x: 0.95, y: 0.95 }, { p: on(LB + SYR.quill), x: 0.15, y: 0.15 }], r, 4, 45), { cap: [true, true] });
    for (const S of [1, -1]) for (let i = 0; i < 3; i++) { const h = LB + 1.5 + i * 2.5; b.quad(`vane${S}${i}`, quill, on(h), on(h + 2.4), at3(on(h + 0.4), r, S * (3.6 - i * 0.6)), at3(on(h - 1.4), r, S * (3.2 - i * 0.6)), i % 2 ? -0.08 : 0.02); }
  }

  // --- THE LENS, brass, as wide as his hat; and his eye in it ----------------------------------------------------------------------------------------------
  if (x.lens) {
    const { c, n, u, v, hand } = lensOf(fr), R = LENS.r;
    const lidK = clamp(x.lid);
    const eye = b.stuff({ ramp: EYE, takes: 0, gain: 0.2, lift: 0.2, bold: 1.2, paint: (r, a) => {
      const X = Math.cos(a * Math.PI * 2) * r, Y = Math.sin(a * Math.PI * 2) * r;
      if (x.flare > 0.55) return r < 0.55 ? [fire, 6] : r < 0.8 ? [fire, 5] : [fire, 4];
      // (the two lids: heavy, meeting at the corners)
      const top = 0.66 * lidK * Math.sqrt(Math.max(0, 1 - (X / 0.98) ** 2)) - 0.02, bot = -0.52 * lidK * Math.sqrt(Math.max(0, 1 - (X / 0.98) ** 2)) - 0.02;
      if (Y > top + 0.13 || Y < bot - 0.1) return [scarfT, Y > 0 ? (Y > top + 0.42 ? 1 : 3) : 2];
      if (Y > top || Y < bot) return [scarfT, 0];
      const gx = X - x.gaze * 0.24, gy = Y - 0.04, d = Math.hypot(gx, gy);
      if (Math.hypot(gx + 0.13, gy - 0.16) < 0.09) return [eye0(), 6];
      if (d < 0.17) return [blackT, 1];
      if (d < 0.42) return [irisT, d > 0.36 ? 1 : Math.sin(Math.atan2(gy, gx) * 9) > 0.35 ? 5 : 4 - (gy > 0.12 ? 1 : 0)];
      return [eye0(), Y > top - 0.13 ? 2 : Math.abs(X) > 0.72 ? 3 : 4];
    } });
    const eye0 = (): number => eye, scarfT = b.stuff({ ramp: SCARF }), irisT = b.stuff({ ramp: IRIS }), blackT = black;
    const RR = (r: number, o: number): V3[] => Array.from({ length: 20 }, (_, j) => { const a = (j / 20) * Math.PI * 2; return at3(c, u, Math.cos(a) * r, v, Math.sin(a) * r, n, o); });
    b.loft('lensrim', brass, [RR(R - 1.2, 0.9), RR(R + 0.6, 1.1), RR(R + 0.6, -1.1), RR(R - 1.2, -0.9)], { dk: (i, j) => (i === 0 ? 0.04 : 0) + (j % 5 === 0 ? 0.06 : 0) });
    b.loft('lens', eye, [RR(0.01, 0.35), RR(R * 0.5, 0.35), RR(R - 0.9, 0.35)].map((r) => r), {});
    // (its places told by how far out and which way round: loft's own u and v are just that)
    b.loft('lensback', pane, [RR(R - 0.9, -0.35), RR(R * 0.4, -0.35), RR(0.01, -0.35)], { dk: (_i, j) => (j === 6 || j === 7 ? 0.4 : j > 14 ? 0.1 : -0.02) });
    b.loft('haft', brass, along([{ p: at3(hand, v, -4.5), x: 1.6, y: 1.6 }, { p: at3(hand, v, 3), x: 1.0, y: 1.0 }, { p: at3(hand, v, LENS.handle), x: 1.5, y: 1.5 }], n, 5), { cap: [true, true] });
    if (x.flare > 0.02) b.glows.push({ a: at3(c, n, 4), b: at3(c, n, 5), r: 12 + 22 * x.flare, k: 0.3 + 1.0 * x.flare });
  }

  // --- THE WATCH OF HIS ENTRANCE ------------------------------------------------------------------------------------------------------------------------------
  if (x.watch !== null) {
    const n = norm(sub(hc, s.handR)), v = sq([0, 0, 1], n), u = cross(v, n), c = at3(s.handR, v, 7, n, 1.5), R = 6.4;
    const RR = (r: number, o: number): V3[] => ring(at3(c, n, o), mul(u, r), mul(v, r), 14);
    b.loft('watch', brass, [RR(R - 1, 1.1), RR(R + 0.5, 0.9), RR(R + 0.5, -1.2), RR(1, -1.8)], { cap: [false, true] });
    const face = b.stuff({ ramp: BONE, gain: 0.8, lift: 0.3, paint: (r, a) => (r > 0.72 && r < 0.92 && (a * 12) % 1 < 0.28 ? [black, 0] : r < 0.78 && (Math.abs(a - 0.2) < 0.06 / Math.max(0.12, r) * 0.6 || (r < 0.5 && Math.abs(a - 0.58) < 0.05)) ? [black, 0] : 0) });
    b.loft('dial', face, [RR(0.01, 0.7), RR(R - 0.9, 0.7)]);
    const g = x.watch * 125 * D, hg = at3(c, v, R + 0.6), w = at3(mul(v, -Math.cos(g)), n, Math.sin(g)), lc = at3(hg, w, R);
    const ln = norm(cross(u, w));
    b.loft('lid', brass, [ring(at3(lc, ln, -0.6), mul(u, R), mul(w, R), 14), ring(at3(lc, ln, 0.6), mul(u, R), mul(w, R), 14)], { cap: [true, true] });
    const to = at3(s.ribs, cf, 8), pts = Array.from({ length: 10 }, (_, i) => add(lerp3(at3(c, u, R), to, i / 9), [0, 0, -10 * Math.sin((i / 9) * Math.PI)]));
    b.loft('chain', brass, along(pts.map((p, i) => ({ p, x: i % 2 ? 0.6 : 0.95, y: i % 2 ? 0.95 : 0.6 })), n, 4), { cap: [true, true] });
  }
  return { b, head: { eyeL: eyes[0], eyeR: eyes[1], tip: M(29, 0, -9) } };
}

/** HIM, one moment, from one side. `flat`: only his outline, in one colour. */
export function paintPa(fr: PaFrame, view: PaintView, turnedTo?: (st: ReturnType<typeof stage>) => ReturnType<typeof stage>): { px: Px; ax: number; ay: number; at: (p: V3) => [number, number]; b: Solid7; names: readonly string[]; piece: Int32Array; stuff: Int32Array } {
  const { w: W, h: H, ax, ay } = PA_CANVAS;
  let st = stage(view, ax, ay, PA_CANVAS);
  if (turnedTo) st = turnedTo(st);
  const { b } = solidOf(fr);
  const dr = paint7(b, st, [], W, H, null);
  edge(dr.px, ENEMY_RIM);
  return { px: dr.px, ax, ay, at: (p) => st.at(p) as [number, number], b, names: dr.names, piece: dr.piece, stuff: dr.stuff };
}
