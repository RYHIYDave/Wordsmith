// THE CENSOR'S STROKE, LOOKED AT BEFORE IT IS BAKED: pictures of it at moments, before letters the size the phone has them.
//   npx tsx tools/censor_stroke_look.ts <out.png> <seconds from the stroke's first picture, ...> [columns] [dots a side, 1 to 3] [bare]
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { sculptCensor2 } from '../src/art/censor2_sculpt';
import * as M from '../src/art/censor_scene';
import { frontOf, touchAt } from './censor_stroke_parts';
import { encodePng } from './png.mjs';

declare const process: { argv: string[] };
const [out, when, cols = '4', big = '1', bare] = process.argv.slice(2);
const C = M.STROKE_CANVAS;
const at = when.split(',').map(Number);
const [W, H] = [468, 215];
const k = Number(big);
const N = Number(cols);
const sheet = new Px(W * k * N, H * k * Math.ceil(at.length / N));
let ink = -999;
let far = -99;
at.forEach((u, i) => {
  while (far < u - 1e-6) { far = far < -1 ? Math.min(u, -0.02) : Math.min(u, far + 1 / 60); const t = touchAt(far); if (t) ink = Math.max(ink, t[0]); if (far > M.OUT + M.ACROSS) ink = 999; }
  const p = M.momentAt(M.STRIKE + u + 1e-6).pose;
  const d = sculptCensor2('front', p, 0, C);
  const front = frontOf(d);
  const [cx, cy] = [(i % N) * W * k, Math.floor(i / N) * H * k];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const [X, Y] = [x - W / 2, y - 176];
    let c = [120 - Math.abs(Y + 25) * 0.6, 60 - Math.abs(Y + 25) * 0.3, 30, 255];
    const j = ((Y + C.ay) * C.w + X + C.ax) * 4;
    if (Y + C.ay >= 0 && Y + C.ay < C.h && d.px.d[j + 3]) c = [...d.px.d.subarray(j, j + 4)];
    if (!bare) {
      const cell = (X + 220) / 44;
      if (cell >= 0 && cell < 10 && Math.floor(cell) !== 3 && cell % 1 < 0.86 && Math.abs(Y + 25) < 33 && (cell % 1 < 0.22 || Math.abs(Math.abs(Y + 25) - 26) < 7)) c = [255, 236, 150, 255];
      if (X < ink && Math.abs(Y + 25) < 29 && ((X * 7 + Y * 13) % 11 || true)) c = [10, 10, 16, 255];
      if (u < M.HELD - M.STRIKE && Y + C.ay >= 0 && Y + C.ay < C.h && front.d[j + 3]) c = [...front.d.subarray(j, j + 4)];
    }
    for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) sheet.d.set(c.map((v) => Math.max(0, Math.round(v))), ((cy + y * k + b) * sheet.w + cx + x * k + a) * 4);
  }
});
writeFileSync(out, Buffer.from(encodePng(sheet.w, sheet.h, sheet.d)));
