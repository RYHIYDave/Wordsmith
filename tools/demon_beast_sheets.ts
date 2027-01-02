// THE FURTHEST PICTURES OF EVERY MOVE FROM ALL EIGHT SIDES, side by side.   npx tsx tools/demon_beast_sheets.ts <dir> <move:picture,picture ...> [...]
//   -> <dir>/<move>.raw: a row to a picture, its eight sides (toward you, and round), each 380 by 330, four bytes a dot; tools/demon_beast_sheets.py makes them pictures four times as large
import { mkdirSync, writeFileSync } from 'node:fs';
import { paintWithoutCanvas } from '../tests/helpers';
import { gameSwitches } from './godot_switches';
import { MORE_TURN } from '../src/art/sides_more';
import type { MoreSide } from '../src/art/sides_more';
import { DEMON_ANEW } from '../src/art/demon_anew';
import { BEAST_CANVAS, DEMON_BEAST, drawBeast } from '../src/art/demon_beast';
paintWithoutCanvas(); gameSwitches(); DEMON_ANEW.on = true;
const SIDES: MoreSide[] = ['toward', 'front', 'side', 'back', 'away', 'backL', 'sideL', 'frontL'], W = 380, H = 330, [dir, ...what] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
for (const w of what) {
  const [id, list] = w.split(':'), fs = list.split(',').map(Number), out = new Uint8Array(W * 8 * H * fs.length * 4);
  fs.forEach((f, r) => SIDES.forEach((side, c) => {
    const d = drawBeast(DEMON_BEAST[id], f, MORE_TURN[side]), x0 = BEAST_CANVAS.ax - W / 2, y0 = BEAST_CANVAS.ay - 235;
    for (let y = 0; y < H; y++) { const k = ((y + y0) * d.px.w + x0) * 4; out.set(d.px.d.subarray(k, k + W * 4), ((r * H + y) * W * 8 + c * W) * 4); }
  }));
  writeFileSync(`${dir}/${id}.raw`, out);
}
