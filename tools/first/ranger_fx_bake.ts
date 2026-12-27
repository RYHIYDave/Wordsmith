// WHAT FLIES FROM THE RANGER DRAWN LARGE, BAKED: godot/assets/first/ranger/fx.png and fx.json (read by godot/scripts/first/ranger.gd).
//   npx tsx tools/first/ranger_fx_bake.ts
// fx.json: for each its number of pictures and of ways round; `at`: for each way, each picture, [x, y, w, h, ax, ay] on the sheet, (ax, ay) its middle in it.
// Way j goes j / ways of a turn round the floor from the floor's own x (atan2(y, x) of the game's floor), as the arrow goes.
import fs from 'node:fs';
import { RF_FX, paintFx } from '../../src/art/first/ranger_fx';
import type { FxName } from '../../src/art/first/ranger_fx';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
const DIR = 'godot/assets/first/ranger', WIDE = 2048;
interface Pic { name: FxName; way: number; i: number; w: number; h: number; ax: number; ay: number; d: Uint32Array; x: number; y: number }
const pics: Pic[] = [];
for (const name of Object.keys(RF_FX) as FxName[]) for (let way = 0; way < RF_FX[name].ways; way++) for (let i = 0; i < RF_FX[name].n; i++) {
  const { w: W, h: H, ways } = RF_FX[name], p = paintFx(name, i, (-360 * way) / ways).px, src = new Uint32Array(p.d.buffer.slice(0)), ax = W >> 1, ay = H >> 1;
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (src[y * W + x] >>> 24) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) { x0 = ax; y0 = ay; x1 = ax; y1 = ay; }
  if (x0 < 1 || y0 < 1 || x1 > W - 2 || y1 > H - 2) throw new Error(`${name} ${way} ${i}: cut off by its canvas`);
  const w = x1 - x0 + 1, h = y1 - y0 + 1, d = new Uint32Array(w * h);
  for (let y = 0; y < h; y++) d.set(src.subarray((y0 + y) * W + x0, (y0 + y) * W + x0 + w), y * w);
  pics.push({ name, way, i, w, h, ax: ax - x0, ay: ay - y0, d, x: 0, y: 0 });
}
let x = 0, y = 0, tall = 0;
for (const p of [...pics].sort((a, b) => b.h - a.h || b.w - a.w)) { if (x + p.w + 1 > WIDE) { x = 0; y += tall + 1; tall = 0; } p.x = x; p.y = y; x += p.w + 1; tall = Math.max(tall, p.h); }
const H = y + tall, sheet = new Uint32Array(WIDE * H), out: Record<string, { n: number; ways: number; at: number[][][] }> = {};
for (const p of pics) {
  for (let q = 0; q < p.h; q++) sheet.set(p.d.subarray(q * p.w, (q + 1) * p.w), (p.y + q) * WIDE + p.x);
  const o = (out[p.name] ??= { n: RF_FX[p.name].n, ways: RF_FX[p.name].ways, at: Array.from({ length: RF_FX[p.name].ways }, () => []) });
  o.at[p.way][p.i] = [p.x, p.y, p.w, p.h, p.ax, p.ay];
}
fs.mkdirSync(DIR, { recursive: true });
fs.writeFileSync(`${DIR}/fx.png`, encodePng(WIDE, H, Buffer.from(sheet.buffer)));
fs.writeFileSync(`${DIR}/fx.json`, JSON.stringify(out));
console.log(`${pics.length} pictures, ${WIDE} x ${H}, ${new Set(sheet).size} colours, ${fs.statSync(`${DIR}/fx.png`).size} bytes`);
