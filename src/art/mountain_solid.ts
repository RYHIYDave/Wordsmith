// THE MOUNTAIN'S SMALL ONES, HOW THEY ARE PAINTED (behind the switch MOUNTAIN_SMALL_ANEW, off: godot/scripts/act1/small_anew.gd). Their
// solids are the prison's dead's (dead_solid.ts: rods, blocks, lumps, cloth); here are their own stuffs, their eight sides and their light:
// one light from the upper left, his hard shadow on himself, seven tones a stuff whose colour turns violet as it darkens, wet and metal
// that answer it with a gleam, fog that is thin, sand that is lit through. One byte a dot (PALETTE).
// The enemy's pink is an edge of light on the side AWAY from the light, never a line round everything.
// Lengths: picture dots, 39.19 to a tile. A figure's own: f the way it faces, l to its left, u up; (0, 0, 0) the floor's point under it.
import { Solid, add, clamp, cross, dot, hash, mix3, mul, norm, sub } from './dead_solid';
import type { Fr, M, Picture, RGB, V3 } from './dead_solid';

export const TILE = 39.191835884530846;
const hex = (s: string): RGB => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)) as unknown as RGB;

export interface Stuff { r: string[]; a?: number; soak?: number; wet?: number; own?: number; thru?: boolean; bare?: boolean; opt?: boolean; hard?: number }
/** THEIR STUFFS. `soak` how much light it drinks, `wet` its gleam (and `hard` how small it is), `own` its own light whatever shines on it, `thru`
 *  lit from whichever side, `bare` no edge of pink round it, `a` how thick it is, `opt` one that some looks leave out. */
const S: Record<string, Stuff> = {
  // the quarry's cut limestone: cream where the noon hits it, blue in its shade; a warmer bed of it; the dark slate among it
  stone: { r: ['#1d1838', '#3a3560', '#5f5f8c', '#968fa0', '#cfbfa6', '#f2e2ba', '#fffbe6'], soak: 0.02 },
  ochre: { r: ['#22163a', '#46305c', '#7a5468', '#ac7c64', '#d4a468', '#f0cb88', '#fff0c4'], soak: 0 },
  slate: { r: ['#120f28', '#231f44', '#383660', '#54557e', '#777c9c', '#a4aabc', '#dfe2e2'], soak: -0.06 },
  shard: { r: ['#1d1838', '#3a3560', '#5f5f8c', '#968fa0', '#cfbfa6', '#f2e2ba', '#fffbe6'], soak: 0.02, opt: true },
  void: { r: ['#07040f', '#0b0718', '#110a22', '#180f2c', '#201436', '#2a1a42', '#35224e'], soak: -0.3 },
  ember: { r: ['#6a0f42', '#b01c5c', '#ff3a78', '#ff6a5c', '#ffa844', '#ffdc84', '#fffbe0'], own: 0.7 },
  // the vulture: feathers of dusty umber, its light ones, its ruff, its bare skin, its horn
  plume: { r: ['#140f26', '#271c38', '#3e2d42', '#5a434a', '#7c6058', '#a78872', '#dcc4a0'], soak: -0.03 },
  quill: { r: ['#0f0c22', '#1c1532', '#2d2240', '#433347', '#5e4a50', '#86705e', '#bca484'], soak: -0.1 },
  ruff: { r: ['#2a2040', '#54415c', '#86706e', '#b89c80', '#deC69c', '#f4e4bc', '#fffaea'], soak: 0 },
  bald: { r: ['#3a1236', '#6e2444', '#a8444e', '#d2705c', '#ec9c78', '#fac8a0', '#fff0d8'], soak: 0 },
  horn: { r: ['#241834', '#4a3240', '#7e5a44', '#b48a4c', '#dcb868', '#f6e09c', '#fffae0'], wet: 0.3 },
  claw: { r: ['#1c1530', '#3a2e44', '#625050', '#8c7664', '#b69e80', '#dcc8a4', '#fbf0d4'], soak: 0 },
  iron: { r: ['#10102a', '#222646', '#3a4268', '#5a668c', '#8894b0', '#bcc6d0', '#f6f8f0'], wet: 0.4, soak: -0.08 },
  feather: { r: ['#0f0c22', '#1c1532', '#2d2240', '#433347', '#5e4a50', '#86705e', '#bca484'], soak: -0.1, opt: true },
  // the canyon's sand, lit through; what of it hangs thin; the bell
  sand: { r: ['#3a1c30', '#6c3a38', '#a4643e', '#d09450', '#eec27a', '#fce4ae', '#fffae4'], thru: true, soak: 0.02 },
  stream: { r: ['#3a1c30', '#6c3a38', '#a4643e', '#d09450', '#eec27a', '#fce4ae', '#fffae4'], thru: true, soak: 0, opt: true },
  sandin: { r: ['#22122a', '#402430', '#663c34', '#8c5a3c', '#b07c4a', '#d0a066', '#ecca92'], thru: true, soak: -0.06 },
  grain: { r: ['#6c3a38', '#8c4c38', '#b8743e', '#dca458', '#f4d08c', '#fcecc0', '#fffae4'], own: 0.6, bare: true },
  bronze: { r: ['#1c0e2a', '#40203a', '#744232', '#b07430', '#e4ac3e', '#ffe07a', '#fffce0'], wet: 0.55, soak: -0.02, hard: 14 },
  bolt: { r: ['#4a1c8a', '#7a3ad0', '#a870ff', '#d0a8ff', '#eedcff', '#ffffff', '#ffffff'], own: 0.75, bare: true },
  // the wood's fog, made into a wolf: whole, and torn thin; its teeth
  fog: { r: ['#171a3c', '#28315e', '#3e4e7c', '#566c94', '#7088a6', '#8aa2b6', '#b4c8d0'], soak: -0.08 },
  // (what of it catches the light: its brow, the edge of its ruff)
  crest: { r: ['#28315e', '#46568a', '#7088ac', '#9cb4c6', '#c6d8dc', '#e8f2ec', '#ffffff'], soak: 0.04 },
  fogdark: { r: ['#101230', '#1a2048', '#28325e', '#3a4874', '#526690', '#728aaa', '#9cb0c4'], soak: -0.1 },
  mist: { r: ['#5e6c9c', '#7888b0', '#93a5c2', '#aebfd2', '#c8d6e0', '#e0ebec', '#f8fcfa'], a: 150, bare: true, own: 0.5 },
  haze: { r: ['#5e6c9c', '#7888b0', '#93a5c2', '#aebfd2', '#c8d6e0', '#e0ebec', '#f8fcfa'], a: 78, bare: true, own: 0.45 },
  ear: { r: ['#171a3c', '#28315e', '#3e4e7c', '#5a7098', '#7e96b0', '#a6bcc8', '#d4e2e4'], soak: 0, opt: true },
  tooth: { r: ['#4a3a58', '#7c6a78', '#b4a294', '#dccdac', '#f6ecca', '#fffaea', '#ffffff'], soak: 0.12 },
  gum: { r: ['#1c0420', '#3a0828', '#5e1034', '#8c1c40', '#bc3448', '#e06058', '#f89c7c'], soak: 0 },
  eye: { r: ['#a01850', '#ff3a78', '#ff7a5c', '#ffb84c', '#ffe08a', '#fff6cc', '#ffffff'], own: 0.5, bare: true },
  // the leech: black green and wet, the rust of its sides, its pale belly and the ring round its mouth; what it has drunk
  slime: { r: ['#070a1e', '#0c1629', '#12282e', '#1b3c30', '#2f5a36', '#6a9458', '#e2f8d4'], wet: 0.85, soak: -0.14, hard: 34 },
  rust: { r: ['#1c0c22', '#3a1626', '#662a22', '#9c4a20', '#cc7628', '#f0ac48', '#fff2b8'], wet: 0.3, soak: -0.2, hard: 30 },
  belly: { r: ['#16142c', '#2a2c3e', '#48503f', '#6e7648', '#9aa05e', '#c8c888', '#f6f4cc'], wet: 0.3, soak: -0.14, hard: 22 },
  ring: { r: ['#3c1a3c', '#6e2f48', '#a8545a', '#d88470', '#f2b48c', '#ffdcb0', '#fff6e0'], wet: 0.3, soak: 0.02, hard: 22 },
  fed: { r: ['#12081e', '#260a26', '#430f2a', '#651a30', '#8c2c34', '#bc5444', '#f8c09c'], wet: 0.7, soak: -0.12, hard: 28 },
  water: { r: ['#1c4a6a', '#2c6a80', '#4a9498', '#7cc0b8', '#b0e4d0', '#e0faec', '#ffffff'], own: 0.7, bare: true, a: 220 },
};
const NAMES = Object.keys(S);
/** The stuffs by name, as numbers (what a solid is told it is made of). */
export const X = Object.fromEntries(NAMES.map((n, i) => [n, i])) as unknown as Record<keyof typeof S, M>;
const STUFF = NAMES.map((n) => S[n]);
export const RIM: RGB = hex('#ff4f8a');
export type Entry = readonly [number, number, number, number];
/** 0 nothing; 1 the pink edge; 2 the same beside what a look may leave out; then the stuffs, seven by seven. */
export const PALETTE: readonly Entry[] = [[0, 0, 0, 0], [...RIM, 215], [...RIM, 215], ...STUFF.flatMap((s) => s.r.map((c): Entry => [...hex(c), s.a ?? 255]))];
const FIRST = 3;
export const ink = (m: M, tone: number): number => FIRST + (m as number) * 7 + Math.max(0, Math.min(6, tone));
/** ANOTHER LOOK for nothing: the same pictures in another list of colours. `turn` stuff by stuff another's ramp; `without` those left out. */
export function look(ramps: Record<string, string[]>, without: string[] = []): Entry[] {
  const P = PALETTE.map((e) => [...e] as unknown as Entry);
  for (const [n, r] of Object.entries(ramps)) r.forEach((c, i) => { P[ink(X[n], i)] = [...hex(c), STUFF[X[n] as number].a ?? 255]; });
  for (const n of without) for (let i = 0; i < 7; i++) P[ink(X[n], i)] = [0, 0, 0, 0];
  if (without.length) P[2] = [0, 0, 0, 0];
  return P;
}

/** One of them, as built: a solid that may melt away dot by dot, and may be without the enemy's edge. */
export class Body extends Solid {
  /** How much of it is gone at a point of its own (0 to 1). */
  melt?: (p: V3, m: M) => number;
  rimless = false;
  /** (it is in the air, its own middle its point: what of it is under that is no floor's) */
  aloft = false;
  /** Lights of its picture (its eyes, its fire, its bell): where, how far, which colour, how strong. */
  shines: { p: V3; r: number; color: string; a: number; always?: boolean }[] = [];
  /** The next piece (what a seam is drawn between), `k` lighter or darker than its stuff. */
  next(k = 0): this { this.s++; this.k = k; return this; }
  /** A flat blade from `a` to `b`, `w` wide in the middle across `side`, pointed at its end. */
  blade(a: V3, b: V3, side: V3, w: number, m: M, broken = false): void {
    const s = mul(norm(side), w / 2), q = mix3(a, b, 0.55), e = mix3(a, b, broken ? 0.86 : 0.88);
    this.quad(sub(a, mul(s, 0.7)), add(a, mul(s, 0.7)), add(q, s), sub(q, s), m);
    this.quad(sub(q, s), add(q, s), add(e, mul(s, broken ? 0.9 : 0.62)), sub(e, mul(s, broken ? 0.2 : 0.62)), m);
    if (!broken) this.tri(sub(e, mul(s, 0.62)), add(e, mul(s, 0.62)), b, m);
  }
  /** Rings of points one after another, closed round (each ring as many), its ends closed: a body as it is, not a tube. `who` the stuff of a flat. */
  loft(rings: readonly (readonly V3[])[], who: (i: number, j: number) => M | null, k?: (i: number, j: number) => number, ends = true): void {
    const n = rings[0].length, k0 = this.k;
    for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < n; j++) {
      const m = who(i, j);
      if (m === null) continue;
      this.k = k0 + (k ? k(i, j) : 0);
      this.quad(rings[i][j], rings[i][(j + 1) % n], rings[i + 1][(j + 1) % n], rings[i + 1][j], m);
    }
    this.k = k0;
    if (ends) for (const i of [0, rings.length - 1]) { const m = who(Math.min(i, rings.length - 2), 0); if (m === null) continue; const c = mul(rings[i].reduce((a, b) => add(a, b)), 1 / n); for (let j = 0; j < n; j++) this.tri(rings[i][j], rings[i][(j + 1) % n], c, m); }
  }
}

/** THE EIGHT SIDES, in the order the game counts them (baked_figure.gd EIGHT_ORDER): where its own forward and left point (a to the right, b toward the eye). */
const H = Math.SQRT1_2;
const FW: readonly (readonly [string, number, number])[] = [['front', H, H], ['back', H, -H], ['toward', 0, 1], ['frontL', -H, H], ['sideL', -1, 0], ['backL', -H, -H], ['away', 0, -1], ['side', 1, 0]];
export const SIDES: readonly { name: string; f: readonly [number, number]; l: readonly [number, number] }[] = FW.map(([name, a, b]) => ({ name, f: [a, b], l: [b, -a] }));
const LIGHT = norm([-0.6, 0.4, 0.7]);
const EYE: V3 = [0, Math.sqrt(3) / 2, 0.5];
const HALF = norm(add(LIGHT, EYE));
const ACROSS = 1.1547, NEAR = 0.57735;
/** A point of its, on the picture. */
export const shot = (p: V3, v: number): [number, number] => { const s = SIDES[v]; return [(p[0] * s.f[0] + p[1] * s.l[0]) * ACROSS, (p[0] * s.f[1] + p[1] * s.l[1]) * NEAR - p[2]]; };
/** Which way, in its own ways, the eye is, from side `v`. */
export const toEye = (v: number): V3 => { const s = SIDES[v]; return [s.f[1], s.l[1], 0]; };
/** A way on the picture's own floor (a right, b toward the eye), in its own ways from side `v`: what is the same from every side (a wind). */
export const ofFloor = (a: number, b: number, u: number, v: number): V3 => { const s = SIDES[v]; return [a * s.f[0] + b * s.f[1], a * s.l[0] + b * s.l[1], u]; };

export interface Shown extends Picture { shines: { x: number; y: number; r: number; color: string; a: number }[] }
const N3 = 3;
interface Buf { w: number; h: number; z: Float32Array; t: Int32Array }
function raster(T: readonly [V3, V3, V3][], w: number, h: number): Buf {
  const B: Buf = { w, h, z: new Float32Array(w * h).fill(-1e9), t: new Int32Array(w * h).fill(-1) };
  for (let n = 0; n < T.length; n++) {
    const [a, b, c] = T[n], den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
    if (Math.abs(den) < 1e-9) continue;
    const x0 = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]) - 0.5)), x1 = Math.min(w - 1, Math.floor(Math.max(a[0], b[0], c[0]) - 0.5));
    const y0 = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]) - 0.5)), y1 = Math.min(h - 1, Math.floor(Math.max(a[1], b[1], c[1]) - 0.5));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5 - c[0], py = y + 0.5 - c[1];
      const u = ((b[1] - c[1]) * px + (c[0] - b[0]) * py) / den, v = ((c[1] - a[1]) * px + (a[0] - c[0]) * py) / den;
      if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue;
      const z = u * a[2] + v * b[2] + (1 - u - v) * c[2], q = y * w + x;
      if (z > B.z[q]) { B.z[q] = z; B.t[q] = n; }
    }
  }
  return B;
}

/** What a figure is painted with: its stuffs, and which of them are the dark inside and what a fire near by lights. (The mountain's second half has a list
 *  of its own: mountain2_solid.ts.) */
export interface Kit { stuff: Stuff[]; void: number; ember: number }
const MINE: Kit = { stuff: STUFF, void: X.void as number, ember: X.ember as number };
/** `o` seen from side `v` (0 to 7), cut to its own size, (0, 0) the floor's point under it. */
export function paint(o: Body, v: number, kit: Kit = MINE): Shown {
  const STUFF = kit.stuff;
  const s8 = SIDES[v];
  const E = (p: V3): V3 => [p[0] * s8.f[0] + p[1] * s8.l[0], p[0] * s8.f[1] + p[1] * s8.l[1], p[2]];
  if (o.floorCut) o.tris = o.tris.flatMap((t) => {
    const g: V3[] = [];
    for (let i = 0; i < 3; i++) { const a = t.p[i], b = t.p[(i + 1) % 3]; if (a[2] >= 0) g.push(a); if (a[2] * b[2] < 0) g.push(mix3(a, b, a[2] / (a[2] - b[2]))); }
    return g.length < 3 ? [] : g.length === 3 ? [{ ...t, p: [g[0], g[1], g[2]] }] : [{ ...t, p: [g[0], g[1], g[2]] }, { ...t, p: [g[0], g[2], g[3]] }];
  });
  if (!o.tris.length) return { w: 1, h: 1, x: 0, y: 0, d: new Uint8Array(1), shines: [] };
  const W = o.tris.map((t) => t.p.map((p) => E(p[2] < 0 && !o.aloft ? [p[0], p[1], 0] : p)) as [V3, V3, V3]), Nn = o.tris.map((t) => E(t.n));
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const pr = (p: V3): V3 => [p[0] * ACROSS, p[1] * NEAR - p[2], dot(p, EYE)];
  const see = (q: V3): void => { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); };
  const Q = W.map((t) => t.map((p) => { const q = pr(p); see(q); return q; }) as [V3, V3, V3]);
  for (const e of o.marks) if (e.through > 50) see(pr(E(e.p)));
  const ox = Math.floor(x0) - 2, oy = Math.floor(y0) - 2, w = Math.ceil(x1) + 3 - ox, h = Math.ceil(y1) + 3 - oy;
  const B = raster(Q.map((t) => t.map((p) => [(p[0] - ox) * N3, (p[1] - oy) * N3, p[2]] as V3) as [V3, V3, V3]), w * N3, h * N3);
  const lx = norm(cross([0, 0, 1], LIGHT)), ly = cross(LIGHT, lx), LS = 2;
  let u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
  const casts = o.tris.map((t) => (STUFF[t.m as number].a ?? 255) > 200 && STUFF[t.m as number].own === undefined);
  const LQ = W.map((t) => t.map((p) => { const q: V3 = [dot(p, lx), dot(p, ly), dot(p, LIGHT)]; u0 = Math.min(u0, q[0]); u1 = Math.max(u1, q[0]); v0 = Math.min(v0, q[1]); v1 = Math.max(v1, q[1]); return q; }) as [V3, V3, V3]);
  const L = raster(LQ.filter((_, i) => casts[i]).map((t) => t.map((p) => [(p[0] - u0) * LS + 2, (p[1] - v0) * LS + 2, p[2]] as V3) as [V3, V3, V3]), Math.ceil((u1 - u0) * LS) + 5, Math.ceil((v1 - v0) * LS) + 5);
  const fires = o.fires.map((e) => ({ ...e, p: E(e.p) }));
  let warm = 0;
  const own = (P: V3): V3 => [P[0] * s8.f[0] + P[1] * s8.f[1], P[0] * s8.l[0] + P[1] * s8.l[1], P[2]];
  const kOf = (n: number, x: number, y: number, z: number): number => {
    warm = 0;
    const t = o.tris[n], st = STUFF[t.m as number];
    const sx = (x + 0.5) / N3 + ox, sy = (y + 0.5) / N3 + oy, b = (sy + 2 * z) / (NEAR + 2 * EYE[1]), P: V3 = [sx / ACROSS, b, 2 * (z - b * EYE[1])];
    if (o.melt) { const g = o.melt(own(P), t.m); if (g > 0) { const X1 = Math.floor(x / N3 + ox), Y1 = Math.floor(y / N3 + oy); if (hash(X1 >> 1, Y1, 3) * 0.6 + hash(X1, Y1, 9) * 0.4 < g) return -9; } }
    let N = Nn[n];
    if (dot(N, EYE) < 0) N = mul(N, -1);
    for (const e of fires) { const q = sub(e.p, P), l = Math.hypot(...q); if (l < e.r) warm += e.k * (0.25 + 0.75 * Math.max(0, dot(N, q) / Math.max(l, 0.1))) * (1 - l / e.r) ** 1.3; }
    if (st.own !== undefined) return st.own + t.k;
    const X0 = Math.floor((dot(P, lx) - u0) * LS + 2), Y0 = Math.floor((dot(P, ly) - v0) * LS + 2);
    const shade = X0 >= 0 && Y0 >= 0 && X0 < L.w && Y0 < L.h && L.z[Y0 * L.w + X0] > dot(P, LIGHT) + 1.4;
    const diff = st.thru ? Math.abs(dot(Nn[n], LIGHT)) : Math.max(0, dot(N, LIGHT));
    let k = (shade ? 0.12 + 0.2 * diff : 0.17 + 0.72 * diff) + 0.07 * Math.max(0, N[2]) + t.k + (st.soak ?? 0);
    if (st.wet) { const g = Math.max(0, dot(N, HALF)) ** (st.hard ?? 10); k += st.wet * g * (shade ? 0.25 : 1); }
    return k;
  };
  const tone = new Float32Array(w * h), mat = new Int16Array(w * h).fill(-1), piece = new Int32Array(w * h), depth = new Float32Array(w * h).fill(-1e9), glow = new Float32Array(w * h), torn = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const seen: { m: number; s: number; c: number; k: number; z: number; f: number }[] = [];
    let all = 0;
    for (let j = 0; j < N3; j++) for (let i = 0; i < N3; i++) {
      const X1 = x * N3 + i, Y1 = y * N3 + j, q = Y1 * w * N3 + X1, n = B.t[q];
      if (n < 0) continue;
      const k = kOf(n, X1, Y1, B.z[q]);
      if (k < -5) { torn[y * w + x] = 1; continue; }
      all++;
      const t = o.tris[n];
      let e = seen.find((g) => g.m === (t.m as number) && g.s === t.s);
      if (!e) seen.push((e = { m: t.m as number, s: t.s, c: 0, k: 0, z: -1e9, f: 0 }));
      e.c++; e.k += k; e.f += warm; e.z = Math.max(e.z, B.z[q]);
    }
    if (all < 4) continue;
    seen.sort((a, b) => b.c + b.z * 0.02 - a.c - a.z * 0.02);
    const g = seen[0], q = y * w + x;
    mat[q] = g.m; piece[q] = g.s; tone[q] = g.k / g.c; depth[q] = g.z; glow[q] = g.f / g.c;
  }
  const d = new Uint8Array(w * h);
  const V = kit.void;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const q = y * w + x;
    if (mat[q] < 0) continue;
    let k = tone[q];
    const st = STUFF[mat[q]], thin = (st.a ?? 255) < 200;
    const nb = [x > 0 ? q - 1 : -1, y > 0 ? q - w : -1, x < w - 1 ? q + 1 : -1, y < h - 1 ? q + w : -1];
    const firm = (e: number): boolean => e >= 0 && mat[e] >= 0 && (STUFF[mat[e]].a ?? 255) > 200;
    if (st.own === undefined && !thin) {
      // (a piece behind another: dark at the seam; its own edge toward the light: light; its outside away from the light: dark)
      let under = 0;
      for (const e of nb) if (firm(e) && piece[e] !== piece[q] && depth[e] > depth[q] + 2) under = Math.max(under, depth[e] - depth[q]);
      const lit = [nb[0], nb[1]].some((e) => !firm(e) || (piece[e] !== piece[q] && depth[e] < depth[q] - 1.8));
      if (under > 0) k = Math.min(k - 0.2, 0.32);
      else if (lit && k > 0.4 && mat[q] !== V) k += 0.14;
      if ([nb[2], nb[3]].some((e) => !firm(e))) k = Math.min(k - 0.1, 0.4);
    }
    if (glow[q] > 0.16 && st.own === undefined) {
      const g = Math.max(glow[q], k * 0.6 + glow[q] * 0.4);
      if (glow[q] > 0.3 || k < 0.45) { d[q] = ink(kit.ember as unknown as M, Math.floor(clamp(g * 0.92, 0, 0.999) * 7)); continue; }
    }
    d[q] = ink(mat[q] as unknown as M, Math.floor(clamp(k, 0, 0.999) * 7));
  }
  for (const e of o.marks) {
    const P = E(e.p), p = pr(P), X1 = Math.floor(p[0] - ox - (e.w - 1) / 2), Y1 = Math.floor(p[1] - oy - (e.h - 1) / 2);
    for (let j = 0; j < e.h; j++) for (let i = 0; i < e.w; i++) {
      const xx = X1 + i, yy = Y1 + j, q = yy * w + xx;
      if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
      if (depth[q] > p[2] + (e.through > 50 ? 1 : e.through)) continue;
      if (e.through < 50 && mat[q] < 0) continue;
      d[q] = ink(e.m, e.tone);
    }
  }
  if (!o.rimless) {
    // (the enemy's edge, on the side away from the light: below it and to its right, outside only)
    const out = new Uint8Array(w * h), st = [0];
    out[0] = 1;
    while (st.length) {
      const q = st.pop()!, x = q % w, y = (q / w) | 0;
      for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + i, b = y + j, e = b * w + a; if (a < 0 || b < 0 || a >= w || b >= h || out[e] || d[e] > 0) continue; out[e] = 1; st.push(e); }
    }
    const C = d.slice(), has = (e: number): boolean => C[e] >= FIRST && !STUFF[((C[e] - FIRST) / 7) | 0].bare;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const q = y * w + x;
      if (C[q] || !out[q] || torn[q]) continue;
      const n = [q - 1, q - w].filter(has);
      if (n.length) d[q] = n.every((e) => STUFF[((C[e] - FIRST) / 7) | 0].opt) ? 2 : 1;
    }
  }
  const shines: Shown['shines'] = [];
  for (const e of o.shines) {
    const p = pr(E(e.p)), X1 = Math.floor(p[0] - ox), Y1 = Math.floor(p[1] - oy);
    if (e.always || (X1 >= 0 && Y1 >= 0 && X1 < w && Y1 < h && depth[Y1 * w + X1] < p[2] + 2.5)) shines.push({ x: p[0], y: p[1], r: e.r, color: e.color, a: e.a });
  }
  return { w, h, x: ox, y: oy, d, shines };
}

// --- moving ---
export type Pose = Record<string, number>;
export const smooth = (k: number): number => { const v = clamp(k); return v * v * (3 - 2 * v); };
export const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
export type Ease = 'io' | 'in' | 'out' | 'lin' | 'snap';
export const eased = (k: number, e: Ease): number => (e === 'io' ? smooth(k) : e === 'in' ? k * k : e === 'out' ? 1 - (1 - k) ** 2.4 : e === 'snap' ? 1 - (1 - k) ** 4 : k);
/** From key to key: [frame, what changes, how it comes there]; what a key does not say stays as it was. */
export function keyed(rest: Pose, keys: readonly (readonly [number, Pose, Ease?])[]): (f: number) => Pose {
  let q = rest;
  const K = keys.map(([f, p, e]) => { q = { ...q, ...p }; return { f, q, e: e ?? 'io' }; });
  return (f) => {
    if (f <= K[0].f) return K[0].q;
    for (let i = 1; i < K.length; i++) if (f <= K[i].f) { const a = K[i - 1], b = K[i], k = eased((f - a.f) / (b.f - a.f), b.e), o: Pose = {}; for (const n of Object.keys(b.q)) o[n] = lerp(a.q[n] ?? 0, b.q[n], k); return o; }
    return K[K.length - 1].q;
  };
}
/** A list of the game's: how many pictures, how fast, how long each is held. `one`: the same from every side (a wind). */
/** (`pic`: a picture painted whole by its own painter, from side `s` of its own, in its own list of colours: eyespawn_picked_art.ts) */
export interface Clip { frames: number; fps: number; hold?: (f: number) => number; draw: (f: number, v: number) => Body; one?: boolean; pic?: (f: number, s: number) => Shown }
export { add, clamp, cross, dot, hash, mix3, mul, norm, sub };
export type { Fr, M, V3 };
