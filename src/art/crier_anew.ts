// THE CRIER PAINTED ANEW: floor 11's boss, the same man, as a solid of flat pieces under one light (art/anew_solid.ts). How he MOVES is
// art/crier_anew_moves.ts; the bake, tools/crier_anew_bake.ts; what he sends out, godot/scripts/act2/crier_anew_marks.gd. In the game behind
// CRIER_ANEW (godot/scripts/crier_anew.gd), off.
// WHO HE IS stays (art/crier.ts): the town's crier, whose voice the Hush took first; his great brass speaking-trumpet shouts silence now. A
// dignified man in a terrible state: no comic, no clown.
// WHAT IS NEW: A CHEST LIKE A BARREL ORGAN. He is all lungs: `air` fills him (1: his buttons part, his coat stands off him, his hat lifts) and empties
// him (-1: half his width). His trumpet is as long as he is tall, of beaten brass: every hammer mark is a facet of its own, dark or blazing and little
// between; its throat a furnace far down a well, the fire licking up one side of it. His mouth stands open on a shout that makes no sound, and a thread
// of grey silence comes out of it.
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

/** His body: a man's head and a man's legs on the trunk of an ox. (Its ribs and waist are as wide as his coat, so that an arm keeps clear of it.) */
export const CN_BODY: Build = buildOf(103, 1.1, { shoulders: 1.62, chest: 2.1, depth: 1.05, waist: 2.3, hips: 1.4, legs: 0.96, arms: 1.06, trunk: 1.06, limbs: 1.5, pad: 1.5 });
/** His canvas, and the point on it that stands on the floor. */
export const CN_CANVAS = { w: 640, h: 520, ax: 320, ay: 350 };

// --- WHAT HE IS MADE OF: seven tones each, darkest first ----------------------------------------------------------------------------------
/** Oxblood wool, years in the rain: wine in the light, plum in the shade, never black: he is known by his red coat. */
const WOOL = ramp7('#4a1836', '#661f3a', '#80263c', '#982e3e', '#ac3a42', '#bc4c46', '#d06c54');
/** Cream gone grey. */
const CREAM = ramp7('#221c38', '#423a54', '#6c6070', '#988a88', '#c4b49c', '#e6d8b8', '#fdf6dc');
/** His waistcoat: old gold cloth, brown in the shade. */
const VEST = ramp7('#180e26', '#2e1a30', '#4c2e36', '#70483a', '#966840', '#ba8c50', '#dcb870');
const FELT = ramp7('#0a0720', '#14102e', '#211c40', '#33305a', '#4c4c78', '#7476a0', '#a8aed0');
const BOOT = ramp7('#0a0820', '#161230', '#26203e', '#3a3252', '#5a4e6c', '#8c7c90', '#ccc0c4');
const BREECH = ramp7('#100c26', '#1e1836', '#302848', '#463c5c', '#625676', '#887c96', '#b8aec0');
/** BEATEN BRASS: violet and rust in the dark, green at the turn, then all at once white gold. */
export const BRASS = ramp7('#1c0c2c', '#3c1c34', '#6a3c30', '#a06a28', '#dc9e34', '#ffd868', '#fffbd8');
const SKIN = ramp7('#2c1030', '#521c3a', '#863040', '#b8504a', '#dc7c5c', '#f4ac80', '#ffdcb4');
const HAIR = ramp7('#1a1630', '#30263e', '#4c3e4e', '#70605e', '#988476', '#c0ac96', '#e6d8c2');
const GLOVE = ramp7('#1e1832', '#3c3450', '#62586c', '#90848a', '#bcaea4', '#e0d4bc', '#fbf6e2');
const WOOD = ramp7('#180c1e', '#2e1826', '#4c2a30', '#70443c', '#986850', '#c89a74', '#f2d8ac');
const BLACK = ramp7('#060312', '#060312', '#080414', '#0a0616', '#0a0616', '#0a0616', '#0a0616');
/** The Hush: silence that can be seen. */
export const HUSH7 = ramp7('#1e1a34', '#383250', '#5a5474', '#807a98', '#a8a4bc', '#ceccda', '#efeef4');
/** The furnace in its throat: the enemy's pink burning to gold. */
export const FIRE7 = ramp7('#4c0c46', '#7a1058', '#c0206a', '#ff4f8a', '#ffb070', '#fff0a0', '#fffbea');
/** What that light makes of a plane it lies on. */
const WARM = ramp7('#3c0c40', '#7a1652', '#bc2c60', '#f0586c', '#ff9470', '#ffcc90', '#fff2cc');

/** What a pose says that the bones do not. */
export interface Extra {
  /** THE TRUMPET: its mouthpiece's end and the way it runs to its bell; which hands are on it; its fire (0 an ember, 1 blazing); its dents beaten out (0 to 1). */
  mp: V3;
  way: V3;
  onR: boolean;
  onL: boolean;
  gripR: number;
  gripL: number;
  burn: number;
  out: number;
  /** How full of air he is: -1 (all of it gone) to 1 (more than he holds). How far his jaw is down. How dark his face is with it. */
  air: number;
  jaw: number;
  red: number;
  /** The thread of silence from his mouth: how much of it (0 to 1), and how far along its way (rounds). */
  smoke: number;
  drift: number;
  /** THE HANDBELL: the top of its handle and the way it hangs or is held; its clapper to one side (-1 to 1). */
  bell: { top: V3; way: V3; clap: number } | null;
  /** THE DECREE: the city's banner on its brass rod, rolled, in his left hand; how much of its end hangs loose. */
  roll: number;
  rod: V3;
  /** The fire in his own mouth: 0 out, 1 blazing. */
  hot: number;
  /** The hat: how far it is lifted off his brow (0 to 1); or where it is, off him. */
  lift: number;
  hat: { c: V3; up: V3; fwd: V3 } | null;
}
/** His cloth this moment (moves.ts): the coat's rings below the hips and how each is turned and flares; which way its folds are dragged. */
export interface Hang { c: V3[]; turn: number[]; flare: number[] }
export interface CnFrame { s: Skeleton; x: Extra; head: { c: V3; r: Rot }; hang: Hang; t: number }

/** The trumpet, from its mouthpiece to the rim of its bell; the bell's radius. */
export const TRUMPET = { long: 97, bell: 17.5 } as const;
export const HANDBELL = { handle: 9.5, high: 15, mouth: 9 } as const;
export const rimOf = (x: Pick<Extra, 'mp' | 'way'>): V3 => add(x.mp, mul(x.way, TRUMPET.long));
/** Its radius `k` of the way: a long slow cone, then the flare. */
export const boreAt = (k: number): number => 1.5 + 4.2 * k + (k > 0.62 ? ((k - 0.62) / 0.38) ** 2.6 * (TRUMPET.bell - 5.7) : 0);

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
/** Where his lips are: the middle of his open mouth. */
export const mouthAt = (h: { c: V3; r: Rot }): V3 => at3(h.c, h.r[0], 7.4, h.r[2], -4.4);

/** Gloved fingers closed round a shaft: at `g` along `ax`, the hand come to it from `from`. */
function grip(b: Solid7, name: string, m: number, g: V3, ax: V3, from: V3, r: number, big: number): void {
  const o = sq(from, ax), t = cross(ax, o);
  const P = (deg: number, k: number, h: number): V3 => at3(g, o, Math.cos(deg * D) * k, t, Math.sin(deg * D) * k, ax, h);
  const pal = (deg: number, wd: number): V3[] => [P(deg, r + 0.1, -wd), P(deg, r + 0.1, wd), P(deg, r + 2.1 * big, wd * 0.9), P(deg, r + 2.1 * big, -wd * 0.9)];
  b.loft(`${name}palm`, m, [pal(-56, 1.8 * big), pal(0, 2.7 * big), pal(56, 2.7 * big)], { cap: [true, true] });
  for (let i = 0; i < 4; i++) {
    const h = (i - 1.5) * 1.45 * big, LAST = [208, 226, 220, 200][i];
    const pts = [46, 100, 152, LAST].map((deg, j) => P(deg, r + [1.9, 1.7, 1.3, 1.0][j] * big ** 0.5, h - j * 0.4));
    b.loft(`${name}f${i}`, m, along(pts.map((p, j) => ({ p, x: (1.0 - j * 0.1) * big ** 0.5, y: (1.0 - j * 0.1) * big ** 0.5 })), ax, 4, 45), { cap: [true, true] });
  }
  const th = [P(-46, r + 1.9 * big, 1.6 * big), P(-104, r + 1.6, 2.9 * big), P(-160, r + 1.1, 3.3 * big)];
  b.loft(`${name}th`, m, along(th.map((p, j) => ({ p, x: 1.3 - j * 0.25, y: 1.3 - j * 0.25 })), ax, 4, 45), { cap: [true, true] });
}
/** An open gloved hand: from the wrist `w` along `d`, its back toward `n`; half curled by `curl`. */
function openHand(b: Solid7, name: string, m: number, w: V3, d: V3, n: V3, side: number, curl: number, big = 1.3): void {
  const a = norm(cross(n, d));
  const pal = (h: number, wd: number, th: number): V3[] => [[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([u, v]) => at3(w, d, h * big, a, u * wd * big, n, v * th * big));
  b.loft(`${name}palm`, m, [pal(-0.6, 1.5, 1.1), pal(2.4, 2.4, 1.2), pal(4.6, 2.5, 0.9)], { cap: [true, true] });
  const finger = (nm: string, base: V3, dir: V3, L: number, bend: number): void => {
    const ax = norm(cross(n, dir));
    let p = base, v = dir;
    const pts: V3[] = [p];
    for (const f of [0.44, 0.33, 0.23]) { v = turn(v, ax, bend); p = at3(p, v, L * f); pts.push(p); }
    b.loft(nm, m, along(pts.map((q, i) => ({ p: q, x: (1.0 - i * 0.14) * big, y: (1.0 - i * 0.14) * big })), n, 4, 45), { cap: [true, true] });
  };
  for (let i = 0; i < 4; i++) { const k = (i - 1.5) / 1.5; finger(`${name}f${i}`, at3(w, d, 4.6 * big, a, k * 1.9 * big), norm(at3(d, a, k * 0.36 * (1 - curl))), [5.2, 6.2, 5.8, 4.8][i] * big, mixn(8, 62, curl)); }
  finger(`${name}th`, at3(w, d, 1.6 * big, a, side * 2.0 * big), norm(at3(mul(d, 0.6), a, side * 0.9, n, -0.3)), 5 * big, mixn(4, 34, curl));
}

/** THE TRICORN: a round crown, the brim cocked up in three broad flaps, braid along its edge. `c`: where it sits on his skull. */
function tricorn(b: Solid7, m: { felt: number; braid: number; plume: number }, c: V3, f: V3, l: V3, u: V3, blown: number): void {
  const N = 24;
  const at = (a: number): number => ((a + 0.5) / N) * Math.PI * 2;
  // (three corners: before him, and back to either side; between them the flaps stand up)
  const corner = (a: number): number => Math.max(0, Math.cos(3 * a)) ** 1.5;
  const O = (r: (a: number) => number, z: (a: number) => number, back = -1.2): V3[] => Array.from({ length: N }, (_, j) => { const a = at(j); return at3(c, f, Math.cos(a) * r(a) + back, l, Math.sin(a) * r(a), u, z(a)); });
  b.loft('hatcrown', m.felt, [O(() => 7.2, () => 0.2), O(() => 7.0, () => 4.6), O(() => 5.6, () => 7.2), O(() => 2.4, () => 8.2)], { cap: [false, true], dk: (_i, j) => (hash(j >> 2, 5, 4) - 0.5) * 0.08 });
  const brim0 = O(() => 7.0, () => 0.2), brim1 = O((a) => 9.0 + 6.5 * corner(a), (a) => 0.6 + 2.0 * (1 - corner(a))), brim2 = O((a) => 8.8 + 9.2 * corner(a), (a) => 1.4 + 6.8 * (1 - corner(a)));
  b.loft('brim', m.felt, [brim0, brim1, brim2], { back: m.felt, dk: (i, j) => (i ? 0.03 : -0.06) + (hash(j >> 1, 3, 2) - 0.5) * 0.06 });
  const brim3 = O((a) => 9.4 + 9.8 * corner(a), (a) => 2.0 + 7.6 * (1 - corner(a)));
  b.loft('braid', m.braid, [brim2, brim3], { back: m.braid, dk: (_i, j) => (hash(j, 8, 3) > 0.8 ? -0.3 : 0) });
  // THE PLUME, torn: its shaft broken over half way, what is left of its vanes hanging
  const root = at3(c, f, -4, l, 7.4, u, 5);
  const wy = norm(at3(mul(f, -0.7 - 0.6 * blown), l, 0.35, u, 0.9 - 0.8 * blown));
  const mid = at3(root, wy, 11), brk = norm(at3(mul(f, -0.95), l, 0.25, u, -0.55 + 0.4 * blown)), end = at3(mid, brk, 13);
  const S: V3[] = [root, at3(root, wy, 6, u, 0.6), mid, at3(mid, brk, 6, u, 0.8), end];
  b.loft('shaft', m.plume, along(S.map((p, i) => ({ p, x: 0.7 - i * 0.08, y: 0.7 - i * 0.08 })), l, 4), { cap: [true, true] });
  for (const sd of [1, -1]) for (let i = 0; i < 9; i++) {
    if ((sd > 0 && (i === 3 || i === 6)) || (sd < 0 && (i === 1 || i === 5))) continue;
    const k = i / 8, p = k < 0.5 ? lerp3(S[0], S[2], k * 2) : lerp3(S[2], S[4], k * 2 - 1), w = k < 0.5 ? wy : brk, o = norm(at3(mul(sq(l, w), sd), u, k > 0.5 ? -0.55 : 0.1)), L = 5.4 * Math.sin((0.2 + 0.75 * k) * Math.PI) * (0.7 + 0.6 * hash(i, sd + 3, 6));
    b.quad(`vane${sd}${i}`, m.plume, at3(p, w, -1.6), at3(p, w, 1.5), at3(p, w, 3.0, o, L), at3(p, w, 0.6, o, L * 0.92), (hash(i, sd + 2, 7) - 0.5) * 0.22);
  }
}

/** THE HANDBELL: a turned handle, a brass bell with a lip; its clapper. */
function handbell(b: Solid7, m: { brass: number; wood: number; iron: number; dark: number }, q: { top: V3; way: V3; clap: number }): void {
  const w = q.way, r = sq([0, 0, 1], w), s = cross(w, r), on = (h: number): V3 => at3(q.top, w, h), H = HANDBELL;
  b.loft('bellhandle', m.wood, along([[-1.6, 1.4], [-0.4, 1.9], [1.2, 1.1], [4.4, 1.6], [H.handle, 1.2]].map(([h, x]) => ({ p: on(h), x, y: x })), r, 6), { cap: [true, true] });
  const R = (h: number, x: number): V3[] => ring(on(H.handle + h), mul(r, x), mul(s, x), 12);
  b.loft('bell', m.brass, [R(-0.6, 1.8), R(0.7, 3.8), R(4, 4.7), R(9.6, 5.5), R(H.high - 1.7, 7.2), R(H.high, H.mouth)], { cap: [true, false] });
  b.loft('bellin', m.dark, [R(H.high - 0.1, H.mouth - 0.6), R(4, 3.4)], { cap: [false, true] });
  b.loft('belllip', m.brass, [R(H.high - 0.5, H.mouth), R(H.high + 0.5, H.mouth + 0.3), R(H.high + 0.6, H.mouth - 0.9)], { dk: () => 0.08 });
  const c = at3(on(H.handle + H.high - 0.4), r, q.clap * 3.4);
  b.ball('clapper', m.iron, c, mul(r, 1.7), mul(s, 1.7), mul(w, 1.9), 3, 5);
}

/** HIM as a solid. */
export function solidOf(fr: CnFrame): { b: Solid7 } {
  const { s, x, hang } = fr;
  const b = new Solid7();
  b.fire = WARM;
  // (the wet: the lowest of his coat black with it, its edge uneven, a cold light on it)
  const wool = b.stuff({ ramp: WOOL, gain: 1.45, lift: 0.01, whole: 4 });
  const wet = (u: number, v: number, tone: number): number => { const e = 0.76 + 0.1 * hash(Math.floor(v * 17), 4, 9) - 0.07 * hash(Math.floor(v * 7), 2, 9); return u > e + 0.09 ? (tone >= 5 ? -1 : -tone + (tone >= 4 ? 2 : 0)) : u > e ? -2 : 0; };
  const skirtM = b.stuff({ ramp: WOOL, gain: 1.45, lift: 0.01, whole: 3, paint: wet });
  const lining = b.stuff({ ramp: WOOL, gain: 1.0, lift: -0.24 });
  const cuffM = b.stuff({ ramp: WOOL, gain: 1.4, lift: -0.2, whole: 3 });
  const cream = b.stuff({ ramp: CREAM, gain: 1.4, lift: 0.08, whole: 3, bold: 1.2 });
  const vest = b.stuff({ ramp: VEST, gain: 1.2, lift: 0.0, whole: 14, steps: [1, 1, 2, 3, 3, 4, 4] });
  const lapel = b.stuff({ ramp: CREAM, gain: 1.1, lift: -0.13, whole: 10, steps: [1, 1, 2, 3, 3, 4, 4] });
  const chainM = b.stuff({ ramp: BRASS, gain: 1.2, lift: -0.08, steps: [1, 1, 2, 3, 3, 4, 4], bold: 1.6 });
  const felt = b.stuff({ ramp: FELT, gain: 1.35, lift: -0.08, whole: 4 });
  const braid = b.stuff({ ramp: CREAM, gain: 1.4, lift: 0.0, bold: 1.8 });
  const plume = b.stuff({ ramp: CREAM, gain: 1.3, lift: 0.1, least: 1, bold: 1.7 });
  const boot = b.stuff({ ramp: BOOT, gain: 1.5, lift: -0.08, gloss: 0.9, shine: 1, whole: 3 });
  const breech = b.stuff({ ramp: BREECH, gain: 1.4, lift: -0.02, whole: 3 });
  const skin = b.stuff({ ramp: SKIN, gain: 1.35, lift: 0.22 - 0.12 * x.red, least: 2, whole: 2, bold: 1.1, paint: (_u, _v, t) => (x.red > 0.45 && t > 1 ? -1 : 0), takes: 0.7 });
  const hair = b.stuff({ ramp: HAIR, gain: 1.4, lift: 0.12, least: 1, bold: 1.5, whole: 2, takes: 0.7 });
  const glove = b.stuff({ ramp: GLOVE, gain: 1.4, lift: 0.06, bold: 1.4 });
  const wood = b.stuff({ ramp: WOOD, gain: 1.5, lift: 0.08, bold: 1.5 });
  const iron = b.stuff({ ramp: BOOT, gain: 1.5, lift: 0.05, bold: 1.5 });
  const black = b.stuff({ ramp: BLACK, takes: 0, bold: 1.5 });
  const redrim = b.stuff({ ramp: ramp7('#5a0c34', '#7a1038', '#9c1a3c', '#b82440', '#c83044', '#d84448', '#e85c50'), takes: 0, bold: 1.5 });
  const gold = b.stuff({ ramp: BRASS, gain: 1.9, lift: 0.07, gloss: 0.86, shine: 1, bold: 1.7 });
  // BEATEN BRASS: each hammer mark a facet: it turns its own way, and so is dark, or blazes; a lit one has a dark edge under it
  const beat = (nu: number, nv: number, seed: number) => (u: number, v: number, tone: number): number => {
    const row = Math.floor(u * nu), q = (v * nv + (row % 2) * 0.5) % nv, h = hash(row, Math.floor(q), seed), e = (u * nu) % 1;
    const d = h > 0.8 ? 2 : h > 0.52 ? 1 : h > 0.24 ? 0 : -2;
    return clamp(tone + d - (e > 0.8 && h > 0.52 ? 2 : 0), tone >= 3 ? 1 : 0, 6) - tone;
  };
  const brass = b.stuff({ ramp: BRASS, gain: 2.0, lift: 0.05, gloss: 0.9, shine: 1, bold: 1.3, paint: beat(22, 7, 31), takes: 0.8 });
  const bellM = b.stuff({ ramp: BRASS, gain: 2.0, lift: 0.05, gloss: 0.9, shine: 1, bold: 1.1, paint: beat(4, 11, 33), takes: 0.8 });
  const smallB = b.stuff({ ramp: BRASS, gain: 2.0, lift: 0.08, gloss: 0.88, shine: 1, bold: 1.3 });
  const hushM = b.stuff({ ramp: HUSH7, takes: 0, glows: true, bold: 1.9, paint: (u, _v, tn) => Math.round(u) - tn });
  const fire = b.stuff({ ramp: FIRE7, takes: 0, glows: true, bold: 1.3, paint: (u, _v, tn) => Math.round(u) - tn });
  const [cf, cl, cu] = s.chest, [hf, hl, hu] = s.hips;
  const full = Math.max(0, x.air), empty = Math.max(0, -x.air);

  // --- THE LEGS: a man's, thick in the calf; boots to the knee with their tops turned down, small in the foot --------------------------------------
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L', hip = left ? s.hipL : s.hipR, knee = left ? s.kneeL : s.kneeR, ank = left ? s.ankleL : s.ankleR, heel = left ? s.heelL : s.heelR, toe = left ? s.toeL : s.toeR;
    const th = norm(sub(knee, hip)), sh = norm(sub(ank, knee)), fw = norm(sub(toe, heel)), kf = norm(add(sq(fw, th), sq(fw, sh)));
    b.loft(`thigh${S}`, breech, along([{ p: hip, x: 9.6, y: 9.2 }, { p: lerp3(hip, knee, 0.55), x: 8.0, y: 7.4 }, { p: at3(knee, th, 0.5), x: 5.8, y: 5.6 }], kf, 7, 25), { cap: [true, true] });
    b.loft(`knee${S}`, breech, along([{ p: at3(knee, th, -3.2), x: 5.4, y: 5.4 }, { p: at3(knee, kf, 0.8), x: 6.2, y: 5.8 }, { p: at3(knee, sh, 3.4), x: 5.0, y: 5.0 }], kf, 7), { cap: [true, true] });
    b.loft(`boottop${S}`, boot, along([{ p: lerp3(knee, ank, 0.12), x: 6.9, y: 6.6 }, { p: lerp3(knee, ank, 0.32), x: 7.4, y: 7.0, o: -0.6 }, { p: lerp3(knee, ank, 0.33), x: 5.6, y: 5.4, o: -0.6 }], kf, 8, 20), { cap: [true, true], dk: () => 0.09 });
    b.loft(`boot${S}`, boot, along([{ p: lerp3(knee, ank, 0.28), x: 6.0, y: 5.8, o: -0.8 }, { p: lerp3(knee, ank, 0.46), x: 6.2, y: 5.8, o: -1.2 }, { p: lerp3(knee, ank, 0.8), x: 4.2, y: 4.0, o: -0.2 }, { p: at3(ank, sh, 1.4), x: 4.1, y: 3.7 }], kf, 7, 25), { cap: [true, true] });
    const up = sq(mul(sh, -1), fw), sd = cross(up, fw);
    const R = (p: V3, w: number, h: number): V3[] => [at3(p, sd, -w, up, -0.4), at3(p, sd, -w * 0.8, up, h), at3(p, sd, w * 0.8, up, h), at3(p, sd, w, up, -0.4)];
    b.loft(`foot${S}`, boot, [R(at3(heel, fw, -0.8), 2.4, 4.2), R(at3(heel, fw, 4.2), 3.0, 5.2), R(lerp3(heel, toe, 0.66), 3.3, 3.4), R(at3(toe, fw, 1.0), 2.6, 2.0), R(at3(toe, fw, 3.4), 1.0, 0.8)], { cap: [true, true] });
    b.block(`buckle${S}`, gold, at3(lerp3(heel, toe, 0.6), up, 4.4), mul(fw, 0.9), mul(sd, 1.9), mul(up, 0.7), 0.05);
  }

  // --- HIS TRUNK: a barrel organ. Rings up his spine, each with its own front, side and back ------------------------------------------------------------
  type Row = { c: V3; f: V3; l: V3; F: number; W: number; K: number };
  const rows: Row[] = [];
  {
    const f1 = norm(add(cf, hf)), l1 = norm(add(cl, hl));
    // (at each height how much of the breath lies there)
    const put = (c: V3, f: V3, l: V3, F: number, W: number, K: number, a: number): void => { rows.push({ c, f, l, F: F * (1 + 0.36 * full * a - 0.4 * empty * a), W: W * (1 + 0.2 * full * a - 0.36 * empty * a), K: K * (1 + 0.16 * full * a - 0.2 * empty * a) }); };
    const rise = (p: V3, a: number): V3 => at3(p, cu, 4.0 * full * a - 3.0 * empty * a);
    put(at3(s.pelvis, hu, -4), hf, hl, 14.5, 15.5, 12.5, 0.1);
    put(at3(s.pelvis, hu, 3), hf, hl, 19.5, 18.6, 13.5, 0.3);
    put(rise(lerp3(s.waist, s.ribs, 0.15), 0.3), f1, l1, 22.6, 20.4, 14.6, 0.7);
    put(rise(s.ribs, 0.7), cf, cl, 25.6, 22.6, 15.6, 1);
    put(rise(lerp3(s.ribs, s.neck, 0.36), 1), cf, cl, 25.4, 23.6, 16.4, 1.1);
    put(rise(lerp3(s.ribs, s.neck, 0.66), 1), cf, cl, 19.4, 22.0, 14.8, 0.9);
    put(rise(lerp3(s.ribs, s.neck, 0.9), 0.8), cf, cl, 9.6, 15.4, 11.4, 0.4);
    put(at3(s.neck, cu, 1.6), cf, cl, 6.0, 6.8, 6.6, 0);
  }
  const skinAt = (i: number, deg: number, o = 0): V3 => {
    const j = clamp(i, 0, rows.length - 1.0001), n = Math.floor(j), k = j - n, A = rows[n], C = rows[n + 1];
    const e = (r: Row): V3 => { const c = Math.cos(deg * D), q = Math.sin(deg * D), X = c > 0 ? r.F : r.K, P = 2.35, m = ((Math.abs(c) / X) ** P + (Math.abs(q) / r.W) ** P) ** (-1 / P) + o; return at3(r.c, r.f, c * m, r.l, q * m); };
    return lerp3(e(A), e(C), k);
  };
  {
    const N = 10;
    // the waistcoat: under the coat, whole; strained: a dark gap between each two buttons, and the cloth pulled to each
    b.loft('vest', vest, rows.map((_, i) => Array.from({ length: N }, (_q, j) => skinAt(i, (j / N) * 360 + 18))), { cap: [true, true], dk: (i) => (i > 5 ? -0.1 : 0) });
    // THE COAT over it: open before, wider as he fills
    const gap = [30, 27, 25, 27, 27, 22, 15, 12].map((g, i) => g * (1 + (i > 1 && i < 6 ? 0.45 * full : 0)));
    const M = 17;
    const deg = (i: number, j: number): number => gap[i] + (j / (M - 1)) * (360 - 2 * gap[i]);
    b.loft('coat', wool, rows.map((_, i) => Array.from({ length: M }, (_q, j) => skinAt(i, deg(i, j), i < 7 ? 2.4 + (j % 4 === 2 ? -0.7 : 0.2) + 1.6 * full * Math.sin((i / 7) * Math.PI) : 0.8))), { open: true, back: lining, dk: (i, j) => (j % 4 === 1 ? -0.07 : j % 4 === 2 ? 0.05 : 0) - (i === 0 ? 0.06 : 0) });
    // its lapels: broad, cream gone grey, turned back from the throat to his belly
    for (const S of [1, -1]) {
      const L = [7, 6.3, 5.4, 4.4, 3.2, 2.0, 1.2].map((i, n) => {
        const g = mixn(gap[Math.floor(i)], gap[Math.min(7, Math.ceil(i))], i % 1), w = [14, 21, 25, 22, 17, 11, 5][n];
        return [skinAt(i, S * (g - 1.5), 3.6 + 1.6 * full * Math.sin((i / 7) * Math.PI)), skinAt(i - (n > 0 && n < 5 ? 0.17 : 0), S * (g + w / 2), 6.0 + 1.6 * full * Math.sin((i / 7) * Math.PI)), skinAt(i - (n > 0 && n < 5 ? 0.35 : 0), S * (g + w), 5.3 + 1.6 * full * Math.sin((i / 7) * Math.PI))];
      });
      b.loft(`lapel${S}`, lapel, S > 0 ? L : L.map((r) => [...r].reverse()), { open: true, dk: (i) => (i === 1 ? 0.05 : i > 3 ? -0.04 : 0) });
    }
    // his waistcoat's buttons, strained; as he fills, the cloth between them opens
    for (let i = 0; i < 6; i++) {
      const h = 5.2 - i * 0.82, p = skinAt(h, 0, 0.9), n = norm(sub(p, lerp3(rows[Math.floor(h)].c, rows[Math.ceil(h)].c, h % 1))), v = sq(cu, n), w = cross(v, n);
      b.ball(`vb${i}`, gold, p, mul(w, 1.55), mul(v, 1.55), mul(n, 1.0), 3, 6);
      const open = 2.6 * Math.max(0, full - 0.45), q = skinAt(h - 0.41, 0, 0.5), a = skinAt(h - 0.12, 0, 0.5), c = skinAt(h - 0.7, 0, 0.5);
      if (i < 5 && open > 0.2) { b.tri(`strain${i}`, black, a, at3(q, w, open), c); b.tri(`strain${i}`, black, a, c, at3(q, w, -open)); }
    }
    // (behind, two brass buttons where the pleats begin)
    for (const S of [1, -1]) { const p = skinAt(1.0, 180 + S * 24, 2.8), n = norm(sub(p, rows[1].c)); b.ball(`bb${S}`, gold, p, mul(sq(hu, n), 1.6), mul(cross(n, sq(hu, n)), 1.6), mul(n, 0.9), 3, 6); }
    // THE CHAIN OF OFFICE: heavy brass links from shoulder to shoulder, the city's seal hung from it on his breast
    const n = 17;
    for (let i = 0; i <= n; i++) {
      const k = i / n, a = mixn(74, -74, k), h = 6.25 - 2.15 * Math.sin(k * Math.PI) ** 0.75, p = skinAt(h, a, 5.4 + 1.7 * full), nn = norm(sub(p, rows[4].c)), nx = skinAt(6.25 - 2.15 * Math.sin(clamp(k + 0.03) * Math.PI) ** 0.75, a - 4, 5.4 + 1.7 * full), t = sq(norm(sub(nx, p), cl), nn);
      if (Math.abs(k - 0.5) > 0.04) b.block(`link${i % 2}`, chainM, p, mul(t, 1.75), mul(cross(t, nn), i % 2 ? 0.7 : 1.35), mul(nn, 0.7), i % 2 ? -0.08 : 0.06);
    }
    { const p = skinAt(3.85, 0, 4.0 + 1.2 * full), nn = norm(sub(p, rows[4].c)), v = sq(cu, nn), w = cross(v, nn); const R = (r: number, o: number): V3[] => ring(at3(p, nn, o), mul(w, r), mul(v, r), 10); b.loft('seal', chainM, [R(3.6, -0.5), R(4.3, 0.2), R(3.4, 0.9), R(3.0, 0.4)], { cap: [true, true], dk: (i) => (i === 1 ? 0.06 : 0) }); }
    // his stock: linen, once white, pulled open at his throat
    b.loft('stock', lapel, [-1.6, 0.8, 3.0].map((h, i) => ring(at3(s.neck, cu, h, cf, 0.5), mul(cf, 6.4 - i * 0.5), mul(cl, 6.8 - i * 0.5), 9)), { dk: (_i, j) => (hash(j, 2, 5) - 0.5) * 0.24 });
    // the coat's collar, high, standing round the back of his neck
    const K = 11, A = (j: number): number => (52 + (j / (K - 1)) * 256) * D;
    const col = (h: number, r: number): V3[] => Array.from({ length: K }, (_, j) => at3(at3(s.neck, cf, Math.cos(A(j)) * (7.0 + r) - 0.8, cl, Math.sin(A(j)) * (8.2 + r)), cu, h * (0.62 + 0.38 * Math.sin((j / (K - 1)) * Math.PI))));
    b.loft('collar', wool, [col(-1.5, 1.8), col(4.5, 1.2), col(8.0, 2.2)].map((q) => q.reverse()), { open: true, back: cream, dk: (_i, j) => (j % 2 ? -0.05 : 0.05) });
  }

  // --- THE COAT'S SKIRTS: full, to his calf, open before; wet black at the hem ------------------------------------------------------------------------------
  {
    const legAt = (S: 'L' | 'R', z: number): V3 => {
      const [h, k, a] = S === 'L' ? [s.hipL, s.kneeL, s.ankleL] : [s.hipR, s.kneeR, s.ankleR];
      const on = (p: V3, q: V3): V3 => lerp3(p, q, clamp((p[2] - z) / Math.max(0.5, p[2] - q[2])));
      return z > k[2] ? on(h, k) : on(k, a);
    };
    const M = 21, OPEN = 32;
    const degs = Array.from({ length: M }, (_, j) => OPEN + (j / (M - 1)) * (360 - 2 * OPEN));
    const long = degs.map((d, j) => mixn(0.9, 1, (1 - Math.cos(d * D)) / 2) * (0.96 + 0.05 * hash(j, 6, 2)));
    const n = hang.c.length, top = at3(s.pelvis, hu, 2.4), out: V3[][] = [];
    const ringAt = (k: number, j: number): V3 => {
      const i = Math.min(n - 1, Math.floor(k)), u = k - i;
      const c0 = i ? hang.c[i - 1] : top, c1 = hang.c[i], c = lerp3(c0, c1, u);
      // (streaming out behind him it lies along the wind, and its rings stay nearer level than the line it hangs by: else it stands up like two boards)
      const up = norm(lerp3(norm(sub(c0, c1), [0, 0, 1]), [0, 0, 1], 0.5 * Math.max(0, hu[2])), [0, 0, 1]);
      const tn = mixn(i ? hang.turn[i - 1] : hang.turn[0], hang.turn[i], u) * D;
      const fx = sq([Math.cos(tn), Math.sin(tn), 0], up), fy = cross(up, fx);
      const r = mixn(i ? hang.flare[i - 1] : 16.6, hang.flare[i], u) * (1 + (j % 4 === 0 ? 0.09 : j % 4 === 2 ? -0.13 : -0.02) * Math.min(1, k * 0.6));
      const a = degs[j] * D, d = add(mul(fx, Math.cos(a) * (Math.cos(a) > 0 ? 1.06 : 0.92)), mul(fy, Math.sin(a) * 1.08));
      let R = r;
      for (const S of ['L', 'R'] as const) { const q = sub(legAt(S, c[2]), c), need = dot(q, norm(d)) + 10; if (need > R && k > 0.04) R = Math.min(need, r + 34); }
      const p = add(c, mul(d, R));
      return [p[0], p[1], Math.max(1.2, p[2])];
    };
    for (let i = 0; i <= 7; i++) out.push(degs.map((_, j) => ringAt((i / 7) * n * long[j] * 0.999, j)));
    b.loft('skirt', skirtM, out, { open: true, back: lining, dk: (i, j) => (j % 4 === 0 || j % 4 === 3 ? 0.09 : -0.08) - (i === 0 ? 0.07 : 0) });
    // (its front edges turned back: a cream line down each to the wet)
    for (const [j, j2] of [[0, 1], [M - 1, M - 2]]) b.loft(`turn${j}`, cream, out.slice(0, 6).map((r, i) => { const o = norm([r[j][0] - hang.c[0][0], r[j][1] - hang.c[0][1], 0]), w = 0.5 - i * 0.05; const e = [at3(r[j], o, 0.7), at3(lerp3(r[j], r[j2], w), o, 1.2)]; return j ? e.reverse() : e; }), { open: true });
  }

  // --- HIS HEAD: a man's, small on all that; the mouth wide open is the first thing one sees ---------------------------------------------------------------------
  const [ff, fl, fu] = fr.head.r, hc = fr.head.c, jaw = clamp(x.jaw);
  const H = (px: number, y: number, z: number): V3 => at3(hc, ff, px, fl, y, fu, z);
  {
    const dj = 4.6 * jaw;
    // the neck, thick as an ox's
    b.loft('neck', skin, along([{ p: at3(s.neck, cu, -2), x: 7.0, y: 7.4 }, { p: lerp3(s.neck, H(-1, 0, -5), 0.6), x: 6.2, y: 6.6 }, { p: H(-1.2, 0, -4.5), x: 5.6, y: 6.0 }], cf, 9), { dk: () => -0.1 });
    // (rings from his chin up: how far before the middle, how wide, how far behind)
    const R = (z: number, F: number, W: number, K: number): V3[] => Array.from({ length: 14 }, (_, j) => { const a = ((j + 0.5) / 14) * Math.PI * 2, c = Math.cos(a), q = Math.sin(a); return H(c * (c > 0 ? F : K), q * W, z); });
    b.loft('head', skin, [R(-9.4 - dj, 3.8, 2.8, 0.6), R(-7.4 - dj, 6.0, 5.0, 3.2), R(-3.8 - dj * 0.4, 6.8, 6.6, 5.6), R(0, 7.0, 7.0, 7.4), R(3.6, 7.2, 7.0, 7.8), R(7.4, 5.6, 6.0, 6.8), R(9.4, 2.4, 3.0, 3.4)], { cap: [true, true], dk: (i) => (i === 2 ? -0.03 : 0) });
    // THE MOUTH: a black hole in his face
    const mz = -5.6 - dj * 0.6, mh = 1.0 + 4.0 * jaw, mw = 2.8 + 1.5 * jaw;
    const lip = (k: number, o: number): V3[] => Array.from({ length: 12 }, (_, j) => { const a = (j / 12) * Math.PI * 2, y = Math.cos(a) * mw * k, z = Math.sin(a) * mh * k; return H(7.0 + o - 0.05 * y * y - 0.055 * Math.max(0, -(mz + z) - 5) ** 1.3, y, mz + z); });
    b.loft('lips', redrim, [lip(1.24, 0.1), lip(0.96, 0.7)], { dk: () => -0.25 });
    b.loft('mouth', black, [lip(1.0, 0.75), lip(0.02, 0.8)]);
    // (and far down in it the fire that is in his trumpet: licking up from below, its edge torn; dark over it)
    const heat = x.hot;
    if (heat > 0.03 && jaw > 0.3) {
      const lick = Math.floor(fr.t * 10);
      const tongue = (y: number, wd: number, z0: number, hh: number, o: number, tn: number): void => { const lean = 0.5 * (hash(Math.round(y * 9), lick, 58) - 0.5); b.quad('mouthfire', fire, H(7 + o, y - wd, z0 + hh * 0.2), H(7 + o, y, z0), H(7 + o, y + wd, z0 + hh * 0.25), H(7 + o, y + lean, z0 + hh), 0, -1, [tn, 0, tn, 0]); };
      // (it burns far back: black all round it, below it too, or it would be a tongue)
      const z0 = mz - mh * 0.62;
      for (const [y, k] of [[-0.5, 0.8], [0, 1.25], [0.5, 0.9]] as const) tongue(y * mw, mw * 0.46, z0, mh * (0.75 + 0.6 * heat) * k * (0.85 + 0.3 * hash(Math.round(y * 5), lick, 57)), 1.0, 2.7 + 0.5 * heat);
      // (one heart to it, no row of points: those would be teeth)
      tongue(0.12 * mw * (hash(1, lick, 59) - 0.5), mw * 0.42, z0 + mh * 0.08, mh * (0.6 + 0.55 * heat), 1.3, 4 + heat);
      b.glows.push({ a: H(9.5, 0, mz), b: H(9.5, 0, mz), r: 4 + 2.5 * heat, k: 0.35 + 0.35 * heat });
    }
    // nose
    b.loft('nose', skin, [[H(6.8, -1.1, 3.0), H(7.6, 0, 3.4), H(6.8, 1.1, 3.0)], [H(6.9, -1.8, -0.6), H(10.0, 0, -0.2), H(6.9, 1.8, -0.6)], [H(6.6, -1.6, -1.6), H(8.8, 0, -1.8), H(6.6, 1.6, -1.6)]], { cap: [true, true], dk: (i) => (i ? -0.12 : 0.04) });
    for (const S of [1, -1]) {
      // THE EYES: small, deep under his brow and the hat's shade, red about the rim; burning, not staring
      const e = (y: number, z: number, o: number): V3 => H(6.9 + o - 0.1 * Math.abs(y), S * y, z);
      b.quad(`sock${S}`, black, e(1.3, 1.1, 0.35), e(4.9, 0.9, -0.2), e(5.1, 2.8, -0.2), e(1.3, 3.8, 0.35));
      b.quad(`eyerim${S}`, redrim, e(1.6, 0.7, 0.6), e(4.6, 0.5, 0.1), e(4.4, 1.3, 0.1), e(1.7, 1.5, 0.6), -0.1);
      if (x.hot > 0.03) b.quad(`eye${S}`, fire, e(2.0, 1.25, 0.95), e(3.9, 1.1, 0.6), e(3.8, 2.3, 0.6), e(2.1, 2.7, 0.95), 0, -1, [3.5 + x.hot, 0, 3.5 + x.hot, 0]);
      // the brow: heavy, its inner end up: a man who begs
      b.loft(`brow${S}`, hair, [[H(7.0, S * 0.9, 4.2), H(8.4, S * 0.9, 5.0), H(7.0, S * 0.9, 6.2)], [H(6.6, S * 3.4, 3.8), H(8.0, S * 3.4, 4.5), H(6.6, S * 3.4, 5.4)], [H(4.4, S * 6.4, 1.8), H(5.8, S * 6.8, 2.4), H(4.6, S * 6.2, 3.2)]], { cap: [true, true] });
      // THE MOUSTACHE: great, from under his nose out over the open mouth's corners and down
      const P: [V3, number][] = [[H(8.6, S * 0.3, -1.9), 1.1], [H(8.6, S * 2.6, -1.9), 1.6], [H(7.2, S * 5.2, -2.6), 1.6], [H(5.2, S * 7.8, -3.0), 1.3], [H(3.8, S * 10.4, -1.4), 0.4]];
      b.loft(`moust${S}`, hair, along(P.map(([p, r]) => ({ p, x: r, y: r * 0.9 })), ff, 5, 36), { cap: [true, true], dk: (_i, j) => (j === 2 ? -0.12 : 0.03) });
      // THE WHISKERS: grizzled, broad, from his temples down his jaw, standing out to the side in torn locks
      for (let i = 0; i < 5; i++) {
        const k = i / 4, r0 = H(mixn(-2.5, 1.6, k), S * 6.3, mixn(2.5, -4.8 - dj * 0.35, k)), d = norm(at3(mul(fl, S), fu, -0.55 - 0.35 * k, ff, -0.75 + 0.3 * k)), L = [4.2, 5.8, 7.0, 6.8, 5.2][i];
        const w = norm(cross(d, ff), fu), th = cross(d, w);
        b.loft(`whisk${S}${i}`, hair, [[at3(r0, w, -2.4), at3(r0, th, 1.5), at3(r0, w, 2.4), at3(r0, th, -1.5)], [at3(r0, w, -1.8, d, L * 0.5), at3(r0, th, 1.3, d, L * 0.5), at3(r0, w, 1.8, d, L * 0.5), at3(r0, th, -1.3, d, L * 0.5)], [at3(r0, d, L), at3(r0, d, L, th, 0.2), at3(r0, d, L), at3(r0, d, L)]], { cap: [true, true], dk: () => (i % 2 ? -0.1 : 0.05) });
      }
      b.ball(`ear${S}`, skin, H(-0.8, S * 7.0, 0.2), mul(ff, 1.5), mul(fl, 1.0), mul(fu, 2.4), 3, 5, -0.06);
    }
    // (stubble under his lip, and what hair he has behind, tied with a black ribbon)
    const Q = (z: number, k: number): V3[] => Array.from({ length: 9 }, (_, j) => { const a = (72 + j * 27) * D; return H(Math.cos(a) * 8.4 * k - 0.4, Math.sin(a) * 7.8 * k, z); });
    b.loft('back', hair, [Q(-6.0, 0.76), Q(-2, 1.0), Q(3, 1.03), Q(6.5, 0.96)], { open: true, back: hair, dk: (_i, j) => (j % 2 ? -0.1 : 0.02) });
    const q0 = H(-8.2, 0, -3.6), q1 = at3(at3(q0, ff, -2.4), [0, 0, 1], -5), q2 = at3(q1, ff, -1.0, [0, 0, 1], -8);
    b.loft('queue', hair, along([{ p: q0, x: 1.9, y: 1.9 }, { p: q1, x: 2.2, y: 2.2 }, { p: q2, x: 0.6, y: 0.6 }], fl, 5), { cap: [true, true] });
    b.ball('ribbon', felt, lerp3(q0, q1, 0.35), mul(fl, 3.0), mul(ff, 1.8), mul(fu, 1.5), 3, 6);
  }
  // his hat, set straight and square on his head; the breath lifts it
  const hm = { felt, braid, plume };
  if (x.hat) { const u = norm(x.hat.up), f = sq(x.hat.fwd, u); tricorn(b, hm, x.hat.c, f, cross(u, f), u, 0); }
  else { const back = -7 - 9 * x.lift, u = turn(fu, fl, back), f = turn(ff, fl, back); tricorn(b, hm, at3(hc, fu, 6.0 + 4.0 * x.lift, ff, -0.4 - 1.2 * x.lift), f, fl, u, empty); }

  // --- THE ARMS: great sleeves, the shoulder a round of wool; deep cuffs turned back, black with wet; cream gloves --------------------------------------------------
  const tHold = (g: number): V3 => at3(x.mp, x.way, g);
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L', sh = at3(left ? s.shoulderL : s.shoulderR, cu, 2.4 * full - 1.6 * empty, cl, (left ? 1 : -1) * (1.6 * full - 4.0 * empty)), el = left ? s.elbowL : s.elbowR, hd = left ? s.handL : s.handR;
    const ud = norm(sub(el, sh)), fd = norm(sub(hd, el), cf), wr = at3(hd, fd, -4), rf = sq(cu, ud), r2 = sq(cu, fd);
    b.loft(`arm${S}`, wool, along([{ p: at3(sh, ud, -6.6), x: 3.4, y: 3.4 }, { p: at3(sh, ud, -4), x: 7.4, y: 7.0 }, { p: at3(sh, ud, 1.5), x: 9.0, y: 8.4 }, { p: lerp3(sh, el, 0.6), x: 7.4, y: 7.0 }, { p: at3(el, ud, 1), x: 6.2, y: 6.0 }], rf, 8, 22), { cap: [true, true], dk: (_i, j) => (j % 3 === 0 ? -0.06 : 0.02) });
    b.loft(`elbow${S}`, wool, along([{ p: at3(el, ud, -3.4), x: 5.8, y: 5.8 }, { p: at3(el, norm(sub(ud, fd)), 1.2), x: 6.8, y: 6.4 }, { p: at3(el, fd, 3), x: 5.8, y: 5.8 }], rf, 8, 22), { cap: [true, true] });
    b.loft(`fore${S}`, wool, along([{ p: el, x: 6.0, y: 5.8 }, { p: lerp3(el, wr, 0.5), x: 5.8, y: 5.5 }, { p: wr, x: 4.2, y: 4.0 }], r2, 8, 22), { cap: [true, true] });
    b.loft(`cuff${S}`, cuffM, along([{ p: lerp3(el, wr, 0.95), x: 4.4, y: 4.2 }, { p: lerp3(el, wr, 0.9), x: 7.4, y: 7.0 }, { p: lerp3(el, wr, 0.5), x: 8.4, y: 7.8 }, { p: lerp3(el, wr, 0.46), x: 6.0, y: 5.6 }], r2, 9), { dk: (i) => (i === 1 ? 0.06 : -0.05) });
    for (const k of [0.6, 0.78]) { const p = at3(lerp3(el, wr, k), cross(fd, r2), (left ? -1 : 1) * 8.0); b.ball(`cbt${S}${k}`, gold, p, mul(fd, 1.3), mul(r2, 1.3), mul(cross(fd, r2), 0.9), 3, 5); }
    b.loft(`wrist${S}`, glove, along([{ p: lerp3(el, wr, 0.88), x: 3.4, y: 3.4 }, { p: at3(hd, fd, -1), x: 2.9, y: 3.0 }], r2, 6), { cap: [true, true] });
    const from = sub(el, hd);
    if (left && x.bell && x.bell.clap > -2 && len(sub(x.bell.top, hd)) < 7) grip(b, 'handL', glove, hd, x.bell.way, from, 1.4, 1.5);
    else if (left && x.roll > 0) grip(b, 'handL', glove, hd, rodOf(fr).a, from, 1.5, 1.5);
    else if (left ? x.onL : x.onR) grip(b, `hand${S}`, glove, hd, x.way, from, boreAt((left ? x.gripL : x.gripR) / TRUMPET.long) * 0.9, 1.55);
    else openHand(b, `hand${S}`, glove, at3(hd, fd, -2), fd, sq(at3(mul(cl, left ? 1 : -1), cf, 0.5), fd), left ? 1 : -1, 0.3);
  }

  // --- THE TRUMPET, as long as he is tall ------------------------------------------------------------------------------------------------------------------------------
  {
    const w = x.way, e1 = sq([0, 0, 1], w), e2 = cross(w, e1), L = TRUMPET.long, T = 14;
    // (its dents: at k along it and round it; beaten out as he blows)
    const DENT = [[0.34, 60, 0.34], [0.55, 210, 0.3], [0.8, 330, 0.2], [0.9, 120, 0.2], [0.97, 250, 0.16]] as const;
    const O = (k: number, o = 0, n = T, dent = true): V3[] => Array.from({ length: n }, (_, j) => {
      const g = (j / n) * 360;
      let r = boreAt(k) + o;
      if (dent) for (const [dk, dg, d] of DENT) { const q = Math.max(0, 1 - Math.abs(k - dk) / 0.075) * Math.max(0, 1 - Math.abs(((g - dg + 540) % 360) - 180) / 58); r *= 1 - d * q * (1 - 1.5 * x.out); }
      return at3(tHold(L * k), e1, Math.cos(g * D) * r, e2, Math.sin(g * D) * r);
    });
    b.loft('tube', brass, [0.03, 0.16, 0.3, 0.38, 0.46, 0.55, 0.64, 0.72].map((k) => O(k, 0, 8)), { cap: [true, true] });
    b.loft('flare', bellM, [0.72, 0.8, 0.87, 0.93, 0.97, 1].map((k) => O(k, 0, T + 2)), {});
    b.loft('rim', smallB, [O(0.985, 0.7, T + 2), O(1.0, 1.5, T + 2), O(1.012, 0.2, T + 2), O(1.0, -1.4, T + 2)], { dk: () => 0.07 });
    for (const [k, d] of [[0.17, 0.016], [0.44, 0.02], [0.7, 0.022]] as const) b.loft(`hoop${k}`, smallB, [O(k - d, 0.2, 9, false), O(k - d * 0.7, 1.7, 9, false), O(k + d * 0.7, 1.7, 9, false), O(k + d, 0.2, 9, false)], { dk: () => 0.05 });
    // (its mouthpiece, a deep cup)
    b.loft('cup', smallB, [[4.4, 1.5], [2.6, 2.0], [0.6, 3.6], [-0.6, 3.8], [-0.4, 2.4], [1.6, 1.0]].map(([h, r]) => ring(tHold(h), mul(e1, r), mul(e2, r), 9)), { cap: [false, true] });
    // THE THROAT: down a well: the lip dark; lower down the brass lit from within; the fire at the bottom, licking up the side it likes
    const burn = clamp(x.burn, 0, 1.3), IN = [1.0, 0.975, 0.948, 0.915, 0.87, 0.8];
    const well = b.stuff({ ramp: BRASS, takes: 0, gain: 0.3, lift: 0, bold: 1.05, paint: (u, v) => {
      const sg = Math.floor(v * 18), at = Math.floor(fr.t * 14), side = 0.5 + 0.5 * Math.cos((v - 0.58) * Math.PI * 2);
      const lick = clamp(0.1 + 0.55 * side + 0.7 * hash(sg, at, 51) * hash(sg >> 1, at >> 1, 52) + 0.18 * hash(sg >> 2, 3, 54), 0, 1);
      const reach = burn < 0.03 ? 9 : 1 - (0.42 + 0.44 * Math.min(1, burn)) * (0.45 + 0.55 * lick), d = u - reach;
      if (d > 0) return [fire, clamp(Math.round(2.1 + (d / (1 - reach)) * (2.7 + 1.0 * burn)), 2, 6)];
      // (the brass over the fire: ring under ring of it, hammered; each lit along its lower edge from below, black over it)
      const row = u * 5, h = hash(Math.floor(row), Math.floor(v * 13 + 0.5 * Math.floor(row)), 53), near = burn < 0.03 ? 0 : clamp(1 + d / (0.2 + 0.4 * burn));
      return u < 0.1 ? 1 : row % 1 > 0.55 && near > 0.2 ? (near > 0.6 && h > 0.35 ? 4 : 3) : near > 0.5 && h > 0.7 ? 2 : h > 0.8 ? 1 : 0;
    } });
    const back = b.stuffs[well].paint!;
    // (a paint that gives a bare number gives a change of tone: here it is the tone itself)
    b.stuffs[well].paint = (u, v, tn, p) => { const r = back(u, v, tn, p); return typeof r === 'number' ? r - tn : r; };
    b.loft('well', well, IN.map((k) => ring(tHold(L * k), mul(e1, boreAt(k) - 0.9), mul(e2, boreAt(k) - 0.9), 18)), {});
    { const k = 0.8; b.loft('wellend', burn < 0.03 ? black : fire, [ring(tHold(L * k), mul(e1, boreAt(k) - 0.8), mul(e2, boreAt(k) - 0.8), 8), ring(tHold(L * k), mul(e1, 0.05), mul(e2, 0.05), 8)]); for (const t of b.tris) if (t.g === b.named('wellend')) (t as { uv: unknown }).uv = Array.from({ length: 6 }, (_, i) => (i % 2 ? 0 : burn > 0.6 ? 6 : 5)); }
    if (burn > 0.05) b.glows.push({ a: tHold(L * 0.98), b: tHold(L * 1.02), r: 8 + 16 * burn, k: 0.35 + 0.85 * burn });
  }
  // --- the handbell, the decree -------------------------------------------------------------------------------------------------------------------------------------------
  if (x.bell) handbell(b, { brass: smallB, wood, iron, dark: black }, x.bell);
  if (x.roll > 0) {
    const { a, c } = rodOf(fr), o = sq(cl, a), up = cross(o, a), R = (h: number, r: number, n = 9): V3[] => ring(at3(c, a, h), mul(up, r), mul(o, r), n);
    b.loft('roll', skirtM, [R(-15, 5.2), R(15, 5.2)], { cap: [true, true], dk: (_i, j) => (j % 3 === 0 ? -0.1 : 0.05) });
    for (const t of b.tris) if (t.g === b.named('roll')) (t as { uv: unknown }).uv = [0, 0, 0, 0, 0, 0];
    b.loft('rod', gold, [R(-25, 1.5, 6), R(19, 1.5, 6)], { cap: [true, true] });
    for (const S of [1, -1]) { b.ball(`fin${S}`, gold, at3(c, a, S > 0 ? 20 : -26), mul(a, 2.6), mul(up, 2.6), mul(o, 2.6), 4, 6); b.loft(`hem${S}`, cream, [R(S * 12.5, 5.6), R(S * 15.2, 5.6)], { dk: () => 0.02 }); }
    // (its loose end: the city's cloth, a brass bar sewn in it, hanging by its weight)
    const dn = norm(at3([0, 0, -1], a, -0.25 * a[2])), q0 = at3(c, up, -4.6), LL = 10 + 12 * x.roll;
    const K = Array.from({ length: 5 }, (_, i) => Array.from({ length: 7 }, (_q, j) => at3(at3(q0, a, mixn(-14.5, 14.5, j / 6)), dn, (LL * i * (0.75 + 0.25 * (j / 6))) / 4, o, 1.6 * Math.sin(i * 1.1 + j * 1.4 + fr.t * 9))));
    b.loft('loose', wool, K, { open: true, back: wool, dk: (_i, j) => (j % 2 ? -0.09 : 0.06) });
    b.loft('bar', gold, along([0, 3, 6].map((j) => ({ p: K[4][j], x: 1.3, y: 1.3 })), dn, 5), { cap: [true, true] });
  }

  // --- THE SILENCE from his mouth: a thread of grey, torn, that no wind takes ---------------------------------------------------------------------------------------------
  if (x.smoke > 0.03) {
    const m = mouthAt(fr.head), N = 4;
    // (torn rags of it, one after another, out at the corner of his mouth, round his cheek and away behind his left shoulder: never over his eyes, and
    // never one line, which would be a pipe)
    const P = (k: number): V3 => at3(at3(m, ff, 1 + 6 * Math.sin(k * 2.4) - 26 * k * k, fl, 3 + 24 * k ** 0.85), [0, 0, 1], -3 + 26 * k * k + 2.6 * Math.sin(k * 9 + 1));
    for (let i = 0; i < N; i++) {
      const k = (i + ((x.drift * 2) % 1)) / N, id = ((i - Math.floor(x.drift * 2)) % 6 + 6) % 6;
      if (k > 0.25 + 0.75 * x.smoke) continue;
      const c = P(k), w = norm(sub(P(k + 0.04), c)), v = sq([0, 0, 1], w), big = (1.2 + 3.3 * Math.sin(Math.min(1, k * 1.35 + 0.1) * Math.PI * 0.62)) * (0.75 + 0.5 * hash(id, 3, 61)) * (k > 0.8 ? (1 - k) * 5 : 1), t = 4.8 - 2.8 * k;
      const Q = (a: number, o: number): V3 => at3(c, w, a * big, v, o * big);
      b.quad(`hush${id}`, hushM, Q(-1.1, -0.25), Q(-0.2, 0.5), Q(0.5, 0.42), Q(0.35, -0.3), 0, -1, [t, 0, t, 0]);
      b.quad(`hush${id}`, hushM, Q(0.35, -0.3), Q(0.5, 0.42), Q(1.3, 0.75), Q(0.9, 0.0), 0, -1, [t - 1, 0, t - 1, 0]);
    }
  }
  return { b };
}
/** The rod of the rolled decree: held near its foot, the roll standing up out of his fist; the way it runs, the roll's middle. */
export function rodOf(f: Pick<CnFrame, 's' | 'x'>): { a: V3; c: V3 } {
  return { a: f.x.rod, c: add(f.s.handL, mul(f.x.rod, 20)) };
}

/** HIM, one moment, from one side. */
export function paintCn(fr: CnFrame, view: PaintView, turnedTo?: (st: ReturnType<typeof stage>) => ReturnType<typeof stage>, can = CN_CANVAS): { px: Px; ax: number; ay: number; at: (p: V3) => [number, number]; names: readonly string[]; piece: Int32Array } {
  let st = stage(view, can.ax, can.ay, can);
  if (turnedTo) st = turnedTo(st);
  const { b } = solidOf(fr);
  const dr = paint7(b, st, [], can.w, can.h, null);
  edge(dr.px, ENEMY_RIM);
  return { px: dr.px, ax: can.ax, ay: can.ay, at: (p) => st.at(p) as [number, number], names: dr.names, piece: dr.piece };
}
