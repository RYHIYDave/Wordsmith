// HOT COALS (floor 3, THE GREAT FURNACE): what the whole level is made of. A heap is REAL LUMPS, dropped one after another onto a bed until they lie: broken blocks
// of three sizes with flat faces and knocked-off corners, no two alike. Nothing is drawn on them: where one lies on the next there is a gap, and THE FIRE IS IN THE GAPS
// and on what looks down into them; what looks up is crust, black-brown, or grey where it has burnt out. How hot a place is, is the heap's own (`hot`), hottest at its
// heart; each lump is a little more or less awake than the next.
//   THE GLOW WANDERS: a lump belongs to one of four rows of colours (`GLOW`), which wake and dull one after another in godot's table of colours: a slow wave goes
//   through the heap, and nothing is laid over the picture.
import * as A from './solid/world';
import { h2, noise } from './solid/shapes';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs;
/** The stuffs a heap is made of, by the place's own numbers: the crust, the ash on it, the four rows of glow. */
export const INK = { crust: 0, ash: 1, glow: 2, cap: (_l: number): void => {} };
export const ROWS = 4;

type Lump = { x: number; y: number; z: number; r: number; p: Float64Array; n: number; heat: number; row: number; ash: number };
export type HeapWay = {
  /** Where it lies, and how high its bed is at a place (0 or less: none of it). */
  x0: number; y0: number; x1: number; y1: number; high: (x: number, y: number) => number;
  /** What it lies on. */
  z?: number;
  /** How hot a place in it is, 0 (cold) to 1 (its heart, white). */
  hot: (x: number, y: number, z: number) => number;
  seed: number;
  /** How large its lumps are (1: the great ones as long as a man's arm), how much ash lies on them. */
  size?: number; ash?: number;
  /** How thick the lumps lie over the bed, in lumps. */
  thick?: number;
  /** How many of them there are to a place (1: heaped; a tenth: strewn). */
  many?: number;
  /** Nothing of it past here (a tub's own sides): below 0 within. */
  within?: (x: number, y: number, z: number) => number;
};

/** One lump: a block with its corners knocked off: planes round its middle, each its way and how far out. */
function lump(x: number, y: number, z: number, r: number, s: number, k: number): { p: Float64Array; n: number } {
  const R = (i: number): number => h2(s, k, i);
  // (turned any way)
  const a = R(1) * 6.283, b = Math.acos(1 - 2 * R(2)), c = R(3) * 6.283;
  const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
  const X = [ca * cb * cc - sa * sc, sa * cb * cc + ca * sc, -sb * cc], Y = [-ca * cb * sc - sa * cc, -sa * cb * sc + ca * cc, sb * sc], Z = [ca * sb, sa * sb, cb];
  const w = [0.92 + 0.14 * R(4), 0.66 + 0.24 * R(5), 0.5 + 0.26 * R(6)], P: number[] = [];
  const put = (u: number, v: number, t: number, d: number): void => { const l = Math.hypot(u, v, t); P.push((X[0] * u + Y[0] * v + Z[0] * t) / l, (X[1] * u + Y[1] * v + Z[1] * t) / l, (X[2] * u + Y[2] * v + Z[2] * t) / l, d * r); };
  // (its six sides, none quite square to the next)
  for (let i = 0; i < 3; i++) for (const q of [-1, 1]) { const t = [0, 0, 0].map((_, j) => (j === i ? q : (R(10 + i * 7 + j + (q > 0 ? 3 : 0)) - 0.5) * 0.42)); put(t[0], t[1], t[2], w[i]); }
  // (what was knocked off it)
  for (let i = 0; i < 6; i++) {
    const u = R(40 + i) < 0.5 ? -1 : 1, v = R(50 + i) < 0.5 ? -1 : 1, t = R(60 + i) < 0.5 ? -1 : 1, q = [u * (0.5 + R(70 + i)), v * (0.5 + R(80 + i)), t * (0.5 + R(90 + i))], l = Math.hypot(...q);
    const far = (ab(q[0]) * w[0] + ab(q[1]) * w[1] + ab(q[2]) * w[2]) / l;
    put(q[0], q[1], q[2], far * (0.6 + 0.22 * R(100 + i)));
  }
  return { p: Float64Array.from(P), n: P.length / 4 };
}

export class Heap {
  L: Lump[] = [];
  private g: number; private gw: number; private gh: number; private cells: number[][]; private last = -1;
  top = 0;
  constructor(public w: HeapWay) {
    const size = w.size ?? 1, z0 = w.z ?? 0, thick = w.thick ?? 1;
    this.g = 0.2; this.gw = Math.ceil((w.x1 - w.x0) / this.g) + 6; this.gh = Math.ceil((w.y1 - w.y0) / this.g) + 6;
    this.cells = Array.from({ length: this.gw * this.gh }, () => []);
    const area = (w.x1 - w.x0) * (w.y1 - w.y0);
    // THREE SIZES, dropped the great ones first; the small ones fall into what is left between them
    let k = 0;
    for (const [r0, r1, many, lift] of [[0.25, 0.34, 9, 1], [0.14, 0.21, 34, 0.9], [0.075, 0.11, 60, 0.7]] as const) {
      const n = Math.ceil((area * many * thick * (w.many ?? 1)) / (size * size));
      for (let i = 0; i < n; i++) {
        k++;
        const x = w.x0 + (w.x1 - w.x0) * h2(k, w.seed, 1), y = w.y0 + (w.y1 - w.y0) * h2(k, w.seed, 2), H = w.high(x, y);
        if (H <= 0.02) continue;
        const r = (r0 + (r1 - r0) * h2(k, w.seed, 3)) * size, e = r * 0.8;
        // (at the heap's rim only lumps that fit under its own height, so that it runs out in small ones)
        if (r * 0.9 > H + 0.1 * size) continue;
        const bed = z0 + mx(0, H - 0.5 * size * thick);
        let z = bed + r * 0.25;
        const most = z0 + H + 0.1 * size * lift - r * 0.35;
        for (const j of this.round(x, y, e + 0.34 * size)) { const q = this.L[j], d = Math.hypot(q.x - x, q.y - y), s = q.r * 0.74 + e * 0.92; if (d < s) z = mx(z, q.z + Math.sqrt(s * s - d * d)); }
        if (z > most) continue;
        if (w.within && w.within(x, y, z) > -r * 0.55) continue;
        const o = lump(x, y, z, r, w.seed * 131 + 7, k), wave = (x * 0.31 + y * 0.23 + noise(x * 0.8, y * 0.8, w.seed) * 1.1 + h2(k, 5, w.seed) * 0.3) % 1;
        this.L.push({ x, y, z, r, ...o, heat: h2(k, 6, w.seed), row: Math.floor(wave * ROWS) % ROWS, ash: h2(k, 7, w.seed) });
        this.top = mx(this.top, z + r);
        this.put(this.L.length - 1);
      }
    }
  }
  private at(x: number, y: number): number { return mn(this.gh - 1, mx(0, Math.floor((y - this.w.y0) / this.g) + 3)) * this.gw + mn(this.gw - 1, mx(0, Math.floor((x - this.w.x0) / this.g) + 3)); }
  private put(n: number): void {
    const q = this.L[n], R = q.r * 1.05 + 0.27, x0 = Math.floor((q.x - R - this.w.x0) / this.g) + 3, x1 = Math.floor((q.x + R - this.w.x0) / this.g) + 3, y0 = Math.floor((q.y - R - this.w.y0) / this.g) + 3, y1 = Math.floor((q.y + R - this.w.y0) / this.g) + 3;
    for (let j = mx(0, y0); j <= mn(this.gh - 1, y1); j++) for (let i = mx(0, x0); i <= mn(this.gw - 1, x1); i++) this.cells[j * this.gw + i].push(n);
  }
  private *round(x: number, y: number, R: number): Iterable<number> {
    const seen = new Set<number>();
    for (let v = y - R; v <= y + R + 1e-6; v += this.g) for (let u = x - R; u <= x + R + 1e-6; u += this.g) { const c = this.at(u, v); for (const n of this.cells[c] ?? []) if (!seen.has(n)) { seen.add(n); yield n; } }
  }
  /** The bed under the lumps: where one looks through them all, there is the fire itself. */
  private bed(x: number, y: number): number { const H = this.w.high(x, y); return (this.w.z ?? 0) + (H > 0 ? mx(-0.05, H - 0.42 * (this.w.size ?? 1) * mn(1.4, this.w.thick ?? 1)) : -0.4); }
  box(m = 0.05): number[] { const w = this.w; return [w.x0 - m, w.y0 - m, w.z ?? 0, w.x1 + m, w.y1 + m, this.top + 0.05]; }
  /** How far a place is from it (`last`: from which lump; -1 the bed). */
  f = (x: number, y: number, z: number): number => {
    const w = this.w;
    let d = (z - this.bed(x, y)) * 0.6;
    this.last = -1;
    const c = this.cells[this.at(x, y)];
    if (c) for (const n of c) {
      const q = this.L[n], a = x - q.x, b = y - q.y, h = z - q.z, far = Math.hypot(a, b, h) - q.r * 1.05;
      if (far >= d) continue;
      let e = far;
      const P = q.p;
      for (let i = 0; i < P.length; i += 4) { const t = P[i] * a + P[i + 1] * b + P[i + 2] * h - P[i + 3]; if (t > e) { e = t; if (e >= d) break; } }
      if (e < d) { d = e; this.last = n; }
    }
    // (a place off the grid's own cell asks only what is near it: never a step past what the next cell holds)
    d = mn(d, 0.26);
    if (w.within) d = mx(d, w.within(x, y, z));
    return d;
  };
  /** Sets S for a dot of it: burning, or crust, or ash. */
  paint = (x: number, y: number, z: number, nx: number, ny: number, nz: number): void => {
    this.f(x, y, z);
    const n = this.last, w = this.w, H = w.hot(x, y, z), size = w.size ?? 1;
    if (n < 0) {
      // (the bed: the fire itself; cold it is only dark)
      S.m = INK.glow + Math.floor(((x * 0.31 + y * 0.23 + noise(x * 0.8, y * 0.8, w.seed) * 1.1) % 1) * ROWS) % ROWS;
      if (H < 0.12) { S.m = INK.crust; S.v = -2.4; INK.cap(1); return; }
      S.glow = mn(8, 2.2 + H * 5.6 + (noise(x * 9, y * 9, w.seed + 3) - 0.5) * 3.2);
      return;
    }
    const q = this.L[n], a = nx, b = ny, c = nz;
    // how closed in the place is: by what lies round it, a hand and an arm off
    const r1 = 0.05 * size, r2 = 0.14 * size, r3 = 0.22 * size, up = mx(0, nz);
    const o1 = mn(1, this.f(x + a * r1, y + b * r1, z + c * r1) / r1), o2 = mn(1, this.f(x + a * r2, y + b * r2, z + c * r2) / mn(0.1, r2)), o3 = mn(1, this.f(x + a * r3 * 0.5, y + b * r3 * 0.5, z + c * r3 * 0.5 + r3 * 0.8) / 0.1);
    const shut = 1 - (o2 * 0.5 + o3 * 0.5), low = mn(1, mx(-1, (q.z - z) / q.r)), big = q.r > 0.115 * size ? 1 : 0;
    // THE FIRE in a dot: the heap's own heat there, more where it is shut in and on what looks down, less on what looks up; each lump its own, and in the heart
    // some lumps burn through and through
    const wake = q.heat > 0.8 ? 1 : (q.heat - 0.5) * 0.9;
    const e = H * 1.42 + shut * 0.85 + low * 0.62 - up * 0.5 + wake * mn(1, H * 1.6) * 0.75 + (noise(x * 4.5 / size + z * 3, y * 4.5 / size - z * 3, w.seed + 9) - 0.5) * 0.45;
    const hot = H < 0.05 ? -1 : e - 1.2;
    if (hot > 0) {
      S.m = INK.glow + q.row;
      // (each face of a burning lump its own tone, so that it stays a block with sides)
      S.glow = mx(0.6, mn(8, 0.9 + hot * (3.6 + 2.4 * H) + (ny > nx ? 0.45 : -0.45) - up * 0.8 + shut * 0.8));
      return;
    }
    // THE CRUST: black-brown, the face to the light a tone lighter, its upper edge a glint; grey where it has burnt out
    const ash = w.ash ?? 0.35, burnt = ash > 0 && nz > 0.3 && big && q.ash + (noise(x * 4 / size, y * 4 / size, w.seed + 5) - 0.5) * 0.4 > 1.08 - ash;
    const face = h2(n, Math.round(nx * 4) * 9 + Math.round(ny * 4), 3) - 0.5;
    S.m = burnt ? INK.ash : INK.crust;
    INK.cap(1);
    S.v = (burnt ? -0.7 : 0.15) + up * 1.5 + (ny > nx ? 0.7 : -0.7) + face * 1.1 - shut * 1.3 - (1 - o1) * 0.6 + (hot > -0.2 && H > 0.1 && low > -0.2 ? 0.4 : 0);
  };
}
