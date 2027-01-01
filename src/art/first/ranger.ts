// THE RANGER DRAWN LARGE (26 December 2026; “they just need to be the most exciting thing in the game”): the same scout, 72 dots from sole to crown (58
// before), on bones of his own (art/first/ranger_bones.ts), built piece by piece and painted by art/first/ranger_paint.ts. Behind the game's switch
// `heroesfirst`, off. NOTHING OF HIS OLD PICTURE IS IN IT; what is kept is what the owner picked: the brown moustache, the hat with its long curled cyan
// feather, green cloth, the cloak, the quiver over his right shoulder, the bow in his left hand, an arrow on the string.
//   HIS SHAPE: one long leaning line from his back foot to the brim of his hat; before it the longbow, as tall as he is; behind it the cloak, off his right
//   shoulder, streaming.
//   HIS COLOURS: deep green leads, teal is second (the hat, the cloak's lining); brown leather, pale wood; CYAN ONLY the feather and the string.
//   HIS CLOTH IS CLOTH (`Dress`): the cloak and the six leaves of his skirt hang, lag and blow; a move is stepped through once and every
//   side takes its cloth from there.
// Lengths are the skeleton's: x the way he faces, y to his left, z up; an upright length of 1 is one dot.
import { Form, add, at3, bump, clamp, cross, dot, len, lerp3, mul, norm, paint, ring, sq, step, sub, tones } from './ranger_paint';
import type { Cam, Look, Painted, Stuff, V3 } from './ranger_paint';
import { RF_BODY, RF_BOW, RF_CANVAS, bowAt, bowOf, rfCam } from './ranger_bones';
import type { Bowed, Posed, RfSide, Skeleton } from './ranger_bones';
import { FRIEND_RIM } from '../hero3_knight';
import { about } from '../skeleton';

const B = RF_BODY, D = Math.PI / 180;

// --- WHAT HE IS MADE OF: five tones each, a good step apart, darkest first -------------------------------------------------------------------------
const GREEN = tones('#0c1634', '#123a4c', '#1a6a50', '#34a45e', '#96de90');
const DEEP = tones('#0a1230', '#0f364a', '#145650', '#1f7e58', '#62bc78');
const TEAL = tones('#0b1638', '#0e3a58', '#14697e', '#24a0a4', '#84dccc');
const HOSE = tones('#0a0f2c', '#1a2a52', '#22405f', '#2f5670', '#648e98');
const LEATHER = tones('#1a1030', '#402238', '#703e36', '#a86a40', '#e6b270');
const PALE = tones('#3a2238', '#7c4c40', '#b8804c', '#e6be7c', '#fff0c6');
const BARK = tones('#1a1030', '#38203a', '#5e3836', '#8c5840', '#c08a58');
const LINEN = tones('#4a4468', '#8a84a0', '#c4bcbc', '#ece4d0', '#fffaec');
const SKIN = tones('#5c3462', '#9a5a68', '#cc8c78', '#eeb690', '#fcdab2');
/** His moustache: a warm middling brown, light above and darker below. */
const TASH = tones('#4c2826', '#7c462c', '#a8683c', '#ba7c4a');
const BROWN = tones('#1c1026', '#34182a', '#562c2a', '#844a30', '#ba7a46');
const STEEL = tones('#1c1a48', '#46568a', '#8aa4c0', '#d4e4ea', '#fffdf4');
const CYAN = tones('#0c5a7c', '#14a0bc', '#22d0e0', '#78f0f0', '#d8fffa', '#ffffff');

const wool = (d: Look): number => {
  const lit = 1.3 + 2.25 * d.nl, dark = 0.85 + 0.5 * clamp(d.ny) + 0.4 * clamp(-d.nx) + 0.2 * d.nz;
  return dark + (lit - dark) * step(0.3, 0.7, d.sun) - 0.8 * d.occ;
};
const hide = (d: Look): number => {
  const lit = 1.1 + 2.7 * d.nl, dark = 0.8 + 0.6 * clamp(d.ny) + 0.3 * d.nz;
  return dark + (lit - dark) * step(0.3, 0.7, d.sun) - 0.7 * d.occ;
};
const flesh = (d: Look): number => {
  const lit = 1.8 + 2.0 * d.nl, dark = 1.75 + 0.5 * clamp(d.ny) + 0.35 * clamp(-d.nx);
  return dark + (lit - dark) * step(0.3, 0.7, d.sun) - 0.5 * d.occ;
};
const metal = (d: Look): number => (d.sun > 0.4 ? 1.1 + 2.9 * d.nl : 0.9 + 0.8 * clamp(d.ny));
// (THE LINE is the only near-black on him: no stuff of his goes down to its darkest tone, which beside the line would read as a second one)
const green: Stuff = { tones: GREEN, shade: wool, rim: 0.5, under: 0.8, whole: 4, takes: 0.4, least: 1 };
/** (his jerkin: never so dark that from behind it is a hole beside the cloak) */
const vest: Stuff = { tones: GREEN, shade: (d) => wool(d) + 0.3, rim: 0.5, under: 0.8, whole: 4, takes: 0.4, least: 1 };
const sleeve: Stuff = { tones: GREEN, shade: (d) => wool(d) + 0.3, rim: 0.5, under: 0.8, whole: 4, takes: 0.5, least: 1 };
const cloakOut: Stuff = { tones: DEEP, shade: (d) => wool(d) + 0.3, rim: 0.6, under: 0.8, whole: 6, takes: 0.4, least: 1 };
const lining: Stuff = { tones: TEAL, shade: (d) => wool(d) + 0.3, rim: 0.3, under: 0.8, whole: 6, takes: 0.4, least: 1 };
const felt: Stuff = { tones: TEAL, shade: (d) => wool(d) + 0.2, rim: 0.6, under: 0.8, whole: 4, takes: 0.6, least: 1 };
const hose: Stuff = { tones: HOSE, shade: (d) => wool(d) + 0.1, rim: 0.4, under: 0.8, whole: 4, takes: 0.3, least: 1 };
const leather: Stuff = { tones: LEATHER, shade: hide, rim: 0.6, under: 0.8, whole: 4, takes: 0.4, least: 1 };
const strap: Stuff = { tones: BARK, shade: hide, rim: 0.4, under: 0.5, whole: 3, takes: 0.3, bold: 1.2, least: 1 };
const linen: Stuff = { tones: LINEN, shade: (d) => wool(d) + 0.5, rim: 0.4, under: 0.7, whole: 3, least: 1 };
const skin: Stuff = { tones: SKIN, shade: flesh, rim: 0.3, under: 0.7, whole: 3, takes: 0.3 };
/** (HIS FACE: no shadow of the brim falls on it, or it is one brown mask: a pale plane before, a darker one at the cheek, the jaw darker still) */
const visage: Stuff = { tones: SKIN, shade: (d) => 2.62 + 2.35 * d.nl + 0.45 * clamp(d.ny + 0.1), rim: 0, under: 0.15, whole: 3, takes: 0, least: 2 };
const hair: Stuff = { tones: BROWN, shade: (d) => wool(d) - 0.1, rim: 0.4, under: 0.5, whole: 3, takes: 0.4, least: 1 };
const tash: Stuff = { tones: TASH, shade: (d) => (d.ny > 0.12 ? 2.1 : 1.1), rim: 0, under: 0, whole: 2, takes: 0, bold: 1.5, least: 1 };
const belly: Stuff = { tones: PALE, shade: (d) => 1.7 + 2.0 * d.nl, rim: 0.5, under: 0.4, whole: 3, takes: 0.2, bold: 1.5, least: 1 };
const backed: Stuff = { tones: BARK, shade: (d) => 1.0 + 2.0 * d.nl, rim: 0.3, under: 0.3, whole: 3, takes: 0.2, bold: 1.3, least: 1 };
const shaft: Stuff = { tones: PALE, shade: (d) => 2.0 + 1.6 * d.nl, rim: 0, under: 0.2, whole: 2, takes: 0, bold: 2.2 };
const bag: Stuff = { tones: tones('#130c2a', '#352140', '#4c3044', '#724a4c', '#a87a62'), shade: (d) => hide(d) - 0.1, rim: 0.4, under: 0.8, whole: 4, takes: 0.3, least: 1 };
const dark: Stuff = { tones: tones('#24163a', '#24163a', '#2e1c40'), shade: () => 0.4, whole: 2, takes: 0 };
const steel: Stuff = { tones: STEEL, shade: metal, rim: 0.6, under: 0.5, whole: 2, takes: 0.4, bold: 1.6, least: 1 };
const vane: Stuff = { tones: tones('#3a4a74', '#7a90a4', '#bcd0c8', '#eef2dc', '#fffef2'), shade: (d) => 1.7 + 2.0 * d.nl, rim: 0.3, under: 0.4, whole: 3, takes: 0.2, least: 1 };
const burning: Stuff = { tones: CYAN, shade: (d) => 5 * d.u, glows: true, bold: 1.5, lined: true };
const thread: Stuff = { tones: CYAN, shade: (d) => 5 * d.u, glows: true, bold: 3 };

// --- HIS CLOTH ----------------------------------------------------------------------------------------------------------------------------------
/** THE CLOAK: hung from the front of his left shoulder, over it and round behind his neck to the right shoulder blade; its hem cut in long points. */
const CLOAK = { cols: 13, rows: 13, long: 45 } as const;
const FOLD = { deep: 2.4 } as const;
/** Two great folds and a small one, no two of a breadth, drifting as they run down (even folds read as stripes). */
const fold = (v: number, k: number): number => { const w = v + 0.1 * Math.sin(v * 7.2 + 0.6) + 0.05 * k; return 0.8 * Math.sin(w * 10.6 + 0.5) + 0.42 * Math.sin(w * 17 + 2.1 + 1.4 * k); };
const HEM: readonly number[] = [9, 5, 0, 4, 10, 4, 0, 3, 8, 3, 0, 5, 9];
/** THE LEAVES of his jerkin's skirt: from which to which angle round his hips (0 before him, 90 at his left), how long. */
interface Leaf { a: number; b: number; long: number }
const LEAVES: readonly Leaf[] = [{ a: 4, b: 58, long: 17 }, { a: -50, b: 2, long: 15 }, { a: 58, b: 116, long: 16 }, { a: -112, b: -52, long: 18 }, { a: 116, b: 178, long: 19 }, { a: 180, b: 246, long: 17 }];
const LEAF_COLS = 5, LEAF_ROWS = 8;
interface Belt { c: V3; f: V3; l: V3; u: V3; a: number; b: number }
export function beltOf(s: Skeleton): Belt { const [f, l, u] = s.hips; return { c: add(s.pelvis, mul(u, B.waist * 0.7)), f, l, u, a: B.waistDeep + 1.7, b: B.waistHalf + 1.8 }; }
const onBelt = (w: Belt, deg: number, more = 0, up = 0): V3 => at3(at3(w.c, w.f, Math.cos(deg * D) * (w.a + more), w.l, Math.sin(deg * D) * (w.b + more)), w.u, up);
/** Where his quiver is: its foot, its mouth, the way it opens. */
export function quiverOf(s: Skeleton): { foot: V3; mouth: V3; way: V3; back: V3 } {
  // (low on his right shoulder blade, its arrows leaning out and away from his head: higher, they stand out of his hat, and from behind before his face)
  const [cf, cl, cu] = s.upper, mouth = at3(s.shoulderR, cf, -8.6, cl, 0.2, cu, -4.6), way = norm(at3([0, 0, 0], cu, 0.78, cl, -0.42, cf, -0.56));
  return { foot: at3(mouth, way, -18.5), mouth, way, back: mul(cf, -1) };
}
/** Where the cloak hangs from: over his left shoulder, round behind his neck, to the right shoulder blade. */
function cloakEdge(s: Skeleton): V3[] {
  const [cf, cl, cu] = s.upper;
  const K: readonly V3[] = [at3(s.shoulderL, cf, 1.8, cl, -3.4, cu, 3.2), at3(s.shoulderL, cf, -1.6, cl, -0.6, cu, 3.8), at3(s.shoulderL, cf, -4.6, cl, -1.8, cu, 1.6), at3(s.neck, cf, -6.6, cl, 2.6, cu, 0.2), at3(s.neck, cf, -6.8, cl, -3.4, cu, -1.4)];
  return Array.from({ length: CLOAK.cols }, (_, j) => { const t = (j / (CLOAK.cols - 1)) * (K.length - 1), i = Math.min(K.length - 2, Math.floor(t)); return lerp3(K[i], K[i + 1], t - i); });
}
/** A LENGTH THAT FOLLOWS: the way it points swings after the way it should point, `w` how quickly, `z` how soon it is quiet (below 1 it goes past and comes
 * back). It turns, it never stretches; so whatever he does, nothing of his can fly to pieces. */
class Swing {
  d: V3; private v: V3 = [0, 0, 0];
  constructor(d: V3) { this.d = norm(d); }
  to(want: V3, w: number, z: number, dt: number): V3 {
    const a = sub(mul(sub(want, this.d), w * w), mul(this.v, 2 * z * w));
    this.v = add(this.v, mul(a, dt)); this.d = norm(add(this.d, mul(this.v, dt)), this.d);
    return this.d;
  }
  /** Carried round with what it hangs from, by `a` about the upright. */
  round(a: number): void { const c = Math.cos(a), k = Math.sin(a), t = (v: V3): V3 => [v[0] * c - v[1] * k, v[0] * k + v[1] * c, v[2]]; this.d = t(this.d); this.v = t(this.v); }
  /** Never more than `most` the way `n`: what would go further is laid along it, and comes to rest there. */
  not(n: V3, most: number): void {
    const k = dot(this.d, n); if (k <= most) return;
    const flat = norm(sub(this.d, mul(n, k)), [0, 0, -1]), c = Math.sqrt(Math.max(0, 1 - most * most)), on = dot(this.v, n);
    this.d = norm(add(mul(flat, c), mul(n, most)), this.d); if (on > 0) this.v = sub(this.v, mul(n, on));
  }
}
/** THE TWO WAYS HIS CLOAK NEVER GOES: ahead, where he looks, and out before his chest (level ways, each with how upright he is that way, 0 to 1; his chest's rises with him as he goes over backward, so that the
 * cloak of one who lies is under him and not over his head). It hangs off his back and left shoulder, and whatever the air and his own haste do, it flies, opens and sinks BEHIND him. */
function never(s: Skeleton): { n: V3; w: number }[] {
  const f = s.face[0], c = s.upper[0], level = (v: V3): number => Math.hypot(v[0], v[1]), up = Math.max(0, c[2]);
  return [{ n: norm([f[0], f[1], 0], [1, 0, 0]), w: clamp((level(f) - 0.35) / 0.4) * clamp(1.4 - 2 * up) }, { n: norm([c[0], c[1], up], [1, 0, 0]), w: clamp((Math.hypot(level(c), up) - 0.35) / 0.4) }];
}
/** The air as his cloak has it: none of it drives the cloth forward through him; a little always draws it back. */
function behind(air: V3, ways: readonly { n: V3; w: number }[]): V3 { let a = air; for (const { n, w } of ways) { const k = dot(a, n) + 14; if (k > 0) a = sub(a, mul(n, k * w)); } return a; }
interface Rod { a: V3; b: V3; ra: number; rb: number }
/** Out of his legs and his back: the length that would go in is turned aside, and what hangs from it goes with it. */
function aside(at: V3[][], rods: readonly Rod[], floor: number): void {
  const R = at.length, C = at[0].length;
  for (let i = 1; i < R; i++) for (let j = 0; j < C; j++) for (const o of rods) {
    const p = at[i][j], ab = sub(o.b, o.a), u = clamp(dot(sub(p, o.a), ab) / (dot(ab, ab) || 1)), c = lerp3(o.a, o.b, u), rad = o.ra + (o.rb - o.ra) * u, e = sub(p, c), m = len(e);
    if (m < rad) { const push = mul(e, (rad - m) / (m || 1)); for (let q = i; q < R; q++) at[q][j] = add(at[q][j], mul(push, Math.max(0, 1 - (q - i) * 0.12))); }
  }
  for (const r of at) for (let j = 0; j < C; j++) if (r[j][2] < floor) r[j] = [r[j][0], r[j][1], floor];
}
/**
 * HIS CLOAK, IN ONE GREAT SWEEP: every column a line of lengths hung from its edge, each drawn the way its weight and the air that meets it would have it
 * (plumb in still air, swept out behind him the more the air moves), a slow wave running down it; spread across the wind and arched,
 * so that it shows a broad side to whoever looks: green without, teal within. The lower a length, the later it follows: it lags, whips and settles.
 */
export class Cloak {
  readonly p: V3[][];
  private readonly s: Swing[][];
  private was: V3[]; private air: V3[]; private way: number;
  constructor(s: Skeleton, wind: V3, t = 0) {
    this.was = cloakEdge(s); this.air = this.was.map(() => wind); this.way = Math.atan2(s.upper[0][1], s.upper[0][0]);
    this.s = Array.from({ length: CLOAK.rows - 1 }, (_, i) => this.was.map((__, j) => new Swing(this.want(i + 1, j, wind, t))));
    this.p = this.lay(this.was);
  }
  private lay(edge: readonly V3[]): V3[][] { const ds = CLOAK.long / (CLOAK.rows - 1), out: V3[][] = [[...edge]]; this.s.forEach((r, i) => out.push(r.map((q, j) => add(out[i][j], mul(q.d, ds))))); return out; }
  private want(i: number, j: number, air: V3, t: number): V3 {
    const k = i / (CLOAK.rows - 1), v = 0.5 - j / (CLOAK.cols - 1), flat = Math.hypot(air[0], air[1]), away = flat > 1 ? norm([air[0], air[1], 0]) : [-1, 0, 0] as V3, lift = clamp(flat / 120);
    // (it stands in an arch, both its edges lower than its middle, his left one the lower: so it has a broad side for whoever looks)
    const side = norm(add(cross(mul(away, -1), [0, 0, -1]), [0, 0, -0.18])), near = 0.44 + 0.78 * k, base = add(mul(air, near / 46), [0, 0, -1]), M = len(base);
    const w = (0.1 + 0.15 * lift) * k ** 0.9, ph = t - k * 4.6 + v * 2.2, up = norm(cross(side, base), [0, 0, 1]);
    return norm(add(add(base, mul(side, M * v * (0.4 + 0.45 * lift))), add([0, 0, -M * 4 * v * v * 0.62 * lift], mul(up, M * Math.sin(ph) * w))));
  }
  step(s: Skeleton, wind: V3, t: number, dt: number): void {
    const edge = cloakEdge(s), rods: Rod[] = [
      { a: s.hipL, b: s.kneeL, ra: B.legR[0] + 2, rb: B.legR[1] + 2 }, { a: s.hipR, b: s.kneeR, ra: B.legR[0] + 2, rb: B.legR[1] + 2 }, { a: s.kneeL, b: s.ankleL, ra: B.legR[1] + 2.4, rb: B.legR[2] + 2 }, { a: s.kneeR, b: s.ankleR, ra: B.legR[1] + 2.4, rb: B.legR[2] + 2 },
      { a: s.pelvis, b: s.waist, ra: 7.2, rb: 6.6 }, { a: s.waist, b: at3(s.neck, s.upper[2], -6), ra: 5.6, rb: 5.2 },
      // (and his right arm, when it flies back)
      { a: s.elbowR, b: lerp3(s.elbowR, s.handR, 1.35), ra: 3.6, rb: 4.6 }, { a: s.shoulderR, b: s.elbowR, ra: 3, rb: 3.6 },
    ];
    // (the air that meets it: the wind, less how its edge moves)
    edge.forEach((e, j) => { const v = mul(sub(e, this.was[j]), 1 / dt), a = sub(wind, mul(v, 0.55)); this.air[j] = lerp3(this.air[j], a, Math.min(1, dt * 26)); });
    this.was = edge;
    const ways = never(s);
    // (A WHIRL CARRIES IT ROUND: when his shoulders turn quickly the cloth goes with them, its hem the later, and stands out from his back instead of winding itself about him)
    const now = Math.atan2(s.upper[0][1], s.upper[0][0]), by = ((now - this.way) * (180 / Math.PI) % 360 + 540) % 360 - 180, turn = by * (Math.PI / 180), fast = clamp((Math.abs(turn) / dt - 9) / 8) * clamp((Math.hypot(s.upper[0][0], s.upper[0][1]) - 0.75) / 0.12);
    this.way = now;
    if (fast > 0) this.s.forEach((r, i) => r.forEach((q) => q.round(turn * fast * (0.95 - 0.3 * (i / CLOAK.rows)))));
    this.s.forEach((r, i) => r.forEach((q, j) => { q.to(this.want(i + 1, j, behind(this.air[j], ways), t), 17 - 8 * (i / CLOAK.rows), 0.62, dt); for (const { n, w } of ways) q.not(n, 0.04 + 0.96 * (1 - w)); }));
    const at = this.lay(edge);
    aside(at, rods, 1);
    // (and what his legs and his arm push aside, they do not push out before him)
    for (const { n, w } of ways) for (let i = 1; i < at.length; i++) at[i].forEach((v, j) => { const k = dot(sub(v, edge[j]), n) - 2; if (k > 0) at[i][j] = sub(v, mul(n, k * w)); });
    at.forEach((r, i) => { this.p[i] = r; });
  }
}
/** THE LEAVES OF HIS SKIRT, hung round his belt in the same way: heavy, close to him, lifted by a thigh that comes up under them. */
export class Leaves {
  p: V3[][][]; private readonly s: Swing[][][];
  constructor(s: Skeleton) { const e = Leaves.edge(s); this.s = e.map((l) => Array.from({ length: LEAF_ROWS - 1 }, () => l.map((q) => new Swing(add([0, 0, -1], mul(q.out, 0.3)))))); this.p = this.lay(e); }
  private static edge(s: Skeleton): { p: V3; out: V3 }[][] { const w = beltOf(s); return LEAVES.map((f) => Array.from({ length: LEAF_COLS }, (_, j) => { const a = f.a + ((f.b - f.a) * j) / (LEAF_COLS - 1), p = onBelt(w, a, -0.2, -1.4); return { p, out: norm(sub(onBelt(w, a, 1), onBelt(w, a))) }; })); }
  private lay(e: { p: V3 }[][]): V3[][][] { return e.map((l, n) => { const ds = (LEAVES[n].long * 0.76) / (LEAF_ROWS - 1), out: V3[][] = [l.map((q) => q.p)]; this.s[n].forEach((r, i) => out.push(r.map((q, j) => add(out[i][j], mul(q.d, ds))))); return out; }); }
  step(s: Skeleton, wind: V3, dt: number): void {
    const e = Leaves.edge(s), rods: Rod[] = [{ a: s.hipL, b: s.kneeL, ra: B.legR[0] + 1.5, rb: B.legR[1] + 1.4 }, { a: s.hipR, b: s.kneeR, ra: B.legR[0] + 1.5, rb: B.legR[1] + 1.4 }, { a: s.hipL, b: s.hipR, ra: B.pelvisDeep + 1.4, rb: B.pelvisDeep + 1.4 }];
    this.s.forEach((l, n) => l.forEach((r, i) => r.forEach((q, j) => q.to(norm(add(add([0, 0, -1], mul(e[n][j].out, 0.24)), mul(wind, 0.0022 * (0.4 + i / LEAF_ROWS)))), 22 - i, 0.6, dt))));
    this.p = this.lay(e);
    for (const l of this.p) aside(l, rods, 0.8);
  }
}
export type Cloth = readonly (readonly (readonly V3[])[])[];
/** ALL OF HIS CLOTH AND HIS FEATHER, stepped together (200 times a second or more). `still()` is what a picture is given. `beat`: how quickly the wave runs down
 * his cloak (radians a second): 5.236, twice in his stand's round, unless a move that goes round and round has a round of its own. */
export class Dress {
  readonly cloak: Cloak; readonly leaves: Leaves; readonly plume: Plume; private t: number;
  constructor(s: Skeleton, wind: V3, t = 0, readonly beat = 5.236) { this.t = t; this.cloak = new Cloak(s, wind, t * beat); this.plume = new Plume(s); this.leaves = new Leaves(s); }
  /** `over`: the air the cloak has, if not the feather's and the leaves'. */
  step(s: Skeleton, wind: V3, dt: number, over: V3 = wind): void { this.t += dt; this.cloak.step(s, over, this.t * this.beat, dt); this.plume.step(s, wind, dt); this.leaves.step(s, wind, dt); }
  still(): { cloth: Cloth; plume: V3[] } { return { cloth: [this.cloak.p.map((r) => [...r]), ...this.leaves.p.map((l) => l.map((r) => [...r]))], plume: [...this.plume.p] }; }
}

/** HIS FEATHER: a springy quill: bent by its own curl, by the wind and by whatever his head does. A chain of `N` lengths from the hat's band. */
/** How far its curl goes out to his left for as far as it goes back: nearly straight back, so that it is an open curl from the four sides between, before him and behind. */
const FEATHER_OUT = 0.06;
export const PLUME = { n: 11, long: 52 } as const;
/** Its place on the hat, and the way it leaves it (in the head's own ways). */
export function plumeRoot(s: Skeleton): { p: V3; way: V3; f: V3; l: V3; u: V3 } {
  const h = hatOf(s);
  return { p: at3(h.c, h.f, -0.6, h.l, 6.2, h.u, 1.6), way: norm(at3([0, 0, 0], h.u, 1, h.f, 0.02, h.l, 0.42)), f: h.f, l: h.l, u: h.u };
}
export class Plume {
  p: V3[]; private readonly s: Swing[]; private was: V3; private air: V3 = [0, 0, 0];
  constructor(s: Skeleton) { const r = this.ways(s); this.was = plumeRoot(s).p; this.s = r.map((d) => new Swing(d)); this.p = this.lay(s); }
  private lay(s: Skeleton): V3[] { const out = [plumeRoot(s).p], seg = PLUME.long / (PLUME.n - 1); this.s.forEach((q, i) => out.push(add(out[i], mul(q.d, seg)))); return out; }
  /** Its own shape, nothing pulling at it: up out of the band, over, back and down to a curled tip. */
  private ways(s: Skeleton): V3[] {
    const r = plumeRoot(s), axis = norm(cross(r.way, at3([0, 0, 0], r.f, -1, r.l, FEATHER_OUT))), out: V3[] = [];
    let way = r.way;
    for (let i = 1; i < PLUME.n; i++) { const k = i / (PLUME.n - 1); way = about(way, axis, k < 0.25 ? 5 : 17 + 27 * k * k); out.push(way); }
    return out;
  }
  step(s: Skeleton, wind: V3, dt: number): void {
    const root = plumeRoot(s).p, v = mul(sub(root, this.was), 1 / dt), W = this.ways(s);
    this.was = root; this.air = lerp3(this.air, sub(wind, mul(v, 0.8)), Math.min(1, dt * 24));
    this.s.forEach((q, i) => { const k = (i + 1) / this.s.length; q.to(norm(add(W[i], mul(this.air, (0.0008 + 0.0030 * k * (1.3 - 0.6 * k)))), W[i]), 24 - 11 * k, 0.5, dt); });
    this.p = this.lay(s);
  }
}

// --- WHAT A PICTURE OF HIM IS ASKED FOR AND GIVES --------------------------------------------------------------------------------------------------
export interface RfAround {
  cloth?: Cloth; plume?: readonly V3[];
  /** An arrow on the string (as a rule); another one in his right hand, by its nock's place and its way. */
  arrow?: boolean; held?: { nock: V3; way: V3 };
  /** Which of his unique bows he holds (his own longbow if none is said), and the picture it is, counted on, for what moves on it. */
  bow?: BowName; now?: number;
  /** Without the cloak (the hood stays): what lies under it, for tools/first/ranger_cloak_check.ts. */
  bare?: boolean;
  /** Arrows seen in his quiver (3). */
  arrows?: number;
  /** The light out of him, 0 to 1. */
  out?: number;
  /** His right hand open (0 a fist or on the string, 1 the fingers flung open); */
  open?: number;
  /** His hat off his head, where it lies or flies (its middle and its own ways); its feather is `plume`. */
  hat?: Hat;
  /** Laid with him before he is painted (what a blow leaves in the air). */
  with?: (f: Form, cam: Cam) => void;
}
/** THE LINE of all twelve heroes (ranger_paint.ts `line`), and which of his parts are one thing and share it. */
export const LINE = { hue: tones('#120f2c')[0], whole: (n: string): string => {
  const side = n.match(/[LR]/)?.[0] ?? '';
  if (/^(palm|finger|thumb)/.test(n)) return 'hand' + side;
  if (/^(boot|foot)/.test(n)) return 'boot' + side;
  if (/^(brim|band|crown)/.test(n)) return 'hat';
  if (/^(face|ear|hair|tash|neck)/.test(n)) return 'head';
  if (/^(jerkin|shirt|lapel)/.test(n)) return 'jerkin';
  if (/^(belt|buckle)/.test(n)) return 'belt';
  if (/^pouch/.test(n)) return 'pouch';
  if (/^leaf/.test(n)) return 'skirt';
  if (/^(sleeve|cap)/.test(n)) return 'sleeve' + side;
  if (/^(bow|horn)/.test(n)) return 'bow';
  if (/^quiver/.test(n)) return 'quiver';
  if (/^(stem|vane)/.test(n)) return 'arrows';
  if (/^(arrow|held)/.test(n)) return n.slice(0, 4);
  if (/^(cloak|hood|clasp)/.test(n)) return 'cloak';
  return n;
} } as const;
export interface RfFrame { drawn: Painted; cam: Cam; bow: Bowed; form: Form }

export function paintRanger(s: Skeleton, q: Posed, side: RfSide, around: RfAround = {}, rim: string | null = FRIEND_RIM, canvas: { w: number; h: number; ax: number; ay: number } = RF_CANVAS): RfFrame {
  const cam = rfCam(side, canvas), { f, bow } = dressed(s, q, around, cam);
  around.with?.(f, cam);
  const drawn = paint(f, cam, { rim, line: LINE, tidy: /^(cloak|leaf)/, under: /^(stem|vane|quiver)/, rooted: /^quiver/, form: { c: lerp3(s.pelvis, s.neck, 0.6), r: 42, k: 0.3 }, depth: { c: s.pelvis, r: 18, k: 0.25 } });
  return { drawn, cam, bow, form: f };
}

/** HIM, as a solid. */
export function dressed(s: Skeleton, q: Posed, around: RfAround, cam: Cam): { f: Form; bow: Bowed } {
  const f = new Form(), eye = cam.eye, [cf, cl, cu] = s.upper, [hf, hl, hu] = s.hips;
  const far = (p: V3): number => -0.8 * step(2, 11, dot(sub(add(s.pelvis, [0, 0, p[2] - s.pelvis[2]]), p), eye));
  const cloth = around.cloth ?? new Dress(s, [-40, 0, 0]).still().cloth;
  for (const S of ['L', 'R'] as const) leg(f, s, S, 0.4 * far(S === 'L' ? s.kneeL : s.kneeR));
  trunk(f, s, cloth, hf, hl, hu);
  cloak(f, s, cloth[0], around.bare);
  quiver(f, s, around.arrows ?? 3);
  // --- the bow: in his hand, or on his back with its string across his chest
  const stowed = q.stow > 0.5, bow = stowed ? slung(s) : bowOf(s, q);
  // (the drawing arm, when it lies beyond him, is much darker: its bracer comes just under his chin and is as brown as his moustache)
  for (const S of ['L', 'R'] as const) arm(f, s, S, (S === 'R' ? 1.6 : 0.9) * far(S === 'L' ? s.elbowL : s.elbowR), stowed || (S === 'R' && !onString(s, bow)) ? null : bow, S === 'R' ? around.open ?? 0 : 0);
  longbow(f, bow, stowed ? [at3(s.waist, cf, 5, cl, -7.4, cu, 1), at3(s.ribs, cf, 7.2, cl, -2, cu, 3), at3(s.shoulderL, cf, 5.2, cl, -4.4, cu, 0.4), at3(s.shoulderL, cf, 0.4, cl, -3.6, cu, 4.4)] : null, around.bow, around.now);
  if (!stowed && around.arrow !== false) arrow(f, 'arrow', bow.nock, bow.point, bow.side);
  // (THREEFOLD: three on the string at once, spread)
  if (!stowed && around.bow === 'threefold' && around.arrow === true && q.draw > 0.2) for (const a of [-0.2, 0.2]) arrow(f, a < 0 ? 'arrow1' : 'arrow2', at3(bow.nock, bow.across, a * 5), norm(at3(bow.point, bow.across, a)), bow.side);
  if (around.held) arrow(f, 'held', around.held.nock, around.held.way, sq(cl, around.held.way));
  head(f, s, stowed ? 0 : step(0.72, 1, q.draw), around.hat, stowed ? undefined : bow);
  feather(f, around.plume ?? new Plume(s).p);
  const lamp = around.plume ?? null;
  if (lamp) f.lamps.push({ a: lamp[1], b: lamp[5], r: 5, k: 0.5 });
  return { f, bow };
}
/** Whether his right hand is on the string. */
const onString = (s: Skeleton, b: Bowed): boolean => len(sub(s.handR, b.nock)) < 1.6;
/** THE BOW ON HIS BACK: he stands inside it, the string over his chest from the left shoulder to the right hip. */
export function slung(s: Skeleton): Bowed {
  const [cf, cl, cu] = s.chest;
  return bowAt(at3(s.ribs, cf, -9.4, cl, 0.6, cu, 1), mul(cf, -1), norm(at3([0, 0, 0], cu, 0.82, cl, 0.57)), 17);
}

// --- A LEG: hose, and a tall soft boot with a turned cuff, slouched at the ankle, on a heel ----------------------------------------------------------
function leg(f: Form, s: Skeleton, S: 'L' | 'R', dk: number): void {
  const left = S === 'L', hip = left ? s.hipL : s.hipR, knee = left ? s.kneeL : s.kneeR, ankle = left ? s.ankleL : s.ankleR, heel = left ? s.heelL : s.heelR, toe = left ? s.toeL : s.toeR, hl = s.hips[1];
  const [lH, lK, lA] = B.legR, foot = norm(sub(toe, heel)), td = norm(sub(knee, hip)), sd = norm(sub(ankle, knee)), out = mul(hl, left ? 1 : -1);
  const tf = sq(add(foot, mul(sq(sub(knee, lerp3(hip, ankle, 0.5)), td), 0.3)), td), ts = cross(td, tf), sf = sq(add(foot, mul(tf, 0.6)), sd), ss = cross(sd, sf), os = dot(ts, out) >= 0 ? 90 : 270;
  const bent = clamp(1 - dot(td, sd));
  f.begin(`thigh${S}`, hose, dk);
  const th = (t: number, a: number, b: number, w: number): V3[] => ring(lerp3(hip, knee, t), tf, a, ts, w, 14, { back: b, f: (d) => 1 + 0.07 * bump(d, os, 50) * (1 - t) });
  f.loft([th(-0.06, lH + 0.2, lH + 1.1, lH + 0.5), th(0.22, lH + 0.7, lH + 0.7, lH + 0.5), th(0.5, lH + 0.4, lH - 0.1, lH), th(0.78, lK + 0.6, lK + 0.3, lK + 0.4), th(0.94, lK + 0.7, lK - 0.1, lK + 0.2), th(1.02, lK + 0.5, lK - 0.3, lK)], { cap: [true, true] });
  const sh = (t: number, a: number, b: number, w: number): V3[] => ring(lerp3(knee, ankle, t), sf, a, ss, w, 14, { back: b });
  // (the knee itself goes down into the boot)
  f.loft([sh(-0.08, lK + 0.5 + 0.8 * bent, lK, lK + 0.1), sh(0.1, lK + 0.5, lK + 0.2, lK + 0.1), sh(0.26, lK, lK + 0.4, lK)], { cap: [true, true] });
  // (the far boot a tone lighter than its leg, so that it is read as a leg of its own behind the near one)
  const bt = dk < -0.05 ? dk + 1.05 : dk;
  f.begin(`boot${S}`, leather, bt);
  f.loft([sh(0.22, lK + 0.9, lK + 1.5, lK + 1.0), sh(0.4, lK + 0.6, lK + 1.6, lK + 0.9), sh(0.6, lA + 0.9, lA + 1.5, lA + 0.8), sh(0.72, lA + 1.3, lA + 1.2, lA + 1.0), sh(0.8, lA + 0.5, lA + 0.6, lA + 0.5), sh(0.89, lA + 1.2, lA + 1.0, lA + 0.9), sh(1.0, lA + 0.8, lA + 0.6, lA + 0.7)], { cap: [true, true] });
  // its cuff: turned down, standing off, cut lower behind
  f.begin(`cuff${S}`, leather, bt + 0.7);
  const cu = (t: number, r: number): V3[] => Array.from({ length: 16 }, (_, i) => { const a = i * 22.5, co = Math.cos(a * D), si = Math.sin(a * D); return at3(at3(lerp3(knee, ankle, t + 0.05 * -co), sf, co * (co > 0 ? r : r + 0.6), ss, si * r), sd, 0); });
  f.loft([cu(0.13, lK + 1.0), cu(0.12, lK + 1.9), cu(0.3, lK + 2.3), cu(0.31, lK + 1.4)], { ringed: true });
  // the foot
  const fu = sq([0, 0, 1], foot, [0, 0, 1]), fs = cross(fu, foot), L = len(sub(toe, heel)), sole = add(heel, mul(fu, -clamp(heel[2], 0, 1)));
  const row = (x: number, w: number, hi: number, lift = 0): V3[] => [[-1, 0], [-0.94, 0.4], [-0.6, 0.84], [0, 1.02], [0.6, 0.84], [0.94, 0.4], [1, 0]].map(([l, z]) => { const p = at3(sole, foot, x, fs, l * w, fu, lift + z * hi); return p[2] < 0.02 ? [p[0], p[1], 0.02] as V3 : p; });
  f.begin(`foot${S}`, leather, bt + 0.1);
  f.loft([row(-1.6, 1.5, 3.0), row(-0.6, 2.4, 4.8), row(L * 0.3, 2.8, 5.6), row(L * 0.52, 2.9, 4.2), row(L * 0.8, 3.3, 3.2), row(L + 0.8, 2.9, 2.6), row(L + 2.8, 1.7, 1.9, 0.2), row(L + 3.9, 0.4, 0.8, 0.5)], { cap: [true, true] });
  void hf0;
}
const hf0 = 0;

// --- HIS TRUNK: a green jerkin, close at the waist, open at the throat on a linen shirt; a belt; the skirt's leaves; a strap over his chest ------------
function trunk(f: Form, s: Skeleton, cloth: Cloth, hf: V3, hl: V3, hu: V3): void {
  const [cf, cl, cu] = s.upper, w = beltOf(s), hips = lerp3(s.hipL, s.hipR, 0.5), breast = add(s.ribs, mul(s.chest[2], B.chest * 0.45)), gut = lerp3(s.waist, s.ribs, 0.5);
  f.begin('seat', hose, -0.3);
  f.loft([ring(at3(w.c, hu, -1), hf, w.a - 1, hl, w.b - 1, 16), ring(hips, hf, B.pelvisDeep + 0.8, hl, B.pelvisHalf + 0.6, 16, { back: B.pelvisDeep + 1.6 }), ring(at3(hips, hu, -4.4), hf, B.pelvisDeep, hl, B.pelvisHalf + 0.2, 16)], { cap: [false, true] });
  const N = 32, fold = (k: number) => (a: number): number => 1 + k * (bump(a, 30, 20) - 0.7 * bump(a, 62, 14) + bump(a, 98, 20) + 0.9 * bump(a, 322, 22) - 0.7 * bump(a, 292, 14) + bump(a, 258, 20) - 0.6 * bump(a, 130, 16) + bump(a, 165, 20) + 0.8 * bump(a, 212, 20) - 0.5 * bump(a, 188, 12));
  const R: V3[][] = [
    ring(at3(s.neck, cu, 0.2), cf, 3.4, cl, 4.2, N), ring(at3(s.neck, cu, -1.7), cf, B.ribDeep * 0.86, cl, B.shoulderHalf * 0.84, N, { square: 2.4 }),
    ring(at3(breast, s.chest[2], 1.6), s.chest[0], B.ribDeep + 1.7, s.chest[1], B.ribHalf + 1.7, N, { square: 2.3 }), ring(at3(breast, s.chest[2], -2.4), s.chest[0], B.ribDeep + 1.4, s.chest[1], B.ribHalf + 1.0, N, { f: fold(0.03) }),
    ring(gut, s.belly[0], B.waistDeep + 1.7, s.belly[1], B.waistHalf + 1.5, N, { f: fold(0.05) }), ring(at3(w.c, hu, 1), hf, w.a, hl, w.b, N, { f: fold(0.07) }),
  ];
  f.begin('jerkin', vest);
  f.loft(R, { cap: [true, false] });
  // (a place on it: which row, how far to the next, the angle, how far off it)
  const on = (r: number, deg: number, off: number): V3 => {
    const i = Math.min(R.length - 2, Math.floor(r)), k = r - i, j = ((((deg / 360) * N) % N) + N) % N, a = Math.floor(j), t = j - a, at = (row: readonly V3[]): V3 => lerp3(row[a], row[(a + 1) % N], t), p = lerp3(at(R[i]), at(R[i + 1]), k);
    return add(p, mul(norm(sub(p, lerp3(s.neck, w.c, Math.min(1, r / 5)))), off));
  };
  // the shirt in the open throat, and its collar
  f.begin('shirt', linen);
  f.loft([[0.05, 36], [0.8, 30], [1.7, 21], [2.9, 3]].map(([r, d]) => [-1, -0.5, 0, 0.5, 1].map((k) => on(r, k * d, 0.5))), { open: true });
  f.begin('lapelL', green, 0.7); f.loft([[0.0, 36, 52], [0.8, 28, 47], [1.7, 22, 40], [3.0, 3, 14]].map(([r, a, b]) => [on(r, a, 0.7), on(r, (a + b) / 2, 1.5), on(r, b, 0.4)]), { open: true });
  f.begin('lapelR', green, 0.5); f.loft([[0.0, -36, -52], [0.8, -28, -47], [1.7, -22, -40], [3.0, -3, -14]].map(([r, a, b]) => [on(r, a, 0.7), on(r, (a + b) / 2, 1.5), on(r, b, 0.4)]), { open: true });
  // the strap his quiver hangs on: over the right shoulder, across his chest, to the left hip and round behind
  const run: (readonly [number, number])[] = [[0.6, 212], [0.55, 262], [0.7, 300], [1.5, 330], [2.4, 352], [3.2, 14], [4.0, 38], [4.7, 64], [4.5, 100], [3.8, 130], [3.0, 158]];
  f.begin('strap', strap, 0.2);
  f.loft(run.map(([r, d], i) => { const p = on(r, d, 0.9), n = on(r, d, 1.9), a = on(...run[Math.max(0, i - 1)], 0.9), b = on(...run[Math.min(run.length - 1, i + 1)], 0.9), u = norm(sub(n, p)), c = norm(cross(norm(sub(b, a)), u)); return [at3(p, c, 1.6, u, -0.4), at3(p, c, 1.35, u, 0.35), at3(p, c, -1.35, u, 0.35), at3(p, c, -1.6, u, -0.4)]; }), { open: true });
  // the leaves
  LEAVES.forEach((_, n) => {
    const rows = cloth[n + 1], L = rows.length;
    f.begin(`leaf${n}`, green, n % 2 ? -0.25 : 0.1);
    // (each narrows to one point: the last rows drawn in toward the middle, and past them the tip)
    const mid = (r: number): V3 => rows[r][2], cut = rows.map((row, r) => { const k = r / (L - 1), wd = k < 0.35 ? 1 : 1 - 0.86 * ((k - 0.35) / 0.65) ** 1.35; return row.map((p) => lerp3(mid(r), p, wd)); });
    const tip = add(mid(L - 1), mul(norm(sub(mid(L - 1), mid(L - 3)), [0, 0, -1]), 3));
    f.loft([...cut, cut[0].map(() => tip)], { open: true, back: green });
  });
  f.begin('belt', leather, -0.2);
  f.loft([[1.7, 0.1], [1.4, 0.8], [-1.5, 0.8], [-1.8, 0.1]].map(([z, o]) => ring(at3(w.c, hu, z), hf, w.a + o, hl, w.b + o, 28)), { ringed: true });
  { const a = 8, c = onBelt(w, a, 1), o = norm(sub(onBelt(w, a, 2), onBelt(w, a))), r = norm(cross(hu, o)); f.begin('buckle', steel, 0.2); f.loft([ring(c, r, 2.4, hu, 2.4, 8, { turn: 22.5 }), ring(add(c, mul(o, 0.8)), r, 2.1, hu, 2.1, 8, { turn: 22.5 })], { cap: [false, true], hard: true }); }
  { const c = onBelt(w, 108, 1.6, -2.2), o = norm(sub(onBelt(w, 108, 2), onBelt(w, 108))), r = norm(cross(hu, o)); f.begin('pouch', leather, 0); f.ball(c, mul(r, 2.7), mul(o, 1.9), mul(hu, 2.9), 6, 10); f.begin('pouchlid', leather, 0.8); f.loft([[2.6, 1.0], [1.4, 2.2], [-0.5, 2.4]].map(([z, x]) => [-1, -0.5, 0, 0.5, 1].map((y) => at3(at3(c, hu, z), r, y * 2.9, o, x * (1 - 0.16 * y * y)))), { open: true }); }
}

// --- THE CLOAK, and its hood lying round his neck -------------------------------------------------------------------------------------------------
function cloak(f: Form, s: Skeleton, rows: readonly (readonly V3[])[], bare = false): void {
  const [cf, cl, cu] = s.upper, L = rows.length;
  f.begin('cloak', cloakOut);
  // (three great folds that run from his shoulder to the hem, deeper the further down; its hem in long points)
  const C = rows[0].length, sm = (r: readonly V3[], t: number): V3 => { const j = Math.min(C - 2, Math.floor(t)), k = t - j, a = r[Math.max(0, j - 1)], b = r[j], c = r[j + 1], d = r[Math.min(C - 1, j + 2)]; return [0, 1, 2].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * k + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * k * k + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * k * k * k)) as unknown as V3; };
  const T = Array.from({ length: (C - 1) * 2 + 1 }, (_, i) => i / 2), fine = rows.map((r) => T.map((t) => sm(r, t)));
  const laid = fine.map((r, i) => r.map((p, j) => {
    const l = r[Math.max(0, j - 1)], g = r[Math.min(T.length - 1, j + 1)], u = fine[Math.max(0, i - 1)][j], d = fine[Math.min(L - 1, i + 1)][j], n = norm(cross(sub(g, l), sub(d, u)), [1, 0, 0]), k = i / (L - 1), e = Math.min(1, Math.min(j, T.length - 1 - j) / 3);
    return at3(p, n, FOLD.deep * k ** 0.6 * e * fold(j / (T.length - 1), k));
  }));
  const hem = laid[L - 1].map((p, j) => { const t = T[j], h0 = HEM[Math.floor(t)], h1 = HEM[Math.min(C - 1, Math.ceil(t))], d = norm(sub(p, laid[L - 3][j]), [0, 0, -1]), e = add(p, mul(d, (h0 + h1) / 2)); return e[2] < 0.6 ? [e[0], e[1], 0.6] as V3 : e; });
  if (!bare) f.loft([...laid, hem], { open: true, back: lining });
  // the hood: a thick soft roll, high behind his neck, low before; its point hanging behind
  f.begin('hood', cloakOut, 0.55);
  const n = 22, c0 = at3(s.neck, cu, -0.6, cf, -0.4);
  f.loft(Array.from({ length: n + 1 }, (_, i) => {
    const a = (i / n) * 360, co = Math.cos(a * D), si = Math.sin(a * D), o = norm(at3([0, 0, 0], cf, co, cl, si)), back = clamp(-co);
    const c = at3(at3(c0, cf, co * (5.0 + 0.9 * back), cl, si * 6.6), cu, -1.6 * clamp(co) + 1.5 * back + 0.5 * Math.sin(a * 3 * D)), r = 2.0 + 1.0 * back + 0.3 * Math.sin((a * 2 + 40) * D);
    return ring(c, o, r, cu, r * 0.95, 8);
  }), {});
  f.begin('hoodtip', cloakOut, -0.1);
  const h0 = at3(c0, cf, -6.6, cl, 0.6, cu, 1.6);
  f.loft([[0, 3.6, 2.2], [3, 4.4, 2.6], [6.4, 3.2, 2.2], [9.6, 1.4, 1.2], [11.6, 0.2, 0.2]].map(([d, w, t]) => ring(at3(h0, cu, -d, cf, -0.5 - 0.12 * d), cl, w, cf, t, 10)), { cap: [true, true] });
  // the clasp on his left shoulder's front
  f.begin('clasp', steel, 0);
  const k = at3(s.shoulderL, cf, 4.2, cl, -3.6, cu, 0.9);
  f.ball(k, mul(cl, 1.5), mul(cf, 1.0), mul(cu, 1.5), 5, 8);
}

// --- THE QUIVER: a broad dark bag of hide, squarer than round, stitched to a stiff mouth that stands open; out of it three arrows, their stems bare for a way,
// then vanes cut long and slanting. (A slim brown tube with pale vanes reads as a raised arm with a hand.)
function quiver(f: Form, s: Skeleton, arrows: number): void {
  const q = quiverOf(s), x = sq(q.back, q.way), y = cross(q.way, x), L = len(sub(q.mouth, q.foot)), at = (d: number): V3 => at3(q.foot, q.way, d), r = (d: number, a: number, b: number): V3[] => ring(at(d), x, a, y, b, 14, { square: 2.8 });
  f.begin('quiver', bag, 0.1);
  f.loft([r(-1.6, 1.2, 2.2), r(0, 2.2, 3.4), r(L * 0.35, 2.7, 4.2), r(L * 0.7, 2.8, 4.5), r(L - 1, 3.0, 4.8)], { cap: [true, true] });
  f.begin('quiverrim', felt, -0.2);
  f.loft([r(L - 3.4, 3.0, 4.7), r(L - 3.2, 3.5, 5.3), r(L, 3.7, 5.6), r(L + 0.1, 2.8, 4.6)], { ringed: true });
  f.begin('quivermouth', dark);
  f.loft([r(L - 0.3, 2.9, 4.7), r(L - 0.3, 0.1, 0.1)], {});
  const P: readonly (readonly [number, number, number])[] = [[0.3, 3.2, 7], [-0.8, 0.2, 9.2], [0.9, -3.0, 7.8]];
  for (let i = 0; i < Math.min(arrows, P.length); i++) {
    const [a, b, h] = P[i], way = norm(at3(q.way, x, 0.05, y, b * 0.07)), foot = at3(at(L - 1), x, a, y, b), top = at3(foot, way, h), side = sq(y, way);
    f.begin(`stem${i}`, shaft, -0.4); f.tube([foot, at3(top, way, 1.2)], [0.62, 0.62], x, 5);
    for (const [n, st, a0, a1, w0, w1] of [['foot', sleeve, -8.4, -4.2, 0.2, 2.5], ['', vane, -4.2, 0.9, 2.5, 2.3]] as const) {
      f.begin(`vane${n}${i}`, st, i === 1 ? 0.3 : -0.2);
      for (let t = 0; t < 3; t++) { const v = at3([0, 0, 0], side, Math.cos((t * 120 + 30 * i) * D), cross(way, side), Math.sin((t * 120 + 30 * i) * D)); f.flat([at3(top, way, a0), at3(top, way, a1), at3(top, way, a1, v, w1), at3(top, way, a0, v, w0)]); }
    }
  }
}

// --- AN ARM: a short leaf-cut cap at the shoulder, a full sleeve, a laced bracer, a hand -------------------------------------------------------------
function arm(f: Form, s: Skeleton, S: 'L' | 'R', dk: number, bow: Bowed | null, open: number): void {
  const left = S === 'L', [, cl, cu] = s.upper, sh = left ? s.shoulderL : s.shoulderR, el = left ? s.elbowL : s.elbowR, hand = left ? s.handL : s.handR, out = mul(cl, left ? 1 : -1), [aS, aE, aW] = B.armR;
  const ud = norm(sub(el, sh), [0, 0, -1]), fd = norm(sub(hand, el), s.upper[0]);
  let bend = sub(ud, fd); bend = len(bend) > 0.15 ? norm(bend) : mul(s.upper[0], -1);
  const uo = sq(add(out, mul(bend, 0.4)), ud), us = cross(ud, uo), vo = sq(add(mul(sq(bend, fd), 0.8), mul(sq(out, fd), 0.6)), fd), vs = cross(fd, vo);
  f.begin(`sleeve${S}`, sleeve, dk);
  const up = (t: number, r: number, bag = 0): V3[] => ring(lerp3(sh, el, t), uo, r + bag, us, r, 14, { back: r, f: (d) => 1 + 0.05 * Math.cos((d * 3 + 40) * D) });
  f.loft([up(-0.08, aS - 0.2), up(0.1, aS + 0.9), up(0.45, aS + 0.8), up(0.75, aE + 1.3, 0.3), up(0.94, aE + 1.0, 0.7), up(1.04, aE + 0.6, 0.4)], { cap: [true, true] });
  const fo = (t: number, r: number): V3[] => ring(lerp3(el, hand, t), vo, r, vs, r * 0.94, 14);
  f.loft([fo(-0.06, aE + 0.5), fo(0.12, aE + 1.0), fo(0.24, aE + 1.1), fo(0.32, aE + 0.4)], { cap: [true, true] });
  // the bracer: flared at the elbow, drawn in at the wrist; the bow arm's is the longer one
  f.begin(`bracer${S}`, leather, dk + (left ? 0.35 : 0.1));
  const b0 = left ? 0.22 : 0.3;
  f.loft([fo(b0, aE + 0.5), fo(b0 + 0.02, aE + 1.2), fo(b0 + 0.2, aE + 0.8), fo(0.66, aW + 0.6), fo(0.8, aW + 0.4), fo(0.84, aW + 0.9), fo(0.86, aW + 0.2)], { cap: [true, true] });
  for (const t of [0.46, 0.66]) f.line(`bracer${S}`, Array.from({ length: 15 }, (_, i) => { const a = (i / 14) * 360 * D, r = t < 0.5 ? aE + 0.9 : aW + 0.9; return at3(lerp3(el, hand, t), vo, Math.cos(a) * r, vs, Math.sin(a) * r * 0.94); }), { add: -1 }, 1.6);
  // the cap of his jerkin over the shoulder
  f.begin(`cap${S}`, green, dk + 0.1);
  const x = sq(s.upper[0], sq(out, cu)), top = sq(cu, x), o = sq(out, top), c = at3(sh, cu, -0.6);
  const cap = (deg: number, r: number, wide: number): V3[] => [-1, -0.6, -0.2, 0.2, 0.6, 1].map((t) => at3(at3(at3(c, top, Math.cos(deg * D) * r * Math.sqrt(1 - 0.5 * t * t), o, Math.sin(deg * D) * r * Math.sqrt(1 - 0.5 * t * t)), x, t * wide), ud, deg > 60 ? 1.4 : 0));
  f.loft([cap(-36, aS + 1.0, 4.4), cap(0, aS + 1.8, 4.7), cap(34, aS + 2.1, 4.8), cap(66, aS + 2.1, 4.4), cap(92, aS + 2.0, 3.0), cap(112, aS + 1.8, 0.3)], { open: true });
  fist(f, { S, hand, fd, out, dk, grip: bow ? bow.across : sq(add([0, 0, 1], mul(s.upper[0], 0.6)), fd), trunk: s.ribs, aW, string: !left && !!bow, open });
}

// --- A HAND: the back of it, four fingers bent round what it holds, the thumb across. On the string: hooked, the arrow between the first two.
interface HandAt { S: string; hand: V3; fd: V3; out: V3; dk: number; grip: V3; trunk: V3; aW: number; string: boolean; open: number }
function fist(f: Form, h: HandAt): void {
  const S = h.S, g = h.grip, r = sq(h.fd, g), o0 = norm(cross(g, r)), o = dot(o0, sub(h.hand, h.trunk)) >= 0 ? o0 : mul(o0, -1), k = 0.86;
  const c = h.string ? at3(h.hand, r, -1.9) : at3(h.hand, r, -0.5), at = (x: number, y: number, z: number): V3 => at3(c, r, x * k, g, y * k, o, z * k);
  f.begin(`palm${S}`, skin, h.dk);
  const slab = (x: number, up: number, lo: number, wd: number): V3[] => [[1, up], [0.55, up + 0.5], [-0.55, up + 0.5], [-1, up], [-1, lo], [1, lo]].map(([y, z]) => at(x, y * wd, z));
  f.loft([slab(-5.4, 0.9, -1.5, 2.0), slab(-3.0, 1.7, -1.5, 2.9), slab(-0.4, 2.3, -0.4, 3.4), slab(1.7, 2.2, 0.3, 3.4)], { cap: [true, true] });
  const op = clamp(h.open);
  for (let i = 0; i < 4; i++) {
    const y = (i - 1.5) * 1.75, q = i === 0 || i === 3 ? 0.94 : 1.05, gap = h.string && i < 1 ? -0.5 : 0;
    f.begin(`finger${S}${i}`, skin, h.dk + (i % 2 ? -0.4 : 0.3));
    const bent = [at(1.2, y + gap, 1.9), at(3.4 * q, y + gap, 1.3), at(3.5 * q, y + gap, -1.3), at(1.4, y + gap, -2.4), at(-0.6, y + gap, -1.9)], flung = [at(1.2, y, 1.7), at(3.6 * q, y * 1.25, 1.6), at(5.6 * q, y * 1.6, 0.9), at(7.2 * q, y * 1.9, 0), at(8.2 * q, y * 2.05, -0.8)];
    f.tube(bent.map((p, j) => lerp3(p, flung[j], op)), [0.98, 1.05, 1.0, 0.94, 0.7], o, 7);
  }
  f.begin(`thumb${S}`, skin, h.dk + 0.4);
  f.tube(h.string ? [at(-3.2, 2.0, -0.4), at(-1.6, 2.8, -1.8), at(0.6, 2.2, -2.6)] : [at(-3.2, 2.0, -0.4), at(-1.4, 3.4, -2.0), at(1.2, 3.2, -2.8)], [1.35, 1.15, 0.8], o, 7);
}

// --- HIS SIX UNIQUE BOWS (the pictures in the bag, art/items_unique.ts; art/bow_skins.ts for the old figure). Each is his own longbow's line and is nowhere thinner, so that a skin
// can be laid over his plain pictures (tools/first/ranger_bows.ts): other stuffs, and what hangs, grows or sits on it.
export type BowName = 'rainwalker' | 'threefold' | 'poachers' | 'fledgling' | 'runnersbow' | 'longshot';
export const BOW_NAMES: readonly BowName[] = ['rainwalker', 'threefold', 'poachers', 'fledgling', 'runnersbow', 'longshot'];
const wood = (...c: string[]): readonly [Stuff, Stuff] => [{ ...belly, tones: tones(...c) }, { ...backed, tones: tones(...c), shade: (d: Look): number => 0.5 + 2.0 * d.nl }];
const worked = (...c: string[]): Stuff => ({ ...steel, tones: tones(...c), shade: (d: Look): number => 0.9 + 2.9 * d.nl, bold: 1.8 });
const BRASS = worked('#3a1f2c', '#7a4a2a', '#b8842e', '#ecc458', '#fff0b0'), IRON = worked('#1c1a48', '#3e4a70', '#6e7c98', '#b4c2d2', '#f4f8fa');
const PUFF: Stuff = { ...linen, tones: tones('#2c3352', '#4c5878', '#7886a4', '#aab8cc', '#e2ecf2'), shade: (d) => 1.2 + 2.6 * d.nl, whole: 4 };
const SPRIG: Stuff = { ...green, tones: tones('#123a4c', '#2c7a44', '#58b848', '#a4e25c', '#e4fb9c'), shade: (d) => 1.6 + 2.2 * d.nl, bold: 1.8, whole: 3 };
const DOWN: Stuff = { ...vane, tones: tones('#565a86', '#98a4c0', '#d8e2ea', '#f6fbfc', '#ffffff'), bold: 1.6 };
const ROPE: Stuff = { ...strap, tones: tones('#3a2238', '#6a4434', '#a8784a', '#dcb47a'), bold: 1.7 };
const DROP: Stuff = { tones: tones('#5c94c4', '#a4d0ec', '#e4f6ff'), shade: (d) => 2.2 * d.u, whole: 1, bold: 1.6, takes: 0 };
interface Limbs { at: (t: number) => { p: V3; d: V3; x: V3; y: V3; k: number }; b: Bowed; now: number }
/** How each is made: its belly, its back, its grip, its horns; how much thicker; what sits on it. `now`: a number that goes on from picture to picture (rain falls, a snare swings). */
const MADE: Readonly<Record<BowName, { wood: readonly [Stuff, Stuff]; grip: Stuff; horn: Stuff; thick?: number; on: (f: Form, l: Limbs) => void }>> = {
  rainwalker: { wood: wood('#171a34', '#333d5a', '#5a6884', '#8d9cb4', '#c8d4e0'), grip: { ...strap, tones: tones('#171a34', '#262e4a', '#3c4868', '#56648a') }, horn: PUFF, on: (f, { b, now }) => {
    const c = b.top;
    f.begin('bowcloud', PUFF);
    for (const [x, y, z, r] of [[0, 0, 2.6, 4.2], [4.4, 1, 1.6, 3.5], [-4.3, -1, 1.5, 3.3], [1, 4.3, 1.4, 3.3], [-1, -4.4, 1.5, 3.4], [3.2, -3.2, 0.8, 2.8], [-3, 3.2, 0.8, 2.8]]) f.ball(add(c, [x, y, z]), [r, 0, 0], [0, r, 0], [0, 0, r * 0.82], 6, 10);
    f.begin('bowrain', DROP);
    for (let i = 0; i < 6; i++) { const a = i * 2.4, rr = 2 + 2.6 * ((i * 0.37) % 1), fall = ((now / 24 + i * 0.29) % 1) * 17, p = add(c, [Math.cos(a) * rr, Math.sin(a) * rr, -3 - fall]); if (p[2] > 1) f.tube([p, add(p, [0, 0, -3.6])], [0.45, 0.6], [1, 0, 0], 4, { u: [0, 1] }); }
  } },
  threefold: { wood: wood('#4a2a3c', '#8a5e50', '#c29a72', '#ecd2a0', '#fff6d8'), grip: strap, horn: BRASS, on: (f, l) => {
    f.begin('bowbrass', BRASS);
    for (const [t0, t1, r] of [[0.395, 0.425, 0.75], [0.575, 0.605, 0.75], [0.0, 0.085, 0.45], [0.915, 1, 0.45], [0.2, 0.222, 0.6], [0.778, 0.8, 0.6]]) { const a = l.at(t0), c = l.at(t1); f.tube([a.p, c.p], [a.k + r, c.k + r], a.x, 8); }
  } },
  poachers: { wood: wood('#1c1028', '#3a2432', '#5c3c36', '#825a42', '#ac8258'), grip: ROPE, horn: IRON, thick: 1.12, on: (f, l) => {
    f.begin('bowteeth', IRON);
    for (const t of [0.08, 0.18, 0.28, 0.38, 0.62, 0.72, 0.82, 0.92]) { const { p, d, x, k } = l.at(t), s = t < 0.5 ? -1 : 1, e = at3(at3(p, x, k + 5.4), d, s * 1.2); f.flat([at3(at3(p, x, k * 0.6), d, 1.7), e, at3(at3(p, x, k * 0.6), d, -1.7)]); f.tube([at3(p, x, k * 0.5), e], [1.25, 0.15], d, 5); }
    const n = l.b.foot, sway = Math.sin((l.now / 24) * Math.PI * 2) * 2, low = Math.max(7.5, n[2] - 5), c: V3 = [n[0] + sway, n[1], low];
    f.begin('bowsnare', ROPE);
    f.tube([n, c], [0.55, 0.55], [1, 0, 0], 5);
    f.tube(Array.from({ length: 15 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return add(c, [Math.sin(a) * 2.4, Math.sin(a) * 2.4, -3.6 + Math.cos(a) * 3.6]); }), Array.from({ length: 15 }, () => 0.6), [0.7, -0.7, 0], 5);
  } },
  fledgling: { wood: wood('#2a2a30', '#54602e', '#869a3c', '#c0ce62', '#f0f4a4'), grip: { ...green, bold: 1.2 }, horn: SPRIG, on: (f, l) => {
    f.begin('bowleaf', SPRIG);
    for (const [t, sg, big] of [[0.17, 1, 1], [0.34, -1, 0.8], [0.68, 1, 1.1], [0.82, -1, 1], [0.95, 1, 0.8]]) {
      const { p, d, x, y, k } = l.at(t), up = t < 0.5 ? -1 : 1, out = norm(at3(at3(mul(x, 0.8), y, 0.7 * sg), d, 0.7 * up)), w = norm(cross(out, x), y), root = at3(p, x, k * 0.6), q = (a: number, h: number): V3 => at3(at3(root, out, a * big), w, h * big);
      f.flat([q(0, 0), q(3, 2.2), q(6.4, 1.7), q(9.6, 0), q(6.4, -1.7), q(3, -2.2)]);
    }
  } },
  runnersbow: { wood: wood('#4c4452', '#86807e', '#bcb4a0', '#e6dfc4', '#fffdf0'), grip: { ...strap, tones: tones('#101a5c', '#1f3aa4', '#3f6ee4', '#8cb4ff'), bold: 1.5 }, horn: DOWN, on: (f, l) => {
    const { p, d, x, y } = l.at(0.4), root = at3(p, x, -1);
    f.begin('bowdown', DOWN);
    for (const [a, b] of [[-0.9, 1], [-0.45, 0.7]]) { const out = norm(at3(at3(mul(d, -0.75), x, a), y, 0.5 * b)), w = norm(cross(out, y), d), q = (u: number, h: number): V3 => at3(at3(root, out, u), w, h); f.flat([q(0, 0), q(3, 1.9), q(8, 2.2), q(12, 0.3), q(8, -1.4), q(3, -1.3)]); }
  } },
  longshot: { wood: wood('#120c26', '#2a2040', '#483a58', '#6e5c78', '#a894a8'), grip: { ...strap, tones: tones('#3a1526', '#6e2430', '#a83c3c', '#dc6a50') }, horn: BRASS, thick: 1.3, on: (f, l) => {
    f.begin('bowbrass', BRASS);
    for (const [t0, t1, r] of [[0.1, 0.135, 0.5], [0.865, 0.9, 0.5], [0.3, 0.34, 0.6], [0.66, 0.7, 0.6]]) { const a = l.at(t0), c = l.at(t1); f.tube([a.p, c.p], [a.k + r, c.k + r], a.x, 8); }
  } },
};
// --- THE LONGBOW: pale belly, dark back, horn nocks, a grip bound in leather; its string ----------------------------------------------------------------
function longbow(f: Form, b: Bowed, over: readonly V3[] | null, name?: BowName, now = 0): void {
  const M = name ? MADE[name] : null, more = M?.thick ?? 1;
  const n = 24, pt = (t: number): V3 => { const u = t * (b.back.length - 1), i = Math.min(b.back.length - 2, Math.floor(u)); const p0 = b.back[Math.max(0, i - 1)], p1 = b.back[i], p2 = b.back[i + 1], p3 = b.back[Math.min(b.back.length - 1, i + 2)], k = u - i, e = (a: number, c: number, d: number, g: number): number => 0.5 * (2 * c + (d - a) * k + (2 * a - 5 * c + 4 * d - g) * k * k + (3 * c - a - 3 * d + g) * k * k * k); return [e(p0[0], p1[0], p2[0], p3[0]), e(p0[1], p1[1], p2[1], p3[1]), e(p0[2], p1[2], p2[2], p3[2])]; };
  const thick = (t: number): number => { const m = Math.abs(t - 0.5) * 2; return (2.05 - 0.45 * m - 0.6 * m ** 3) * more; };
  const rows = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, p = pt(t), d = norm(sub(pt(Math.min(1, t + 0.02)), pt(Math.max(0, t - 0.02)))), x = sq(b.point, d), y = cross(d, x), k = thick(t); return { p, d, x, y, k }; });
  // (its belly, toward him: round; its back, away from him: flat and dark)
  f.begin('bowbelly', M ? M.wood[0] : belly);
  f.loft(rows.map(({ p, x, y, k }) => [52, 90, 120, 150, 180, 210, 240, 270, 308].map((a) => at3(p, x, Math.cos(a * D) * k * 1.05, y, Math.sin(a * D) * k * 0.95))), { open: true });
  f.begin('bowback', M ? M.wood[1] : backed);
  f.loft(rows.map(({ p, x, y, k }) => [-60, -25, 25, 60].map((a) => at3(p, x, Math.cos(a * D) * k * 1.12, y, Math.sin(a * D) * k * 1.02))), { open: true });
  f.begin('bowgrip', M ? M.grip : strap, 0.2);
  f.loft([-0.075, -0.07, 0, 0.07, 0.075].map((o, i) => { const t = 0.5 + o, p = pt(t), d = norm(sub(pt(t + 0.02), pt(t - 0.02))), x = sq(b.point, d), k = i === 0 || i === 4 ? 1.7 : 2.45; return ring(p, x, k, cross(d, x), k * 0.95, 10); }), {});
  for (const [i, e] of [[n, 1], [0, 0]] as const) {
    const { p, x, k } = rows[i], d = mul(rows[i].d, e ? 1 : -1);
    f.begin(`horn${e}`, M ? M.horn : linen, 0.2);
    f.tube([at3(p, d, -1.6), at3(p, d, 0.8), at3(p, d, 2.6, x, 0.9), at3(p, d, 4.0, x, 2.3)], [k + 0.35, k + 0.2, k * 0.75, 0.35], x, 7);
  }
  if (M) M.on(f, { b, now, at: (t) => { const p = pt(t), d = norm(sub(pt(Math.min(1, t + 0.02)), pt(Math.max(0, t - 0.02)))), x = sq(b.point, d); return { p, d, x, y: cross(d, x), k: thick(t) }; } });
  // the string, one dot broad, from nock to nock by way of his fingers (or over his chest): brightest where it is held
  f.begin('string', thread);
  const ends = [b.foot, ...(over ?? [b.nock]), b.top];
  f.wires.push({ pts: ends, hue: ends.map((_, i) => (i === 0 || i === ends.length - 1 ? CYAN[2] : CYAN[4])), name: 'string' });
}
/** AN ARROW: a pale shaft, three vanes at its nock, a broad steel head. */
export function arrow(f: Form, name: string, nock: V3, way: V3, side: V3, long: number = RF_BOW.arrow): void {
  const up = cross(side, way), L = long, tip = at3(nock, way, L);
  f.begin(`${name}shaft`, shaft);
  f.tube([at3(nock, way, -0.8), at3(nock, way, L - 5)], [0.62, 0.62], up, 6);
  f.begin(`${name}vane`, vane);
  for (const v of [side, at3([0, 0, 0], side, -0.5, up, 0.87), at3([0, 0, 0], side, -0.5, up, -0.87)]) f.flat([at3(nock, way, 1.4), at3(nock, way, 0.8, v, 2.1), at3(nock, way, 5.2, v, 1.9), at3(nock, way, 8, v, 0.2)]);
  f.begin(`${name}head`, steel);
  const hd = (a: V3, w: number): V3[] => [at3(tip, way, -6.4), at3(tip, way, -5.2, a, w), tip, at3(tip, way, -5.2, a, -w)];
  f.loft([-6.6, -5.2, -2.6, 0].map((d, i) => { const w = [0.5, 2.3, 1.5, 0.05][i], t = [0.5, 0.75, 0.6, 0.05][i]; return ring(at3(tip, way, d), up, w, side, t, 4); }), { hard: true, cap: [true, false] });
  void hd;
}

// --- HIS HEAD: a lean face with a brow, a nose, cheekbones, a jaw; a broad brown moustache; brown hair; the hat pushed back off his brow --------------------
export interface Hat { c: V3; f: V3; l: V3; u: V3 }
const HAT_BACK = 19, HAT_COCK = -6;
export function hatOf(s: Skeleton): Hat {
  const [f, l, u] = s.face, a = (v: V3): V3 => about(about(v, l, -HAT_BACK), f, HAT_COCK);
  return { c: at3(s.head, u, B.headR[2] * 0.66, f, -0.7), f: a(f), l: a(l), u: a(u) };
}
/** `drawn`: the string at his cheek (0 to 1): it pushes the brim up on that side and before, so that he looks out from under it along the arrow. `strung`: the bow he draws: where its string comes near the hat
 * the brim stands folded up against the crown, so that the string runs free from the bow's tip to his hand. */
function head(f: Form, s: Skeleton, drawn = 0, off?: Hat, strung?: Bowed): void {
  const [x, y, z] = s.face, c = s.head, at = (a: number, b: number, e: number): V3 => at3(c, x, a, y, b, z, e), [rx, ry, rz] = B.headR;
  f.begin('neck', skin, -0.6);
  f.tube([at3(s.neck, s.upper[2], -2), at3(s.skull, x, -0.5), at(-0.8, 0, -3)], [2.7, 2.5, 2.7], x, 10);
  f.begin('face', visage);
  // (rows from the chin up: how far before and behind, how broad; the brow stands over the eyes, the cheekbones out, the jaw narrow)
  const row = (h: number, front: number, back: number, w: number, k = 0): V3[] => ring(at(0, 0, h * rz), x, front * rx, y, w * ry, 20, { back: back * rx, square: 2.2, f: (d) => 1 + k * (bump(d, 52, 24) + bump(d, 308, 24)) });
  f.loft([row(-1.3, 0.72, -0.1, 0.32), row(-1.2, 0.94, 0.2, 0.5), row(-0.86, 0.97, 0.62, 0.74), row(-0.5, 0.95, 0.86, 0.9, 0.02), row(-0.2, 0.96, 0.96, 0.97, 0.05), row(0.04, 0.88, 1, 0.98, 0.02), row(0.24, 0.98, 1, 0.98), row(0.62, 0.96, 1, 0.95), row(0.95, 0.5, 0.6, 0.5)], { cap: [true, true] });
  // the nose: straight, a little long
  f.loft([[0.24, 0.86, 0.1, 0.7], [0.02, 1.06, 0.14, 0.75], [-0.22, 1.28, 0.2, 0.8], [-0.34, 1.26, 0.24, 0.8], [-0.42, 0.98, 0.16, 0.8]].map(([h, out, w, bk]) => [at(bk * rx, -w * 1.5 * ry, h * rz), at(((out + bk) / 2) * rx, -w * ry, h * rz), at(out * rx, 0, h * rz), at(((out + bk) / 2) * rx, w * ry, h * rz), at(bk * rx, w * 1.5 * ry, h * rz)]), { open: true });
  for (const sg of [1, -1]) { f.begin(sg > 0 ? 'earL' : 'earR', skin, -0.3); f.ball(at(-0.4, sg * ry * 1.02, 0), mul(x, 1.3), mul(y, 0.8), mul(z, 1.8), 5, 8); }
  // his hair: over the ears, long to the collar behind
  f.begin('hair', hair);
  const lock = (h: number, r: number, from: number, wave: number): V3[] => Array.from({ length: 17 }, (_, i) => { const a = from + ((360 - 2 * from) * i) / 16, k = r + wave * Math.sin(a * 5 * D); return at((Math.cos(a * D) * k - 0.02) * rx, Math.sin(a * D) * k * ry * 1.06, h * rz); });
  f.loft([lock(0.9, 0.8, 66, 0), lock(0.5, 1.12, 84, 0.02), lock(0.2, 1.16, 96, 0.03), lock(-0.2, 1.15, 116, 0.05), lock(-0.6, 1.1, 124, 0.07), lock(-0.95, 1.0, 130, 0.1)], { open: true });
  // THE MOUSTACHE: thick under the nose, two dots deep, its ends hanging past the corners of his mouth; under it bare skin and the chin
  f.begin('tash', tash);
  for (const sg of [1, -1]) f.tube([at(rx * 1.04, 0, -0.5 * rz), at(rx * 1.02, sg * 1.3, -0.52 * rz), at(rx * 0.95, sg * 2.4, -0.6 * rz), at(rx * 0.88, sg * 3.0, -0.78 * rz), at(rx * 0.86, sg * 3.05, -0.95 * rz)], [[1.15, 0.95], [1.2, 1.0], [1.05, 0.85], [0.75, 0.6], 0.4], z, 8);
  // the brows; each eye a dark dot two high and a white one beside it, away from the nose; the shade under the nose's tip
  for (const sg of [1, -1]) {
    f.line('face', [at(rx * 0.98, sg * 1.2, 0.3 * rz), at(rx * 0.84, sg * 3.5, 0.32 * rz)], { rgb: BROWN[2] }, 2.4);
    f.line('face', [at(rx * 0.9, sg * 2.0, 0.12 * rz), at(rx * 0.9, sg * 2.0, -0.04 * rz)], { rgb: [22, 16, 44] }, 2.4);
    f.dot('face', at(rx * 0.82, sg * 3.05, -0.0 * rz), { rgb: [255, 252, 244] }, 2.4);
  }
  f.line('face', [at(rx * 1.16, -0.7, -0.36 * rz), at(rx * 1.16, 0.7, -0.36 * rz)], { rgb: SKIN[2] }, 2);

  // --- THE HAT: soft teal felt. Its brim is drawn out before into a long beak, turned up high behind and at his left, where the feather is stuck; the
  // crown is low and leans back to a blunt fold.
  // (bareheaded: his hair closes over the crown)
  if (off) { f.begin('hair', hair); f.loft([lock(0.42, 1.1, 50, 0.02), lock(0.85, 1.0, 28, 0.02), lock(1.1, 0.72, 0, 0.02), lock(1.24, 0.3, 0, 0), lock(1.27, 0.02, 0, 0)], { open: true }); }
  const h = off ?? hatOf(s), N = 40, H = (a: number, b: number, e: number): V3 => at3(h.c, h.f, a, h.l, b, h.u, e);
  // (the string as the hat has it: how far round, how far off, there where it is as high as a brim)
  const near: { a: number; r: number; k: number }[] = [];
  if (strung && !off) for (let i = 0; i <= 40; i++) { const q = sub(lerp3(strung.nock, strung.top, i / 40), h.c), x0 = dot(q, h.f), y0 = dot(q, h.l), z0 = dot(q, h.u); if (z0 > -2 && z0 < 4.4) near.push({ a: Math.atan2(y0, x0) / D, r: Math.hypot(x0, y0), k: clamp((4.4 - z0) / 1.6) }); }
  const folded = (a: number): number => near.reduce((m, q) => { const d = Math.abs(((a - q.a) % 360 + 540) % 360 - 180); return Math.max(m, q.k * clamp((15 - q.r) / 3) * (1 - step(12, 44, d))); }, 0);
  const brim = (k: number, th: number): V3[] => Array.from({ length: N }, (_, i) => {
    const a = (i / N) * 360, co = Math.cos(a * D), si = Math.sin(a * D), beak = bump(a, 0, 62), behind = bump(a, 180, 95), atL = bump(a, 96, 70), atR = bump(a, 268, 60);
    const wide = 3.6 + 6.0 * beak + 1.8 * behind + 0.8 * atR, lift = 0.2 * beak + 1.6 * behind + 4.0 * atL + 1.4 * atR - 0.4 + drawn * (5.6 * bump(a, 322, 74) + 2.6 * bump(a, 30, 60));
    // (turned up, it stands as much as it lies out)
    const up = folded(a), o = wide * k * (1 - 0.35 * clamp(lift / 5)) * (1 - 0.86 * up);
    return H(co * (6.0 + o), si * (5.3 + o), th + (lift + (Math.max(lift, 5.6) - lift) * up) * k ** (1.3 - 0.4 * up));
  });
  f.begin('brimunder', felt, -1);
  f.loft([brim(0, -0.5), brim(0.5, -0.6), brim(0.96, -0.4)], {});
  f.begin('brim', felt, 0.1);
  f.loft([brim(0, 0.5), brim(0.3, 0.4), brim(0.65, 0.4), brim(1, 0.3), brim(0.96, -0.4)], {});
  const cr = (e: number, a: number, b: number, back: number, d = 0, tip = 0): V3[] => Array.from({ length: 24 }, (_, i) => { const t = (i / 24) * 360, co = Math.cos(t * D), si = Math.sin(t * D); return H(co * a + back, si * b * (1 - 0.3 * d * clamp(co)), e + tip * co - 1.4 * d * (1 - si * si) * clamp(co)); });
  f.begin('band', strap, 0.3);
  f.loft([cr(0.2, 6.2, 5.6, 0), cr(0.4, 6.6, 6.0, 0), cr(2.3, 6.3, 5.7, -0.2), cr(2.5, 5.8, 5.2, -0.2)], { ringed: true });
  f.begin('crown', felt, 0.1);
  f.loft([cr(2.3, 6.0, 5.4, -0.2), cr(4.4, 6.0, 5.2, -0.9, 0.1, -0.5), cr(6.3, 5.2, 4.4, -2.2, 0.35, -1.2), cr(7.7, 3.6, 3.0, -3.9, 0.6, -1.5), cr(8.2, 1.4, 1.2, -5.4, 0.5, -0.8)], { cap: [false, true] });
}
/** THE FEATHER: one broad curl of light, a bright quill, its outer edge parted into a few barbs. */
function feather(f: Form, p: readonly V3[]): void {
  const n = p.length, M = (n - 1) * 5, at = (t: number): V3 => { const u = clamp(t) * (n - 1), i = Math.min(n - 2, Math.floor(u)), k = u - i, a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(n - 1, i + 2)]; return [0, 1, 2].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * k + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * k * k + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * k * k * k)) as unknown as V3; };
  const inner: V3[] = [], mid: V3[] = [], outer: V3[] = [];
  // (it lies in the plane of its own curl)
  const pl = norm(cross(sub(p[Math.floor(n * 0.45)], p[0]), sub(p[n - 1], p[Math.floor(n * 0.45)])), [0, 1, 0]);
  for (let i = 0; i <= M; i++) {
    const t = i / M, c = at(t), d = norm(sub(at(t + 0.03), at(t - 0.03))), o = norm(cross(d, pl)), w = 0.7 + 3.3 * Math.sin(Math.min(1, t * 1.1) * Math.PI) ** 0.6 * (1 - 0.2 * t), split = Math.max(...[0.34, 0.55, 0.74, 0.88].map((c0) => { const d0 = t - c0; return d0 >= 0 && d0 < 0.1 ? 1 - d0 / 0.1 : 0; }));
    inner.push(at3(c, o, -w * 0.4, pl, w * 0.5)); mid.push(at3(c, pl, -w * 0.1)); outer.push(at3(c, o, w * (1.05 - 0.62 * split), d, 0.9, pl, w * 0.7));
  }
  f.begin('feather', burning);
  const strip = (a: V3[], b: V3[], u0: number, u1: number): void => f.loft([a, b], { open: true, u: [u0, u1] });
  strip(inner, mid, 0.3, 0.62); strip(mid, outer, 0.86, 0.5);
  f.tube([p[0], at(0.1)], [0.7, 0.7], pl, 5, { u: [0.6, 0.6] });
}
void paint; void norm;
