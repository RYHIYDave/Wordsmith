// WHAT THE MIST WOLF'S HOWL BRINGS DOWN (godot/scripts/snow/wolf_ice.gd; tools/wolf_lake_bake.ts bakes it with the lake): the frozen fall breaks, and its own ice, each piece as large as
// a cart, comes down on the lake and goes into it, and stands there. Each is CUT OUT OF THE FALL AS IT IS PAINTED (art/wolf_lake.ts), so that what stands on the lake is what is missing up there; it
// has a thickness, and snow on what was its ledge; it leans; its lower edge is under the water, and over the water it is wet and dark (what it does to the lake: art/wolf_ice_foot.ts).
// Where it was, the rock is bare: dark, wet, a torn edge of ice round it, stubs of icicles left hanging.
import { hash } from './snow_kit';
import { FALL, PIC, clamp, crag, ink, mix, step, vn } from './wolf_lake';
import type { Stood } from './wolf_ice_foot';

type P2 = readonly [number, number];
/** A PIECE: when it falls (his first howl, his second), its outline on the fall [x, how high over the fall's foot in the picture], how it leans as it stands (degrees, to the right), how thick it is. */
export interface Chunk { howl: 1 | 2; at: readonly P2[]; lean: number; thick: number }
export const CHUNKS: readonly Chunk[] = [
  { howl: 1, at: [[36, 246], [92, 262], [96, 214], [101, 150], [70, 140], [44, 146], [40, 196]], lean: 5, thick: 17 },
  { howl: 1, at: [[92, 262], [112, 254], [124, 226], [150, 172], [154, 142], [101, 150], [96, 214]], lean: -7.5, thick: 15 },
  { howl: 1, at: [[-24, 248], [36, 246], [40, 196], [44, 146], [16, 141], [-26, 145], [-22, 200]], lean: -3.5, thick: 18 },
  { howl: 1, at: [[-56, 326], [-28, 341], [6, 338], [22, 310], [52, 282], [48, 262], [-10, 252], [-70, 244], [-62, 280]], lean: 4, thick: 20 },
  { howl: 1, at: [[104, 316], [111, 352], [124, 330], [132, 300], [138, 262], [134, 240], [112, 254], [94, 262], [98, 290]], lean: 8, thick: 13 },
  { howl: 2, at: [[-118, 128], [-52, 142], [-40, 98], [-50, 52], [-76, 46], [-128, 54], [-136, 84]], lean: -5.5, thick: 16 },
  { howl: 2, at: [[-26, 142], [28, 136], [40, 100], [46, 62], [10, 50], [-34, 56], [-42, 96]], lean: 3, thick: 18 },
  { howl: 2, at: [[28, 136], [92, 144], [96, 112], [92, 78], [104, 48], [70, 44], [46, 62], [40, 100]], lean: -8.5, thick: 16 },
  { howl: 2, at: [[158, 138], [186, 124], [206, 78], [206, 46], [186, 30], [156, 36], [150, 74], [164, 108]], lean: 6.5, thick: 14 },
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

/** How deep each has gone in (dots of it under the water: all its lower edge, and a hand more), and how it leans as it stands there (degrees, to the right more than 0): no two alike. */
const SUNK = 10;
/** The pieces as they stand in the lake: where the water cuts them is 0, 0; what is under it is in the picture too (`over`), for it is seen till it has gone in. */
export function pieces(hall: Uint8Array): Stood[] {
  return CHUNKS.map((c, n) => {
    const xs = c.at.map((p) => p[0]), hs = c.at.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), h0 = Math.min(...hs), h1 = Math.max(...hs), mid = (x0 + x1) / 2, tall = h1 - h0;
    // (its lower edge: the corners in the lower third of it; the water stands over the highest of them)
    const low = Math.max(...hs.filter((h) => h < h0 + tall * 0.3)) - h0, deep = low + SUNK, an = c.lean * Math.PI / 180, co = Math.cos(an), si = Math.sin(an);
    const w = Math.ceil((x1 - x0) * 1.1 + 2 * c.thick + Math.abs(si) * tall * 2 + 40), up = Math.ceil(tall + c.thick + 14), down = Math.ceil(deep + Math.abs(si) * (x1 - x0) / 2) + 6, ax = w >> 1, h = up + down, out = new Uint8Array(w * h), over = new Uint8Array(w * h);
    // (from where a dot is seen back to where it was up there: turned about its middle, in the water)
    const back = (x: number, z: number): [number, number] => [x * co - z * si, x * si + z * co + deep];
    const on = (a: number, b: number): number => inside(c, mid + a, h0 + b);
    const front = (a: number, b: number, z: number): number => {
      const v = hall[rowOf(Math.round(h0 + b)) * PIC.w + Math.round(mid + a) + PIC.x], e = on(a, b);
      // (its own ice as it was up there, a tone darker toward us; where it was rock or sky behind, clear ice; its broken edge bright where it looks up and to the left; wet and dark over the water)
      const t = isIce(v) ? v - 1 - ink('fall', 0) : isSnow(v) ? -1 : 2.4 + 1.6 * vn(a / 7, b / 30, 143 + n), lit = on(a - 2, b + 2) <= 0, damp = z < 9 + 5 * vn(a / 7, n, 148) ? 1.5 : 0;
      if (t < 0 && !damp) return v - 1;
      return ink('fall', e < 2.2 && lit && !damp ? 8.6 : Math.max(t, 4) * (t < 0 ? 1 : 0) + Math.max(t, 0) - 0.55 - damp + (e < 3.5 && !lit ? -1.2 : 0) + split(a, b));
    };
    // (where it has cracked as it struck: three straight breaks, kinked once, a bright lip and a dark one)
    const breaks = [0, 1, 2].map((i) => { const y0 = deep + (tall - deep) * (0.14 + 0.27 * i + 0.1 * hash(i, n, 171)), k = (hash(i, n, 172) - 0.5) * 1.7, bend = (x1 - x0) * (hash(i, n, 173) - 0.5) * 0.5; return { y0, k, bend, k2: k + 0.9 * (hash(i, n, 174) - 0.5), from: hash(i, n, 175) < 0.5 ? -1e9 : bend * 0.4, to: hash(i, n, 175) < 0.5 ? bend + 9 : 1e9 }; });
    function split(a: number, b: number): number { for (const q of breaks) { if (a < q.from || a > q.to) continue; const y = q.y0 + (a < q.bend ? q.k * a : q.k * q.bend + q.k2 * (a - q.bend)) + 1.6 * (crag(a / 5, q.y0, 176) - 0.5), d = b - y; if (d >= 0 && d < 1.15) return 3.2; if (d < 0 && d > -1.3) return -1.9; } return 0; }
    // (its thickness, going back from us. How its edge leans says what lies there, not its single dots: where it looks up at all snow has stayed on it, whole; where it falls away it is
    // clear ice, deep, a few long streaks in it; its near and its far edge catch the light)
    const plain = (a: number, b: number): number => inside(c, mid + a, h0 + b, 0), up_ = (a: number, b: number): number => { const e = 11, gx = plain(a + e, b) - plain(a - e, b), gy = plain(a, b + e) - plain(a, b - e); return -gy / (Math.hypot(gx, gy) || 1); };
    const set = (X: number, Y: number, v: number, z: number): void => { out[Y * w + X] = v + 1; over[Y * w + X] = Math.max(0, Math.min(255, 128 + Math.floor(z))); };
    let xl = 1e9, xr = -1e9;
    for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) {
      const x = X - ax, y = Y - up; let a: number, b: number;
      [a, b] = back(x, -y); if (on(a, b) > 0) { const lap = 4.6 * (vn(x / 10, n, 150) - 0.5), z = -y + lap; set(X, Y, z >= 0 && z < 1 && vn(x / 6, n, 151) > 0.45 ? ink('fall', 6.6) : front(a, b, -y), z); if (y === -2) { xl = Math.min(xl, x); xr = Math.max(xr, x); } continue; }
      // (the nearest of its layers that is seen here)
      for (let t = 0.5; t <= c.thick; t += 0.5) {
        const z = -y - t * 0.46; [a, b] = back(x - t * 0.9, z); if (on(a, b) <= 0) continue;
        const u = up_(a, b), k = t / c.thick, snow = u > 0.355 && k > 0.16 * vn((a + b) / 8, 1, 145 + n), damp = z < 8 + 5 * vn(t / 4, n, 149) ? 1.2 : 0;
        set(X, Y, snow && !damp ? ink('snow', 4.7 + 1.1 * Math.min(1, u) + 0.9 * step(0.55, 0.95, k) + 0.7 * (vn((a - b) / 17, t / 9, 146 + n) - 0.5)) : ink('fall', 1.7 - damp + 1.5 * (vn(b / 34, t / 5.5, 147 + n) - 0.35) + (t <= 1 ? 2.2 : 0) + (t >= c.thick - 1 ? 1.3 : 0)), z); break;
      }
    }
    return { w, h, ax, ay: up, ink: out, over, xl, xr, thick: c.thick, deep };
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
