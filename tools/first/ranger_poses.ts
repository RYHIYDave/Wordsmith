// THE PAGE OF HIS POSES: each as a cut-out of its own, bare of effects, for tools/first/ranger_poses.py.      npx tsx tools/first/ranger_poses.ts <dir> "<list>:<picture>:<side>" ...
import fs from 'node:fs';
import { SHOW, listShown, paintShown } from '../../src/art/first/ranger_shown';
import type { RfSide } from '../../src/art/first/ranger_bones';
import { boxOf } from './ranger_sheet';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
SHOW.effects = false;
const [dir, ...want] = process.argv.slice(2);
fs.mkdirSync(dir, { recursive: true });
for (const w of want) {
  const [list, i, side] = w.split(':'), C = { w: 400, h: 330, ax: 200, ay: 230 }, px = paintShown(listShown(list)[Number(i)], side as RfSide, C).drawn.px, [x0, y0, x1, y1] = boxOf([px], 0), W = x1 - x0, H = y1 - y0, buf = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let k = 0; k < 4; k++) buf[(y * W + x) * 4 + k] = px.d[((y + y0) * px.w + x + x0) * 4 + k];
  fs.writeFileSync(`${dir}/${list}_${i}_${side}.png`, encodePng(W, H, buf));
  fs.writeFileSync(`${dir}/${list}_${i}_${side}.txt`, `${C.ax - x0} ${C.ay - y0}`);
}
