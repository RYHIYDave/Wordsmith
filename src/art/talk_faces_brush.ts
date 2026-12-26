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
export function curve(ps: readonly P2[], shut = true, step = 14): [number, number][] {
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
  const mid = curve(ps.map(([x, y]) => [x, y] as P2), false, 9), n = mid.length - 1, wide = (i: number): number => { const t = (i / n) * (ps.length - 1), k = Math.min(ps.length - 2, Math.floor(t)), f = t - k, s = f * f * (3 - 2 * f); return ps[k][2] * (1 - s) + ps[k + 1][2] * s; };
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
  /** `w` by `h` dots, `k` dots to one of the painter's measures: shapes are told in measures, ink, edges and single dots in dots. */
  constructor(readonly w: number, readonly h: number, readonly k = 1) { this.px = new Int32Array(w * h).fill(-1); this.own = new Int16Array(w * h); this.fast = new Uint8Array(w * h); }
  /** Which dots a closed line holds (their middles). */
  hold(line: readonly P2[]): Uint8Array {
    const L = curve(line).map(([x, y]) => [x * this.k, y * this.k] as const), on = new Uint8Array(this.w * this.h);
    for (let y = 0; y < this.h; y++) {
      const cy = y + 0.5, xs: [number, number][] = [];
      for (let i = 0; i < L.length; i++) { const a = L[i], b = L[(i + 1) % L.length]; if ((a[1] <= cy) !== (b[1] <= cy)) xs.push([a[0] + ((cy - a[1]) / (b[1] - a[1])) * (b[0] - a[0]), b[1] > a[1] ? 1 : -1]); }
      xs.sort((p, q) => p[0] - q[0]);
      for (let i = 0, wind = 0; i < xs.length - 1; i++) { wind += xs[i][1]; if (wind) for (let x = Math.max(0, Math.ceil(xs[i][0] - 0.5)); x < Math.min(this.w, xs[i + 1][0] - 0.5); x++) on[y * this.w + x] = 1; }
    }
    return on;
  }
  /** A form in its first tone. `ink`: the dark line it throws on whatever is under it `wide` dots (`sides`: which way from it: 'all', or away from the light 'low'), but on its `kin`, which are of one piece with it. */
  form(line: readonly P2[], tone: string, o: { ink?: string; wide?: number; sides?: 'all' | 'low'; within?: Mask; kin?: readonly Mask[] } = {}): Mask {
    const on = this.hold(line), id = ++this.n, c = hex(tone);
    if (o.within) for (let i = 0; i < on.length; i++) if (!o.within.on[i]) on[i] = 0;
    if (o.ink) {
      const kin = new Set((o.kin ?? []).map((m) => m.id)), c1 = hex(o.ink), w = this.w, n = o.wide ?? 1, low = o.sides === 'low';
      for (let y = 0; y < this.h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x; if (on[i] || this.px[i] < 0 || kin.has(this.own[i])) continue;
        let by = false;
        for (let v = low ? 0 : -n; v <= n && !by; v++) for (let u = low ? 0 : -n; u <= n && !by; u++) { if (Math.abs(u) + Math.abs(v) > n) continue; const X = x - u, Y = y - v; by = X >= 0 && Y >= 0 && X < w && Y < this.h && on[Y * w + X] === 1; }
        if (by) { this.px[i] = c1; this.fast[i] = 2; }
      }
    }
    for (let i = 0; i < on.length; i++) if (on[i]) { this.px[i] = c; this.own[i] = id; this.fast[i] = 0; }
    return { id, on };
  }
  /** A plane of light or shade, cut to what is seen of a form. */
  on(m: Mask, line: readonly P2[], tone: string, fast = false): this { const a = this.hold(line), c = hex(tone); for (let i = 0; i < a.length; i++) if (a[i] && this.own[i] === m.id) { this.px[i] = c; this.fast[i] = fast ? 1 : 0; } return this; }
  /** The same along a stroke with a breadth. */
  stroke(m: Mask | null, ps: readonly (readonly [number, number, number])[], tone: string, fast = false): this { const a = this.hold(lock(ps)), c = hex(tone); for (let i = 0; i < a.length; i++) if (a[i] && this.px[i] >= 0 && (!m || this.own[i] === m.id)) { this.px[i] = c; this.fast[i] = fast ? 1 : 0; } return this; }
  /** A sign worked into a strip of cloth: `at(u, v)` tells where the strip's places lie (u along it, v across, both in measures from the sign's middle), `sign` its rows,
   *  `high` measures high along the strip. It bends and shortens with the cloth and ends where the cloth ends; the cloth round it takes some of its light. */
  stitch(m: Mask, at: (u: number, v: number) => P2 | null, sign: readonly (readonly string[])[], high: number, tone: (k: string) => string, light: string): this {
    const n = sign.length, w0 = sign[0].length, wide = (high * w0) / n, best = new Map<number, [number, number, number]>(), S = 0.16;
    for (let u = -high / 2 - 2; u <= high / 2 + 2; u += S) for (let v = -wide / 2 - 2; v <= wide / 2 + 2; v += S) {
      const p = at(u, v); if (!p) continue;
      const X = Math.floor(p[0] * this.k), Y = Math.floor(p[1] * this.k), i = Y * this.w + X; if (X < 0 || Y < 0 || X >= this.w || Y >= this.h || this.own[i] !== m.id || this.fast[i] === 2) continue;
      const d = Math.hypot(p[0] * this.k - X - 0.5, p[1] * this.k - Y - 0.5), b = best.get(i); if (!b || d < b[0]) best.set(i, [d, u, v]);
    }
    const hit = new Set<number>(), cell = (u: number, v: number): string => sign[Math.floor((high / 2 - u) / high * n)]?.[Math.floor((v + wide / 2) / wide * w0)] ?? '.';
    const said = new Map<number, string>(); for (const [i, [, u, v]] of best) said.set(i, cell(u, v));
    // (no holes in it, no crumbs off it: a dot goes with three of its four neighbours)
    for (let t = 0; t < 2; t++) for (const [i, k] of [...said]) { const near = [1, -1, this.w, -this.w].map((q) => said.get(i + q) ?? '.'), full = near.filter((q) => q !== '.'); if (k === '.' && full.length >= 3) said.set(i, full[0]); else if (k !== '.' && full.length <= 1) said.set(i, '.'); else if (k !== '.' && full.length >= 3 && !full.includes(k)) said.set(i, full[0]); }
    for (const [i, k] of said) if (k !== '.') { this.px[i] = hex(tone(k)); this.fast[i] = 1; hit.add(i); }
    for (let i = this.w; i < this.px.length - this.w; i++) { if (hit.has(i) || this.own[i] !== m.id) continue; const near = [i + 1, i - 1, i + this.w, i - this.w].filter((q) => hit.has(q)); if (near.length >= 3) { this.px[i] = this.px[near[0]]; this.fast[i] = 1; hit.add(i); } }
    const L = hex(light), mix = (a: number, t: number): number => [16, 8, 0].reduce((o, q) => o | (Math.round(((a >> q) & 255) * (1 - t) + ((L >> q) & 255) * t) << q), 0);
    for (const [i] of best) { if (hit.has(i)) continue; let near = 9; for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (hit.has(i + y * this.w + x)) near = Math.min(near, Math.hypot(x, y)); if (near < 2.3) { this.px[i] = mix(this.px[i], 0.34); this.fast[i] = 1; } }
    return this;
  }
  /** One dot set down on purpose. */
  dot(x: number, y: number, tone: string, m?: Mask): this { const X = Math.floor(x), Y = Math.floor(y), i = Y * this.w + X; if (X >= 0 && Y >= 0 && X < this.w && Y < this.h && (!m || this.own[i] === m.id)) { this.px[i] = hex(tone); this.fast[i] = 1; } return this; }
  /** A form's last dots toward one side, where clear ground (or `over`: anything not its own kin) begins: the edge a light from there finds. `deep` dots wide; only from `past` on toward the right; above the row `steep` only where the form falls away steeply (a light from the side does not find a flat top). */
  edge(ms: readonly Mask[], dx: number, dy: number, tone: string, deep = 1, past = 0, open = true, steep = 0): this {
    const kin = new Set(ms.map((m) => m.id)), c = hex(tone), hit: number[] = [];
    for (let y = 0; y < this.h; y++) for (let x = Math.max(0, Math.round(past)); x < this.w; x++) { const i = y * this.w + x; if (!kin.has(this.own[i]) || this.px[i] < 0 || this.fast[i] === 2) continue; if (y < steep && this.px[i + this.w + dx] >= 0) continue; for (let k = 1; k <= deep; k++) { const X = x + dx * k, Y = y + dy * k; if (X < 0 || X >= this.w || Y < 0 || Y >= this.h) break; const j = Y * this.w + X; if (open ? this.px[j] < 0 : !kin.has(this.own[j])) { hit.push(i); break; } } }
    for (const i of hit) { this.px[i] = c; this.fast[i] = 1; }
    return this;
  }
  /** Specks go: a patch of one tone of fewer than `least` dots takes the tone most of its neighbours have. */
  calm(least = 4, turns = 3): this {
    const { w, h, px } = this;
    // (a crumb of a dark line, cut off from the rest of it)
    for (let i0 = 0, seen = new Uint8Array(w * h); i0 < px.length; i0++) {
      if (seen[i0] || this.fast[i0] !== 2) continue;
      const q = [i0]; seen[i0] = 1;
      for (let k = 0; k < q.length; k++) for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const x = (q[k] % w) + u, y = Math.floor(q[k] / w) + v, j = y * w + x; if (x >= 0 && y >= 0 && x < w && y < h && !seen[j] && this.fast[j] === 2 && px[j] === px[q[k]]) { seen[j] = 1; q.push(j); } }
      if (q.length < 7) for (const i of q) this.fast[i] = 0;
    }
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
  /** How many forms there are so far. */
  get forms(): number { return this.n; }
  /** Cut off left and right of the window (`x0` to `x1`, dots), but for the forms made after `kept`: they may reach out over its edge. */
  frame(x0: number, x1: number, kept: number): this {
    const hers = (i: number): boolean => this.px[i] >= 0 && this.own[i] > kept, gone: number[] = [];
    for (let y = 1; y < this.h - 1; y++) for (let x = 0; x < this.w; x++) { if (x >= x0 && x < x1) continue; const i = y * this.w + x; if (this.px[i] < 0 || hers(i)) continue; if (this.fast[i] === 2 && [i + 1, i - 1, i + this.w, i - this.w].some(hers)) continue; gone.push(i); }
    for (const i of gone) this.px[i] = -1;
    return this;
  }
  out(): Px { const p = new Px(this.w, this.h); for (let i = 0; i < this.px.length; i++) if (this.px[i] >= 0) { p.d[i * 4] = this.px[i] >> 16; p.d[i * 4 + 1] = (this.px[i] >> 8) & 255; p.d[i * 4 + 2] = this.px[i] & 255; p.d[i * 4 + 3] = 255; } return p; }
}
