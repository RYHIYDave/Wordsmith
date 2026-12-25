// THE MIST ROUND THE CELL ROW (godot/scripts/row_anew.gd): a few long calm billows, one behind the other, four tones, closed on itself both ways: one picture
// of a byte a dot, laid end to end under the row and slid (no sums on the phone).   npx tsx tools/turnkey_mist_bake.ts
import { writeFileSync } from 'node:fs';
import { h2 } from '../src/art/solid/shapes';
import { encodeGrey } from './png_grey';

const W = 1024, H = 640, ROWS = 4, D = new Uint8Array(W * H).fill(10);
for (let r = -1; r <= ROWS; r++) {
  const k = ((r % ROWS) + ROWS) % ROWS, y0 = (r * H) / ROWS;
  const wave = (x: number, s: number, ks: number[], fall: number): number => ks.reduce((q, n, i) => q + Math.sin((x / W) * Math.PI * 2 * n + h2(k, n, s) * 6.28) * fall ** i, 0);
  for (let x = 0; x < W; x++) {
    const X = x & ~1, top = Math.round((y0 + 34 * wave(X, 3, [1, 2, 3], 0.62) + 5 * wave(X, 5, [7, 11], 0.7)) / 2) * 2;
    const crest = Math.max(0, Math.round((5 + 7 * wave(X, 7, [2, 3, 5], 0.8)) / 2) * 2), light = crest + 14 + Math.round((10 + 9 * wave(X, 9, [1, 3, 4], 0.7)) / 2) * 2, mid = light + 40 + Math.round((14 * wave(X, 11, [2, 5], 0.6)) / 2) * 2;
    for (let y = top; y < top + H / ROWS + 130; y++) { const d = y - top; D[(((y % H) + H) % H) * W + x] = d < crest ? 40 : d < light ? 30 : d < mid ? 20 : 10; }
  }
}
writeFileSync('godot/assets/yard_anew/mist.png', encodeGrey(W, H, D));
