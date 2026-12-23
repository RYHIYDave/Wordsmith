// WHAT THE PRINCE PAINTED ANEW SENDS OUT, BAKED (src/art/prince_anew_fx.ts):  npx tsx tools/prince_anew_fx_bake.ts     Makes godot/assets/monsters/prince_anew_fx.
// `look=<png>`: a sheet to look at, nothing baked.
import { writeFileSync } from 'node:fs';
import * as F from '../src/art/prince_anew_fx';
import { Px } from '../src/engine/px';
import { cellOf, writeInk } from './ink_sheets';
import type { Cell } from './ink_sheets';
import { encodePng } from './png.mjs';
const look = process.argv.find((a) => a.startsWith('look='))?.slice(5);
if (look) {
  const list = [...[3, 14, 25, 26, 27, 28, 29, 31].map((i) => F.ringAt(i / 15)), ...Array.from({ length: F.MASK_N }, (_, i) => F.flungAt(i)), ...Array.from({ length: F.BURST_N }, (_, i) => F.burstAt(i)), ...Array.from({ length: F.DUST_KINDS * F.DUST_N }, (_, i) => F.dustAt((i / F.DUST_N) | 0, i % F.DUST_N)), ...Array.from({ length: F.WISP_N }, (_, i) => F.wispAt(i))];
  const W = 1620, pos: number[][] = [];
  let x = 0, y = 0, row = 0;
  for (const p of list) { if (x + p.w > W) { x = 0; y += row; row = 0; } pos.push([x, y]); x += p.w; row = Math.max(row, p.h); }
  const H = y + row, d = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) d.set([34, 32, 46, 255], i * 4);
  list.forEach((p: Px, n) => { for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) if (p.d[(j * p.w + i) * 4 + 3]) d.set(p.d.subarray((j * p.w + i) * 4, (j * p.w + i) * 4 + 4), ((pos[n][1] + j) * W + pos[n][0] + i) * 4); });
  writeFileSync(look, encodePng(W, H, d));
} else {
  const cells: Cell[] = [], at: Record<string, number[]> = {};
  const list = (name: string, n: number, make: (i: number) => Px, ax: number, ay: number): void => { at[name] = Array.from({ length: n }, (_, i) => { cells.push(cellOf(make(i), ax, ay)); return cells.length - 1; }); };
  list('ring', F.RING_N, (i) => F.ringAt(i / 15), F.RING_CANVAS.ax, F.RING_CANVAS.ay);
  list('mask', F.MASK_N, F.flungAt, 28, 28);
  list('burst', F.BURST_N, F.burstAt, 55, 62);
  list('dust', F.DUST_KINDS * F.DUST_N, (i) => F.dustAt((i / F.DUST_N) | 0, i % F.DUST_N), F.DUST_CANVAS.w / 2, F.DUST_CANVAS.h - 2);
  list('wisp', F.WISP_N, F.wispAt, 14, 16);
  console.log(writeInk('prince_anew_fx', cells, { pics: at }));
}
