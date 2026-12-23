// THE TURNKEY'S STILLS, one dot to a dot, for tools/turnkey_anew_sheet.py:  npx tsx tools/turnkey_anew_sheet.ts <out dir>
// today.png and new.png: standing, eight sides, cells of 130 by 110, his floor point at (65, 92); flat.png: rows of his outline in one colour, standing,
// walking, the cosh wound back and landed, the irons whirled: cells of 200 by 150, his floor point at (100, 110).
import { writeFileSync } from 'node:fs';
import { TA_CANVAS as C, paintTa } from '../src/art/turnkey_anew';
import { TA_MOVES, frameOf } from '../src/art/turnkey_anew_moves';
import { TURNKEY, paintSide } from '../src/art/cell_row_figs';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
const ROUND = ['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side'] as const;
type Pic = { d: Uint8ClampedArray; w: number; ax: number; ay: number };
const sheet = (name: string, rows: Pic[][], W: number, H: number, FX: number, FY: number, flat: boolean): void => {
  const n = rows[0].length, o = Buffer.alloc(W * n * H * rows.length * 4);
  rows.forEach((r, ri) => r.forEach((p, k) => {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const X = x - FX + p.ax, Y = y - FY + p.ay, i = (Y * p.w + X) * 4, q = ((ri * H + y) * W * n + k * W + x) * 4;
      if (X < 0 || Y < 0 || X >= p.w || !p.d[i + 3]) continue;
      for (let c = 0; c < 4; c++) o[q + c] = flat ? 232 : p.d[i + c];
      if (flat) o[q + 3] = 255;
    }
  }));
  writeFileSync(`${process.argv[2]}/${name}.png`, encodePng(W * n, H * rows.length, o));
};
const now = (l: string, i: number, v: (typeof ROUND)[number]): Pic => ({ d: paintTa(frameOf(TA_MOVES[l], i), EIGHT_VIEW[v]).px.d, w: C.w, ax: C.ax, ay: C.ay });
sheet('new', [ROUND.map((v) => now('idle', 0, v))], 130, 110, 65, 92, false);
sheet('today', [ROUND.map((v) => ({ d: (paintSide(TURNKEY, 'stand', 0, v).px as unknown as { d: Uint8ClampedArray }).d, w: 232, ax: 116, ay: 176 }))], 130, 110, 65, 92, false);
sheet('flat', ([['idle', 0], ['walk', 5], ['attack', 21], ['attack', 24], ['irons', 26]] as const).map(([l, i]) => ROUND.map((v) => now(l, i, v))), 200, 150, 100, 110, true);
