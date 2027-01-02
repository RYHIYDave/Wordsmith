// Pictures of the Brawler's blows while they are being drawn: rows of them on one ground, one scale.
import fs from 'node:fs';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
import type { Px } from '../../src/engine/px';
export interface Cell { px: Px; ax: number; ay: number }
/** Rows of cells, `k` screen dots to a dot; each cell `box` (left, up, right, down of the floor point). */
export function sheet(out: string, rows: readonly (readonly Cell[])[], k: number, box: readonly [number, number, number, number], bg: readonly number[] = [120, 116, 130], floor = true): void {
  const w = box[2] - box[0], h = box[3] - box[1], W = w * k * Math.max(...rows.map((r) => r.length)), H = h * k * rows.length, buf = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) { buf[i * 4] = bg[0]; buf[i * 4 + 1] = bg[1]; buf[i * 4 + 2] = bg[2]; buf[i * 4 + 3] = 255; }
  rows.forEach((r, j) => r.forEach((c, i) => {
    for (let y = 0; y < h * k; y++) for (let x = 0; x < w * k; x++) {
      const xx = c.ax + box[0] + Math.floor(x / k), yy = c.ay + box[1] + Math.floor(y / k), o = ((j * h * k + y) * W + i * w * k + x) * 4;
      if (xx < 0 || yy < 0 || xx >= c.px.w || yy >= c.px.h) continue;
      const q = (yy * c.px.w + xx) * 4, a = c.px.d[q + 3] / 255, f = floor && yy === c.ay && xx % 6 === 0 ? 24 : 0;
      for (let n = 0; n < 3; n++) buf[o + n] = Math.round(c.px.d[q + n] * a + (bg[n] + f) * (1 - a));
      if (x === 0 || y === 0) for (let n = 0; n < 3; n++) buf[o + n] = Math.round(buf[o + n] * 0.9);
    }
  }));
  fs.writeFileSync(out, encodePng(W, H, buf));
  console.log(`${out}: ${W} x ${H}`);
}
