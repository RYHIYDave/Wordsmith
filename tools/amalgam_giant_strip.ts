// THE GIANT AMALGAMATION'S MOVES, some frames of each in one row:  npx tsx tools/amalgam_giant_strip.ts <out dir> <move,move> <view> [flat]
import { writeFileSync } from 'node:fs';
import * as G from '../src/art/amalgam_giant';
import { AG_MOVES, agAt, entersAt } from '../src/art/amalgam_giant_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
declare const process: { argv: string[] };
const [, , dir, moves, view, flat] = process.argv;
export const SHOWN: Record<string, readonly number[]> = { attack: [27, 32, 47, 50, 53, 55, 59, 62, 65], rain: [8, 18, 27, 32, 42, 44, 52], floorArms: [10, 16, 30, 38, 40, 44, 51, 63, 69, 75], devour: [24, 38, 44, 50, 61, 66, 82], burst: [4, 9, 13, 17, 18, 24, 34, 37, 42], die: [28, 35, 38, 41, 45, 49, 53, 57, 61, 66, 72, 80, 91], idle: [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9], rise: [0, 0.4, 0.8, 1.1, 1.35, 1.6, 1.95, 2.2, 2.9, 3.98, 4.1, 4.2], down: [0, 0.13, 0.4, 0.64], heave: [0, 0.5, 0.6, 0.95, 1.19], walk: [0, 0.12, 0.24, 0.37, 0.5, 0.62, 0.75, 0.87] };
const C = G.AG_CANVAS, CW = 460, CH = 430, OX = C.ax - 195, OY = C.ay - 310;
for (const m of moves.split(',')) {
  const fs = SHOWN[m], W = CW * fs.length, o = Buffer.alloc(W * CH * 4);
  for (let i = 0; i < W * CH; i++) o.set(flat ? [200, 200, 205, 255] : [42, 41, 52, 255], i * 4);
  const short: string[] = [];
  (globalThis as { __agShort?: string[] }).__agShort = short;
  fs.forEach((f, n) => {
    const d = G.paintAg(['rise', 'down', 'heave'].includes(m) ? entersAt(m, f) : agAt(m, f), EIGHT_VIEW[view as 'front'], !!flat).px.d;
    let cut = false;
    for (let y = 0; y < C.h; y++) for (let x = 0; x < C.w; x++) {
      const i = (y * C.w + x) * 4, X = x - OX, Y = y - OY;
      if (!d[i + 3]) continue;
      if (X < 0 || Y < 0 || X >= CW || Y >= CH) { cut = true; continue; }
      o.set(flat ? [30, 26, 50, 255] : d.subarray(i, i + 4), (Y * W + n * CW + X) * 4);
    }
    if (cut || short.length) console.log(m, f, cut ? 'over its cell' : '', short.splice(0).join(' '));
  });
  writeFileSync(`${dir}/strip_${m}.png`, encodePng(W, CH, o));
  void AG_MOVES;
}
