// THE AXE GRINDER: the large enemy of the Headsman's Yard (floor 2), as a solid of flat pieces under one light from the upper left (art/anew_solid.ts). Pictures first: nothing of the game shows him.
// WHO HE IS: he grinds the Headsman's axes: a giant who stands over his stone with both arms out and bears the blade down on it. WHERE: in the yard, beside the block.
// WHAT OF: pale flesh, a plain dark leather apron tied at his neck and his waist, a strip of the Headsman's red bound over his eyes against the sparks; across his back a heavy belt with three worn-out axe
// heads on it; a buff grindstone upright in an iron fork whose bar he leans on, so that it goes before him where he walks; a long headsman's axe, its edge alone bright.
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

export const AG_CANVAS = { w: 300, h: 230, ax: 150, ay: 165 };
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
const HIDE = ramp7('#1a0c1e', '#341a26', '#57302e', '#814e38', '#ab7448', '#d09c62', '#f0cc90');
/** The apron: plain dark leather. */
const APRON = ramp7('#0b0614', '#170d1e', '#281828', '#3f2733', '#5b3b40', '#825a52', '#b48a72');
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

/** The axe's blade: how deep, how far its edge runs to its upper horn and to its lower one, how round it is. */
const DEEP = 22, HORN_UP = 18, HORN_DN = 23, ROUND = 7.5;
const edgeOut = (y: number): number => DEEP + 3.4 - ROUND * y * y;
/** How he stands: his joints, his stone in its fork, his axe. */
export interface AgPose {
  pelvis: V3; waist: V3; ribs: V3; chest: V3; yoke: V3; neck: V3; head: V3; turn: number; look: { yaw: number; pitch: number; roll: number };
  hipL: V3; kneeL: V3; ankL: V3; hipR: V3; kneeR: V3; ankR: V3; toeL: number; toeR: number;
  /** His shoulders; which way each elbow stands out; how long his upper arm and his forearm are. */
  shL: V3; elL: V3; shR: V3; elR: V3; arm: readonly [number, number];
  /** The stone: its middle, its axle's way, how big, how thick, how far it has rolled; the bar of its fork: its middle. */
  stone: { c: V3; ax: V3; r: number; half: number; roll: number; bar: V3 } | null;
  /** The axe: where the haft meets its head, the way the haft runs (foot to head), the way its edge looks, how long; where his two fists are on it, from the head back; where along its edge it touches the stone. */
  axe: { eye: V3; way: V3; out: V3; foot: number; left: number; right: number; at: number };
  sparks: number; t: number;
}
/** The axe laid on the stone: where its edge touches, the haft's way, the edge's, and how far along the edge toward its upper horn that place is (0 its middle, 1 the horn). */
const laid = (touch: V3, way0: V3, out0: V3, along1: number): Pick<AgPose['axe'], 'eye' | 'way' | 'out' | 'at'> => { const way = norm(way0), out = sq(out0, way); return { way, out, at: along1, eye: at3(touch, out, -edgeOut(along1), way, -along1 * HORN_UP) }; };
export const WORKING: AgPose = {
  pelvis: [-9, 1, 50], waist: [-8, 1, 62], ribs: [-4, 1, 76], chest: [-1, 0, 89], yoke: [1, 0, 98], neck: [5, 0, 109], head: [13, 1, 124], turn: -8, look: { yaw: 8, pitch: 20, roll: 0 },
  hipL: [-12, 12, 49], kneeL: [-9, 23, 27], ankL: [-18, 28, 4], hipR: [-9, -10, 49], kneeR: [0, -20, 27], ankR: [-7, -22, 4], toeL: 22, toeR: 6,
  shL: [7, 32, 96], elL: [0.1, 0.8, -0.6], shR: [0, -35, 95], elR: [-0.4, 0.2, -1], arm: [37, 37],
  stone: { c: [57, -27, 26], ax: norm([0.3, 1, 0]), r: 26, half: 11, roll: 0, bar: [9, 1, 56] },
  axe: { ...laid([56, -30, 52], [0.1, -0.84, -0.56], [0.2, 0, -1], 0.72), foot: 60, left: 50, right: 20 },
  sparks: 1, t: 0,
};

export function buildAg(q: AgPose): Solid7 {
  const b = new Solid7();
  b.fire = SPARK; b.deepSeams = true; b.parted = true;
  const M: Mats = {};
  M.skin = b.stuff({ ramp: SKIN, gain: 1.5, lift: -0.08, edge: true, whole: 12, least: 1 });
  M.face = b.stuff({ ramp: SKIN, gain: 1.4, lift: 0.02, whole: 2, least: 2 });
  M.nose = b.stuff({ ramp: SKIN, gain: 1.2, lift: 0.16, whole: 1, least: 2 });
  M.jaw = b.stuff({ ramp: SKIN, gain: 1.35, lift: -0.06, whole: 5, least: 1 });
  M.wrap = b.stuff({ ramp: WRAP, gain: 1.4, lift: -0.04, edge: true, whole: 3 });
  M.hand = b.stuff({ ramp: SKIN, gain: 1.35, lift: 0.0, bold: 1.4, least: 1 });
  M.apron = b.stuff({ ramp: APRON, gain: 1.4, lift: -0.13, edge: true, whole: 8 });
  M.old = b.stuff({ ramp: IRON, gain: 1.05, lift: -0.1, whole: 3 });
  M.worn = b.stuff({ ramp: IRON, gain: 0.9, lift: 0.02, least: 2, whole: 6 });
  M.belt = b.stuff({ ramp: HIDE, gain: 1.35, lift: 0.07, edge: true, whole: 4 });
  M.ends = b.stuff({ ramp: RED, gain: 1.2, lift: -0.2, whole: 4 });
  M.wet = b.stuff({ ramp: WETHIDE, gain: 1.35, lift: -0.04, edge: true, whole: 4 });
  M.hide = b.stuff({ ramp: HIDE, gain: 1.5, lift: -0.1, edge: true, whole: 5 });
  M.red = b.stuff({ ramp: RED, gain: 1.15, lift: -0.17, whole: 4, takes: 0 });
  M.trouser = b.stuff({ ramp: TROUSER, gain: 1.3, lift: -0.06, whole: 4 });
  M.boot = b.stuff({ ramp: BOOT, gain: 1.25, lift: -0.05, edge: true, whole: 3 });
  M.rust = b.stuff({ ramp: RUST, gain: 1.3, lift: -0.04 });
  M.wetstone = b.stuff({ ramp: WETSTONE, gain: 1.3, lift: -0.05 });
  M.iron = b.stuff({ ramp: IRON, gain: 1.4, lift: -0.06, edge: true, bold: 1.2 });
  M.steel = b.stuff({ ramp: STEEL, gain: 1.3, lift: -0.1, gloss: 0.97, shine: 1, whole: 5, least: 2 });
  M.ground = b.stuff({ ramp: GROUND, gain: 1.1, lift: 0.25, bold: 2.2, least: 3, takes: 0 });
  M.wood = b.stuff({ ramp: WOOD, gain: 1.3, lift: -0.05, bold: 1.5 });
  M.black = b.stuff({ ramp: BLACK, takes: 0 });
  M.spark = b.stuff({ ramp: SPARK, takes: 0, glows: true, bold: 2, paint: (u, _v, t) => clamp(Math.round(u), 0, 6) - t });
  const X: V3 = [1, 0, 0], Y: V3 = [0, 1, 0], Z: V3 = [0, 0, 1];

  // --- HIS LEGS: two pillars, set apart; wide trousers, bound under the knee, heavy boots ---
  for (const S of ['L', 'R'] as const) {
    const hip = S === 'L' ? q.hipL : q.hipR, kn = S === 'L' ? q.kneeL : q.kneeR, an = S === 'L' ? q.ankL : q.ankR, yaw = S === 'L' ? q.toeL : q.toeR, F = turn(X, Z, yaw), L = cross(Z, F);
    b.loft(`leg${S}`, M.trouser, along([{ p: hip, x: 12.5, y: 12 }, { p: lerp3(hip, kn, 0.55), x: 12, y: 11.4 }, { p: kn, x: 10.6, y: 10 }, { p: lerp3(kn, an, 0.4), x: 9.4, y: 9 }, { p: lerp3(kn, an, 0.6), x: 7, y: 7 }], F, 9, 20), { cap: [true, true], dk: (i, j) => [0.02, -0.03, 0.05, -0.04, 0.03, -0.02, 0.04, -0.05, 0][j] + (i === 2 ? 0.06 : 0) });
    b.loft(`bind${S}`, M.boot, along([{ p: lerp3(kn, an, 0.46), x: 8.4, y: 8.2 }, { p: lerp3(kn, an, 0.56), x: 9, y: 8.8 }, { p: lerp3(kn, an, 1), x: 7.4, y: 7.2 }], F, 9, 20), { cap: [true, true], dk: (i) => (i ? -0.04 : 0.1) });
    const g: V3 = [an[0], an[1], 0], sole = (d: number, w: number, h: number): V3[] => [at3(g, F, d, L, -w, Z, 0), at3(g, F, d, L, w, Z, 0), at3(g, F, d, L, w * 0.92, Z, h * 0.6), at3(g, F, d, L, w * 0.5, Z, h), at3(g, F, d, L, -w * 0.5, Z, h), at3(g, F, d, L, -w * 0.92, Z, h * 0.6)];
    b.loft(`foot${S}`, M.boot, [sole(-8, 5.2, 9), sole(-2, 7.2, 12), sole(6, 8, 10.5), sole(13, 8.2, 8.4), sole(18, 5.4, 5.4)], { cap: [true, true], dk: (i) => (i % 2 ? 0.03 : -0.02) });
  }

  // --- HIS TRUNK: a wedge, broad at the shoulders. Bare above, the apron round all of it below ---
  const CY = turn(Y, Z, q.turn), CX = turn(X, Z, q.turn), box = (e: number) => (deg: number): number => { const c = Math.abs(Math.cos(deg * D)), v = Math.abs(Math.sin(deg * D)); return (c ** e + v ** e) ** (-1 / e); };
  const body = [{ p: q.pelvis, x: 18.5, y: 14.5 }, { p: q.waist, x: 20, y: 15 }, { p: q.ribs, x: 26.5, y: 17.5 }, { p: q.chest, x: 31.5, y: 18.5 }, { p: q.yoke, x: 30, y: 15.5 }, { p: lerp3(q.yoke, q.neck, 0.6), x: 17, y: 12 }, { p: q.neck, x: 10.5, y: 10 }];
  const N = 20, all = along(body, CY, N, 9, (_i, d) => box(2.5)(d));
  b.loft('flesh', M.skin, all.slice(2), { cap: [true, true] });
  // (the yoke of his neck, a great muscle to each shoulder)
  for (const S of [1, -1]) b.loft(`trap${S}`, M.skin, along([{ p: at3(q.head, Z, -7, X, -5, Y, S * 3), x: 6, y: 6 }, { p: at3(q.neck, CY, S * 10, CX, -3, Z, -1), x: 7.5, y: 8 }, { p: at3(S > 0 ? q.shL : q.shR, Z, 3, CY, -S * 7), x: 7.5, y: 9 }, { p: at3(S > 0 ? q.shL : q.shR, Z, 1), x: 6, y: 7 }], Z, 9), { cap: [true, true], dk: () => 0.02 });
  {
    // (the apron, close to him, its upper edge lower at the back; few folds, drawn together at the waist)
    const wider = (r: V3[], c: V3, k: number, fold: number): V3[] => r.map((p, j) => at3(c, sub(p, c), k + fold * [1, -0.4, -1, 0.5][j % 4]));
    const mid = (i: number): V3 => body[i].p, top = all[3].map((p, j) => lerp3(all[2][j], p, dot(sub(p, mid(3)), CX) > 0 ? 1.0 : 0.94));
    b.loft('apron', M.apron, [wider(all[0], mid(0), 1.07, 0.02), wider(all[1], mid(1), 1.06, 0.025), wider(all[2], mid(2), 1.05, 0.012), wider(top, mid(3), 1.05, 0)], { back: M.apron, dk: (i, j) => [0.03, -0.03, 0.02, -0.04][j % 4] * (2 - i) * 0.6 });
    b.loft('apronedge', M.hide, [wider(top, at3(mid(3), Z, -1.4), 1.065, 0).map((p) => at3(p, Z, -1.4)), wider(top, mid(3), 1.085, 0), wider(top, mid(3), 1.03, 0).map((p) => at3(p, Z, 0.8))], { dk: () => -0.12 });
    // (its skirt: to his shins before, to his knees behind)
    const K = 24, skirt = (c: V3, rx: number, ry: number, fold: number, hem: boolean): V3[] => Array.from({ length: K }, (_, j) => { const g = ((j + 0.5) / K) * 2 * Math.PI, f = 1 + fold * [1, 0.1, -1, -0.1][j % 4], cs = Math.cos(g); return at3(c, CX, cs * rx * f, CY, Math.sin(g) * ry * f, Z, hem ? (cs > 0.35 ? 0 : cs < -0.2 ? 1 : 4) + [0, 1.2, -0.6, 0.4, -1, 0.8][j % 6] : 0); });
    b.loft('skirt', M.apron, [skirt(at3(q.waist, Z, -3), 15.6, 21, 0.01, false), skirt(at3(q.pelvis, Z, 1), 18, 24, 0.03, false), skirt(at3(q.pelvis, Z, -10, X, 1), 19.5, 26, 0.05, false), skirt(at3(q.pelvis, Z, -20, X, 1), 20.5, 27.5, 0.07, true)], { back: M.black, dk: (i, j) => [0.07, -0.02, -0.11, 0.02][j % 4] * (0.5 + i * 0.3) });
    // (tied: a thong round the waist and one round the neck, each with its knot and two ends behind)
    const tie = (c: V3, rx: number, ry: number, w: number, nm: string): void => {
      b.loft(`thong${nm}`, M.hide, [[w, 1.0], [0, 1.05], [-w, 1.0]].map(([z, k]) => ring(at3(c, Z, z), mul(CX, rx * k), mul(CY, ry * k), 18)), { dk: (i) => (i ? -0.12 : 0.04) });
      const k = at3(c, CX, -rx - 1);
      b.ball(`knot${nm}`, M.hide, k, mul(CX, 1.8), mul(CY, 2.8), mul(Z, 2.1), 3, 6);
      for (const g of [1, -1]) b.loft(`end${nm}${g}`, M.hide, [[0, 0.9], [5, 1.3], [9 + g, 1.3]].map(([d, v]) => { const p = at3(k, Z, -d, CY, g * d * 0.5, CX, -0.8); return [at3(p, CY, -v), at3(p, CY, v)]; }), { open: true, back: M.hide, dk: (i) => (i ? 0.03 : -0.08) });
    };
    tie(at3(q.waist, Z, -3), 17, 22.4, 1.9, 'W');
  }

  // --- THE BELT ACROSS HIM, from his left shoulder to his right hip, and on it the axe heads that are worn out: what he has to show behind ---
  {
    const hull = b.tris.filter((k) => k.m === M.skin || k.m === M.apron);
    const lie = (o: V3, way: V3): number => { let far = 0; for (const k of hull) { const e1 = sub(k.p[1], k.p[0]), e2 = sub(k.p[2], k.p[0]), h = cross(way, e2), d = dot(e1, h); if (Math.abs(d) < 1e-9) continue; const s0 = sub(o, k.p[0]), u = dot(s0, h) / d, c = cross(s0, e1), v = dot(way, c) / d; if (u < 0 || v < 0 || u + v > 1) continue; far = Math.max(far, dot(e2, c) / d); } return far; };
    const W = (f: number, l: number, u: number): V3 => norm(at3(mul(CX, f), CY, l, Z, u));
    // (each place: how far to his left, how high, and the way out of him there)
    const path: [number, number, V3][] = [[20, 90, W(0.1, 0.1, 1)], [18, 90, W(-0.6, 0.05, 0.8)], [14, 87, W(-1, 0, 0.25)], [7, 80, W(-1, 0, 0)], [0, 73, W(-1, 0, 0)], [-7, 66, W(-1, 0, 0)], [-13, 60, W(-0.9, -0.45, 0)], [-14, 56, W(-0.4, -0.9, 0)], [-14, 55, W(0.3, -1, 0)],
      [-12, 58, W(0.85, -0.5, 0)], [-6, 65, W(1, 0, 0)], [2, 74, W(1, 0, 0)], [10, 83, W(1, 0, 0.1)], [16, 89, W(0.75, 0, 0.6)], [20, 90, W(0.1, 0.1, 1)]];
    const P = path.map(([l, u, w]) => { const o = at3([q.ribs[0] + (u - 75) * 0.3, 0, u], CY, l); return at3(o, w, Math.max(4, lie(o, w))); });
    b.loft('belt', M.belt, P.map((p, i) => { const t = norm(sub(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)])), w = path[i][2], e = norm(cross(t, w)); return [at3(p, e, -5.6, w, 0.2), at3(p, e, -4.9, w, 2.4), at3(p, e, 4.9, w, 2.4), at3(p, e, 5.6, w, 0.2)]; }), { open: true, back: M.belt, dk: (_i, j) => (j === 1 ? 0 : -0.14) });
    // (the apron's two straps, from the corners of its bib up round his neck, under the cloth's knot)
    for (const g of [1, -1]) {
      const way: [number, number, number, V3][] = [[2, 13, 86, W(1, 0, 0)], [2, 12, 93, W(0.9, 0, 0.45)], [4, 10, 97, W(0.5, 0, 0.9)], [4, 7, 100, W(0.1, 0, 1)]];
      const S2 = way.map(([f, l, u, w]) => { const o = at3([f, 0, u - 4], CY, l * g); return at3(o, w, lie(o, w) + 1.5); });
      b.loft(`strap${g}`, M.wet, S2.map((p, i) => { const t = norm(sub(S2[Math.min(way.length - 1, i + 1)], S2[Math.max(0, i - 1)])), e = norm(cross(t, way[i][3])); return [at3(p, e, -2.6), at3(p, way[i][3], 1.5), at3(p, e, 2.6)]; }), { open: true, back: M.wet, dk: () => 0.02 });
    }
    // THE THREE: a broad one, one with a long beard, a narrow one with a piece out of it; each hung by its eye, straight down. Sections from the eye down: how deep, its two sides
    const SH: readonly (readonly (readonly [number, number, number])[])[] = [
      [[0, -5, 5], [6, -5.6, 5.6], [12, -10, 10], [17.5, -15, 15], [22, -13.4, 13.4], [25, -7, 7]],
      [[0, -5, 5], [6, -6.4, 5], [11, -12, 5], [17, -16.4, 3], [24, -16.8, -5], [28.5, -14.6, -10.5]],
      [[0, -5, 5], [7, -4.8, 4.8], [15, -6.6, 6.4], [21, -8.4, 3.2], [23.5, -8.6, 8], [26.4, -4, 5.8]],
    ];
    for (const [n, l0, u0, w] of [[1, 7, 84, W(-1, 0, 0)], [0, -8, 70, W(-1, 0, 0)], [2, -14, 61, W(-0.6, -1, 0)]] as const) {
      const o0 = at3([q.ribs[0] + (u0 - 75) * 0.3, 0, u0], CY, l0), p = at3(o0, w, Math.max(4, lie(o0, w), lie(at3(o0, Z, -12), w), lie(at3(o0, Z, -24), w)) + 1.6), o = w, t = norm(cross(Z, o)), c = at3(p, Z, -3.5), pt = (x: number, z: number, d: number): V3 => at3(c, t, x, Z, -z, o, d);
      b.loft(`loop${n}`, M.wet, [[-2.4, 8, 0.2], [-2.4, 4, 1.4], [-2.4, -3, 2.6]].map(([v, z, d]) => [pt(v, -z, d), pt(-v, -z, d)]), { open: true, back: M.wet });
      b.block(`eye${n}`, M.worn, pt(0, 1.4, 1.8), mul(t, 5.4), mul(Z, 3.2), mul(o, 2.4), -0.1);
      const row = (k: number, d: number): V3[] => { const [z, x0, x1] = SH[n][k]; return [x0, x0 + (x1 - x0) * 0.33, x0 + (x1 - x0) * 0.67, x1].map((x, j) => pt(x, z, d * (j === 0 || j === 3 ? 0.6 : 1) + 1)); };
      b.loft(`old${n}`, M.worn, SH[n].map((_, k) => row(k, mixn(2.4, 0.6, k / (SH[n].length - 1)))), { open: true, back: M.worn, dk: (k) => (k >= SH[n].length - 2 ? 0.3 : k === 0 ? 0.08 : -0.04) });
    }
  }

  // --- HIS ARMS: out before him, bare; a round shoulder, the elbow a corner, the forearm bound in linen, a great fist ---
  const A = q.axe, n = norm(cross(A.way, A.out));
  for (const S of ['L', 'R'] as const) {
    const sg = S === 'L' ? 1 : -1, sh = S === 'L' ? q.shL : q.shR, ha = at3(A.eye, A.way, -(S === 'L' ? A.left : A.right)), [a1, a2] = q.arm, line = sub(ha, sh), D0 = Math.min(len(line), a1 + a2 - 0.5), w0 = norm(line);
    const near0 = (a1 * a1 - a2 * a2 + D0 * D0) / (2 * D0), el = at3(sh, w0, near0, sq(S === 'L' ? q.elL : q.elR, w0), Math.sqrt(Math.max(0, a1 * a1 - near0 * near0)));
    const ud = norm(sub(el, sh)), fd = norm(sub(ha, el)), out = sq(mul(CY, sg), ud), ref = norm(sub(el, lerp3(sh, ha, 0.5)));
    b.loft(`delt${S}`, M.skin, along([{ p: at3(sh, ud, -9), x: 4, y: 5 }, { p: at3(sh, ud, -4), x: 10.5, y: 11.5 }, { p: at3(sh, ud, 4), x: 12, y: 12.5 }, { p: at3(sh, ud, 12), x: 9.4, y: 9.8 }, { p: at3(sh, ud, 17), x: 6, y: 6 }], out, 10, 10), { cap: [true, true], dk: () => 0.03 });
    b.loft(`upper${S}`, M.skin, along([{ p: at3(sh, ud, 3), x: 8.6, y: 8.6 }, { p: lerp3(sh, el, 0.55), x: 9.2, y: 8.6 }, { p: lerp3(sh, el, 0.82), x: 7.4, y: 7 }, { p: at3(el, ref, 0.5), x: 6.8, y: 6.8 }], ref, 9, 20), { cap: [true, true] });
    const e1 = sq([0.1, 0.2, 1], ref); b.ball(`upper${S}`, M.skin, at3(el, ref, 0.8), mul(e1, 7), mul(cross(ref, e1), 7), mul(ref, 6.6), 5, 9);
    const fa = (k: number): V3 => lerp3(el, ha, k), wr = (k: number): number => mixn(6.8, 9, sm(clamp(k / 0.3))) - 4 * sm(clamp((k - 0.3) / 0.6));
    b.loft(`upper${S}`, M.skin, along([{ p: at3(el, fd, -1), x: 6.6, y: 6.6 }, { p: fa(0.16), x: 8, y: 7.6 }, { p: fa(0.34), x: 8.6, y: 8 }], ref, 9, 20), { cap: [true, true] });
    b.loft(`fore${S}`, M.wrap, along([0.28, 0.38, 0.48, 0.58, 0.68, 0.78, 0.9].map((k, i) => ({ p: fa(k), x: wr(k) + (i % 2) * 0.8, y: (wr(k) + (i % 2) * 0.8) * 0.94 })), ref, 9, 20), { cap: [true, true], dk: (i) => (i % 2 ? -0.08 : 0.06) });
    grip(b, `hand${S}`, M.hand, ha, A.way, sub(el, ha), 2.3, 1.95);
  }

  // --- HIS HEAD: low before the hump; bald, a jaw like a drawer, big ears; the red cloth over his eyes, tied behind, its two ends hanging ---
  {
    const L0 = q.look, yawed = turn(X, Z, L0.yaw), l0 = cross(Z, yawed), ff = turn(yawed, l0, -L0.pitch), fl = turn(l0, ff, L0.roll), fu = cross(ff, fl);
    const c = q.head, HK = 1.3, h = (f: number, l: number, u: number): V3 => at3(c, ff, f * HK, fl, l * HK, fu, u * HK);
    b.loft('nape', M.skin, along([{ p: at3(q.neck, Z, -4), x: 11, y: 11 }, { p: lerp3(q.neck, c, 0.45), x: 9.6, y: 9.6 }, { p: h(-2, 0, -1), x: 8.2, y: 8.2 }], X, 9), { cap: [true, true] });
    const egg = (u: number, f0: number, f1: number, w: number, e = 2.3): V3[] => Array.from({ length: 12 }, (_, j) => { const a = (j / 12) * 2 * Math.PI, C = Math.cos(a), s = Math.sin(a), r = (Math.abs(C) ** e + Math.abs(s) ** e) ** (-1 / e); return h((f0 + f1) / 2 + (C * r * (f1 - f0)) / 2, s * r * w, u); });
    b.loft('skull', M.face, [egg(-3, -8, 8.4, 7.6), egg(1, -9.4, 8.6, 8.4), egg(5, -9.4, 8, 8.2), egg(8.4, -7.6, 5.8, 6.8), egg(10.6, -4.4, 2.6, 4)], { cap: [true, true] });
    b.loft('jaw', M.jaw, [egg(-1.5, -5, 8.4, 7.8, 2.6), egg(-5, -3.5, 10.6, 8.2, 2.8), egg(-8.4, -1.5, 11.2, 7.2, 2.8), egg(-10.6, 1, 9, 4.8, 2.6)], { cap: [true, true], dk: (i) => (i === 2 ? -0.05 : 0) });
    // (the mouth: a shut line, drawn down; the lower lip stands out over the chin)
    b.loft('mouth', M.black, [[5, -6.4, 10.3], [2.6, -5.5, 11.6], [-2.6, -5.5, 11.6], [-5, -6.4, 10.3]].map(([l, u, f]) => [h(f, l, u + 0.55), h(f + 0.5, l, u - 0.55)]), { open: true, back: M.black });
    b.loft('jaw', M.jaw, along([{ p: h(10.6, 4, -7.6), x: 0.7, y: 0.9 }, { p: h(11.9, 0, -7.2), x: 1.3, y: 1.3 }, { p: h(10.6, -4, -7.6), x: 0.7, y: 0.9 }], fu, 5), { cap: [true, true], dk: () => -0.1 });
    b.loft('nose', M.nose, [[h(8.6, 1.5, 3), h(8.6, -1.5, 3), h(9.6, 0, 3.4)], [h(8.4, 2.6, -1), h(8.4, -2.6, -1), h(13.6, 0, 0)], [h(8.6, 3.4, -3.2), h(8.6, -3.4, -3.2), h(14.6, 0, -2.6)], [h(8.6, 1.4, -4), h(8.6, -1.4, -4), h(10.4, 0, -4)]], { cap: [true, true], dk: (_i, j) => (j === 0 ? -0.06 : 0.05) });
    for (const S of [1, -1]) b.loft(`ear${S}`, M.face, [[-3.4, 1.4, 2.6], [-1.2, 3.4, 4.6], [1.6, 3.0, 5.0], [3.0, 1.0, 3.2]].map(([u, o, w]) => [h(0.5 + w * 0.3, S * 8, u - 1), h(-1 - w * 0.5, S * (8 + o), u), h(-1.5 - w * 0.6, S * 8, u - 1)]), { cap: [true, true] });
    // (the cloth: broad over the brow and the eyes, a fold across it)
    const band = (u: number, o: number, tilt: number): V3[] => egg(u, -9.2 - o, 8.6 + o, 8.3 + o).map((p) => at3(p, fu, tilt * dot(sub(p, c), fl)));
    b.loft('cloth', M.red, [band(-1.4, 0.4, 0.04), band(-0.6, 1.5, 0.04), band(1.8, 1.2, 0.05), band(2.4, 1.8, 0.06), band(5.0, 1.3, 0.07), band(5.6, 0.2, 0.07)], { dk: (i, j) => [-0.06, -0.04, -0.14, 0.05, 0.08][i] + (j % 3 === 1 ? -0.03 : 0.01) });
    b.ball('knot', M.red, h(-11.4, 1, 3), mul(ff, 2.2), mul(fl, 2.6), mul(fu, 2.4), 3, 6);
    for (const [i, s] of [1, -1].entries()) {
      const p0 = h(-12.6, 1 + s * 1.6, 2.4), pts = [0, 6, 13, i ? 17 : 22].map((d, j) => at3(p0, Y, d * 0.8, X, -d * 0.5, Z, (i ? -0.55 : -0.18) * d + Math.sin(j * 1.9 + i) * 1.3));
      b.loft(`tail${i}`, M.ends, pts.map((p, j) => { const w = [2.2, 2.8, 3.2, 2.4][j]; return [at3(p, Z, -w), at3(p, X, -0.9), at3(p, Z, w)]; }), { open: true, back: M.ends, dk: (j) => (j % 2 ? -0.08 : 0.04) });
    }
  }

  // --- HIS STONE ---
  if (q.stone) stoneOf(b, M, q.stone);

  // --- THE AXE: a headsman's: a haft as long as his arm, a broad blade that flares to both sides, blue iron, its edge alone ground bright ---
  {
    const hx = (d: number, r: number): V3[] => ring(at3(A.eye, A.way, d), mul(A.out, r * 1.15), mul(n, r), 7);
    b.loft('haft', M.wood, [-A.foot - 3, -A.foot, -A.foot + 4, -A.foot * 0.66, -A.foot * 0.33, 0, 8, 10].map((d, i) => hx(d, [2.2, 3.4, 2.5, 2.4, 2.4, 2.5, 2.7, 2.1][i])), { cap: [true, true], dk: (i) => [0.08, 0, 0.1, -0.02, -0.02, 0.04, 0.08][i] });
    b.block('eye', M.iron, at3(A.eye, A.out, -0.6), mul(A.out, 5.4), mul(n, 4), mul(A.way, 6));
    const U = [0, 0.3, 0.6, 0.85, 1], Yn = 12, P = (u: number, j: number, g: number): V3 => { const y = (j / Yn) * 2 - 1, x = mixn(3.5, edgeOut(y) - 3.4, u), ht = y > 0 ? mixn(5.4, HORN_UP - 1, u ** 1.9) : mixn(5.4, HORN_DN - 1.2, u ** 2.1); return at3(A.eye, A.out, x, A.way, y * ht, n, g * mixn(3, 1.0, u)); };
    const E = (j: number): V3 => { const y = (j / Yn) * 2 - 1; return at3(A.eye, A.out, edgeOut(y), A.way, y * (y > 0 ? HORN_UP : HORN_DN)); };
    for (const g of [1, -1]) {
      for (let i = 0; i + 1 < U.length; i++) for (let j = 0; j < Yn; j++) { const nn = mul(n, g), dk = i > 1 ? 0.07 : -0.05; b.tri('blade', M.steel, P(U[i], j, g), P(U[i + 1], j, g), P(U[i + 1], j + 1, g), dk, -1, undefined, nn); b.tri('blade', M.steel, P(U[i], j, g), P(U[i + 1], j + 1, g), P(U[i], j + 1, g), dk, -1, undefined, nn); }
      for (let j = 0; j < Yn; j++) b.quad('bevel', M.ground, P(1, j, g), E(j), E(j + 1), P(1, j + 1, g));
    }
    for (const j of [0, Yn]) { for (let i = 0; i + 1 < U.length; i++) b.quad('blade', M.steel, P(U[i], j, 1), P(U[i + 1], j, 1), P(U[i + 1], j, -1), P(U[i], j, -1), 0.06); b.tri('bevel', M.ground, P(1, j, 1), E(j), P(1, j, -1)); }
  }
  return b;
}

/** THE GRINDSTONE, upright in its iron fork: its rim worn hollow in the middle and chipped; the fork's two arms from the axle to a bridge behind the rim, one stem from there to the bar he leans on. */
function stoneOf(b: Solid7, M: Mats, s: NonNullable<AgPose['stone']>): void {
  const a = s.ax, u0 = sq([0, 0, 1], a), v0 = cross(a, u0), NR = 32, R = s.r, H = s.half;
  const chip = (j: number): number => ({ 4: 1.4, 5: 2.2, 13: 1.1, 21: 1.7, 22: 1.0, 27: 1.3 } as Record<number, number>)[j] ?? 0;
  const P = (j: number, r: number, h: number): V3 => { const g = (j / NR) * 2 * Math.PI + s.roll; return at3(s.c, u0, Math.cos(g) * r, v0, Math.sin(g) * r, a, h); };
  const face = b.stuff({ ramp: STONE, gain: 1.35, lift: 0.0, edge: true, least: 2, whole: 6, paint: (_u, _v, _t, p) => {
    const d = sub(p, s.c), x = dot(d, v0), y = dot(d, u0), q = (y * 0.75 - x * 0.35) / R + (noise(x / 11 + 3, y / 11, 43) - 0.5) * 0.45;
    return q > 0.4 ? 1 : q < -0.55 ? -1 : 0;
  } });
  const rim = b.stuff({ ramp: STONE, gain: 1.35, lift: 0.0, edge: true, whole: 4, paint: (u, v) => (noise(v * 15, u * 1.5, 45) > 0.68 ? -1 : 0) });
  for (const g of [1, -1]) {
    const rows = [5, 14, 22, R - 1.8].map((r) => Array.from({ length: NR }, (_, j) => P(g > 0 ? j : NR - j, r - (r > 25 ? chip(g > 0 ? j % NR : (NR - j) % NR) : 0), g * H)));
    b.loft(`stoneface${g}`, face, rows.slice().reverse(), {});
  }
  const prof: [number, number][] = [[-H, R - 1.8], [-H + 1.8, R], [-3.2, R], [-2, R - 1.8], [2, R - 1.8], [3.2, R], [H - 1.8, R], [H, R - 1.8]];
  b.loft('stonerim', rim, prof.map(([h, r]) => Array.from({ length: NR }, (_, j) => P(j, r - chip(j) * (Math.abs(h) > 4 ? 1 : 0.2), h))), { dk: (i) => [0.1, 0, -0.12, -0.05, 0.08, 0, 0.1][i] });
  // (the fork: an arm each side from the axle, joined by a bridge close behind the rim, and on to a half hoop that lies round his waist: he leans into it and the stone goes before him)
  const out = H + 3.2, hoop = 21, E = (g: number): V3 => at3(s.bar, [0.1, 1, 0], g * hoop);
  const flatbar = (nm: string, from: V3, to: V3, wide: V3, thick: V3, k0: number, k1: number, t: number): void => b.loft(nm, M.old, [[from, k0], [to, k1]].map(([c, k]) => ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([x, y]) => at3(c as V3, wide, x * (k as number), thick, y * t))), { cap: [true, true] });
  for (const g of [1, -1]) {
    const c = at3(s.c, a, g * out), way = norm(sub(E(g), c)), w = sq(u0, way);
    flatbar(`arm${g}`, c, at3(E(g), way, 1), w, a, 3.6, 2.9, 1.7);
    b.loft(`axle${g}`, M.old, [ring(at3(s.c, a, g * H), mul(u0, 7), mul(v0, 7), 8, undefined, 22), ring(at3(s.c, a, g * (out - 1.6)), mul(u0, 6), mul(v0, 6), 8, undefined, 22)], { cap: [false, true], dk: () => -0.1 });
    b.loft(`nut${g}`, M.old, [ring(at3(c, a, g * 1.2), mul(u0, 4.8), mul(v0, 4.8), 8, undefined, 22), ring(at3(c, a, g * 3.6), mul(u0, 3.4), mul(v0, 3.4), 8, undefined, 22)], { cap: [true, true], dk: () => 0.1 });
  }
  const H2 = Array.from({ length: 9 }, (_, i) => { const g = mixn(88, -88, i / 8) * D; return at3(s.bar, [1, 0, 0], Math.cos(g) * 13, [0.1, 1, 0], Math.sin(g) * hoop); });
  b.loft('hoop', M.old, along(H2.map((p) => ({ p, x: 3.2, y: 1.8 })), [0, 0, 1], 4, 45), { cap: [true, true] });
}

/** Where the axe's edge lies on the stone. */
export function contactOf(q: AgPose): V3 { return at3(q.axe.eye, q.axe.out, edgeOut(q.axe.at), q.axe.way, q.axe.at * HORN_UP); }
/** The sparks: one long fan off the edge, the way the stone turns under it: white where they leave the steel, gold on their way, the last of each pink. */
function sparksOf(b: Solid7, m: number, q: AgPose): void {
  if (!q.sparks || !q.stone) return;
  const c = contactOf(q), f = norm(cross(q.stone.ax, [0, 0, 1])), l: V3 = cross([0, 0, 1], f), RAYS = 10;
  for (let i = 0; i < RAYS; i++) {
    const k = i / (RAYS - 1), up = mixn(-12, 26, k) * D, sw = mixn(-0.12, 0.12, hash(i, 5, 73)), L = (64 - 22 * Math.abs(k - 0.55) * 2) * mixn(0.86, 1.1, hash(i, 6, 74)) * q.sparks;
    const way = norm(add(add(mul(f, Math.cos(up)), mul([0, 0, 1], Math.sin(up))), mul(l, sw))), at = (r: number): V3 => at3(c, way, r, [0, 0, -1], (r / 50) ** 2 * 9), e = norm(cross(way, l));
    // (each: a long streak, then a shorter one, then a spark by itself)
    const cut = mixn(0.5, 0.66, hash(i, 7, 75)), parts: [number, number, number][] = [[0, cut, 1], [cut + 0.07, cut + 0.24, 0.85], ...(i % 2 ? [[cut + 0.33, cut + 0.42, 0.75] as [number, number, number]] : [])];
    for (const [n, [r0, r1, w]] of parts.entries()) {
      const mid = mixn(r0, r1, 0.45), v = (r: number): number => mixn(6.4, 2.4, r ** 1.4), W = 1.1 * w;
      b.loft(`ray${i}_${n}`, m, [[r0, n ? 0.4 : 0.7], [mid, 1], [r1, 0.35]].map(([r, x]) => [at3(at(r * L), e, -W * x), at3(at(r * L), e, W * x)]), { open: true, back: m });
      const T = b.tris.length; [v(r0), v(r0), v(r1), v(r1)].forEach((t, j) => { (b.tris[T - 4 + j] as { uv: readonly number[] }).uv = [t, 0, t, 0, t, 0]; });
    }
  }
  b.glows.push({ a: at3(c, [0, 0, 1], 2), b: at3(c, f, 10), r: 12, k: 0.9 });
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
export const AG_SIZE = 0.76;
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
