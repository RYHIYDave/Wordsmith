// TODAY'S FLESHMANCER AND THE ONE PAINTED ANEW, each standing, his eight sides, one dot to a dot:  npx tsx tools/fleshmancer_anew_sheet.ts <out dir>
// Writes today.png and new.png, eight cells of 130 by 140, his floor point at (65, 122) in each (put together by tools/fleshmancer_anew_sheet.py).
import { writeFileSync } from 'node:fs';
import { FA_CANVAS, paintFa } from '../src/art/fleshmancer_anew';
import { FA_MOVES, frameOf } from '../src/art/fleshmancer_anew_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { FM_ACT_CANVAS, fleshmancerActionMob } from '../src/art/fleshmancer_action';
import { paintMobOn } from '../src/art/new_mobs3';
import { stage } from '../src/art/skin';
import { encodePng } from './png.mjs';
const W = 130, H = 140, FX = 65, FY = 122, ROUND = ['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side'] as const;
const row = (name: string, one: (v: (typeof ROUND)[number]) => { d: Uint8ClampedArray; w: number; ax: number; ay: number }): void => {
  const o = Buffer.alloc(W * 8 * H * 4);
  ROUND.forEach((v, n) => {
    const p = one(v);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const X = x - FX + p.ax, Y = y - FY + p.ay;
      if (X < 0 || Y < 0 || X >= p.w) continue;
      const i = (Y * p.w + X) * 4, q = (y * W * 8 + n * W + x) * 4;
      for (let c = 0; c < 4; c++) o[q + c] = p.d[i + c] ?? 0;
    }
  });
  writeFileSync(`${process.argv[2]}/${name}.png`, encodePng(W * 8, H, o));
};
row('new', (v) => { const p = paintFa(frameOf(FA_MOVES.idle, 0), EIGHT_VIEW[v]); return { d: p.px.d, w: FA_CANVAS.w, ax: FA_CANVAS.ax, ay: FA_CANVAS.ay }; });
const mob = fleshmancerActionMob(), C = FM_ACT_CANVAS;
row('today', (v) => { const p = paintMobOn(mob, 'stand', 0, stage(EIGHT_VIEW[v], C.ax, C.ay, C)); return { d: p.px.d, w: C.w, ax: C.ax, ay: C.ay }; });
