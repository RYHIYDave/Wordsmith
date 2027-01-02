// THE AXE GRINDER: the large enemy of the Headsman's Yard (floor 2), as a solid of flat pieces under one light from the upper left (art/anew_solid.ts). Pictures first: nothing of the game shows him.
// WHO HE IS: he grinds the Headsman's axes: a giant who carries his grindstone in his left fist as another carries a shield, and lays the axe to its rim. WHERE: in the yard, beside the block.
// WHAT OF: pale scarred flesh, a black beard singed at its ends, a narrow iron band over his eyes with one slit against the sparks; a plain dark leather apron, a broad sash of the Headsman's red, and over it
// a heavy belt with three worn-out axe heads behind; a thick buff stone, gouged and worn hollow, on an iron grip through its middle; a great long-hafted headsman's axe, its edge alone bright.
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
const STONE = ramp7('#262136', '#423d52', '#67626f', '#8f8989', '#b6afa2', '#d8d0ba', '#f5eed8');
const WETSTONE = ramp7('#1e1830', '#362c44', '#564854', '#7a6a66', '#a0907e', '#c4b69a', '#eae0c4');
const RUST = ramp7('#1c0a1a', '#3c1620', '#642a22', '#8e4626', '#b86a32', '#dc9a54', '#f6cc90');
const IRON = ramp7('#0e0c28', '#1e1c42', '#363a5c', '#56607e', '#8290a6', '#b4c2ca', '#eef4ee');
const STEEL = ramp7('#12122e', '#222648', '#384068', '#546084', '#7686a2', '#a6b6c4', '#e2ecec');
const GROUND = ramp7('#8088ac', '#98a4c0', '#b4c2d2', '#d2dee0', '#eaf2ea', '#fafcf2', '#fffff8');
const WOOD = ramp7('#140a26', '#2a1634', '#4a2a40', '#744a48', '#a27256', '#cea070', '#f2d2a0');
/** His beard; a healed cut. */
const BEARD = ramp7('#08040f', '#130a19', '#211524', '#33222e', '#4b343a', '#6b4e4c', '#988070');
const SCAR = ramp7('#3c1830', '#5e2a3c', '#874650', '#b06a68', '#d2928a', '#ecbcb0', '#fae2d6');
const BLACK = ramp7('#0a0518', '#0a0518', '#0e081c', '#120a22', '#160e28', '#1c122e', '#221834');
const SPARK = ramp7('#8c1058', '#d0206a', '#ff4f8a', '#ff8a5a', '#ffb83c', '#ffe27a', '#fffbe0');

interface Mats { [k: string]: number }

/** A hand closed round a bar: at `g` along `ax`, come to from `from`. */
function grip(b: Solid7, nm: string, m: number, g: V3, ax: V3, from: V3, r: number, big: number, open = 0): void {
  // (`open`: 0 shut round it, 1 the fingers out, a little bent, as a hand that waits for something)
  const o = sq(from, ax), t = cross(ax, o), P = (deg: number, k: number, h: number): V3 => at3(g, o, Math.cos(deg * D) * k, t, Math.sin(deg * D) * k, ax, h);
  const pal = (deg: number, wd: number): V3[] => [P(deg, r + 0.1, -wd), P(deg, r + 0.1, wd), P(deg, r + 2.6 * big, wd * 0.86), P(deg, r + 2.6 * big, -wd * 0.86)];
  b.loft(`${nm}palm`, m, [pal(-60, 2.2 * big), pal(0, 3.0 * big), pal(58, 3.0 * big)], { cap: [true, true], dk: () => 0.04 });
  for (let i = 0; i < 4; i++) {
    const h = (i - 1.5) * 1.6 * big, pts = [40, 100, 156, [214, 230, 224, 204][i]].map((deg, j) => lerp3(P(deg, r + [2.1, 1.9, 1.5, 1.1][j] * (big * 0.8), h - j * 0.45), P([52, 96, 124, 142][j] + (i % 2) * 5, r + [2.2, 3.5, 5.5, 7.8][j] * (big * 0.8), h * (1 + j * 0.03)), open));
    b.loft(`${nm}f${i}`, m, along(pts.map((p, j) => ({ p, x: (1.0 - j * 0.09 * (1 - open * 0.6)) * big * (1 + open * 0.12), y: (0.86 - j * 0.07 * (1 - open * 0.6)) * big * (1 + open * 0.14) })), ax, 5, 36), { cap: [true, true], dk: (k) => (k === 0 ? 0.1 : 0) - (i % 2) * 0.05 });
  }
  const th = [P(-48, r + 2.1 * big, 1.9 * big), P(-104, r + 1.6 * big, 3.4 * big), P(-160, r + 1.1 * big, 3.9 * big)].map((p, j) => lerp3(p, P([-50, -88, -112][j], r + [2.1, 2.6, 4.2][j] * big, [1.9, 3.9, 5.4][j] * big), open));
  b.loft(`${nm}th`, m, along(th.map((p, j) => ({ p, x: (1.2 - j * 0.22) * big, y: (1.1 - j * 0.2) * big })), ax, 5, 36), { cap: [true, true] });
}

/** The axe's blade: how deep, how far its edge runs to its upper horn and to its lower one, how round it is. */
const DEEP = 22, HORN_UP = 18, HORN_DN = 23, ROUND = 7.5;
export const hornAt = (y: number): number => (y > 0 ? HORN_UP : HORN_DN);
export const edgeOut = (y: number): number => DEEP + 3.4 - ROUND * y * y;
/** A way a part of him is turned from how it stands in the picture (`WORKING`): where his own forward, left and up have gone. */
export type Rot = readonly [V3, V3, V3];
/** A foot: the place under its ankle, its way forward, its way up; `k`: the way his kneecap looks. */
export interface Foot { o: V3; f: V3; z: V3; k: V3 }
/** A hand that holds neither grip nor haft (or is on its way): where, the way a bar would run through it, how far open. */
export interface Hand { p: V3; bar: V3; open: number }
/** WHAT MOTION ADDS (art/axe_grinder_moves.ts): left out, he is the picture as it stands. */
export interface Moved {
  /** How each place of his spine is turned: pelvis, waist, ribs, chest, yoke, neck. */
  rot: readonly Rot[];
  /** How the skirt of his apron hangs; how far its hem, the ends of his beard and the old axe heads are behind him, in dots. */
  skirt: Rot; hem: V3; beard: V3; hang: V3;
  L: Foot; R: Foot; left: Hand; right: Hand | null;
  /** Lying: nothing of him goes under the floor. */
  flat: boolean;
}
/** How he stands: his joints, his stone in its fork, his axe. */
export interface AgPose {
  moved?: Moved;
  pelvis: V3; waist: V3; ribs: V3; chest: V3; yoke: V3; neck: V3; head: V3; turn: number; look: { yaw: number; pitch: number; roll: number };
  hipL: V3; kneeL: V3; ankL: V3; hipR: V3; kneeR: V3; ankR: V3; toeL: number; toeR: number;
  /** His shoulders; which way each elbow stands out; how long his upper arm and his forearm are. */
  shL: V3; elL: V3; shR: V3; elR: V3; arm: readonly [number, number];
  /** The stone: its middle, the way its face looks (his fist is on the other side of it), how big, how thick, how far it has spun, which way it spins (1: its top goes outward). */
  stone: { c: V3; ax: V3; r: number; half: number; roll: number; spin: number } | null;
  /** The axe: where the haft meets its head, the way the haft runs (foot to head), the way its edge looks, how long; how far down it his right fist is; where along its edge it touches the stone. */
  axe: { eye: V3; way: V3; out: V3; foot: number; hold: number; at: number };
  sparks: number; t: number; jet?: Jet;
}
/** The axe laid on the stone: where its edge touches, the haft's way, the edge's, and how far along the edge toward its upper horn that place is (0 its middle, 1 the horn). */
export const laid = (touch: V3, way0: V3, out0: V3, along1: number): Pick<AgPose['axe'], 'eye' | 'way' | 'out' | 'at'> => { const way = norm(way0), out = sq(out0, way); return { way, out, at: along1, eye: at3(touch, out, -edgeOut(along1), way, -along1 * hornAt(along1)) }; };
export const WORKING: AgPose = {
  pelvis: [-5, 0, 50], waist: [-5, 0, 62], ribs: [-3, 0, 76], chest: [-1, 0, 89], yoke: [0, 0, 98], neck: [3, 0, 109], head: [9, 1, 123], turn: 0, look: { yaw: 16, pitch: 22, roll: 0 },
  hipL: [-7, 10, 49], kneeL: [-2, 18, 27], ankL: [-9, 20, 4], hipR: [-4, -11, 49], kneeR: [6, -21, 27], ankR: [0, -25, 4], toeL: 20, toeR: -6,
  shL: [3, 33, 94], elL: [-0.5, 0.2, 0.2], shR: [1, -34, 97], elR: [-0.6, -0.8, 0], arm: [35, 36],
  stone: { c: [2, 84, 44], ax: norm([0.62, 0.78, 0]), r: 30, half: 11, roll: 0, spin: 1 },
  axe: { ...laid([8, 79, 73.5], [-0.2, 0.87, 0.47], [-0.25, 0.1, -1], -0.5), foot: 126, hold: 104, at: -0.5 },
  sparks: 1, t: 0,
};

export function buildAg(q: AgPose): Solid7 {
  const b = new Solid7();
  b.fire = SPARK; b.deepSeams = true; b.parted = true;
  const M: Mats = {};
  M.skin = b.stuff({ ramp: SKIN, gain: 1.6, lift: -0.1, edge: true, whole: 10, least: 2 });
  M.face = b.stuff({ ramp: SKIN, gain: 1.4, lift: 0.02, whole: 2, least: 2 });
  M.nose = b.stuff({ ramp: SKIN, gain: 1.2, lift: 0.16, whole: 1, least: 2 });
  M.jaw = b.stuff({ ramp: SKIN, gain: 1.35, lift: -0.06, whole: 5, least: 1 });
  M.wrap = b.stuff({ ramp: WRAP, gain: 1.4, lift: -0.04, edge: true, whole: 3 });
  M.hand = b.stuff({ ramp: SKIN, gain: 1.35, lift: 0.0, bold: 1.4, least: 1 });
  M.apron = b.stuff({ ramp: APRON, gain: 1.25, lift: -0.08, edge: true, whole: 22, least: 1 });
  M.old = b.stuff({ ramp: IRON, gain: 1.05, lift: -0.1, whole: 3 });
  M.worn = b.stuff({ ramp: IRON, gain: 0.9, lift: 0.02, least: 2, whole: 6 });
  M.belt = b.stuff({ ramp: HIDE, gain: 1.35, lift: -0.04, edge: true, whole: 4 });
  M.visor = b.stuff({ ramp: IRON, gain: 1.15, lift: -0.06, whole: 3 });
  M.beard = b.stuff({ ramp: BEARD, gain: 1.3, lift: -0.12, edge: true, whole: 6, takes: 0.3 });
  M.singed = b.stuff({ ramp: RUST, gain: 1.2, lift: -0.04, whole: 2 });
  M.scar = b.stuff({ ramp: SCAR, gain: 1.0, lift: 0.02, bold: 1.6, takes: 0 });
  M.wet = b.stuff({ ramp: WETHIDE, gain: 1.35, lift: -0.04, edge: true, whole: 4 });
  M.hide = b.stuff({ ramp: HIDE, gain: 1.5, lift: -0.1, edge: true, whole: 5 });
  M.red = b.stuff({ ramp: RED, gain: 1.15, lift: -0.17, whole: 4, takes: 0 });
  M.trouser = b.stuff({ ramp: TROUSER, gain: 1.3, lift: -0.06, whole: 4 });
  M.boot = b.stuff({ ramp: BOOT, gain: 1.25, lift: -0.05, edge: true, whole: 3 });
  M.rust = b.stuff({ ramp: RUST, gain: 1.3, lift: -0.04 });
  M.wetstone = b.stuff({ ramp: WETSTONE, gain: 1.3, lift: -0.05 });
  M.iron = b.stuff({ ramp: IRON, gain: 1.4, lift: -0.06, edge: true, bold: 1.2 });
  M.steel = b.stuff({ ramp: STEEL, gain: 1.3, lift: -0.1, gloss: 0.97, shine: 1, whole: 5, least: 3 });
  M.ground = b.stuff({ ramp: GROUND, gain: 1.1, lift: 0.25, bold: 2.2, least: 3, takes: 0 });
  M.wood = b.stuff({ ramp: WOOD, gain: 1.3, lift: -0.05, bold: 1.5 });
  M.black = b.stuff({ ramp: BLACK, takes: 0 });
  M.spark = b.stuff({ ramp: SPARK, takes: 0, glows: true, bold: 2, paint: (u, _v, t) => clamp(Math.round(u), 0, 6) - t });
  const X: V3 = [1, 0, 0], Y: V3 = [0, 1, 0], Z: V3 = [0, 0, 1];
  // (MOVED, what lies on his trunk is told where it lies in the picture, `Q`, and carried from there to where that part of him is now: `on` a place, `way` a direction, `hung` what hangs from his hips)
  const mv = q.moved, Q = mv ? WORKING : q, S0 = [Q.pelvis, Q.waist, Q.ribs, Q.chest, Q.yoke, Q.neck], S1 = [q.pelvis, q.waist, q.ribs, q.chest, q.yoke, q.neck];
  const CY = turn(Y, Z, Q.turn), CX = turn(X, Z, Q.turn), still: Rot = [CX, CY, Z], R = (i: number): Rot => (mv ? mv.rot[i] : still);
  const spin = (w: Rot, p: V3): V3 => at3(mul(w[0], p[0]), w[1], p[1], w[2], p[2]);
  const spot = (u: number): [number, number] => { let i = 0; while (i < 4 && u > S0[i + 1][2]) i++; return [i, clamp((u - S0[i][2]) / (S0[i + 1][2] - S0[i][2]), -1, 2)]; };
  const way = (w: V3, u: number): V3 => { if (!mv) return w; const [i, k0] = spot(u), k = clamp(k0), a = mv.rot[i], c = mv.rot[i + 1], x = norm(lerp3(a[0], c[0], k)), y = sq(lerp3(a[1], c[1], k), x); return spin([x, y, cross(x, y)], w); };
  const on = (p: V3): V3 => { if (!mv) return p; const [i, k] = spot(p[2]); return add(lerp3(S1[i], S1[i + 1], k), way(sub(p, lerp3(S0[i], S0[i + 1], k)), p[2])); };
  const hung = (p: V3): V3 => { if (!mv) return p; const k = sm(clamp((53 - p[2]) / 9)), h = clamp((48 - p[2]) / 20); return k <= 0 ? on(p) : lerp3(on(p), add(add(q.pelvis, spin(mv.skirt, sub(p, Q.pelvis))), mul(mv.hem, h ** 1.4)), k); };
  type Legs = readonly (readonly [V3, V3, number, number])[];
  const legsOf = (w: AgPose): Legs => [[w.hipL, w.kneeL, 12.5, 11], [w.hipR, w.kneeR, 12.5, 11], [w.kneeL, lerp3(w.kneeL, w.ankL, 0.6), 11, 9], [w.kneeR, lerp3(w.kneeR, w.ankR, 0.6), 11, 9]], LEGS = legsOf(q), LEGS0 = legsOf(Q);
  /** How far a place of cloth must go along `e` to lie outside his legs (in the picture his right thigh stands out past the apron's side: that much it may here too). */
  const clear = (p: V3, e: V3, by: number, p0?: V3, e0?: V3): number => Math.max(0, out(LEGS, p, e, by) - (p0 && e0 ? out(LEGS0, p0, e0, by) : 0));
  const out = (LEGS: Legs, p: V3, e: V3, by: number): number => {
    for (let d = 0; d < 40; d += 0.5) {
      const c = at3(p, e, d);
      if (!LEGS.some(([a, b1, r0, r1]) => { const ab = sub(b1, a), k = clamp(dot(sub(c, a), ab) / dot(ab, ab)); return len(sub(c, lerp3(a, b1, k))) < mixn(r0, r1, k) + by; })) return d;
    }
    return 0;
  };

  // --- HIS LEGS: two pillars, set apart; wide trousers, bound under the knee, heavy boots ---
  for (const S of ['L', 'R'] as const) {
    const hip = S === 'L' ? q.hipL : q.hipR, kn = S === 'L' ? q.kneeL : q.kneeR, an = S === 'L' ? q.ankL : q.ankR, yaw = S === 'L' ? q.toeL : q.toeR, F0 = turn(X, Z, yaw), ft: Foot = mv ? mv[S] : { o: [an[0], an[1], 0], f: F0, z: Z, k: F0 }, F = ft.f, U = ft.z, L = cross(U, F), K = ft.k;
    b.loft(`leg${S}`, M.trouser, along([{ p: hip, x: 12.5, y: 12 }, { p: lerp3(hip, kn, 0.55), x: 12, y: 11.4 }, { p: kn, x: 10.6, y: 10 }, { p: lerp3(kn, an, 0.4), x: 9.4, y: 9 }, { p: lerp3(kn, an, 0.6), x: 7, y: 7 }], K, 9, 20), { cap: [true, true], dk: (i, j) => [0.02, -0.03, 0.05, -0.04, 0.03, -0.02, 0.04, -0.05, 0][j] + (i === 2 ? 0.06 : 0) });
    b.loft(`bind${S}`, M.boot, along([{ p: lerp3(kn, an, 0.46), x: 8.4, y: 8.2 }, { p: lerp3(kn, an, 0.56), x: 9, y: 8.8 }, { p: lerp3(kn, an, 1), x: 7.4, y: 7.2 }], K, 9, 20), { cap: [true, true], dk: (i) => (i ? -0.04 : 0.1) });
    const g: V3 = ft.o, sole = (d: number, w: number, h: number): V3[] => [at3(g, F, d, L, -w, U, 0), at3(g, F, d, L, w, U, 0), at3(g, F, d, L, w * 0.92, U, h * 0.6), at3(g, F, d, L, w * 0.5, U, h), at3(g, F, d, L, -w * 0.5, U, h), at3(g, F, d, L, -w * 0.92, U, h * 0.6)];
    b.loft(`foot${S}`, M.boot, [sole(-8, 5.2, 9), sole(-2, 7.2, 12), sole(6, 8, 10.5), sole(13, 8.2, 8.4), sole(18, 5.4, 5.4)], { cap: [true, true], dk: (i) => (i % 2 ? 0.03 : -0.02) });
  }

  // --- HIS TRUNK: a wedge, broad at the shoulders. Bare above, the apron round all of it below ---
  const box = (e: number) => (deg: number): number => { const c = Math.abs(Math.cos(deg * D)), v = Math.abs(Math.sin(deg * D)); return (c ** e + v ** e) ** (-1 / e); };
  const body = [{ p: q.pelvis, x: 18.5, y: 14.5 }, { p: q.waist, x: 20, y: 15 }, { p: q.ribs, x: 26.5, y: 17.5 }, { p: q.chest, x: 31.5, y: 18.5 }, { p: q.yoke, x: 30, y: 15.5 }, { p: lerp3(q.yoke, q.neck, 0.6), x: 17, y: 12 }, { p: q.neck, x: 10.5, y: 10 }];
  const N = 20, all = body.map((_, i) => along(body, R([0, 1, 2, 3, 4, 5, 5][i])[1], N, 9, (_i, d) => box(2.5)(d))[i]);
  b.loft('flesh', M.skin, all.slice(2), { cap: [true, true] });
  // (the yoke of his neck, a great muscle to each shoulder)
  for (const S of [1, -1]) b.loft(`trap${S}`, M.skin, along([{ p: at3(q.head, R(5)[2], -7, R(5)[0], -5, R(5)[1], S * 3), x: 6, y: 6 }, { p: at3(q.neck, R(4)[1], S * 10, R(4)[0], -3, R(4)[2], -1), x: 7.5, y: 8 }, { p: at3(S > 0 ? q.shL : q.shR, R(3)[2], 3, R(3)[1], -S * 7), x: 7.5, y: 9 }, { p: at3(S > 0 ? q.shL : q.shR, R(3)[2], 1), x: 6, y: 7 }], R(4)[2], 9), { cap: [true, true], dk: () => 0.02 });
  {
    // (the apron, close to him, its upper edge lower at the back; few folds, drawn together at the waist)
    const wider = (r: V3[], c: V3, k: number, fold: number): V3[] => r.map((p, j) => at3(c, sub(p, c), k + fold * [1, -0.4, -1, 0.5][j % 4]));
    const mid = (i: number): V3 => body[i].p, top = all[3].map((p, j) => lerp3(all[2][j], p, dot(sub(p, mid(3)), R(3)[0]) > 0 ? 1.0 : 0.94));
    b.loft('apron', M.apron, [wider(all[0], mid(0), 1.07, 0.02), wider(all[1], mid(1), 1.06, 0.025), wider(all[2], mid(2), 1.05, 0.012), wider(top, mid(3), 1.05, 0)], { back: M.apron, dk: (i, j) => [0.03, -0.03, 0.02, -0.04][j % 4] * (2 - i) * 0.6 });
    b.loft('apronedge', M.hide, [wider(top, at3(mid(3), R(3)[2], -1.4), 1.065, 0).map((p) => at3(p, R(3)[2], -1.4)), wider(top, mid(3), 1.085, 0), wider(top, mid(3), 1.03, 0).map((p) => at3(p, R(3)[2], 0.8))], { dk: () => -0.12 });
    // (its skirt: to his shins before, to his knees behind)
    const K = 24, skirt = (c: V3, rx: number, ry: number, fold: number, hem: boolean): V3[] => {
      const P0 = Array.from({ length: K }, (_, j) => { const g = ((j + 0.5) / K) * 2 * Math.PI, f = 1 + fold * [1, 0.1, -1, -0.1][j % 4], cs = Math.cos(g); return at3(c, CX, cs * rx * f, CY, Math.sin(g) * ry * f, Z, hem ? (cs > 0.35 ? 0 : cs < -0.2 ? 1 : 4) + [0, 1.2, -0.6, 0.4, -1, 0.8][j % 6] : 0); }), P = P0.map(hung);
      if (!mv) return P;
      // (a knee that lifts or a thigh that goes back takes the leather with it, and what lies beside it in a slope)
      const m = hung(c), e = P.map((p) => norm(sub(p, m))), d = P.map((p, j) => clear(p, e[j], 1.4, P0[j], norm(sub(P0[j], c))));
      return P.map((p, j) => { let o = 0; for (let i = -6; i <= 6; i++) o = Math.max(o, d[(j + i + K) % K] - i * i * 0.45); return o > 1.5 ? at3(p, e[j], o) : p; });
    };
    b.loft('skirt', M.apron, [skirt(at3(Q.waist, Z, -3), 15.6, 21, 0.01, false), skirt(at3(Q.pelvis, Z, 1), 18, 24, 0.03, false), skirt(at3(Q.pelvis, Z, -10, X, 1), 19.5, 26, 0.05, false), skirt(at3(Q.pelvis, Z, -20, X, 1), 20.5, 27.5, 0.07, true)], { back: M.black, dk: (i, j) => [0.05, 0.01, -0.07, 0.01][j % 4] * (0.5 + i * 0.25) });
    // (and under the belt a broad sash of the Headsman's red, wound twice, its end tucked down at his right hip)
    b.loft('sash', M.red, [[6.5, 1.0], [5.6, 1.07], [1, 1.09], [0.4, 1.05], [-0.4, 1.1], [-5, 1.12], [-6, 1.03]].map(([z, k]) => ring(at3(Q.waist, Z, z - 4), mul(CX, 16.4 * k), mul(CY, 22 * k), 18, undefined, 10).map(on)), { dk: (i, j) => [0.08, 0.02, -0.18, -0.06, 0.02, -0.1][i] + [0.03, -0.05, 0, 0.04, -0.03, 0][j % 6] });
    b.loft('sashend', M.red, [[0, 5, 0], [8, 5.6, 1.2], [17, 6.4, 2.6], [22, 5, 3]].map(([d, w, o]) => { const p = at3(Q.waist, Z, -7 - d, CY, -19 - o, CX, 11 + o * 0.6), e = norm(add(CX, mul(CY, 0.9))), row = [at3(p, e, -w), at3(p, CY, -1.5), at3(p, e, w)]; if (!mv) return row; const c0 = at3(Q.pelvis, Z, p[2] - Q.pelvis[2]), c = hung(c0), put = row.map(hung), ew = norm(sub(put[1], c)), ew0 = norm(sub(row[1], c0)), far = Math.max(...put.map((x, i) => clear(x, ew, 3.2, row[i], ew0))); return put.map((x) => at3(x, ew, far)); }), { open: true, back: M.red, dk: (i, j) => (j ? -0.1 : 0.03) + i * -0.02 });
  }

  // --- THE BELT ACROSS HIM, from his left shoulder to his right hip, and on it the axe heads that are worn out: what he has to show behind ---
  {
    const hull = b.tris.filter((k) => k.m === M.skin || k.m === M.apron);
    const lie = (o: V3, way: V3): number => { let far = 0; for (const k of hull) { const e1 = sub(k.p[1], k.p[0]), e2 = sub(k.p[2], k.p[0]), h = cross(way, e2), d = dot(e1, h); if (Math.abs(d) < 1e-9) continue; const s0 = sub(o, k.p[0]), u = dot(s0, h) / d, c = cross(s0, e1), v = dot(way, c) / d; if (u < 0 || v < 0 || u + v > 1) continue; far = Math.max(far, dot(e2, c) / d); } return far; };
    const W = (f: number, l: number, u: number): V3 => norm(at3(mul(CX, f), CY, l, Z, u));
    // (each place: how far to his left, how high, and the way out of him there)
    const path: [number, number, V3][] = [[20, 90, W(0.1, 0.1, 1)], [18, 90, W(-0.6, 0.05, 0.8)], [14, 87, W(-1, 0, 0.25)], [7, 80, W(-1, 0, 0)], [0, 73, W(-1, 0, 0)], [-7, 66, W(-1, 0, 0)], [-13, 60, W(-0.9, -0.45, 0)], [-14, 56, W(-0.4, -0.9, 0)], [-14, 55, W(0.3, -1, 0)],
      [-12, 58, W(0.85, -0.5, 0)], [-6, 65, W(1, 0, 0)], [2, 74, W(1, 0, 0)], [10, 83, W(1, 0, 0.1)], [16, 89, W(0.75, 0, 0.6)], [20, 90, W(0.1, 0.1, 1)]];
    const P = path.map(([l, u, w]) => { const o = on(at3([Q.ribs[0] + (u - 75) * 0.3, 0, u], CY, l)), v = way(w, u); return at3(o, v, Math.max(4, lie(o, v))); });
    b.loft('belt', M.belt, P.map((p, i) => { const t = norm(sub(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)])), w = way(path[i][2], path[i][1]), e = norm(cross(t, w)); return [at3(p, e, -5.6, w, 0.2), at3(p, e, -4.9, w, 2.4), at3(p, e, 4.9, w, 2.4), at3(p, e, 5.6, w, 0.2)]; }), { open: true, back: M.belt, dk: (_i, j) => (j === 1 ? 0 : -0.14) });
    // (the apron's two straps, from the corners of its bib up round his neck, under the cloth's knot)
    for (const g of [1, -1]) {
      const from: [number, number, number, V3][] = [[2, 13, 86, W(1, 0, 0)], [2, 12, 93, W(0.9, 0, 0.45)], [4, 10, 97, W(0.5, 0, 0.9)], [4, 7, 100, W(0.1, 0, 1)]];
      const S2 = from.map(([f, l, u, w]) => { const o = on(at3([f, 0, u - 4], CY, l * g)), v = way(w, u); return at3(o, v, lie(o, v) + 1.5); });
      b.loft(`strap${g}`, M.wet, S2.map((p, i) => { const t = norm(sub(S2[Math.min(from.length - 1, i + 1)], S2[Math.max(0, i - 1)])), v = way(from[i][3], from[i][2]), e = norm(cross(t, v)); return [at3(p, e, -2.6), at3(p, v, 1.5), at3(p, e, 2.6)]; }), { open: true, back: M.wet, dk: () => 0.02 });
    }
    // THE THREE: a broad one, one with a long beard, a narrow one with a piece out of it; each hung by its eye, straight down. Sections from the eye down: how deep, its two sides
    const SH: readonly (readonly (readonly [number, number, number])[])[] = [
      [[0, -5, 5], [6, -5.6, 5.6], [12, -10, 10], [17.5, -15, 15], [22, -13.4, 13.4], [25, -7, 7]],
      [[0, -5, 5], [6, -6.4, 5], [11, -12, 5], [17, -16.4, 3], [24, -16.8, -5], [28.5, -14.6, -10.5]],
      [[0, -5, 5], [7, -4.8, 4.8], [15, -6.6, 6.4], [21, -8.4, 3.2], [23.5, -8.6, 8], [26.4, -4, 5.8]],
    ];
    for (const [n, l0, u0, w] of [[1, 7, 84, W(-1, 0, 0)], [0, -8, 70, W(-1, 0, 0)], [2, -14, 61, W(-0.6, -1, 0)]] as const) {
      const o0 = on(at3([Q.ribs[0] + (u0 - 75) * 0.3, 0, u0], CY, l0)), o = way(w, u0), dn = way(mul(Z, -1), u0), t = norm(cross(o, dn)), p = at3(o0, o, Math.max(4, lie(o0, o), lie(at3(o0, dn, 12), o), lie(at3(o0, dn, 24), o)) + 1.6), c = at3(p, dn, 3.5), sway = mv ? clamp(dot(mv.hang, t), -7, 7) : 0, far = mv ? Math.max(...([[24, 8], [24, -8], [14, 0]] as const).map(([z, x]) => out(LEGS, at3(c, dn, z, t, x), o, 3))) : 0, pt = (x: number, z: number, d: number): V3 => at3(at3(c, t, x + (sway * z) / 26, dn, z, o, d), o, (far * clamp(z, 0, 26)) / 26);
      b.loft(`loop${n}`, M.wet, [[-2.4, 8, 0.2], [-2.4, 4, 1.4], [-2.4, -3, 2.6]].map(([v, z, d]) => [pt(v, -z, d), pt(-v, -z, d)]), { open: true, back: M.wet });
      b.block(`eye${n}`, M.worn, pt(0, 1.4, 1.8), mul(t, 5.4), mul(dn, -3.2), mul(o, 2.4), -0.1);
      const row = (k: number, d: number): V3[] => { const [z, x0, x1] = SH[n][k]; return [x0, x0 + (x1 - x0) * 0.33, x0 + (x1 - x0) * 0.67, x1].map((x, j) => pt(x, z, d * (j === 0 || j === 3 ? 0.6 : 1) + 1)); };
      b.loft(`old${n}`, M.worn, SH[n].map((_, k) => row(k, mixn(2.4, 0.6, k / (SH[n].length - 1)))), { open: true, back: M.worn, dk: (k) => (k >= SH[n].length - 2 ? 0.3 : k === 0 ? 0.08 : -0.04) });
    }
  }

  // --- HIS ARMS: out before him, bare; a round shoulder, the elbow a corner, the forearm bound in linen, a great fist ---
  const A = q.axe, n = norm(cross(A.way, A.out));
  for (const S of ['L', 'R'] as const) {
    const sg = S === 'L' ? 1 : -1, sh = S === 'L' ? q.shL : q.shR, own = mv && (S === 'L' ? mv.left : mv.right), ha = own ? own.p : S === 'L' && q.stone ? gripOf(q.stone) : at3(A.eye, A.way, -A.hold), bar = own ? own.bar : S === 'L' && q.stone ? cross(q.stone.ax, Z) : A.way, [a1, a2] = q.arm, line = sub(ha, sh), D0 = Math.min(len(line), a1 + a2 - 0.5), w0 = norm(line);
    const near0 = (a1 * a1 - a2 * a2 + D0 * D0) / (2 * D0), el = at3(sh, w0, near0, sq(S === 'L' ? q.elL : q.elR, w0), Math.sqrt(Math.max(0, a1 * a1 - near0 * near0)));
    const ud = norm(sub(el, sh)), fd = norm(sub(ha, el)), out = sq(mul(R(3)[1], sg), ud), ref = norm(sub(el, lerp3(sh, ha, 0.5)));
    b.loft(`delt${S}`, M.skin, along([{ p: at3(sh, ud, -9), x: 4, y: 5 }, { p: at3(sh, ud, -4), x: 10.5, y: 11.5 }, { p: at3(sh, ud, 4), x: 12, y: 12.5 }, { p: at3(sh, ud, 12), x: 9.4, y: 9.8 }, { p: at3(sh, ud, 17), x: 6, y: 6 }], out, 10, 10), { cap: [true, true], dk: () => 0.03 });
    b.loft(`upper${S}`, M.skin, along([{ p: at3(sh, ud, 3), x: 8.6, y: 8.6 }, { p: lerp3(sh, el, 0.55), x: 9.2, y: 8.6 }, { p: lerp3(sh, el, 0.82), x: 7.4, y: 7 }, { p: at3(el, ref, 0.5), x: 6.8, y: 6.8 }], ref, 9, 20), { cap: [true, true] });
    const e1 = sq([0.1, 0.2, 1], ref); b.ball(`upper${S}`, M.skin, at3(el, ref, 0.8), mul(e1, 7), mul(cross(ref, e1), 7), mul(ref, 6.6), 5, 9);
    const fa = (k: number): V3 => lerp3(el, ha, k), wr = (k: number): number => mixn(6.8, 9, sm(clamp(k / 0.3))) - 4 * sm(clamp((k - 0.3) / 0.6));
    b.loft(`upper${S}`, M.skin, along([{ p: at3(el, fd, -1), x: 6.6, y: 6.6 }, { p: fa(0.16), x: 8, y: 7.6 }, { p: fa(0.34), x: 8.6, y: 8 }], ref, 9, 20), { cap: [true, true] });
    b.loft(`fore${S}`, M.wrap, along([0.28, 0.38, 0.48, 0.58, 0.68, 0.78, 0.9].map((k, i) => ({ p: fa(k), x: wr(k) + (i % 2) * 0.8, y: (wr(k) + (i % 2) * 0.8) * 0.94 })), ref, 9, 20), { cap: [true, true], dk: (i) => (i % 2 ? -0.08 : 0.06) });
    grip(b, `hand${S}`, M.hand, ha, bar, sub(el, ha), 2.3, 1.95, own ? own.open : 0);
  }

  // --- HIS HEAD: bare and scarred; big ears; a narrow iron band over his eyes with one slit in it; a thick black beard, singed at its ends ---
  {
    const L0 = q.look, yawed = turn(X, Z, L0.yaw), l0 = cross(Z, yawed), ff = turn(yawed, l0, -L0.pitch), fl = turn(l0, ff, L0.roll), fu = cross(ff, fl);
    const c = q.head, HK = 1.3, h = (f: number, l: number, u: number): V3 => at3(c, ff, f * HK, fl, l * HK, fu, u * HK);
    b.loft('nape', M.skin, along([{ p: at3(q.neck, R(5)[2], -4), x: 11, y: 11 }, { p: lerp3(q.neck, c, 0.45), x: 9.6, y: 9.6 }, { p: h(-2, 0, -1), x: 8.2, y: 8.2 }], R(5)[0], 9), { cap: [true, true] });
    const egg = (u: number, f0: number, f1: number, w: number, e = 2.3): V3[] => Array.from({ length: 12 }, (_, j) => { const a = (j / 12) * 2 * Math.PI, C = Math.cos(a), s = Math.sin(a), r = (Math.abs(C) ** e + Math.abs(s) ** e) ** (-1 / e); return h((f0 + f1) / 2 + (C * r * (f1 - f0)) / 2, s * r * w, u); });
    b.loft('skull', M.face, [egg(-3, -8, 8.4, 7.6), egg(1, -9.4, 8.6, 8.4), egg(5, -9.4, 8, 8.2), egg(8.4, -7.6, 5.8, 6.8), egg(10.6, -4.4, 2.6, 4)], { cap: [true, true] });
    b.loft('jaw', M.jaw, [egg(-1.5, -5, 8.4, 7.8, 2.6), egg(-5, -3.5, 10.6, 8.2, 2.8), egg(-8.4, -1.5, 11.2, 7.2, 2.8), egg(-10.6, 1, 9, 4.8, 2.6)], { cap: [true, true], dk: (i) => (i === 2 ? -0.05 : 0) });
    // (the mouth: a shut line, drawn down; the lower lip stands out over the chin)
    b.loft('mouth', M.black, [[5, -6.4, 10.3], [2.6, -5.5, 11.6], [-2.6, -5.5, 11.6], [-5, -6.4, 10.3]].map(([l, u, f]) => [h(f, l, u + 0.55), h(f + 0.5, l, u - 0.55)]), { open: true, back: M.black });
    b.loft('jaw', M.jaw, along([{ p: h(10.6, 4, -7.6), x: 0.7, y: 0.9 }, { p: h(11.9, 0, -7.2), x: 1.3, y: 1.3 }, { p: h(10.6, -4, -7.6), x: 0.7, y: 0.9 }], fu, 5), { cap: [true, true], dk: () => -0.1 });
    b.loft('nose', M.nose, [[h(8.6, 1.5, 3), h(8.6, -1.5, 3), h(9.6, 0, 3.4)], [h(8.4, 2.6, -1), h(8.4, -2.6, -1), h(14.4, 0, 0)], [h(9.6, 3.6, -3.4), h(9.6, -3.6, -3.4), h(16.6, 0, -3.0)], [h(9.6, 2.0, -5), h(9.6, -2.0, -5), h(13.6, 0, -4)]], { cap: [true, true], dk: (_i, j) => (j === 0 ? -0.06 : 0.05) });
    for (const S of [1, -1]) b.loft(`ear${S}`, M.face, [[-3.4, 1.4, 2.6], [-1.2, 3.4, 4.6], [1.6, 3.0, 5.0], [3.0, 1.0, 3.2]].map(([u, o, w]) => [h(0.5 + w * 0.3, S * 8, u - 1), h(-1 - w * 0.5, S * (8 + o), u), h(-1.5 - w * 0.6, S * 8, u - 1)]), { cap: [true, true] });
    // (the iron: a strip a hand's breadth narrower than a visor, bent round from ear to ear, riveted at the temples; one slit, black)
    const iron = (u: number, o: number, n0: number): V3[] => Array.from({ length: n0 }, (_, j) => { const g = mixn(-104, 104, j / (n0 - 1)) * D, C = Math.cos(g), v = Math.sin(g), r = (Math.abs(C) ** 2.4 + Math.abs(v) ** 2.4) ** (-1 / 2.4); return h(-0.5 + C * r * (9.3 + o), v * r * (8.6 + o), u); });
    b.loft('visor', M.visor, [iron(-0.9, 0.3, 13), iron(-0.7, 1.7, 13), iron(4.3, 1.5, 13), iron(4.7, 0.2, 13)], { open: true, back: M.visor, dk: (i) => [-0.14, 0, 0.14][i] });
    b.loft('slit', M.black, [iron(0.9, 2.1, 13).slice(3, 10), iron(2.5, 2.0, 13).slice(3, 10)], { open: true, back: M.black });
    b.loft('strapback', M.wet, Array.from({ length: 7 }, (_, j) => { const g = mixn(100, 260, j / 6) * D; return [0.6, 3.4].map((u) => h(-0.6 + Math.cos(g) * 9.6, Math.sin(g) * 8.9, u)); }), { open: true, back: M.wet });
    // (scars: one over the crown, one down from the brow on his right)
    const scar = (nm: string, pts: V3[], up3: V3, w: number): void => b.loft(nm, M.scar, pts.map((p, i) => { const t = norm(sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)])), e = norm(cross(t, up3)); return [at3(p, e, -w), at3(p, up3, 0.5), at3(p, e, w)]; }), { open: true, back: M.scar });
    scar('scar0', [h(5.6, 4.6, 8.3), h(3.4, 3.2, 10.0), h(-0.6, 1.6, 11.1), h(-4.2, -1, 10.3)], fu, 0.9);
    scar('scar1', [h(7.6, -3.4, 6.2), h(5.4, -4.6, 8.6), h(2.6, -5.4, 9.2)], norm(add(fu, mul(ff, 0.5))), 0.8);
    // (what hangs from his chin lies on his chest, never in it)
    const offChest = (p: V3, r0: number): V3 => {
      let best = 1e9, out = p;
      for (let i = 1; i < 5; i++) {
        const a = S1[i], ab = sub(S1[i + 1], a), k = clamp(dot(sub(p, a), ab) / dot(ab, ab)), c1 = lerp3(a, S1[i + 1], k), d = sub(p, c1), far = len(d);
        if (far >= best) continue;
        const W = [20, 26.5, 31.5, 30, 10.5], H = [15, 17.5, 18.5, 15.5, 10], w = mixn(W[i - 1], W[i], k) + r0, dp = mixn(H[i - 1], H[i], k) * 1.06 + r0, x = norm(lerp3(R(i)[0], R(i + 1)[0], k)), y = norm(lerp3(R(i)[1], R(i + 1)[1], k));
        const side = Math.abs(dot(d, y)) / w, f = dot(d, x), need = side < 1 ? dp * (1 - side ** 2.5) ** 0.4 : 0;
        best = far; out = f > -6 && f < need ? at3(p, x, need - f) : p;
      }
      return out;
    };
    // (the beard: from ear to ear, over the jaw and down on his chest, in few thick locks of different lengths)
    const bd = (u: number, f0: number, f1: number, w: number): V3[] => egg(u, f0, f1, w, 2.4);
    b.loft('beard', M.beard, [bd(-3.6, -3, 9.4, 8.6), bd(-5.6, -2, 11.8, 9.4), bd(-8.6, 0, 12.8, 9.0), bd(-12, 2.4, 12.4, 7.4), bd(-14, 4.4, 10.6, 5)], { cap: [true, true], dk: (i, j) => [0.02, -0.04, 0.03, -0.02][j % 4] });
    b.loft('tash', M.beard, along([{ p: h(9.4, 7, -6.4), x: 1.4, y: 1.6 }, { p: h(12.4, 3.4, -4.2), x: 2.1, y: 2.2 }, { p: h(13.4, 0, -3.4), x: 1.7, y: 1.7 }, { p: h(12.4, -3.4, -4.2), x: 2.1, y: 2.2 }, { p: h(9.4, -7, -6.4), x: 1.4, y: 1.6 }], fu, 6), { cap: [true, true], dk: () => 0.08 });
    for (const [i, [l, f, L, r]] of ([[7.0, 5.0, 8, 2.8], [3.8, 9.6, 14, 3.5], [-0.2, 11.4, 19, 4.0], [-4.2, 9.6, 13, 3.5], [-7.0, 5.0, 8, 2.8]] as const).entries()) {
      const p0 = h(f, l, -8.6), fall = norm(add(mul(Z, -1), add(mul(ff, 0.34), mul(fl, -l * 0.03)))), at = (k: number): V3 => { const p = at3(p0, fall, L * k * 1.15, fl, Math.sin(k * 3 + i * 1.7) * 1.1); return mv ? offChest(add(p, mul(mv.beard, k ** 1.5)), r * (1 - 0.5 * k)) : p; };
      b.loft(`lock${i}`, M.beard, along([0, 0.35, 0.72].map((k, j) => ({ p: at(k), x: r * [1, 1.06, 0.8][j], y: r * [1, 1, 0.75][j] })), ff, 6, 30), { cap: [true, true], dk: (_i, j) => [0.05, -0.05, 0.02][j % 3] });
      b.loft(`singed${i}`, M.singed, along([0.66, 0.84, 1].map((k, j) => ({ p: at(k), x: r * [0.86, 0.6, 0.12][j], y: r * [0.8, 0.55, 0.12][j] })), ff, 6, 30), { cap: [true, true] });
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
  if (mv?.flat) for (const t of b.tris) (t as { p: readonly V3[] }).p = t.p.map((p): V3 => (p[2] < 0.3 ? [p[0], p[1], 0.3] : p));
  return b;
}

/** THE GRINDSTONE, held as a round shield is: thick, gouged, its rim worn hollow in the middle and chipped; an iron axle through it, a boss before, behind it the grip. */
/** What the years have cut into its face: from, to, how broad. */
const GOUGE: readonly (readonly [number, number, number, number, number])[] = [[-20, 7, -13, 14, 2.3], [12, -19, 20, -11, 2.2]];
/** Where his fist is on the stone's grip. */
export const gripOf = (s: NonNullable<AgPose['stone']>): V3 => at3(s.c, s.ax, -(s.half + 7));
function stoneOf(b: Solid7, M: Mats, s: NonNullable<AgPose['stone']>): void {
  const a = s.ax, u0 = sq([0, 0, 1], a), v0 = cross(a, u0), NR = 32, R = s.r, H = s.half;
  const chip = (j: number): number => ({ 2: 1.6, 3: 3.0, 4: 1.2, 10: 2.2, 11: 3.4, 12: 2.6, 18: 1.4, 19: 2.4, 25: 3.2, 26: 1.8, 29: 1.2 } as Record<number, number>)[j] ?? 0;
  const P = (j: number, r: number, h: number): V3 => { const g = (j / NR) * 2 * Math.PI + s.roll; return at3(s.c, u0, Math.cos(g) * r, v0, Math.sin(g) * r, a, h); };
  const face = b.stuff({ ramp: STONE, gain: 1.35, lift: 0.1, edge: true, least: 2, whole: 6, paint: (_u, _v, _t, p) => {
    const d = sub(p, s.c), x = dot(d, v0), y = dot(d, u0), q = (y * 0.75 - x * 0.35) / R + (noise(x / 11 + 3, y / 11, 43) - 0.5) * 0.45;
    for (const [x0, y0, x1, y1, w] of GOUGE) { const e = clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2)), px = x - x0 - (x1 - x0) * e, py = y - y0 - (y1 - y0) * e, dd = Math.hypot(px, py), ww = w * (1 - 0.6 * Math.abs(e - 0.4)); if (dd < ww) return py > ww * 0.1 ? -2 : -1; if (dd < ww + 0.9 && py < 0) return 1; }
    const r = Math.hypot(x, y), g = Math.atan2(y, x);
    if ((Math.abs(r - 22.6) < 0.75 && Math.sin(g * 2 + 0.6) > -0.45) || (Math.abs(r - 16) < 0.7 && Math.sin(g * 3 + 2) > 0.1)) return -1;
    return q > 0.4 ? 1 : q < -0.55 ? -1 : 0;
  } });
  const rim = b.stuff({ ramp: STONE, gain: 1.35, lift: 0.0, edge: true, whole: 4, paint: (u, v) => (noise(v * 15, u * 1.5, 45) > 0.68 ? -1 : 0) });
  for (const g of [1, -1]) {
    const rows = [5, 14, 22, R - 1.8].map((r) => Array.from({ length: NR }, (_, j) => P(g > 0 ? j : NR - j, r - (r > 25 ? chip(g > 0 ? j % NR : (NR - j) % NR) : 0), g * H)));
    b.loft(`stoneface${g}`, face, rows.slice().reverse(), {});
  }
  const prof: [number, number][] = [[-H, R - 1.8], [-H + 1.8, R], [-4.4, R], [-2.4, R - 2.6], [2.4, R - 2.6], [4.4, R], [H - 1.8, R], [H, R - 1.8]];
  b.loft('stonerim', rim, prof.map(([h, r]) => Array.from({ length: NR }, (_, j) => P(j, r - chip(j) * (Math.abs(h) > 4 ? 1 : 0.2), h))), { dk: (i) => [0.1, 0, -0.12, -0.05, 0.08, 0, 0.1][i] });
  // (the axle: a plate and a boss before; behind, a plate, two legs and the bar his fist is round)
  const h0 = Math.abs(a[2]) < 1e-6 ? cross(a, [0, 0, 1]) : norm(cross(a, [0, 0, 1]), v0), disc = (d: number, r: number): V3[] => ring(at3(s.c, a, d), mul(u0, r), mul(v0, r), 4, undefined, 33);
  b.loft('plate', M.old, [disc(H - 0.5, 10), disc(H + 1.4, 10), disc(H + 1.6, 8.6)], { cap: [false, true], dk: (i) => (i ? 0.04 : -0.1) });
  b.loft('boss', M.old, [disc(H + 1.4, 4.6), disc(H + 4.4, 4.4), disc(H + 4.6, 3.2)], { cap: [false, true], dk: (i) => (i ? 0.2 : -0.08) });
  b.loft('plateb', M.old, [disc(-H + 0.5, 9.4), disc(-H - 1.4, 9.4)], { cap: [false, true], dk: () => -0.04 });
  const g0 = gripOf(s);
  for (const g of [1, -1]) b.loft(`leg${g}b`, M.old, along([{ p: at3(at3(s.c, a, -H), h0, g * 7), x: 1.9, y: 1.9 }, { p: at3(g0, h0, g * 9.4), x: 1.9, y: 1.9 }], [0, 0, 1], 5), { cap: [true, true] });
  b.loft('gripbar', M.old, along([{ p: at3(g0, h0, 11), x: 2.1, y: 2.1 }, { p: at3(g0, h0, -11), x: 2.1, y: 2.1 }], [0, 0, 1], 6), { cap: [true, true] });
}

/** Where the axe's edge lies on the stone. */
export function contactOf(q: AgPose): V3 { return at3(q.axe.eye, q.axe.out, edgeOut(q.axe.at), q.axe.way, q.axe.at * hornAt(q.axe.at)); }
/** THE SPARKS. Each ray is a stream: streaks leave the steel, run out along it, fall and go out, and new ones come after them, as many as he presses for at that moment (`Jet.press`).
 *  `work`: the small fan of his grinding, which at moment 0 is the fan of the picture; `blast`: the great one he throws before him. White at the steel, gold on their way, the last of each pink. */
export interface Jet { kind: 'work' | 'blast'; press: (t: number) => number; /** After how many frames all of it comes round again (0: never). */ round: number; /** Where they leave from and which way, if that place has left them behind. */ from?: { c: V3; f: V3 } }
/** Where an axe lies on a stone and which way the rim runs under it there. */
export const sparkAt = (q: AgPose): { c: V3; f: V3 } => ({ c: contactOf(q), f: mul(norm(cross((q.stone as NonNullable<AgPose['stone']>).ax, [0, 0, 1])), -(q.stone as NonNullable<AgPose['stone']>).spin) });
const STEADY: Jet = { kind: 'work', press: () => 1, round: 0 };
function sparksOf(b: Solid7, m: number, q: AgPose): void {
  const jet = q.jet ?? STEADY;
  if (!q.sparks || !(q.stone || jet.from)) return;
  const big = jet.kind === 'blast', { c, f } = jet.from ?? sparkAt(q), l: V3 = cross([0, 0, 1], f), RAYS = big ? 34 : 10, floor = 1.2;
  // (how far each streak has run a frame, in lengths of its ray; for a round of `round` frames a whole number of streaks)
  const P0 = big ? 0.86 : 1.09, turns = jet.round ? Math.max(1, Math.round((jet.round * 0.118) / P0)) : 0, v = jet.round ? (turns * P0) / jet.round : big ? 0.1 : 0.118;
  for (let i = 0; i < RAYS; i++) {
    const k0 = i / (RAYS - 1), lag = big ? hash(i, 11, 79) * P0 : 0, run = q.t * v + lag;
    for (let n = Math.ceil((run - 1.1 - P0) / P0); n * P0 <= run + 1.1; n++) {
      const g = turns ? ((n % turns) + turns) % turns : n, H = (a: number, s0: number): number => (g ? hash(i * 7 + g * 31, a, s0 + 5) : hash(i, a, s0));
      const late = g <= 0 || g === turns - 1 ? 0 : H(12, 80) * 0.36;
      const k = clamp(k0 + (g ? (H(9, 77) - 0.5) * 0.14 : 0)), up = big ? mixn(-10, 38, k ** 1.25) * D : mixn(-8, 30, k) * D, sw = big ? mixn(-0.48, 0.48, H(5, 73)) : mixn(-0.12, 0.12, H(5, 73));
      const L = (big ? mixn(84, 172, H(6, 74) ** 0.8) * (1 - 0.2 * Math.abs(k - 0.5)) : (64 - 22 * Math.abs(k - 0.55) * 2) * mixn(0.86, 1.1, H(6, 74))) * q.sparks;
      const w0 = norm(add(add(mul(f, Math.cos(up)), mul([0, 0, 1], Math.sin(up))), mul(l, sw)));
      const at = (r: number): V3 => { const p = at3(c, w0, r, [0, 0, -1], big ? (r / L) ** 2.2 * (58 + 40 * k) : (r / 50) ** 2 * 9); return !big || p[2] > floor ? p : [p[0], p[1], floor + Math.min(9, (floor - p[2]) * 0.4)]; }, e = norm(cross(w0, l));
      // (each: a long streak, then a shorter one, then a spark by itself)
      const cut = big ? mixn(0.2, 0.32, H(7, 75)) : mixn(0.5, 0.66, H(7, 75)), parts: [number, number, number][] = big ? [[0, cut, 1], [cut + 0.05, cut + 0.2, 1], [cut + 0.27, cut + 0.37, 0.95], ...((i + g) % 2 ? [[cut + 0.44, cut + 0.5, 0.9] as [number, number, number]] : [])] : [[0, cut, 1], [cut + 0.07, cut + 0.24, 0.85], ...((i + g) % 2 ? [[cut + 0.33, cut + 0.42, 0.75] as [number, number, number]] : [])];
      for (const [nn, [a0, a1, w]] of parts.entries()) {
        const o = run - n * P0 - late, r0 = Math.max(0, a0 + o), r1 = Math.min(1.08, a1 + o);
        if (r1 - r0 < 0.02) continue;
        // (each as he pressed when its head left the steel)
        const press = jet.press(q.t - (a1 + o) / v);
        if (press <= 0 || (g && hash(i, g, 83) > press)) continue;
        const mid = mixn(r0, r1, 0.45), vv = (r: number): number => mixn(6.4, big ? 1.6 : 2.4, clamp(r) ** (big ? 1.1 : 1.4)), W = (big ? 1.9 : 1.1) * w * (o > 0 ? mixn(1, 0.7, clamp(r0)) : 1);
        b.loft(`ray${i}_${nn}`, m, [[r0, nn || r0 ? 0.4 : 0.7], [mid, 1], [r1, 0.35]].map(([r, x]) => [at3(at(r * L), e, -W * x), at3(at(r * L), e, W * x)]), { open: true, back: m });
        const T = b.tris.length; [vv(r0), vv(r0), vv(r1), vv(r1)].forEach((t, j) => { (b.tris[T - 4 + j] as { uv: readonly number[] }).uv = [t, 0, t, 0, t, 0]; });
      }
    }
  }
  const now = jet.press(q.t);
  if (now > 0) b.glows.push({ a: at3(c, [0, 0, 1], 2), b: at3(c, f, big ? 26 : 10), r: big ? 24 : mixn(7, 12, clamp(now)), k: 0.9 });
}

export function paintAg(q: AgPose, view: PaintView, can = AG_CANVAS): { px: Px; dr: Drawn7 } {
  const b = buildAg(q);
  sparksOf(b, b.stuffs.length - 1 >= 0 ? b.stuffs.findIndex((s) => s.ramp === SPARK) : 0, q);
  sized(b);
  const dr = paint7(b, stage(view, can.ax, can.ay, can), [], can.w, can.h, null);
  edge(dr.px, ENEMY_RIM);
  return { px: dr.px, dr };
}
/** The stone by itself, on its way or lying where it fell: a picture of its own, its own canvas round the place it stands on. */
export const STONE_CANVAS = { w: 90, h: 84, ax: 45, ay: 60 };
export function paintStone(s: NonNullable<AgPose['stone']>, view: PaintView, can = STONE_CANVAS, lit?: NonNullable<AgPose['stone']>): { px: Px; dr: Drawn7; b: Solid7 } {
  // (`lit`: the stone as the light is to see it, so that its stone stays one stone while it swings round)
  const b = loose(s), dr = paint7(b, stage(view, can.ax, can.ay, can), [], can.w, can.h, null, lit ? loose(lit) : null);
  edge(dr.px, ENEMY_RIM);
  return { px: dr.px, dr, b };
}
function loose(s: NonNullable<AgPose['stone']>): Solid7 {
  const b = new Solid7(), M: Mats = {};
  b.fire = SPARK; b.deepSeams = true; b.parted = true;
  M.old = b.stuff({ ramp: IRON, gain: 1.05, lift: -0.1, whole: 3 });
  stoneOf(b, M, s);
  for (const t of b.tris) (t as { p: readonly V3[] }).p = t.p.map((p): V3 => (p[2] < 0 ? [p[0], p[1], 0] : p));
  return sized(b);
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
export function floorOf(q: AgPose | NonNullable<AgPose['stone']>, view: PaintView, sx: number, sy: number, can = AG_CANVAS): Uint8Array {
  const b = 'r' in q ? loose(q) : sized(buildAg(q)), st = stage(view, can.ax, can.ay, can), out = new Uint8Array(can.w * can.h);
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
