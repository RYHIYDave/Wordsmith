// NEW ENEMIES FOR THE KING'S CISTERN (floor 12), as solids of flat pieces under one light from the upper left (art/anew_solid.ts). Pictures first: nothing of the game shows them.
//   THE VOICE EEL (small, in crowds): an eel out of the drowned pipes that has swallowed a jar whole: the stolen voice in it shines through its belly.
//   THE JAR SLINGER (medium, throws): the King keeps his voice in a jar. A rack of other people's on his back, one of them in his sling, his mouth bound, round his neck a knot of rats' tails.
//   THE CULVERT CRAB (large): blind-pale, as big as a cart; for a shell it wears a piece of the sewer: a pipe's mouth torn out of the wall with its ring of stones. Rats live in it behind the grate.
// Places: s forward, l to the left, u up, in dots (a hero is 58 high).
import { Px } from '../engine/px';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import type { Drawn7 } from './anew_solid';
import { edge, hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { stage } from './skin';
import type { PaintView, Stage } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const D = Math.PI / 180;
const X: V3 = [1, 0, 0], Y: V3 = [0, 1, 0], Z: V3 = [0, 0, 1];
const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
const mixn = (a: number, b: number, k: number): number => a + (b - a) * k;
const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => { let p = add(c, mul(x, a)); if (y) p = add(p, mul(y, b)); if (z) p = add(p, mul(z, d)); return p; };
const sq = (a: V3, to: V3): V3 => norm(sub(a, mul(to, dot(a, to))), norm(cross(to, Math.abs(to[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])));
const turn = (v: V3, k: V3, deg: number): V3 => { const c = Math.cos(deg * D), s = Math.sin(deg * D); return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c))); };
const sm = (k: number): number => k * k * (3 - 2 * k);
const noise = (x: number, y: number, s: number): number => { const i = Math.floor(x), j = Math.floor(y), a = sm(x - i), c = sm(y - j); return mixn(mixn(hash(i, j, s), hash(i + 1, j, s), a), mixn(hash(i, j + 1, s), hash(i + 1, j + 1, s), a), c); };

// --- WHAT THEY ARE MADE OF: seven tones each, darkest first ---
/** A jar's glass: the floor's own green. */
const GLASS = ramp7('#0c1c26', '#12333a', '#1c504c', '#2f7560', '#58a07a', '#9ccc9c', '#eafadc');
/** The same with the light behind it. */
const WARM = ramp7('#3a1a2c', '#6e3430', '#a85a34', '#d8903c', '#f4bc58', '#ffe08c', '#fff6cc');
const FLAME = ramp7('#a01860', '#e02c74', '#ff5a80', '#ff9a58', '#ffc848', '#ffe88c', '#fffce4');
const HONEY = ramp7('#5a2428', '#96442a', '#cc6e2c', '#ee9c38', '#fcc458', '#ffe490', '#fffad8');
const SKIN = ramp7('#1e1230', '#3c2642', '#68465a', '#987070', '#c49c88', '#e4c6a8', '#f8ead0');
const LINEN = ramp7('#1c1834', '#383250', '#5e566c', '#8c8488', '#b8b0a4', '#dcd4bc', '#f8f2da');
const OILSKIN = ramp7('#0a0e28', '#141c40', '#22305c', '#344a7a', '#4e6c98', '#7c9ab8', '#b8ced8');
const TROUSER = ramp7('#0e0a20', '#1a1430', '#2c2244', '#423458', '#5c4c6e', '#807090', '#b0a4b8');
const TAIL = ramp7('#2a1028', '#4e2038', '#7c3a4c', '#a85c62', '#cc8880', '#e8b4a4', '#fae0d0');
const WOOD = ramp7('#160a20', '#2e182c', '#50303a', '#7a4e46', '#a47858', '#cca478', '#eed4a8');
const ROPE = ramp7('#1e1426', '#3c2c3a', '#625048', '#8c765c', '#b49e78', '#d8c69c', '#f4eacc');
const CORK = ramp7('#1e1020', '#3e2430', '#68443e', '#946a50', '#be946c', '#e0be92', '#f8e6c4');
const SHELL = ramp7('#20163a', '#42305a', '#70547a', '#a48498', '#d0b8b8', '#ecdccc', '#fdf8ea');
const JOINT = ramp7('#1a0c2c', '#36183e', '#5c2a50', '#86445e', '#ac6a70', '#d09a90', '#f0cec0');
const HORN = ramp7('#0e0a24', '#1a1638', '#2c2850', '#46426c', '#6a688e', '#9a9cb8', '#d4d8e0');
const BRICK = ramp7('#170c20', '#2a162e', '#45233a', '#663647', '#8c5052', '#b47662', '#dca684');
const STONE = ramp7('#1c1630', '#332a48', '#544660', '#7c6a78', '#a69290', '#ccbaa8', '#eee2c8');
const IRON = ramp7('#0c0c22', '#191a36', '#2c2e50', '#464a6c', '#686e8c', '#9aa2b4', '#d8dcdc');
const MOSS = ramp7('#0c1a20', '#14302c', '#224c38', '#3a6c40', '#5e9050', '#92b66c', '#d0dca0');
const EEL = ramp7('#0a1020', '#121e32', '#1e3244', '#304c56', '#4c6c68', '#82a088', '#dce8cc');
const EELBELLY = ramp7('#2c1830', '#4e3046', '#7e5660', '#aa847c', '#cfb09a', '#e8d4b6', '#f8f0d8');
const FIN = ramp7('#180e2c', '#301c46', '#503060', '#78486e', '#a26c80', '#cc9c98', '#f0d2be');
const BLACK = ramp7('#0a0518', '#0a0518', '#0e081c', '#120a22', '#160e28', '#1c122e', '#221834');

// --- TOOLS ---
const limb = (b: Solid7, nm: string, m: number, ps: readonly { p: V3; x: number; y: number }[], ref: V3, n = 7, turn0 = 20, dk?: (i: number, j: number) => number): void => b.loft(nm, m, along(ps, ref, n, turn0), { cap: [true, true], dk });
const spike = (b: Solid7, nm: string, m: number, a: V3, t: V3, r: number, n = 5, dk = 0): void => { const w = norm(sub(t, a)), x = sq([0.3, 0.2, 1], w), y = cross(w, x); b.loft(nm, m, [ring(a, mul(x, r), mul(y, r), n), ring(lerp3(a, t, 0.55), mul(x, r * 0.62), mul(y, r * 0.62), n), ring(t, mul(x, 0.12), mul(y, 0.12), n)], { dk: () => dk }); };
/** A hand closed round a bar: at `g` along `ax`, come to from `from`. */
function grip(b: Solid7, nm: string, m: number, g: V3, ax: V3, from: V3, r: number, big: number): void {
  const o = sq(from, ax), t = cross(ax, o), P = (deg: number, k: number, h: number): V3 => at3(g, o, Math.cos(deg * D) * k, t, Math.sin(deg * D) * k, ax, h);
  const pal = (deg: number, wd: number): V3[] => [P(deg, r + 0.1, -wd), P(deg, r + 0.1, wd), P(deg, r + 2.6 * big, wd * 0.86), P(deg, r + 2.6 * big, -wd * 0.86)];
  b.loft(`${nm}palm`, m, [pal(-60, 2.2 * big), pal(0, 3.0 * big), pal(58, 3.0 * big)], { cap: [true, true], dk: () => 0.04 });
  for (let i = 0; i < 4; i++) {
    const h = (i - 1.5) * 1.6 * big, pts = [40, 100, 156, [214, 230, 224, 204][i]].map((deg, j) => P(deg, r + [2.1, 1.9, 1.5, 1.1][j] * (big * 0.8), h - j * 0.45));
    b.loft(`${nm}f${i >> 1}`, m, along(pts.map((p, j) => ({ p, x: (1.0 - j * 0.09) * big, y: (0.86 - j * 0.07) * big })), ax, 5, 36), { cap: [true, true], dk: (k) => (k === 0 ? 0.1 : 0) - (i % 2) * 0.05 });
  }
  const th = [P(-48, r + 2.1 * big, 1.9 * big), P(-104, r + 1.6 * big, 3.4 * big), P(-160, r + 1.1 * big, 3.9 * big)];
  b.loft(`${nm}th`, m, along(th.map((p, j) => ({ p, x: (1.2 - j * 0.22) * big, y: (1.1 - j * 0.2) * big })), ax, 5, 36), { cap: [true, true] });
}
/** The elbow (or knee) between two ends, its bones `a1` and `a2` long, standing out toward `way`. */
const bent = (a: V3, c: V3, a1: number, a2: number, way: V3): V3 => { const l = sub(c, a), d = Math.min(len(l), a1 + a2 - 0.05), w = norm(l), n = (a1 * a1 - a2 * a2 + d * d) / (2 * d); return at3(a, w, n, sq(way, w), Math.sqrt(Math.max(0, a1 * a1 - n * n))); };

// =================================================================== THE VOICE EEL
/** Its back's own line from the tail's tip to behind the mouth: each place and how thick it is there; which of them the swallowed jar is at (a number between two places); how wide its mouth stands. */
export interface VePose { line: readonly (readonly [number, number, number, number])[]; lump: number; gape: number; wave: number }
export const VE_REST: VePose = {
  line: [[-52, -12, 1.6, 0.7], [-51, -1, 1.9, 1.6], [-45, 10, 2.4, 2.4], [-35, 14, 3, 3.2], [-26, 7, 3.6, 3.8], [-20, -5, 4.1, 4.3], [-11, -13, 4.4, 4.5], [0, -11, 4.8, 4.6], [7, -3, 7.5, 4.6], [8, 2.5, 13, 5], [6.5, 3.4, 19.4, 6.9], [3, 2, 25.8, 7.1], [-0.5, 0.4, 32.6, 4.7], [1, 0, 39.4, 3.9], [7, 0, 42.6, 4.3], [13.4, 0, 40.4, 4.9]],
  lump: 10.5, gape: 1, wave: 0,
};
export function buildVe(q: VePose, eye: V3 = norm([1, 0, 0.5])): Solid7 {
  const b = new Solid7();
  b.fire = FLAME; b.deepSeams = true; b.parted = true;
  // (the line made smooth: four places between each two)
  const cat = (a: number, c: number, d: number, e: number, k: number): number => 0.5 * (2 * c + (d - a) * k + (2 * a - 5 * c + 4 * d - e) * k * k + (3 * c - a - 3 * d + e) * k ** 3), Q = q.line, PER = 3, M = (Q.length - 1) * PER;
  const pt = (i: number): { p: V3; r: number } => { const n = Math.min(Q.length - 2, Math.floor(i / PER)), k = i / PER - n, g = (c: number): number => cat(Q[Math.max(0, n - 1)][c], Q[n][c], Q[n + 1][c], Q[Math.min(Q.length - 1, n + 2)][c], k); return { p: [g(0), g(1), g(2)], r: g(3) }; };
  const P = Array.from({ length: M + 1 }, (_, i) => pt(i)), tan = P.map((_, i) => norm(sub(P[Math.min(M, i + 1)].p, P[Math.max(0, i - 1)].p)));
  // (which way its back is at each place: up at the tail, carried along without a twist)
  const bk: V3[] = []; let was: V3 = Z; for (const t of tan) { was = sq(was, t); bk.push(was); }
  const lf = bk.map((u, i) => cross(u, tan[i])), N = 14, li = q.lump * PER, l0 = Math.floor(li), at = lerp3(P[l0].p, P[l0 + 1].p, li - l0), ld = tan[l0];
  const R = (i: number, grow = 0): V3[] => Array.from({ length: N }, (_, j) => { const g = (j / N) * 2 * Math.PI, c = Math.cos(g), s = Math.sin(g), r = P[i].r + grow; return at3(P[i].p, bk[i], c * r * (c > 0 ? 1.04 : 0.94), lf[i], s * r); });
  const lit = b.stuff({ ramp: WARM, takes: 0 });
  /** (the jar in it, seen through its skin: bright where one looks straight at it; its ribs stand dark before it) */
  const jarWide = (a: number): number => (a < -7.6 || a > 8.4 ? 0 : a < -6.6 ? 3.4 : a < 1.6 ? 4.3 : a < 4 ? mixn(4.3, 1.9, (a - 1.6) / 2.4) : a < 6 ? 1.8 : 2.7);
  const through = (own: number) => (_u: number, _v: number, t: number, p: V3): number | readonly [number, number] => {
    const flat = (w: V3): V3 => sub(w, mul(eye, dot(w, eye))), ax = flat(ld), e = flat(sub(p, at)), k = dot(e, ax) / (dot(ax, ax) || 1), d = len(sub(e, mul(ax, k))), w = jarWide(k), near = Math.hypot(Math.max(0, d - 3.4), Math.max(0, Math.abs(k) - 6));
    if (w && d < w) return [lit, k > 6 ? 2 : clamp((d < w * 0.5 && k < 1 ? 6 : d < w * 0.8 ? 5 : 4) - (own ? 0 : 1), 0, 6)];
    return near < 1.5 ? [lit, own || t > 3 ? 2 : 1] : near < 2.5 ? [lit, t > 3 ? 1 : 0] : 0;
  };
  const back = b.stuff({ ramp: EEL, gain: 1.55, lift: -0.15, gloss: 0.975, shine: 1, whole: 4, least: 1, paint: through(0), takes: 0 }), belly = b.stuff({ ramp: EELBELLY, gain: 1.4, lift: 0, whole: 3, least: 1, paint: through(1), takes: 0 }), head = b.stuff({ ramp: EEL, gain: 1.5, lift: -0.12, gloss: 0.975, shine: 1, whole: 3, least: 1, takes: 0.4 });
  const fin = b.stuff({ ramp: FIN, gain: 1.3, lift: 0.02, bold: 1.3, whole: 3, least: 1 }), lip = b.stuff({ ramp: EELBELLY, gain: 1.2, lift: 0.08, bold: 1.3, least: 2 }), tooth = b.stuff({ ramp: LINEN, gain: 1, lift: 0.24, bold: 1.6, least: 4, takes: 0 }), pink = b.stuff({ ramp: FLAME, takes: 0, glows: true, paint: (u, _v, t) => clamp(Math.round(u), 0, 6) - t });
  // --- ITS BODY: one long skin, dark above, pale below ---
  const rings = P.map((_, i) => R(i)), cut = M - 6;
  for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) { const k = (j + 1) % N, g = Math.abs(((j + 0.5) / N) * 360 - 180), low = g < 52; b.quad(low ? 'belly' : 'body', low ? belly : i >= cut ? head : back, rings[i][j], rings[i + 1][j], rings[i + 1][k], rings[i][k], 0, -1, [i / M, j / N, (i + 1) / M, (j + 1) / N]); }
  // --- its fin: one frill from behind its head all down its back and round its tail ---
  {
    const a = 1, z = M - 11, row = (k: number): V3[] => Array.from({ length: z - a + 1 }, (_, n) => { const i = a + n, e = n / (z - a), tall = (e < 0.12 ? mixn(3.4, 5, e / 0.12) : mixn(5, 3.4, (e - 0.12) / 0.7)) * (e > 0.86 ? (1 - e) / 0.14 : 1) * (n % 2 ? 0.76 : 1.06); return at3(P[i].p, bk[i], P[i].r * 0.8 + tall * k, lf[i], Math.sin(n * 0.9 + q.wave) * 0.9 * k, tan[i], -1.6 * k); });
    const [lo, hi] = [row(0), row(1)]; for (let n = 0; n + 1 < lo.length; n++) b.quad('fin', fin, lo[n], hi[n], hi[n + 1], lo[n + 1], n % 2 ? -0.08 : 0.06, fin);
    const under = (k: number): V3[] => Array.from({ length: 11 }, (_, n) => at3(P[n].p, bk[n], -P[n].r * 0.5 - (n < 2 ? 1 : 1 - n / 11) * 1.2 * k, lf[n], 0, tan[n], -1.4 * k)), [u0, u1] = [under(0), under(1)]; for (let n = 0; n < 10; n++) b.quad('finlow', fin, u0[n], u1[n], u1[n + 1], u0[n + 1], -0.05, fin);
    for (const s of [1, -1]) { const i = M - 9, c = P[i], g = (f: number, l: number, u: number): V3 => at3(c.p, tan[i], f, lf[i], s * l, bk[i], u); b.loft(`side${s}`, fin, [[g(1.6, 4.4, 0), g(-2.4, 4.6, -1)], [g(-1.4, 8.4, 1.4), g(-4.6, 7.6, -0.6)], [g(-6, 10.4, 1.6), g(-7, 9.4, 0.4)]], { open: true, back: fin, dk: (k) => (k ? -0.05 : 0.05) }); }
  }
  // --- ITS HEAD: no jaw: a round mouth, its lip a thick ring, teeth inward all round, light in the throat; behind it four gills, each a pink slit ---
  {
    const e = P[M], t = tan[M], u = bk[M], l = lf[M], g = q.gape, O = (d: number, r: number): V3[] => Array.from({ length: N }, (_, j) => { const a = (j / N) * 2 * Math.PI; return at3(e.p, u, Math.cos(a) * r, l, Math.sin(a) * r, t, d - Math.cos(a) * 1.1); });
    b.loft('lip', lip, [O(-0.2, 5.5), O(1, 5.9 + g * 0.9), O(2.8, 5.8 + g * 1.1), O(3.2, 4.7 + g)], { dk: (i) => [-0.16, 0, -0.06][i] });
    const first = b.tris.length; b.loft('throat', pink, [O(3.1, 4.8 + g), O(1.2, 3.9 + g * 0.6), O(-1, 2.2), O(-1.2, 0.2)]); for (let i = first; i < b.tris.length; i++) { const c = [0, 2, 4][Math.floor((i - first) / (2 * N))]; (b.tris[i] as { uv: readonly number[] }).uv = [c, 0, c, 0, c, 0]; }
    for (let j = 0; j < 9; j++) { const a = ((j + 0.5) / 9) * 2 * Math.PI, w = (r: number, d: number): V3 => at3(e.p, u, Math.cos(a) * r, l, Math.sin(a) * r, t, d - Math.cos(a) * 1.1); spike(b, 'teeth', tooth, w(5 + g * 0.9, 2.7), w(2.6 + g * 0.5, 2.6), 0.95, 4); }
    for (const s of [1, -1]) {
      for (let k = 0; k < 4; k++) { const i = M - 4 - k, c = P[i], a = (v: number, f: number): V3 => at3(c.p, bk[i], Math.cos(v * D) * (c.r + 0.25), lf[i], s * Math.sin(v * D) * (c.r + 0.25), tan[i], f); const n0 = b.tris.length; b.quad(`gill${s}${k}`, pink, a(66, 0.3), a(66, -0.55), a(108, -1), a(108, 0.1), 0, pink); for (let m = n0; m < b.tris.length; m++) (b.tris[m] as { uv: readonly number[] }).uv = [1, 0, 1, 0, 1, 0]; }
      const i = M - 1, c = P[i], ey = at3(c.p, bk[i], c.r * 0.72, lf[i], s * c.r * 0.7); const n1 = b.tris.length; b.ball(`eye${s}`, pink, ey, mul(tan[i], 1.2), mul(lf[i], 1.1), mul(bk[i], 1.1), 4, 6); for (let m = n1; m < b.tris.length; m++) (b.tris[m] as { uv: readonly number[] }).uv = [3, 0, 3, 0, 3, 0];
    }
  }
  b.glows.push({ a: at, b: at3(at, ld, 5), r: 6, k: 0.5 });
  return b;
}

// =================================================================== A JAR OF THE CISTERN'S (the slinger's, the crab's)
interface JarM { glass: number; honey: number; cork: number; rim: number }
function jar(b: Solid7, nm: string, M: JarM, foot: V3, ax: V3, r: number, h: number, on: boolean): void {
  const x = sq(X, ax), y = cross(ax, x), R = (d: number, k: number): V3[] => ring(at3(foot, ax, d), mul(x, k), mul(y, k), 9, undefined, 20), m = on ? M.honey : M.glass;
  b.loft(nm, m, [R(0, r * 0.86), R(0.8, r), R(h * 0.62, r), R(h * 0.78, r * 0.72), R(h * 0.84, r * 0.58)], { cap: [true, false] });
  if (on) { const T = b.tris.length - 9 * 2 * 4 - 9; for (let i = 0; i < 4; i++) for (let j = 0; j < 18; j++) (b.tris[T + i * 18 + j] as { uv: readonly number[] }).uv = [[3, 5, 4, 2][i], 0, [3, 5, 4, 2][i], 0, [3, 5, 4, 2][i], 0]; }
  b.loft(`${nm}l`, M.rim, [R(h * 0.82, r * 0.62), R(h * 0.84, r * 0.76), R(h * 0.9, r * 0.76)], {});
  b.loft(`${nm}c`, M.cork, [R(h * 0.88, r * 0.62), R(h, r * 0.66)], { cap: [false, true] });
}
const jarStuffs = (b: Solid7): JarM => ({
  glass: b.stuff({ ramp: GLASS, gain: 1.5, lift: -0.1, gloss: 0.94, shine: 2, whole: 2, least: 1 }),
  honey: b.stuff({ ramp: HONEY, glows: true, takes: 0, gain: 1, paint: (u, _v, t) => clamp(Math.round(u) + (t >= 4 ? 1 : t <= 1 ? -1 : 0), 0, 6) - t }),
  cork: b.stuff({ ramp: CORK, gain: 1.3, lift: 0 }), rim: b.stuff({ ramp: GLASS, gain: 1.2, lift: 0.1, least: 2 }),
});

// =================================================================== THE JAR SLINGER
export interface JsPose { hip: V3; waist: V3; chest: V3; neck: V3; head: V3; yaw: number; nod: number; footL: V3; footR: V3; toeL: number; toeR: number; fistL: V3; fistR: V3; elL: V3; elR: V3; /** How far the jar's foot hangs from his fist, and which way; 0: no jar in the sling. */ load: number; hang: V3 }
export const JS_REST: JsPose = { hip: [-4, 0, 27.5], waist: [-2, 0, 33.5], chest: [3, 0, 43.5], neck: [8, 0, 49.5], head: [12.4, 0, 54], yaw: 4, nod: 2, footL: [-3, 11, 0], footR: [5, -11, 0], toeL: 22, toeR: -16, fistL: [10.5, 7.4, 40.5], fistR: [8, -19, 32], elL: [-0.5, 1, -0.5], elR: [-0.9, -0.7, 0.1], load: 25, hang: [0.3, -0.62, -1] };
export function buildJs(q: JsPose): Solid7 {
  const b = new Solid7();
  b.fire = HONEY; b.deepSeams = true; b.parted = true;
  const skin = b.stuff({ ramp: SKIN, gain: 1.55, lift: -0.04, edge: true, whole: 4, least: 1 }), face = b.stuff({ ramp: SKIN, gain: 1.3, lift: 0.04, whole: 2, least: 1 }), linen = b.stuff({ ramp: LINEN, gain: 1.4, lift: 0.02, edge: true, whole: 3 }), oil = b.stuff({ ramp: OILSKIN, gain: 1.45, lift: -0.06, edge: true, whole: 5, gloss: 0.97, shine: 1 });
  const trous = b.stuff({ ramp: TROUSER, gain: 1.3, lift: -0.02, whole: 4 }), tail = b.stuff({ ramp: TAIL, gain: 1.3, lift: 0.02, bold: 1.4, whole: 2 }), wood = b.stuff({ ramp: WOOD, gain: 1.35, lift: 0, edge: true, bold: 1.3 }), rope = b.stuff({ ramp: ROPE, gain: 1.2, lift: 0.04, bold: 2.4 }), black = b.stuff({ ramp: BLACK, takes: 0 }), hair = b.stuff({ ramp: HORN, gain: 1.2, lift: -0.14, whole: 3 }), pink = b.stuff({ ramp: FLAME, takes: 0 });
  const J = jarStuffs(b), hand = b.stuff({ ramp: SKIN, gain: 1.35, lift: 0.02, bold: 1.3, least: 1 });
  // --- legs: lean, trousers rolled at the knee, his feet bound in linen ---
  for (const [S, sg, ft, toe] of [['L', 1, q.footL, q.toeL], ['R', -1, q.footR, q.toeR]] as const) {
    const a = at3(q.hip, Y, sg * 4, Z, -1), an = at3(ft, Z, 4), k = bent(a, an, 13.6, 14.4, [1, sg * 0.25, 0]), F = turn(X, Z, toe), L = cross(Z, F);
    limb(b, `leg${S}`, trous, [{ p: at3(a, Z, 2), x: 5.4, y: 5 }, { p: lerp3(a, k, 0.5), x: 5, y: 4.6 }, { p: k, x: 4.4, y: 4.2 }, { p: lerp3(k, an, 0.3), x: 4.6, y: 4.4 }], F, 8, 20, (i, j) => [0.04, -0.04, 0.03, -0.05, 0, 0.03, -0.03, 0][j] + (i === 2 ? 0.06 : 0));
    limb(b, `shin${S}`, skin, [{ p: lerp3(k, an, 0.2), x: 3.1, y: 2.9 }, { p: lerp3(k, an, 0.5), x: 3.2, y: 2.9 }, { p: an, x: 2.1, y: 2 }], F, 7);
    limb(b, `bind${S}`, linen, [{ p: lerp3(k, an, 0.66), x: 3.0, y: 2.8 }, { p: lerp3(k, an, 0.84), x: 2.9, y: 2.7 }, { p: at3(an, Z, -1.6), x: 2.9, y: 2.8 }], F, 7, 20, (i) => (i ? -0.08 : 0.05));
    const g: V3 = [ft[0], ft[1], ft[2]], sole = (d: number, w: number, h: number): V3[] => [at3(g, F, d, L, -w), at3(g, F, d, L, w), at3(g, F, d, L, w * 0.7, Z, h), at3(g, F, d, L, -w * 0.7, Z, h)];
    b.loft(`foot${S}`, linen, [sole(-3.4, 2, 3), sole(0, 2.6, 4.6), sole(4.5, 3, 3.2), sole(8.6, 2.2, 1.5)], { cap: [true, true], dk: (i) => [0, -0.06, 0.04][i] });
  }
  // --- his trunk: bare, lean; over it a long sleeveless coat of oilskin, open before, a rope round it ---
  const spine = norm(sub(q.chest, q.waist)), fw = sq(X, spine), box = (e: number) => (_i: number, deg: number): number => { const c = Math.abs(Math.cos(deg * D)), v = Math.abs(Math.sin(deg * D)); return (c ** e + v ** e) ** (-1 / e); };
  const body = [{ p: q.hip, x: 5.4, y: 7.2 }, { p: q.waist, x: 5, y: 6.6 }, { p: lerp3(q.waist, q.chest, 0.55), x: 6.2, y: 8.2 }, { p: q.chest, x: 6.6, y: 9.6 }, { p: lerp3(q.chest, q.neck, 0.55), x: 5, y: 7.4 }, { p: q.neck, x: 3.2, y: 3.4 }];
  b.loft('flesh', skin, along(body, X, 14, 10, box(2.3)), { cap: [true, true] });
  {
    const N = 16, open = 26, sec = (c: V3, rx: number, ry: number, gap: number, up: V3, f = 0): V3[] => { const x = sq(X, up), y = cross(up, x); return Array.from({ length: N }, (_, j) => { const g = mixn(gap, 360 - gap, j / (N - 1)) * D, k = 1 + f * [1, -0.5, -1, 0.5][j % 4]; return at3(c, x, Math.cos(g) * rx * k, y, Math.sin(g) * ry * k); }); };
    const rows = [sec(at3(q.chest, spine, 4.6), 6.4, 9.4, open + 8, spine), sec(q.chest, 8, 10.9, open, spine), sec(lerp3(q.waist, q.chest, 0.5), 7.4, 9.6, open - 4, spine), sec(q.waist, 6.6, 8.2, open - 6, spine), sec(at3(q.hip, Z, -2), 8, 9.6, open + 4, Z, 0.04), sec(at3(q.hip, Z, -9, X, -1), 9.4, 11, open + 12, Z, 0.07), sec(at3(q.hip, Z, -14.5, X, -2), 10.4, 12, open + 18, Z, 0.1).map((p, j) => at3(p, Z, [0, 1.6, -0.6, 1][j % 4]))];
    b.loft('coat', oil, rows, { open: true, back: black, dk: (i, j) => (i > 2 ? [0.05, -0.03, -0.08, 0.02][j % 4] * (0.4 + (i - 2) * 0.3) : 0) });
    b.loft('belt', rope, [[1.5, 1.05], [0, 1.16], [-1.6, 1.05]].map(([u, k]) => ring(at3(q.waist, spine, u - 0.5), mul(fw, 6.7 * k), mul(Y, 8.3 * k), 12)), {});
    spike(b, 'beltend', rope, at3(q.waist, fw, 7.4, Y, 2, Z, -0.5), at3(q.waist, fw, 9.4, Y, 2.6, Z, -9), 1.2);
  }
  // --- his arms ---
  for (const [S, sg, ha, way] of [['L', 1, q.fistL, q.elL], ['R', -1, q.fistR, q.elR]] as const) {
    const sh = at3(at3(q.chest, spine, 2.4), Y, sg * 10.2), el = bent(sh, ha, 13.4, 13, way), fd = norm(sub(ha, el)), ref = norm(sub(el, lerp3(sh, ha, 0.5)), X);
    limb(b, `arm${S}`, skin, [{ p: at3(sh, norm(sub(el, sh)), -3), x: 2.4, y: 2.6 }, { p: at3(sh, norm(sub(el, sh)), 0.4), x: 4.2, y: 4.2 }, { p: lerp3(sh, el, 0.36), x: 3.7, y: 3.6 }, { p: lerp3(sh, el, 0.75), x: 2.9, y: 2.7 }, { p: el, x: 2.6, y: 2.5 }, { p: lerp3(el, ha, 0.3), x: 3.1, y: 2.8 }, { p: lerp3(el, ha, 0.6), x: 2.4, y: 2.2 }, { p: at3(ha, fd, -2.4), x: 1.8, y: 1.7 }], ref, 8);
    limb(b, `wrap${S}`, linen, [{ p: lerp3(el, ha, 0.46), x: 2.9, y: 2.7 }, { p: lerp3(el, ha, 0.62), x: 2.8, y: 2.6 }, { p: lerp3(el, ha, 0.8), x: 2.3, y: 2.2 }], ref, 8, 20, (i) => (i ? -0.07 : 0.05));
    grip(b, `hand${S}`, hand, ha, S === 'L' ? norm([0.2, 0.1, 1]) : norm([0.9, 0.1, 0.1]), sub(el, ha), 0.9, 0.95);
  }
  // --- his head: shorn, his mouth and jaw bound in linen, the ends of it down his back; the eyes two pits with the King's pink in them ---
  {
    const f0 = turn(X, Z, q.yaw), l = cross(Z, f0), f = turn(f0, l, q.nod), u = cross(f, l), c = q.head, h = (a: number, d: number, e: number): V3 => at3(c, f, a, l, d, u, e);
    limb(b, 'nape', skin, [{ p: at3(q.neck, spine, -3), x: 3.6, y: 3.9 }, { p: h(-1.6, 0, -3), x: 3, y: 3 }], X, 8);
    const egg = (e: number, a0: number, a1: number, w: number, k = 2.2): V3[] => Array.from({ length: 12 }, (_, j) => { const g = (j / 12) * 2 * Math.PI, C = Math.cos(g), s = Math.sin(g), r = (Math.abs(C) ** k + Math.abs(s) ** k) ** (-1 / k); return h((a0 + a1) / 2 + (C * r * (a1 - a0)) / 2, s * r * w, e); });
    b.loft('skull', face, [egg(-4, -3.4, 4.8, 3.8), egg(-1, -4.8, 5.4, 4.6), egg(2, -5.6, 5.0, 4.8), egg(4.6, -5, 4.6, 4.3), egg(6.4, -3, 2.6, 2.6)], { cap: [true, true] });
    b.loft('hair', hair, [egg(0.6, -6.0, 1.6, 5.1), egg(3.2, -6.0, 4.0, 5.1), egg(5.4, -4.7, 4.3, 4.3), egg(7, -2.6, 2.6, 2.6)], { cap: [false, true] });
    b.loft('nose', face, [[h(4.8, 0.7, 1.4), h(4.8, -0.7, 1.4), h(5.6, 0, 1.6)], [h(4.8, 1.2, -1.2), h(4.8, -1.2, -1.2), h(6.5, 0, -0.9)]], { cap: [true, true], dk: () => 0.1 });
    for (const s of [1, -1]) { b.loft(`eye${s}`, black, [[h(5.0, s * 0.9, 1.5), h(4.0, s * 3.4, 1.3)], [h(5.5, s * 0.9, -0.5), h(4.2, s * 3.5, -0.4)]], { open: true, back: black }); b.dot(h(5.2, s * 2.1, 0.3), pink, 3, `eye${s}`, 0, 0, 3); }
    b.loft('gag', linen, [egg(-1.2, -5.3, 5.5, 5.0, 3), egg(-2.7, -5.2, 5.7, 5.1, 3), egg(-4.6, -4.5, 5.5, 4.8, 3), egg(-6.6, -3.4, 4.4, 4.0, 2.8)], { cap: [true, true], dk: (i) => [0.08, -0.04, 0.03][i] });
    for (const s of [1, -1]) limb(b, `gagend${s}`, linen, [{ p: h(-5, s * 0.6, -2), x: 0.9, y: 1.4 }, { p: h(-7.4, s * 1.8, -5), x: 0.9, y: 1.7 }, { p: h(-7.6, s * 2.6, -10 - s * 2), x: 0.6, y: 1.6 }], X, 5);
  }
  // --- round his neck the King's mark: three rats' tails knotted ---
  {
    const c = at3(q.neck, spine, -0.8, X, 0.4), x = sq(X, norm([0.5, 0, 1])), y = cross(norm([0.5, 0, 1]), x);
    for (const [i, r] of [5.4, 5.0].entries()) b.loft(`tails${i}`, tail, along(Array.from({ length: 13 }, (_, j) => { const g = (j / 12) * 360 * D; return { p: at3(c, x, Math.cos(g) * r, y, Math.sin(g) * (r + 1), Z, i * 1.9 - 1.4 + Math.sin(g * 3 + i) * 0.4), x: 1.15, y: 1.15 }; }), Z, 5), {});
    b.ball('tailknot', tail, at3(c, x, 6.4, Z, -1), mul(x, 2), mul(y, 2.3), mul(Z, 2), 4, 6, 0.06);
    for (const [i, [l, d]] of ([[2.6, 9], [-1.4, 12], [-3.6, 6.5]] as const).entries()) b.loft(`tailend${i}`, tail, along([0, 0.35, 0.7, 1].map((k) => ({ p: at3(c, x, 6.6 + Math.sin(k * 2.6) * 1.6, Y, l * k + Math.sin(k * 5 + i) * 0.7, Z, -1 - d * k), x: 1.1 - k * 0.75, y: 1.1 - k * 0.75 })), X, 5), { cap: [true, true] });
  }
  // --- the rack on his back: two poles, two boards, five jars: three that still burn, two empty ---
  {
    const up = norm(add(spine, [0.1, 0, 0.5])), bk = mul(sq(X, up), -1), o = at3(lerp3(q.waist, q.chest, 0.4), bk, 9.5), P = (d: number, l: number, u: number): V3 => at3(o, bk, d, Y, l, up, u);
    for (const s of [1, -1]) for (const d of [0.4, 8]) limb(b, `pole${s}${d}`, wood, [{ p: P(d, s * 11, -12), x: 1, y: 1 }, { p: P(d, s * 11.4, d ? 23 : 25), x: 1, y: 1 }], X, 5);
    for (const [i, u] of [-9, 7].entries()) { b.block(`board${i}`, wood, P(4.2, 0, u), mul(bk, 4.8), mul(Y, 12), mul(up, 0.8)); limb(b, `rail${i}`, rope, [{ p: P(8.6, 11.4, u + 6.5), x: 0.6, y: 0.6 }, { p: P(8.8, 0, u + 6), x: 0.6, y: 0.6 }, { p: P(8.6, -11.4, u + 6.5), x: 0.6, y: 0.6 }], Z, 5); }
    for (const [i, [l, u, on]] of ([[-6.6, -8.2, 1], [0.6, -8.2, 0], [7.2, -8.2, 1], [-5.4, 7.8, 1], [4.6, 7.8, 0]] as const).entries()) { jar(b, `jar${i}`, J, P(4.2, l, u), up, 3.3, 13, !!on); if (on) b.glows.push({ a: P(4.2, l, u + 4), b: P(4.2, l, u + 8), r: 8, k: 0.6 }); }
    // (its straps over his shoulders; his left fist is on one)
    for (const s of [1, -1]) { const way = [P(0, s * 6, 14), at3(q.chest, spine, 7.2, Y, s * 6.4, X, -1), at3(q.chest, spine, 4, Y, s * 6.6, fw, 7.6), at3(q.chest, spine, -4, Y, s * 7.4, fw, 8.8), at3(q.waist, spine, 1, Y, s * 8.2, fw, 4)]; b.loft(`strap${s}`, wood, way.map((p) => [at3(p, Y, -1.3), at3(p, add(fw, [0, 0, 0.4]), 0.9), at3(p, Y, 1.3)]), { open: true, back: wood }); }
  }
  // --- the sling: two cords from his right fist to a leather cup, and a full jar in it ---
  if (q.load) {
    const ax = norm(mul(q.hang, -1)), ft = at3(q.fistR, ax, -q.load), x = sq(X, ax), y = cross(ax, x);
    jar(b, 'load', J, ft, ax, 3.9, 14, true);
    b.loft('cup', wood, [ring(at3(ft, ax, -0.8), mul(x, 2), mul(y, 2), 8), ring(at3(ft, ax, -0.2), mul(x, 4.2), mul(y, 4.2), 8), ring(at3(ft, ax, 3), mul(x, 4.5), mul(y, 4.5), 8)], { cap: [true, false], dk: () => 0.05 });
    for (const s of [1, -1]) limb(b, `cord${s}`, rope, [{ p: at3(ft, ax, 2.6, x, s * 4.4), x: 0.55, y: 0.55 }, { p: at3(q.fistR, Z, -1, x, s * 0.8), x: 0.55, y: 0.55 }], Y, 4);
    b.glows.push({ a: at3(ft, ax, 3), b: at3(ft, ax, 9), r: 10, k: 0.75 });
  }
  return b;
}

// =================================================================== THE CULVERT CRAB
/** A claw: its elbow, its wrist, which way it points, which way its moving finger opens, how far. */
interface CcClaw { el: V3; wr: V3; way: V3; up: V3; open: number }
export interface CcPose { body: V3; pipe: V3; tilt: number; feet: readonly (readonly [V3, V3, V3])[]; big: CcClaw; small: CcClaw }
export const CC_REST: CcPose = {
  body: [14, 0, 24], pipe: [0, 0, 35], tilt: 28,
  feet: [1, -1].map((s) => [[34, 42 * s, 0], [2, 56 * s, 0], [-32, 46 * s, 0]] as [V3, V3, V3]),
  big: { el: [32, -36, 34], wr: [47, -35, 22], way: [0.86, 0.5, -0.08], up: [0, -0.8, 0.75], open: 24 }, small: { el: [34, 25, 30], wr: [47, 21, 17], way: [0.95, -0.35, -0.1], up: [0, 0.7, 0.7], open: 18 },
};
function claw(b: Solid7, nm: string, M: { shell: number; horn: number; joint: number }, w: V3, way: V3, up0: V3, k: number, open: number): void {
  const f = norm(way), u = sq(up0, f), s = cross(u, f), P = (a: number, h: number, t = 0): V3 => at3(w, f, a * k, u, h * k, s, t * k);
  const sec = (a: number, lo: number, hi: number, t: number): V3[] => { const c = (lo + hi) / 2, h = (hi - lo) / 2; return Array.from({ length: 9 }, (_, j) => { const g = (j * 40 + 10) * D; return P(a, c + Math.cos(g) * h, Math.sin(g) * t); }); };
  limb(b, `${nm}wrist`, M.joint, [{ p: P(-3, 0), x: 4.4 * k, y: 4 * k }, { p: P(3, 0), x: 5 * k, y: 4.4 * k }], u, 7);
  b.loft(`${nm}palm`, M.shell, [sec(1, -4.4, 4.6, 4), sec(6, -9, 9, 7), sec(13, -10.6, 11, 8.2), sec(19, -10.4, 9.4, 7.6), sec(23, -9.6, 4, 6)], { cap: [true, true] });
  // (the finger that does not move: out of the palm's lower half; the one that does, hinged above it)
  const fin = (nm2: string, pts: readonly [number, number, number, number][], tipAt: number): void => { const ps = pts.map(([a, h, x, y]) => ({ p: P(a, h), x: x * k, y: y * k })); b.loft(nm2, M.shell, along(ps.slice(0, tipAt + 1), u, 7, 10), { cap: [true, true] }); b.loft(`${nm2}t`, M.horn, along(ps.slice(tipAt).map((p, i) => ({ ...p, x: p.x + (i ? 0 : 0.3), y: p.y + (i ? 0 : 0.3) })), u, 7, 10), { cap: [true, true] }); };
  fin(`${nm}low`, [[17, -5.4, 5, 5.6], [25, -6.8, 4.6, 4.6], [32, -5.2, 3.5, 3.4], [38, -1.4, 0.5, 0.5]], 2);
  const hinge: [number, number] = [18, 5.6], r = (a: number, h: number): [number, number] => { const da = a - hinge[0], dh = h - hinge[1], c = Math.cos(open * D), q = Math.sin(open * D); return [hinge[0] + da * c - dh * q, hinge[1] + da * q + dh * c]; };
  fin(`${nm}up`, ([[17, 5.4, 4.6, 5], [25, 8, 4.6, 4.2], [32.5, 6.4, 3.4, 3], [38.5, 1, 0.5, 0.5]] as [number, number, number, number][]).map(([a, h, x, y]) => [...r(a, h), x, y] as [number, number, number, number]), 2);
  for (const [i, [a, h]] of ([[23.5, -2.6], [28, -2.2]] as const).entries()) b.ball(`${nm}tooth${i}`, M.horn, P(a, h), mul(f, 1.9 * k), mul(s, 2 * k), mul(u, 1.9 * k), 4, 6, 0.1);
  for (const [i, [a, h]] of ([[6.5, 8.4], [12, 10.4], [17, 9.2]] as const).entries()) spike(b, `${nm}knob${i}`, M.shell, P(a, h), P(a - 1.4, h + 4.6), 2.5 * k, 5, 0.06);
}
export function buildCc(q: CcPose): Solid7 {
  const b = new Solid7();
  b.fire = FLAME; b.deepSeams = true; b.parted = true;
  const shell = b.stuff({ ramp: SHELL, gain: 1.6, lift: -0.06, edge: true, whole: 6, least: 1 }), horn = b.stuff({ ramp: HORN, gain: 1.3, lift: -0.04, whole: 3, gloss: 0.95, shine: 1 }), joint = b.stuff({ ramp: JOINT, gain: 1.35, lift: -0.02, whole: 3 }), black = b.stuff({ ramp: BLACK, takes: 0 }), iron = b.stuff({ ramp: IRON, gain: 1.35, lift: -0.02, edge: true, whole: 3, bold: 1.3 }), pink = b.stuff({ ramp: FLAME, takes: 0 }), feeler = b.stuff({ ramp: JOINT, gain: 1.1, lift: 0.08, bold: 2.6 });
  const M = { shell, horn, joint };
  const bk = norm([-Math.cos(q.tilt * D), 0, Math.sin(q.tilt * D)]), pu = sq(Z, bk), pl: V3 = cross(pu, bk), c0 = q.pipe, LONG = 60, RO = 23.5, N = 24;
  const PP = (d: number, deg: number, r: number): V3 => at3(c0, bk, d, pu, Math.cos(deg * D) * r, pl, Math.sin(deg * D) * r);
  const moss = b.stuff({ ramp: MOSS, gain: 1.4, lift: -0.02, whole: 3 });
  // (where a point of the pipe is: how far along, how far round)
  const where = (p: V3): [number, number] => { const e = sub(p, c0); return [dot(e, bk), Math.atan2(dot(e, pl), dot(e, pu)) / D]; };
  const wall = b.stuff({ ramp: BRICK, gain: 1.4, lift: -0.05, edge: true, whole: 2, least: 1, paint: (_u, _v, t, p) => {
    const [d, g] = where(p), row = Math.floor((g + 180) / 18), long = 15, off = (row % 2) * long * 0.5, k = (d + off) / long, n = Math.floor(k), fa = (k - n) * long, fr = ((g + 180) / 18 - row) * 7.4;
    if (d < 17 && noise(g / 17 + 9, 3.5, 31) * 15 + 2.5 > d && Math.abs(g) < 110) return [moss, clamp(t - 1, 1, 4)];
    if (fa < 1.15 || fr < 1.05) return t > 2 ? -2 : -1;
    const h = hash(row, n, 17); return h > 0.84 ? 1 : h < 0.14 ? -1 : 0;
  } });
  const stone = b.stuff({ ramp: STONE, gain: 1.45, lift: 0.02, edge: true, whole: 4, least: 1 });
  // --- THE PIPE: brick, its end torn; two iron hoops; its mouth a ring of dressed stones, as in the cistern's walls ---
  {
    const end = (j: number): number => LONG + [0, 4, 4, -3, -3, 1, 6, 6, 0, -5, -5, 2, 2, 5, -2, -2, 3, 3, -4, 0, 0, 5, 5, -2][j % 24];
    const rows = [0, 0.33, 0.66, 1].map((k) => Array.from({ length: N }, (_, j) => PP(end(j) * k, j * (360 / N), RO)));
    b.loft('wall', wall, rows, {});
    b.loft('wallend', stone, [rows[3], Array.from({ length: N }, (_, j) => PP(end(j), j * (360 / N), RO - 4.6))], { dk: (_i, j) => -0.06 - (j % 3) * 0.05 });
    b.loft('wallin', black, [Array.from({ length: N }, (_, j) => PP(end(j), j * (360 / N), RO - 4.6)), Array.from({ length: N }, (_, j) => PP(LONG - 14, j * (360 / N), RO - 4.6))], { cap: [false, true] });
    // (the grate behind, four bars, and what lives behind them)
    for (const l of [-11, -3.8, 3.8, 11]) { const hh = Math.sqrt((RO - 4) ** 2 - l * l); limb(b, `bar${l}`, iron, [{ p: at3(PP(LONG - 7, 0, -hh), pl, l), x: 1.3, y: 1.3 }, { p: at3(PP(LONG - 7, 0, hh), pl, l), x: 1.3, y: 1.3 }], bk, 5); }
    for (const [l, u] of [[-7.6, -7], [-5, -7.4], [0.4, 2], [2.4, 1.6], [6.4, -9], [8.6, -8.4], [-8.4, 7], [-6, 7.4]]) b.ball('ratseye', pink, at3(PP(LONG - 12.4, 0, u), pl, l), mul(bk, 1), mul(pl, 1.05), mul(pu, 1.05), 3, 5, 0.1);
    const V = 14;
    for (let i = 0; i < V; i++) {
      const g0 = (i / V) * 360 + 1.2, g1 = ((i + 1) / V) * 360 - 1.2, o = (i * 5) % 3 === 0 ? 0.9 : 0;
      const sec = (g: number): V3[] => [PP(5.5, g, RO - 5), PP(5.5, g, RO + 4 + o), PP(-4, g, RO + 4.6 + o), PP(-5 - o, g, RO + 2.6), PP(-5 - o, g, RO - 4.6)];
      b.loft(`vous${i}`, stone, [sec(g0), sec((g0 + g1) / 2), sec(g1)], { cap: [true, true], dk: () => [0.03, -0.05, 0.05, 0, -0.03][i % 5] });
    }
    for (const [i, [g, L2]] of ([[150, 12], [172, 17], [196, 9], [214, 14], [122, 8]] as const).entries()) { const p = PP(-3, g, RO + 2); b.loft(`slime${i}`, moss, [0, 0.4, 0.8, 1].map((k) => [at3(p, pl, -2.2 * (1 - k * 0.8), Z, 2 - L2 * k), at3(p, X, 1, Z, 2 - L2 * k), at3(p, pl, 2.2 * (1 - k * 0.8), Z, 2 - L2 * k)]), { open: true, back: moss }); }
    b.loft('mouth', black, [Array.from({ length: N }, (_, j) => PP(1.5, j * (360 / N), RO - 4))], { cap: [true, false] });
    b.loft('mouth2', black, [Array.from({ length: N }, (_, j) => PP(-3.5, j * (360 / N), RO - 4.8)), Array.from({ length: N }, (_, j) => PP(4, j * (360 / N), RO - 4.8))], { cap: [false, true], back: black });
  }
  // --- ITS BODY: a long shield of a back, ridged, out of the mouth; eyes on stalks; feelers ---
  {
    const c = q.body, h = (a: number, l: number, u: number): V3 => at3(c, X, a, Y, l, Z, u);
    const sec = (a: number, w: number, lo: number, hi: number): V3[] => [h(a, w * 0.45, hi), h(a, w * 0.88, mixn(lo, hi, 0.62)), h(a, w, mixn(lo, hi, 0.34)), h(a, w * 0.5, lo), h(a, -w * 0.5, lo), h(a, -w, mixn(lo, hi, 0.34)), h(a, -w * 0.88, mixn(lo, hi, 0.62)), h(a, -w * 0.45, hi)];
    b.loft('back', shell, [sec(-16, 12, -8, 9), sec(-4, 15.5, -9, 12.5), sec(8, 15, -8.5, 11), sec(17, 10.5, -6, 7), sec(22, 4.5, -2.5, 3)], { cap: [true, true], dk: (_i, j) => (j === 7 ? 0.05 : 0) });
    for (const [i, [a, l, u]] of ([[14, 9, 7.4], [14, -9, 7.4], [20, 0, 4.6]] as const).entries()) spike(b, `thorn${i}`, shell, h(a, l, u), h(a + 7, l * 1.25, u + 3.4), 2.6, 5, 0.06);
    for (const [i, [l, d]] of ([[3.4, 0], [-3.4, 0], [7, 1], [-7, 1]] as const).entries()) limb(b, `chew${i}`, joint, [{ p: h(17 - d * 3, l, -2), x: 2.3, y: 2 }, { p: h(23 - d * 4, l * 0.8, -7), x: 2, y: 1.8 }, { p: h(21 - d * 4, l * 0.5, -13 + d * 2), x: 0.7, y: 0.7 }], X, 6);
    for (const s of [1, -1]) {
      limb(b, `stalk${s}`, joint, [{ p: h(15, s * 5, 6), x: 2, y: 2 }, { p: h(20, s * 7.4, 13), x: 1.6, y: 1.6 }], X, 6);
      b.ball(`ball${s}`, horn, h(20.6, s * 7.6, 14), mul(X, 2), mul(Y, 1.9), mul(Z, 2.1), 5, 8, -0.1); b.dot(h(22.4, s * 7.9, 14.4), pink, 2, `ball${s}`, 0, 0, 3);
      limb(b, `feel${s}`, feeler, [0, 0.25, 0.5, 0.75, 1].map((k) => ({ p: h(20 + 34 * k, s * (3 + 22 * k ** 1.3), 4 + 20 * Math.sin(k * 2.5) - 4 * k), x: 0.85 - k * 0.5, y: 0.85 - k * 0.5 })), Z, 4);
    }
  }
  // --- ITS LEGS: three a side, each up to a high knee and down to a dark point ---
  q.feet.forEach((three, side) => three.forEach((ft, i) => {
    const s = side ? -1 : 1, a = at3(q.body, X, [9, 0, -9][i], Y, s * 12, Z, -3), o = norm([ft[0] - a[0], ft[1] - a[1], 0]), kn = at3(lerp3(a, ft, 0.52), Z, 27 - i * 2 - a[2] * 0.52 + 13), an = lerp3(kn, ft, 0.52), sd = cross(Z, o), nm = `leg${side}${i}`;
    limb(b, `${nm}a`, joint, [{ p: a, x: 4.4, y: 4 }, { p: lerp3(a, kn, 0.3), x: 4.2, y: 3.6 }], Z, 6);
    limb(b, `${nm}b`, shell, [{ p: lerp3(a, kn, 0.16), x: 4.2, y: 3.4 }, { p: lerp3(a, kn, 0.6), x: 5.2, y: 3.8 }, { p: kn, x: 4.2, y: 3.4 }, { p: at3(kn, norm(sub(kn, a)), 2.4), x: 2, y: 2 }], Z, 7);
    spike(b, `${nm}t`, shell, at3(kn, Z, 2), at3(kn, Z, 8, o, 3), 2.2, 5, 0.06);
    limb(b, `${nm}c`, shell, [{ p: at3(kn, sub(an, kn), 0.04), x: 3.6, y: 3.2 }, { p: lerp3(kn, an, 0.5), x: 4.2, y: 3.2 }, { p: an, x: 2.9, y: 2.5 }], o, 7);
    limb(b, `${nm}d`, horn, [{ p: lerp3(kn, ft, 0.48), x: 3.2, y: 2.7 }, { p: at3(lerp3(kn, ft, 0.74), o, 2), x: 2.4, y: 2 }, { p: ft, x: 0.4, y: 0.4 }], o, 6);
    void sd;
  }));
  // --- ITS CLAWS: the right one great, a smasher; the left one small ---
  for (const [nm, s, c, k] of [['big', -1, q.big, 1.3], ['small', 1, q.small, 0.56]] as const) {
    const a = at3(q.body, X, 12, Y, s * 10, Z, -1), w = s < 0 ? 1.25 : 0.85;
    limb(b, `${nm}a`, joint, [{ p: a, x: 4.6 * w, y: 4.2 * w }, { p: lerp3(a, c.el, 0.4), x: 4.2 * w, y: 3.8 * w }], Z, 6);
    limb(b, `${nm}b`, shell, [{ p: lerp3(a, c.el, 0.22), x: 4.2 * w, y: 3.6 * w }, { p: lerp3(a, c.el, 0.7), x: 6 * w, y: 5 * w }, { p: c.el, x: 5 * w, y: 4.4 * w }], Z, 7);
    limb(b, `${nm}c`, shell, [{ p: at3(c.el, norm(sub(c.el, c.wr)), 3 * w), x: 3.4 * w, y: 3.4 * w }, { p: lerp3(c.el, c.wr, 0.3), x: 6.2 * w, y: 5.4 * w }, { p: lerp3(c.el, c.wr, 0.86), x: 5.2 * w, y: 4.6 * w }], Z, 7);
    spike(b, `${nm}thorn`, shell, at3(c.el, Z, 3 * w), at3(c.el, Z, 9 * w, Y, s * 4), 2.6 * w, 5, 0.06);
    claw(b, nm, M, c.wr, c.way, c.up, k, c.open);
  }
  return b;
}

// =================================================================== PAINTED
export interface Folk { build: (eye?: V3) => Solid7; size: number; can: { w: number; h: number; ax: number; ay: number } }
export const FOLK: Readonly<Record<string, Folk>> = {
  eel: { build: (eye) => buildVe(VE_REST, eye), size: 0.84, can: { w: 160, h: 130, ax: 80, ay: 85 } },
  slinger: { build: () => buildJs(JS_REST), size: 1, can: { w: 140, h: 130, ax: 70, ay: 95 } },
  crab: { build: () => buildCc(CC_REST), size: 1, can: { w: 300, h: 240, ax: 150, ay: 155 } },
};
function sized(b: Solid7, k: number): Solid7 {
  if (k === 1) return b;
  for (const t of b.tris) (t as { p: readonly V3[] }).p = t.p.map((p) => mul(p, k));
  for (const g of b.glows) { g.a = mul(g.a, k); g.b = mul(g.b, k); g.r *= k; }
  for (const d of b.dots) d.p = mul(d.p, k);
  for (const f of b.stuffs) { const own = f.paint; if (own) f.paint = (u, v, t, p) => own(u, v, t, mul(p, 1 / k)); }
  return b;
}
/** The way to whoever looks, in the figure's own places. */
const eyeOf = (st: Stage): V3 => { const y = st.at([0, 0, 0])[1]; return norm(add(mul(norm([st.at([1, 0, 0])[1] - y, st.at([0, 1, 0])[1] - y, 0]), 0.866), [0, 0, 0.5])); };
export function paintFolk(who: string, view: PaintView): { px: Px; dr: Drawn7 } {
  const f = FOLK[who], st = stage(view, f.can.ax, f.can.ay, f.can), dr = paint7(sized(f.build(eyeOf(st)), f.size), st, [], f.can.w, f.can.h, null);
  edge(dr.px, ENEMY_RIM);
  return { px: dr.px, dr };
}
/** Where the floor is dark for one on a picture of its own canvas: 1 its shadow (each dot of height thrown so many to the right and down), 2 where it stands on it. */
export function floorFolk(who: string, view: PaintView, sx: number, sy: number): Uint8Array {
  const f = FOLK[who], can = f.can, b = sized(f.build(), f.size), st = stage(view, can.ax, can.ay, can), out = new Uint8Array(can.w * can.h);
  const fill = (P: [number, number][], v: number): void => {
    const x0 = Math.max(0, Math.floor(Math.min(...P.map((p) => p[0])))), x1 = Math.min(can.w - 1, Math.ceil(Math.max(...P.map((p) => p[0])))), y0 = Math.max(0, Math.floor(Math.min(...P.map((p) => p[1])))), y1 = Math.min(can.h - 1, Math.ceil(Math.max(...P.map((p) => p[1]))));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { let a = 0, c = 0; for (let i = 0; i < 3; i++) { const [px, py] = P[i], [qx, qy] = P[(i + 1) % 3], d = (qx - px) * (y + 0.5 - py) - (qy - py) * (x + 0.5 - px); if (d >= 0) a++; if (d <= 0) c++; } if (a === 3 || c === 3) out[y * can.w + x] = Math.max(out[y * can.w + x], v); }
  };
  for (const t of b.tris) {
    fill(t.p.map((p) => { const [x, y] = st.at([p[0], p[1], 0]); return [x + p[2] * sx, y + p[2] * sy] as [number, number]; }), 1);
    if (t.p.every((p) => p[2] < 4)) for (const [dx, dy] of [[0, 0], [1, 1], [-1, 1], [0, 1]]) fill(t.p.map((p) => { const [x, y] = st.at([p[0], p[1], 0]); return [x + dx, y + dy] as [number, number]; }), 2);
  }
  return out;
}
