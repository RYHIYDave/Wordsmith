// A SHEET OF PICTURES of the Ranger drawn large: rows of cut-outs side by side on a floor, so many times enlarged. Used by the other tools here.
import fs from 'node:fs';
import type { Px } from '../../src/engine/px';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
export type Floor = readonly [number, number, number] | null;
export const FLOORS: Record<string, Floor> = { clear: null, dark: [38, 34, 52], pale: [150, 144, 140], red: [104, 40, 44], grey: [88, 86, 96], white: [226, 224, 220] };
export interface Cell { px: Px; floor?: Floor; /** the cut, if not the common one */ box?: readonly [number, number, number, number] }
export function boxOf(cells: readonly Px[], pad = 3): [number, number, number, number] {
  let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
  for (const p of cells) for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[(y * p.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return [Math.max(0, x0 - pad), Math.max(0, y0 - pad), x1 + pad + 1, y1 + pad + 1];
}
export function sheet(out: string, rows: readonly (readonly Cell[])[], k: number, box?: readonly [number, number, number, number]): void {
  const b = box ?? boxOf(rows.flat().map((c) => c.px)), w = b[2] - b[0], h = b[3] - b[1], C = Math.max(...rows.map((r) => r.length)), W = w * k * C, H = h * k * rows.length, buf = Buffer.alloc(W * H * 4);
  rows.forEach((r, j) => r.forEach((c, i) => {
    const f = c.floor === undefined ? FLOORS.grey : c.floor;
    for (let y = 0; y < h * k; y++) for (let x = 0; x < w * k; x++) {
      const X = b[0] + Math.floor(x / k), Y = b[1] + Math.floor(y / k), o = ((j * h * k + y) * W + i * w * k + x) * 4, inn = X < c.px.w && Y < c.px.h, q = (Y * c.px.w + X) * 4, a = inn ? c.px.d[q + 3] / 255 : 0;
      for (let z = 0; z < 3; z++) buf[o + z] = f ? Math.round((inn ? c.px.d[q + z] : 0) * a + f[z] * (1 - a)) : c.px.d[q + z];
      buf[o + 3] = f ? 255 : inn ? c.px.d[q + 3] : 0;
    }
  }));
  fs.writeFileSync(out, encodePng(W, H, buf));
  console.log(`${out}: ${W} x ${H}, a cell ${w} x ${h}`);
}
/** A picture as one flat black shape. */
export function black(p: Px, c: readonly [number, number, number] = [12, 10, 26]): Px { for (let i = 0; i < p.w * p.h; i++) if (p.d[i * 4 + 3]) { p.d[i * 4] = c[0]; p.d[i * 4 + 1] = c[1]; p.d[i * 4 + 2] = c[2]; p.d[i * 4 + 3] = 255; } return p; }
