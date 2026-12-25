// THE WARDEN'S HANDS (art/warden_prison.ts), each cut out of his whole picture round his fist.   npx tsx tools/warden_prison_hands.ts <dir> <pose> <R|L> [half]
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { WD_CANVAS, WD_TURN } from '../src/art/warden2_sculpt';
import { paintPrison } from '../src/art/warden_prison';
import { PRISON_POSES, PRISON_STAND } from '../src/art/warden_prison_poses';
import { encodePng } from './png.mjs';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown { return this; };
const [dir, n, hand, half] = process.argv.slice(2), R = Number(half ?? 17);
for (const s of Object.keys(WD_TURN)) {
  const d = paintPrison(PRISON_POSES[n], PRISON_STAND, WD_TURN[s], WD_CANVAS), [x, y] = d.at(d.J.arm[hand === 'L' ? 1 : -1].fist).map(Math.round), W = 2 * R, o = new Uint8ClampedArray(W * W * 4);
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const k = ((y - R + j) * WD_CANVAS.w + x - R + i) * 4; o.set(d.px.d.subarray(k, k + 4), (j * W + i) * 4); }
  writeFileSync(`${dir}/hand_${n}_${hand}_${s}.png`, Buffer.from(encodePng(W, W, o)));
}
