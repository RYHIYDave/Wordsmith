// THE TOOL UNDER THE HEROES PAINTED ANEW (art/ranger_anew.ts): a figure as a solid of FLAT PIECES, painted by one light. Numbers in,
// colours out; nothing here knows whose figure it is. As the salt worm is painted, at a hero's size:
//   - ONE LIGHT, from the upper left of the picture, and THE FIGURE'S OWN SHADOW on itself, with a sharp edge (the light has its own
//     view of him, and what it does not see is in shadow);
//   - every stuff has SEVEN TONES whose colour turns as they darken, and its own answer to light (`Stuff`);
//   - NO INK where two parts meet: the one behind goes dark along the edge of the one before it, in its own colour. A dark line only
//     outside him, on the side away from the light;
//   - a picture dot is looked at in 16 places: the part most of them see owns it, in the tone of the middle one of them, so that a
//     plane stays one clean tone and an edge is one clean line (no smoothing);
//   - what glows (a string, a feather) throws its colour on the planes that face it, in two steps.
import { Px, rgba } from '../engine/px';
import { edge } from './kit';
import type { Sheet, Stage } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

export type RGB = readonly [number, number, number];
const hex = (c: string): RGB => rgba(c).slice(0, 3) as unknown as RGB;
export const ramp7 = (...c: string[]): readonly RGB[] => c.map(hex);

/** A stuff: its seven tones (darkest first) and how it takes the light. */
export interface Stuff {
  ramp: readonly RGB[];
  /** Added to all its light. */
  lift?: number;
  /** How strongly it turns from light to dark (1: as wool). */
  gain?: number;
  /** Polished: from this much of a mirror's answer on (0 to 1) it is `shine` tones lighter. None: matt. */
  gloss?: number;
  shine?: number;
  /** Its lit upper edge, worn or caught by the light, a tone lighter. */
  edge?: boolean;
  /** Dots mixed where two tones meet (big soft cloth only): how wide. */
  soft?: number;
  /** It lets light through its shadows (skin): the least tone it goes to. */
  least?: number;
  /** What the glow of others does to it (1 as cloth; 0 nothing). */
  takes?: number;
  /** Seen in more of a dot's 16 places than it is (thin things that must not break up). */
  bold?: number;
  /** Something of its own at a point (u, v as the piece was laid): a change of tone, or another stuff's number and a tone. */
  paint?: (u: number, v: number, tone: number, p: V3) => number | readonly [number, number];
}
/** What glows and lights what is near it: a line from `a` to `b`. */
export interface Glow { a: V3; b: V3; r: number; k: number }

type Tri = { p: readonly [V3, V3, V3]; n: V3; uv: readonly [number, number, number, number, number, number]; m: number; back: number; g: number; dk: number };

export interface Lay {
  /** A tone's worth of light more or less (about 0.14 a tone), by where on it. */
  dk?: (i: number, j: number) => number;
  /** The stuff of its other side (a cloak's lining). */
  back?: number;
  /** Open round (a sheet), not closed on itself. */
  open?: boolean;
  /** A lid at its first and its last ring. */
  cap?: readonly [boolean, boolean];
}

/** A figure being built. */
export class Solid7 {
  readonly tris: Tri[] = [];
  readonly stuffs: Stuff[] = [];
  readonly glows: Glow[] = [];
  readonly dots: { p: V3; m: number; tone: number; on: number; dx: number; dy: number; through: number }[] = [];
  private names = new Map<string, number>();
  stuff(s: Stuff): number {
    this.stuffs.push(s);
    return this.stuffs.length - 1;
  }
  private g(name: string): number {
    let n = this.names.get(name);
    if (n === undefined) this.names.set(name, (n = this.names.size));
    return n;
  }
  tri(name: string, m: number, a: V3, b: V3, c: V3, dk = 0, back = -1, uv: Tri['uv'] = [0, 0, 1, 0, 0, 1], n?: V3): void {
    const f = n ?? norm(cross(sub(b, a), sub(c, a)), [0, 0, 1]);
    this.tris.push({ p: [a, b, c], n: f, uv, m, back, g: this.g(name), dk });
  }
  /** The parts' names, by their numbers. */
  parts(): string[] {
    return [...this.names.keys()];
  }
  /** One flat piece of four corners. */
  quad(name: string, m: number, a: V3, b: V3, c: V3, d: V3, dk = 0, back = -1, uv: readonly [number, number, number, number] = [0, 0, 1, 1]): void {
    const n = norm(cross(sub(c, a), sub(d, b)), [0, 0, 1]);
    const [u0, v0, u1, v1] = uv;
    this.tri(name, m, a, b, c, dk, back, [u0, v0, u1, v0, u1, v1], n);
    this.tri(name, m, a, c, d, dk, back, [u0, v0, u1, v1, u0, v1], n);
  }
  /** A skin over rings of points (each ring as many): u along the rings, v round one. */
  loft(name: string, m: number, rings: readonly (readonly V3[])[], o: Lay = {}): void {
    const nr = rings.length - 1;
    const nc = rings[0].length;
    const cols = o.open ? nc - 1 : nc;
    for (let i = 0; i < nr; i++) for (let j = 0; j < cols; j++) {
      const k = (j + 1) % nc;
      this.quad(name, m, rings[i][j], rings[i + 1][j], rings[i + 1][k], rings[i][k], o.dk ? o.dk(i, j) : 0, o.back ?? -1, [i / nr, j / cols, (i + 1) / nr, (j + 1) / cols]);
    }
    for (const [on, ri] of [[o.cap?.[0], 0], [o.cap?.[1], nr]] as const) {
      if (!on) continue;
      const r = rings[ri];
      const c = mul(r.reduce((s, p) => add(s, p), [0, 0, 0] as V3), 1 / nc);
      for (let j = 0; j < nc; j++) this.tri(name, m, c, r[j], r[(j + 1) % nc], 0, -1, [ri ? 1 : 0, 0.5, ri ? 1 : 0, 0.5, ri ? 1 : 0, 0.5]);
    }
  }
  /** A block: its middle and its three half-lengths. */
  block(name: string, m: number, c: V3, x: V3, y: V3, z: V3, dk = 0): void {
    const at = (a: number, b: number, d: number): V3 => add(c, add(mul(x, a), add(mul(y, b), mul(z, d))));
    this.loft(name, m, [[at(-1, -1, -1), at(-1, 1, -1), at(-1, 1, 1), at(-1, -1, 1)], [at(1, -1, -1), at(1, 1, -1), at(1, 1, 1), at(1, -1, 1)]], { cap: [true, true], dk: () => dk });
  }
  /** A ball of flat pieces. */
  ball(name: string, m: number, c: V3, x: V3, y: V3, z: V3, nu = 5, nv = 8, dk = 0): void {
    const rings: V3[][] = [];
    for (let i = 0; i <= nu; i++) {
      const a = -Math.PI / 2 + (Math.PI * i) / nu;
      const r = Math.max(0.05, Math.cos(a));
      rings.push(Array.from({ length: nv }, (_, j) => {
        const b = ((j + 0.5) / nv) * Math.PI * 2;
        return add(c, add(mul(z, Math.sin(a)), add(mul(x, Math.cos(b) * r), mul(y, Math.sin(b) * r))));
      }));
    }
    this.loft(name, m, rings, { dk: () => dk });
  }
  /** A dot put where its point is seen on the piece `on`: an eye. */
  dot(p: V3, m: number, tone: number, on: string, dx = 0, dy = 0, through = 1.6): void {
    this.dots.push({ p, m, tone, on: this.g(on), dx, dy, through });
  }
}

/** A ring round `c`: `n` points, `x` where 0 degrees is, `y` where 90 is; `f`: each point's own share of its radius. */
export function ring(c: V3, x: V3, y: V3, n: number, f?: (deg: number, j: number) => number, turn = 0): V3[] {
  return Array.from({ length: n }, (_, j) => {
    const a = ((j / n) * 360 + turn) * (Math.PI / 180);
    const k = f ? f((j / n) * 360 + turn, j) : 1;
    return add(c, add(mul(x, Math.cos(a) * k), mul(y, Math.sin(a) * k)));
  });
}
/** Rings along a bent line: at each place its middle, its half-lengths toward `ref` and across; square to the line there. */
export function along(ps: readonly { p: V3; x: number; y: number; o?: number }[], ref: V3, n: number, turn = 0, f?: (i: number, deg: number) => number): V3[][] {
  return ps.map((r, i) => {
    const t = norm(sub(ps[Math.min(ps.length - 1, i + 1)].p, ps[Math.max(0, i - 1)].p), [0, 0, 1]);
    const X = norm(sub(ref, mul(t, dot(ref, t))), norm(cross(t, [0.3, 0.9, 0.2])));
    const Y = cross(t, X);
    return ring(add(r.p, mul(X, r.o ?? 0)), mul(X, r.x), mul(Y, r.y), n, f ? (d) => f(i, d) : undefined, turn);
  });
}

const S = 4;
/** The light, by the picture: to its left, toward the eye, and up. */
const LIT = norm([-0.6, 0.42, 0.68] as V3);
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const DARK = hex('#120f2c');
/** The friend's light on a stuff, at each of its tones. */
const GLOW = ramp7('#0c3a62', '#0e5678', '#127c98', '#1ea8c0', '#48d4e0', '#98f2f0', '#e8ffff');
/** How near to the shadow's edge counts as lit (lengths). */
const BIAS = 0.45;

export interface Drawn7 { /** Which part each dot is of, and its tone (0 to 6), for the check that a tone stands still (tools/ranger_anew_flicker.ts). */ piece: Int32Array; tone: Int8Array; names: string[]; px: Px; z: Float32Array; stuff: Int32Array; st: Stage }

/** The figure painted, seen on a stage already turned to his side (`st`), with whatever was drawn on the stage's own parts. */
export function paint7(b: Solid7, st: Stage, parts: readonly Sheet[], W: number, H: number, rim: string | null): Drawn7 {
  // (the picture's own ways, in his space: to the right, toward the eye along the ground, up)
  const [x0, y0] = st.at([0, 0, 0]);
  const rx = norm([st.at([1, 0, 0])[0] - x0, st.at([0, 1, 0])[0] - x0, 0]);
  const tw = norm([st.at([1, 0, 0])[1] - y0, st.at([0, 1, 0])[1] - y0, 0]);
  const L = norm(add(mul(rx, LIT[0]), add(mul(tw, LIT[1]), [0, 0, LIT[2]])));
  const eye = norm(add(mul(tw, 0.866), [0, 0, 0.5]));
  const half = norm(add(L, eye));
  // ---- what the eye sees, 16 places a dot ----
  let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
  const scr = b.tris.map((t) => t.p.map((p) => {
    const [x, y] = st.at(p);
    bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); by0 = Math.min(by0, y); by1 = Math.max(by1, y);
    return [x, y, st.near(p)] as V3;
  }));
  const ox = Math.max(0, Math.floor(bx0) - 1), oy = Math.max(0, Math.floor(by0) - 1);
  const w = Math.min(W, Math.ceil(bx1) + 2) - ox, h = Math.min(H, Math.ceil(by1) + 2) - oy;
  const sw = w * S, sh = h * S;
  const Z = new Float32Array(sw * sh).fill(-Infinity), T = new Int32Array(sw * sh).fill(-1), U = new Float32Array(sw * sh), V = new Float32Array(sw * sh);
  const fill = (P: readonly V3[], w0: number, h0: number, put: (i: number, z: number, u: number, v: number) => void): void => {
    const [A, B, C] = P;
    const d = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]);
    if (Math.abs(d) < 1e-9) return;
    const xa = Math.max(0, Math.ceil(Math.min(A[0], B[0], C[0]) - 0.5)), xb = Math.min(w0 - 1, Math.floor(Math.max(A[0], B[0], C[0]) - 0.5));
    const ya = Math.max(0, Math.ceil(Math.min(A[1], B[1], C[1]) - 0.5)), yb = Math.min(h0 - 1, Math.floor(Math.max(A[1], B[1], C[1]) - 0.5));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const px = x + 0.5 - A[0], py = y + 0.5 - A[1];
      const u = (px * (C[1] - A[1]) - (C[0] - A[0]) * py) / d;
      const v = ((B[0] - A[0]) * py - px * (B[1] - A[1])) / d;
      if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue;
      put(y * w0 + x, A[2] + (B[2] - A[2]) * u + (C[2] - A[2]) * v, u, v);
    }
  };
  scr.forEach((P, n) => fill(P.map((p) => [(p[0] - ox) * S, (p[1] - oy) * S, p[2]] as V3), sw, sh, (i, z, u, v) => {
    if (z <= Z[i]) return;
    Z[i] = z; T[i] = n; U[i] = u; V[i] = v;
  }));
  // ---- what the light sees ----
  const lx = norm(cross([0, 0, 1], L)), ly = cross(L, lx), LS = 4;
  let u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
  for (const t of b.tris) for (const p of t.p) { const u = dot(p, lx), v = dot(p, ly); u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
  const lw = Math.ceil((u1 - u0) * LS) + 4, lh = Math.ceil((v1 - v0) * LS) + 4;
  const LZ = new Float32Array(lw * lh).fill(-Infinity);
  for (const t of b.tris) fill(t.p.map((p) => [(dot(p, lx) - u0) * LS + 2, (dot(p, ly) - v0) * LS + 2, dot(p, L)] as V3), lw, lh, (i, z) => { if (z > LZ[i]) LZ[i] = z; });
  // ---- each dot: whose it is, and how much light the middle one of its places has ----
  const N = W * H;
  const zb = new Float32Array(N).fill(-Infinity), stuff = new Int32Array(N).fill(-1), piece = new Int32Array(N).fill(-1);
  const K = new Float32Array(N), tone = new Int8Array(N), who = new Int32Array(N).fill(-1);
  const lit = new Uint8Array(N), glint = new Uint8Array(N);
  const at3 = (t: Tri, u: number, v: number): V3 => add(add(mul(t.p[0], 1 - u - v), mul(t.p[1], u)), mul(t.p[2], v));
  const facing = (t: Tri): V3 => (dot(t.n, eye) < 0 ? mul(t.n, -1) : t.n);
  const mat = (t: Tri): number => (t.back >= 0 && dot(t.n, eye) < 0 ? t.back : t.m);
  const light = (t: Tri, P: V3, n: V3): [number, boolean] => {
    const nl = dot(n, L);
    let sun = nl > 0.02;
    if (sun) {
      const X = Math.floor((dot(P, lx) - u0) * LS + 2), Y = Math.floor((dot(P, ly) - v0) * LS + 2);
      if (LZ[Y * lw + X] > dot(P, L) + BIAS + 0.5 * (1 - nl)) sun = false;
    }
    // (by the sky a little, from above; by the light where it comes; a breath of cold light thrown back from the floor on the right)
    const back = Math.max(0, -dot(n, L)) * 0.05;
    return [0.225 + 0.09 * n[2] + 0.05 * dot(n, eye) + back + (sun ? 0.55 * nl : 0.07 * Math.max(0, nl) - 0.05 * dot(n, rx)) + t.dk * (sun ? 1 : 0.6), sun];
  };
  const own = new Map<number, number>();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    own.clear();
    let all = 0;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const n = T[(y * S + j) * sw + x * S + i];
      if (n < 0) continue;
      const t = b.tris[n];
      const c = b.stuffs[t.m].bold ?? 1;
      all += c;
      own.set(t.g * 64 + t.m, (own.get(t.g * 64 + t.m) ?? 0) + c);
    }
    if (all < 7) continue;
    let best = -1, most = 0;
    for (const [g, c] of own) if (c > most) { most = c; best = g; }
    const ks: [number, number][] = [];
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const q = (y * S + j) * sw + x * S + i;
      if (T[q] < 0 || b.tris[T[q]].g * 64 + b.tris[T[q]].m !== best) continue;
      const t = b.tris[T[q]];
      ks.push([light(t, at3(t, U[q], V[q]), facing(t))[0], q]);
    }
    ks.sort((a, c) => a[0] - c[0]);
    const q = ks[ks.length >> 1][1];
    const k = (y + oy) * W + x + ox;
    const t = b.tris[T[q]];
    const n = facing(t);
    const [, sun] = light(t, at3(t, U[q], V[q]), n);
    const s = b.stuffs[mat(t)];
    zb[k] = Z[q]; stuff[k] = mat(t); piece[k] = t.g; K[k] = 0.42 + (ks[ks.length >> 1][0] - 0.42) * (s.gain ?? 1) + (s.lift ?? 0); who[k] = q; lit[k] = sun ? 1 : 0;
    if (sun && s.gloss !== undefined && dot(n, half) > s.gloss) glint[k] = 1;
  }
  // (what was drawn of the old kind: nearer than the solid at a dot, it wins it)
  const other = new Uint32Array(N);
  parts.forEach((p, j) => {
    for (let k = 0, i = 0; k < N; k++, i += 4) {
      if (!p.d[i + 3]) continue;
      const z = p.z[k] !== p.z[k] ? p.near : p.z[k];
      if (z < zb[k]) continue;
      zb[k] = z; stuff[k] = 1000 + j; piece[k] = 100000 + j;
      other[k] = ((p.d[i] << 16) | (p.d[i + 1] << 8) | p.d[i + 2]) >>> 0;
    }
  });
  // ---- its tone: the dark of a fold, the edge of what stands before it, the light on its own edge ----
  const colour = new Uint32Array(N);
  const step = new Uint8Array(N);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const k = y * W + x;
    if (stuff[k] < 0 || stuff[k] >= 1000) continue;
    const s = b.stuffs[stuff[k]];
    let occ = 0;
    for (let i = 0; i < 12; i++) {
      const an = i * 0.5236, rr = i % 2 ? 2.4 : 4.6;
      const X = x + Math.round(Math.cos(an) * rr), Y = y + Math.round(Math.sin(an) * rr);
      if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
      const dz = zb[Y * W + X] - zb[k];
      if (dz > 1.2 && dz < 11) occ += 1 / 12;
    }
    let v = (K[k] - 0.25 * occ) * 6.9;
    if (s.soft) v += (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * s.soft;
    let t = Math.floor(v);
    if (glint[k]) t += s.shine ?? 1;
    let under = 0;
    let top = false;
    for (let i = 0; i < 4; i++) {
      const j = i === 0 ? k - 1 : i === 1 ? k + 1 : i === 2 ? k - W : k + W;
      if (stuff[j] < 0) { if (i === 0 || i === 2) top = true; continue; }
      const dz = zb[j] - zb[k];
      if (piece[j] !== piece[k]) {
        if (dz > 0.7 && stuff[j] < 1000) under = Math.max(under, dz > 3 ? 2 : 1);
        if (dz < -1.6 && (i === 0 || i === 2)) top = true;
      } else if (dz > 3.2) under = Math.max(under, 1);
    }
    if (under) t = Math.min(t - under, lit[k] ? 3 : 1);
    else if (s.edge && top && lit[k] && t >= 3) t++;
    t = Math.max(s.least ?? 0, Math.min(6, t));
    const q = who[k], tr = b.tris[T[q]];
    let m = stuff[k];
    if (s.paint) {
      const u = U[q], vv = V[q], uv = tr.uv;
      const r = s.paint(uv[0] * (1 - u - vv) + uv[2] * u + uv[4] * vv, uv[1] * (1 - u - vv) + uv[3] * u + uv[5] * vv, t, at3(tr, u, vv));
      if (typeof r === 'number') t += r;
      else [m, t] = r;
      t = Math.max(0, Math.min(6, t));
    }
    tone[k] = t;
    who[k] = m;
    // (the glow of what he carries on the planes that face it)
    if ((s.takes ?? 1) > 0 && b.glows.length) {
      const P = at3(tr, U[q], V[q]), n = facing(tr);
      let e = 0;
      for (const g of b.glows) {
        const ab = sub(g.b, g.a);
        const f = Math.max(0, Math.min(1, dot(sub(P, g.a), ab) / (dot(ab, ab) || 1)));
        const to = sub(add(g.a, mul(ab, f)), P);
        const d = len(to);
        if (d > g.r * 2.2) continue;
        e = Math.max(e, (g.k * Math.max(0, dot(n, to) / (d || 1) * 0.8 + 0.2)) / (1 + (d / g.r) ** 2));
      }
      e *= s.takes ?? 1;
      step[k] = e > 0.52 ? 2 : e > 0.3 ? 1 : 0;
    }
  }
  // (a lone dot among its own stuff takes the tone round it: no speckle)
  const was = tone.slice();
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const k = y * W + x;
    if (stuff[k] < 0 || stuff[k] >= 1000 || b.stuffs[stuff[k]].soft) continue;
    const js = [k - 1, k + 1, k - W, k + W].filter((j) => piece[j] === piece[k] && who[j] === who[k]);
    if (js.length >= 3 && js.every((j) => was[j] === was[js[0]]) && was[js[0]] !== was[k]) tone[k] = was[js[0]];
  }
  for (const d of b.dots) {
    const [fx, fy] = st.at(d.p);
    const k0 = Math.floor(fy) * W + Math.floor(fx);
    const k = k0 + d.dy * W + d.dx;
    if (piece[k0] !== d.on || piece[k] !== d.on || zb[k0] - st.near(d.p) > d.through) continue;
    who[k] = d.m;
    tone[k] = d.tone;
    step[k] = 0;
  }
  for (let k = 0; k < N; k++) {
    if (stuff[k] < 0) continue;
    if (stuff[k] >= 1000) { colour[k] = other[k]; continue; }
    const c = b.stuffs[who[k]].ramp[tone[k]];
    const f = step[k] === 2 ? 0.78 : step[k] === 1 ? 0.5 : 0;
    const e = GLOW[Math.min(5, tone[k])];
    colour[k] = ((Math.round(c[0] + (e[0] - c[0]) * f) << 16) | (Math.round(c[1] + (e[1] - c[1]) * f) << 8) | Math.round(c[2] + (e[2] - c[2]) * f)) >>> 0;
  }
  // ---- the picture: him, a dark line outside him where he ends, then the friend's edge ----
  const out = new Px(W, H);
  const o = out.d;
  const set = (k: number, r: number, g: number, bl: number): void => { o[k * 4] = r; o[k * 4 + 1] = g; o[k * 4 + 2] = bl; o[k * 4 + 3] = 255; };
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const k = y * W + x;
    if (stuff[k] >= 0) set(k, (colour[k] >> 16) & 255, (colour[k] >> 8) & 255, colour[k] & 255);
    else if (stuff[k - 1] >= 0 || stuff[k - W] >= 0) set(k, DARK[0], DARK[1], DARK[2]);
  }
  const ud = st.under.d, vd = st.over.d;
  for (let k = 0; k < N; k++) {
    const i = k * 4;
    if (!o[i + 3] && ud[i + 3]) set(k, ud[i], ud[i + 1], ud[i + 2]);
    if (vd[i + 3]) {
      set(k, vd[i], vd[i + 1], vd[i + 2]);
      piece[k] = -2;
    }
  }
  if (rim) edge(out, rim);
  return { px: out, z: zb, stuff, st, piece, tone, names: b.parts() };
}
/**
 * A TONE STANDS STILL: a frame with those just before and after it (`near`, in their order, itself among them): a dot that belongs to one
 * and the same part in all of them takes the one of their colours whose brightness is the middle one, so that a plane that lies just at
 * the edge of two tones does not blink between them. Nothing moves, nothing trails: only dots of a part that is there all the while. `wide`: how
 * many frames to each side while they agree (else one).
 */
export function steady(near: readonly Drawn7[], self: number, wide: number): Px {
  const me = near[self], out = new Px(me.px.w, me.px.h);
  out.d.set(me.px.d);
  const lum = (d: ArrayLike<number>, i: number): number => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
  for (let k = 0; k < me.piece.length; k++) {
    const g = me.piece[k];
    if (g < 0 || g >= 100000) continue;
    for (let w = wide; w > 0; w--) {
      const fs = near.slice(Math.max(0, self - w), self + w + 1);
      if (fs.length < 2 * w + 1 || !fs.every((f) => f.piece[k] === g)) continue;
      const by = fs.map((f) => [lum(f.px.d, k * 4), f] as const).sort((a, b) => a[0] - b[0])[w][1];
      for (let c = 0; c < 3; c++) out.d[k * 4 + c] = by.px.d[k * 4 + c];
      break;
    }
  }
  return out;
}
export { lerp3 };
