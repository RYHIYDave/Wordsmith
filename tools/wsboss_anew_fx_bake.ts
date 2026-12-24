// WHAT HE SENDS OUT, BAKED (src/art/wsboss_anew_fx.ts):  npx tsx tools/wsboss_anew_fx_bake.ts    godot/assets/act3/wsboss_anew_things.png and .json: the same names, as many
// pictures as today's (assets/act3/wsboss.json `things`), each [x, y, w, h, ax, ay] in the sheet, two picture dots to a game pixel. One picture in the sheet for those that are alike.
import { readFileSync, writeFileSync } from 'node:fs';
import { thing } from '../src/art/wsboss_anew_fx';
import { encodePng } from './png.mjs';
const J = JSON.parse(readFileSync('godot/assets/act3/wsboss.json', 'utf8')), F = J.fig, fig = { FALL: F.METEOR_FALL, LAND: F.METEOR_LAND, ICE_U: F.ICE_U, TRAP: F.TRAP_N, TREE_LIFE: F.TREE_LIFE };
type Pic = { key: string; w: number; h: number; ax: number; ay: number; d: Buffer };
const pics: Pic[] = [], out: Record<string, number[]> = {};
for (const [name, n] of Object.entries(J.things as Record<string, number>)) for (let i = 0; i < n; i++) {
  const p = thing(name, i, fig), { w: W, h: H, d } = p.px;
  let x0 = W, x1 = -1, y0 = H, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) { out[`${name}|${i}`] = [0, 0, 0, 0, 0, 0]; continue; }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + ((y0 + y) * W + x0) * 4, w * 4).copy(b, y * w * 4);
  pics.push({ key: `${name}|${i}`, w, h, ax: p.ax - x0, ay: p.ay - y0, d: b });
}
const SW = 2048, same = new Map<string, number[]>(), placed: [Pic, number, number][] = [];
let x = 0, y = 0, row = 0;
for (const p of pics.sort((a, b) => b.h - a.h)) {
  const id = `${p.w}:${p.d.toString('latin1')}`, was = same.get(id);
  if (was) { out[p.key] = [was[0], was[1], p.w, p.h, p.ax, p.ay]; continue; }
  if (x + p.w > SW) { x = 0; y += row + 1; row = 0; }
  placed.push([p, x, y]); same.set(id, [x, y]); out[p.key] = [x, y, p.w, p.h, p.ax, p.ay]; x += p.w + 1; row = Math.max(row, p.h);
}
const SH = y + row, s = Buffer.alloc(SW * SH * 4);
for (const [p, X, Y] of placed) for (let j = 0; j < p.h; j++) p.d.copy(s, ((Y + j) * SW + X) * 4, j * p.w * 4, (j + 1) * p.w * 4);
const png = encodePng(SW, SH, s);
writeFileSync('godot/assets/act3/wsboss_anew_things.png', png); writeFileSync('godot/assets/act3/wsboss_anew_things.json', `${JSON.stringify(out)}\n`);
console.log(`${pics.length} pictures, ${placed.length} of them different, on ${SW} x ${SH}: ${((SW * SH * 4) / 1e6).toFixed(1)} MB held, ${(png.length / 1e6).toFixed(2)} MB on disk`);
