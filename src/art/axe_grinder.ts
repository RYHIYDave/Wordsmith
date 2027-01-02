// THE AXE GRINDER: the large enemy of the Headsman's Yard (floor 2), as a solid of flat pieces under one light from the upper left (art/anew_solid.ts). Pictures first: nothing of the game shows him.
// WHO HE IS: he grinds the Headsman's axes, night after night, and has bent so long over the wet stone that his back has grown round it.
// WHERE: in the yard, beside the block. WHAT OF: pale flesh, a raw hide apron black with wet at its hem, forearms grey to the elbow with the stone's own slurry, a strip of the Headsman's red bound over his
// eyes against the sparks; a buff grindstone nearly as tall as a hero, worn hollow, rust wept from its axle; an axe of blue iron, its edge alone bright.
// His places: s forward, l to his left, u up, in dots (a hero is 58 high).
import { Px } from '../engine/px';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import type { Drawn7 } from './anew_solid';
import { edge, hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { stage } from './skin';
import type { PaintView } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

export const AG_CANVAS = { w: 260, h: 220, ax: 130, ay: 150 };
const D = Math.PI / 180;
const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
const mixn = (a: number, b: number, k: number): number => a + (b - a) * k;
const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => {
  let p = add(c, mul(x, a));
  if (y) p = add(p, mul(y, b));
  if (z) p = add(p, mul(z, d));
  return p;
};
const sq = (a: V3, to: V3): V3 => norm(sub(a, mul(to, dot(a, to))), norm(cross(to, Math.abs(to[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])));
const turn = (v: V3, k: V3, deg: number): V3 => { const c = Math.cos(deg * D), s = Math.sin(deg * D); return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c))); };
const sm = (k: number): number => k * k * (3 - 2 * k);
const noise = (x: number, y: number, s: number): number => { const i = Math.floor(x), j = Math.floor(y), a = sm(x - i), c = sm(y - j); return mixn(mixn(hash(i, j, s), hash(i + 1, j, s), a), mixn(hash(i, j + 1, s), hash(i + 1, j + 1, s), a), c); };

// --- WHAT HE IS MADE OF: seven tones each, darkest first ---
const SKIN = ramp7('#1a0e2c', '#36203e', '#603a4c', '#90605c', '#bd8c76', '#dfb898', '#f6e2c6');
const WRAP = ramp7('#120e2c', '#241c3e', '#40334e', '#63525e', '#8b786e', '#b6a288', '#e2d2b0');
/** Where the hide is cut: its raw pale edge. */
const RAW = ramp7('#1c1024', '#3a2230', '#63403e', '#94684e', '#c0946a', '#e2c090', '#f8e6bc');
const HIDE = ramp7('#140a1e', '#281326', '#42212c', '#633631', '#8a5138', '#b27a4c', '#dfb27a');
const WETHIDE = ramp7('#0c0618', '#180c20', '#281626', '#3e242c', '#583630', '#7a5038', '#a87a52');
const RED = ramp7('#1c0828', '#3a0c2e', '#620f30', '#921a32', '#c23038', '#e65a48', '#ff9a74');
const TROUSER = ramp7('#08061c', '#100d2a', '#1b183c', '#2a274e', '#3e3c64', '#5a5a80', '#8a8eac');
const BOOT = ramp7('#0a0618', '#140c22', '#22162e', '#34243a', '#4a3648', '#6a5058', '#9a7e74');
const STONE = ramp7('#2a1e38', '#4a3a4e', '#74605e', '#a0886e', '#c8ae86', '#e6d2a6', '#faf0d0');
const WETSTONE = ramp7('#1e1830', '#362c44', '#564854', '#7a6a66', '#a0907e', '#c4b69a', '#eae0c4');
const RUST = ramp7('#1c0a1a', '#3c1620', '#642a22', '#8e4626', '#b86a32', '#dc9a54', '#f6cc90');
const IRON = ramp7('#0e0c28', '#1e1c42', '#363a5c', '#56607e', '#8290a6', '#b4c2ca', '#eef4ee');
const STEEL = ramp7('#12122e', '#222648', '#384068', '#546084', '#7686a2', '#a6b6c4', '#e2ecec');
const GROUND = ramp7('#8088ac', '#98a4c0', '#b4c2d2', '#d2dee0', '#eaf2ea', '#fafcf2', '#fffff8');
const WOOD = ramp7('#140a26', '#2a1634', '#4a2a40', '#744a48', '#a27256', '#cea070', '#f2d2a0');
const BLACK = ramp7('#0a0518', '#0a0518', '#0e081c', '#120a22', '#160e28', '#1c122e', '#221834');
const SPARK = ramp7('#8c1058', '#d0206a', '#ff4f8a', '#ff8a5a', '#ffb83c', '#ffe27a', '#fffbe0');

interface Mats { [k: string]: number }

/** A hand closed round a bar: at `g` along `ax`, come to from `from`. */
function grip(b: Solid7, nm: string, m: number, g: V3, ax: V3, from: V3, r: number, big: number): void {
  const o = sq(from, ax), t = cross(ax, o), P = (deg: number, k: number, h: number): V3 => at3(g, o, Math.cos(deg * D) * k, t, Math.sin(deg * D) * k, ax, h);
  const pal = (deg: number, wd: number): V3[] => [P(deg, r + 0.1, -wd), P(deg, r + 0.1, wd), P(deg, r + 2.6 * big, wd * 0.86), P(deg, r + 2.6 * big, -wd * 0.86)];
  b.loft(`${nm}palm`, m, [pal(-60, 2.2 * big), pal(0, 3.0 * big), pal(58, 3.0 * big)], { cap: [true, true], dk: () => 0.04 });
  for (let i = 0; i < 4; i++) {
    const h = (i - 1.5) * 1.6 * big, pts = [40, 100, 156, [214, 230, 224, 204][i]].map((deg, j) => P(deg, r + [2.1, 1.9, 1.5, 1.1][j] * (big * 0.8), h - j * 0.45));
    b.loft(`${nm}f${i}`, m, along(pts.map((p, j) => ({ p, x: (1.0 - j * 0.09) * big, y: (0.86 - j * 0.07) * big })), ax, 5, 36), { cap: [true, true], dk: (k) => (k === 0 ? 0.1 : 0) - (i % 2) * 0.05 });
  }
  const th = [P(-48, r + 2.1 * big, 1.9 * big), P(-104, r + 1.6 * big, 3.4 * big), P(-160, r + 1.1 * big, 3.9 * big)];
  b.loft(`${nm}th`, m, along(th.map((p, j) => ({ p, x: (1.2 - j * 0.22) * big, y: (1.1 - j * 0.2) * big })), ax, 5, 36), { cap: [true, true] });
}

/** How he stands: his joints, his stone, his axe. */
export interface AgPose {
  pelvis: V3; waist: V3; ribs: V3; chest: V3; hump: V3; neck: V3; head: V3; look: { yaw: number; pitch: number; roll: number };
  hipL: V3; kneeL: V3; ankL: V3; hipR: V3; kneeR: V3; ankR: V3; toeL: number; toeR: number;
  shL: V3; elL: V3; haL: V3; shR: V3; elR: V3; haR: V3;
  stone: { c: V3; ax: V3; r: number; half: number; roll: number } | null;
  /** The axe: where the haft meets its head, the way the haft runs (foot to head), the way its edge looks. */
  axe: { eye: V3; way: V3; out: V3; foot: number };
  sparks: number; t: number;
}
export const WORKING: AgPose = {
  pelvis: [-16, -6, 35], waist: [-16, -6, 47], ribs: [-11, -7, 62], chest: [-2, -8, 78], hump: [7, -8, 89], neck: [19, -8, 85], head: [33, -8, 81], look: { yaw: 6, pitch: 15, roll: 7 },
  hipL: [-14, 5, 34], kneeL: [0, 13, 21], ankL: [-7, 15, 4], hipR: [-17, -17, 34], kneeR: [-9, -26, 20], ankR: [-23, -27, 4], toeL: 16, toeR: -18,
  shL: [9, 15, 82], elL: [20, 38, 64], haL: [36, 27, 72], shR: [2, -31, 80], elR: [6, -49, 62], haR: [24, -24, 66],
  stone: { c: [48, 7, 29.5], ax: norm([0.24, 1, 0]), r: 29.5, half: 9, roll: 0 },
  axe: { eye: [32.5, 14, 71], way: norm([0.24, 1, 0.1]), out: norm([0.87, -0.2, -0.47]), foot: 50 },
  sparks: 1, t: 0,
};

export function buildAg(q: AgPose): Solid7 {
  const b = new Solid7();
  b.fire = SPARK; b.deepSeams = true; b.parted = true;
  const M: Mats = {};
  M.skin = b.stuff({ ramp: SKIN, gain: 1.5, lift: -0.08, edge: true, whole: 12, least: 1 });
  M.face = b.stuff({ ramp: SKIN, gain: 1.4, lift: 0.02, whole: 2, least: 2 });
  M.nose = b.stuff({ ramp: SKIN, gain: 1.2, lift: 0.16, whole: 1, least: 2 });
  M.jaw = b.stuff({ ramp: SKIN, gain: 1.35, lift: -0.06, whole: 2, least: 1 });
  M.wrap = b.stuff({ ramp: WRAP, gain: 1.4, lift: -0.04, edge: true, whole: 3 });
  M.hand = b.stuff({ ramp: SKIN, gain: 1.35, lift: 0.0, bold: 1.4, least: 1 });
  M.wet = b.stuff({ ramp: WETHIDE, gain: 1.35, lift: -0.04, edge: true, whole: 4 });
  M.hide = b.stuff({ ramp: HIDE, gain: 1.5, lift: -0.1, edge: true, whole: 5 });
  M.red = b.stuff({ ramp: RED, gain: 1.4, lift: 0.0, edge: true, whole: 2 });
  M.raw = b.stuff({ ramp: RAW, gain: 1.35, lift: -0.04, edge: true, bold: 1.3 });
  M.thong = b.stuff({ ramp: RAW, gain: 1.3, lift: -0.16, bold: 1.3 });
  M.trouser = b.stuff({ ramp: TROUSER, gain: 1.3, lift: -0.06, whole: 4 });
  M.boot = b.stuff({ ramp: BOOT, gain: 1.25, lift: -0.05, edge: true, whole: 3 });
  M.rust = b.stuff({ ramp: RUST, gain: 1.3, lift: -0.04 });
  M.wetstone = b.stuff({ ramp: WETSTONE, gain: 1.3, lift: -0.05 });
  M.iron = b.stuff({ ramp: IRON, gain: 1.4, lift: -0.06, edge: true, bold: 1.2 });
  M.steel = b.stuff({ ramp: STEEL, gain: 1.35, lift: -0.15, gloss: 0.97, shine: 1, whole: 5, least: 1 });
  M.ground = b.stuff({ ramp: GROUND, gain: 1.1, lift: 0.25, bold: 2.2, least: 3, takes: 0 });
  M.wood = b.stuff({ ramp: WOOD, gain: 1.3, lift: -0.05, bold: 1.5 });
  M.black = b.stuff({ ramp: BLACK, takes: 0 });
  M.spark = b.stuff({ ramp: SPARK, takes: 0, glows: true, bold: 2, paint: (u, _v, t) => clamp(Math.round(u), 0, 6) - t });
  const X: V3 = [1, 0, 0], Y: V3 = [0, 1, 0], Z: V3 = [0, 0, 1];

  // --- HIS LEGS: short, bowed under him; wide trousers bound below the knee, heavy clogs of boots ---
  for (const S of ['L', 'R'] as const) {
    const hip = S === 'L' ? q.hipL : q.hipR, kn = S === 'L' ? q.kneeL : q.kneeR, an = S === 'L' ? q.ankL : q.ankR, yaw = S === 'L' ? q.toeL : q.toeR, F = turn(X, Z, yaw), L = cross(Z, F);
    b.loft(`leg${S}`, M.trouser, along([{ p: hip, x: 11, y: 10.5 }, { p: lerp3(hip, kn, 0.55), x: 10.6, y: 10 }, { p: kn, x: 9.4, y: 9 }, { p: lerp3(kn, an, 0.4), x: 8.2, y: 8 }, { p: lerp3(kn, an, 0.62), x: 6.4, y: 6.4 }], F, 8, 22), { cap: [true, true], dk: (i, j) => [0.02, -0.03, 0.05, -0.04, 0.03, -0.02, 0.04, -0.05][j] + (i === 2 ? 0.06 : 0) });
    b.loft(`bind${S}`, M.hide, along([{ p: lerp3(kn, an, 0.52), x: 7.2, y: 7.2 }, { p: lerp3(kn, an, 0.72), x: 7.0, y: 7.0 }], F, 8, 22), { cap: [true, true], dk: () => -0.1 });
    const g: V3 = [an[0], an[1], 0], sole = (d: number, w: number, h: number): V3[] => [at3(g, F, d, L, -w, Z, 0), at3(g, F, d, L, w, Z, 0), at3(g, F, d, L, w * 0.92, Z, h * 0.6), at3(g, F, d, L, w * 0.5, Z, h), at3(g, F, d, L, -w * 0.5, Z, h), at3(g, F, d, L, -w * 0.92, Z, h * 0.6)];
    b.loft(`foot${S}`, M.boot, [sole(-7, 4.6, 8), sole(-2, 6.4, 11), sole(6, 7.2, 9.5), sole(13, 7.4, 7.6), sole(17.5, 4.8, 5)], { cap: [true, true], dk: (i) => (i % 2 ? 0.03 : -0.02) });
  }

  // --- HIS TRUNK: a great bent back, bare; the furrow of the spine, a shoulder blade each side, the flanks ---
  const N = 30, spine = [
    { p: q.pelvis, x: 16, y: 13 }, { p: q.waist, x: 15.5, y: 13 }, { p: q.ribs, x: 20, y: 16 }, { p: q.chest, x: 23.5, y: 17 }, { p: q.hump, x: 21, y: 14.5 }, { p: q.neck, x: 11, y: 9 },
  ];
  // (ref: to his left; 0 degrees his left side, 90: behind or before, by the cross)
  const cat = (k: number, f: (r: (typeof spine)[number]) => number): number => { const i = Math.min(spine.length - 2, Math.floor(k)), t = k - i, P = (j: number): number => f(spine[Math.max(0, Math.min(spine.length - 1, j))]); return 0.5 * (2 * P(i) + (P(i + 1) - P(i - 1)) * t + (2 * P(i - 1) - 5 * P(i) + 4 * P(i + 1) - P(i + 2)) * t * t + (3 * P(i) - P(i - 1) - 3 * P(i + 1) + P(i + 2)) * t ** 3); };
  const fine = Array.from({ length: 13 }, (_, i) => { const k = (i / 12) * (spine.length - 1); return { p: [0, 1, 2].map((d) => cat(k, (r) => r.p[d])) as unknown as V3, x: cat(k, (r) => r.x), y: cat(k, (r) => r.y) }; });
  // ONE HIDE: a raw ox hide with a hole for his head, belted: over his back in few great folds that run from the nape to the belt, sewn together down his spine (90 degrees: his back)
  const FOLD = [[-150, -1], [-118, 1.1], [-84, -0.9], [-62, 1.3], [-34, -0.7], [-12, 0.5], [0, 1.2], [13, -0.4], [30, 1.1], [58, -1.0], [78, 1.2], [112, -0.8], [146, 1], [180, 0], [210, -1]] as const;
  const swell = (i: number, deg: number): number => {
    const a = (((deg - 90) % 360) + 540) % 360 - 180, k = i / 12, on = (0.35 + 0.65 * clamp((0.85 - k) / 0.6)) * clamp((1 - k) / 0.15);
    let q0 = 0; for (let n = 0; n + 1 < FOLD.length; n++) if (a >= FOLD[n][0] && a < FOLD[n + 1][0]) q0 = mixn(FOLD[n][1], FOLD[n + 1][1], (a - FOLD[n][0]) / (FOLD[n + 1][0] - FOLD[n][0]));
    return 1.05 + 0.062 * q0 * on;
  };
  b.loft('hide', M.hide, along(fine, Y, N, 6, swell), { cap: [true, true] });
  return finish(b, M, q, X, Y, Z);
}

function finish(b: Solid7, M: Mats, q: AgPose, X: V3, Y: V3, Z: V3): Solid7 {
  const up = norm(sub(q.hump, q.ribs)), back = norm(cross(up, Y)).map((v) => v) as unknown as V3; // (out of his back)
  const bk: V3 = back[0] > 0 ? mul(back, -1) : back;
  // (its two halves sewn together down his spine, a ridge with coarse stitches across it)
  {
    const hull = b.tris.slice(), S0 = [q.waist, lerp3(q.waist, q.ribs, 0.5), q.ribs, lerp3(q.ribs, q.chest, 0.5), q.chest, lerp3(q.chest, q.hump, 0.5), q.hump, at3(lerp3(q.hump, q.neck, 0.45), Z, 1)];
    // (from his spine outward, the last of the hide it meets)
    const lie = (o: V3, way: V3): number => { let far = 0; for (const k of hull) { if (k.m !== M.hide) continue; const e1 = sub(k.p[1], k.p[0]), e2 = sub(k.p[2], k.p[0]), h = cross(way, e2), d = dot(e1, h); if (Math.abs(d) < 1e-9) continue; const s0 = sub(o, k.p[0]), u = dot(s0, h) / d, c = cross(s0, e1), v = dot(way, c) / d; if (u < 0 || v < 0 || u + v > 1) continue; far = Math.max(far, dot(e2, c) / d); } return far; };
    const way = (i: number): V3 => norm(lerp3(bk, [0.05, 0, 1], clamp((i - 3) / 4))), L = S0.map((o, i) => { const w = way(i); return at3(o, w, lie(o, w)); });
    b.loft('seam', M.hide, L.map((p, i) => { const w = way(i); return [at3(p, Y, -1.9, w, 0.1), at3(p, w, 1.9), at3(p, Y, 1.9, w, 0.1)]; }), { open: true, dk: (_i, j) => (j ? -0.3 : 0.02) });
    // (one long thong, to and fro over the seam, drawn tight here and slack there)
    const side = Array.from({ length: 15 }, (_, n) => { const u = 0.45 + n * 0.45 + 0.1 * (hash(n, 1, 91) - 0.5), i = Math.min(L.length - 2, Math.floor(u)), w = way(u); return at3(lerp3(L[i], L[i + 1], u - i), w, 0.9, Y, (n % 2 ? 1 : -1) * (3.0 + 1.3 * hash(n, 2, 92))); });
    for (let n = 0; n + 1 < side.length; n++) { const m0 = at3(lerp3(side[n], side[n + 1], 0.5), way(0.45 + (n + 0.5) * 0.45), 1.3); b.loft('thongs', M.thong, along([{ p: side[n], x: 0.8, y: 0.9 }, { p: m0, x: 0.95, y: 1.1 }, { p: side[n + 1], x: 0.8, y: 0.9 }], bk, 4, 45), { cap: [true, true], dk: () => (n % 2 ? -0.12 : 0.04) }); }
  }

  // --- THE HIDE: an apron from his chest to his shins, hung straight down as he bends, and wrapped round his hips, tied behind ---
  {
    const w = [9, 13, 15.5, 17, 18, 18.5], top = at3(q.neck, Z, -9, X, 1), rows: V3[][] = [];
    const line: V3[] = [top, [18, -4, 62], [14, -5, 48], [11, -6, 36], [10.5, -7, 24], [11.5, -7, 11]];
    for (let i = 0; i < line.length; i++) rows.push(Array.from({ length: 11 }, (_, j) => { const k = (j / 10) * 2 - 1, fold = Math.sin(j * 1.9 + 0.6) * [0, 0.4, 1, 1.8, 2.6, 3.2][i]; return at3(line[i], Y, k * w[i], X, fold - k * k * (i < 2 ? 6 : 8), Z, i === 5 ? [1.5, -1, 0.5, 2.5, 0, -1.5, 1, 3.5, 0.5, -0.5, 2][j] : 0); }));
    b.loft('bib', M.hide, rows.slice(0, 5), { open: true, back: M.wet, dk: (i, j) => [0.05, -0.07, 0.02, 0.05, -0.09, 0.03, 0.02, -0.06, 0.05, -0.04][j] * (0.5 + i * 0.25) });
    b.loft('bibwet', M.wet, rows.slice(4), { open: true, back: M.wet, dk: (_i, j) => [0.05, -0.07, 0.02, 0.05, -0.09, 0.03, 0.02, -0.06, 0.05, -0.04][j] });
    // (round the hips, open behind a hand's breadth; the thong and its knot)
const hips = (c: V3, x: number, y: number): V3[] => ring(c, mul(X, x), mul(Y, y), 14, undefined, 12);
    b.loft('hips', M.trouser, [hips(at3(q.waist, Z, -2), 13, 15.5), hips(at3(q.pelvis, Z, 2), 14, 17), hips(at3(q.pelvis, Z, -7), 14, 18), hips(at3(q.pelvis, Z, -13), 11, 15)], { cap: [true, true], dk: (_i, j) => [0.03, -0.04, 0.05, -0.02][j % 4] });
    // (under the belt it goes on all round him, torn off short behind)
    const K = 26, rag = [0, 2.5, -1, 1, -3, 0.5, 3, -2, 0, 1.5, -2.5, 2, -0.5], arc = (c: V3, rx: number, ry: number, hem: number, fl: number): V3[] => Array.from({ length: K }, (_, j) => { const a = ((j + 0.5) / K) * 2 * Math.PI, f = 1 + fl * ([1, 0.2, -1, -0.3][j % 4]); return at3(c, X, Math.cos(a) * rx * f, Y, Math.sin(a) * ry * f, Z, hem ? rag[j % 13] * hem + (Math.cos(a) < 0 ? 2.5 * Math.abs(Math.sin(a)) : 0) : 0); });
    b.loft('wrap', M.hide, [arc(at3(q.waist, Z, -3), 15, 17.4, 0, 0), arc(at3(q.pelvis, Z, 2), 17.5, 20.5, 0, 0.03), arc(at3(q.pelvis, Z, -6), 19.5, 22.5, 0, 0.05), arc(at3(q.pelvis, Z, -13), 20.5, 23.6, 1, 0.06)], { back: M.wet, dk: (i, j) => [0.06, -0.04, -0.12, 0.0][j % 4] * (0.5 + i * 0.3) });
    b.loft('thong', M.wet, [ring(at3(q.waist, Z, 1), mul(X, 15), mul(Y, 17.4), 16), ring(at3(q.waist, Z, -2.4), mul(X, 15.8), mul(Y, 18.2), 16), ring(at3(q.waist, Z, -5), mul(X, 15.4), mul(Y, 18), 16)], { dk: (i) => (i ? -0.05 : 0.08) });
  }

  // (the thong's knot behind, two short ends)
  {
    const k = at3(q.waist, X, -17, Z, -2, Y, 3);
    b.ball('tie', M.hide, k, mul(X, 2), mul(Y, 2.8), mul(Z, 2.2), 3, 6);
    for (const S2 of [1, -1]) b.loft(`end${S2}`, M.hide, [[0, 1], [4, 1.6], [9, 1.8]].map(([d, w]) => { const p = at3(k, Z, -d, Y, S2 * d * 0.45, X, -0.8); return [at3(p, Y, -w), at3(p, Y, w)]; }), { open: true, back: M.wet, dk: (i) => (i ? 0.05 : -0.05) });
  }
  // --- HIS ARMS: a round shoulder, the elbow a hard corner, a forearm thick below it and grey with slurry, a big hand ---
  const A = q.axe, n = norm(cross(A.way, A.out)), foot = at3(A.eye, A.way, -A.foot);
  for (const S of ['L', 'R'] as const) {
    const sg = S === 'L' ? 1 : -1, sh = S === 'L' ? q.shL : q.shR, el = S === 'L' ? q.elL : q.elR, ha = S === 'L' ? q.haL : q.haR;
    const ud = norm(sub(el, sh)), fd = norm(sub(ha, el)), out = sq(mul(Y, sg), ud), ref = norm(sub(el, lerp3(sh, ha, 0.5)));
    b.loft(`delt${S}`, M.skin, along([{ p: at3(sh, ud, -7), x: 4, y: 4 }, { p: at3(sh, ud, -3), x: 9, y: 9.4 }, { p: at3(sh, ud, 4), x: 10, y: 10.4 }, { p: at3(sh, ud, 11), x: 7.6, y: 8 }, { p: at3(sh, ud, 15), x: 4.5, y: 5 }], out, 9, 10), { cap: [true, true], dk: () => 0.03 });
    b.loft(`hole${S}`, M.raw, [[-1.5, 11.0], [0.6, 12.0], [2.2, 11.0]].map(([d, r], i) => ring(at3(sh, ud, d), mul(out, r), mul(cross(ud, out), r * 1.03), 14, (_d, j) => 1 + (i ? 0.05 : 0.02) * ((j * 7) % 3 - 1))), { dk: (i) => (i ? -0.1 : 0.06) });
    b.loft(`upper${S}`, M.skin, along([{ p: at3(sh, ud, 3), x: 7.4, y: 7.4 }, { p: lerp3(sh, el, 0.55), x: 7.8, y: 7.2 }, { p: lerp3(sh, el, 0.82), x: 6.2, y: 5.8 }, { p: at3(el, ref, 0.5), x: 5.6, y: 5.6 }], ref, 8, 22), { cap: [true, true] });
    const e1 = sq([0.1, 0.2, 1], ref); b.ball(`upper${S}`, M.skin, at3(el, ref, 0.8), mul(e1, 6), mul(cross(ref, e1), 6), mul(ref, 5.6), 5, 9);
    const L = len(sub(ha, el)), fa = (k: number): V3 => lerp3(el, ha, k);
b.loft(`upper${S}`, M.skin, along([{ p: at3(el, fd, -1), x: 5.6, y: 5.6 }, { p: fa(0.16), x: 7, y: 6.6 }, { p: fa(0.3), x: 7.6, y: 7 }], ref, 9, 20), { cap: [true, true] });
    const W = [0.2, 0.28, 0.37, 0.47, 0.58, 0.7, 0.82, 0.93], wr = (k: number): number => mixn(5.4, 8.2, sm(clamp(k / 0.3))) - 3.8 * sm(clamp((k - 0.3) / 0.6));
    b.loft(`fore${S}`, M.wrap, along(W.map((k, i) => ({ p: fa(k), x: wr(k) + (i % 2) * 0.7, y: (wr(k) + (i % 2) * 0.7) * 0.93 })), ref, 9, 20), { cap: [true, true], dk: (i) => (i % 2 ? -0.08 : 0.06) });
    const g = add(foot, mul(A.way, dot(sub(ha, foot), A.way)));
    grip(b, `hand${S}`, M.hand, g, A.way, sub(el, g), 2.1, 1.75);
  }

  // --- HIS HEAD: low before the hump; bald, a jaw like a drawer, big ears; the red cloth over his eyes, tied behind, its two ends hanging ---
  {
    const L0 = q.look, yawed = turn(X, Z, L0.yaw), l0 = cross(Z, yawed), ff = turn(yawed, l0, -L0.pitch), fl = turn(l0, ff, L0.roll), fu = cross(ff, fl);
    const c = q.head, HK = 1.16, h = (f: number, l: number, u: number): V3 => at3(c, ff, f * HK, fl, l * HK, fu, u * HK);
    b.loft('nape', M.skin, along([{ p: at3(q.hump, X, 1, Z, -1), x: 12, y: 11 }, { p: lerp3(q.neck, c, 0.35), x: 9.4, y: 9 }, { p: h(-3, 0, -2), x: 7.4, y: 7.4 }], Z, 9), { cap: [true, true] });
    const egg = (u: number, f0: number, f1: number, w: number, e = 2.3): V3[] => Array.from({ length: 12 }, (_, j) => { const a = (j / 12) * 2 * Math.PI, C = Math.cos(a), s = Math.sin(a), r = (Math.abs(C) ** e + Math.abs(s) ** e) ** (-1 / e); return h((f0 + f1) / 2 + (C * r * (f1 - f0)) / 2, s * r * w, u); });
    b.loft('skull', M.face, [egg(-3, -8, 8.4, 7.6), egg(1, -9.4, 8.6, 8.4), egg(5, -9.4, 8, 8.2), egg(8.4, -7.6, 5.8, 6.8), egg(10.6, -4.4, 2.6, 4)], { cap: [true, true] });
    b.loft('jaw', M.jaw, [egg(-1.5, -5, 8.4, 7.8, 2.6), egg(-5, -3.5, 10.6, 8.2, 2.8), egg(-8.4, -1.5, 11.2, 7.2, 2.8), egg(-10.6, 1, 9, 4.8, 2.6)], { cap: [true, true], dk: (i) => (i === 2 ? -0.05 : 0) });
    // (the mouth: a shut line, drawn down; the lower lip stands out over the chin)
    b.loft('mouth', M.black, [[h(10.5, 4.6, -5.6), h(11.9, 0, -5.4), h(10.5, -4.6, -5.6)], [h(10.7, 4.6, -6.5), h(12.1, 0, -6.3), h(10.7, -4.6, -6.5)]], { open: true, back: M.black });
    b.loft('jaw', M.jaw, along([{ p: h(10.6, 4, -7.6), x: 0.7, y: 0.9 }, { p: h(11.9, 0, -7.2), x: 1.3, y: 1.3 }, { p: h(10.6, -4, -7.6), x: 0.7, y: 0.9 }], fu, 5), { cap: [true, true], dk: () => -0.1 });
    b.loft('nose', M.nose, [[h(8.6, 1.5, 3), h(8.6, -1.5, 3), h(9.6, 0, 3.4)], [h(8.4, 2.6, -1), h(8.4, -2.6, -1), h(13.6, 0, 0)], [h(8.6, 3.4, -3.2), h(8.6, -3.4, -3.2), h(14.6, 0, -2.6)], [h(8.6, 1.4, -4), h(8.6, -1.4, -4), h(10.4, 0, -4)]], { cap: [true, true], dk: (_i, j) => (j === 0 ? -0.06 : 0.05) });
    for (const S of [1, -1]) b.loft(`ear${S}`, M.face, [[-3.4, 1.4, 2.6], [-1.2, 3.4, 4.6], [1.6, 3.0, 5.0], [3.0, 1.0, 3.2]].map(([u, o, w]) => [h(0.5 + w * 0.3, S * 8, u - 1), h(-1 - w * 0.5, S * (8 + o), u), h(-1.5 - w * 0.6, S * 8, u - 1)]), { cap: [true, true] });
    // (the cloth: broad over the brow and the eyes, a fold across it)
    const band = (u: number, o: number, tilt: number): V3[] => egg(u, -9.2 - o, 8.6 + o, 8.3 + o).map((p) => at3(p, fu, tilt * dot(sub(p, c), fl)));
    b.loft('cloth', M.red, [band(-0.4, 0.4, 0.04), band(0.4, 1.5, 0.04), band(2.6, 1.3, 0.05), band(3.2, 1.8, 0.06), band(6.0, 1.3, 0.07), band(6.6, 0.2, 0.07)], { dk: (i, j) => [-0.06, -0.04, -0.14, 0.05, 0.08][i] + (j % 3 === 1 ? -0.03 : 0.01) });
    b.ball('knot', M.red, h(-11.4, 1, 3), mul(ff, 2.2), mul(fl, 2.6), mul(fu, 2.4), 3, 6);
    for (const [i, s] of [1, -1].entries()) {
      const p0 = h(-12, 1 + s * 1, 2.6), dn = norm(add(mul(Z, i ? -0.1 : 0.16), add(mul(X, i ? -0.1 : -0.3), mul(Y, -1)))), pts = [0, 7, 14, i ? 18 : 23].map((d, j) => at3(p0, dn, d, Z, Math.sin(j * 1.9 + i * 1.3) * 2 - j * j * (i ? 1.1 : 0.5)));
      b.loft(`tail${i}`, M.red, pts.map((p, j) => { const e = norm(add(Z, mul(X, 0.5 * s))), w = [1.3, 2.6, 3.0, 2.2][j]; return [at3(p, e, -w), at3(p, bk, 0.8), at3(p, e, w)]; }), { open: true, back: M.red, dk: (j) => (j % 2 ? -0.08 : 0.04) });
    }
  }

  // --- HIS STONE ---
  if (q.stone) stoneOf(b, M, q.stone);

  // --- THE AXE: a short thick haft, a broad bearded head of blue iron, its edge alone ground bright ---
  {
    const hx = (d: number, r: number): V3[] => ring(at3(A.eye, A.way, d), mul(A.out, r * 1.15), mul(n, r), 7);
    b.loft('haft', M.wood, [-A.foot, -A.foot + 3, -A.foot * 0.66, -A.foot * 0.33, 0, 12, 21, 23].map((d, i) => hx(d, [2.4, 2.9, 2.1, 2.2, 2.3, 2.2, 2.6, 2.1][i])), { cap: [true, true], dk: (i) => [0.08, 0, 0.1, -0.02, -0.06, 0.04, 0.08][i] });
    b.block('eye', M.iron, at3(A.eye, A.out, -0.8), mul(A.out, 5), mul(n, 3.6), mul(A.way, 6));
    const U = [0, 0.35, 0.7, 1], Yn = 10, P = (u: number, j: number, s: number): V3 => { const y = (j / Yn) * 2 - 1, x = mixn(3.5, 21 - 3.4 * y * y, u), ht = y > 0 ? mixn(5, 12, u ** 1.3) : mixn(5, 19, u ** 1.7); return at3(A.eye, A.out, x, A.way, y * ht, n, s * mixn(2.8, 1.0, u)); };
    const E = (j: number): V3 => { const y = (j / Yn) * 2 - 1; return at3(A.eye, A.out, 24 - 3.4 * y * y - (j === 3 ? 1 : 0), A.way, y * (y > 0 ? 12.6 : 19.8)); };
    for (const s of [1, -1]) {
      for (let i = 0; i + 1 < U.length; i++) for (let j = 0; j < Yn; j++) { const nn = mul(n, s); b.tri('blade', M.steel, P(U[i], j, s), P(U[i + 1], j, s), P(U[i + 1], j + 1, s), i === 2 ? 0.06 : -0.04, -1, undefined, nn); b.tri('blade', M.steel, P(U[i], j, s), P(U[i + 1], j + 1, s), P(U[i], j + 1, s), i === 2 ? 0.06 : -0.04, -1, undefined, nn); }
      for (let j = 0; j < Yn; j++) b.quad('bevel', M.ground, P(1, j, s), E(j), E(j + 1), P(1, j + 1, s));
    }
    for (const j of [0, Yn]) { for (let i = 0; i + 1 < U.length; i++) b.quad('blade', M.steel, P(U[i], j, 1), P(U[i + 1], j, 1), P(U[i + 1], j, -1), P(U[i], j, -1), 0.06); b.tri('bevel', M.ground, P(1, j, 1), E(j), P(1, j, -1)); }
  }
  return b;
}

/** THE GRINDSTONE: nearly as tall as a hero, its rim worn hollow in the middle, chipped; a square iron eye with the axle through it, rust wept from it; wet below. */
function stoneOf(b: Solid7, M: Mats, s: NonNullable<AgPose['stone']>): void {
  const a = s.ax, u0 = sq([0, 0, 1], a), v0 = cross(a, u0), NR = 30, R = s.r, H = s.half;
  const chip = (j: number): number => ({ 4: 1.6, 5: 2.4, 13: 1.2, 21: 1.9, 22: 1.1, 27: 1.4 } as Record<number, number>)[j] ?? 0;
  const P = (j: number, r: number, h: number): V3 => { const g = (j / NR) * 2 * Math.PI + s.roll; return at3(s.c, u0, Math.cos(g) * r, v0, Math.sin(g) * r, a, h); };
  const wet = (p: V3): boolean => p[2] < 15 + 5 * noise(p[0] / 7, p[1] / 7, 41);
  const face = b.stuff({ ramp: STONE, gain: 1.35, lift: 0.0, edge: true, least: 2, paint: (_u, _v, t, p) => {
    const d = sub(p, s.c), x = dot(d, v0), y = dot(d, u0), r = Math.hypot(x, y);
    // (rust wept from the axle, straight down; the wet of the trough up to a torn line)
    if (y < 0 && r < 25 && Math.abs(x) < 4.2 * (1 - r / 34) + 2.2 * (noise(y / 4, x / 3, 42) - 0.3)) return [M.rust, clamp(t - 1, 0, 6)];
    if (wet(p)) return [M.wetstone, clamp(t - 1, 0, 6)];
    const q = (y * 0.75 - x * 0.35) / R + (noise(x / 8 + 3, y / 8, 43) - 0.5) * 0.7;
    return q > 0.42 ? 1 : q < -0.5 ? -1 : 0;
  } });
  const rim = b.stuff({ ramp: STONE, gain: 1.35, lift: 0.0, edge: true, paint: (u, v, t, p) => (wet(p) ? [M.wetstone, clamp(t - 1, 0, 6)] : noise(v * 15, u * 1.5, 45) > 0.68 ? -1 : 0) });
  for (const g of [1, -1]) {
    const rows = [6, 14, 22, R - 1.8].map((r) => Array.from({ length: NR }, (_, j) => P(g > 0 ? j : NR - j, r - (r > 25 ? chip(g > 0 ? j % NR : (NR - j) % NR) : 0), g * H)));
    b.loft(`stoneface${g}`, face, rows.slice().reverse(), { dk: () => 0 });
  }
  const prof: [number, number][] = [[-H, R - 1.8], [-H + 1.8, R], [-3.2, R], [-2, R - 1.8], [2, R - 1.8], [3.2, R], [H - 1.8, R], [H, R - 1.8]];
  b.loft('stonerim', rim, prof.map(([h, r]) => Array.from({ length: NR }, (_, j) => P(j, r - chip(j) * (Math.abs(h) > 4 ? 1 : 0.2), h))), { dk: (i) => [0.1, 0, -0.12, -0.05, 0.08, 0, 0.1][i] });
  // (the iron eye, square, and the axle's end)
  for (const g of [1, -1]) {
    const c = at3(s.c, a, g * H), sqr = (r: number, h: number): V3[] => [45, 135, 225, 315].map((d) => at3(c, u0, Math.cos(d * D) * r, v0, Math.sin(d * D) * r, a, g * h));
    b.loft(`hub${g}`, M.iron, [sqr(10.5, -0.5), sqr(10.5, 1.4), sqr(8.6, 1.8)], { cap: [false, true] });
    b.loft(`axle${g}`, M.iron, [ring(at3(c, a, g * 1.5), mul(u0, 4), mul(v0, 4), 8), ring(at3(c, a, g * 6), mul(u0, 3.8), mul(v0, 3.8), 8), ring(at3(c, a, g * 7), mul(u0, 2.6), mul(v0, 2.6), 8)], { cap: [true, true], dk: () => 0.06 });
  }
}

/** Where the axe's edge lies on the stone. */
export function contactOf(q: AgPose): V3 { return at3(q.axe.eye, q.axe.out, 23.5, q.axe.way, -3); }
/** Sparks off the edge: few, each a torn streak, gold at the steel, pink as it dies. */
function sparksOf(b: Solid7, m: number, q: AgPose): void {
  if (!q.sparks) return;
  const c = contactOf(q), S0 = q.stone, f = S0 ? norm(cross(S0.ax, [0, 0, 1])) : ([1, 0, 0] as V3), l: V3 = cross([0, 0, 1], f);
  const F: readonly (readonly [number, number, number, number])[] = [[0, 11, 4, 0], [6, 13, -12, 7], [3, 12, 16, -9], [14, 11, -2, 14], [13, 11, -22, -6], [16, 9, 14, 4], [24, 8, -10, -14], [26, 7, 4, 10], [22, 6, 24, -3], [33, 4, -2, 2], [31, 4, -18, 12]];
  F.forEach(([d, L, up, sw], i) => {
    const way = norm(add(add(mul(f, Math.cos(up * D)), mul([0, 0, 1], Math.sin(up * D))), mul(l, Math.sin(sw * D)))), at = (r: number): V3 => at3(c, way, r * q.sparks, [0, 0, -1], (r / 24) ** 2 * 6), e = norm(cross(way, l)), w = mixn(1.9, 1.1, d / 30), v = mixn(6, 2.4, d / 30);
    b.loft(`spark${i}`, m, [[at3(at(d), e, -w * 0.5), at3(at(d), e, w * 0.5)], [at3(at(d + L * 0.4), e, -w), at3(at(d + L * 0.4), e, w)], [at3(at(d + L), e, -w * 0.3), at3(at(d + L), e, w * 0.3)]], { open: true, back: m });
    const T = b.tris.length; for (let j = T - 4; j < T; j++) (b.tris[j] as { uv: readonly number[] }).uv = [v, 0, v, 0, v, 0];
  });
  b.glows.push({ a: at3(c, [0, 0, 1], 2), b: at3(c, [1, 0, 0], 8), r: 11, k: 0.9 });
}

export function paintAg(q: AgPose, view: PaintView, can = AG_CANVAS): { px: Px; dr: Drawn7 } {
  const b = buildAg(q);
  sparksOf(b, b.stuffs.length - 1 >= 0 ? b.stuffs.findIndex((s) => s.ramp === SPARK) : 0, q);
  sized(b);
  const dr = paint7(b, stage(view, can.ax, can.ay, can), [], can.w, can.h, null);
  edge(dr.px, ENEMY_RIM);
  return { px: dr.px, dr };
}
/** HIS SIZE: what is built above, times this: about one and a half times a hero (docs: a large enemy). */
export const AG_SIZE = 0.86;
function sized(b: Solid7): Solid7 {
  for (const t of b.tris) (t as { p: readonly V3[] }).p = t.p.map((p) => mul(p, AG_SIZE));
  for (const g of b.glows) { g.a = mul(g.a, AG_SIZE); g.b = mul(g.b, AG_SIZE); g.r *= AG_SIZE; }
  for (const f of b.stuffs) { const own = f.paint; if (own) f.paint = (u, v, t, p) => own(u, v, t, mul(p, 1 / AG_SIZE)); }
  return b;
}
/** Where the floor is dark for him on a picture of his own canvas: 1 his shadow (each unit of height thrown so many dots to the right and down), 2 where he and his stone stand on it. */
export function floorOf(q: AgPose, view: PaintView, sx: number, sy: number, can = AG_CANVAS): Uint8Array {
  const b = sized(buildAg(q)), st = stage(view, can.ax, can.ay, can), out = new Uint8Array(can.w * can.h);
  const fill = (P: [number, number][], v: number): void => {
    const x0 = Math.max(0, Math.floor(Math.min(...P.map((p) => p[0])))), x1 = Math.min(can.w - 1, Math.ceil(Math.max(...P.map((p) => p[0])))), y0 = Math.max(0, Math.floor(Math.min(...P.map((p) => p[1])))), y1 = Math.min(can.h - 1, Math.ceil(Math.max(...P.map((p) => p[1]))));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { let a = 0, c = 0; for (let i = 0; i < 3; i++) { const [px, py] = P[i], [qx, qy] = P[(i + 1) % 3], d = (qx - px) * (y + 0.5 - py) - (qy - py) * (x + 0.5 - px); if (d >= 0) a++; if (d <= 0) c++; } if (a === 3 || c === 3) out[y * can.w + x] = Math.max(out[y * can.w + x], v); }
  };
  for (const t of b.tris) {
    fill(t.p.map((p) => { const [x, y] = st.at([p[0], p[1], 0]); return [x + p[2] * sx, y + p[2] * sy] as [number, number]; }), 1);
    if (t.p.every((p) => p[2] < 7)) for (const [dx, dy] of [[0, 0], [2, 1], [-2, 1], [0, 2]]) fill(t.p.map((p) => { const [x, y] = st.at([p[0], p[1], 0]); return [x + dx, y + dy] as [number, number]; }), 2);
  }
  return out;
}
