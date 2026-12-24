// THE HEADSMAN'S HOOD, CLOSE (docs/audit/2026-12-23/headsman3/hood.png): each cell framed on his head, new large, today's small beside it.
//   npx tsx tools/headsman_anew_hood.ts <out.png>     rows: standing, in a dash, in the vault, struck; from before, from a side, from behind
import { writeFileSync } from 'node:fs';
import { H2_CANVAS } from '../src/art/headsman2';
import { HA_CANVAS } from '../src/art/headsman_anew';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { momentAt, paintHaAt, paintOldAt } from '../src/art/headsman_anew_moves';
import { stage } from '../src/art/skin';
import { encodePng } from './png.mjs';
const ROWS = [[['idle', 0, 'toward'], ['idle', 0, 'sideL'], ['idle', 0, 'away']], [['dashR', 8, 'toward'], ['attack', 17, 'side'], ['dashL', 8, 'away']], [['vault', 37, 'toward'], ['vault', 41, 'side'], ['vault', 37, 'away']], [['reel', 2, 'toward'], ['reel', 3, 'side'], ['reel', 3, 'away']]] as const;
const CW = 100, CH = 92, K = 6, SK = 2, GAP = 12, w = (CW * K + CW * SK + GAP * 2) * 3, h = (CH * K + GAP) * 4, d = Buffer.alloc(w * h * 4);
for (let i = 0; i < w * h; i++) { d[i * 4] = 34; d[i * 4 + 1] = 32; d[i * 4 + 2] = 46; d[i * 4 + 3] = 255; }
const lay = (px: { w: number; h: number; d: Uint8ClampedArray }, x0: number, y0: number, X: number, Y: number, k: number): void => {
  for (let y = 0; y < CH * k; y++) for (let x = 0; x < CW * k; x++) {
    const sx = Math.round(x0) + Math.floor(x / k), sy = Math.round(y0) + Math.floor(y / k);
    if (sx < 0 || sy < 0 || sx >= px.w || sy >= px.h) continue;
    const i = (sy * px.w + sx) * 4, o = ((Y + y) * w + X + x) * 4;
    if (px.d[i + 3]) { d[o] = px.d[i]; d[o + 1] = px.d[i + 1]; d[o + 2] = px.d[i + 2]; }
  }
};
ROWS.forEach((r, j) => r.forEach(([l, i, side], c) => {
  const m = momentAt(l, i), X = c * (CW * K + CW * SK + GAP * 2), Y = j * (CH * K + GAP);
  const at = (can: { w: number; h: number; ax: number; ay: number }): number[] => stage(EIGHT_VIEW[side], can.ax, can.ay, { w: can.w, h: can.h }).at(m.s.head);
  const n = at(HA_CANVAS), o = at(H2_CANVAS);
  lay(paintHaAt(l, i, side).px as never, n[0] - CW / 2, n[1] - CH * 0.45, X, Y, K);
  lay(paintOldAt(l, i, side).px as never, o[0] - CW / 2, o[1] - CH * 0.5, X + CW * K + GAP, Y + 20, SK);
}));
writeFileSync(process.argv[2], encodePng(w, h, d));
