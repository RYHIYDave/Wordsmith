// HIS OWN MONSTERS, PAINTED PROPERLY: the tool (docs/audit/2026-12-24/briefs/monsters-as-picked.md). A figure he chose in October keeps its bones, its
// poses and its outline; only the PAINTING is new. Numbers in, one byte a dot out (which stuff, which of its seven tones), as dead_solid.ts gives them.
//   - ONE HARD LIGHT from the upper left, and the shadow each part throws on the next, with a sharp edge.
//   - NO BLACK OUTLINE, round nothing and round no part of him (26 December). Forms part by LIGHT AND SHADE: where one piece ends before another and
//     they are nearly as light, the farther one is two tones darker there, in ITS OWN STUFF (`seams` below); where light and shade already part them,
//     nothing is laid. Round him none: his stuff goes to his border, a tone darker on the side away from the light. What stands in the dot between two
//     bones close together is the hollow between them, deep in the bone's own tone.
//   - EVERY STUFF ITS OWN HAND: `Stuff` says how it takes light; `paint` says what was done to it, there, on its own skin (rust, a crack, a fold's
//     wear), in the piece's own places, so that it turns and moves with the piece and never swims.
//   - a dot is looked at in 16 places; the piece most of them see owns it, in one tone; a scrap of a single dot goes to the tone round it.
// Lengths: picture dots. A figure's own: x the way he faces, y to his left, z up; (0, 0, 0) the floor under him.
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { SIDES } from './dead_solid';
import type { Picture } from './dead_solid';

export const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
export const step = (a: number, b: number, v: number): number => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
export const hash = (a: number, b = 0, s = 0): number => { const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
/** Rough patches, about one length across, 0 to 1. */
export function noise(x: number, y: number, s = 0): number {
  const i = Math.floor(x), j = Math.floor(y), u = step(0, 1, x - i), v = step(0, 1, y - j);
  return (hash(i, j, s) * (1 - u) + hash(i + 1, j, s) * u) * (1 - v) + (hash(i, j + 1, s) * (1 - u) + hash(i + 1, j + 1, s) * u) * v;
}
export const plus = (o: V3, F: readonly [V3, V3, V3], a: number, b: number, c: number): V3 => add(o, add(add(mul(F[0], a), mul(F[1], b)), mul(F[2], c)));

/** How a stuff takes the light: `base` in the shade, `gain` more in the full light, `shine` a mirror's answer (`tight`: how small and hard, 14 where it is not said), `edge` its lit edge brighter. */
export interface Stuff { base: number; gain: number; shine?: number; edge?: number; through?: number; tight?: number }
/** What was done to the skin at (u, v) of a piece: lighter or darker, another stuff, or not there at all. */
export interface Touch { dk?: number; m?: number; gone?: boolean; tone?: number }
export interface Piece {
  /** What it is part of (falls with), and the group whose own pieces have only a soft seam between them. */
  part: string; group: string; m: number; dk: number;
  paint?: (u: number, v: number, back: boolean) => Touch | null;
  /** Seen in more of a dot's places than it is (a thread, a finger). */
  bold: number;
  /** The stuff of its other side (a cloth's inside), and how much darker that is. */
  inside?: number; insideDk?: number;
  /** It throws no shadow. */
  noShade?: boolean;
  /** Drawn as if this much further off: what October drew behind a thing it stands on (a crest behind the flat top of its helm). */
  behind?: number;
  /** Its edge is not caught by the light (a plane that ends level with the next). */
  dull?: boolean;
  /** Not of his body: the air a blade tore, dust. No seam, no edge of light, no part of his outline. */
  air?: boolean;
  /** It gives light: no seam is drawn on it, and what stands before it has a burning edge. */
  glow?: boolean;
}
interface Tri { p: [V3, V3, V3]; n: [V3, V3, V3]; u: [number, number, number, number, number, number]; s: number }
export interface Mark { p: V3; n?: V3; m: number; tone: number; w: number; h: number; s: number; eye?: number; through: number; on?: number }

/** A small picture laid dot for dot on a skin: its `mid` (column, row) at `p`; what each letter is: a stuff and its tone, or (`by`) the skin's own, so many tones lighter. `also`: other parts of him it may lie on, where they are hardly nearer. */
export interface Stamp { s: number; p: V3; rows: readonly string[]; mid: readonly [number, number]; ink: Readonly<Record<string, readonly [m: number, tone: number] | { by: number }>>; through: number; also?: readonly string[]; eyes?: readonly (readonly [col: number, row: number, r: number])[] }

export class Figure {
  tris: Tri[] = [];
  pieces: Piece[] = [];
  marks: Mark[] = [];
  stamps: Stamp[] = [];
  /** What is under the floor is not drawn. */
  floorCut = true;
  /** Fires in him: where, how far each lights what of him faces it, how strongly. */
  fires: { p: V3; r: number; k: number }[] = [];
  /** Their light on the place round him: where, how wide, how strong, what colour. */
  hearths: { p: V3; r: number; a: number; c?: string }[] = [];
  /** The skulls of him, and the way each looks (for the measure: tools/picked_measure.ts). */
  skulls: { part: string; p: V3; f: V3; r: number }[] = [];
  part = '';
  piece(m: number, group: string, more: Partial<Piece> = {}): number {
    this.pieces.push({ part: this.part, group, m, dk: 0, bold: 1, ...more });
    return this.pieces.length - 1;
  }
  tri(s: number, p: [V3, V3, V3], u: Tri['u'], n?: [V3, V3, V3]): void {
    const f = norm(cross(sub(p[1], p[0]), sub(p[2], p[0])), [0, 0, 1]);
    this.tris.push({ p, n: n ?? [f, f, f], u, s });
  }
  /** Points laid row by row over (u, v); its way of facing smooth unless `flat`; `closed`: each row goes round (its last is its first). */
  net(s: number, rows: readonly (readonly V3[])[], uv: (i: number, j: number) => [number, number], o: { flat?: boolean; closed?: boolean } = {}): void {
    const R = rows.length, C = rows[0].length;
    const at = (i: number, j: number): V3 => rows[clamp(i, 0, R - 1)][o.closed ? (((j % (C - 1)) + C - 1) % (C - 1)) : clamp(j, 0, C - 1)];
    const N = o.flat ? null : rows.map((r, i) => r.map((_, j) => norm(cross(sub(at(i, j + 1), at(i, j - 1)), sub(at(i + 1, j), at(i - 1, j))), [0, 0, 1])));
    for (let i = 0; i + 1 < R; i++) for (let j = 0; j + 1 < C; j++) {
      const a = rows[i][j], b = rows[i][j + 1], c = rows[i + 1][j + 1], d = rows[i + 1][j];
      const [ua, va] = uv(i, j), [ub, vb] = uv(i, j + 1), [uc, vc] = uv(i + 1, j + 1), [ud, vd] = uv(i + 1, j);
      this.tri(s, [a, b, c], [ua, va, ub, vb, uc, vc], N ? [N[i][j], N[i][j + 1], N[i + 1][j + 1]] : undefined);
      this.tri(s, [a, c, d], [ua, va, uc, vc, ud, vd], N ? [N[i][j], N[i + 1][j + 1], N[i + 1][j]] : undefined);
    }
  }
  /** A bone through points, as thick at each as `r` says; (u, v): how far along it in dots, how far round it (0 to 1). `flat`: [way, k]: k as thick that way. */
  tube(s: number, pts: readonly V3[], r: readonly number[], o: { n?: number; flat?: [V3, number]; caps?: boolean } = {}): void {
    const n = o.n ?? 10, rows: V3[][] = [];
    let X: V3 = norm(cross(sub(pts[pts.length - 1], pts[0]), [0.31, 0.2, 0.93]), [1, 0, 0]);
    const L: number[] = [0];
    for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + len(sub(pts[i], pts[i - 1])));
    const ring = (p: V3, t: V3, k: number): V3[] => {
      X = norm(sub(X, mul(t, dot(X, t))), [1, 0, 0]);
      const Y = cross(t, X);
      return Array.from({ length: n + 1 }, (_, j) => {
        const a = (j / n) * Math.PI * 2;
        let d = add(mul(X, Math.cos(a) * k), mul(Y, Math.sin(a) * k));
        if (o.flat) d = sub(d, mul(o.flat[0], dot(d, o.flat[0]) * (1 - o.flat[1])));
        return add(p, d);
      });
    };
    const way = (i: number): V3 => norm(sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)]));
    const uu: number[] = [];
    const push = (p: V3, t: V3, k: number, u: number): void => { rows.push(ring(p, t, k)); uu.push(u); };
    if (o.caps !== false) { const t = way(0), k = r[0]; push(add(pts[0], mul(t, -k * 0.75)), t, k * 0.05, 0); push(add(pts[0], mul(t, -k * 0.5)), t, k * 0.7, 0); }
    pts.forEach((p, i) => push(p, way(i), r[i], L[i]));
    if (o.caps !== false) { const e = pts.length - 1, t = way(e), k = r[e]; push(add(pts[e], mul(t, k * 0.5)), t, k * 0.7, L[e]); push(add(pts[e], mul(t, k * 0.75)), t, k * 0.05, L[e]); }
    this.net(s, rows, (i, j) => [uu[i], j / n], { closed: true });
  }
  /** A lump, half-lengths `r` along F's ways; (u, v): longitude (0 to 1, from F[0] toward F[1]) and height (-1 to 1 along F[2]). */
  lump(s: number, c: V3, F: readonly [V3, V3, V3], r: V3, o: { from?: number; to?: number; nu?: number; nv?: number } = {}): void {
    const nu = o.nu ?? 18, nv = o.nv ?? 10, z0 = o.from ?? -1, z1 = o.to ?? 1, b0 = Math.asin(z0), b1 = Math.asin(z1);
    const rows: V3[][] = [], h: number[] = [];
    // (a right hand's ways and a left hand's: its outside stays its outside)
    const turn = dot(cross(F[0], F[1]), F[2]) < 0 ? -1 : 1;
    for (let i = 0; i <= nv; i++) {
      const b = clamp(b0 + ((b1 - b0) * i) / nv, -1.56, 1.56);
      h.push(Math.sin(b));
      rows.push(Array.from({ length: nu + 1 }, (_, j) => { const a = ((turn * j) / nu) * Math.PI * 2; return plus(c, F, r[0] * Math.cos(b) * Math.cos(a), r[1] * Math.cos(b) * Math.sin(a), r[2] * Math.sin(b)); }));
    }
    this.net(s, rows, (i, j) => [turn > 0 ? j / nu : 1 - j / nu, h[i]], { closed: true });
  }
  /** Flat pieces with hard edges: a polygon of points `sec` (across, thick) carried along; closed. (u, v): along in dots, round 0 to 1. */
  bar(s: number, from: V3, way: V3, wide: V3, thick: V3, at: readonly (readonly [u: number, kw: number, kt: number])[], sec: readonly (readonly [number, number])[], caps = true): void {
    const C = [...sec, sec[0]];
    const row = ([u, kw, kt]: readonly [number, number, number]): V3[] => C.map(([a, b]) => add(add(from, mul(way, u)), add(mul(wide, a * kw), mul(thick, b * kt))));
    const rows = at.map(row);
    this.net(s, rows, (i, j) => [at[i][0], j / sec.length], { flat: true });
    if (caps) for (const i of [0, rows.length - 1]) { const mid = add(from, mul(way, at[i][0])); for (let j = 0; j + 1 < C.length; j++) this.tri(s, [mid, rows[i][j], rows[i][j + 1]], [at[i][0], 0, at[i][0], 0, at[i][0], 0]); }
  }
  /** One dot or a few on a skin already painted; seen only where that skin (`n`) faces the eye and nothing stands before it. */
  mark(s: number, p: V3, m: number, tone: number, o: { n?: V3; w?: number; h?: number; eye?: number; through?: number; on?: number } = {}): void {
    this.marks.push({ p, on: o.on, n: o.n, m, tone, w: o.w ?? 1, h: o.h ?? 1, s, eye: o.eye, through: o.through ?? 1.6 });
  }
}

const LIGHT = norm([-0.6, 0.42, 0.68]);
const BOUNCE = norm([0.75, 0.35, -0.35]);
const EYE: V3 = [0, Math.sqrt(3) / 2, 0.5];
const HALF = norm(add(LIGHT, EYE));
const ACROSS = 1.1547, NEAR = 0.57735, SS = 4, LS = 3;
export interface Look { stuffs: readonly Stuff[]; ink: number; rim: number; index: (m: number, tone: number) => number; /** The list of colours its numbers stand in. */ colours: readonly (readonly number[])[]; voids: readonly number[]; ember?: number; unlit?: readonly number[] }

/** How forms part (his words, 26 December 2026: “Nothing should have those black cartoony outlines.”). `dark`: no seam is darker than this (of 255); `apart`: by how much the one behind
 *  is darker than the one before it, at their meeting, and `deeper` still where it lies far behind (through his ribs); `round`: how many tones his border falls on the side away from the light. */
export const SEAMS = { dark: 38, apart: 84, deeper: 80, round: 2 };

/** `o` from side `v` (dead_solid.ts SIDES), (0, 0) the floor's point under him. */
export function paintPicked(o: Figure, v: number, K: Look, how: { rim?: boolean; plain?: boolean } = {}): Picture & { flat: Uint8Array } {
  const S = SIDES[v];
  const E = (p: V3): V3 => [p[0] * S.f[0] + p[1] * S.l[0], p[0] * S.f[1] + p[1] * S.l[1], p[2]];
  const pr = (p: V3): V3 => [p[0] * ACROSS, p[1] * NEAR - p[2], dot(p, EYE)];
  const T = o.tris, W = T.map((t) => t.p.map(E) as [V3, V3, V3]), Nn = T.map((t) => t.n.map(E) as [V3, V3, V3]);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const Q = W.map((t) => t.map((p) => { const q = pr(p); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); return q; }) as [V3, V3, V3]);
  const ox = Math.floor(x0) - 3, oy = Math.floor(y0) - 3, w = Math.ceil(x1) + 3 - ox, h = Math.ceil(y1) + 3 - oy;
  /** Every place a flat covers: which flat, where on it. */
  const raster = (P: [V3, V3, V3][], bw: number, bh: number, skip?: (n: number) => boolean): { z: Float32Array; t: Int32Array; b: Float32Array } => {
    const z = new Float32Array(bw * bh).fill(-1e9), tt = new Int32Array(bw * bh).fill(-1), bb = new Float32Array(bw * bh * 2);
    for (let n = 0; n < P.length; n++) {
      if (skip && skip(n)) continue;
      const [a, b, c] = P[n], den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
      if (Math.abs(den) < 1e-9) continue;
      const g = o.pieces[T[n].s], U = T[n].u, wz = W[n], far = P === scene ? g.behind ?? 0 : 0;
      const X0 = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]) - 0.5)), X1 = Math.min(bw - 1, Math.floor(Math.max(a[0], b[0], c[0]) - 0.5));
      const Y0 = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]) - 0.5)), Y1 = Math.min(bh - 1, Math.floor(Math.max(a[1], b[1], c[1]) - 0.5));
      for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
        const px = x + 0.5 - c[0], py = y + 0.5 - c[1];
        const i = ((b[1] - c[1]) * px + (c[0] - b[0]) * py) / den, j = ((c[1] - a[1]) * px + (a[0] - c[0]) * py) / den, k = 1 - i - j;
        if (i < -1e-6 || j < -1e-6 || k < -1e-6) continue;
        const d = i * a[2] + j * b[2] + k * c[2] - far, q = y * bw + x;
        if (d <= z[q]) continue;
        if (o.floorCut && i * wz[0][2] + j * wz[1][2] + k * wz[2][2] < 0) continue;
        if (g.paint) { const m = g.paint(U[0] * i + U[2] * j + U[4] * k, U[1] * i + U[3] * j + U[5] * k, false); if (m && m.gone) continue; }
        z[q] = d; tt[q] = n; bb[q * 2] = i; bb[q * 2 + 1] = j;
      }
    }
    return { z, t: tt, b: bb };
  };
  const scene = Q.map((t) => t.map((p) => [(p[0] - ox) * SS, (p[1] - oy) * SS, p[2]] as V3) as [V3, V3, V3]);
  const B = raster(scene, w * SS, h * SS);
  const lx = norm(cross([0, 0, 1], LIGHT)), ly = cross(LIGHT, lx);
  let u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
  const LQ = W.map((t) => t.map((p) => { const q: V3 = [dot(p, lx), dot(p, ly), dot(p, LIGHT)]; u0 = Math.min(u0, q[0]); u1 = Math.max(u1, q[0]); v0 = Math.min(v0, q[1]); v1 = Math.max(v1, q[1]); return q; }) as [V3, V3, V3]);
  const lw = Math.ceil((u1 - u0) * LS) + 5, lh = Math.ceil((v1 - v0) * LS) + 5;
  const L = raster(LQ.map((t) => t.map((p) => [(p[0] - u0) * LS + 2, (p[1] - v0) * LS + 2, p[2]] as V3) as [V3, V3, V3]), lw, lh, (n) => !!o.pieces[T[n].s].noShade || !!o.pieces[T[n].s].air);

  const own = new Int32Array(w * h).fill(-1), mat = new Int16Array(w * h), tone = new Float32Array(w * h), deep = new Float32Array(w * h).fill(-1e9), fixed = new Uint8Array(w * h);
  const warm = new Float32Array(w * h), fires = o.fires.map((e) => ({ ...e, p: E(e.p) }));
  type Seen = { s: number; c: number; z: number; f: number; mk: Map<number, [number, number, number]> };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const seen: Seen[] = [];
    let all = 0;
    for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) {
      const q = (y * SS + j) * w * SS + x * SS + i, n = B.t[q];
      if (n < 0) continue;
      const t = T[n], g = o.pieces[t.s], a = B.b[q * 2], b = B.b[q * 2 + 1], c = 1 - a - b;
      all += g.bold;
      const P = add(add(mul(W[n][0], a), mul(W[n][1], b)), mul(W[n][2], c));
      let N = norm(add(add(mul(Nn[n][0], a), mul(Nn[n][1], b)), mul(Nn[n][2], c)));
      // (which side of it one sees: a cloth's inside is another matter than its outside)
      const F = norm(cross(sub(W[n][1], W[n][0]), sub(W[n][2], W[n][0]))), back = dot(F, EYE) * Math.sign(dot(F, N) || 1) < 0;
      if (dot(N, EYE) < 0) N = back ? mul(N, -1) : norm(sub(N, mul(EYE, dot(N, EYE) * 1.02)));
      const inside = back && g.inside !== undefined;
      const touch = g.paint ? g.paint(t.u[0] * a + t.u[2] * b + t.u[4] * c, t.u[1] * a + t.u[3] * b + t.u[5] * c, back) : null;
      const m = inside ? g.inside! : touch?.m ?? g.m, st = K.stuffs[m];
      const X = Math.floor((dot(P, lx) - u0) * LS + 2), Y = Math.floor((dot(P, ly) - v0) * LS + 2);
      const dark = X >= 0 && Y >= 0 && X < lw && Y < lh && L.z[Y * lw + X] > dot(P, LIGHT) + 1.0;
      const l = Math.max(0, dot(N, LIGHT));
      let k = st.base + 0.07 * Math.max(0, N[2]) + 0.09 * Math.max(0, dot(N, BOUNCE)) + (dark ? 0.1 * l : st.gain * l);
      if (st.shine && !dark) k += st.shine * Math.max(0, dot(N, HALF)) ** (st.tight ?? 14);
      k += g.dk + (inside ? g.insideDk ?? 0 : 0) + (touch?.dk ?? 0);
      if (touch?.tone !== undefined) k = (touch.tone + 0.5) / 7;
      let e = seen.find((r) => r.s === t.s);
      if (!e) seen.push((e = { s: t.s, c: 0, z: -1e9, f: 0, mk: new Map() }));
      for (const q2 of fires) { const d2 = sub(q2.p, P), far = len(d2); if (far < q2.r) e.f += g.bold * q2.k * (0.04 + 0.96 * Math.max(0, dot(N, d2) / Math.max(0.1, far))) * (1 - far / q2.r) ** 1.2; }
      e.c += g.bold; e.z = Math.max(e.z, B.z[q]);
      const r = e.mk.get(m);
      if (r) { r[0]++; r[1] += k; if (touch?.tone !== undefined) r[2]++; } else e.mk.set(m, [1, k, touch?.tone !== undefined ? 1 : 0]);
    }
    if (all < SS * SS * 0.45) continue;
    let g = seen[0];
    for (const e of seen) if (e.c + e.z * 0.05 > g.c + g.z * 0.05) g = e;
    const q = y * w + x;
    let bm = 0, bc: [number, number, number] = [0, 0, 0];
    for (const [m, r] of g.mk) if (r[0] > bc[0]) { bm = m; bc = r; }
    own[q] = g.s; mat[q] = bm; tone[q] = bc[1] / bc[0]; deep[q] = g.z; warm[q] = g.f / g.c; fixed[q] = bc[2] * 2 > bc[0] ? 1 : 0;
  }
  // --- tones, then what the hand adds: lit edges, no lonely dots ---
  const nbs = (x: number, y: number): number[] => [x > 0 ? y * w + x - 1 : -1, y > 0 ? (y - 1) * w + x : -1, x < w - 1 ? y * w + x + 1 : -1, y < h - 1 ? (y + 1) * w + x : -1];
  const t7 = new Int8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const q = y * w + x;
    if (own[q] < 0) continue;
    let k = tone[q];
    const st = K.stuffs[mat[q]];
    if (o.pieces[own[q]].air) { t7[q] = Math.floor(clamp(k, 0, 0.999) * 7); fixed[q] = 1; continue; }
    if (st.edge && k > 0.3 && !o.pieces[own[q]].dull) { const nb = nbs(x, y); if ([nb[0], nb[1]].some((e) => e < 0 || own[e] < 0 || (own[e] !== own[q] && deep[e] < deep[q] - 1))) k += st.edge; }
    t7[q] = Math.floor(clamp(k, 0, 0.999) * 7);
  }
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const q = y * w + x;
    if (own[q] < 0 || fixed[q]) continue;
    const nb = nbs(x, y).filter((e) => own[e] === own[q] && mat[e] === mat[q]).map((e) => t7[e]);
    if (nb.length < 3) continue;
    const lo = Math.min(...nb), hi = Math.max(...nb);
    if (t7[q] < lo) t7[q] = lo; else if (t7[q] > hi) t7[q] = hi;
  }
  // --- what a fire of his own lights: its colours; and the edge of whatever stands before it ---
  if (K.ember !== undefined) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const q = y * w + x;
    if (own[q] < 0 || o.pieces[own[q]].glow || (K.unlit ?? []).includes(mat[q])) continue;
    // (lit from behind: its upper edge burns, the rest of it stands dark against the fire)
    const over = y > 0 ? q - w : -1, by = over >= 0 && own[over] >= 0 && o.pieces[own[over]].glow && deep[over] < deep[q];
    if (warm[q] > 0.2) { t7[q] = Math.floor(clamp(Math.max(warm[q], tone[q] * 0.5 + warm[q] * 0.55), 0, 0.999) * 7); mat[q] = K.ember; }
    if (by) { mat[q] = K.ember; t7[q] = Math.max(t7[q], 4); }
  }
  const d = new Uint8Array(w * h);
  for (let q = 0; q < w * h; q++) if (own[q] >= 0) d[q] = K.index(mat[q], t7[q]);
  // --- the seams: where one form ends before another (SEAMS, above) ---
  const lum = (i: number): number => { const c = K.colours[i]; return 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]; };
  /** The darkest tone of a stuff that a seam may have: never near black. */
  const lows = K.stuffs.map((_, m) => { for (let t = 0; t < 7; t++) if (lum(K.index(m, t)) >= SEAMS.dark) return t; return 6; });
  const edges: number[] = [], body = d.slice(), fixedStuff = (q: number): boolean => (K.unlit ?? []).includes(mat[q]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const q = y * w + x, nb = nbs(x, y);
    if (own[q] < 0) {
      // (his border, and the hollow between two of his forms)
      const by = nb.map((e) => (e >= 0 && own[e] >= 0 && !o.pieces[own[e]].air ? e : -1));
      let from = -1;
      for (const e of by) if (e >= 0 && (from < 0 || (K.voids.includes(mat[from]) && !K.voids.includes(mat[e])) || (K.voids.includes(mat[from]) === K.voids.includes(mat[e]) && lum(body[e]) > lum(body[from])))) from = e;
      if (from < 0) continue;
      const m = mat[from], t = t7[from], far = (i: number, dx: number, dy: number): boolean => { for (let k = 1; k <= 2; k++) { const X = x + dx * k, Y = y + dy * k; if (X >= 0 && Y >= 0 && X < w && Y < h && own[Y * w + X] >= 0) return by[i] < 0 || k === 1; } return false; };
      // (a fire's border is its own deep pink; what is void or breath goes on as it is)
      if (fixedStuff(from)) { d[q] = o.pieces[own[from]].glow || lum(body[from]) > 100 ? K.index(m, Math.min(t, Math.max(lows[m], t - 2))) : body[from]; continue; }
      if ((by[0] >= 0 && far(2, 1, 0)) || (by[2] >= 0 && far(0, -1, 0)) || (by[1] >= 0 && far(3, 0, 1)) || (by[3] >= 0 && far(1, 0, -1))) d[q] = K.index(m, 0);
      else {
        // (a thin form, a bone or a finger, keeps its slenderness: its border is a tone deeper all round)
        const side = by.indexOf(from), dx = [-1, 0, 1, 0][side], dy = [0, -1, 0, 1][side];
        let wide = 0;
        for (let k = 1; k <= 5; k++) { const X = x + dx * k, Y = y + dy * k; if (X < 0 || Y < 0 || X >= w || Y >= h || own[Y * w + X] < 0) break; wide++; }
        const lit = (by[2] >= 0 || by[3] >= 0) && by[0] < 0 && by[1] < 0;
        d[q] = K.index(m, Math.min(t, Math.max(lows[m], t - (lit ? 0 : SEAMS.round) - (wide <= 4 ? 1 : 0))));
        edges.push(q);
      }
      continue;
    }
    if (o.pieces[own[q]].air || fixedStuff(q)) continue;
    const m = mat[q], t = t7[q], mine = lum(body[q]);
    let to = t;
    for (const e of nb) {
      if (e < 0 || own[e] < 0 || own[e] === own[q] || o.pieces[own[e]].air || o.pieces[own[q]].glow || deep[e] <= deep[q] + 0.9) continue;
      // (the farther one the lighter, by much: they part already, a tone is enough)
      const front = lum(body[e]);
      if (mine - front >= SEAMS.apart * 0.6) { to = Math.min(to, t - 1); continue; }
      const by = SEAMS.apart + SEAMS.deeper * clamp((deep[e] - deep[q] - 1.5) / 2.5);
      let k = t;
      while (k > 0 && front - lum(K.index(m, k)) < by) k--;
      to = Math.min(to, k);
    }
    if (to < t) d[q] = K.index(m, Math.min(t, Math.max(lows[m], to)));
  }
  // (no lonely dot along his border: one that is like none beside it goes with the nearest in lightness)
  for (const q of edges) {
    const nb = nbs(q % w, (q / w) | 0).filter((e) => e >= 0 && d[e]);
    if (nb.length < 2 || nb.some((e) => d[e] === d[q])) continue;
    let to = -1;
    for (const e of nb) if (lum(d[e]) >= SEAMS.dark && (to < 0 || Math.abs(lum(d[e]) - lum(d[q])) < Math.abs(lum(d[to]) - lum(d[q])))) to = e;
    if (to >= 0) d[q] = d[to];
  }
  // --- the small marks, on whole dots ---
  const eyes: [number, number, number][] = [];
  for (const e of o.marks) {
    if (e.n && dot(E(e.n), EYE) < 0.12) continue;
    const p = pr(E(e.p)), X = Math.round(p[0] - ox - e.w / 2), Y = Math.round(p[1] - oy - e.h / 2);
    let shown = false;
    for (let j = 0; j < e.h; j++) for (let i = 0; i < e.w; i++) {
      const xx = X + i, yy = Y + j, q = yy * w + xx;
      if (xx < 0 || yy < 0 || xx >= w || yy >= h || own[q] < 0 || deep[q] > p[2] + e.through) continue;
      if (o.pieces[own[q]].part !== o.pieces[e.s].part || (e.on !== undefined && mat[q] !== e.on)) continue;
      d[q] = e.tone < 0 ? K.index(mat[q], clamp(t7[q] + e.tone, 0, 6)) : K.index(e.m, e.tone);
      shown = true;
    }
    if (shown && e.eye) eyes.push([X + ox + e.w / 2, Y + oy + e.h / 2, e.eye]);
  }
  for (const e of o.stamps) {
    const p = pr(E(e.p)), X = Math.floor(p[0]) - ox - e.mid[0], Y = Math.floor(p[1]) - oy - e.mid[1], on = new Set<number>();
    e.rows.forEach((row, j) => [...row].forEach((ch, i) => {
      const k = e.ink[ch], xx = X + i, yy = Y + j, q = yy * w + xx;
      if (!k || xx < 0 || yy < 0 || xx >= w || yy >= h || own[q] < 0 || deep[q] > p[2] + e.through) return;
      const part = o.pieces[own[q]].part;
      if (part !== o.pieces[e.s].part && (!e.also?.includes(part) || 'by' in k || deep[q] > p[2] + 3)) return;
      d[q] = 'by' in k ? K.index(o.pieces[e.s].m, clamp(t7[q] + k.by, 0, 6)) : K.index(k[0], k[1]);
      on.add(j * 100 + i);
    }));
    for (const [i, j, r] of e.eyes ?? []) if (on.has(j * 100 + i)) eyes.push([X + ox + i + 0.5, Y + oy + j + 0.5, r]);
  }
  const flat = new Uint8Array(w * h);
  for (let q = 0; q < w * h; q++) flat[q] = d[q] && !(own[q] >= 0 && o.pieces[own[q]].air) ? 1 : 0;
  // --- the enemy's edge of light, outside only ---
  if (how.rim !== false) {
    const out = new Uint8Array(w * h), st = [0];
    out[0] = 1;
    while (st.length) { const q = st.pop()!; for (const e of nbs(q % w, (q / w) | 0)) if (e >= 0 && !out[e] && !d[e]) { out[e] = 1; st.push(e); } }
    for (let q = 0; q < w * h; q++) if (!d[q] && out[q] && nbs(q % w, (q / w) | 0).some((e) => e >= 0 && flat[e])) d[q] = K.rim;
  }
  const hearths = o.hearths.map((e) => { const p = pr(E(e.p)); return [p[0], p[1], e.r, e.a, e.c] as unknown as [number, number, number, number]; });
  return { w, h, x: ox, y: oy, d, eyes, flat, hearths };
}
export { add, cross, dot, len, lerp3, mul, norm, sub };
export type { V3 };
