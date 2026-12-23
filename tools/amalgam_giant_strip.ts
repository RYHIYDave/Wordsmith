// THE GIANT AMALGAMATION'S MOVES, some frames of each in one row:  npx tsx tools/amalgam_giant_strip.ts <out dir> <move,move> <view> [flat]
import { writeFileSync } from 'node:fs';
import * as G from '../src/art/amalgam_giant';
import { AG_MOVES, agAt } from '../src/art/amalgam_giant_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
declare const process: { argv: string[] };
const [, , dir, moves, view, flat] = process.argv;
export const SHOWN: Record<string, readonly number[]> = { fan: [0, 7, 14, 29, 32, 54, 78], rain: [0, 11, 18, 30, 42, 44, 56], floorArms: [0, 10, 16, 28, 38, 40, 52], devour: [0, 24, 36, 38, 52, 66, 82], burst: [0, 6, 12, 16, 18, 30, 45], falls: [14, 28, 33, 38, 44, 52, 72] };
const C = G.AG_CANVAS, CW = 460, CH = 430, OX = C.ax - 195, OY = C.ay - 310;
for (const m of moves.split(',')) {
  const fs = SHOWN[m], W = CW * fs.length, o = Buffer.alloc(W * CH * 4);
  for (let i = 0; i < W * CH; i++) o.set(flat ? [200, 200, 205, 255] : [42, 41, 52, 255], i * 4);
  const short: string[] = [];
  (globalThis as { __agShort?: string[] }).__agShort = short;
  fs.forEach((f, n) => {
    const d = G.paintAg(agAt(m, f), EIGHT_VIEW[view as 'front'], !!flat).px.d;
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
