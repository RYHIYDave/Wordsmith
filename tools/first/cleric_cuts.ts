// THE CLERIC DRAWN LARGE, CUT OUT: one dot to a dot, her canvas cropped to her.   npx tsx tools/first/cleric_cuts.ts <dir> <name=move:picture:side> ...     (the floor point under her is told)
//    OLD=1: today's Cleric in the same way (moves by today's names)
import fs from 'node:fs';
import { CF_CANVAS, paintCleric } from '../../src/art/first/cleric';
import type { CfSide } from '../../src/art/first/cleric';
import { CF_STANDING, frameOf } from '../../src/art/first/cleric_stand';
import { CANVAS, paintCleric as paintOld } from '../../src/art/heroes6/cleric_anew';
import { FR, MOVES, poseOf } from '../../src/art/heroes6/cleric_moves';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
const [dir, ...what] = process.argv.slice(2);
fs.mkdirSync(dir, { recursive: true });
for (const q of what) {
  const [name, r] = q.split('='), [mv, f, side] = r.split(':'), old = !!process.env.OLD, C = old ? CANVAS : CF_CANVAS;
  let px: { w: number; h: number; d: Uint8ClampedArray | Uint8Array }, ax = C.ax, ay = C.ay;
  if (old) { const g = paintOld(poseOf(MOVES[mv], Number(f) * FR), side as CfSide); px = g.px; ax = g.ax; ay = g.ay; } else { const { s, around } = frameOf(CF_STANDING[mv], Number(f)); px = paintCleric(s, side as CfSide, around).px; }
  let [x0, y0, x1, y1] = [1e9, 1e9, 0, 0];
  for (let i = 0; i < px.w * px.h; i++) if (px.d[i * 4 + 3]) { const x = i % px.w, y = (i / px.w) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w * 4; x++) b[y * w * 4 + x] = px.d[((y + y0) * px.w + x0) * 4 + x];
  fs.writeFileSync(`${dir}/${name}.png`, encodePng(w, h, b));
  console.log(JSON.stringify({ name, w, h, ax: ax - x0, ay: ay - y0 }));
}
