// THE MAGE'S NEW MOVES, PAINTED: art/mage_anew.ts's own painter (her stuffs, her light, her pieces: line for line the same), and what her new moves
// (art/mage_moves_anew.ts) ask of it besides. Nothing of the game imports it; mage_anew.ts is untouched.
//   - WHAT IS WORN COMES AFTER HER: her robe, her cape, her hat's tip and her braids hang on springs (`Loose`, stepped 120 times a second by mage_moves_anew.ts);
//   - THE BEAM'S STORM (`blow`): robe, cape, brim, hat and hair stream back from it, the hair out of its braids;
//   - her robe goes over with her when she rolls (`tuck`); her hat can sit crooked or be held (`crook`, `cock`);
//   - her right hand slides along the staff (`slide`); the staff's stone can go out before she does (`dim`); an orb drawn out of it (`orb`).
import type { Light } from '../engine/px';
import { Px } from '../engine/px';
import type { TailRoot } from '../engine/tails';
import { Sculpt } from '../dev/sculpt';
import { SPARK, edge, hash } from './kit';
import { MU_BENT, MU_BRIM, MU_CAPE, MU_HEM, MU_POINT, PLAIN_STAFF } from './mage_up';
import type { MuAround, MuFrame, MuSide, StaffAt } from './mage_up';
import { STAFF_DOWN, STAFF_UP } from './moves3';
import { eyesToward, girdle, mid, stage, tippedFrom } from './skin';
import type { Stage } from './skin';
import { about, add, cross, dot, len, lerp3, mul, norm, sub, trunkOf } from './skeleton';
import type { Build, Posed, Skeleton, V3 } from './skeleton';
import { WU_RIM, WU_SPIN, frame, turnedStage } from './warrior_up';

/** What hangs loose on her at a moment, and what her new moves tell the painter besides her bones. */
export interface Loose {
  /** Her robe's hem, her cape's hem, her hat's tip and her braids' ends: how far each is behind where it would hang (her own lengths). */
  robe: V3; cape: V3; tip: V3; hair: V3;
  /** Her robe's hem turned behind her hips (degrees), and flung out from her. */
  turn: number; out: number;
  /** The beam's storm in her face, 0 to 1; where the gusts have got to, in rounds. */
  blow: number; gust: number;
  tuck: number; crook: number; cock: number; slide: number; dim: number;
  /** An orb in her left hand (1: whole), and how much of its light still hangs on the staff's stone. */
  orb: number; pull: number;
}
export const STILL: Loose = { robe: [0, 0, 0], cape: [0, 0, 0], tip: [0, 0, 0], hair: [0, 0, 0], turn: 0, out: 0, blow: 0, gust: 0, tuck: 0, crook: 0, cock: 0, slide: 0, dim: 0, orb: 0, pull: 0 };

/** Room for a staff at arm's length and a robe in a storm: larger than the game's own canvas; her floor point is in its middle. */
export const MM_CANVAS = { w: 288, h: 224, ax: 144, ay: 152 };
const D = Math.PI / 180;
type RGB = readonly [number, number, number];
const hex = (s: string): RGB => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);

// ---------------------------------------------------------------------------------------------
// WHAT SHE IS MADE OF

export const enum M { Felt, Robe, Lining, Teal, TealIn, Hair, Skin, Boot, Sole, Glove, Hose, Belt, Steel, Wood, Cord, Gem, Glow, Patch, Oak, TealCord, Bone, PlumWood, Char, Ember, Iron, IceWood, Ice }
interface Stuff {
  /** Seven tones, the deepest first. */
  r: readonly RGB[];
  /** How strongly it turns from light to dark, and how light it is on the whole. */
  gain: number;
  lift: number;
  /** A glint: how square to it the light must stand, and which tone it is. */
  glint?: number;
  /** How much of her crystal's light it takes. */
  takes: number;
  /** How much a sliver of it counts for in a dot it shares (thin things keep their line). */
  w?: number;
  /** It burns: neither shadow nor crease darkens it. */
  burns?: boolean;
}
const st7 = (...s: string[]): readonly RGB[] => s.map(hex);
const MATS: Record<number, Stuff> = {
  // felt: soft, dull, the light sinks in; its lit side goes to a warm lilac
  [M.Felt]: { r: st7('#1d1240', '#301a62', '#4b2894', '#6d3cc0', '#9462ea', '#b88ef6', '#e2c4fa'), gain: 1.0, lift: 0.0, takes: 0.8 },
  // the robe's wool, a little deeper and bluer than the hat
  [M.Robe]: { r: st7('#170f38', '#28185a', '#3f2488', '#5c35b2', '#8354e0', '#a97cee', '#d4acf4'), gain: 1.05, lift: 0.07, takes: 0.5 },
  [M.Lining]: { r: st7('#120c2c', '#1b1140', '#281858', '#382270', '#4a2e88', '#5c3c9c', '#7450b0'), gain: 0.8, lift: -0.08, takes: 0.7 },
  [M.Teal]: { r: st7('#0e1838', '#113354', '#145670', '#187c8c', '#2fa2a4', '#62c4ba', '#a4dfcc'), gain: 1.0, lift: 0.01, takes: 0.45 },
  [M.TealIn]: { r: st7('#0c1230', '#0f2040', '#113250', '#144662', '#185c74', '#227486', '#368c98'), gain: 0.7, lift: -0.08, takes: 0.6 },
  [M.Hair]: { r: st7('#380a40', '#660f52', '#9c1a64', '#d82e7a', '#f25e94', '#ff92ae', '#ffd0d0'), gain: 1.15, lift: 0.02, takes: 0.5 },
  [M.Skin]: { r: st7('#43204a', '#74395a', '#ac6064', '#d68a74', '#f0b08e', '#fdd2ae', '#fff0d6'), gain: 0.9, lift: 0.28, takes: 0.28 },
  [M.Boot]: { r: st7('#21133e', '#3b2052', '#562c60', '#763f6e', '#94557e', '#ac708c', '#d2a0ac'), gain: 1.05, lift: 0.05, takes: 0.7 },
  [M.Sole]: { r: st7('#140b1e', '#20122a', '#2e1a34', '#40263e', '#563448', '#704854', '#8c6060'), gain: 0.8, lift: 0, takes: 0.4 },
  [M.Glove]: { r: st7('#1a0d2c', '#2e163e', '#46204c', '#642e5a', '#86446c', '#aa6484', '#d090a4'), gain: 1.05, lift: 0.02, takes: 0.9, w: 1.2 },
  [M.Hose]: { r: st7('#110e2a', '#1b183c', '#2a2652', '#3e3a6a', '#585286', '#7a74a4', '#a8a0c0'), gain: 0.9, lift: 0, takes: 0.6 },
  [M.Belt]: { r: st7('#1e0f20', '#381a28', '#5e2e2c', '#884a2e', '#b06e3e', '#d69c5c', '#f4d090'), gain: 1.1, lift: 0.04, glint: 0.97, takes: 0.7 },
  [M.Steel]: { r: st7('#171538', '#2b2a5a', '#4b4e86', '#767cb0', '#a8b0d2', '#dcdee8', '#fffaf0'), gain: 1.35, lift: 0.0, glint: 0.93, takes: 1.3 },
  [M.Wood]: { r: st7('#151236', '#241f58', '#373080', '#504aa6', '#726cc4', '#a09cdc', '#d4cced'), gain: 1.05, lift: 0.04, takes: 1.2, w: 1.5 },
  [M.Cord]: { r: st7('#1e0f20', '#40202a', '#6a3830', '#965a3a', '#c08450', '#e2b276', '#f8dca8'), gain: 1.0, lift: 0.06, takes: 0.8, w: 1.3 },
  [M.Gem]: { r: st7('#0b4a7c', '#0f78a4', '#18a8c4', '#34d8ec', '#86f2f4', '#d2fff8', '#ffffff'), gain: 1.25, lift: -0.17, takes: 0, w: 1.6, burns: true },
  [M.Glow]: { r: st7('#0f6c90', '#1490ac', '#1cb4cc', '#30d6e6', '#74f0f2', '#b8fff8', '#eafffc'), gain: 0.8, lift: 0.14, takes: 0.4, w: 1.7, burns: true },
  [M.Patch]: { r: st7('#1a1444', '#2a2266', '#40368a', '#5c50ac', '#8074c6', '#aaa0da', '#d6ccec'), gain: 1.0, lift: 0.02, takes: 0.8, w: 1.2 },
};
const OUTER = '#120f2c';
/** (what is only light, the streak and the sparks, has no line) */
const lined = (m: number): boolean => m >= 0 && m < 1000;
const STAFFS: Record<number, Stuff> = {
  [M.Oak]: { r: st7('#20122a', '#3e2230', '#663a2e', '#8f5a34', '#b88046', '#dcac6c', '#f6dca4'), gain: 1.05, lift: 0.02, takes: 0.9, w: 1.5 },
  [M.TealCord]: { r: MATS[M.Teal].r, gain: 1.0, lift: 0.08, takes: 0.8, w: 1.4 },
  [M.Bone]: { r: st7('#2c2348', '#4c3e6a', '#786a8e', '#a698ae', '#cfc4c8', '#eee4d8', '#fffaf0'), gain: 1.1, lift: 0.02, takes: 0.9, w: 1.5 },
  [M.PlumWood]: { r: st7('#21133e', '#3b2048', '#5a2f54', '#7e4664', '#a26478', '#c68c90', '#e8bcb0'), gain: 1.05, lift: 0.02, takes: 1, w: 1.5 },
  [M.Char]: { r: st7('#120d1a', '#1f1724', '#33262e', '#4c3a3c', '#6a5450', '#8e7468', '#b89c88'), gain: 1.05, lift: 0.02, takes: 1, w: 1.5 },
  [M.Ember]: { r: st7('#7a2a1c', '#a43c18', '#c8541c', '#e87424', '#ff9430', '#ffb84c', '#ffe08c'), gain: 0.8, lift: 0.05, takes: 0, w: 2, burns: true },
  [M.Iron]: { r: st7('#17152c', '#2a2842', '#44425e', '#62607c', '#84829a', '#aeacbc', '#e2dede'), gain: 1.25, lift: 0.02, glint: 0.94, takes: 1.2, w: 1.5 },
  [M.IceWood]: { r: st7('#0c1c3c', '#10345a', '#185a7c', '#2c869c', '#58b2b6', '#9cdcd0', '#e0f8ea'), gain: 1.05, lift: 0.02, takes: 0, w: 1.5 },
  [M.Ice]: { r: st7('#1c3470', '#2c5aa0', '#4a8ccc', '#7ebce8', '#b0e0f8', '#dcf6ff', '#ffffff'), gain: 1.3, lift: 0.1, glint: 0.95, takes: 0, w: 1.4 },
};
Object.assign(MATS, STAFFS);
/** What each of her other staffs is made of: its stuffs in the order art/staff_skins.ts names them, and what its grip is bound in. */
const STAFF_OF: Record<string, { mats: readonly M[]; wrap: M }> = {
  crook: { mats: [M.Oak, M.TealCord], wrap: M.Cord },
  ebb: { mats: [M.Bone, M.TealCord], wrap: M.TealCord },
  resonance: { mats: [M.PlumWood, M.Steel], wrap: M.Cord },
  rod: { mats: [M.Char, M.Iron], wrap: M.Cord },
  icicle: { mats: [M.IceWood, M.Ice], wrap: M.Cord },
  walkingstick: { mats: [M.Oak], wrap: M.Oak },
};
const CY_NEAR: RGB = hex('#5ceaf0');
const CY_FAR: RGB = hex('#1fa8c8');

/** The light, as the eye sees it: x to the right, y down, z toward the eye. */
const L: V3 = norm([-0.6, -0.62, 0.44]);
/** The cold light the floor throws back at her dark side, from low on the right: its planes stay apart from one another. */
const BOUNCE: V3 = norm([0.78, 0.25, 0.5]);
/** A length square to the eye is this many dots (art/skin.ts SEEN). */
const S = 2 / Math.sqrt(3);
/** How many times the picture's grain she is drawn at before she is settled. */
const SS = 4;

// ---------------------------------------------------------------------------------------------
// THE SOLID

interface Tri { a: number; b: number; c: number; na: V3; nb: V3; nc: V3; m: M; part: number; cast: number }
interface GridOpts {
  /** The stuff of its other side, for cloth (its rows running down, its columns round to her left). */
  back?: M;
  /** Its columns run round and close. */
  round?: boolean;
  /** 1 every piece flat, 0 all one smooth skin. */
  flat?: number;
  /** Lighter or darker at a corner of it (a share of the whole scale). */
  tint?: (i: number, j: number) => number;
  /** A piece of it of another stuff, or none at all (-1). */
  stuff?: (i: number, j: number) => M | -1;
  /** 1 it is seen and throws a shadow, 0 it is only seen, 2 it only throws one. */
  cast?: number;
}

class Solid {
  p: V3[] = [];
  k: number[] = [];
  tris: Tri[] = [];
  parts = new Map<string, number>();
  constructor(readonly st: Stage, readonly ax: number, readonly ay: number) {}
  part(name: string): number {
    let n = this.parts.get(name);
    if (n === undefined) this.parts.set(name, (n = this.parts.size));
    return n;
  }
  /** A point of the figure as the eye sees it, in the figure's own lengths. */
  see(q: V3): V3 {
    const [x, y] = this.st.at(q);
    return [(x - this.ax) / S, (y - this.ay) / S, this.st.near(q)];
  }
  grid(P: readonly V3[][], m: M, name: string, o: GridOpts = {}): void {
    const part = this.part(name);
    const R = P.length, C = P[0].length;
    const at = P.map((row) => row.map((q) => this.see(q)));
    const base = this.p.length;
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
      this.p.push(at[i][j]);
      this.k.push(o.tint ? o.tint(i, j) : 0);
    }
    const J = (j: number): number => (o.round ? (j + C) % C : clamp(j, 0, C - 1));
    const flat = o.flat ?? 0.5;
    // (outward: her space is right-handed, the eye's is not)
    const N = at.map((row, i) => row.map((_, j) => {
      let n: V3 = [0, 0, 0];
      const c = at[i][j];
      for (const [di, dj] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) {
        const i2 = i + di;
        if (i2 < 0 || i2 >= R || (!o.round && (j + dj < 0 || j + dj >= C))) continue;
        n = add(n, mul(cross(sub(at[i2][j], c), sub(at[i][J(j + dj)], c)), -di * dj));
      }
      return norm(n, [0, 0, 1]);
    }));
    for (let i = 0; i + 1 < R; i++) for (let j = 0; j < (o.round ? C : C - 1); j++) {
      const q: [number, number][] = [[i, j], [i + 1, j], [i + 1, J(j + 1)], [i, J(j + 1)]];
      const cell = o.stuff ? o.stuff(i, j) : m;
      if (cell === -1) continue;
      for (const t of [[0, 1, 2], [0, 2, 3]] as const) {
        const [a, b, c] = t.map((x) => q[x]);
        const A = at[a[0]][a[1]], B = at[b[0]][b[1]], K = at[c[0]][c[1]];
        const raw = mul(cross(sub(B, A), sub(K, A)), -1);
        if (len(raw) < 1e-7) continue;
        let f = norm(raw);
        const away = f[2] < 0;
        if (away) f = mul(f, -1);
        const lean = (n: V3): V3 => {
          const s = dot(n, f) < 0 ? mul(n, -1) : n;
          return norm(add(mul(f, flat), mul(s, 1 - flat)), f);
        };
        this.tris.push({ a: base + a[0] * C + a[1], b: base + b[0] * C + b[1], c: base + c[0] * C + c[1], na: lean(N[a[0]][a[1]]), nb: lean(N[b[0]][b[1]]), nc: lean(N[c[0]][c[1]]), m: away && o.back !== undefined ? o.back : cell, part, cast: o.cast ?? 1 });
      }
    }
  }
  /** Rings one after another: each a middle and two half-lines square to each other; shut at both ends. */
  tube(rings: readonly { c: V3; u: V3; v: V3; k?: number }[], n: number, m: M, name: string, o: GridOpts & { shape?: (a: number, i: number) => number; turn?: number } = {}): void {
    const P: V3[][] = [];
    const ring = (r: { c: V3; u: V3; v: V3 }, i: number, g: number): V3[] => Array.from({ length: n }, (_, j) => {
      const a = ((j + (o.turn ?? 0)) / n) * Math.PI * 2;
      const w = g * (o.shape ? o.shape(a, i) : 1);
      return add(r.c, add(mul(r.u, Math.cos(a) * w), mul(r.v, Math.sin(a) * w)));
    });
    P.push(ring(rings[0], 0, 0.01));
    rings.forEach((r, i) => P.push(ring(r, i, 1)));
    P.push(ring(rings[rings.length - 1], rings.length - 1, 0.01));
    const at = (i: number): number => clamp(i - 1, 0, rings.length - 1);
    const { tint, stuff } = o;
    this.grid(P, m, name, { ...o, round: true, tint: (i, j) => (rings[at(i)].k ?? 0) + (tint ? tint(at(i), j) : 0), stuff: stuff ? (i, j) => stuff(at(i), j) : undefined });
  }
  /** A rod along points, `r` thick at each, its first half-line toward `ref`. */
  rod(pts: readonly V3[], r: readonly number[], ref: V3, n: number, m: M, name: string, o: GridOpts & { shape?: (a: number, i: number) => number; ks?: readonly number[]; wide?: number } = {}): void {
    this.tube(pts.map((c, i) => {
      const d = norm(sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)]), [0, 0, -1]);
      const [, u, v] = frame(d, ref);
      return { c, u: mul(u, r[i]), v: mul(v, r[i] * (o.wide ?? 1)), k: o.ks?.[i] };
    }), n, m, name, o);
  }
  /** An egg. */
  egg(c: V3, ax3: readonly [V3, V3, V3], m: M, name: string, o: GridOpts & { n?: number; k?: number } = {}): void {
    const T = [-0.92, -0.6, 0, 0.6, 0.92];
    this.tube(T.map((t) => ({ c: add(c, mul(ax3[0], t)), u: mul(ax3[1], Math.sqrt(1 - t * t)), v: mul(ax3[2], Math.sqrt(1 - t * t)), k: o.k })), o.n ?? 8, m, name, o);
  }
  /** A block: its middle and three half-lines. */
  block(c: V3, [x, y, z]: readonly [V3, V3, V3], m: M, name: string, k = 0): void {
    this.tube([-1, 1].map((t) => ({ c: add(c, mul(z, t)), u: mul(x, Math.SQRT2), v: mul(y, Math.SQRT2), k })), 4, m, name, { flat: 1, turn: 0.5 });
  }
}

// ---------------------------------------------------------------------------------------------
// THE PAINTING

interface Buf { w: number; h: number; z: Float32Array; t: Int32Array; u: Float32Array; v: Float32Array }
function raster(o: Solid, w: number, h: number, at: Float64Array, seen: boolean): Buf {
  const B: Buf = { w, h, z: new Float32Array(w * h).fill(-1e9), t: new Int32Array(w * h).fill(-1), u: new Float32Array(w * h), v: new Float32Array(w * h) };
  for (let n = 0; n < o.tris.length; n++) {
    const t = o.tris[n];
    if (seen ? t.cast === 2 : t.cast === 0) continue;
    const ax = at[t.a * 3], ay = at[t.a * 3 + 1], az = at[t.a * 3 + 2];
    const bx = at[t.b * 3], by = at[t.b * 3 + 1], bz = at[t.b * 3 + 2];
    const cx = at[t.c * 3], cy = at[t.c * 3 + 1], cz = at[t.c * 3 + 2];
    const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    if (Math.abs(den) < 1e-9) continue;
    const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)), x1 = Math.min(w - 1, Math.floor(Math.max(ax, bx, cx) - 0.5));
    const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5)), y1 = Math.min(h - 1, Math.floor(Math.max(ay, by, cy) - 0.5));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5 - cx, py = y + 0.5 - cy;
      const u = ((by - cy) * px + (cx - bx) * py) / den, v = ((cy - ay) * px + (ax - cx) * py) / den;
      if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue;
      const z = u * az + v * bz + (1 - u - v) * cz, q = y * w + x;
      if (z <= B.z[q]) continue;
      B.z[q] = z; B.t[q] = n; B.u[q] = u; B.v[q] = v;
    }
  }
  return B;
}

/** Where her crystal burns, as the eye sees it, and how strongly. */
interface Lamp { at: V3; s: number; warm?: boolean }
const FIRE_NEAR: RGB = hex('#ffb45c');
const FIRE_FAR: RGB = hex('#c0602c');
/** What burns, gone cold: a dead stone, a thread with no light in it. */
const COLD: Partial<Record<M, readonly RGB[]>> = {
  [M.Gem]: st7('#1a1e4a', '#28306a', '#3c4686', '#5862a2', '#7a84be', '#a0a8d6', '#c4c8e8'),
  [M.Glow]: st7('#1c1c48', '#2a2c62', '#3c4080', '#525898', '#6c72b0', '#8c92c6', '#b0b4da'),
};
interface Settled { px: Px; z: Float32Array; stuff: Int32Array }

function settle(o: Solid, W: number, H: number, lamp: Lamp | null, out: number): Settled {
  const NP = o.p.length;
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (const p of o.p) {
    x0 = Math.min(x0, p[0] * S + o.ax); x1 = Math.max(x1, p[0] * S + o.ax);
    y0 = Math.min(y0, p[1] * S + o.ay); y1 = Math.max(y1, p[1] * S + o.ay);
  }
  x0 = clamp(Math.floor(x0) - 2, 0, W - 1); y0 = clamp(Math.floor(y0) - 2, 0, H - 1);
  x1 = clamp(Math.ceil(x1) + 2, x0 + 1, W); y1 = clamp(Math.ceil(y1) + 2, y0 + 1, H);
  const bw = x1 - x0, bh = y1 - y0, w = bw * SS, h = bh * SS;
  const at = new Float64Array(NP * 3);
  o.p.forEach((p, i) => { at[i * 3] = (p[0] * S + o.ax - x0) * SS; at[i * 3 + 1] = (p[1] * S + o.ay - y0) * SS; at[i * 3 + 2] = p[2]; });
  const B = raster(o, w, h, at, true);
  // (the light's own view of her, for her shadow on herself)
  const lx = norm(cross([0, 1, 0], L)), ly = cross(L, lx), LS = 4;
  let u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
  const lit = new Float64Array(NP * 3);
  o.p.forEach((p, i) => {
    const u = (lit[i * 3] = dot(p, lx)), v = (lit[i * 3 + 1] = dot(p, ly));
    lit[i * 3 + 2] = dot(p, L);
    u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v);
  });
  const sw = Math.ceil((u1 - u0) * LS) + 4, sh = Math.ceil((v1 - v0) * LS) + 4;
  for (let i = 0; i < NP; i++) { lit[i * 3] = (lit[i * 3] - u0) * LS + 2; lit[i * 3 + 1] = (lit[i * 3 + 1] - v0) * LS + 2; }
  const Sh = raster(o, sw, sh, lit, false);
  const half = norm(add(L, [0, 0, 1]));
  // her crystal stands at about this height over her nearest planes; how it falls off
  const px = new Px(W, H);
  const z = new Float32Array(W * H).fill(-Infinity);
  const stuff = new Int32Array(W * H).fill(-1);
  const partOf = new Int32Array(W * H).fill(-1);
  const tone = new Int8Array(W * H);
  const cyan = new Float32Array(W * H);
  const keys: number[] = [], sumW: number[] = [], sumK: number[][] = [], sumC: number[] = [], sumG: number[] = [], cnt: number[] = [], zs: number[] = [];
  for (let Y = 0; Y < bh; Y++) for (let X = 0; X < bw; X++) {
    keys.length = sumW.length = sumK.length = sumC.length = sumG.length = cnt.length = zs.length = 0;
    let all = 0;
    for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) {
      const q = (Y * SS + j) * w + X * SS + i, n = B.t[q];
      if (n < 0) continue;
      const t = o.tris[n], s = MATS[t.m], u = B.u[q], v = B.v[q], r = 1 - u - v;
      const key = t.part * 64 + t.m;
      let g = keys.indexOf(key);
      if (g < 0) {
        g = keys.length;
        keys.push(key); sumW.push(0); sumK.push([]); sumC.push(0); sumG.push(0); cnt.push(0); zs.push(0);
      }
      const N: V3 = norm([t.na[0] * u + t.nb[0] * v + t.nc[0] * r, t.na[1] * u + t.nb[1] * v + t.nc[1] * r, t.na[2] * u + t.nb[2] * v + t.nc[2] * r]);
      const P: V3 = [((X * SS + i + 0.5) / SS + x0 - o.ax) / S, ((Y * SS + j + 0.5) / SS + y0 - o.ay) / S, B.z[q]];
      const nl = dot(N, L);
      let sun = 1;
      if (!s.burns) {
        const a = Math.floor((dot(P, lx) - u0) * LS + 2 + N[0] * 0), b = Math.floor((dot(P, ly) - v0) * LS + 2);
        if (a >= 0 && b >= 0 && a < sw && b < sh && Sh.z[b * sw + a] > dot(P, L) + 0.75) sun = 0;
      }
      const diff = Math.max(0, nl) * (sun ? 1 : 0.2);
      // (the sky's own light from above, and a breath of violet from the floor)
      const up = -0.866 * N[1] + 0.5 * N[2];
      let k = 0.17 + 0.72 * diff + 0.13 * (0.5 + 0.5 * up) + (nl < 0 ? 0.06 * nl : 0) + (sun && nl > 0 ? 0 : 0.17 * Math.max(0, dot(N, BOUNCE)));
      k = 0.42 + (k - 0.42) * s.gain + s.lift + o.k[t.a] * u + o.k[t.b] * v + o.k[t.c] * r;
      if (s.glint !== undefined && sun && dot(N, half) > s.glint) sumG[g]++;
      if (lamp && s.takes > 0) {
        const to = sub(lamp.at, P), d = len(to);
        sumC[g] += (Math.max(0, dot(N, to) / d) * lamp.s * s.takes) / (1 + (d / 11) ** 2);
      }
      const wt = s.w ?? 1;
      sumW[g] += wt; sumK[g].push(k); cnt[g]++; zs[g] += B.z[q];
      all += wt;
    }
    // (a dot she fills nearly half of is hers)
    if (all < 7) continue;
    let g = 0;
    for (let i = 1; i < keys.length; i++) if (sumW[i] > sumW[g]) g = i;
    const q = (Y + y0) * W + X + x0, c = cnt[g], m = keys[g] % 64;
    z[q] = zs[g] / c; stuff[q] = m; partOf[q] = keys[g] >> 6;
    cyan[q] = sumC[g] / c;
    tone[q] = sumG[g] / c > 0.5 ? 9 : 0;
    // (kept for the creases, below)
    px.d[q * 4] = 0;
    // (the middle one of the places that are hers, art/anew_solid.ts: a plane stays one clean tone, an edge one clean line)
    K[q] = sumK[g].sort((a, b) => a - b)[c >> 1];
  }
  // THE DARK OF EVERY FOLD: how much of her stands before a dot, close by; then her seven tones, hard steps
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const q = y * W + x;
    if (stuff[q] < 0) continue;
    const s = MATS[stuff[q]];
    let occ = 0;
    if (!s.burns) for (let i = 0; i < 12; i++) {
      const X = x + AO[i][0], Y = y + AO[i][1];
      if (X < 0 || Y < 0 || X >= W || Y >= H || stuff[Y * W + X] < 0) continue;
      const dz = z[Y * W + X] - z[q];
      if (dz > 0.7 && dz < 9) occ += 1 / 12;
    }
    const v = clamp(K[q] - 0.3 * occ) * 6.999;
    tone[q] = tone[q] === 9 ? 6 : Math.floor(v);
  }
  const was = tone.slice();
  for (let y = y0 + 1; y < y1 - 1; y++) for (let x = x0 + 1; x < x1 - 1; x++) {
    const q = y * W + x;
    if (stuff[q] < 0) continue;
    // (no lone dots: one of a tone its own stuff has all round it in another takes that one)
    let same = -1, alike = true, n = 0;
    for (const j of [q - 1, q + 1, q - W, q + W]) {
      if (stuff[j] !== stuff[q] || partOf[j] !== partOf[q]) continue;
      n++;
      if (same < 0) same = was[j];
      else if (was[j] !== same) alike = false;
    }
    if (n >= 3 && alike && Math.abs(same - was[q]) < 3) tone[q] = same;
  }
  const lum = (m: number, t: number): number => { const c = MATS[m].r[t]; return 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]; };
  const done = tone.slice();
  // (her light goes out in three steps, as art/kit.ts lightsOut has it)
  const dead = out >= 0.85 ? 1 : out >= 0.55 ? 0.66 : out >= 0.25 ? 0.33 : 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const q = y * W + x;
    if (stuff[q] < 0) continue;
    let t = tone[q];
    // WHERE A PART ENDS IN FRONT OF ANOTHER: the one behind a tone darker; the deepest tone only where the two would run together
    if (!MATS[stuff[q]].burns) {
      let far = 0, near = -1;
      for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) {
        const X = x + i, Y = y + j;
        if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
        const r = Y * W + X;
        if (stuff[r] < 0 || (partOf[r] === partOf[q] && z[r] - z[q] < 4)) continue;
        if (z[r] - z[q] > far) { far = z[r] - z[q]; near = r; }
      }
      if (far > 0.8) {
        t = Math.max(0, t - 1);
        if (far > 1.6 && Math.abs(lum(stuff[near], done[near]) - lum(stuff[q], t)) < 26) t = Math.max(0, Math.min(t - 1, 1));
      }
    }
    let c = MATS[stuff[q]].r[t];
    const cold = dead > 0 ? COLD[stuff[q] as M] : undefined;
    if (cold) c = [0, 1, 2].map((i) => Math.round(c[i] + (cold[t][i] - c[i]) * dead)) as unknown as RGB;
    const g = cyan[q];
    if (g > 0.17) {
      const [to, a] = g > 0.4 ? [lamp?.warm ? FIRE_NEAR : CY_NEAR, 0.5] : [lamp?.warm ? FIRE_FAR : CY_FAR, 0.34];
      c = [0, 1, 2].map((i) => Math.round(c[i] + (to[i] - c[i]) * a)) as unknown as RGB;
    }
    px.d[q * 4] = c[0]; px.d[q * 4 + 1] = c[1]; px.d[q * 4 + 2] = c[2]; px.d[q * 4 + 3] = 255;
  }
  return { px, z, stuff };
}
const K = new Float32Array(MM_CANVAS.w * MM_CANVAS.h);
const AO = Array.from({ length: 12 }, (_, i) => {
  const a = i * 0.5236, r = i % 2 ? 2 : 4;
  return [Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r)] as const;
});

// ---------------------------------------------------------------------------------------------
// HER

const squareTo = (v: V3, w: V3): V3 => norm(sub(v, mul(w, dot(v, w))), [1, 0, 0]);
const bez = (a: V3, c: V3, b: V3, k: number): V3 => add(add(mul(a, (1 - k) * (1 - k)), mul(c, 2 * k * (1 - k))), mul(b, k * k));
const nearestOn = (p: V3, a: V3, b: V3): V3 => {
  const ab = sub(b, a);
  return add(a, mul(ab, clamp(dot(sub(p, a), ab) / (dot(ab, ab) || 1))));
};
/** Folds of cloth round her: ridges at these places (degrees, or a share of its width), 1 on a ridge and -1 in the hollow between two. */
function folds(x: number, at: readonly number[], round: number): number {
  let lo = -Infinity, hi = Infinity;
  for (const a of at) for (const w of round ? [-round, 0, round] : [0]) {
    if (a + w <= x) lo = Math.max(lo, a + w);
    else hi = Math.min(hi, a + w);
  }
  if (lo === -Infinity || hi === Infinity) return 0;
  // (a fold hangs over to one side: a long face and a short one)
  const t = (x - lo) / (hi - lo);
  return t < 0.62 ? 1 - (2 * t) / 0.62 : -1 + (2 * (t - 0.62)) / 0.38;
}

/** A frame of hers, with where her staff's head and foot are (dots from the floor point), and how near they are to the eye. */
/** Her solids alone, for the checks: her hat (the middle of its brim, how wide, its way up, its bend and its tip). */
export interface MmHat { c: V3; wide: number; up: V3; bend: V3; tip: V3; foot: number }
export const MM_HAT: { of: MmHat | null; only: boolean } = { of: null, only: false };
export interface MmFrame { px: Px; lights: Light[]; tails: TailRoot[]; ax: number; ay: number; head: V3; foot: V3; palm: V3; charge: { x: number; y: number; heat: number }; z: Float32Array; stuff: Int32Array }

const HEAD_K = 1.22, HEAD_UP = 0.6, BRIM_TIP = 18;
const PLEATS = [6, 47, 90, 131, 175, 217, 259, 312];
const CAPE_FOLDS = [34, 78, 122, 160, 200, 238, 282, 326];
/** Her cape's torn hem: how far each stretch of it hangs lower than the cloth it is cut from. */
const RAGS = [0.4, 2.2, 0.7, 1.5, 3.1, 0.6, 1.0, 2.8, 1.2, 0.2, 2.4, 3.3, 0.9, 1.7, 0.3, 2.9, 1.1, 2.1, 0.5, 3.2, 1.4, 0.7, 2.6, 0.9, 1.9, 0.3, 2.7, 1.2, 0.5, 2.0, 0.8, 1.4, 0.3];

/**
 * THE STREAK HER SWUNG STAFF'S HEAD LEAVES: light torn off the stone, not a ribbon: shreds side by side along the way it has come, each its
 * own length, the outer ones the longest, thinning and breaking up at their ends; white where they leave the stone, cyan, then deep.
 * As long and as wide as today's (art/mage_up.ts streakAt), and only when it has moved as far.
 */
function tornStreak(st: Stage, around: MuAround, tip3: V3, fire: boolean): void {
  const tr = around.trail;
  if (!tr || tr.length < 2 || len(sub(tr[0][1], tr[tr.length - 1][1])) <= 8) return;
  const fan = st.part(st.near(tip3) - 0.5);
  const tones = fire ? ['#fff0a0', '#ffc24a', '#ff8a2a', '#a8441c'] : ['#f2fffd', SPARK[3], SPARK[2], '#127c98'];
  const n = tr.length - 1;
  const SH = 36;
  for (let w = 0; w < SH; w++) {
    const long = (0.3 + 0.7 * (w / (SH - 1)) ** 0.8) * (0.6 + 0.4 * hash(w >> 1, 3, 41));
    const steps = 320;
    let bit = 0;
    for (let i = 1; i <= steps; i++) {
      const age = i / steps;
      if (age > long) break;
      const k = age * n, a = Math.min(n - 1, Math.floor(k));
      const from = lerp3(tr[a][0], tr[a + 1][0], k - a), to = lerp3(tr[a][1], tr[a + 1][1], k - a);
      const rel = age / long;
      // (torn: past the half of its length it comes in bits, each shorter than the last)
      if (i % 24 === 0) bit = hash(w >> 1, Math.floor(i / 24), 43);
      if (rel > 0.3 && bit < (rel - 0.2) * 1.05) continue;
      // (as wide as today's: half the staff's reach where it leaves the stone, drawn in to its tip behind)
      const inner = 0.55 + 0.42 * age ** 0.7;
      const [x, y] = st.at(lerp3(from, to, (inner + ((1 - inner) * w) / (SH - 1) - 0.5) * 2));
      const c = tones[Math.min(3, Math.floor(rel * 3.2 + ((w >> 1) % 3) * 0.35))];
      fan.put(Math.floor(x), Math.floor(y), c, fan.near);
      if (rel < 0.5) fan.put(Math.floor(x), Math.floor(y) + 1, c, fan.near);
    }
  }
}

/** (as mage_anew.ts paintMageAnew; `loose`: what hangs loose; `size`: a larger canvas where a move needs one) */
export function paintMageMoves(s: Skeleton, q: Posed, side: MuSide, B: Build, loose: Loose, around: MuAround = {}, rim: string | null = WU_RIM): MmFrame {
  const { spin, camera: view } = WU_SPIN[side];
  const ax = MM_CANVAS.ax, ay = MM_CANVAS.ay;
  const raw = stage(view, ax, ay, MM_CANVAS);
  const st = turnedStage(raw, spin);
  const o = new Solid(st, ax, ay);
  const eye: V3 = st.eye;
  const s0 = s;
  const [ribs, belly, pel] = trunkOf(B, s);
  const [cf, cl, cu] = s.chest;
  const [hf, hl, hu] = s.hips;
  const wind = around.wind ?? 0, blow = loose.blow;
  const gustAt = (k: number): number => Math.sin((loose.gust + k) * Math.PI * 2);
  const gale = Math.max(0, q.gale);
  const [aS, aE, aW] = B.armR;
  const [lH, lK, lA] = B.legR;
  const p3 = s.point;
  const UP3 = STAFF_UP + loose.slide, DOWN3 = STAFF_DOWN - loose.slide;

  // ---- HER LEGS: dark hose; tall boots of soft plum leather, slouched at the ankle, a deep cuff turned down below the knee, a heel ----
  let cuffZ = 0;
  const nearLeg = st.near(s.kneeL) >= st.near(s.kneeR) ? 'L' : 'R';
  for (const sd of ['L', 'R'] as const) {
    const [hip, knee, ankle, heel, toe] = sd === 'L' ? [s.hipL, s.kneeL, s.ankleL, s.heelL, s.toeL] : [s.hipR, s.kneeR, s.ankleR, s.heelR, s.toeR];
    const fd = norm(sub(toe, heel));
    const td = norm(sub(knee, hip)), sh = norm(sub(ankle, knee));
    const tf = squareTo(fd, td), sf = squareTo(fd, sh), so = norm(cross(sh, sf));
    o.rod([hip, lerp3(hip, knee, 0.4), lerp3(hip, knee, 0.85), knee, lerp3(knee, ankle, 0.14)], [lH, lH * 0.98, lK + 0.3, lK + 0.15, lK], tf, 8, M.Hose, `leg${sd}`, { flat: 0.6 });
    // the shaft: (how far down the shin, how far before and behind it, how wide, lighter or darker)
    const shaft: [number, number, number, number, number][] = [
      [0.1, lK + 0.45, -lK - 0.55, lK + 0.55, 0],
      [0.36, lK + 0.15, -lK - 0.9, lK + 0.45, 0],
      [0.62, lA + 0.6, -lA - 0.65, lA + 0.5, 0.02],
      [0.72, lA + 0.95, -lA - 0.75, lA + 0.75, 0.13],
      [0.79, lA + 0.3, -lA - 0.35, lA + 0.3, -0.26],
      [0.88, lA + 0.5, -lA - 0.45, lA + 0.4, 0],
      [1.0, lA + 0.6, -lA - 0.5, lA + 0.45, 0],
    ];
    o.tube(shaft.map(([t, f, b, w, k]) => ({ c: add(lerp3(knee, ankle, t), mul(sf, (f + b) / 2)), u: mul(sf, (f - b) / 2 + 0.1), v: mul(so, w + 0.1), k })), 10, M.Boot, `boot${sd}`, { flat: 0.75 });
    // the cuff: the leather turned down, wider at its lower edge, dipped behind the knee and cut to a point before it
    {
      const N = 14;
      const c0 = lerp3(knee, ankle, 0.05);
      const ring = (g: number, drop: number, pt: number): V3[] => Array.from({ length: N }, (_, j) => {
        const a = (j / N) * Math.PI * 2;
        return add(add(c0, mul(sh, drop + pt * Math.max(0, Math.cos(a)) ** 3 - 0.5 * Math.max(0, -Math.cos(a)))), add(mul(sf, Math.cos(a) * (lK + 0.15 + g)), mul(so, -Math.sin(a) * (lK + 0.15 + g))));
      });
      o.grid([ring(0.1, 0.3, -0.5), ring(0.75, -0.1, -0.5), ring(1.15, 1.2, 0.2), ring(1.3, 2.5, 0.9)], M.Boot, `cuff${sd}`, { round: true, back: M.Sole, flat: 0.6, tint: (i) => [0, 0.04, 0, 0.26][i] });
    }
    if (sd === nearLeg) cuffZ = lerp3(knee, ankle, 0.06)[2];
    // the foot, heel to toe: (how far along, half its width, how high it stands, how high its underside is)
    const fu0 = norm(cross(cross(fd, [0, 0, 1]), fd), [0, 0, 1]);
    const fu = fu0[2] < 0 ? mul(fu0, -1) : fu0;
    const fs = norm(cross(fu, fd));
    const long = len(sub(toe, heel));
    const foot: [number, number, number, number][] = [
      [-0.45, 1.05, 2.9, 0.2], [0.1, 1.55, 4.2, 0], [0.24, 1.55, 4.3, 0], [0.42, 1.5, 3.7, 0.5], [0.6, 1.75, 2.9, 0.25], [0.78, 1.85, 2.4, 0], [0.92, 1.55, 2.0, 0.05], [1.04, 0.95, 1.45, 0.35],
    ];
    const prof = (a: number): [number, number] => [Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.75, (Math.sin(a) > 0 ? Math.sin(a) : Math.sin(a) < -0.3 ? -1 : Math.sin(a) * 3)];
    const N = 12;
    const F = foot.map(([t, w, hi, lo]) => Array.from({ length: N }, (_, j): V3 => {
      const [cx, cy] = prof((j / N) * Math.PI * 2);
      const m = lo + (hi - lo) * 0.4;
      const P = add(add(heel, mul(fd, t < 0 ? t : t * long)), add(mul(fs, cx * (w + 0.12) * (cy > 0 ? 1 - 0.25 * cy : 1)), mul(fu, cy > 0 ? m + (hi - m) * cy : m + (m - lo) * cy)));
      return P[2] < 0.02 ? [P[0], P[1], 0.02] : P;
    }));
    F.unshift(F[0].map(() => add(add(heel, mul(fd, -0.5)), mul(fu, 1.4))));
    F.push(F[0].map(() => add(add(toe, mul(fd, 0.5)), mul(fu, 0.8))));
    // (its sole a line of dark leather; its toe scuffed pale; a crease where it bends at the ball)
    o.grid(F, M.Boot, `boot${sd}`, { round: true, flat: 0.5, stuff: (_, j) => (j >= 7 && j <= 10 ? M.Sole : M.Boot), tint: (i, j) => (j >= 7 ? -0.1 : i >= 7 ? 0.05 : i === 6 ? -0.05 : i === 5 ? -0.24 : -0.1) });
  }

  // ---- HER BODICE: purple cloth cut close over her ribs, a seam down each side of its front, closed on a line of light ----
  {
    const N = 26;
    const soft = (r: { c: V3; u: V3; v: V3 }, k = 0, bust = 0): { c: V3; u: V3; v: V3; k: number; bust: number } => ({ ...r, k, bust });
    const rs = [
      soft(girdle(pel, -0.45, 1.0)), soft(girdle(pel, 0.1, 0.95)), soft(girdle(pel, 0.7, 0.85)), soft(girdle(belly, -0.05, 0.5), -0.05), soft(girdle(ribs, -0.66, 0.75)),
      soft(girdle(ribs, -0.3, 0.55), -0.03, 0.55), soft(girdle(ribs, 0.0, 0.5), 0.03, 1.2), soft(girdle(ribs, 0.32, 0.5), 0.04, 0.75), soft(girdle(ribs, 0.62, 0.9)), soft(girdle(ribs, 0.86, 1.4)),
    ];
    const P = rs.map((r) => Array.from({ length: N }, (_, j): V3 => {
      const a = ((j + 0.5) / N) * Math.PI * 2;
      const deg = Math.min(a, Math.PI * 2 - a) / D;
      const b = r.bust * Math.max(0, 1 - ((deg - 34) / 40) ** 2) - r.bust * 0.25 * Math.max(0, 1 - deg / 12);
      return add(add(r.c, mul(r.u, Math.cos(a))), add(mul(r.v, Math.sin(a)), mul(cf, b)));
    }));
    P.push(P[0].map(() => add(s.neck, mul(cu, 0.2))));
    const col = (j: number): number => Math.min(j, N - 1 - j);
    o.grid(P, M.Robe, 'trunk', { round: true, flat: 0.45, stuff: (i, j) => (j === N - 1 && i > 0 && i < 9 ? M.Glow : M.Robe), tint: (i, j) => rs[Math.min(i, 9)].k + (col(j) === 0 ? 0.1 : col(j) === 1 ? 0.04 : col(j) === 4 && i > 2 ? -0.16 : 0) });
  }

  // ---- HER ROBE BELOW THE BELT: one sheet of the same cloth hung from her hips in eight deep pleats, its hem a band of light. It hangs
  // plumb, clears both thighs wherever they are, and is left behind by her going (the sums of art/mage_up.ts, on a finer cloth) ----
  const hipMid = mid(s.hipL, s.hipR);
  // (HER ROBE GOES OVER WITH HER: tucked, its own up is her hips' up and not the world's; everything of it is worked out there and turned back)
  const over3 = norm(cross(hu, [0, 0, 1]), [1, 0, 0]), lean3 = (Math.acos(clamp(hu[2], -1, 1)) / D) * loose.tuck;
  const inR = (p: V3): V3 => (lean3 < 0.01 ? p : add(hipMid, about(sub(p, hipMid), over3, lean3)));
  const outR = (p: V3): V3 => (lean3 < 0.01 ? p : add(hipMid, about(sub(p, hipMid), over3, -lean3)));
  const dirR = (v: V3): V3 => (lean3 < 0.01 ? v : about(v, over3, lean3));
  const hemZ = Math.max(loose.tuck > 0.3 ? -99 : 3.2, hipMid[2] - B.thigh * MU_HEM);
  {
    const s = { hipL: inR(s0.hipL), hipR: inR(s0.hipR), kneeL: inR(s0.kneeL), kneeR: inR(s0.kneeR), ankleL: inR(s0.ankleL), ankleR: inR(s0.ankleR) };
    const hf = dirR(s0.hips[0]), hl = dirR(s0.hips[1]);
    const f = norm([hf[0], hf[1], 0], [1, 0, 0]);
    const l = norm([hl[0], hl[1], 0], [0, 1, 0]);
    const C = 48;
    const inG = (r: { c: V3; u: V3; v: V3 }): { c: V3; u: V3; v: V3 } => ({ c: inR(r.c), u: dirR(r.u), v: dirR(r.v) });
    const waistRing = inG(girdle(pel, 0.62, 1.15)), hipRing = inG(girdle(pel, -0.1, 1.5));
    const centre: V3 = [hipMid[0], hipMid[1], 0];
    const waistZ = waistRing.c[2];
    const drop0 = Math.max(1, waistZ - hemZ);
    const thighR = (k: number): number => lH + 0.1 + (lK + 0.02 - lH) * k;
    const legs = [[s.hipL, s.kneeL], [s.hipR, s.kneeR]] as const;
    const outs = Array.from({ length: C }, (_, i): V3 => norm(add(mul(f, Math.cos((i / C) * 2 * Math.PI)), mul(l, Math.sin((i / C) * 2 * Math.PI))), f));
    const need = outs.map((out3, i) => {
      const a = (i / C) * 2 * Math.PI;
      const base = Math.hypot((B.pelvisDeep + 2.0) * Math.cos(a), (B.pelvisHalf + 2.4) * Math.sin(a));
      let out = base, lift = hemZ;
      for (const [hip, knee] of legs) for (const k of [0.25, 0.45, 0.65, 0.85, 1]) {
        const pt = lerp3(hip, knee, k);
        if (pt[2] < hemZ - 1.5) continue;
        const rel: V3 = [pt[0] - centre[0], pt[1] - centre[1], 0];
        const radial = dot(rel, out3), acr = Math.abs(dot(rel, [-out3[1], out3[0], 0]));
        if (acr >= 2.6 + lH) continue;
        const rk = thighR(k);
        out = Math.max(out, radial + rk + 1.0 - acr * 0.12);
        const along = Math.hypot(Math.max(0, radial + rk - (base - 2.0)), Math.max(0, waistZ - (pt[2] + rk)));
        const up = pt[2] + rk - Math.max(1.3, drop0 * 1.3 - along) - acr * 0.35;
        if (up > hemZ + 0.8) lift = Math.max(lift, up);
      }
      return { out, lift };
    });
    const ease = (v: number[]): number[] => {
      let w = v;
      for (let n = 0; n < 14; n++) w = w.map((x, i) => Math.max(v[i], 0.5 * x + 0.25 * w[(i + C - 1) % C] + 0.25 * w[(i + 1) % C]));
      return w;
    };
    // (and drawn taut from one thigh to the other, most of the way: cloth does not go in between them)
    const own = ease(need.map((n) => n.out));
    const taut = own.map((v, i) => {
      let best = v;
      for (let a = 1; a < C / 2; a++) for (let b = 1; a + b < C / 2; b++) {
        const A = own[(i + a) % C], Z = own[(i - b + C) % C], wa = (a / C) * 2 * Math.PI, wb = (b / C) * 2 * Math.PI;
        best = Math.max(best, (A * Z * Math.sin(wa + wb)) / (A * Math.sin(wa) + Z * Math.sin(wb)));
      }
      return best;
    });
    const hemR = taut.map((v, i) => {
      // (and round: before her it falls as one bow, not as two)
      let wide = 0;
      for (let a = -8; a <= 8; a++) wide = Math.max(wide, taut[(i + a + C) % C] - Math.abs(a) * 0.22);
      return Math.max(v, wide);
    }), hemUp = ease(need.map((n) => hemZ + Math.max(0, n.lift - hemZ - 1.8)));
    const over = (p: V3, out3: V3, room: number): V3 => {
      let r = p;
      for (const [hip, knee] of legs) {
        const ab = sub(knee, hip);
        const k = clamp(dot(sub(r, hip), ab) / (dot(ab, ab) || 1));
        const c = add(hip, mul(ab, k));
        const d = sub(r, c), dd = len(d), want = thighR(k) + room;
        if (dd >= want) continue;
        const a3 = norm(ab, [0, 0, -1]);
        const bias = add(add(mul(out3, 0.6), [0, 0, 0.8] as V3), dd > 1e-3 ? mul(d, 0.5 / dd) : ([0, 0, 0] as V3));
        r = add(c, mul(norm(sub(bias, mul(a3, dot(bias, a3))), out3), want));
      }
      // (and off her shins and boots, pushed out on its own side)
      for (const [knee, ankle] of [[s.kneeL, s.ankleL], [s.kneeR, s.ankleR]] as const) {
        const c = nearestOn(r, knee, ankle), d = sub(r, c), dd = len(d), want = lK + 1.9 + room * 0.5;
        if (dd < want) r = add(c, mul(norm(dd > 1e-3 ? add(mul(d, 1 / dd), mul(out3, 0.4)) : out3), want));
      }
      return r;
    };
    const fold = outs.map((_, i) => folds((i / C) * 360 + 2 * Math.sin((wind + i / C) * Math.PI * 2), PLEATS, 360));
    const rows = 7;
    const G: V3[][] = Array.from({ length: rows + 2 }, () => []);
    for (let i = 0; i < C; i++) {
      const a = (i / C) * 2 * Math.PI, w = fold[i];
      const ring = (r: { c: V3; u: V3; v: V3 }, more: number): V3 => add(r.c, add(mul(norm(r.u), Math.cos(a) * (len(r.u) + more)), mul(norm(r.v), Math.sin(a) * (len(r.v) + more))));
      const R = hemR[i] + 0.8 + w * 1.05 + Math.sin((wind + (i / C) * 2) * Math.PI * 2) * 0.3;
      // (the storm: behind her it billows out and up, before her it is pressed back on her legs; never the same twice round)
      const behind = Math.max(0, -Math.cos(a)), gust = 1 + 0.24 * gustAt(i / 17) + 0.16 * gustAt(i / 7 + 0.3);
      const blown: V3 = blow > 0 ? add(mul(f, -blow * (2.6 + 12.5 * behind) * gust), [0, 0, blow * 7.5 * behind ** 1.4 * gust]) : [0, 0, 0];
      const o3 = about(outs[i], [0, 0, 1], loose.turn), late = dirR(loose.robe);
      // (cloth does not grow: what goes out over a wide stride is missing at its hem)
      const taken = Math.min(8, Math.max(0, R - 9.5) * 0.72);
      const hem = add([centre[0] + o3[0] * (R + loose.out), centre[1] + o3[1] * (R + loose.out), hemUp[i] - 0.3 * w + loose.out * 0.55 + taken] as V3, add(add(late, blown), mul(outs[i], gale * 0.4 * behind)));
      const band = add(hem, [0, 0, 1.0]);
      const hipP = ring(hipRing, 0.35 + 0.35 * w);
      const top = lerp3(hipP, band, 0.12);
      G[0].push(ring(waistRing, 0.1 + 0.15 * w));
      for (let r = 1; r <= rows; r++) {
        const t = (r - 1) / (rows - 1);
        // (the cloth stands off her a little as it falls: a bell, not a cone)
        const p = add(lerp3(top, band, t), add(mul(outs[i], Math.sin(t * Math.PI) * 0.45), mul(add(late, blown), t ** 1.6 - t)));
        G[r].push(over(p, outs[i], 0.9 + 0.5 * t));
      }
      G[rows + 1].push(add(G[rows][i], sub(hem, band)));
      for (let r = 0; r < rows + 2; r++) { const p = outR(G[r][i]); G[r][i] = p[2] < 0.5 ? [p[0], p[1], 0.5] : p; }
    }
    o.grid(G, M.Robe, 'skirt', {
      round: true, back: M.Lining, flat: 0.62,
      stuff: (i) => (i === rows ? M.Glow : M.Robe),
      tint: (i, j) => {
        const down = Math.min(1, i / 4);
        // (gathered dark under the belt; a hollow is dark, a ridge has its line of light; a worn dark line over the band)
        return (i === 0 ? -0.16 : 0) + (fold[j] < -0.45 ? -0.13 * down : fold[j] > 0.75 ? 0.1 * down : 0) + (i >= rows ? 0.04 * fold[j] : 0);
      },
    });
  }

  // ---- HER BELT: broad brown leather, its edges worn pale, a buckle of light, its tongue hanging; a pouch at her right hip ----
  const beltRing = girdle(pel, 0.75, 1.25);
  {
    const u0 = norm(beltRing.u), v0 = norm(beltRing.v), ru = len(beltRing.u) + 0.75, rv = len(beltRing.v) + 0.75;
    o.tube([[-1.45, -0.1, 0.12], [-1.2, 0.25, 0.1], [0, 0.3, 0], [1.15, 0.2, 0.14], [1.45, -0.15, 0.1]].map(([h2, g, k]) => ({ c: add(beltRing.c, mul(hu, h2)), u: mul(u0, ru + g), v: mul(v0, rv + g), k })), 16, M.Belt, 'belt', { flat: 0.6 });
    const at = add(beltRing.c, mul(u0, ru + 0.55));
    o.block(at, [mul(hl, 1.25), mul(hu, 1.25), mul(hf, 0.3)], M.Glow, 'buckle', 0.12);
    o.block(add(at, mul(hf, 0.25)), [mul(hl, 0.45), mul(hu, 0.45), mul(hf, 0.2)], M.Belt, 'buckleIn', -0.3);
    // (the tongue, over the robe, to her left of the buckle)
    const t0 = add(beltRing.c, add(mul(u0, ru * 0.93 + 0.5), mul(v0, rv * 0.42)));
    o.rod([add(t0, mul(hu, 0.6)), add(t0, add(mul(hu, -2.4), mul(hf, 0.9))), add(t0, add(mul(hu, -5.2), mul(hf, 1.5)))], [0.45, 0.45, 0.3], hf, 4, M.Belt, 'tongue', { flat: 1, wide: 2.0, ks: [0, 0.04, 0.14] });
    const pc = add(beltRing.c, add(mul(hf, 1.2), add(mul(hl, -(rv + 1.0)), mul(hu, -2.4))));
    o.tube([[-2.1, 0.75, -0.06], [-1.5, 1.1, 0], [0.4, 1.0, 0], [1.5, 0.8, 0]].map(([h2, g, k]) => ({ c: add(pc, mul(hu, h2)), u: mul(hf, 2.0 * g), v: mul(hl, 1.35 * g), k })), 8, M.Boot, 'pouch', { flat: 0.8, turn: 0.5 });
    o.tube([[-0.2, 0.95, 0.16], [0.9, 1.12, 0.1], [1.7, 0.9, 0.12]].map(([h2, g, k]) => ({ c: add(pc, mul(hu, h2)), u: mul(hf, 2.15 * g), v: mul(hl, 1.6 * g), k })), 8, M.Belt, 'flap', { flat: 0.8, turn: 0.5 });
  }

  // ---- HER ARMS: a sleeve set in at the shoulder, full above the elbow and drawn in creases there; steel plates on her forearm, strapped;
  // gloves of plum leather ----
  /** A hand closed round a line `along` through its middle, its back toward `from`. */
  const hand = (sd: 'L' | 'R', at: V3, along: V3, from: V3, fist: boolean): void => {
    const w = squareTo(sub(from, at), along);
    // (which way its fingers go round: a right hand's thumb is on the other side from a left's)
    const t = mul(norm(cross(along, w)), sd === 'R' ? 1 : -1);
    const P = (a: number, b: number, c: number): V3 => add(at, add(mul(along, a), add(mul(t, b), mul(w, c))));
    const g = fist ? 0.75 : 1;
    // the back of the hand, and its wrist
    o.tube([[-1.75, 0.8, -0.04], [-0.6, 1.05, 0], [0.9, 1.05, 0.04], [1.85, 0.75, 0.02]].map(([a, r, k]) => ({ c: P(a, 0.35 * g, 1.05 * g), u: mul(t, 1.45 * r), v: mul(w, 1.05 * r), k })), 8, M.Glove, `hand${sd}`, { flat: 0.7 });
    // four fingers round it, a knuckle to each: light, dark, light, dark
    for (let i = 0; i < 4; i++) {
      const a = -1.55 + i * 1.02;
      o.rod([P(a, 1.2 * g, 0.9 * g), P(a, 1.75 * g, -0.1), P(a, 1.05 * g, -1.35 * g), P(a * 0.95, -0.35 * g, -1.45 * g)], [0.62, 0.7, 0.62, 0.5], along, 6, M.Glove, `fing${sd}`, { flat: 0.6, ks: i % 2 ? [-0.1, -0.12, -0.12, -0.1] : [0.08, 0.14, 0.08, 0] });
    }
    // the thumb, across them
    o.rod([P(0.9, -0.7 * g, 1.0 * g), P(1.7, -1.5 * g, 0.1), P(1.75, -0.7 * g, -1.4 * g)], [0.75, 0.7, 0.55], along, 6, M.Glove, `thumb${sd}`, { flat: 0.6, ks: [0, 0.1, 0.06] });
  };
  for (const sd of ['L', 'R'] as const) {
    const [sh, el, ha] = sd === 'L' ? [s.shoulderL, s.elbowL, s.handL] : [s.shoulderR, s.elbowR, s.handR];
    const out = mul(cl, sd === 'L' ? 1 : -1);
    const ud = norm(sub(el, sh)), fd = norm(sub(ha, el), cf);
    // (which way its elbow points: the creases are on the other side)
    const point = squareTo(sub(ud, fd), ud);
    const root = add(sh, mul(out, -1.4));
    o.rod([root, add(sh, mul(ud, 0.3)), lerp3(sh, el, 0.28), lerp3(sh, el, 0.55), lerp3(sh, el, 0.74), lerp3(sh, el, 0.88), add(el, mul(point, 0.15)), add(el, mul(fd, 1.3)), add(el, mul(fd, 2.1))],
      [aS - 0.3, aS + 0.05, aS + 0.35, aE + 0.7, aE + 0.95, aE + 0.5, aE + 0.75, aE + 0.75, aE + 0.35], point, 9, M.Robe, `arm${sd}`,
      { flat: 0.7, ks: [0, 0.05, 0, 0, 0.05, -0.13, 0.04, 0.1, -0.05], shape: (a, i) => (i === 4 || i === 6 ? 1 + 0.08 * Math.cos(a * 3) : 1) });
    // the vambrace: flat plates round her forearm, a ridge down its outside, its two edges rolled; dark leather straps show between
    const [, fb0] = frame(fd, squareTo(sub(el, lerp3(sh, ha, 0.5)), fd));
    const F = (t: number): V3 => lerp3(el, ha, t);
    o.rod([F(0.2), F(0.24), F(0.3), F(0.46), F(0.5), F(0.54), F(0.72), F(0.79), F(0.83)], [aE + 0.5, aE + 1.05, aE + 0.75, aW + 0.85, aW + 0.62, aW + 0.8, aW + 0.55, aW + 0.85, aW + 0.4], fb0, 7, M.Steel, `vamb${sd}`,
      { flat: 1, ks: [0.05, 0.1, 0, 0, -0.35, 0.02, 0, 0.12, -0.1], shape: (a) => 1 + 0.14 * Math.max(0, Math.cos(a)) ** 4 });
    const onStaff = len(sub(ha, nearestOn(ha, add(s.handR, mul(p3, -DOWN3)), add(s.handR, mul(p3, UP3))))) < 1.2;
    o.rod([F(0.8), F(0.93), add(ha, mul(fd, 0.2))], [aW + 0.35, aW + 0.35, aW + 0.2], fb0, 7, M.Glove, `hand${sd}`, { flat: 0.6 });
    if (onStaff) hand(sd, ha, p3, el, false);
    else hand(sd, ha, norm(cross(fd, squareTo(cl, fd))), el, true);
  }

  // ---- HER CAPE: ragged teal cloth thrown over her shoulders, gathered at the neck, open in front from a clasp at her throat; five deep folds
  // down her back; its hem torn, its worn edge pale (the sums of art/mage_up.ts, on a finer cloth) ----
  {
    const C = 45, OPEN = 34;
    const c0 = add(s.neck, mul(cu, 0.5)), c1 = add(s.neck, mul(cu, -0.9));
    // (it is never thrown up over her face)
    const late = add(loose.cape, mul(cf, -Math.max(0, dot(loose.cape, cf) - 1.2)));
    const sway = add(add(late, mul(cl, Math.sin((wind + 0.1) * Math.PI * 2) * 0.3 + blow * 0.9 * gustAt(0.2))), add(mul(cf, -gale * 0.9 * (1 - blow) - blow * (7.2 + 1.5 * gustAt(0.45))), mul(cu, blow * (4.4 + 1.2 * gustAt(0.1)))));
    const c2 = add(add(s.neck, mul(cu, -MU_CAPE)), sway);
    const r0 = [B.ribDeep * 0.8 + 0.5, 3.0], r1 = [B.ribDeep + 1.4, B.shoulderHalf + aS + 0.85], r2 = [B.ribDeep + 2.0, B.shoulderHalf + aS + 1.3];
    const at = (c: V3, r: number[], deg: number, more: number): V3 => add(c, add(mul(cf, Math.cos(deg * D) * (r[0] + more)), mul(cl, Math.sin(deg * D) * (r[1] + more))));
    const clear = (p: V3, room: number): V3 => {
      let r = p;
      for (const [sh, el] of [[s.shoulderL, s.elbowL], [s.shoulderR, s.elbowR]] as const) {
        const c = nearestOn(r, sh, el), d = sub(r, c), dd = len(d), want = aS + 0.7 + room;
        if (dd < want) r = add(c, mul(dd > 1e-3 ? mul(d, 1 / dd) : cu, want));
      }
      return r;
    };
    const G: V3[][] = Array.from({ length: 8 }, () => []);
    const fold: number[] = [];
    for (let i = 0; i < C; i++) {
      const deg = OPEN + (i * (360 - 2 * OPEN)) / (C - 1);
      const w = folds(deg, CAPE_FOLDS, 0);
      fold.push(w);
      const e = Math.max(0, 1 - Math.min(i, C - 1 - i) / 2) * 0.6, back = Math.max(0, -Math.cos(deg * D));
      const a = add(at(c0, r0, deg, 0.3 * back), mul(cu, -1.7 * back ** 1.5));
      const b = clear(at(c1, r1, deg, 0.1 + w * 0.3 - e * 0.3), 0.5 + 0.2 * w);
      const c = clear(add(at(c2, r2, deg, 0.2 + w * 0.9 - e), [0, 0, -1.9 * back]), 0.85 + 0.6 * w);
      // (torn: a tooth of cloth, a notch, a tooth, none like the next)
      const rag = RAGS[i % RAGS.length] * 1.3 * (0.75 + 0.35 * back) + 0.35 * Math.sin((wind + i / 9) * Math.PI * 2);
      const out3 = norm(sub([c[0], c[1], 0], [s.neck[0], s.neck[1], 0]), cf);
      // (in the storm its torn edge streams out flat behind her, each rag its own way)
      const whip = 0.5 + 0.5 * gustAt(i * 0.37);
      const rags: V3 = blow > 0 ? add(mul(cf, -blow * back * (3.2 + 2.6 * whip + rag * 0.5)), mul(cu, blow * back * (rag * 0.9 + 1.6 * whip))) : [0, 0, 0];
      const h = clear(add(c, add(add([0, 0, -rag], mul(out3, 0.12 * rag)), add(rags, mul(late, 0.22)))), 0.8 + 0.6 * w);
      // (a roll of it round her neck, standing a little)
      G[0].push(add(a, mul(cu, -0.3)));
      G[1].push(add(a, add(mul(cu, 0.35), mul(sub(b, a), 0.12))));
      G[2].push(clear(add(lerp3(a, b, 0.38), mul(cu, 0.35)), 0.35));
      G[3].push(clear(add(lerp3(a, b, 0.72), mul(cu, 0.45)), 0.45));
      G[4].push(b);
      G[5].push(clear(lerp3(b, c, 0.5), 0.7 + 0.45 * w));
      G[6].push(c);
      G[7].push(h);
    }
    o.grid(G, M.Teal, 'cape', { back: M.TealIn, flat: 0.6, tint: (i, j) => {
      const d = clamp((i - 1) / 4);
      return (i === 0 ? -0.15 : i === 1 ? 0.1 : i === 2 ? -0.08 : 0) + (fold[j] < -0.3 ? -0.3 * d : fold[j] > 0.55 ? 0.05 * d : -0.1 * d) + (i === 7 ? 0.2 : 0);
    } });
    const ca = G[1][0], cb = G[1][C - 1], cm = add(mid(ca, cb), mul(cf, 0.35));
    o.rod([ca, cm, cb], [0.5, 0.5, 0.5], cu, 5, M.Teal, 'cord', {});
    o.egg(add(cm, mul(cf, 0.2)), [mul(cf, 0.6), mul(cl, 1.15), mul(cu, 1.05)], M.Steel, 'clasp', { flat: 1, n: 6, k: 0.05 });
  }

  // ---- HER HEAD ----
  const [ff, fl, fu] = s.face;
  const R: V3 = [B.headR[0] * HEAD_K, B.headR[1] * HEAD_K, B.headR[2] * HEAD_K];
  const HC = add(s.head, mul(fu, HEAD_UP));
  const eyes = eyesToward(st, s);
  const turn = ((eyes[0] + eyes[1]) / 2) * D;
  const F = norm(add(mul(ff, Math.cos(turn)), mul(fl, Math.sin(turn))));
  const Lf = norm(cross(fu, F));
  const atF = (f: number, l: number, u: number): V3 => add(HC, add(mul(F, f * R[0]), add(mul(Lf, l * R[1]), mul(fu, u * R[2]))));
  o.rod([add(s.neck, mul(cu, -0.8)), mid(s.neck, HC), add(HC, mul(fu, -R[2] * 0.4))], [1.75, 1.45, 1.5], ff, 8, M.Skin, 'neck', { flat: 0.6, ks: [-0.05, -0.1, -0.2] });
  {
    // HER FACE, by heights from under her chin to her crown: how far forward, how far back, how wide, how flat its front is, lighter or darker
    const H: [number, number, number, number, number, number][] = [
      [-1.0, 0.44, 0.1, 0.16, 1, -0.1], [-0.93, 0.72, 0.25, 0.27, 1, 0.04], [-0.74, 0.78, 0.45, 0.45, 0.9, 0.03], [-0.52, 0.8, 0.6, 0.66, 0.85, -0.02], [-0.3, 0.83, 0.72, 0.84, 0.8, 0.05],
      [-0.1, 0.84, 0.8, 0.92, 0.8, 0.06], [0.06, 0.78, 0.86, 0.9, 0.8, -0.05], [0.24, 0.88, 0.9, 0.9, 0.85, 0.03], [0.55, 0.8, 0.86, 0.84, 1, 0], [0.85, 0.5, 0.5, 0.5, 1, 0], [0.95, 0.1, 0.1, 0.1, 1, 0],
    ];
    const N = 20;
    const P = H.map(([u, f, b, w, e]) => Array.from({ length: N }, (_, j): V3 => {
      const a = (j / N) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a);
      return atF(c > 0 ? f * c ** e : b * c, Math.sign(sn) * w * Math.abs(sn) ** (c > 0 ? 1.05 : 1), u);
    }));
    o.grid(P, M.Skin, 'head', { round: true, flat: 0.35, tint: (i, j) => H[i][5] + ((i === 5 || i === 6) && (j === 2 || j === 3 || j === N - 2 || j === N - 3) ? -0.08 : 0) });
    // her nose: short, straight, sharp: a lit side and a dark one
    const b0 = atF(0.84, 0, 0.12), tip = atF(1.13, 0, -0.27), under = atF(0.84, 0, -0.38), nl = atF(0.78, 0.2, -0.3), nr = atF(0.78, -0.2, -0.3);
    o.grid([[nl, b0, nr], [nl, tip, nr], [nl, under, nr]], M.Skin, 'head', { flat: 1, tint: (_, j) => (j === 1 ? 0.06 : 0) });
  }
  // her hair: drawn from a parting at the back over the sides of her head to behind her ears, in thick locks, each a ridge of its own
  {
    const N = 25, rows = 8;
    const G: V3[][] = [];
    const lock = (j: number): number => [0, 1, 0.3, -0.8][j % 4];
    for (let i = 0; i < rows; i++) {
      const v = i / (rows - 1);
      G.push(Array.from({ length: N }, (_, j): V3 => {
        // (from beside one eye, round the back, to beside the other)
        const a = (84 + (j * (360 - 168)) / (N - 1)) * D;
        const el = 0.95 - 1.4 * v;
        const w = Math.sqrt(Math.max(0.12, 1 - Math.min(1, Math.abs(el)) ** 2.4));
        const g = 1.0 + 0.045 * lock(j) + (v > 0.6 ? 0.03 : 0);
        const back = Math.max(0, -Math.cos(a));
        return add(HC, add(mul(ff, Math.cos(a) * R[0] * w * g * 1.02), add(mul(fl, Math.sin(a) * R[1] * w * g * 1.04), mul(fu, (el + (v > 0.8 ? 0.12 * lock(j) - 0.1 * back : 0)) * R[2]))));
      }));
    }
    o.grid(G, M.Hair, 'hair', { back: M.Hair, flat: 0.5, tint: (i, j) => 0.1 * lock(j) + (j === 12 ? -0.25 : 0) + (i === rows - 1 ? -0.1 : 0) + (i === 3 || i === 4 ? 0.06 : 0) });
    // (her hairline: the brim hides it, unless the storm lays the brim back)
    o.grid([0.5, 0.66, 0.82, 0.96].map((u, i) => Array.from({ length: 9 }, (_, j): V3 => { const a = (-84 + j * 21) * D, w = Math.sqrt(1 - Math.min(0.99, u) ** 2.4) * 1.02 + 0.07 + 0.03 * (j % 2); return atF(Math.cos(a) * w * 0.98, Math.sin(a) * w, u + (i === 0 ? 0.05 * (j % 2) - 0.1 * Math.abs(Math.sin(a)) : 0)); })), M.Hair, 'hair', { flat: 0.6, tint: (i, j) => (j % 2 ? 0.08 : -0.08) - (i === 0 ? 0.08 : 0) });
    // (a lock come loose before each ear, and one across her brow: she is only just in control)
    for (const sg of [1, -1]) o.rod([atF(0.3, sg * 0.92, 0.5), atF(0.34, sg * 1.04, 0.1), atF(0.3, sg * 1.06, -0.35), atF(0.42, sg * 1.0, -0.8)], [0.7, 0.75, 0.6, 0.2], F, 5, M.Hair, `lock${sg}`, { flat: 0.6, ks: [-0.05, 0.05, 0.08, 0.1] });
    o.rod([atF(0.8, 0.55, 0.62), atF(0.95, 0.2, 0.6), atF(0.92, -0.3, 0.52), atF(0.74, -0.76, 0.3)], [0.6, 0.6, 0.5, 0.2], F, 5, M.Hair, 'fringe', { flat: 0.6, ks: [0, 0.06, 0.06, 0] });
  }
  // her braids: from behind each ear forward over her collar bone, three strands woven; the game hangs the rest
  const tailsAt: { id: string; p: V3 }[] = [];
  for (const sg of [-1, 1]) {
    const p0 = add(add(HC, mul(fl, sg * R[1] * 0.78)), add(mul(ff, -R[0] * 0.5), mul(fu, R[2] * -0.55)));
    // (the storm throws them back over her shoulders)
    const lie = add(s.neck, add(mul(cf, B.ribDeep * 0.9 + 1.5), add(mul(cl, sg * B.shoulderHalf * 0.78), mul(cu, -2.2))));
    const flown = add(p0, add(mul(ff, -8.5), add(mul(fl, sg * (2.4 + 1.2 * gustAt(sg * 0.2))), mul(fu, 0.6 + 1.8 * gustAt(0.15 + sg * 0.17)))));
    const p1 = add(lerp3(lie, flown, blow), mul(loose.hair, 0.35));
    const pull = add(mid(p0, p1), add(mul(cl, sg * 1.3), add(mul(cf, -0.5), mul(cu, -0.6))));
    o.egg(add(p0, mul(fu, R[2] * 0.2)), [mul(fu, 1.7), mul(ff, 1.4), mul(fl, 1.2)], M.Hair, 'hair', {});
    const n = 7;
    for (let i = 0; i < n; i++) {
      const k = (i + 0.4) / n, c = bez(p0, pull, p1, k);
      const dir = norm(sub(bez(p0, pull, p1, Math.min(1, k + 0.1)), bez(p0, pull, p1, Math.max(0, k - 0.1))));
      const [a1, a2, a3] = frame(dir, cf);
      const z1 = i % 2 ? 1 : -1, sl = z1 * 38 * D;
      o.egg(add(add(c, mul(a2, z1 * 0.4)), mul(a1, 0.05)), [mul(add(mul(a1, Math.cos(sl)), mul(a2, Math.sin(sl))), 1.35), mul(add(mul(a2, Math.cos(sl)), mul(a1, -Math.sin(sl))), 0.95), mul(a3, 1.2)], M.Hair, `braid${sg}${i % 2}`, { flat: 0.4, n: 6, k: i % 2 ? 0.06 : -0.03 });
    }
    // (and pulls her hair out of them: long torn locks, each its own way)
    if (blow > 0.05) for (let j = 0; j < 4; j++) {
      const w = gustAt(j * 0.29 + sg * 0.11), long = blow * (9 + 7 * hash(j, sg + 3, 5) + 2.5 * w), a0 = add(p0, add(mul(fu, 1.6 - j * 1.5), mul(fl, sg * 0.3 * j)));
      const pts = [0, 0.3, 0.62, 1].map((k) => add(a0, add(mul(ff, -long * k), add(mul(fu, (1.5 - j) * k * 1.4 + Math.sin(k * 5 + (loose.gust + j * 0.3) * Math.PI * 2) * 1.5 * k), mul(fl, sg * k * (1.2 + j * 0.7))))));
      o.rod(pts, [1.15, 1.25, 0.95, 0.2], fu, 5, M.Hair, `flown${sg}${j % 2}`, { flat: 0.7, wide: 0.6, ks: [-0.06, 0.02, 0.08, 0.14] });
    }
    tailsAt.push({ id: sg < 0 ? 'm-braid-a' : 'm-braid-b', p: add(p1, [0, 0, -0.6]) });
  }

  // ---- HER HAT: old felt: a wide brim that has lost its shape, its edge turned; a tall cone with two dents that have never come out, its tip
  // fallen over backward; the band of light round its foot; a patch, sewn on ----
  {
    // (its brim laid back by the storm; crooked, it leans to one side, over one ear)
    const U0 = tippedFrom(st, fu, BRIM_TIP), U = norm(about(about(U0, ff, loose.crook), fl, loose.cock - blow * 15 - blow * 3 * gustAt(0.6)));
    const Fh = norm(sub(ff, mul(U, dot(ff, U))), ff), Lh = cross(U, Fh);
    const C0 = add(add(HC, mul(fu, R[2] * 1.08)), add(mul(fl, -Math.sin(loose.crook * D) * 2.4), mul(fu, -Math.abs(Math.sin(loose.crook * D)) * 0.6)));
    const wide = MU_BRIM * B.tall + 1.1;
    const C = 30;
    const brim = (r: number, dz: number, wave: number): V3[] => Array.from({ length: C }, (_, j): V3 => {
      const a = (j / C) * Math.PI * 2;
      const w = -0.75 * Math.abs(Math.sin(a)) - 0.4 * Math.sin(a * 3 + 0.5) + 0.3 * Math.sin(a * 5 + 1);
      // (the storm folds its front up and its back down, and it flaps)
      const flap = blow * wave * (2.6 * Math.max(0, Math.cos(a)) ** 2 + 0.8 * gustAt(j / 11));
      return add(add(C0, mul(add(mul(Fh, Math.cos(a)), mul(Lh, Math.sin(a))), r)), mul(U, dz + w * wave + flap));
    });
    o.grid([brim(R[0] * 1.0, 0.5, 0), brim(R[0] * 1.3, 0.35, 0.1), brim(wide * 0.8, 0.25, 0.7), brim(wide - 0.35, 0.4, 1), brim(wide, 0.1, 1), brim(wide - 0.1, -0.45, 1)], M.Felt, 'brim',
      { round: true, back: M.Lining, flat: 0.45, cast: 0, tint: (i) => [-0.2, -0.1, 0, 0.12, 0.1, -0.08][i] });
    // (its shadow: on her brow and across her cheek, never over the whole of her face: a brim that threw all of its own would hide it)
    o.grid([brim(0.1, 0.2, 0), brim(wide * 0.62, 0.2, 0)], M.Felt, 'brimShade', { round: true, cast: 2 });
    const nod = add(add(loose.tip, mul(Lh, Math.sin(wind * Math.PI * 2) * 0.4 + blow * 1.6 * gustAt(0.8))), add(mul(Fh, -gale * 1.6 * (1 - blow) - blow * 7.5), mul(U, -blow * (2.4 + 1.4 * gustAt(0.35)))));
    const base = add(C0, mul(U, 0.4));
    const bendAt = add(add(C0, mul(U, MU_POINT * 0.66)), add(mul(Fh, -MU_BENT * 0.18), mul(nod, 0.4)));
    const tip = add(add(C0, add(mul(U, MU_POINT * 0.8), add(mul(Fh, -MU_BENT * 1.3), mul(Lh, 0.8)))), nod);
    MM_HAT.of = { c: C0, wide, up: U, bend: bendAt, tip, foot: R[1] * 1.42 + 0.42 };
    const at = (k: number): V3 => (k <= 0.7 ? lerp3(base, bendAt, k / 0.7) : bez(bendAt, add(bendAt, mul(U, 1.6)), tip, (k - 0.7) / 0.3));
    // (up the cone: how far, how much thicker or thinner than a straight cone, lighter or darker)
    const up: [number, number, number][] = [[0, 1.02, 0], [0.12, 1.04, 0], [0.24, 1.06, 0], [0.33, 1.02, 0], [0.39, 1.06, 0], [0.48, 1.08, 0], [0.56, 1.05, 0], [0.61, 1.09, 0], [0.7, 1.08, 0], [0.78, 1.0, -0.08], [0.85, 1.1, 0.04], [0.93, 1.1, 0.03], [1.0, 1.0, 0.05]];
    const rings = up.map(([k, g, t]) => {
      const c = at(k);
      const d = norm(sub(at(Math.min(1, k + 0.05)), at(Math.max(0, k - 0.05))), U);
      const u = norm(sub(Fh, mul(d, dot(Fh, d))), Fh), v = norm(cross(d, u));
      const r = Math.max(0.35, R[1] * 1.42 * (1 - k) ** 0.8 + 0.42) * g;
      return { c, u: mul(u, r), v: mul(v, r), k: t };
    });
    // (the dents run aslant: deep on one side of her hat, gone on the other)
    const dent = (a: number, to: number): number => Math.max(0, Math.cos(a - to));
    o.tube(rings, 16, M.Felt, 'hat', { flat: 0.5, shape: (a, i) => 1 - (i === 3 ? 0.12 * dent(a, 0.7) : i === 6 ? 0.16 * dent(a, -1.5) : i === 2 ? 0.05 * dent(a, 3.4) : 0),
      tint: (i, j) => {
        const a = (j / 16) * Math.PI * 2;
        return i === 3 ? -0.16 * dent(a, 0.7) : i === 4 ? 0.1 * dent(a, 0.7) : i === 6 ? -0.18 * dent(a, -1.5) : i === 7 ? 0.12 * dent(a, -1.5) : i === 2 ? -0.1 * dent(a, 3.4) : 0;
      } });
    o.tube([[0.35, 1.0, 0], [0.55, 1.05, 0.05], [1.35, 1.0, 0.08], [1.6, 0.94, 0]].map(([h2, g, k]) => ({ c: add(C0, mul(U, h2)), u: mul(Fh, (R[1] * 1.42 + 1.05) * g), v: mul(Lh, (R[1] * 1.42 + 1.05) * g), k })), 16, M.Glow, 'band', { flat: 0.5 });
    {
      // the patch, on the left of her hat
      const c = at(0.24), r = R[1] * 1.28 * 0.76 ** 0.9 + 0.55;
      const spot = (a: number, h2: number): V3 => add(add(c, mul(U, h2)), mul(add(mul(Fh, Math.cos(a)), mul(Lh, Math.sin(a))), r - 0.24 * h2));
      o.grid([1.5, 0, -1.4].map((h2) => [0.55, 0.85, 1.15].map((a) => spot(a + h2 * 0.05, h2))), M.Patch, 'patch', { flat: 0.6, cast: 0, tint: (i, j) => ((i + j) % 2 ? -0.05 : 0.1) });
    }
  }

  if (MM_HAT.only) return null as unknown as MmFrame;
  // ---- HER STAFF: a pole of indigo wood, not quite straight, its grain running down it, bound in cord where she holds it; a crescent of steel;
  // a long cut stone between its horns ----
  const side3 = norm(cross(p3, eye), s.across);
  const foot = add(s.handR, mul(p3, -DOWN3));
  const tip3 = add(s.handR, mul(p3, UP3));
  const bar = add(tip3, mul(p3, -5.4));
  const skin = around.staff === undefined ? PLAIN_STAFF : around.staff;
  const burn = Math.max(1 + q.draw, gale > 0.6 ? 3 : 1);
  const staffAt: StaffAt = { s, q, p3, side3, foot, tip3, bar, eye, burn, gale, around };
  const gem3 = add(tip3, mul(p3, 1.2));
  const out3 = norm(cross(p3, side3));
  if (skin === PLAIN_STAFF) {
    const Q = [0, 0.07, 0.2, 0.23, 0.27, 0.42, 0.58, 0.61, 0.65, 0.82, 1];
    const grip = dot(sub(s.handR, foot), p3) / len(sub(bar, foot));
    const pt = Q.map((k) => add(lerp3(foot, bar, k), mul(side3, 0.18 * Math.sin(k * 9))));
    o.rod(pt, [0.8, 0.95, 0.98, 1.35, 1.0, 1.02, 1.05, 1.42, 1.05, 1.1, 1.15], side3, 6, M.Wood, 'staff', { flat: 1, ks: [0.05, 0, 0, -0.12, 0.08, 0, 0, -0.1, 0.08, 0, 0], tint: (i, j) => (j % 3 === 0 ? 0.08 : j % 3 === 1 ? -0.07 : 0) + (i % 2 ? 0.03 : 0) });
    const T = Array.from({ length: 15 }, (_, i) => -4.2 + i * 0.6);
    o.rod(T.map((h2) => add(lerp3(foot, bar, grip), mul(p3, h2))), T.map((_, i) => (i === 0 || i === 14 ? 1.1 : i % 2 ? 1.42 : 1.2)), side3, 6, M.Cord, 'cord', { flat: 0.5, ks: T.map((_, i) => (i % 2 ? 0.1 : -0.18)) });
    for (const sg of [1, -1]) {
      const N = 6;
      const h = Array.from({ length: N + 1 }, (_, i) => {
        const a = (i / N) * 1.3;
        return add(bar, add(mul(side3, sg * 3.4 * Math.sin(a)), mul(p3, 3.4 * (1 - Math.cos(a)) * 1.35)));
      });
      o.rod(h, h.map((_, i) => 1.05 - (0.85 * i) / N), out3, 5, M.Steel, 'horns', { flat: 1, ks: h.map((_, i) => (i > 4 ? 0.15 : 0.04)) });
    }
    o.rod([-1.5, -1.1, 0, 0.9, 1.3].map((h2) => add(bar, mul(p3, h2))), [1.2, 1.55, 1.35, 1.6, 1.0], side3, 6, M.Steel, 'horns', { flat: 1, ks: [-0.1, 0.08, -0.05, 0.1, 0] });
    // THE STONE: six sides, a long point and a short one; it swells as it burns; each side of it one tone, a pale line where two meet
    const half = (2.55 + 0.4 * Math.min(2, burn - 1)) / S, long = (14.5 + 1.2 * Math.min(2, burn - 1)) / S;
    const rg = (h2: number, r: number): V3[] => Array.from({ length: 6 }, (_, j): V3 => {
      const a = ((j + 0.25) / 6) * Math.PI * 2;
      return add(add(gem3, mul(p3, h2)), mul(add(mul(side3, Math.cos(a)), mul(out3, Math.sin(a))), r * (1 + 0.12 * Math.sin(j * 2.3))));
    });
    const hot = Math.min(1, Math.max(0, burn - 1) / 2);
    const FACE = [0.18, -0.12, 0.1, -0.22, 0.02, -0.06];
    for (let j = 0; j < 6; j++) {
      const rows = [rg(-long * 0.38, 0.05), rg(-long * 0.18, half), rg(long * 0.2, half * 1.05), rg(long * 0.62, 0.05)].map((r) => [r[j], lerp3(r[j], r[(j + 1) % 6], 0.2), r[(j + 1) % 6]]);
      o.grid(rows, M.Gem, 'gem', { flat: 1, cast: 0, tint: (i, c) => FACE[j] + (c === 0 ? 0.24 : 0) + (i >= 2 ? 0.08 : i === 0 ? -0.12 : 0) + 0.08 * hot });
    }
  }

  // ---- ONE OF HER OTHER STAFFS: the very solids art/staff_skins.ts lays, each made of flat pieces in the new stuffs; its stone cut anew ----
  let stone3 = gem3;
  let size = 0;
  if (skin && skin !== PLAIN_STAFF) {
    const of = STAFF_OF[skin.id];
    const sc = new Sculpt();
    skin.sculpt(sc, staffAt, { wood: sc.mat({ ramp: ['#000', '#000', '#000', '#000', '#000'] }), silver: sc.mat({ ramp: ['#000', '#000', '#000', '#000', '#000'] }) });
    let bend: { m: M; pts: V3[]; r: number[] } | null = null;
    const lay = (): void => {
      if (bend) o.rod(bend.pts, bend.r, out3, 6, bend.m, 'staffhead', { flat: 0.8, tint: (_, j) => (j % 3 === 0 ? 0.06 : j % 3 === 1 ? -0.05 : 0) });
      bend = null;
    };
    for (const p of sc.prims) {
      const m = of.mats[p.mat - 2];
      const run = bend as { m: M; pts: V3[]; r: number[] } | null;
      if (p.k === 'cone' && p.piece === 'staffhead' && run && run.m === m && len(sub(run.pts[run.pts.length - 1], p.a)) < 0.01) {
        run.pts.push(p.b);
        run.r.push(p.rb);
        continue;
      }
      lay();
      if (p.k === 'cone' && p.tag === 'wrap') {
        const n = 13;
        o.rod(Array.from({ length: n }, (_, i) => lerp3(p.a, p.b, i / (n - 1))), Array.from({ length: n }, (_, i) => p.ra + (i % 2 ? 0.16 : -0.06)), side3, 6, of.wrap, 'cord', { flat: 0.5, ks: Array.from({ length: n }, (_, i) => (i % 2 ? 0.1 : -0.18)) });
      } else if (p.k === 'cone' && p.piece === 'staff' && p.tag === 'pole') {
        // (its grain, a slow wander, and in charred wood the cracks that glow: always the same ones)
        const n = 15;
        const pt = Array.from({ length: n }, (_, i) => add(lerp3(p.a, p.b, i / (n - 1)), mul(side3, 0.16 * Math.sin(i * 1.7) * (i % (n - 1) ? 1 : 0))));
        o.rod(pt, pt.map((_, i) => p.ra + ((p.rb - p.ra) * i) / (n - 1) + (i % 4 === 2 ? 0.12 : 0)), side3, 6, m, 'staff', {
          flat: 1, tint: (i, j) => (j % 3 === 0 ? 0.08 : j % 3 === 1 ? -0.07 : 0) + (i % 4 === 2 ? -0.05 : 0),
          stuff: m === M.Char ? (i, j) => ((i * 5 + j * 3) % 11 === 0 ? M.Ember : m) : undefined,
        });
      } else if (p.k === 'cone' && p.piece === 'staffhead' && p.tag !== 'icicle' && p.tag !== 'rime') bend = { m, pts: [p.a, p.b], r: [p.ra, p.rb] };
      else if (p.k === 'cone') o.rod([p.a, lerp3(p.a, p.b, 0.5), p.b], [p.ra, (p.ra + p.rb) / 2 + 0.12, p.rb], side3, 5, m, p.piece, { flat: 1, tint: (_, j) => [0.14, -0.1, 0.05, -0.16, 0][j] });
      else if (p.k === 'ell') o.egg(p.c, p.axes, m, p.tag === 'knot' ? 'staff' : 'staffhead', { flat: 0.6, n: 8, k: p.tag === 'knot' ? -0.06 : 0.02 });
    }
    lay();
    const grow = 0.45 * Math.min(2, burn - 1);
    const face = (j: number): number => [0.2, -0.08, 0.12, -0.2, 0.04, -0.06][j % 6] + 0.05 * Math.min(2, burn - 1);
    if (skin.id === 'crook') {
      // (hung from the knob at the hook's end, the last of its solids)
      const end = (sc.prims[sc.prims.length - 1] as { c: V3 }).c;
      stone3 = add(end, [0, 0, -3.4]);
      size = 2.4 + grow;
      const g = size / S, hang = (z1: number, w: number): { c: V3; u: V3; v: V3 } => ({ c: add(stone3, [0, 0, z1 * g * 1.35]), u: [w * g, 0, 0], v: [0, w * g, 0] });
      o.rod([end, add(stone3, [0, 0, g])], [0.36, 0.36], side3, 4, M.Iron, 'chain', { flat: 1 });
      o.tube([hang(1, 0.05), hang(0.15, 1.15), hang(-1, 0.05)], 6, M.Gem, 'gem', { flat: 1, cast: 0, tint: (i, j) => face(j) + (i === 0 ? 0.06 : i === 2 ? -0.08 : 0) });
    } else if (skin.id === 'ebb' || skin.id === 'resonance') {
      stone3 = add(tip3, mul(p3, skin.id === 'ebb' ? -0.8 : -1.4));
      size = (skin.id === 'ebb' ? 2.6 : 2.0) + grow;
      const g = (size * 1.12) / S;
      o.egg(stone3, [mul(p3, g), mul(side3, g), mul(out3, g)], M.Gem, 'gem', { flat: 0.15, n: 10, cast: 0, k: 0.1 });
    } else if (skin.id === 'rod') stone3 = add(tip3, mul(p3, 0.8));
  }

  // ---- THE ORB: a splintered stone of light in her left hand, shards going round it; and what still ties it to the staff: threads that sag and tear ----
  if (loose.orb > 0.05) {
    const [ex, wr] = [s.elbowL, s.handL], way = norm(sub(wr, ex)), k = loose.orb, r = 1.6 + 5.6 * k, c = add(wr, mul(way, r * 0.75 + 1.2));
    const [, a2, a3] = frame(way, cu);
    const spinA = loose.gust * 1.7;
    for (let j = 0; j < 7; j++) {
      const ring = (h2: number, rr: number): V3[] => [j, j + 1].map((n) => { const a = ((n + 0.3 * Math.sin(n * 2.1)) / 7) * Math.PI * 2 + spinA; return add(add(c, mul(way, h2 * r)), mul(add(mul(a2, Math.cos(a)), mul(a3, Math.sin(a))), rr * r * (1 + 0.14 * Math.sin((n % 7) * 2.9)))); });
      o.grid([ring(-0.95, 0.12), ring(-0.4, 0.86), ring(0.35, 0.95), ring(0.98, 0.1)], M.Gem, 'orb', { flat: 1, cast: 0, tint: (i) => [0.2, -0.14, 0.1, -0.22, 0.04, 0.24, -0.06][j] + (i > 1 ? 0.06 : -0.04) });
    }
    for (let j = 0; j < 8; j++) {
      const a = j * 0.785 + spinA * 1.6, tilt = Math.sin(j * 2.4) * 0.7, R2 = r * (1.45 + 0.3 * hash(j, 2, 7));
      const on = (b: number): V3 => add(c, add(mul(add(mul(a2, Math.cos(b)), mul(a3, Math.sin(b))), R2 * Math.cos(tilt)), mul(way, R2 * Math.sin(tilt))));
      o.rod([on(a), on(a + 0.28), on(a + 0.5 + 0.3 * hash(j, 1, 9))], [0.12, 0.62 * Math.min(1, k + 0.2), 0.1], way, 4, M.Glow, `shard${j % 3}`, { flat: 1, cast: 0, ks: [0.1, 0.1, 0.1] });
    }
    // (without a staff there is nothing for them to hang from)
    if (loose.pull > 0.04 && skin) for (let j = 0; j < 4; j++) {
      const N2 = 9, sag = (j - 1.2) * 2.2 + 1.5 * Math.sin(j * 2 + spinA);
      const pts = Array.from({ length: N2 }, (_, i) => { const t = i / (N2 - 1); return add(lerp3(stone3, c, t), add(mul([0, 0, -1], sag * 4 * t * (1 - t)), mul(side3, Math.sin(t * 7 + j * 1.9) * 0.9))); });
      o.rod(pts, pts.map((_, i) => (hash(i, j, Math.floor(loose.gust * 6)) < 0.2 + 0.5 * (1 - loose.pull) ? 0.05 : (0.35 + 0.5 * loose.pull) * (j === 1 ? 1.3 : 0.8))), side3, 4, M.Glow, `thread${j % 2}`, { flat: 1, cast: 0 });
    }
  }

  // ---- settled, and her light on her ----
  const shines = skin && skin.id !== 'icicle' && skin.id !== 'walkingstick';
  const lamp: Lamp | null = loose.orb > 0.4 ? { at: o.see(add(s.handL, mul(norm(sub(s.handL, s.elbowL)), 5))), s: 1.5 } : shines && Math.max(q.out, loose.dim) < 0.5 ? { at: o.see(stone3), s: (skin === PLAIN_STAFF ? 0.85 : 0.65) + 0.45 * Math.min(2, burn - 1), warm: skin?.id === 'rod' } : null;
  const done = settle(o, MM_CANVAS.w, MM_CANVAS.h, lamp, Math.max(q.out, loose.dim));
  const { px, z, stuff } = done;
  const W = MM_CANVAS.w, Hh = MM_CANVAS.h;

  // ---- HER EYES, dark, that look where she faces; the line of her brow; her mouth ----
  {
    const facing = st.seen(F);
    const dot1 = (x: number, y: number, c: string, on = true): void => {
      const i = y * W + x;
      if (x < 0 || y < 0 || x >= W || y >= Hh || (on && stuff[i] !== M.Skin)) return;
      px.d.set([...hex(c), 255], i * 4);
    };
    const seen = (p: V3): [number, number] | null => {
      if (dot(sub(p, HC), eye) <= 0.35) return null;
      const [x, y] = st.at(p), X = Math.floor(x), Y = Math.floor(y), i = Y * W + X;
      return X < 0 || Y < 0 || X >= W || Y >= Hh || stuff[i] !== M.Skin || z[i] - st.near(p) > 2.5 ? null : [X, Y];
    };
    const look = facing[0] >= 0 ? 1 : -1;
    for (const k of [1, -1]) {
      const e = seen(atF(0.84, k * 0.4, 0.03));
      if (!e) continue;
      const outward = Math.sign(st.at(atF(0.84, k * 0.7, 0.03))[0] - st.at(atF(0.84, k * 0.3, 0.03))[0]) || 1;
      const [x, y] = e;
      dot1(x, y - 1, '#2a1034');
      dot1(x + outward, y - 1, '#4a1c48');
      dot1(x, y, '#1a1030');
      // (the white of it, on the side she looks away from)
      if (facing[2] > 0.2 && (Math.abs(facing[0]) < 0.75 || k * look < 0)) dot1(x - look, y, '#e8d8d8');
    }
    const m = seen(atF(0.9, 0, -0.58));
    if (m) {
      dot1(m[0], m[1], '#a03a54');
      if (Math.abs(facing[0]) < 0.8) dot1(m[0] - look, m[1], '#c05a62');
    }
  }

  // ---- what is drawn beside her: a skin of her staff; the streak it leaves; what she holds when left standing; the ring on the floor ----
  const lights: Light[] = [];
  const [tx, ty] = st.at(gem3);
  const lay = (from: { d: Uint8ClampedArray | Uint8Array }, zAt: (k: number) => number, mark: number): void => {
    for (let k = 0; k < W * Hh; k++) {
      if (from.d[k * 4 + 3] === 0) continue;
      const here = zAt(k);
      if (here < z[k]) continue;
      z[k] = here;
      stuff[k] = mark;
      px.d.set(from.d.subarray(k * 4, k * 4 + 4), k * 4);
      px.d[k * 4 + 3] = 255;
    }
  };
  const glints: [number, number, string][] = [];
  const parts: ReturnType<Stage['part']>[] = [];
  const fresh = stage(view, ax, ay, MM_CANVAS);
  const before = fresh.part;
  fresh.part = (w) => {
    const p = before(w);
    parts.push(p);
    return p;
  };
  const S2 = turnedStage(fresh, spin);
  if (skin) tornStreak(S2, around, tip3, skin.id === 'rod');
  const heat = Math.max(0, burn - 1);
  const [lx, ly] = st.at(stone3);
  if (loose.dim > 0.6) {
    // (no light left in it)
  } else if (skin === PLAIN_STAFF) {
    const k = clamp((heat - 1.2) / 1.8), sm = k * k * (3 - 2 * k);
    lights.push({ x: tx, y: ty, r: 24 + 24 * sm + 3 * hash(Math.round(tx), Math.round(ty), Math.round(heat * 40)), color: SPARK[3], a: 0.44 + 0.28 * sm });
  } else if (size > 0) lights.push({ x: lx, y: ly, r: 16 + Math.min(2, heat) * 6, color: SPARK[3], a: 0.34 + Math.min(2, heat) * 0.18 });
  // (the rod's honest fire, its own: only its streak is drawn above)
  else if (skin) skin.extras?.(S2, { ...staffAt, around: { ...around, trail: undefined } }, lights);
  if ((skin === PLAIN_STAFF || size > 0) && burn >= 1.5 && Math.max(q.out, loose.dim) < 0.25) {
    const rays = Math.max(1, Math.min(size > 0 ? 4 : 6, Math.round((burn - 1) * 3)));
    // (a glint off the stone: thin rays from its own edge, along it and, when it burns hot, across it, white at the root)
    const [gx, gy] = size > 0 ? [0, -1] : st.seen(p3), gl = Math.hypot(gx, gy);
    const e: [number, number] = gl > 0.4 ? [gx / gl, gy / gl] : [0, -1];
    const edgeAt = size > 0 ? size + 1.5 : 10 * Math.max(0.35, gl / S), sideAt = size > 0 ? size + 1 : 3.5;
    for (const [dx, dy, from] of [...(size > 0 && burn < 2.6 ? [] : [[e[0], e[1], edgeAt]]), ...(burn >= 2.6 ? [[-e[1], e[0], sideAt], [e[1], -e[0], sideAt]] : [])]) for (let i = 0; i < rays; i++) {
      glints.push([Math.floor(lx + dx * (from + i)), Math.floor(ly + dy * (from + i)), i < rays * 0.4 ? '#eafffc' : i < rays * 0.75 ? SPARK[3] : SPARK[2]]);
    }
    // (Resonance's pulse as she casts hard: a ring of light out from the orb, a fainter one further out, broken: art/staff_skins.ts)
    if (skin?.id === 'resonance' && burn >= 3.1) for (const [rr, c, keep] of [[size + 3.5, SPARK[3], 0.8], [size + 6.5, SPARK[2], 0.5]] as const) {
      const n = Math.round(rr * 6);
      for (let i = 0; i < n; i++) if (hash(i >> 1, Math.round(rr), 13) < keep) glints.push([Math.round(lx - 0.5 + Math.cos((i / n) * Math.PI * 2) * rr), Math.round(ly - 0.5 + Math.sin((i / n) * Math.PI * 2) * rr * 0.85), c]);
    }
  }
  parts.forEach((p, i) => lay(p, (k) => (Number.isNaN(p.z[k]) ? p.near : p.z[k]), 1000 + i));
  lay(fresh.over, () => 1e6, 1999);
  // THE OUTER LINE, the heroes' own (art/anew_solid.ts): dark only on the side away from the light, none on the lit side; then the friend's edge
  {
    const [r, g, b] = hex(OUTER);
    const empty: number[] = [];
    for (let y = 1; y < Hh; y++) for (let x = 1; x < W; x++) {
      const k = y * W + x;
      if (!px.d[k * 4 + 3] && ((px.d[k * 4 - 1] && lined(stuff[k - 1])) || (px.d[(k - W) * 4 + 3] && lined(stuff[k - W])))) empty.push(k);
    }
    for (const k of empty) px.d.set([r, g, b, 255], k * 4);
  }
  if (rim) edge(px, rim);
  for (const [x, y, c] of glints) px.set(x, y, c);
  const tails: TailRoot[] = tailsAt.map((t) => {
    const [x, y] = st.at(t.p);
    return { id: t.id, x, y, over: st.near(t.p) > st.near(s.ribs) + 0.8, blast: gale > 0.02 ? gale * 1.4 : 0 };
  });
  const seen3 = (p: V3): V3 => { const [x, y] = st.at(p); return [x - ax, y - ay, st.near(p) - st.near([0, 0, 0])]; };
  return { px, lights, tails, ax, ay, head: seen3(stone3), foot: seen3(foot), palm: seen3(s.handL), charge: { x: lx, y: ly, heat: loose.dim > 0.6 ? 0 : heat }, z, stuff };
}
