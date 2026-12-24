// THE HOLLOW STAG, FROM THE OUTLINE UP (the figure of the fight; the first is art/stag_anew.ts). How he moves: art/stag_bull_moves.ts.
// His picks stand (head of art/hollow_stag.ts): “Huge: elk-sized, antlers towering”; “The eye blinking in its open ribs”; “Half rotted: hide hanging, bone and
// roots showing”; “Restless, stamping, snorting”; “Gold, like the Drowned Eye's”; “Not a gory zombie”; “Roots drag it down into the ground”.
// A WEDGE, NOT A TABLE: a bull elk with a bison's shoulders, his head carried under the line of them. HOLLOW FOR REAL: between shoulder and hip there are only
// ribs, long and unequal, bent out like the fingers of two hands; one looks into him, and out the other side; in there, in a net of roots, hangs the eye.
// THE WOOD WINS FROM BEHIND: before the ribs an animal, behind them split black wood with fungus on it, his hind legs roots wrung together.
// Lengths are the heroes' (the knight 58 high): x the way he faces, y to his left, z up; 1 is a picture dot.
import { Px } from '../engine/px';
import { edge, hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { Solid7, along, paint7, ramp7 } from './anew_solid';
import type { RGB } from './anew_solid';
import { joint, lowerOf, turn, viewOf } from './hollow_stag';
import { stage } from './skin';
import type { PaintView } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

export const mixn = (a: number, b: number, k: number): number => a + (b - a) * k;
export const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
export const sm = (k: number): number => { const v = clamp(k); return v * v * (3 - 2 * v); };
export const cat = (q: readonly V3[], u: number): V3 => { const n = q.length - 1, i = Math.min(n - 1, Math.max(0, Math.floor(u * n))), t = u * n - i, a = q[Math.max(0, i - 1)], b = q[i], c = q[i + 1], d = q[Math.min(n, i + 2)]; return [0, 1, 2].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t ** 3)) as unknown as V3; };
export const BULL_CANVAS = { w: 700, h: 580, ax: 350, ay: 430 } as const;

// --- WHAT HE IS MADE OF: the darkest and the lightest thing in the wood; gold only the eye and what it lights ------------------------------
const HIDE = ramp7('#090814', '#100f20', '#191a2e', '#252c40', '#395058', '#648a86', '#b4d6c6');
const WOOD = ramp7('#08070f', '#110f1c', '#1c1a29', '#2a2a39', '#434955', '#71827f', '#b9cdbf');
const PALE = ramp7('#262440', '#413f5e', '#6a6a86', '#9a9ca6', '#c8c8be', '#e8e6d2', '#fffeee');
const HORN = ramp7('#1f1e38', '#383954', '#5c6078', '#8b9198', '#b9bcb2', '#dddcc8', '#fcfae6');
export const ROOT = ramp7('#110a22', '#1e1234', '#301d4a', '#472d62', '#654681', '#8c6ca4', '#cdb4da');
const MANE = ramp7('#070610', '#0d0c1a', '#151626', '#212738', '#323f4c', '#566d74', '#93a8a6');
const BEARD = ramp7('#1a1d2c', '#2b323e', '#434d55', '#626f70', '#89968f', '#b2bcac', '#dfe4d0');
const FUNGUS = ramp7('#1f1b30', '#393347', '#5a5462', '#837d80', '#aca69c', '#d3ccba', '#f6f0dc');
const HOOF = ramp7('#090814', '#13121f', '#1f1e30', '#302f44', '#4c4e62', '#7c8492', '#c4d0d0');
const LEAF = ramp7('#1c1220', '#33202a', '#523236', '#74493e', '#956444', '#b4865a', '#d8b888');
const VOID = ramp7('#0b0618', '#120a24', '#1a1032', '#241642', '#301e52', '#3e2a64', '#503a78');
const GOLD = ramp7('#4a2030', '#78342c', '#a8582c', '#d08434', '#eeb04a', '#ffd87c', '#fff4c8');
/** The ground, and what lies on it and stands in it. */
export const EARTHY = { earth: ramp7('#120c1e', '#22162a', '#382330', '#543738', '#765242', '#9c7450', '#c89e6c'), turf: ramp7('#0e1822', '#17242a', '#24342a', '#36482e', '#4c5e36', '#667640', '#8a9452'), split: ramp7('#2a1c34', '#4a323e', '#745044', '#a27a54', '#cba66e', '#ecd49c', '#fff4d0'), needle: ramp7('#1e1428', '#382430', '#5a3a30', '#805636', '#a87c40', '#ccaa58', '#ecd68c'), leaf: LEAF };
/** The eye: old ivory, wet. (Six places of their own: the game lays iris and slit on them.) */
export const IVORY: readonly RGB[] = ramp7('#4a3434', '#7a5a4a', '#ab8a68', '#d2b88c', '#eedcb4', '#fffbe6');
const IRIS: readonly RGB[] = ramp7('#8a3c14', '#e08a1c', '#ffd048');
const SLIT: RGB = [14, 6, 18];

// --- HIS POSE -----------------------------------------------------------------------------------------------------------------------------
export interface Bull {
  x: number; z: number; pitch: number; yaw: number; roll: number;
  /** His back: his forehand pitched down against his haunches, and turned to his left (degrees). */
  bend: number; twist: number;
  /** His neck: lowered, turned to his left; how far it is stretched (1 as he stands). His head on it: turned, nose down, rolled. */
  neck: readonly [number, number]; reach: number; head: V3;
  /** Right fore, left fore, right hind, left hind: each hoof's spot, how far the lower leg is folded. */
  feet: readonly V3[]; fold: readonly number[];
  jaw: number; lid: number; glow: number;
  /** The eye swung in its net; what hangs from him blown (dots, his own axes). */
  swing: V3; wind: V3;
  /** Clods thrown up round a hoof (0 none): [which, how far on]. */
  torn?: readonly [number, number]; steam?: number;
  /** His ribs spread (1: thrown wide open; below 0 drawn shut); his eye turned up, white (0 to 1); how what hangs from him is flung: each beard, then mane, coat, rags (HANGS; dots a dot of its length). */
  spread?: number; white?: number; hang?: readonly V3[];
}
export const FEET: readonly V3[] = [[24, -15, 0], [16, 15, 0], [-66, -12, 0], [-72, 12, 0]];
const TOPS: readonly V3[] = [[14, -13, 70], [14, 13, 70], [-60, -8, 60], [-60, 8, 60]];
const LOW: readonly V3[] = [[1.0, 0, 28], [1.0, 0, 28], [-7, 0, 27], [-7, 0, 27]], FET: readonly V3[] = [[-2.6, 0, 9], [-2.6, 0, 9], [-3, 0, 8], [-3, 0, 8]];
const BONE: readonly (readonly [number, number])[] = [[23, 23], [23, 23], [23, 21], [23, 21]];
const MID: V3 = [-22, 0, 84], PIV: V3 = [0, 0, 60];
interface Frame { at: V3; f: V3; l: V3; u: V3; p: (v: V3) => V3; q: (v: V3) => V3 }
export interface Bones { W: (p: V3) => V3; V: (v: V3) => V3; root: V3; H: Frame; legs: V3[][]; hoof: { f: V3; u: V3 }[]; P: Bull }
export function bullBones(P: Bull): Bones {
  const V = (v: V3): V3 => turn(v, P.yaw, P.pitch, P.roll);
  const W = (p: V3): V3 => { const k = clamp((p[0] - MID[0]) / 26, -1, 1), g = 0.5 * Math.sign(k) * Math.abs(k) ** 0.6, q = add(MID, turn(sub(p, MID), P.twist * g, P.bend * g, 0)); return add(add(V(sub(q, PIV)), PIV), [P.x, 0, P.z]); };
  // (his neck from his bent shoulders, down and forward: the head under their line)
  const root = W([28, 0, 88]), fr = (v: V3): V3 => V(turn(v, P.twist * 0.5 + P.neck[1], P.bend * 0.5, 0)), dir = fr(turn([0.84, 0, -0.54], 0, P.neck[0], 0)), at = add(root, mul(dir, 38 * P.reach));
  const [hy, hp, hr] = P.head, skull = (v: V3): V3 => fr(turn(turn(v, 0, 17, 0), hy, hp, hr)), crown = (v: V3): V3 => fr(turn(v, hy, hp, hr));
  const H: Frame = { at, f: skull([1, 0, 0]), l: skull([0, 1, 0]), u: skull([0, 0, 1]), p: (v) => add(at, skull(v)), q: (v) => add(at, crown(v)) };
  const legs: V3[][] = [], hoof: { f: V3; u: V3 }[] = [];
  P.feet.forEach((f0, i) => {
    const fore = i < 2, s = i % 2 ? 1 : -1, top = W(TOPS[i]), low0 = lowerOf(f0, LOW[i], P.fold[i]), far = len(sub(low0, top)), most = (BONE[i][0] + BONE[i][1]) * 1.06, f = far > most ? add(f0, mul(sub(top, low0), 1 - most / far)) : f0, low = lowerOf(f, LOW[i], P.fold[i]);
    legs.push([top, joint(top, low, BONE[i][0] * 1.06, BONE[i][1] * 1.06, V(fore ? [-1, s * 0.25, 0] : [1, s * 0.3, 0])), low, lowerOf(f, FET[i], P.fold[i]), f]);
    hoof.push({ f: turn([1, 0, 0], 0, P.fold[i], 0), u: turn([0, 0, 1], 0, P.fold[i], 0) });
  });
  return { W, V, root, H, legs, hoof, P };
}

// --- HIS ANTLERS: each as wide as he is long, thrown out and forward; no two boughs alike ---------------------------------------------------
interface Bough { p: V3[]; r0: number; r1: number }
const R = (s: 1 | -1, ps: readonly (readonly [number, number, number])[]): V3[] => ps.map(([x, y, z]) => [x - 2, s * y, z + 3]);
export const LEFT: Bough[] = [
  { p: R(1, [[0, 5, 2], [-7, 17, 12], [-13, 35, 27], [-11, 53, 50], [0, 66, 76], [14, 71, 101], [27, 64, 122]]), r0: 6.8, r1: 1.0 },
  { p: R(1, [[-2, 9, 6], [12, 17, 7], [30, 20, 13], [44, 15, 30]]), r0: 4.0, r1: 0.7 },
  { p: R(1, [[-11, 29, 21], [5, 37, 27], [21, 41, 44], [28, 35, 66]]), r0: 4.0, r1: 0.7 },
  { p: R(1, [[-13, 41, 33], [-28, 52, 44], [-35, 58, 66], [-29, 53, 88]]), r0: 3.7, r1: 0.7 },
  { p: R(1, [[-32, 56, 56], [-45, 61, 66], [-49, 57, 80]]), r0: 1.9, r1: 0.6 },
  { p: R(1, [[-5, 61, 65], [12, 75, 71], [28, 80, 88], [31, 74, 104]]), r0: 3.0, r1: 0.6 },
  { p: R(1, [[5, 68, 86], [-9, 64, 104], [-13, 53, 121]]), r0: 2.5, r1: 0.6 },
  { p: R(1, [[24, 40, 52], [37, 45, 58], [43, 42, 72]]), r0: 1.8, r1: 0.6 },
  { p: R(1, [[22, 19, 10], [32, 27, 9], [43, 30, 16]]), r0: 1.7, r1: 0.6 },
];
export const RIGHT: Bough[] = [
  { p: R(-1, [[0, 5, 2], [-5, 19, 14], [-12, 38, 31], [-12, 57, 52], [-1, 71, 76], [15, 73, 98], [24, 62, 117]]), r0: 7.2, r1: 1.1 },
  { p: R(-1, [[-2, 10, 8], [14, 23, 6], [31, 30, 13], [43, 27, 30]]), r0: 4.2, r1: 0.7 },
  // (a great limb broken off, its end split and pale)
  { p: R(-1, [[-10, 32, 25], [-19, 33, 46], [-24, 28, 68], [-21, 26, 84]]), r0: 5.0, r1: 3.4 },
  { p: R(-1, [[-23, 29, 60], [-13, 20, 72], [-11, 17, 90]]), r0: 2.0, r1: 0.6 },
  { p: R(-1, [[-12, 47, 41], [5, 56, 45], [22, 55, 60], [29, 46, 79]]), r0: 3.7, r1: 0.7 },
  { p: R(-1, [[-10, 61, 57], [-25, 74, 60], [-33, 79, 78], [-29, 74, 96]]), r0: 3.4, r1: 0.7 },
  { p: R(-1, [[-30, 78, 70], [-42, 77, 77], [-47, 71, 91]]), r0: 1.8, r1: 0.6 },
  { p: R(-1, [[7, 73, 86], [23, 80, 90], [36, 77, 105]]), r0: 2.6, r1: 0.6 },
  { p: R(-1, [[18, 70, 105], [5, 61, 117], [1, 49, 128]]), r0: 2.2, r1: 0.6 },
  { p: R(-1, [[15, 56, 53], [28, 63, 54], [39, 61, 66]]), r0: 1.8, r1: 0.6 },
];
const BEARDS: readonly (readonly [1 | -1, number, number, number])[] = [[1, 0, 0.42, 30], [1, 0, 0.66, 22], [1, 1, 0.6, 15], [1, 3, 0.4, 26], [1, 5, 0.55, 18], [1, 2, 0.5, 14], [-1, 0, 0.4, 34], [-1, 0, 0.6, 24], [-1, 1, 0.6, 13], [-1, 2, 0.45, 20], [-1, 5, 0.45, 27], [-1, 7, 0.6, 15]];

/** What hangs from him, for the reckoning of how it swings: where from, how long (each beard; his mane; his coat; the rags on his spine). */
export const hangs = (B: Bones): { at: V3; long: number }[] => [...BEARDS.map(([s, i, u, L]) => ({ at: B.H.q(cat((s > 0 ? LEFT : RIGHT)[i].p, u)), long: L })), { at: B.H.p([-4, 0, -7]), long: 30 }, { at: B.W([22, 0, 62]), long: 20 }, { at: B.W([-26, 0, 88]), long: 14 }];
export const HANGS = { mane: BEARDS.length, coat: BEARDS.length + 1, rag: BEARDS.length + 2, n: BEARDS.length + 3 } as const;

// --- HIS RIBS: fingers of two hands ---------------------------------------------------------------------------------------------------------
/** How far back on his spine each leaves it, how long it is (1: to his breastbone), how far out it bends, how it leans back. */
const RIBS: Record<'l' | 'r', readonly (readonly [number, number, number, number])[]> = {
  r: [[-3, 1.0, 20, -5], [-9, 0.4, 25, -8], [-24, 0.24, 25, 0], [-41, 0.66, 23, 5], [-49, 0.93, 20, 9], [-55, 0.42, 15, 9]],
  l: [[-4, 0.9, 20, -6], [-10, 0.47, 25, -7], [-29, 0.2, 25, 0], [-40, 0.95, 23, 9], [-48, 0.58, 20, 5], [-55, 0.8, 15, 8]],
};
const spineZ = (x: number): number => mixn(103, 75, clamp((x - 2) / -56)) + 2 * Math.sin(clamp((x - 2) / -56) * Math.PI);
const ribPath = (B: Bones, s: 1 | -1, [x, , out, back]: readonly [number, number, number, number], u0: number, u1: number): V3[] => {
  const top = spineZ(x) - 2, bot = mixn(43, 48, clamp(x / -52));
  return Array.from({ length: 9 }, (_, k) => { const u = mixn(u0, u1, k / 8), a = u * Math.PI * 0.98; return B.W([x - back * Math.sin(a * 0.9) - 5 * u, s * (2.5 + out * (1 + 0.62 * (B.P.spread ?? 0)) * Math.sin(a) ** 0.85), top - (top - bot) * (0.5 - 0.5 * Math.cos(a)) - 2 * u]); });
};
/** The fingers of the lower hand: broken ends still held by the root that runs where his breastbone was. [as RIBS; how high each reaches] */
const FINGERS: readonly (readonly [1 | -1, readonly [number, number, number, number], number])[] = [[-1, [-12, 1, 23, -3], 0.66], [-1, [-21, 1, 24, 2], 0.78], [-1, [-32, 1, 23, 5], 0.7], [1, [-10, 1, 22, -4], 0.74], [1, [-19, 1, 24, 0], 0.64], [1, [-29, 1, 24, 6], 0.8], [1, [-36, 1, 22, 7], 0.72]];
const EYE_AT: V3 = [-31, 0, 70], EYE_R = 13;

const EYE_BACK = -10;
/** SEEN FROM THREE QUARTERS BEFORE HIM NO RIB CROSSES HIS EYE: how much further along his spine each one stands, from that side; found once, as he stands. */
const ASIDE = new Map<string, number[]>();
function aside(view: PaintView): number[] {
  const had = ASIDE.get(view);
  if (had) return had;
  const V = viewOf(view), out: number[] = [], B = bullBones(STAND), e = V.eye, eye = add(add(B.W(EYE_AT), [EYE_BACK, 0, 0]), mul(e, 7)), [ex, ey] = V.at(eye);
  const all: (readonly [1 | -1, readonly [number, number, number, number], number, number])[] = [...([1, -1] as const).flatMap((s) => RIBS[s > 0 ? 'l' : 'r'].map((Q) => [s, Q, 0, Q[1]] as const)), ...FINGERS.map(([s, Q, u]) => [s, Q, 1, u] as const)];
  for (const [s, Q, u0, u1] of all) {
    let best = 0, most = -1;
    if (e[0] > 0.2 && e[0] < 0.9 && s * e[1] > 0) for (const d of [0, -4, 4, -8, 8, -12, 12, -16]) { const far = Math.min(...ribPath(B, s, [Q[0] + d, Q[1], Q[2], Q[3]], u0, u1).map((p) => { const [x, y] = V.at(p); return Math.hypot(x - ex, y - ey); })); if (far > 13.5) { best = d; break; } if (far > most) { most = far; best = d; } }
    out.push(best);
  }
  ASIDE.set(view, out);
  return out;
}

// --- HIM ------------------------------------------------------------------------------------------------------------------------------------
export interface Built { b: Solid7; m: Record<string, number>; eye: V3; ribs: V3[][] }
export function bullSolid(B: Bones, view: PaintView): Built {
  const b = new Solid7(), { W, V, H, P } = B, side = V([0, 1, 0]), fw = V([1, 0, 0]), up = V([0, 0, 1]), toEye = viewOf(view).eye;
  const m = {
    hide: b.stuff({ ramp: HIDE, gain: 1.5, lift: -0.2, edge: true, whole: 4 }), fur: b.stuff({ ramp: HIDE, gain: 1.6, lift: -0.15, edge: true }), wood: b.stuff({ ramp: WOOD, gain: 1.5, lift: -0.13, edge: true, whole: 3 }),
    pale: b.stuff({ ramp: PALE, gain: 1.15, lift: 0.04, edge: true, whole: 3 }), rib: b.stuff({ ramp: PALE, gain: 1.35, lift: -0.06, edge: true, whole: 3 }), horn: b.stuff({ ramp: HORN, gain: 1.25, lift: 0.02, edge: true, bold: 1.3 }), root: b.stuff({ ramp: ROOT, gain: 1.3, lift: -0.05, gloss: 0.92, shine: 2 }),
    mane: b.stuff({ ramp: MANE, gain: 1.35, lift: -0.03, gloss: 0.9, shine: 1, bold: 1.1 }), beard: b.stuff({ ramp: BEARD, gain: 1.1, bold: 1.1 }), fungus: b.stuff({ ramp: FUNGUS, gain: 1.2, lift: 0.12, edge: true }),
    dark: b.stuff({ ramp: WOOD, gain: 1.2, lift: -0.24, whole: 4 }), hoof: b.stuff({ ramp: HOOF, gain: 1.2, gloss: 0.92, shine: 2 }), leaf: b.stuff({ ramp: LEAF, gain: 1.1, bold: 1.6 }), pit: b.stuff({ ramp: VOID, lift: -0.45, takes: 0 }), inner: b.stuff({ ramp: VOID, gain: 0.8, lift: -0.02 }),
    eye: b.stuff({ ramp: [...IVORY, IVORY[5]], takes: 0, glows: true, gain: 0.95, lift: 0.03 + 0.32 * (P.white ?? 0) }), lid: b.stuff({ ramp: ramp7('#0b0618', '#140a24', '#201234', '#301c46', '#48305e', '#6c4e80', '#a88cb4'), gain: 1.25, lift: -0.15, takes: 0.2, edge: true }), face: b.stuff({ ramp: PALE, gain: 0.95, lift: 0.15, edge: true, whole: 3 }), steam: b.stuff({ ramp: BEARD, glows: true, lift: 0.1 }),
  };
  b.fire = GOLD;
  const h = (i: number, j: number): number => hash(i, j, 211);
  // (where the eye is seen: seen from three quarters before him his coat parts there and lies back, so that all of it shows)
  const before = toEye[0] * fw[0] + toEye[1] * fw[1], eye = add(add(W(EYE_AT), add(P.swing, mul(fw, before > 0.2 && before < 0.9 ? EYE_BACK : 0))), mul(toEye, 7 + 9 * Math.max(0, P.spread ?? 0))), at = viewOf(view).at, [mx, my] = at(eye);
  const parts = (p: V3, reach: number): boolean => { if (before < 0.2 || before > 0.9) return false; const [x, y] = at(p); return Math.hypot(x - mx, y - my) < reach; };
  const G = 13;
  type Ring = readonly [number, number, number, number, number?];
  const skinAt = (T: readonly Ring[], u: number, a: number, k = 1): V3 => { const i = Math.min(T.length - 2, Math.floor(u)), f = u - i, q = (j: 0 | 1 | 2 | 3): number => mixn(T[i][j], T[i + 1][j], f), c = Math.cos(a), t = Math.sin(a), peak = mixn(T[i][4] ?? 0, T[i + 1][4] ?? 0, f); return W([q(0), t * q(3) * k * (c > 0.35 ? 1 - 0.45 * (c - 0.35) : c < -0.4 ? 1 + 0.3 * (c + 0.4) : 1), q(1) + c * q(2) * k + (c > 0.75 ? peak * (c - 0.75) * 4 : 0)]); };
  const trunk = (name: string, mt: number, T: readonly Ring[], n = G): void => b.loft(name, mt, T.map((_, i) => Array.from({ length: n }, (_q, j) => skinAt(T, Math.min(i, T.length - 1.0001), (j / n) * Math.PI * 2))), { cap: [true, true] });
  /** A wet lock: from `p`, `d` the way it lies, `n` out of him; its end lifted. */
  const lock = (name: string, mt: number, p: V3, d: V3, n: V3, long: number, wide: number, lift: number, dk: number, blow = 1, of: number = HANGS.coat): void => {
    // (flung, it is no longer than it is)
    const w = norm(cross(n, d)), g0 = add(mul(d, long), mul(P.hang ? P.hang[of] : P.wind, (P.hang ? 1 : 0.045) * long * blow)), g = add(mul(g0, long / Math.max(long, len(g0))), mul(n, lift)), mid = add(p, add(mul(g, 0.45), mul(n, lift * 0.35))), tip = add(p, g), r = add(p, mul(d, -long * 0.12));
    b.tri(name, mt, add(r, mul(w, -wide * 0.7)), add(mid, mul(w, -wide)), add(mid, mul(w, wide * 0.15)), dk); b.tri(name, mt, add(r, mul(w, -wide * 0.7)), add(mid, mul(w, wide * 0.15)), add(r, mul(w, wide * 0.7)), dk);
    b.tri(name, mt, add(r, mul(w, wide * 0.7)), add(mid, mul(w, wide * 0.15)), add(mid, mul(w, wide)), dk - 0.09); b.tri(name, mt, add(mid, mul(w, -wide)), tip, add(mid, mul(w, wide * 0.15)), dk); b.tri(name, mt, add(mid, mul(w, wide * 0.15)), tip, add(mid, mul(w, wide)), dk - 0.09);
  };

  // HIS FOREHAND: the hump, the breast deep as a man is tall
  const FORE: readonly Ring[] = [[45, 74, 12, 8], [39, 75, 25, 15], [29, 78, 33, 20, 1], [17, 80, 34, 22.5, 3], [8, 81, 32, 21.5, 4], [2, 83, 26, 16, 3], [-3, 86, 18, 10, 1]];
  trunk('fore', m.hide, FORE);
  // (its open back wall, the dark of him)
  b.loft('wall', m.inner, [0.2, 0.92].map((k) => Array.from({ length: 12 }, (_, j) => { const a = (j / 12) * Math.PI * 2; return W([-4.6 + 1.4 * k, Math.sin(a) * 13 * k, 85 + Math.cos(a) * 18 * k]); })), { cap: [true, false] });
  // (his coat: wet locks of every length, long over the shoulder and under the breast, none in a row)
  for (let i = 0; i < 190; i++) {
    const u = 0.5 + 4.6 * h(i, 1), a = (h(i, 2) * 2 - 1) * Math.PI * 0.97, c = Math.cos(a), p = skinAt(FORE, u, a, 1.0), q = skinAt(FORE, u, a, 1.12), n = norm(sub(q, p)), big = h(i, 3) ** 2;
    const lay = norm(add(add([0, 0, -1], mul(fw, -0.55 - 0.3 * h(i, 4))), mul(n, -dot([0, 0, -1], n) * 0.95)), [0, 0, -1]);
    if (parts(add(p, mul(lay, 8)), 24) || parts(p, 17)) continue;
    lock(`coat${i}`, m.fur, add(p, mul(n, 0.4)), lay, n, ((c < -0.5 ? 13 : 8.5) + 11 * big) * (u > 3 ? 0.55 : 1), 2.0 + 2.3 * big, 1.6 + 1.8 * h(i, 5), (h(i, 6) - 0.5) * 0.16, 0.5);
  }
  // (a crest of hair along the hump, standing)
  for (let i = 0; i < 16; i++) { const x = 34 - i * 2.4 + h(i, 7), z = 111 + 7 * Math.sin((i / 15) * Math.PI) - (i > 10 ? (i - 10) * 1.6 : 0), n = up; lock(`crest${i}`, m.mane, W([x, (h(i, 8) - 0.5) * 6, z - 4]), norm(add(mul(fw, -0.75), mul(up, 0.55 + 0.3 * h(i, 9)))), n, 10 + 7 * h(i, 10), 2.2, 1, (h(i, 11) - 0.5) * 0.1, 0.4); }
  // (a blade of bone worn through at the shoulder)
  for (const s of [1, -1]) { const p = (x: number, z: number, o = 0): V3 => W([x, s * (22.8 + o), z]); b.tri(`blade${s}`, m.pale, p(10, 97, -5), p(17, 88, -0.6), p(9, 74, 0.6)); b.tri(`blade${s}`, m.pale, p(10, 97, -5), p(9, 74, 0.6), p(5, 86, -1.6)); }

  // HIS SPINE over the hollow: bare knobs with thorns on them, a rag of hide still on it
  const sp = Array.from({ length: 9 }, (_, i) => { const x = 3 - i * 7.1; return { p: W([x, 0, spineZ(x)]), x: 3.4 - i * 0.08, y: 3.6 }; });
  b.loft('spine', m.wood, along(sp, up, 6), { cap: [true, true] });
  for (let i = 0; i < 8; i++) { const x = 1 - i * 7.0, z = spineZ(x) + 2; b.block(`knob${i}`, m.pale, W([x, 0, z]), mul(fw, 1.9), mul(side, 2.5), mul(up, 1.8)); b.loft(`thorn${i}`, m.pale, along([{ p: W([x, 0, z + 1]), x: 1.7, y: 1.3 }, { p: W([x - 3.4, 0, z + 7 + 4 * h(i, 12)]), x: 0.4, y: 0.4 }], fw, 4)); }
  for (const s of [1, -1]) for (let i = 0; i < 5; i++) { const x = -1 - i * 9.5 - 2 * h(i, 13); lock(`rag${s}${i}`, m.hide, W([x, s * 3.5, spineZ(x) + 1]), norm(add(mul(side, s * 0.85), [0, 0, -0.75])), norm(add(up, mul(side, s))), 9 + 9 * h(i, s + 14), 3.6, 0.6, -0.04, 0.8, HANGS.rag); }

  // THE RIBS, and the eye in its net of roots
  const ribs: V3[][] = [], off = aside(view);
  for (const s of [1, -1] as const) RIBS.r.forEach((_, i) => { const Q0 = RIBS[s > 0 ? 'l' : 'r'][i], Q = [Q0[0] + off[(s > 0 ? 0 : 6) + i], Q0[1], Q0[2], Q0[3]] as const, L = ribPath(B, s, Q, 0, Q[1]); ribs.push(L); b.loft(`rib${s}_${i}`, m.rib, along(L.map((p, k) => ({ p, x: mixn(2.3, 1.3, k / 8) * (k === 8 ? 0.35 : 1), y: mixn(1.9, 1.2, k / 8) * (k === 8 ? 0.35 : 1) })), fw, 5, 30), { cap: [true, true], dk: (k) => (hash(i * 9 + k, s, 212) - 0.5) * 0.09 }); });
  FINGERS.forEach(([s, Q0, u], i) => { const Q = [Q0[0] + off[12 + i], Q0[1], Q0[2], Q0[3]] as const, L = ribPath(B, s, Q, 1, u); ribs.push(L); b.loft(`finger${i}`, m.rib, along(L.map((p, k) => ({ p, x: mixn(2.0, 1.3, k / 8) * (k === 8 ? 0.3 : 1), y: mixn(1.7, 1.1, k / 8) * (k === 8 ? 0.3 : 1) })), fw, 5, 30), { cap: [true, true] }); });
  b.ball('eye', m.eye, eye, mul(fw, EYE_R), mul(side, EYE_R), mul(up, EYE_R), 10, 18);
  // (the lid: heavy, dark, drawn down toward his front: he glowers)
  const eh = norm([toEye[0], toEye[1], 0.12]), right = norm(cross([0, 0, 1], eh)), low = dot(fw, right) >= 0 ? 1 : -1, open = 1 - P.lid;
  const lid = (name: string, sgn: 1 | -1, reachK: number, r: number): void => {
    const tilt = low * 0.3 * sgn, ax = norm(add(mul([0, 0, 1], sgn), mul(right, -tilt * sgn))), x0 = norm(sub(eh, mul(ax, dot(eh, ax)))), y0 = cross(ax, x0);
    b.loft(name, m.lid, [0, 0.4, 0.75, 1].map((k) => { const th = k * reachK; return Array.from({ length: 12 }, (_, j) => { const a = (j / 12) * Math.PI * 2, rr = r * (1 + (k === 1 ? 0.07 : 0)); return add(eye, add(mul(ax, Math.cos(th) * rr), add(mul(x0, Math.sin(th) * Math.cos(a) * rr), mul(y0, Math.sin(th) * Math.sin(a) * rr)))); }); }), { dk: (k, j) => (hash(k, j, 213) - 0.5) * 0.08 });
  };
  lid('lidU', 1, mixn(1.95, 0.6, open), EYE_R * 1.1); lid('lidD', -1, mixn(1.25, 0.5, open), EYE_R * 1.07);
  const cord = (name: string, mt: number, ps: readonly V3[], r0: number, r1: number, n = 8, twist = 0): void => b.loft(name, mt, along(Array.from({ length: n + 1 }, (_, k) => { const u = k / n; return { p: cat(ps, Math.min(0.9999, u)), x: mixn(r0, r1, u), y: mixn(r0, r1, u) * 0.86 }; }), up, 6, twist), { cap: [true, true], dk: (k) => (hash(k, name.length + r0 * 7, 214) - 0.5) * 0.1 });
  const net: readonly (readonly [V3, V3, number])[] = [[[-17, 5, 96], [0.4, 0.3, 0.9], 1.7], [[-36, -6, 86], [-0.5, -0.35, 0.8], 1.6], [[-3, -9, 74], [0.95, -0.4, 0.1], 1.9], [[-3, 9, 62], [0.85, 0.5, -0.3], 1.5], [[-54, 5, 66], [-0.95, 0.3, 0], 1.8], [[-54, -6, 56], [-0.8, -0.35, -0.5], 1.4], [[-10, -12, 46], [0.2, -0.5, -0.85], 1.2], [[-39, 12, 49], [-0.1, 0.5, -0.85], 1.2]];
  net.forEach(([from, to, r], i) => { const a = W(from), e = add(eye, mul(V(norm(to)), EYE_R * 1.04)); cord(`net${i}`, m.root, [a, add(lerp3(a, e, 0.5), V([0, 0, i % 2 ? 1.6 : -1.2])), e, add(e, mul(V(cross(norm(to), [0.2, 0.3, 0.9])), 5))], r, r * 0.6, 6); });
  cord('keel', m.root, [W([4, 0, 47]), W([-14, 2, 41]), W([-34, -2, 43]), W([-54, 0, 50])], 2.6, 2.1, 12); cord('keel2', m.wood, [W([4, 2, 50]), W([-12, -2, 43]), W([-30, 2, 41]), W([-55, 1, 48])], 1.7, 1.5, 12);
  const light = P.glow * (0.3 + 0.7 * open);
  if (light > 0.05) b.glows.push({ a: eye, b: eye, r: 15 + 5 * light, k: Math.min(1.9, 0.75 + 0.75 * light) });

  // BEHIND THEM HE IS WOOD: split, black, stepped with fungus
  const HIND: readonly Ring[] = [[-50, 62, 12, 9], [-55, 62, 17, 13], [-63, 60, 17.5, 13.5], [-71, 57, 14, 11], [-77, 55, 7, 6]];
  trunk('hind', m.dark, HIND, 11);
  for (let i = 0; i < 64; i++) {
    // (long splinters of him standing off, each its own length)
    const u = 0.15 + 3.4 * h(i, 21), a = (h(i, 22) * 2 - 1) * Math.PI * 0.8, p = skinAt(HIND, u, a, 0.97), n = norm(sub(skinAt(HIND, u, a, 1.15), p)), d = norm(add(mul(fw, -0.55 + 0.5 * h(i, 23)), [0, 0, -0.75])), w = norm(cross(n, d)), L = 9 + 15 * h(i, 24) ** 1.5, r = 1.5 + 1.6 * h(i, 25), t0 = add(p, mul(d, -L * 0.45)), t1 = add(p, add(mul(d, L * 0.6), mul(n, 2 + 2.4 * h(i, 26))));
    b.loft(`split${i}`, m.wood, [[add(t0, mul(w, -r * 0.4)), add(t0, mul(n, 1.6)), add(t0, mul(w, r * 0.4))], [add(p, mul(w, -r)), add(p, mul(n, 2.8)), add(p, mul(w, r))], [t1, t1, add(t1, mul(w, 0.4))]], { open: true, dk: () => (h(i, 27) - 0.5) * 0.14 });
  }
  for (const s of [1, -1]) for (let i = 0; i < 6; i++) {
    const u = [0.5, 1.0, 1.7, 1.3, 2.4, 2.2][i], a = s * [0.75, 1.15, 0.95, 1.65, 1.35, 1.95][i], p = skinAt(HIND, u, a), n0 = sub(skinAt(HIND, u, a, 1.2), p), n = norm([n0[0], n0[1], 0], side), r = [6.4, 8.4, 7.2, 6.4, 7.6, 5][i] * (0.85 + 0.3 * h(i, s + 28)), t: V3 = norm(cross([0, 0, 1], n));
    const rim = (k: number, z: number): V3[] => Array.from({ length: 7 }, (_, j) => { const q = (j / 6 - 0.5) * Math.PI; return add(p, add(add(mul(n, Math.cos(q) * r * k), mul(t, Math.sin(q) * r * 1.25 * k)), [0, 0, z])); });
    b.loft(`shelf${s}${i}`, m.fungus, [rim(0.08, 1.5), rim(0.7, 1.4), rim(1, 0.2), rim(0.85, -1.6), rim(0.08, -1.9)], { open: true, dk: (k) => (k === 1 ? 0.12 : k === 2 ? 0.02 : k === 0 ? 0 : -0.12) });
  }

  // HIS LEGS. Before: an animal's, heavy, long wet hair behind them. Behind: roots wrung together, their toes in the ground
  B.legs.forEach(([top, mid, low, fet, foot], i) => {
    const s = i % 2 ? 1 : -1, n = `leg${i}`, F = B.hoof[i].f, U = B.hoof[i].u;
    if (i < 2) {
      const d1 = norm(sub(mid, top)), d2 = norm(sub(low, mid)), d3 = norm(sub(fet, low)), r1 = norm(cross(side, d1), fw), r2 = norm(cross(side, d2), fw), r3 = norm(cross(side, d3), fw);
      b.loft(`${n}a`, m.hide, along([{ p: add(top, mul(d1, -9)), x: 10, y: 5 }, { p: top, x: 12.5, y: 8 }, { p: lerp3(top, mid, 0.55), x: 10, y: 7.5 }, { p: add(mid, mul(d1, 1.5)), x: 7, y: 5.6 }], r1, 8), { cap: [true, true] });
      b.loft(`${n}b`, m.hide, along([{ p: add(mid, mul(d2, -3)), x: 7.6, y: 5.8 }, { p: lerp3(mid, low, 0.35), x: 6.6, y: 5.4 }, { p: lerp3(mid, low, 0.8), x: 4.1, y: 3.8 }, { p: low, x: 4.2, y: 4.0 }], r2, 7), { cap: [true, true] });
      b.ball(`${n}k`, m.pale, add(low, mul(r2, 1.4)), mul(r2, 3.6), mul(side, 3.7), mul(d2, 4.4), 4, 7);
      b.loft(`${n}c`, m.hide, along([{ p: low, x: 3.9, y: 3.6 }, { p: lerp3(low, fet, 0.45), x: 3.1, y: 2.8 }, { p: fet, x: 4.0, y: 3.6 }], r3, 6), { cap: [true, true] });
      const ht = add(foot, add(mul(F, 0.6), mul(U, 6)));
      b.loft(`${n}p`, m.hide, along([{ p: fet, x: 3.8, y: 3.5 }, { p: ht, x: 3.8, y: 4.0 }], fw, 6), { cap: [true, true] });
      const l = norm(cross(U, F));
      for (const k of [1, -1]) { const c = (f: number, y: number, z: number): V3 => add(foot, add(mul(F, f), add(mul(l, k * y), mul(U, z)))); b.loft(`${n}t${k}`, m.hoof, [[c(-4.6, 0.4, 0.1), c(7.4, 0.6, 0.1), c(5.6, 4.0, 0.1), c(-4.2, 5.0, 0.1)], [c(-3.2, 0.4, 7), c(2.4, 0.5, 7.6), c(2, 3.0, 7.2), c(-3, 3.7, 6.8)]], { cap: [true, true] }); }
      for (let q = 0; q < 9; q++) { const u = q / 9, p = u < 0.5 ? lerp3(mid, low, u * 2) : lerp3(low, fet, (u - 0.5) * 2), a = (h(q, i + 31) - 0.5) * 2.2, bk = norm(add(mul(fw, -Math.cos(a)), mul(side, Math.sin(a)))); lock(`${n}h${q}`, m.fur, add(p, mul(bk, u < 0.5 ? 4 : 2.6)), norm(add([0, 0, -1], mul(bk, 0.35))), bk, 7 + 7 * h(q, i + 33), 1.9, 1.2, -0.03, 0.4); }
    } else {
      // four roots wound about one another down the leg's own bend; at the ground they part and grip
      const line = [add(top, mul(norm(sub(top, mid)), 5)), top, mid, low, fet, add(foot, mul(U, 4))];
      for (let q = 0; q < 5; q++) {
        const N = 16, ph = (q / 5) * Math.PI * 2 + i, toe = (q / 5) * Math.PI * 2 + 0.35, ps: { p: V3; x: number; y: number }[] = [];
        for (let k = 0; k <= N; k++) { const u = k / N, c = cat(line, Math.min(0.9999, u)), t = norm(sub(cat(line, Math.min(0.9999, u + 0.04)), cat(line, Math.max(0, u - 0.04)))), X = norm(cross(side, t), fw), Y = cross(t, X), a = ph + u * 6.2, r = mixn(6.4, 2.3, Math.min(1, u * 1.5)) + (u > 0.82 ? 1.6 : 0); ps.push({ p: add(c, add(mul(X, Math.cos(a) * r), mul(Y, Math.sin(a) * r))), x: mixn(4.6, 2.4, Math.min(1, u * 1.35)), y: mixn(4.2, 2.2, Math.min(1, u * 1.35)) }); }
        const spread = norm(add(mul(F, Math.cos(toe) * 1.25), mul(norm(cross(U, F)), Math.sin(toe)))), L = 8 + 5 * h(q, i + 35);
        ps.push({ p: add(foot, add(mul(spread, L * 0.55), mul(U, 3.2))), x: 2.3, y: 2.0 }, { p: add(foot, add(mul(spread, L), mul(U, 0.6))), x: 1.3, y: 1.1 }, { p: add(foot, add(mul(spread, L * 1.25), mul(U, -1.5))), x: 0.5, y: 0.5 });
        b.loft(`${n}r${q}`, q % 3 === 2 ? m.root : m.wood, along(ps, side, 5), { cap: [true, true], dk: (k) => (hash(k, q + i * 7, 215) - 0.5) * 0.12 });
      }
      for (let q = 0; q < 4; q++) { const a = q * 1.7 + i, r = 6 + 4 * h(q, i + 36); b.block(`${n}e${q}`, m.wood, add(foot, [Math.cos(a) * r, Math.sin(a) * r, 0.9]), [2 + 1.5 * h(q, 37), 1, 0.4], [-0.8, 1.8, 0.2], [0, -0.3, 1.5]); }
      void s;
    }
  });

  // HIS NECK, thick as a trunk, thrown forward and down; the mane hanging from it to his knees
  const latch = H.p([-2, 0, -7]), crest = [W([12, 0, 112]), add(lerp3(B.root, H.at, 0.3), mul(V([0.25, 0, 1]), 20)), add(lerp3(B.root, H.at, 0.75), mul(V([0.3, 0, 1]), 13)), H.p([-6, 0, 6])], throat = [W([42, 0, 54]), add(lerp3(B.root, H.at, 0.42), mul(V([0.1, 0, -1]), 24)), add(lerp3(B.root, H.at, 0.78), mul(V([0.1, 0, -1]), 14)), latch];
  const neck = Array.from({ length: 7 }, (_, i) => { const u = Math.min(0.9999, i / 6), c = cat(crest, u), t = cat(throat, u), o = lerp3(c, t, 0.5), g = sub(c, o), wd = mixn(17, 7.4, u ** 0.8); return Array.from({ length: 11 }, (_q, j) => { const a = (j / 11) * Math.PI * 2, k = Math.cos(a); return add(o, add(mul(g, k), mul(side, Math.sin(a) * wd * (k > 0.4 ? 0.8 : 1)))); }); });
  b.loft('neck', m.hide, neck, { cap: [true, true] });
  for (let i = 0; i < 74; i++) {
    const u = 0.4 + 5.2 * h(i, 41), k = Math.min(5, Math.floor(u)), j = Math.floor(h(i, 42) * 11), p = lerp3(neck[k][j], neck[k + 1][j], u - k), o = mul(neck[k].reduce((q, v) => add(q, v), [0, 0, 0] as V3), 1 / 11), n = norm(sub(p, o)), below = dot(n, up) < -0.1;
    lock(`mane${i}`, m.mane, p, norm(add([0, 0, -1], add(mul(n, below ? 0.12 : 0.4), mul(fw, -0.22)))), n, (below ? 24 : 12) + 20 * h(i, 43) * (below ? 1.15 : 0.6) * (1 - u / 9), 2.0 + 1.9 * h(i, 44), 1.8, (h(i, 45) - 0.5) * 0.13, below ? 0.9 : 0.5, HANGS.mane);
  }

  // HIS HEAD: a long skull; over one half of it the bark has grown like a mask; the sockets are empty
  const hp = H.p, ring = (f: number, z: number, ht: number, w: number, flat = 1): V3[] => Array.from({ length: 10 }, (_, j) => { const a = ((j + 0.5) / 10) * Math.PI * 2, c = Math.cos(a), q = Math.sin(a); return hp([f, q * w * (c > 0.5 ? flat : 1), z + c * ht]); });
  b.loft('poll', m.hide, [ring(-9, 0, 5.5, 5.2), ring(-4, 0.4, 8.4, 7.2), ring(1, 1, 8.6, 7.6)], { cap: [true, true] });
  b.loft('skull', m.face, [ring(-2, 2, 7.6, 6.8), ring(4, 2.8, 7.8, 8.4, 0.8), ring(10, 2, 6.6, 7.6, 0.8), ring(15, 0.8, 5.0, 5.2, 0.8), ring(23, -0.4, 4.0, 4.0), ring(31, -1.6, 3.5, 3.7), ring(35, -2.6, 2.0, 2.4)], { cap: [true, true] });
  for (const s of [1, -1]) {
    const n = norm(add(mul(H.l, s), add(mul(H.u, 0.5), mul(H.f, 0.42)))), c = add(hp([8, s * 6.9, 5.2]), mul(n, 0.9)), x = norm(sub(H.f, mul(n, dot(H.f, n)))), y = cross(n, x), pit = [[-4.2, 0.4], [-1.6, 3.4], [2.4, 3.0], [4.6, 0.2], [2.2, -3.2], [-2.4, -3.0]].map(([a, q]) => add(c, add(mul(x, a), mul(y, q))));
    pit.forEach((p, i) => b.tri(`socket${s}`, m.pit, c, p, pit[(i + 1) % 6]));
    b.loft(`brow${s}`, s > 0 ? m.wood : m.face, along([{ p: hp([1, s * 7.4, 8.8]), x: 1.4, y: 1.4 }, { p: hp([7.5, s * 8.6, 10.0]), x: 2.1, y: 1.9 }, { p: hp([14, s * 6.0, 7.2]), x: 0.9, y: 0.9 }], H.u, 5), { cap: [true, true] });
    b.tri(`nose${s}`, m.pit, hp([34.6, s * 0.6, 0.0]), hp([27, s * 2.3, 2.4]), hp([32.6, s * 3.6, -0.8]));
    const e0 = hp([-6, s * 6.6, 4]), bk = norm(add(add(mul(H.f, -0.7), mul(H.l, s * 1.2)), mul(H.u, -0.1))), tip = add(e0, mul(bk, 17)), w = norm(cross(bk, H.u));
    b.loft(`ear${s}`, m.hide, [[add(e0, mul(w, 1.4)), add(e0, mul(H.u, 1.5)), add(e0, mul(w, -1.4))], [add(lerp3(e0, tip, 0.45), mul(w, 3.8)), add(lerp3(e0, tip, 0.4), mul(H.u, -0.5)), add(lerp3(e0, tip, 0.35), mul(w, -3.2))], [tip, tip, add(tip, mul(w, -0.5))]], { open: true });
  }
  // (the mask: thick plates of bark over his left half, broken off along the middle of his face)
  const plate = (name: string, q: readonly (readonly [number, number, number])[]): void => { const ps = q.map((v) => hp(v as unknown as V3)), c = mul(ps.reduce((a, p) => add(a, p), [0, 0, 0] as V3), 1 / ps.length), o = norm(add(mul(H.l, 0.8), mul(H.u, 0.7))); ps.forEach((p, i) => { const r = ps[(i + 1) % ps.length]; b.tri(name, m.wood, add(c, mul(o, 1.8)), add(p, mul(o, 1.1)), add(r, mul(o, 1.1))); b.quad(name, m.wood, p, r, add(r, mul(o, 1.1)), add(p, mul(o, 1.1)), -0.1); }); };
  plate('mask1', [[-3, 1.2, 10.4], [5, 0.6, 11.0], [8, 4.4, 9.6], [1.6, 8.2, 7.2], [-4, 6.4, 7.0]]); plate('mask2', [[12.6, 1.0, 9.0], [21, 0.4, 4.8], [23, 3.4, 2.4], [14.4, 6.6, 3.8], [13, 4.8, 7.4]]); plate('mask3', [[1.4, 8.4, 2.2], [9, 8.2, -0.6], [15, 5.8, 0.6], [12.6, 5.6, -3.4], [3, 7.2, -4.0]]); plate('mask4', [[22.6, 0.4, 4.0], [29, 1.0, 2.0], [28, 3.8, -0.6], [23, 4.0, 0.8]]);
  // (his jaw hangs a little)
  const J = (v: V3): V3 => hp(add([2, 0, -4.2], turn(v, 0, 9 + 30 * P.jaw, 0))), jr = (f: number, z: number, ht: number, w: number): V3[] => Array.from({ length: 7 }, (_, j) => { const a = ((j + 0.5) / 7) * Math.PI * 2; return J([f, Math.sin(a) * w, z + Math.cos(a) * ht]); });
  b.loft('jaw', m.face, [jr(-2, -1.6, 4.0, 5.6), jr(5, -2.2, 3.0, 4.8), jr(15, -1.2, 1.7, 3.0), jr(26, -0.2, 1.5, 2.5), jr(29, 0.4, 0.7, 1.3)], { cap: [true, true], dk: () => -0.06 });
  b.loft('mouth', m.pit, [[hp([5, 4.6, -3]), hp([5, -4.6, -3]), J([3, -4, 0]), J([3, 4, 0])], [hp([28, 2.2, -4.4]), hp([28, -2.2, -4.4]), J([22, -1.8, 0.6]), J([22, 1.8, 0.6])]], {});
  for (const s of [1, -1]) for (let i = 0; i < 5; i++) { const f = 9 + i * 3.8; b.tri(`tooth${s}${i}`, m.pale, hp([f, s * 3.8, -2.4]), hp([f + 2.6, s * 3.5, -2.8]), hp([f + 1.2, s * 3.5, -6]), 0.12); }
  // (his beard, wet)
  for (let i = 0; i < 9; i++) lock(`chin${i}`, m.mane, J([4 + i * 2.4, (h(i, 46) - 0.5) * 4, -3]), norm(add([0, 0, -1], mul(H.f, -0.15))), H.f, 9 + 9 * h(i, 47), 1.7, 0.6, 0, 1, HANGS.mane);

  // HIS ANTLERS
  for (const [s, C] of [[1, LEFT], [-1, RIGHT]] as const) C.forEach((g, i) => {
    const n = g.p.length * 3, ps = Array.from({ length: n + 1 }, (_, k) => { const u = k / n, r = mixn(g.r0, g.r1, u ** 0.72) * (1 + 0.13 * Math.sin(k * 2.1 + i)); return { p: H.q(cat(g.p, Math.min(0.9999, u))), x: r, y: r * 0.9 }; });
    b.loft(`bough${s}_${i}`, m.horn, along(ps, H.f, i ? 6 : 7, 20), { cap: [true, true], dk: (k, j) => (hash(k + i * 31, j + s, 216) > 0.78 ? -0.1 : 0) });
    if (s < 0 && i === 2) { const e = ps[n], d = norm(sub(e.p, ps[n - 2].p)); for (let q = 0; q < 5; q++) b.tri(`broke${q}`, m.pale, add(e.p, mul(H.l, -3 + q * 1.3)), add(e.p, mul(H.l, -0.8 + q * 1.3)), add(add(e.p, mul(d, 5 + 6 * h(q, 48))), mul(H.l, -2 + q * 1.2)), 0.1); }
    if (i === 0) b.loft(`burr${s}`, m.horn, along([{ p: H.q([-1.5, s * 4, 4]), x: 8.2, y: 7.6 }, { p: H.q([-3, s * 7, 6.4]), x: 8.4, y: 7.8 }], H.f, 9), { cap: [true, true], dk: (_k, j) => (j % 2 ? -0.1 : 0.03) });
  });
  BEARDS.forEach(([s, i, u, L], k) => { const g = (s > 0 ? LEFT : RIGHT)[i], at = H.q(cat(g.p, u)); for (let q = 0; q < 4; q++) lock(`moss${k}_${q}`, m.beard, add(at, [(q - 1.5) * 1.3, (h(k, q + 51) - 0.5) * 2, -mixn(g.r0, g.r1, u) * 0.6]), [0, 0, -1], norm(add(toEye, [0, 0, 0.001])), L * (0.55 + 0.5 * h(k, q + 55)), 1.35, 0.2, (h(k, q + 59) - 0.5) * 0.14, 1, k); });
  // (the last leaves on them)
  [[1, 0, 0.8], [1, 5, 0.9], [1, 3, 0.8], [1, 6, 0.7], [-1, 0, 0.85], [-1, 5, 0.75], [-1, 7, 0.9], [-1, 4, 0.8]].forEach(([s, i, u], k) => { const p = H.q(cat((s > 0 ? LEFT : RIGHT)[i].p, u)), d = norm([h(k, 61) - 0.5, h(k, 62) - 0.5, -0.9]), w = norm(cross(d, toEye)); b.quad(`leaf${k}`, m.leaf, p, add(p, add(mul(d, 3), mul(w, 2))), add(p, mul(d, 6.4)), add(p, add(mul(d, 3), mul(w, -2)))); });
  return { b, m, eye, ribs };
}

const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const ON_GROUND: readonly (readonly [number, number, number])[] = [[108, 74, 40], [160, 106, 48], [214, 156, 74]];
export const VAPOUR: readonly (readonly [number, number, number])[] = [[92, 98, 116], [136, 142, 154], [194, 196, 202]];
/** The iris and its slit on the ivory, by how far from the middle of his look a dot is. */
export function lookAt(dx: number, dy: number): RGB | null {
  const r = Math.hypot(dx, dy);
  if (Math.abs(dy) < 6.3 && Math.abs(dx) < 1.9 * (1 - (dy / 6.8) ** 2)) return SLIT;
  if (r < 3.4) return IRIS[2];
  if (r < 5.6) return IRIS[1];
  if (r < 7.0) return IRIS[0];
  return null;
}
export interface BullDrawn { px: Px; ax: number; ay: number; eye: readonly [number, number]; z: Float32Array | Float64Array | number[]; stuff: ArrayLike<number>; st: ReturnType<typeof stage>; m: Record<string, number>; B: Bones }
export function paintBull(P: Bull, view: PaintView, look: readonly [number, number] | null = [0.6, 0.5], flat = false, o: { rim?: boolean; floor?: boolean; swallow?: boolean; more?: (b: Solid7, m: Record<string, number>, B: Bones) => void } = {}): BullDrawn {
  const C = BULL_CANVAS, B = bullBones(P), S = bullSolid(B, view);
  o.more?.(S.b, S.m, B);
  if (o.swallow) { const keep = S.b.tris.filter((t) => t.p.some((p) => p[2] > 0)); S.b.tris.length = 0; S.b.tris.push(...keep); }
  const st = stage(view, C.ax, C.ay, C), d = paint7(S.b, st, [], C.w, C.h, null), px = d.px, [ex, ey] = st.at(S.eye);
  if (o.swallow) {
    // (the floor has what is under it)
    const bk = st.back;
    for (let y = 0; y < C.h; y++) for (let x = 0; x < C.w; x++) { const k = y * C.w + x; if (d.stuff[k] >= 0 && bk[2][0] * (x + 0.5 - C.ax) + bk[2][1] * (y + 0.5 - C.ay) + bk[2][2] * d.z[k] < 0) { px.d[k * 4 + 3] = 0; d.stuff[k] = -1; } }
    for (let k = 0; k < C.w * C.h; k++) if (d.stuff[k] < 0 && px.d[k * 4 + 3] && ![k - 1, k - C.w].some((j) => d.stuff[j] >= 0)) px.d[k * 4 + 3] = 0;
  }
  const out: BullDrawn = { px, ax: C.ax, ay: C.ay, eye: [ex, ey], z: d.z, stuff: d.stuff, st, m: S.m, B };
  const put = (i: number, c: readonly number[], a = 255): void => { px.d[i * 4] = c[0]; px.d[i * 4 + 1] = c[1]; px.d[i * 4 + 2] = c[2]; px.d[i * 4 + 3] = a; };
  for (let i = 0; i < C.w * C.h; i++) {
    if (d.stuff[i] !== S.m.eye) continue;
    const x = (i % C.w) + 0.5, y = Math.floor(i / C.w) + 0.5, q = look ? lookAt(x - ex - look[0] * 3.2, y - ey - look[1] * 2.4 - 1.5 + 9 * (P.white ?? 0)) : null;
    if (q) put(i, q);
    else { const a = Math.atan2(y - ey, x - ex), r = Math.hypot(x - ex, y - ey); if (r > 7 && Math.abs(((a * 2.2 + 0.5 * Math.sin(r)) % 1 + 1) % 1 - 0.5) < 0.07) put(i, IVORY[1]); }
  }
  if (flat) return out;
  if (o.rim !== false) edge(px, ENEMY_RIM);
  // ITS LIGHT ON THE GROUND: from the eye through his ribs: their shadows are his ribs' own
  const k = clamp(P.glow, 0, 2.2) * (0.35 + 0.65 * (1 - P.lid)), E = S.eye, segs: (readonly [V3, V3, number])[] = [...S.ribs.flatMap((L) => L.slice(1).map((p, i) => [L[i], p, 9] as const)), ...B.legs.flatMap((L, j) => L.slice(1).map((p, i) => [L[i], p, j < 2 ? 34 : 22] as const))], [fx, fy] = st.at([E[0], E[1], 0]), o0 = st.at([0, 0, 0]), ax = st.at([1, 0, 0]), ay = st.at([0, 1, 0]);
  const a11 = ax[0] - o0[0], a12 = ay[0] - o0[0], a21 = ax[1] - o0[1], a22 = ay[1] - o0[1], det = a11 * a22 - a12 * a21;
  if (k > 0.1 && o.floor !== false) for (let y = Math.floor(fy - 56); y < fy + 56; y++) for (let x = Math.floor(fx - 104); x < fx + 104; x++) {
    const i = y * C.w + x;
    if (x < 1 || y < 1 || x >= C.w - 1 || y >= C.h - 1 || px.d[i * 4 + 3]) continue;
    const dx = x + 0.5 - o0[0], dy = y + 0.5 - o0[1], g: V3 = [(dx * a22 - dy * a12) / det, (dy * a11 - dx * a21) / det, 0], an = Math.atan2(g[1] - E[1], g[0] - E[0]), r = Math.hypot(g[0] - E[0], g[1] - E[1]) / (66 + 9 * Math.sin(an * 3 + 1) + 6 * Math.sin(an * 5 + 2.2));
    if (r > 1) continue;
    let shade = 0;
    const D0 = sub(g, E), dd = dot(D0, D0);
    for (const [p, q, thick] of segs) {
      // (how near the way of the light comes by the bone, and whether before the ground)
      const e = sub(q, p), w = sub(E, p), ee = dot(e, e), de = dot(D0, e), dw = dot(D0, w), ew = dot(e, w), den = dd * ee - de * de || 1e-6, f = clamp((de * ew - ee * dw) / den, 0.05, 0.98), t = clamp((ew + de * f) / ee), n = sub(add(E, mul(D0, f)), add(p, mul(e, t)));
      if (dot(n, n) < thick) { shade = 1; break; }
    }
    const v = (1 - r) * (0.3 + 0.42 * k) - 0.5 * shade, t = v * 3.0 + BAY[((y >> 1) & 3) * 4 + ((x >> 1) & 3)] / 16 - 0.95, q = Math.min(2, Math.floor(t));
    if (q >= 0) put(i, ON_GROUND[q], [100, 130, 165][q]);
  }
  // (clods where a hoof tears; steam at his nostrils)
  if (P.torn) { const [w, on] = P.torn, f = P.feet[w], T = new Solid7(), mt = T.stuff({ ramp: WOOD, gain: 1.3, lift: 0.1, edge: true, bold: 1.4 }), md = T.stuff({ ramp: ramp7('#0e1522', '#162428', '#22342c', '#34482e', '#4c5e38', '#6a7646', '#94a062'), gain: 1.2, bold: 1.4 }); for (let i = 0; i < 16; i++) { const a = Math.PI + (hash(i, 1, 218) - 0.5) * 2.6, v = (14 + 40 * hash(i, 2, 218)) * on, z = Math.max(0.6, (26 + 40 * hash(i, 3, 218)) * on - 34 * on * on), s = 1.2 + 2.6 * hash(i, 4, 218) ** 2, q = hash(i, 5, 218) * 3; T.block(`c${i}`, i % 3 ? mt : md, [f[0] - 6 + Math.cos(a) * v, f[1] + Math.sin(a) * v, z], [Math.cos(q) * s, Math.sin(q) * s, 0.5], [-Math.sin(q) * s, Math.cos(q) * s * 0.8, 0.2], [0, 0.3, s * 0.7]); } const g = paint7(T, stage(view, C.ax, C.ay, C), [], C.w, C.h, null); for (let i = 0; i < C.w * C.h; i++) if (g.stuff[i] >= 0 && (!px.d[i * 4 + 3] || g.z[i] > d.z[i])) put(i, [g.px.d[i * 4], g.px.d[i * 4 + 1], g.px.d[i * 4 + 2]]); }
  if (P.steam) for (const s of [1, -1]) for (let j = 0; j < 5; j++) { const q = P.steam * (0.4 + j * 0.16), p = add(B.H.p([35, s * 2.4, -1]), add(mul(norm(add(add(B.H.f, mul(B.H.l, s * 0.4)), [0, 0, -0.35])), 26 * q), [0, 0, 5 * q * q])), [x0, y0] = st.at(p), r = 2.5 + 6 * q; for (let y = Math.floor(y0 - r); y < y0 + r; y++) for (let x = Math.floor(x0 - r * 1.6); x < x0 + r * 1.6; x++) { const v = (1 - Math.hypot((x - x0) / 1.6, y - y0) / r) * (1.5 - q) - 0.5 * hash(x >> 2, y >> 1, 219), i = y * C.w + x; if (x < 1 || y < 1 || x >= C.w - 1 || y >= C.h - 1 || v < BAY[(y & 3) * 4 + (x & 3)] / 20) continue; put(i, VAPOUR[y < y0 - r * 0.2 ? 2 : y < y0 + r * 0.3 ? 1 : 0]); } }
  return out;
}

// --- HIS KEYS (stills) -----------------------------------------------------------------------------------------------------------------------
export const STAND: Bull = { x: 0, z: 0, pitch: 3, yaw: 0, roll: 0, bend: 4, twist: 0, neck: [0, 6], reach: 1, head: [4, 0, 9], feet: [[30, -15, 0], [15, 15, 0], [-65, -12, 0], [-75, 12, 0]], fold: [0, 0, 0, 0], jaw: 0.1, lid: 0.28, glow: 1.2, swing: [0, 0, 0], wind: [0, 0, 0] };
export const BULL: Record<'stand' | 'paw' | 'charge' | 'wound' | 'gore', Bull> = {
  stand: STAND,
  // he tears the ground: all his weight on the other three, his head swung down and aside to look past his own horn
  paw: { ...STAND, x: -4, z: -4, pitch: 7, bend: 10, roll: -3, twist: -6, neck: [10, -10], head: [-6, 4, -8], feet: [[4, -16, 7], [20, 15, 0], [-60, -12, 0], [-79, 12, 0]], fold: [52, 0, 0, 0], jaw: 0.25, glow: 1.6, swing: [2, -2, 0], torn: [0, 0.55], steam: 0.7 },
  // the longest thing in the wood: hind legs driving far behind, back, neck and horns one line, the ground going under him
  charge: { ...STAND, x: 10, z: -13, pitch: 4, bend: -7, neck: [-13, 0], reach: 1.4, head: [0, 66, 0], feet: [[42, -14, 13], [-6, 14, 9], [-112, -12, 0], [-99, 12, 4]], fold: [34, 78, 32, 46], jaw: 0.35, lid: 0.12, glow: 2, swing: [-5, 0, 1], wind: [-11, 0, 2], torn: [2, 0.8], steam: 0.5 },
  // the gore: down on his haunches, his horns laid along the ground behind his own shoulder
  wound: { ...STAND, x: -16, z: -13, pitch: 9, bend: 19, roll: -9, twist: -24, neck: [22, -34], head: [-16, 30, -26], feet: [[26, -20, 0], [16, 17, 0], [-58, -14, 0], [-76, 13, 0]], fold: [0, 0, 0, 0], jaw: 0.2, glow: 1.9, lid: 0.35, swing: [4, 3, 0], wind: [3, 3, 0], steam: 0.8 },
  // and through: off his forefeet, his whole back whipped straight, the crown flung up and over
  gore: { ...STAND, x: 14, z: 6, pitch: -24, bend: -20, roll: 9, twist: 24, neck: [-34, 26], reach: 1.12, head: [26, -26, 28], feet: [[56, -17, 30], [44, 18, 40], [-66, -13, 0], [-79, 13, 0]], fold: [62, 78, 14, 22], jaw: 0.8, lid: 0, glow: 2.2, swing: [-4, -4, -2], wind: [-4, -9, -5], torn: [2, 0.6] },
};
