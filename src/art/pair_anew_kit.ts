// WHAT THE PAIR PAINTED ANEW SHARE (floor 13: art/scraper_anew.ts, art/quill_anew.ts): what they are made of, seven tones a stuff, and the cloth and the
// thread that hang from them, stepped 120 times a second. PAPER IS OUT: they are of the bleaching ground's trade: dye, wet armour, shears; linen, needle, thread.
// Lengths are the figures' own (39.19 a tile, the knight 58 high): x the way it faces, y to its left, z up.
import { ramp7 } from './anew_solid';
import type { Solid7 } from './anew_solid';
import { hash } from './kit';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

export const D = Math.PI / 180;
export const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
export const mixn = (a: number, b: number, k: number): number => a + (b - a) * k;
export const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => {
  let p = add(c, mul(x, a));
  if (y) p = add(p, mul(y, b));
  if (z) p = add(p, mul(z, d));
  return p;
};
export const sq = (a: V3, to: V3): V3 => norm(sub(a, mul(to, dot(a, to))), norm(cross(to, Math.abs(to[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])));
/** Turned about `k` by `deg`. */
export const turn = (v: V3, k: V3, deg: number): V3 => {
  const c = Math.cos(deg * D), s = Math.sin(deg * D);
  return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c)));
};

// --- WHAT THEY ARE MADE OF: darkest first; the ground's low gold sun in the lit ones, violet and indigo in the dark ------------------------------------
/** The Scraper's armour: indigo out of the vat; madder under it; worn on every edge to pale horn. */
export const INDIGO = ramp7('#0a0722', '#130d3a', '#1d1950', '#292c6a', '#3d4884', '#7189b0', '#e8f0ee');
export const MADDER = ramp7('#220a2c', '#3c0e36', '#5e143a', '#881e3a', '#b0343a', '#dc7450', '#ffdcb0');
export const HORN = ramp7('#382244', '#5e3c50', '#90645a', '#c0946a', '#e4c48c', '#f8e6b8', '#fffbe8');
/** The colour gone out of it (its death): an empty shell. */
export const PALE = ramp7('#4c4470', '#746c94', '#a09ab4', '#c8c2c8', '#e8e0d4', '#faf4e2', '#fffef6');
/** Shear iron, black; and where it is ground bright. */
export const IRON = ramp7('#070619', '#0e0c26', '#171636', '#23264a', '#363e64', '#7486a6', '#f0f4f2');
export const STEEL = ramp7('#17143a', '#34365e', '#5e6890', '#94a4be', '#c8d4dc', '#eef4ee', '#ffffff');
/** Bleached linen, its shade blue; and the sun come through it. */
export const LINEN = ramp7('#38305e', '#5e5688', '#908aac', '#bfbac8', '#e2dcd2', '#f8f1e0', '#fffef6');
export const SUNNED = ramp7('#6a3a50', '#935650', '#bb7c54', '#dca866', '#f0cc88', '#fbe6b2', '#fff8dc');
/** One thickness of it with the sun behind: its shade is gold. */
export const FEATHER = ramp7('#4c3e6c', '#7c6c8c', '#b4a0a0', '#e0c8a0', '#f4e6c6', '#fcf7ea', '#fffefa');
/** Black dye, wet on its legs; black thread. */
export const DYE = ramp7('#07061c', '#0e0c2c', '#18173e', '#262a58', '#3e4a7c', '#7488ac', '#dce8ee');
export const THREAD = ramp7('#0a0820', '#0a0820', '#100d28', '#1a1636', '#2a2648', '#444064', '#6e6c90');
/** The enemy's own light. */
export const BURN = ramp7('#5a0c4a', '#8a1058', '#c8206c', '#ff4f8a', '#ff8a8c', '#ffc890', '#fff6d0');
export const PINKED = ramp7('#4a0c48', '#7c1458', '#b82668', '#ee4c80', '#ff8290', '#ffbe9c', '#fff0cc');

/** A smooth line through `ps`, `n` places a stretch. */
export function through(ps: readonly V3[], n: number): V3[] {
  const out: V3[] = [];
  for (let i = 0; i + 1 < ps.length; i++) {
    const a = ps[Math.max(0, i - 1)], b = ps[i], c = ps[i + 1], d = ps[Math.min(ps.length - 1, i + 2)];
    for (let j = 0; j < n; j++) {
      const t = j / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)) as unknown as V3);
    }
  }
  out.push(ps[ps.length - 1]);
  return out;
}
/** A spike of `n` flat sides, its foot round `c`. */
export function spike(b: Solid7, name: string, m: number, c: V3, way: V3, r: number, long: number, n = 5, bent?: V3, dk = 0): void {
  const w = norm(way), x = sq([0.3, 0.2, 1], w), y = cross(w, x), tip = bent ? add(at3(c, w, long), bent) : at3(c, w, long);
  const foot = Array.from({ length: n }, (_, j) => { const a = (j / n) * Math.PI * 2; return at3(c, x, Math.cos(a) * r, y, Math.sin(a) * r); });
  for (let j = 0; j < n; j++) b.tri(name, m, foot[j], foot[(j + 1) % n], tip, dk);
}

// --- WHAT HANGS -------------------------------------------------------------------------------------------------------------------------------------
/** One length of cloth or thread: its points; where its head is made fast (and its tail, if it is). */
export interface Line { seg: number; n: number; root: (t: number) => V3; end?: (t: number) => V3; stiff?: number; way?: V3; heavy?: number }
/** Stepped 120 times a second from `from` (before the move, that it hangs as it would) to each of `times`; `wind` what the air does to it (lengths a second, and
 * how the game carries the figure: the other way); `keep`: out of the figure and off the floor. */
export function hangs(lines: readonly Line[], times: readonly number[], from: number, wind: (t: number, p: V3) => V3, keep: (t: number, p: V3) => V3): V3[][][] {
  const pos = lines.map((l) => { const r = l.root(from), w = l.way ?? [-0.3, 0, -1]; return Array.from({ length: l.n }, (_, i): V3 => at3(r, norm(w), i * l.seg)); });
  const was = pos.map((p) => p.map((q): V3 => [q[0], q[1], q[2]]));
  const out: V3[][][] = [];
  const dt = 1 / 120;
  let t = from;
  for (const to of times) {
    while (t < to - 1e-6) {
      t += dt;
      lines.forEach((l, k) => {
        const P = pos[k], W = was[k];
        for (let i = 1; i < l.n; i++) {
          const v = mul(sub(P[i], W[i]), 1 / dt), a = wind(t, P[i]);
          const drag = 5.5 / (l.heavy ?? 1);
          const f: V3 = [(a[0] - v[0]) * drag, (a[1] - v[1]) * drag, (a[2] - v[2]) * drag - 330];
          W[i] = P[i];
          P[i] = add(add(P[i], mul(v, dt * 0.995)), mul(f, dt * dt));
        }
        P[0] = l.root(t);
        for (let pass = 0; pass < 10; pass++) {
          for (let i = 1; i < l.n; i++) {
            const d = sub(P[i], P[i - 1]), L = len(d) || 1, off = (L - l.seg) / L;
            if (i === 1) P[i] = sub(P[i], mul(d, off));
            else { P[i] = sub(P[i], mul(d, off / 2)); P[i - 1] = add(P[i - 1], mul(d, off / 2)); }
          }
          if (l.stiff) for (let i = 2; i < l.n; i++) { const mid = lerp3(P[i - 2], P[i], 0.5); P[i - 1] = lerp3(P[i - 1], mid, l.stiff); }
          if (l.end) P[l.n - 1] = l.end(t);
        }
        for (let i = 1; i < l.n; i++) P[i] = keep(t, P[i]);
      });
    }
    out.push(pos.map((p) => p.map((q): V3 => [q[0], q[1], q[2]])));
  }
  return out;
}
/** A strip of cloth along `ps`, `w` wide at each place, folded down its middle; `face`: the way its flat looks. */
export function strip(b: Solid7, name: string, m: number, ps: readonly V3[], w: (k: number) => number, face: V3, fold = 0.25, back = -1, seed = 1): void {
  const rows = ps.map((p, i) => {
    const t = norm(sub(ps[Math.min(ps.length - 1, i + 1)], ps[Math.max(0, i - 1)]), [0, 0, -1]), k = i / (ps.length - 1);
    let s = norm(cross(t, sq(face, t)), [0, 1, 0]);
    s = turn(s, t, 26 * Math.sin(seed * 2.1 + k * 5));
    const n = cross(s, t), h = w(k) / 2;
    return [at3(p, s, -h, n, -h * fold), at3(p, n, h * fold), at3(p, s, h, n, -h * fold * 0.7)];
  });
  b.loft(name, m, rows, { open: true, back, dk: (i, j) => (j ? -0.05 : 0.05) + (hash(i, seed, 4) - 0.5) * 0.08 });
}
