// THE TURNKEY, DRAWN A SECOND TIME, FROM THE OUTLINE (stills; not in the game): ONE GREAT THING, HIS KEY. A key of black iron as long as he is tall, the
// ring above, the bit below like the blade of an axe; it is what he leans on, what he carries and what he strikes with. HE: thin as a rake and bent under
// it, a long neck, a small dried face under a flat jailer's cap pulled down to two coals; a coat to the ankles in one piece, black blue, in few long folds;
// over his shoulders a mantle of long iron keys that hang close like black feathers, of which six tips catch the light. Three materials: coat, iron, bone.
// The one glow is his eyes, and the seam in the floor when the key turns. How he moves: art/turnkey_key_moves.ts; the tool: art/anew_solid.ts.
// Lengths are picture dots: x the way he faces, y to his left, z up.
import type { Px } from '../engine/px';
import { edge } from './kit';
import { ENEMY_RIM } from './mkit';
import { Solid7, along, paint7, ramp7 } from './anew_solid';
import { stage } from './skin';
import type { PaintView } from './skin';
import { add, buildOf, cross, dot, lerp3, mul, norm, sub } from './skeleton';
import type { Build, Rot, Skeleton, V3 } from './skeleton';
import { at3, chain, clamp, mixn, shackle, sq, turn } from './turnkey_anew';

const D = Math.PI / 180;
export const TK_BODY: Build = buildOf(90, 0.8, { shoulders: 0.86, chest: 0.8, waist: 0.72, hips: 0.8, legs: 1.06, arms: 1.16, limbs: 0.5 });
/** A picture dot is 1 / TK_K of his own lengths: so he stands a head and a half over the hero, bent as he is. */
export const TK_K = 0.81;
export const TK_CANVAS = { w: 460, h: 380, ax: 230, ay: 250 };

/** HIS COLOURS ARE HIS PAGE'S (docs/audit/2026-12-23/turnkey-anew/look.png): a dark coat patched together of violet, slate and wine cloth, torn at its hem; there is NO gold in
 * the cloth: what is gold on him is his lantern's light (LAMP5), and lies only where that falls; */
const COAT = ramp7('#0e0a22', '#1c1434', '#2c2046', '#40305a', '#5a466e', '#7c6c8e', '#a8a4be');
const SLATE = ramp7('#10102a', '#1e2444', '#303a60', '#48587c', '#6a809e', '#92aabe', '#c4d8e0');
const WINE = ramp7('#180a22', '#2e1230', '#4a1c3a', '#682a40', '#86404a', '#a86058', '#cc8c74');
const HIDE = ramp7('#1a0e22', '#321c2e', '#4e2e34', '#6e443a', '#8e6044', '#b08458', '#d4ac7c');
/** its lining and the leather apron down his front: orange; */
const LINING = ramp7('#2a0e2a', '#521a34', '#86303c', '#b44c40', '#d8744c', '#f0a272', '#ffdab0');
/** his cap and his keys: iron, grey with the night's blue in it; among the keys brass ones and rusty ones. */
const CAP = ramp7('#12122c', '#24274a', '#383f66', '#56648a', '#7c8eac', '#a8bccc', '#dcecee');
const KEYS = ramp7('#12102c', '#232446', '#3a4268', '#5a6a8c', '#849ab0', '#bcd0d6', '#f4fcf6');
const BRASS7 = ramp7('#1e1028', '#38203a', '#5a3638', '#7e5438', '#a87a40', '#d0a45c', '#f4dca0');
const RUST7 = ramp7('#1a0c26', '#341a34', '#542a3a', '#743c3e', '#965648', '#bc7e60', '#e4b48c');
/** Black iron: nearly none of the light, and then all of it on an edge. */
const IRON = ramp7('#16162e', '#1f2140', '#2b3150', '#3b4664', '#546680', '#8299ae', '#dceef2');
const TIP = ramp7('#1a1e34', '#2e3850', '#50627a', '#7e96a8', '#b0c8d0', '#dcf0f0', '#ffffff');
/** What his great key and his irons are of; the long keys of his mantle; the tips of those that catch the light. (tools/turnkey_key_things_bake.ts: the same, off him) */
export const GREAT: Parameters<Solid7['stuff']>[0] = { ramp: IRON, gain: 1.6, lift: 0.03, edge: true, whole: 3, bold: 1.5, gloss: 0.955, shine: 1, steps: [0, 1, 2, 3, 4, 5, 5], takes: 0.9 };
const FEATHER: Parameters<Solid7['stuff']>[0] = { ramp: KEYS, gain: 1.5, lift: 0.02, whole: 3, bold: 1.4, seam: 0.5, steps: [0, 1, 2, 3, 4, 5, 5], takes: 0.7 };
export const LITTIP: Parameters<Solid7['stuff']>[0] = { ramp: TIP, gain: 1.3, lift: 0.1, edge: true, bold: 2, takes: 0.4 };
const BONE = ramp7('#241c3c', '#4a3c5c', '#7c6c78', '#b0a294', '#dccfb4', '#f4ecd6', '#fffef6');
/** THE LANTERN: half its width, how far it hangs under the ring; what its horn is of; its light, the furthest first. */
export const LAMP = { w: 4.3, hang: 16.5 } as const;
const HORN = ramp7('#5a2430', '#a04a2c', '#e07a2c', '#f8a83c', '#ffd060', '#ffec9c', '#fffce0');
const LAMP5 = ramp7('#8a4630', '#cc762a', '#f0a430', '#fcca56', '#ffeea0');
const COAL = ramp7('#5a0c38', '#a0184c', '#e83c5c', '#ff7a4c', '#ffb454', '#ffe08c', '#fff8dc');

export interface GreatKey { /** Driven into the floor: nothing of it below. */ sunk?: boolean;  /** The middle of its shaft's grip. */ g: V3; /** From the ring to the bit. */ way: V3; /** The way the bit stands out. */ bit: V3 }
/** Along it from the grip: the ring's middle, the bit from and to, its end. */
export const KEY = { ring: -30, R: 10.5, from: 9.5, bit0: 25, bit1: 43, end: 48, wide: 19 } as const;
export interface MantleKey { c: V3; d: V3; n: V3; L: number; tip: boolean; seed: number }
export interface TkFrame {
  s: Skeleton; head: { c: V3; r: Rot }; key: GreatKey; handL: boolean; /** His right hand holds something else, so lying. */ gripR?: V3; /** and his left */ gripL?: V3;
  /** The coat below his belt: strings of points, from the belt to the hem, closed round. */
  coat: V3[][];
  mantle: MantleKey[];
  jaw: number; eyes: number;
  /** His irons, if they are out: the chain's joints from his hand, the shackle's middle, its axis. */
  irons: { path: V3[]; c: V3; ax: V3 } | null;
  /** The sheet the key's bit sweeps: bands along the bit's own path, each from behind to where the bit is now; how hot each is (0 to 1). */
  sheet?: { a: V3[]; b: V3[]; hot: number[] }[];
  /** The lantern that hangs at his key's bow: where it is hung, where it hangs, how bright it burns. */
  lamp?: { at: V3; c: V3; k: number };
  /** The key he holds up, that locks: burning. */
  hot?: MantleKey & { k: number };
  /** Which key of his mantle catches the light now. */
  glint?: number;
  /** He falls: his coat's rows where the cloth has got to, his sleeves, nobody in them any more. */
  fall?: { rows: V3[][]; sleeves: V3[][] } | null;
}
/** The coat's rows above his belt. */
export function coatTop(s: Skeleton, N: number): V3[][] {
  const [cf, cl, cu] = s.chest, [hf, hl] = s.hips, rows: V3[][] = [];
  const row = (c: V3, f: V3, l: V3, rx: number, ry: number): void => { rows.push(Array.from({ length: N }, (_, j) => { const a = (j / N) * Math.PI * 2, k = j % 2 ? 0.94 : 1.05; return at3(c, f, Math.cos(a) * rx * k, l, Math.sin(a) * ry * k); })); };
  row(at3(s.neck, cu, 1.5, cf, 1), cf, cl, 3.8, 4.4);
  row(at3(s.neck, cu, -4), cf, cl, 6.4, 9.6);
  row(lerp3(s.ribs, s.neck, 0.4), cf, cl, 7.4, 8.6);
  row(s.waist, norm(add(cf, hf)), norm(add(cl, hl)), 5.4, 6.2);
  return rows;
}
export const keyAt = (k: GreatKey, h: number): V3 => at3(k.g, k.way, h);

/** THE KEY. */
export function greatKey(b: Solid7, m: number, k: GreatKey): void {
  const w = k.way, u = sq(k.bit, w), n = cross(w, u), P = (h: number, o: number, t: number): V3 => at3(k.g, w, h, u, o, n, t);
  const end = k.sunk ? Math.max(KEY.ring + KEY.from, Math.min(KEY.end, (k.g[2] - 0.4) / Math.max(0.05, -w[2]))) : KEY.end;
  b.loft('kshaft', m, along([[KEY.ring + KEY.from - 1, 2.5], [(KEY.ring + KEY.from + end) / 2, 2.4], [end, 2.5]].map(([h, r]) => ({ p: P(h, 0, 0), x: r, y: r })), u, 6, 30), { cap: [true, true] });
  for (const [h, r] of [[KEY.ring + KEY.from + 2, 3.3], [KEY.ring + KEY.from + 6, 2.8], [KEY.bit0 - 5, 3.1], [KEY.end - 1, 2.9]]) if (h < end) b.loft('kcollar', m, along([{ p: P(h - 1.1, 0, 0), x: r, y: r }, { p: P(h + 1.1, 0, 0), x: r, y: r }], u, 8), { cap: [true, true], dk: () => 0.05 });
  // (the ring: broad, eight-cornered, a hole one sees through)
  const N = 12, R = (r: number, t: number): V3[] => Array.from({ length: N }, (_, j) => { const a = ((j + 0.5) / N) * Math.PI * 2; return P(KEY.ring + Math.cos(a) * r, Math.sin(a) * r * 1.06, t); });
  b.loft('kring', m, [R(KEY.R - 4, 1.7), R(KEY.R - 1, 2.2), R(KEY.R, 0.6), R(KEY.R, -0.6), R(KEY.R - 1, -2.2), R(KEY.R - 4, -1.7), R(KEY.R - 4, 1.7)], { dk: (_i, j) => (j % 3 === 0 ? 0.05 : 0) });
  if (k.sunk) return;
  // (on its bow, on the bit's side, a lug for his lantern)
  if (!k.sunk) b.block('kring', m, P(KEY.ring, KEY.R + 1.2, 0), mul(w, 1.5), mul(u, 1.6), mul(n, 1.2), 0.05);
  // (the bit: an axe's blade, its edge flared, two wards cut into it from the edge)
  const { bit0: a, bit1: z, wide: W } = KEY, q = (z - a) / 5;
  const plate = (h0: number, h1: number, o0: number, o1: number, f0: number, f1: number): void => {
    const T = 1.5, E = 0.4;
    b.loft('kbit', m, [[P(h0, o0, T), P(h1, o0, T), P(h1, o0, -T), P(h0, o0, -T)], [P(h0 - f0, o1, E), P(h1 + f1, o1, E), P(h1 + f1, o1, -E), P(h0 - f0, o1, -E)]], { cap: [true, true] });
  };
  plate(a, z, 1.2, W * 0.5, 0, 0);
  plate(a, a + q * 1.5, W * 0.5, W, 2.6, 0.2);
  plate(a + q * 2.1, a + q * 2.9, W * 0.5, W * 0.96, 0, 0);
  plate(z - q * 1.5, z, W * 0.5, W, 0.2, 2.6);
}
/** One key of the mantle: long, narrow, black; its bit is its feather's tip. */
export function plume(b: Solid7, name: string, m: number, tipM: number, k: MantleKey): void {
  const n = sq(k.n, k.d), a = cross(n, k.d), P = (h: number, o: number, t = 0): V3 => at3(k.c, k.d, h, a, o, n, t), R = 3.5, L = k.L, S = k.seed % 2 ? 1 : -1;
  const bow = (r: number, t: number): V3[] => Array.from({ length: 8 }, (_, j) => { const g = ((j + 0.5) / 8) * Math.PI * 2; return P(-Math.cos(g) * r, Math.sin(g) * r, t); });
  b.loft(name, m, [bow(R * 0.42, 0.5), bow(R, 0.5), bow(R, -0.5), bow(R * 0.42, -0.5)]);
  const dk = k.seed % 2 ? 0.16 : -0.06;
  b.loft(name, m, [[P(R * 0.8, -2.0), P(R * 0.8, 0, 1.1), P(R * 0.8, 2.0), P(R * 0.8, 0, -0.5)], [P(L * 0.55, -1.8), P(L * 0.55, 0, 1.3), P(L * 0.55, 1.8), P(L * 0.55, 0, -0.5)], [P(L, -1.6), P(L, 0, 0.8), P(L, 1.6), P(L, 0, -0.5)]], { cap: [true, true], dk: () => dk });
  const mb = k.tip ? tipM : m;
  b.block(`${name}t`, mb, P(L - 1.2, S * 3.0), mul(k.d, 1.5), mul(a, 2.7), mul(n, 0.6), 0.05);
  b.block(`${name}t`, mb, P(L - 6.2, S * 2.6), mul(k.d, 1.4), mul(a, 2.2), mul(n, 0.6), 0.05);
}
function hand(b: Solid7, name: string, m: number, g: V3, ax: V3, from: V3, r: number): void {
  const o = sq(from, ax), t = cross(ax, o), P = (deg: number, k: number, h: number): V3 => at3(g, o, Math.cos(deg * D) * k, t, Math.sin(deg * D) * k, ax, h);
  const pal = (deg: number, wd: number): V3[] => [P(deg, r, -wd), P(deg, r, wd), P(deg, r + 1.9, wd * 0.9), P(deg, r + 1.9, -wd * 0.9)];
  b.loft(`${name}p`, m, [pal(-54, 2.0), pal(0, 3.0), pal(54, 2.8)], { cap: [true, true] });
  for (let i = 0; i < 4; i++) b.loft(`${name}${i}`, m, along([44, 104, 160, 216].map((deg, j) => ({ p: P(deg, r + [1.8, 1.6, 1.3, 1][j], (i - 1.5) * 1.8), x: 0.95, y: 0.9 })), ax, 4, 45), { cap: [true, true] });
}

/** HIM as a solid; `more`: what else stands in the same picture (the lock's floor). */
export function solidOf(fr: TkFrame, more?: (b: Solid7) => void): Solid7 {
  const { s } = fr, b = new Solid7();
  b.fire = COAL;
  // (the coat: strips of four cloths sewn side by side, each fold its own, and patches set over a seam; which is which goes with the cloth, not with the picture)
  const CLOTH = { gain: 1.15, lift: -0.13, least: 0, whole: 8, takes: 1 }, slate = b.stuff({ ...CLOTH, ramp: SLATE }), wine = b.stuff({ ...CLOTH, ramp: WINE }), hide = b.stuff({ ...CLOTH, ramp: HIDE });
  const h1 = (n: number): number => { const q = Math.sin(n * 127.1 + 3.7) * 43758.5453; return q - Math.floor(q); };
  const sewn = (cols: number, rows: number, seed: number) => (u: number, v: number, tn: number): number | readonly [number, number] => {
    const j = Math.floor(v * cols), f = v * cols - j, band = u > 0.55 + 0.3 * h1(j + seed) ? 1 : 0, q = h1(j * 7 + band * 31 + seed), own = [-1, slate, wine, -1, slate, wine, -1, slate][Math.floor(q * 8)];
    // (a patch: square, a tone off its ground, a thread's dark round it)
    const pu = u * rows * 1.7, pb = Math.floor(pu), pq = h1(j * 13 + pb * 5 + seed + 0.5), fu = pu - pb;
    if (pq < 0.13 && f > 0.14 && f < 0.88 && fu > 0.12 && fu < 0.86) return [[hide, slate, wine][Math.floor(pq * 23)], Math.max(0, Math.min(6, tn + (fu < 0.24 ? -1 : 1)))];
    return own < 0 ? 0 : [own, tn];
  };
  const coat = b.stuff({ ramp: COAT, ...CLOTH, paint: sewn(fr.coat.length, 5, 1) }), sleeve = b.stuff({ ramp: COAT, ...CLOTH, paint: sewn(3, 3, 9) });
  const coatIn = b.stuff({ ramp: LINING, gain: 1.0, lift: -0.02, least: 1, whole: 6, takes: 0.9 });
  const legs = b.stuff({ ramp: ramp7('#180e26', '#2a1a36', '#422a42', '#604450', '#84645e', '#ac8c78', '#d8bc98'), gain: 1.2, lift: 0, whole: 4, takes: 0.8 });
  const iron = b.stuff(FEATHER), brass = b.stuff({ ...FEATHER, ramp: BRASS7 }), rust = b.stuff({ ...FEATHER, ramp: RUST7 });
  const great = b.stuff(GREAT);
  const tip = b.stuff(LITTIP);
  const cap = b.stuff({ ramp: CAP, gain: 1.5, lift: -0.08, edge: true, whole: 4, glows: true, takes: 0.7 });
  const bone = b.stuff({ ramp: BONE, gain: 1.4, lift: 0.14, least: 1, edge: true, bold: 1.8, whole: 2, takes: 0.4 });
  const face = b.stuff({ ramp: BONE, gain: 1.2, lift: 0.22, least: 2, bold: 1.8, whole: 2, takes: 0.25 });
  const black = b.stuff({ ramp: ramp7('#05040e', '#05040e', '#05040e', '#07060f', '#07060f', '#07060f', '#07060f'), takes: 0, bold: 1.2 });
  const coal = b.stuff({ ramp: COAL, takes: 0, glows: true, bold: 3.4, paint: (_u, _v, tn) => (fr.eyes > 1.4 ? 4 : 3) - tn });
  const [cf, , cu] = s.chest;

  // --- HIS LEGS: seen only when the coat flies ------------------------------------------------------------------------------------------------------
  if (!fr.fall) for (const S of ['L', 'R'] as const) {
    const left = S === 'L', hip = left ? s.hipL : s.hipR, knee = left ? s.kneeL : s.kneeR, ank = left ? s.ankleL : s.ankleR, heel = left ? s.heelL : s.heelR, toe = left ? s.toeL : s.toeR;
    const fw = norm(sub(toe, heel)), sh = norm(sub(ank, knee)), kf = norm(add(sq(fw, norm(sub(knee, hip))), sq(fw, sh)));
    b.loft(`leg${S}`, legs, along([{ p: hip, x: 3.4, y: 3.2 }, { p: at3(knee, kf, 0.5), x: 3.0, y: 2.8 }, { p: ank, x: 2.2, y: 2.1 }], kf, 6, 30), { cap: [true, true] });
    const up = sq(mul(sh, -1), fw), sd = cross(up, fw), R = (p: V3, w: number, h: number): V3[] => [at3(p, sd, -w, up, -0.4), at3(p, sd, -w * 0.8, up, h), at3(p, sd, w * 0.8, up, h), at3(p, sd, w, up, -0.4)];
    b.loft(`foot${S}`, legs, [R(at3(heel, fw, -0.8), 2.0, 3.2), R(at3(heel, fw, 3), 2.5, 4.2), R(lerp3(heel, toe, 0.65), 2.7, 2.8), R(at3(toe, fw, 2.6), 1.3, 1.4)], { cap: [true, true] });
  }
  // --- THE COAT, one piece: narrow from the neck to the belt, then few long folds to the ankles --------------------------------------------------------------
  {
    const rows = fr.fall ? fr.fall.rows : [...coatTop(s, fr.coat.length), ...fr.coat[0].map((_, i) => fr.coat.map((c) => c[i]))];
    b.loft('coat', coat, rows, { cap: [true, false], back: coatIn, dk: (i, j) => (i > 2 ? (j % 2 ? -0.07 : 0.06) : 0) });
    // (its hem is torn: between two folds three rags, each of another length, never through the floor)
    if (!fr.fall) {
      const z = rows[rows.length - 1], y = rows[rows.length - 2], n = z.length, down = (j: number, f: number, L: number): V3 => { const a = lerp3(z[j], z[(j + 1) % n], f), w = norm(sub(a, lerp3(y[j], y[(j + 1) % n], f)), [0, 0, -1]), q = at3(a, w, L); return [q[0], q[1], Math.max(0.3, q[2])]; };
      for (let j = 0; j < n; j++) for (let t = 0; t < 3; t++) {
        const g = h1(j * 3 + t + 40), a = t / 3, e = (t + 1) / 3, L = 2.5 + 7 * g * g;
        b.tri('coat', [coat, slate, wine, hide][Math.floor(h1(j * 5 + t) * 3.4)], down(j, a, -0.4), down(j, a + (0.1 + 0.15 * g), L), down(j, e, -0.4), g < 0.5 ? -0.08 : 0.04, coatIn, [0.99, (j + 0.5) / n, 0.99, (j + 0.5) / n, 0.99, (j + 0.5) / n]);
      }
    }
    // (open down his front: there the leather of his apron, laid on the folds that hang there, from his breast to a hand above the hem)
    if (!fr.fall) {
      const N = rows[0].length, nr = rows.length, up = [N - 2, N - 1, 0, 1, 2], mid = (r: V3[]): V3 => mul(r.reduce((q, p) => add(q, p), [0, 0, 0] as V3), 1 / N);
      const lay = rows.slice(1, nr - 1).map((r, i) => { const c = mid(r), k = i === 0 ? 0.45 : i === 1 ? 0.8 : 1; return up.map((j, n) => { const q = n < 2 ? lerp3(r[0], r[j], k) : n > 2 ? lerp3(r[0], r[j], k) : r[0]; return at3(q, norm(sub(q, c)), 0.9); }); });
      b.loft('apron', coatIn, lay, { open: true, back: coatIn, dk: (_i, j) => (j === 0 ? 0.06 : j === 2 ? -0.03 : j === 3 ? -0.08 : 0) });
    }
    if (fr.fall) fr.fall.sleeves.forEach((q, i) => b.loft(`sleeve${'LR'[i]}`, sleeve, along(q.map((p, k) => ({ p, x: [3.4, 2.6, 2.4, 2.8][k], y: [3.4, 2.6, 2.4, 2.8][k] })), [0, 0, 1], 6, 30), { cap: [true, true] }));
    else for (const S of ['L', 'R'] as const) {
      const left = S === 'L', sd = left ? s.shoulderL : s.shoulderR, el = left ? s.elbowL : s.elbowR, h = left ? s.handL : s.handR, fa = norm(sub(h, el)), wr = at3(h, fa, -4.6);
      b.loft(`sleeve${S}`, sleeve, along([{ p: at3(sd, cu, 0.5), x: 3.9, y: 3.9 }, { p: lerp3(sd, el, 0.6), x: 2.9, y: 2.9 }, { p: el, x: 3.1, y: 3.0 }, { p: lerp3(el, wr, 0.6), x: 2.5, y: 2.5 }, { p: wr, x: 3.5, y: 3.4 }], cu, 6, 30), { cap: [true, true] });
      b.loft(`wrist${S}`, bone, along([{ p: at3(h, fa, -5), x: 1.2, y: 1.2 }, { p: at3(h, fa, -1.5), x: 1.3, y: 1.3 }], cu, 5), { cap: [true, true] });
      const other = left ? fr.gripL : fr.gripR, on = !other && (!left || fr.handL), v = other ?? (on ? fr.key.way : fr.irons ? norm(sub(fr.irons.path[1], fr.irons.path[0])) : [0, 0, 1] as V3);
      hand(b, `hand${S}`, bone, h, Math.abs(dot(v, fa)) > 0.9 ? sq([0, 0, 1], fa) : v, mul(fa, -1), on ? 2.0 : 0.9);
    }
  }
  // --- THE MANTLE ---------------------------------------------------------------------------------------------------------------------------------------------------
  const spark = b.stuff({ ramp: TIP, gain: 1.6, lift: 0.5, least: 5, bold: 3, takes: 0 });
  fr.mantle.forEach((k, i) => plume(b, `plume${i}`, i % 5 === 1 ? brass : i % 5 === 3 ? rust : iron, i === fr.glint ? spark : i % 5 === 1 ? brass : i % 5 === 3 ? rust : tip, i === fr.glint ? { ...k, tip: true } : k));
  greatKey(b, great, fr.key);
  if (fr.hot) {
    const { k } = fr.hot, burn = b.stuff({ ramp: COAL, takes: 0, glows: true, bold: 1.6, paint: (_u, _v, tn) => Math.round(3 + 2.6 * k) - tn });
    plume(b, 'sheethot', burn, burn, { ...fr.hot, tip: true });
    b.glows.push({ a: fr.hot.c, b: at3(fr.hot.c, fr.hot.d, fr.hot.L), r: 16 + 22 * k, k: 0.4 + 0.5 * k });
  }
  if (fr.sheet) {
    const heat = b.stuff({ ramp: COAL, takes: 0, glows: true, bold: 1.2, paint: (u, _v, tn) => Math.round(u) - tn });
    fr.sheet.forEach((q, k) => { for (let i = 0; i + 1 < q.a.length; i++) if (q.hot[i + 1] > 0.05) b.quad(`sheet${k}`, heat, q.a[i], q.a[i + 1], q.b[i + 1], q.b[i], 0, -1, [6 * q.hot[i], 0, 6 * q.hot[i + 1], 1]); });
  }

  // --- HIS HEAD on its long neck ----------------------------------------------------------------------------------------------------------------------------------------
  {
    const [f, l, u] = fr.head.r, hc = fr.head.c, H = (a: number, c: number, d: number): V3 => at3(hc, f, a, l, c, u, d);
    const mid = at3(lerp3(s.neck, hc, 0.5), f, -1.5);
    if (!fr.fall) {
    b.loft('neck', bone, along([{ p: at3(s.neck, cu, -1), x: 2.4, y: 2.4 }, { p: mid, x: 1.7, y: 1.7 }, { p: H(-1, 0, -2), x: 1.8, y: 1.9 }], cf, 6), { cap: [true, true] });
    const O = (cx: number, z: number, rx: number, ry: number): V3[] => Array.from({ length: 10 }, (_, j) => { const a = ((j + 0.5) / 10) * Math.PI * 2; return H(cx + Math.cos(a) * rx, Math.sin(a) * ry, z); });
    b.loft('skull', face, [O(0, -3.5, 2.8, 2.4), O(-0.2, -1, 5.0, 4.2), O(-0.4, 3, 5.4, 4.7)], { cap: [true, true] });
    // (dried on to the bone: cheekbones, a hollow under each, a long chin)
    b.loft('cheek', face, [[H(5.6, 4.0, 1.6), H(5.6, -4.0, 1.6), H(1, -4.7, 1.6), H(1, 4.7, 1.6)], [H(6.4, 3.6, -1.4), H(6.4, -3.6, -1.4), H(1, -4.6, -1.4), H(1, 4.6, -1.4)], [H(5.8, 2.0, -4.6), H(5.8, -2.0, -4.6), H(1.5, -2.6, -4.6), H(1.5, 2.6, -4.6)]], { cap: [true, true] });
    const j = 1.4 + fr.jaw * 4;
    b.quad('mouth', black, H(6.0, 1.9, -4.5), H(6.0, -1.9, -4.5), H(5.6, -1.7, -4.7 - j), H(5.6, 1.7, -4.7 - j));
    b.loft('chin', face, [[H(5.7, 1.9, -4.5 - j), H(5.7, -1.9, -4.5 - j), H(1.5, -2.4, -4 - j), H(1.5, 2.4, -4 - j)], [H(5.2, 1.3, -8.4 - j), H(5.2, -1.3, -8.4 - j), H(2.4, -1.5, -7.2 - j), H(2.4, 1.5, -7.2 - j)]], { cap: [true, true] });
    for (const S of [1, -1]) {
      const E = (r: number, o: number): V3[] => Array.from({ length: 8 }, (_, i) => { const a = ((i + 0.5) / 8) * Math.PI * 2; return H(6.3 + o, S * 2.3 + Math.sin(a) * r * 0.95, 0.4 + Math.cos(a) * r); });
      b.loft(`socket${S}`, black, [E(2.2, -0.6), E(2.05, 0.5)], { cap: [false, true] });
      b.ball(`eye${S}`, coal, H(7.0, S * 2.3, 0.1), [1.05, 0, 0], [0, 1.05, 0], [0, 0, 1.05], 4, 6);
    }
    }
    if (!fr.fall) b.glows.push({ a: H(9.5, 2.2, 0), b: H(9.5, -2.2, 0), r: 4 + 2 * fr.eyes, k: 0.5 });
    // THE CAP, down to the coals: a low band, a broad flat top, a short peak
    const Q = (z: number, rx: number, ry: number, o = 0): V3[] => Array.from({ length: 12 }, (_, i) => { const a = ((i + 0.5) / 12) * Math.PI * 2; return H(o + Math.cos(a) * rx, Math.sin(a) * ry, z - Math.cos(a) * 0.5); });
    b.loft('band', cap, [Q(2.2, 6.0, 5.4), Q(5.4, 6.2, 5.6)]);
    b.loft('lid', cap, [Q(5.2, 6.2, 5.6), Q(6.0, 8.2, 7.6), Q(7.6, 8.2, 7.6), Q(8.1, 7.2, 6.6)], { cap: [false, true], dk: (i) => (i === 1 ? 0.04 : 0) });
    b.loft('peak', cap, [[H(4.4, 4.7, 2.9), H(6.0, 2.6, 2.9), H(6.4, 0, 2.9), H(6.0, -2.6, 2.9), H(4.4, -4.7, 2.9)], [H(6.4, 4.9, 2.2), H(9.0, 2.6, 2.0), H(9.7, 0, 2.0), H(9.0, -2.6, 2.0), H(6.4, -4.9, 2.2)]], { open: true });
  }
  if (fr.lamp) {
    // THE LANTERN of a gaoler, iron: a foot, four posts and a bar round them, panes of horn with the flame behind them, a peaked cap with its
    // smoke holes, a bail. Its light falls on him, on his coat's edge, his keys and the key it hangs by, and he throws his own shade in it.
    const { at, c, k } = fr.lamp, up = norm(sub(at, c), [0, 0, 1]), f = sq([1, 0, 0], up), l = cross(up, f), W = LAMP.w, lit = k > 0.05;
    const R = (h: number, w: number): V3[] => [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([x, y]) => at3(c, up, h, f, x * w, l, y * w));
    const horn = b.stuff({ ramp: lit ? HORN : IRON, takes: 0, glows: true, bold: 1.2, paint: (u, v, tn) => { if (!lit) return 0; const q = Math.abs((v * 4) % 1 - 0.5) * 2; return Math.round(1.6 + 3.2 * k + (q < 0.45 && u > 0.12 && u < 0.78 ? 1.4 : 0) - (q > 0.8 ? 1 : 0)) - tn; } });
    const cage = b.stuff({ ramp: IRON, gain: 1.5, lift: 0.02, edge: true, bold: 2.2, takes: 0, glows: true });
    b.loft('lamp', horn, [R(-6.4, W * 0.86), R(4.4, W)], { cap: [true, true] });
    for (const [x, y] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) b.loft(`lamppost${x}${y}`, cage, along([{ p: at3(c, up, -6.6, f, x * W * 0.9, l, y * W * 0.9), x: 0.75, y: 0.75 }, { p: at3(c, up, 4.6, f, x * W * 1.03, l, y * W * 1.03), x: 0.75, y: 0.75 }], f, 4, 45), { cap: [true, true] });
    b.loft('lampbar', cage, [R(-1.4, W * 0.97), R(-0.3, W * 0.98)], {});
    b.loft('lampfoot', cage, [R(-8.6, W * 1.22), R(-7.4, W * 1.26), R(-6.2, W * 0.98)], { cap: [true, true] });
    b.loft('lampcap', cage, [R(4.2, W * 1.4), R(5.6, W * 1.3), R(9.0, W * 0.55), R(11.4, W * 0.5), R(12.6, W * 0.2)], { cap: [true, true], dk: (i) => (i === 2 ? -0.1 : 0) });
    const N = 7, bail = Array.from({ length: N }, (_, i) => { const a = (i / (N - 1)) * Math.PI; return at3(at3(c, up, 11.2), up, Math.sin(a) * (LAMP.hang - 11.4), l, Math.cos(a) * 2.8); });
    b.loft('lampbail', cage, along(bail.map((p) => ({ p, x: 0.75, y: 0.75 })), f, 4), { cap: [true, true] });
    if (lit) b.bulb = { at: c, r: 34 * (0.75 + 0.25 * k), k: 1.9 * k, ramp: LAMP5, skip: /^(lamp|kring|sheet|hand|wrist)/, wrap: 0.5 };
  }
  if (fr.irons) {
    const { path, c, ax } = fr.irons;
    chain(b, 'link', great, path, [0, 0, 1], 5.2, 1.9);
    shackle(b, 'iron', great, c, ax, norm(sub(path[path.length - 1], c)), 6.4);
  }
  more?.(b);
  return b;
}
export function shrunk(w: ReturnType<typeof stage>): ReturnType<typeof stage> { return Object.assign(Object.create(w) as typeof w, { at: (p: V3) => w.at(mul(p, TK_K)), near: (p: V3) => w.near(mul(p, TK_K)) }); }
/** HIM from one side. */
export function paintTk(fr: TkFrame, view: PaintView, more?: (b: Solid7) => void, rim: string | null = ENEMY_RIM, can = TK_CANVAS): { px: Px; ax: number; ay: number; at: (p: V3) => [number, number]; seen: (q: number) => number } {
  const { w, h, ax, ay } = can, st = shrunk(stage(view, ax, ay, can)), dr = paint7(solidOf(fr, more), st, [], w, h, null);
  twoLights(dr, w, h);
  if (fr.glint !== undefined) star(dr, w, h, `plume${fr.glint}t`);
  if (rim) edge(dr.px, rim);
  return { px: dr.px, ax, ay, at: (p) => st.at(p) as [number, number], seen: (q) => { const n = dr.names.indexOf(`plume${q}`); let c = 0; for (let k = 0; k < dr.piece.length; k++) if (dr.piece[k] === n && dr.stuff[k] >= 0) c++; return c; } };
}
/** HIS TWO EDGES OF LIGHT: the cold of the moon down the left of the picture, the warm of the torches down the right: a hard line where he ends, a dimmer one inside it;
 * and the same, dimmer, where his hat, his sleeve or his key stands before the rest of him. */
const MOON = [[176, 214, 246], [84, 122, 176]], COOL = [[132, 162, 206], [74, 88, 138]];
function twoLights(dr: ReturnType<typeof paint7>, w: number, h: number): void {
  const { px, stuff, piece, z, names } = dr, d = px.d, skip = names.map((n) => /^(sheet|eye|mouth|socket|lamp$|link|iron|plume)/.test(n)), over = names.map((n) => /^(k(shaft|bit|ring|collar)|lid|band|sleeve|skull|cheek|chin)/.test(n));
  const lampOn = names.some((n) => n === 'lamp'); void lampOn;
  const put = (k: number, c: number[]): void => { d[k * 4] = c[0]; d[k * 4 + 1] = c[1]; d[k * 4 + 2] = c[2]; }, thin = (k: number): boolean => stuff[k - 1] < 0 && stuff[k + 1] < 0;
  const mark = new Int8Array(w * h);
  for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
    const k = y * w + x;
    if (stuff[k] < 0 || thin(k)) continue;
    const q = piece[k], out = names[q]?.startsWith('plume');
    if (skip[q] && !out) continue;
    const left = stuff[k - 1] < 0, right = stuff[k + 1] < 0;
    if (left || right) { mark[k] = left ? 1 : 3; continue; }
    if (out) continue;
    if (stuff[k - 2] < 0) mark[k] = 2; else if (stuff[k + 2] < 0) mark[k] = 4;
    else if (over[q] && piece[k - 1] !== q && z[k] - z[k - 1] > 4) mark[k] = 2;
    else if (over[q] && piece[k + 1] !== q && z[k] - z[k + 1] > 4) mark[k] = 4;
  }
  // (down the left of him the moon, bright on iron and cap, cool and dimmer on the cloth; down his right its breath thrown back from the floor; where his lantern lies on him, that is his edge)
  for (let k = 0; k < mark.length; k++) {
    if (!mark[k] || (mark[k] & 1) === 0 || d[k * 4] > d[k * 4 + 2] + 34) continue;
    const hard = /^(k(shaft|bit|ring|collar)|lid|band)/.test(names[piece[k]] ?? '');
    if (mark[k] === 1) put(k, hard ? MOON[0] : COOL[0]); else if (!hard) put(k, COOL[1]);
  }
}
/** A key catching the light: four short rays off the brightest of its tip. */
function star(dr: ReturnType<typeof paint7>, w: number, h: number, name: string): void {
  const n = dr.names.indexOf(name), d = dr.px.d;
  let sx = 0, sy = 0, c = 0;
  for (let k = 0; k < dr.piece.length; k++) if (dr.piece[k] === n && dr.stuff[k] >= 0) { sx += k % w; sy += Math.floor(k / w); c++; }
  if (c < 3) return;
  const x0 = Math.round(sx / c), y0 = Math.round(sy / c);
  for (const [x, y, v] of [[0, 0, 0], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [2, 0, 1], [-2, 0, 1], [0, 2, 1], [0, -2, 1]]) {
    const X = x0 + x, Y = y0 + y, i = (Y * w + X) * 4;
    if (X < 1 || Y < 1 || X >= w - 1 || Y >= h - 1) continue;
    const q = v ? [150, 190, 214] : [255, 255, 255];
    d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; d[i + 3] = 255;
  }
}
void clamp; void mixn; void turn;
