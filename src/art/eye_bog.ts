// THE DROWNED EYE, HIS PAINT (floor 10): he is made of the swamp. His fight's pictures are made of it (eye_feast.ts, tools/bake_eye_feast.ts).
// Built of FLAT PIECES WITH EDGES, as the salt worm, the Moth and the Stag are: slabs of black peat and wet bark lapping over each other down the way
// they hang, roots, weed; within, dark raw flesh in folds like slate; blades of old bone and splintered timber for teeth; arms in overlapping sections.
// Each piece has a few planes, each plane ONE tone; one hard light from the upper left and his own hard shadow; no glints, no dither, nothing that
// shades off round a form. THE ONE STRONG COLOUR IS HIS EYE. The light under the water touches edges only.
// The space is eye_eats.ts's (X across, Y up from the stone, Z toward the camera; a length across is a dot), so that both stand in one picture.
import { add3, C30, h3, spline, vn, type V } from './eye_eats';

export type RGB = readonly [number, number, number];
const cl = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const sm = (a: number, b: number, v: number): number => { const u = cl((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const seven = (s: string): readonly RGB[] => s.split(' ').map(hex);
const mix = (a: RGB, b: RGB, k: number): RGB => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const dot = (a: V, b: V): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V): V => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mul = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
const at = (p: V, ...q: (V | number)[]): V => { let r = p; for (let i = 0; i < q.length; i += 2) r = add3(r, q[i] as V, q[i + 1] as number); return r; };

/** His stuffs, dark to light: the shade of all of them goes to violet and indigo. */
export const RAMP = {
  peat: seven('#07090e #131920 #1c2429 #2a3335 #48504a #868a72 #c3bb95'),
  bark: seven('#080a0f #161a20 #242529 #383634 #58503f #978163 #cfbd97'),
  weed: seven('#090b18 #111625 #1b2429 #2b3630 #435039 #667050 #98996f'),
  flesh: seven('#080512 #140a1c #231124 #37182a #502535 #743c47 #a3696b'),
  bone: seven('#17122a #2f2738 #54484a #82725a #b3a27a #dccea0 #f8efcc'),
  wood: seven('#0b0918 #1a1626 #302830 #4e403c #76604e #a58a6c #d8c29c'),
  pale: seven('#110e19 #221c28 #3a3136 #574a47 #7b6a5b #a08e74 #c6b592'),
  iron: seven('#090a12 #141620 #232633 #373b47 #52565e #777a7c #a4a5a0'),
  slime: seven('#0c0e14 #181d1f #272f2a #3b4536 #566046 #7a815a #a6a878'),
  stone: seven('#1b1a1f #2c2a2e #434042 #615c5c #817a77 #a09992 #c4bdb2'),
  moss: seven('#10122a #18203a #223340 #2c4a49 #3b5e55 #527263 #7d9479'),
  water: seven('#070f14 #0d1c22 #17303a #2b5054 #5c8683 #a4c4bd #e6f0ea'),
  gold: seven('#241018 #54261a #93521a #cf8c22 #f2be3a #ffe07a #fff6c8'),
  jelly: seven('#1a1330 #382845 #61495f #977266 #cba16c #f0d49a #fff8e0'),
  deep: seven('#0e0c20 #191633 #252148 #322d5a #45406f #a3abc4 #eef2ec'),
  glass: seven('#0b1220 #11202c #182f39 #213f45 #305653 #a9c4a8 #eef2ec'),
  silt: seven('#2c3338 #434b4e #5e6563 #7b7f77 #959689 #aeac9b #cbc7b4'),
  pool: seven('#070f14 #0a161b #0f2026 #17303a #3f5c60 #7e9a98 #c2d2cb'),
  mud: seven('#0b0914 #151120 #201a2a #2f2734 #443a40 #60524e #8a7762'),
} as const;
export type Stuff = keyof typeof RAMP | 'eye';
const GOLD = seven('#241018 #54261a #93521a #cf8c22 #f2be3a #ffe07a #fff6c8');
const RIM = hex('#8c2c58'), WET = hex('#a4b9b2');
/** The light: from the upper left, a little before him. */
export const LIGHT = norm([-0.62, 0.66, 0.42]);

export interface Tri { a: V; b: V; c: V; n: V; id: number; m: Stuff; dk: number; u: [number, number, number, number, number, number]; e?: number }
export interface EyeSpot { p: V; side: V; up: V; look: V; r: number; ir: number; slit: number }
/** A heap of pieces, built up and then painted once. */
export class Heap {
  tris: Tri[] = []; eyes: EyeSpot[] = []; n = 0;
  /** (what is built after this one lies over all the rest: a limb's eyes, for the game that draws it in order) */
  last?: number;
  private put(a: V, b: V, c: V, id: number, m: Stuff, dk: number, face: V | null, u: Tri['u'], e?: number): void {
    let n = norm(cross(sub(b, a), sub(c, a))); if (face && dot(n, face) < 0) n = mul(n, -1);
    this.tris.push({ a, b, c, n, id, m, dk, u, e });
  }
  /** One slab: its outline round a middle that stands out by `high`, so that it has a few planes; its own edge `thick` deep. `u`: across and along it. */
  slab(P: V[], n: V, m: Stuff, o: { high?: number; thick?: number; dk?: number; u?: [number, number][]; mid?: number } = {}): number {
    const id = ++this.n, dk = o.dk ?? 0, k = P.length, c0 = mul(P.reduce((s, p) => at(s, p, 1), [0, 0, 0] as V), 1 / k), j0 = (o.mid ?? 0), c = at(c0, n, o.high ?? 2, sub(P[j0 % k], c0), 0.22), U = o.u ?? P.map((_, i): [number, number] => [i, 0]), uc: [number, number] = [U.reduce((s, q) => s + q[0], 0) / k, U.reduce((s, q) => s + q[1], 0) / k], th = o.thick ?? 3;
    for (let i = 0; i < k; i++) {
      const j = (i + 1) % k; this.put(c, P[i], P[j], id, m, dk, n, [uc[0], uc[1], U[i][0], U[i][1], U[j][0], U[j][1]]);
      if (th > 0) { const a = at(P[i], n, -th), b = at(P[j], n, -th), f = sub(mul(at(P[i], P[j], 1), 0.5), c0); this.put(P[i], P[j], b, id, m, dk - 1, f, [0, 0, 0, 0, 0, 0]); this.put(P[i], b, a, id, m, dk - 1, f, [0, 0, 0, 0, 0, 0]); }
    }
    return id;
  }
  /** Its pieces' ways worked out again, after they have been bent. */
  flat(): void { for (const t of this.tris) { const n = norm(cross(sub(t.b, t.a), sub(t.c, t.a))); t.n = dot(n, t.n) < 0 ? mul(n, -1) : n; } }
  quad(a: V, b: V, c: V, d: V, m: Stuff, dk = 0, face: V | null = null, id = ++this.n, e?: number): number { this.put(a, b, c, id, m, dk, face, [0, 0, 1, 0, 1, 1], e); this.put(a, c, d, id, m, dk, face, [0, 0, 1, 1, 0, 1], e); return id; }
  /** A dark ground under the slabs, so that nothing is seen through him. */
  under(rows: V[][], m: Stuff, dk: number, out: (p: V) => V): void { const id = ++this.n; for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j + 1 < rows[i].length; j++) this.quad(rows[i][j], rows[i + 1][j], rows[i + 1][j + 1], rows[i][j + 1], m, dk, out(rows[i][j]), id); }
  /** A shaft (a root, a spear, a beam): four or five flat sides, broken at its ends. */
  shaft(pts: V[], r: number[], m: Stuff, o: { sides?: number; seed?: number; dk?: number; flat?: number } = {}): void {
    const n = pts.length, k = o.sides ?? 5, sd = o.seed ?? 1; let ref: V = [0.31, 0.2, 0.93]; const R: V[][] = [];
    for (let i = 0; i < n; i++) { const w = norm(sub(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)])), x = norm(cross(ref, w)), y = cross(w, x); ref = y; const rr = lerp(r[0], r[r.length - 1], i / (n - 1)) * (r.length > 2 ? r[Math.round((i / (n - 1)) * (r.length - 1))] / lerp(r[0], r[r.length - 1], i / (n - 1)) : 1) * (0.86 + 0.28 * h3(i, sd, 3)); R.push(Array.from({ length: k }, (_, j) => { const a = ((j + 0.3 * h3(i, j, sd)) / k) * 6.283; return at(pts[i], x, Math.cos(a) * rr, y, Math.sin(a) * rr * (o.flat ?? 1), w, i === 0 || i === n - 1 ? (h3(j, i, sd) - 0.5) * rr * 2.4 : 0); })); }
    const ids = Array.from({ length: 3 }, () => ++this.n);
    for (let i = 0; i + 1 < n; i++) for (let j = 0; j < k; j++) { const q = (j + 1) % k, c = mul(at(R[i][j], R[i][q], 1), 0.5); this.quad(R[i][j], R[i + 1][j], R[i + 1][q], R[i][q], m, (o.dk ?? 0) + (h3(i, j, sd + 5) > 0.8 ? -1 : 0), sub(c, pts[i]), ids[(i >> 1) % 3]); }
    for (const i of [0, n - 1]) for (let j = 1; j + 1 < k; j++) this.put(R[i][0], R[i][j], R[i][j + 1], ids[2], m, 1, sub(pts[i], pts[i ? n - 2 : 1]), [0, 0, 0, 0, 0, 0]);
  }
  /** Weed (or slime) hanging from a place: a flat torn strip, straight down, a little aside. */
  hang(p: V, l: number, w: number, sd: number, m: Stuff = 'weed', dk = 0, out: V = [0, 0, 1]): void {
    const k = Math.max(2, Math.round(l / 11)), side = norm(cross([0, 1, 0], out)); let a = at(p, side, -w / 2), b = at(p, side, w / 2);
    for (let i = 1; i <= k; i++) { const u = i / k, s = (h3(i, sd, 11) - 0.5) * 7 * u, ww = w * (1 - 0.8 * u) * (0.7 + 0.6 * h3(i, sd, 12)), c = at(p, [0, -1, 0], l * u, side, s, out, 2 * Math.sin(u * 3 + sd)), a1 = at(c, side, -ww / 2), b1 = i === k ? at(c, side, ww / 2, [0, -1, 0], 4) : at(c, side, ww / 2); this.quad(a, a1, b1, b, m, dk + (h3(i, sd, 13) > 0.62 ? 1 : 0), at(out, side, (h3(i, sd, 14) - 0.6) * 1.6)); a = a1; b = b1; }
  }
}

/** Slabs laid over a skin: `f(s, t)` a place on it (s across, t along the way they hang, 0 to 1), its way out and the way they hang. */
interface Skin { f: (s: number, t: number) => { p: V; n: V; down: V }; wide: (t: number) => number; long: number }
interface Clad { m: (r: number, s: number, t: number) => Stuff; size: number; lift?: number; seed: number; skip?: (s: number, t: number) => boolean; dk?: (s: number, t: number) => number; stretch?: number; weed?: number; high?: number; weedLong?: number }
function clad(H: Heap, S: Skin, o: Clad): void {
  const row = o.size * 0.62, rows = Math.max(1, Math.round(S.long / row)), st = o.stretch ?? 1.35;
  for (let i = 0; i <= rows; i++) {
    const t0 = i / rows, wide = S.wide(t0); if (wide < 6) continue; const cols = Math.max(1, Math.round(wide / (o.size * 0.86)));
    for (let j = 0; j < cols; j++) {
      const r = (k: number): number => h3(i * 31 + j, k, o.seed), s = (j + 0.5 + (i & 1 ? 0.25 : -0.25) + (r(1) - 0.5) * 0.7) / cols, t = cl(t0 + (r(2) - 0.5) * 0.7 / rows, 0, 1);
      if (s < -0.02 || s > 1.02 || o.skip?.(s, t)) continue;
      const g = r(3), big = g > 0.92 ? 2.1 : g > 0.78 ? 1.45 : g > 0.45 ? 1.05 : 0.7, w = o.size * 0.62 * big * (0.8 + 0.5 * r(4)), l = o.size * 0.72 * st * big * (0.75 + 0.6 * r(5)), q = S.f(cl(s), t), f = norm(q.down), tilt = (r(6) - 0.5) * 0.5, x0 = norm(cross(f, q.n)), x = norm(at(x0, f, tilt)), y = norm(cross(q.n, x)), Y = dot(y, f) > 0 ? y : mul(y, -1), lift = (o.lift ?? 7) * (0.55 + 0.9 * r(7)) * Math.sqrt(big), c = at(q.p, q.n, 1.5);
      // (its hidden end narrow, its free end torn in two or three uneven tongues, standing off the skin)
      const pts: [number, number, number][] = [[-0.62, -0.72, 0], [0.55, -0.8, 0], [1.0, -0.1 + 0.3 * r(8), 0.4], [0.72, 0.62 + 0.5 * r(9), 1], [0.22, 0.4 + 0.35 * r(10), 0.85], [-0.2, 0.8 + 0.55 * r(11), 1.1], [-0.86, 0.35 + 0.5 * r(12), 0.8], [-1.0, -0.2 + 0.3 * r(13), 0.35]];
      const P = pts.map(([a, b, h]) => at(c, x, a * w, Y, b * l, q.n, h * lift)), nn = norm(at(q.n, Y, -lift / l * 0.9, x, (r(14) - 0.5) * 0.55)), m = o.m(r(15), s, t);
      H.slab(P, nn, m, { high: (o.high ?? 3.4) * big, thick: 2 + 2.6 * r(16), dk: (o.dk?.(s, t) ?? 0) + (r(17) > 0.8 ? 1 : r(17) < 0.24 ? -1 : 0), u: pts.map(([a, b]) => [a * w, b * l]), mid: Math.floor(r(18) * 8) });
      if (r(19) < (o.weed ?? 0)) H.hang(at(P[5], q.n, 1.5), (o.weedLong ?? 34) * (0.5 + r(20)), 4 + 5 * r(21), i * 57 + j + o.seed, 'weed', 0, norm([q.n[0], 0.15, Math.max(0.3, q.n[2])]));
    }
  }
}

// --- his head ------------------------------------------------------------------------------------------------------------------------------------------
/** ONE SIZE, the whole fight through: how high a half is from his root, how far out, how deep. Split he is a good half of the phone across. */
export const SIZE = { high: 440, out: 140, deep: 128 } as const;
export interface BogHead { p: V; ax: [V, V, V]; open: [number, number]; face?: number; seed?: number; neck?: V[]; neckR?: number[]; base?: number; /** how many of his slits stand wide open */ wide?: number; /** where his slits look */ to?: V; /** how much of a hill he is, 0 to 1 (else by how far he is open): held still through a loop, his slabs stay where they are */ hill?: number; /** how far his slits are open, of what they are */ lids?: number; /** what his neck is of (else as he is) */ neckM?: Stuff; /** without what he swallowed */ bare?: boolean }
const D2R = Math.PI / 180;
export function head(H: Heap, A: BogHead): { half: (i: number, u: number, v: number, w: number) => V; root: V } {
  const sd = A.seed ?? 3, o2 = (A.open[0] + A.open[1]) / 2, hill = A.hill ?? 1 - sm(4, 34, o2), root0 = A.base ?? lerp(0.6, 1.02, hill), T = SIZE.out, W = SIZE.deep, tall = [lerp(0.95, 0.8, hill) * SIZE.high, lerp(1.05, 0.92, hill) * SIZE.high];
  const ways = [-1, 1].map((s, i) => { const a = A.open[i] * D2R, f = (A.face ?? 34) * D2R * sm(0, 34, A.open[i]), u0: V = [s * Math.cos(f), 0, -Math.sin(f)], w0: V = [s * Math.sin(f), 0, Math.cos(f)], v0: V = [0, 1, 0]; return [at(mul(u0, Math.cos(a)), v0, -Math.sin(a)), at(mul(u0, Math.sin(a)), v0, Math.cos(a)), w0] as [V, V, V]; });
  const go = (q: V): V => at(A.p, A.ax[0], q[0], A.ax[1], q[1], A.ax[2], q[2]);
  const half = (i: number, u: number, v: number, w: number): V => { const m = ways[i]; return go([m[0][0] * u + m[1][0] * v + m[2][0] * w, m[0][1] * u + m[1][1] * v + m[2][1] * w, m[0][2] * u + m[1][2] * v + m[2][2] * w]); };
  const prof = (v: number, h: number): number => (v < 0 ? root0 : lerp(root0, 1.03, sm(0, 0.36, v / h)) * Math.max(0.02, 1 - Math.pow(Math.min(1, v / h), lerp(2.3, 3.6, hill))));
  const LOW = -70;
  for (let i = 0; i < 2; i++) {
    const h = tall[i], bend = (v: number): number => 26 * (Math.max(0, v) / h) ** 2, lump = (a: number, v: number): number => 1 + (0.16 + 0.3 * hill) * (vn(a * 1.3 + 5, v * 0.011, i * 9 + sd) - 0.45) + 0.1 * (vn(a * 4, v * 0.03, i + 20) - 0.5);
    // THE OUTSIDE: from his front edge round to his back edge
    const outer = (a: number, v: number): V => { const pr = prof(v, h) * lump(a, v); return half(i, Math.cos(a) * T * pr - bend(v), v, Math.sin(a) * W * pr); };
    const frame = (f: (a: number, v: number) => V, a: number, v: number, sign: number): { p: V; n: V; down: V } => { const p = f(a, v), da = sub(f(a + 0.05, v), f(a - 0.05, v)), dv = sub(f(a, v + 4), f(a, v - 4)); let n = norm(cross(dv, da)); const c = half(i, 0, v - 30, 0); if (dot(n, sub(p, c)) * sign < 0) n = mul(n, -1); return { p, n, down: mul(norm(dv), -1) }; };
    H.under(Array.from({ length: 15 }, (_, r) => Array.from({ length: 13 }, (_, c) => { const v = lerp(LOW, h * 0.99, r / 14), a = lerp(-1.57, 1.57, c / 12), p = outer(a, v), q = half(i, 20 - bend(v), v, 0); return at(p, sub(q, p), 0.05); })), 'peat', -1, (p) => sub(p, half(i, 0, 60, 0)));
    // his slits: where they are, on the outside and toward the camera; the slabs leave them free
    const SL: [number, number, number][] = [[0.62, 0.47, 34], [1.12, 0.64, 22], [1.0, 0.27, 17], [0.42, 0.75, 25]].map(([a, v, r], k) => [a * (i ? 1 : 0.94) + 0.1 * (h3(k, i, sd) - 0.5), (v + (i ? 0.05 : -0.04)) * h, r * (i ? 0.86 : 1.12)] as [number, number, number]).slice(0, i ? 4 : 4);
    const slit = (a: number, v: number): boolean => SL.some(([b, w, r]) => Math.abs((a - b) * T) < r * 2.3 && v - w > -r * 0.7 && v - w < r * 3.2);
    const long = h - LOW, skin: Skin = { f: (s, t) => frame(outer, lerp(-1.5, 1.62, s), lerp(h * 0.985, LOW, t), 1), wide: (t) => Math.PI * 0.9 * T * Math.max(0.05, prof(lerp(h * 0.985, LOW, t), h)), long };
    clad(H, skin, { size: 50, seed: sd + i * 7, lift: 14, weed: 0.12, weedLong: 74, high: 5, m: (r) => (r > 0.6 ? 'bark' : r > 0.05 ? 'peat' : 'weed'), skip: (s, t) => slit(lerp(-1.5, 1.62, s), lerp(h * 0.985, LOW, t)), dk: (_s, t) => (t > 0.86 ? -1 : 0) });
    // ROOTS over the slabs, from his crest down, forking
    for (let k = 0; k < 7; k++) { let a = lerp(-0.9, 1.5, (k + 0.5 * h3(k, i, sd + 2)) / 6.5), v = h * (0.95 - 0.42 * h3(k, i, sd + 3)); const P: V[] = [], n0 = 7 + Math.floor(6 * h3(k, i, sd + 4)); for (let e = 0; e < n0; e++) { const q = frame(outer, cl(a, -1.5, 1.6), Math.min(v, h * 0.97), 1); P.push(at(q.p, q.n, 5 + 5 * h3(e, k, sd + 5))); v -= 24 + 14 * h3(e, k, sd + 6); a += (h3(e, k, sd + 7) - 0.5) * 0.3; if (slit(a, v)) a += 0.24; } H.shaft(P, [3.4, 7.6, 6.4, 2.4], k % 3 === 0 ? 'weed' : 'bark', { seed: k + i * 9, sides: 5 }); }
    // THE SLITS: a heavy lid of slabs over each, a lower one, between them a sliver of the eye
    SL.forEach(([a, v, r], k) => {
      const q = frame(outer, a, v, 1), y = mul(q.down, -1), x = norm(cross(y, q.n)), c = at(q.p, q.n, 9), openK = (k < (A.wide ?? 0) ? 0.62 : 0.44 + 0.2 * h3(k, i, sd + 31)) * (A.lids ?? 1), look = norm(sub(A.to ?? [60, 0, 160], c)), side = norm(cross([0, 1, 0], look));
      const id = H.quad(at(c, x, -r * 1.55, y, -r * 0.6), at(c, x, r * 1.55, y, -r * 0.6), at(c, x, r * 1.55, y, r * 0.55), at(c, x, -r * 1.55, y, r * 0.55), 'eye', 0, q.n, undefined, H.eyes.length); void id; void side;
      const px = cl(dot(look, x) * 0.7, -0.5, 0.5) * r, py = r * (-0.12 - 0.14 * (1 - openK)); H.eyes.push({ p: at(c, x, px, y, py), side: x, up: y, look: q.n, r: r * 1.5, ir: r * 0.66, slit: r * 0.12 });
      const lid = (d: number, l0: number, dk: number): void => { for (let e = 0; e < 3; e++) { const b = r * (2.05 - e * 0.18), arch = (z: number): number => (1 - z * z), low = d > 0 ? r * (openK * 0.8) : -r * (openK * 0.62 + 0.3), up2 = low + d * r * (l0 - e * 0.3); const P: V[] = []; for (const z of [-1, -0.5, 0.05, 0.55, 1]) P.push(at(c, x, z * b, y, low * arch(z) + (d > 0 ? -r * 0.12 : r * 0.02) + (h3(e, Math.round(z * 9), k + sd) - 0.5) * r * 0.16 + e * d * r * 0.3, q.n, 5.5 - e * 1.7)); for (const z of [0.75, 0.0, -0.7]) P.push(at(c, x, z * b, y, up2 + (h3(e, Math.round(z * 7) + 40, k + sd) - 0.5) * r * 0.3, q.n, 2)); H.slab(P, norm(at(q.n, y, d * 0.62)), e === 1 ? 'bark' : 'peat', { high: 2.4, thick: 4, dk: dk - (e === 2 ? 1 : 0) }); } }; lid(1, 1.7, 0); lid(-1, 1.15, -1);
      // (a brow of slabs hanging over it, laid on by hand)
      for (let e = 0; e < 7; e++) { const z = (e % 4) - 1.5 + (e > 3 ? 0.5 : 0), hh = r * (e > 3 ? 3.3 : 2.35), w2 = r * (0.6 + 0.3 * h3(e, k, sd + 40)), l2 = r * (1.0 + 0.6 * h3(e, k, sd + 41)), m0 = at(q.p, x, z * r * 0.95, y, hh, q.n, 7); H.slab([at(m0, x, -w2 * 0.7, y, l2 * 0.6), at(m0, x, w2 * 0.8, y, l2 * 0.7), at(m0, x, w2, y, -l2 * 0.5, q.n, 7), at(m0, x, w2 * 0.2, y, -l2 * 0.95, q.n, 10), at(m0, x, -w2 * 0.9, y, -l2 * 0.6, q.n, 8)], norm(at(q.n, y, 0.35, x, (h3(e, k, 7) - 0.5) * 0.5)), h3(e, k, sd + 42) > 0.5 ? 'bark' : 'peat', { high: 4, thick: 4, dk: h3(e, k, sd + 43) > 0.6 ? 1 : 0 }); }
    });
    // THE INSIDE: raw flesh in folds like wet slate, lapping down toward his throat, darker the deeper
    const pin = (v: number): number => Math.max(0.03, prof(Math.min(h, v + 16), h * 0.95)), inner = (a: number, v: number): V => { const pr = pin(v) * (1 + 0.05 * (vn(a * 3, v * 0.02, 40 + i) - 0.5)); return half(i, Math.cos(a) * T * 0.7 * pr - bend(v) + 5, v, Math.sin(a) * W * 0.8 * pr); };
    H.under(Array.from({ length: 13 }, (_, r) => Array.from({ length: 11 }, (_, c) => inner(lerp(-1.57, 1.57, c / 10), lerp(LOW, h * 0.93, r / 12)))), 'flesh', -2, (p) => sub(half(i, 0, 60, 0), p));
    clad(H, { f: (s, t) => frame(inner, lerp(-1.5, 1.5, s), lerp(h * 0.92, LOW, t), -1), wide: (t) => Math.PI * 0.72 * T * pin(lerp(h * 0.92, LOW, t)), long: long * 0.95 }, { size: 54, stretch: 0.62, lift: 13, high: 4, seed: sd + 50 + i, m: () => 'flesh', dk: (_s, t) => (t > 0.62 ? -1 : t < 0.3 ? 1 : 0) });
    // HIS LIPS: torn slabs along the split, the hide folded over the edge
    for (const e of [1, -1]) for (let k = 0; k < 21; k++) { const v = lerp(LOW, h * 0.94, (k + 0.5) / 21), pr = prof(v, h), r = (z: number): number => h3(k, z, sd + i * 3 + e), c = half(i, 4 - bend(v), v, e * W * pr * 0.9), v1 = norm(sub(half(i, -bend(v + 6), v + 6, e * W * prof(v + 6, h) * 0.9), half(i, -bend(v - 6), v - 6, e * W * prof(v - 6, h) * 0.9))), inw = norm(sub(half(i, 0, 0, 0), half(i, 1, 0, 0))), ou = norm(cross(v1, inw)), O = dot(ou, sub(c, half(i, 0, v, 0))) > 0 ? ou : mul(ou, -1), w = (13 + 9 * r(1)) * Math.min(1, 0.4 + pr), l = 13 + 9 * r(2); H.slab([at(c, O, -w, v1, l * 0.7), at(c, O, w * 0.9, v1, l, inw, -9), at(c, O, w * 1.1, v1, -l * 0.6, inw, -8), at(c, O, w * 0.2, v1, -l * 1.25, inw, 4), at(c, O, -w, v1, -l * 0.8, inw, 2)], norm(at(inw, O, 0.5, v1, -0.2)), r(4) > 0.45 ? 'flesh' : 'bark', { high: 4, thick: 4, dk: r(5) > 0.7 ? 1 : 0 }); }
    // HIS TEETH: few, long, flat blades of old bone and splintered timber, no two alike
    const shut = 0.62 + 0.38 * sm(0, 26, A.open[i]);
    for (const e of [1, -1]) for (let k = 0, v = h * 0.07; v < h * lerp(0.88, 0.76, hill); k++) {
      const r = (z: number): number => h3(k, z, sd + 60 + i * 5 + e), pr = prof(v, h), timber = r(1) > 0.76, l = (62 + 58 * r(2)) * (k % 2 ? 0.66 : 1.1) * lerp(shut, 0.78, hill) * (0.55 + 0.5 * Math.min(1, pr * 1.2)), w = (timber ? 6 : 9.5) + l * 0.06, c = half(i, 12 - bend(v), v, e * W * (pr * lerp(0.93, 1.06, hill)) + e * lerp(2, 15, hill)), up = norm(sub(half(i, 0, v + 9, 0), half(i, 0, v, 0))), inw = norm(sub(half(i, 0, 0, 0), half(i, 1, 0, 0))), ow = norm(sub(half(i, 0, 0, e), half(i, 0, 0, 0))), d = norm(at(inw, up, (r(3) - 0.35) * 0.8, ow, lerp(0.35 + 0.5 * r(4), 0.12, hill))), x = norm(cross(d, ow)), fl = norm(cross(x, d)), F = dot(fl, ow) > 0 ? fl : mul(fl, -1), chip = r(5), m: Stuff = timber ? 'wood' : 'bone', id = ++H.n, hook = (r(6) - 0.4) * 10;
      const L0 = at(c, x, -w), R0 = at(c, x, w), M0 = at(c, F, w * 0.5), L1 = at(c, d, l * 0.5, x, -w * 0.82 + hook * 0.4), R1 = at(c, d, l * 0.46, x, w * 0.7 + hook * 0.4), M1 = at(c, d, l * 0.5, F, w * 0.42, x, hook * 0.4 - w * 0.12), tip = at(c, d, l * (chip > 0.7 ? 0.8 : 1), x, hook), tp2 = at(c, d, l * (chip > 0.7 ? 0.88 : 0.97), x, hook + (chip > 0.7 ? w * 0.6 : 0.8));
      const flat = (a: V, b: V, q: V, g: V, dk: number, n: V): void => { H.quad(a, b, q, g, m, dk, n, id); };
      flat(L0, L1, M1, M0, 0, norm(at(F, x, -0.7))); flat(M0, M1, R1, R0, -1, norm(at(F, x, 0.7))); flat(L1, tip, tip, M1, 1, norm(at(F, x, -0.7))); flat(M1, tip, tp2, R1, 0, norm(at(F, x, 0.7))); const M2 = at(c, F, -w * 0.5), M3 = at(c, d, l * 0.5, F, -w * 0.42, x, hook * 0.4 - w * 0.12); flat(L0, L1, M3, M2, 0, norm(at(mul(F, -1), x, -0.7))); flat(M2, M3, R1, R0, -1, norm(at(mul(F, -1), x, 0.7))); flat(L1, tip, tip, M3, 1, norm(at(mul(F, -1), x, -0.7))); flat(M3, tip, tp2, R1, 0, norm(at(mul(F, -1), x, 0.7)));
      // (its root dark, in torn gum)
      for (const g of [1, -1]) H.slab([at(c, d, -7, x, -w * 1.25, F, g * w * 0.62), at(c, d, l * 0.13, x, -w * 1.1, F, g * w * 0.6), at(c, d, l * 0.24, x, -w * 0.2, F, g * w * 0.58), at(c, d, l * 0.12, x, w * 0.5, F, g * w * 0.6), at(c, d, l * 0.2, x, w * 1.15, F, g * w * 0.6), at(c, d, -7, x, w * 1.25, F, g * w * 0.62)], mul(F, g), 'flesh', { high: 2, thick: 2, dk: -1 });
      v += lerp(30 + 22 * r(7), 25 + 12 * r(7), hill);
    }
  }
  // SLIME: few long dull ropes and sheets off his lips
  if (hill < 0.5) for (let k = 0; k < 7; k++) { const i = k & 1, v = (0.42 + 0.46 * h3(k, 3, sd)) * tall[i], c = half(i, -6, v, (k % 3 ? 0.86 : -0.86) * W * prof(v, tall[i])); H.hang(c, 46 + 60 * h3(k, 4, sd), k % 3 === 0 ? 13 : 4.5, 300 + k, 'slime', 0, [0.1, 0, 1]); }
  // WHAT HE SWALLOWED, grown into him: it lies along the way his hide hangs, half under the slabs, hung with weed
  const lay = (i: number, a: number, v: number): { p: V; n: V; d: V; x: V } => { const h = tall[i], f = (b: number, w: number): V => { const pr = prof(w, h); return half(i, Math.cos(b) * T * pr - 26 * (Math.max(0, w) / h) ** 2, w, Math.sin(b) * W * pr); }, p = f(a, v), dv = norm(sub(f(a, v - 5), f(a, v + 5))), da = norm(sub(f(a + 0.05, v), f(a - 0.05, v))); let n = norm(cross(dv, da)); if (dot(n, sub(p, half(i, 0, v, 0))) < 0) n = mul(n, -1); return { p, n, d: dv, x: norm(cross(dv, n)) }; };
  const wood = (i: number, a: number, v: number, l: number, r: number, turn: number, k: number): void => { const q = lay(i, a, v), d = norm(at(q.d, q.x, turn)), P = Array.from({ length: 6 }, (_, e) => at(q.p, d, (e / 5 - 0.5) * l, q.n, 15 + 5 * Math.sin((e / 5) * 3.1) - (e === 0 ? 20 : 0))); H.shaft(P, [r, r * 0.9], 'wood', { seed: 90 + k, sides: 4 }); for (let e = 1; e < 5; e += 2) H.hang(at(P[e], q.n, r), 26 + 26 * h3(e, k, 7), 7, k * 9 + e, 'weed', 0, norm([q.n[0], 0.1, 0.7])); };
  wood(0, 0.95, 0.76 * tall[0], 150, 5.4, 0.5, 1); wood(0, 0.6, 0.27 * tall[0], 130, 7, -0.7, 2); wood(1, 0.72, 0.3 * tall[1], 170, 6.4, -0.55, 3); wood(1, 0.95, 0.86 * tall[1], 110, 4.6, 0.6, 4);
  { // (a shield's rim and what is left of its boards; half a wheel)
    const q = lay(1, 0.8, 0.56 * tall[1]), R = 34, y = mul(q.d, -1); for (let e = 0; e < 9; e++) { const a0 = 0.5 + e * 0.5, a1 = a0 + 0.46, f = (a: number, r: number): V => at(q.p, q.x, Math.cos(a) * r, y, Math.sin(a) * r, q.n, 18 - 4 * Math.sin(a)); if (e !== 5) H.slab([f(a0, R - 6), f(a0, R + 1), f(a1, R + 1), f(a1, R - 6)], q.n, 'iron', { high: 1.4, thick: 3, dk: 1 }); } for (let e = -1; e <= 1; e++) H.slab([at(q.p, q.x, e * 15 - 6.4, y, -20 + 5 * e, q.n, 15), at(q.p, q.x, e * 15 + 6.4, y, -22, q.n, 15), at(q.p, q.x, e * 15 + 6.4, y, 20 - 9 * Math.abs(e), q.n, 16), at(q.p, q.x, e * 15 - 6.4, y, 23 - 9 * Math.abs(e), q.n, 16)], norm(at(q.n, q.x, e * 0.2)), 'wood', { high: 1, thick: 2, dk: 0 });
    const w = lay(0, 1.2, 0.36 * tall[0]), y2 = mul(w.d, -1), R2 = 36, g = (a: number, r: number, z = 12): V => at(w.p, w.x, Math.cos(a) * r, y2, Math.sin(a) * r, w.n, z + 7); for (let e = 0; e < 8; e++) H.slab([g(0.2 + e * 0.42, R2 - 7), g(0.2 + e * 0.42, R2), g(0.6 + e * 0.42, R2), g(0.6 + e * 0.42, R2 - 7)], w.n, 'wood', { high: 1.2, thick: 5, dk: e % 3 === 0 ? 1 : 0 }); for (let e = 0; e < 4; e++) H.shaft([g(0.55 + e * 0.78, 5, 11), g(0.55 + e * 0.78, R2 - 5, 12)], [2.6, 2.2], 'wood', { seed: e, sides: 4 });
  }
  // THE NECK, where he is out of the water: the same slabs, longer, in rings that lap
  if (A.neck) worm(H, A.neck, A.neckR ?? [120, 104, 110], sd + 21, { size: 42, weed: 0.12, m: A.neckM });
  return { half, root: A.p };
}

/** The frame of a tube: places, ways, and a side that does not turn over itself. */
function tubeFrame(pts: V[], n: number, under: V): { P: V[]; w: V[]; u: V[]; x: V[]; len: number } {
  const P = spline(pts, n), w = P.map((_, i) => norm(sub(P[Math.min(n, i + 1)], P[Math.max(0, i - 1)]))); let len = 0; for (let i = 1; i <= n; i++) len += Math.hypot(...sub(P[i], P[i - 1]));
  let d = norm(under); const u = w.map((q) => (d = norm(at(at(under, d, 1.2), q, -dot(at(under, d, 1.2), q))))), x = w.map((q, i) => cross(q, u[i])); return { P, w, u, x, len };
}
const pick = (r: number[], u: number): number => { const f = u * (r.length - 1), k = Math.min(r.length - 2, Math.floor(f)); return lerp(r[k], r[k + 1], f - k); };
/** A body without an end: slabs in rows round it, lapping along it. */
export function worm(H: Heap, pts: V[], r: number[], seed: number, o: { size?: number; weed?: number; m?: Stuff } = {}): void {
  const N = 40, F = tubeFrame(pts, N, [0, -1, -0.4]), f = (s: number, t: number): { p: V; n: V; down: V } => { const k = Math.min(N - 1, Math.floor(t * N)), q = t * N - k, a = s * 6.283, R = pick(r, t) * (0.96 + 0.1 * vn(s * 7, t * 14, seed)), c = at(F.P[k], sub(F.P[k + 1], F.P[k]), q), n = norm(at(mul(F.u[k], Math.cos(a)), F.x[k], Math.sin(a))); return { p: at(c, n, R), n, down: F.w[k] }; };
  H.under(Array.from({ length: N }, (_, i) => Array.from({ length: 13 }, (_, j) => { const q = f(j / 12, i / N); return at(q.p, q.n, -7); })), 'peat', -1, (p) => { let b = 0, bd = 1e9; F.P.forEach((c, i) => { const d = Math.hypot(...sub(p, c)); if (d < bd) { bd = d; b = i; } }); return sub(p, F.P[b]); });
  clad(H, { f, wide: (t) => 6.283 * pick(r, t), long: F.len }, { size: (o.size ?? 36) * 1.6, seed, lift: 12, high: 4.4, weed: o.weed ?? 0.1, m: (q) => (o.m ? o.m : q > 0.6 ? 'bark' : q > 0.1 ? 'peat' : 'weed') });
}
/** HIS ARM: in sections, each a ring of bark plates that laps over the next; below, pale plates with small flat suckers; weed hangs from it. */
export function arm(H: Heap, pts: V[], r: number[], seed: number, under: V, o: { torn?: boolean; flesh?: boolean; weed?: number } = {}): void {
  const N = 90, F = tubeFrame(pts, N, under), pos = (u: number): { c: V; w: V; d: V; x: V; r: number } => { const k = Math.min(N - 1, Math.floor(cl(u, 0, 0.9999) * N)), q = u * N - k; return { c: at(F.P[k], sub(F.P[k + 1], F.P[k]), q), w: F.w[k], d: F.u[k], x: F.x[k], r: Math.max(1.2, pick(r, cl(u))) }; };
  H.under(Array.from({ length: 46 }, (_, i) => Array.from({ length: 11 }, (_, j) => { const q = pos(i / 45), a = (j / 10) * 6.283; return at(q.c, q.d, Math.cos(a) * q.r * 0.86, q.x, Math.sin(a) * q.r * 0.86); })), o.flesh ? 'flesh' : 'peat', -1, (p) => { let b = 0, bd = 1e9; F.P.forEach((c, i) => { const d = Math.hypot(...sub(p, c)); if (d < bd) { bd = d; b = i; } }); return sub(p, F.P[b]); });
  let s = 0, k = 0;
  while (s < F.len - 3) {
    const u = s / F.len, q = pos(u), sec = Math.max(7, q.r * (1.0 + 0.35 * h3(k, 1, seed))), q1 = pos(Math.min(0.999, (s + sec * 1.42) / F.len)), n = o.flesh ? 5 : 4, flare = 1.13 + 0.12 * h3(k, 2, seed);
    // (the plates: from one side over the back to the other)
    const a0 = o.flesh ? 0 : 0.86, a1 = o.flesh ? 6.283 : 6.283 - 0.86;
    for (let j = 0; j < n; j++) { const jt = (h3(k, j, seed + 3) - 0.5) * 0.24, b0 = lerp(a0, a1, (j + (k & 1 ? 0.18 : -0.12) + jt * 0.4) / n) - 0.06, b1 = lerp(a0, a1, (j + 1 + (k & 1 ? 0.18 : -0.12) + jt) / n) + 0.09, P = (z: typeof q, a: number, R: number, dw = 0): V => at(z.c, z.d, Math.cos(a) * z.r * R, z.x, Math.sin(a) * z.r * R, z.w, dw), am = (b0 + b1) / 2, tear = (z: number): number => (h3(k * 7 + j, z, seed + 5) - 0.3) * sec * 0.55, nn = norm(at(mul(q.d, Math.cos(am)), q.x, Math.sin(am), q.w, -(flare - 1) * 1.2));
      H.slab([P(q, b0, 0.94), P(q, am, 1.0), P(q, b1, 0.94), P(q1, b1, flare, tear(1)), P(q1, lerp(b0, b1, 0.62), flare * 1.03, tear(2) - sec * 0.16), P(q1, am - 0.1, flare * 1.05, tear(3) + sec * 0.1), P(q1, b0, flare, tear(4))], nn, o.flesh ? 'flesh' : h3(k, j, seed + 6) > 0.4 ? 'bark' : 'peat', { high: q.r * 0.1, thick: Math.max(1, q.r * 0.09), dk: (h3(k, j, seed + 7) > 0.78 ? 1 : h3(k, j, seed + 7) < 0.2 ? -1 : 0) + (o.flesh ? 1 : 0), mid: j + k }); }
    if (!o.flesh) {
      for (const e of [-1, 1]) { const P = (z: typeof q, a: number, R: number): V => at(z.c, z.d, Math.cos(a) * z.r * R, z.x, Math.sin(a) * z.r * R), c = 0.9 * e; H.slab([P(q, 0, 0.93), P(q, c * 0.5, 0.95), P(q, c, 0.92), P(q1, c, 1.02), P(q1, c * 0.45, 1.05), P(q1, 0, 1.0)], norm(at(q.d, q.x, e * 0.45)), 'pale', { high: 0.6, thick: q.r * 0.06, dk: h3(k, e + 3, seed + 8) > 0.6 ? 0 : -1 });
        // (a sucker: a small flat ring, its middle dark)
        if (q.r > 5) { const m = pos((s + sec * 0.75) / F.len), a = 0.44 * e, nn = norm(at(mul(m.d, Math.cos(a)), m.x, Math.sin(a))), cc = at(m.c, nn, m.r * 1.1), x = norm(cross(nn, m.w)), R = m.r * (0.2 + 0.05 * h3(k, e + 5, seed)), hexa = (g: number, z: number): V[] => Array.from({ length: 6 }, (_, i) => at(cc, x, Math.cos(i * 1.047) * R * g, m.w, Math.sin(i * 1.047) * R * g, nn, z)); H.slab(hexa(1, 1), nn, 'pale', { high: 0, thick: 1.4, dk: 1 }); H.slab(hexa(0.55, 1.6), nn, 'flesh', { high: -0.5, thick: 0, dk: -1 }); } }
      if (h3(k, 9, seed) < (o.weed ?? 0.36) && q.r > 7) { const e = h3(k, 10, seed) > 0.5 ? 1 : -1, a = 1.35 * e, p = at(q1.c, q1.d, Math.cos(a) * q1.r * 1.12, q1.x, Math.sin(a) * q1.r * 1.12); H.hang(p, 20 + 36 * h3(k, 11, seed), 5 + 5 * h3(k, 12, seed), k + seed * 31, 'weed'); }
    }
    s += sec; k++;
  }
  if (o.torn) { const q = pos(0); for (let j = 0; j < 9; j++) { const a = j * 0.7, R = q.r * (0.25 + 0.62 * h3(j, 1, seed + 9)); H.slab([at(q.c, q.d, Math.cos(a) * R, q.x, Math.sin(a) * R, q.w, 6), at(q.c, q.d, Math.cos(a + 0.8) * R, q.x, Math.sin(a + 0.8) * R, q.w, 5), at(q.c, q.d, Math.cos(a + 0.5) * R * 0.5, q.x, Math.sin(a + 0.5) * R * 0.5, q.w, -10 - 20 * h3(j, 2, seed))], mul(q.w, -1), j % 4 ? 'flesh' : 'bone', { high: 3, thick: 4, dk: j % 3 ? 1 : 0 }); } }
}
/** THE EYE on the end of his tongue: lids of the same hide, heavy; the ball dark but for its iris. */
export function eye(H: Heap, p: V, look: V, o: { lids?: number; slit?: number; k?: number; seed?: number; roll?: number } = {}): void {
  const K = o.k ?? 1, sd = o.seed ?? 5, w = norm(look), s0 = norm(cross([0, 1, 0], w)), u0 = cross(w, s0), r = o.roll ?? 0, x = norm(at(mul(s0, Math.cos(r)), u0, Math.sin(r))), y = cross(w, x), RX = 66 * K, RY = 42 * K, RZ = 44 * K, op = o.lids ?? 1;
  const E = H.eyes.length; H.eyes.push({ p, side: x, up: y, look: w, r: 52 * K, ir: 25 * K, slit: (o.slit ?? 5) * K });
  const S = (a: number, b: number, g: number): V => at(p, x, Math.sin(a) * Math.cos(b) * (RX - 8 * K) * g, y, Math.sin(b) * (RY - 7 * K) * g, w, Math.cos(a) * Math.cos(b) * (RZ - 5 * K) * g), id = ++H.n;
  for (let i = 0; i < 14; i++) for (let j = 0; j < 10; j++) { const a = (t: number): number => lerp(-1.4, 1.4, t / 14), b = (t: number): number => lerp(-1.3, 1.3, t / 10); H.quad(S(a(i), b(j), 1), S(a(i + 1), b(j), 1), S(a(i + 1), b(j + 1), 1), S(a(i), b(j + 1), 1), 'eye', 0, w, id, E); }
  // (the lids: rows of slabs from behind him to the edge of the almond; the last stand over the ball)
  for (const e of [1, -1]) {
    const edge = (a: number): number => e * (e > 0 ? 0.5 : 0.42) * op * Math.max(0, 1 - (a / 1.18) ** 2) + (e > 0 ? 0.02 : -0.05), rows = 5;
    H.under(Array.from({ length: 7 }, (_, i) => Array.from({ length: 13 }, (_, j) => { const a = lerp(-1.9, 1.9, j / 12), b = lerp(e * 1.57, edge(a * 0.72), i / 6); return at(p, x, Math.sin(a) * Math.cos(b) * RX * 1.02, y, Math.sin(b) * RY * 1.04, w, Math.cos(a) * Math.cos(b) * RZ * 1.0); })), 'peat', -1, (q) => sub(q, p));
    for (let i = 0; i < rows; i++) { const n = 7 - Math.floor(i / 2); for (let j = 0; j < n; j++) { const q = (z: number): number => h3(i * 13 + j, z, sd + e), a = lerp(-1.62, 1.62, (j + 0.5 + (i & 1 ? 0.3 : -0.1)) / n), da = (1.62 / n) * (1.05 + 0.4 * q(1)), t = i / (rows - 1), P = (aa: number, tt: number, g: number): V => { const b = lerp(e * 1.4, edge(cl(aa, -1.3, 1.3)), tt); return at(p, x, Math.sin(aa) * Math.cos(b) * RX * g, y, Math.sin(b) * RY * g, w, Math.cos(aa) * Math.cos(b) * RZ * g); }, g = 1.07 + 0.09 * t, t1 = Math.min(1, t + 0.32), n0 = norm(sub(P(a, t, 1), p)); H.slab([P(a - da * 0.8, t - 0.12, 1.02), P(a + da * 0.7, t - 0.14, 1.02), P(a + da, t1 - 0.1 * q(2), g), P(a + da * 0.35, t1 + (i === rows - 1 ? 0 : 0.1 * q(3)), g + 0.03), P(a - da * 0.4, t1 - 0.06 * q(4), g + 0.02), P(a - da, t1 - 0.12 * q(5), g)], norm(at(n0, y, -e * 0.25)), q(6) > 0.45 ? 'bark' : 'peat', { high: 3 * K, thick: 4 * K, dk: (i === rows - 1 && e > 0 ? 1 : 0) + (q(7) > 0.75 ? 1 : q(7) < 0.2 ? -1 : 0), mid: j }); } }
  }
  // (ragged corners, weed under it)
  for (const e of [-1, 1]) H.slab([at(p, x, e * RX * 0.8, y, 9 * K), at(p, x, e * RX * 1.34, y, -3 * K), at(p, x, e * RX * 0.85, y, -10 * K)], w, 'bark', { high: 4, thick: 6 });
  for (let i = 0; i < 6; i++) { const a = lerp(-1, 1, i / 5); H.hang(at(p, x, a * RX * 0.8, y, -RY * Math.sqrt(1 - a * a * 0.7) * 0.94, w, RZ * 0.3), (16 + 30 * h3(i, 5, sd)) * K, 6 * K, i + sd * 3, i % 3 ? 'weed' : 'slime'); }
}

// --- painted once ----------------------------------------------------------------------------------------------------------------------------------------
export interface HeapView { w: number; h: number; k: number; mid: V; /** what shines gold on his edges */ lamps: { p: V; r: number; k: number }[] }
export interface Painted { t: Float32Array; c: Float32Array; id: Int32Array }
const UP: V = [0, C30, -0.5], CAM: V = [0, 0.5, C30];
export class Shade {
  private S = 1; private x0 = 0; private y0 = 0; private n = 0; private d = new Float32Array(0); private e1 = norm(cross([0, 1, 0], LIGHT)); private e2 = cross(LIGHT, norm(cross([0, 1, 0], LIGHT)));
  /** What the light sees of him: the nearest of him along each of its ways. */
  constructor(H: Heap) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9; const P = H.tris.map((t) => [t.a, t.b, t.c].map((p): V => [dot(p, this.e1), dot(p, this.e2), dot(p, LIGHT)])); for (const q of P) for (const p of q) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    if (!P.length) return; this.x0 = a; this.y0 = b; this.S = Math.max(0.8, Math.max(c - a, d - b) / 1500); this.n = Math.ceil(Math.max(c - a, d - b) / this.S) + 2; this.d = new Float32Array(this.n * this.n).fill(-1e9);
    for (const q of P) raster(q.map((p) => [(p[0] - a) / this.S, (p[1] - b) / this.S, p[2]]) as [V, V, V], this.n, this.n, (o, z) => { if (z > this.d[o]) this.d[o] = z; });
  }
  dark(p: V, off = 5): boolean { if (!this.n) return false; const x = Math.floor((dot(p, this.e1) - this.x0) / this.S), y = Math.floor((dot(p, this.e2) - this.y0) / this.S); if (x < 0 || y < 0 || x >= this.n || y >= this.n) return false; return this.d[y * this.n + x] > dot(p, LIGHT) + off; }
}
function raster(q: [V, V, V], w: number, h: number, f: (o: number, z: number, a: number, b: number, c: number) => void): void {
  const [A, B, C] = q, D = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]); if (Math.abs(D) < 1e-6) return;
  const y0 = Math.max(0, Math.ceil(Math.min(A[1], B[1], C[1]) - 0.5)), y1 = Math.min(h - 1, Math.floor(Math.max(A[1], B[1], C[1]) - 0.5)), x0 = Math.max(0, Math.ceil(Math.min(A[0], B[0], C[0]) - 0.5)), x1 = Math.min(w - 1, Math.floor(Math.max(A[0], B[0], C[0]) - 0.5));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const X = x + 0.5, Y = y + 0.5, b = ((X - A[0]) * (C[1] - A[1]) - (Y - A[1]) * (C[0] - A[0])) / D, c = ((B[0] - A[0]) * (Y - A[1]) - (B[1] - A[1]) * (X - A[0])) / D, a = 1 - b - c; if (a < -1e-4 || b < -1e-4 || c < -1e-4) continue; f(y * w + x, a * A[2] + b * B[2] + c * C[2], a, b, c); }
}
/** Him on a picture. `mirror`: as the water at this height sees him. */
export function paintHeap(H: Heap, V0: HeapView, S: Shade, mirror?: number): Painted {
  const { w, h, k } = V0, N = w * h, t = new Float32Array(N).fill(1e9), who = new Int32Array(N).fill(-1), A = new Float32Array(N), Bc = new Float32Array(N), id = new Int32Array(N), c = new Float32Array(N * 3), cx = dot(V0.mid, UP);
  const see = (p: V): V => { const q: V = mirror === undefined ? p : [p[0], 2 * mirror - p[1], p[2]]; return [w / 2 + (q[0] - V0.mid[0]) * k, h / 2 - (dot(q, UP) - cx) * k, -dot(q, CAM)]; };
  H.tris.forEach((T, i) => raster([see(T.a), see(T.b), see(T.c)], w, h, (o, z, _a, b, g) => { if (z < t[o]) { t[o] = z; who[o] = i; A[o] = b; Bc[o] = g; id[o] = T.id; } }));
  const tone = new Int8Array(N).fill(-9);
  for (let o = 0; o < N; o++) {
    if (who[o] < 0) continue; const T = H.tris[who[o]], b = A[o], g = Bc[o], a = 1 - b - g, p: V = [0, 1, 2].map((m) => T.a[m] * a + T.b[m] * b + T.c[m] * g) as V;
    if (T.m === 'eye') { const E = H.eyes[T.e!], d = sub(p, E.p), X = dot(d, E.side), Y = dot(d, E.up), r = Math.hypot(X, Y), sh = S.dark(p, 7), sl = E.slit * Math.sqrt(Math.max(0, 1 - (Y / E.ir) ** 2)); let q: RGB; if (r < E.ir) { const u = r / E.ir, fib = h3(Math.floor(Math.atan2(Y, X) * 5.4 + 40), 1, 9); let n = u > 0.86 ? 1 : u > 0.62 ? 3 : u > 0.34 ? 4 : 5; if (fib > 0.66 && u < 0.86) n++; if (Y > E.ir * 0.45) n--; if (sh) n -= 1; q = Math.abs(X) < sl ? hex('#07050c') : GOLD[cl(n, 0, 6)]; } else { const n = 2 + (Y < 0 ? 1 : 0) - (Math.abs(X) > E.r * 0.72 ? 1 : 0) - (sh ? 1 : 0) + (h3(Math.floor(X / 5), Math.floor(Y / 4), 5) > 0.8 ? -1 : 0); q = RAMP.pale[cl(n, 0, 6)]; } c[o * 3] = q[0]; c[o * 3 + 1] = q[1]; c[o * 3 + 2] = q[2]; tone[o] = 20; continue; }
    const lit = dot(T.n, LIGHT), sh = lit > 0.05 && S.dark(p); let n = lit > 0.9 ? 5 : lit > 0.7 ? 4 : lit > 0.44 ? 3 : lit > 0.12 ? 2 : 1; if (sh) n = Math.min(n - 2, 2); n = Math.max(sh ? 0 : 1, n) + T.dk;
    // (its grain: a few broken lines along it, a tone darker)
    const u = T.u[0] * a + T.u[2] * b + T.u[4] * g, v = T.u[1] * a + T.u[3] * b + T.u[5] * g; if (T.m !== 'bone' && (u || v)) { const l = Math.floor(u / 3.1 + 40); if (h3(l, T.id, 71) > 0.86 && h3(l, Math.floor(v / 22 + 30), T.id) > 0.4) n -= 1; }
    // (three tones and no more on what is large: his hide, his flesh, the silt)
    if (T.m === 'peat' || T.m === 'bark' || T.m === 'weed' || T.m === 'flesh') n = n <= 1 ? 1 : n <= 3 ? 2 + (T.id & 1) : n <= 4 ? 3 : 4; else if (T.m === 'silt') n = n <= 2 ? 2 : n <= 4 ? 4 : 5;
    tone[o] = cl(n, T.m === 'bone' ? (T.dk < 0 ? 1 : 2) : 0, 6);
  }
  // THE EDGES: where a piece stands before what is behind it, its lit side a line of light, and the one behind goes dark along it
  const t2 = new Int8Array(tone), bare = (u: number): boolean => who[u] < 0 || H.tris[who[u]].m === 'silt' || H.tris[who[u]].m === 'pool';
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const o = y * w + x; if (tone[o] < 0 || tone[o] === 20) continue; let near = false, far = false;
    for (const u of [o - 1, o + 1, o - w, o + w]) if (id[u] !== id[o] && who[u] >= 0 && t[u] < t[o] - 1.6) near = true;
    for (const u of [o - 1, o - w]) if (id[u] !== id[o] && t[u] > t[o] + 2.2) far = true;
    if (near) t2[o] = Math.max(0, tone[o] - 2); else if (far && tone[o] >= 3) t2[o] = Math.min(6, tone[o] + 1);
  }
  // (a dot alone in its tone goes to what is round it)
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const o = y * w + x; if (t2[o] < 0 || t2[o] === 20) continue; const q = [t2[o - 1], t2[o + 1], t2[o - w], t2[o + w]]; if (!q.includes(t2[o]) && q.every((n) => n >= 0 && n < 9) && (q[0] === q[1] || q[2] === q[3])) t2[o] = q[0] === q[1] ? q[0] : q[2]; }
  for (let o = 0; o < N; o++) {
    if (who[o] < 0 || t2[o] === 20) continue; const T = H.tris[who[o]]; let q: RGB = RAMP[T.m as keyof typeof RAMP][t2[o]];
    // the gold from below: on lower edges only, and only near
    const y = Math.floor(o / w), dn = o + w, edge = y < h - 1 && (id[dn] !== id[o]) && (t[dn] > t[o] + 1.5); if (edge && V0.lamps.length) { const a = 1 - A[o] - Bc[o], p: V = [0, 1, 2].map((m) => T.a[m] * a + T.b[m] * A[o] + T.c[m] * Bc[o]) as V; let g = 0; for (const l of V0.lamps) g = Math.max(g, l.k / (1 + (Math.hypot(...sub(l.p, p)) / l.r) ** 3)); if (g > 0.3) q = mix(q, GOLD[g > 0.7 ? 4 : 3], cl(g * 0.8, 0, 0.7)); }
    // (and round all of him the enemy's own edge, thin and dull)
    const xx = o % w; if (mirror === undefined && T.m !== 'silt' && T.m !== 'pool' && xx > 0 && xx < w - 1 && y > 0 && y < h - 1 && (bare(o - 1) || bare(o + 1) || bare(o - w) || bare(o + w))) q = !['wood', 'silt', 'pool', 'stone', 'moss', 'pale'].includes(T.m) && (bare(o - 1) || bare(o - w)) && t2[o] >= 1 ? mix(q, WET, 0.72) : mix(q, RIM, 0.35);
    c[o * 3] = q[0]; c[o * 3 + 1] = q[1]; c[o * 3 + 2] = q[2];
  }
  return { t, c, id: who };
}
