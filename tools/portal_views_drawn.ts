// THREE OF THE PLACES IN THE PORTAL'S LIGHT ARE DRAWN FOR IT, because no spot of their floor says at the phone's size what they are:  npx tsx tools/portal_views_drawn.ts     (into tools/portal_views/)
//   8   THE CANYON: two red walls close together, a rope bridge across the light between them, far down a thread of river
//   9   THE HOLLOW WOOD: the dead tree against a pale moon-green sky; and, `9_eye.png` (EYES pictures side by side), one gold eye that opens between the firs, the Stag's
//   14  THE HOUSE OF QUIET, as tools/portal_views.py cut it, but for its lamp: an oil lamp, a glass chimney, a brass shade, a small yellow flame, on a chain
import { writeFileSync } from 'node:fs';
import { paint7 } from '../src/art/anew_solid';
import { V, bench, ramp7 } from '../src/art/items_bench';
import type { V3 } from '../src/art/items_bench';
import { Drift } from '../src/art/portal_drift';
import { PNG } from './portal_png';
import { encodePng } from './png.mjs';
import { paintWithoutCanvas } from '../tests/helpers';
paintWithoutCanvas();
type C = readonly number[];
const W = 110, H = 144, OUT = 'tools/portal_views';
const h3 = (a: number, b: number, c: number): number => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
const vn = (x: number, y: number, s: number): number => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, k = (t: number): number => t * t * (3 - 2 * t), L = (a: number, b: number, t: number): number => a + (b - a) * t; return L(L(h3(i, j, s), h3(i + 1, j, s), k(u)), L(h3(i, j + 1, s), h3(i + 1, j + 1, s), k(u)), k(v)); };
class Pic { readonly d: Uint8Array; constructor(readonly w = W, readonly h = H) { this.d = new Uint8Array(w * h * 4); }
  put(x: number, y: number, c: C, a = 255): void { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d.set([c[0], c[1], c[2], a], (y * this.w + x) * 4); }
  save(n: string): void { writeFileSync(`${OUT}/${n}.png`, encodePng(this.w, this.h, Buffer.from(this.d.buffer))); } }

// --- 8 ---
{
  const p = new Pic(), RED: C[] = [[34, 18, 52], [58, 26, 62], [92, 36, 66], [134, 50, 62], [178, 70, 56], [218, 102, 60], [244, 146, 82], [255, 192, 122], [255, 226, 168]];
  const mid = (y: number): number => 57 + 3.5 * Math.sin(y * 0.035 + 0.8), half = (y: number): number => 25 - 15.5 * (y / H) ** 0.85;
  // (the beds of the rock: each so thick, each so far out)
  const beds: [number, number, number][] = []; for (let y = -30, i = 0; y < H + 40; i++) { const t = 3 + 13 * h3(i, 1, 2) ** 1.7; beds.push([y, t, h3(i, 2, 2)]); y += t; }
  const bed = (y: number): [number, number, number] => { let k = 0; while (k < beds.length - 1 && beds[k + 1][0] <= y) k++; return [k, y - beds[k][0], beds[k][1]]; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    // (between them the light: a pale sky, far mesas in haze, and down there the dark)
    const g = y + 5 * (vn(x * 0.09, y * 0.05, 3) - 0.5); let c: C = g < 24 ? [255, 238, 198] : g < 46 ? [255, 224, 168] : g < 66 ? [252, 200, 136] : g < 82 ? [236, 160, 118] : g < 95 ? [196, 114, 116] : g < 108 ? [142, 78, 112] : g < 122 ? [94, 52, 98] : [60, 34, 78];
    const mesa = 71 - 9 * Math.max(0, 1 - Math.abs(x - 50) / 9) ** 0.3 - 5 * Math.max(0, 1 - Math.abs(x - 66) / 7) ** 0.3; if (y > mesa && y < 86) c = y < mesa + 1.5 ? [250, 184, 134] : [218, 134, 116];
    for (const s of [-1, 1]) {
      const lean = s * (x - mid(y)) * 0.1, [k, into, thick] = bed(y + lean + 2.4 * (vn(x * 0.11, y * 0.06, 5 + s) - 0.5)), e = mid(y) + s * (half(y) + (beds[k][2] - 0.5) * 5 + 1.6 * (vn(y * 0.3, s * 3, 7) - 0.5)), d = s * (x + 0.5 - e);
      if (d < 0) continue;
      // (the left wall lies in the shade, light only on the lips of its beds; the right one has the sun. Each breaks into faces: pillars that stand before one another)
      const g0 = Math.floor(k / 3 + 0.6 * s), col = (d + 7 * vn(y * 0.035, s * 2, 11) + 6 * h3(g0, s, 19)) / (9 + 9 * h3(g0, s, 18)), f = Math.floor(col), u = col - f, face = h3(f, g0 + s * 40, 13), crack = u < 0.07 && h3(f, g0, 14) > 0.35 || vn(x * 0.42, y * 0.05, 17) > 0.88;
      let t = s > 0 ? 5.4 + 1.6 * (face - 0.4) - 0.05 * d - (y > 100 ? (y - 100) * 0.055 : 0) : 2.7 + 1.1 * (face - 0.5) - 0.02 * d - (y > 90 ? (y - 90) * 0.03 : 0);
      t += (beds[k][2] - 0.5) * 1.3; if (into < 1.2 && thick > 4.5) t += s > 0 ? 1.7 : 2.1; else if (into > thick - 1.4 && thick > 4.5) t -= 1.4; if (Math.floor(vn(x * 0.07, y * 0.4, 27) * 5) % 2) t -= 0.45; if (crack) t -= 1.3; if (d < 2.2) t += s > 0 ? 1.4 : -0.6;
      c = RED[Math.max(0, Math.min(8, Math.round(t)))];
    }
    p.put(x, y, c);
  }
  // (the river: a thread, bent, brighter where it bends)
  for (let y = 98; y < H; y++) { const x = mid(y) - 0.5 + 3.4 * Math.sin(y * 0.2) * (0.5 + (y - 98) / 60), w = y < 112 ? 0 : y < 130 ? 1 : 2; for (let g = 0; g <= w; g++) p.put(x + g, y, g === 0 && Math.cos(y * 0.2) > 0 ? [226, 246, 240] : [120, 190, 206]); }
  // THE BRIDGE: planks on two ropes, a hand rope on each side, hung with short ties; it sags, and one plank is gone
  const y0 = 62, L = mid(y0) - half(y0) - 5, R = mid(y0) + half(y0) + 5, at = (x: number, sag: number, a: number, b: number): number => { const u = (x - L) / (R - L); return a + (b - a) * u + sag * 4 * u * (1 - u); };
  for (let x = Math.round(L); x <= R; x++) {
    const f = at(x, 9, 64, 60), far = at(x, 8, 52, 48), near = at(x, 10, 55, 51), i = Math.floor((x - L) / 3.2), gone = i === 9;
    p.put(x, far, [122, 66, 64]); if (i % 3 === 0 && Math.floor((x - L) / 3.2 - 0.34) < i) for (let y = far; y < f; y++) p.put(x, y, [122, 66, 64]);
    if (!gone) { p.put(x, f - 1, [120, 62, 56]); p.put(x, f, (x - L) % 3.2 < 1 ? [58, 26, 48] : [206, 142, 92]); p.put(x, f + 1, (x - L) % 3.2 < 1 ? [44, 20, 44] : [148, 86, 66]); p.put(x, f + 2, [52, 24, 50]); } else p.put(x, f + 1, [84, 42, 54]);
    p.put(x, near, [70, 34, 54]); p.put(x, near + 1, [48, 22, 48]); if (i % 3 === 1 && Math.floor((x - L) / 3.2 - 0.34) < i) for (let y = near; y < f + 1; y++) p.put(x, y, [58, 28, 50]);
  }
  for (const [x, a, b] of [[L, 48, 68], [R, 44, 64]]) for (let y = a; y < b; y++) { p.put(x, y, [214, 150, 96]); p.put(x + 1, y, [134, 74, 62]); p.put(x + 2, y, [66, 32, 50]); }
  p.save('8');
}

// --- 9 ---
{
  const p = new Pic(), SKY: C[] = [[38, 74, 96], [52, 98, 110], [72, 124, 122], [98, 152, 134], [130, 180, 148], [166, 206, 164], [202, 228, 186]], mx = 63, my = 38;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const r = Math.hypot(x - mx, (y - my) * 0.94) + 9 * (vn(x * 0.055, y * 0.13, 21) - 0.5) + 4 * (vn(x * 0.13, y * 0.3, 22) - 0.5), k = r < 23 ? 6 : r < 32 ? 5 : r < 44 ? 4 : r < 58 ? 3 : r < 74 ? 2 : r < 92 ? 1 : 0, m = Math.hypot(x - mx, y - my);
    p.put(x, y, m < 17.5 ? (m > 16.4 || vn(x * 0.16, y * 0.16, 23) > 0.66 ? [224, 240, 204] : [246, 252, 228]) : y > 84 && k < 5 ? SKY[Math.min(6, k + (vn(x * 0.05, y * 0.2, 25) > 0.45 ? 1 : 0))] : SKY[k]);
  }
  /** A fir: its foot, how high, how broad; three tones. */
  const fir = (x: number, y: number, h: number, w: number, c: C[], s: number): void => { for (let i = 0; i < h; i++) { const u = i / h, tier = (u * 7) % 1, b = (w * (0.1 + 0.9 * u) * (0.55 + 0.55 * tier)) / 2; for (let g = -Math.ceil(b) - 1; g <= Math.ceil(b) + 1; g++) { const j = (h3(Math.round(x + g), i >> 1, s) - 0.5) * 3; if (Math.abs(g) < b + j) p.put(x + g, y - h + i + Math.abs(g) * 0.35, tier < 0.22 && g > 0 && Math.abs(g) < b * 0.9 ? c[2] : g > b * 0.35 ? c[1] : c[0]); } } };
  for (let i = 0; i < 12; i++) fir(-2 + i * 10.4 + 5 * h3(i, 1, 31), 122, 26 + 16 * h3(i, 2, 31), 15, [[50, 98, 108], [60, 112, 116], [84, 138, 126]], i);
  // THE DEAD TREE: twisted, bare, each limb parting in two; the moon on its right side
  const limb = (x: number, y: number, a: number, l: number, w: number, n: number, s: number): void => {
    let X = x, Y = y, A = a; for (let i = 0; i < l; i++) { A += (vn(i * 0.12, s, 41) - 0.5) * 0.16; X += Math.cos(A); Y -= Math.sin(A); const r = w * (1 - 0.45 * (i / l)); for (let g = -r; g <= r; g += 0.5) p.put(X + g * Math.sin(A), Y + g * Math.cos(A), g > r * 0.45 && r > 0.8 ? [112, 150, 138] : g > 0.1 * r && r > 1.6 ? [46, 58, 82] : [18, 20, 42]); }
    if (n > 0) { limb(X, Y, A + 0.42 + 0.3 * h3(s, 1, 43), l * (0.62 + 0.2 * h3(s, 2, 43)), w * 0.58, n - 1, s * 2.3 + 1); limb(X, Y, A - 0.46 - 0.3 * h3(s, 3, 43), l * (0.58 + 0.24 * h3(s, 4, 43)), w * 0.55, n - 1, s * 2.3 + 2); if (h3(s, 5, 43) > 0.55) limb(x + (X - x) * 0.55, y + (Y - y) * 0.55, a + (h3(s, 6, 43) > 0.5 ? 0.9 : -0.9), l * 0.5, w * 0.34, n - 2, s * 3.1 + 3); }
  };
  limb(46, 130, 1.46, 43, 6.6, 4, 7.7); limb(50, 96, 0.72, 24, 2.6, 3, 3.1); limb(45, 104, 2.5, 17, 2.1, 2, 5.4);
  for (let i = 0; i < 9; i++) fir(-4 + i * 14.5 + 6 * h3(i, 1, 33), 150, 38 + 14 * h3(i, 2, 33), 22, [[20, 42, 66], [28, 56, 76], [48, 86, 96]], 20 + i);
  for (const [x, h, w] of [[4, 40, 30], [30, 30, 26], [57, 34, 28], [84, 52, 40], [108, 40, 30]]) fir(x, 156, h + 8, w, [[10, 22, 42], [14, 30, 52], [30, 58, 74]], 50 + x);
  p.save('9');
  // THE STAG'S EYE: gold, long, its slit lying down as a deer's does; the lids dark; it opens, looks at him, is shut again
  const EYES = 6, EW = 30, EH = 18, e = new Pic(EW * EYES, EH), open = [0.16, 0.42, 0.75, 1, 1, 1], turn = [0, 0, 0, 0, -2, 2];
  for (let n = 0; n < EYES; n++) for (let y = 0; y < EH; y++) for (let x = 0; x < EW; x++) {
    const X = x + 0.5 - EW / 2, Yy = y + 0.5 - EH / 2 + X * 0.1, a = 6.4 * open[n] * Math.sqrt(Math.max(0, 1 - (X / 12.5) ** 2)), up = Yy < 0 ? a : a * 0.8; if (Math.abs(X) > 12.5) continue;
    if (Math.abs(Yy) < up) { const r = Math.hypot((X - turn[n]) / 7.4, Yy / 6.6), slit = Math.abs(Yy + 0.2) < 1.7 * open[n] && Math.abs(X - turn[n]) < 4.8; e.put(n * EW + x, y, slit ? [24, 8, 22] : Math.hypot(X - turn[n] + 3.4, Yy + 2.6) < 1.3 && open[n] > 0.5 ? [255, 255, 236] : r < 0.45 ? [255, 236, 150] : r < 0.75 ? [255, 206, 88] : r < 1.02 ? [240, 160, 48] : [170, 84, 36]); }
    else if (Math.abs(Yy) < up + 1.6) e.put(n * EW + x, y, Yy < 0 ? [8, 10, 26] : [92, 62, 44]);
  }
  writeFileSync(`${OUT}/9_eye.png`, encodePng(e.w, e.h, Buffer.from(e.d.buffer)));
}

// --- 14 ---
{
  const old = PNG.read(process.argv[2] ?? `${OUT}/14.png`), p = new Pic();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let sx = x; if (y < 44 && x > 37 && x < 47) sx = x - 9; if (y >= 40 && y < 69 && x > 31 && x < 52) sx = x + 20; p.put(x, y, old.at(sx, y)); }
  const BRASS = ramp7('#241018', '#4c2418', '#86481e', '#c07c2c', '#e8b04c', '#ffdc88', '#fff8d8'), d = new Drift((a, b, c) => V(a, b, c)), g = d.stuff(BRASS, true), inner = d.s.told(ramp7('#c07830', '#d89040', '#ecb058', '#f8cc78', '#ffe09a', '#ffeebc', '#fff8dc')), B = 160, cx = 42;
  d.s.b.sun = 0.6; d.s.b.below = { from: [0, -0.9, 0.3] as unknown as V3, k: 0.4 };
  // (from below: the bowl for the oil, the burner; then room for glass and flame; the shade; its two arms up to the ring)
  d.rings(g, [[-30, 1.2, 1.2], [-28, 3, 3], [-26, 7, 7], [-21, 8.4, 8.4], [-17, 6.6, 6.6], [-15, 3.6, 3.6], [-12.5, 3.8, 3.8], [-12, 2.6, 2.6]], 12);
  d.rings(g, [[4, 17.5, 17.5], [5.4, 17.8, 17.8], [10, 11.4, 11.4], [14.5, 6, 6], [16.4, 5, 5], [16.6, 3.6, 3.6]], 14); d.rings(inner, [[3.6, 16.4, 16.4], [4.4, 15, 15]], 14);
  for (const s of [-1, 1]) d.limb(g, [[s * 6.4, -18, 0, 0.9], [s * 12.6, -12, 0, 1], [s * 14.4, 0, 0, 1], [s * 11.4, 14, 0, 1], [s * 4, 25, 0, 1], [0, 28, 0, 1]], 5);
  const { px } = paint7(d.s.b, bench(1, B / 2, B / 2, B), [], B, B, null, null, undefined, [-0.42, 0.62, 0.66]), oy = 52;
  const has = (x: number, y: number): number => { const q = ((y - oy + B / 2) * B + (x - cx + B / 2)) * 4; return px.d[q + 3] ? q : -1; };
  // (its glass, seen only by its edges and one streak; the flame in it, small and yellow; what it throws on the wall round it)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const r = Math.hypot(x - cx, (y - oy - 6) * 1.1), o = (y * W + x) * 4; if (y > 38 && r < 34) { const k = r < 17 ? 0.34 : r < 25 ? 0.2 : 0.1; for (let j = 0; j < 3; j++) p.d[o + j] = Math.round(p.d[o + j] * (1 - k) + [255, 206, 118][j] * k); } }
  for (let y = 0; y < 26; y += 5) for (const [a, b] of [[0, 0], [0, 1], [0, 2], [1, 0], [1, 3], [-1, 0], [-1, 3], [0, 4]]) p.put(cx + a, y - 1 + b, a < 0 ? [255, 220, 136] : a ? [134, 72, 30] : b === 1 || b === 2 ? [40, 18, 30] : [192, 124, 44]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = has(x, y); if (q >= 0) p.put(x, y, [px.d[q], px.d[q + 1], px.d[q + 2]]); }
  for (let y = 48; y < 65; y++) { const u = (y - 48) / 16, w = 3 + 2.6 * Math.sin(Math.PI * Math.min(1, u * 0.95 + 0.05)); for (let g2 = -Math.round(w); g2 <= Math.round(w); g2++) { const e = Math.abs(g2) >= Math.round(w) - 0; if (e) p.put(cx + g2, y, g2 < 0 ? [255, 250, 228] : [214, 178, 134]); else if (g2 === -Math.round(w) + 1 && y % 7 < 4) p.put(cx + g2, y, [255, 244, 210]); else p.put(cx + g2, y, [150, 92, 72]); } }
  for (let y = 53; y < 65; y++) { const u = (y - 53) / 11, w = 2.5 * Math.sin(Math.PI * u ** 0.75) + (u > 0.9 ? 0.4 : 0); for (let g2 = -Math.round(w); g2 <= Math.round(w); g2++) p.put(cx + g2, y, Math.abs(g2) < w - 1 && u > 0.35 ? [255, 255, 232] : u < 0.3 ? [255, 206, 84] : [255, 232, 130]); }
  p.save('14');
}
