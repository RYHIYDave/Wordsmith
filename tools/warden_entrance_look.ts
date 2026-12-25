// THE WARDEN'S ENTRANCE, looked at: his great moments beside each other.   npx tsx tools/warden_entrance_look.ts <out.png> <list:every:from:to,...> [times]
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { WD_CANVAS } from '../src/art/warden2_sculpt';
import { paintPrison } from '../src/art/warden_prison';
import { PRISON_STAND } from '../src/art/warden_prison_poses';
import { wePoses } from '../src/art/warden_prison_entrance';
import { encodePng } from './png.mjs';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown { return this; };
const [out, names, k] = process.argv.slice(2), T = Number(k ?? 2), all = wePoses(names), W = 250, H = 220, cols = Math.min(all.length, Math.floor(1560 / (W * T)) || 1), rows = Math.ceil(all.length / cols);
const d = new Uint8ClampedArray(cols * W * T * rows * H * T * 4);
for (let i = 0; i < d.length; i += 4) { d[i] = 46; d[i + 1] = 50; d[i + 2] = 72; d[i + 3] = 255; }
all.forEach(([, p, yaw], i) => {
  const px = paintPrison(p, PRISON_STAND, yaw).px, ox = (i % cols) * W, oy = Math.floor(i / cols) * H;
  for (let y = 0; y < H * T; y++) for (let x = 0; x < W * T; x++) {
    const s = ((WD_CANVAS.ay - 185 + Math.floor(y / T)) * px.w + WD_CANVAS.ax - 105 + Number(process.argv[5] ?? 0) + Math.floor(x / T)) * 4;
    if (px.d[s + 3]) d.set(px.d.subarray(s, s + 4), ((oy * T + y) * cols * W * T + ox * T + x) * 4);
  }
});
writeFileSync(out, Buffer.from(encodePng(cols * W * T, rows * H * T, d)));
