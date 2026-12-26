// LEVEL 25, WHO LOOKS OUT: THE WARPED WORDSMITH. He has no stone of his own; when the wheel has gone the wrong way round and stands pink, a burning finger writes his great rune on the light, from
// inside, as on a window pane.  HIS RUNE and his colours: art/wsboss at 4fcc52135 (src/art/wsboss_signs.ts, `word`: an upright stem with two short arms that slant down to the right).
//   npx tsx tools/portal_great/25_wordsmith.ts <out.png>    W wide; one under another, each HIGH high, the wheel's middle in its middle (the wheel's own plane):
//     the rune: r: when each dot is written (1 to 250), g: how hot (1 to 7), b: how early it runs, melting;  his hand, three pictures, the tip of the finger in the picture's middle
import { writeFileSync } from 'node:fs';
import { paint7 } from '../../src/art/anew_solid';
import { V, bench, ramp7 } from '../../src/art/items_bench';
import type { V3 } from '../../src/art/items_bench';
import { Drift } from '../../src/art/portal_drift';
import { encodePng } from '../png.mjs';
import { paintWithoutCanvas } from '../../tests/helpers';
paintWithoutCanvas();
const W = 144, HIGH = 160, PARTS = 4, B = 240, out = new Uint8Array(W * HIGH * PARTS * 4);
const h3 = (a: number, b: number, c: number): number => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
const wave = (x: number, s: number): number => { const i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); return h3(i, s, 7) * (1 - k) + h3(i + 1, s, 7) * k; };
/** HIS RUNE, in dots about the wheel's middle (down is +): the stem from above down; each arm from the stem out. How long he lifts his finger between two: `LIFT`. */
export const STROKES: [number, number, number, number][] = [[-15, -47, -13, 48], [-15, -46, 27, -13], [-14, -12, 27, 21]];
const LIFT = 26, long = STROKES.map(([a, b, c, d]) => Math.hypot(c - a, d - b)), all = long.reduce((a, b) => a + b, 0) + LIFT * (STROKES.length - 1);
console.log('when each stroke begins and ends:', JSON.stringify(STROKES.map((_, i) => { const a = long.slice(0, i).reduce((p, q) => p + q, 0) + LIFT * i; return [+(a / all).toFixed(3), +((a + long[i]) / all).toFixed(3)]; })));
for (let y = 0; y < HIGH; y++) for (let x = 0; x < W; x++) {
  const X = x + 0.5 - W / 2, Y = y + 0.5 - HIGH / 2; let best = 0, hot = 0, run = 0, from = 0;
  STROKES.forEach(([a, b, c, d], i) => {
    const L = long[i], tx = (c - a) / L, ty = (d - b) / L, u0 = (X - a) * tx + (Y - b) * ty, u = Math.max(0, Math.min(L, u0)), off = (X - a) * -ty + (Y - b) * tx + 1.6 * Math.sin(u * 0.13 + i * 2), over = Math.abs(u0 - u);
    // (a finger's breadth, heavier where it began, uneven; its edge torn)
    const w = 6.2 * (0.86 + 0.24 * wave(u / 9, i * 3) + 0.18 * Math.max(0, 1 - u / 12) - 0.22 * Math.max(0, (u - L + 12) / 12)), r = Math.hypot(off, over) / w + (wave(u / 2.4, i * 3 + (off > 0 ? 1 : 2)) - 0.5) * 0.2;
    // (what melts runs down from under it: here and there a thread)
    const h = r < 0.34 ? 7 : r < 0.62 ? 6 : r < 0.86 ? 5 : r < 1.06 ? 4 : r < 1.45 ? 2 : r < 2 ? 1 : 0;
    if (h > hot) { hot = h; best = from + u; run = 0; }
    from += L + LIFT;
  });
  if (hot) out.set([Math.max(1, Math.min(250, Math.round((best / all) * 240 + 4 - (hot < 3 ? 0 : 0)))), hot, run, 255], (y * W + x) * 4);
}
for (const [x0, y0, l, u] of [[-13, 50, 15, 0.42], [-16, 30, 11, 0.36], [20, -10, 17, 0.7], [27, -7, 9, 0.72], [18, 22, 21, 0.98], [26, 26, 12, 1], [2, -28, 12, 0.6], [4, 8, 10, 0.92]]) for (let k = 0; k < l; k++) for (let g = -1; g <= 1; g++) {
  const x = Math.round(x0 + g + W / 2), y = Math.round(y0 + k + HIGH / 2), o = (y * W + x) * 4, h = g === 0 ? (k > l - 4 ? 6 : 5) : k > l - 4 ? 5 : 3; if (y < HIGH && out[o + 1] < h) out.set([Math.min(250, Math.round(u * 240)), h, 60 + k * 10, 255], o);
}
// HIS HAND, from behind the pane: burnt, the finger's tip alight
const CHAR = ramp7('#0a0510', '#140a16', '#24121e', '#3a1e28', '#583432', '#805444', '#b88c70'), HOT = ramp7('#4a0c40', '#8a1258', '#cc246e', '#ff4f8a', '#ff8c7a', '#ffc878', '#fff4c0'), FIRE = ramp7('#e0442a', '#ff7a30', '#ffae40', '#ffd468', '#ffeb9c', '#fff8d0', '#ffffff'), IRON = ramp7('#030309', '#0a0b18', '#141a2c', '#222c48', '#3c4e70', '#7088a8', '#d4e8fa');
for (let n = 0; n < 3; n++) {
  const d = new Drift((a, b, c) => V(a, b, c)), b = d.s.b; b.sun = 0.34; b.below = { from: [-0.5, 0.5, 0.35] as unknown as V3, k: 0.55 };
  const burnt = d.s.mat(CHAR, { low: CHAR.map((c, i) => [0, 1, 2].map((j) => Math.round(c[j] * 0.4 + HOT[Math.max(0, i - 1)][j] * 0.6))) as never, lows: 1, whole: 3 }), iron = d.s.metal(IRON, { low: HOT, lows: 1, whole: 3 }), fire = d.s.mat(FIRE, { low: FIRE.slice(2).concat(FIRE.slice(5)) as never, lows: 1, whole: 3 }), sway = (n - 1) * 1.2;
  // (the finger that writes, then the three shut in the palm, the thumb across them; the wrist in its iron, the arm going down into the deep)
  d.limb(burnt, [[0, 0, 0, 2.6], [5, -7, -6, 4.2], [12, -14, -12, 4.6], [17, -21, -14, 5.2], [25, -31, -20, 6.4]], 8);
  for (let i = 0; i < 3; i++) { const x = 26 + i * 7.5, y = -20 - i * 4.5; d.limb(burnt, [[x + 6, y - 14, -24, 6], [x - 1, y - 2, -14, 5.4 - i * 0.3], [x - 6, y - 7, -7, 4.8 - i * 0.3], [x - 4, y - 14, -8, 3.6]], 8); }
  d.limb(burnt, [[24, -44, -20, 6.4], [17, -36, -8, 5.2], [22, -28, -3, 4.4], [28, -26, -2, 2.8]], 8);
  d.limb(burnt, [[26, -30, -26, 10], [36, -42, -30, 15], [44, -52, -36, 12.5]], 9);
  d.limb(iron, [[42, -50, -34, 14.5], [50, -60, -42, 15.5]], 10); d.limb(iron, [[51, -61, -43, 13], [60, -72, -52, 14]], 10); d.limb(burnt, [[58, -70, -50, 11.5], [84, -104, -84, 13]], 9);
  // (cracks in it that glow, and the flame on the tip: tongues, no two pictures alike)
  for (const q of [[[4, -5, -1.4, 0.9], [9, -10, -7.5, 0.7]], [[13, -13, -7.6, 0.9], [18, -20, -9, 0.6]], [[33, -35, -15, 1], [38, -45, -16, 0.6]]]) d.limb(fire, q, 4);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + n, r = 2.4 + 1.4 * h3(i, n, 3), l = 7 + 11 * h3(i, n, 4), x = Math.cos(a) * r, y = Math.sin(a) * r * 0.8; d.limb(fire, [[x, y - 1, 2, 2.6], [x * 1.25 + sway * 0.4, y + l * 0.42, 3, 2.1], [x * 0.8 + sway, y + l, 2, 0.4]], 5); }
  const { px, z } = paint7(b, bench(1, B / 2, B / 2, B), [], B, B, null, null, undefined, [-0.42, 0.62, 0.66]);
  for (let y = 0; y < HIGH; y++) for (let x = 0; x < W; x++) { const q = (y + (B - HIGH) / 2) * B + x + (B - W) / 2; if (!px.d[q * 4 + 3]) continue; const e = z[q] > -34 ? 0 : z[q] > -48 ? 0.2 : z[q] > -64 ? 0.45 : 0.7; out.set([...[0, 1, 2].map((c) => Math.round(px.d[q * 4 + c] * (1 - e) + [54, 10, 40][c] * e)), 255], (((1 + n) * HIGH + y) * W + x) * 4); }
}
writeFileSync(process.argv[2], encodePng(W, HIGH * PARTS, Buffer.from(out.buffer)));
