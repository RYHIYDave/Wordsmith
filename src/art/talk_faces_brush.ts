// THE BRUSH OF THE TALKING FACES (talk_faces.ts): shapes cut out of flat colour, dot by dot. A FORM is one closed line filled with one tone; its PLANES (light,
// shade) are cut to it; where a form lies over another it throws one dark line on the one under it, and nowhere else is there a line. No blend, no
// half-clear dot, no speck: what is smaller than `least` dots of one tone and was not set down on purpose goes to its neighbour.
import { Px } from '../engine/px';

export type P2 = readonly [x: number, y: number, corner?: number];
export type P3 = readonly [x: number, y: number, z: number, corner?: number];
export type RGB = readonly [number, number, number];
const D = Math.PI / 180;

export const hex = (s: string): number => parseInt(s.slice(1), 16);

/** A line through points: smooth, but for corners (their third number 1). `shut`: it comes back to its beginning. */
export function curve(ps: readonly P2[], shut = true, step = 8): [number, number][] {
  const n = ps.length, out: [number, number][] = [], at = (i: number): P2 => (shut ? ps[((i % n) + n) % n] : ps[Math.max(0, Math.min(n - 1, i))]);
  const way = (i: number, a: P2, b: P2): [number, number] => {
    const p = at(i);
    if (p[2]) return [b[0] - a[0], b[1] - a[1]];
    const q = at(i - 1), r = at(i + 1), k = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1;
    return [((r[0] - q[0]) / t) * k, ((r[1] - q[1]) / t) * k];
  };
  for (let i = 0; i < (shut ? n : n - 1); i++) {
    const a = at(i), b = at(i + 1), u = way(i, a, b), v = way(i + 1, a, b);
    for (let j = 0; j < step; j++) {
      const t = j / step, t2 = t * t, t3 = t2 * t, h0 = 2 * t3 - 3 * t2 + 1, h1 = t3 - 2 * t2 + t, h2 = -2 * t3 + 3 * t2, h3 = t3 - t2;
      out.push([h0 * a[0] + h1 * u[0] + h2 * b[0] + h3 * v[0], h0 * a[1] + h1 * u[1] + h2 * b[1] + h3 * v[1]]);
    }
  }
  if (!shut) out.push([ps[n - 1][0], ps[n - 1][1]]);
  return out;
}

/** A lock, a finger, a fold: a middle line with a breadth at each of its points (third number), closed round it; its last end pointed or round. */
export function lock(ps: readonly (readonly [number, number, number])[]): P2[] {
  const mid = curve(ps.map(([x, y]) => [x, y] as P2), false, 5), n = mid.length - 1, wide = (i: number): number => { const t = (i / n) * (ps.length - 1), k = Math.min(ps.length - 2, Math.floor(t)), f = t - k, s = f * f * (3 - 2 * f); return ps[k][2] * (1 - s) + ps[k + 1][2] * s; };
  const L: P2[] = [], R: P2[] = [];
  mid.forEach(([x, y], i) => { const a = mid[Math.max(0, i - 1)], b = mid[Math.min(n, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, w = wide(i) / 2; L.push([x + nx * w, y + ny * w, 1]); R.push([x - nx * w, y - ny * w, 1]); });
  return [...L, ...R.reverse()];
}

/** How a head is held: turned (to the right of the picture), bowed, laid over (its crown to the right), in degrees; where the root of its nose is; its size. */
export interface Held { yaw: number; nod: number; roll: number; at: readonly [number, number]; k?: number }
export type Put = (x: number, y: number, z?: number, corner?: number) => P2;
/** The head's own places (x to the right of the picture, y down, z toward us; 0 is the root of the nose, on the skull's face) on the picture. */
export function holder(h: Held): Put {
  const cy = Math.cos(h.yaw * D), sy = Math.sin(h.yaw * D), cn = Math.cos(h.nod * D), sn = Math.sin(h.nod * D), cr = Math.cos(h.roll * D), sr = Math.sin(h.roll * D), k = h.k ?? 1;
  return (x, y, z = 0, corner) => { const x1 = x * cy + z * sy, z1 = z * cy - x * sy, y2 = y * cn + z1 * sn; return [h.at[0] + (x1 * cr - y2 * sr) * k, h.at[1] + (x1 * sr + y2 * cr) * k, corner]; };
}

export type Mask = { readonly id: number; readonly on: Uint8Array };

export class Cut {
  readonly px: Int32Array;
  readonly own: Int16Array;
  readonly fast: Uint8Array;
  private n = 0;
  constructor(readonly w: number, readonly h: number) { this.px = new Int32Array(w * h).fill(-1); this.own = new Int16Array(w * h); this.fast = new Uint8Array(w * h); }
  /** Which dots a closed line holds (their middles). */
  hold(line: readonly P2[], ready = false): Uint8Array {
    const L = ready ? line : curve(line), on = new Uint8Array(this.w * this.h);
    for (let y = 0; y < this.h; y++) {
      const cy = y + 0.5, xs: [number, number][] = [];
      for (let i = 0; i < L.length; i++) { const a = L[i], b = L[(i + 1) % L.length]; if ((a[1] <= cy) !== (b[1] <= cy)) xs.push([a[0] + ((cy - a[1]) / (b[1] - a[1])) * (b[0] - a[0]), b[1] > a[1] ? 1 : -1]); }
      xs.sort((p, q) => p[0] - q[0]);
      for (let i = 0, wind = 0; i < xs.length - 1; i++) { wind += xs[i][1]; if (wind) for (let x = Math.max(0, Math.ceil(xs[i][0] - 0.5)); x < Math.min(this.w, xs[i + 1][0] - 0.5); x++) on[y * this.w + x] = 1; }
    }
    return on;
  }
  /** A form in its first tone. `ink`: the dark line it throws on whatever is under it (`sides`: which way from it: 'all', or away from the light 'low'). */
  form(line: readonly P2[], tone: string, o: { ink?: string; sides?: 'all' | 'low'; within?: Mask; free?: boolean } = {}): Mask {
    const on = this.hold(line), id = ++this.n, c = hex(tone);
    if (o.within) for (let i = 0; i < on.length; i++) if (!o.within.on[i]) on[i] = 0;
    if (o.ink) { const k = hex(o.ink), w = this.w; for (let y = 0; y < this.h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (on[i] || this.px[i] < 0) continue; const l = x + 1 < w && on[i + 1], r = x > 0 && on[i - 1], u = y + 1 < this.h && on[i + w], d = y > 0 && on[i - w]; if (r || d || (o.sides !== 'low' && (l || u))) { this.px[i] = k; this.fast[i] = 1; } } }
    for (let i = 0; i < on.length; i++) if (on[i]) { this.px[i] = c; this.own[i] = id; this.fast[i] = 0; }
    return { id, on };
  }
  /** A plane of light or shade, cut to what is seen of a form. */
  on(m: Mask, line: readonly P2[], tone: string, fast = false): this { const a = this.hold(line), c = hex(tone); for (let i = 0; i < a.length; i++) if (a[i] && this.own[i] === m.id) { this.px[i] = c; this.fast[i] = fast ? 1 : 0; } return this; }
  /** The same along a stroke with a breadth. */
  stroke(m: Mask | null, ps: readonly (readonly [number, number, number])[], tone: string, fast = false): this { const a = this.hold(lock(ps)), c = hex(tone); for (let i = 0; i < a.length; i++) if (a[i] && this.px[i] >= 0 && (!m || this.own[i] === m.id)) { this.px[i] = c; this.fast[i] = fast ? 1 : 0; } return this; }
  /** One dot set down on purpose. */
  dot(x: number, y: number, tone: string, m?: Mask): this { const X = Math.floor(x), Y = Math.floor(y), i = Y * this.w + X; if (X >= 0 && Y >= 0 && X < this.w && Y < this.h && (!m || this.own[i] === m.id)) { this.px[i] = hex(tone); this.fast[i] = 1; } return this; }
  /** A row of dots from one place to another, set down on purpose. */
  row(a: P2, b: P2, tone: string, m?: Mask): this { const n = Math.max(1, Math.round(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))); for (let i = 0; i <= n; i++) this.dot(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, tone, m); return this; }
  /** A form's last dots toward one side, where clear ground (or `over`: anything not its own kin) begins: the edge a light from there finds. `deep` dots wide; only from `past` on toward the right. */
  edge(ms: readonly Mask[], dx: number, dy: number, tone: string, deep = 1, past = 0, open = true): this {
    const kin = new Set(ms.map((m) => m.id)), c = hex(tone), hit: number[] = [];
    for (let y = 0; y < this.h; y++) for (let x = Math.max(0, Math.round(past)); x < this.w; x++) { const i = y * this.w + x; if (!kin.has(this.own[i]) || this.px[i] < 0 || (this.fast[i] && deep > 1)) continue; for (let k = 1; k <= deep; k++) { const X = x + dx * k, Y = y + dy * k; if (X < 0 || X >= this.w || Y < 0 || Y >= this.h) break; const j = Y * this.w + X; if (open ? this.px[j] < 0 : !kin.has(this.own[j])) { hit.push(i); break; } } }
    for (const i of hit) { this.px[i] = c; this.fast[i] = 1; }
    return this;
  }
  /** Specks go: a patch of one tone of fewer than `least` dots takes the tone most of its neighbours have. */
  calm(least = 4, turns = 3): this {
    const { w, h, px } = this;
    for (let t = 0; t < turns; t++) {
      const seen = new Uint8Array(w * h); let changed = 0;
      for (let i0 = 0; i0 < px.length; i0++) {
        if (seen[i0] || px[i0] < 0 || this.fast[i0]) continue;
        const q = [i0], c = px[i0]; seen[i0] = 1; const near = new Map<number, number>();
        for (let k = 0; k < q.length; k++) { const i = q[k], x = i % w; for (const j of [x + 1 < w ? i + 1 : -1, x > 0 ? i - 1 : -1, i + w < px.length ? i + w : -1, i - w]) { if (j < 0) continue; if (px[j] === c && !this.fast[j]) { if (!seen[j]) { seen[j] = 1; q.push(j); } } else if (px[j] >= 0) near.set(px[j], (near.get(px[j]) ?? 0) + (this.fast[j] ? 0.3 : 1)); } }
        if (q.length < least && near.size) { const to = [...near].sort((a, b) => b[1] - a[1])[0][0]; for (const i of q) px[i] = to; changed++; }
      }
      if (!changed) break;
    }
    return this;
  }
  out(): Px { const p = new Px(this.w, this.h); for (let i = 0; i < this.px.length; i++) if (this.px[i] >= 0) { p.d[i * 4] = this.px[i] >> 16; p.d[i * 4 + 1] = (this.px[i] >> 8) & 255; p.d[i * 4 + 2] = this.px[i] & 255; p.d[i * 4 + 3] = 255; } return p; }
}
