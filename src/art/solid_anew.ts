// HOW TO PAINT A HERO ANEW: the tool under art/warrior_anew.ts. Numbers in, colours out; it knows nothing of any hero.
//  1. Take the posed skeleton as today's painter takes it. Touch no bone, no length, no time. Give back what today's painter gives.
//  2. `new Heap()`. For each stuff he is made of, `heap.stuff({ tones, ... })`: seven tones, dark to light (`tones(...)`), the colour turning
//     as it darkens (warm and pale in the light, indigo in the dark); `rim`, how much its edge lights up; `paint`, what is its own (mail's rings).
//  3. Part by part, big ones first: `heap.begin(stuff, name)`, then lay it. A limb: rows of points from `ring(...)` into `heap.skin(rows, { ring:
//     true })`. Steel: the same, `hard: true`, six or eight points round, one of them drawn out for the ridge. A plate or a cloth: rows that do not
//     close. One flat piece: `heap.flat(points)`. One part, one name: the tool draws the edge between two parts, never inside one.
//  4. Plates lap: each stands 0.5 or more over the next, or the edge does not show. Cloth hangs in three to five folds of `fold(...)`, no more.
//  5. A form that must stay as it is to the dot (a face, a helm), or a thing sculpted already (an axe): `marched(...)`: the old sculptor finds
//     its skin, this tool lights it. Lay a `ghost` skin inside it, seen by the light alone, so that it throws its shadow.
//  6. Things painted flat of old (a smear, a skin of a sword) go in as `sheets`; each dot is as near as its sheet says.
//  7. `paintHeap(heap, stage, turn, w, h, { form, glow, sheets, rim })` paints it. You choose no tone by hand: the light does, and it is ONE light.
//     `form` is the whole man as one body: lighter toward the light, darker away. It is what is seen at arm's length. Set it before any detail.
//  8. What the tool does by itself, one dot wide: a lit rim where a part ends toward the light; the dark under what lies in front; a seam of deep
//     indigo where one stuff ends in front of another on the side away from the light; a line round the outside of him, for pale floors; the
//     weapon's light, only on planes that face it; lone dots taken away.
//  9. A thing smaller than two dots is not seen: leave it out. A thing of three dots wants two tones. No noise for cloth. Nothing pink or gold glows.
// 10. Look at it at one time on a dark floor and a pale one FIRST, then at six, then at twelve. If at one time it is not better, it is not better.
//  How it works: a heap of three-cornered pieces is laid down three dots to a picture pixel each way; each pixel then belongs to the ONE part most of
//  it shows, takes that part's mean light, and is painted in one tone. No smoothing. About 30 ms a frame, a man of some 5,000 pieces.
import { INK, edge } from './kit';
import { Px, rgba } from '../engine/px';
import type { PaintView, Sheet, Stage } from './skin';
import { SEEN } from './skin';
import { draw } from '../dev/sculpt';
import type { Hit, Sculpt } from '../dev/sculpt';
import type { V3 } from './skeleton';

export type RGB = readonly [number, number, number];
export type Tones = readonly RGB[];
export const tones = (...s: string[]): Tones => s.map((h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)] as const);

/** Seven tones from one of the kit's five: a deeper dark toward indigo, a paler light. */
export function seven(r: readonly string[]): Tones {
  const c = tones(...r);
  return [mixRGB(c[0], [18, 10, 44], 0.45), c[0], c[1], c[2], c[3], c[4], mixRGB(c[4], [255, 252, 240], 0.55)];
}

/** A point `a` along x from `c`, `b` along y, `e` along z. */
export const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, e = 0): V3 => {
  let p = add(c, x, a);
  if (y) p = add(p, y, b);
  return z ? add(p, z, e) : p;
};
/** A closed row of `n` points round `c`: half-lengths `a` along x, `b` along y; `square`: 2 round, more: squarer; `more`: further out at an angle. */
export function ring(c: V3, x: V3, a: number, y: V3, b: number, n: number, square = 2, more?: (deg: number) => number): V3[] {
  return Array.from({ length: n }, (_, i) => {
    const t = (i / n) * Math.PI * 2, co = Math.cos(t), si = Math.sin(t);
    const k = Math.pow(Math.pow(Math.abs(co), square) + Math.pow(Math.abs(si), square), -1 / square) + (more ? more((i / n) * 360) : 0);
    return at3(c, x, co * a * k, y, si * b * k);
  });
}
/** A wave of flat folds: -1 to 1, up and down in straight lines, `n` of them round 360 degrees. */
export const fold = (deg: number, n: number, off = 0): number => {
  const t = (((deg * n) / 360 + off) % 1 + 1) % 1;
  return t < 0.5 ? t * 4 - 1 : 3 - t * 4;
};

const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** The light, as the eye sees it: across the picture, DOWN it, toward the eye. From the left, from above, and enough from in front that whole planes of him are lit. */
export const LIGHT: V3 = norm([-0.6, -0.54, 0.64]);
const HALF: V3 = norm([LIGHT[0], LIGHT[1], LIGHT[2] + 1]);

/** What the painter is asked for at a pixel: how light it is (0 to 1), and what it is of. */
export interface Dot {
  /** The light on it: 0 none to 1 all; `raw` without its own shadow; `lit`, how much of it the light reaches (0 to 1). */
  k: number;
  lit: number;
  /** The way it faces, as the eye sees it (across, down, toward the eye), and the hard glint's share there. */
  n: V3;
  spec: number;
  u: number;
  v: number;
  /** Its place on the figure (the figure's own space) and on the picture. */
  p: V3;
  x: number;
  y: number;
  tag: number;
  /** Only of what was marched (`marched`): a colour of its own it had there, and how many tones it was lifted or lowered. */
  own?: RGB;
  lift?: number;
}
/** A stuff: its tones, dark to light, and what it does to the light on it (a number: its light; a colour: itself). */
export interface Stuff {
  tones: Tones;
  paint?: (d: Dot) => number | RGB;
  /** Its rim, where it ends in front of something and faces the light: how many tones lighter. */
  rim: number;
  /** How dark it goes just under a part that ends in front of it (a share of all the light; 0.16 if not said). */
  seam?: number;
  /** It throws no shadow (a blade of light). */
  glows?: boolean;
  /** Takes none of the weapon's light. */
  dull?: boolean;
  /** What the weapon's light makes of it (cyan if not said: a red cloth cannot throw back cyan). */
  tint?: RGB;
  /** Its single dots are meant (rings of mail): they are left alone. */
  grain?: boolean;
}

/** Points of a part's skin found another way (a sculpture's), each filling one picture pixel. */
export interface Skin { x: number; y: number; z: number; n: V3; p: V3; tag: number; own?: RGB; lift?: number }

export class Heap {
  readonly stuffs: Stuff[] = [];
  readonly parts: { stuff: number; name: string }[] = [];
  // (each piece: three corners, one way it faces for each, two numbers of its own for each, its part, its tag)
  readonly P: number[] = [];
  readonly N: number[] = [];
  readonly U: number[] = [];
  readonly part: number[] = [];
  readonly tag: number[] = [];
  readonly shadeOnly: number[] = [];
  readonly skins: { part: number; dots: Skin[] }[] = [];
  private now = -1;

  stuff(s: Stuff): number { return this.stuffs.push(s) - 1; }
  /** What is laid from here on belongs to this part, of this stuff. */
  begin(stuff: number, name: string): number { return (this.now = this.parts.push({ stuff, name }) - 1); }

  tri(a: V3, b: V3, c: V3, na: V3, nb: V3, nc: V3, ua: readonly number[], ub: readonly number[], uc: readonly number[], tag = 0, ghost = false): void {
    this.P.push(...a, ...b, ...c);
    this.N.push(...na, ...nb, ...nc);
    this.U.push(ua[0], ua[1], ub[0], ub[1], uc[0], uc[1]);
    this.part.push(this.now);
    this.tag.push(tag);
    this.shadeOnly.push(ghost ? 1 : 0);
  }
  /** One flat piece. */
  flat(pts: readonly V3[], tag = 0, uv?: readonly (readonly number[])[]): void {
    if (pts.length < 3) return;
    const n = pts.length === 4 ? norm(cross(sub(pts[2], pts[0]), sub(pts[3], pts[1]))) : norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
    const at = (i: number): readonly number[] => uv?.[i] ?? [0, 0];
    for (let i = 1; i < pts.length - 1; i++) this.tri(pts[0], pts[i], pts[i + 1], n, n, n, at(0), at(i), at(i + 1), tag);
  }
  /**
   * A SKIN over rows of points. `hard`: every four-cornered piece is one plane; else the light turns softly over it. `ring`: each row
   * closes on itself. `ghost`: seen by the light only. u runs along the rows' order, v along a row.
   */
  skin(rows: readonly (readonly V3[])[], o: { hard?: boolean; ring?: boolean; tag?: number; ghost?: boolean } = {}): void {
    const R = rows.length, C = rows[0].length, last = o.ring ? C : C - 1;
    const at = (i: number, j: number): V3 => rows[i][((j % C) + C) % C];
    let S: V3[][] | null = null;
    if (!o.hard) S = rows.map((_, i) => rows[i].map((__, j) => {
      const dj = o.ring ? sub(at(i, j + 1), at(i, j - 1)) : sub(rows[i][Math.min(C - 1, j + 1)], rows[i][Math.max(0, j - 1)]);
      let di = sub(rows[Math.min(R - 1, i + 1)][j], rows[Math.max(0, i - 1)][j]);
      if (Math.hypot(...di) < 1e-6) di = [0, 0, 1];
      return norm(cross(di, dj));
    }));
    for (let i = 0; i < R - 1; i++) for (let j = 0; j < last; j++) {
      const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1);
      const ua = [i / (R - 1), j / last], ub = [(i + 1) / (R - 1), j / last], uc = [(i + 1) / (R - 1), (j + 1) / last], ud = [i / (R - 1), (j + 1) / last];
      let na: V3, nb: V3, nc: V3, nd: V3;
      if (S) { const j2 = (j + 1) % C; na = S[i][j]; nb = S[i + 1][j]; nc = S[i + 1][j2]; nd = S[i][j2]; }
      else na = nb = nc = nd = norm(cross(sub(c, a), sub(d, b)));
      this.tri(a, b, c, na, nb, nc, ua, ub, uc, o.tag ?? 0, o.ghost);
      this.tri(a, c, d, na, nc, nd, ua, uc, ud, o.tag ?? 0, o.ghost);
    }
  }
}

export interface Seen { px: Px; z: Float32Array; part: Int32Array }

const G = 3;
/** The colour of a gap: the seam of deep indigo where one part ends well in front of another. */
export const GAP: RGB = [22, 16, 48];
/** The one-dot seam round the outside of him, and round what glows. */
export const OUTSIDE: { him: RGB; glow: RGB } = { him: [33, 25, 74], glow: [10, 70, 98] };

/**
 * THE HEAP PAINTED. `st` the game's stage, `turn` how he is turned on it (a point of him to the stage's own space). `glow`: the weapon's
 * light, a line of it (two points of him) and how far it falls; `out`: it has gone out.
 * `form`: the whole of him as one body round `c`, `r` dots big: that much (`k`, of all the light) lighter toward the light, darker away from it. `sheets`: parts of the old kind, each dot as near as it says.
 */
export function paintHeap(h: Heap, st: Stage, turn: (p: V3) => V3, W: number, H: number, o: { glow?: { a: V3; b: V3; far: number } | null; sheets?: Sheet[]; rim?: string | null; gap?: number; out?: boolean; form?: { c: V3; r: number; k: number } } = {}): Seen {
  const n = h.part.length;
  // --- where every corner is: across and down the picture, and toward the eye, all in the figure's lengths for the light's sums
  const X = new Float32Array(n * 3), Y = new Float32Array(n * 3), Z = new Float32Array(n * 3);
  let bx0 = 1e9, bx1 = -1e9, by0 = 1e9, by1 = -1e9;
  for (let i = 0; i < n * 3; i++) {
    const p = turn([h.P[i * 3], h.P[i * 3 + 1], h.P[i * 3 + 2]]);
    const [x, y] = st.at(p);
    X[i] = x; Y[i] = y; Z[i] = st.near(p);
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  for (const s of h.skins) for (const d of s.dots) { bx0 = Math.min(bx0, d.x); bx1 = Math.max(bx1, d.x); by0 = Math.min(by0, d.y); by1 = Math.max(by1, d.y); }
  const x0 = Math.max(0, Math.floor(bx0) - 1), y0 = Math.max(0, Math.floor(by0) - 1);
  const w = Math.min(W, Math.ceil(bx1) + 2) - x0, hh = Math.min(H, Math.ceil(by1) + 2) - y0;
  const zOut = new Float32Array(W * H).fill(-Infinity), partOut = new Int32Array(W * H).fill(-1);
  const out = new Px(W, H);
  if (w <= 0 || hh <= 0) return { px: out, z: zOut, part: partOut };
  // --- the light's own view of him
  const lx = norm(cross([0, 1, 0], LIGHT)), ly = cross(LIGHT, lx), LG = 2.5;
  const iso = (i: number): V3 => [X[i] / SEEN, Y[i] / SEEN, Z[i]];
  let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
  const LU = new Float32Array(n * 3), LV = new Float32Array(n * 3), LD = new Float32Array(n * 3);
  for (let i = 0; i < n * 3; i++) {
    const q = iso(i);
    LU[i] = dot(q, lx); LV[i] = dot(q, ly); LD[i] = dot(q, LIGHT);
    u0 = Math.min(u0, LU[i]); u1 = Math.max(u1, LU[i]); v0 = Math.min(v0, LV[i]); v1 = Math.max(v1, LV[i]);
  }
  const SW = Math.ceil((u1 - u0) * LG) + 6, SH = Math.ceil((v1 - v0) * LG) + 6;
  const sz = new Float32Array(SW * SH).fill(-1e9);
  const raster = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number, RW: number, RH: number, each: (k: number, u: number, v: number) => void): void => {
    const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    if (Math.abs(den) < 1e-7) return;
    const xa = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)), xb = Math.min(RW - 1, Math.floor(Math.max(ax, bx, cx) - 0.5));
    const ya = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5)), yb = Math.min(RH - 1, Math.floor(Math.max(ay, by, cy) - 0.5));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const px = x + 0.5 - cx, py = y + 0.5 - cy;
      const u = ((by - cy) * px + (cx - bx) * py) / den, v = ((cy - ay) * px + (ax - cx) * py) / den;
      if (u < -1e-5 || v < -1e-5 || u + v > 1 + 1e-5) continue;
      each(y * RW + x, u, v);
    }
  };
  for (let t = 0; t < n; t++) {
    if (h.stuffs[h.parts[h.part[t]].stuff].glows) continue;
    const a = t * 3, b = a + 1, c = a + 2;
    raster((LU[a] - u0) * LG + 3, (LV[a] - v0) * LG + 3, (LU[b] - u0) * LG + 3, (LV[b] - v0) * LG + 3, (LU[c] - u0) * LG + 3, (LV[c] - v0) * LG + 3, SW, SH, (k, u, v) => {
      const d = u * LD[a] + v * LD[b] + (1 - u - v) * LD[c];
      if (d > sz[k]) sz[k] = d;
    });
  }
  const shaded = (q: V3, bias: number): boolean => {
    const i = Math.floor((dot(q, lx) - u0) * LG + 3), j = Math.floor((dot(q, ly) - v0) * LG + 3);
    return i >= 0 && j >= 0 && i < SW && j < SH && sz[j * SW + i] > dot(q, LIGHT) + bias;
  };
  // --- him, three dots to a pixel each way
  const FW = w * G, FH = hh * G, F = FW * FH;
  const fz = new Float32Array(F).fill(-1e9), ft = new Int32Array(F).fill(-1), fu = new Float32Array(F), fv = new Float32Array(F);
  for (let t = 0; t < n; t++) {
    if (h.shadeOnly[t]) continue;
    const a = t * 3, b = a + 1, c = a + 2;
    raster((X[a] - x0) * G, (Y[a] - y0) * G, (X[b] - x0) * G, (Y[b] - y0) * G, (X[c] - x0) * G, (Y[c] - y0) * G, FW, FH, (k, u, v) => {
      const z = u * Z[a] + v * Z[b] + (1 - u - v) * Z[c];
      if (z > fz[k]) { fz[k] = z; ft[k] = t; fu[k] = u; fv[k] = v; }
    });
  }
  // (what a sculpture's skin fills: the whole of its pixel, numbered after the pieces)
  const skins: (Skin & { part: number })[] = [];
  for (const s of h.skins) for (const d of s.dots) {
    const m = n + skins.length;
    skins.push({ ...d, part: s.part });
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) {
      const xx = (d.x - x0) * G + i, yy = (d.y - y0) * G + j;
      if (xx < 0 || yy < 0 || xx >= FW || yy >= FH) continue;
      const k = yy * FW + xx;
      if (d.z > fz[k]) { fz[k] = d.z; ft[k] = m; }
    }
  }
  // --- each picture pixel: whose it is, and the mean of what is seen of it there
  const N1 = w * hh;
  const part = new Int32Array(N1).fill(-1), z1 = new Float32Array(N1).fill(-1e9), k1 = new Float32Array(N1), dots: (Dot | null)[] = new Array(N1).fill(null);
  const votes = new Map<number, number>();
  const nrm = (t: number, u: number, v: number): V3 => {
    const i = t * 9, k = 1 - u - v;
    const m = turn([h.N[i] * u + h.N[i + 3] * v + h.N[i + 6] * k, h.N[i + 1] * u + h.N[i + 4] * v + h.N[i + 7] * k, h.N[i + 2] * u + h.N[i + 5] * v + h.N[i + 8] * k]);
    const e = st.seen(m), s = norm([e[0] / SEEN, e[1] / SEEN, e[2]]);
    return s[2] < 0 ? [-s[0], -s[1], -s[2]] : s;
  };
  for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) {
    votes.clear();
    let full = 0;
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) {
      const t = ft[(y * G + j) * FW + x * G + i];
      if (t < 0) continue;
      full++;
      const p = t >= n ? skins[t - n].part : h.part[t];
      votes.set(p, (votes.get(p) ?? 0) + 1);
    }
    if (full < 4) continue;
    let best = -1, most = 0;
    for (const [p, c] of votes) if (c > most) { most = c; best = p; }
    let nx = 0, ny = 0, nz = 0, lit = 0, zz = 0, uu = 0, vv = 0, c = 0, tag = 0, diff = 0, spec = 0;
    let P: V3 = [0, 0, 0], own: RGB | undefined, lift: number | undefined;
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) {
      const q = (y * G + j) * FW + x * G + i, t = ft[q];
      if (t < 0 || (t >= n ? skins[t - n].part : h.part[t]) !== best) continue;
      let N: V3, L = 1;
      const qi: V3 = [(x0 + (x * G + i + 0.5) / G) / SEEN, (y0 + (y * G + j + 0.5) / G) / SEEN, fz[q]];
      if (t >= n) {
        const s = skins[t - n];
        N = s.n; tag = s.tag; own = s.own; lift = s.lift; P = add(P, s.p);
        if (shaded(add(qi, N, 0.9), 0.9)) L = 0;
      } else {
        const u = fu[q], v = fv[q], k = 1 - u - v;
        N = nrm(t, u, v);
        const a = t * 9, b = t * 6;
        P = add(P, [h.P[a] * u + h.P[a + 3] * v + h.P[a + 6] * k, h.P[a + 1] * u + h.P[a + 4] * v + h.P[a + 7] * k, h.P[a + 2] * u + h.P[a + 5] * v + h.P[a + 8] * k]);
        uu += h.U[b] * u + h.U[b + 2] * v + h.U[b + 4] * k;
        vv += h.U[b + 1] * u + h.U[b + 3] * v + h.U[b + 5] * k;
        tag = h.tag[t];
        if (shaded(add(qi, N, 0.55), 0.45 + 0.6 * (1 - Math.max(0, dot(N, LIGHT))))) L = 0;
      }
      const d = Math.max(0, dot(N, LIGHT));
      diff += d * L;
      spec += L * Math.max(0, dot(N, HALF));
      lit += L; zz += fz[q]; c++;
      nx += N[0]; ny += N[1]; nz += N[2];
    }
    const k = y * w + x;
    part[k] = best;
    z1[k] = zz / c;
    const N = norm([nx, ny, nz]);
    lit /= c;
    // (the light itself; where it does not reach, only the sky's: a little from above, less from below)
    k1[k] = 0.08 + 0.86 * (diff / c) + 0.1 * (0.5 - 0.5 * N[1]) + (1 - lit) * 0.24 * (0.5 + 0.5 * dot(N, LIGHT));
    dots[k] = { k: 0, lit, n: N, spec: spec / c, u: uu / c, v: vv / c, p: [P[0] / c, P[1] / c, P[2] / c], x: x0 + x, y: y0 + y, tag, own, lift };
  }
  // --- the old kind's parts, nearer at a pixel than he is, win it
  const flat = new Map<number, RGB>();
  (o.sheets ?? []).forEach((s) => {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (s.d[i * 4 + 3] === 0) continue;
      const zk = Number.isNaN(s.z[i]) ? s.near : s.z[i];
      const inX = x - x0, inY = y - y0, k = inY * w + inX, inside = inX >= 0 && inY >= 0 && inX < w && inY < hh;
      const have = Math.max(zOut[i], inside && part[k] >= 0 ? z1[k] : -Infinity);
      if (zk < have) continue;
      zOut[i] = zk;
      flat.set(i, [s.d[i * 4], s.d[i * 4 + 1], s.d[i * 4 + 2]]);
    }
  });
  // --- the painting
  const ga = o.glow ? iso3(st, turn(o.glow.a)) : null, gb = o.glow ? iso3(st, turn(o.glow.b)) : null;
  const deep = o.gap ?? 5, heart = o.form ? st.at(turn(o.form.c)) : null;
  const col: (RGB | null)[] = new Array(N1).fill(null), level = new Int8Array(N1).fill(-1);
  for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) {
    const k = y * w + x, p = part[k];
    if (p < 0) continue;
    const d = dots[k] as Dot, stuff = h.stuffs[h.parts[p].stuff];
    let v = k1[k];
    // (the dark of every fold: how much stands close before it)
    let occ = 0;
    for (let i = 0; i < 8; i++) {
      const r = i % 2 ? 2 : 3, a = i * 0.7854;
      const xx = x + Math.round(Math.cos(a) * r), yy = y + Math.round(Math.sin(a) * r);
      if (xx < 0 || yy < 0 || xx >= w || yy >= hh || part[yy * w + xx] < 0) continue;
      const dz = z1[yy * w + xx] - z1[k];
      if (dz > 1 && dz < 12) occ += 0.125;
    }
    v -= 0.22 * occ;
    if (o.form && heart) v += o.form.k * Math.max(-1, Math.min(1, ((d.x - heart[0]) * LIGHT[0] + (d.y - heart[1]) * LIGHT[1]) / o.form.r));
    // (its rim: it ends here in front of something, or of nothing, toward the light; and the dark just under what ends in front of it)
    const nb = (dx: number, dy: number): number => (x + dx < 0 || y + dy < 0 || x + dx >= w || y + dy >= hh ? -1 : (y + dy) * w + x + dx);
    let rim = false, under = 0, gap = false, seam = false;
    for (const [dx, dy] of [[-1, 0], [0, -1], [1, 0], [0, 1]] as const) {
      const j = nb(dx, dy), toward = dx + dy < 0;
      if (toward && (j < 0 || part[j] < 0 || (part[j] !== p && z1[k] - z1[j] > 0.6))) rim = true;
      if (j < 0 || part[j] < 0 || part[j] === p) continue;
      const dz = z1[j] - z1[k];
      // (what ends in front of it casts it dark on the side away from the light; on the other only where there is depth between the two)
      if (toward ? dz > 0.3 : dz > 1.6) under = Math.max(under, toward ? 1 : 0.8);
      if (dz > deep) gap = true;
      if (toward && dz > 0.5 && h.parts[part[j]].stuff !== h.parts[p].stuff && !h.stuffs[h.parts[part[j]].stuff].glows) seam = true;
    }
    if (rim && d.lit > 0.4 && !under) v += stuff.rim / (stuff.tones.length - 1);
    v -= under * (stuff.seam ?? 0.16);
    d.k = v;
    const got = stuff.paint ? stuff.paint(d) : v;
    if (typeof got !== 'number') { col[k] = got; continue; }
    const T = stuff.tones.length - 1;
    let i = Math.max(0, Math.min(T, Math.round(got * T)));
    if (seam || (gap && d.lit < 0.5)) i = -2;
    else if (gap) i = Math.min(i, 1);
    level[k] = i;
    if (i === -2) { col[k] = GAP; continue; }
    let c = stuff.tones[i];
    // (the weapon's light on its bearer: in two steps, never a haze)
    if (ga && gb && !stuff.dull && !stuff.glows) {
      const q: V3 = [(d.x + 0.5) / SEEN, (d.y + 0.5) / SEEN, z1[k]], ab = sub(gb, ga), t = Math.max(0, Math.min(1, dot(sub(q, ga), ab) / (dot(ab, ab) || 1)));
      const to = sub(add(ga, ab, t), q), far = Math.hypot(...to) / (o.glow as { far: number }).far, face = dot(d.n, norm(to));
      // (only a plane that looks at it, and near)
      if (face > 0.3 && far < 1) {
        const f = (1 - far) * face;
        if (f > 0.36) c = mixRGB(c, stuff.tint ?? [34, 208, 224], 0.46);
        else if (f > 0.17) c = mixRGB(c, stuff.tint ?? [30, 160, 200], 0.26);
      }
    }
    col[k] = c;
  }
  // (no lone dot of one tone in the midst of another of its own part: it takes the tone most of its neighbours have)
  for (let pass = 0; pass < 2; pass++) {
    const was = level.slice(), had = col.slice();
    for (let y = 1; y < hh - 1; y++) for (let x = 1; x < w - 1; x++) {
      const k = y * w + x;
      if (was[k] < 0 || h.stuffs[h.parts[part[k]].stuff].grain) continue;
      const js = [k - 1, k + 1, k - w, k + w].filter((j) => part[j] === part[k] && was[j] >= 0);
      if (js.length < 2 || js.some((j) => was[j] === was[k])) continue;
      const to = js.find((j) => js.filter((i) => was[i] === was[j]).length >= Math.max(2, js.length - 1));
      if (to !== undefined) { col[k] = had[to]; level[k] = was[to]; }
    }
  }
  const d8 = out.d;
  const put = (i: number, c: RGB): void => { d8[i * 4] = c[0]; d8[i * 4 + 1] = c[1]; d8[i * 4 + 2] = c[2]; d8[i * 4 + 3] = 255; };
  for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) {
    const k = y * w + x, i = (y + y0) * W + x + x0, c = col[k];
    if (!c || zOut[i] > -Infinity) continue;
    zOut[i] = z1[k];
    partOut[i] = part[k];
    put(i, c);
  }
  for (const [i, c] of flat) { partOut[i] = 1000; put(i, c); }
  // (HIS OUTSIDE, one dot of deep indigo round the whole of him and of deep teal round what glows: on a pale floor his lit side would be lost
  // without it. Never black, and never between two parts of him)
  {
    const ring: [number, RGB][] = [];
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      if (d8[i * 4 + 3] > 0) continue;
      const js = [i - 1, i + 1, i - W, i + W].filter((j) => d8[j * 4 + 3] > 0);
      if (js.length) ring.push([i, !o.out && js.every((j) => partOut[j] === 1000 || h.stuffs[h.parts[partOut[j]].stuff].glows) ? OUTSIDE.glow : OUTSIDE.him]);
    }
    for (const [i, c] of ring) put(i, c);
  }
  // (what lies under everything, and what over)
  const lay = (s: Px, over: boolean): void => {
    for (let i = 0; i < W * H; i++) if (s.d[i * 4 + 3] > 0 && (over || d8[i * 4 + 3] === 0)) put(i, [s.d[i * 4], s.d[i * 4 + 1], s.d[i * 4 + 2]]);
  };
  lay(st.under, false);
  lay(st.over, true);
  if (o.rim) edge(out, o.rim);
  return { px: out, z: zOut, part: partOut };
}
/**
 * WHAT TODAY'S SCULPTOR SHAPES, LIT BY THIS LIGHT (dev/sculpt.ts): the solids of `sc` marched as ever, to the dot; each stuff of it, piece by
 * piece, becomes a part of the heap, of the stuff `stuffOf` gives for its number. `mine`: the stage as he is turned. `each` may change a dot (the
 * way it faces beaten into planes, a tag). A colour the old stuff gave there of its own is kept as `own`, or, being one of its tones, as `lift`.
 */
export function marched(h: Heap, sc: Sculpt, view: PaintView, mine: Stage, ax: number, ay: number, size: { w: number; h: number }, stuffOf: (mat: number) => number, each?: (d: Skin, hit: Hit) => void): void {
  const got = new Map<number, { d: Skin; key: string; mat: number }>();
  sc.mats.forEach((m, i) => {
    const old = m.paint;
    m.paint = (hit) => {
      const e = mine.seen(hit.n), d: Skin = { x: hit.x, y: hit.y, z: mine.near(hit.p), n: norm([e[0] / SEEN, e[1] / SEEN, e[2]]), p: hit.p, tag: 0 };
      const c = old?.(hit);
      if (c && c !== m.ramp[hit.tone]) {
        const at = m.ramp.indexOf(c);
        if (at >= 0) d.lift = at - hit.tone;
        else d.own = tones(c)[0];
      }
      each?.(d, hit);
      got.set(hit.y * size.w + hit.x, { d, key: `${i}:${hit.prim.piece}`, mat: i });
      return '#000000';
    };
  });
  draw(sc, view, ax, ay, size);
  const parts = new Map<string, Skin[]>();
  for (const { d, key, mat } of got.values()) {
    let dots = parts.get(key);
    if (!dots) {
      parts.set(key, (dots = []));
      h.skins.push({ part: h.begin(stuffOf(mat), key), dots });
    }
    dots.push(d);
  }
}
/** The solids of a sculpture for the light alone, a little within themselves: the shadow it throws. */
export function ghostOf(h: Heap, sc: Sculpt): void {
  for (const p of sc.prims) {
    if (p.k === 'cone') {
      const t = norm(sub(p.b, p.a)), x = norm(cross(t, Math.abs(t[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])), y = cross(t, x);
      h.skin([ring(p.a, x, p.ra * 0.8, y, p.ra * 0.8, 7), ring(p.b, x, p.rb * 0.8, y, p.rb * 0.8, 7)], { ring: true, ghost: true });
    } else if (p.k === 'tri') h.skin([[p.a, p.b], [p.c, p.c]], { ghost: true, hard: true });
    else {
      const [x, y, z] = p.axes, k = p.k === 'box' ? 0.8 : 0.6;
      for (const [a, b, c] of [[x, y, z], [y, z, x], [z, x, y]]) for (const e of [k, -k])
        h.skin([[-k, -k], [k, k]].map(([i]) => [-k, k].map((j) => at3(p.c, a, i, b, j, c, e))), { ghost: true, hard: true });
    }
  }
}
function iso3(st: Stage, p: V3): V3 { const [x, y] = st.at(p); return [x / SEEN, y / SEEN, st.near(p)]; }
export function mixRGB(a: RGB, b: RGB, k: number): RGB { return [Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)]; }
export const INK_RGB: RGB = rgba(INK).slice(0, 3) as unknown as RGB;
