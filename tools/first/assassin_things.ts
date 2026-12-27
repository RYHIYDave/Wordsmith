// WHAT THE ASSASSIN LEAVES, for the game: his cut, twelve ways, picture by picture, on one small sheet of its own colours.
//   npx tsx tools/first/assassin_things.ts -> godot/assets/first/assassin/assassin_things.png, .json {through: [way][picture] = [x, y, w, h, its middle in it: x, y], shut, fps}
import { mkdirSync, writeFileSync } from 'node:fs';
import { THROUGH, WAYS12, paintThrough } from '../../src/art/first/assassin_cut';
import type { Px } from '../../src/engine/px';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
const W = 1024, d = new Uint8Array(W * 4096 * 4), DIR = 'godot/assets/first/assassin/';
let x = 0, y = 0, row = 0;
const put = (px: Px, ax: number, ay: number): number[] => {
  let x0 = px.w, y0 = px.h, x1 = -1, y1 = -1;
  for (let Y = 0; Y < px.h; Y++) for (let X = 0; X < px.w; X++) if (px.d[(Y * px.w + X) * 4 + 3]) { x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
  if (x1 < 0) return [0, 0, 0, 0, 0, 0];
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  if (x + w + 1 > W) { x = 0; y += row + 1; row = 0; }
  for (let Y = 0; Y < h; Y++) d.set(px.d.subarray(((Y + y0) * px.w + x0) * 4, ((Y + y0) * px.w + x0 + w) * 4), ((y + Y) * W + x) * 4);
  const o = [x, y, w, h, ax - x0, ay - y0];
  x += w + 1; row = Math.max(row, h);
  return o;
};
const through = Array.from({ length: WAYS12 }, (_, w) => Array.from({ length: THROUGH.frames }, (_2, i) => put(paintThrough(w, i), THROUGH.ax, THROUGH.ay))), H = (y + row + 3) & ~3;
mkdirSync(DIR, { recursive: true });
writeFileSync(`${DIR}assassin_things.png`, encodePng(W, H, Buffer.from(d.buffer, 0, W * H * 4)));
writeFileSync(`${DIR}assassin_things.json`, JSON.stringify({ through, shut: THROUGH.shut, fps: 30 }));
console.log(`the cut: ${WAYS12} ways, ${THROUGH.frames} pictures, ${W} x ${H}`);
