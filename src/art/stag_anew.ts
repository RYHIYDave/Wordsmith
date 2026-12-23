// THE HOLLOW STAG PAINTED ANEW: floor 9's boss, the same beast, as a solid of flat pieces under one light (art/anew_solid.ts). How he MOVES is
// art/stag_anew_moves.ts; the bake, tools/stag_anew_bake.ts. In the game behind STAG_ANEW (godot/scripts/stag_anew.gd), off.
// WHO HE IS stays (the head of art/hollow_stag.ts, his picks): “Huge: elk-sized, antlers towering”; “The eye blinking in its open ribs”; “Half rotted:
// hide hanging, bone and roots showing”; “Restless, stamping, snorting”; its eye “Gold, like the Drowned Eye's”; “Not a gory zombie”; “Roots drag it
// down into the ground”; “A deep bellow, creaking wood, a wet blink”. His bones and their lengths are that file's too.
// WHAT IS NEW: A WOOD THAT HAS EATEN A STAG. A real animal first: shoulder, elbow, knee, fetlock, cloven hoof; stifle and hock; a neck like a horse's, its
// mane in wet strands. The hide comes off him like bark, in slabs; under it pale bone, and violet roots thick as ropes that do the work of muscles, slack
// as he stands, taut before he moves. Each antler is half of a dead tree's crown, no two boughs alike. The great wet eye hangs in his ribs, and the
// ribs are its lids: they stand open round it, and close.
// Lengths are the heroes' (art/skeleton.ts): x the way he faces, y to his left, z up; 1 is a picture dot.
import { Px, rgba } from '../engine/px';
import { edge, hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import type { RGB } from './anew_solid';
import { PIVOT, headFrame, joint, lowerOf, sideSeen, turn, turned, viewOf, worldOf } from './hollow_stag';
import type { HeadFrame, StagPose } from './hollow_stag';
import { stage } from './skin';
import type { PaintView, Stage } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const D = Math.PI / 180;
export const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
export const mixn = (a: number, b: number, k: number): number => a + (b - a) * k;
export const sm = (k: number): number => { const v = clamp(k); return v * v * (3 - 2 * v); };
const at3 = (c: V3, x: V3, a: number, y: V3, b: number, z?: V3, d = 0): V3 => { const p = add(c, add(mul(x, a), mul(y, b))); return z ? add(p, mul(z, d)) : p; };

/** The canvas, and the point on it that stands on the floor. */
export const SA_CANVAS = { w: 440, h: 400, ax: 220, ay: 290 } as const;

// --- WHAT HE IS MADE OF: seven tones each, darkest first ----------------------------------------------------------------------------------
/** His hide: red deer gone to bark. */
const HIDE = ramp7('#140d28', '#251634', '#3c2138', '#5a333a', '#7e4c3c', '#aa7446', '#e0b878');
/** Bone. */
const BONE = ramp7('#2e2650', '#51466e', '#82749a', '#b4a6b2', '#dacfc4', '#f3ead4', '#fffdec');
/** Dead wood: his antlers. */
const WOOD = ramp7('#1e1a38', '#383250', '#5c5268', '#887c80', '#b4a898', '#d8cdb4', '#f6eed6');
/** The swamp's roots, wet. */
const ROOT = ramp7('#150b2a', '#26133f', '#3c2058', '#573272', '#754c8c', '#9a72ac', '#dcc0e4');
const MOSS = ramp7('#10202a', '#18322f', '#264a34', '#3c6438', '#5a7f42', '#84a052', '#b8c878');
/** His mane, wet through. */
const MANE = ramp7('#130d24', '#201632', '#332342', '#4c3752', '#6e5468', '#a08494', '#e4d4d8');
const HOOF = ramp7('#120f26', '#211d3a', '#363050', '#544c68', '#7c748c', '#b0a8b4', '#eeeaec');
/** The dark inside him. */
const DARK = ramp7('#0a0618', '#0f0920', '#170e2c', '#20143a', '#2c1c48', '#3a2858', '#4a3668');
/** The eye's light on what is near it, by a plane's own tone. */
const GOLD = ramp7('#5a2430', '#86382c', '#b8602c', '#dc8c34', '#f4b84a', '#ffdc7c', '#fff6c8');
/** The eye: a wet ball of gold. (These six are kept for it alone: the game lays the slit on them, looking at the hero.) */
export const EYE: readonly RGB[] = ramp7('#6a2618', '#a44a1c', '#da8424', '#f6b838', '#ffe070', '#fffbe0');
export const SLIT: RGB = [20, 8, 22];

// --- HIS BONES, wherever he is ------------------------------------------------------------------------------------------------------------
export interface SaPose extends StagPose {
  /** His back bent: his shoulders pitched down against his haunches (degrees); and turned (to his left). */
  bend?: number; twist?: number;
  /** How hard the roots pull: 0 slack, 1 taut. */
  taut?: number;
  /** The lights in his empty sockets (0 none). */
  eyes?: number;
  /** His crown still behind his head's turn: degrees (to his left, nose down, rolled). */
  lag?: V3;
  /** All of him turned on the spot (degrees, to his left) and set elsewhere: his entrance's way. */
  spin?: number; at?: V3;
}
/** A leg: the joint at the body, elbow or stifle, knee or hock, fetlock, the hoof's own place; and the hoof's forward and up. */
export interface Leg { j: V3[]; f: V3; u: V3 }
export interface Bones {
  W: (p: V3) => V3; V: (v: V3) => V3;
  H: HeadFrame; root: V3;
  legs: Leg[];
  jaw: number; lid: number; breath: number; taut: number; glow: number; ears: number; tail: readonly [number, number]; eyes: number;
}
const LEG_TOP: V3[] = [[19, -8.0, 47], [19, 8.0, 47], [-26, -7.6, 52], [-26, 7.6, 52]];
const UPPER = [15.5, 18.5], HIND = [19.0, 21.0];
const NECK_ROOT: V3 = [26, 0, 59];
const FORE_KNEE: V3 = [-2.2, 0, 21], FORE_FET: V3 = [-2.4, 0, 6.8], HOCK: V3 = [-6.2, 0, 23.5], HIND_FET: V3 = [-2.6, 0, 7.0];
const MID: V3 = [-8, 0, 52];
/** How much broader than his bones he is; and his hooves apart. */
const BROAD = 1.2, STRADDLE = 1.32;
/** His back's own bend, before his body is set where it is. */
const bent = (P: SaPose, p: V3): V3 => {
  const k = clamp((p[0] - MID[0]) / 26, -1, 1), b = (P.bend ?? 0) * 0.5 * k * Math.abs(k) ** 0.4, t = (P.twist ?? 0) * 0.5 * k * Math.abs(k) ** 0.4;
  return b || t ? add(MID, turn(sub(p, MID), t, b * Math.sign(1), 0)) : p;
};
export function bonesOf(P: SaPose): Bones {
  const B = standing(P);
  if (!P.spin && !P.at) return B;
  const V = (v: V3): V3 => turn(v, P.spin ?? 0, 0, 0), W = (p: V3): V3 => add(V(p), P.at ?? [0, 0, 0]), H = B.H;
  return { ...B, W: (p) => W(B.W(p)), V: (v) => V(B.V(v)), root: W(B.root), H: { at: W(H.at), f: V(H.f), l: V(H.l), u: V(H.u), p: (v) => W(H.p(v)), q: (v) => W(H.q(v)) }, legs: B.legs.map((L) => ({ j: L.j.map(W), f: V(L.f), u: V(L.u) })) };
}
function standing(P: SaPose): Bones {
  // (as broad as such a beast is: a good half over today's thin one)
  const W = (p: V3): V3 => worldOf(P, bent(P, [p[0], p[1] * BROAD, p[2]]));
  // (his head from his bent shoulders: today's frame, carried by what his neck's root has gone)
  const bendF = (P.bend ?? 0) * 0.5, twF = (P.twist ?? 0) * 0.5;
  const Q: StagPose = { ...P, neck: P.neck + bendF, head: [P.head[0] + twF, P.head[1] + bendF, P.head[2]] };
  const H0 = headFrame(Q), root0 = worldOf(P, NECK_ROOT), root = W(NECK_ROOT), off = sub(root, root0);
  const [ly, lp, lr] = P.lag ?? [0, 0, 0];
  const H: HeadFrame = { ...H0, at: add(H0.at, off), p: (v) => add(H0.p(v), off), q: (v) => add(H0.q(turn(v, ly, lp, lr)), off) };
  const legs = P.feet.map((spot, i): Leg => {
    const front = i < 2, s = i % 2 ? 1 : -1, top = W(LEG_TOP[i]), fold = P.fold[i], foot0: V3 = [spot[0], spot[1] * STRADDLE, spot[2]];
    // (a hoof his leg cannot keep on its spot is torn up off it)
    const low0 = lowerOf(foot0, front ? FORE_KNEE : HOCK, fold), far = len(sub(low0, top)), most = (front ? 34 : 40) * 1.05, foot = far > most ? add(foot0, mul(sub(top, low0), 1 - most / far)) : foot0;
    const low = lowerOf(foot, front ? FORE_KNEE : HOCK, fold), fet = lowerOf(foot, front ? FORE_FET : HIND_FET, fold);
    const [l1, l2] = front ? UPPER : HIND, d = len(sub(low, top)), st = Math.max(1, d / (l1 + l2 - 0.3));
    const mid = joint(top, low, l1 * st, l2 * st, turned(P, front ? [-1, s * 0.2, 0] : [1, s * 0.16, 0]));
    return { j: [top, mid, low, fet, foot], f: turn([1, 0, 0], 0, fold, 0), u: turn([0, 0, 1], 0, fold, 0) };
  });
  return { W, V: (v) => turned(P, v), H, root, legs, jaw: P.jaw, lid: P.lid, breath: P.breath, taut: P.taut ?? 0, glow: P.glow, ears: P.ears, tail: P.tail, eyes: P.eyes ?? 0 };
}

// --- WHAT HANGS FROM HIM: each a chain from its root; where its joints are is art/stag_anew_moves.ts's (or straight down, `rest`) ------------
export interface Hang { kind: 'mane' | 'beard' | 'moss' | 'rag' | 'root'; at: V3; dir: V3; long: number; w: number; n: number; out: V3 }
/** The boughs of his antlers: each from a place on one before it. */
interface Bough { p: V3[]; r: number[] }
const CROWNS = new Map<number, { boughs: Bough[]; moss: { at: V3; long: number }[] }>();
/** ONE HALF OF A DEAD TREE'S CROWN, in his crown's own frame (forward, to his left, up), each side its own: grown bough from bough, thick at the burr. */
export function crownOf(s: 1 | -1): { boughs: Bough[]; moss: { at: V3; long: number }[] } {
  const was = CROWNS.get(s);
  if (was) return was;
  const boughs: Bough[] = [], q = (x: number, y: number, z: number): V3 => [1.5 + x, s * (2.8 + y), 5.4 + z];
  const bough = (pts: V3[], r0: number, r1: number): void => { boughs.push({ p: pts, r: pts.map((_, i) => mixn(r0, r1, (i / (pts.length - 1)) ** 0.85)) }); };
  if (s > 0) {
    // his left: whole: a long limb out and up, forked thrice
    bough([q(0, 0, 0), q(-4, 6, 8), q(-9, 14, 17), q(-10, 23, 29), q(-6, 33, 41), q(-1, 38, 53), q(5, 40, 63)], 3.9, 0.9);
    bough([q(-2, 3, 4), q(7, 6, 8), q(14, 7, 16), q(17, 5, 25)], 2.5, 0.7);
    bough([q(-6, 10, 13), q(3, 15, 19), q(9, 17, 29), q(8, 15, 39)], 2.5, 0.7);
    bough([q(-10, 20, 25), q(-15, 20, 37), q(-14, 15, 48), q(-9, 13, 58)], 2.6, 0.7);
    bough([q(-13, 19, 40), q(-20, 24, 47), q(-21, 25, 55)], 1.5, 0.6);
    bough([q(-8, 28, 35), q(1, 34, 39), q(8, 42, 44), q(10, 46, 53)], 2.1, 0.7);
    bough([q(-9, 24, 31), q(-14, 34, 33), q(-15, 43, 39), q(-12, 48, 47)], 2.0, 0.6);
    bough([q(-3, 36, 48), q(-9, 34, 57), q(-9, 30, 66)], 1.5, 0.6);
    bough([q(7, 16.5, 25), q(14, 20, 30), q(16, 22, 38)], 1.3, 0.6);
    bough([q(-12, 17, 53), q(-17, 11, 58), q(-17, 8, 64)], 1.1, 0.6);
  } else {
    // his right: heavier, lower, wider; its upper limb broken off short, pale where it broke; young twigs from the stump
    bough([q(0, 0, 0), q(-3, 7, 6), q(-7, 17, 12), q(-7, 28, 21), q(-2, 38, 31), q(4, 43, 43), q(5, 42, 56)], 4.2, 1.0);
    bough([q(-2, 4, 3), q(8, 7, 5), q(16, 9, 12), q(21, 7, 21)], 2.7, 0.7);
    bough([q(-6, 13, 10), q(-12, 14, 22), q(-13, 11, 34), q(-11, 12, 41)], 3.3, 2.5);
    bough([q(-13, 11, 33), q(-7, 7, 42), q(-5, 7, 52)], 1.4, 0.6);
    bough([q(-12, 12, 27), q(-19, 17, 33), q(-22, 18, 43)], 1.7, 0.6);
    bough([q(-7, 22, 16), q(2, 24, 24), q(9, 23, 34), q(10, 19, 44)], 2.4, 0.7);
    bough([q(-6, 31, 24), q(-13, 40, 26), q(-16, 49, 33), q(-14, 53, 42)], 2.2, 0.6);
    bough([q(1, 41, 37), q(10, 46, 39), q(15, 50, 47)], 1.8, 0.6);
    bough([q(-15, 46, 30), q(-22, 47, 38), q(-23, 45, 46)], 1.3, 0.6);
    bough([q(4, 24, 27), q(13, 28, 30), q(16, 31, 38)], 1.3, 0.6);
    bough([q(4.5, 43, 47), q(-3, 39, 54), q(-5, 34, 62)], 1.4, 0.6);
  }
  const moss = s > 0 ? [{ at: q(-9.5, 17, 20), long: 15 }, { at: q(-14, 34, 32), long: 12 }, { at: q(8, 16.5, 27), long: 9 }, { at: q(1, 34, 38), long: 14 }, { at: q(-14.5, 17, 42), long: 9 }]
    : [{ at: q(-7, 23, 16), long: 16 }, { at: q(-13, 41, 26), long: 15 }, { at: q(-12.5, 13, 27), long: 9 }, { at: q(6, 44, 38), long: 11 }, { at: q(11, 7.5, 7), long: 8 }];
  const c = { boughs, moss };
  CROWNS.set(s, c);
  return c;
}
/** The line of his neck: its crest and its throat, from his withers and his breast to his skull. */
function neckOf(B: Bones): { crest: V3[]; throat: V3[] } {
  const bez = (a: V3, m: V3, b: V3): V3[] => [0, 0.25, 0.5, 0.75, 1].map((k) => add(add(mul(a, (1 - k) ** 2), mul(m, 2 * k * (1 - k))), mul(b, k * k)));
  const al = norm(sub(B.H.at, B.root)), nl = B.V([0, 1, 0]), nu = norm(cross(al, nl));
  return { crest: bez(B.W([8, 0, 67.5]), add(lerp3(B.root, B.H.at, 0.42), mul(nu, 11.5)), B.H.p([-4.5, 0, 5.0])), throat: bez(B.W([31.5, 0, 44]), add(lerp3(B.root, B.H.at, 0.5), mul(nu, -8.5)), B.H.p([-1.0, 0, -6.0])) };
}
/** Everything that hangs from him, always in this order. */
export function hangsOf(B: Bones): Hang[] {
  const out: Hang[] = [], side = B.V([0, 1, 0]), N = neckOf(B), down: V3 = [0, 0, -1];
  // (his mane: from his crest down both sides of his neck, and long under his throat)
  for (const s of [1, -1]) for (let i = 0; i < 6; i++) {
    const u = (i + 0.35 + (s > 0 ? 0 : 0.3)) / 6 * 4, k = Math.min(3, Math.floor(u)), c = lerp3(N.crest[k], N.crest[k + 1], u - k), t = lerp3(N.throat[k], N.throat[k + 1], u - k), w = mixn(9.6, 4.6, u / 4);
    const p = add(lerp3(c, t, 0.1), mul(side, s * w * 0.55));
    out.push({ kind: 'mane', at: p, dir: norm(add(down, mul(side, s * 0.55))), long: mixn(23, 13, u / 4) * (0.8 + 0.4 * hash(i, s + 2, 31)), w: mixn(3.0, 2.0, u / 4), n: 4, out: mul(side, s) });
  }
  for (let i = 0; i < 6; i++) {
    const u = 0.25 + i * 0.62, k = Math.min(3, Math.floor(u)), t = lerp3(N.throat[k], N.throat[k + 1], u - k), c = lerp3(N.crest[k], N.crest[k + 1], u - k);
    out.push({ kind: 'beard', at: add(lerp3(t, c, 0.1), mul(side, (i % 2 ? 1 : -1) * 2.6)), dir: down, long: mixn(17, 9, i / 5), w: mixn(3.2, 2.0, i / 5), n: 4, out: [0, 0, 0] });
  }
  for (const s of [1, -1] as const) for (const m of crownOf(s).moss) out.push({ kind: 'moss', at: B.H.q(m.at), dir: down, long: m.long, w: 2.3, n: 4, out: [0, 0, 0] });
  // (his hide, hanging in strips off his shoulder, his back's torn edge and his haunch)
  const rags: readonly (readonly [number, number, number, number, number])[] = [[9, 10.8, 47, 13, 3.4], [15, 11.2, 40, 9, 2.8], [-15, 11.0, 50, 14, 3.6], [-20, 11.4, 43, 10, 2.8], [3, 9.6, 61, 8, 2.8], [-33, 7.6, 47, 9, 2.4]];
  for (const s of [1, -1]) for (const [x, y, z, l, w] of rags) out.push({ kind: 'rag', at: B.W([x, s * y, z]), dir: norm(add(down, mul(side, s * 0.18))), long: l, w, n: 3, out: mul(side, s) });
  for (const [x, y, z, l] of [[7, 3, 37.6, 13], [0, -3, 37, 17], [-7, 2.4, 37.6, 14], [-12, -2, 39.5, 10], [3, 0.5, 37, 9]] as const) out.push({ kind: 'root', at: B.W([x, y, z]), dir: down, long: l, w: 1.5, n: 4, out: [0, 0, 0] });
  return out;
}
/** Where a hanging thing's joints are when nothing moves it. */
export const rest = (h: Hang): V3[] => Array.from({ length: h.n + 1 }, (_, i) => { const k = i / h.n, d = norm(lerp3(h.dir, [0, 0, -1], Math.min(1, k * 1.6))); return add(h.at, mul(d, h.long * k)); });

// --- HIM ----------------------------------------------------------------------------------------------------------------------------------
/** His ribs along his spine; the four in the middle stand open round the eye. */
const RIBS = [10.2, 6.0, 1.6, -2.8, -7.2, -11.6];
const EYE_AT: V3 = [-1.8, 0, 51.5], EYE_R = 8.8;
const CAGE = { y: 11.8, z: 14.2, c: 50.8 };
export interface Eye { at: V3; r: number }
/** (it lies toward whoever looks, in the window of his ribs on that side) */
export const eyeOf = (B: Bones, seen: number, view: PaintView): Eye => ({ at: add(B.W([EYE_AT[0], seen * 4.6, EYE_AT[2]]), mul(viewOf(view).eye, 9.5 * (1 - B.lid) ** 0.5)), r: EYE_R });

export function solidOf(B: Bones, chains: V3[][] | null, view: PaintView): { b: Solid7; m: Record<string, number>; eye: Eye } {
  const b = new Solid7(), { W, V, H } = B, side = V([0, 1, 0]), fw = V([1, 0, 0]), up = V([0, 0, 1]), seen = sideSeen(view);
  const grain = (k: number) => (u: number, v: number, t: number): number => (hash(Math.floor(v * 9 * k), Math.floor(u * 3 * k), 5) > 0.8 && t > 1 ? -1 : 0);
  const m = {
    hide: b.stuff({ ramp: HIDE, gain: 1.16, lift: -0.035, edge: true, seam: 1.0, whole: 5 }), under: b.stuff({ ramp: HIDE, gain: 1, lift: -0.14, whole: 5 }), bone: b.stuff({ ramp: BONE, gain: 1.12, lift: 0.06, edge: true, whole: 3 }),
    wood: b.stuff({ ramp: WOOD, gain: 1.2, lift: 0.05, edge: true, bold: 1.35 }), root: b.stuff({ ramp: ROOT, gain: 1.2, lift: -0.02, gloss: 0.93, shine: 1, bold: 1.1 }), moss: b.stuff({ ramp: MOSS, gain: 1.0, lift: -0.05, bold: 1.2 }),
    mane: b.stuff({ ramp: MANE, gain: 1.35, lift: 0.08, gloss: 0.9, shine: 1, bold: 1.15 }), hoof: b.stuff({ ramp: HOOF, gain: 1.1, gloss: 0.92, shine: 1 }), dark: b.stuff({ ramp: DARK, gain: 0.7, lift: -0.08 }),
    pit: b.stuff({ ramp: DARK, lift: -0.4, takes: 0 }), eye: b.stuff({ ramp: [...EYE, EYE[5]], takes: 0, glows: true, lift: -0.02, gain: 0.8 }), ember: b.stuff({ ramp: GOLD, takes: 0, glows: true, lift: 0.5 }),
  };
  void grain;
  b.fire = GOLD;
  const br = 1 + 0.045 * B.breath;
  // HIS TRUNK: breast and shoulders; haunches; between them only his back, and what is left of him
  const NR = 10;
  const trunk = (name: string, R: readonly (readonly [number, number, number, number])[], cap: readonly [boolean, boolean]): void => {
    b.loft(name, m.under, R.map(([x, z, h, w]) => Array.from({ length: NR }, (_, j) => { const a = ((j + 0.5) / NR) * Math.PI * 2, c = Math.cos(a), q = Math.sin(a); return W([x, q * w * (c > 0.5 ? 0.78 : c < -0.5 ? 0.86 : 1), z + c * h]); })), { cap });
  };
  trunk('breast', [[32, 49.5, 6.5, 4.4], [28, 49, 11.2, 7.8], [21, 50.4, 14.8, 9.8], [14, 52, 15.4, 10.4], [9.5, 52.5, 14.2, 10]], [true, true]);
  trunk('rump', [[-14, 53, 12.4, 9.8], [-20, 53.4, 13.4, 10.6], [-27, 54, 13, 10.4], [-34, 54.4, 10.2, 8.2], [-39, 55, 5.4, 4.6]], [true, true]);
  // HIS HIDE COMES OFF LIKE BARK: slabs over it, each lifting at its lower edge; some gone, and the root-dark under them seen
  const slab = (name: string, mt: number, c: V3, n: V3, d: V3, long: number, wide: number, lift: number, sd: number): void => {
    // (`d`: the way it hangs; its upper edge lies on him, its lower one stands off)
    const w = norm(cross(n, d)), k = (i: number): number => 0.75 + 0.5 * hash(sd, i, 77), o = add(c, mul(n, 0.7));
    const P = [at3(o, w, -wide * k(1), d, -long * 0.9), at3(o, w, wide * k(2), d, -long * k(3)), at3(o, w, wide * k(4) * 1.05, d, long * 0.5 * k(5), n, lift * 0.7), at3(o, w, wide * 0.25 * k(6), d, long * k(7), n, lift), at3(o, w, -wide * k(8), d, long * 0.6 * k(9), n, lift * 0.8)];
    const t = (hash(sd, 10, 77) - 0.5) * 0.1, q = mul(P.reduce((s, p) => add(s, p), [0, 0, 0] as V3), 0.2), mid = add(q, mul(n, 0.8));
    P.forEach((p, i) => b.tri(name, mt, mid, p, P[(i + 1) % 5], t));
  };
  const down: V3 = [0, 0, -1];
  const barks: readonly (readonly [number, number, number, number, number, number, number])[] = [
    // (x, y, z on him; how he bulges there: y, z; half its length, half its width)
    [24, 6.4, 60, 0.7, 0.7, 7.4, 3.6], [17.5, 7.2, 63, 0.66, 0.75, 7.2, 3.8], [11.5, 7.8, 61, 0.75, 0.66, 7.6, 3.2], [27, 8.0, 51, 0.95, 0.1, 8.6, 3.2], [21, 10.2, 52, 1, 0.1, 9.6, 3.6], [14, 10.8, 50.5, 1, 0.1, 9.4, 3.8], [24.5, 9.2, 42, 1, -0.2, 6.8, 3.0], [17, 10.4, 41, 1, -0.25, 6.0, 3.4],
    [-16, 8.2, 62, 0.75, 0.66, 7.2, 3.2], [-22.5, 8.2, 63.4, 0.7, 0.7, 7.4, 3.8], [-30, 7.6, 62, 0.72, 0.66, 7.2, 3.8], [-17, 10.9, 52, 1, 0.1, 9.2, 3.2], [-23.5, 11.6, 51.5, 1, 0.05, 10.0, 3.6], [-30.5, 10.2, 52, 0.96, 0, 9.4, 3.6], [-35.5, 7.0, 55, 0.8, 0.2, 7.0, 3.0],
  ];
  for (const s of [1, -1]) barks.forEach(([x, y, z, ny, nz, l, w], i) => {
    const sd = i * 2 + (s > 0 ? 1 : 0);
    if (sd === 14 || sd === 11 || sd === 23) return;
    const n = V(norm([0, s * ny, nz])), d = norm(sub(down, mul(n, dot(down, n))));
    slab(`bark${sd}`, m.hide, W([x, s * y, z]), n, norm(add(d, mul(fw, -0.25))), l, w, 1.3 + 1.5 * hash(sd, 3, 78), sd);
    if ((i === 0 || i === 9 || i === 8) && hash(sd, 4, 78) > 0.2) slab(`lichen${sd}`, m.moss, W([x + 1, s * (y - 0.6), z + 2.6]), n, d, 2.4, 2.8, 0.6, sd + 50);
  });
  // (what is left of the hide along his back, its edge torn; it stands clear of the eye)
  const NX = 8, NC = 7, bx = Array.from({ length: NX }, (_, i) => mixn(12, -16.5, i / (NX - 1)));
  const edgeAt = (x: number, s: number): number => { const w = Math.max(0, 1 - Math.abs((x + 1.8) / 12)); return 64 - 30 * w + 14 * (hash(Math.round(x * 3), s + 2, 79) - 0.5); };
  b.loft('back', m.dark, bx.map((x) => Array.from({ length: NC }, (_, j) => { const q = j / (NC - 1) * 2 - 1, a = q * edgeAt(x, Math.sign(q)) * D; return W([x, Math.sin(a) * 12.6 * br, 51.6 + Math.cos(a) * 14.9 * br + 1.2 * Math.max(0, 1 - Math.abs(q) * 4)]); })), { open: true, back: m.hide, dk: (i, j) => (hash(i, j, 80) - 0.5) * 0.12 });
  for (let i = 0; i < 7; i++) {
    // (his spine through it: broad bare knobs, each with its thorn)
    const x = 9 - i * 4.0, c = W([x, 0, 66.4]);
    b.block(`knob${i}`, m.bone, c, mul(fw, 1.5), mul(side, 1.5), mul(up, 1.1));
    b.loft(`thorn${i}`, m.bone, along([{ p: c, x: 1.3, y: 1.1 }, { p: W([x - 1.8, 0, 70 + 1.6 * hash(i, 1, 81)]), x: 0.4, y: 0.4 }], fw, 4), {});
  }
  // THE HOLLOW: a bowl of dark either side of his spine's own plane, the eye before it, its light on it
  for (const s of [1, -1]) {
    const R = (a: number, k: number): V3 => W([-1.8 + Math.cos(a) * 14.5 * k, s * (0.4 + 8.0 * k * k), 51 + Math.sin(a) * 13.6 * k]);
    b.loft(`bowl${s}`, m.dark, [0.02, 0.62, 0.86, 1].map((k) => Array.from({ length: 14 }, (_, j) => R((j / 14) * Math.PI * 2, k))));
  }
  // THE EYE, wet, gold, in its nest of roots
  const E = eyeOf(B, seen, view), C0 = W([EYE_AT[0], seen * 5.4, EYE_AT[2]]);
  b.ball('eye', m.eye, E.at, mul(fw, E.r), mul(side, E.r), mul(up, E.r), 9, 16);
  const open = 1 - B.lid, light = B.glow * (0.35 + 0.65 * open);
  if (light > 0.03) b.glows.push({ a: C0, b: C0, r: 9.4 + 1.6 * Math.min(2.4, light), k: Math.min(1.75, 0.55 + 0.7 * light) });
  const O = add(C0, mul(side, seen * 2.5));
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.3, e = (r: number, o: number): V3 => at3(add(O, mul(side, seen * o)), fw, Math.cos(a) * r, up, Math.sin(a) * r);
    b.loft(`nest${i}`, m.root, along([{ p: e(8.3, 1.2), x: 0.5, y: 0.5 }, { p: e(10, 0.2), x: 1.3, y: 1.1 }, { p: e(13.2, -1.5), x: 1.6, y: 1.4 }], side, 5), {});
  }
  // HIS RIBS, THE LIDS OF IT: bare staves from his spine to his breastbone; round the eye they are cut, above and below, and as it blinks they shut
  const [, eyL] = [0, 0];
  void eyL;
  for (const s of [1, -1]) RIBS.forEach((x0, i) => {
    const pt = (z: number): V3 => { const v = clamp((z - CAGE.c) / CAGE.z, -0.985, 0.985); return W([x0 - 2.2 * (1 - v), s * CAGE.y * br * Math.sqrt(1 - v * v) + s * 1.3, CAGE.c + v * CAGE.z * br]); };
    const dx = x0 - 1.1 - EYE_AT[0], half = i >= 1 && i <= 4 ? Math.sqrt(Math.max(0, 9.2 ** 2 - dx * dx * 0.95)) : 0, mid = 53.6, gap = half * open ** 0.7;
    const stave = (nm: string, z0: number, z1: number, cut0: boolean, cut1: boolean): void => {
      if (Math.abs(z1 - z0) < 1.2) return;
      const n = Math.max(3, Math.round(Math.abs(z1 - z0) / 4)), ps = Array.from({ length: n + 1 }, (_, k) => { const q = k / n; return { p: pt(mixn(z0, z1, q)), x: (cut0 && k === 0) || (cut1 && k === n) ? 0.5 : 1.95, y: (cut0 && k === 0) || (cut1 && k === n) ? 0.5 : 1.2 }; });
      b.loft(nm, m.bone, along(ps, fw, 4, 45), { cap: [true, true] });
    };
    if (half < 1) stave(`rib${s}_${i}`, 64, i >= 4 ? 42 : 38, false, i >= 4);
    else if (gap < 0.8) stave(`rib${s}_${i}`, 64, 38, false, false);
    else { stave(`rib${s}_${i}u`, 64.4, mid + gap, false, true); stave(`rib${s}_${i}d`, 37.6, mid - gap, false, true); }
  });
  b.loft('sternum', m.bone, along([{ p: W([15, 0, 38]), x: 2.2, y: 2.4 }, { p: W([4, 0, 36.6]), x: 1.8, y: 2.0 }, { p: W([-7, 0, 37.2]), x: 1.0, y: 1.2 }], up, 5), { cap: [true, true] });

  // THE ROOTS THAT DO THE WORK OF MUSCLES: from his haunch along his flank to his shoulder, from his withers to his elbow, from his hip to his hock. Slack they
  // hang in a belly; taut they are straight and stand out from him
  const cord = (name: string, ps: readonly V3[], r: number, sag: V3): void => {
    const q: { p: V3; x: number; y: number }[] = [], n = ps.length - 1, slack = 1 - B.taut;
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const u = (i + k / 3) / n; q.push({ p: add(lerp3(ps[i], ps[i + 1], k / 3), mul(sag, slack * Math.sin(Math.PI * u))), x: r * (0.75 + 0.55 * Math.sin(Math.PI * u) * (1 - 0.35 * B.taut)), y: r * (0.7 + 0.4 * Math.sin(Math.PI * u)) }); }
    q.push({ p: ps[n], x: r * 0.7, y: r * 0.7 });
    b.loft(name, m.root, along(q, side, 6), { cap: [true, true] });
  };
  for (const s of [1, -1]) {
    const y = (v: number): number => s * v;
    cord(`cordA${s}`, [W([-25, y(12.0), 49]), W([-14, y(11.8), 41.5]), W([-4, y(9.4), 38.4]), W([5, y(7.0), 37])], 1.5, mul(down, 2.6));
    cord(`cordE${s}`, [W([-16, y(9.0), 39.6]), W([-4, y(11.2), 41]), W([8, y(11.8), 40]), W([17, y(11.6), 44.5])], 1.3, mul(down, 2.2));
    cord(`cordB${s}`, [W([12, y(7.8), 65]), W([17, y(11.8), 56]), W([18, y(12.4), 46])], 1.9, mul(fw, -1.6));
    cord(`cordC${s}`, [W([-16, y(8.6), 63]), W([-21, y(12.4), 55]), W([-18, y(12.4), 45])], 1.9, mul(fw, 2.0));
    cord(`cordD${s}`, [W([11, y(9.4), 62]), W([6, y(12.4), 57.5]), W([9.5, y(12.4), 45])], 1.2, mul(fw, -1));
  }

  // HIS LEGS
  B.legs.forEach((L, i) => {
    const [top, mid, low, fet, foot] = L.j, hind = i >= 2, s = i % 2 ? 1 : -1, n = `leg${i}`, bare = i === 1 || i === 2;
    const d1 = norm(sub(mid, top)), r1 = norm(cross(side, d1), fw), d2 = norm(sub(low, mid)), r2 = norm(cross(side, d2), fw), d3 = norm(sub(fet, low)), r3 = norm(cross(side, d3), fw);
    const up1 = add(top, mul(d1, hind ? -5 : -6));
    b.loft(`${n}a`, m.hide, along(hind ? [{ p: up1, x: 8.6, y: 3.6 }, { p: lerp3(top, mid, 0.3), x: 8.4, y: 4.6, o: -0.6 }, { p: lerp3(top, mid, 0.72), x: 6.2, y: 4.2, o: -0.6 }, { p: add(mid, mul(d1, 1.2)), x: 3.9, y: 3.2 }]
      : [{ p: up1, x: 7.0, y: 3.4 }, { p: lerp3(top, mid, 0.3), x: 7.0, y: 4.8 }, { p: lerp3(top, mid, 0.75), x: 5.4, y: 4.3 }, { p: add(mid, mul(d1, 1.0)), x: 4.0, y: 3.5 }], r1, 7), { cap: [true, true] });
    // (the forearm, the gaskin: one of each pair gone to bone, a root wound down it; a hock's hard point)
    const q2 = hind ? [{ p: add(mid, mul(d2, -2.4)), x: 5.0, y: 3.3 }, { p: lerp3(mid, low, 0.35), x: 4.2, y: 2.9 }, { p: lerp3(mid, low, 0.74), x: 2.3, y: 1.9 }, { p: low, x: 2.1, y: 1.9 }] : [{ p: add(mid, mul(d2, -2.2)), x: 4.8, y: 3.8 }, { p: lerp3(mid, low, 0.3), x: 4.3, y: 3.5 }, { p: lerp3(mid, low, 0.76), x: 2.5, y: 2.3 }, { p: low, x: 2.2, y: 2.1 }];
    b.loft(`${n}b`, bare ? m.bone : m.hide, along(q2.map((q) => (bare ? { ...q, x: q.x * 0.62, y: q.y * 0.66 } : q)), r2, 6), { cap: [true, true] });
    if (bare) {
      const w: { p: V3; x: number; y: number }[] = [], l2 = cross(d2, r2);
      for (let k = 0; k <= 9; k++) { const u = k / 9, a = u * Math.PI * 3.4 + i, rr = mixn(hind ? 3.5 : 3.0, 2.3, u); w.push({ p: at3(lerp3(mid, low, 0.02 + 0.98 * u), r2, Math.cos(a) * rr, l2, Math.sin(a) * rr), x: mixn(1.5, 0.9, u), y: mixn(1.4, 0.9, u) }); }
      b.loft(`${n}w`, m.root, along(w, d2, 5), { cap: [true, true] });
    }
    if (hind) b.loft(`${n}h`, bare ? m.bone : m.hide, along([{ p: add(low, mul(d3, 2.4)), x: 1.3, y: 1.3, o: -1.6 }, { p: add(low, mul(d2, 0.2)), x: 1.6, y: 1.5, o: -2.2 }, { p: add(add(low, mul(d3, -3.4)), mul(r2, -2.8)), x: 0.9, y: 0.9 }], r2, 5), { cap: [true, true] });
    else b.ball(`${n}k`, m.bone, add(low, mul(r2, 0.5)), mul(r2, 2.5), mul(side, 2.35), mul(d2, 2.7), 4, 7);
    b.loft(`${n}c`, bare ? m.bone : m.hide, along([{ p: add(low, mul(d3, 0.6)), x: 2.1, y: 1.8 }, { p: lerp3(low, fet, 0.4), x: 1.6, y: 1.4 }, { p: lerp3(low, fet, 0.82), x: 1.6, y: 1.4 }, { p: fet, x: 2.2, y: 1.9 }], r3, 6), { cap: [true, true] });
    const F = L.f, U = L.u, l = norm(cross(U, F)), hoofTop = at3(foot, F, 0.4, U, 4.0), d4 = norm(sub(hoofTop, fet)), r4 = norm(cross(side, d4), fw);
    b.loft(`${n}p`, m.hide, along([{ p: fet, x: 2.1, y: 1.9 }, { p: hoofTop, x: 1.9, y: 2.0 }], r4, 6), { cap: [true, true] });
    // (the hoof, cloven)
    for (const k of [1, -1]) {
      const c = (f: number, y: number, z: number): V3 => at3(foot, F, f, l, k * y, U, z);
      b.loft(`${n}t${k}`, m.hoof, [[c(-2.6, 0.25, 0.1), c(3.9, 0.3, 0.1), c(3.0, 2.0, 0.1), c(-2.4, 2.9, 0.1)], [c(-1.9, 0.25, 4.3), c(1.3, 0.3, 4.6), c(1.0, 1.6, 4.4), c(-1.7, 2.0, 4.2)]], { cap: [true, true] });
    }
    // (wet hair at the fetlock)
    for (let q = 0; q < 2; q++) { const o = add(fet, mul(side, (q - 0.5) * 2.2)); b.tri(`${n}f${q}`, m.mane, add(o, mul(r3, 0.6)), add(o, add(mul(r3, -1.6), mul(d3, -1.8))), add(o, add(mul(r3, -3.4), mul(d3, 3.0))), 0); }
    // (a slab of bark on the thigh, on the upper arm)
    const k0 = hind ? 0.36 : 0.3, nn = norm(add(mul(side, s), mul(r1, 0.1)));
    slab(`${n}s`, m.hide, add(lerp3(top, mid, k0), mul(side, s * (hind ? 4.8 : 4.0))), nn, d1, hind ? 7 : 5.4, hind ? 5.2 : 3.9, 1.5, 60 + i);
  });

  // HIS NECK, like a horse's: deep at the breast, its crest a ridge
  const N = neckOf(B), wN = [10.8, 9.4, 7.5, 5.9, 5.0];
  b.loft('neck', m.hide, N.crest.map((c, i) => { const t = N.throat[i], o = lerp3(c, t, 0.5), h = sub(c, o); return Array.from({ length: 9 }, (_, j) => { const a = (j / 9) * Math.PI * 2, k = Math.cos(a); return add(o, add(mul(h, k), mul(side, Math.sin(a) * wN[i] * (k > 0.4 ? 0.8 : 1)))); }); }), { cap: [true, true] });
  // HIS HEAD: a stag's long skull, the bare bone of it the palest thing on him, the sockets black and whole
  const hp = H.p;
  const ringH = (f: number, z: number, h: number, w: number, flat = 1): V3[] => Array.from({ length: 8 }, (_, j) => { const a = ((j + 0.5) / 8) * Math.PI * 2, c = Math.cos(a), q = Math.sin(a); return hp([f, q * w * (c > 0.5 ? flat : 1), z + c * h]); });
  b.loft('poll', m.hide, [ringH(-6, 0.4, 4.2, 3.8), ringH(-3, 0.6, 6.4, 5.3), ringH(1.4, 1.2, 6.4, 5.6)], { cap: [true, true] });
  b.loft('skull', m.bone, [ringH(-0.4, 2.0, 5.6, 5.0), ringH(3, 2.4, 5.9, 6.1, 0.8), ringH(7.5, 1.8, 5.0, 5.5, 0.8), ringH(10.5, 1.0, 3.9, 3.7, 0.8), ringH(16, 0.2, 3.2, 2.9), ringH(21, -0.5, 2.8, 2.6), ringH(24, -1.1, 1.7, 1.8)], { cap: [true, true] });
  for (const s of [1, -1]) {
    // (the socket: a hole of its own shape, deep, a hard brow over it)
    const n = norm(add(mul(H.l, s), add(mul(H.u, 0.42), mul(H.f, 0.34)))), c = hp([5.8, s * 5.15, 3.6]), x = norm(sub(H.f, mul(n, dot(H.f, n)))), y = cross(n, x);
    const pit = [[-2.6, 0.4], [-0.8, 2.2], [1.6, 1.9], [2.9, 0], [1.4, -2.0], [-1.6, -1.9]].map(([a, q]) => at3(add(c, mul(n, 0.75)), x, a, y, q));
    pit.forEach((p, i) => b.tri(`socket${s}`, m.pit, add(c, mul(n, 0.75)), p, pit[(i + 1) % 6]));
    b.loft(`brow${s}`, m.bone, along([{ p: hp([1.8, s * 5.6, 6.2]), x: 0.8, y: 0.8 }, { p: hp([5.6, s * 5.9, 7.0]), x: 1.2, y: 1.2 }, { p: hp([9.6, s * 4.4, 5.4]), x: 0.6, y: 0.6 }], H.u, 5), { cap: [true, true] });
    if (B.eyes > 0.05) b.block(`ember${s}`, m.ember, add(c, mul(n, 1.0)), mul(x, 1.9), mul(y, 1.7 * B.eyes), mul(n, 0.3), 0.1);
    b.tri(`nostril${s}`, m.pit, hp([23.6, s * 0.5, 0.9]), hp([18.6, s * 1.5, 3.1]), hp([22.0, s * 2.5, 0.4]));
    // (ears, long and torn, laid back)
    const e0 = hp([-3.4, s * 4.6, 4.4]), back = norm(add(add(mul(H.f, -0.8), mul(H.l, s * 1.15)), mul(H.u, 0.5 - B.ears / 60))), tip = add(e0, mul(back, 12)), w = norm(cross(back, H.u));
    b.loft(`ear${s}`, m.hide, [[add(e0, mul(w, 1.0)), add(e0, mul(H.u, 1.0)), add(e0, mul(w, -1.0))], [add(lerp3(e0, tip, 0.45), mul(w, 2.8)), add(lerp3(e0, tip, 0.4), mul(H.u, -0.4)), add(lerp3(e0, tip, 0.4), mul(w, -2.6))], [tip, tip, add(tip, mul(w, -0.4))]], { open: true, back: m.under });
  }
  // (his jaw, hinged under the skull; teeth along it; the dark of his mouth)
  const J = (v: V3): V3 => hp(add([2.5, 0, -2.6], turn(v, 0, 36 * B.jaw, 0)));
  const jr = (f: number, z: number, h: number, w: number): V3[] => Array.from({ length: 6 }, (_, j) => { const a = ((j + 0.5) / 6) * Math.PI * 2; return J([f, Math.sin(a) * w, z + Math.cos(a) * h]); });
  b.loft('jaw', m.bone, [jr(-1.5, -1.2, 3.0, 4.2), jr(4, -1.6, 2.2, 3.6), jr(11, -0.9, 1.2, 2.2), jr(18.5, -0.3, 1.0, 1.7), jr(20, 0, 0.5, 0.9)], { cap: [true, true], dk: () => -0.05 });
  if (B.jaw > 0.1) {
    b.loft('mouth', m.pit, [[hp([4, 3.4, -1.6]), hp([4, -3.4, -1.6]), J([2.5, -3.0, 0]), J([2.5, 3.0, 0])], [hp([19, 1.6, -2.2]), hp([19, -1.6, -2.2]), J([15, -1.3, 0.5]), J([15, 1.3, 0.5])]], {});
    for (const s of [1, -1]) for (let i = 0; i < 4; i++) { const f = 7 + i * 3.4; b.tri(`tooth${s}${i}`, m.bone, hp([f, s * 2.7, -1.5]), hp([f + 2, s * 2.5, -1.6]), hp([f + 1, s * 2.4, -3.8]), 0.1); }
  }
  // HIS ANTLERS: a dead tree's crown
  for (const s of [1, -1] as const) crownOf(s).boughs.forEach((g, i) => {
    const ps = g.p.map((p, k) => ({ p: H.q(p), x: g.r[k], y: g.r[k] * 0.92 }));
    b.loft(`bough${s}_${i}`, m.wood, along(ps, H.f, i ? 5 : 6, 20), { cap: [true, true], dk: (k) => (hash(i, k, s + 90) - 0.5) * 0.09 });
    if (s < 0 && i === 2) { const e = ps[3], d = norm(sub(e.p, ps[2].p)); for (let q = 0; q < 3; q++) b.tri(`broke${q}`, m.bone, add(e.p, mul(H.l, -2.2 + q * 1.4)), add(e.p, mul(H.l, -0.4 + q * 1.2)), at3(e.p, d, 4.5 - q * 1.2, H.l, -1.4 + q * 1.4), 0.1); }
  });

  // HIS TAIL
  const t0 = W([-38, 0, 58]), td = V(turn(norm([-0.55, 0, -1]), B.tail[1], -B.tail[0], 0));
  b.loft('tail', m.hide, along([{ p: t0, x: 2.6, y: 2.4 }, { p: add(t0, mul(td, 6)), x: 2.4, y: 2.0 }, { p: add(t0, mul(td, 13)), x: 0.4, y: 0.4 }], fw, 5), { cap: [true, true] });

  // WHAT HANGS FROM HIM
  hangsOf(B).forEach((h, i) => {
    const c = chains?.[i] ?? rest(h), mt = h.kind === 'moss' ? m.moss : h.kind === 'rag' ? m.hide : h.kind === 'root' ? m.root : m.mane;
    const flat = h.kind === 'root' ? 1 : h.kind === 'rag' ? 0.28 : 0.5, ref = len(h.out) > 0.1 ? norm(cross(h.out, [0, 0, 1]), fw) : fw;
    b.loft(`hang${i}`, mt, along(c.map((p, k) => { const u = k / h.n, w = h.w * (h.kind === 'root' ? 1 - 0.6 * u : k === h.n ? 0.16 : 0.62 + 0.6 * Math.sin(Math.PI * Math.min(1, u + 0.18)) - 0.25 * u); return { p, x: w, y: w * flat }; }), ref, 4, 45), { cap: [true, true], dk: () => (hash(i, 7, 91) - 0.5) * 0.1 });
  });
  return { b, m, eye: E };
}

export interface SaDrawn { px: Px; ax: number; ay: number; eye: { x: number; y: number; r: number; seen: number }; st: Stage; z: Float32Array; stuff: Int32Array; m: Record<string, number> }
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** (its light on the ground: these three, and his breath's, are no part of his body: a blow's flash leaves them as they are) */
export const LIT_FLOOR: readonly (readonly [number, number, number, number])[] = [[200, 120, 40, 90], [240, 176, 70, 120], [255, 220, 128, 150]];
/** HIM, one moment, from one side. `slit`: where his eye looks on the picture (right, down: -1 to 1), painted on it; none: left to the game. */
export function paintStag(B: Bones, chains: V3[][] | null, view: PaintView, o: { rim?: boolean; slit?: readonly [number, number] | null; canvas?: { w: number; h: number; ax: number; ay: number }; swallow?: boolean; floor?: boolean; more?: (b: Solid7, m: Record<string, number>) => void } = {}): SaDrawn {
  const C = o.canvas ?? SA_CANVAS, S = solidOf(B, chains, view);
  o.more?.(S.b, S.m);
  if (o.swallow) {
    // (the floor has what is under it)
    const keep = S.b.tris.filter((t) => t.p.some((p) => p[2] > 0));
    S.b.tris.length = 0;
    S.b.tris.push(...keep);
  }
  const st = stage(view, C.ax, C.ay, C), d = paint7(S.b, st, [], C.w, C.h, null), px = d.px, N = C.w * C.h;
  if (o.swallow) {
    const bk = st.back;
    for (let y = 0; y < C.h; y++) for (let x = 0; x < C.w; x++) { const k = y * C.w + x; if (d.stuff[k] < 0) continue; if (bk[2][0] * (x + 0.5 - C.ax) + bk[2][1] * (y + 0.5 - C.ay) + bk[2][2] * d.z[k] < 0) { px.d[k * 4 + 3] = 0; d.stuff[k] = -1; } }
    for (let k = 0; k < N; k++) if (d.stuff[k] < 0 && px.d[k * 4 + 3] && ![k - 1, k - C.w].some((j) => d.stuff[j] >= 0)) px.d[k * 4 + 3] = 0;
  }
  const [ex, ey] = st.at(S.eye.at);
  if (o.slit) {
    const cx = ex + o.slit[0] * 3.2, cy = ey + o.slit[1] * 2.8;
    for (let y = 0; y < C.h; y++) for (let x = 0; x < C.w; x++) {
      const k = y * C.w + x;
      if (d.stuff[k] !== S.m.eye) continue;
      const c = slitAt(x + 0.5 - cx, y + 0.5 - cy);
      if (c) { px.d[k * 4] = c[0]; px.d[k * 4 + 1] = c[1]; px.d[k * 4 + 2] = c[2]; }
    }
  }
  if (o.rim ?? true) edge(px, ENEMY_RIM);
  if (o.floor ?? true) {
    // ITS LIGHT ON THE GROUND under his belly, in the game's dots
    const g = S.eye.at, k = clamp(B.glow, 0, 2.2) * (0.3 + 0.7 * (1 - B.lid)) * clamp(1.25 - (g[2] - 51) / 90, 0.35, 1);
    const [fx, fy] = st.at([g[0], g[1], 0]), f1 = B.V([1, 0, 0]), [f2x, f2y] = st.at([g[0] + f1[0] * 20, g[1] + f1[1] * 20, 0]), fl = Math.hypot((f2x - fx) / 31, (f2y - fy) / 15.5) || 1, fwS = [(f2x - fx) / 31 / fl, (f2y - fy) / 15.5 / fl];
    if (k > 0.1) for (let y = Math.floor(fy - 24); y < fy + 24; y++) for (let x = Math.floor(fx - 46); x < fx + 46; x++) {
      const i = (y * C.w + x) * 4;
      if (x < 1 || y < 1 || x >= C.w - 1 || y >= C.h - 1 || px.d[i + 3]) continue;
      const r = Math.hypot((x - fx) / 31, (y - fy) / 15.5), [gx, gy] = [(x - fx) / 31, (y - fy) / 15.5], al = gx * fwS[0] + gy * fwS[1], bar = Math.abs(((al * 3.1 + 40.25) % 1) - 0.5) < 0.17 ? 0.5 : 0, v = (1 - r) * (0.4 + 0.34 * k) - bar + (hash(x >> 2, y >> 1, 92) - 0.5) * 0.16, t = v * 3 + BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.95, q = Math.min(2, Math.floor(t));
      if (r < 1 && q >= 0) { const c = LIT_FLOOR[q]; px.d[i] = c[0]; px.d[i + 1] = c[1]; px.d[i + 2] = c[2]; px.d[i + 3] = c[3]; }
    }
  }
  return { px, ax: C.ax, ay: C.ay, eye: { x: ex, y: ey, r: S.eye.r, seen: sideSeen(view) }, st, z: d.z, stuff: d.stuff, m: S.m };
}
/** The slit of his eye, by how far from its middle a dot is: null, none of it (stag_anew.gd has the same). */
export function slitAt(dx: number, dy: number): RGB | null {
  const r = Math.hypot(dx, dy);
  if (Math.abs(dy) < 6.2 && Math.abs(dx) < 1.75 * (1 - (dy / 6.6) ** 2)) return SLIT;
  if (r < 3.4) return EYE[4];
  if (r > 5.6 && r < 6.9) return EYE[1];
  return null;
}
export { PIVOT, rgba, ring };
