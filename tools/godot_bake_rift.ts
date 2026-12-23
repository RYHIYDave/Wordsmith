// THE GODOT PORT: THE RIFT'S OTHER PLACE (src/art/rift.ts), baked for godot/scripts/rift.gd (behind its switch RIFT, off):
//   node node_modules/tsx/dist/cli.mjs tools/godot_bake_rift.ts
// Writes godot/assets/rift/mere_ground.png, mere_window.png, mere_stands.png and mere.json (stands: name -> [x, y, w, h, ax, ay]).
import fs from 'node:fs';
import path from 'node:path';
import type { Px } from '../src/engine/px';
import { mereChest, mereIceBlock } from '../src/art/mere_stalls';
import { RIFT_GROUND, RIFT_PINE, RIFT_REACH, RIFT_WINDOW, riftGroundAt, riftPineAt, riftWindowAt } from '../src/art/rift';
import { paintWithoutCanvas } from '../tests/helpers';
import { encodePng } from './png.mjs';

paintWithoutCanvas();
const OUT = path.resolve('godot/assets/rift');
fs.mkdirSync(OUT, { recursive: true });
type At = (px: number, py: number) => number | null;
function paint(w: number, h: number, at: At, d = new Uint8Array(w * h * 4), W = w, x0 = 0, y0 = 0): Uint8Array {
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const c = at(x, y);
      if (c === null) continue;
      d.set([(c >> 16) & 255, (c >> 8) & 255, c & 255, 255], ((y0 + y) * W + x0 + x) * 4);
    }
  return d;
}
const save = (name: string, w: number, h: number, d: Uint8Array): void => fs.writeFileSync(path.join(OUT, name), encodePng(w, h, d));
save('mere_ground.png', RIFT_GROUND.w, RIFT_GROUND.h, paint(RIFT_GROUND.w, RIFT_GROUND.h, riftGroundAt));
save('mere_window.png', RIFT_WINDOW.w, RIFT_WINDOW.h, paint(RIFT_WINDOW.w, RIFT_WINDOW.h, riftWindowAt));
const W = 512;
const H = 128;
const d = new Uint8Array(W * H * 4);
const stands: Record<string, number[]> = {};
let x0 = 0;
for (let v = 0; v < 3; v++) {
  paint(RIFT_PINE.w, RIFT_PINE.h, (x, y) => riftPineAt(x, y, 31 + v * 17), d, W, x0, 0);
  stands[`pine${v}`] = [x0, 0, RIFT_PINE.w, RIFT_PINE.h, RIFT_PINE.w / 2, RIFT_PINE.h - 7];
  x0 += RIFT_PINE.w + 2;
}
for (let v = 0; v < 3; v++) {
  const s = mereIceBlock(v);
  const p = s.img as unknown as Px;
  const k = s.density ?? 1;
  for (let y = 0; y < p.h; y++) d.set(p.d.subarray(y * p.w * 4, (y + 1) * p.w * 4), (y * W + x0) * 4);
  stands[`ice${v}`] = [x0, 0, p.w, p.h, s.ax * k, s.ay * k];
  x0 += p.w + 2;
}
save('mere_stands.png', W, H, d);
// (the chest it leaves: shut, open, side by side)
const chests = [mereChest(false), mereChest(true)];
const cw = (chests[0].img as unknown as Px).w;
const ch = (chests[0].img as unknown as Px).h;
const cd = new Uint8Array(cw * 2 * ch * 4);
chests.forEach((s, n) => {
  const p = s.img as unknown as Px;
  for (let y = 0; y < ch; y++) cd.set(p.d.subarray(y * cw * 4, (y + 1) * cw * 4), (y * cw * 2 + n * cw) * 4);
});
save('mere_chest.png', cw * 2, ch, cd);
const chest = [cw, ch, chests[0].ax * (chests[0].density ?? 1), chests[0].ay * (chests[0].density ?? 1)];
fs.writeFileSync(path.join(OUT, 'mere.json'), `${JSON.stringify({ reach: RIFT_REACH, stands, chest })}\n`);
console.log('BAKED', RIFT_GROUND, RIFT_WINDOW, stands);
