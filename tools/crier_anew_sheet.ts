// THE CRIER'S STILLS, one dot to a dot, for tools/crier_anew_sheet.py:  npx tsx tools/crier_anew_sheet.ts <out dir>
// today.png and new.png: standing, eight sides, cells of 200 by 180, his floor point at (112, 148); flat.png: rows of his outline in one colour, standing,
// marching, the shout and the call, cells of 340 by 290, his floor point at (170, 232).
import { writeFileSync } from 'node:fs';
import { CN_CANVAS as C, paintCn } from '../src/art/crier_anew';
import { CN_MOVES, frameOf } from '../src/art/crier_anew_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { CR_ACT_CANVAS as A, crierActionMob } from '../src/art/crier_action';
import { paintMobOn } from '../src/art/new_mobs3';
import { stage } from '../src/art/skin';
import { encodePng } from './png.mjs';
const ROUND = ['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side'] as const;
type Pic = { d: Uint8ClampedArray; w: number; ax: number; ay: number };
const sheet = (name: string, rows: Pic[][], W: number, H: number, FX: number, FY: number, flat: boolean): void => {
  const n = rows[0].length, o = Buffer.alloc(W * n * H * rows.length * 4);
  rows.forEach((r, ri) => r.forEach((p, k) => {
    let y0 = 1e9, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const X = x - FX + p.ax, Y = y - FY + p.ay;
      if (X < 0 || Y < 0 || X >= p.w) continue;
      const i = (Y * p.w + X) * 4, q = ((ri * H + y) * W * n + k * W + x) * 4;
      if (!p.d[i + 3]) continue;
      y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      for (let c = 0; c < 4; c++) o[q + c] = flat ? 232 : p.d[i + c];
      if (flat) o[q + 3] = 255;
    }
    console.log(name, ri, ROUND[k], 'high', y1 - y0 + 1);
  }));
  writeFileSync(`${process.argv[2]}/${name}.png`, encodePng(W * n, H * rows.length, o));
};
const now = (l: string, i: number, v: (typeof ROUND)[number]): Pic => ({ d: paintCn(frameOf(CN_MOVES[l], i), EIGHT_VIEW[v]).px.d, w: C.w, ax: C.ax, ay: C.ay });
sheet('new', [ROUND.map((v) => now('idle', 0, v))], 200, 180, 112, 148, false);
sheet('today', [ROUND.map((v) => ({ d: paintMobOn(crierActionMob(), 'stand', 0, stage(EIGHT_VIEW[v], A.ax, A.ay, A)).px.d, w: A.w, ax: A.ax, ay: A.ay }))], 200, 180, 112, 148, false);
sheet('flat', [ROUND.map((v) => now('idle', 0, v)), ROUND.map((v) => now('walk', 2, v)), ROUND.map((v) => now('shout', 52, v)), ROUND.map((v) => now('crowd', 48, v))], 340, 290, 170, 232, true);
