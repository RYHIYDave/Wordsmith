// THE QUARRY GOLEM, DONE RIGHT: HOW ITS STONE IS CUT AND PAINTED (src/art/golem_right.ts is he himself; behind a switch that is off).
// 1. CUT. Every rock of him is a convex body given by its planes, standing where it stands when he stands still. THE SAME BEDDING PLANES cut all of them
//    (BED, BEDS): so the layers run through chest, shoulder and arm at one slant and break where he bends. Each layer of a rock is a slab of its own: a hard
//    bed stands out, a soft one is eaten back, long ones are split across, corners are chipped off. Nothing is a box, nothing is a ball.
// 2. PAINTED. What is drawn ON the stone (laminae, cracks, lichen, rust, saw marks, the torn hem of the turf) is asked of a point's place IN THE ROCK, not on
//    the picture: it goes with him however he turns. Light, tones and the enemy's edge are as mountain_solid.ts has them.
import { SIDES, add, clamp, cross, dot, hash, mix3, mul, norm, sub } from './mountain_solid';
import type { Fr, M, Shown, V3 } from './mountain_solid';

export type Rgb = readonly [number, number, number];
const hex = (s: string): Rgb => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)) as unknown as Rgb;
interface Stuff { r: string[]; soak?: number; own?: number; bare?: boolean; a?: number; wet?: number; soft?: boolean }
const S: Record<string, Stuff> = {
  void: { r: ['#07040f', '#0a0616', '#0f091e', '#150d28', '#1c1232', '#26183e', '#32204c'], soak: -0.3 },
  // WEATHERED ROCK, violet grey, its dark an indigo; the hard bed that runs through it, paler and warmer, its dark a wine
  rock: { r: ['#110b28', '#1f1640', '#33285a', '#4d416e', '#6e6084', '#968a9e', '#d0c6c8'], soak: -0.05 },
  bed: { r: ['#1f1030', '#3c2044', '#603e5a', '#866472', '#ae8e88', '#d2b8a4', '#f4e4c8'], soak: -0.04 },
  // DRESSED STONE, gone grey since the masons left it; FRESH STONE where it broke last
  dressed: { r: ['#1d1638', '#372b52', '#584a68', '#7e6f7e', '#a49690', '#c8bca8', '#ece2c8'], soak: -0.03 },
  fresh: { r: ['#33244c', '#64496a', '#987c80', '#c8a98c', '#e8d0a0', '#f8ebc4', '#fffdee'], soak: 0.03 },
  // TURF, the earth under it, the pine's needles and its bark
  turf: { r: ['#0a1430', '#0e2838', '#184038', '#305a34', '#587834', '#889f42', '#c6cc70'], soak: -0.11, soft: true },
  earth: { r: ['#160a20', '#2c1430', '#4a2632', '#6c4036', '#90603f', '#b88a58', '#e4c08c'], soak: -0.05, soft: true },
  needle: { r: ['#06122a', '#0a2438', '#0f3c42', '#1c5a48', '#3a7c4a', '#74a452', '#c4d878'], soak: 0.02, soft: true },
  bark: { r: ['#1a0c22', '#34182c', '#582e34', '#80503a', '#a87448', '#d0a066', '#f6d8a0'], soak: 0 },
  // RUSTED IRON, and what runs down from it; the lichen
  iron: { r: ['#120e24', '#2a1a2e', '#502a30', '#86442a', '#b86830', '#e09c54', '#ffe0b0'], soak: 0, wet: 0.35 },
  rust: { r: ['#2c0f28', '#521c28', '#822f24', '#b04e20', '#d6742a', '#eca24e', '#fcd694'], soak: -0.02, soft: true },
  lichen: { r: ['#34142c', '#642628', '#984424', '#c86c24', '#e49a34', '#f4c45c', '#fff0ac'], soak: -0.04, soft: true },
  // THE COOL LIGHT from behind him, on stone and on green
  cool: { r: ['#141a44', '#22306a', '#375090', '#5478b4', '#7ea4d0', '#b0d0e4', '#e6f6f4'], own: 0 },
  coolgreen: { r: ['#0a2440', '#0f3e54', '#1c5e68', '#358478', '#62ac8c', '#a0d0a8', '#dcf4d0'], own: 0 },
  // HIS FIRE: the embers in his eyes and stone in their light; the rune, the enemy's pink and gold, and stone in its light; dust and grit
  eye: { r: ['#5a1420', '#a02c14', '#e45a14', '#ff941e', '#ffc84a', '#fff0a8', '#fffff4'], own: 0, bare: true },
  amber: { r: ['#26102c', '#4a1c2c', '#7c3428', '#b45a28', '#e08a38', '#f8bc64', '#ffeeb4'], own: 0 },
  ember: { r: ['#5a0c40', '#a01858', '#e8386c', '#ff6a5c', '#ffa844', '#ffe08c', '#fffde8'], own: 0 },
  flare: { r: ['#220c34', '#46143e', '#7a2248', '#b43a50', '#e4685a', '#fca474', '#ffe4b4'], own: 0 },
  dust: { r: ['#4c4668', '#6a637e', '#8a8290', '#aca094', '#cbbda0', '#e4d8b8', '#f8f2dc'], own: 0.45, bare: true, a: 150 },
};
const NAMES = Object.keys(S);
export const X = Object.fromEntries(NAMES.map((n, i) => [n, i])) as unknown as Record<keyof typeof S, number>;
const STUFF = NAMES.map((n) => S[n]);
const FIRST = 3;
/** TEN TONES a stuff, between the seven that are written down: a large stone turns from light into its dark without a stair in it. */
export const TONES = 10;
const between7 = (r: string[], i: number): Rgb => { const t = (i / (TONES - 1)) * 6, k = Math.min(5, Math.floor(t)), a = hex(r[k]), b = hex(r[k + 1]); return [0, 1, 2].map((c) => Math.round(a[c] + (b[c] - a[c]) * (t - k))) as unknown as Rgb; };
export const ink = (m: number, tone: number): number => FIRST + m * TONES + Math.max(0, Math.min(TONES - 1, tone));
const toned = (m: number, k: number): number => ink(m, Math.floor(clamp(k, 0, 0.999) * TONES));
export type Entry = readonly [number, number, number, number];
export const PALETTE: readonly Entry[] = [[0, 0, 0, 0], [255, 79, 138, 215], [255, 79, 138, 215], ...STUFF.flatMap((s) => Array.from({ length: TONES }, (_, i): Entry => [...between7(s.r, i), s.a ?? 255]))];
if (PALETTE.length > 256) throw new Error('more colours than a byte holds');

// --- NOISE, asked of a place in the rock ---
const sm = (t: number): number => t * t * (3 - 2 * t);
export function noise(p: V3, k: number, seed = 0): number {
  const q = mul(p, 1 / k), i = q.map(Math.floor), f = q.map((v, n) => sm(v - i[n])), h = (a: number, b: number, c: number): number => hash(i[0] + a + 57 * (i[2] + c), i[1] + b + 31 * seed, seed + 7);
  const l = (a: number, b: number, t: number): number => a + (b - a) * t;
  return l(l(l(h(0, 0, 0), h(1, 0, 0), f[0]), l(h(0, 1, 0), h(1, 1, 0), f[0]), f[1]), l(l(h(0, 0, 1), h(1, 0, 1), f[0]), l(h(0, 1, 1), h(1, 1, 1), f[0]), f[1]), f[2]);
}

// --- THE BEDDING: one slant for all of him ---
export const BED: V3 = norm([0.3, 0.26, 1]);
/** How high a place lies in the rock, across its layers. */
export const lie = (p: V3): number => dot(p, BED);
export interface Layer { to: number; m: number; jut: number; k: number }
export const BEDS: Layer[] = [
  { to: 15, m: X.rock, jut: 0.4, k: -0.03 }, { to: 20.5, m: X.bed, jut: 1.9, k: 0.02 }, { to: 35, m: X.rock, jut: -0.6, k: 0.03 }, { to: 39, m: X.rock, jut: -2, k: -0.16 },
  { to: 53, m: X.rock, jut: 0.8, k: 0 }, { to: 59.5, m: X.bed, jut: 2.2, k: 0.03 }, { to: 72, m: X.rock, jut: -0.4, k: 0.02 }, { to: 200, m: X.rock, jut: 0.8, k: -0.04 },
];

// --- CUTTING ---
export interface Plane { n: V3; d: number; tag: number }
export interface Face { v: V3[]; n: V3; tag: number }
/** What a face is: the weathered outside, a bed's own top or underside, one the masons sawed. */
export const OUT = 0, TOP = 1, UNDER = 2, SAWN = 3, BROKE = 4;
export function clip(P: Face[], pl: Plane): Face[] {
  const out: Face[] = [], rim: V3[] = [], E = 1e-6;
  let cut = false;
  for (const f of P) {
    const g: V3[] = [];
    for (let i = 0; i < f.v.length; i++) {
      const a = f.v[i], b = f.v[(i + 1) % f.v.length], da = dot(pl.n, a) - pl.d, db = dot(pl.n, b) - pl.d;
      if (da <= E) g.push(a); else cut = true;
      if ((da > E && db < -E) || (da < -E && db > E)) { const x = mix3(a, b, da / (da - db)); g.push(x); rim.push(x); } else if (Math.abs(da) <= E) rim.push(a);
    }
    if (g.length >= 3) out.push({ ...f, v: g });
  }
  if (!cut || rim.length < 3) return out;
  const c = mul(rim.reduce((a, b) => add(a, b)), 1 / rim.length), u = norm(cross(pl.n, Math.abs(pl.n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), w = cross(pl.n, u);
  const ang = (p: V3): number => Math.atan2(dot(sub(p, c), w), dot(sub(p, c), u));
  const s = rim.map((p) => ({ p, a: ang(p) })).sort((a, b) => a.a - b.a).map((e) => e.p).filter((p, i, L) => i === 0 || Math.hypot(...sub(p, L[i - 1])) > 1e-4);
  if (s.length >= 3) out.push({ v: s, n: pl.n, tag: pl.tag });
  return out;
}
const BIG = 400;
const cube = (): Face[] => ([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]] as V3[]).map((n) => {
  const u = norm(cross(n, Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), w = cross(n, u), c = mul(n, BIG);
  return { n, tag: OUT, v: ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([a, b]) => add(add(c, u, a * BIG), w, b * BIG)) };
});
/** The planes round a heap of points. */
export function round(p: readonly V3[]): Plane[] {
  const out: Plane[] = [];
  for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) for (let k = j + 1; k < p.length; k++) {
    const c = cross(sub(p[j], p[i]), sub(p[k], p[i]));
    if (Math.hypot(...c) < 1e-3) continue;
    for (const s of [1, -1]) {
      const n = mul(norm(c), s), d = dot(n, p[i]);
      if (p.some((q) => dot(n, q) > d + 1e-4) || out.some((o) => dot(o.n, n) > 0.9999 && Math.abs(o.d - d) < 0.01)) continue;
      out.push({ n, d, tag: OUT });
    }
  }
  return out;
}
export const solid = (P: readonly Plane[], off: (i: number) => number = () => 0): Face[] => P.reduce((f, pl, i) => clip(f, { ...pl, d: pl.d + off(i) }), cube());
/** A block in `F`: half-lengths `r`, its far end (z) drawn in to `t`. */
export const block = (F: Fr, c: V3, r: V3, t = 1): V3[] => [-1, 1].flatMap((z) => ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([a, b]): V3 => { const k = z > 0 ? t : 1; return inFr(F, [c[0] + a * r[0] * k, c[1] + b * r[1] * k, c[2] + z * r[2]]); }));
export const inFr = (F: Fr, v: V3): V3 => add(add(add(F.o, F.x, v[0]), F.y, v[1]), F.z, v[2]);
/** Points round a limb from `a` to `b`: at each place `[along 0 to 1, half width, half depth]`, `n` corners, none of them where one expects it. */
export function shank(F: Fr, len: number, w: readonly (readonly [number, number, number])[], n: number, seed: number): V3[] {
  return w.flatMap(([u, a, b], i) => Array.from({ length: n }, (_, j): V3 => { const q = ((j + 0.5 + 0.35 * (hash(j, i, seed) - 0.5)) / n) * Math.PI * 2, k = 1.12 * (0.92 + 0.16 * hash(j, i, seed + 3)); return inFr(F, [Math.cos(q) * a * k, Math.sin(q) * b * k, len * u]); }));
}

export interface Piece { faces: Face[]; m: number; bone: string; rock: number; lay: number; k: number; seed: number; skin?: Skin }
/** A skin over a rock (the turf): what of it is there, and how near a place is to its hem. */
export type Skin = (p: V3) => number;

let nth = 0;
export interface Cut { seed: number; split?: number; chip?: number; rough?: number; jut?: number; also?: (f: Face[], lay: number) => Face[][]; m?: number; plain?: boolean }
/** A ROCK of him: `P` its planes, on bone `bone`; laid open into its layers, each a slab or two, chipped. */
export function rock(bone: string, P: readonly Plane[], o: Cut): Piece[] {
  const out: Piece[] = [], id = ++nth, H = (a: number, b: number, c = 0): number => hash(a, b, o.seed * 13 + c);
  const whole = solid(P), hs = whole.flatMap((f) => f.v.map(lie)), lo = Math.min(...hs), hi = Math.max(...hs);
  let from = -BIG;
  BEDS.forEach((L, i) => {
    const a = from, b = L.to;
    from = b;
    if (b < lo + 1 || a > hi - 1) return;
    let f = solid(P, (n) => (L.jut * (o.jut ?? 1)) + (H(n, i, 1) - 0.5) * (o.rough ?? 2.2));
    f = clip(clip(f, { n: BED, d: b, tag: TOP }), { n: mul(BED, -1), d: -a, tag: UNDER });
    if (!f.length) return;
    // (split across, where it is long)
    let bits: Face[][] = [f];
    const long = o.split ?? 24;
    for (let r = 0; r < 3; r++) bits = bits.flatMap((g, gi) => {
      const v = g.flatMap((q) => q.v), w = (H(i, r, 4) - 0.5) * 1.2 + (r % 2 ? 1.57 : 0), dirs = [w, w + 1.57].map((t): V3 => { const h: V3 = [Math.cos(t), Math.sin(t), 0]; return norm(sub(h, mul(BED, dot(h, BED)))); });
      const spans = dirs.map((d) => { const s = v.map((p) => dot(d, p)); return [Math.min(...s), Math.max(...s)]; }), n = spans[0][1] - spans[0][0] > spans[1][1] - spans[1][0] ? 0 : 1, [p0, p1] = spans[n];
      if (p1 - p0 < long) return [g];
      const at = p0 + (p1 - p0) * (0.36 + 0.28 * H(i, r * 7 + gi, 5)), lean = (H(i, r * 7 + gi, 6) - 0.5) * 0.5, nn = norm(add(dirs[n], BED, lean)), d = (at + lean * (Math.max(a, lo) + Math.min(b, hi)) / 2) / Math.hypot(1, lean);
      return [clip(g, { n: nn, d: d - 0.25, tag: OUT }), clip(g, { n: mul(nn, -1), d: -d - 0.25, tag: OUT })].filter((q) => q.length > 3);
    });
    // (chipped: a corner off here and there, more of it on the side that hangs out)
    bits.forEach((g0, gi) => {
      let g = g0;
      const v = (): V3[] => g.flatMap((q) => q.v), n = Math.round((o.chip ?? 1) * 7);
      for (let c = 0; c < n; c++) {
        const t = ((c + H(i * 9 + gi, c, 8)) / n) * 6.283, up = (H(i * 9 + gi, c, 9) - 0.42) * 1.9, d = norm(add([Math.cos(t), Math.sin(t), 0], BED, up)), s = Math.max(...v().map((p) => dot(d, p)));
        const deep = 0.5 + 2.6 * H(i * 9 + gi, c, 10) ** 2;
        const h = clip(g, { n: d, d: s - deep, tag: OUT });
        if (h.length > 3) g = h;
      }
      for (const q of o.also ? o.also(g, i) : [g]) if (q.length > 3) out.push({ faces: q, m: o.m ?? L.m, bone, rock: id, lay: i, k: L.k + (H(i, gi, 11) - 0.5) * 0.07, seed: o.seed * 100 + i * 10 + gi });
    });
  });
  return out;
}
/** One piece as it is given, chipped at `n` corners. */
export function lump(bone: string, pts: readonly V3[], m: number, seed: number, n = 4, deep = 1.4, k = 0): Piece {
  let g = solid(round(pts));
  for (let c = 0; c < n; c++) { const d = norm([hash(c, 1, seed) - 0.5, hash(c, 2, seed) - 0.5, hash(c, 3, seed) - 0.4]), s = Math.max(...g.flatMap((q) => q.v).map((p) => dot(d, p))), h = clip(g, { n: d, d: s - deep * (0.4 + hash(c, 4, seed)), tag: OUT }); if (h.length > 3) g = h; }
  return { faces: g, m, bone, rock: ++nth, lay: -1, k, seed };
}
/** Flats with no inside (a blade of grass, a twig's needles). */
export const flat = (bone: string, tris: readonly (readonly V3[])[], m: number, k = 0, seed = 0): Piece => ({ faces: tris.map((v) => ({ v: [...v], n: norm(cross(sub(v[1], v[0]), sub(v[2], v[0]))), tag: OUT })), m, bone, rock: ++nth, lay: -2, k, seed });
/** Where a line from `o` along `d` first meets the pieces. */
export function meets(P: readonly Piece[], o: V3, d: V3): V3 | null {
  let best = 1e9;
  for (const p of P) for (const f of p.faces) {
    const dn = dot(f.n, d);
    if (dn > -1e-6) continue;
    const t = dot(f.n, sub(f.v[0], o)) / dn;
    if (t < 0 || t >= best) continue;
    const q = add(o, d, t);
    let inn = true;
    const c = mul(f.v.reduce((a, b) => add(a, b)), 1 / f.v.length);
    for (let i = 0; i < f.v.length && inn; i++) { const a = f.v[i], e = sub(f.v[(i + 1) % f.v.length], a), s = cross(f.n, e); if (dot(s, sub(q, a)) * dot(s, sub(c, a)) < -1e-6) inn = false; }
    if (inn) best = t;
  }
  return best < 1e9 ? add(o, d, best) : null;
}

// --- MOVED AND PAINTED ---
/** How a bone has gone from where it was: a place `p` of the rock is now at x*p0 + y*p1 + z*p2 + o. */
export type Go = Fr;
export const STILL: Go = { o: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
/** What takes frame `a` to frame `b`. */
export function goes(a: Fr, b: Fr): Go {
  const c = (i: 0 | 1 | 2): V3 => add(add(mul(b.x, a.x[i]), b.y, a.y[i]), b.z, a.z[i]);
  const x = c(0), y = c(1), z = c(2);
  return { x, y, z, o: sub(b.o, add(add(mul(x, a.o[0]), y, a.o[1]), z, a.o[2])) };
}
export const took = (g: Go, p: V3): V3 => inFr(g, p);
const turnedBy = (g: Go, v: V3): V3 => add(add(mul(g.x, v[0]), g.y, v[1]), g.z, v[2]);
export interface Dot { p: V3; bone: string; m: number; tone: number; w: number; h: number; through: number }
export interface Shine { p: V3; r: number; color: string; a: number }
export interface Fire { p: V3; r: number; k: number; m: number }
export interface Shape { pieces: Piece[]; go: (p: Piece, i: number) => Go; at: (bone: string) => Go; dots: Dot[]; shines: Shine[]; fires: Fire[]; rimless?: boolean; size?: number; eyes?: number; glow?: number }
/** What is drawn on a place: another stuff there, lighter or darker; `b` how its face leans there (its relief), in the rock's own ways. */
export type Drawn = (piece: Piece, f: Face, fi: number, p: V3) => { m: number; k: number; b?: V3 };

/** (the second light: thin, cool, from behind him on the right) */
const BACK = norm([0.8, -0.42, 0.42]);
const LIGHT = norm([-0.6, 0.4, 0.7]), EYE: V3 = [0, Math.sqrt(3) / 2, 0.5], ACROSS = 1.1547, NEAR = 0.57735, N3 = 3, LS = 2;
interface T { p: [V3, V3, V3]; q: number; f: Face; fi: number; n: V3 }
export function paintStone(o: Shape, v: number, drawn: Drawn): Shown {
  const SZ = o.size ?? 1, s8 = SIDES[v], E0 = (p: V3): V3 => mul(p, SZ), E = (p: V3): V3 => [p[0] * s8.f[0] + p[1] * s8.l[0], p[0] * s8.f[1] + p[1] * s8.l[1], p[2]], back = (P: V3): V3 => [P[0] * s8.f[0] + P[1] * s8.f[1], P[0] * s8.l[0] + P[1] * s8.l[1], P[2]];
  const go = o.pieces.map((p, i) => o.go(p, i)), inRock = (q: number, P: V3): V3 => { const g = go[q], d = sub(mul(back(P), 1 / SZ), g.o); return [dot(g.x, d), dot(g.y, d), dot(g.z, d)]; };
  const tris: T[] = [];
  let fc = 0;
  o.pieces.forEach((pc, q) => pc.faces.forEach((f) => { const w = f.v.map((p) => { const a = took(go[q], p); return E(E0([a[0], a[1], Math.max(0, a[2])])); }), n = E(turnedBy(go[q], f.n)); fc++; for (let i = 1; i + 1 < w.length; i++) tris.push({ p: [w[0], w[i], w[i + 1]], q, f, fi: fc, n }); }));
  if (!tris.length) return { w: 1, h: 1, x: 0, y: 0, d: new Uint8Array(1), shines: [] };
  const pr = (p: V3): V3 => [p[0] * ACROSS, p[1] * NEAR - p[2], dot(p, EYE)];
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const Q = tris.map((t) => t.p.map((p) => { const a = pr(p); x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0]); y0 = Math.min(y0, a[1]); y1 = Math.max(y1, a[1]); return a; }) as [V3, V3, V3]);
  const ox = Math.floor(x0) - 2, oy = Math.floor(y0) - 2, w = Math.ceil(x1) + 3 - ox, h = Math.ceil(y1) + 3 - oy;
  const raster = (V: [V3, V3, V3][], W: number, H: number, place: (x: number, y: number, z: number) => V3, skip?: (n: number) => boolean): { z: Float32Array; t: Int32Array; w: number; h: number } => {
    const z = new Float32Array(W * H).fill(-1e9), t = new Int32Array(W * H).fill(-1);
    for (let n = 0; n < V.length; n++) {
      if (skip && skip(n)) continue;
      const [a, b, c] = V[n], den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]), sk = o.pieces[tris[n].q].skin;
      if (Math.abs(den) < 1e-9) continue;
      const X0 = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]) - 0.5)), X1 = Math.min(W - 1, Math.floor(Math.max(a[0], b[0], c[0]) - 0.5)), Y0 = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]) - 0.5)), Y1 = Math.min(H - 1, Math.floor(Math.max(a[1], b[1], c[1]) - 0.5));
      for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
        const px = x + 0.5 - c[0], py = y + 0.5 - c[1], u = ((b[1] - c[1]) * px + (c[0] - b[0]) * py) / den, r = ((c[1] - a[1]) * px + (a[0] - c[0]) * py) / den;
        if (u < -1e-6 || r < -1e-6 || u + r > 1 + 1e-6) continue;
        const d = u * a[2] + r * b[2] + (1 - u - r) * c[2], i = y * W + x;
        if (d <= z[i] || (sk && sk(inRock(tris[n].q, place(x, y, d))) <= 0)) continue;
        z[i] = d; t[i] = n;
      }
    }
    return { z, t, w: W, h: H };
  };
  const place = (x: number, y: number, z: number): V3 => { const sx = (x + 0.5) / N3 + ox, sy = (y + 0.5) / N3 + oy, b = (sy + 2 * z) / (NEAR + 2 * EYE[1]); return [sx / ACROSS, b, 2 * (z - b * EYE[1])]; };
  const B = raster(Q.map((t) => t.map((p) => [(p[0] - ox) * N3, (p[1] - oy) * N3, p[2]] as V3) as [V3, V3, V3]), w * N3, h * N3, place);
  const lx = norm(cross([0, 0, 1], LIGHT)), ly = cross(LIGHT, lx);
  let u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
  const LQ = tris.map((t) => t.p.map((p) => { const q: V3 = [dot(p, lx), dot(p, ly), dot(p, LIGHT)]; u0 = Math.min(u0, q[0]); u1 = Math.max(u1, q[0]); v0 = Math.min(v0, q[1]); v1 = Math.max(v1, q[1]); return q; }) as [V3, V3, V3]);
  const L = raster(LQ.map((t) => t.map((p) => [(p[0] - u0) * LS + 2, (p[1] - v0) * LS + 2, p[2]] as V3) as [V3, V3, V3]), Math.ceil((u1 - u0) * LS) + 5, Math.ceil((v1 - v0) * LS) + 5, (x, y, z) => add(add(mul(lx, (x + 0.5 - 2) / LS + u0), ly, (y + 0.5 - 2) / LS + v0), LIGHT, z), (n) => { const st = STUFF[o.pieces[tris[n].q].m]; return (st.a ?? 255) < 200 || st.own !== undefined; });
  const fires = o.fires.map((e) => ({ ...e, p: E(E0(e.p)), r: e.r * SZ }));
  // --- each dot: what most of its nine say
  const n0 = w * h, mat = new Int16Array(n0).fill(-1), piece = new Int32Array(n0).fill(-1), face = new Int32Array(n0), tone = new Float32Array(n0), depth = new Float32Array(n0).fill(-1e9), glow = new Float32Array(n0), glowm = new Int16Array(n0), backl = new Float32Array(n0), upw = new Float32Array(n0), litn = new Float32Array(n0);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const seen: { m: number; q: number; fi: number; c: number; k: number; z: number; g: number; gm: number; up: number; l: number; bk: number }[] = [];
    let all = 0;
    for (let j = 0; j < N3; j++) for (let i = 0; i < N3; i++) {
      const X1 = x * N3 + i, Y1 = y * N3 + j, b = Y1 * w * N3 + X1, n = B.t[b];
      if (n < 0) continue;
      all++;
      const t = tris[n], pc = o.pieces[t.q], P = place(X1, Y1, B.z[b]), D = drawn(pc, t.f, t.fi, inRock(t.q, P)), st = STUFF[D.m];
      let N = t.n;
      if (dot(N, EYE) < 0) N = mul(N, -1);
      const flatN = N;
      if (D.b) N = norm(add(N, E(turnedBy(go[t.q], D.b))));
      let g = 0, k = 0, gm = 0, most = 0;
      for (const e of fires) { const q = sub(e.p, P), l = Math.hypot(...q); if (l < e.r) { const v1 = e.k * (0.12 + 0.88 * Math.max(0, dot(N, q) / Math.max(l, 0.1))) * (1 - l / e.r); g += v1; if (v1 > most) { most = v1; gm = e.m; } } }
      const lit = Math.max(0, dot(N, LIGHT));
      if (st.own !== undefined) k = st.own + D.k;
      else {
        const a = Math.floor((dot(P, lx) - u0) * LS + 2), c = Math.floor((dot(P, ly) - v0) * LS + 2), shade = a >= 0 && c >= 0 && a < L.w && c < L.h && L.z[c * L.w + a] > dot(P, LIGHT) + 1.3;
        const di = st.soft ? 0.35 + 0.65 * lit : lit;
        k = (shade ? 0.12 + 0.17 * lit : 0.16 + 0.74 * di) + 0.07 * Math.max(0, N[2]) + pc.k + D.k * (shade ? 0.55 : 1) + (st.soak ?? 0);
        if (st.wet && !shade) k += st.wet * Math.max(0, dot(N, norm(add(LIGHT, EYE)))) ** 10;
      }
      let e = seen.find((s) => s.m === D.m && s.q === t.q && s.fi === t.fi);
      if (!e) seen.push((e = { m: D.m, q: t.q, fi: t.fi, c: 0, k: 0, z: -1e9, g: 0, gm: 0, up: flatN[2], l: Math.max(0, dot(flatN, LIGHT)), bk: 0 }));
      e.c++; e.k += k; e.g += g; e.bk += dot(N, BACK); if (gm) e.gm = gm; e.z = Math.max(e.z, B.z[b]);
    }
    if (all < 4) continue;
    seen.sort((a, b) => b.c + b.z * 0.02 - a.c - a.z * 0.02);
    const g = seen[0], q = y * w + x;
    mat[q] = g.m; piece[q] = g.q; face[q] = g.fi; tone[q] = g.k / g.c; depth[q] = g.z; glow[q] = g.g / g.c; glowm[q] = g.gm; backl[q] = g.bk / g.c; upw[q] = g.up; litn[q] = g.l;
  }
  const d = new Uint8Array(n0);
  const PC = (q: number): Piece => o.pieces[piece[q]];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const q = y * w + x;
    if (mat[q] < 0) continue;
    const st = STUFF[mat[q]];
    let k = tone[q];
    const nb = [x > 0 ? q - 1 : -1, y > 0 ? q - w : -1, x < w - 1 ? q + 1 : -1, y < h - 1 ? q + w : -1], there = (e: number): boolean => e >= 0 && mat[e] >= 0;
    if (st.own === undefined && (st.a ?? 255) > 200) {
      const me = PC(q);
      let under = 0, ledge = false;
      for (const e of nb) if (there(e) && piece[e] !== piece[q]) {
        const you = PC(e), dz = depth[e] - depth[q];
        if (you.lay === -3 && me.lay === -3) { if (dz > 3.5) under = Math.max(under, 1); continue; }
        if (you.rock === me.rock) { if (dz > 0.5 || (e === nb[1] && dz > -0.6)) { if (upw[q] > 0.75 && !(dz > 3)) ledge = true; else under = Math.max(under, 1); } }
        else if (dz > 1.6) under = Math.max(under, 2);
      }
      const free = [nb[0], nb[1]].some((e) => !there(e) || (piece[e] !== piece[q] && depth[e] < depth[q] - 1.6));
      // (a crest inside a stone: where a face turned up meets one turned down, the light catches it, but not all along)
      const dn = nb[3], rt = nb[2], crest = !st.soft && ((there(dn) && piece[dn] === piece[q] && face[dn] !== face[q] && upw[q] > upw[dn] + 0.25) || (there(rt) && piece[rt] === piece[q] && face[rt] !== face[q] && litn[q] > litn[rt] + 0.3));
      if (under === 2) k = Math.min(k - 0.2, 0.28);
      else if (under === 1) k = Math.min(k - 0.18, 0.34);
      else if (ledge) k += 0.02;
      else if (free && k > 0.36) k += st.soft ? 0.1 : 0.15;
      else if (crest && k > 0.4 && hash(piece[q], face[q], x >> 2) > 0.25) k += 0.13;
      if ([nb[2], nb[3]].some((e) => !there(e))) k = Math.min(k - 0.1, 0.36);
    }
    let m = mat[q];
    if (st.own === undefined && (st.a ?? 255) > 200) {
      // FIRE LIES ON THE STONE as light does: it goes with the stone's relief, and only where it is the stronger
      if (glow[q] > 0.05 + 0.3 * Math.max(0, k)) { m = glowm[q]; k = clamp(k, 0, 0.6) * 0.45 + glow[q] * 0.95; } else {
        // THE COOL LIGHT: a thin edge on what turns away from the sun, fainter further in
        let far = 9;
        for (let i = 1; i <= 3 && far > 8; i++) { const e = x + i < w ? q + i : -1; if (!there(e) || depth[e] < depth[q] - 7) far = i; }
        const c = backl[q];
        if (far === 1 && c > 0.04 && k < 0.42) { m = st.soft && mat[q] !== X.rust && mat[q] !== X.earth && mat[q] !== X.lichen ? X.coolgreen : X.cool; k = 0.2 + 0.46 * c; }
        else if (c > 0.62 && k < 0.24) { m = st.soft && (mat[q] === X.turf || mat[q] === X.needle) ? X.coolgreen : X.cool; k = 0.08 + 0.2 * (c - 0.5); }
      }
    }
    d[q] = toned(m, k);
  }
  for (const e of o.dots) {
    const P = E(E0(took(o.at(e.bone), e.p))), p = pr(P), X1 = Math.floor(p[0] - ox - (e.w - 1) / 2), Y1 = Math.floor(p[1] - oy - (e.h - 1) / 2);
    for (let j = 0; j < e.h; j++) for (let i = 0; i < e.w; i++) { const xx = X1 + i, yy = Y1 + j, q = yy * w + xx; if (xx < 0 || yy < 0 || xx >= w || yy >= h || mat[q] < 0 || depth[q] > p[2] + e.through) continue; d[q] = ink(e.m, e.tone); }
  }
  if (!o.rimless) {
    const out = new Uint8Array(n0), stk = [0];
    out[0] = 1;
    while (stk.length) { const q = stk.pop()!, x = q % w, y = (q / w) | 0; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + i, b = y + j, e = b * w + a; if (a < 0 || b < 0 || a >= w || b >= h || out[e] || d[e] > 0) continue; out[e] = 1; stk.push(e); } }
    const C = d.slice(), has = (e: number): boolean => C[e] >= FIRST && !STUFF[((C[e] - FIRST) / TONES) | 0].bare;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const q = y * w + x; if (!C[q] && out[q] && [q - 1, q - w].some(has)) d[q] = 1; }
  }
  const shines: Shown['shines'] = [];
  for (const e of o.shines) { const p = pr(E(E0(e.p))), a = Math.floor(p[0] - ox), b = Math.floor(p[1] - oy); if (a >= 0 && b >= 0 && a < w && b < h && depth[b * w + a] < p[2] + 2.5) shines.push({ x: p[0], y: p[1], r: e.r, color: e.color, a: e.a }); }
  return { w, h, x: ox, y: oy, d, shines };
}
export type { Fr, M, V3 };
