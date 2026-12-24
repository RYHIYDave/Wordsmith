// THE BRAWLER PAINTED ANEW: raw pictures of him, today's painter or the new one, each an RGBA PNG on his own canvas; tools/brawler_anew_sheet.py lays them out.
//   (move: one of dev/veteran_moves.ts's ids, `stand` or `run`; frame: of 30 a second; wraps: art/wrap_skins.ts)
//   npx tsx tools/brawler_anew_pics.ts <dir> <today|new> <move:frame:side[:wraps]> [...]      -> <dir>/<who>_<n>.png
// @ts-ignore - node typings are not part of this project
import { mkdirSync, writeFileSync } from 'node:fs';
import { encodePng } from './png.mjs';
import { VET_CANVAS } from '../src/dev/sculpt_veteran';
import { WRAP_SKIN_LIST } from '../src/art/wrap_skins';
import { VET_RUN, VET_STAND, motionById } from '../src/dev/veteran_moves';
import { vetFrame } from '../src/art/veteran_art';
import type { VetSide } from '../src/art/veteran_art';
import { BRAWLER_ANEW } from '../src/art/brawler_anew';
import { paintWithoutCanvas, paintingOf } from '../tests/helpers';

declare const process: { argv: string[] };
paintWithoutCanvas();
const [dir, who, ...what] = process.argv.slice(2);
BRAWLER_ANEW.on = who === 'new';
mkdirSync(dir, { recursive: true });
const t0 = Date.now();
what.forEach((w, n) => {
  const [move, f, side, wraps] = w.split(':');
  const m = move === 'stand' ? VET_STAND : move === 'run' ? VET_RUN : motionById(move);
  const s = vetFrame(side as VetSide, m, Number(f), WRAP_SKIN_LIST.find((k) => k.id === wraps));
  const p = paintingOf(s), W = VET_CANVAS.w, H = VET_CANVAS.h, out = new Uint8ClampedArray(W * H * 4);
  // (a frame of the game is cut to what is painted: laid back by its floor point)
  const dn = s.density ?? 1, dx = Math.round(VET_CANVAS.ax - s.ax * dn), dy = Math.round(VET_CANVAS.ay - s.ay * dn);
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    const X = x + dx, Y = y + dy, i = (y * p.w + x) * 4;
    if (p.d[i + 3] && X >= 0 && Y >= 0 && X < W && Y < H) out.set(p.d.subarray(i, i + 4), (Y * W + X) * 4);
  }
  writeFileSync(`${dir}/${who}_${String(n).padStart(2, '0')}.png`, encodePng(W, H, out));
});
console.log(`${who}: ${what.length} pictures, ${Math.round((Date.now() - t0) / what.length)} ms each`);
