// THE STILLS OF THE TURNKEY OF THE GREAT KEY, one dot to a dot, for tools/turnkey_key_sheet.py:  npx tsx tools/turnkey_key_sheet.ts <out dir>
// today.png, new.png: eight sides, cells of 150 by 150, his floor point at (75, 128); flat.png: his outline in one colour, rows of cells of 220 by 215, at (110, 165).
import { writeFileSync } from 'node:fs';
import { TK_CANVAS as C, paintTk } from '../src/art/turnkey_key';
import { TK_MOVES, frameOf } from '../src/art/turnkey_key_moves';
import { TURNKEY, paintSide } from '../src/art/cell_row_figs';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
const ROUND = ['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side'] as const;
type Pic = { d: Uint8ClampedArray; w: number; h: number; ax: number; ay: number };
const sheet = (name: string, rows: Pic[][], W: number, H: number, FX: number, FY: number, flat: boolean): void => {
  const n = rows[0].length, o = Buffer.alloc(W * n * H * rows.length * 4);
  rows.forEach((r, ri) => r.forEach((p, k) => {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const X = x - FX + p.ax, Y = y - FY + p.ay, i = (Y * p.w + X) * 4, q = ((ri * H + y) * W * n + k * W + x) * 4;
      if (X < 0 || Y < 0 || X >= p.w || Y >= p.h || !p.d[i + 3]) continue;
      for (let c = 0; c < 4; c++) o[q + c] = flat ? 232 : p.d[i + c];
      if (flat) o[q + 3] = 255;
    }
  }));
  writeFileSync(`${process.argv[2]}/${name}.png`, encodePng(W * n, H * rows.length, o));
};
const now = (l: string, i: number, v: (typeof ROUND)[number]): Pic => ({ d: paintTk(frameOf(TK_MOVES[l], i), EIGHT_VIEW[v]).px.d, w: C.w, h: C.h, ax: C.ax, ay: C.ay });
sheet('new', [ROUND.map((v) => now('idle', 0, v)), ROUND.map((v) => now('walk', 4, v))], 150, 150, 75, 128, false);
sheet('today', [ROUND.map((v) => ({ d: (paintSide(TURNKEY, 'stand', 0, v).px as unknown as { d: Uint8ClampedArray }).d, w: 232, h: 232, ax: 116, ay: 176 }))], 150, 150, 75, 128, false);
sheet('flat', ([['idle', 0], ['walk', 4], ['cut', 24], ['haul', 49], ['lock', 21]] as const).map(([l, i]) => ROUND.map((v) => now(l, i, v))), 220, 215, 110, 165, true);
