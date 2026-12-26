// WHAT THE MIST WOLF'S HOWL BRINGS DOWN (godot/scripts/snow/wolf_ice.gd; tools/wolf_lake_bake.ts bakes it with the lake): the frozen fall breaks, and its own ice, each piece as large as
// a cart, comes down on the lake and stands there. Each is CUT OUT OF THE FALL AS IT IS PAINTED (art/wolf_lake.ts), so that what stands on the lake is what is missing up there; it has a
// thickness, snow on what was its ledge, a crushed foot. Where it was, the rock is bare: dark, wet, a torn edge of ice round it, stubs of icicles left hanging.
import { hash } from './snow_kit';
import { FALL, PIC, clamp, crag, ink, mix, step, vn } from './wolf_lake';
import type { Thing } from './wolf_lake_things';

type P2 = readonly [number, number];
/** A PIECE: when it falls (his first howl, his second), its outline on the fall [x, how high over the fall's foot in the picture], how it leans as it stands, how thick it is. */
export interface Chunk { howl: 1 | 2; at: readonly P2[]; lean: number; thick: number }
export const CHUNKS: readonly Chunk[] = [
  { howl: 1, at: [[36, 246], [92, 262], [96, 214], [101, 150], [70, 140], [44, 146], [40, 196]], lean: 0.10, thick: 17 },
  { howl: 1, at: [[92, 262], [112, 254], [124, 226], [150, 172], [154, 142], [101, 150], [96, 214]], lean: -0.13, thick: 15 },
  { howl: 1, at: [[-24, 248], [36, 246], [40, 196], [44, 146], [16, 141], [-26, 145], [-22, 200]], lean: -0.07, thick: 18 },
  { howl: 1, at: [[-56, 326], [-28, 341], [6, 338], [22, 310], [52, 282], [48, 262], [-10, 252], [-70, 244], [-62, 280]], lean: 0.05, thick: 20 },
  { howl: 1, at: [[104, 316], [111, 352], [124, 330], [132, 300], [138, 262], [134, 240], [112, 254], [94, 262], [98, 290]], lean: 0.12, thick: 13 },
  { howl: 2, at: [[-118, 128], [-52, 142], [-40, 98], [-50, 52], [-76, 46], [-128, 54], [-136, 84]], lean: 0.09, thick: 16 },
  { howl: 2, at: [[-26, 142], [28, 136], [40, 100], [46, 62], [10, 50], [-34, 56], [-42, 96]], lean: -0.09, thick: 18 },
  { howl: 2, at: [[28, 136], [92, 144], [96, 112], [92, 78], [104, 48], [70, 44], [46, 62], [40, 100]], lean: 0.12, thick: 16 },
  { howl: 2, at: [[158, 138], [186, 124], [206, 78], [206, 46], [186, 30], [156, 36], [150, 74], [164, 108]], lean: -0.10, thick: 14 },
];
/** Is `x`, `h` in it, its edge broken (`rag` dots of it)? */
export function inside(c: Chunk, x: number, h: number, rag = 3.4): number {
  let d = 1e9, on = false; const P = c.at, n = P.length;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const [ax, ay] = P[i], [bx, by] = P[j]; if (ay > h !== by > h && x < ((bx - ax) * (h - ay)) / (by - ay) + ax) on = !on;
    const L = (bx - ax) ** 2 + (by - ay) ** 2, u = clamp(((x - ax) * (bx - ax) + (h - ay) * (by - ay)) / L); d = Math.min(d, Math.hypot(x - ax - u * (bx - ax), h - ay - u * (by - ay)));
  }
  return (on ? d : -d) + rag * (crag(x / 9, h / 9, 141) - 0.5) * 2 + 1.4 * (vn(x / 3, h / 3, 142) - 0.5);
}
/** The hall's picture row of a height over the fall's foot. */
export const rowOf = (h: number): number => PIC.y - 262 - h;
const isIce = (v: number): boolean => v > 0 && (v - 1 >= ink('fall', 0) && v - 1 <= ink('fall', 9));
const isSnow = (v: number): boolean => v > 0 && (v - 1 >= ink('snow', 0) && v - 1 <= ink('snow', 7));

/** The pieces as they stand on the lake, their feet at 0, 0. */
export function pieces(hall: Uint8Array): Thing[] {
  return CHUNKS.map((c, n) => {
    const xs = c.at.map((p) => p[0]), hs = c.at.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), h0 = Math.min(...hs), h1 = Math.max(...hs), mid = (x0 + x1) / 2, tall = h1 - h0;
    const w = Math.ceil(x1 - x0 + 2 * c.thick + Math.abs(c.lean) * tall * 2 + 64), up = Math.ceil(tall + c.thick + 14), down = 24, ax = w >> 1, h = up + down, out = new Uint8Array(w * h);
    const put = (x: number, y: number, v: number): void => { const X = Math.round(x) + ax, Y = Math.round(y) + up; if (X >= 0 && Y >= 0 && X < w && Y < h) out[Y * w + X] = v + 1; };
    const on = (a: number, b: number): number => inside(c, mid + a, h0 + b), lean = (b: number): number => Math.round(c.lean * (b - tall * 0.3)), sink = 7;
    const front = (a: number, b: number): number => {
      const v = hall[rowOf(h0 + b) * PIC.w + Math.round(mid + a) + PIC.x], e = on(a, b);
      // (its own ice as it was up there, a tone darker toward us; where it was rock or sky behind, clear ice; its broken edge bright where it looks up and to the left)
      const t = isIce(v) ? v - 1 - ink('fall', 0) : isSnow(v) ? -1 : 2.4 + 1.6 * vn(a / 7, b / 30, 143 + n), lit = on(a - 2, b + 2) <= 0;
      if (t < 0) return v - 1;
      return ink('fall', e < 2.2 && lit ? 8.6 : t - 0.55 + (e < 3.5 && !lit ? -1.2 : 0) + split(a, b));
    };
    // (where it has cracked as it struck: three straight breaks, kinked once, a bright lip and a dark one)
    const breaks = [0, 1, 2].map((i) => { const y0 = tall * (0.18 + 0.27 * i + 0.1 * hash(i, n, 171)), k = (hash(i, n, 172) - 0.5) * 1.7, bend = (x1 - x0) * (hash(i, n, 173) - 0.5) * 0.5; return { y0, k, bend, k2: k + 0.9 * (hash(i, n, 174) - 0.5), from: hash(i, n, 175) < 0.5 ? -1e9 : bend * 0.4, to: hash(i, n, 175) < 0.5 ? bend + 9 : 1e9 }; });
    function split(a: number, b: number): number { for (const q of breaks) { if (a < q.from || a > q.to) continue; const y = q.y0 + (a < q.bend ? q.k * a : q.k * q.bend + q.k2 * (a - q.bend)) + 1.6 * (crag(a / 5, q.y0, 176) - 0.5), d = b - y; if (d >= 0 && d < 1.15) return 3.2; if (d < 0 && d > -1.3) return -1.9; } return 0; }
    // (its thickness, going back from us. How its edge leans says what lies there, not its single dots: where it looks up at all snow has stayed on it, whole; where it falls away it is
    // clear ice, deep, a few long streaks in it; its near and its far edge catch the light)
    const plain = (a: number, b: number): number => inside(c, mid + a, h0 + b, 0), up_ = (a: number, b: number): number => { const e = 11, gx = plain(a + e, b) - plain(a - e, b), gy = plain(a, b + e) - plain(a, b - e); return -gy / (Math.hypot(gx, gy) || 1); };
    for (let t = c.thick; t >= 0.5; t -= 0.5) for (let b = -4; b <= tall + 6; b++) for (let a = x0 - mid - 6; a <= x1 - mid + 6; a++) {
      if (on(a, b) <= 0 || (on(a + 1.6, b) > 0 && on(a, b + 1.6) > 0)) continue;
      const u = up_(a, b), k = t / c.thick, snow = u > 0.355 && k > 0.16 * vn((a + b) / 8, 1, 145 + n);
      const v = snow ? ink('snow', 4.7 + 1.1 * Math.min(1, u) + 0.9 * step(0.55, 0.95, k) + 0.7 * (vn((a - b) / 17, t / 9, 146 + n) - 0.5)) : ink('fall', 1.7 + 1.5 * (vn(b / 34, t / 5.5, 147 + n) - 0.35) + (t <= 1 ? 2.2 : 0) + (t >= c.thick - 1 ? 1.3 : 0));
      put(a + lean(b) + t * 0.9, sink - b - t * 0.46, v);
    }
    for (let b = -4; b <= tall + 6; b++) for (let a = x0 - mid - 6; a <= x1 - mid + 6; a++) if (on(a, b) > 0) put(a + lean(b), sink - b, front(a, b));
    // (its foot in the ice it broke: blocks of the lake pushed up and outward, few, of three sizes, behind it first; snow it threw up, lying against it in torn heaps)
    const half = (x1 - x0) * 0.40 + 10, slabs = Array.from({ length: 9 }, (_, i) => { const w0 = (i * 0.618 + 0.13 * n) % 1, an = Math.PI * (0.06 + 0.88 * w0), sz = [1, 0.62, 0.40][i % 3]; return { x: -Math.cos(an) * half * (1.02 + 0.22 * hash(i, n, 132)), y: 2 + 9 * Math.sin(an), w: 21 * sz + 5, h: 24 * sz * (0.7 + 0.5 * hash(i, n, 133)) + 4, s: -Math.cos(an) * (0.55 + 0.5 * hash(i, n, 134)), i }; }).sort((p, q) => p.y - q.y);
    const heap = (k: number, y0: number, hi: number, wide: number): void => { for (let x = -wide; x <= wide; x++) { const u = x / wide, H = hi * Math.max(0, 1 - u * u) ** 0.8 * (0.25 + 1.25 * vn(x / 15 + n, k, 137) ** 1.3), low = y0 - 3 * u * u * hi * 0.4 + 1.6 * (vn(x / 6, k, 138) - 0.5); for (let y = 0; y < H; y++) put(x, low - y, ink('snow', y > H - 1.6 ? 5.7 : 4.3 - 1.5 * (1 - y / Math.max(1, H)))); } };
    heap(1, 7, 13, half * 1.05);
    for (const q of slabs) for (let e = 0; e < q.w; e++) {
      // (a plate standing up out of the lake: its broken face toward us, its upper edge a slanting line, lit)
      const u = e / q.w, H = q.h * (u < 0.62 ? 0.55 + 0.72 * u : 1 - 1.5 * (u - 0.62)) * (0.92 + 0.16 * hash(q.i, e >> 2, 139)), face = 4.4 - 3.0 * u + 0.8 * (hash(q.i, n, 140) - 0.5);
      for (let y = 0; y < H; y++) put(q.x - q.w / 2 + e + q.s * y * 0.55, q.y - y, ink('fall', y > H - 1.7 ? 8.3 : y > H - 3.4 ? 6.2 : face - 1.3 * (1 - y / H)));
    }
    heap(2, 14, 7, half * 0.92);
    return { w, h, ax, ay: up, ink: out };
  });
}
/** THE FALL WITH THOSE GONE: the part of the hall's picture that is another then: [where it begins, its size]; its inks, and of which piece each dot is (1 on). */
export function broken(hall: Uint8Array): { x: number; y: number; w: number; h: number; ink: Uint8Array; of: Uint8Array } {
  const X0 = FALL.x - 180, W = 420, H1 = 362, H0 = 18, x = X0 + PIC.x, y = rowOf(H1), h = H1 - H0, out = new Uint8Array(W * h), of = new Uint8Array(W * h);
  const was = (X: number, hh: number): boolean => { const v = hall[rowOf(Math.round(hh)) * PIC.w + Math.round(X) + PIC.x]; return isIce(v) || isSnow(v); };
  for (let j = 0; j < h; j++) for (let i = 0; i < W; i++) {
    const X = X0 + i, hh = H1 - j; let e = -1e9, n = -1, e2 = -1e9; if (!was(X, hh)) continue;
    CHUNKS.forEach((c, k) => { const d = inside(c, X, hh); if (d > e) { e = d; n = k; } });
    if (e <= -1.5) continue;
    // (how deep in the whole hole it lies: toward a piece of the same howl there is no edge left standing)
    const same = (a: number, b: number): boolean => CHUNKS.some((c) => c.howl === CHUNKS[n].howl && inside(c, a, b, 0) > -2.5), ice = (a: number, b: number): boolean => !same(a, b) && was(a, b);
    e2 = 9; for (let r = 1; r <= 8 && e2 > 8; r += 1) for (let q = 0; q < 12; q++) { const a = q / 12 * Math.PI * 2; if (ice(X + r * Math.cos(a), hh + r * Math.sin(a))) { e2 = r; break; } }
    if (e <= 0 && e2 < 9) continue;
    const up = ice(X, hh + 3) || ice(X - 2, hh + 2);
    // (stubs of what hung there, from its upper edge)
    const col = Math.floor(X / 6), long = 40 * hash(col, n, 161) ** 2.2 * (1 - (Math.abs(X - col * 6 - 2.5) / 3.4)); let hangs = false; for (let r = 2; r <= long; r += 2) if (ice(X, hh + r)) { hangs = true; break; }
    let v: number;
    if (e2 <= 1) v = ink('fall', up ? 8.4 : 4.6); else if (e2 <= 2 + 4 * vn(X / 9, hh / 11, 162)) v = ink('fall', 2.2 + 1.7 * vn(X / 5, hh / 11, 163)); else if (hangs) v = ink('fall', 4.8 + 2.6 * vn(X / 2, hh / 30, 164));
    else {
      // (the rock behind it: great faces, broken; the ones that look up are lighter; water ran down it and froze thin)
      const A = (a: number, b: number): number => crag((a + b * 0.42) / 46, b / 62, 165) + 0.42 * crag((a - b * 0.3) / 19, b / 26, 166), g = A(X, hh), nx = A(X + 2, hh) - g, nh = A(X, hh + 2) - g;
      v = ink('rock', 1.7 - 17 * nh + 11 * nx + 0.8 * (crag(X / 9, hh / 13, 167) - 0.5));
      const run = vn(X / 4.5, hh / 90, 168); if (run > 0.80 && vn(X / 3, hh / 26, 169) > 0.35) v = ink('fall', 1.6 + 2.6 * (run - 0.8) * 5);
      if (nh < -0.028 && vn(X / 14, hh / 9, 170) > 0.42) v = ink('snow', 3.2 + 0.9 * vn(X / 7, hh / 3, 171));
    }
    out[j * W + i] = v + 1; of[j * W + i] = n + 1;
  }
  return { x, y, w: W, h, ink: out, of };
}
void mix;
