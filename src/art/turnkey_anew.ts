// THE TURNKEY PAINTED ANEW: the jailer of floor 2's Cell Row, as a solid of flat pieces under one light (art/anew_solid.ts). How he MOVES, and how his
// cloak hangs, is gone from the tree: he is drawn a second time (art/turnkey_key.ts), which takes its solids (chain, shackle, at3 and the rest) from here.
// WHO HE IS stays (art/cell_row_figs.ts 2; docs/gameplay/cell_row_and_diggers_breach.md 1f): the jailer of the Cell Row, dead at his post; the cosh in
// his right hand; the irons he whirls overhead with his left and throws; the vault's key. A skeleton: plodding, brittle.
// WHAT IS NEW: A CLOAK OF KEYS. Every key he was ever given hangs from his shoulders in rows like scales, iron, brass and rust, from as long as his hand
// to as long as his arm. From behind he is a hanging, glinting bell of keys; from in front a thin dead man in the dark of it, a warder's flat iron cap
// on his skull, his jaw tied up with wire, the vault's key on his breastbone. Nothing hangs at his hips: his irons hang at his left shoulder.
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

/** His body: tall, long in the arm, broad through the bare shoulders. */
export const TA_BODY: Build = buildOf(78, 1, { shoulders: 1.02, chest: 1.0, waist: 0.8, hips: 0.95, legs: 1.02, arms: 1.12, limbs: 0.6 });
/** HIS SIZE: today's (art/cell_row_figs.ts TK_K). He is built of lengths a sixth longer and seen so much smaller: a picture dot is 1 / TA_K of his own. */
export const TA_K = 0.83;
/** His canvas, and the point on it that stands on the floor. */
export const TA_CANVAS = { w: 264, h: 236, ax: 132, ay: 160 };

// --- WHAT HE IS MADE OF: seven tones each, darkest first ----------------------------------------------------------------------------------
/** Iron keys: the moon's blue on them, indigo where it is not. */
const IRON = ramp7('#0e0c28', '#1d1c44', '#343966', '#566488', '#879db4', '#c4d8dc', '#f8fff8');
const RUST = ramp7('#180c26', '#331a38', '#582c3e', '#85483e', '#b2714a', '#dca46c', '#ffe0a8');
export const BRASS = ramp7('#200e30', '#46203c', '#794138', '#b47032', '#e2a640', '#fadc78', '#fffbd2');
export const BONE = ramp7('#2a2048', '#54426a', '#887482', '#bcaa98', '#e6d8b8', '#faf2da', '#fffef4');
const CAP = ramp7('#100e28', '#201f46', '#383c66', '#5c688a', '#8a9cb2', '#c0d2d8', '#f4fcf6');
/** The dark of the cloak's inside. */
const LINING = ramp7('#0a081e', '#100d28', '#181334', '#211a40', '#2c2350', '#3a3060', '#4a4072');
const APRON = ramp7('#1e0a26', '#38102e', '#5c1c36', '#86303c', '#ae4e48', '#d07c60', '#eeb084');
const BOOT = ramp7('#120c20', '#221630', '#382440', '#54384e', '#76545c', '#a07c70', '#ccac90');
const OAK = ramp7('#1a0e20', '#321c2c', '#543036', '#7c4c3e', '#a6704c', '#cc9c68', '#f0d096');
export const STEEL = ramp7('#18183a', '#2e325a', '#505880', '#828cac', '#bac6d4', '#e8f2f2', '#ffffff');
const BLACK = ramp7('#080516', '#080516', '#0a0718', '#0d091e', '#0d091e', '#0d091e', '#0d091e');
/** The enemy's fire: pink burning to gold. */
const FIRE7 = ramp7('#4c0c46', '#7a1058', '#c0206a', '#ff4f8a', '#ffa060', '#ffe890', '#fffbea');
/** What a torch makes of a plane it lies on. */
const TORCH = ramp7('#34122e', '#662436', '#a04436', '#dc7438', '#ffa84c', '#ffd884', '#fff4cc');

/** One key of the cloak: its bow's middle, the way it hangs, the way its flat looks. */
export interface KeyAt { c: V3; d: V3; n: V3; L: number; m: number; seed: number }
export interface Extra {
  /** Which way the cosh goes from his hand; where it lies if he has let go of it. */
  cosh: V3;
  coshAt: V3 | null;
  /** How far his jaw hangs open; whether the wire still holds it; how bright the two points in his sockets are. */
  jaw: number;
  wire: boolean;
  eyes: number;
  /** HIS IRONS: the chain's way from the hand or the hook (its joints), and each shackle: its middle, its axis, the way to its chain. None: not on him. */
  irons: { path: V3[]; cuffs: [V3, V3, V3][] } | null;
  /** The vault's key: taken up in his left hand (0 to 1), and turned over (degrees). */
  lift: number;
  over: number;
  /** His bones given way: how far (0 to 1), each part's own fall. */
  fall: ((part: string, p: V3) => V3) | null;
  /** The one key left spinning, once he is down: where, how far round (degrees), how far over (0 upright, 1 flat). */
  last: { c: V3; turn: number; over: number } | null;
}
export interface TaFrame { s: Skeleton; x: Extra; head: { c: V3; r: Rot }; cloak: Cloak; t: number }
/** The cloak this moment (moves.ts): every key of it, and the dark skin they hang on (columns of points, or none once it has poured down). */
export interface Cloak { keys: KeyAt[]; skin: V3[][] | null }

export const COSH = { back: 4.5, neck: 9, long: 22, r: 4.2 } as const;
export const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => {
  let p = add(c, mul(x, a));
  if (y) p = add(p, mul(y, b));
  if (z) p = add(p, mul(z, d));
  return p;
};
export const sq = (a: V3, to: V3): V3 => norm(sub(a, mul(to, dot(a, to))), norm(cross(to, Math.abs(to[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])));
export const turn = (v: V3, k: V3, deg: number): V3 => {
  const c = Math.cos(deg * D), s = Math.sin(deg * D);
  return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c)));
};
export function coshOf(f: Pick<TaFrame, 's' | 'x'>): { butt: V3; tip: V3; way: V3; hand: V3 } {
  const w = f.x.cosh, h = f.x.coshAt ?? f.s.handR;
  return { butt: add(h, mul(w, -COSH.back)), tip: add(h, mul(w, COSH.long)), way: w, hand: h };
}

/** Bare fingers closed round a shaft at `g` along `ax`, the arm come to it from `from`. */
function grip(b: Solid7, name: string, m: number, g: V3, ax: V3, from: V3, r: number, big: number): void {
  const o = sq(from, ax), t = cross(ax, o);
  const P = (deg: number, k: number, h: number): V3 => at3(g, o, Math.cos(deg * D) * k, t, Math.sin(deg * D) * k, ax, h);
  const pal = (deg: number, wd: number): V3[] => [P(deg, r, -wd), P(deg, r, wd), P(deg, r + 1.7 * big, wd * 0.9), P(deg, r + 1.7 * big, -wd * 0.9)];
  b.loft(`${name}palm`, m, [pal(-52, 1.6 * big), pal(0, 2.4 * big), pal(52, 2.3 * big)], { cap: [true, true] });
  for (let i = 0; i < 3; i++) {
    const h = (i - 1) * 1.9 * big;
    const pts = [44, 104, 160, 214].map((deg, j) => P(deg, r + [1.6, 1.4, 1.1, 0.8][j] * big, h));
    b.loft(`${name}f${i}`, m, along(pts.map((p, j) => ({ p, x: 1.0 - j * 0.1, y: 0.95 - j * 0.1 })), ax, 4, 45), { cap: [true, true] });
  }
  const th = [P(-46, r + 1.6, 1.4 * big), P(-106, r + 1.4, 2.6 * big), P(-158, r + 1.0, 2.8 * big)];
  b.loft(`${name}th`, m, along(th.map((p, j) => ({ p, x: 1.1 - j * 0.2, y: 1.1 - j * 0.2 })), ax, 4, 45), { cap: [true, true] });
}

/** A KEY: a bow one can see through, a shaft, a bit with a notch in it. `c`: the middle of its bow; it hangs along `d`; its flat looks along `n`. */
export function key(b: Solid7, name: string, m: number, c: V3, d: V3, n0: V3, L: number, seed: number, dk = 0): void {
  const n = sq(n0, d), a = cross(n, d), R = clamp(L * 0.23, 2.7, 5.2), w = clamp(L * 0.085, 1.05, 1.75), T = 0.55;
  const P = (h: number, o: number, t = 0): V3 => at3(c, d, h, a, o, n, t);
  // (the bow: round, or a trefoil's three corners)
  const N = 8, tre = seed % 3 === 1;
  const bow = (r: number, t: number): V3[] => Array.from({ length: N }, (_, j) => {
    const g = ((j + 0.5) / N) * Math.PI * 2, k = tre && j % 2 ? 1.18 : 1;
    return P(-Math.cos(g) * r * k * (tre ? 1 : 0.95), Math.sin(g) * r * k * 1.08, t);
  });
  b.loft(name, m, [bow(R * (L > 20 ? 0.6 : 0.5), T), bow(R, T), bow(R, -T), bow(R * (L > 20 ? 0.6 : 0.5), -T)], { dk: () => dk });
  // (the shaft, and a collar under the bow)
  b.block(name, m, P((R * 0.9 + L) / 2, 0), mul(d, (L - R * 0.9) / 2), mul(a, w), mul(n, w * 0.8), dk);
  if (L > 11) b.block(name, m, P(R + 1.3, 0), mul(d, 0.7), mul(a, w + 0.9), mul(n, w), dk + 0.1);
  // (the bit: on one side, two or three teeth)
  const S = seed % 2 ? 1 : -1, bw = clamp(L * 0.2, 1.8, 4.6), bh = clamp(L * 0.12, 1.0, 2.4);
  b.block(name, m, P(L - bh * 0.6, S * (w + bw / 2)), mul(d, bh * 0.62), mul(a, bw / 2), mul(n, T), dk);
  if (L > 9) b.block(name, m, P(L - bh * 2.3, S * (w + bw * 0.36)), mul(d, bh * 0.5), mul(a, bw * 0.36), mul(n, T), dk);
}

/** A shackle: an open band, its hinge and the lug its chain goes to. */
export function shackle(b: Solid7, name: string, m: number, c: V3, ax: V3, to: V3, r = 4.4): void {
  const u = sq(to, ax), v = cross(ax, u);
  const at = (a: number, k: number, h: number): V3 => at3(c, u, Math.cos(a) * k, v, Math.sin(a) * k, ax, h);
  const N = 12, R = (k: number, h: number): V3[] => Array.from({ length: N }, (_, j) => at((j / N) * Math.PI * 2, k, h));
  b.loft(name, m, [R(r - 1.1, 1.3), R(r, 1.3), R(r, -1.3), R(r - 1.1, -1.3), R(r - 1.1, 1.3)]);
  b.block(`${name}l`, m, at(0, r + 0.9, 0), mul(u, 1.2), mul(v, 1.4), mul(ax, 1.0), 0.06);
  b.block(`${name}h`, m, at(Math.PI, r + 0.4, 0), mul(u, 0.9), mul(v, 1.2), mul(ax, 1.9), 0.06);
}
/** A chain along a bent line: links, each a quarter round from the last. */
export function chain(b: Solid7, name: string, m: number, pts: readonly V3[], ref: V3, long = 3.4, r = 1.25): void {
  const at: V3[] = [];
  let left = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = sub(pts[i], pts[i - 1]), L = len(d);
    let k = left;
    while (k <= L) { at.push(add(pts[i - 1], mul(d, L > 1e-6 ? k / L : 0))); k += long * 0.78; }
    left = k - L;
  }
  for (let i = 0; i + 1 < at.length; i++) {
    const d = norm(sub(at[i + 1], at[i])), n = i % 2 ? sq(ref, d) : cross(d, sq(ref, d)), a = cross(n, d), c = lerp3(at[i], at[i + 1], 0.5), H = long / 2;
    const o = (h: number, w: number, t: number): V3 => at3(c, d, h, a, w, n, t);
    const R = (h: number, w: number, t: number): V3[] => [o(-h, -w * 0.6, t), o(-h, w * 0.6, t), o(-h * 0.4, w, t), o(h * 0.4, w, t), o(h, w * 0.6, t), o(h, -w * 0.6, t), o(h * 0.4, -w, t), o(-h * 0.4, -w, t)];
    b.loft(`${name}${i}`, m, [R(H * 0.45, r * 0.3, 0.5), R(H, r, 0.5), R(H, r, -0.5), R(H * 0.45, r * 0.3, -0.5)]);
  }
}

/** HIM as a solid. `torch`: where the torch's light comes from (his own space), for the side he is seen from. */
export function solidOf(fr: TaFrame, torch?: V3): Solid7 {
  const { s, x } = fr, b = new Solid7();
  b.fire = TORCH;
  const iron = b.stuff({ ramp: IRON, gain: 1.65, lift: -0.17, gloss: 0.965, shine: 1, bold: 1.3, takes: 1 });
  const rust = b.stuff({ ramp: RUST, gain: 1.5, lift: -0.1, bold: 1.3, takes: 0.9 });
  const brass = b.stuff({ ramp: BRASS, gain: 1.7, lift: -0.09, gloss: 0.94, shine: 2, bold: 1.4, takes: 0.7 });
  const METAL = [iron, rust, brass];
  const bone = b.stuff({ ramp: BONE, gain: 1.4, lift: 0.13, least: 1, edge: true, bold: 1.7, whole: 2, takes: 0.7 });
  const face = b.stuff({ ramp: BONE, gain: 1.15, lift: 0.27, least: 2, bold: 1.5, whole: 2, takes: 0.5 });
  const cap = b.stuff({ ramp: CAP, gain: 1.5, lift: -0.17, edge: true, whole: 3 });
  // (his own cap throws no shadow on his face: the face is read first)
  const lid = b.stuff({ ramp: CAP, gain: 1.5, lift: -0.2, edge: true, whole: 3, glows: true });
  const lining = b.stuff({ ramp: LINING, gain: 1.0, lift: -0.05, takes: 0.35 });
  const apron = b.stuff({ ramp: APRON, gain: 1.35, lift: 0.0, whole: 3, edge: true });
  const boot = b.stuff({ ramp: BOOT, gain: 1.4, lift: 0.0, whole: 3, edge: true });
  const oak = b.stuff({ ramp: OAK, gain: 1.5, lift: 0.08, bold: 1.5 });
  const steel = b.stuff({ ramp: STEEL, gain: 1.6, lift: 0.14, least: 1, gloss: 0.84, shine: 1, bold: 1.8 });
  const black = b.stuff({ ramp: BLACK, takes: 0, bold: 1.2 });
  const fire = b.stuff({ ramp: FIRE7, takes: 0, glows: true, bold: 2.6, paint: (_u, _v, tn) => (x.eyes > 1.4 ? 5 : x.eyes > 0.7 ? 4 : 3) - tn });
  const [cf, cl, cu] = s.chest, [hf, hl, hu] = s.hips;
  // (his bones given way: a part's points go where its fall takes them)
  const F = (part: string, p: V3): V3 => (x.fall ? x.fall(part, p) : p);
  const rod = (name: string, m: number, p: V3, q: V3, r0: number, r1: number, r2: number, ref: V3): void => {
    const a = F(name, p), c = F(name, q);
    b.loft(name, m, along([{ p: a, x: r0, y: r0 }, { p: lerp3(a, c, 0.16), x: r1 * 1.1, y: r1 }, { p: lerp3(a, c, 0.8), x: r1, y: r1 }, { p: c, x: r2, y: r2 }], ref, 6, 30), { cap: [true, true] });
  };
  const knob = (part: string, p: V3, r: number, m = bone): void => { b.ball(`${part}k`, m, F(part, p), [r, 0, 0], [0, r, 0], [0, 0, r], 4, 6); };

  // --- THE LEGS: bare thigh bones, a warder's high boots ------------------------------------------------------------------------------------
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L', hip = left ? s.hipL : s.hipR, knee = left ? s.kneeL : s.kneeR, ank = left ? s.ankleL : s.ankleR, heel = left ? s.heelL : s.heelR, toe = left ? s.toeL : s.toeR;
    const sh = norm(sub(ank, knee)), fw = norm(sub(toe, heel)), kf = norm(add(sq(fw, norm(sub(knee, hip))), sq(fw, sh)));
    rod(`thigh${S}`, bone, hip, knee, 2.4, 1.5, 2.3, kf);
    knob(`thigh${S}`, at3(knee, kf, 0.4), 2.7);
    const B = (p: V3): V3 => F(`boot${S}`, p);
    b.loft(`boot${S}`, boot, along([{ p: B(lerp3(knee, ank, 0.2)), x: 4.4, y: 4.0, o: -0.5 }, { p: B(lerp3(knee, ank, 0.28)), x: 4.3, y: 3.9, o: -0.5 }, { p: B(lerp3(knee, ank, 0.34)), x: 3.5, y: 3.2, o: -0.5 }, { p: B(lerp3(knee, ank, 0.8)), x: 2.9, y: 2.6 }, { p: B(at3(ank, sh, 1.0)), x: 3.1, y: 2.7 }], kf, 6, 30), { cap: [true, true], dk: (i) => (i < 2 ? 0.08 : 0) });
    const up = sq(mul(sh, -1), fw), sd = cross(up, fw);
    const R = (p: V3, w: number, h: number): V3[] => [at3(p, sd, -w, up, -0.4), at3(p, sd, -w * 0.8, up, h), at3(p, sd, w * 0.8, up, h), at3(p, sd, w, up, -0.4)].map(B);
    b.loft(`foot${S}`, boot, [R(at3(heel, fw, -0.8), 2.2, 3.0), R(at3(heel, fw, 3), 2.7, 4.0), R(lerp3(heel, toe, 0.65), 3.1, 2.9), R(at3(toe, fw, 1.2), 2.4, 2.1), R(at3(toe, fw, 2.4), 1.2, 1.2)], { cap: [true, true] });
  }

  // --- THE TRUNK: hips, a spine, a cage of ribs, open before ---------------------------------------------------------------------------------
  {
    const P = (p: V3): V3 => F('pelvis', p);
    b.loft('pelvis', bone, along([{ p: P(at3(s.pelvis, hu, -2.6)), x: 2.6, y: 3.2 }, { p: P(at3(s.pelvis, hu, 0)), x: 3.8, y: 5.4 }, { p: P(at3(s.pelvis, hu, 3)), x: 3.4, y: 6.4 }], hf, 8), { cap: [true, true] });
    rod('spine', bone, at3(s.pelvis, hu, 2), at3(s.ribs, cu, -1), 1.8, 1.7, 1.9, hf);
    const top = at3(s.neck, cu, -2.5), low = at3(s.ribs, cu, -2.5), G = (p: V3): V3 => F('ribs', p);
    // (what is behind the ribs: the dark)
    b.loft('hollow', black, along([{ p: G(low), x: 4.2, y: 5.4 }, { p: G(lerp3(low, top, 0.55)), x: 5.0, y: 6.6 }, { p: G(top), x: 3.0, y: 5.0 }], cf, 8), { cap: [true, true] });
    for (let i = 0; i < 5; i++) {
      const k = i / 4, c = lerp3(top, low, 0.06 + k * 0.94), rx = [4.6, 6.0, 6.6, 6.3, 5.2][i], ry = [6.6, 8.0, 8.4, 7.8, 6.2][i];
      for (const S of [1, -1]) {
        const pts = [8, 34, 66, 100, 140].map((g) => G(at3(c, cf, Math.cos(g * D) * rx, cl, S * Math.sin(g * D) * ry, cu, -1.6 * Math.cos(g * D))));
        b.loft(`rib${i}${S}`, bone, along(pts.map((p) => ({ p, x: 1.05, y: 0.8 })), cu, 4, 45), { cap: [true, true] });
      }
    }
    b.loft('sternum', bone, along([{ p: G(at3(top, cf, 4.6)), x: 0.8, y: 1.8 }, { p: G(at3(lerp3(top, low, 0.7), cf, 6.6)), x: 0.8, y: 1.3 }], cf, 4, 45), { cap: [true, true] });
    for (const S of ['L', 'R'] as const) { const sd = S === 'L' ? s.shoulderL : s.shoulderR; rod(`collar${S}`, bone, at3(s.neck, cu, -2, cf, 3), at3(sd, cf, 0.6, cu, 0.6), 1.1, 1.1, 1.5, cu); }
    rod('neckbone', bone, at3(s.neck, cu, -3), fr.head.c, 1.7, 1.6, 1.6, cf);
  }

  // --- HIS APRON: oxblood leather, from the lowest rib to below the knee, torn at its hem -----------------------------------------------------------
  if (!x.fall || x.fall('apron', [0, 0, 1])[2] > 0) {
    const M = 7, rows: V3[][] = [];
    const kn = lerp3(s.kneeL, s.kneeR, 0.5), sh = lerp3(s.ankleL, s.ankleR, 0.5), front = Math.max(dot(sub(s.kneeL, s.pelvis), hf), dot(sub(s.kneeR, s.pelvis), hf));
    for (let i = 0; i <= 5; i++) {
      const k = i / 5, z = mixn(s.waist[2] + 2, Math.min(kn[2], s.pelvis[2] - 12) - 5, k);
      const c = i < 1 ? at3(s.waist, hu, 2) : lerp3(s.pelvis, lerp3(kn, sh, 0.1), clamp((k - 0.2) / 0.8) * 0.7);
      rows.push(Array.from({ length: M }, (_, j) => {
        const v = (j / (M - 1)) * 2 - 1, out = mixn(5.4, Math.max(5.5, front * 0.92 + 3.6), sm(k)) - 2.2 * v * v + (j % 2 ? -0.7 : 0.4) * k;
        const p = at3(c, hf, out, hl, v * mixn(5.2, 6.4, k));
        return F('apron', [p[0], p[1], Math.max(1.2, z - (i === 5 ? [0, 3.4, 0.6, 4.6, 1.4, 2.6, -1.4][j] : 0))]);
      }));
    }
    b.loft('apron', apron, rows, { open: true, back: lining, dk: (i, j) => (j % 2 ? -0.07 : 0.05) - (i === 0 ? 0.08 : 0) });
    b.loft('belt', boot, along([-1, -0.5, 0, 0.5, 1].map((v) => ({ p: F('apron', at3(at3(s.waist, hu, 1.6), hf, 6.0 - 2.6 * v * v, hl, v * 5.6)), x: 0.6, y: 1.3 })), hf, 4, 45), { cap: [true, true], dk: () => 0.1 });
  }

  // --- HIS ARMS: bare bone, two in the forearm; the hands closed ------------------------------------------------------------------------------------------
  const { butt, way, hand } = coshOf(fr);
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L', sd = left ? s.shoulderL : s.shoulderR, el = left ? s.elbowL : s.elbowR, h = left ? s.handL : s.handR;
    const fa = norm(sub(h, el)), wr = at3(h, fa, -3.2), ref = sq([0, 0, 1], fa), sdw = cross(fa, ref);
    knob(`arm${S}`, sd, 2.7);
    rod(`arm${S}`, bone, sd, el, 2.1, 1.45, 2.1, cu);
    knob(`arm${S}`, el, 2.2);
    for (const q of [1, -1]) rod(`fore${S}${q}`, bone, at3(el, sdw, q * 0.9), at3(wr, sdw, q * 0.8), 1.2, 0.95, 1.2, ref);
    // (a warder's cuff of iron on his right wrist)
    if (!left) b.loft('cuff', cap, along([{ p: F('foreR1', lerp3(el, wr, 0.5)), x: 2.7, y: 2.7 }, { p: F('foreR1', lerp3(el, wr, 0.92)), x: 2.2, y: 2.2 }], ref, 7), { cap: [true, true] });
    if (left) {
      const v = x.irons && x.irons.path.length && len(sub(x.irons.path[0], h)) < 4 ? norm(sub(x.irons.path[1] ?? x.irons.path[0], x.irons.path[0]), [0, 0, -1]) : [0, 0, 1] as V3;
      const ax = Math.abs(dot(v, fa)) > 0.85 ? sdw : v;
      grip(b, 'gl', bone, F('foreL1', h), ax, mul(fa, -1), 0.9, 1.05);
    } else grip(b, 'gr', bone, x.coshAt ? F('foreR1', h) : hand, way, mul(fa, -1), 1.3, 1.15);
  }

  // --- THE COSH: short, heavy, its head bound and studded ------------------------------------------------------------------------------------------------------
  {
    const r0 = sq([0, 0, 1], way), r1 = cross(way, r0), O = (h: number): V3 => at3(hand, way, h);
    b.loft('haft', oak, along([{ p: butt, x: 2.0, y: 2.0 }, { p: O(-3.4), x: 1.3, y: 1.3 }, { p: O(COSH.neck), x: 1.6, y: 1.6 }, { p: O(COSH.neck + 1.5), x: 2.4, y: 2.4 }], r0, 6), { cap: [true, true] });
    b.loft('mace', cap, along([{ p: O(COSH.neck), x: 2.4, y: 2.4 }, { p: O(COSH.neck + 2.4), x: COSH.r, y: COSH.r }, { p: O(COSH.long - 2.2), x: COSH.r + 0.4, y: COSH.r + 0.4 }, { p: O(COSH.long), x: 2.4, y: 2.4 }], r0, 8, 22), { cap: [true, true], dk: (_i, j) => (j % 2 ? 0.05 : -0.05) });
    for (const [h, o] of [[COSH.neck + 3.6, 0], [COSH.long - 3.2, 36]] as const) for (let i = 0; i < 5; i++) {
      const a = (i * 72 + o) * D, out = add(mul(r0, Math.cos(a)), mul(r1, Math.sin(a))), c = at3(O(h), out, COSH.r - 0.2), sd = cross(way, out);
      const base = [at3(c, way, 1.2, sd, 1.2), at3(c, way, 1.2, sd, -1.2), at3(c, way, -1.2, sd, -1.2), at3(c, way, -1.2, sd, 1.2)], tip = at3(c, out, 1.9);
      for (let j = 0; j < 4; j++) b.tri('studs', steel, base[j], base[(j + 1) % 4], tip);
    }
    b.block('stud0', steel, O(COSH.long + 0.6), mul(way, 1.6), mul(r0, 1.2), mul(r1, 1.2));
  }

  // --- HIS HEAD ---------------------------------------------------------------------------------------------------------------------------------------------------
  {
    const [f, l, u] = fr.head.r, hc = fr.head.c, H = (a: number, c: number, d: number): V3 => F('skull', at3(hc, f, a, l, c, u, d));
    const K = 1.3;
    const O = (cx: number, z: number, rx: number, ry: number, n = 10): V3[] => Array.from({ length: n }, (_, j) => { const a = ((j + 0.5) / n) * Math.PI * 2; return H((cx + Math.cos(a) * rx) * K, Math.sin(a) * ry * K, z * K); });
    b.loft('skull', face, [O(-0.6, -3.0, 2.6, 2.4), O(-0.4, -1.4, 4.4, 4.0), O(-0.4, 1.0, 5.2, 4.7), O(-0.4, 4.0, 4.6, 4.2)], { cap: [true, true] });
    // (the face: brow, cheekbones, the muzzle of teeth; the sockets big, a point of fire far back in each)
    b.loft('cheek', face, [[H(5.6, 4.3, 1.6), H(5.6, -4.3, 1.6), H(1, -5.0, 1.6), H(1, 5.0, 1.6)], [H(6.4, 3.8, -1.6), H(6.4, -3.8, -1.6), H(1, -4.9, -1.6), H(1, 4.9, -1.6)], [H(5.8, 2.8, -4.2), H(5.8, -2.8, -4.2), H(1, -3.0, -4.2), H(1, 3.0, -4.2)]], { cap: [true, true] });
    const teeth = b.stuff({ ramp: BONE, gain: 0.6, lift: 0.36, bold: 1.7, takes: 0.3, paint: (_u, v) => ((v * 5) % 1 < 0.34 ? [black, 2] : 0) });
    b.quad('teeth', teeth, H(7.0, 3.1, -4.3), H(6.9, 2.9, -6.7), H(6.9, -2.9, -6.7), H(7.0, -3.1, -4.3), 0, -1);
    for (const S of [1, -1]) {
      const c = [6.3, S * 2.45, 0.2] as const;
      const E = (r: number, o: number): V3[] => Array.from({ length: 8 }, (_, j) => { const a = ((j + 0.5) / 8) * Math.PI * 2; return H(c[0] + o - Math.abs(Math.sin(a) * r) * 0.12, c[1] + Math.sin(a) * r * 0.92, c[2] + Math.cos(a) * r * 1.05); });
      b.loft(`socket${S}`, black, [E(2.45, -0.6), E(2.3, 0.5)], { cap: [false, true] });
      if (x.eyes > 0.05) b.ball(`eye${S}`, fire, H(6.9, c[1], c[2] - 0.2), [0.7, 0, 0], [0, 0.7, 0], [0, 0, 0.7], 4, 6);
    }
    b.tri('nose', black, H(7.0, 0, -1.6), H(6.9, 0.85, -3.0), H(6.9, -0.85, -3.0));
    // (the jaw: hung from its hinge, never quite shut)
    const JP = (a: number, c: number, d: number): V3 => {
      const g = -(6 + 34 * x.jaw) * D, dx = a - 0.4, dz = d + 2.6;
      const p = at3(hc, f, 0.4 + dx * Math.cos(g) - dz * Math.sin(g), l, c + x.jaw * 0.8, u, -2.6 + dx * Math.sin(g) + dz * Math.cos(g));
      return F('jaw', p);
    };
    b.loft('jaw', face, [[JP(-0.6, 4.6, -2.0), JP(-0.6, 3.6, -2.0), JP(0.2, 3.6, -5.2), JP(-0.2, 4.6, -5.4)], [JP(4.6, 3.2, -5.7), JP(4.2, 2.2, -5.7), JP(4.0, 2.2, -8.0), JP(4.8, 3.1, -8.2)], [JP(6.0, 1.4, -5.9), JP(5.0, 1.0, -5.9), JP(5.0, 1.0, -8.6), JP(6.2, 1.4, -8.8)], [JP(6.0, -1.4, -5.9), JP(5.0, -1.0, -5.9), JP(5.0, -1.0, -8.6), JP(6.2, -1.4, -8.8)], [JP(4.6, -3.2, -5.7), JP(4.2, -2.2, -5.7), JP(4.0, -2.2, -8.0), JP(4.8, -3.1, -8.2)], [JP(-0.6, -4.6, -2.0), JP(-0.6, -3.6, -2.0), JP(0.2, -3.6, -5.2), JP(-0.2, -4.6, -5.4)]], { cap: [true, true], dk: () => -0.05 });
    b.quad('maw', black, H(4.6, 2.8, -4.4), H(4.6, -2.8, -4.4), JP(4.4, -2.6, -6.4), JP(4.4, 2.6, -6.4));
    // (THE WIRE that ties it up: from under the cap down before the ears and under the chin)
    if (x.wire) for (const o of [0]) {
      const pts = [H(2.6 + o * 0.6, 5.4, 4.0), H(3.0 + o, 5.7, 0), JP(3.0 + o, 4.6, -5.0), JP(3.4 + o, 3.0, -9.0), JP(3.4 + o, 0, -9.7), JP(3.4 + o, -3.0, -9.0), JP(3.0 + o, -4.6, -5.0), H(3.0 + o, -5.7, 0), H(2.6 + o * 0.6, -5.4, 4.0)];
      b.loft(`wire${o}`, cap, along(pts.map((p) => ({ p, x: 0.42, y: 0.42 })), f, 4, 45), { cap: [true, true] });
    }
    // THE CAP: a warder's, of iron: a riveted band, a broad flat lid tipped a little forward, a short straight peak
    const C = (a: number, c: number, d: number): V3 => F('cap', at3(hc, f, (a - 0.4 + (d - 3) * 0.1) * K, l, c * K, u, (d + 1.2 - a * 0.05) * K));
    const Q = (z: number, rx: number, ry: number): V3[] => Array.from({ length: 12 }, (_, j) => { const a = ((j + 0.5) / 12) * Math.PI * 2; return C(Math.cos(a) * rx, Math.sin(a) * ry, z); });
    b.loft('band', lid, [Q(1.6, 5.7, 5.2), Q(5.6, 5.9, 5.4)], { dk: (_i, j) => (j % 2 ? 0.03 : -0.04) });
    b.loft('lid', lid, [Q(5.2, 5.9, 5.4), Q(5.3, 6.6, 6.1), Q(6.6, 6.6, 6.1), Q(6.6, 5.4, 4.9), Q(5.6, 5.2, 4.7), Q(5.7, 0.1, 0.1)], { cap: [false, false], dk: (i) => (i === 1 ? 0.06 : i === 2 ? 0.1 : i >= 3 ? -0.14 : 0) });
    b.loft('peak', lid, [[C(4.6, 4.6, 2.9), C(6.0, 2.6, 2.9), C(6.4, 0, 2.9), C(6.0, -2.6, 2.9), C(4.6, -4.6, 2.9)], [C(6.6, 4.8, 1.9), C(8.9, 2.6, 1.8), C(9.5, 0, 1.8), C(8.9, -2.6, 1.8), C(6.6, -4.8, 1.9)]], { open: true, dk: () => 0.05 });
    for (const v of [-60, -20, 20, 60, 180]) b.block('rivet', steel, C(Math.cos(v * D) * 6.1, Math.sin(v * D) * 5.6, 4.0), mul(f, 0.5), mul(l, 0.5), mul(u, 0.5));
  }

  // --- THE CLOAK --------------------------------------------------------------------------------------------------------------------------------------------------
  const { keys, skin } = fr.cloak;
  if (skin) b.loft('skin', lining, skin, { open: true });
  keys.forEach((k, i) => key(b, `key${i}`, METAL[k.m], k.c, k.d, k.n, k.L, k.seed, (hash(k.seed, 3, 9) - 0.5) * 0.1));

  // --- THE VAULT'S KEY on his breastbone, on a loop of wire; or up in his left hand, turned over; or spinning where he was ----------------------------------------------
  if (x.last) {
    const { c, turn: g, over } = x.last, a = heading2(g), d = norm(add(mul([0, 0, -1], 1 - over), mul(a, over)));
    key(b, 'vault', brass, c, d, over > 0.6 ? [0, 0, 1] : cross(a, [0, 0, 1]), 24, 1, 0.2);
  } else {
    const hang = F('ribs', at3(lerp3(s.neck, s.ribs, 0.42), cf, 8.2)), up = at3(s.handL, [0, 0, 1], 1.6);
    const c = lerp3(hang, up, x.lift), d = norm(lerp3([0.08, 0, -1], turn([0.5, 0, 0.86], [0, 0, 1], x.over), x.lift));
    key(b, 'vault', brass, c, d, turn(cf, norm(d), x.over * (1 - x.lift)), 15, 1, 0.12);
    if (!x.fall) for (const S of [1, -1]) b.loft(`loop${S}`, brass, along([at3(s.neck, cf, 3.6, cl, S * 4, cu, 0.5), at3(lerp3(s.neck, s.ribs, 0.12), cf, 6.4, cl, S * 2.6), c].map((p) => ({ p, x: 0.45, y: 0.45 })), cf, 4), { cap: [true, true] });
  }

  // --- HIS IRONS ------------------------------------------------------------------------------------------------------------------------------------------------------
  if (x.irons) {
    chain(b, 'link', steel, x.irons.path, [0, 0, 1]);
    x.irons.cuffs.forEach(([c, ax, to], i) => shackle(b, `shackle${i}`, steel, c, ax, to));
  }
  if (torch) b.glows.push({ a: torch, b: add(torch, [0, 0, 24]), r: 46, k: 1.05 });
  void butt;
  return b;
}
const heading2 = (deg: number): V3 => [Math.cos(deg * D), Math.sin(deg * D), 0];

/** A stage seen at his size (TA_K). */
export function smaller(whole: ReturnType<typeof stage>): ReturnType<typeof stage> {
  return Object.assign(Object.create(whole) as typeof whole, { at: (p: V3) => whole.at(mul(p, TA_K)), near: (p: V3) => whole.near(mul(p, TA_K)) });
}

/** HIM, one moment, from one side. */
export function paintTa(fr: TaFrame, view: PaintView): { px: Px; ax: number; ay: number; at: (p: V3) => [number, number]; b: Solid7; names: readonly string[]; piece: Int32Array; stuff: Int32Array } {
  const { w: W, h: H, ax, ay } = TA_CANVAS, st = smaller(stage(view, ax, ay, TA_CANVAS));
  // THE TORCH: always to the picture's right, a little nearer than he is, at the height of his breast
  const [x0] = st.at([0, 0, 0]), y0 = st.at([0, 0, 0])[1];
  const rx = norm([st.at([1, 0, 0])[0] - x0, st.at([0, 1, 0])[0] - x0, 0]), tw = norm([st.at([1, 0, 0])[1] - y0, st.at([0, 1, 0])[1] - y0, 0]);
  const b = solidOf(fr, add(add(mul(rx, 44), mul(tw, 4)), [fr.s.pelvis[0], fr.s.pelvis[1], 26]));
  const dr = paint7(b, st, [], W, H, null);
  edge(dr.px, ENEMY_RIM);
  return { px: dr.px, ax, ay, at: (p) => st.at(p) as [number, number], b, names: dr.names, piece: dr.piece, stuff: dr.stuff };
}
void ring;
